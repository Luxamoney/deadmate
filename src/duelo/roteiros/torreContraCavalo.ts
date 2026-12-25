import type { Roteiro } from '../roteiro';

/** A torre salta para o lado da carga, passa por baixo do machado e derruba cavalo e cavaleiro. */
export const torreContraCavalo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.8,
  abertura: 1.82,
  direita: 'vitima',

  atacante: { quem: 'pesado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.2] } },
    { em: 0.34, pose: { raiz: [0, 0, 0], quadril: [0, -0.24, 0], peE: [0.08, 0, 0.36], peD: [-0.14, 0, -0.36] } },
    // Espera até o último instante e sai da frente das patas.
    { em: 0.58, pose: { quadril: [0, -0.4, -0.06], tronco: [12, -10, 0], cabeca: [-22, 22, 0], maoD: [-0.36, 0.98, -0.02], lamina: [-0.34, -0.42, -0.84], face: [0, 1, 0], pega: [1, 0.34, 0], peD: [-0.36, 0.12, -0.2] } },
    { em: 0.82, ritmo: 'freio', pose: { raiz: [-1.0, 0, 0.06], quadril: [0, -0.46, 0], bacia: [6, 20, 0], tronco: [12, -14, 16], cabeca: [-22, 18, -8], peD: [-0.26, 0, -0.24], peE: [0.14, 0, 0.26] } },
    { em: 1.14, pose: { raiz: [-0.96, 0, 0.2], quadril: [0, -0.26, 0], tronco: [2, -14, 0], cabeca: [-24, 14, 0] } },
    // Mergulha sob o machado.
    { em: 1.34, ritmo: 'freio', pose: { raiz: [-0.88, 0, 0.42], quadril: [0, -0.68, -0.04], bacia: [24, 12, 0], tronco: [38, -10, 6], cabeca: [-34, 12, 0], maoD: [-0.46, 0.86, 0.06], peE: [0.1, 0, 0.42], peD: [-0.16, 0, -0.46] } },
    { em: 1.5, pose: { raiz: [-0.8, 0, 0.56], quadril: [0, -0.62, 0] } },
    // Recolhe o martelo por baixo.
    {
      em: 1.72,
      pose: {
        raiz: [-0.7, 0, 0.74], maoD: [-0.5, 1.12, -0.16], lamina: [-0.62, -0.1, -0.78], face: [0.2, 1, 0], pega: [1, 0.34, 0], tronco: [16, -44, 0], bacia: [6, -36, 0],
        cabeca: [-24, 70, 0], quadril: [0, -0.34, -0.06], peE: [0.08, 0, 0.42], peD: [-0.14, 0, -0.4],
      },
    },
    // Martelada que sobe até o cavaleiro.
    {
      em: 1.92,
      ritmo: 'golpe',
      pose: {
        raiz: [-0.52, 0, 1.2], maoD: [-0.06, 1.8, 0.5], lamina: [0.12, 0.46, 0.88], face: [-0.3, 0.9, -0.4], tronco: [-2, 16, 0], bacia: [2, -4, 0], cabeca: [-22, 0, 0],
        quadril: [0, -0.06, 0.16], giroPeD: [22, -40, 0],
      },
    },
    { em: 2.1, ritmo: 'freio', pose: { maoD: [0.26, 1.96, 0.3], lamina: [0.74, 0.62, 0.1], tronco: [-6, 40, 0], bacia: [0, 12, 0], cabeca: [-10, -34, 0], pega: [1, 0.3, 0] } },
    { em: 2.32, pose: { quadril: [0, -0.12, 0.08] } },
    {
      em: 2.74,
      pose: {
        raiz: [-0.5, 0, 0.8], maoD: [-0.24, 1.36, 0.3], lamina: [-0.34, 0.6, -0.72], face: [1, 0, 0], tronco: [-4, -2, 0], bacia: [0, -10, 0], cabeca: [4, 10, 0], quadril: [0, -0.06, 0.04],
        pega: [1, 0.36, 0], giroPeD: [0, -30, 0],
      },
    },
  ] },

  vitima: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -1.7], galope: [0, 0.4, 0] } },
    { em: 0.5, ritmo: 'reto', pose: { raiz: [0, 0, -0.3], galope: [1.15, 1, 0], mao: [-0.66, 2.0, -0.2], machado: [-0.3, 0.8, -0.5], fio: [0, 0.5, 0.85] } },
    { em: 0.76, ritmo: 'freio', pose: { raiz: [0, 0, 0.12], galope: [1.6, 0, 0], corpo: [-40, 0, 0], maos: [-70, 80, 14], pernas: [-6, 10, 6], pescoco: [18, 0, 0], tronco: [26, 0, 0], rabo: [30, 10, 0] } },
    // As patas batem no chão, onde a torre estava.
    { em: 0.96, ritmo: 'golpe', pose: { raiz: [0, 0, 0.26], corpo: [6, 0, 0], maos: [-10, 6, 6], pernas: [8, 6, 4], pescoco: [10, 12, 0], tronco: [22, 0, 0] } },
    { em: 1.18, pose: { corpo: [0, 0, 0], tronco: [6, -16, 0], pescoco: [4, 16, 0], mao: [-0.62, 2.3, -0.1], machado: [-0.5, 0.7, -0.5], fio: [0.3, 0.5, 0.8] } },
    // Varre para o outro lado, alto demais.
    { em: 1.36, ritmo: 'golpe', pose: { tronco: [20, 26, 10], mao: [-0.06, 1.98, 0.56], machado: [0.5, 0.0, 0.86], fio: [0.86, -0.1, -0.5] } },
    { em: 1.5, ritmo: 'freio', pose: { tronco: [14, 40, 8], mao: [0.22, 2.02, 0.42], machado: [0.94, 0.2, 0.26], fio: [0.26, 0, -0.96] } },
    { em: 1.9, pose: { corpo: [-6, 0, 0], tronco: [4, -10, 0], maos: [-20, 40, 14], mao: [-0.68, 2.2, 0], machado: [-0.4, 0.8, -0.3] } },
    // A martelada arranca o cavaleiro para o lado; o cavalo vai junto.
    {
      em: 2.08,
      ritmo: 'freio',
      pose: {
        corpo: [-24, 0, 14], raiz: [-0.06, 0, 0.02], maos: [-60, 70, 20], pernas: [-4, 8, 6], pescoco: [-14, -10, 0], tronco: [-22, -14, 30], elmo: [-20, 0, 26], rabo: [40, 20, 0],
        mao: [-0.9, 1.7, -0.1], machado: [-0.8, 0.2, -0.4],
      },
    },
    {
      em: 2.44,
      ritmo: 'golpe',
      pose: {
        corpo: [4, 0, 82], raiz: [-0.6, -1.0, -0.2], maos: [-34, 30, 14], pernas: [16, 14, -12], pescoco: [6, 0, 0], tronco: [10, 0, 12], elmo: [10, 0, 14],
        mao: [-0.5, 1.9, 0.5], machado: [0.1, 0.2, 0.95],
      },
    },
    { em: 2.53, ritmo: 'freio', pose: { raiz: [-0.6, -0.96, -0.2], pescoco: [-4, 0, 0] } },
    { em: 2.65, pose: { raiz: [-0.6, -1.0, -0.2], maos: [-24, 24, 8] } },
  ] },

  acontecimentos: [
    { em: 0.14, tipo: 'casco', quem: 'vitima' },
    { em: 0.26, tipo: 'casco', quem: 'vitima' },
    { em: 0.42, tipo: 'casco', quem: 'vitima' },
    { em: 0.54, tipo: 'casco', quem: 'vitima' },
    { em: 0.64, tipo: 'relincho' },
    { em: 0.72, tipo: 'vento' },
    { em: 0.96, tipo: 'casco', quem: 'vitima' },
    { em: 0.96, tipo: 'queda', quem: 'vitima', peso: 0.9 },
    { em: 1.3, tipo: 'vento' },
    { em: 1.8, tipo: 'vento' },
    { em: 1.92, tipo: 'golpe', pausa: 0.17, som: 'esmagar' },
    { em: 2.44, tipo: 'queda', peso: 2 },
  ],
};
