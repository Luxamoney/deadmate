import type { Roteiro } from '../roteiro';

/** Dois cavaleiros: um golpe alto aparado, um contragolpe no escudo e o corte final. */
export const peaoContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 1.36,
  distancia: 1.9,
  abertura: 1,
  direita: 'vitima',

  atacante: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.55], peE: [0.02, 0, 0.12], peD: [-0.08, 0, -0.12] } },
    { em: 0.22, pose: { raiz: [0, 0, -0.3], peE: [0.02, 0.1, 0.34], quadril: [0, -0.07, 0.03], giroPeE: [-12, 0, 0] } },
    { em: 0.45, pose: { raiz: [0, 0, 0], peE: [0.02, 0, 0.26], peD: [-0.08, 0, -0.3], quadril: [0, -0.12, 0], giroPeE: [0, 0, 0] } },
    // Golpe alto.
    {
      em: 0.7,
      pose: {
        maoD: [-0.32, 1.98, -0.12], lamina: [-0.1, 0.5, -0.86], tronco: [-10, -20, 0],
        quadril: [0, -0.06, -0.08], maoE: [0.32, 1.42, 0.34],
      },
    },
    {
      em: 0.88,
      ritmo: 'golpe',
      pose: {
        maoD: [-0.08, 1.62, 0.44], lamina: [0.05, 0.22, 0.97], tronco: [14, 14, 0], bacia: [6, -8, 0],
        quadril: [0, -0.16, 0.16], cabeca: [-6, 0, 0], maoE: [0.42, 1.25, 0.1], escudo: [0.8, 0, 0.6], peE: [0.02, 0, 0.38],
      },
    },
    { em: 0.98, ritmo: 'freio', pose: { maoD: [-0.16, 1.68, 0.36], lamina: [0, 0.45, 0.89], tronco: [8, 8, 0] } },
    // Apara o contragolpe com o escudo.
    {
      em: 1.2,
      pose: {
        maoD: [-0.46, 1.25, 0], lamina: [-0.2, 0.55, 0.8], maoE: [0.08, 1.46, 0.42], escudo: [-0.05, 0.12, 1],
        tronco: [10, -14, 0], bacia: [4, -24, 0], cabeca: [4, 30, 0], quadril: [0, -0.2, 0.02],
      },
    },
    { em: 1.28, ritmo: 'freio', pose: { maoE: [0.08, 1.44, 0.34], quadril: [0, -0.22, -0.05], tronco: [4, -16, 0] } },
    // Empurra com o escudo.
    {
      em: 1.46,
      ritmo: 'golpe',
      pose: {
        raiz: [0, 0, 0.16], maoE: [0.06, 1.42, 0.56], quadril: [0, -0.16, 0.14], tronco: [12, 0, 0],
        peE: [0.02, 0, 0.34], maoD: [-0.52, 1.4, -0.16], lamina: [-0.45, 0.7, -0.5],
      },
    },
    // Corte final, da direita para a esquerda.
    {
      em: 1.66,
      pose: {
        maoD: [-0.56, 1.74, -0.3], lamina: [-0.62, 0.5, -0.6], face: [0.45, -0.85, 0], tronco: [-2, -30, 0], bacia: [0, -30, 0],
        cabeca: [0, 48, 0], maoE: [0.36, 1.3, 0.26], escudo: [0.6, 0, 0.8], quadril: [0, -0.12, -0.04],
      },
    },
    {
      em: 1.82,
      ritmo: 'golpe',
      pose: {
        maoD: [-0.12, 1.42, 0.5], lamina: [-0.02, 0.03, 1], face: [0.3, -0.95, 0], tronco: [14, 16, 0], bacia: [6, -6, 0],
        cabeca: [0, 4, 0], quadril: [0, -0.24, 0.24], peE: [0.02, 0, 0.5], maoE: [0.5, 1.2, -0.02], escudo: [1, 0, 0.2],
        giroPeD: [18, -40, 0],
      },
    },
    {
      em: 1.98,
      ritmo: 'freio',
      pose: { maoD: [0.3, 1.18, 0.42], lamina: [0.86, -0.3, 0.42], face: [0.1, -1, 0.1], tronco: [18, 34, 0], bacia: [6, 4, 0], cabeca: [-4, -26, 0] },
    },
    { em: 2.3, pose: { maoD: [0.22, 1.16, 0.42], quadril: [0, -0.2, 0.18] } },
    // Ergue a espada.
    {
      em: 2.74,
      pose: {
        maoD: [-0.42, 2.08, 0.06], lamina: [-0.06, 1, 0.12], face: [1, 0, 0], tronco: [-6, -4, 0], bacia: [0, -8, 0], cabeca: [-12, 8, 0],
        quadril: [0, -0.05, 0.1], maoE: [0.46, 1.22, 0.14], escudo: [0.75, 0, 0.65], giroPeD: [0, -30, 0],
      },
    },
  ] },

  vitima: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.12] } },
    { em: 0.4, pose: { raiz: [0, 0, 0], quadril: [0, -0.12, 0] } },
    // Apara com a espada atravessada.
    {
      em: 0.8,
      pose: {
        maoD: [-0.36, 1.64, 0.34], lamina: [0.88, 0.3, 0.36], face: [0, 0.4, 0.9], tronco: [-4, -6, 0], cabeca: [-8, 24, 0],
        maoE: [0.4, 1.3, 0.18], escudo: [0.8, 0, 0.6],
      },
    },
    { em: 0.94, ritmo: 'freio', pose: { maoD: [-0.32, 1.54, 0.24], quadril: [0, -0.24, -0.08], tronco: [-10, -8, 0] } },
    // Contragolpe.
    {
      em: 1.08,
      pose: {
        maoD: [-0.54, 1.74, -0.16], lamina: [-0.5, 0.62, -0.5], face: [0.7, -0.7, 0], tronco: [-4, -30, 0], cabeca: [0, 40, 0],
        quadril: [0, -0.14, -0.04],
      },
    },
    {
      em: 1.24,
      ritmo: 'golpe',
      pose: {
        maoD: [-0.12, 1.5, 0.4], lamina: [0.05, 0.02, 1], tronco: [12, 10, 0], bacia: [4, -8, 0], cabeca: [0, 6, 0],
        quadril: [0, -0.18, 0.1], maoE: [0.46, 1.25, 0.04],
      },
    },
    { em: 1.34, ritmo: 'freio', pose: { maoD: [-0.28, 1.54, 0.3], lamina: [-0.35, 0.3, 0.9] } },
    // Perde o equilíbrio com o empurrão.
    {
      em: 1.6,
      ritmo: 'freio',
      pose: {
        raiz: [0, 0, -0.12], maoD: [-0.66, 1.66, -0.2], lamina: [-0.75, 0.6, 0.2], face: [0.6, 0.7, 0], maoE: [0.66, 1.5, -0.08],
        escudo: [0.95, 0.1, 0.3], tronco: [-18, 4, 0], bacia: [-6, -4, 0], cabeca: [12, 0, 0], quadril: [0, -0.16, -0.14], peD: [-0.1, 0, -0.4],
      },
    },
    { em: 1.82, pose: { tronco: [-12, 6, 0], quadril: [0, -0.18, -0.12], maoD: [-0.6, 1.5, -0.05] } },
    // Recebe o corte, cai de joelhos e depois de bruços.
    {
      em: 1.95,
      ritmo: 'freio',
      pose: {
        tronco: [-26, 30, -8], bacia: [-10, 14, -4], cabeca: [-24, 14, 0], quadril: [0, -0.26, -0.24],
        maoD: [-0.62, 1.38, -0.12], lamina: [-0.7, -0.1, 0.6], maoE: [0.5, 1.3, -0.4],
      },
    },
    {
      em: 2.17,
      pose: {
        quadril: [0, -0.56, -0.12], bacia: [2, 8, 0], tronco: [14, 10, -5], cabeca: [26, 4, 0],
        maoD: [-0.46, 0.82, 0.08], lamina: [-0.4, -0.62, 0.65], maoE: [0.5, 0.86, 0.04], escudo: [0.9, 0.1, 0.4],
        peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0],
      },
    },
    { em: 2.27, pose: { quadril: [0, -0.58, -0.08], bacia: [12, 8, 0], tronco: [24, 10, -6], cabeca: [34, 0, 0] } },
    {
      em: 2.46,
      ritmo: 'golpe',
      pose: {
        quadril: [0.02, -1.0, -0.36], bacia: [84, 6, 0], tronco: [2, 6, 0], cabeca: [-6, 34, 0],
        maoD: [-0.62, 0.16, 0.22], lamina: [-0.55, -0.02, 0.8], face: [0, 1, 0], maoE: [0.6, 0.22, 0.02], escudo: [0.5, 0.86, 0],
        peE: [0.06, -0.12, -1.2], giroPeE: [74, 10, 0], peD: [-0.06, -0.12, -1.26], giroPeD: [74, -14, 0],
      },
    },
    { em: 2.55, ritmo: 'freio', pose: { quadril: [0.02, -0.97, -0.36], cabeca: [-2, 38, 0] } },
    { em: 2.66, pose: { quadril: [0.02, -1.0, -0.36], cabeca: [2, 42, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.44, tipo: 'passo' },
    { em: 0.74, tipo: 'vento' },
    { em: 0.88, tipo: 'choque', quem: 'atacante', ponto: 0.72, som: 'espada' },
    { em: 1.1, tipo: 'vento' },
    { em: 1.24, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 1.46, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.7, tipo: 'vento' },
    { em: 1.82, tipo: 'golpe', pausa: 0.16 },
    { em: 2.46, tipo: 'queda' },
  ],
};
