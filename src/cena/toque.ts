import type { Casa } from '../regras/regras';

export interface Toque {
  /** Casa do tabuleiro sob o dedo. */
  chao: Casa | null;
  /** Casa da peça cujo corpo está sob o dedo. */
  peca: Casa | null;
}

/** Vista em ângulo, uma peça alta cobre a casa de trás. Os destinos válidos têm prioridade. */
export function resolverToque(toque: Toque, destinos: readonly Casa[]): Casa | null {
  for (const casa of [toque.chao, toque.peca]) if (casa && destinos.includes(casa)) return casa;
  return toque.peca ?? toque.chao;
}
