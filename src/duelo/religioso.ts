import {
  BoxGeometry, BufferAttribute, BufferGeometry, CatmullRomCurve3, CylinderGeometry, DoubleSide, ExtrudeGeometry, Group, LatheGeometry, MathUtils, Matrix4, Mesh,
  MeshStandardMaterial, type Object3D, PlaneGeometry, Shape, Skeleton, SkinnedMesh, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import type { Cor } from '../regras/regras';
import { arco } from './armadura';
import { base, entre, giro } from './boneco';
import { bordado, desenhoDaBarra, desenhoDaCapa, desenhoDaMitra, desenhoDaTunica } from './bordado';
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
function elmo({ aco, escuro, ouro, cor, mitra: tecido }: Materiais): Group {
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

/** Maça de aletas: cabo em +y, com o punho na origem. */
function maca({ aco, escuro, ouro }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  por(new CylinderGeometry(0.017, 0.019, ATE_A_CABECA + 0.16, 12), aco, 0, ATE_A_CABECA / 2 - 0.08);
  por(new CylinderGeometry(0.0225, 0.0225, 0.24, 12), escuro, 0, -0.02);
  por(new SphereGeometry(0.035, 12, 8), ouro, 0, -0.17);
  for (const y of [0.11, ATE_A_CABECA - 0.12]) por(new CylinderGeometry(0.03, 0.03, 0.022, 12), ouro, 0, y);
  por(new CylinderGeometry(0.036, 0.036, 0.19, 12), escuro, 0, ATE_A_CABECA);
  por(new SphereGeometry(0.038, 12, 8), ouro, 0, ATE_A_CABECA + 0.105);
  const aleta = new Shape();
  aleta.moveTo(0.02, -0.095);
  aleta.lineTo(0.065, -0.05);
  aleta.lineTo(0.112, 0.005);
  aleta.lineTo(0.075, 0.06);
  aleta.lineTo(0.02, 0.095);
  aleta.closePath();
  for (let i = 0; i < 7; i++) {
    const lamina = new ExtrudeGeometry(aleta, { depth: 0.012, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1 });
    por(lamina.translate(0, 0, -0.006), aco, 0, ATE_A_CABECA).rotation.y = (i / 7) * Math.PI * 2;
  }
  return g;
}

/** Escudo redondo, com a frente para +z. */
function escudo({ aco, ouro, cor }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  const abertura = 0.62;
  const esfera = RAIO_DO_ESCUDO / Math.sin(abertura);
  const casca = new SphereGeometry(esfera, 36, 8, 0, Math.PI * 2, 0, abertura).rotateX(Math.PI / 2).translate(0, 0, -esfera * Math.cos(abertura));
  const frente = por(casca, cor);
  frente.material = cor.clone();
  frente.material.side = DoubleSide;
  por(new TorusGeometry(RAIO_DO_ESCUDO, 0.016, 8, 40), aco);
  const altura = esfera * (1 - Math.cos(abertura));
  for (let i = 0; i < 4; i++) {
    const braco = new Shape();
    braco.moveTo(-0.018, 0.03);
    braco.lineTo(-0.05, 0.225);
    braco.lineTo(0.05, 0.225);
    braco.lineTo(0.018, 0.03);
    braco.closePath();
    const m = por(new ExtrudeGeometry(braco, { depth: 0.012, bevelEnabled: false }), aco, 0, 0, altura + 0.002);
    // Cada braço da cruz acompanha a curva do escudo.
    m.rotation.set(-0.29, 0, (i * Math.PI) / 2, 'ZXY');
  }
  por(new SphereGeometry(0.06, 16, 10), ouro, 0, 0, altura - 0.006);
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
    const metal = (color: string, roughness: number, metalness = 0.9) => new MeshStandardMaterial({ color, roughness, metalness });
    const materiais: Materiais = {
      aco: metal(claro ? '#a09c94' : '#504c58', 0.36),
      escuro: metal('#15120f', 0.7, 0.4),
      ouro: metal('#b8893a', 0.34, 0.95),
      cor: metal(TECIDO[cor], 0.45, 0.4),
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
