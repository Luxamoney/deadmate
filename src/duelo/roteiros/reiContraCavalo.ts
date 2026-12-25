import type { Roteiro } from '../roteiro';
import { VITORIA } from './posesDoRei';
import { torreContraCavalo } from './torreContraCavalo';

/** O rei deixa a carga passar com um passo, segura o machado de joelhos com a lâmina e levanta cortando. */
export const reiContraCavalo: Roteiro = {
  ...torreContraCavalo,
  abertura: 1.86,

  atacante: { quem: 'soberano', quadros: [
    { em: 0, pose: { ...VITORIA, raiz: [0, 0, 0] } },
    // Não se mexe até o último instante.
    { em: 0.5, pose: { cabeca: [-12, 10, 0] } },
    { em: 0.62, pose: { quadril: [0, -0.2, 0], maoD: [-0.32, 1.16, 0.26], lamina: [-0.5, -0.5, 0.7], face: [1, 0, 0], tronco: [6, -10, 0], cabeca: [-18, 18, 0], peD: [-0.34, 0.1, -0.12] } },
    { em: 0.84, ritmo: 'freio', pose: { raiz: [-1.0, 0, 0.06], quadril: [0, -0.24, 0], bacia: [4, 24, 0], tronco: [6, 10, 8], cabeca: [-20, 6, 0], maoD: [-0.4, 1.12, 0.2], lamina: [-0.7, -0.3, 0.64], peD: [-0.2, 0, -0.24], giroPeD: [0, -30, 0], peE: [0.12, 0, 0.28], giroPeE: [0, 0, 0] } },
    { em: 1.12, pose: { raiz: [-0.96, 0, 0.2], maoD: [-0.36, 1.4, 0.3], lamina: [0.3, 0.5, 0.8], tronco: [0, 0, 0], cabeca: [-28, 10, 0] } },
    // Um joelho no chão e a lâmina atravessada acima da coroa.
    { em: 1.32, ritmo: 'freio', pose: { raiz: [-0.9, 0, 0.36], quadril: [0, -0.5, -0.04], bacia: [6, 10, 0], tronco: [4, 4, 0], cabeca: [-24, 6, 0], maoD: [-0.36, 1.56, 0.34], lamina: [0.93, 0.3, 0.16], face: [0, -0.4, 0.9], peE: [0.08, 0, 0.36], peD: [-0.04, -0.06, -0.5], giroPeD: [58, -8, 0] } },
    { em: 1.44, ritmo: 'freio', pose: { quadril: [0, -0.56, -0.06], maoD: [-0.36, 1.46, 0.3] } },
    // Recolhe por baixo.
    { em: 1.7, pose: { raiz: [-0.72, 0, 0.62], quadril: [0, -0.34, -0.04], maoD: [-0.44, 1.06, -0.06], lamina: [-0.5, -0.36, -0.78], face: [0.4, 0.9, 0], tronco: [14, -44, 0], bacia: [6, -34, 0], cabeca: [-26, 70, 0], peE: [0.06, 0, 0.42], peD: [-0.12, 0, -0.36], giroPeD: [0, -40, 0] } },
    // Do chão ao céu.
    { em: 1.92, ritmo: 'golpe', pose: { raiz: [-0.56, 0, 1.0], quadril: [0, -0.02, 0.16], maoD: [-0.06, 1.68, 0.48], lamina: [0.14, 0.5, 0.86], tronco: [-4, 14, 0], bacia: [0, -4, 0], cabeca: [-20, 0, 0], giroPeD: [24, -40, 0] } },
    { em: 2.08, ritmo: 'freio', pose: { maoD: [0.16, 1.9, 0.26], lamina: [0.5, 0.86, -0.1], tronco: [-10, 34, 0], cabeca: [-8, -28, 0] } },
    { em: 2.32, pose: { quadril: [0, -0.06, 0.08] } },
    { em: 2.74, pose: { ...VITORIA, raiz: [-0.6, 0, 0.62] } },
  ] },

  acontecimentos: [
    ...torreContraCavalo.acontecimentos.filter((a) => a.em < 1.36),
    { em: 1.36, tipo: 'choque', quem: 'vitima', som: 'machado' },
    { em: 1.8, tipo: 'vento' },
    { em: 1.92, tipo: 'golpe', pausa: 0.22 },
    { em: 2.44, tipo: 'queda', peso: 2 },
  ],
};
