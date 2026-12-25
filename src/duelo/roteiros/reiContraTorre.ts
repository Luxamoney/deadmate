import type { Roteiro } from '../roteiro';
import { damaContraTorre } from './damaContraTorre';
import { AO_LADO, VITORIA } from './posesDoRei';

/** O martelo racha o chão ao lado do rei; ele responde com um corte, uma pancada de pomo no elmo e a ponta por baixo da armadura. */
export const reiContraTorre: Roteiro = {
  ...damaContraTorre,
  distancia: 2.25,
  abertura: 1.62,

  atacante: { quem: 'soberano', quadros: [
    { em: 0, pose: { ...VITORIA, raiz: [0, 0, 0] } },
    { em: 0.36, pose: { quadril: [0, -0.12, 0], maoD: [-0.28, 1.2, 0.32], lamina: [-0.3, 0.2, 0.93], face: [1, 0, 0], cabeca: [-14, 14, 0], peD: [-0.24, 0.08, -0.14] } },
    // Um passo para o lado basta.
    { em: 0.6, ritmo: 'freio', pose: { raiz: [-0.66, 0, 0.06], quadril: [0, -0.22, 0], bacia: [4, 16, 0], tronco: [4, -20, 8], cabeca: [-8, 14, 0], peD: [-0.16, 0, -0.26], peE: [0.1, 0, 0.28], giroPeE: [0, 0, 0] } },
    { em: 0.76, pose: { ...AO_LADO, raiz: [-0.62, 0, 0.12], bacia: [4, -14, 0] } },
    { em: 0.92, ritmo: 'golpe', pose: { raiz: [-0.5, 0, 0.26], maoD: [-0.06, 1.3, 0.5], lamina: [0.3, 0.02, 0.95], tronco: [10, 16, 0], bacia: [4, 8, 0], cabeca: [-10, 0, 0], quadril: [0, -0.22, 0.1] } },
    // Pomo no elmo: a lâmina aponta para trás.
    { em: 1.06, ritmo: 'golpe', pose: { raiz: [-0.42, 0, 0.62], maoD: [-0.02, 1.52, 0.34], lamina: [-0.3, 0.3, -0.9], face: [0, 1, 0], pega: [1, 0.2, 0], tronco: [12, 26, 0], cabeca: [-10, -8, 0], quadril: [0, -0.12, 0.16] } },
    // Abaixa-se da varrida.
    { em: 1.2, ritmo: 'freio', pose: { raiz: [-0.42, 0, 0.24], quadril: [0, -0.62, -0.06], bacia: [18, 0, 0], tronco: [30, -10, 0], cabeca: [-34, 10, 0], maoD: [-0.42, 0.82, 0.1], lamina: [-0.3, 0.1, 0.95], face: [1, 0, 0], pega: [1, 0.17, 0], peE: [0.12, 0, 0.5], peD: [-0.18, 0, -0.5] } },
    { em: 1.5, pose: { raiz: [-0.26, 0, 0.2], quadril: [0, -0.52, -0.06], maoD: [-0.4, 0.98, -0.06], lamina: [0.12, 0.4, 0.91], tronco: [20, -28, 0], bacia: [10, -20, 0], cabeca: [-28, 46, 0] } },
    { em: 1.74, pose: { quadril: [0, -0.46, -0.08] } },
    // Sobe com o peso inteiro atrás da ponta.
    { em: 1.9, ritmo: 'golpe', pose: { raiz: [-0.16, 0, 0.36], quadril: [0, -0.06, 0.2], maoD: [-0.06, 1.44, 0.5], lamina: [0.1, 0.4, 0.91], tronco: [4, 12, 0], bacia: [2, 0, 0], cabeca: [-20, 0, 0], peE: [0.06, 0, 0.44], giroPeD: [28, -34, 0] } },
    { em: 2.06, ritmo: 'freio', pose: { maoD: [-0.06, 1.52, 0.46], lamina: [0.08, 0.5, 0.86] } },
    // Arranca a lâmina de lado.
    { em: 2.26, ritmo: 'freio', pose: { raiz: [-0.62, 0, 0], maoD: [-0.5, 1.3, 0.14], lamina: [-0.6, 0.1, 0.8], tronco: [4, -26, 0], bacia: [2, -12, 0], cabeca: [-2, 30, 0], quadril: [0, -0.18, 0], giroPeD: [0, -36, 0] } },
    { em: 2.72, pose: { ...VITORIA, raiz: [-0.62, 0, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.52, tipo: 'vento' },
    { em: 0.62, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'martelo' },
    { em: 0.84, tipo: 'vento' },
    { em: 0.92, tipo: 'choque', quem: 'atacante', ponto: 0.85, som: 'armadura' },
    { em: 1.06, tipo: 'choque', quem: 'atacante', ponto: -0.24, som: 'maca' },
    { em: 1.14, tipo: 'vento' },
    { em: 1.82, tipo: 'vento' },
    { em: 1.9, tipo: 'golpe', pausa: 0.24 },
    { em: 2.54, tipo: 'queda', peso: 1.8 },
  ],
};
