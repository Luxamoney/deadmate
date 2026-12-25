import type { Roteiro } from '../roteiro';

/** A torre escapa das patas e devolve uma martelada no machado, mas o segundo golpe vem com o peso do cavalo. */
export const cavaloContraTorre: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.7,
  abertura: 1.84,
  direita: 'atacante',

  atacante: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0.35, 0, -2.2], galope: [0, 0.3, 0], tronco: [10, 0, 0] } },
    { em: 0.3, pose: { raiz: [0.35, 0, -1.5], galope: [0.55, 1, 0] } },
    {
      em: 0.68,
      ritmo: 'reto',
      pose: { raiz: [0.35, 0, 0.1], galope: [1.45, 0.9, 0], tronco: [14, -10, 0], pescoco: [8, 0, 0], mao: [-0.66, 2.05, -0.25], machado: [-0.3, 0.75, -0.6], fio: [0, 0.6, 0.8] },
    },
    {
      em: 0.9,
      ritmo: 'freio',
      pose: {
        raiz: [0.35, 0, 0.42], galope: [1.7, 0, 0], corpo: [-42, 0, 0], maos: [-72, 78, 14], pernas: [-6, 10, 6], pescoco: [18, 0, 0], cabeca: [14, 0, 0], rabo: [30, 10, 0], tronco: [30, -8, 0],
      },
    },
    // As patas batem no chão, onde a torre estava.
    { em: 1.06, ritmo: 'golpe', pose: { raiz: [0.35, 0, 0.52], corpo: [6, 0, 0], maos: [-10, 6, 6], pernas: [8, 6, 4], pescoco: [10, -8, 0], tronco: [20, -8, 0] } },
    // Machado contra martelo.
    { em: 1.24, pose: { corpo: [0, 0, 0], maos: [-6, 10, 4], tronco: [6, -18, 0], mao: [-0.6, 2.36, -0.16], machado: [-0.3, 0.7, -0.6], fio: [0, 0.7, 0.72] } },
    {
      em: 1.42,
      ritmo: 'golpe',
      pose: { corpo: [2, 0, 0], tronco: [24, 4, 0], mao: [-0.46, 2.0, 0.54], machado: [0.05, 0.2, 0.97], fio: [0, -0.97, 0.2] },
    },
    { em: 1.54, ritmo: 'freio', pose: { mao: [-0.6, 2.2, 0.3], machado: [-0.3, 0.7, 0.6], tronco: [14, -6, 0] } },
    // Empina de novo e cai com tudo.
    {
      em: 1.76,
      pose: { raiz: [0.35, 0, 0.5], corpo: [-44, 0, 0], maos: [-66, 84, 14], pescoco: [18, 0, 0], tronco: [22, -22, 0], elmo: [-6, 0, 0], mao: [-0.5, 2.52, -0.12], machado: [-0.1, 0.72, -0.7], fio: [0, 0.7, 0.72] },
    },
    {
      em: 1.98,
      ritmo: 'golpe',
      pose: {
        raiz: [0.35, 0, 0.82], corpo: [6, 0, 0], maos: [-14, 6, 6], pernas: [8, 6, 4], pescoco: [10, 12, 0], cabeca: [0, 0, 0], rabo: [10, 0, 0], tronco: [32, 8, 6], elmo: [-20, 0, 0],
        mao: [-0.62, 1.98, 0.52], machado: [-0.12, -0.1, 0.98], fio: [0, -0.98, -0.1],
      },
    },
    { em: 2.14, ritmo: 'freio', pose: { corpo: [9, 0, 0], maos: [-8, 10, 4], mao: [-0.5, 1.66, 0.38], machado: [0.1, -0.7, 0.7], fio: [0, -0.7, -0.7], tronco: [36, 14, 6] } },
    { em: 2.36, pose: { corpo: [0, 0, 0], maos: [0, 0, 0], pernas: [0, 0, 0] } },
    {
      em: 2.74,
      pose: {
        pescoco: [-10, 0, 0], cabeca: [16, 0, 0], maos: [-30, 60, -30], tronco: [-4, 0, 0], elmo: [-26, 0, 0], mao: [-0.62, 2.5, 0.02], machado: [-0.12, 0.98, 0.1], fio: [0, -0.1, 0.99],
      },
    },
  ] },

  vitima: { quem: 'pesado', quadros: [
    { em: 0, pose: {} },
    { em: 0.4, pose: { quadril: [0, -0.24, 0], peE: [0.08, 0, 0.36], peD: [-0.14, 0, -0.36] } },
    // Salta para o lado das patas.
    { em: 0.66, pose: { quadril: [0, -0.42, -0.06], tronco: [12, -10, 0], cabeca: [-22, 22, 0], maoD: [-0.36, 0.98, -0.02], lamina: [-0.34, -0.42, -0.84], face: [0, 1, 0], pega: [1, 0.34, 0], peE: [0.34, 0.12, 0.2] } },
    { em: 0.92, ritmo: 'freio', pose: { raiz: [0.62, 0, -0.24], quadril: [0, -0.44, -0.04], bacia: [6, -34, 0], tronco: [10, -16, -14], cabeca: [-20, 30, 6], peE: [0.2, 0, 0.26], peD: [-0.12, 0, -0.34] } },
    {
      em: 1.28,
      pose: { maoD: [-0.46, 1.5, 0], lamina: [-0.7, 0.4, -0.55], face: [0.4, 0.9, 0], pega: [1, 0.36, 0], tronco: [4, -34, 0], bacia: [2, -30, 0], cabeca: [-16, 56, 0], quadril: [0, -0.24, -0.04] },
    },
    { em: 1.42, ritmo: 'golpe', pose: { maoD: [-0.14, 1.86, 0.5], lamina: [-0.1, 0.56, 0.82], tronco: [2, 8, 0], bacia: [2, -8, 0], cabeca: [-20, 4, 0], quadril: [0, -0.1, 0.1] } },
    // O choque a desequilibra.
    {
      em: 1.66,
      ritmo: 'freio',
      pose: { raiz: [0.5, 0, -0.4], maoD: [-0.56, 1.6, 0.06], lamina: [-0.84, 0.5, -0.1], pega: [0, 0.4, 0], maoE: [0.56, 1.5, 0.2], tronco: [-14, -14, 0], quadril: [0, -0.22, -0.14], cabeca: [-10, 20, 0] },
    },
    { em: 1.96, pose: { tronco: [-10, -4, 0], cabeca: [-26, 10, 0], maoE: [0.3, 1.8, 0.36], maoD: [-0.56, 1.5, 0.14] } },
    // O machado a joga de costas.
    {
      em: 2.12,
      ritmo: 'freio',
      pose: {
        raiz: [0.4, 0, -0.46], quadril: [0, -0.34, -0.2], bacia: [-26, 0, 0], tronco: [-22, 14, -6], cabeca: [-20, 10, 0], maoE: [0.6, 1.5, 0], maoD: [-0.74, 1.4, -0.1], lamina: [-0.9, 0.3, 0.1],
        peE: [0.08, 0, 0.44], giroPeE: [-18, 0, 0], peD: [-0.12, 0, 0], giroPeD: [0, -10, 0],
      },
    },
    {
      em: 2.4,
      ritmo: 'golpe',
      pose: {
        raiz: [0.36, 0, -0.5], quadril: [0, -1.0, -0.3], bacia: [-84, 6, 0], tronco: [4, 4, 0], cabeca: [14, 24, 0], maoD: [-0.74, 0.2, -0.6], lamina: [-0.8, -0.04, 0.4], face: [0, 1, 0],
        maoE: [0.68, 0.18, -0.6], peE: [0.1, -0.12, 0.66], giroPeE: [-70, 10, 0], peD: [-0.04, -0.06, 0.44], giroPeD: [-48, -14, 0],
      },
    },
    { em: 2.5, ritmo: 'freio', pose: { quadril: [0, -0.95, -0.3], cabeca: [22, 28, 0] } },
    { em: 2.62, pose: { quadril: [0, -1.0, -0.3], cabeca: [10, 34, 0], peD: [-0.06, -0.1, 0.54] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'casco', quem: 'atacante' },
    { em: 0.32, tipo: 'casco', quem: 'atacante' },
    { em: 0.48, tipo: 'casco', quem: 'atacante' },
    { em: 0.58, tipo: 'casco', quem: 'atacante' },
    { em: 0.72, tipo: 'casco', quem: 'atacante' },
    { em: 0.8, tipo: 'relincho' },
    { em: 0.84, tipo: 'vento' },
    { em: 1.06, tipo: 'casco', quem: 'atacante' },
    { em: 1.06, tipo: 'queda', quem: 'atacante', peso: 0.9 },
    { em: 1.32, tipo: 'vento' },
    { em: 1.42, tipo: 'choque', quem: 'atacante', ponto: 0.9, som: 'martelo' },
    { em: 1.86, tipo: 'vento' },
    { em: 1.98, tipo: 'golpe', pausa: 0.17 },
    { em: 2.02, tipo: 'casco', quem: 'atacante' },
    { em: 2.4, tipo: 'queda', peso: 1.7 },
  ],
};
