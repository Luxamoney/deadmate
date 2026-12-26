import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, MathUtils, Matrix4, Mesh,
  MeshStandardMaterial, type Object3D, Path, PlaneGeometry, Shape, Skeleton, SkinnedMesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import type { Cor } from '../regras/regras';
import { VELHO } from './acabamento';
import { arco } from './armadura';
import { base, entre, giro } from './boneco';
import { bordado, desenhoDaBarra, desenhoDaCapa, desenhoDaMitra, desenhoDaTunica, desenhoDoBroquel } from './bordado';
import { ESCUDO, ESCUDO_ACIMA, FACE, Guerreiro, LAMINA, PUNHO } from './guerreiro';
import { Capa, costasDe, GOLA } from './pano';
import type { Pose } from './pose';
import { TECIDO } from './trajes';

/** Do punho até o centro da cabeça da maça. */
const ATE_A_CABECA = 0.74;
const RAIO_DO_ESCUDO = 0.29;

const eixo = LAMINA.clone().normalize();

interface Materiais {
  aco: MeshStandardMaterial;
  escuro: MeshStandardMaterial;
  ouro: MeshStandardMaterial;
  cor: MeshStandardMaterial;
  mitra: MeshStandardMaterial;
  joia: MeshStandardMaterial;
  broquel: MeshStandardMaterial;
}

const montador = (g: Group) => (geometria: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
  const m = new Mesh(geometria, material);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};

/** Mitra: duas pontas, na frente e atrás, que se inclinam uma para a outra. */
function mitra(): { geometria: BufferGeometry; borda: Vector3[] } {
  const voltas = 48;
  const passos = 10;
  const ponto = (i: number, s: number) => {
    const a = (i / voltas) * Math.PI * 2;
    const altura = s * (0.09 + 0.31 * Math.abs(Math.cos(a)) ** 1.4);
    return new Vector3(0.158 * Math.sin(a) * (1 + altura * 0.25), altura, 0.17 * Math.cos(a) * (1 - altura * 1.5));
  };
  const lugares: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  for (let j = 0; j <= passos; j++) for (let i = 0; i <= voltas; i++) {
    lugares.push(...ponto(i, j / passos).toArray());
    uvs.push(i / voltas, j / passos);
  }
  for (let j = 0; j < passos; j++) {
    for (let i = 0; i < voltas; i++) {
      const a = j * (voltas + 1) + i;
      const b = a + voltas + 1;
      indices.push(a, a + 1, b, a + 1, b + 1, b);
    }
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(new Float32Array(lugares), 3));
  geometria.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
  geometria.setIndex(indices);
  geometria.computeVertexNormals();
  return { geometria, borda: Array.from({ length: voltas }, (_, i) => ponto(i, 1)) };
}

/** Origem na base do pescoço, com o rosto para +z. */
function elmo({ aco, escuro, ouro, cor, joia, mitra: tecido }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  const perfil = [[0.145, 0], [0.157, 0.004], [0.16, 0.1], [0.158, 0.2], [0.157, 0.27], [0, 0.27]] as const;
  por(new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), 32), aco).scale.z = 1.08;
  const { geometria, borda } = mitra();
  por(geometria, tecido, 0, 0.265);
  por(new TubeGeometry(new CatmullRomCurve3(borda, true), 96, 0.009, 6, true), ouro, 0, 0.265);
  por(arco(0.168, 0.014, 0.04, 0, Math.PI * 2), ouro, 0, 0.262).scale.z = 1.06;
  // Cruz na mitra, deitada com a inclinação da frente.
  for (const [largura, altura, y] of [[0.03, 0.2, 0.44], [0.12, 0.03, 0.47]] as const) {
    por(new BoxGeometry(largura, altura, 0.016), ouro, 0, y, 0.175 - (y - 0.265) * 0.25).rotation.x = -0.25;
  }
  // Pedras engastadas na cruz e na volta da coroa.
  por(new SphereGeometry(0.017, 12, 8), joia, 0, 0.485, 0.132);
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const [x, z] = [Math.sin(a) * 0.169, Math.cos(a) * 0.179];
    por(new SphereGeometry(i % 2 ? 0.007 : 0.0115, 10, 6), i % 2 ? ouro : joia, x, 0.282, z);
  }
  // Gola rebitada na base do elmo.
  por(arco(0.166, 0.02, 0.016, 0, Math.PI * 2), aco, 0, -0.006).scale.z = 1.08;
  for (let i = 0; i < 14; i++) {
    const a = ((i + 0.5) / 14) * Math.PI * 2;
    por(new SphereGeometry(0.0062, 8, 5), ouro, Math.sin(a) * 0.162, 0.024, Math.cos(a) * 0.174);
  }
  // Ínfulas: as duas fitas que caem atrás da mitra.
  for (const lado of [-1, 1]) {
    const fita = por(new BoxGeometry(0.05, 0.3, 0.006), cor, lado * 0.055, 0.13, -0.192);
    fita.rotation.x = 0.08;
    por(new BoxGeometry(0.056, 0.03, 0.01), ouro, lado * 0.055, -0.01, -0.203);
  }
  const faixa = (raio: number, altura: number, y: number, abertura: number, material: MeshStandardMaterial, desvio = 0) => {
    const meio = -Math.PI / 2 + desvio;
    por(arco(raio, 0.012, altura, meio - abertura, meio + abertura), material, 0, y).scale.z = 1.08;
  };
  faixa(0.165, 0.25, 0.008, 0.075, ouro);
  faixa(0.165, 0.045, 0.165, 0.95, ouro);
  for (const lado of [-1, 1]) {
    faixa(0.168, 0.014, 0.181, 0.34, escuro, lado * 0.48);
    for (let i = 0; i < 4; i++) faixa(0.163, 0.05, 0.06, 0.012, escuro, lado * (0.22 + i * 0.13));
  }
  return g;
}

/** Maça gótica de aletas: cabo em +y, com o punho na origem. */
function maca({ aco, escuro, ouro }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  const torneado = (perfil: readonly (readonly [number, number])[], voltas = 16) => new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), voltas);
  por(new CylinderGeometry(0.0155, 0.0175, ATE_A_CABECA + 0.14, 8), aco, 0, ATE_A_CABECA / 2 - 0.07);
  // Couro trançado no punho, entre dois anéis.
  const espiral = Array.from({ length: 62 }, (_, i) => new Vector3(Math.cos(i * 0.8) * 0.0185, -0.13 + i * 0.0036, Math.sin(i * 0.8) * 0.0185));
  por(new TubeGeometry(new CatmullRomCurve3(espiral), 248, 0.0052, 4), escuro);
  const anel = [[0.016, -0.02], [0.027, -0.013], [0.027, -0.005], [0.034, 0], [0.027, 0.005], [0.027, 0.013], [0.016, 0.02]] as const;
  for (const y of [0.115, 0.36, ATE_A_CABECA - 0.16]) por(torneado(anel), ouro, 0, y);
  por(torneado([[0, -0.052], [0.02, -0.044], [0.035, -0.02], [0.035, 0], [0.022, 0.02], [0.022, 0.034]]), ouro, 0, -0.165);
  // Miolo, coroado por um botão em ponta.
  por(torneado([[0.02, -0.15], [0.03, -0.13], [0.03, 0.11], [0.036, 0.12], [0.036, 0.132], [0.02, 0.14]]), aco, 0, ATE_A_CABECA);
  por(torneado([[0.02, 0.136], [0.031, 0.15], [0.031, 0.164], [0.015, 0.185], [0.011, 0.205], [0, 0.235]]), ouro, 0, ATE_A_CABECA);
  const aleta = new Shape();
  aleta.moveTo(0.02, -0.125);
  aleta.quadraticCurveTo(0.046, -0.108, 0.05, -0.078);
  aleta.quadraticCurveTo(0.054, -0.042, 0.076, -0.03);
  aleta.lineTo(0.116, 0.006);
  aleta.lineTo(0.08, 0.046);
  aleta.quadraticCurveTo(0.056, 0.058, 0.052, 0.082);
  aleta.quadraticCurveTo(0.046, 0.106, 0.02, 0.114);
  aleta.closePath();
  const vao = new Path();
  vao.absarc(0.055, 0.006, 0.0125, 0, Math.PI * 2);
  aleta.holes.push(vao);
  for (let i = 0; i < 8; i++) {
    const lamina = new ExtrudeGeometry(aleta, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2, curveSegments: 6 });
    por(lamina.translate(0, 0, -0.003), aco, 0, ATE_A_CABECA).rotation.y = (i / 8) * Math.PI * 2;
  }
  return g;
}

/** Escudo redondo, com a frente para +z. */
function escudo({ aco, ouro, joia, broquel }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  const abertura = 0.62;
  const esfera = RAIO_DO_ESCUDO / Math.sin(abertura);
  const fundo = esfera * Math.cos(abertura);
  const casca = new SphereGeometry(esfera, 48, 12, 0, Math.PI * 2, 0, abertura).rotateX(Math.PI / 2).translate(0, 0, -fundo);
  // O desenho é visto de frente, como um disco.
  const [lugar, uv] = [casca.attributes.position!, casca.attributes.uv!];
  for (let i = 0; i < lugar.count; i++) uv.setXY(i, lugar.getX(i) / RAIO_DO_ESCUDO / 2 + 0.5, lugar.getY(i) / RAIO_DO_ESCUDO / 2 + 0.5);
  por(casca, broquel);
  por(new TorusGeometry(RAIO_DO_ESCUDO, 0.015, 10, 56), aco);
  por(new TorusGeometry(RAIO_DO_ESCUDO - 0.021, 0.005, 6, 56), ouro, 0, 0, 0.018);
  /** Assenta uma chapa plana sobre a curva do escudo. */
  const assentar = (chapa: BufferGeometry) => {
    const p = chapa.attributes.position!;
    for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) + Math.sqrt(Math.max(0, esfera ** 2 - p.getX(i) ** 2 - p.getY(i) ** 2)) - fundo);
    chapa.computeVertexNormals();
    return chapa;
  };
  for (const [s, material, z] of [[1, ouro, 0.002], [0.72, joia, 0.0075]] as const) {
    for (let i = 0; i < 4; i++) {
      const braco = new Shape();
      braco.moveTo(-0.017 * s, 0.03);
      // Vários pontos ao longo do braço, para ele poder se curvar.
      for (let k = 0; k <= 8; k++) {
        const t = k / 8;
        braco.lineTo(-(0.017 + 0.04 * t ** 2.2) * s, 0.03 + (0.19 - (1 - s) * 0.03) * t);
      }
      braco.quadraticCurveTo(0, 0.2 - (1 - s) * 0.03, 0.057 * s, 0.22 - (1 - s) * 0.03);
      for (let k = 8; k >= 0; k--) {
        const t = k / 8;
        braco.lineTo((0.017 + 0.04 * t ** 2.2) * s, 0.03 + (0.19 - (1 - s) * 0.03) * t);
      }
      const chapa = new ExtrudeGeometry(braco, { depth: 0.006, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 1 });
      por(assentar(chapa.rotateZ((i * Math.PI) / 2).translate(0, 0, z)), material);
    }
  }
  const altura = esfera - fundo;
  por(new LatheGeometry([[0.068, -0.004], [0.066, 0.008], [0.052, 0.014], [0.048, 0.03], [0.03, 0.046], [0, 0.052]].map(([x, y]) => new Vector2(x, y)), 28).rotateX(Math.PI / 2), ouro, 0, 0, altura);
  por(new SphereGeometry(0.02, 14, 10), joia, 0, 0, altura + 0.045);
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2;
    por(new SphereGeometry(0.0085, 8, 5), ouro, Math.cos(a) * RAIO_DO_ESCUDO, Math.sin(a) * RAIO_DO_ESCUDO, 0.013);
  }
  return g;
}

/** Pano moldado sobre o peito da armadura, que se dobra com as vértebras. */
function tunica(corpo: SkinnedMesh, material: MeshStandardMaterial): SkinnedMesh {
  const [colunas, linhas] = [14, 16];
  const [meia, baixo, alto] = [0.165, 1.15, 1.64];
  const { skinIndex, skinWeight } = corpo.geometry.attributes as Record<string, BufferAttribute>;
  const usados = new Set(corpo.geometry.index!.array);
  const pontos: { p: Vector3; i: number }[] = [];
  for (const i of usados) {
    const p = corpo.getVertexPosition(i, new Vector3()).applyMatrix4(corpo.matrixWorld);
    const dono = corpo.skeleton.bones[skinIndex!.getX(i)]!.name;
    if (p.z > 0 && Math.abs(p.x) < 0.24 && p.y > 1.05 && p.y < 1.75 && /spine|pelvis|neck/.test(dono)) pontos.push({ p, i });
  }
  if (!pontos.length) throw new Error('Armadura sem peito');

  const g = new PlaneGeometry(1, 1, colunas, linhas);
  const lugar = g.attributes.position!;
  const n = lugar.count;
  const indices = new Uint16Array(n * 4);
  const pesos = new Float32Array(n * 4);
  let fundo = new Array<number>(n).fill(0);
  for (let k = 0; k < n; k++) {
    const x = lugar.getX(k) * 2 * meia;
    const y = MathUtils.lerp(baixo, alto, lugar.getY(k) + 0.5);
    let perto = Infinity;
    let vizinho = pontos[0]!;
    let z = 0;
    for (const q of pontos) {
      const longe = Math.hypot(q.p.x - x, q.p.y - y);
      if (longe < 0.05) z = Math.max(z, q.p.z);
      if (longe < perto) [perto, vizinho] = [longe, q];
    }
    fundo[k] = z || vizinho.p.z;
    for (let e = 0; e < 4; e++) {
      indices[k * 4 + e] = skinIndex!.getComponent(vizinho.i, e);
      pesos[k * 4 + e] = skinWeight!.getComponent(vizinho.i, e);
    }
    lugar.setXY(k, x, y);
  }
  // Alisa: o pano passa por cima das reentrâncias da armadura.
  const fila = colunas + 1;
  for (let vez = 0; vez < 3; vez++) {
    fundo = fundo.map((z, k) => {
      const [c, l] = [k % fila, Math.floor(k / fila)];
      const lados = [c > 0 ? k - 1 : k, c < colunas ? k + 1 : k, l > 0 ? k - fila : k, l < linhas ? k + fila : k];
      return z * 0.4 + lados.reduce((s, j) => s + fundo[j]!, 0) * 0.15;
    });
  }
  fundo.forEach((z, k) => lugar.setZ(k, z + 0.016));
  g.setAttribute('skinIndex', new BufferAttribute(indices, 4));
  g.setAttribute('skinWeight', new BufferAttribute(pesos, 4));
  g.computeVertexNormals();
  const malha = new SkinnedMesh(g, material);
  // Medida na postura original, a túnica usa os mesmos ossos da armadura.
  malha.bind(new Skeleton(corpo.skeleton.bones), new Matrix4());
  malha.castShadow = true;
  malha.receiveShadow = true;
  malha.frustumCulled = false;
  return malha;
}

/** O bispo: cavaleiro de ordem religiosa, com mitra, túnica e capa bordadas, maça e escudo redondo. */
export class Religioso extends Guerreiro {
  override readonly porte = 1.03;
  private readonly capa: Capa;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, cor);
    this.traje.penacho.visible = false;
    const barra = bordado(TECIDO[cor], 256, 384, desenhoDaBarra);
    for (const tira of [this.traje.frente, this.traje.tras]) {
      const pano = tira.children[0] as Mesh;
      pano.scale.set(1.2, 1.5, 1.2);
      pano.material = barra;
    }
    const claro = cor === 'brancas';
    const metal = (color: string, roughness: number, metalness = 1) => {
      const m = new MeshStandardMaterial({ color, roughness, metalness });
      m.userData[VELHO] = true;
      return m;
    };
    const esmalte = claro ? '#1d55c8' : '#b0141c';
    const joia = new MeshStandardMaterial({ color: esmalte, roughness: 0.08, metalness: 0.1, emissive: esmalte, emissiveIntensity: 0.16 });
    const materiais: Materiais = {
      aco: metal(claro ? '#b9b5ae' : '#5f5b67', 0.3),
      escuro: metal('#15100c', 0.75, 0),
      ouro: metal('#cf9c48', 0.28),
      cor: metal(TECIDO[cor], 0.45, 0.4),
      joia,
      broquel: bordado(TECIDO[cor], 768, 768, desenhoDoBroquel),
      mitra: bordado(TECIDO[cor], 1024, 256, desenhoDaMitra),
    };

    const cabeca = elmo(materiais);
    cabeca.position.set(0, 1.8, -0.005);
    this.prender('head', cabeca);

    const arma = maca(materiais);
    arma.quaternion.copy(entre(base(new Vector3(0, 1, 0), new Vector3(1, 0, 0)), base(LAMINA, FACE)));
    arma.position.copy(this.osso('hand_r').lugar).add(PUNHO);
    this.prender('hand_r', arma);

    const broquel = escudo(materiais);
    broquel.quaternion.copy(entre(base(new Vector3(0, 0, 1), new Vector3(0, 1, 0)), base(ESCUDO, ESCUDO_ACIMA)));
    broquel.position.copy(this.osso('hand_l').lugar).addScaledVector(ESCUDO, 0.07);
    this.prender('hand_l', broquel);

    let corpo: SkinnedMesh | undefined;
    this.raiz.traverse((o) => {
      if (o instanceof SkinnedMesh) corpo ??= o;
    });
    if (!corpo) throw new Error('Armadura sem malha');
    this.raiz.add(tunica(corpo, bordado(TECIDO[cor], 256, 384, desenhoDaTunica)));

    this.capa = new Capa(bordado(TECIDO[cor], 512, 768, desenhoDaCapa), costasDe(corpo));
    this.raiz.add(this.capa.malha);
  }

  override posar(p: Pose): void {
    super.posar(p);
    const tronco = giro(p.bacia).multiply(giro(p.tronco));
    this.capa.acompanhar(tronco, this.raiz.worldToLocal(this.preso('spine_03', GOLA)));
  }

  override pontoDaArma(fracao: number): Vector3 {
    return this.preso('hand_r', this.osso('hand_r').lugar.clone().add(PUNHO).addScaledVector(eixo, ATE_A_CABECA * fracao));
  }
}
