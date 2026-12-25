import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';

/** O bispo deixa a marretada escorrer pelo escudo, quebra o joelho da torre e toca o sino. */
export const bispoContraTorre: Roteiro = {
  duracao: 3,
  inicioRapido: 1.15,
  distancia: 2.05,
  abertura: 1.25,
  direita: 'vitima',

  atacante: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.35], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.44, pose: { raiz: [0, 0, 0], quadril: [0, -0.16, 0] } },
    { em: 0.74, pose: { maoE: [0.1, 1.86, 0.42], escudo: [0.1, 0.72, 0.68], tronco: [-4, -10, 0], cabeca: [-22, 22, 0], quadril: [0, -0.24, 0], maoD: [-0.56, 1.2, -0.14] } },
    // O golpe escorre para o lado.
    { em: 1.0, ritmo: 'freio', pose: { raiz: [-0.34, 0, 0.12], maoE: [0.42, 1.5, 0.34], escudo: [0.62, 0.5, 0.6], quadril: [0, -0.46, -0.04], tronco: [8, 4, 0], bacia: [6, -6, 0], cabeca: [-20, 6, 0] } },
    // Maça no joelho.
    { em: 1.2, pose: { raiz: [-0.42, 0, 0.3], maoD: [-0.66, 1.1, -0.26], lamina: [-0.7, 0.3, -0.64], face: [0, 1, 0], tronco: [16, -34, 0], bacia: [8, -28, 0], cabeca: [-16, 54, 0] } },
    { em: 1.38, ritmo: 'golpe', pose: { raiz: [-0.4, 0, 0.5], maoD: [-0.1, 0.94, 0.56], lamina: [0.16, -0.34, 0.92], tronco: [30, 14, 0], bacia: [12, -4, 0], cabeca: [-30, 0, 0], quadril: [0, -0.5, 0.1], maoE: [0.56, 1.1, 0.1], escudo: [0.9, 0.2, 0.3] } },
    { em: 1.52, ritmo: 'freio', pose: { maoD: [0.2, 0.96, 0.48], lamina: [0.7, -0.1, 0.7] } },
    // Do chão ao alto, para o golpe no elmo.
    { em: 1.78, pose: { raiz: [-0.24, 0, 0.42], maoD: [-0.44, 2.12, -0.14], lamina: [-0.3, 0.44, -0.84], face: [1, 0, 0], tronco: [-14, -26, 0], bacia: [-2, -20, 0], cabeca: [14, 38, 0], quadril: [0, -0.02, -0.04], maoE: [0.4, 1.5, 0.34] } },
    {
      em: 1.96,
      ritmo: 'golpe',
      pose: { raiz: [-0.16, 0, 0.5], maoD: [-0.08, 1.6, 0.54], lamina: [0.08, 0.1, 0.99], tronco: [24, 12, 0], bacia: [8, -2, 0], cabeca: [-4, 0, 0], quadril: [0, -0.22, 0.18], maoE: [0.54, 1.2, -0.06], escudo: [1, 0, 0.2], peE: [0.04, 0, 0.42], giroPeD: [20, -40, 0] },
    },
    { em: 2.12, ritmo: 'freio', pose: { maoD: [0.06, 1.12, 0.44], lamina: [0.34, -0.5, 0.8], tronco: [30, 20, 0] } },
    { em: 2.38, pose: { raiz: [-0.5, 0, 0.26], quadril: [0, -0.18, 0.04], tronco: [12, 8, 0] } },
    {
      em: 2.76,
      pose: { raiz: [-0.5, 0, 0.2], maoD: [-0.12, 1.42, 0.36], lamina: [0.02, 1, 0.06], tronco: [0, 0, 0], bacia: [0, -4, 0], cabeca: [16, 4, 0], quadril: [0, -0.05, 0.02], maoE: [0.44, 1.2, 0.24], escudo: [0.6, 0, 0.8], giroPeD: [0, -30, 0] },
    },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3], peE: [0.06, 0, 0.1] } },
    { em: 0.34, ritmo: 'golpe', pose: { raiz: [0, 0, 0], peE: [0.06, 0, 0.28], quadril: [0, -0.18, 0] } },
    { em: 0.64, pose: { maoD: [-0.2, 2.14, 0], lamina: [-0.12, 0.5, -0.86], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-14, -8, 0], bacia: [-2, -12, 0], cabeca: [10, 18, 0], quadril: [0, -0.04, -0.06] } },
    { em: 0.84, ritmo: 'golpe', pose: { maoD: [-0.06, 1.66, 0.54], lamina: [0.02, 0.26, 0.96], tronco: [22, 4, 0], bacia: [8, -6, 0], cabeca: [-12, 0, 0], quadril: [0, -0.22, 0.14], peE: [0.08, 0, 0.42] } },
    // Passa direto e vai ao chão.
    { em: 1.02, ritmo: 'golpe', pose: { maoD: [-0.1, 1.0, 0.56], lamina: [-0.16, -0.62, 0.76], tronco: [42, -4, 0], bacia: [14, -10, 0], cabeca: [-20, -8, 0], quadril: [0, -0.36, 0.08] } },
    { em: 1.36, pose: { maoD: [-0.14, 1.1, 0.5], tronco: [34, -6, 0], cabeca: [-18, -20, 0] } },
    // O joelho cede.
    {
      em: 1.56,
      ritmo: 'freio',
      pose: { quadril: [0, -0.52, -0.02], bacia: [8, -8, 8], tronco: [18, 6, 10], cabeca: [10, 0, 10], peE: [0.08, 0, 0.3], peD: [-0.06, -0.08, -0.56], giroPeD: [60, -8, 0], maoD: [-0.4, 0.96, 0.36], lamina: [-0.3, -0.5, 0.8] },
    },
    { em: 1.94, pose: { tronco: [4, 0, 2], cabeca: [-20, 0, 0], maoE: [0.4, 1.2, 0.4], pega: [0, 0.4, 0] } },
    { em: 2.14, ritmo: 'freio', pose: { ...DE_JOELHOS, tronco: [26, 6, 10], cabeca: [34, 0, 14] } },
    { em: 2.28, pose: { quadril: [0, -0.58, -0.08], bacia: [14, 4, 0] } },
    { em: 2.52, ritmo: 'golpe', pose: { ...DE_BRUCOS, quadril: [0.02, -0.98, -0.36] } },
    { em: 2.61, ritmo: 'freio', pose: { quadril: [0.02, -0.94, -0.36] } },
    { em: 2.72, pose: { quadril: [0.02, -0.98, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.24, tipo: 'passo' },
    { em: 0.34, tipo: 'queda', quem: 'vitima', peso: 0.5 },
    { em: 0.72, tipo: 'vento' },
    { em: 0.84, tipo: 'choque', quem: 'vitima', som: 'martelo' },
    { em: 1.02, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 1.28, tipo: 'vento' },
    { em: 1.38, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'armadura' },
    { em: 1.84, tipo: 'vento' },
    { em: 1.96, tipo: 'golpe', pausa: 0.18, som: 'esmagar' },
    { em: 2.52, tipo: 'queda', peso: 1.7 },
  ],
};
