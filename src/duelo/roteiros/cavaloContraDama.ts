import type { Acontecimento, Roteiro } from '../roteiro';
import { cavaloContraTorre } from './cavaloContraTorre';
import { DE_COSTAS } from './quedas';

/** A dama gira para fora das patas e apara o machado com as duas espadas, mas o segundo golpe vem com o peso do cavalo. */
export const cavaloContraDama: Roteiro = {
  ...cavaloContraTorre,
  duracao: 3.4,

  vitima: { quem: 'duelista', quadros: [
    { em: 0, pose: {} },
    { em: 0.4, pose: { quadril: [0, -0.34, 0], cabeca: [-14, 30, 0], maoE: [0.5, 1.3, 0.3], laminaE: [0.5, 0.2, 0.84] } },
    { em: 0.64, pose: { quadril: [0, -0.42, -0.04], tronco: [12, -14, 0] } },
    // Gira para o lado das patas.
    { em: 0.8, ritmo: 'reto', pose: { raiz: [0.4, 0.06, -0.14], rodar: [0, 200, 0], quadril: [0, -0.2, 0], maoD: [-0.64, 1.34, 0.1], lamina: [-0.9, 0.1, 0.3], maoE: [0.64, 1.34, 0.1], laminaE: [0.9, 0.1, 0.3], peE: [0.06, 0.06, 0.2], peD: [-0.1, 0.06, -0.2] } },
    { em: 0.96, ritmo: 'freio', pose: { raiz: [0.62, 0, -0.22], rodar: [0, 360, 0], quadril: [0, -0.42, 0], bacia: [4, -30, 0], tronco: [10, -6, 0], cabeca: [-20, 30, 0], peE: [0.12, 0, 0.34], peD: [-0.2, 0, -0.36] } },
    { em: 1.26, pose: { quadril: [0, -0.3, 0], maoD: [-0.4, 1.3, 0.2], lamina: [0.1, 0.5, 0.86], maoE: [0.4, 1.3, 0.2], laminaE: [-0.1, 0.5, 0.86] } },
    // As duas lâminas contra o machado.
    { em: 1.42, ritmo: 'golpe', pose: { maoD: [-0.16, 1.76, 0.44], lamina: [0.45, 0.72, 0.52], face: [0.5, -0.4, 0.7], maoE: [0.14, 1.74, 0.48], laminaE: [-0.5, 0.72, 0.5], faceE: [-0.5, -0.4, 0.7], tronco: [-4, 4, 0], bacia: [2, -14, 0], cabeca: [-22, 8, 0], quadril: [0, -0.16, 0.04] } },
    // O peso a desequilibra.
    { em: 1.66, ritmo: 'freio', pose: { raiz: [0.5, 0, -0.38], quadril: [0, -0.34, -0.14], tronco: [-14, -8, 0], cabeca: [-14, 14, 0], maoD: [-0.62, 1.4, 0.06], lamina: [-0.8, 0.3, 0.3], maoE: [0.62, 1.44, 0.1], laminaE: [0.8, 0.4, 0.3], peD: [-0.12, 0, -0.44] } },
    { em: 1.96, pose: { tronco: [-10, -4, 0], cabeca: [-28, 10, 0], maoE: [0.4, 1.66, 0.3], maoD: [-0.5, 1.56, 0.2] } },
    // Arrancada do chão, vira no ar.
    { em: 2.08, ritmo: 'freio', pose: { raiz: [0.42, 0.24, -0.6], rodar: [-40, 20, 0], quadril: [0, -0.06, -0.1], bacia: [10, 0, 0], tronco: [30, 10, 0], cabeca: [34, 0, 0], maoE: [0.6, 1.5, 0.5], laminaE: [0.5, 0.2, 0.8], maoD: [-0.6, 1.5, 0.46], lamina: [-0.5, 0.2, 0.8], peE: [0.08, 0.1, 0.46], giroPeE: [20, 0, 0], peD: [-0.12, 0.06, 0.34], giroPeD: [30, -10, 0] } },
    { em: 2.24, ritmo: 'reto', pose: { raiz: [0.44, 0.52, -0.82], rodar: [-190, 60, 0], tronco: [-10, 14, 0], cabeca: [-20, 0, 0], maoE: [0.76, 1.6, 0], maoD: [-0.76, 1.5, 0], peE: [0.12, 0.1, 0.24], peD: [-0.16, 0.2, -0.2] } },
    { em: 2.42, ritmo: 'reto', pose: { ...DE_COSTAS, raiz: [0.46, 0.02, -1.06], rodar: [-360, 80, 0], quadril: [0, -1.0, -0.05], laminaE: [0.8, -0.04, 0.5], faceE: [0, 1, 0] } },
    // Quica e se arrasta.
    { em: 2.52, ritmo: 'freio', pose: { raiz: [0.46, 0.13, -1.18], bacia: [-74, -8, 14], cabeca: [30, -20, 0], maoE: [0.7, 0.5, -0.2], maoD: [-0.7, 0.4, -0.3] } },
    { em: 2.64, ritmo: 'golpe', pose: { ...DE_COSTAS, raiz: [0.46, 0, -1.28], bacia: [-84, -8, 6] } },
    { em: 2.84, ritmo: 'freio', pose: { raiz: [0.46, 0, -1.36], cabeca: [8, -44, 0] } },
  ], soltas: [
    { em: 2.0, oque: 'direita', impulso: [-0.8, 2.6, -0.1], voltas: 2, rumo: 150, cravar: true },
    { em: 2.04, oque: 'esquerda', impulso: [0.7, 1.9, -0.6], voltas: 2, rumo: 80 },
    { em: 2.02, oque: 'coroa', impulso: [-0.3, 2.3, -0.2], voltas: 3, rumo: 30 },
  ] },
  recuo: 0.7,

  acontecimentos: [
    ...cavaloContraTorre.acontecimentos
      .filter((a) => a.tipo !== 'queda' || a.quem)
      .map((a): Acontecimento => (a.tipo === 'choque' ? { em: a.em, tipo: 'choque', quem: 'atacante', som: 'machado' } : a.tipo === 'golpe' ? { ...a, pausa: 0.32 } : a)),
    { em: 2.12, tipo: 'jorro', quantas: 90 },
    { em: 2.42, tipo: 'queda', peso: 1.4 },
    { em: 2.64, tipo: 'queda', peso: 0.7 },
  ],
};
