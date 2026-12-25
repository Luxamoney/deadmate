import type { Roteiro } from '../roteiro';
import { damaContraPeao } from './damaContraPeao';
import { AO_LADO, NO_ALTO, VITORIA } from './posesDoRei';

/** O rei não sai do lugar: prende a espada do peão, quebra o escudo, corta a perna e termina com o golpe do carrasco. */
export const reiContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 2.1,
  abertura: 1.36,
  direita: 'atacante',

  atacante: { quem: 'soberano', quadros: [
    { em: 0, pose: { ...VITORIA, raiz: [0, 0, 0] } },
    // Tira a ponta do chão e recebe o corte com a lâmina atravessada.
    { em: 0.34, pose: { maoD: [-0.3, 1.2, 0.3], lamina: [0.1, 0.4, 0.9], face: [1, 0, 0], quadril: [0, -0.1, 0], bacia: [2, -20, 0], tronco: [2, -8, 0], cabeca: [-4, 26, 0], peE: [0.05, 0, 0.26], peD: [-0.1, 0, -0.26] } },
    { em: 0.6, ritmo: 'golpe', pose: { maoD: [-0.28, 1.56, 0.42], lamina: [0.82, 0.5, 0.28], face: [0.2, -0.6, 0.78], tronco: [-2, 6, 0], cabeca: [-6, 12, 0], quadril: [0, -0.16, 0.02] } },
    { em: 0.72, ritmo: 'freio', pose: { quadril: [0, -0.22, -0.03], maoD: [-0.28, 1.5, 0.38] } },
    // Joga a espada para fora e arma o golpe.
    { em: 0.86, pose: { ...AO_LADO } },
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [0, 0, 0.14], maoD: [-0.06, 1.38, 0.52], lamina: [0.04, 0.14, 0.99], tronco: [10, 12, 0], bacia: [5, -6, 0], cabeca: [-6, 2, 0], quadril: [0, -0.2, 0.12], peE: [0.05, 0, 0.42] } },
    { em: 1.12, ritmo: 'freio', pose: { maoD: [0.26, 1.34, 0.38], lamina: [0.9, 0.14, 0.4], tronco: [8, 38, 0], cabeca: [-2, -26, 0] } },
    // O embalo vira uma volta inteira, com a lâmina baixa.
    { em: 1.28, ritmo: 'reto', pose: { rodar: [0, 180, 0], quadril: [0, -0.28, 0], maoD: [-0.3, 1.0, 0.4], lamina: [-0.5, -0.24, 0.83], tronco: [14, -10, 0], cabeca: [-10, 10, 0], peE: [0.08, 0.03, 0.26], peD: [-0.12, 0, -0.28] } },
    { em: 1.44, ritmo: 'reto', pose: { rodar: [0, 350, 0], raiz: [0, 0, 0.22], maoD: [-0.08, 0.94, 0.5], lamina: [0.1, -0.36, 0.93], quadril: [0, -0.34, 0.06], peE: [0.06, 0, 0.36] } },
    { em: 1.54, ritmo: 'freio', pose: { rodar: [0, 360, 0], maoD: [0.16, 1.0, 0.44], lamina: [0.7, -0.1, 0.7], tronco: [10, 20, 0] } },
    // O carrasco.
    { em: 1.73, pose: { ...NO_ALTO, raiz: [0, 0, 0.22] } },
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [0, 0, 0.3], maoD: [-0.06, 1.42, 0.52], lamina: [0.02, 0.12, 0.99], tronco: [22, 4, 0], bacia: [7, -4, 0], cabeca: [-12, 0, 0], quadril: [0, -0.24, 0.16], giroPeD: [20, -40, 0] } },
    { em: 2.0, ritmo: 'golpe', pose: { maoD: [-0.04, 0.98, 0.5], lamina: [0.08, -0.56, 0.82], tronco: [36, 4, 0], quadril: [0, -0.34, 0.12] } },
    { em: 2.3, pose: { raiz: [0, 0, 0.04], maoD: [-0.3, 1.02, 0.34], lamina: [-0.5, -0.4, 0.76], tronco: [14, -6, 0], quadril: [0, -0.18, 0], cabeca: [6, 12, 0], giroPeD: [0, -36, 0] } },
    { em: 2.72, pose: { ...VITORIA, rodar: [0, 360, 0] } },
  ] },

  vitima: damaContraPeao.vitima,

  acontecimentos: [
    { em: 0.18, tipo: 'passo' },
    { em: 0.5, tipo: 'vento' },
    { em: 0.62, tipo: 'choque', quem: 'vitima', som: 'espada' },
    { em: 0.9, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.24, tipo: 'vento' },
    { em: 1.44, tipo: 'choque', quem: 'atacante', ponto: 0.9, som: 'armadura' },
    { em: 1.76, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.22 },
    { em: 2.42, tipo: 'queda' },
  ],
};
