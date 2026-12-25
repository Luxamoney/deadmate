import type { Roteiro } from '../roteiro';
import { damaContraBispo } from './damaContraBispo';
import { AO_LADO, NO_ALTO, VITORIA } from './posesDoRei';

/** Dois golpes afundam o escudo; o rei prende a maça, abre a guarda com o ombro e gira com a espada na altura do peito. */
export const reiContraBispo: Roteiro = {
  ...damaContraBispo,
  distancia: 2.1,
  abertura: 1.42,

  atacante: { quem: 'soberano', quadros: [
    { em: 0, pose: { ...VITORIA, raiz: [0, 0, -0.1] } },
    { em: 0.38, pose: { ...NO_ALTO, raiz: [0, 0, -0.04], peE: [0.05, 0, 0.28], giroPeE: [0, 0, 0], peD: [-0.1, 0, -0.28], giroPeD: [0, -40, 0] } },
    { em: 0.54, ritmo: 'golpe', pose: { raiz: [0, 0, 0.04], maoD: [-0.08, 1.52, 0.5], lamina: [0.06, 0.28, 0.96], tronco: [16, 6, 0], bacia: [6, -8, 0], cabeca: [-8, 0, 0], quadril: [0, -0.2, 0.12], peE: [0.05, 0, 0.4] } },
    { em: 0.64, ritmo: 'freio', pose: { maoD: [-0.4, 1.5, 0.06], lamina: [-0.7, 0.4, -0.5], face: [0, 1, 0], tronco: [4, -30, 0], cabeca: [-4, 44, 0], quadril: [0, -0.18, 0] } },
    { em: 0.74, ritmo: 'golpe', pose: { maoD: [-0.06, 1.42, 0.5], lamina: [0, 0.16, 0.98], tronco: [12, 10, 0], cabeca: [-6, 0, 0], quadril: [0, -0.22, 0.12] } },
    // A maça para na lâmina atravessada.
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [0, 0, 0], maoD: [-0.3, 1.6, 0.4], lamina: [0.88, 0.4, 0.24], face: [0, -0.5, 0.86], tronco: [-4, 4, 0], bacia: [2, -10, 0], cabeca: [-12, 8, 0], quadril: [0, -0.16, 0] } },
    { em: 1.12, ritmo: 'freio', pose: { quadril: [0, -0.28, -0.04], maoD: [-0.3, 1.5, 0.36] } },
    // Ombro no peito.
    { em: 1.32, ritmo: 'golpe', pose: { raiz: [-0.06, 0, 0.52], maoD: [-0.36, 1.2, 0.18], lamina: [-0.4, 0.8, 0.3], face: [0, 0, 1], bacia: [10, -50, 0], tronco: [16, -20, 0], cabeca: [-12, 60, 0], quadril: [0, -0.24, 0.14], peE: [0.05, 0, 0.44] } },
    // Recua girando e o corte vem com a volta inteira.
    { em: 1.52, ritmo: 'reto', pose: { raiz: [-0.12, 0, 0.18], rodar: [0, -190, 0], maoD: [-0.44, 1.4, 0.1], lamina: [-0.8, 0.14, 0.4], face: [0, 1, 0], bacia: [2, -10, 0], tronco: [2, -10, 0], cabeca: [0, 10, 0], quadril: [0, -0.14, 0], peE: [0.06, 0.04, 0.22], peD: [-0.1, 0, -0.24] } },
    { em: 1.7, ritmo: 'reto', pose: { ...AO_LADO, raiz: [-0.12, 0, 0.16], rodar: [0, -345, 0], peE: [0.06, 0, 0.34], peD: [-0.12, 0, -0.34] } },
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [-0.08, 0, 0.26], rodar: [0, -360, 0], maoD: [-0.06, 1.5, 0.52], lamina: [0.14, 0.04, 0.99], tronco: [8, 14, 0], bacia: [4, -2, 0], cabeca: [-6, 0, 0], quadril: [0, -0.2, 0.18], peE: [0.06, 0, 0.44], giroPeD: [22, -40, 0] } },
    { em: 2.02, ritmo: 'freio', pose: { maoD: [0.32, 1.46, 0.3], lamina: [0.93, 0.16, 0.1], tronco: [6, 46, 0], bacia: [2, 14, 0], cabeca: [0, -36, 0] } },
    { em: 2.32, pose: { raiz: [-0.1, 0, 0.06], quadril: [0, -0.16, 0.04] } },
    { em: 2.74, pose: { ...VITORIA, rodar: [0, -360, 0], raiz: [-0.1, 0, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.44, tipo: 'vento' },
    { em: 0.54, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 0.74, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 0.92, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'vitima', som: 'maca' },
    { em: 1.32, tipo: 'choque', quem: 'vitima', som: 'armadura' },
    { em: 1.5, tipo: 'vento' },
    { em: 1.76, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.24 },
    { em: 2.34, tipo: 'queda', peso: 1.1 },
  ],
};
