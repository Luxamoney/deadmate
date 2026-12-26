import { MathUtils, Matrix4, type Object3D, Quaternion, Vector3 } from 'three';
import { base, entre, v } from './boneco';
import type { V3 } from './pose';

const GRAVIDADE = 9.8;
const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);

/** Algo que escapa de quem luta e segue sozinho até o chão. Medidas no espaço do lutador, em metros. */
export interface Solta {
  em: number;
  oque: 'coroa' | 'direita' | 'esquerda';
  impulso: V3;
  /** Voltas completas no ar. */
  voltas?: number;
  /** Para onde aponta quando para, em graus. */
  rumo?: number;
  /** A espada entra no chão de ponta em vez de cair deitada. */
  cravar?: true;
}

interface Voo {
  de: Vector3;
  giro: Quaternion;
  escala: Vector3;
  fim: Quaternion;
  altura: number;
  /** Quando toca o chão e quando para de vez, contados da saída. */
  toque: number;
  parada: number;
  tocou: boolean;
}

/** Leva um objeto do osso em que ele está preso até o chão, por contas exatas: qualquer instante pode ser calculado direto. */
export class PecaSolta {
  private readonly preso: { lugar: Vector3; giro: Quaternion; escala: Vector3 };
  private voo: Voo | null = null;

  /** `cravada`: a que altura fica o punho quando a lâmina entra no chão. */
  constructor(private readonly no: Object3D, private readonly cravada = 0.62) {
    this.preso = { lugar: no.position.clone(), giro: no.quaternion.clone(), escala: no.scale.clone() };
  }

  get noAr(): boolean {
    return this.voo !== null;
  }

  /** Chamar depois de posar o corpo. Devolve o lugar do toque, no mundo, no quadro em que ele acontece. */
  seguir(t: number, raiz: Object3D, s: Solta | undefined): Vector3 | null {
    if (!s || t < s.em) {
      if (this.voo) this.prender();
      return null;
    }
    this.voo ??= this.sair(raiz, s);
    const { de, giro, escala, fim, altura, toque, parada } = this.voo;
    const tau = t - s.em;
    const solto = v(s.impulso);
    const no1 = Math.min(tau, toque);
    const lugar = de.clone().addScaledVector(solto, no1);
    lugar.y -= (GRAVIDADE * no1 * no1) / 2;
    if (tau > toque) {
      const no2 = Math.min(tau, parada) - toque;
      const subida = ((parada - toque) * GRAVIDADE) / 2;
      lugar.addScaledVector(new Vector3(solto.x, 0, solto.z), no2 * 0.4);
      lugar.y = altura + subida * no2 - (GRAVIDADE * no2 * no2) / 2;
    }
    const s1 = MathUtils.clamp(tau / parada, 0, 1);
    const eixo = new Vector3(solto.z, 0, -solto.x);
    if (eixo.lengthSq() < 0.01) eixo.copy(X);
    const rotacao = new Quaternion()
      .setFromAxisAngle(eixo.normalize(), Math.PI * 2 * (s.voltas ?? 1) * s1)
      .multiply(giro.clone().slerp(fim, s1 * s1 * (3 - 2 * s1)));
    // A lâmina cravada ainda vibra um pouco.
    if (s.cravar && tau > toque) {
      const resto = tau - toque;
      rotacao.premultiply(new Quaternion().setFromAxisAngle(X, 0.16 * Math.sin(resto * 62) * Math.exp(-resto * 9)));
    }
    const matriz = new Matrix4().compose(lugar, rotacao, escala).premultiply(raiz.matrixWorld);
    this.no.parent!.updateWorldMatrix(true, false);
    matriz.premultiply(this.no.parent!.matrixWorld.clone().invert()).decompose(this.no.position, this.no.quaternion, this.no.scale);
    this.no.updateWorldMatrix(false, true);
    if (tau < toque || this.voo.tocou) return null;
    this.voo.tocou = true;
    return raiz.localToWorld(lugar.setY(0.02));
  }

  private sair(raiz: Object3D, s: Solta): Voo {
    // Já no ar, não vai junto com a cabeça ou o braço de onde saiu.
    this.no.userData.solta = true;
    this.no.updateWorldMatrix(true, false);
    const [de, giro, escala] = [new Vector3(), new Quaternion(), new Vector3()];
    raiz.matrixWorld.clone().invert().multiply(this.no.matrixWorld).decompose(de, giro, escala);
    const rumo = MathUtils.degToRad(s.rumo ?? 30);
    const frente = new Vector3(Math.sin(rumo), 0, Math.cos(rumo));
    const coroa = s.oque === 'coroa';
    // Deitadas: a coroa de lado, a espada com a face para cima. Cravada, de ponta e um pouco inclinada.
    const fim = s.cravar ? entre(base(Y, X), base(frente.clone().multiplyScalar(0.3).setY(-0.95), frente)) : entre(base(Y, X), base(coroa ? frente.clone().setY(0.18) : frente, Y));
    const altura = s.cravar ? this.cravada : coroa ? 0.07 : 0.03;
    const cai = Math.max(0, de.y - altura);
    const toque = (s.impulso[1] + Math.sqrt(s.impulso[1] ** 2 + 2 * GRAVIDADE * cai)) / GRAVIDADE;
    const batida = toque * GRAVIDADE - s.impulso[1];
    const parada = s.cravar ? toque : toque + (2 * batida * (coroa ? 0.36 : 0.2)) / GRAVIDADE;
    return { de, giro, escala, fim, altura, toque, parada, tocou: false };
  }

  private prender(): void {
    this.voo = null;
    this.no.userData.solta = false;
    this.no.position.copy(this.preso.lugar);
    this.no.quaternion.copy(this.preso.giro);
    this.no.scale.copy(this.preso.escala);
    this.no.updateWorldMatrix(false, true);
  }
}
