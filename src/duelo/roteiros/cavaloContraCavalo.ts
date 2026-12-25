import type { Roteiro } from '../roteiro';

/** Duas cargas de frente: os cavalos empinam, os machados se cruzam e um deles tomba. */
export const cavaloContraCavalo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.7,
  abertura: 1.65,
  direita: 'atacante',

  atacante: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0.3, 0, -2.2], galope: [0, 0.3, 0], tronco: [10, 0, 0] } },
    { em: 0.3, pose: { raiz: [0.3, 0, -1.5], galope: [0.55, 1, 0] } },
    {
      em: 0.66,
      ritmo: 'reto',
      pose: { raiz: [0.3, 0, -0.1], galope: [1.4, 0.9, 0], tronco: [12, -16, 0], mao: [-0.66, 2.2, -0.25], machado: [-0.3, 0.75, -0.6], fio: [0, 0.6, 0.8] },
    },
    // Empina e cruza o machado no alto.
    {
      em: 0.92,
      ritmo: 'golpe',
      pose: {
        raiz: [0.3, 0, 0.25], galope: [1.8, 0, 0], corpo: [-36, 0, 0], maos: [-76, 60, 16], pernas: [-6, 10, 6], pescoco: [16, 0, 0], rabo: [30, 10, 0],
        tronco: [30, 10, 0], mao: [-0.5, 2.24, 0.42], machado: [0.05, 0.42, 0.9], fio: [0, -0.9, 0.42],
      },
    },
    { em: 1.12, ritmo: 'freio', pose: { mao: [-0.56, 2.26, 0.26], machado: [-0.1, 0.6, 0.78], tronco: [22, -2, 0] } },
    // Apara o contragolpe com o cabo.
    {
      em: 1.34,
      pose: { corpo: [-24, 0, 0], maos: [-54, 70, -14], mao: [-0.5, 2.12, 0.4], machado: [0.75, 0.5, 0.42], fio: [0, -0.6, 0.75], tronco: [20, 0, 0] },
    },
    { em: 1.44, ritmo: 'freio', pose: { mao: [-0.5, 2.0, 0.28], tronco: [12, 0, 0] } },
    {
      em: 1.64,
      pose: { corpo: [-30, 0, 0], mao: [-0.62, 2.46, -0.22], machado: [-0.4, 0.62, -0.66], fio: [0, 0.7, 0.7], tronco: [20, -28, 0] },
    },
    // O golpe final desce com o peso do cavalo.
    {
      em: 1.84,
      ritmo: 'golpe',
      pose: {
        raiz: [0.3, 0, 0.92], corpo: [4, 0, 0], maos: [-16, 8, 8], pernas: [8, 6, 4], pescoco: [10, 14, 0], tronco: [26, 22, 0],
        mao: [-0.44, 2.14, 0.55], machado: [-0.02, 0.5, 0.86], fio: [0.5, -0.75, 0.43],
      },
    },
    { em: 2.0, ritmo: 'freio', pose: { mao: [-0.3, 1.78, 0.44], machado: [0.6, -0.42, 0.66], tronco: [26, 34, 0], maos: [-6, 10, 4] } },
    { em: 2.26, pose: { corpo: [0, 0, 0], maos: [0, 0, 0], pernas: [0, 0, 0] } },
    {
      em: 2.66,
      pose: {
        pescoco: [-10, 0, 0], cabeca: [16, 0, 0], maos: [-30, 60, -30], tronco: [-4, 0, 0], elmo: [-26, 0, 0],
        mao: [-0.62, 2.5, 0.02], machado: [-0.12, 0.98, 0.1], fio: [0, -0.1, 0.99],
      },
    },
  ] },

  vitima: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0.3, 0, -1.9], galope: [0.3, 0.4, 0], tronco: [8, 0, 0] } },
    { em: 0.3, pose: { raiz: [0.3, 0, -1.3], galope: [0.8, 1, 0] } },
    { em: 0.68, ritmo: 'reto', pose: { raiz: [0.3, 0, -0.05], galope: [1.7, 0.9, 0], mao: [-0.66, 2.1, -0.1], machado: [-0.3, 0.9, -0.2] } },
    {
      em: 0.92,
      ritmo: 'golpe',
      pose: {
        raiz: [0.3, 0, 0.15], galope: [2, 0, 0], corpo: [-32, 0, 0], maos: [-70, 70, -16], pernas: [-6, 10, -6], pescoco: [14, 0, 0], rabo: [30, 10, 0],
        tronco: [24, 8, 0], mao: [-0.5, 2.22, 0.42], machado: [0.05, 0.45, 0.88], fio: [0, -0.88, 0.45],
      },
    },
    { em: 1.02, ritmo: 'freio', pose: { mao: [-0.52, 2.24, 0.32], machado: [0, 0.56, 0.8] } },
    { em: 1.18, pose: { mao: [-0.64, 2.4, -0.2], machado: [-0.4, 0.7, -0.55], tronco: [16, -24, 0], corpo: [-26, 0, 0] } },
    // Contragolpe aparado.
    { em: 1.34, ritmo: 'golpe', pose: { mao: [-0.46, 2.06, 0.46], machado: [0.05, 0.3, 0.95], fio: [0, -0.95, 0.3], tronco: [24, 12, 0], maos: [-50, 66, 14] } },
    { em: 1.62, ritmo: 'freio', pose: { corpo: [-12, 0, 0], maos: [-30, 40, 10], mao: [-0.76, 1.9, 0], machado: [-0.6, 0.6, 0.4], tronco: [-6, -12, 0] } },
    { em: 1.84, pose: { corpo: [-14, 0, 0], tronco: [-4, -8, 0] } },
    {
      em: 2.06,
      ritmo: 'freio',
      pose: {
        corpo: [-34, 0, 10], raiz: [0.24, 0, -0.1], maos: [-60, 70, 20], pescoco: [-14, 0, 0], tronco: [-28, 0, 12], elmo: [-34, 0, 0], rabo: [40, 20, 0],
        mao: [-0.88, 1.8, -0.15], machado: [-0.7, 0.4, -0.5],
      },
    },
    {
      em: 2.4,
      ritmo: 'golpe',
      pose: {
        corpo: [4, 0, 82], raiz: [-0.2, -1.0, -0.3], maos: [-34, 30, 14], pernas: [16, 14, -12], pescoco: [6, 0, 0], tronco: [10, 0, 12], elmo: [10, 0, 14],
        mao: [-0.5, 1.9, 0.5], machado: [0.1, 0.2, 0.95],
      },
    },
    { em: 2.5, ritmo: 'freio', pose: { raiz: [-0.2, -0.96, -0.3], pescoco: [-4, 0, 0] } },
    { em: 2.62, pose: { raiz: [-0.2, -1.0, -0.3] } },
  ] },

  acontecimentos: [
    { em: 0.18, tipo: 'casco', quem: 'atacante' },
    { em: 0.28, tipo: 'casco', quem: 'vitima' },
    { em: 0.4, tipo: 'casco', quem: 'atacante' },
    { em: 0.48, tipo: 'casco', quem: 'vitima' },
    { em: 0.6, tipo: 'casco', quem: 'atacante' },
    { em: 0.68, tipo: 'casco', quem: 'vitima' },
    { em: 0.74, tipo: 'relincho' },
    { em: 0.92, tipo: 'choque', quem: 'atacante', ponto: 0.8, som: 'machado' },
    { em: 1.22, tipo: 'vento' },
    { em: 1.34, tipo: 'choque', quem: 'vitima', som: 'machado' },
    { em: 1.72, tipo: 'vento' },
    { em: 1.84, tipo: 'golpe', pausa: 0.16 },
    { em: 1.88, tipo: 'casco', quem: 'atacante' },
    { em: 2.4, tipo: 'queda', peso: 2 },
  ],
};
