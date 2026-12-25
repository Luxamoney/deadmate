import type { Cor } from '../regras/regras';

/** Quem responde a uma captura recebe de volta o tempo que o duelo ocupa na tela. */
export const DESCONTO_DO_DUELO = 4000;

/**
 * Tempo que resta a cada lado. O primeiro lance de cada um não gasta relógio.
 * `capturou[i]` diz se o lance i foi uma captura; `ate`, a hora atual, ou null se a partida acabou.
 */
export function tempoRestante(total: number, horas: readonly number[], capturou: readonly boolean[], ate: number | null): Record<Cor, number> {
  const resta: Record<Cor, number> = { brancas: total, pretas: total };
  const gastar = (i: number, fim: number) => {
    if (i < 2) return;
    const desconto = capturou[i - 1] ? DESCONTO_DO_DUELO : 0;
    resta[i % 2 === 0 ? 'brancas' : 'pretas'] -= Math.max(0, fim - horas[i - 1]! - desconto);
  };
  horas.forEach((hora, i) => gastar(i, hora));
  if (ate !== null) gastar(horas.length, ate);
  return resta;
}

export function escreverTempo(ms: number): string {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}
