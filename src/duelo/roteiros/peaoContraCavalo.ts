import type { Roteiro } from '../roteiro';

/** O peão aguenta as patas no escudo, escapa do machado e derruba cavalo e cavaleiro. */
export const peaoContraCavalo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.7,
  abertura: 1.55,
  direita: 'vitima',

  atacante: { quem: 'guerreiro', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3] } },
    { em: 0.4, pose: { raiz: [0, 0, 0.1], quadril: [0, -0.18, 0], peE: [0.02, 0, 0.34], peD: [-0.08, 0, -0.32] } },
    // Escudo contra as patas.
    {
      em: 0.76,
      pose: { maoE: [0.04, 1.7, 0.46], escudo: [-0.05, 0.4, 0.9], maoD: [-0.54, 1.24, -0.12], tronco: [2, -14, 0], cabeca: [-20, 26, 0], quadril: [0, -0.26, 0] },
    },
    { em: 0.98, ritmo: 'freio', pose: { raiz: [0, 0, -0.12], maoE: [0.16, 1.5, 0.3], quadril: [0, -0.42, -0.12], tronco: [-6, -10, 0] } },
    // Esquiva para o lado do machado erguido, por baixo dele.
    {
      em: 1.32,
      pose: {
        raiz: [0.62, 0, 0.42], bacia: [16, -30, 0], tronco: [24, -14, 0], quadril: [0, -0.52, 0.02], cabeca: [-26, 40, 0], peE: [0.08, 0, 0.44], peD: [-0.06, 0, -0.42],
        maoE: [0.42, 1.2, 0.2], escudo: [0.8, 0.2, 0.5], maoD: [-0.5, 0.98, -0.28], lamina: [-0.2, 0.2, 0.95],
      },
    },
    { em: 1.56, pose: { maoD: [-0.46, 0.9, -0.34], lamina: [0.12, 0.34, 0.92], tronco: [16, -30, 0] } },
    // Estocada para cima.
    {
      em: 1.78,
      ritmo: 'golpe',
      pose: {
        raiz: [0.6, 0, 0.78], quadril: [0, -0.1, 0.16], bacia: [2, -10, 0], tronco: [-4, 16, 0], cabeca: [-28, 6, 0], peE: [0.04, 0, 0.42], peD: [-0.1, 0, -0.44],
        maoD: [-0.06, 1.84, 0.5], lamina: [-0.2, 0.72, 0.68], maoE: [0.52, 1.24, -0.04], escudo: [1, 0, 0.1], giroPeD: [24, -40, 0],
      },
    },
    { em: 1.94, ritmo: 'freio', pose: { maoD: [-0.1, 1.94, 0.42], lamina: [-0.26, 0.8, 0.55] } },
    // Recua da queda.
    {
      em: 2.24,
      pose: {
        raiz: [0.5, 0, 0.1], quadril: [0, -0.16, 0], tronco: [0, -14, 0], bacia: [2, -20, 0], cabeca: [0, 26, 0], maoD: [-0.5, 1.4, 0.1], lamina: [-0.1, 0.8, 0.6],
        giroPeD: [0, -30, 0],
      },
    },
    // Ergue a espada.
    {
      em: 2.66,
      pose: { maoD: [-0.42, 2.08, 0.06], lamina: [-0.06, 1, 0.12], tronco: [-6, -4, 0], cabeca: [-12, 8, 0], quadril: [0, -0.05, 0.04], maoE: [0.46, 1.22, 0.14], escudo: [0.75, 0, 0.65] },
    },
  ] },

  vitima: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -1.7], galope: [0, 0.4, 0] } },
    { em: 0.5, ritmo: 'reto', pose: { raiz: [0, 0, -0.3], galope: [1.15, 1, 0], mao: [-0.66, 2.0, -0.2], machado: [-0.3, 0.8, -0.5], fio: [0, 0.5, 0.85] } },
    { em: 0.76, ritmo: 'freio', pose: { raiz: [0, 0, 0.16], galope: [1.6, 0, 0], corpo: [-40, 0, 0], maos: [-70, 80, 14], pernas: [-6, 10, 6], pescoco: [18, 0, 0], tronco: [26, 0, 0], rabo: [30, 10, 0] } },
    { em: 0.88, ritmo: 'golpe', pose: { maos: [-88, 20, -16] } },
    { em: 1.12, pose: { corpo: [-34, 0, 0], maos: [-60, 80, 10], mao: [-0.5, 2.5, -0.1], machado: [-0.1, 0.8, -0.6], fio: [0, 0.6, 0.8] } },
    // O machado acerta o chão.
    {
      em: 1.34,
      ritmo: 'golpe',
      pose: {
        raiz: [0, 0, 0.3], corpo: [8, 0, 0], maos: [-12, 6, 6], pernas: [8, 6, 4], pescoco: [10, 14, 0], tronco: [36, 6, 10], mao: [-0.64, 1.62, 0.5],
        machado: [-0.2, -0.72, 0.66], fio: [0, -0.66, -0.72],
      },
    },
    { em: 1.6, pose: { corpo: [2, 0, 0], tronco: [24, 4, 6], maos: [0, 0, 0], mao: [-0.74, 1.62, 0.2], machado: [-0.5, -0.75, 0.2], fio: [0, -0.2, -0.9] } },
    // A estocada pega no peito; o cavalo empina e tomba.
    {
      em: 1.96,
      ritmo: 'freio',
      pose: {
        corpo: [-34, 0, 8], raiz: [0, 0, 0.1], maos: [-60, 70, 20], pernas: [-4, 8, 6], pescoco: [-14, 0, 0], tronco: [-26, 0, 10], elmo: [-34, 0, 0], rabo: [40, 20, 0],
        mao: [-0.88, 1.8, -0.15], machado: [-0.7, 0.4, -0.5],
      },
    },
    {
      em: 2.32,
      ritmo: 'golpe',
      pose: {
        corpo: [4, 0, 82], raiz: [-0.5, -1.0, -0.2], maos: [-34, 30, 14], pernas: [16, 14, -12], pescoco: [6, 0, 0], tronco: [10, 0, 12], elmo: [10, 0, 14],
        mao: [-0.5, 1.9, 0.5], machado: [0.1, 0.2, 0.95],
      },
    },
    { em: 2.42, ritmo: 'freio', pose: { raiz: [-0.5, -0.96, -0.2], pescoco: [-4, 0, 0] } },
    { em: 2.56, pose: { raiz: [-0.5, -1.0, -0.2], maos: [-24, 24, 8] } },
  ] },

  acontecimentos: [
    { em: 0.14, tipo: 'casco', quem: 'vitima' },
    { em: 0.26, tipo: 'casco', quem: 'vitima' },
    { em: 0.42, tipo: 'casco', quem: 'vitima' },
    { em: 0.54, tipo: 'casco', quem: 'vitima' },
    { em: 0.64, tipo: 'relincho' },
    { em: 0.88, tipo: 'choque', quem: 'vitima', som: 'escudo' },
    { em: 1.2, tipo: 'vento' },
    { em: 1.34, tipo: 'choque', quem: 'vitima', ponto: 1, som: 'machado' },
    { em: 1.36, tipo: 'casco', quem: 'vitima' },
    { em: 1.68, tipo: 'vento' },
    { em: 1.78, tipo: 'golpe', pausa: 0.16 },
    { em: 2.32, tipo: 'queda', peso: 2 },
  ],
};
