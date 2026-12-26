import { BoxGeometry, Bone, BufferAttribute, Group, Mesh, MeshStandardMaterial, Skeleton, SkinnedMesh, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { Cortavel } from '../src/duelo/corte';
import { criarTrilha, GUARDA, GUARDA_DUPLA, GUARDA_PESADA, GUARDA_REAL, MONTADO } from '../src/duelo/pose';
import { Queda } from '../src/duelo/queda';
import { motivoDaFinalizacao } from '../src/duelo/quando';
import { roteiroDaCaptura, roteiroDoMate, type Papel } from '../src/duelo/roteiro';
import { DESCONTO_DO_DUELO } from '../src/online/relogio';
import { CENAS } from '../src/partida/cenas';
import { lerLance, type Lance, Regras, type Tipo } from '../src/regras/regras';

function jogar(texto: string, fen?: string): Lance[] {
  const regras = new Regras(fen);
  return texto.split(' ').map((l) => {
    const { de, para, promocao } = lerLance(l);
    const lance = regras.mover(de, para, promocao);
    if (!lance) throw new Error(`Lance impossível: ${l}`);
    return lance;
  });
}

describe('quando a captura vira finalização', () => {
  it.each([
    ['a dama é capturada', 'dama', 'e2e4 d7d5 e4d5 d8d5 b1c3 a7a6 c3d5'],
    ['a menor captura a maior', 'pequena-vence-grande', 'e2e4 b8c6 d2d4 c6e5 d4e5'],
    ['a captura dá xeque', 'xeque', 'e2e4 e7e5 d1h5 a7a6 h5f7'],
    ['en passant', 'passagem', 'e2e4 a7a6 e4e5 d7d5 e5d6'],
    ['devolve na mesma casa a torre perdida', 'vinganca', 'd1d8 a8d8', 'r2r2k1/8/8/8/8/8/8/3R2K1 w - - 0 1'],
    ['o peão captura e promove', 'pequena-vence-grande', 'g7h8q', '7r/6P1/8/8/8/k7/8/6K1 w - - 0 1'],
  ])('%s', (_, motivo, lances, fen?: string) => {
    expect(motivoDaFinalizacao(jogar(lances, fen))).toBe(motivo);
  });

  it('troca de peões, recaptura comum e lance sem captura usam o golpe comum', () => {
    expect(motivoDaFinalizacao(jogar('e2e4 d7d5 e4d5'))).toBeNull();
    expect(motivoDaFinalizacao(jogar('e2e4 d7d5 e4d5 c7c6 d5c6 b7c6'))).toBeNull();
    expect(motivoDaFinalizacao(jogar('e2e4'))).toBeNull();
    expect(motivoDaFinalizacao([])).toBeNull();
  });
});

const TIPOS: Tipo[] = ['peao', 'cavalo', 'bispo', 'torre', 'dama', 'rei'];
const PARES = TIPOS.flatMap((a) => TIPOS.filter((b) => b !== 'rei').map((b) => [a, b] as const));

const trilha = (p: Papel) =>
  p.quem === 'cruzado' ? criarTrilha(p.quadros, MONTADO)
  : p.quem === 'pesado' ? criarTrilha(p.quadros, GUARDA_PESADA)
  : p.quem === 'duelista' ? criarTrilha(p.quadros, GUARDA_DUPLA)
  : p.quem === 'soberano' ? criarTrilha(p.quadros, GUARDA_REAL)
  : criarTrilha(p.quadros, GUARDA);

const captura = (peca: Tipo, vitima: Tipo, passagem = false) => ({ peca, para: 'd6' as const, capturada: { peca: vitima, casa: passagem ? ('d5' as const) : ('d6' as const) } });

describe('cenas de captura', () => {
  it.each(PARES)('%s contra %s: quadros em ordem, um golpe final e algo cortado', (a, b) => {
    for (const finaliza of [false, true]) {
      const r = roteiroDaCaptura(captura(a, b), true, finaliza)!;
      expect(() => [trilha(r.atacante), trilha(r.vitima)]).not.toThrow();
      expect(r.acontecimentos.filter((e) => e.tipo === 'golpe')).toHaveLength(1);
      const tempos = r.acontecimentos.map((e) => e.em);
      expect(tempos).toEqual([...tempos].sort((x, y) => x - y));
      expect(Math.max(...tempos, ...r.decepadas!.map((d) => d.em))).toBeLessThan(r.duracao);
      // O martelo da torre afunda o elmo em vez de cortar.
      const golpe = r.acontecimentos.find((e) => e.tipo === 'golpe')!;
      expect(r.decepadas!.length > 0 || ('afunda' in golpe && golpe.afunda)).toBe(true);
      expect(r.acontecimentos.some((e) => e.tipo === 'golpe' && e.em > r.inicioRapido)).toBe(true);
    }
  });

  it.each(PARES)('%s contra %s: a finalização cabe no desconto do relógio online', (a, b) => {
    const r = roteiroDaCaptura(captura(a, b), true, true)!;
    const pausas = [...r.acontecimentos.map((e) => ('pausa' in e ? (e.pausa ?? 0) : 0)), ...r.decepadas!.map((d) => d.pausa ?? 0)];
    // Durante a pausa a cena anda a 12%.
    const segundos = r.duracao / 0.85 + pausas.reduce((s, p) => s + p * 0.88, 0);
    expect(segundos * 1000).toBeLessThanOrEqual(DESCONTO_DO_DUELO + 20);
  });

  it('en passant tem cena própria, e sem cortes o duelo comum fica intacto', () => {
    const de = roteiroDaCaptura(captura('peao', 'peao', true), true, true)!;
    expect(de).not.toBe(roteiroDaCaptura(captura('peao', 'peao'), true, true));
    expect(() => [trilha(de.atacante), trilha(de.vitima)]).not.toThrow();
    for (const [a, b] of PARES) expect(roteiroDaCaptura(captura(a, b), false, true)!.decepadas).toBeUndefined();
    expect(roteiroDaCaptura({ peca: 'peao', para: 'e4' }, true, true)).toBeNull();
  });

  it.each(['peao', 'cavalo', 'torre', 'bispo', 'dama'] as const)('mate completo dado por %s: o rei perde o braço da espada e a coroa', (algoz) => {
    const r = roteiroDoMate(algoz, true);
    expect(r.decepadas!.map((d) => d.parte)).toContain('bracoD');
    if (r.vitima.quem !== 'soberano') throw new Error('faltou o rei');
    expect(r.vitima.soltas!.map((s) => s.oque)).toEqual(['coroa']);
    expect(() => [trilha(r.atacante), trilha(r.vitima)]).not.toThrow();
    expect(roteiroDoMate(algoz).decepadas).toBeUndefined();
  });
});

/** Um braço simples: ombro, cotovelo e mão em linha, com uma arma presa na mão. */
function braco() {
  const geometria = new BoxGeometry(1, 0.1, 0.1, 20, 1, 1);
  const p = geometria.attributes.position!;
  const [ossos, pesos] = [new Uint16Array(p.count * 4), new Float32Array(p.count * 4)];
  for (let i = 0; i < p.count; i++) {
    ossos[i * 4] = p.getX(i) < 0 ? 0 : p.getX(i) < 0.4 ? 1 : 2;
    pesos[i * 4] = 1;
  }
  geometria.setAttribute('skinIndex', new BufferAttribute(ossos, 4));
  geometria.setAttribute('skinWeight', new BufferAttribute(pesos, 4));
  const [ombro, cotovelo, mao] = ['ombro', 'cotovelo', 'mao'].map((n) => Object.assign(new Bone(), { name: n })) as [Bone, Bone, Bone];
  ombro.position.x = -0.5;
  cotovelo.position.x = 0.5;
  mao.position.x = 0.4;
  ombro.add(cotovelo);
  cotovelo.add(mao);
  const arma = new Mesh(new BoxGeometry(0.05, 0.6, 0.05), new MeshStandardMaterial());
  mao.add(arma);
  const malha = new SkinnedMesh(geometria, new MeshStandardMaterial());
  const raiz = new Group().add(malha, ombro);
  raiz.updateMatrixWorld(true);
  malha.bind(new Skeleton([ombro, cotovelo, mao]));
  return { raiz, malha, mao, arma };
}

describe('corpo que se separa', () => {
  it('leva a mão com a arma, não perde triângulos e volta inteiro', () => {
    const { raiz, malha, mao, arma } = braco();
    const corpo = new Cortavel(raiz, { bracoD: { osso: 'cotovelo', seguinte: 'mao', fracao: 0.5 } });
    const inteiro = malha.geometry;
    const quantos = inteiro.index!.count;
    for (let vez = 0; vez < 2; vez++) {
      const { grupo } = corpo.cortar('bracoD');
      expect(corpo.tem('bracoD')).toBe(true);
      expect(arma.parent).toBe(grupo);
      const levou = grupo.children.find((f): f is SkinnedMesh => f instanceof SkinnedMesh)!;
      expect(levou.geometry.index!.count).toBeGreaterThan(0);
      expect(levou.geometry.index!.count + malha.geometry.index!.count).toBe(quantos);
      corpo.refazer();
      expect(corpo.tem('bracoD')).toBe(false);
      expect(malha.geometry).toBe(inteiro);
      expect(arma.parent).toBe(mao);
      expect(arma.position.length()).toBeCloseTo(0);
      expect(raiz.children).not.toContain(grupo);
    }
  });

  it('a parte cortada cai sempre igual e descansa sobre o tabuleiro', () => {
    const apoios = [-1, 1].flatMap((x) => [-1, 1].flatMap((y) => [-1, 1].map((z) => new Vector3(x * 0.12, y * 0.18, z * 0.12))));
    const criar = () => new Queda(apoios, { lugar: new Vector3(0, 1.5, 0), impulso: new Vector3(-1, 1, 0.5), rodopio: new Vector3(4, 1, 4) });
    const [a, b] = [criar(), criar()];
    const fim = a.em(3);
    expect(fim.lugar.toArray()).toEqual(b.em(3).lugar.toArray());
    const baixo = Math.min(...apoios.map((p) => p.clone().applyQuaternion(fim.giro).add(fim.lugar).y));
    expect(Math.abs(baixo)).toBeLessThan(0.03);
    expect(a.batidas.length).toBeGreaterThan(0);
  });
});

describe('endereços que mostram cada cena', () => {
  it.each(Object.entries(CENAS))('?cena=%s: o lance indicado mostra a finalização ou o mate da peça', (nome, { fen, lance }) => {
    const lances = jogar(lance, fen);
    if (nome.startsWith('mate-')) {
      expect(lances[0]!.notacao).toMatch(/#$/);
      expect(lances[0]!.peca).toBe(nome.slice(5));
      expect(lances[0]!.capturada).toBeUndefined();
    } else expect(motivoDaFinalizacao(lances)).not.toBeNull();
  });
});

describe('toda captura corta', () => {
  const pecas = ['peao', 'cavalo', 'bispo', 'torre', 'dama', 'rei'] as const;
  it.each(pecas.flatMap((a) => pecas.filter((v) => v !== 'rei').map((v) => [a, v] as const)))('%s toma %s: sai um braço ou a cabeça, com e sem finalização', (a, v) => {
    const lance = { peca: a, capturada: { peca: v }, de: 'e4', para: 'd5' } as Lance;
    for (const finaliza of [false, true]) expect(roteiroDaCaptura(lance, true, finaliza)!.decepadas?.length).toBeGreaterThan(0);
  });
});
