/** Posições a um lance de cada finalização, abertas por `?cena=nome`. Quem abre joga pelos dois lados. */
export const CENAS: Record<string, { fen: string; lance: string }> = {
  peao: { fen: '4k3/8/8/3r4/4P3/8/8/4K3 w - - 0 1', lance: 'e4d5' },
  passagem: { fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 1', lance: 'e5d6' },
  cavalo: { fen: '4k3/8/8/3r4/8/2N5/8/4K3 w - - 0 1', lance: 'c3d5' },
  bispo: { fen: '4k3/8/8/3r4/8/8/6B1/4K3 w - - 0 1', lance: 'g2d5' },
  torre: { fen: '3b2k1/8/8/8/8/8/8/3RK3 w - - 0 1', lance: 'd1d8' },
  dama: { fen: '3r2k1/8/8/8/8/8/8/3QK3 w - - 0 1', lance: 'd1d8' },
  rei: { fen: '6k1/8/8/8/8/8/3q4/4K3 w - - 0 1', lance: 'e1d2' },
  promocao: { fen: '7r/6P1/8/8/8/k7/8/4K3 w - - 0 1', lance: 'g7h8q' },
  'mate-peao': { fen: '7k/5K1p/6P1/8/8/8/8/8 w - - 0 1', lance: 'g6g7' },
  'mate-cavalo': { fen: '6rk/6pp/8/6N1/8/8/8/4K3 w - - 0 1', lance: 'g5f7' },
  'mate-bispo': { fen: '7k/4BK1p/8/8/8/8/8/8 w - - 0 1', lance: 'e7f6' },
  'mate-torre': { fen: '6k1/5ppp/8/8/8/8/8/R3K3 w - - 0 1', lance: 'a1a8' },
  'mate-dama': { fen: '6k1/5ppp/8/8/8/8/8/Q3K3 w - - 0 1', lance: 'a1a8' },
};
