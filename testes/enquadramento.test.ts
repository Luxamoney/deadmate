import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { casaParaPosicao, posicaoParaCasa, TODAS_AS_CASAS } from '../src/cena/coordenadas';
import { enquadrar, FOV, MEIA_LARGURA, subirImagem } from '../src/cena/enquadramento';
import { resolverToque } from '../src/cena/toque';

describe('Coordenadas', () => {
  it('vai e volta nas 64 casas', () => {
    expect(TODAS_AS_CASAS).toHaveLength(64);
    for (const casa of TODAS_AS_CASAS) {
      const { x, z } = casaParaPosicao(casa);
      expect(posicaoParaCasa(x, z)).toBe(casa);
    }
  });

  it('põe a1 à esquerda e perto das brancas, e recusa fora do tabuleiro', () => {
    expect(casaParaPosicao('a1')).toEqual({ x: -3.5, z: 3.5 });
    expect(posicaoParaCasa(4.2, 0)).toBeNull();
    expect(posicaoParaCasa(0, -4.2)).toBeNull();
  });
});

describe('Enquadramento', () => {
  for (const [nome, l, a] of [['9:16', 360, 640], ['9:21', 360, 840], ['3:4', 768, 1024], ['deitado', 900, 400]] as const) {
    for (const lado of ['brancas', 'pretas'] as const) {
      it(`mostra o tabuleiro inteiro em ${nome} para as ${lado}`, () => {
        const camera = new PerspectiveCamera(FOV, l / a, 0.1, 200);
        const { posicao, alvo, subida } = enquadrar(l, a, lado);
        subirImagem(camera, subida);
        camera.position.copy(posicao);
        camera.lookAt(alvo);
        camera.updateMatrixWorld();
        const larguras: number[] = [];
        for (const x of [-MEIA_LARGURA, MEIA_LARGURA]) {
          for (const z of [-MEIA_LARGURA, MEIA_LARGURA]) {
            const p = new Vector3(x, 0, z).project(camera);
            expect(Math.abs(p.x)).toBeLessThanOrEqual(1);
            expect(p.y).toBeGreaterThan(-0.85);
            expect(p.y).toBeLessThan(0.7);
            larguras.push(Math.abs(p.x));
          }
        }
        if (nome.startsWith('9:')) expect(Math.max(...larguras)).toBeGreaterThan(0.93);
      });
    }
  }
});

describe('Toque', () => {
  const destinos = ['e4' as const, 'd5' as const];

  it('prefere a casa de destino, mesmo com uma peça alta na frente', () => {
    expect(resolverToque({ chao: 'e4', peca: 'e3' }, destinos)).toBe('e4');
  });

  it('aceita tocar no corpo da peça a capturar', () => {
    expect(resolverToque({ chao: 'd6', peca: 'd5' }, destinos)).toBe('d5');
  });

  it('sem destino envolvido, escolhe a peça tocada', () => {
    expect(resolverToque({ chao: 'c3', peca: 'c2' }, destinos)).toBe('c2');
    expect(resolverToque({ chao: 'c3', peca: null }, [])).toBe('c3');
  });
});
