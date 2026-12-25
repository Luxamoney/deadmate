import { describe, expect, it } from 'vitest';
import { Regras, type Casa } from '../src/regras/regras';

const jogar = (r: Regras, lances: string) => {
  for (const l of lances.split(' ')) {
    expect(r.mover(l.slice(0, 2) as Casa, l.slice(2, 4) as Casa), l).not.toBeNull();
  }
};

describe('Regras', () => {
  it('começa com 32 peças e as brancas jogando', () => {
    const r = new Regras();
    expect(r.pecas()).toHaveLength(32);
    expect(r.situacao()).toMatchObject({ vez: 'brancas', xeque: false, resultado: { tipo: 'andamento' } });
  });

  it('recusa lance inválido sem mudar a posição', () => {
    const r = new Regras();
    expect(r.mover('e2', 'e5')).toBeNull();
    expect(r.situacao().vez).toBe('brancas');
  });

  it('informa a torre nos dois roques', () => {
    const fen = 'r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1';
    expect(new Regras(fen).mover('e1', 'g1')?.torre).toEqual({ de: 'h1', para: 'f1' });
    const r = new Regras(fen);
    r.mover('e1', 'e2');
    expect(r.mover('e8', 'c8')?.torre).toEqual({ de: 'a8', para: 'd8' });
  });

  it('não deixa rocar passando por casa atacada', () => {
    const r = new Regras('5r1k/8/8/8/8/8/8/4K2R w K - 0 1');
    expect(r.destinos('e1').map((d) => d.casa)).not.toContain('g1');
  });

  it('no en passant, informa a casa do peão capturado', () => {
    const r = new Regras();
    jogar(r, 'e2e4 a7a6 e4e5 d7d5');
    expect(r.mover('e5', 'd6')?.capturada).toEqual({ peca: 'peao', casa: 'd5' });
    expect(r.pecaEm('d5')).toBeNull();
  });

  it('exige a escolha na promoção, inclusive com captura', () => {
    const r = new Regras('1r5k/P7/8/8/8/8/8/K7 w - - 0 1');
    expect(r.destinos('a7')).toHaveLength(2);
    expect(r.mover('a7', 'b8')).toBeNull();
    expect(r.mover('a7', 'b8', 'cavalo')).toMatchObject({
      promocao: 'cavalo',
      capturada: { peca: 'torre', casa: 'b8' },
    });
    expect(r.pecaEm('b8')?.tipo).toBe('cavalo');
  });

  it('reconhece o mate do louco', () => {
    const r = new Regras();
    jogar(r, 'f2f3 e7e5 g2g4 d8h4');
    expect(r.situacao()).toMatchObject({
      xeque: true,
      casaDoRei: 'e1',
      resultado: { tipo: 'mate', vencedor: 'pretas' },
    });
  });

  it('reconhece cada tipo de empate', () => {
    const motivo = (r: Regras) => {
      const { resultado } = r.situacao();
      return resultado.tipo === 'empate' ? resultado.motivo : resultado.tipo;
    };
    expect(motivo(new Regras('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1'))).toBe('afogamento');
    expect(motivo(new Regras('7k/8/6K1/8/8/8/8/8 w - - 0 1'))).toBe('material');
    const cinquenta = new Regras('7k/8/6K1/8/8/8/8/R7 w - - 99 80');
    cinquenta.mover('a1', 'a2');
    expect(motivo(cinquenta)).toBe('cinquenta');
    const repeticao = new Regras();
    jogar(repeticao, 'g1f3 g8f6 f3g1 f6g8 g1f3 g8f6 f3g1 f6g8');
    expect(motivo(repeticao)).toBe('repeticao');
  });

  it('desfaz devolvendo a peça capturada', () => {
    const r = new Regras();
    jogar(r, 'e2e4 d7d5 e4d5');
    expect(r.desfazer()?.capturada).toEqual({ peca: 'peao', casa: 'd5' });
    expect(r.pecas()).toHaveLength(32);
  });
});
