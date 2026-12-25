import type { Roteiro } from '../roteiro';

/** Dois gigantes: os martelos se chocam, um sai da frente da marretada do outro e responde pelo lado. */
export const torreContraTorre: Roteiro = {
  duracao: 3,
  inicioRapido: 1.15,
  distancia: 2.4,
  abertura: 1.64,
  direita: 'vitima',

  atacante: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4], peE: [0.06, 0, 0.1], peD: [-0.12, 0, -0.12] } },
    { em: 0.2, pose: { raiz: [0, 0, -0.24], peE: [0.06, 0.1, 0.32], giroPeE: [-12, 0, 0] } },
    { em: 0.38, ritmo: 'golpe', pose: { raiz: [0, 0, 0], peE: [0.06, 0, 0.28], peD: [-0.12, 0, -0.28], giroPeE: [0, 0, 0], quadril: [0, -0.18, 0] } },
    // Martelos se cruzam no meio.
    {
      em: 0.58,
      pose: { maoD: [-0.48, 1.52, -0.1], lamina: [-0.6, 0.5, -0.62], face: [0.5, 0.8, 0], pega: [1, 0.34, 0], tronco: [2, -38, 0], bacia: [2, -34, 0], cabeca: [0, 62, 0] },
    },
    {
      em: 0.78,
      ritmo: 'golpe',
      pose: { maoD: [-0.12, 1.58, 0.52], lamina: [-0.06, 0.4, 0.9], tronco: [12, 8, 0], bacia: [6, -8, 0], cabeca: [-4, 4, 0], quadril: [0, -0.2, 0.16], peE: [0.06, 0, 0.42] },
    },
    { em: 0.94, ritmo: 'freio', pose: { maoD: [-0.34, 1.62, 0.26], lamina: [-0.5, 0.74, 0.44], tronco: [0, -12, 0], quadril: [0, -0.22, 0] } },
    // Sai da frente do contragolpe.
    { em: 1.06, pose: { quadril: [0, -0.34, -0.04], tronco: [6, -14, 0], cabeca: [-8, 26, 0], maoD: [-0.36, 0.98, -0.02], lamina: [-0.34, -0.42, -0.84], face: [0, 1, 0], pega: [1, 0.34, 0], peD: [-0.34, 0.1, -0.2] } },
    { em: 1.22, ritmo: 'freio', pose: { raiz: [-0.7, 0, 0.1], quadril: [0, -0.38, -0.02], bacia: [4, 18, 0], tronco: [6, -20, 16], cabeca: [-4, 20, -8], peD: [-0.24, 0, -0.24], peE: [0.12, 0, 0.26] } },
    // Martelo nas costelas, enquanto o outro está preso no chão.
    { em: 1.38, pose: { maoD: [-0.54, 1.3, -0.14], lamina: [-0.68, 0.1, -0.72], tronco: [8, -50, 0], bacia: [4, -14, 0], cabeca: [-4, 64, 0], quadril: [0, -0.28, -0.08] } },
    { em: 1.54, ritmo: 'golpe', pose: { raiz: [-0.5, 0, 0.34], maoD: [-0.1, 1.4, 0.54], lamina: [0.16, 0.06, 0.98], tronco: [12, 16, 0], bacia: [6, 10, 0], cabeca: [-4, 0, 0], quadril: [0, -0.24, 0.16], peE: [0.08, 0, 0.44], peD: [-0.14, 0, -0.3] } },
    { em: 1.66, ritmo: 'freio', pose: { maoD: [0.24, 1.46, 0.38], lamina: [0.84, 0.26, 0.3], tronco: [6, 38, 0], cabeca: [0, -26, 0], pega: [1, 0.3, 0] } },
    // Do alto, com todo o peso.
    {
      em: 1.84,
      pose: {
        raiz: [-0.2, 0, 0.36], maoD: [-0.2, 2.16, 0], lamina: [-0.1, 0.42, -0.9], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-16, -8, 0], bacia: [-4, -12, 0],
        cabeca: [8, 18, 0], quadril: [0, -0.02, -0.08],
      },
    },
    {
      em: 2.0,
      ritmo: 'golpe',
      pose: { maoD: [-0.06, 1.62, 0.54], lamina: [0.02, 0.24, 0.96], tronco: [24, 6, 0], bacia: [8, -4, 0], cabeca: [-14, 0, 0], quadril: [0, -0.2, 0.2], peE: [0.06, 0, 0.44], giroPeD: [20, -40, 0] },
    },
    { em: 2.16, ritmo: 'freio', pose: { maoD: [-0.06, 1.16, 0.46], lamina: [0.06, -0.36, 0.92], tronco: [32, 8, 0], quadril: [0, -0.28, 0.16] } },
    { em: 2.42, pose: { raiz: [-0.2, 0, 0.1], quadril: [0, -0.2, 0.02], maoD: [-0.2, 1.12, 0.36], lamina: [-0.3, -0.5, 0.8], tronco: [16, -4, 0], cabeca: [0, 10, 0] } },
    {
      em: 2.76,
      pose: {
        raiz: [-0.2, 0, 0.14], maoD: [-0.24, 1.36, 0.3], lamina: [-0.34, 0.6, -0.72], face: [1, 0, 0], tronco: [-4, -6, 0], bacia: [0, -14, 0], cabeca: [2, 18, 0], quadril: [0, -0.06, 0.04],
        pega: [1, 0.36, 0], giroPeD: [0, -30, 0],
      },
    },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3], peE: [0.06, 0, 0.1] } },
    { em: 0.3, ritmo: 'golpe', pose: { raiz: [0, 0, 0], peE: [0.06, 0, 0.28], quadril: [0, -0.18, 0] } },
    {
      em: 0.6,
      pose: { maoD: [-0.48, 1.56, -0.1], lamina: [-0.6, 0.54, -0.58], face: [0.5, 0.8, 0], pega: [1, 0.34, 0], tronco: [2, -38, 0], bacia: [2, -34, 0], cabeca: [0, 62, 0] },
    },
    {
      em: 0.78,
      ritmo: 'golpe',
      pose: { maoD: [-0.12, 1.56, 0.5], lamina: [-0.06, 0.42, 0.9], tronco: [12, 8, 0], bacia: [6, -8, 0], cabeca: [-4, 4, 0], quadril: [0, -0.2, 0.14], peE: [0.06, 0, 0.4] },
    },
    { em: 0.9, ritmo: 'freio', pose: { maoD: [-0.3, 1.66, 0.28], lamina: [-0.4, 0.8, 0.4], tronco: [2, -8, 0] } },
    // Contragolpe do alto.
    { em: 1.04, pose: { maoD: [-0.22, 2.12, 0], lamina: [-0.1, 0.5, -0.86], face: [1, 0, 0], tronco: [-12, -8, 0], quadril: [0, -0.08, -0.04], pega: [1, 0.36, 0] } },
    { em: 1.24, ritmo: 'golpe', pose: { maoD: [-0.06, 0.98, 0.58], lamina: [0, -0.62, 0.78], tronco: [42, 2, 0], bacia: [14, -10, 0], cabeca: [-22, 0, 0], quadril: [0, -0.4, 0.08], peE: [0.08, 0, 0.42] } },
    { em: 1.53, pose: { maoD: [-0.08, 1.06, 0.54], tronco: [36, 4, 0], cabeca: [-20, 26, 0] } },
    // Perde o fôlego e abre a guarda.
    {
      em: 1.76,
      ritmo: 'freio',
      pose: {
        raiz: [0, 0, -0.2], maoD: [-0.5, 1.2, 0.2], lamina: [-0.8, 0.2, 0.5], tronco: [-14, -6, 0], bacia: [-6, -14, 0], cabeca: [20, 8, 0], quadril: [0, -0.18, -0.16], pega: [0, 0.4, 0],
        maoE: [0.5, 1.4, 0.24], peD: [-0.12, 0, -0.44],
      },
    },
    { em: 1.99, pose: { tronco: [2, -4, 0], cabeca: [-12, 10, 0], quadril: [0, -0.2, -0.1], maoE: [0.4, 1.56, 0.36] } },
    // A pancada o põe de joelhos; depois ele desaba inteiro.
    {
      em: 2.2,
      ritmo: 'freio',
      pose: {
        raiz: [0, 0, -0.34], quadril: [0, -0.56, -0.12], bacia: [8, 4, 0], tronco: [26, 8, 6], cabeca: [30, 0, 10], maoD: [-0.6, 0.84, 0.1], lamina: [-0.7, -0.5, 0.4], maoE: [0.54, 0.86, 0.1],
        peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0],
      },
    },
    { em: 2.32, pose: { quadril: [0, -0.58, -0.08], bacia: [14, 4, 0], tronco: [28, 8, 4], cabeca: [34, 0, 6] } },
    {
      em: 2.54,
      ritmo: 'golpe',
      pose: {
        quadril: [0.02, -0.98, -0.36], bacia: [84, 6, 0], tronco: [2, 6, 0], cabeca: [-6, 30, 0], maoD: [-0.64, 0.2, 0.2], lamina: [-0.6, -0.04, 0.8], face: [0, 1, 0],
        maoE: [0.62, 0.16, 0.16], peE: [0.06, -0.12, -1.2], giroPeE: [74, 10, 0], peD: [-0.06, -0.12, -1.26], giroPeD: [74, -14, 0],
      },
    },
    { em: 2.63, ritmo: 'freio', pose: { quadril: [0.02, -0.94, -0.36] } },
    { em: 2.74, pose: { quadril: [0.02, -0.98, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.3, tipo: 'passo' },
    { em: 0.38, tipo: 'queda', quem: 'atacante', peso: 0.5 },
    { em: 0.66, tipo: 'vento' },
    { em: 0.78, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'martelo' },
    { em: 1.08, tipo: 'vento' },
    { em: 1.24, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 1.46, tipo: 'vento' },
    { em: 1.54, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'armadura' },
    { em: 1.88, tipo: 'vento' },
    { em: 2.0, tipo: 'golpe', pausa: 0.18, som: 'esmagar' },
    { em: 2.54, tipo: 'queda', peso: 1.7 },
  ],
};
