import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';

/** A dama prende a espada entre as lâminas, abre o escudo, rodopia rente ao chão e fecha com os dois cortes. */
export const damaContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 1.95,
  abertura: 1.24,
  direita: 'atacante',

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.55] } },
    { em: 0.36, pose: { raiz: [0, 0, -0.04], quadril: [0, -0.26, 0] } },
    // Espada presa entre as lâminas.
    { em: 0.62, ritmo: 'golpe', pose: { raiz: [0, 0, 0.02], maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [-2, 14, 0], bacia: [2, -16, 0], cabeca: [-6, 4, 0], quadril: [0, -0.3, 0.02] } },
    { em: 0.72, ritmo: 'freio', pose: { quadril: [0, -0.36, -0.02] } },
    // A esquerda joga a espada para fora e a direita se arma.
    { em: 0.86, pose: { maoE: [0.54, 1.5, 0.3], laminaE: [0.8, 0.4, 0.45], maoD: [-0.52, 1.5, -0.14], lamina: [-0.6, 0.35, -0.7], face: [0, 1, 0], tronco: [4, -30, 0], bacia: [2, -30, 0], cabeca: [-2, 56, 0], quadril: [0, -0.24, 0] } },
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [0, 0, 0.18], maoD: [-0.02, 1.4, 0.54], lamina: [0.2, 0.12, 0.97], tronco: [12, 20, 0], bacia: [4, -8, 0], cabeca: [-6, -6, 0], quadril: [0, -0.24, 0.12], peE: [0.04, 0, 0.42] } },
    { em: 1.12, ritmo: 'freio', pose: { maoD: [0.28, 1.3, 0.38], lamina: [0.9, 0.05, 0.4], tronco: [10, 38, 0], rodar: [0, 30, 0] } },
    // O embalo vira um rodopio baixo, com a esquerda cortando a perna.
    { em: 1.3, ritmo: 'reto', pose: { rodar: [0, 200, 0], quadril: [0, -0.5, 0], maoD: [-0.34, 1.3, 0.34], lamina: [-0.4, 0.4, 0.8], maoE: [0.66, 0.98, 0.06], laminaE: [0.94, -0.24, 0.2], faceE: [0, 1, 0], tronco: [18, 6, 0], cabeca: [-14, 20, 0], peE: [0.12, 0.04, 0.4], peD: [-0.18, 0, -0.4] } },
    { em: 1.44, ritmo: 'reto', pose: { rodar: [0, 330, 0], raiz: [0, 0, 0.28], quadril: [0, -0.54, 0] } },
    { em: 1.56, ritmo: 'freio', pose: { rodar: [0, 360, 0], maoE: [0.4, 1.0, 0.4], laminaE: [0.5, -0.1, 0.86] } },
    // Os dois braços sobem.
    {
      em: 1.72,
      pose: { raiz: [0, 0, 0.3], quadril: [0, -0.06, -0.04], maoD: [-0.34, 2.0, -0.06], lamina: [-0.3, 0.6, -0.72], face: [1, 0, 0], maoE: [0.34, 2.0, -0.02], laminaE: [0.3, 0.6, -0.72], faceE: [-1, 0, 0], tronco: [-16, 4, 0], bacia: [-2, -10, 0], cabeca: [10, 6, 0], peE: [0.04, 0, 0.4], peD: [-0.1, 0, -0.36] },
    },
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [0, 0, 0.36], quadril: [0, -0.24, 0.14], maoD: [-0.04, 1.4, 0.54], lamina: [0.3, 0.08, 0.95], maoE: [0.08, 1.5, 0.5], laminaE: [-0.3, 0.12, 0.94], tronco: [22, 0, 0], bacia: [6, -6, 0], cabeca: [-10, 4, 0], giroPeD: [20, -40, 0] } },
    { em: 2.0, ritmo: 'freio', pose: { maoD: [0.2, 1.0, 0.44], lamina: [0.6, -0.5, 0.6], maoE: [-0.14, 1.14, 0.44], laminaE: [-0.6, -0.4, 0.66], tronco: [30, 0, 0], quadril: [0, -0.34, 0.1] } },
    { em: 2.3, pose: { raiz: [0, 0, 0.1], maoD: [-0.6, 1.0, 0.2], lamina: [-0.8, -0.3, 0.4], maoE: [0.6, 1.04, 0.2], laminaE: [0.8, -0.3, 0.4], tronco: [10, 0, 0], quadril: [0, -0.28, 0] } },
    // Uma espada no ombro, a outra solta: já acabou.
    {
      em: 2.74,
      pose: { maoD: [-0.52, 1.02, 0.12], lamina: [-0.42, -0.46, 0.78], face: [1, 0, 0], maoE: [0.32, 1.42, 0.28], laminaE: [0.3, 0.55, -0.78], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -22, 0], cabeca: [-6, 16, 0], quadril: [0, -0.07, 0.02], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0], giroPeE: [0, 0, 0] },
    },
  ] },

  vitima: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.25] } },
    { em: 0.42, pose: { raiz: [0, 0, 0], maoD: [-0.38, 1.96, -0.1], lamina: [-0.2, 0.5, -0.84], tronco: [-10, -20, 0], quadril: [0, -0.06, -0.04] } },
    { em: 0.62, ritmo: 'golpe', pose: { maoD: [-0.1, 1.8, 0.44], lamina: [0.05, 0.3, 0.95], tronco: [14, 12, 0], bacia: [6, -8, 0], quadril: [0, -0.14, 0.14], maoE: [0.42, 1.25, 0.1], escudo: [0.8, 0, 0.6] } },
    { em: 0.72, pose: { maoD: [-0.12, 1.76, 0.42] } },
    { em: 0.86, ritmo: 'freio', pose: { maoD: [-0.62, 1.44, 0.3], lamina: [-0.85, 0.2, 0.5], tronco: [6, -8, 0] } },
    { em: 0.97, pose: { maoE: [0.08, 1.42, 0.42], escudo: [0, 0.08, 1], tronco: [4, -14, 0], cabeca: [0, 28, 0] } },
    // O escudo abre.
    { em: 1.14, ritmo: 'freio', pose: { raiz: [0, 0, -0.1], maoE: [0.64, 1.3, -0.08], escudo: [1, 0.1, 0], tronco: [-6, 18, 0], quadril: [0, -0.2, -0.1], cabeca: [0, 0, 0], maoD: [-0.56, 1.36, 0.2], lamina: [-0.4, 0.7, 0.5] } },
    { em: 1.4, pose: { tronco: [0, 8, 0], maoE: [0.46, 1.3, 0.2] } },
    // A perna cede.
    { em: 1.58, ritmo: 'freio', pose: { quadril: [0, -0.48, -0.06], bacia: [6, -10, 0], tronco: [16, 4, 8], cabeca: [6, 6, 8], maoD: [-0.64, 1.1, 0.14], lamina: [-0.6, -0.1, 0.8], maoE: [0.56, 1.1, 0.16], peD: [-0.08, -0.08, -0.56], giroPeD: [60, -8, 0], peE: [0.04, 0, 0.3] } },
    { em: 1.84, pose: { tronco: [-4, 0, 0], cabeca: [-22, 6, 0] } },
    { em: 2.02, ritmo: 'freio', pose: { ...DE_JOELHOS, tronco: [-16, 6, 0], cabeca: [-30, 0, 4], maoD: [-0.7, 1.0, 0], maoE: [0.68, 1.02, 0] } },
    { em: 2.2, pose: { quadril: [0, -0.58, -0.08], bacia: [14, 4, 0], tronco: [16, 6, 0], cabeca: [28, 0, 0] } },
    { em: 2.42, ritmo: 'golpe', pose: DE_BRUCOS },
    { em: 2.51, ritmo: 'freio', pose: { quadril: [0.02, -0.97, -0.36] } },
    { em: 2.62, pose: { quadril: [0.02, -1.0, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.18, tipo: 'passo' },
    { em: 0.52, tipo: 'vento' },
    { em: 0.62, tipo: 'choque', quem: 'vitima', som: 'espada' },
    { em: 0.92, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.24, tipo: 'vento' },
    { em: 1.44, tipo: 'choque', quem: 'atacante', mao: 'esquerda', ponto: 0.9, som: 'armadura' },
    { em: 1.78, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.17 },
    { em: 2.42, tipo: 'queda' },
  ],
};
