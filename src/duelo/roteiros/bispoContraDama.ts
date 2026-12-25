import type { Roteiro } from '../roteiro';
import { bispoContraPeao } from './bispoContraPeao';
import { DE_BRUCOS } from './quedas';

/** O bispo desvia o corte com o escudo, abre o X das espadas com a maça, acerta a armadura e termina de cima. */
export const bispoContraDama: Roteiro = {
  duracao: 3.4,
  inicioRapido: 1.05,
  distancia: 1.8,
  abertura: 1.2,
  direita: 'atacante',

  atacante: bispoContraPeao.atacante,

  vitima: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.45] } },
    { em: 0.42, pose: { raiz: [0, 0, 0], maoD: [-0.46, 1.86, -0.12], lamina: [-0.3, 0.5, -0.8], tronco: [-6, -28, 0], cabeca: [0, 50, 0], quadril: [0, -0.12, 0] } },
    { em: 0.64, ritmo: 'golpe', pose: { maoD: [-0.06, 1.62, 0.5], lamina: [0.1, 0.2, 0.97], tronco: [12, 14, 0], bacia: [4, -8, 0], cabeca: [-6, 0, 0], quadril: [0, -0.18, 0.12], maoE: [0.58, 1.4, 0], laminaE: [0.6, 0.4, -0.6] } },
    { em: 0.8, ritmo: 'freio', pose: { maoD: [-0.54, 1.4, 0.3], lamina: [-0.7, 0.2, 0.66], tronco: [6, -8, 0] } },
    { em: 0.97, pose: { maoD: [-0.14, 1.56, 0.44], lamina: [0.5, 0.78, 0.36], face: [0.5, -0.4, 0.7], maoE: [0.16, 1.54, 0.48], laminaE: [-0.5, 0.78, 0.36], faceE: [-0.5, -0.4, 0.7], tronco: [-2, 4, 0], cabeca: [-8, 8, 0], quadril: [0, -0.26, -0.02] } },
    // O X se abre com o peso da maça.
    { em: 1.14, ritmo: 'freio', pose: { raiz: [0, 0, -0.1], maoD: [-0.66, 1.44, 0.04], lamina: [-0.8, 0.5, 0.2], face: [0, 1, 0], maoE: [0.62, 1.4, 0], laminaE: [0.8, 0.5, 0.1], faceE: [0, 1, 0], tronco: [-10, 14, 0], cabeca: [0, 0, 0], quadril: [0, -0.24, -0.12], peD: [-0.1, 0, -0.42] } },
    { em: 1.35, pose: { tronco: [-2, 4, 0], maoD: [-0.5, 1.4, 0.24], maoE: [0.5, 1.4, 0.24] } },
    // Golpe na armadura.
    { em: 1.52, ritmo: 'freio', pose: { tronco: [10, -24, 12], bacia: [4, -30, 0], cabeca: [10, 10, 10], quadril: [0, -0.34, -0.12], maoD: [-0.62, 1.1, 0.06], lamina: [-0.6, -0.2, 0.7], maoE: [0.5, 1.16, 0.3], laminaE: [0.6, -0.1, 0.8] } },
    { em: 1.83, pose: { tronco: [-4, -8, 0], cabeca: [-18, 10, 0], quadril: [0, -0.26, -0.08] } },
    // A cabeça vai primeiro e o corpo roda atrás dela.
    { em: 1.9, ritmo: 'freio', pose: { tronco: [16, 30, 16], cabeca: [34, 40, 26], bacia: [6, 10, 0], quadril: [0.04, -0.3, -0.12], maoD: [-0.6, 1.3, 0.3], maoE: [0.66, 1.3, 0.1] } },
    { em: 2.1, ritmo: 'reto', pose: { raiz: [0.06, 0.05, -0.2], rodar: [0, 190, 0], quadril: [0, -0.22, 0], bacia: [6, 0, 8], tronco: [14, 14, 10], cabeca: [20, 30, 10], maoD: [-0.76, 1.5, 0], lamina: [-0.9, 0.1, 0.2], maoE: [0.76, 1.46, 0], laminaE: [0.9, 0.1, 0.2], peE: [0.06, 0.04, 0.12], giroPeE: [24, 0, 0], peD: [-0.08, 0, -0.14], giroPeD: [20, -10, 0] } },
    { em: 2.28, ritmo: 'reto', pose: { raiz: [0.1, 0, -0.32], rodar: [0, 350, 0], quadril: [0, -0.54, -0.06], bacia: [12, 0, 0], tronco: [-12, 0, 0], cabeca: [-30, 0, 0], maoD: [-0.66, 1.0, 0.16], maoE: [0.66, 1.0, 0.16], peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0] } },
    // Um instante de joelhos, vazia, e tomba.
    { em: 2.42, pose: { rodar: [0, 366, 0], tronco: [6, 0, 6], cabeca: [16, 0, 10] } },
    { em: 2.62, ritmo: 'golpe', pose: { ...DE_BRUCOS, rodar: [0, 380, 0], lamina: [-0.55, -0.02, 0.8], laminaE: [0.6, -0.02, 0.76], faceE: [0, 1, 0] } },
    { em: 2.7, ritmo: 'freio', pose: { quadril: [0.02, -0.96, -0.36] } },
    { em: 2.8, pose: { quadril: [0.02, -1.0, -0.36], cabeca: [2, 44, 0] } },
  ], soltas: [
    { em: 1.85, oque: 'coroa', impulso: [-1.1, 2.2, 0.35], voltas: 3, rumo: -60 },
    { em: 1.98, oque: 'direita', impulso: [-1.2, 1.0, 0.7], voltas: 1, rumo: -100 },
    { em: 2.1, oque: 'esquerda', impulso: [0.9, 1.2, 0.5], voltas: 1, rumo: 70 },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.54, tipo: 'vento' },
    { em: 0.64, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 0.9, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'atacante', som: 'maca' },
    { em: 1.36, tipo: 'choque', quem: 'atacante', ponto: 0.95, som: 'armadura' },
    { em: 1.72, tipo: 'vento' },
    { em: 1.84, tipo: 'golpe', pausa: 0.32, som: 'esmagar' },
    { em: 2.0, tipo: 'jorro', quantas: 80 },
    { em: 2.62, tipo: 'queda', peso: 1.2 },
  ],
};
