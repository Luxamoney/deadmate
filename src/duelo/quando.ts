import type { Lance, Tipo } from '../regras/regras';

const VALOR: Record<Tipo, number> = { peao: 1, cavalo: 3, bispo: 3, torre: 5, dama: 9, rei: 100 };

export type Motivo = 'dama' | 'pequena-vence-grande' | 'xeque' | 'passagem' | 'vinganca';

/**
 * Por que a última captura merece uma finalização, ou null para o golpe comum.
 * Depende só dos lances da partida: no duelo online, os dois jogadores veem a mesma cena.
 */
export function motivoDaFinalizacao(lances: readonly Lance[]): Motivo | null {
  const lance = lances.at(-1);
  if (!lance?.capturada) return null;
  if (lance.capturada.peca === 'dama') return 'dama';
  if (VALOR[lance.peca] < VALOR[lance.capturada.peca]) return 'pequena-vence-grande';
  if (/[+#]/.test(lance.notacao)) return 'xeque';
  if (lance.capturada.casa !== lance.para) return 'passagem';
  // Trocas são comuns demais: só vira cena a que devolve, na mesma casa, uma torre ou dama perdida no lance anterior.
  const antes = lances.at(-2);
  if (antes?.capturada && antes.para === lance.capturada.casa && VALOR[antes.capturada.peca] >= VALOR.torre) return 'vinganca';
  return null;
}
