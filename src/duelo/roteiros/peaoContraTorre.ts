import type { Roteiro } from '../roteiro';

/** O peão vence pela agilidade: passa por baixo do martelo, desvia do segundo golpe e acha a fresta. */
export const peaoContraTorre: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 2.2,
  abertura: 1.25,
  direita: 'atacante',

  atacante: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.35] } },
    { em: 0.4, pose: { raiz: [0, 0, 0], quadril: [0, -0.16, 0] } },
    // Abaixa-se sob o martelo.
    {
      em: 0.7,
      pose: {
        raiz: [0, 0, 0.12], quadril: [0, -0.56, -0.04], bacia: [20, -24, 0], tronco: [34, -8, 0], cabeca: [-30, 26, 0], maoE: [0.2, 1.08, 0.42], escudo: [0.1, 0.5, 0.85],
        maoD: [-0.5, 0.9, 0], lamina: [-0.2, 0.2, 0.95], peE: [0.04, 0, 0.42], peD: [-0.08, 0, -0.42],
      },
    },
    { em: 0.92, pose: { quadril: [0, -0.4, 0] } },
    // Salta para o lado antes da marretada.
    {
      em: 1.2,
      pose: {
        raiz: [0.62, 0, 0.3], quadril: [0, -0.3, 0], bacia: [8, -44, 0], tronco: [14, -20, 0], cabeca: [-14, 54, 0], peE: [0.06, 0, 0.34], peD: [-0.1, 0, -0.34], maoE: [0.36, 1.2, 0.3],
        escudo: [0.4, 0.2, 0.9], maoD: [-0.52, 1.36, -0.16], lamina: [-0.4, 0.66, -0.4],
      },
    },
    // Corta o braço que segura o martelo.
    { em: 1.4, pose: { maoD: [-0.5, 1.72, -0.2], lamina: [-0.5, 0.66, -0.5], face: [0.7, -0.7, 0], tronco: [4, -32, 0], quadril: [0, -0.2, 0] } },
    {
      em: 1.56,
      ritmo: 'golpe',
      pose: { raiz: [0.56, 0, 0.52], maoD: [-0.08, 1.4, 0.5], lamina: [-0.3, 0, 0.95], tronco: [16, 16, 0], bacia: [6, -16, 0], cabeca: [-6, 10, 0], maoE: [0.48, 1.2, 0], escudo: [1, 0, 0.2], quadril: [0, -0.24, 0.12] },
    },
    { em: 1.7, ritmo: 'freio', pose: { maoD: [0.16, 1.24, 0.42], lamina: [0.4, -0.2, 0.9], tronco: [14, 26, 0] } },
    // Recolhe a espada para a estocada.
    {
      em: 1.92,
      pose: { maoD: [-0.46, 1.24, -0.26], lamina: [-0.02, 0.3, 0.95], face: [1, 0, 0], tronco: [10, -34, 0], bacia: [6, -34, 0], cabeca: [-14, 58, 0], quadril: [0, -0.34, -0.06], maoE: [0.34, 1.3, 0.3] },
    },
    // Estocada por baixo do elmo.
    {
      em: 2.08,
      ritmo: 'golpe',
      pose: {
        raiz: [0.42, 0, 0.72], maoD: [-0.1, 1.58, 0.52], lamina: [-0.26, 0.3, 0.92], tronco: [8, 14, 0], bacia: [4, -14, 0], cabeca: [-16, 6, 0], quadril: [0, -0.16, 0.2],
        peE: [0.04, 0, 0.46], giroPeD: [24, -40, 0], maoE: [0.5, 1.2, -0.02], escudo: [1, 0, 0.1],
      },
    },
    { em: 2.2, ritmo: 'freio', pose: { maoD: [-0.12, 1.6, 0.48] } },
    // Puxa a lâmina e abre espaço para a queda.
    {
      em: 2.42,
      pose: { raiz: [0.6, 0, 0.45], maoD: [-0.5, 1.34, 0.02], lamina: [-0.1, 0.6, 0.8], tronco: [2, -14, 0], bacia: [2, -20, 0], cabeca: [4, 26, 0], quadril: [0, -0.14, 0], giroPeD: [0, -30, 0] },
    },
    {
      em: 2.76,
      pose: { maoD: [-0.42, 2.08, 0.06], lamina: [-0.06, 1, 0.12], tronco: [-6, -4, 0], cabeca: [-8, 8, 0], quadril: [0, -0.05, 0.04], maoE: [0.46, 1.22, 0.14], escudo: [0.75, 0, 0.65] },
    },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    { em: 0.26, pose: { raiz: [0, 0, 0] } },
    // Varre na altura da cabeça.
    {
      em: 0.5,
      pose: { maoD: [-0.52, 1.6, -0.12], lamina: [-0.68, 0.2, -0.7], face: [0, 1, 0], pega: [1, 0.34, 0], tronco: [0, -44, 0], bacia: [2, -36, 0], cabeca: [0, 70, 0], quadril: [0, -0.12, -0.04] },
    },
    {
      em: 0.68,
      ritmo: 'golpe',
      pose: { maoD: [-0.1, 1.68, 0.54], lamina: [-0.1, 0.08, 0.99], tronco: [4, 12, 0], bacia: [4, -4, 0], cabeca: [8, 8, 0], quadril: [0, -0.12, 0.12] },
    },
    { em: 0.84, ritmo: 'freio', pose: { maoD: [0.36, 1.64, 0.32], lamina: [0.92, 0.2, 0.1], tronco: [4, 44, 0], bacia: [2, 16, 0], cabeca: [6, -30, 0], pega: [1, 0.3, 0] } },
    // Ergue e afunda o martelo no chão.
    { em: 1.08, pose: { maoD: [-0.2, 2.14, 0], lamina: [-0.12, 0.5, -0.86], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-14, -8, 0], bacia: [-2, -12, 0], cabeca: [10, 18, 0], quadril: [0, -0.04, -0.06] } },
    {
      em: 1.26,
      ritmo: 'golpe',
      pose: { maoD: [-0.06, 0.96, 0.6], lamina: [0, -0.62, 0.78], tronco: [44, 2, 0], bacia: [16, -8, 0], cabeca: [-24, 0, 0], quadril: [0, -0.4, 0.06], peE: [0.1, 0, 0.4] },
    },
    { em: 1.34, ritmo: 'freio', pose: { maoD: [-0.06, 1.0, 0.56], lamina: [0, -0.58, 0.8] } },
    { em: 1.54, pose: { maoD: [-0.14, 1.08, 0.5], tronco: [36, -4, 0], cabeca: [-20, -20, 0] } },
    // O corte solta a mão do cabo.
    {
      em: 1.74,
      ritmo: 'freio',
      pose: { maoD: [-0.62, 1.04, 0.1], lamina: [-0.4, -0.7, 0.5], pega: [0, 0.4, 0], maoE: [0.36, 1.5, 0.4], tronco: [4, -20, -6], bacia: [4, -20, 0], cabeca: [-8, 0, 0], quadril: [0, -0.24, -0.08], peD: [-0.12, 0, -0.42] },
    },
    { em: 2.06, pose: { tronco: [-4, -8, 0], cabeca: [-16, -6, 0], quadril: [0, -0.18, -0.06], maoE: [0.52, 1.34, 0.3] } },
    // Oscila, cai de joelhos e tomba como um muro.
    { em: 2.22, ritmo: 'freio', pose: { tronco: [-16, -4, 0], cabeca: [-28, 0, 0], quadril: [0, -0.16, -0.14], maoE: [0.16, 1.62, 0.26], maoD: [-0.6, 1.1, 0] } },
    {
      em: 2.42,
      pose: {
        quadril: [0, -0.56, -0.12], bacia: [6, 0, 0], tronco: [14, 0, 0], cabeca: [24, 0, 0], maoD: [-0.56, 0.82, 0.1], lamina: [-0.6, -0.55, 0.5], maoE: [0.4, 1.0, 0.3],
        peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0],
      },
    },
    {
      em: 2.64,
      ritmo: 'golpe',
      pose: {
        quadril: [0.02, -0.98, -0.36], bacia: [84, 6, 0], tronco: [2, 6, 0], cabeca: [-6, 30, 0], maoD: [-0.64, 0.2, 0.2], lamina: [-0.6, -0.04, 0.8], face: [0, 1, 0],
        maoE: [0.62, 0.16, 0.16], peE: [0.06, -0.12, -1.2], giroPeE: [74, 10, 0], peD: [-0.06, -0.12, -1.26], giroPeD: [74, -14, 0],
      },
    },
    { em: 2.73, ritmo: 'freio', pose: { quadril: [0.02, -0.94, -0.36] } },
    { em: 2.82, pose: { quadril: [0.02, -0.98, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.24, tipo: 'passo' },
    { em: 0.6, tipo: 'vento' },
    { em: 1.14, tipo: 'vento' },
    { em: 1.26, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 1.46, tipo: 'vento' },
    { em: 1.56, tipo: 'choque', quem: 'atacante', ponto: 0.85, som: 'armadura' },
    { em: 1.98, tipo: 'vento' },
    { em: 2.08, tipo: 'golpe', pausa: 0.17 },
    { em: 2.64, tipo: 'queda', peso: 1.8 },
  ],
};
