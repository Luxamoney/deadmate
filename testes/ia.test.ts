import { Chess } from 'chess.js';
import { describe, expect, it } from 'vitest';
import { pensar } from '../src/ia/pensar';
import { Tabuleiro } from '../src/ia/tabuleiro';

const INICIO = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1';
const meio = () => 0.5;

function contar(t: Tabuleiro, fundo: number): number {
  if (!fundo) return 1;
  let n = 0;
  for (const l of t.lances()) {
    if (!t.fazer(l)) continue;
    n += contar(t, fundo - 1);
    t.desfazer();
  }
  return n;
}

describe('Tabuleiro da IA', () => {
  // Contagens conhecidas do xadrez; cobrem roque, en passant, promoção e cravadas.
  for (const [fen, fundo, total] of [
    [INICIO, 4, 197281],
    ['r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R w KQkq - 0 1', 3, 97862],
    ['8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8 w - - 0 1', 4, 43238],
    ['r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1 w kq - 0 1', 3, 9467],
    ['rnbq1k1r/pp1Pbppp/2p5/8/2B5/8/PPP1NnPP/RNBQK2R w KQ - 1 8', 3, 62379],
  ] as const) {
    it(`conta ${total} posições em ${fen}`, () => {
      expect(contar(new Tabuleiro(fen), fundo)).toBe(total);
    });
  }

  it('mantém a mesma assinatura que a posição lida do zero, e desfaz sem deixar rastro', () => {
    const j = new Chess();
    const t = new Tabuleiro(INICIO);
    const antes = [...t.casas];
    let feitos = 0;
    for (const san of ['e4', 'd5', 'exd5', 'c5', 'dxc6', 'Nf6', 'Nf3', 'e5', 'Bb5', 'Be7', 'O-O', 'O-O', 'cxb7', 'a6', 'bxa8=Q']) {
      const m = j.move(san);
      const l = t.lances().find((x) => {
        if (!t.fazer(x)) return false;
        const igual = t.assinatura === new Tabuleiro(m.after).assinatura;
        if (!igual) t.desfazer();
        return igual;
      });
      expect(l, san).toBeDefined();
      feitos++;
    }
    while (feitos--) t.desfazer();
    expect([...t.casas]).toEqual(antes);
    expect(t.assinatura).toBe(new Tabuleiro(INICIO).assinatura);
  });
});

describe('Lance da IA', () => {
  it('dá mate quando pode, nos três níveis', () => {
    for (const nivel of ['facil', 'medio', 'dificil'] as const) {
      expect(pensar(['6k1/5ppp/8/8/8/8/8/4R1K1 w - - 0 1'], nivel, meio), nivel).toEqual({ de: 'e1', para: 'e8' });
    }
  });

  it('acha mate em dois', () => {
    const j = new Chess('kbK5/pp6/1P6/8/8/8/8/R7 w - - 0 1');
    expect(pensar([j.fen()], 'dificil', meio)).toEqual({ de: 'a1', para: 'a6' });
  });

  it('promove a dama e captura peça solta', () => {
    expect(pensar(['8/P1k5/8/8/8/8/8/K7 w - - 0 1'], 'medio', meio)).toEqual({ de: 'a7', para: 'a8', promocao: 'dama' });
    expect(pensar(['4k3/8/8/3q4/4P3/8/8/4K3 w - - 0 1'], 'medio', meio)).toEqual({ de: 'e4', para: 'd5' });
  });

  it('não deixa a partida ganha empatar por repetição', () => {
    const j = new Chess('7k/8/8/8/8/8/4R3/K3Q3 w - - 0 1');
    const posicoes = [j.fen()];
    for (let i = 0; i < 40 && !j.isGameOver(); i++) {
      const p = pensar(posicoes, j.turn() === 'w' ? 'medio' : 'facil', meio)!;
      j.move({ from: p.de, to: p.para, promotion: 'q' });
      posicoes.push(j.fen());
    }
    expect(j.isCheckmate()).toBe(true);
  }, 30000);

  it('devolve null quando não há lance', () => {
    expect(pensar(['7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'], 'medio')).toBeNull();
  });
});
