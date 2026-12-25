import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';

/** O martelo da torre só acha o chão e o ar: a dama gira para o lado, corta duas vezes, some por baixo e sobe com as pontas. */
export const damaContraTorre: Roteiro = {
  duracao: 3,
  inicioRapido: 1.05,
  distancia: 2.15,
  abertura: 1.52,
  direita: 'atacante',

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0], quadril: [0, -0.3, 0] } },
    // Gira para fora da marretada.
    { em: 0.5, pose: { raiz: [-0.1, 0, 0], quadril: [0, -0.36, 0], tronco: [8, 16, 0] } },
    { em: 0.62, ritmo: 'reto', pose: { raiz: [-0.5, 0.05, 0.02], rodar: [0, -210, 0], quadril: [0, -0.2, 0], maoD: [-0.6, 1.3, 0.1], lamina: [-0.9, 0.1, 0.3], maoE: [0.6, 1.3, 0.1], laminaE: [0.9, 0.1, 0.3], peE: [0.06, 0.05, 0.2], peD: [-0.1, 0.05, -0.2] } },
    { em: 0.76, ritmo: 'freio', pose: { raiz: [-0.7, 0, 0.12], rodar: [0, -360, 0], quadril: [0, -0.3, 0], maoD: [-0.54, 1.44, -0.16], lamina: [-0.66, 0.2, -0.7], face: [0, 1, 0], tronco: [6, -36, 0], bacia: [4, -14, 0], cabeca: [-6, 56, 0], peE: [0.08, 0, 0.32], peD: [-0.14, 0, -0.34] } },
    // Direita e esquerda nas costelas.
    { em: 0.92, ritmo: 'golpe', pose: { raiz: [-0.56, 0, 0.36], maoD: [-0.04, 1.36, 0.54], lamina: [0.4, 0.06, 0.92], tronco: [10, 18, 0], bacia: [4, 8, 0], cabeca: [-10, 0, 0], quadril: [0, -0.24, 0.12], maoE: [0.6, 1.5, 0], laminaE: [0.7, 0.4, -0.5], faceE: [0, 1, 0] } },
    { em: 1.06, ritmo: 'golpe', pose: { maoD: [0.1, 1.16, 0.4], lamina: [0.86, -0.2, 0.4], maoE: [0.16, 1.42, 0.54], laminaE: [0.24, 0.1, 0.96], tronco: [10, -14, 0], cabeca: [-10, 16, 0] } },
    // Some por baixo da varrida.
    { em: 1.2, ritmo: 'freio', pose: { raiz: [-0.4, 0, 0.3], quadril: [0, -0.76, -0.04], bacia: [18, 4, 0], tronco: [36, 0, 0], cabeca: [-34, 6, 0], maoD: [-0.7, 0.7, -0.1], lamina: [-0.8, 0.1, -0.5], maoE: [0.64, 0.7, 0.1], laminaE: [0.85, 0.1, -0.4], peE: [0.12, 0, 0.64], peD: [-0.24, 0, -0.6] } },
    { em: 1.46, pose: { raiz: [-0.24, 0, 0.36], quadril: [0, -0.6, 0], tronco: [26, 0, 0], maoD: [-0.4, 0.94, -0.16], lamina: [-0.02, 0.4, 0.92], face: [1, 0, 0], maoE: [0.4, 0.94, -0.12], laminaE: [0.02, 0.4, 0.92], faceE: [-1, 0, 0], peE: [0.08, 0, 0.42], peD: [-0.14, 0, -0.42] } },
    { em: 1.72, pose: { quadril: [0, -0.5, 0.02] } },
    // Sobe com as duas pontas por baixo do elmo.
    { em: 1.9, ritmo: 'golpe', pose: { raiz: [-0.14, 0, 0.5], quadril: [0, -0.02, 0.16], bacia: [-2, 0, 0], tronco: [2, 0, 0], cabeca: [-22, 4, 0], maoD: [-0.1, 1.62, 0.52], lamina: [0.14, 0.42, 0.9], maoE: [0.14, 1.62, 0.52], laminaE: [-0.02, 0.42, 0.9], giroPeD: [28, -30, 0], peE: [0.04, 0, 0.4] } },
    { em: 2.06, ritmo: 'freio', pose: { maoD: [-0.12, 1.68, 0.48], maoE: [0.16, 1.68, 0.48] } },
    // Puxa as lâminas e abre espaço para a queda.
    { em: 2.3, ritmo: 'freio', pose: { raiz: [-0.62, 0, 0.0], quadril: [0, -0.3, 0], tronco: [8, 0, 0], cabeca: [-6, 10, 0], maoD: [-0.62, 1.2, 0.2], lamina: [-0.8, 0.1, 0.5], maoE: [0.62, 1.2, 0.2], laminaE: [0.8, 0.1, 0.5], giroPeD: [0, -36, 0] } },
    // Uma espada no ombro, a outra solta: já acabou.
    {
      em: 2.74,
      pose: { maoD: [-0.52, 1.02, 0.12], lamina: [-0.42, -0.46, 0.78], face: [1, 0, 0], maoE: [0.32, 1.42, 0.28], laminaE: [0.3, 0.55, -0.78], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -22, 0], cabeca: [-6, 16, 0], quadril: [0, -0.07, 0.02], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0], giroPeE: [0, 0, 0] },
    },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    { em: 0.22, pose: { raiz: [0, 0, 0] } },
    { em: 0.44, pose: { maoD: [-0.2, 2.14, 0], lamina: [-0.12, 0.5, -0.86], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-14, -8, 0], bacia: [-2, -12, 0], cabeca: [10, 18, 0], quadril: [0, -0.04, -0.06] } },
    { em: 0.62, ritmo: 'golpe', pose: { maoD: [-0.06, 0.96, 0.6], lamina: [0, -0.62, 0.78], tronco: [44, 2, 0], bacia: [16, -8, 0], cabeca: [-24, 0, 0], quadril: [0, -0.4, 0.06], peE: [0.1, 0, 0.4] } },
    { em: 0.92, pose: { maoD: [-0.14, 1.08, 0.5], tronco: [32, 6, 0], cabeca: [-20, 24, 0] } },
    // Dois cortes na armadura; responde varrendo.
    { em: 1.0, ritmo: 'freio', pose: { maoD: [-0.5, 1.5, -0.08], lamina: [-0.68, 0.2, -0.7], face: [0, 1, 0], pega: [1, 0.34, 0], tronco: [2, -36, 8], bacia: [2, -30, 0], cabeca: [0, 60, 0], quadril: [0, -0.16, -0.06] } },
    { em: 1.2, ritmo: 'golpe', pose: { maoD: [-0.1, 1.72, 0.54], lamina: [-0.1, 0.12, 0.99], tronco: [4, 12, 0], bacia: [4, -4, 0], cabeca: [10, 8, 0], quadril: [0, -0.12, 0.12] } },
    { em: 1.36, ritmo: 'freio', pose: { maoD: [0.36, 1.66, 0.32], lamina: [0.92, 0.24, 0.1], tronco: [4, 44, 0], bacia: [2, 16, 0], cabeca: [10, -30, 0], pega: [1, 0.3, 0] } },
    { em: 1.86, pose: { maoD: [0.04, 1.5, 0.42], lamina: [0.4, 0.8, 0.3], tronco: [0, 14, 0], bacia: [2, 0, 0], cabeca: [4, 0, 0] } },
    { em: 2.04, ritmo: 'freio', pose: { raiz: [0, 0, -0.1], tronco: [-18, 0, 0], cabeca: [-34, 0, 0], quadril: [0, -0.12, -0.14], maoD: [-0.56, 1.3, 0.1], lamina: [-0.5, 0.2, 0.8], pega: [0, 0.4, 0], maoE: [0.5, 1.4, 0.24] } },
    { em: 2.3, pose: { ...DE_JOELHOS, tronco: [14, 0, 0], cabeca: [24, 0, 0] } },
    { em: 2.54, ritmo: 'golpe', pose: { ...DE_BRUCOS, quadril: [0.02, -0.98, -0.36] } },
    { em: 2.63, ritmo: 'freio', pose: { quadril: [0.02, -0.94, -0.36] } },
    { em: 2.74, pose: { quadril: [0.02, -0.98, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.52, tipo: 'vento' },
    { em: 0.62, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 0.92, tipo: 'choque', quem: 'atacante', ponto: 0.9, som: 'armadura' },
    { em: 1.06, tipo: 'choque', quem: 'atacante', mao: 'esquerda', ponto: 0.9, som: 'armadura' },
    { em: 1.14, tipo: 'vento' },
    { em: 1.82, tipo: 'vento' },
    { em: 1.9, tipo: 'golpe', pausa: 0.18 },
    { em: 2.54, tipo: 'queda', peso: 1.8 },
  ],
};
