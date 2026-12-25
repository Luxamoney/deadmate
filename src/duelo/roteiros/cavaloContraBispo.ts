import type { Roteiro } from '../roteiro';
import { DE_COSTAS } from './quedas';

/** O bispo acerta o machado em plena carga, mas o cavalo empina e o derruba antes do golpe final. */
export const cavaloContraBispo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.55,
  abertura: 1.52,
  direita: 'atacante',

  atacante: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0.38, 0, -2.3], galope: [0, 0.3, 0], tronco: [10, 0, 0] } },
    { em: 0.3, pose: { raiz: [0.38, 0, -1.5], galope: [0.6, 1, 0] } },
    { em: 0.6, ritmo: 'reto', pose: { raiz: [0.38, 0, -0.3], galope: [1.3, 0.95, 0], tronco: [14, -16, 0], pescoco: [8, 0, 0], mao: [-0.68, 2.0, -0.24], machado: [-0.4, 0.6, -0.68], fio: [0, 0.7, 0.7] } },
    // Machado contra maça, sem parar a carga.
    { em: 0.8, ritmo: 'golpe', pose: { raiz: [0.38, 0, 0.12], galope: [1.75, 0.6, 0], tronco: [26, 10, 4], mao: [-0.5, 1.96, 0.54], machado: [0.02, 0.2, 0.98], fio: [0, -0.97, 0.2] } },
    { em: 0.94, ritmo: 'freio', pose: { raiz: [0.38, 0, 0.3], galope: [2, 0, 0], mao: [-0.62, 2.2, 0.26], machado: [-0.4, 0.7, 0.5], tronco: [12, -8, 0] } },
    // Empina.
    { em: 1.16, ritmo: 'freio', pose: { raiz: [0.38, 0, 0.42], corpo: [-44, 0, 0], maos: [-72, 80, 14], pernas: [-6, 10, 6], pescoco: [18, 0, 0], cabeca: [14, 0, 0], rabo: [30, 10, 0], tronco: [30, -6, 0] } },
    { em: 1.3, ritmo: 'golpe', pose: { corpo: [-36, 0, 0], maos: [-84, 18, -16] } },
    { em: 1.62, pose: { raiz: [0.38, 0, 0.72], corpo: [-46, 0, 0], maos: [-64, 84, 12], tronco: [22, -22, 0], elmo: [-6, 0, 0], mao: [-0.5, 2.54, -0.12], machado: [-0.1, 0.72, -0.7], fio: [0, 0.7, 0.72] } },
    // Cai por cima com o machado.
    {
      em: 1.86,
      ritmo: 'golpe',
      pose: { raiz: [0.38, 0, 1.12], corpo: [6, 0, 0], maos: [-14, 6, 6], pernas: [8, 6, 4], pescoco: [10, 12, 0], cabeca: [0, 0, 0], rabo: [10, 0, 0], tronco: [34, 8, 6], elmo: [-20, 0, 0], mao: [-0.6, 1.98, 0.54], machado: [-0.06, -0.12, 0.99], fio: [0, -0.99, -0.12] },
    },
    { em: 2.02, ritmo: 'freio', pose: { corpo: [9, 0, 0], maos: [-8, 10, 4], mao: [-0.5, 1.6, 0.38], machado: [0.1, -0.72, 0.68], fio: [0, -0.7, -0.7], tronco: [36, 14, 6] } },
    { em: 2.3, pose: { corpo: [0, 0, 0], maos: [0, 0, 0], pernas: [0, 0, 0] } },
    { em: 2.7, pose: { pescoco: [-10, 0, 0], cabeca: [16, 0, 0], maos: [-30, 60, -30], tronco: [-4, 0, 0], elmo: [-26, 0, 0], mao: [-0.62, 2.5, 0.02], machado: [-0.12, 0.98, 0.1], fio: [0, -0.1, 0.99] } },
  ] },

  vitima: { quem: 'religioso', quadros: [
    { em: 0, pose: { maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.58, pose: { quadril: [0, -0.2, 0], maoD: [-0.6, 1.7, -0.18], lamina: [-0.5, 0.6, -0.6], tronco: [-4, -30, 0], cabeca: [-14, 46, 0] } },
    { em: 0.8, ritmo: 'golpe', pose: { maoD: [-0.14, 1.9, 0.48], lamina: [0, 0.6, 0.8], tronco: [4, 10, 0], cabeca: [-22, 2, 0], quadril: [0, -0.1, 0.1] } },
    { em: 0.94, ritmo: 'freio', pose: { raiz: [0, 0, -0.14], maoD: [-0.5, 1.7, 0.1], lamina: [-0.5, 0.8, 0], tronco: [-6, -10, 0], quadril: [0, -0.18, -0.06] } },
    // Escudo alto contra as patas.
    { em: 1.2, pose: { maoE: [0.04, 1.78, 0.44], escudo: [-0.05, 0.5, 0.86], tronco: [-4, -8, 0], cabeca: [-24, 20, 0], quadril: [0, -0.26, -0.04], maoD: [-0.56, 1.26, -0.1] } },
    // Cede sobre um joelho.
    {
      em: 1.46,
      ritmo: 'freio',
      pose: { raiz: [0, 0, -0.18], maoE: [0.4, 1.1, 0.24], escudo: [0.7, 0.5, 0.5], quadril: [0, -0.5, -0.08], bacia: [2, -10, 0], tronco: [4, 6, 0], cabeca: [-10, 6, 0], peD: [-0.08, -0.08, -0.56], giroPeD: [60, -8, 0], maoD: [-0.62, 0.9, 0.1], lamina: [-0.6, -0.3, 0.7] },
    },
    { em: 1.84, pose: { tronco: [-10, 0, 0], cabeca: [-34, 8, 0], maoE: [0.3, 1.36, 0.36], escudo: [0.4, 0.7, 0.6] } },
    { em: 2.0, ritmo: 'freio', pose: { quadril: [0, -0.62, -0.14], bacia: [-24, 0, 0], tronco: [-22, 10, 0], cabeca: [-10, 10, 0], maoE: [0.64, 1.0, 0], maoD: [-0.72, 0.9, -0.1], peE: [0.06, 0, 0.44], giroPeE: [-16, 0, 0], peD: [-0.1, 0, 0.1], giroPeD: [0, -10, 0] } },
    { em: 2.22, ritmo: 'golpe', pose: { ...DE_COSTAS, raiz: [0, 0, -0.46] } },
    { em: 2.32, ritmo: 'freio', pose: { quadril: [0, -0.97, -0.05], cabeca: [22, -32, 0] } },
    { em: 2.44, pose: { quadril: [0, -1.02, -0.05], cabeca: [10, -38, 0] } },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'casco', quem: 'atacante' },
    { em: 0.32, tipo: 'casco', quem: 'atacante' },
    { em: 0.46, tipo: 'casco', quem: 'atacante' },
    { em: 0.58, tipo: 'casco', quem: 'atacante' },
    { em: 0.7, tipo: 'vento' },
    { em: 0.8, tipo: 'choque', quem: 'atacante', ponto: 0.95, som: 'machado' },
    { em: 0.98, tipo: 'relincho' },
    { em: 1.3, tipo: 'choque', quem: 'atacante', som: 'escudo' },
    { em: 1.74, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.16 },
    { em: 1.9, tipo: 'casco', quem: 'atacante' },
    { em: 2.22, tipo: 'queda', peso: 1.1 },
  ],
};
