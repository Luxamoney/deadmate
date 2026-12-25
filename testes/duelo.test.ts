import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { dobrar } from '../src/duelo/membro';
import { criarTrilha, GUARDA, GUARDA_DUPLA, GUARDA_PESADA, GUARDA_REAL, MONTADO } from '../src/duelo/pose';
import { roteiroDoMate, roteiroPara } from '../src/duelo/roteiro';

describe('trilha de poses', () => {
  const trilha = criarTrilha([
    { em: 0, pose: {} },
    { em: 1, ritmo: 'reto', pose: { raiz: [0, 0, 2] } },
    { em: 2, ritmo: 'reto', pose: { quadril: [0, -1, 0] } },
  ]);

  it('interpola só o que muda e mantém o resto', () => {
    expect(trilha(0.5).raiz).toEqual([0, 0, 1]);
    expect(trilha(0.5).maoD).toEqual(GUARDA.maoD);
    expect(trilha(2).raiz).toEqual([0, 0, 2]);
  });

  it('segura a primeira e a última pose fora do intervalo', () => {
    expect(trilha(-1).raiz).toEqual([0, 0, 0]);
    expect(trilha(9).quadril).toEqual([0, -1, 0]);
  });

  it('recusa quadros fora de ordem', () => {
    expect(() => criarTrilha([{ em: 1, pose: {} }, { em: 1, pose: {} }])).toThrow();
  });
});

describe('membro de dois ossos', () => {
  const raiz = new Vector3(0, 1, 0);
  const lado = new Vector3(0, 0, 1);

  it('alcança o alvo sem mudar o comprimento dos ossos e dobra para o lado pedido', () => {
    const alvo = new Vector3(0, 0.3, 0);
    const { meio, ponta } = dobrar(raiz, alvo, lado, 0.5, 0.4);
    expect(ponta.distanceTo(alvo)).toBeCloseTo(0);
    expect(meio.distanceTo(raiz)).toBeCloseTo(0.5);
    expect(meio.distanceTo(ponta)).toBeCloseTo(0.4);
    expect(meio.z).toBeGreaterThan(0);
  });

  it('continua válido com alvo longe demais, em cima da raiz ou alinhado com a dobra', () => {
    for (const alvo of [new Vector3(0, -9, 0), raiz.clone(), new Vector3(0, 1, 0.5)]) {
      const { meio, ponta } = dobrar(raiz, alvo, lado, 0.5, 0.4);
      expect(meio.distanceTo(raiz)).toBeCloseTo(0.5);
      expect(meio.distanceTo(ponta)).toBeCloseTo(0.4);
    }
  });
});

describe('roteiros', () => {
  it('peão contra peão tem duelo curto; pares sem roteiro usam a captura simples', () => {
    const r = roteiroPara('peao', 'peao')!;
    expect(r.duracao).toBeGreaterThanOrEqual(1.5);
    expect(r.duracao).toBeLessThanOrEqual(3);
    expect(roteiroPara('peao', 'rei')).toBeNull();
  });

  it.each([
    ['peao', 'peao'],
    ['cavalo', 'peao'],
    ['peao', 'cavalo'],
    ['cavalo', 'cavalo'],
    ['torre', 'peao'],
    ['torre', 'cavalo'],
    ['torre', 'torre'],
    ['peao', 'torre'],
    ['cavalo', 'torre'],
    ['bispo', 'peao'],
    ['bispo', 'cavalo'],
    ['bispo', 'torre'],
    ['bispo', 'bispo'],
    ['peao', 'bispo'],
    ['cavalo', 'bispo'],
    ['torre', 'bispo'],
    ['dama', 'peao'],
    ['dama', 'cavalo'],
    ['dama', 'torre'],
    ['dama', 'bispo'],
    ['dama', 'dama'],
    ['peao', 'dama'],
    ['cavalo', 'dama'],
    ['torre', 'dama'],
    ['bispo', 'dama'],
    ['rei', 'peao'],
    ['rei', 'cavalo'],
    ['rei', 'torre'],
    ['rei', 'bispo'],
    ['rei', 'dama'],
  ] as const)('%s contra %s: acontecimentos em ordem, na duração, e o modo rápido inclui o golpe final', (a, b) => {
    const r = roteiroPara(a, b)!;
    // A derrota da dama tem um pouco mais de tempo.
    expect(r.duracao).toBeLessThanOrEqual(b === 'dama' ? 3.4 : 3);
    expect(r.acontecimentos.filter((e) => e.tipo === 'golpe')).toHaveLength(1);
    expect([r.atacante.quem, r.vitima.quem]).toEqual([a, b].map((p) => ({ peao: 'guerreiro', cavalo: 'cruzado', torre: 'pesado', bispo: 'religioso', dama: 'duelista', rei: 'soberano' })[p]));
    const tempos = r.acontecimentos.map((a) => a.em);
    expect(tempos).toEqual([...tempos].sort((a, b) => a - b));
    expect(tempos.at(-1)!).toBeLessThan(r.duracao);
    expect(r.acontecimentos.some((a) => a.tipo === 'golpe' && a.em > r.inicioRapido + 0.4)).toBe(true);
    for (const p of [r.atacante, r.vitima]) {
      const criar = () =>
        p.quem === 'cruzado' ? criarTrilha(p.quadros, MONTADO) : p.quem === 'pesado' ? criarTrilha(p.quadros, GUARDA_PESADA) : p.quem === 'duelista' ? criarTrilha(p.quadros, GUARDA_DUPLA) : p.quem === 'soberano' ? criarTrilha(p.quadros, GUARDA_REAL) : criarTrilha(p.quadros);
      expect(criar).not.toThrow();
    }
  });

  it.each(['peao', 'cavalo', 'torre', 'bispo', 'dama'] as const)('xeque-mate dado por %s: o rei cai uma vez só, com tempo para a coroa parar', (algoz) => {
    const r = roteiroDoMate(algoz);
    expect(r.acontecimentos.filter((a) => a.tipo === 'golpe')).toHaveLength(1);
    expect(r.duracao).toBeLessThanOrEqual(4.5);
    const tempos = r.acontecimentos.map((a) => a.em);
    expect(tempos).toEqual([...tempos].sort((a, b) => a - b));
    if (r.vitima.quem !== 'soberano') throw new Error('faltou o rei');
    const { quadros, soltas } = r.vitima;
    expect(() => criarTrilha(quadros, GUARDA_REAL)).not.toThrow();
    expect(soltas!.map((s) => s.oque).sort()).toEqual(['coroa', 'direita']);
    for (const s of soltas!) expect(r.duracao - s.em).toBeGreaterThan(1);
  });
});
