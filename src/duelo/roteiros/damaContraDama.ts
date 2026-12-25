import type { Roteiro } from '../roteiro';
import { DE_COSTAS, DE_JOELHOS } from './quedas';

/** Quatro lâminas em troca rápida: direita, esquerda, as duas presas. Uma gira alto, a outra vai ao chão e responde. */
export const damaContraDama: Roteiro = {
  duracao: 3.4,
  inicioRapido: 1.0,
  distancia: 2.15,
  abertura: 1.36,
  direita: 'atacante',

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.5] } },
    { em: 0.34, pose: { raiz: [0, 0, 0], maoD: [-0.54, 1.64, -0.14], lamina: [-0.5, 0.5, -0.7], face: [0, 1, 0], tronco: [2, -32, 0], cabeca: [0, 56, 0], quadril: [0, -0.2, 0] } },
    { em: 0.48, ritmo: 'golpe', pose: { maoD: [-0.1, 1.56, 0.54], lamina: [0.1, 0.34, 0.93], tronco: [8, 14, 0], bacia: [2, -10, 0], cabeca: [-4, 0, 0], maoE: [0.6, 1.5, -0.06], laminaE: [0.6, 0.4, -0.7], faceE: [0, 1, 0], quadril: [0, -0.2, 0.08] } },
    { em: 0.66, ritmo: 'golpe', pose: { maoD: [-0.54, 1.4, -0.1], lamina: [-0.6, 0.4, -0.7], maoE: [0.1, 1.5, 0.54], laminaE: [-0.1, 0.34, 0.93], tronco: [8, -16, 0], cabeca: [-4, 24, 0] } },
    // As quatro se prendem.
    { em: 0.86, ritmo: 'golpe', pose: { maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [6, 6, 0], bacia: [4, -10, 0], cabeca: [-6, 6, 0], quadril: [0, -0.24, 0.1] } },
    { em: 1.0, pose: { raiz: [0, 0, 0.04], quadril: [0, -0.3, 0.06] } },
    // Vai ao chão; o corte alto passa.
    { em: 1.18, ritmo: 'freio', pose: { raiz: [0, 0, 0], quadril: [0, -0.78, -0.02], bacia: [16, 0, 0], tronco: [34, 0, 0], cabeca: [-34, 6, 0], maoD: [-0.7, 0.68, -0.1], lamina: [-0.85, 0.1, -0.4], maoE: [0.64, 0.7, 0.14], laminaE: [0.85, 0.1, -0.3], faceE: [0, 1, 0], face: [0, 1, 0], peE: [0.1, 0, 0.66], peD: [-0.22, 0, -0.6] } },
    // Sobe girando, com a esquerda abrindo a guarda.
    { em: 1.38, ritmo: 'reto', pose: { raiz: [-0.06, 0, 0.12], rodar: [0, -200, 0], quadril: [0, -0.4, 0], bacia: [4, 0, 0], tronco: [10, 0, 0], cabeca: [-10, 0, 0], maoE: [0.62, 1.2, 0.14], laminaE: [0.9, 0.2, 0.3], maoD: [-0.5, 1.2, 0.1], lamina: [-0.8, 0.1, 0.5], peE: [0.08, 0.03, 0.3], peD: [-0.14, 0, -0.32] } },
    { em: 1.56, ritmo: 'reto', pose: { raiz: [-0.1, 0, 0.24], rodar: [0, -360, 0], quadril: [0, -0.24, 0.04], maoE: [0.3, 1.46, 0.5], laminaE: [0.3, 0.3, 0.9], maoD: [-0.5, 1.28, -0.28], lamina: [0, 0.2, 0.98], face: [1, 0, 0], tronco: [6, -30, 0], cabeca: [-6, 40, 0], peE: [0.04, 0, 0.36], peD: [-0.12, 0, -0.36] } },
    { em: 1.68, pose: { maoE: [0.6, 1.4, 0.2], laminaE: [0.9, 0.3, 0.2], maoD: [-0.48, 1.24, -0.32], quadril: [0, -0.28, -0.04] } },
    // Estocada.
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [-0.06, 0, 0.42], maoD: [-0.04, 1.5, 0.56], lamina: [0.06, 0.08, 0.99], tronco: [10, 18, 0], bacia: [4, -4, 0], cabeca: [-8, -6, 0], quadril: [0, -0.26, 0.2], maoE: [0.62, 1.4, -0.2], laminaE: [0.6, 0.3, -0.7], peE: [0.04, 0, 0.5], giroPeD: [24, -40, 0] } },
    { em: 1.98, ritmo: 'freio', pose: { maoD: [-0.06, 1.52, 0.52], maoE: [0.64, 1.62, -0.16], laminaE: [0.7, 0.4, -0.6] } },
    // Arranca a direita e corta com a esquerda no mesmo giro.
    { em: 2.14, ritmo: 'golpe', pose: { raiz: [-0.06, 0, 0.44], maoD: [-0.6, 1.36, -0.16], lamina: [-0.6, 0.2, 0.75], maoE: [-0.02, 1.48, 0.56], laminaE: [-0.34, 0.02, 0.94], faceE: [0, 1, 0], tronco: [10, -24, 0], bacia: [4, -14, 0], cabeca: [-6, 34, 0], quadril: [0, -0.26, 0.16] } },
    { em: 2.28, ritmo: 'freio', pose: { maoE: [-0.34, 1.34, 0.36], laminaE: [-0.94, -0.1, 0.2], tronco: [12, -44, 0], cabeca: [-4, 54, 0], giroPeD: [0, -36, 0] } },
    { em: 2.46, pose: { raiz: [-0.2, 0, 0.1], maoE: [0.3, 1.2, 0.4], laminaE: [0.5, -0.4, 0.7], tronco: [6, -10, 0], cabeca: [0, 20, 0], quadril: [0, -0.22, 0] } },
    // Uma espada no ombro, a outra solta: já acabou.
    {
      em: 2.74,
      pose: { maoD: [-0.52, 1.02, 0.12], lamina: [-0.42, -0.46, 0.78], face: [1, 0, 0], maoE: [0.32, 1.42, 0.28], laminaE: [0.3, 0.55, -0.78], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -22, 0], cabeca: [-6, 16, 0], quadril: [0, -0.07, 0.02], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0], giroPeE: [0, 0, 0] },
    },
  ] },

  vitima: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.5] } },
    { em: 0.34, pose: { raiz: [0, 0, 0], maoD: [-0.54, 1.6, -0.14], lamina: [-0.5, 0.5, -0.7], face: [0, 1, 0], tronco: [2, -30, 0], cabeca: [0, 54, 0], quadril: [0, -0.16, 0] } },
    { em: 0.48, ritmo: 'golpe', pose: { maoD: [-0.1, 1.54, 0.52], lamina: [0.1, 0.36, 0.92], tronco: [8, 14, 0], bacia: [2, -10, 0], cabeca: [-4, 0, 0], maoE: [0.6, 1.5, -0.06], laminaE: [0.6, 0.4, -0.7], faceE: [0, 1, 0] } },
    { em: 0.66, ritmo: 'golpe', pose: { maoD: [-0.54, 1.4, -0.1], lamina: [-0.6, 0.4, -0.7], maoE: [0.1, 1.48, 0.52], laminaE: [-0.1, 0.36, 0.92], tronco: [8, -16, 0], cabeca: [-4, 24, 0] } },
    { em: 0.86, ritmo: 'golpe', pose: { maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [4, 6, 0], cabeca: [-6, 6, 0], quadril: [0, -0.2, 0.06] } },
    { em: 1.0, pose: { quadril: [0, -0.26, 0], maoD: [-0.4, 1.7, 0.2], lamina: [-0.7, 0.4, 0.4], face: [0, 1, 0] } },
    // Rodopio alto, com as duas lâminas abertas.
    { em: 1.16, ritmo: 'reto', pose: { rodar: [0, 190, 0], quadril: [0, -0.08, 0], maoD: [-0.62, 1.72, 0.1], lamina: [-0.9, 0.06, 0.3], maoE: [0.62, 1.72, 0.1], laminaE: [0.9, 0.06, 0.3], faceE: [0, 1, 0], peE: [0.04, 0.04, 0.22], peD: [-0.1, 0, -0.22], tronco: [2, 0, 0] } },
    { em: 1.32, ritmo: 'reto', pose: { rodar: [0, 360, 0], maoD: [-0.3, 1.6, 0.44], lamina: [-0.3, 0.3, 0.9], maoE: [0.4, 1.6, 0.36], laminaE: [0.3, 0.4, 0.86] } },
    { em: 1.5, pose: { maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], quadril: [0, -0.2, -0.02], peE: [0.04, 0, 0.32], peD: [-0.1, 0, -0.34] } },
    // A guarda é arrancada.
    { em: 1.68, ritmo: 'freio', pose: { raiz: [0, 0, -0.06], maoD: [-0.7, 1.5, 0], lamina: [-0.9, 0.3, 0], maoE: [0.6, 1.56, -0.04], laminaE: [0.8, 0.5, -0.2], tronco: [-10, -10, 0], cabeca: [0, 8, 0], quadril: [0, -0.18, -0.1] } },
    { em: 1.85, pose: { tronco: [-6, 0, 0] } },
    { em: 1.94, ritmo: 'freio', pose: { raiz: [0, 0.03, -0.12], bacia: [14, 0, 0], tronco: [28, 0, 0], cabeca: [28, 0, 0], quadril: [0, -0.1, -0.16], maoD: [-0.5, 1.26, 0.44], lamina: [-0.4, -0.1, 0.9], maoE: [0.5, 1.26, 0.44], laminaE: [0.4, -0.1, 0.9], peE: [0.04, 0.02, 0.16], giroPeE: [20, 0, 0] } },
    { em: 2.12, pose: { raiz: [0, 0, -0.14], bacia: [0, 0, 0], tronco: [-4, 0, 0], cabeca: [-14, 0, 0], quadril: [0, -0.18, -0.06], giroPeE: [0, 0, 0] } },
    // O segundo corte vira o corpo dela.
    { em: 2.24, ritmo: 'freio', pose: { raiz: [-0.06, 0, -0.22], rodar: [0, -40, 0], tronco: [-24, -30, 10], cabeca: [-30, -30, 0], maoD: [-0.76, 1.6, -0.1], lamina: [-0.9, 0.4, 0], maoE: [0.7, 1.7, 0.1], laminaE: [0.8, 0.5, 0], quadril: [0, -0.24, -0.1] } },
    { em: 2.42, pose: { ...DE_JOELHOS, rodar: [0, -60, 0], tronco: [-18, 0, 0], cabeca: [-38, 0, 0], maoD: [-0.62, 0.9, 0.06], maoE: [0.62, 0.9, 0.06], laminaE: [0.7, -0.24, 0.66] } },
    // Fica um instante olhando para cima e cai para trás.
    { em: 2.52, pose: { cabeca: [-44, 0, 0] } },
    { em: 2.72, ritmo: 'golpe', pose: { ...DE_COSTAS, rodar: [0, -70, 0], peE: [0.2, -0.1, 0.3], giroPeE: [-10, 20, 0], peD: [-0.12, -0.1, 0.56], laminaE: [0.6, -0.02, 0.76], faceE: [0, 1, 0] } },
    { em: 2.79, ritmo: 'freio', pose: { quadril: [0, -0.97, -0.05] } },
    { em: 2.88, pose: { quadril: [0, -1.02, -0.05], cabeca: [8, -40, 0] } },
  ], soltas: [
    { em: 1.95, oque: 'direita', impulso: [-0.5, 0.3, 0.3], voltas: 1, rumo: -50 },
    { em: 2.16, oque: 'esquerda', impulso: [0.8, 2.0, -0.9], voltas: 2, rumo: 160, cravar: true },
    { em: 2.17, oque: 'coroa', impulso: [-0.7, 1.9, 0.3], voltas: 2, rumo: 10 },
  ] },

  acontecimentos: [
    { em: 0.18, tipo: 'passo' },
    { em: 0.4, tipo: 'vento' },
    { em: 0.48, tipo: 'choque', quem: 'atacante', ponto: 0.75, som: 'espada' },
    { em: 0.66, tipo: 'choque', quem: 'atacante', mao: 'esquerda', ponto: 0.75, som: 'espada' },
    { em: 0.86, tipo: 'choque', quem: 'atacante', som: 'espada' },
    { em: 1.1, tipo: 'vento' },
    { em: 1.2, tipo: 'vento' },
    { em: 1.56, tipo: 'choque', quem: 'atacante', som: 'espada' },
    { em: 1.78, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.24 },
    { em: 2.06, tipo: 'vento' },
    { em: 2.14, tipo: 'jorro', quantas: 120, som: 'corte', pausa: 0.16 },
    { em: 2.72, tipo: 'queda', peso: 1.1 },
  ],
};
