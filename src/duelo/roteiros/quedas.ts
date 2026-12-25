import type { Pose } from '../pose';

/** Poses de quem perde, comuns a vários duelos. */
export const DE_JOELHOS = {
  quadril: [0, -0.56, -0.12], bacia: [6, 4, 0], tronco: [16, 6, 0], cabeca: [28, 0, 4], maoD: [-0.52, 0.82, 0.1], lamina: [-0.5, -0.6, 0.6], maoE: [0.5, 0.86, 0.12], escudo: [0.9, 0.1, 0.4],
  peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0],
} satisfies Partial<Pose>;

export const DE_BRUCOS = {
  quadril: [0.02, -1.0, -0.36], bacia: [84, 6, 0], tronco: [2, 6, 0], cabeca: [-6, 34, 0], maoD: [-0.62, 0.18, 0.22], lamina: [-0.55, -0.02, 0.8], face: [0, 1, 0],
  maoE: [0.62, 0.2, 0.04], escudo: [0.3, 0.95, 0], peE: [0.06, -0.12, -1.2], giroPeE: [74, 10, 0], peD: [-0.06, -0.12, -1.26], giroPeD: [74, -14, 0],
} satisfies Partial<Pose>;

export const DE_COSTAS = {
  quadril: [0, -1.02, -0.05], bacia: [-84, -8, 0], tronco: [4, -4, 0], cabeca: [14, -28, 0], maoD: [-0.72, 0.18, -0.36], lamina: [-0.8, -0.04, 0.5], face: [0, 1, 0],
  maoE: [0.66, 0.24, -0.3], escudo: [0.4, 0.9, 0], peE: [0.1, -0.12, 0.92], giroPeE: [-70, 10, 0], peD: [-0.02, -0.1, 0.74], giroPeD: [-56, -14, 0],
} satisfies Partial<Pose>;
