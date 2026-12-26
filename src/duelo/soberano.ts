import { type Object3D, Quaternion, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { base, entre, v } from './boneco';
import { type Lado, Nobre, type Panos, type Tons } from './nobre';
import type { PoseReal } from './pose';
import type { Perna } from './saia';
import { PecaSolta, type Solta } from './solta';

/** Do punho direito até a ponta do montante. */
const ATE_A_PONTA = 1.12;
/** O cabo acaba no pomo: a mão esquerda não pode ir além disto. */
const CABO = 0.165;
const TORNOZELO: Record<Lado, Vector3> = { l: new Vector3(0.13, 0.114, -0.02), r: new Vector3(-0.13, 0.114, -0.02) };
const FITAS_DA_CAPA = 5;

const TONS: Record<Cor, Tons> = {
  brancas: { vestido: '#1b3568', manto: '#1d4fb8', joia: '#2f6fe0', gravura: '#ffc766' },
  pretas: { vestido: '#6a1016', manto: '#9c0f16', metal: '#8f8a99', semCor: 0.88, joia: '#d2202a', gravura: '#ff7a2e' },
};

/** O rei: armadura de ouro, capa até o chão e uma espada longa nas duas mãos. */
export class Soberano extends Nobre {
  readonly porte = 1.18;
  private readonly capa: Panos;
  private readonly abas: Panos;
  private pose!: PoseReal;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, { corpo: 'rei_corpo', tons: TONS[cor], tornozelo: TORNOZELO });
    const montante = this.osso('montante').no;
    this.osso('arma_r').no.add(montante);
    const coroa = this.osso('coroa_do_rei').no;
    this.osso('head').no.attach(coroa);
    Object.assign(this.pecas, { coroa: new PecaSolta(coroa), direita: new PecaSolta(montante, 1.0) });

    // A capa abre para trás; as pontas dela, um pouco para os lados.
    const foras = Array.from({ length: FITAS_DA_CAPA }, (_, k) => new Vector3((k - 2) * -0.3, 0, -1));
    this.capa = this.pendurar(foras.map((_, k) => `capa_${k}`), 'spine_03', 0.44, foras.map((f, k) => f.setX(Math.sign(this.osso(`capa_${k}_2`).lugar.x) * Math.abs(f.x))), true);
    this.abas = this.pendurar(['aba_0', 'aba_1'], 'pelvis', 0.133, [new Vector3(0, 0, 1), new Vector3(0, 0, -1)]);
  }

  posar(p: PoseReal, t: number, soltas: readonly Solta[] = []): void {
    this.pose = p;
    this.posarCorpo(p, t, soltas);
  }

  protected bracos(tronco: Quaternion): void {
    const p = this.pose;
    this.braco('r', p.maoD, p.lamina, p.face, tronco);

    // A esquerda acompanha o cabo, abaixo da direita, ou vai solta para `maoE`.
    const { cabo, lamina } = this.armas.l;
    const [mao, antebraco] = [this.osso('hand_l').lugar, this.osso('lowerarm_l').lugar];
    const daMao = cabo.clone().sub(mao);
    const rumo = v(p.lamina).normalize();
    const alca = this.eixo.worldToLocal(this.pontoDaArma(0)).addScaledVector(rumo, -Math.min(CABO, p.pega[1]));
    let alvo = alca.clone();
    let punho = new Quaternion();
    // O giro da mão depende de onde fica o antebraço, e o contrário também: aproxima em três passos.
    for (let i = 0; i < 3; i++) {
      this.membro('upperarm_l', 'lowerarm_l', 'hand_l', alvo.clone().lerp(v(p.maoE), 1 - p.pega[0]), this.cotovelo('l', tronco));
      const novo = this.eixo.worldToLocal(this.lugarDoOsso('hand_l')).sub(this.eixo.worldToLocal(this.lugarDoOsso('lowerarm_l')));
      punho = entre(base(lamina, mao.clone().sub(antebraco)), base(rumo, novo));
      alvo = alca.clone().sub(daMao.clone().applyQuaternion(punho));
    }
    this.empunhar('l', punho);
  }

  protected balancar(t: number, bacia: Quaternion, tronco: Quaternion, volta: Quaternion): void {
    const pernas = this.pernas(0.17, 0.16);
    const costas: Perna = { de: this.aqui('pelvis'), ate: this.aqui('spine_03'), raio: 0.2 };
    this.ondular(this.abas, t, volta.clone().multiply(bacia), volta, pernas);
    this.ondular(this.capa, t, volta.clone().multiply(tronco), volta, [costas, ...pernas]);
  }

  pontoDaArma(fracao: number): Vector3 {
    return this.naLamina('r', ATE_A_PONTA * fracao);
  }

  /** Apara com o terço forte da lâmina. */
  defesa(): Vector3 {
    return this.pontoDaArma(0.45);
  }
}
