import type { Roteiro } from '../roteiro';

/** O bispo sai da frente da carga, trava o machado com o escudo e acerta o cavaleiro na sela. */
export const bispoContraCavalo: Roteiro = {
  duracao: 3,
  inicioRapido: 1.0,
  distancia: 2.7,
  abertura: 1.55,
  direita: 'vitima',

  atacante: { quem: 'religioso', quadros: [
    { em: 0, pose: { raiz: [0, 0, -0.3], maoD: [-0.44, 1.16, 0.1], lamina: [-0.1, 0.9, 0.4] } },
    { em: 0.36, pose: { raiz: [0, 0, 0], quadril: [0, -0.24, 0], peE: [0.04, 0, 0.34], peD: [-0.1, 0, -0.32] } },
    // Passo largo para fora da linha do cavalo.
    { em: 0.74, pose: { raiz: [-0.62, 0, 0.5], quadril: [0, -0.4, 0], bacia: [6, 6, 0], tronco: [12, 8, 0], cabeca: [-22, 0, 0], maoE: [0.24, 1.5, 0.42], escudo: [0.3, 0.6, 0.75], maoD: [-0.54, 1.2, -0.2] } },
    // Escudo contra o machado, por baixo.
    { em: 1.04, ritmo: 'golpe', pose: { raiz: [-0.6, 0, 0.8], maoE: [0.16, 1.9, 0.4], escudo: [0.15, 0.75, 0.65], quadril: [0, -0.2, 0.04], tronco: [0, -6, 0], cabeca: [-26, 10, 0] } },
    { em: 1.2, ritmo: 'freio', pose: { maoE: [0.2, 1.68, 0.32], quadril: [0, -0.4, -0.02] } },
    // Abre caminho empurrando o cabo e recolhe a maça.
    { em: 1.48, pose: { maoE: [0.5, 1.8, 0.24], escudo: [0.8, 0.5, 0.3], maoD: [-0.62, 1.44, -0.24], lamina: [-0.5, 0.56, -0.66], face: [0.5, 0.8, 0], tronco: [4, -36, 0], bacia: [2, -24, 0], cabeca: [-22, 52, 0], quadril: [0, -0.24, -0.02] } },
    // Na perna do cavaleiro.
    { em: 1.62, ritmo: 'golpe', pose: { raiz: [-0.6, 0, 1.05], maoD: [-0.12, 1.36, 0.5], lamina: [0.2, 0.2, 0.96], tronco: [12, 14, 0], bacia: [4, 0, 0], cabeca: [-24, 0, 0] } },
    { em: 1.8, pose: { raiz: [-0.6, 0, 1.2], maoD: [-0.44, 2.06, -0.1], lamina: [-0.4, 0.6, -0.68], tronco: [-8, -28, 0], bacia: [0, -18, 0], cabeca: [-14, 44, 0], quadril: [0, -0.1, 0] } },
    // E no peito, com o corpo todo.
    {
      em: 1.98,
      ritmo: 'golpe',
      pose: { raiz: [-0.5, 0, 1.42], maoD: [-0.02, 2.04, 0.5], lamina: [0.3, 0.4, 0.86], tronco: [0, 18, 0], bacia: [2, 4, 0], cabeca: [-20, 0, 0], quadril: [0, 0, 0.16], maoE: [0.56, 1.3, -0.06], escudo: [1, 0, 0.1], giroPeD: [24, -40, 0] },
    },
    { em: 2.14, ritmo: 'freio', pose: { maoD: [0.34, 1.8, 0.36], lamina: [0.9, 0.2, 0.3], tronco: [4, 42, 0], cabeca: [-10, -30, 0] } },
    { em: 2.4, pose: { raiz: [-0.56, 0, 1.0], quadril: [0, -0.12, 0.04] } },
    {
      em: 2.76,
      pose: { raiz: [-0.5, 0, 0.7], maoD: [-0.12, 1.42, 0.36], lamina: [0.02, 1, 0.06], tronco: [0, 0, 0], bacia: [0, -6, 0], cabeca: [14, 4, 0], quadril: [0, -0.05, 0.02], maoE: [0.44, 1.2, 0.24], escudo: [0.6, 0, 0.8], giroPeD: [0, -30, 0] },
    },
  ] },

  vitima: { quem: 'cruzado', quadros: [
    { em: 0, pose: { raiz: [0, 0, -1.8], galope: [0, 0.4, 0] } },
    { em: 0.3, ritmo: 'reto', pose: { raiz: [0, 0, -1.1], galope: [0.65, 1, 0] } },
    { em: 0.74, ritmo: 'reto', pose: { raiz: [0, 0, 0], galope: [1.75, 0.9, 0], mao: [-0.62, 2.36, -0.16], machado: [-0.3, 0.75, -0.55], fio: [0, 0.6, 0.8], tronco: [12, -12, 0] } },
    // Golpe do alto, cruzando para o lado do bispo.
    { em: 1.04, ritmo: 'golpe', pose: { raiz: [0, 0, 0.3], galope: [2.1, 0, 0], corpo: [-8, 0, 0], maos: [-26, 40, 14], pescoco: [10, -10, 0], tronco: [26, 26, -6], mao: [-0.14, 2.06, 0.56], machado: [0.5, 0.1, 0.86], fio: [0, -0.98, 0.1] } },
    { em: 1.18, ritmo: 'freio', pose: { mao: [-0.24, 2.2, 0.4], machado: [0.3, 0.5, 0.8] } },
    { em: 1.5, pose: { corpo: [-16, 0, 0], maos: [-40, 66, 16], tronco: [6, 6, 0], mao: [-0.6, 2.2, 0.16], machado: [-0.4, 0.8, 0.3], pescoco: [4, 0, 0] } },
    { em: 1.74, ritmo: 'freio', pose: { corpo: [-6, 0, 3], maos: [-14, 20, 8], tronco: [16, 8, 10], elmo: [4, 20, 10] } },
    { em: 1.96, pose: { corpo: [-10, 0, 2], tronco: [2, 4, 4], mao: [-0.68, 2.3, 0], machado: [-0.4, 0.8, -0.3], elmo: [-14, 6, 0] } },
    {
      em: 2.16,
      ritmo: 'freio',
      pose: { corpo: [-28, 0, 14], raiz: [-0.06, 0, 0.06], maos: [-60, 70, 20], pernas: [-4, 8, 6], pescoco: [-14, -10, 0], tronco: [-24, -12, 28], elmo: [-26, 0, 22], rabo: [40, 20, 0], mao: [-0.9, 1.7, -0.1], machado: [-0.8, 0.2, -0.4] },
    },
    {
      em: 2.5,
      ritmo: 'golpe',
      pose: { corpo: [4, 0, 82], raiz: [-0.6, -1.0, -0.2], maos: [-34, 30, 14], pernas: [16, 14, -12], pescoco: [6, 0, 0], tronco: [10, 0, 12], elmo: [10, 0, 14], mao: [-0.5, 1.9, 0.5], machado: [0.1, 0.2, 0.95] },
    },
    { em: 2.59, ritmo: 'freio', pose: { raiz: [-0.6, -0.96, -0.2], pescoco: [-4, 0, 0] } },
    { em: 2.7, pose: { raiz: [-0.6, -1.0, -0.2], maos: [-24, 24, 8] } },
  ] },

  acontecimentos: [
    { em: 0.14, tipo: 'casco', quem: 'vitima' },
    { em: 0.28, tipo: 'casco', quem: 'vitima' },
    { em: 0.42, tipo: 'casco', quem: 'vitima' },
    { em: 0.56, tipo: 'casco', quem: 'vitima' },
    { em: 0.7, tipo: 'casco', quem: 'vitima' },
    { em: 0.92, tipo: 'vento' },
    { em: 1.04, tipo: 'choque', quem: 'vitima', som: 'machado' },
    { em: 1.3, tipo: 'relincho' },
    { em: 1.62, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'maca' },
    { em: 1.86, tipo: 'vento' },
    { em: 1.98, tipo: 'golpe', pausa: 0.17, som: 'esmagar' },
    { em: 2.5, tipo: 'queda', peso: 2 },
  ],
};
