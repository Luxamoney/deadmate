import { describe, expect, it } from 'vitest';
import { Nitidez } from '../src/cena/nitidez';

/** Roda um duelo em que cada quadro leva o tempo que o aparelho simulado precisar. */
function duelar(n: Nitidez, custo: (nitidez: number, quadro: number) => number, quadros = 200): number[] {
  const usadas: number[] = [];
  let agora = 1000;
  n.comecar();
  for (let i = 0; i < quadros; i++) {
    agora += custo(n.duelo, i);
    n.quadro(agora);
    usadas.push(n.duelo);
  }
  n.terminar();
  return usadas;
}

describe('Nitidez dos duelos', () => {
  it('nunca fica abaixo de 1,5 em celular, nem abaixo do natural em monitor comum', () => {
    const celular = new Nitidez(3);
    for (let i = 0; i < 5; i++) expect(Math.min(...duelar(celular, (r) => r * r * 60))).toBe(1.5);
    const monitor = new Nitidez(1);
    expect(Math.min(...duelar(monitor, () => 90))).toBe(1);
  });

  it('não cai com engasgos soltos nem com o limite de 30 quadros da economia de bateria', () => {
    const n = new Nitidez(3);
    expect(Math.min(...duelar(n, (_, i) => (i % 3 === 0 ? 50 : 33.3)))).toBe(2);
    expect(n.duelo).toBeGreaterThanOrEqual(2);
  });

  it('chega à nitidez máxima mesmo preso em 30 quadros, se isso não pesar', () => {
    const n = new Nitidez(3);
    for (let i = 0; i < 3; i++) duelar(n, () => 33.3);
    expect(duelar(n, () => 33.3).every((r) => r === 3)).toBe(true);
    const pesado = new Nitidez(3);
    for (let i = 0; i < 3; i++) duelar(pesado, (r) => (r > 2 ? 50 : 33.3));
    expect(Math.max(...duelar(pesado, (r) => (r > 2 ? 50 : 33.3)))).toBe(2);
  });

  it('mantém a máxima quando a economia de bateria liga no meio', () => {
    const n = new Nitidez(3);
    for (let i = 0; i < 3; i++) duelar(n, () => 16.7);
    duelar(n, () => 33.3);
    expect(duelar(n, () => 33.3).every((r) => r === 3)).toBe(true);
  });

  it('devolve a nitidez quando baixar não deixou o jogo mais rápido', () => {
    const n = new Nitidez(3);
    duelar(n, () => 60);
    expect(n.duelo).toBe(2);
    expect(Math.min(...duelar(n, () => 60))).toBe(2);
  });

  it('recupera a nitidez depois que o aparelho volta a ter folga', () => {
    const n = new Nitidez(3);
    duelar(n, (r) => r * r * 15);
    expect(n.duelo).toBe(1.5);
    duelar(n, () => 16.7);
    expect(n.duelo).toBe(2);
  });

  it('usa toda a tela em aparelho com folga e recua uma vez só se pesar', () => {
    const forte = new Nitidez(3);
    for (let i = 0; i < 3; i++) duelar(forte, () => 16.7);
    expect(forte.duelo).toBe(3);
    const medio = new Nitidez(3);
    const custo = (r: number) => (r > 2 ? 33 : 16.7);
    duelar(medio, custo);
    duelar(medio, custo);
    expect(medio.duelo).toBe(2);
    expect(Math.max(...duelar(medio, custo))).toBe(2);
  });

  it('desenha a pose final na máxima, e desiste dela se pesar', () => {
    for (const [custo, esperada] of [[33, 3], [80, 2]] as const) {
      const n = new Nitidez(3);
      let agora = 0;
      n.comecar();
      n.quadro((agora += 33), true);
      expect(n.duelo).toBe(3);
      for (let i = 0; i < 12; i++) n.quadro((agora += custo), true);
      expect(n.duelo).toBe(esperada);
      n.quadro((agora += 33), false);
      expect(n.duelo).toBe(2);
    }
  });

  it('deixa o tabuleiro na nitidez máxima, menos em aparelho fraco', () => {
    const n = new Nitidez(3);
    expect(n.tabuleiro).toBe(3);
    duelar(n, (r) => r * r * 15);
    expect(n.tabuleiro).toBe(2);
  });

  it('abre mão do detalhe miúdo só no aparelho lento, mesmo onde não dá para baixar a nitidez', () => {
    const bom = new Nitidez(3);
    duelar(bom, () => 33.3);
    expect(bom.capricho).toBe(true);
    const monitor = new Nitidez(1);
    duelar(monitor, () => 60);
    expect(monitor.capricho).toBe(false);
    duelar(monitor, () => 16.7);
    expect(monitor.capricho).toBe(false);
  });

  it('não tenta a pose no máximo em aparelho que já se mostrou lento', () => {
    const n = new Nitidez(3);
    let agora = 0;
    n.comecar();
    for (let i = 0; i < 80; i++) n.quadro((agora += 100));
    for (let i = 0; i < 5; i++) n.quadro((agora += 100), true);
    expect(n.duelo).toBeLessThanOrEqual(2);
  });
});
