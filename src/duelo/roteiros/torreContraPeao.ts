import type { Roteiro } from '../roteiro';

/** A torre sai da frente da espada, afasta o peão com um chute, quebra a guarda do escudo e o varre para longe. */
export const torreContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 2.1,
  abertura: 1.26,
  direita: 'atacante',

  atacante: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.45], peE: [0.06, 0, 0.1], peD: [-0.12, 0, -0.12] } },
    { em: 0.24, pose: { raiz: [0, 0, -0.25], peE: [0.06, 0.12, 0.34], giroPeE: [-14, 0, 0], quadril: [0, -0.1, 0.02] } },
    { em: 0.46, ritmo: 'golpe', pose: { raiz: [0, 0, 0], peE: [0.06, 0, 0.28], peD: [-0.12, 0, -0.28], giroPeE: [0, 0, 0], quadril: [0, -0.18, 0] } },
    // Sai da linha da espada, com o martelo recolhido.
    { em: 0.6, pose: { quadril: [0, -0.32, -0.06], tronco: [6, -14, 0], cabeca: [-6, 26, 0], maoD: [-0.36, 0.98, -0.02], lamina: [-0.34, -0.42, -0.84], face: [0, 1, 0], pega: [1, 0.34, 0], peD: [-0.34, 0.1, -0.2] } },
    { em: 0.78, ritmo: 'freio', pose: { raiz: [-0.72, 0, 0.04], quadril: [0, -0.36, -0.04], bacia: [4, 20, 0], tronco: [6, -20, 16], cabeca: [-4, 18, -8], peD: [-0.24, 0, -0.22], peE: [0.12, 0, 0.24] } },
    { em: 0.9, pose: { raiz: [-0.62, 0, 0.14], quadril: [0, -0.2, 0], tronco: [-4, -12, 0], peD: [-0.12, 0.4, 0.1] } },
    // Chuta o escudo.
    { em: 1.04, ritmo: 'golpe', pose: { raiz: [-0.46, 0, 0.3], quadril: [0, -0.1, 0.06], bacia: [-12, 14, 0], tronco: [-10, -6, 0], cabeca: [10, 4, 0], peD: [0.14, 0.74, 0.86], giroPeD: [-50, 10, 0], peE: [0.06, 0, 0.04] } },
    { em: 1.16, pose: { peD: [0, 0.3, 0.4], giroPeD: [-20, 0, 0] } },
    // Martelo acima da cabeça.
    {
      em: 1.32,
      pose: {
        raiz: [-0.16, 0, 0.3], peD: [-0.12, 0, -0.28], giroPeD: [0, -40, 0], maoD: [-0.2, 2.12, 0.02], lamina: [-0.12, 0.5, -0.86], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-14, -8, 0], bacia: [-2, -14, 0],
        cabeca: [6, 20, 0], quadril: [0, -0.06, -0.08],
      },
    },
    {
      em: 1.5,
      ritmo: 'golpe',
      pose: { maoD: [-0.06, 1.42, 0.52], lamina: [0.02, 0.16, 0.98], tronco: [26, 6, 0], bacia: [8, -6, 0], cabeca: [-14, 0, 0], quadril: [0, -0.26, 0.14], peE: [0.06, 0, 0.42] },
    },
    { em: 1.6, ritmo: 'freio', pose: { maoD: [-0.08, 1.34, 0.48], lamina: [0, 0.02, 1] } },
    // Recolhe para a direita, com o corpo inteiro.
    {
      em: 1.84,
      pose: {
        raiz: [0, 0, 0.3], maoD: [-0.52, 1.36, -0.14], lamina: [-0.66, 0.12, -0.74], face: [0, 1, 0], pega: [1, 0.34, 0], tronco: [6, -46, 0], bacia: [4, -40, 0],
        cabeca: [0, 74, 0], quadril: [0, -0.2, -0.06],
      },
    },
    {
      em: 2.0,
      ritmo: 'golpe',
      pose: { maoD: [-0.1, 1.42, 0.54], lamina: [-0.12, 0.06, 0.99], tronco: [12, 14, 0], bacia: [6, -4, 0], cabeca: [0, 6, 0], quadril: [0, -0.24, 0.2], peE: [0.06, 0, 0.46], giroPeD: [18, -40, 0] },
    },
    { em: 2.18, ritmo: 'freio', pose: { maoD: [0.34, 1.46, 0.36], lamina: [0.9, 0.14, 0.2], tronco: [10, 44, 0], bacia: [4, 16, 0], cabeca: [0, -36, 0], pega: [1, 0.3, 0] } },
    { em: 2.38, pose: { quadril: [0, -0.2, 0.14] } },
    // Descansa o martelo no ombro.
    {
      em: 2.76,
      pose: {
        maoD: [-0.24, 1.36, 0.3], lamina: [-0.34, 0.6, -0.72], face: [1, 0, 0], tronco: [-4, -6, 0], bacia: [0, -14, 0], cabeca: [-6, 18, 0], quadril: [0, -0.06, 0.06],
        pega: [1, 0.36, 0], giroPeD: [0, -30, 0],
      },
    },
  ] },

  vitima: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    // Ataca primeiro.
    {
      em: 0.54,
      pose: { raiz: [0, 0, 0.08], maoD: [-0.34, 1.96, -0.12], lamina: [-0.1, 0.5, -0.86], tronco: [-10, -20, 0], quadril: [0, -0.06, -0.06], maoE: [0.34, 1.4, 0.32] },
    },
    {
      em: 0.76,
      ritmo: 'golpe',
      pose: { maoD: [-0.1, 1.74, 0.44], lamina: [0.05, 0.3, 0.95], tronco: [14, 14, 0], bacia: [6, -8, 0], quadril: [0, -0.14, 0.16], cabeca: [-8, 0, 0], maoE: [0.42, 1.25, 0.1], escudo: [0.8, 0, 0.6], peE: [0.02, 0, 0.36] },
    },
    // Corta o vazio e bate no chão.
    { em: 0.86, ritmo: 'reto', pose: { maoD: [-0.04, 1.0, 0.54], lamina: [0.02, -0.5, 0.86], tronco: [32, 8, 0], quadril: [0, -0.26, 0.14], cabeca: [-20, -10, 0] } },
    { em: 1.03, pose: { maoD: [-0.14, 1.08, 0.46], tronco: [20, 0, 0], cabeca: [-14, -24, 0], maoE: [0.22, 1.34, 0.4], escudo: [-0.1, 0.05, 1] } },
    // Cambaleia e ergue o escudo.
    {
      em: 1.24,
      ritmo: 'freio',
      pose: { raiz: [0, 0, -0.2], maoD: [-0.64, 1.5, -0.1], lamina: [-0.7, 0.6, 0.2], maoE: [0.4, 1.4, 0.2], tronco: [-16, 0, 0], quadril: [0, -0.18, -0.12], peD: [-0.1, 0, -0.4] },
    },
    { em: 1.44, pose: { maoE: [0.06, 1.72, 0.42], escudo: [-0.02, 0.62, 0.78], tronco: [-4, -8, 0], cabeca: [-16, 20, 0], quadril: [0, -0.26, -0.06] } },
    // O escudo cede e um joelho vai ao chão.
    {
      em: 1.66,
      ritmo: 'freio',
      pose: {
        maoE: [0.44, 1.02, 0.26], escudo: [0.75, 0.3, 0.55], quadril: [0, -0.5, -0.06], bacia: [6, -10, 0], tronco: [18, 6, 8], cabeca: [10, 6, 8], maoD: [-0.62, 1.0, 0.1],
        lamina: [-0.5, -0.3, 0.8], peD: [-0.08, -0.08, -0.56], giroPeD: [60, -8, 0], peE: [0.04, 0, 0.3],
      },
    },
    { em: 1.98, pose: { tronco: [2, 0, 0], cabeca: [-16, 10, 0], quadril: [0, -0.4, -0.06], maoE: [0.46, 1.1, 0.2] } },
    // A martelada o tira do chão.
    {
      em: 2.14,
      ritmo: 'freio',
      pose: {
        raiz: [-0.3, 0, -0.3], quadril: [0, -0.3, -0.1], bacia: [-34, -20, 14], tronco: [-20, -24, 16], cabeca: [-20, -20, 10], maoD: [-0.7, 1.4, -0.1], lamina: [-0.8, 0.5, 0.2],
        maoE: [0.6, 1.3, 0.1], escudo: [0.9, 0.4, 0.2], peE: [0.04, 0.14, 0.4], giroPeE: [-30, 0, 0], peD: [-0.08, 0.1, 0.1], giroPeD: [-20, -10, 0],
      },
    },
    {
      em: 2.4,
      ritmo: 'golpe',
      pose: {
        raiz: [-0.55, 0, -0.75], quadril: [0, -1.02, -0.05], bacia: [-84, -14, 0], tronco: [4, -6, 0], cabeca: [14, -30, 0], maoD: [-0.72, 0.18, -0.36], lamina: [-0.8, -0.04, 0.5],
        face: [0, 1, 0], maoE: [0.66, 0.24, -0.3], escudo: [0.4, 0.9, 0], peE: [0.1, -0.12, 0.92], giroPeE: [-70, 10, 0], peD: [-0.02, -0.1, 0.72], giroPeD: [-56, -14, 0],
      },
    },
    { em: 2.5, ritmo: 'freio', pose: { quadril: [0, -0.97, -0.05], cabeca: [22, -34, 0] } },
    { em: 2.62, pose: { quadril: [0, -1.02, -0.05], cabeca: [10, -40, 0], peD: [-0.04, -0.1, 0.8] } },
  ] },

  acontecimentos: [
    { em: 0.22, tipo: 'passo' },
    { em: 0.46, tipo: 'queda', quem: 'atacante', peso: 0.5 },
    { em: 0.64, tipo: 'vento' },
    { em: 0.86, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'espada' },
    { em: 1.04, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.38, tipo: 'vento' },
    { em: 1.5, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.88, tipo: 'vento' },
    { em: 2.0, tipo: 'golpe', pausa: 0.17, som: 'esmagar' },
    { em: 2.4, tipo: 'queda', peso: 1.3 },
  ],
};
