import { motivoDaFinalizacao } from '../duelo/quando';
import {
  escreverLance,
  lerLance,
  Regras,
  type Casa,
  type Cor,
  type Destino,
  type Lance,
  type PecaNaCasa,
  type Promocao,
  type Resultado,
  type Situacao,
} from '../regras/regras';

/** Quem joga do outro lado. */
export interface Oponente {
  tipo: 'computador' | 'online';
  cor: Cor;
}

export interface Estado extends Situacao {
  selecionada: Casa | null;
  destinos: Destino[];
  ultimoLance: Lance | null;
  /** Peças que cada lado já capturou. */
  capturas: Record<Cor, PecaNaCasa['tipo'][]>;
  promocaoPendente: { de: Casa; para: Casa; cor: Cor } | null;
  animando: boolean;
  podeVoltar: boolean;
  /** null só nos testes, quando os dois lados se movem aqui. */
  oponente: Oponente | null;
}

export type Evento =
  | { tipo: 'estado'; estado: Estado }
  | { tipo: 'lance'; lance: Lance; /** A captura merece uma finalização. */ finaliza: boolean }
  | { tipo: 'posicao'; pecas: PecaNaCasa[] }
  /** O outro aparelho mandou um lance que as regras não aceitam. */
  | { tipo: 'invalido' };

export class Partida {
  private regras: Regras;
  private lances: Lance[] = [];
  private selecionada: Casa | null = null;
  private promocaoPendente: Estado['promocaoPendente'] = null;
  private animando = false;
  private oponente: Oponente | null = null;
  /** Fim decidido fora do tabuleiro, como desistência ou tempo. */
  private fimForaDoTabuleiro: Resultado | null = null;
  /** Lances do duelo online que chegaram durante uma animação. */
  private recebidos: readonly string[] | null = null;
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

  lancesFeitos(): number {
    return this.lances.length;
  }

  estado(): Estado {
    const capturas: Estado['capturas'] = { brancas: [], pretas: [] };
    for (const l of this.lances) if (l.capturada) capturas[l.cor].push(l.capturada.peca);
    return {
      ...this.situacao(),
      selecionada: this.selecionada,
      destinos: this.selecionada ? this.regras.destinos(this.selecionada) : [],
      ultimoLance: this.lances.at(-1) ?? null,
      capturas,
      promocaoPendente: this.promocaoPendente,
      animando: this.animando,
      podeVoltar: !this.animando && this.oponente?.tipo !== 'online' && this.lances.some((l) => l.cor !== this.oponente?.cor),
      oponente: this.oponente,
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
    const { vez, resultado } = this.situacao();
    if (resultado.tipo !== 'andamento' || vez === this.oponente?.cor) return;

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
    const { vez, resultado } = this.situacao();
    const { tipo, cor } = this.oponente ?? {};
    return !this.animando && tipo === 'computador' && vez === cor && resultado.tipo === 'andamento' ? this.regras.posicoes() : null;
  }

  jogarPeloComputador(de: Casa, para: Casa, promocao?: Promocao): void {
    if (this.vezDoComputador()) this.jogar(de, para, promocao);
  }

  /** A cena chama quando a animação do lance termina. */
  liberar(): void {
    if (!this.animando) return;
    this.animando = false;
    this.avisarEstado();
    this.aplicarRecebidos();
  }

  /**
   * Deixa a partida igual à lista de lances da sala. O último lance novo é animado; se vários chegaram
   * juntos, como na volta de uma queda de conexão, os anteriores só aparecem prontos no tabuleiro.
   */
  sincronizar(lances: readonly string[], animar = true): void {
    this.recebidos = lances;
    if (!this.animando) this.aplicarRecebidos(animar);
  }

  /** Só vale se o tabuleiro ainda não decidiu a partida. */
  encerrar(resultado: Resultado): void {
    if (this.situacao().resultado.tipo !== 'andamento') return;
    this.fimForaDoTabuleiro = resultado;
    this.selecionada = null;
    this.promocaoPendente = null;
    this.avisarEstado();
  }

  /** Contra o computador, volta até o último lance da pessoa, inclusive. */
  voltar(): void {
    if (!this.estado().podeVoltar) return;
    let desfeito: Lance | undefined;
    do {
      this.regras.desfazer();
      desfeito = this.lances.pop();
    } while (desfeito && desfeito.cor === this.oponente?.cor);
    this.recomecarSelecao();
  }

  novaPartida(oponente: Oponente | null = this.oponente): void {
    if (this.animando) return;
    this.oponente = oponente;
    this.fimForaDoTabuleiro = null;
    this.recebidos = null;
    this.regras = new Regras();
    this.lances = [];
    this.recomecarSelecao();
  }

  private situacao(): Situacao {
    const situacao = this.regras.situacao();
    const fim = this.fimForaDoTabuleiro;
    return fim && situacao.resultado.tipo === 'andamento' ? { ...situacao, resultado: fim } : situacao;
  }

  private aplicarRecebidos(animar = true): void {
    const lances = this.recebidos;
    if (!lances) return;
    this.recebidos = null;
    const iguais = this.lances.findIndex((l, i) => escreverLance(l) !== lances[i]);
    if (iguais !== -1) {
      // A sala recusou um lance feito aqui; vale o que está lá.
      this.regras = new Regras();
      this.lances = [];
    }
    const novos = lances.slice(this.lances.length);
    const ultimo = animar && iguais === -1 ? novos.pop() : undefined;
    for (const texto of novos) {
      const { de, para, promocao } = lerLance(texto);
      const lance = this.regras.mover(de, para, promocao);
      if (!lance) return this.recusar();
      this.lances.push(lance);
    }
    if (novos.length || iguais !== -1) this.recomecarSelecao();
    if (ultimo) {
      const { de, para, promocao } = lerLance(ultimo);
      if (!this.jogar(de, para, promocao)) this.recusar();
    }
  }

  private recusar(): void {
    this.recomecarSelecao();
    this.emitir({ tipo: 'invalido' });
  }

  private recomecarSelecao(): void {
    this.selecionada = null;
    this.promocaoPendente = null;
    this.emitir({ tipo: 'posicao', pecas: this.pecas() });
    this.avisarEstado();
  }

  private jogar(de: Casa, para: Casa, promocao?: Promocao): boolean {
    const lance = this.regras.mover(de, para, promocao);
    if (!lance) return false;
    this.lances.push(lance);
    this.selecionada = null;
    this.animando = true;
    this.avisarEstado();
    this.emitir({ tipo: 'lance', lance, finaliza: motivoDaFinalizacao(this.lances) !== null });
    return true;
  }

  private avisarEstado(): void {
    this.emitir({ tipo: 'estado', estado: this.estado() });
  }

  private emitir(e: Evento): void {
    for (const fn of [...this.ouvintes]) fn(e);
  }
}
