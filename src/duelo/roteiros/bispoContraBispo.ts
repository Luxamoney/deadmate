import type { Roteiro } from '../roteiro';
import { DE_COSTAS } from './quedas';

/** Maça contra maça: um cruza, o outro apara, e um giro inteiro decide. */
export const bispoContraBispo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.1,
  distancia: 1.85,
  abertura: 1.12,
  direita: 'atacante',

  atacante: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.45], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.34, pose: { raiz: [0, 0, -0.05], quadril: [0, -0.14, 0] } },
    { em: 0.52, pose: { maoD: [-0.56, 1.84, -0.14], lamina: [-0.5, 0.6, -0.6], tronco: [-6, -28, 0], cabeca: [0, 44, 0], maoE: [0.32, 1.4, 0.36] } },
    // Maças se cruzam.
    { em: 0.7, ritmo: 'golpe', pose: { raiz: [0, 0, 0.06], maoD: [-0.14, 1.7, 0.52], lamina: [0.05, 0.5, 0.86], tronco: [12, 10, 0], bacia: [4, -8, 0], cabeca: [-4, 2, 0], quadril: [0, -0.16, 0.14], maoE: [0.46, 1.26, 0.06], escudo: [0.8, 0, 0.6] } },
    { em: 0.84, ritmo: 'freio', pose: { maoD: [-0.4, 1.72, 0.2], lamina: [-0.3, 0.9, 0.2], tronco: [2, -12, 0] } },
    // Escudo contra escudo.
    { em: 1.04, ritmo: 'golpe', pose: { raiz: [0, 0, 0.2], maoE: [0.06, 1.46, 0.56], escudo: [-0.05, 0.1, 1], tronco: [14, -4, 0], quadril: [0, -0.18, 0.14], maoD: [-0.56, 1.3, -0.14], lamina: [-0.3, 0.8, -0.3] } },
    // Apara por cima.
    { em: 1.34, pose: { maoE: [0.08, 1.8, 0.42], escudo: [0, 0.6, 0.8], tronco: [0, -10, 0], cabeca: [-14, 20, 0], quadril: [0, -0.28, 0] } },
    { em: 1.44, ritmo: 'freio', pose: { maoE: [0.16, 1.66, 0.34], quadril: [0, -0.38, -0.04] } },
    // Carrega embaixo, girando o corpo.
    { em: 1.7, pose: { raiz: [0, 0, 0.24], maoD: [-0.62, 1.04, -0.34], lamina: [-0.6, -0.1, -0.78], face: [0, 1, 0], tronco: [12, -48, 0], bacia: [6, -44, 0], cabeca: [-4, 78, 0], maoE: [0.3, 1.36, 0.36], escudo: [0.5, 0.2, 0.8], quadril: [0, -0.34, -0.02] } },
    // Golpe ascendente.
    {
      em: 1.88,
      ritmo: 'golpe',
      pose: { raiz: [0, 0, 0.34], maoD: [-0.04, 1.54, 0.54], lamina: [0.1, 0.36, 0.92], tronco: [2, 18, 0], bacia: [2, 0, 0], cabeca: [-6, -4, 0], quadril: [0, -0.06, 0.18], maoE: [0.54, 1.2, -0.08], escudo: [1, 0, 0.1], peE: [0.04, 0, 0.42], giroPeD: [24, -40, 0] },
    },
    { em: 2.04, ritmo: 'freio', pose: { maoD: [0.3, 2.0, 0.24], lamina: [0.6, 0.76, -0.1], tronco: [-6, 40, 0], bacia: [0, 14, 0], cabeca: [0, -34, 0] } },
    { em: 2.3, pose: { quadril: [0, -0.1, 0.08] } },
    {
      em: 2.72,
      pose: { raiz: [0, 0, 0.1], maoD: [-0.12, 1.42, 0.36], lamina: [0.02, 1, 0.06], tronco: [0, 0, 0], bacia: [0, -10, 0], cabeca: [14, 6, 0], quadril: [0, -0.05, 0.02], maoE: [0.44, 1.2, 0.24], escudo: [0.6, 0, 0.8], giroPeD: [0, -30, 0] },
    },
  ] },

  vitima: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.35], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.32, pose: { raiz: [0, 0, 0], quadril: [0, -0.14, 0] } },
    { em: 0.52, pose: { maoD: [-0.56, 1.8, -0.14], lamina: [-0.5, 0.6, -0.6], tronco: [-6, -28, 0], cabeca: [0, 44, 0] } },
    { em: 0.7, ritmo: 'golpe', pose: { maoD: [-0.14, 1.68, 0.52], lamina: [0.05, 0.5, 0.86], tronco: [12, 10, 0], bacia: [4, -8, 0], cabeca: [-4, 2, 0], quadril: [0, -0.16, 0.12], maoE: [0.44, 1.3, 0.1], escudo: [0.7, 0, 0.7] } },
    { em: 0.86, ritmo: 'freio', pose: { maoD: [-0.42, 1.68, 0.2], lamina: [-0.3, 0.9, 0.2], tronco: [2, -10, 0] } },
    { em: 1.02, pose: { maoE: [0.08, 1.46, 0.44], escudo: [0, 0.1, 1] } },
    { em: 1.18, ritmo: 'freio', pose: { raiz: [0, 0, -0.12], maoE: [0.18, 1.42, 0.28], tronco: [-8, -20, 0], quadril: [0, -0.16, -0.1], maoD: [-0.46, 2.04, -0.14], lamina: [-0.2, 0.6, -0.76] } },
    { em: 1.36, ritmo: 'golpe', pose: { maoD: [-0.08, 1.74, 0.54], lamina: [0.04, 0.16, 0.98], tronco: [20, 10, 0], cabeca: [-10, 0, 0], quadril: [0, -0.2, 0.14], maoE: [0.5, 1.26, 0] } },
    { em: 1.5, ritmo: 'freio', pose: { maoD: [-0.16, 1.86, 0.4], lamina: [0, 0.6, 0.8], tronco: [8, 4, 0] } },
    { em: 1.86, pose: { maoD: [-0.5, 1.7, 0.06], lamina: [-0.3, 0.9, 0], tronco: [-4, -6, 0], quadril: [0, -0.12, -0.04], maoE: [0.54, 1.3, 0.06], escudo: [0.95, 0, 0.3] } },
    // O golpe o levanta do chão.
    {
      em: 2.06,
      ritmo: 'freio',
      pose: {
        raiz: [-0.1, 0.1, -0.3], quadril: [0, -0.1, -0.12], bacia: [-34, -8, 6], tronco: [-26, -14, 6], cabeca: [-36, -14, 0], maoD: [-0.74, 1.6, -0.1], lamina: [-0.8, 0.5, 0], maoE: [0.7, 1.6, 0],
        escudo: [0.9, 0.4, 0.2], peE: [0.04, 0.1, 0.36], giroPeE: [-26, 0, 0], peD: [-0.08, 0.06, 0.14], giroPeD: [-10, -10, 0],
      },
    },
    { em: 2.38, ritmo: 'golpe', pose: { ...DE_COSTAS, raiz: [-0.16, 0, -0.62] } },
    { em: 2.48, ritmo: 'freio', pose: { quadril: [0, -0.97, -0.05], cabeca: [22, -32, 0] } },
    { em: 2.6, pose: { quadril: [0, -1.02, -0.05], cabeca: [10, -38, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.6, tipo: 'vento' },
    { em: 0.7, tipo: 'choque', quem: 'atacante', ponto: 0.95, som: 'maca' },
    { em: 1.04, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.26, tipo: 'vento' },
    { em: 1.36, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 1.76, tipo: 'vento' },
    { em: 1.88, tipo: 'golpe', pausa: 0.17, som: 'esmagar' },
    { em: 2.38, tipo: 'queda', peso: 1.2 },
  ],
};
