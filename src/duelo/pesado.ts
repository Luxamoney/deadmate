import {
  BoxGeometry, type BufferGeometry, CanvasTexture, CatmullRomCurve3, CylinderGeometry, ExtrudeGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, type Object3D,
  Quaternion, RepeatWrapping, Shape, SphereGeometry, TorusGeometry, TubeGeometry, Vector2, Vector3,
} from 'three';
import type { Cor } from '../regras/regras';
import { VELHO } from './acabamento';
import { arco } from './armadura';
import { bordado, desenhoDaTorre } from './bordado';
import { base, entre, v } from './boneco';
import { FACE, Guerreiro, LAMINA, PUNHO } from './guerreiro';
import type { Pose, PosePesada } from './pose';
import { TECIDO } from './trajes';

const PUNHO_E = new Vector3(-PUNHO.x, PUNHO.y, PUNHO.z);
/** Do punho até o centro da cabeça do martelo. */
const ATE_A_CABECA = 0.84;
const PONTA_DO_CABO = -0.64;
const eixo = LAMINA.clone().normalize();
const eixoE = new Vector3(-eixo.x, eixo.y, eixo.z);

interface Materiais {
  aco: MeshStandardMaterial;
  pedra: MeshStandardMaterial;
  escuro: MeshStandardMaterial;
  cor: MeshStandardMaterial;
  latao: MeshStandardMaterial;
  madeira: MeshStandardMaterial;
}

const montador = (g: Group) => (geometria: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
  const m = new Mesh(geometria, material);
  m.position.set(x, y, z);
  g.add(m);
  return m;
};

const torneado = (perfil: readonly (readonly [number, number])[], voltas = 48) =>
  new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), voltas);
const rebite = (raio: number) => new SphereGeometry(raio, 8, 5);

/** Juntas de alvenaria gravadas no aço: o elmo e as ombreiras parecem muralha. */
function alvenaria(): CanvasTexture {
  const tela = document.createElement('canvas');
  tela.width = 512;
  tela.height = 128;
  const c = tela.getContext('2d')!;
  c.fillStyle = '#808080';
  c.fillRect(0, 0, 512, 128);
  for (let fila = 0; fila < 4; fila++) {
    for (let i = -1; i < 8; i++) {
      const [x, y] = [i * 64 + (fila % 2) * 32, fila * 32];
      const tom = 176 + ((i * 7 + fila * 13) % 5) * 14;
      c.fillStyle = `rgb(${tom}, ${tom}, ${tom})`;
      c.beginPath();
      c.roundRect(x + 2.5, y + 2.5, 59, 27, 5);
      c.fill();
    }
  }
  const t = new CanvasTexture(tela);
  t.wrapS = t.wrapT = RepeatWrapping;
  t.anisotropy = 4;
  return t;
}

/** Elmo fechado com o alto em ameias, como a peça da torre. Origem na base do pescoço. */
function elmo({ aco, pedra, escuro, cor, latao }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  // O corpo afina no queixo e tem um vinco na testa.
  por(torneado([[0.15, -0.012], [0.166, -0.006], [0.168, 0.006], [0.161, 0.014], [0.164, 0.09], [0.162, 0.17], [0.157, 0.235], [0.15, 0.27]]), aco);
  // A muralha: parede de blocos, cornija saliente e ameias.
  por(torneado([[0.15, 0.27], [0.149, 0.36]]), pedra);
  por(torneado([[0.154, 0.262], [0.161, 0.266], [0.161, 0.276], [0.151, 0.282]]), latao);
  por(torneado([[0.149, 0.352], [0.158, 0.362], [0.176, 0.382], [0.18, 0.386], [0.18, 0.398], [0.176, 0.402], [0.146, 0.402], [0.142, 0.385], [0, 0.385]]), aco);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2;
    // Mísulas que seguram a cornija.
    por(new BoxGeometry(0.014, 0.026, 0.02), aco, Math.sin(a) * 0.16, 0.366, Math.cos(a) * 0.16).rotation.y = a;
  }
  for (let i = 0; i < 8; i++) {
    const meio = (i * Math.PI) / 4 + Math.PI / 8;
    por(arco(0.178, 0.03, 0.052, meio - 0.24, meio + 0.24), pedra, 0, 0.402);
    por(arco(0.182, 0.038, 0.009, meio - 0.265, meio + 0.265), aco, 0, 0.454);
  }
  // A frente do rosto é +z, que no desenho dos arcos fica em -90 graus.
  const faixa = (raio: number, espessura: number, altura: number, y: number, abertura: number, material: MeshStandardMaterial, desvio = 0) => {
    const meio = -Math.PI / 2 + desvio;
    por(arco(raio, espessura, altura, meio - abertura, meio + abertura), material, 0, y);
  };
  // Cruz de reforço: chapa de latão com o esmalte do exército por dentro.
  faixa(0.1695, 0.014, 0.062, 0.166, 1.2, latao);
  faixa(0.1695, 0.014, 0.262, 0.004, 0.115, latao);
  faixa(0.1735, 0.014, 0.034, 0.18, 1.14, cor);
  faixa(0.1735, 0.014, 0.236, 0.017, 0.066, cor);
  for (const lado of [-1, 1]) {
    faixa(0.1765, 0.018, 0.017, 0.1885, 0.4, escuro, lado * 0.58);
    faixa(0.179, 0.012, 0.006, 0.182, 0.44, latao, lado * 0.58);
    faixa(0.179, 0.012, 0.006, 0.206, 0.44, latao, lado * 0.58);
    // Respiros em cruz.
    for (const a of [0.42, 0.74]) {
      for (const [w, h] of [[0.0075, 0.05], [0.032, 0.0075]] as const) {
        const furo = por(new BoxGeometry(w, h, 0.012), escuro, Math.sin(lado * a) * 0.1605, 0.092, Math.cos(a) * 0.1605);
        furo.rotation.y = lado * a;
      }
    }
    for (const a of [0.2, 0.62, 1.05, 1.6, 2.2, 2.8]) por(rebite(0.0065), latao, Math.sin(lado * a) * 0.165, 0.024, Math.cos(a) * 0.165);
  }
  for (const y of [0.035, 0.085, 0.135, 0.24]) por(rebite(0.008), latao, 0, y, 0.174);
  g.scale.z = 1.08;
  return g;
}

/** Martelo de guerra: cabo em +y, com o punho direito na origem, e as faces que batem em ±z. */
function martelo({ aco, escuro, cor, latao, madeira }: Materiais): Group {
  const g = new Group();
  const por = montador(g);
  const comprimento = ATE_A_CABECA - PONTA_DO_CABO;
  por(new CylinderGeometry(0.018, 0.021, comprimento, 14), madeira, 0, PONTA_DO_CABO + comprimento / 2);
  // Ponteira com espigão.
  por(torneado([[0, -0.085], [0.007, -0.055], [0.021, -0.03], [0.031, -0.012], [0.031, 0.006], [0.024, 0.016], [0.024, 0.04]], 16), aco, 0, PONTA_DO_CABO);
  // Tiras de couro enroladas no cabo.
  const espiral = Array.from({ length: 78 }, (_, i) => {
    const a = i * 0.8;
    return new Vector3(Math.cos(a) * 0.0205, -0.52 + i * 0.0042, Math.sin(a) * 0.0205);
  });
  por(new TubeGeometry(new CatmullRomCurve3(espiral), 312, 0.0056, 4), escuro);
  for (const y of [-0.54, -0.18, 0.4]) {
    por(torneado([[0.02, -0.018], [0.027, -0.014], [0.0275, -0.004], [0.031, 0], [0.0275, 0.004], [0.027, 0.014], [0.02, 0.018]], 16), latao, 0, y);
  }
  // Talas de aço rebitadas, que prendem a cabeça ao cabo.
  for (const s of [1, -1]) {
    por(new BoxGeometry(0.012, 0.34, 0.03), aco, s * 0.022, ATE_A_CABECA - 0.2);
    for (const y of [0.06, 0.15, 0.24, 0.33]) por(rebite(0.007), latao, s * 0.029, ATE_A_CABECA - y);
  }
  // Bloco central, com quinas cortadas e o esmalte do exército dos lados.
  const corte = new Shape();
  corte.moveTo(-0.052, -0.07);
  corte.lineTo(0.052, -0.07);
  corte.lineTo(0.07, -0.052);
  corte.lineTo(0.07, 0.052);
  corte.lineTo(0.052, 0.07);
  corte.lineTo(-0.052, 0.07);
  corte.lineTo(-0.07, 0.052);
  corte.lineTo(-0.07, -0.052);
  corte.closePath();
  por(new ExtrudeGeometry(corte, { depth: 0.11, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 }).translate(0, 0, -0.055), aco, 0, ATE_A_CABECA);
  for (const s of [1, -1]) {
    const placa = por(new CylinderGeometry(0.036, 0.036, 0.012, 24).rotateZ(Math.PI / 2), cor, s * 0.079, ATE_A_CABECA);
    placa.rotation.x = Math.PI / 8;
    por(new TorusGeometry(0.037, 0.0055, 6, 28).rotateY(Math.PI / 2), latao, s * 0.083, ATE_A_CABECA);
    por(rebite(0.012), latao, s * 0.085, ATE_A_CABECA);
  }
  // Espigão do alto.
  por(torneado([[0.034, 0], [0.036, 0.014], [0.022, 0.024], [0.026, 0.04], [0.015, 0.1], [0, 0.2]], 4), aco, 0, ATE_A_CABECA + 0.072);
  for (const lado of [1, -1]) {
    const deitar = (geometria: BufferGeometry) => geometria.rotateY(Math.PI / 8).rotateX((lado * Math.PI) / 2);
    const cabeca = [[0.05, 0.055], [0.056, 0.075], [0.056, 0.1], [0.082, 0.135], [0.092, 0.142], [0.092, 0.176], [0.086, 0.186], [0, 0.186]] as const;
    por(deitar(torneado(cabeca, 8)), aco, 0, ATE_A_CABECA);
    por(deitar(torneado([[0.055, 0.079], [0.064, 0.082], [0.064, 0.094], [0.055, 0.097]], 8)), latao, 0, ATE_A_CABECA);
    // Pontas de diamante na face que bate.
    for (const x of [-1, 0, 1]) for (const y of [-1, 0, 1]) {
      por(new CylinderGeometry(0.002, 0.029, 0.026, 4).rotateY(Math.PI / 4).rotateX((lado * Math.PI) / 2), aco, x * 0.042, ATE_A_CABECA + y * 0.042, lado * 0.197);
    }
  }
  return g;
}

/** Ombreira em lâminas sobrepostas, com um pedaço de muralha em pé que protege o pescoço. `s` é o lado. */
function ombreira({ aco, pedra, cor, latao }: Materiais, s: number): Group {
  const g = new Group();
  const por = montador(g);
  for (const [i, raio] of [0.15, 0.143, 0.135, 0.126].entries()) {
    const [x, y] = [s * i * 0.03, -i * 0.036];
    const aberto = Math.PI * (i ? 0.44 : 0.4);
    por(new SphereGeometry(raio, 28, 8, 0, Math.PI * 2, 0, aberto), aco, x, y);
    const [borda, altura] = [Math.sin(aberto) * raio, Math.cos(aberto) * raio];
    por(new TorusGeometry(borda, 0.0048, 6, 36).rotateX(Math.PI / 2), i % 2 ? latao : cor, x, y + altura);
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 + 0.2;
      por(rebite(0.0055), latao, x + Math.cos(a) * borda * 0.985, y + altura + 0.014, Math.sin(a) * borda * 0.985);
    }
  }
  // Nervuras em leque sobre a placa de cima.
  for (let k = -2; k <= 2; k++) {
    const nervura = new TorusGeometry(0.151, 0.0042, 5, 20, Math.PI * 0.36);
    por(nervura.rotateZ(Math.PI / 2 - (s > 0 ? Math.PI * 0.36 : 0)).rotateY(s * k * 0.36), aco);
  }
  const [meio, abre] = [s > 0 ? Math.PI : 0, 0.95];
  por(arco(0.122, 0.012, 0.06, meio - abre, meio + abre), pedra, 0, 0.082);
  for (const k of [-0.78, -0.26, 0.26, 0.78]) por(arco(0.124, 0.016, 0.026, meio + k - 0.15, meio + k + 0.15), aco, 0, 0.142);
  por(arco(0.126, 0.018, 0.008, meio - abre, meio + abre), latao, 0, 0.08);
  return g;
}

/** A torre: armadura reforçada, elmo com ameias e um martelo de guerra nas duas mãos. */
export class Pesado extends Guerreiro {
  override readonly porte = 1.12;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, cor);
    this.traje.penacho.visible = false;
    const claro = cor === 'brancas';
    const metal = (color: string, roughness: number, metalness = 1) => {
      const m = new MeshStandardMaterial({ color, roughness, metalness });
      m.userData[VELHO] = true;
      return m;
    };
    const blocos = alvenaria();
    const pedra = metal(claro ? '#b9b5ad' : '#57535f', 0.46);
    // Seis blocos por volta do elmo; a mesma imagem dá a cor e a altura das juntas.
    blocos.repeat.set(2, 1);
    Object.assign(pedra, { map: blocos, bumpMap: blocos, bumpScale: 2.2 });
    const materiais: Materiais = {
      aco: metal(claro ? '#b3afa8' : '#5a5662', 0.33),
      pedra,
      escuro: metal('#15100c', 0.75, 0),
      cor: metal(TECIDO[cor], 0.34, 0.2),
      latao: metal('#b98a45', 0.32),
      madeira: metal('#4a2d18', 0.7, 0),
    };
    const pano = bordado(TECIDO[cor], 384, 640, desenhoDaTorre, { fio: '#d8cfbb', metal: false, gasto: true });
    for (const tira of [this.traje.frente, this.traje.tras]) (tira.children[0] as Mesh).material = pano;

    const cabeca = elmo(materiais);
    cabeca.position.set(0, 1.8, -0.005);
    this.prender('head', cabeca);

    const arma = martelo(materiais);
    arma.quaternion.copy(entre(base(new Vector3(0, 1, 0), new Vector3(1, 0, 0)), base(LAMINA, FACE)));
    arma.position.copy(this.osso('hand_r').lugar).add(PUNHO);
    this.prender('hand_r', arma);

    for (const [lado, s] of [['l', 1], ['r', -1]] as const) {
      const placas = ombreira(materiais, s);
      placas.scale.set(0.95, 0.85, 1.05);
      placas.rotation.z = -s * 0.55;
      placas.position.copy(this.osso(`upperarm_${lado}`).lugar).add(new Vector3(s * 0.03, -0.035, 0.01));
      this.prender(`upperarm_${lado}`, placas);
    }
  }

  /** A mão esquerda segura o cabo, atrás da direita, ou vai solta para `maoE`. */
  protected override bracoEsquerdo(p: Pose, tronco: Quaternion, avanco: Vector3): void {
    const { pega } = p as PosePesada;
    const solta = v(p.maoE).add(avanco);
    const cabo = v(p.lamina).normalize();
    const alca = this.raiz.worldToLocal(this.pontoDaArma(0)).addScaledVector(cabo, -pega[1]);
    const cotovelo = new Vector3(0.75, -0.8, -0.35).applyQuaternion(tronco);
    const antebraco = this.osso('hand_l').lugar.clone().sub(this.osso('lowerarm_l').lugar);

    let alvo = alca.clone();
    let mao = new Quaternion();
    // O giro da mão depende de onde fica o antebraço, e o contrário também: aproxima em três passos.
    for (let i = 0; i < 3; i++) {
      this.membro('upperarm_l', 'lowerarm_l', 'hand_l', alvo.clone().lerp(solta, 1 - pega[0]), cotovelo);
      const novo = this.raiz.worldToLocal(this.lugarDoOsso('hand_l')).sub(this.raiz.worldToLocal(this.lugarDoOsso('lowerarm_l')));
      mao = entre(base(eixoE, antebraco), base(cabo, novo));
      alvo = alca.clone().sub(PUNHO_E.clone().applyQuaternion(mao));
    }
    this.girar('hand_l', mao);
  }

  override pontoDaArma(fracao: number): Vector3 {
    return this.preso('hand_r', this.osso('hand_r').lugar.clone().add(PUNHO).addScaledVector(eixo, ATE_A_CABECA * fracao));
  }

  /** Apara com o cabo, entre as duas mãos. */
  override defesa(): Vector3 {
    return this.pontoDaArma(-0.22);
  }
}
