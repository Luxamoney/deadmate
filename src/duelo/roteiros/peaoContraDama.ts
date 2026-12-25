import type { Roteiro } from '../roteiro';
import { DE_COSTAS } from './quedas';

/** O peão aguenta a chuva de golpes no escudo, entra com ele no meio do rodopio, atravessa a dama e arranca a lâmina. */
export const peaoContraDama: Roteiro = {
  duracao: 3.4,
  inicioRapido: 1.05,
  distancia: 1.95,
  abertura: 1.24,
  direita: 'atacante',

  atacante: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0], quadril: [0, -0.18, 0] } },
    { em: 0.5, pose: { maoE: [0.06, 1.5, 0.44], escudo: [-0.02, 0.14, 1], tronco: [4, -14, 0], cabeca: [-4, 28, 0], quadril: [0, -0.26, 0], maoD: [-0.54, 1.24, -0.12] } },
    { em: 0.64, ritmo: 'freio', pose: { raiz: [0, 0, -0.08], maoE: [0.14, 1.46, 0.34], quadril: [0, -0.32, -0.06] } },
    { em: 0.73, pose: { maoE: [0.06, 1.52, 0.42] } },
    { em: 0.86, ritmo: 'freio', pose: { raiz: [0, 0, -0.14], maoE: [0.14, 1.48, 0.32], quadril: [0, -0.38, -0.08] } },
    // Entra com o escudo.
    { em: 1.0, pose: { maoE: [0.2, 1.4, 0.24], tronco: [8, -26, 0], bacia: [6, -30, 0], cabeca: [-10, 50, 0], quadril: [0, -0.4, -0.02] } },
    { em: 1.14, ritmo: 'golpe', pose: { raiz: [0, 0, 0.36], maoE: [0.08, 1.52, 0.52], escudo: [-0.05, 0.1, 1], tronco: [18, -4, 0], bacia: [8, -14, 0], cabeca: [-16, 14, 0], quadril: [0, -0.24, 0.16], peE: [0.02, 0, 0.42] } },
    // Joga a espada dela para longe.
    { em: 1.32, pose: { maoD: [-0.5, 1.72, -0.16], lamina: [-0.5, 0.66, -0.5], face: [0.7, -0.7, 0], tronco: [4, -28, 0], cabeca: [-2, 48, 0], maoE: [0.36, 1.36, 0.32], escudo: [0.5, 0.1, 0.8], quadril: [0, -0.2, 0.04] } },
    { em: 1.48, ritmo: 'golpe', pose: { maoD: [-0.06, 1.44, 0.5], lamina: [-0.1, 0.1, 0.98], tronco: [12, 14, 0], bacia: [6, -8, 0], cabeca: [-6, 0, 0], maoE: [0.5, 1.24, 0], escudo: [1, 0, 0.2], quadril: [0, -0.2, 0.12] } },
    { em: 1.68, pose: { maoD: [-0.46, 1.26, -0.28], lamina: [0, 0.16, 0.98], face: [1, 0, 0], tronco: [6, -34, 0], bacia: [4, -30, 0], cabeca: [-6, 56, 0], quadril: [0, -0.3, -0.04] } },
    // Estocada no peito.
    { em: 1.84, ritmo: 'golpe', pose: { raiz: [0, 0, 0.46], maoD: [-0.06, 1.46, 0.52], lamina: [0.04, 0.04, 1], tronco: [12, 16, 0], bacia: [4, -8, 0], cabeca: [-8, 0, 0], quadril: [0, -0.24, 0.2], peE: [0.02, 0, 0.48], giroPeD: [24, -40, 0] } },
    // Ergue a lâmina com ela, encara, e puxa de uma vez.
    { em: 2.04, ritmo: 'freio', pose: { raiz: [0, 0, 0.52], maoD: [-0.08, 1.52, 0.5], lamina: [0.04, 0.16, 0.98], tronco: [6, 14, 0], quadril: [0, -0.14, 0.16] } },
    { em: 2.2, ritmo: 'golpe', pose: { raiz: [0, 0, 0.2], maoD: [-0.56, 1.42, -0.26], lamina: [-0.3, 0.2, 0.92], tronco: [2, -34, 0], bacia: [2, -26, 0], cabeca: [-2, 52, 0], quadril: [0, -0.2, -0.06], giroPeD: [0, -30, 0] } },
    { em: 2.42, pose: { raiz: [0, 0, 0.06], maoD: [-0.56, 1.3, 0], lamina: [-0.2, 0.5, 0.8] } },
    { em: 2.72, pose: { maoD: [-0.42, 2.08, 0.06], lamina: [-0.06, 1, 0.12], tronco: [-6, -4, 0], cabeca: [-8, 8, 0], quadril: [0, -0.05, 0.04], maoE: [0.46, 1.22, 0.14], escudo: [0.75, 0, 0.65] } },
  ] },

  vitima: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0.04], maoD: [-0.52, 1.66, -0.16], lamina: [-0.5, 0.5, -0.7], face: [0, 1, 0], tronco: [2, -32, 0], cabeca: [0, 58, 0], quadril: [0, -0.18, 0] } },
    { em: 0.52, ritmo: 'golpe', pose: { maoD: [0, 1.5, 0.54], lamina: [0.14, 0.16, 0.97], tronco: [10, 20, 0], bacia: [4, -10, 0], cabeca: [-4, -6, 0], maoE: [0.6, 1.56, -0.04], laminaE: [0.6, 0.5, -0.6], faceE: [0, 1, 0] } },
    { em: 0.74, ritmo: 'golpe', pose: { maoD: [-0.1, 1.2, 0.36], lamina: [0.7, -0.2, 0.6], maoE: [0.06, 1.5, 0.54], laminaE: [-0.14, 0.16, 0.97], tronco: [10, -18, 0], cabeca: [-4, 24, 0] } },
    // Começa a girar e o escudo a pega no meio.
    { em: 1.0, pose: { rodar: [0, -70, 0], maoD: [-0.6, 1.4, 0.06], lamina: [-0.8, 0.3, 0.3], maoE: [0.5, 1.3, 0.24], laminaE: [0.7, 0.2, 0.6], tronco: [2, -10, 0], quadril: [0, -0.14, 0], peE: [0.05, 0.05, 0.22], peD: [-0.1, 0, -0.24] } },
    { em: 1.13, pose: { rodar: [0, -80, 0] } },
    { em: 1.32, ritmo: 'freio', pose: { raiz: [0, 0, -0.26], rodar: [0, 0, 0], tronco: [-14, 10, 0], cabeca: [-4, 0, 0], quadril: [0, -0.24, -0.14], maoD: [-0.66, 1.5, 0], lamina: [-0.7, 0.6, 0.2], maoE: [0.5, 1.44, 0.3], laminaE: [0.1, 0.6, 0.8], peE: [0.04, 0, 0.32], peD: [-0.1, 0, -0.42] } },
    { em: 1.47, pose: { maoE: [0.2, 1.44, 0.46], laminaE: [-0.2, 0.5, 0.84], tronco: [-4, 0, 0] } },
    { em: 1.62, ritmo: 'freio', pose: { maoE: [0.74, 1.3, -0.1], laminaE: [0.9, -0.2, 0], tronco: [-8, 20, 0], cabeca: [0, -8, 0] } },
    { em: 1.83, pose: { tronco: [-4, 8, 0], maoD: [-0.5, 1.5, 0.2] } },
    // Atravessada: dobra em volta da lâmina e sai do chão.
    { em: 1.92, ritmo: 'freio', pose: { raiz: [0, 0.03, -0.3], bacia: [16, 0, 0], tronco: [30, 0, 0], cabeca: [30, 0, 0], quadril: [0, -0.08, -0.16], maoD: [-0.42, 1.3, 0.5], lamina: [-0.4, 0.1, 0.9], maoE: [0.42, 1.3, 0.5], laminaE: [0.4, 0.1, 0.9], peE: [0.04, 0.02, 0.2], giroPeE: [20, 0, 0], peD: [-0.08, 0.04, -0.1], giroPeD: [30, -10, 0] } },
    { em: 2.06, pose: { raiz: [0, 0.1, -0.24], bacia: [2, 0, 0], tronco: [-14, 0, 0], cabeca: [-34, 6, 0], quadril: [0, 0, -0.1], maoD: [-0.62, 1.16, 0.16], maoE: [0.62, 1.2, 0.16], peE: [0.04, -0.02, 0.06], giroPeE: [34, 0, 0], peD: [-0.06, -0.02, -0.12], giroPeD: [40, -10, 0] } },
    // A lâmina sai e a faz rodar.
    { em: 2.22, ritmo: 'freio', pose: { raiz: [0, 0, -0.2], rodar: [0, -70, 0], tronco: [24, -10, 0], cabeca: [26, 0, 0], quadril: [0, -0.2, 0], maoD: [-0.66, 1.3, 0.24], maoE: [0.6, 1.4, 0.2], peE: [0.08, 0, 0.2], giroPeE: [0, 0, 0], peD: [-0.1, 0, -0.22], giroPeD: [10, -20, 0] } },
    { em: 2.38, pose: { rodar: [0, -160, 0], quadril: [0, -0.5, -0.06], bacia: [-10, 0, 0], tronco: [-22, 0, 0], cabeca: [-34, 10, 0], maoD: [-0.7, 1.5, 0.1], maoE: [0.66, 1.56, 0.06], peE: [0.06, -0.08, -0.4], giroPeE: [60, 0, 0], peD: [-0.04, -0.08, -0.5], giroPeD: [60, 0, 0] } },
    { em: 2.56, ritmo: 'golpe', pose: { ...DE_COSTAS, rodar: [0, -180, 0], peE: [0.16, -0.12, 0.8], peD: [-0.12, -0.02, 0.36], giroPeD: [-10, -14, 0] } },
    { em: 2.64, ritmo: 'freio', pose: { quadril: [0, -0.96, -0.05], cabeca: [22, -34, 0] } },
    { em: 2.74, pose: { quadril: [0, -1.02, -0.05], cabeca: [8, -44, 0] } },
  ], soltas: [
    { em: 1.9, oque: 'esquerda', impulso: [0.7, 0.6, 0.5], voltas: 1, rumo: 60 },
    { em: 2.02, oque: 'direita', impulso: [-0.6, 0.2, 0.2], voltas: 1, rumo: -40 },
    { em: 2.2, oque: 'coroa', impulso: [-0.45, 1.3, 0.75], voltas: 2, rumo: 20 },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.44, tipo: 'vento' },
    { em: 0.52, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 0.74, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 0.94, tipo: 'vento' },
    { em: 1.14, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.4, tipo: 'vento' },
    { em: 1.48, tipo: 'choque', quem: 'atacante', ponto: 0.75, som: 'espada' },
    { em: 1.76, tipo: 'vento' },
    { em: 1.84, tipo: 'golpe', pausa: 0.32 },
    { em: 2.18, tipo: 'jorro', quantas: 110, som: 'corte', pausa: 0.1 },
    { em: 2.56, tipo: 'queda', peso: 1.2 },
  ],
};
