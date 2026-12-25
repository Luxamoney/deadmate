import type { Roteiro } from '../roteiro';

/** Carga, patas no escudo e o machado descendo junto com o cavalo. */
export const cavaloContraPeao: Roteiro = {
  duracao: 3,
  inicioRapido: 0.95,
  distancia: 2.5,
  abertura: 1.5,
  direita: 'atacante',

  atacante: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0.4, 0, -2.4], galope: [0, 0.3, 0], tronco: [10, 0, 0] } },
    { em: 0.3, pose: { raiz: [0.4, 0, -1.7], galope: [0.55, 1, 0] } },
    // Prepara o machado para trás enquanto galopa.
    {
      em: 0.8,
      ritmo: 'reto',
      pose: {
        raiz: [0.4, 0, 0.1], galope: [1.75, 0.9, 0], tronco: [14, -14, 0], pescoco: [8, 0, 0],
        mao: [-0.66, 2.05, -0.25], machado: [-0.3, 0.75, -0.6], fio: [0, 0.6, 0.8],
      },
    },
    // Empina.
    {
      em: 1.06,
      ritmo: 'freio',
      pose: {
        raiz: [0.4, 0, 0.55], galope: [2, 0, 0], corpo: [-42, 0, 0], maos: [-72, 78, 14], pernas: [-6, 10, 6], pescoco: [18, 0, 0], cabeca: [14, 0, 0],
        rabo: [30, 10, 0], tronco: [30, -8, 0],
      },
    },
    // As patas batem no escudo.
    { em: 1.18, ritmo: 'golpe', pose: { maos: [-88, 22, -16], corpo: [-40, 0, 0] } },
    {
      em: 1.46,
      pose: {
        corpo: [-46, 0, 0], maos: [-64, 84, 12], tronco: [22, -20, 0], elmo: [-6, 0, 0],
        mao: [-0.5, 2.52, -0.12], machado: [-0.1, 0.72, -0.7], fio: [0, 0.7, 0.72],
      },
    },
    // O cavalo cai para a frente e o machado vem junto.
    {
      em: 1.7,
      ritmo: 'golpe',
      pose: {
        raiz: [0.4, 0, 0.78], corpo: [6, 0, 0], maos: [-14, 6, 6], pernas: [8, 6, 4], pescoco: [10, 12, 0], cabeca: [0, 0, 0],
        rabo: [10, 0, 0], tronco: [34, 8, 6], elmo: [-20, 0, 0], mao: [-0.62, 1.84, 0.5], machado: [-0.12, -0.32, 0.94], fio: [0, -0.94, -0.32],
      },
    },
    {
      em: 1.86,
      ritmo: 'freio',
      pose: { corpo: [9, 0, 0], maos: [-8, 10, 4], mao: [-0.5, 1.62, 0.36], machado: [0.1, -0.7, 0.7], fio: [0, -0.7, -0.7], tronco: [36, 14, 6] },
    },
    { em: 2.2, pose: { corpo: [0, 0, 0], maos: [0, 0, 0], pernas: [0, 0, 0] } },
    // Ergue o machado.
    {
      em: 2.62,
      pose: {
        pescoco: [-10, 0, 0], cabeca: [16, 0, 0], maos: [-30, 60, -30], tronco: [-4, 0, 0], elmo: [-26, 0, 0],
        mao: [-0.62, 2.5, 0.02], machado: [-0.12, 0.98, 0.1], fio: [0, -0.1, 0.99],
      },
    },
  ] },

  vitima: { quem: 'guerreiro', quadros: [
    { em: 0, pose: {} },
    { em: 0.5, pose: { quadril: [0, -0.16, -0.04], cabeca: [-8, 26, 0] } },
    // Ergue o escudo.
    {
      em: 1.0,
      pose: {
        maoE: [0.04, 1.72, 0.44], escudo: [-0.05, 0.42, 0.9], maoD: [-0.54, 1.3, -0.1], quadril: [0, -0.24, -0.06],
        tronco: [-6, -10, 0], cabeca: [-22, 24, 0], peD: [-0.1, 0, -0.42],
      },
    },
    {
      em: 1.3,
      ritmo: 'freio',
      pose: {
        raiz: [0, 0, -0.34], maoE: [0.3, 1.36, 0.22], escudo: [0.55, 0.5, 0.65], quadril: [0, -0.36, -0.2], tronco: [-20, 4, 0],
        maoD: [-0.7, 1.2, -0.2], lamina: [-0.6, 0.3, 0.7],
      },
    },
    { em: 1.62, pose: { tronco: [-14, 0, 0], maoE: [0.2, 1.6, 0.34], cabeca: [-28, 14, 0], quadril: [0, -0.34, -0.14] } },
    // O machado o derruba.
    {
      em: 1.84,
      ritmo: 'freio',
      pose: {
        quadril: [0, -0.62, -0.1], bacia: [18, 4, 0], tronco: [30, -14, 8], cabeca: [30, 0, 8], maoE: [0.6, 0.9, 0.1], escudo: [0.9, 0.3, 0.2],
        maoD: [-0.6, 0.8, 0.2], lamina: [-0.6, -0.5, 0.6], peE: [0, -0.08, -0.4], giroPeE: [60, 0, 0], peD: [0, -0.08, -0.56], giroPeD: [62, -8, 0],
      },
    },
    {
      em: 2.08,
      ritmo: 'golpe',
      pose: {
        quadril: [0.02, -1.0, -0.36], bacia: [84, 6, 0], tronco: [2, 6, 0], cabeca: [-6, 34, 0],
        maoD: [-0.62, 0.16, 0.22], lamina: [-0.55, -0.02, 0.8], face: [0, 1, 0], maoE: [0.6, 0.22, 0.02], escudo: [0.5, 0.86, 0],
        peE: [0.06, -0.12, -1.2], giroPeE: [74, 10, 0], peD: [-0.06, -0.12, -1.26], giroPeD: [74, -14, 0],
      },
    },
    { em: 2.18, ritmo: 'freio', pose: { quadril: [0.02, -0.97, -0.36] } },
    { em: 2.3, pose: { quadril: [0.02, -1.0, -0.36] } },
  ] },

  acontecimentos: [
    { em: 0.24, tipo: 'casco', quem: 'atacante' },
    { em: 0.36, tipo: 'casco', quem: 'atacante' },
    { em: 0.56, tipo: 'casco', quem: 'atacante' },
    { em: 0.66, tipo: 'casco', quem: 'atacante' },
    { em: 0.82, tipo: 'casco', quem: 'atacante' },
    { em: 0.96, tipo: 'relincho' },
    { em: 1.18, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.56, tipo: 'vento' },
    { em: 1.7, tipo: 'golpe', pausa: 0.16 },
    { em: 1.74, tipo: 'casco', quem: 'atacante' },
    { em: 2.08, tipo: 'queda' },
  ],
};
