import type { Roteiro } from '../roteiro';
import { DE_BRUCOS } from './quedas';

/** A torre recua da maça, arranca o escudo, passa por baixo do segundo golpe e responde uma vez só. */
export const torreContraBispo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.15,
  distancia: 2.0,
  abertura: 1.46,
  direita: 'atacante',

  atacante: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.4], peE: [0.06, 0, 0.1], peD: [-0.12, 0, -0.12] } },
    { em: 0.36, ritmo: 'golpe', pose: { raiz: [0, 0, 0], peE: [0.06, 0, 0.28], peD: [-0.12, 0, -0.28], quadril: [0, -0.18, 0] } },
    // Joga o corpo para trás e a maça passa no vazio.
    { em: 0.46, pose: { quadril: [0, -0.26, -0.02], maoD: [-0.36, 0.98, -0.02], lamina: [-0.34, -0.42, -0.84], face: [0, 1, 0], pega: [1, 0.34, 0] } },
    { em: 0.62, ritmo: 'freio', pose: { raiz: [0, 0, -0.2], quadril: [0, -0.22, -0.16], bacia: [-8, -20, 0], tronco: [-26, -10, 0], cabeca: [14, 22, 0], maoD: [-0.4, 0.98, 0], peD: [-0.14, 0, -0.44] } },
    // Varre o escudo.
    { em: 0.94, pose: { raiz: [0, 0, -0.2], peD: [-0.12, 0, -0.3], maoD: [-0.54, 1.44, -0.12], lamina: [-0.68, 0.2, -0.7], face: [0, 1, 0], pega: [1, 0.34, 0], tronco: [4, -44, 0], bacia: [4, -36, 0], cabeca: [0, 72, 0], quadril: [0, -0.2, -0.04] } },
    { em: 1.1, ritmo: 'golpe', pose: { raiz: [0, 0, 0.12], maoD: [-0.1, 1.44, 0.54], lamina: [-0.06, 0.08, 0.99], tronco: [10, 10, 0], bacia: [6, -4, 0], cabeca: [0, 6, 0], quadril: [0, -0.2, 0.14], peE: [0.06, 0, 0.4] } },
    { em: 1.24, ritmo: 'freio', pose: { maoD: [0.28, 1.4, 0.38], lamina: [0.86, 0.2, 0.4], tronco: [8, 36, 0], cabeca: [0, -26, 0], pega: [1, 0.3, 0] } },
    // Mergulha sob a maça.
    { em: 1.42, ritmo: 'freio', pose: { raiz: [-0.12, 0, 0.1], quadril: [0, -0.7, -0.06], bacia: [24, -6, 0], tronco: [38, 6, 8], cabeca: [-34, 0, 0], maoD: [-0.3, 0.86, 0.3], lamina: [-0.8, 0.1, -0.5], peE: [0.1, 0, 0.42], peD: [-0.16, 0, -0.44] } },
    { em: 1.56, pose: { quadril: [0, -0.62, 0], tronco: [30, 2, 4] } },
    { em: 1.78, pose: { raiz: [0, 0, 0.16], maoD: [-0.2, 2.18, 0], lamina: [-0.1, 0.4, -0.9], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [-16, -8, 0], bacia: [-4, -12, 0], cabeca: [14, 18, 0], quadril: [0, 0, -0.08] } },
    // Uma só, de cima para baixo.
    { em: 1.96, ritmo: 'golpe', pose: { maoD: [-0.06, 1.56, 0.54], lamina: [0.02, 0.14, 0.98], tronco: [26, 6, 0], bacia: [8, -4, 0], cabeca: [-12, 0, 0], quadril: [0, -0.24, 0.2], peE: [0.06, 0, 0.44], giroPeD: [20, -40, 0] } },
    { em: 2.1, ritmo: 'golpe', pose: { maoD: [-0.04, 1.0, 0.54], lamina: [0.04, -0.5, 0.86], tronco: [40, 6, 0], quadril: [0, -0.36, 0.14] } },
    { em: 2.36, pose: { raiz: [0, 0, 0], quadril: [0, -0.28, 0.06], tronco: [30, 2, 0] } },
    { em: 2.76, pose: { raiz: [0, 0, 0], maoD: [-0.24, 1.36, 0.3], lamina: [-0.34, 0.6, -0.72], face: [1, 0, 0], tronco: [-4, -6, 0], bacia: [0, -14, 0], cabeca: [6, 18, 0], quadril: [0, -0.06, 0.04], giroPeD: [0, -30, 0] } },
  ] },

  vitima: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.4, pose: { raiz: [0, 0, 0.12], maoD: [-0.42, 2.06, -0.14], lamina: [-0.2, 0.5, -0.84], face: [1, 0, 0], tronco: [-12, -22, 0], cabeca: [0, 34, 0], quadril: [0, -0.06, -0.02] } },
    { em: 0.6, ritmo: 'golpe', pose: { raiz: [0, 0, 0.1], maoD: [-0.1, 1.84, 0.5], lamina: [0.04, 0.3, 0.95], tronco: [16, 10, 0], cabeca: [-14, 0, 0], quadril: [0, -0.14, 0.16], maoE: [0.46, 1.3, 0.1], escudo: [0.8, 0, 0.6] } },
    { em: 0.72, ritmo: 'reto', pose: { maoD: [0, 1.06, 0.52], lamina: [0.1, -0.4, 0.9], tronco: [32, 14, 0], quadril: [0, -0.24, 0.14] } },
    { em: 1.0, pose: { raiz: [0, 0, 0.1], maoE: [0.08, 1.48, 0.42], escudo: [-0.1, 0.1, 1], tronco: [4, -14, 0], cabeca: [-8, 26, 0], quadril: [0, -0.24, 0] } },
    // O braço do escudo vai junto com o golpe.
    { em: 1.24, ritmo: 'freio', pose: { maoE: [0.68, 1.2, -0.2], escudo: [0.9, 0.2, -0.3], tronco: [0, 26, 6], cabeca: [-6, -6, 0], maoD: [-0.62, 1.8, 0], lamina: [-0.5, 0.7, -0.4], quadril: [0, -0.22, -0.02] } },
    // Responde assim mesmo, alto demais.
    { em: 1.42, ritmo: 'golpe', pose: { raiz: [0, 0, 0.26], maoD: [-0.06, 1.92, 0.52], lamina: [0.2, 0.06, 0.98], face: [0, 1, 0], tronco: [8, 20, 0], cabeca: [-6, -10, 0], quadril: [0, -0.1, 0.14] } },
    { em: 1.56, ritmo: 'freio', pose: { maoD: [0.34, 1.86, 0.3], lamina: [0.92, 0.1, 0.1], tronco: [4, 42, 0], cabeca: [0, -28, 0], quadril: [0, -0.14, 0.04] } },
    { em: 1.94, pose: { raiz: [0, 0, 0.06], tronco: [-10, 0, 0], cabeca: [-28, 0, 0], maoD: [-0.56, 1.5, 0.1], maoE: [0.5, 1.5, 0.2] } },
    { em: 2.08, ritmo: 'golpe', pose: { quadril: [0, -0.62, -0.1], bacia: [30, 4, 0], tronco: [40, 0, 0], cabeca: [30, 0, 0], maoD: [-0.6, 0.7, 0.2], lamina: [-0.6, -0.4, 0.6], maoE: [0.6, 0.7, 0.2], escudo: [0.6, 0.7, 0.2], peE: [0, -0.08, -0.5], giroPeE: [62, 0, 0], peD: [0, -0.08, -0.58], giroPeD: [62, -8, 0] } },
    { em: 2.2, ritmo: 'reto', pose: { ...DE_BRUCOS, raiz: [0, 0, -0.1] } },
    { em: 2.29, ritmo: 'freio', pose: { quadril: [0.02, -0.93, -0.36], cabeca: [-14, 30, 0] } },
    { em: 2.42, pose: { quadril: [0.02, -1.0, -0.36], cabeca: [0, 40, 0] } },
  ] },

  acontecimentos: [
    { em: 0.22, tipo: 'passo' },
    { em: 0.36, tipo: 'queda', quem: 'atacante', peso: 0.5 },
    { em: 0.5, tipo: 'vento' },
    { em: 1.0, tipo: 'vento' },
    { em: 1.1, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.34, tipo: 'vento' },
    { em: 1.86, tipo: 'vento' },
    { em: 1.96, tipo: 'golpe', pausa: 0.18, som: 'esmagar' },
    { em: 2.2, tipo: 'queda', peso: 1.4 },
  ],
};
