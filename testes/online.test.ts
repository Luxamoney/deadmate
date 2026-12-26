import { describe, expect, it } from 'vitest';
import { gerarCodigo, lerCodigo, linkDaSala } from '../src/online/codigo';
import { DESCONTO_DO_DUELO, escreverTempo, tempoRestante } from '../src/online/relogio';
import { corDe, empatePara, ESPERA_DO_EMPATE, jogoAtual, lancesDe, type Sala } from '../src/online/sala';
import { escreverLance, lerLance } from '../src/regras/regras';

const sala = (parte: Partial<Sala> = {}): Sala => ({
  criada: 0,
  publica: false,
  relogio: 0,
  primeiro: 0,
  assentos: { a: { uid: 'x', nome: 'Ana' }, b: { uid: 'y', nome: 'Beto' } },
  ...parte,
});

describe('código da sala', () => {
  it('lê o código digitado de qualquer jeito, ou o link inteiro', () => {
    expect(lerCodigo(' ab2 cd ')).toBe('AB2CD');
    expect(lerCodigo('https://x.io/deadmate/?sala=ab2cd')).toBe('AB2CD');
    for (const errado of ['', 'AB2C', 'AB2CDE', 'AB0CD', 'AB/CD']) expect(lerCodigo(errado)).toBeNull();
  });

  it('gera códigos que ele mesmo lê e põe no link', () => {
    const codigo = gerarCodigo();
    expect(lerCodigo(codigo)).toBe(codigo);
    expect(linkDaSala('AB2CD', 'https://x.io/deadmate/?sala=ZZZZZ#a')).toBe('https://x.io/deadmate/?sala=AB2CD');
  });
});

describe('empate', () => {
  it('a proposta vale até o próximo lance', () => {
    const jogo = { proposta: { por: 'a', i: 4 } } as const;
    expect(empatePara('a', jogo, 4)).toBe('proposto');
    expect(empatePara('b', jogo, 4)).toBe('recebido');
    expect(empatePara('b', jogo, 5)).toBeNull();
    expect(empatePara('a', {}, 4)).toBeNull();
  });

  it('a recusa avisa quem propôs e segura uma nova proposta dele', () => {
    const jogo = { proposta: { por: 'a', i: 0 }, recusa: { por: 'b', i: 0 } } as const;
    expect(empatePara('a', jogo, 0)).toBe('recusado');
    expect(empatePara('b', jogo, 0)).toBeNull();
    expect(empatePara('a', jogo, 1)).toBe('aguardar');
    expect(empatePara('a', jogo, ESPERA_DO_EMPATE - 1)).toBe('aguardar');
    expect(empatePara('a', jogo, ESPERA_DO_EMPATE)).toBeNull();
  });

  it('quem recusou pode propor logo em seguida', () => {
    const jogo = { proposta: { por: 'b', i: 3 }, recusa: { por: 'b', i: 3 } } as const;
    expect(empatePara('b', jogo, 3)).toBe('proposto');
    expect(empatePara('a', jogo, 3)).toBe('recebido');
  });
});

describe('sala', () => {
  it('troca as cores a cada revanche aceita pelos dois', () => {
    expect(jogoAtual(sala({ pronto: { a: 1 } }))).toBe(0);
    expect(jogoAtual(sala({ pronto: { a: 1, b: 1 } }))).toBe(1);
    expect(corDe(sala(), 'a', 0)).toBe('brancas');
    expect(corDe(sala(), 'a', 1)).toBe('pretas');
    expect(corDe(sala({ primeiro: 1 }), 'b', 0)).toBe('brancas');
  });

  it('lê os lances em lista ou em objeto', () => {
    const [um, dois] = [{ l: 'e2e4', t: 1 }, { l: 'e7e5', t: 2 }];
    expect(lancesDe(sala(), 0)).toEqual([]);
    expect(lancesDe(sala({ jogos: { 0: { lances: { 0: um, 1: dois } } } }), 0)).toEqual([um, dois]);
  });

  it('escreve e lê lances com promoção', () => {
    for (const texto of ['e2e4', 'e7e8q', 'a2a1n']) expect(escreverLance(lerLance(texto))).toBe(texto);
  });
});

describe('relógio', () => {
  it('não cobra o primeiro lance de cada um e desconta de quem está jogando', () => {
    expect(tempoRestante(60_000, [], [], 99_000)).toEqual({ brancas: 60_000, pretas: 60_000 });
    expect(tempoRestante(60_000, [5000, 50_000], [false, false], 53_000)).toEqual({ brancas: 57_000, pretas: 60_000 });
    expect(tempoRestante(60_000, [0, 0, 2000, 7000], [false, false, false, false], null)).toEqual({ brancas: 58_000, pretas: 55_000 });
  });

  it('devolve o tempo do duelo a quem responde a uma captura', () => {
    const horas = [0, 0, 1000];
    const capturou = [false, false, true];
    expect(tempoRestante(60_000, horas, capturou, 1000 + DESCONTO_DO_DUELO).pretas).toBe(60_000);
    expect(tempoRestante(60_000, horas, capturou, 3000 + DESCONTO_DO_DUELO).pretas).toBe(58_000);
  });

  it('escreve minutos e segundos', () => {
    expect([600_000, 59_001, 9000, -5].map(escreverTempo)).toEqual(['10:00', '1:00', '0:09', '0:00']);
  });
});
