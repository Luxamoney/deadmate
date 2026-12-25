import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';
import { torreContraBispo } from './torreContraBispo';

/** A torre deixa os cortes passarem, varre as duas lâminas de uma vez, some por baixo do rodopio e afunda o martelo. */
export const torreContraDama: Roteiro = {
  duracao: 3.4,
  inicioRapido: 1.05,
  distancia: 2.1,
  abertura: 1.48,
  direita: 'atacante',

  atacante: torreContraBispo.atacante,

  vitima: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0.02], maoD: [-0.52, 1.7, -0.16], lamina: [-0.5, 0.5, -0.7], face: [0, 1, 0], maoE: [0.6, 1.6, -0.04], laminaE: [0.6, 0.5, -0.6], faceE: [0, 1, 0], tronco: [-4, -26, 0], cabeca: [0, 50, 0], quadril: [0, -0.16, 0] } },
    // Dois cortes seguidos no vazio.
    { em: 0.58, ritmo: 'golpe', pose: { raiz: [0, 0, 0.1], maoD: [0.02, 1.56, 0.54], lamina: [0.3, 0.06, 0.95], tronco: [8, 22, 0], bacia: [4, -8, 0], cabeca: [-4, -8, 0], quadril: [0, -0.16, 0.12] } },
    { em: 0.76, ritmo: 'golpe', pose: { maoD: [-0.06, 1.24, 0.4], lamina: [0.8, -0.1, 0.5], maoE: [0, 1.56, 0.54], laminaE: [-0.3, 0.06, 0.95], tronco: [8, -20, 0], cabeca: [-4, 26, 0] } },
    { em: 1.0, pose: { raiz: [0, 0, 0.06], maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [2, 4, 0], cabeca: [-6, 8, 0], quadril: [0, -0.24, 0] } },
    // O martelo leva as duas espadas.
    { em: 1.22, ritmo: 'freio', pose: { maoD: [-0.34, 1.5, 0.3], lamina: [0.2, 0.7, 0.6], maoE: [0.66, 1.4, -0.06], laminaE: [0.9, 0.3, 0], faceE: [0, 1, 0], tronco: [-6, 26, 0], cabeca: [0, -10, 0], quadril: [0, -0.2, -0.08] } },
    // Aproveita o embalo e gira com o corte alto.
    { em: 1.36, ritmo: 'reto', pose: { rodar: [0, 210, 0], maoD: [-0.62, 1.78, 0.1], lamina: [-0.92, 0.08, 0.3], face: [0, 1, 0], maoE: [0.62, 1.5, 0.1], laminaE: [0.9, 0.1, 0.3], tronco: [0, 0, 0], quadril: [0, -0.06, 0], peE: [0.04, 0.04, 0.22], peD: [-0.1, 0, -0.22] } },
    { em: 1.52, ritmo: 'reto', pose: { rodar: [0, 360, 0], maoD: [-0.1, 1.7, 0.5], lamina: [0.2, 0.1, 0.97], tronco: [6, 14, 0], cabeca: [-2, 0, 0], peE: [0.04, 0, 0.32], peD: [-0.1, 0, -0.3] } },
    { em: 1.66, ritmo: 'freio', pose: { maoD: [0.34, 1.6, 0.32], lamina: [0.94, 0.1, 0.1], tronco: [4, 40, 0], cabeca: [0, -26, 0] } },
    { em: 1.94, pose: { tronco: [-8, 6, 0], cabeca: [-26, 0, 0], maoD: [-0.3, 1.7, 0.36], lamina: [0.4, 0.7, 0.4], maoE: [0.46, 1.6, 0.3], laminaE: [-0.2, 0.8, 0.4] } },
    // O martelo a leva até o chão sem parar, e o corpo quica.
    { em: 2.02, ritmo: 'reto', pose: { ...DE_JOELHOS, quadril: [0, -0.66, -0.1], bacia: [40, 0, 0], tronco: [44, 0, 0], cabeca: [34, 0, 0], maoD: [-0.66, 0.9, 0.2], maoE: [0.66, 0.9, 0.2], laminaE: [0.6, -0.4, 0.6] } },
    { em: 2.09, ritmo: 'reto', pose: { ...DE_BRUCOS, raiz: [0, 0, -0.1], quadril: [0.02, -1.03, -0.36], lamina: [-0.55, -0.02, 0.8], laminaE: [0.6, -0.02, 0.76], faceE: [0, 1, 0] } },
    { em: 2.24, ritmo: 'freio', pose: { raiz: [0, 0.3, -0.24], bacia: [66, 14, 10], tronco: [-24, 10, 0], cabeca: [-34, 20, 0], maoD: [-0.7, 0.5, 0.3], maoE: [0.7, 0.44, 0.1], peE: [0.1, 0.02, -1.1], peD: [-0.1, 0.06, -1.1] } },
    { em: 2.42, ritmo: 'golpe', pose: { ...DE_BRUCOS, raiz: [0, 0, -0.34], bacia: [84, 14, 0], maoD: [-0.66, 0.16, 0.36], maoE: [0.7, 0.18, -0.16] } },
    { em: 2.5, ritmo: 'freio', pose: { quadril: [0.02, -0.96, -0.36], cabeca: [-14, 34, 0] } },
    { em: 2.6, pose: { quadril: [0.02, -1.0, -0.36], cabeca: [2, 44, 0] } },
  ], soltas: [
    { em: 1.97, oque: 'coroa', impulso: [0.5, 2.7, 0.9], voltas: 3, rumo: 200 },
    { em: 1.99, oque: 'direita', impulso: [-1.3, 1.5, -0.3], voltas: 2, rumo: -70 },
    { em: 2.0, oque: 'esquerda', impulso: [0.9, 2.3, -0.7], voltas: 2, rumo: 40, cravar: true },
  ] },

  acontecimentos: [
    { em: 0.22, tipo: 'passo' },
    { em: 0.36, tipo: 'queda', quem: 'atacante', peso: 0.5 },
    { em: 0.5, tipo: 'vento' },
    { em: 0.7, tipo: 'vento' },
    { em: 1.0, tipo: 'vento' },
    { em: 1.1, tipo: 'choque', quem: 'atacante', som: 'martelo' },
    { em: 1.34, tipo: 'vento' },
    { em: 1.86, tipo: 'vento' },
    { em: 1.96, tipo: 'golpe', pausa: 0.3, som: 'esmagar' },
    { em: 2.08, tipo: 'jorro', quantas: 90 },
    { em: 2.09, tipo: 'queda', peso: 1.9, racha: true },
    { em: 2.42, tipo: 'queda', peso: 0.8 },
  ],
};
