import type { Casa, Promocao } from '../regras/regras';
import { avaliar, VALORES } from './avaliar';
import { BISPO, CAVALO, DAMA, deOnde, nomeDaCasa, paraOnde, promocaoDo, Tabuleiro, TORRE } from './tabuleiro';

export type Nivel = 'facil' | 'medio' | 'dificil';

export interface Jogada {
  de: Casa;
  para: Casa;
  promocao?: Promocao;
}

/** `erro` é o quanto a nota de cada lance pode enganar, em centésimos de peão. */
const NIVEIS: Record<Nivel, { fundo: number; tempo: number; erro: number }> = {
  facil: { fundo: 1, tempo: 1000, erro: 130 },
  medio: { fundo: 3, tempo: 1500, erro: 35 },
  dificil: { fundo: 20, tempo: 1600, erro: 0 },
};
/** Nas primeiras jogadas, o difícil varia entre lances quase iguais, para as partidas não se repetirem. */
const ABERTURA = { fundo: 4, tempo: 1600, erro: 14 };

const PROMOCOES: Partial<Record<number, Promocao>> = { [DAMA]: 'dama', [TORRE]: 'torre', [BISPO]: 'bispo', [CAVALO]: 'cavalo' };
const MATE = 30000;
const FUNDO_MAXIMO = 48;
const TAMANHO = 1 << 18;
const [EXATA, NO_MINIMO, NO_MAXIMO] = [0, 1, 2] as const;

class SemTempo extends Error {}

class Busca {
  private readonly t: Tabuleiro;
  /** Assinaturas das posições da partida e do ramo atual, para enxergar repetições. */
  private readonly caminho: number[];
  private readonly chaves = new Float64Array(TAMANHO);
  private readonly notas = new Int16Array(TAMANHO);
  private readonly fundos = new Int8Array(TAMANHO);
  private readonly tipos = new Uint8Array(TAMANHO);
  private readonly melhores = new Int32Array(TAMANHO);
  private readonly historico = new Int32Array(128 * 128);
  private readonly matadores = new Int32Array(FUNDO_MAXIMO * 2 + 64);
  private nos = 0;

  constructor(posicoes: string[], private readonly limite: number) {
    this.t = new Tabuleiro(posicoes.at(-1)!);
    this.caminho = posicoes.slice(0, -1).map((f) => new Tabuleiro(f).assinatura);
  }

  raiz(): number[] {
    return this.t.lances().filter((l) => {
      const vale = this.t.fazer(l);
      if (vale) this.t.desfazer();
      return vale;
    });
  }

  /** Nota de cada lance. Com `folga`, também dá a nota certa dos que ficam perto do melhor. */
  notasDaRaiz(lances: number[], fundo: number, folga: number): { lance: number; nota: number }[] {
    let melhor = -MATE * 2;
    const notas = lances.map((lance) => {
      const nota = this.tentar(lance, fundo - 1, -MATE * 2, -(melhor - folga - 1), 1);
      melhor = Math.max(melhor, nota);
      return { lance, nota };
    });
    // Estável: entre notas iguais, fica na frente o que veio antes da busca mais rasa.
    return notas.sort((x, y) => y.nota - x.nota);
  }

  private tentar(lance: number, fundo: number, alfa: number, beta: number, distancia: number): number {
    this.caminho.push(this.t.assinatura);
    this.t.fazer(lance);
    try {
      return -this.buscar(fundo, alfa, beta, distancia, true);
    } finally {
      this.t.desfazer();
      this.caminho.pop();
    }
  }

  private conferirTempo(): void {
    if ((++this.nos & 1023) === 0 && performance.now() > this.limite) throw new SemTempo();
  }

  private repetida(): boolean {
    const { caminho, t } = this;
    const agora = t.assinatura;
    for (let i = caminho.length - 2; i >= Math.max(0, caminho.length - t.relogio); i -= 2) if (caminho[i] === agora) return true;
    return false;
  }

  private buscar(fundo: number, alfa: number, beta: number, distancia: number, podePular: boolean): number {
    const { t } = this;
    if (t.relogio >= 100 || this.repetida()) return 0;
    const xeque = t.emXeque();
    if (xeque && distancia < FUNDO_MAXIMO) fundo++;
    if (fundo <= 0 || distancia >= FUNDO_MAXIMO) return this.acalmar(alfa, beta, distancia);
    this.conferirTempo();

    const chave = t.assinatura;
    const vaga = chave % TAMANHO;
    let sugerido = 0;
    if (this.chaves[vaga] === chave) {
      sugerido = this.melhores[vaga]!;
      if (this.fundos[vaga]! >= fundo) {
        // O mate é guardado contando a partir desta posição, e não do começo da busca.
        const guardada = this.notas[vaga]!;
        const nota = Math.abs(guardada) > MATE - 200 ? guardada - Math.sign(guardada) * distancia : guardada;
        const tipo = this.tipos[vaga];
        if (tipo === EXATA || (tipo === NO_MINIMO && nota >= beta) || (tipo === NO_MAXIMO && nota <= alfa)) return nota;
      }
    }

    // Se nem deixando o rival jogar duas vezes a posição piora, não vale a pena olhar mais fundo.
    if (podePular && !xeque && fundo >= 3 && beta < MATE - 200 && this.temPecas() && avaliar(t) >= beta) {
      this.caminho.push(chave);
      t.pularVez();
      let nota: number;
      try {
        nota = -this.buscar(fundo - 3, -beta, -beta + 1, distancia + 1, false);
      } finally {
        t.voltarVez();
        this.caminho.pop();
      }
      if (nota >= beta) return beta;
    }

    const lances = this.ordenar(t.lances(), sugerido, distancia);
    const inicial = alfa;
    let melhor = -MATE * 2;
    let escolhido = 0;
    let feitos = 0;
    for (const l of lances) {
      const quieto = !t.captura(l) && !promocaoDo(l);
      this.caminho.push(chave);
      if (!t.fazer(l)) {
        this.caminho.pop();
        continue;
      }
      feitos++;
      let nota: number;
      try {
        if (feitos === 1) nota = -this.buscar(fundo - 1, -beta, -alfa, distancia + 1, true);
        else {
          // Os últimos da fila raramente são bons: uma olhada rasa primeiro, e a completa só se surpreenderem.
          const menos = quieto && !xeque && fundo >= 3 && feitos > 4 ? (feitos > 12 ? 2 : 1) : 0;
          nota = -this.buscar(fundo - 1 - menos, -alfa - 1, -alfa, distancia + 1, true);
          if (nota > alfa && (menos || nota < beta)) nota = -this.buscar(fundo - 1, -beta, -alfa, distancia + 1, true);
        }
      } finally {
        t.desfazer();
        this.caminho.pop();
      }
      if (nota > melhor) {
        melhor = nota;
        escolhido = l;
      }
      if (nota > alfa) alfa = nota;
      if (alfa >= beta) {
        if (quieto) {
          if (this.matadores[distancia * 2] !== l) {
            this.matadores[distancia * 2 + 1] = this.matadores[distancia * 2]!;
            this.matadores[distancia * 2] = l;
          }
          const i = deOnde(l) * 128 + paraOnde(l);
          this.historico[i] = Math.min(90000, this.historico[i]! + fundo * fundo);
        }
        break;
      }
    }
    if (!feitos) return xeque ? distancia - MATE : 0;

    this.chaves[vaga] = chave;
    this.fundos[vaga] = fundo;
    this.melhores[vaga] = escolhido;
    this.tipos[vaga] = melhor >= beta ? NO_MINIMO : melhor > inicial ? EXATA : NO_MAXIMO;
    this.notas[vaga] = Math.abs(melhor) > MATE - 200 ? melhor + Math.sign(melhor) * distancia : melhor;
    return melhor;
  }

  /** No fim do cálculo, segue só as capturas, para não parar no meio de uma troca. */
  private acalmar(alfa: number, beta: number, distancia: number): number {
    this.conferirTempo();
    const { t } = this;
    const parada = avaliar(t);
    if (parada >= beta || distancia > FUNDO_MAXIMO + 30) return parada;
    let melhor = parada;
    alfa = Math.max(alfa, parada);
    for (const l of this.ordenar(t.lances(true), 0, 0)) {
      const ganho = VALORES[Math.abs(t.casas[paraOnde(l)]!)]! + (promocaoDo(l) ? 800 : 0);
      if (parada + ganho + 200 < alfa || !t.fazer(l)) continue;
      const nota = -this.acalmar(-beta, -alfa, distancia + 1);
      t.desfazer();
      melhor = Math.max(melhor, nota);
      alfa = Math.max(alfa, nota);
      if (alfa >= beta) break;
    }
    return melhor;
  }

  private ordenar(lances: number[], sugerido: number, distancia: number): number[] {
    const { casas } = this.t;
    const peso = (l: number) => {
      if (l === sugerido) return 1e9;
      if (this.t.captura(l) || promocaoDo(l)) {
        return 1e6 + VALORES[Math.abs(casas[paraOnde(l)]!)]! * 10 + VALORES[promocaoDo(l)]! * 10 - Math.abs(casas[deOnde(l)]!);
      }
      if (l === this.matadores[distancia * 2] || l === this.matadores[distancia * 2 + 1]) return 1e5;
      return this.historico[deOnde(l) * 128 + paraOnde(l)]!;
    };
    return lances
      .map((l) => [l, peso(l)] as const)
      .sort((x, y) => y[1] - x[1])
      .map(([l]) => l);
  }

  /** Só com rei e peões, passar a vez pode ser vantagem; aí o atalho enganaria. */
  private temPecas(): boolean {
    return this.t.casas.some((p, c) => !(c & 0x88) && p * this.t.vez > 1 && p * this.t.vez < 6);
  }
}

/**
 * Escolhe o lance da IA. `posicoes` são as posições da partida em FEN, da primeira à atual.
 * `sorte` devolve de 0 a 1, como Math.random; os testes passam um valor fixo.
 */
export function pensar(posicoes: string[], nivel: Nivel, sorte: () => number = Math.random): Jogada | null {
  const abertura = nivel === 'dificil' && posicoes.length <= 8;
  const { fundo, tempo, erro } = abertura ? ABERTURA : NIVEIS[nivel];
  const busca = new Busca(posicoes, performance.now() + tempo);
  let notas = busca.raiz().map((lance) => ({ lance, nota: 0 }));
  if (!notas.length) return null;
  try {
    for (let f = 1; f <= fundo && notas.length > 1; f++) {
      notas = busca.notasDaRaiz(notas.map((n) => n.lance), f, erro * 2);
      // Mate à vista: não há o que melhorar.
      if (Math.abs(notas[0]!.nota) > MATE - 200 && f > 2) break;
    }
  } catch (e) {
    // Acabou o tempo: vale a última volta completa.
    if (!(e instanceof SemTempo)) throw e;
  }
  const { lance } = notas
    .map(({ lance, nota }) => ({ lance, nota: nota + (sorte() * 2 - 1) * erro }))
    .reduce((x, y) => (y.nota > x.nota ? y : x));
  const promocao = PROMOCOES[promocaoDo(lance)];
  return {
    de: nomeDaCasa(deOnde(lance)) as Casa,
    para: nomeDaCasa(paraOnde(lance)) as Casa,
    ...(promocao && { promocao }),
  };
}
