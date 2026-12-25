import type { Roteiro } from '../roteiro';
import { DE_COSTAS } from './quedas';

/** Uma espada ocupa o escudo, a outra ocupa a maça; quando o bispo fica sem guarda, a dama gira e corta. */
export const damaContraBispo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.05,
  distancia: 1.95,
  abertura: 1.3,
  direita: 'atacante',

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.55] } },
    { em: 0.38, pose: { raiz: [0, 0, 0.02], quadril: [0, -0.2, 0], maoD: [-0.52, 1.66, -0.16], lamina: [-0.5, 0.5, -0.7], face: [0, 1, 0], tronco: [2, -32, 0], cabeca: [0, 58, 0] } },
    // Direita no escudo, esquerda logo atrás.
    { em: 0.54, ritmo: 'golpe', pose: { raiz: [0, 0, 0.12], maoD: [0, 1.46, 0.54], lamina: [0.16, 0.16, 0.97], tronco: [10, 20, 0], bacia: [4, -10, 0], cabeca: [-4, -6, 0], maoE: [0.6, 1.56, -0.04], laminaE: [0.6, 0.5, -0.6], faceE: [0, 1, 0], peE: [0.04, 0, 0.4] } },
    { em: 0.74, ritmo: 'golpe', pose: { maoD: [-0.1, 1.2, 0.36], lamina: [0.7, -0.2, 0.6], maoE: [0.06, 1.46, 0.54], laminaE: [-0.16, 0.16, 0.97], tronco: [10, -18, 0], cabeca: [-4, 24, 0] } },
    // A maça desce e para no X das lâminas.
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [0, 0, 0.06], maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [-4, 6, 0], bacia: [2, -10, 0], cabeca: [-10, 6, 0], quadril: [0, -0.26, 0] } },
    { em: 1.12, ritmo: 'freio', pose: { quadril: [0, -0.4, -0.04], maoD: [-0.14, 1.48, 0.4], maoE: [0.16, 1.46, 0.44] } },
    // Leva a maça para fora e passa girando.
    { em: 1.3, pose: { raiz: [-0.1, 0, 0.12], maoE: [0.56, 1.3, 0.34], laminaE: [0.8, 0.3, 0.5], faceE: [0, 1, 0], maoD: [-0.16, 1.4, 0.44], lamina: [0.7, 0.4, 0.5], face: [0, 1, 0], tronco: [4, 24, 0], quadril: [0, -0.24, 0], cabeca: [-4, -6, 0] } },
    { em: 1.5, ritmo: 'reto', pose: { raiz: [-0.28, 0.04, 0.2], rodar: [0, -190, 0], maoD: [-0.62, 1.4, 0.1], lamina: [-0.85, 0.2, 0.4], maoE: [0.5, 1.2, 0.2], peE: [0.05, 0.05, 0.22], peD: [-0.1, 0.05, -0.22], tronco: [4, 0, 0] } },
    { em: 1.68, ritmo: 'freio', pose: { raiz: [-0.3, 0, 0.26], rodar: [0, -360, 0], maoD: [-0.56, 1.6, -0.14], lamina: [-0.7, 0.24, -0.66], tronco: [4, -40, 0], bacia: [2, -16, 0], cabeca: [-2, 60, 0], maoE: [0.44, 1.3, 0.3], laminaE: [0.6, 0.3, 0.7], quadril: [0, -0.22, -0.02], peE: [0.06, 0, 0.34], peD: [-0.12, 0, -0.36] } },
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [-0.2, 0, 0.44], maoD: [-0.02, 1.62, 0.54], lamina: [0.24, 0.06, 0.97], tronco: [10, 20, 0], bacia: [4, 0, 0], cabeca: [-6, -6, 0], quadril: [0, -0.2, 0.18], maoE: [0.6, 1.2, -0.06], laminaE: [0.7, 0, -0.7], peE: [0.06, 0, 0.44], giroPeD: [22, -40, 0] } },
    { em: 2.02, ritmo: 'freio', pose: { maoD: [0.36, 1.5, 0.3], lamina: [0.94, 0.1, 0.1], tronco: [8, 46, 0], cabeca: [-2, -34, 0] } },
    { em: 2.34, pose: { raiz: [-0.2, 0, 0.2], quadril: [0, -0.18, 0.04] } },
    // Uma espada no ombro, a outra solta: já acabou.
    {
      em: 2.74,
      pose: { maoD: [-0.52, 1.02, 0.12], lamina: [-0.42, -0.46, 0.78], face: [1, 0, 0], maoE: [0.32, 1.42, 0.28], laminaE: [0.3, 0.55, -0.78], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -22, 0], cabeca: [-6, 16, 0], quadril: [0, -0.07, 0.02], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0], giroPeE: [0, 0, 0] },
    },
  ] },

  vitima: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0], quadril: [0, -0.18, 0] } },
    { em: 0.52, pose: { maoE: [0.08, 1.46, 0.42], escudo: [0, 0.1, 1], tronco: [4, -14, 0], cabeca: [-4, 28, 0], maoD: [-0.56, 1.5, -0.14], lamina: [-0.4, 0.8, -0.4] } },
    { em: 0.64, ritmo: 'freio', pose: { raiz: [0, 0, -0.05], maoE: [0.16, 1.4, 0.34], quadril: [0, -0.24, -0.06] } },
    { em: 0.73, pose: { maoE: [0.08, 1.48, 0.42] } },
    { em: 0.86, ritmo: 'freio', pose: { maoE: [0.36, 1.36, 0.3], escudo: [0.6, 0.2, 0.7], maoD: [-0.42, 2.06, -0.14], lamina: [-0.2, 0.5, -0.84], face: [1, 0, 0], tronco: [-10, -20, 0], cabeca: [0, 32, 0] } },
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [0, 0, 0.08], maoD: [-0.1, 1.86, 0.5], lamina: [0.04, 0.2, 0.97], tronco: [16, 10, 0], cabeca: [-14, 0, 0], quadril: [0, -0.14, 0.14] } },
    { em: 1.14, pose: { maoD: [-0.12, 1.76, 0.48] } },
    // A maça é levada para fora e o peito fica aberto.
    { em: 1.36, ritmo: 'freio', pose: { maoD: [-0.7, 1.3, 0.24], lamina: [-0.9, -0.1, 0.4], tronco: [10, -14, -8], cabeca: [-6, 10, 0], maoE: [0.6, 1.24, 0.06], escudo: [0.95, 0.1, 0.2], quadril: [0, -0.22, 0] } },
    { em: 1.84, pose: { tronco: [-2, 0, 0], cabeca: [-8, 8, 0], maoD: [-0.6, 1.4, 0.1], lamina: [-0.6, 0.5, 0.3], maoE: [0.5, 1.3, 0.2] } },
    { em: 2.02, ritmo: 'freio', pose: { raiz: [0, 0, -0.16], quadril: [0, -0.26, -0.14], bacia: [-16, 14, 0], tronco: [-20, 26, 0], cabeca: [-22, 14, 0], maoD: [-0.74, 1.4, -0.06], maoE: [0.7, 1.36, -0.06], peE: [0.06, 0, 0.4], giroPeE: [-14, 0, 0] } },
    { em: 2.34, ritmo: 'golpe', pose: { ...DE_COSTAS, raiz: [0, 0, -0.44] } },
    { em: 2.43, ritmo: 'freio', pose: { quadril: [0, -0.97, -0.05], cabeca: [22, -32, 0] } },
    { em: 2.55, pose: { quadril: [0, -1.02, -0.05], cabeca: [10, -38, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.46, tipo: 'vento' },
    { em: 0.54, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 0.74, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 0.92, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'vitima', som: 'maca' },
    { em: 1.44, tipo: 'vento' },
    { em: 1.78, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.17 },
    { em: 2.34, tipo: 'queda', peso: 1.1 },
  ],
};
