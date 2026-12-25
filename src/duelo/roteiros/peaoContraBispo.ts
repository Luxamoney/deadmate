import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';

/** O peão aguenta duas pancadas da maça, entra com o ombro e atravessa a guarda. */
export const peaoContraBispo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 1.85,
  abertura: 1.12,
  direita: 'atacante',

  atacante: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.4, pose: { raiz: [0, 0, 0], quadril: [0, -0.16, 0] } },
    // Escudo contra a primeira.
    { em: 0.64, pose: { maoE: [0.06, 1.56, 0.44], escudo: [0, 0.3, 0.95], tronco: [6, -14, 0], cabeca: [-8, 26, 0], quadril: [0, -0.24, 0] } },
    { em: 0.8, ritmo: 'freio', pose: { raiz: [0, 0, -0.1], maoE: [0.2, 1.4, 0.3], tronco: [-4, -12, 0], quadril: [0, -0.32, -0.08] } },
    // Espada contra a segunda.
    { em: 1.06, pose: { maoD: [-0.3, 1.72, 0.4], lamina: [0.86, 0.36, 0.34], face: [0, 0.4, 0.9], tronco: [0, -6, 0], cabeca: [-10, 20, 0], maoE: [0.36, 1.34, 0.24], escudo: [0.7, 0, 0.7] } },
    { em: 1.18, ritmo: 'freio', pose: { maoD: [-0.3, 1.58, 0.28], quadril: [0, -0.36, -0.06] } },
    // Entra com o escudo.
    { em: 1.44, ritmo: 'golpe', pose: { raiz: [0, 0, 0.3], maoE: [0.06, 1.42, 0.56], escudo: [0, 0.1, 1], tronco: [16, 0, 0], bacia: [6, -10, 0], quadril: [0, -0.2, 0.16], peE: [0.02, 0, 0.38], maoD: [-0.54, 1.3, -0.2], lamina: [-0.2, 0.3, 0.9], face: [1, 0, 0] } },
    { em: 1.68, pose: { raiz: [0, 0, 0.24], maoD: [-0.5, 1.26, -0.32], lamina: [0.02, 0.12, 0.99], tronco: [8, -40, 0], bacia: [6, -34, 0], cabeca: [-4, 62, 0], maoE: [0.36, 1.36, 0.34], escudo: [0.6, 0, 0.8], quadril: [0, -0.28, -0.04] } },
    // Estocada no peito.
    {
      em: 1.84,
      ritmo: 'golpe',
      pose: { raiz: [0, 0, 0.42], maoD: [-0.1, 1.42, 0.54], lamina: [-0.02, 0.1, 0.99], tronco: [12, 16, 0], bacia: [4, -8, 0], cabeca: [-6, 0, 0], quadril: [0, -0.24, 0.24], peE: [0.02, 0, 0.5], maoE: [0.52, 1.2, -0.04], escudo: [1, 0, 0.1], giroPeD: [24, -40, 0] },
    },
    { em: 1.98, ritmo: 'freio', pose: { maoD: [-0.1, 1.44, 0.5] } },
    // Puxa a espada e sai.
    { em: 2.2, pose: { raiz: [-0.1, 0, 0.06], maoD: [-0.52, 1.26, 0], lamina: [-0.2, 0.3, 0.9], tronco: [4, -20, 0], bacia: [2, -22, 0], cabeca: [2, 34, 0], quadril: [0, -0.16, 0], giroPeD: [0, -30, 0] } },
    { em: 2.7, pose: { raiz: [-0.1, 0, 0], maoD: [-0.42, 2.08, 0.06], lamina: [-0.06, 1, 0.12], tronco: [-6, -4, 0], cabeca: [-10, 8, 0], quadril: [0, -0.05, 0.04], maoE: [0.46, 1.22, 0.14], escudo: [0.75, 0, 0.65] } },
  ] },

  vitima: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.46, pose: { raiz: [0, 0, 0.06], maoD: [-0.6, 1.76, -0.16], lamina: [-0.6, 0.5, -0.6], face: [0.5, 0.8, 0], tronco: [-4, -32, 0], cabeca: [0, 48, 0], quadril: [0, -0.1, -0.02] } },
    { em: 0.64, ritmo: 'golpe', pose: { maoD: [-0.06, 1.56, 0.54], lamina: [0.1, 0.24, 0.96], tronco: [12, 16, 0], bacia: [6, -6, 0], cabeca: [-4, 0, 0], quadril: [0, -0.18, 0.16], maoE: [0.48, 1.26, 0.04], escudo: [0.9, 0, 0.4] } },
    { em: 0.86, pose: { maoD: [-0.4, 2.1, -0.12], lamina: [-0.2, 0.5, -0.84], face: [1, 0, 0], tronco: [-12, -20, 0], cabeca: [6, 34, 0], quadril: [0, -0.06, 0] } },
    { em: 1.06, ritmo: 'golpe', pose: { maoD: [-0.1, 1.78, 0.52], lamina: [0.04, 0.24, 0.96], tronco: [18, 8, 0], cabeca: [-10, 0, 0], quadril: [0, -0.2, 0.16] } },
    { em: 1.2, ritmo: 'freio', pose: { maoD: [-0.2, 1.84, 0.36], lamina: [-0.05, 0.6, 0.78], tronco: [8, 0, 0] } },
    { em: 1.42, pose: { maoD: [-0.46, 1.9, 0], lamina: [-0.3, 0.8, -0.4], tronco: [-4, -14, 0] } },
    // A guarda se abre.
    { em: 1.62, ritmo: 'freio', pose: { raiz: [0, 0, -0.16], maoD: [-0.7, 1.74, -0.1], lamina: [-0.8, 0.6, 0], maoE: [0.68, 1.46, 0], escudo: [1, 0.1, 0.1], tronco: [-16, 0, 0], bacia: [-6, -6, 0], cabeca: [14, 0, 0], quadril: [0, -0.16, -0.14], peD: [-0.1, 0, -0.42] } },
    { em: 1.84, pose: { tronco: [-10, 0, 0], maoD: [-0.66, 1.6, 0] } },
    { em: 2.0, ritmo: 'freio', pose: { tronco: [12, 0, 0], bacia: [0, -4, 0], cabeca: [30, 0, 0], quadril: [0, -0.24, -0.16], maoD: [-0.56, 1.2, 0.14], lamina: [-0.5, -0.4, 0.7], maoE: [0.4, 1.3, 0.24] } },
    // De joelhos, como quem reza.
    { em: 2.24, pose: { ...DE_JOELHOS, maoE: [0.26, 1.02, 0.34], tronco: [10, 0, 0], cabeca: [32, 0, 0] } },
    { em: 2.38, pose: { quadril: [0, -0.58, -0.08], bacia: [14, 4, 0], tronco: [22, 0, 0] } },
    { em: 2.56, ritmo: 'golpe', pose: DE_BRUCOS },
    { em: 2.65, ritmo: 'freio', pose: { quadril: [0.02, -0.97, -0.36] } },
    { em: 2.76, pose: { quadril: [0.02, -1.0, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.24, tipo: 'passo' },
    { em: 0.54, tipo: 'vento' },
    { em: 0.64, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 0.96, tipo: 'vento' },
    { em: 1.06, tipo: 'choque', quem: 'vitima', ponto: 0.95, som: 'espada' },
    { em: 1.44, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.74, tipo: 'vento' },
    { em: 1.84, tipo: 'golpe', pausa: 0.17 },
    { em: 2.56, tipo: 'queda', peso: 1.1 },
  ],
};
