import type { Roteiro } from '../roteiro';
import { DE_BRUCOS, DE_JOELHOS } from './quedas';

/** O bispo desvia o corte com o escudo, desarma o peão em dois golpes e termina no elmo. */
export const bispoContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 1.75,
  abertura: 1.06,
  direita: 'atacante',

  atacante: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.4, pose: { raiz: [0, 0, 0], quadril: [0, -0.14, 0] } },
    // Desvia o corte para fora.
    { em: 0.64, ritmo: 'golpe', pose: { maoE: [0.14, 1.62, 0.5], escudo: [0.2, 0.4, 0.9], tronco: [4, -14, 0], cabeca: [-6, 28, 0], maoD: [-0.54, 1.5, -0.16], lamina: [-0.4, 0.8, -0.4] } },
    { em: 0.8, ritmo: 'freio', pose: { maoE: [0.44, 1.5, 0.32], escudo: [0.75, 0.3, 0.6], tronco: [2, -30, 0], quadril: [0, -0.18, -0.02] } },
    // Primeiro golpe, no escudo.
    {
      em: 1.0,
      ritmo: 'golpe',
      pose: { raiz: [0, 0, 0.18], maoD: [-0.06, 1.46, 0.54], lamina: [0.1, 0.24, 0.96], face: [0.4, -0.9, 0], tronco: [12, 18, 0], bacia: [6, -6, 0], cabeca: [-4, 0, 0], maoE: [0.5, 1.26, 0], quadril: [0, -0.18, 0.16], peE: [0.04, 0, 0.38] },
    },
    { em: 1.12, ritmo: 'freio', pose: { maoD: [0.26, 1.36, 0.4], lamina: [0.7, 0.4, 0.6], tronco: [10, 34, 0] } },
    // De volta, na espada.
    { em: 1.36, ritmo: 'golpe', pose: { maoD: [-0.36, 1.5, 0.5], lamina: [-0.3, 0.4, 0.86], tronco: [6, -10, 0], bacia: [4, -20, 0], cabeca: [0, 24, 0] } },
    // Prepara o golpe final por cima.
    {
      em: 1.64,
      pose: { raiz: [0, 0, 0.3], maoD: [-0.4, 2.1, -0.16], lamina: [-0.2, 0.4, -0.88], face: [1, 0, 0], tronco: [-14, -24, 0], bacia: [-2, -22, 0], cabeca: [6, 38, 0], quadril: [0, -0.04, -0.06], maoE: [0.3, 1.5, 0.4], escudo: [0.5, 0.3, 0.8] },
    },
    {
      em: 1.84,
      ritmo: 'golpe',
      pose: { maoD: [-0.1, 1.72, 0.54], lamina: [0.04, 0.16, 0.98], tronco: [22, 12, 0], bacia: [8, -4, 0], cabeca: [-10, 0, 0], quadril: [0, -0.22, 0.2], maoE: [0.52, 1.2, -0.04], escudo: [1, 0, 0.2], peE: [0.04, 0, 0.44], giroPeD: [20, -40, 0] },
    },
    { em: 2.0, ritmo: 'freio', pose: { maoD: [0.04, 1.16, 0.44], lamina: [0.3, -0.5, 0.8], tronco: [28, 20, 0], quadril: [0, -0.26, 0.16] } },
    { em: 2.26, pose: { raiz: [0, 0, 0.1], quadril: [0, -0.2, 0.06] } },
    // Leva a maça ao peito.
    {
      em: 2.72,
      pose: { raiz: [0, 0, 0], maoD: [-0.12, 1.42, 0.36], lamina: [0.02, 1, 0.06], tronco: [0, 0, 0], bacia: [0, -10, 0], cabeca: [14, 6, 0], quadril: [0, -0.05, 0.02], maoE: [0.44, 1.2, 0.24], escudo: [0.6, 0, 0.8], giroPeD: [0, -30, 0] },
    },
  ] },

  vitima: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    { em: 0.44, pose: { raiz: [0, 0, 0], maoD: [-0.42, 1.94, -0.1], lamina: [-0.3, 0.5, -0.8], tronco: [-10, -22, 0], quadril: [0, -0.06, -0.04] } },
    { em: 0.64, ritmo: 'golpe', pose: { maoD: [-0.12, 1.66, 0.46], lamina: [0.05, 0.2, 0.97], tronco: [14, 12, 0], bacia: [6, -8, 0], quadril: [0, -0.16, 0.14], maoE: [0.42, 1.25, 0.1], escudo: [0.8, 0, 0.6] } },
    { em: 0.8, ritmo: 'freio', pose: { maoD: [-0.5, 1.4, 0.36], lamina: [-0.7, 0.1, 0.7] } },
    { em: 0.96, pose: { maoE: [0.08, 1.46, 0.42], escudo: [0, 0.12, 1], tronco: [4, -14, 0], cabeca: [0, 28, 0], maoD: [-0.5, 1.4, 0.16], lamina: [-0.3, 0.8, 0.5] } },
    // O escudo é jogado para o lado.
    { em: 1.14, ritmo: 'freio', pose: { raiz: [0, 0, -0.12], maoE: [0.62, 1.3, -0.08], escudo: [1, 0.1, 0], tronco: [-6, 18, 0], quadril: [0, -0.2, -0.1], cabeca: [0, 0, 0] } },
    { em: 1.32, pose: { maoD: [-0.2, 1.5, 0.44], lamina: [0.5, 0.6, 0.6], tronco: [-2, 6, 0] } },
    // E a espada também.
    { em: 1.52, ritmo: 'freio', pose: { maoD: [-0.74, 1.3, -0.14], lamina: [-0.9, -0.2, 0.1], tronco: [-12, -14, 0], cabeca: [4, 12, 0], quadril: [0, -0.22, -0.14], peD: [-0.1, 0, -0.42] } },
    { em: 1.83, pose: { tronco: [-4, -6, 0], cabeca: [-10, 10, 0], maoE: [0.5, 1.34, 0.14] } },
    { em: 2.04, ritmo: 'freio', pose: { ...DE_JOELHOS, tronco: [34, -8, 6], cabeca: [40, 0, 10] } },
    { em: 2.18, pose: { quadril: [0, -0.58, -0.08], bacia: [14, 4, 0] } },
    { em: 2.4, ritmo: 'golpe', pose: DE_BRUCOS },
    { em: 2.49, ritmo: 'freio', pose: { quadril: [0.02, -0.97, -0.36] } },
    { em: 2.6, pose: { quadril: [0.02, -1.0, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.52, tipo: 'vento' },
    { em: 0.64, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 0.9, tipo: 'vento' },
    { em: 1.0, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.36, tipo: 'choque', quem: 'atacante', ponto: 0.95, som: 'espada' },
    { em: 1.72, tipo: 'vento' },
    { em: 1.84, tipo: 'golpe', pausa: 0.16, som: 'esmagar' },
    { em: 2.4, tipo: 'queda' },
  ],
};
