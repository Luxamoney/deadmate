import { BISPO, DAMA, PEAO, REI, type Tabuleiro } from './tabuleiro';

/** Valor de cada peça, em centésimos de peão. */
export const VALORES = [0, 100, 320, 330, 500, 900, 0];

/** Bônus por casa, vistos pelas brancas, da oitava fileira para a primeira. */
const CASAS = [
  [],
  [
    0, 0, 0, 0, 0, 0, 0, 0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
    5, 5, 10, 25, 25, 10, 5, 5,
    0, 0, 0, 20, 20, 0, 0, 0,
    5, -5, -10, 0, 0, -10, -5, 5,
    5, 10, 10, -20, -20, 10, 10, 5,
    0, 0, 0, 0, 0, 0, 0, 0,
  ],
  [
    -50, -40, -30, -30, -30, -30, -40, -50,
    -40, -20, 0, 0, 0, 0, -20, -40,
    -30, 0, 10, 15, 15, 10, 0, -30,
    -30, 5, 15, 20, 20, 15, 5, -30,
    -30, 0, 15, 20, 20, 15, 0, -30,
    -30, 5, 10, 15, 15, 10, 5, -30,
    -40, -20, 0, 5, 5, 0, -20, -40,
    -50, -40, -30, -30, -30, -30, -40, -50,
  ],
  [
    -20, -10, -10, -10, -10, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 10, 10, 5, 0, -10,
    -10, 5, 5, 10, 10, 5, 5, -10,
    -10, 0, 10, 10, 10, 10, 0, -10,
    -10, 10, 10, 10, 10, 10, 10, -10,
    -10, 5, 0, 0, 0, 0, 5, -10,
    -20, -10, -10, -10, -10, -10, -10, -20,
  ],
  [
    0, 0, 0, 0, 0, 0, 0, 0,
    5, 10, 10, 10, 10, 10, 10, 5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    -5, 0, 0, 0, 0, 0, 0, -5,
    0, 0, 0, 5, 5, 0, 0, 0,
  ],
  [
    -20, -10, -10, -5, -5, -10, -10, -20,
    -10, 0, 0, 0, 0, 0, 0, -10,
    -10, 0, 5, 5, 5, 5, 0, -10,
    -5, 0, 5, 5, 5, 5, 0, -5,
    0, 0, 5, 5, 5, 5, 0, -5,
    -10, 5, 5, 5, 5, 5, 0, -10,
    -10, 0, 5, 0, 0, 0, 0, -10,
    -20, -10, -10, -5, -5, -10, -10, -20,
  ],
  [
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -30, -40, -40, -50, -50, -40, -40, -30,
    -20, -30, -30, -40, -40, -30, -30, -20,
    -10, -20, -20, -20, -20, -20, -20, -10,
    20, 20, 0, 0, 0, 0, 20, 20,
    20, 30, 10, 0, 0, 10, 30, 20,
  ],
];
/** Um peão sem adversário pela frente vale mais quanto mais perto de virar dama. */
const PASSADO = [0, 5, 10, 20, 40, 70, 110, 0];

const meio = (n: number) => Math.max(3 - n, n - 4);

/** Nota da posição para quem está com a vez. */
export function avaliar(t: Tabuleiro): number {
  const { casas } = t;
  let nota = 0;
  let forca = 0;
  let saldo = 0;
  const reis = [0, 0];
  const bispos = [0, 0];
  // Por coluna, os peões de cada lado: quantos são e o mais atrasado.
  const quantos = [new Int8Array(10), new Int8Array(10)];
  const ultimo = [new Int8Array(10).fill(9), new Int8Array(10).fill(9)];
  const peoes: number[] = [];

  for (let c = 0; c < 120; c++) {
    if (c & 0x88) {
      c += 7;
      continue;
    }
    const p = casas[c]!;
    if (!p) continue;
    const cor = p > 0 ? 1 : -1;
    const lado = p > 0 ? 0 : 1;
    const tipo = p * cor;
    if (tipo === REI) {
      reis[lado] = c;
      continue;
    }
    saldo += VALORES[tipo]! * cor;
    const fileira = p > 0 ? 7 - (c >> 4) : c >> 4;
    nota += CASAS[tipo]![fileira * 8 + (c & 7)]! * cor;
    if (tipo === PEAO) {
      const coluna = (c & 7) + 1;
      quantos[lado]![coluna]!++;
      ultimo[lado]![coluna] = Math.min(ultimo[lado]![coluna]!, 7 - fileira);
      peoes.push(c);
    } else {
      forca += tipo === DAMA ? 4 : tipo === 4 ? 2 : 1;
      if (tipo === BISPO) bispos[lado]!++;
    }
  }
  nota += saldo;
  if (bispos[0]! > 1) nota += 30;
  if (bispos[1]! > 1) nota -= 30;

  for (const c of peoes) {
    const cor = casas[c]!;
    const lado = cor > 0 ? 0 : 1;
    const coluna = (c & 7) + 1;
    const avanco = cor > 0 ? c >> 4 : 7 - (c >> 4);
    if (quantos[lado]![coluna]! > 1) nota -= 8 * cor;
    if (!quantos[lado]![coluna - 1] && !quantos[lado]![coluna + 1]) nota -= 12 * cor;
    const rivais = ultimo[1 - lado]!;
    // As fileiras do rival contam do outro lado: 7 menos o avanço dele é onde ele está.
    if ([coluna - 1, coluna, coluna + 1].every((k) => rivais[k] === 9 || 7 - rivais[k]! <= avanco)) nota += PASSADO[avanco]! * cor;
  }

  // Do meio do jogo para o final, o rei sai do canto e vai para o centro.
  const fase = Math.min(1, forca / 24);
  for (const lado of [0, 1]) {
    const c = reis[lado]!;
    const cor = lado ? -1 : 1;
    const fileira = lado ? c >> 4 : 7 - (c >> 4);
    const centro = 20 - 12 * (meio(c >> 4) + meio(c & 7));
    nota += cor * (CASAS[REI]![fileira * 8 + (c & 7)]! * fase + centro * (1 - fase));
  }
  // Com muita vantagem no final, empurra o rei perdedor para a borda e aproxima o outro.
  if (fase < 0.5 && Math.abs(saldo) > 350) {
    const [perdedor, vencedor] = saldo > 0 ? [reis[1]!, reis[0]!] : [reis[0]!, reis[1]!];
    const distancia = Math.abs((perdedor >> 4) - (vencedor >> 4)) + Math.abs((perdedor & 7) - (vencedor & 7));
    nota += Math.sign(saldo) * (12 * (meio(perdedor >> 4) + meio(perdedor & 7)) + 5 * (14 - distancia));
  }
  return Math.round(nota) * t.vez + 8;
}
