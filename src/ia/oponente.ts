import type { Jogada, Nivel } from './pensar';

export interface Pedido {
  id: number;
  posicoes: string[];
  nivel: Nivel;
}

export interface Resposta {
  id: number;
  jogada: Jogada | null;
}

/** Tempo mínimo entre os lances: uma resposta instantânea atropela quem está jogando. */
const PAUSA = 650;

export class Oponente {
  private trabalhador: Worker | null = null;
  private ultimo = 0;

  /** Chama `aoDecidir` com o lance, a não ser que o pedido seja cancelado antes. */
  pensar(posicoes: string[], nivel: Nivel, aoDecidir: (jogada: Jogada) => void): void {
    const id = ++this.ultimo;
    const inicio = performance.now();
    const entregar = (jogada: Jogada | null) => {
      setTimeout(() => {
        if (id === this.ultimo && jogada) aoDecidir(jogada);
      }, Math.max(0, PAUSA - (performance.now() - inicio)));
    };
    const naPagina = () => {
      void import('./pensar').then((m) => entregar(m.pensar(posicoes, nivel)));
    };
    try {
      this.trabalhador ??= new Worker(new URL('./trabalhador.ts', import.meta.url), { type: 'module' });
    } catch {
      return naPagina();
    }
    this.trabalhador.onmessage = ({ data }: MessageEvent<Resposta>) => {
      if (data.id === id) entregar(data.jogada);
    };
    // Navegador sem suporte: calcula na própria página, com uma pequena parada.
    this.trabalhador.onerror = () => {
      this.trabalhador = null;
      if (id === this.ultimo) naPagina();
    };
    this.trabalhador.postMessage({ id, posicoes, nivel } satisfies Pedido);
  }

  cancelar(): void {
    this.ultimo++;
  }
}
