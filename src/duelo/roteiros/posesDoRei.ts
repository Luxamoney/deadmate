import type { PoseReal } from '../pose';

/** O golpe acabou: a ponta da espada desce ao chão e ele fica de pé atrás dela, com as duas mãos no cabo. */
export const VITORIA = {
  quadril: [0, -0.03, 0], bacia: [0, -6, 0], tronco: [-3, 0, 0], cabeca: [4, 8, 0], maoD: [-0.1, 1.2, 0.34], lamina: [0.03, -1, 0.04], face: [0, 0, 1], pega: [1, 0.13, 0],
  peE: [0.05, 0, 0.06], giroPeE: [0, 14, 0], peD: [-0.07, 0, -0.06], giroPeD: [0, -22, 0], rodar: [0, 0, 0],
} satisfies Partial<PoseReal>;

/** Espada recolhida acima da cabeça, com o corpo aberto para trás. */
export const NO_ALTO = {
  maoD: [-0.16, 1.92, 0.02], lamina: [-0.16, 0.52, -0.84], face: [1, 0, 0], pega: [1, 0.18, 0], tronco: [-15, -8, 0], bacia: [-3, -14, 0], cabeca: [12, 20, 0], quadril: [0, -0.02, -0.07],
} satisfies Partial<PoseReal>;

/** Recolhida ao lado direito, com o tronco torcido como uma mola. */
export const AO_LADO = {
  maoD: [-0.46, 1.36, -0.1], lamina: [-0.62, 0.3, -0.72], face: [0, 1, 0], pega: [1, 0.17, 0], tronco: [4, -42, 0], bacia: [4, -34, 0], cabeca: [0, 70, 0], quadril: [0, -0.2, -0.05],
} satisfies Partial<PoseReal>;
