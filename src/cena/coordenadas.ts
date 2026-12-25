import type { Casa } from '../regras/regras';

/** Uma casa mede 1 unidade. O centro do tabuleiro é a origem e as brancas ficam em z positivo. */
export function casaParaPosicao(casa: Casa): { x: number; z: number } {
  return { x: casa.charCodeAt(0) - 97 - 3.5, z: 4.5 - Number(casa[1]) };
}

export function posicaoParaCasa(x: number, z: number): Casa | null {
  const coluna = Math.floor(x + 4);
  const fileira = Math.floor(4 - z) + 1;
  if (coluna < 0 || coluna > 7 || fileira < 1 || fileira > 8) return null;
  return `${String.fromCharCode(97 + coluna)}${fileira}` as Casa;
}

export const TODAS_AS_CASAS: Casa[] = [...'abcdefgh'].flatMap((c) =>
  [...'12345678'].map((f) => `${c}${f}` as Casa),
);
