import { PerspectiveCamera, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { casaParaPosicao, posicaoParaCasa, TODAS_AS_CASAS } from '../src/cena/coordenadas';
import { encaixar, enquadrar, FOV, MEIA_LARGURA, subirImagem } from '../src/cena/enquadramento';
import { resolverToque } from '../src/cena/toque';

describe('encaixar', () => {
  const livre = { esquerda: -0.9, direita: 0.9, baixo: -0.3, cima: 0.7 };
  const camera = (aspecto: number) => {
    const c = new PerspectiveCamera(36, aspecto, 0.1, 50);
    c.position.set(1, 0.8, 4);
    c.lookAt(0, 0.5, 0);
    c.updateMatrixWorld();
    return c;
  };

  it('traz todos os pontos para a área livre, na tela em pé e deitada', () => {
    const pontos = [new Vector3(-0.6, 0, 0.3), new Vector3(0.7, 1.5, 0), new Vector3(0.2, 0.1, 0.5)];
    for (const aspecto of [0.46, 2.1]) {
      const c = camera(aspecto);
      c.position.add(encaixar(c, pontos, livre).applyQuaternion(c.quaternion));
      c.updateMatrixWorld();
      for (const p of pontos.map((q) => q.clone().project(c))) {
        expect(p.x).toBeGreaterThan(-0.901);
        expect(p.x).toBeLessThan(0.901);
        expect(p.y).toBeGreaterThan(-0.301);
        expect(p.y).toBeLessThan(0.701);
      }
    }
  });

  it('não mexe em quem já está bem enquadrado', () => {
    expect(encaixar(camera(1), [new Vector3(0, 0.6, 0)], livre).length()).toBeCloseTo(0);
  });
});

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
