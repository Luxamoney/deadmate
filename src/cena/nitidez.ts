/** Quadros medidos antes de cada decisão. */
const AMOSTRA = 24;
/** Um salto maior que este é a aba voltando do segundo plano, não lentidão. */
const INTERRUPCAO = 400;
/** Abaixo de 25 quadros por segundo o duelo está lento; 30 é o limite de muitos celulares para poupar bateria. */
const LENTO = 40;
/** Acima da nitidez de partida, só vale continuar se o duelo seguir bem fluido. */
const PESADO = 24;
const FOLGADO = 20;
/** Faixa de quem está preso em 30 quadros, como o iPhone no modo de pouca energia. */
const preso = (tempo: number) => tempo > 31 && tempo < 37;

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
  /** O aparelho limita os quadros por conta própria: 30 por segundo não é sinal de peso. */
  private limitado = false;
  private posando = false;
  private posePesada = false;
  private lento = false;

  constructor(densidade: number) {
    this.maxima = Math.min(densidade, 3);
    this.niveis = [1.5, 2, 2.5].filter((n) => n < this.maxima).concat(this.maxima);
    this.partida = Math.max(0, this.niveis.filter((n) => n <= 2).length - 1);
    this.nivel = this.partida;
    this.teto = this.niveis.length - 1;
  }

  get duelo(): number {
    if (this.posando) return this.maxima;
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
    this.posando = false;
    this.mediana = Infinity;
    this.recomecarMedida();
  }

  /**
   * Recebe a hora de cada quadro do duelo, em milissegundos, e se os lutadores já estão na pose final,
   * que usa a nitidez máxima enquanto o aparelho aguentar. Devolve se a nitidez mudou.
   */
  quadro(agora: number, pose = false): boolean {
    const posar = pose && !this.posePesada && !this.lento && this.nivel >= this.partida;
    if (posar !== this.posando) {
      const antes = this.duelo;
      this.posando = posar;
      this.recomecarMedida();
      return this.duelo !== antes;
    }
    const tempo = this.anterior === null ? null : agora - this.anterior;
    this.anterior = agora;
    if (tempo === null || tempo > INTERRUPCAO) return false;
    this.tempos.push(tempo);
    if (this.posando) return this.conferirPose();
    if (this.tempos.length < AMOSTRA) return false;
    // A mediana ignora engasgos soltos, que menos pixels não resolveriam.
    this.mediana = this.tempos.sort((a, b) => a - b)[AMOSTRA / 2]!;
    this.tempos = [];
    return this.decidir();
  }

  terminar(): void {
    if (this.mediana < FOLGADO) this.limitado = false;
    else if (this.nivel >= this.partida && preso(this.mediana)) this.limitado = true;
    else return;
    if (this.nivel < this.teto) this.nivel++;
  }

  /** O primeiro quadro é o da troca de nitidez, e não conta. */
  private conferirPose(): boolean {
    const [, ...tempos] = this.tempos;
    if (tempos.length < 6 || tempos.filter((t) => t > LENTO).length <= tempos.length / 2) return false;
    this.posePesada = true;
    this.posando = false;
    this.recomecarMedida();
    return this.duelo !== this.maxima;
  }

  private decidir(): boolean {
    if (this.antes !== null && this.mediana > this.antes * 0.9) {
      if (this.nivel < this.partida) this.naoAdianta = true;
      else {
        this.limitado = true;
        this.teto = this.nivel + 1;
      }
      return this.mudar(+1);
    }
    this.antes = null;
    if (this.nivel > this.partida) {
      if (this.mediana <= PESADO || (this.limitado && preso(this.mediana))) return false;
      this.teto = this.nivel - 1;
      return this.baixar();
    }
    if (this.mediana > LENTO) this.lento = true;
    if (this.mediana <= LENTO || this.nivel === 0 || this.naoAdianta) return false;
    return this.baixar();
  }

  private baixar(): true {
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
