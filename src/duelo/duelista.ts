import { type Object3D, Quaternion, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { base, entre } from './boneco';
import { type Lado, LADOS, Nobre, type Panos, type Tons } from './nobre';
import type { PoseDupla } from './pose';
import { PecaSolta, type Solta } from './solta';

/** Do punho até a ponta de cada espada. */
const ATE_A_PONTA = 0.82;
/** O modelo vem andando na ponta dos pés; aqui ela fica de pé, de salto. */
const TORNOZELO: Record<Lado, Vector3> = { l: new Vector3(0.1, 0.115, 0), r: new Vector3(-0.1, 0.115, 0) };
const PONTA_DO_PE = new Vector3(0, -0.62, 0.78);
const ACIMA_DO_PE = new Vector3(0, 1, 0);
const PANOS = 8;

const TONS: Record<Cor, Tons> = {
  brancas: { vestido: '#2a5fc4', manto: '#122f66', veu: '#cfc6b4', joia: '#2f6fe0', gravura: '#5aa6ff' },
  pretas: { vestido: '#a81319', manto: '#430a0f', veu: '#2e2427', joia: '#d2202a', gravura: '#ff4a2a' },
};

/** A dama: rainha sem rosto, de véu e coroa, com uma espada em cada mão. */
export class Duelista extends Nobre {
  readonly porte = 1.06;
  private readonly pes: Record<Lado, Quaternion>;
  private readonly saia: Panos;
  private pose!: PoseDupla;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, { corpo: 'rainha', tons: TONS[cor], tornozelo: TORNOZELO });
    // A da direita acaba em ponta; a da esquerda, em machado.
    const nas = { l: this.osso('espada_l').no, r: this.osso('espada_r').no };
    for (const l of LADOS) this.osso(`arma_${l}`).no.add(nas[l]);
    const coroa = this.osso('coroa').no;
    this.osso('head').no.attach(coroa);
    Object.assign(this.pecas, { coroa: new PecaSolta(coroa), direita: new PecaSolta(nas.r), esquerda: new PecaSolta(nas.l) });

    const pe = (lado: Lado) => {
      const ponta = new Vector3(0, 1, 0).applyQuaternion(this.osso(`foot_${lado}`).giro);
      return entre(base(ponta, ACIMA_DO_PE), base(PONTA_DO_PE, ACIMA_DO_PE));
    };
    this.pes = { l: pe('l'), r: pe('r') };
    this.saia = this.pendurar(Array.from({ length: PANOS }, (_, k) => `pano_${k}`), 'pelvis', 0.3277);
  }

  posar(p: PoseDupla, t: number, soltas: readonly Solta[] = []): void {
    this.pose = p;
    this.posarCorpo(p, t, soltas);
  }

  protected override pisar(lado: Lado, giroDoPe: Quaternion): Quaternion {
    return giroDoPe.multiply(this.pes[lado]);
  }

  protected bracos(tronco: Quaternion): void {
    const p = this.pose;
    this.braco('r', p.maoD, p.lamina, p.face, tronco);
    this.braco('l', p.maoE, p.laminaE, p.faceE, tronco);
  }

  protected balancar(t: number, bacia: Quaternion, _tronco: Quaternion, volta: Quaternion): void {
    this.ondular(this.saia, t, volta.clone().multiply(bacia), volta, this.pernas(0.135, 0.19));
  }

  pontoDaArma(fracao: number): Vector3 {
    return this.naLamina('r', ATE_A_PONTA * fracao);
  }

  override pontoDaOutraArma(fracao: number): Vector3 {
    return this.naLamina('l', ATE_A_PONTA * fracao);
  }

  /** Apara com as lâminas cruzadas. */
  defesa(): Vector3 {
    return this.pontoDaArma(0.5).lerp(this.pontoDaOutraArma(0.5), 0.5);
  }
}
