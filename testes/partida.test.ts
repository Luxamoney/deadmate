import { describe, expect, it } from 'vitest';
import { Partida, type Evento } from '../src/partida/partida';
import type { Lance } from '../src/regras/regras';

function preparar(fen?: string) {
  const partida = new Partida(fen);
  const lances: Lance[] = [];
  partida.ouvir((e: Evento) => {
    if (e.tipo === 'lance') lances.push(e.lance);
  });
  return { partida, lances };
}

describe('Partida', () => {
  it('ignora toque em casa vazia ou peça do adversário', () => {
    const { partida } = preparar();
    partida.tocar('e4');
    partida.tocar('e7');
    partida.tocar(null);
    expect(partida.estado().selecionada).toBeNull();
  });

  it('seleciona, troca de peça e desmarca ao tocar de novo', () => {
    const { partida } = preparar();
    partida.tocar('e2');
    expect(partida.estado().destinos.map((d) => d.casa).sort()).toEqual(['e3', 'e4']);
    partida.tocar('g1');
    expect(partida.estado().selecionada).toBe('g1');
    partida.tocar('g1');
    expect(partida.estado().selecionada).toBeNull();
  });

  it('ignora toques durante a animação, sem perder nem duplicar lances', () => {
    const { partida, lances } = preparar();
    partida.tocar('e2');
    partida.tocar('e4');
    partida.tocar('e7');
    partida.tocar('e5');
    partida.voltar();
    expect(lances).toHaveLength(1);
    partida.liberar();
    partida.tocar('e7');
    partida.tocar('e5');
    expect(lances.map((l) => l.notacao)).toEqual(['e4', 'e5']);
  });

  it('espera a escolha da promoção e permite cancelar', () => {
    const { partida, lances } = preparar('7k/P7/8/8/8/8/8/K7 w - - 0 1');
    partida.tocar('a7');
    partida.tocar('a8');
    expect(partida.estado().promocaoPendente).toEqual({ de: 'a7', para: 'a8', cor: 'brancas' });
    partida.escolherPromocao(null);
    expect(partida.estado()).toMatchObject({ promocaoPendente: null, vez: 'brancas' });
    partida.tocar('a8');
    partida.escolherPromocao('dama');
    expect(lances[0]?.promocao).toBe('dama');
  });

  it('conta as capturas e corrige ao voltar o lance', () => {
    const { partida } = preparar();
    for (const [de, para] of [['e2', 'e4'], ['d7', 'd5'], ['e4', 'd5']] as const) {
      partida.tocar(de);
      partida.tocar(para);
      partida.liberar();
    }
    expect(partida.estado().capturas.brancas).toEqual(['peao']);
    partida.voltar();
    expect(partida.estado().capturas.brancas).toEqual([]);
    expect(partida.pecas()).toHaveLength(32);
  });

  it('não aceita lances depois do mate', () => {
    const { partida } = preparar('7k/5Q2/6K1/8/8/8/8/8 w - - 0 1');
    partida.tocar('f7');
    partida.tocar('g7');
    partida.liberar();
    partida.tocar('h8');
    expect(partida.estado()).toMatchObject({ selecionada: null, resultado: { tipo: 'mate', vencedor: 'brancas' } });
  });

  it('contra o computador, só a pessoa toca nas peças dela', () => {
    const { partida, lances } = preparar();
    partida.novaPartida('pretas');
    expect(partida.vezDoComputador()).toBeNull();
    partida.jogarPeloComputador('e2', 'e4');
    expect(lances).toHaveLength(0);
    partida.tocar('e2');
    partida.tocar('e4');
    expect(partida.vezDoComputador()).toBeNull();
    partida.liberar();
    expect(partida.vezDoComputador()).toHaveLength(2);
    partida.tocar('e7');
    expect(partida.estado().selecionada).toBeNull();
    partida.jogarPeloComputador('e7', 'e5');
    expect(lances.map((l) => l.notacao)).toEqual(['e4', 'e5']);
  });

  it('voltar desfaz o lance da pessoa e a resposta do computador', () => {
    const { partida } = preparar();
    partida.novaPartida('brancas');
    partida.jogarPeloComputador('e2', 'e4');
    partida.liberar();
    expect(partida.estado().podeVoltar).toBe(false);
    partida.tocar('e7');
    partida.tocar('e5');
    partida.liberar();
    partida.jogarPeloComputador('g1', 'f3');
    partida.liberar();
    partida.voltar();
    expect(partida.estado()).toMatchObject({ vez: 'pretas', podeVoltar: false });
    expect(partida.pecas().find((p) => p.casa === 'e4')).toBeDefined();
  });
});
