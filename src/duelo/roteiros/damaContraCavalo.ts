import type { Roteiro } from '../roteiro';
import { torreContraCavalo } from './torreContraCavalo';

/** A dama rodopia para fora da carga, some por baixo do machado e salta sobre o cavaleiro com as duas espadas. */
export const damaContraCavalo: Roteiro = {
  ...torreContraCavalo,

  atacante: { quem: 'duelista', quadros: [
    { em: 0, pose: { raiz: [0, 0, 0] } },
    { em: 0.42, pose: { quadril: [0, -0.34, 0], cabeca: [-16, 30, 0], maoD: [-0.56, 1.1, 0.1], lamina: [-0.5, -0.2, 0.84], maoE: [0.5, 1.3, 0.3], laminaE: [0.5, 0.2, 0.84] } },
    { em: 0.56, pose: { quadril: [0, -0.44, -0.04], tronco: [12, 14, 0] } },
    // Sai da frente das patas girando.
    { em: 0.7, ritmo: 'reto', pose: { raiz: [-0.6, 0.06, 0.02], rodar: [0, -200, 0], quadril: [0, -0.2, 0], maoD: [-0.64, 1.34, 0.1], lamina: [-0.9, 0.1, 0.3], maoE: [0.64, 1.34, 0.1], laminaE: [0.9, 0.1, 0.3], peE: [0.06, 0.06, 0.2], peD: [-0.1, 0.06, -0.2] } },
    { em: 0.86, ritmo: 'freio', pose: { raiz: [-0.96, 0, 0.06], rodar: [0, -360, 0], quadril: [0, -0.46, 0], bacia: [4, 6, 0], tronco: [10, -6, 0], cabeca: [-22, 16, 0], peE: [0.14, 0, 0.36], peD: [-0.24, 0, -0.36] } },
    { em: 1.14, pose: { raiz: [-0.94, 0, 0.16], quadril: [0, -0.3, 0], maoD: [-0.5, 1.2, 0.1], lamina: [-0.3, -0.1, 0.95], maoE: [0.4, 1.4, 0.36], laminaE: [0.1, 0.4, 0.9] } },
    // Abre as pernas até o chão; o machado passa por cima.
    { em: 1.32, ritmo: 'freio', pose: { raiz: [-0.9, 0, 0.3], quadril: [0, -0.74, -0.02], bacia: [16, 8, 0], tronco: [34, 0, 0], cabeca: [-38, 10, 0], peE: [0.1, 0, 0.66], peD: [-0.2, 0, -0.6], maoD: [-0.7, 0.72, -0.2], lamina: [-0.7, 0.1, -0.7], maoE: [0.6, 0.7, 0.3], laminaE: [0.8, 0.1, 0.5] } },
    { em: 1.52, pose: { quadril: [0, -0.62, 0], maoD: [-0.46, 0.9, -0.24], lamina: [-0.3, -0.3, -0.9], maoE: [0.46, 0.9, -0.2], laminaE: [0.3, -0.3, -0.9], tronco: [30, 0, 0], peE: [0.08, 0, 0.36], peD: [-0.12, 0, -0.36] } },
    // Salto.
    { em: 1.74, ritmo: 'freio', pose: { raiz: [-0.76, 0.76, 0.8], quadril: [0, -0.02, 0], bacia: [0, 14, 0], tronco: [-18, 0, 0], cabeca: [4, 8, 0], maoD: [-0.32, 2.02, -0.04], lamina: [-0.2, 0.6, -0.76], face: [1, 0, 0], maoE: [0.32, 2.02, 0], laminaE: [0.2, 0.6, -0.76], faceE: [-1, 0, 0], peE: [0.04, 0.42, 0.34], giroPeE: [20, 0, 0], peD: [-0.06, 0.24, -0.5], giroPeD: [50, -10, 0] } },
    { em: 1.92, ritmo: 'golpe', pose: { raiz: [-0.62, 0.72, 1.24], bacia: [10, 22, 0], tronco: [22, 0, 0], cabeca: [-14, 0, 0], maoD: [-0.02, 1.52, 0.54], lamina: [0.36, 0.0, 0.93], maoE: [0.2, 1.52, 0.5], laminaE: [0.2, 0.06, 0.97] } },
    // Cai agachada.
    { em: 2.16, ritmo: 'golpe', pose: { raiz: [-0.8, 0, 0.7], quadril: [0, -0.52, 0], tronco: [26, 0, 0], maoD: [-0.3, 0.8, 0.44], lamina: [-0.2, -0.3, 0.9], maoE: [0.5, 0.86, 0.36], laminaE: [0.6, -0.2, 0.8], peE: [0.1, 0, 0.36], giroPeE: [0, 0, 0], peD: [-0.14, 0, -0.38], giroPeD: [0, -36, 0] } },
    { em: 2.34, pose: { quadril: [0, -0.4, 0], raiz: [-0.8, 0, 0.56] } },
    // Uma espada no ombro, a outra solta: já acabou.
    {
      em: 2.74,
      pose: { maoD: [-0.52, 1.02, 0.12], lamina: [-0.42, -0.46, 0.78], face: [1, 0, 0], maoE: [0.32, 1.42, 0.28], laminaE: [0.3, 0.55, -0.78], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -22, 0], cabeca: [-6, 16, 0], quadril: [0, -0.07, 0.02], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0], giroPeE: [0, 0, 0] },
    },
  ] },

  acontecimentos: torreContraCavalo.acontecimentos.map((a) => (a.tipo === 'golpe' ? { em: a.em, tipo: 'golpe', pausa: 0.2 } : a)),
};
