import {
  Regras,
  type Casa,
  type Cor,
  type Destino,
  type Lance,
  type PecaNaCasa,
  type Promocao,
  type Situacao,
} from '../regras/regras';

export interface Estado extends Situacao {
  selecionada: Casa | null;
  destinos: Destino[];
  ultimoLance: Lance | null;
  /** Peças que cada lado já capturou. */
  capturas: Record<Cor, PecaNaCasa['tipo'][]>;
  promocaoPendente: { de: Casa; para: Casa; cor: Cor } | null;
  animando: boolean;
  podeVoltar: boolean;
  /** Lado jogado pelo computador; null quando são duas pessoas. */
  computador: Cor | null;
}

export type Evento =
  | { tipo: 'estado'; estado: Estado }
  | { tipo: 'lance'; lance: Lance }
  | { tipo: 'posicao'; pecas: PecaNaCasa[] };

export class Partida {
  private regras: Regras;
  private lances: Lance[] = [];
  private selecionada: Casa | null = null;
  private promocaoPendente: Estado['promocaoPendente'] = null;
  private animando = false;
  private computador: Cor | null = null;
  private readonly ouvintes = new Set<(e: Evento) => void>();

  constructor(fen?: string) {
    this.regras = new Regras(fen);
  }

  ouvir(fn: (e: Evento) => void): () => void {
    this.ouvintes.add(fn);
    return () => this.ouvintes.delete(fn);
  }

  pecas(): PecaNaCasa[] {
    return this.regras.pecas();
  }

  estado(): Estado {
    const capturas: Estado['capturas'] = { brancas: [], pretas: [] };
    for (const l of this.lances) if (l.capturada) capturas[l.cor].push(l.capturada.peca);
    return {
      ...this.regras.situacao(),
      selecionada: this.selecionada,
      destinos: this.selecionada ? this.regras.destinos(this.selecionada) : [],
      ultimoLance: this.lances.at(-1) ?? null,
      capturas,
      promocaoPendente: this.promocaoPendente,
      animando: this.animando,
      podeVoltar: !this.animando && this.lances.some((l) => l.cor !== this.computador),
      computador: this.computador,
    };
  }

  /** Depois de um xeque-mate, a peça que o deu e a casa do rei vencido. */
  mate(): { algoz: PecaNaCasa; rei: Casa } | null {
    const { resultado, casaDoRei } = this.regras.situacao();
    const algoz = resultado.tipo === 'mate' ? this.regras.quemDaXeque(this.lances.at(-1)?.para) : null;
    return algoz && { algoz, rei: casaDoRei };
  }

  tocar(casa: Casa | null): void {
    if (this.animando || this.promocaoPendente) return;
    const { vez, resultado } = this.regras.situacao();
    if (resultado.tipo !== 'andamento' || vez === this.computador) return;

    const de = this.selecionada;
    const destino = de && casa ? this.regras.destinos(de).find((d) => d.casa === casa) : undefined;
    if (de && destino) {
      if (destino.promocao) {
        this.promocaoPendente = { de, para: destino.casa, cor: vez };
        this.avisarEstado();
      } else {
        this.jogar(de, destino.casa);
      }
      return;
    }

    const propria = casa !== null && this.regras.pecaEm(casa)?.cor === vez;
    const nova = propria && casa !== de ? casa : null;
    if (nova === de) return;
    this.selecionada = nova;
    this.avisarEstado();
  }

  /** Com null, cancela e o peão continua no lugar. */
  escolherPromocao(peca: Promocao | null): void {
    const pendente = this.promocaoPendente;
    if (!pendente) return;
    this.promocaoPendente = null;
    if (peca) this.jogar(pendente.de, pendente.para, peca);
    else this.avisarEstado();
  }

  /** Posições em FEN quando é a vez de o computador pensar; null nos outros momentos. */
  vezDoComputador(): string[] | null {
    const { vez, resultado } = this.regras.situacao();
    return !this.animando && vez === this.computador && resultado.tipo === 'andamento' ? this.regras.posicoes() : null;
  }

  jogarPeloComputador(de: Casa, para: Casa, promocao?: Promocao): void {
    if (this.vezDoComputador()) this.jogar(de, para, promocao);
  }

  /** A cena chama quando a animação do lance termina. */
  liberar(): void {
    if (!this.animando) return;
    this.animando = false;
    this.avisarEstado();
  }

  /** Contra o computador, volta até o último lance da pessoa, inclusive. */
  voltar(): void {
    if (!this.estado().podeVoltar) return;
    let desfeito: Lance | undefined;
    do {
      this.regras.desfazer();
      desfeito = this.lances.pop();
    } while (desfeito && desfeito.cor === this.computador);
    this.recomecarSelecao();
  }

  novaPartida(computador: Cor | null = this.computador): void {
    if (this.animando) return;
    this.computador = computador;
    this.regras = new Regras();
    this.lances = [];
    this.recomecarSelecao();
  }

  private recomecarSelecao(): void {
    this.selecionada = null;
    this.promocaoPendente = null;
    this.emitir({ tipo: 'posicao', pecas: this.pecas() });
    this.avisarEstado();
  }

  private jogar(de: Casa, para: Casa, promocao?: Promocao): void {
    const lance = this.regras.mover(de, para, promocao);
    if (!lance) return;
    this.lances.push(lance);
    this.selecionada = null;
    this.animando = true;
    this.avisarEstado();
    this.emitir({ tipo: 'lance', lance });
  }

  private avisarEstado(): void {
    this.emitir({ tipo: 'estado', estado: this.estado() });
  }

  private emitir(e: Evento): void {
    for (const fn of [...this.ouvintes]) fn(e);
  }
}
