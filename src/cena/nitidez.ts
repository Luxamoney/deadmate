/** Quadros medidos antes de cada decisão. */
const AMOSTRA = 24;
/** Um salto maior que este é a aba voltando do segundo plano, não lentidão. */
const INTERRUPCAO = 400;
/** Abaixo de 25 quadros por segundo o duelo está lento; 30 é o limite de muitos celulares para poupar bateria. */
const LENTO = 40;
/** Acima da nitidez de partida, só vale continuar se o duelo seguir bem fluido. */
const PESADO = 24;
const FOLGADO = 20;

/**
 * Escolhe quantos pixels desenhar para cada ponto da tela. Baixa nos duelos só quando o
 * aparelho está mesmo lento e isso o deixa mais rápido; quando sobra folga, devolve.
 */
export class Nitidez {
  private readonly maxima: number;
  private readonly niveis: number[];
  private readonly partida: number;
  private nivel: number;
  private teto: number;
  private tempos: number[] = [];
  private anterior: number | null = null;
  private mediana = Infinity;
  /** Mediana de antes de baixar, para saber se adiantou. */
  private antes: number | null = null;
  private naoAdianta = false;
  private lento = false;

  constructor(densidade: number) {
    this.maxima = Math.min(densidade, 3);
    this.niveis = [1.5, 2, 2.5].filter((n) => n < this.maxima).concat(this.maxima);
    this.partida = Math.max(0, this.niveis.filter((n) => n <= 2).length - 1);
    this.nivel = this.partida;
    this.teto = this.niveis.length - 1;
  }

  get duelo(): number {
    return this.niveis[this.nivel]!;
  }

  get tabuleiro(): number {
    return this.nivel < this.partida ? Math.min(this.maxima, 2) : this.maxima;
  }

  /** Se o aparelho aguenta o detalhe miúdo das armaduras. Depois de um duelo lento, não volta. */
  get capricho(): boolean {
    return !this.lento;
  }

  comecar(): void {
    this.antes = null;
    this.mediana = Infinity;
    this.recomecarMedida();
  }

  /** Recebe a hora de cada quadro do duelo, em milissegundos. Devolve se a nitidez mudou. */
  quadro(agora: number): boolean {
    const tempo = this.anterior === null ? null : agora - this.anterior;
    this.anterior = agora;
    if (tempo === null || tempo > INTERRUPCAO) return false;
    this.tempos.push(tempo);
    if (this.tempos.length < AMOSTRA) return false;
    // A mediana ignora engasgos soltos, que menos pixels não resolveriam.
    this.mediana = this.tempos.sort((a, b) => a - b)[AMOSTRA / 2]!;
    this.tempos = [];
    return this.decidir();
  }

  terminar(): void {
    if (this.mediana < FOLGADO && this.nivel < this.teto) this.nivel++;
  }

  private decidir(): boolean {
    if (this.antes !== null && this.mediana > this.antes * 0.9) {
      this.naoAdianta = true;
      return this.mudar(+1);
    }
    this.antes = null;
    if (this.nivel > this.partida) {
      if (this.mediana <= PESADO) return false;
      this.teto = this.nivel - 1;
      return this.mudar(-1);
    }
    if (this.mediana > LENTO) this.lento = true;
    if (this.mediana <= LENTO || this.nivel === 0 || this.naoAdianta) return false;
    const antes = this.mediana;
    this.mudar(-1);
    this.antes = antes;
    return true;
  }

  private mudar(passo: number): true {
    this.nivel += passo;
    this.antes = null;
    this.recomecarMedida();
    return true;
  }

  private recomecarMedida(): void {
    this.tempos = [];
    this.anterior = null;
  }
}
