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
    partida.novaPartida({ tipo: 'computador', cor: 'pretas' });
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
    partida.novaPartida({ tipo: 'computador', cor: 'brancas' });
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

  it('no duelo online, anima o lance recebido e não deixa mexer nas peças do oponente', () => {
    const { partida, lances } = preparar();
    partida.novaPartida({ tipo: 'online', cor: 'pretas' });
    partida.tocar('e2');
    partida.tocar('e4');
    partida.sincronizar(['e2e4', 'e7e5']);
    expect(lances).toHaveLength(1);
    partida.liberar();
    expect(lances.map((l) => l.notacao)).toEqual(['e4', 'e5']);
    partida.liberar();
    expect(partida.estado()).toMatchObject({ vez: 'brancas', podeVoltar: false });
    expect(partida.vezDoComputador()).toBeNull();
  });

  it('volta à partida online com todos os lances, sem animar', () => {
    const { partida, lances } = preparar();
    partida.novaPartida({ tipo: 'online', cor: 'brancas' });
    partida.sincronizar(['e2e4', 'd7d5', 'e4d5'], false);
    expect(lances).toHaveLength(0);
    expect(partida.estado()).toMatchObject({ vez: 'pretas', capturas: { brancas: ['peao'] } });
  });

  it('desfaz o lance que a sala recusou', () => {
    const { partida } = preparar();
    partida.novaPartida({ tipo: 'online', cor: 'pretas' });
    partida.tocar('e2');
    partida.tocar('e4');
    partida.sincronizar([]);
    partida.liberar();
    expect(partida.estado()).toMatchObject({ vez: 'brancas', ultimoLance: null });
    expect(partida.pecas().find((p) => p.casa === 'e2')).toBeDefined();
  });

  it('avisa quando o oponente manda um lance inválido', () => {
    const { partida } = preparar();
    let avisos = 0;
    partida.ouvir((e) => void (avisos += Number(e.tipo === 'invalido')));
    partida.novaPartida({ tipo: 'online', cor: 'brancas' });
    partida.sincronizar(['e2e5']);
    expect(avisos).toBe(1);
  });

  it('a desistência encerra a partida, mas não muda um mate', () => {
    const fim = { tipo: 'vitoria', vencedor: 'pretas', motivo: 'desistencia' } as const;
    const { partida } = preparar();
    partida.encerrar(fim);
    partida.tocar('e2');
    expect(partida.estado()).toMatchObject({ selecionada: null, resultado: fim });
    const outra = preparar('7k/6Q1/6K1/8/8/8/8/8 b - - 0 1').partida;
    outra.encerrar(fim);
    expect(outra.estado().resultado.tipo).toBe('mate');
  });
});
