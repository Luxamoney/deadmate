import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from '../roteiros/quedas';

/**
 * A dama corre em todas as direções: um giro leva os dois braços da torre, com o martelo junto,
 * e as espadas se fecham em X no pescoço.
 */
export const damaDecepaTorre: Roteiro = {
  duracao: 3.12,
  inicioRapido: 0.5,
  distancia: 2.15,
  abertura: 1.52,
  direita: 'atacante',

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.3, pose: { raiz: [0, 0, 0], quadril: [0, -0.3, 0] } },
    // Sai da marretada girando.
    { em: 0.52, ritmo: 'reto', pose: { raiz: [-0.45, 0.04, 0.05], rodar: [0, -200, 0], quadril: [0, -0.24, 0], maoD: [-0.5, 1.3, 0.1], lamina: [-0.9, 0.1, 0.3], maoE: [0.5, 1.3, 0.1], laminaE: [0.9, 0.1, 0.3] } },
    { em: 0.66, ritmo: 'freio', pose: { raiz: [-0.6, 0, 0.1], rodar: [0, -360, 0], quadril: [0, -0.42, 0], tronco: [10, 30, 0], bacia: [6, 20, 0], cabeca: [-6, -30, 0], maoD: [-0.1, 1.2, 0.5], lamina: [0.9, 0.1, 0.3], face: [0, 1, 0], maoE: [0.5, 1.2, -0.1], laminaE: [0.7, 0.1, -0.6], faceE: [0, 1, 0], peE: [0.08, 0, 0.4], peD: [-0.14, 0, -0.4] } },
    { em: 0.84, pose: { quadril: [0, -0.46, 0] } },
    // O giro que leva os dois braços, erguidos para o segundo golpe.
    { em: 1.0, ritmo: 'golpe', pose: { raiz: [-0.4, 0.1, 0.75], rodar: [0, -520, 0], quadril: [0, 0.02, 0], tronco: [0, 0, 0], bacia: [0, 0, 0], cabeca: [0, 0, 0], maoD: [-0.6, 1.66, 0.1], lamina: [-0.96, 0.22, 0.1], maoE: [0.6, 1.66, 0.1], laminaE: [0.96, 0.22, 0.1], peE: [0.06, 0.05, 0.2], peD: [-0.1, 0.05, -0.2] } },
    { em: 1.12, ritmo: 'reto', pose: { raiz: [-0.3, 0.06, 0.62], rodar: [0, -650, 0] } },
    { em: 1.3, ritmo: 'freio', pose: { raiz: [-0.12, 0, 0.36], rodar: [0, -720, 0], quadril: [0, -0.3, 0], tronco: [8, 0, 0], bacia: [2, -10, 0], cabeca: [-8, 8, 0], maoD: [-0.6, 1.2, -0.1], lamina: [-0.8, -0.1, 0.5], maoE: [0.6, 1.2, -0.1], laminaE: [0.8, -0.1, 0.5], peE: [0.06, 0, 0.34], peD: [-0.12, 0, -0.34] } },
    // Espera. As lâminas se abrem dos dois lados do pescoço.
    { em: 1.66, pose: { raiz: [-0.02, 0, 0.62], quadril: [0, -0.16, 0], tronco: [4, 0, 0], maoD: [-0.56, 1.3, 0.3], lamina: [-0.3, 0.1, 0.95], face: [0, 1, 0], maoE: [0.56, 1.3, 0.3], laminaE: [0.3, 0.1, 0.95], faceE: [0, 1, 0] } },
    { em: 1.78, pose: { maoD: [-0.62, 1.31, 0.26], lamina: [-0.42, 0.1, 0.9], maoE: [0.62, 1.31, 0.26], laminaE: [0.42, 0.1, 0.9] } },
    // Fecham em X.
    { em: 1.92, ritmo: 'golpe', pose: { raiz: [0, 0, 0.72], quadril: [0, -0.2, 0.1], tronco: [10, 0, 0], maoD: [0.06, 1.22, 0.5], lamina: [0.62, 0.05, 0.78], maoE: [-0.06, 1.28, 0.54], laminaE: [-0.62, 0.05, 0.78] } },
    { em: 2.04, ritmo: 'freio', pose: { maoD: [0.3, 1.18, 0.42], lamina: [0.95, 0, 0.3], maoE: [-0.3, 1.26, 0.48], laminaE: [-0.95, 0, 0.3] } },
    { em: 2.26, pose: { raiz: [-0.2, 0, 0.3], quadril: [0, -0.14, 0], tronco: [4, 0, 0] } },
    // As duas lâminas abertas e baixas, o sangue escorrendo: já acabou.
    { em: 2.56, ritmo: 'freio', pose: { raiz: [-0.42, 0, 0], maoD: [-0.56, 1.0, 0.16], lamina: [-0.5, -0.62, 0.6], face: [1, 0, 0], maoE: [0.54, 1.02, 0.16], laminaE: [0.5, -0.6, 0.62], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -18, 0], cabeca: [8, 14, 0], quadril: [0, -0.07, 0], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0] } },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    { em: 0.18, pose: { raiz: [0, 0, 0] } },
    { em: 0.36, pose: { maoD: [-0.2, 2.14, 0], lamina: [-0.12, 0.5, -0.86], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-14, -8, 0], bacia: [-2, -12, 0], cabeca: [10, 18, 0], quadril: [0, -0.04, -0.06] } },
    { em: 0.52, ritmo: 'golpe', pose: { maoD: [-0.06, 0.96, 0.6], lamina: [0, -0.62, 0.78], tronco: [44, 2, 0], bacia: [16, -8, 0], cabeca: [-24, 0, 0], quadril: [0, -0.4, 0.06], peE: [0.1, 0, 0.4] } },
    { em: 0.66, pose: { maoD: [-0.1, 1.02, 0.56] } },
    // Ergue o martelo de novo e deixa os braços à mostra.
    { em: 0.94, pose: { maoD: [-0.16, 1.92, 0.46], lamina: [-0.1, 0.9, -0.2], pega: [1, 0.36, 0], tronco: [-6, 0, 0], bacia: [2, -6, 0], cabeca: [0, 8, 0], quadril: [0, -0.1, 0] } },
    { em: 1.08, ritmo: 'freio', pose: { raiz: [0, 0, -0.08], maoD: [-0.42, 1.7, 0.42], maoE: [0.42, 1.7, 0.42], pega: [0, 0.36, 0], tronco: [-14, 0, 0], cabeca: [-8, 0, 0] } },
    // Olha para o que sobrou.
    { em: 1.34, pose: { raiz: [0, 0, -0.14], maoD: [-0.36, 1.44, 0.5], maoE: [0.36, 1.44, 0.5], tronco: [4, 0, 0], cabeca: [24, -10, 0], quadril: [0, -0.14, -0.04] } },
    { em: 1.68, ritmo: 'golpe', pose: { ...DE_JOELHOS, tronco: [-2, 0, 0], cabeca: [-8, 0, 0], maoD: [-0.56, 1.0, 0.3], maoE: [0.56, 1.0, 0.3] } },
    { em: 1.92, pose: { cabeca: [-14, 0, 0] } },
    { em: 2.04, ritmo: 'freio', pose: { tronco: [-10, 0, 0] } },
    // O corpo ainda fica de pé nos joelhos antes de tombar.
    { em: 2.18, pose: { tronco: [4, 0, 0] } },
    { em: 2.44, ritmo: 'golpe', pose: { ...DE_BRUCOS, quadril: [0.02, -0.98, -0.36] } },
    { em: 2.51, ritmo: 'freio', pose: { quadril: [0.02, -0.94, -0.36] } },
    { em: 2.6, pose: { quadril: [0.02, -0.98, -0.36] } },
  ] },

  decepadas: [
    { em: 0.98, parte: 'bracoD', impulso: [-0.55, 2.3, 0.75], rodopio: [3, 2, 7], fio: [-0.9, 0.3, 0.2], pausa: 0.1 },
    { em: 1.03, parte: 'bracoE', impulso: [0.85, 1.5, 0.1], rodopio: [-4, 3, -5], fio: [0.9, 0.3, 0.2] },
    { em: 1.925, parte: 'cabeca', impulso: [1.15, 2.1, 0.55], rodopio: [5, 1, -6], fio: [0.8, 0.35, 0.3] },
  ],
  closes: [{ em: 1.62, ate: 2.4, perto: 0.3, onde: 'cabeca' }],

  acontecimentos: [
    { em: 0.16, tipo: 'passo' },
    { em: 0.44, tipo: 'vento' },
    { em: 0.52, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 0.9, tipo: 'vento' },
    { em: 1.68, tipo: 'queda', peso: 0.8 },
    { em: 1.84, tipo: 'vento' },
    { em: 1.89, tipo: 'golpe', pausa: 0.24 },
    { em: 2.44, tipo: 'queda', peso: 1.6 },
  ],
};
