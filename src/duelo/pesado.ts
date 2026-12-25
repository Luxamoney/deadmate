import { type BufferGeometry, CylinderGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, type Object3D, Quaternion, SphereGeometry, Vector2, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { arco } from './armadura';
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
  escuro: MeshStandardMaterial;
  cor: MeshStandardMaterial;
  madeira: MeshStandardMaterial;
}

/** Elmo fechado com o alto em ameias, como a peça da torre. Origem na base do pescoço. */
function elmo({ aco, escuro, cor }: Materiais): Group {
  const g = new Group();
  const por = (geometria: BufferGeometry, material: MeshStandardMaterial) => {
    const m = new Mesh(geometria, material);
    g.add(m);
    return m;
  };
  const perfil = [
    [0.15, 0], [0.163, 0.004], [0.165, 0.1], [0.16, 0.16], [0.157, 0.28], [0.15, 0.36], [0.172, 0.385],
    [0.176, 0.4], [0.176, 0.425], [0.148, 0.425], [0.145, 0.4], [0, 0.4],
  ] as const;
  por(new LatheGeometry(perfil.map(([x, y]) => new Vector2(x, y)), 32), aco);
  for (let i = 0; i < 6; i++) {
    const meio = (i * Math.PI) / 3 + Math.PI / 6;
    por(arco(0.174, 0.03, 0.05, meio - 0.3, meio + 0.3), aco).position.y = 0.425;
  }
  // A frente do rosto é +z, que no desenho dos arcos fica em -90 graus.
  const faixa = (raio: number, altura: number, y: number, abertura: number, material: MeshStandardMaterial, desvio = 0) => {
    const meio = -Math.PI / 2 + desvio;
    por(arco(raio, 0.012, altura, meio - abertura, meio + abertura), material).position.y = y;
  };
  faixa(0.171, 0.05, 0.2, 1.15, cor);
  faixa(0.171, 0.36, 0.005, 0.085, cor);
  for (const lado of [-1, 1]) {
    faixa(0.174, 0.016, 0.218, 0.36, escuro, lado * 0.52);
    for (let i = 0; i < 6; i++) {
      const a = lado * (0.3 + (i % 3) * 0.17);
      const furo = por(new CylinderGeometry(0.0065, 0.0065, 0.01, 8).rotateX(Math.PI / 2), escuro);
      furo.position.set(Math.sin(a) * 0.166, 0.07 + Math.floor(i / 3) * 0.045, Math.cos(a) * 0.166);
      furo.rotation.y = a;
    }
  }
  g.scale.z = 1.08;
  return g;
}

/** Martelo de guerra: cabo em +y, com o punho direito na origem, e as faces que batem em ±z. */
function martelo({ aco, escuro, cor, madeira }: Materiais): Group {
  const g = new Group();
  const por = (geometria: BufferGeometry, material: MeshStandardMaterial, y: number, z = 0) => {
    const m = new Mesh(geometria, material);
    m.position.set(0, y, z);
    g.add(m);
  };
  const comprimento = ATE_A_CABECA - PONTA_DO_CABO;
  por(new CylinderGeometry(0.019, 0.021, comprimento, 12), madeira, PONTA_DO_CABO + comprimento / 2);
  por(new CylinderGeometry(0.03, 0.022, 0.05, 8), aco, PONTA_DO_CABO);
  por(new CylinderGeometry(0.0235, 0.0235, 0.3, 12), escuro, -0.36);
  for (const y of [-0.52, -0.2, 0.42]) por(new CylinderGeometry(0.026, 0.026, 0.022, 12), aco, y);
  por(new CylinderGeometry(0.03, 0.026, 0.24, 8), aco, ATE_A_CABECA - 0.17);
  por(new CylinderGeometry(0.075, 0.075, 0.15, 4).rotateY(Math.PI / 4), aco, ATE_A_CABECA);
  por(new CylinderGeometry(0.001, 0.034, 0.17, 4), aco, ATE_A_CABECA + 0.155);
  por(new CylinderGeometry(0.056, 0.056, 0.03, 4).rotateY(Math.PI / 4), cor, ATE_A_CABECA - 0.085);
  for (const lado of [1, -1]) {
    const deitar = (c: CylinderGeometry) => c.rotateY(Math.PI / 8).rotateX((lado * Math.PI) / 2);
    por(deitar(new CylinderGeometry(0.088, 0.058, 0.12, 8)), aco, ATE_A_CABECA, lado * 0.105);
    por(deitar(new CylinderGeometry(0.094, 0.094, 0.035, 8)), aco, ATE_A_CABECA, lado * 0.18);
    por(deitar(new CylinderGeometry(0.082, 0.092, 0.012, 8)), escuro, ATE_A_CABECA, lado * 0.203);
  }
  return g;
}

/** A torre: armadura reforçada, elmo com ameias e um martelo de guerra nas duas mãos. */
export class Pesado extends Guerreiro {
  override readonly porte = 1.12;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, cor);
    this.traje.penacho.visible = false;
    const claro = cor === 'brancas';
    const metal = (color: string, roughness: number, metalness = 0.9) => new MeshStandardMaterial({ color, roughness, metalness });
    const materiais: Materiais = {
      aco: metal(claro ? '#8d8a85' : '#45424c', 0.42),
      escuro: metal('#15120f', 0.7, 0.4),
      cor: metal(TECIDO[cor], 0.5, 0.35),
      madeira: metal('#3a2415', 0.75, 0),
    };

    const cabeca = elmo(materiais);
    cabeca.position.set(0, 1.8, -0.005);
    this.prender('head', cabeca);

    const arma = martelo(materiais);
    arma.quaternion.copy(entre(base(new Vector3(0, 1, 0), new Vector3(1, 0, 0)), base(LAMINA, FACE)));
    arma.position.copy(this.osso('hand_r').lugar).add(PUNHO);
    this.prender('hand_r', arma);

    for (const [lado, s] of [['l', 1], ['r', -1]] as const) {
      const ombreira = new Group();
      for (const [i, raio] of [0.155, 0.142, 0.13].entries()) {
        const placa = new Mesh(new SphereGeometry(raio, 20, 8, 0, Math.PI * 2, 0, Math.PI * 0.42), materiais.aco);
        placa.position.set(s * i * 0.035, -i * 0.045, 0);
        ombreira.add(placa);
      }
      const faixa = new Mesh(arco(0.153, 0.012, 0.018, 0, Math.PI * 2), materiais.cor);
      faixa.position.y = 0.036;
      ombreira.add(faixa);
      ombreira.scale.set(0.95, 0.85, 1.05);
      ombreira.rotation.z = -s * 0.55;
      ombreira.position.copy(this.osso(`upperarm_${lado}`).lugar).add(new Vector3(s * 0.03, -0.035, 0.01));
      this.prender(`upperarm_${lado}`, ombreira);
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
