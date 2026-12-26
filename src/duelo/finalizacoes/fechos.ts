import type { Tipo } from '../../regras/regras';
import type { PoseMontada, Quadro, V3 } from '../pose';
import type { Acontecimento, Close, Decepada } from '../roteiro';
import { NO_ALTO, VITORIA } from '../roteiros/posesDoRei';
import { type QuadroAPe, sofrer } from './quedas';

/**
 * O fim de uma finalização, com os tempos contados a partir do momento em que o duelo comum é interrompido.
 * Quem perde fica parado; quem ataca se coloca pela distância `d` entre os dois.
 */
export interface Fecho {
  dura: number;
  /** Até onde o duelo comum pode ir antes do fecho, para a cena toda caber no tempo. */
  limite: number;
  atacante: (d: number) => readonly (QuadroAPe | Quadro<PoseMontada>)[];
  vitima: readonly QuadroAPe[];
  decepadas: readonly Decepada[];
  acontecimentos: readonly Acontecimento[];
  closes?: readonly Close[];
  /** Quem fica à direita na tela, quando não é o mesmo do duelo comum. */
  direita?: 'atacante' | 'vitima';
  /** O golpe arrasta quem perde: a câmera acompanha. */
  recuo?: number;
}

const ESQUERDA_PARADA: Partial<QuadroAPe['pose']> = { maoE: [0.3, 1.3, 0.34], escudo: [0.3, 0.05, 1] };

/** O pequeno desarma o grande: um passo, um corte curto no braço da arma, outro passo e a ponta no peito. */
const peaoDesarma: Fecho = {
  dura: 2.16,
  limite: 0.96,
  atacante: (d) => [
    { em: 0.2, pose: { raiz: [0, 0, d - 1.9], maoD: [-0.42, 1.78, -0.06], lamina: [-0.3, 0.66, -0.7], tronco: [-4, -26, 0], bacia: [2, -20, 0], cabeca: [-4, 40, 0], ...ESQUERDA_PARADA } },
    { em: 0.36, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.42], maoD: [0.02, 1.52, 0.52], lamina: [0.5, 0.1, 0.86], tronco: [12, 16, 0], bacia: [6, 0, 0], cabeca: [-10, 0, 0], quadril: [0, -0.18, 0.1], peE: [0.04, 0, 0.44] } },
    { em: 0.48, ritmo: 'freio', pose: { maoD: [0.3, 1.1, 0.42], lamina: [0.86, -0.4, 0.3], tronco: [16, 26, 0] } },
    { em: 0.8, pose: { raiz: [0, 0, d - 1.62], maoD: [-0.46, 1.24, -0.12], lamina: [0.12, 0.02, 1], face: [0, 1, 0], tronco: [4, -24, 0], bacia: [2, -24, 0], cabeca: [-2, 40, 0], quadril: [0, -0.2, 0], peE: [0.02, 0, 0.3] } },
    // A ponta entra e fica presa por um instante.
    { em: 1.08, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.5], maoD: [-0.06, 1.14, 0.56], lamina: [0.05, -0.04, 1], tronco: [14, 10, 0], bacia: [6, 0, 0], cabeca: [-8, 4, 0], quadril: [0, -0.3, 0.14], peE: [0.04, 0, 0.5] } },
    { em: 1.3, pose: { maoD: [-0.08, 1.12, 0.5] } },
    { em: 1.46, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.86], maoD: [-0.44, 1.1, -0.1], lamina: [-0.1, 0, 1], tronco: [0, -20, 0], quadril: [0, -0.16, 0] } },
    { em: 1.76, ritmo: 'freio', pose: { maoD: [-0.5, 1.0, 0.16], lamina: [-0.4, -0.6, 0.66], face: [1, 0, 0], tronco: [-2, -4, 0], bacia: [0, -18, 0], cabeca: [6, 18, 0], quadril: [0, -0.07, 0], peE: [0.02, 0, 0.24] } },
  ],
  vitima: sofrer({ braco: 0.36, joelhos: 0.96, golpe: 1.08, tomba: 1.62, fim: 'brucos' }),
  decepadas: [{ em: 0.35, parte: 'bracoD', impulso: [-0.8, 2.3, 0.3], rodopio: [3, 2, 6], fio: [-0.8, -0.1, 0.4], pausa: 0.16 }],
  closes: [{ em: 0.86, ate: 1.6, perto: 0.24, onde: 'peito' }],
  acontecimentos: [
    { em: 0.28, tipo: 'vento' },
    { em: 0.96, tipo: 'queda', peso: 0.7 },
    { em: 1.07, tipo: 'golpe', pausa: 0.2, ferida: 'peito' },
    { em: 1.44, tipo: 'jorro', quantas: 60, som: 'corte' },
    { em: 1.62, tipo: 'queda', peso: 1.6 },
  ],
};

/** Peão contra peão: um corte curto no pescoço. */
const peaoDegola: Fecho = {
  ...peaoDesarma,
  atacante: (d) => [
    ...peaoDesarma.atacante(d).filter((q) => q.em < 0.7),
    { em: 0.84, pose: { raiz: [0, 0, d - 1.6], maoD: [-0.62, 1.32, 0.0], lamina: [-0.86, 0.06, -0.5], face: [0, 1, 0], tronco: [4, -36, 0], bacia: [2, -26, 0], cabeca: [-2, 54, 0], quadril: [0, -0.22, 0], peE: [0.02, 0, 0.32] } },
    { em: 1.08, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.42], maoD: [-0.02, 1.22, 0.56], lamina: [0.24, 0.02, 0.97], tronco: [10, 12, 0], bacia: [6, 0, 0], cabeca: [-8, 0, 0], quadril: [0, -0.26, 0.1], peE: [0.04, 0, 0.46] } },
    { em: 1.2, ritmo: 'freio', pose: { maoD: [0.4, 1.2, 0.34], lamina: [0.96, 0.06, 0.1], tronco: [8, 34, 0], cabeca: [-6, -26, 0] } },
    { em: 1.76, pose: { raiz: [0, 0, d - 1.86], maoD: [-0.5, 1.0, 0.16], lamina: [-0.4, -0.6, 0.66], face: [1, 0, 0], tronco: [-2, -4, 0], bacia: [0, -18, 0], cabeca: [6, 18, 0], quadril: [0, -0.07, 0], peE: [0.02, 0, 0.24] } },
  ],
  decepadas: [...peaoDesarma.decepadas, { em: 1.1, parte: 'cabeca', impulso: [-1.1, 2.0, 0.5], rodopio: [4, 2, 6], fio: [-0.95, 0.2, 0.1] }],
  closes: [{ em: 0.86, ate: 1.56, perto: 0.26, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.28, tipo: 'vento' },
    { em: 0.96, tipo: 'queda', peso: 0.7 },
    { em: 1.0, tipo: 'vento' },
    { em: 1.07, tipo: 'golpe', pausa: 0.22 },
    { em: 1.62, tipo: 'queda', peso: 1.6 },
  ],
};

/** En passant: corta de passagem, sem parar, e só olha para trás quando já passou. */
export const PEAO_DE_PASSAGEM: Fecho = {
  dura: 1.9,
  limite: 0.96,
  atacante: (d) => [
    { em: 0.24, pose: { raiz: [0.1, 0, d - 2.0], maoD: [-0.62, 1.52, -0.1], lamina: [-0.86, 0.06, -0.5], face: [0, 1, 0], tronco: [8, -34, 0], bacia: [6, -20, 0], cabeca: [-6, 46, 0], quadril: [0, -0.2, 0.04], peE: [0.04, 0, 0.5], peD: [-0.06, 0, -0.5], ...ESQUERDA_PARADA } },
    { em: 0.46, ritmo: 'reto', pose: { raiz: [0.62, 0, d - 0.86], maoD: [-0.42, 1.6, 0.46], lamina: [-0.7, 0.08, 0.7], tronco: [12, -4, 0], cabeca: [-8, 14, 0], peE: [0.04, 0, -0.44], peD: [-0.06, 0, 0.46] } },
    { em: 0.6, ritmo: 'reto', pose: { raiz: [0.72, 0, d - 0.2], maoD: [-0.6, 1.58, 0.1], lamina: [-0.96, 0.1, -0.2], tronco: [10, -20, 0], peE: [0.04, 0, 0.46], peD: [-0.06, 0, -0.44] } },
    { em: 0.98, ritmo: 'freio', pose: { raiz: [0.6, 0, d + 0.9], maoD: [-0.6, 1.1, 0.0], lamina: [-0.6, -0.5, -0.3], tronco: [4, 0, 0], cabeca: [0, 0, 0], quadril: [0, -0.12, 0], peE: [0.02, 0, 0.26], peD: [-0.08, 0, -0.26] } },
    { em: 1.4, pose: { cabeca: [6, -58, 0], tronco: [-2, -26, 0], bacia: [0, -14, 0] } },
  ],
  vitima: [
    { em: 0.3, pose: { raiz: [0, 0, 0] } },
    { em: 0.62, ritmo: 'freio', pose: { tronco: [-4, 16, -4], cabeca: [-4, 0, 0], maoD: [-0.5, 1.1, 0.2], maoE: [0.44, 1.1, 0.26] } },
    { em: 1.0, pose: { tronco: [4, 0, 0], quadril: [0, -0.16, 0] } },
    ...sofrer({ joelhos: 1.2, golpe: 1.2, tomba: 1.5, fim: 'brucos' }).filter((q) => q.em === 1.2 || q.em >= 1.5),
  ],
  decepadas: [{ em: 0.52, parte: 'cabeca', impulso: [-0.9, 2.5, -0.4], rodopio: [-6, 2, 4], fio: [0.3, 0.2, -0.9] }],
  closes: [{ em: 0.4, ate: 1.0, perto: 0.16, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.36, tipo: 'vento' },
    { em: 0.5, tipo: 'golpe', pausa: 0.24 },
    { em: 1.5, tipo: 'queda', peso: 1.6 },
  ],
};

/** Em L: passa reto e leva o braço, vira em ângulo reto e leva a cabeça. */
const cavaloEmL: Fecho = {
  direita: 'vitima',
  dura: 2.3,
  limite: 0.82,
  atacante: (d) => [
    { em: 0.2, ritmo: 'reto', pose: { raiz: [0.92, 0, d - 1.7], corpo: [0, 0, 0], galope: [0.45, 0.9, 0], maos: [0, 0, 0], pernas: [0, 0, 0], pescoco: [4, 0, 0], cabeca: [0, 0, 0], rabo: [0, 0, 0], tronco: [10, -14, 4], elmo: [-18, 0, 0], mao: [-0.66, 2.2, -0.2], machado: [-0.5, 0.7, -0.5], fio: [0, 0.6, 0.8] } },
    { em: 0.42, ritmo: 'reto', pose: { raiz: [0.92, 0, d - 0.1], galope: [0.95, 0.9, 0], tronco: [16, -10, 12], mao: [-0.74, 1.72, 0.2], machado: [-0.9, -0.24, 0.3], fio: [0.2, -0.2, 0.95] } },
    { em: 0.56, ritmo: 'reto', pose: { raiz: [0.92, 0, d + 0.55], galope: [1.25, 0.8, 0], mao: [-0.7, 1.7, -0.3], machado: [-0.7, -0.3, -0.7], tronco: [10, -24, 8] } },
    // A curva do L: noventa graus, na casa de trás.
    { em: 0.86, pose: { raiz: [0.95, 0, d + 1.12], corpo: [-14, -90, 4], galope: [1.75, 0.6, 0], maos: [-20, 30, 10], tronco: [4, 14, 4], mao: [-0.62, 2.2, -0.24], machado: [-0.5, 0.5, -0.7], fio: [0, 0.5, 0.86] } },
    { em: 1.1, ritmo: 'reto', pose: { raiz: [0.02, 0, d + 0.98], corpo: [0, -90, 0], galope: [2.3, 0.9, 0], maos: [0, 0, 0], tronco: [14, -8, 12], mao: [-0.72, 1.8, 0.2], machado: [-0.93, 0.0, 0.3], fio: [0.2, 0, 0.95] } },
    { em: 1.24, ritmo: 'reto', pose: { raiz: [-0.5, 0, d + 0.98], galope: [2.65, 0.8, 0], mao: [-0.7, 1.84, -0.3], machado: [-0.7, 0.1, -0.7], tronco: [8, -24, 6] } },
    { em: 1.62, ritmo: 'freio', pose: { raiz: [-1.0, 0, d + 0.72], corpo: [-30, -120, 0], galope: [3, 0, 0], maos: [-60, 74, 16], pernas: [-4, 8, 6], pescoco: [10, 0, 0], tronco: [16, 10, 0], mao: [-0.6, 2.4, 0.0], machado: [-0.14, 0.98, 0.1], fio: [0, -0.1, 0.99] } },
    { em: 1.86, ritmo: 'golpe', pose: { corpo: [0, -124, 0], maos: [-6, 8, 6], pernas: [4, 4, 4], pescoco: [0, 0, 0], tronco: [-2, 12, 0] } },
  ],
  vitima: [
    { em: 0.24, pose: { raiz: [0, 0, 0], maoD: [-0.62, 1.44, 0.3], lamina: [-0.2, 0.9, 0.3], tronco: [-2, -8, 0], cabeca: [0, -10, 0] } },
    { em: 0.52, ritmo: 'freio', pose: { raiz: [0, 0, -0.06], maoD: [-0.5, 1.5, 0.0], pega: [0, 0.36, 0], maoE: [0.5, 1.3, 0.24], tronco: [-6, -34, 10], cabeca: [0, -30, 0], quadril: [0, -0.16, -0.06] } },
    { em: 0.82, pose: { maoD: [-0.38, 1.4, 0.44], maoE: [0.1, 1.24, 0.42], tronco: [12, -10, 0], cabeca: [24, -14, 0], quadril: [0, -0.2, 0] } },
    { em: 1.06, pose: { tronco: [0, 0, 0], cabeca: [-6, 0, 0] } },
    { em: 1.2, ritmo: 'freio', pose: { tronco: [6, 0, -10], maoE: [0.5, 1.1, 0.2] } },
    { em: 1.42, pose: { quadril: [0, -0.5, 0], tronco: [4, 0, -4] } },
    ...sofrer({ joelhos: 1.5, golpe: 1.5, tomba: 1.72, fim: 'brucos' }).filter((q) => q.em >= 1.72),
  ],
  decepadas: [
    { em: 0.4, parte: 'bracoD', impulso: [-0.5, 2.4, -1.3], rodopio: [-6, 2, 3], fio: [0.1, 0.1, -1], pausa: 0.16 },
    { em: 1.12, parte: 'cabeca', impulso: [1.1, 2.0, 0.5], rodopio: [3, 2, -7], fio: [1, 0.15, 0] },
  ],
  closes: [{ em: 0.95, ate: 1.5, perto: 0.14, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.1, tipo: 'casco', quem: 'atacante' },
    { em: 0.22, tipo: 'casco', quem: 'atacante' },
    { em: 0.32, tipo: 'vento' },
    { em: 0.5, tipo: 'casco', quem: 'atacante' },
    { em: 0.76, tipo: 'casco', quem: 'atacante' },
    { em: 0.9, tipo: 'casco', quem: 'atacante' },
    { em: 1.02, tipo: 'vento' },
    { em: 1.1, tipo: 'golpe', pausa: 0.2 },
    { em: 1.3, tipo: 'casco', quem: 'atacante' },
    { em: 1.72, tipo: 'queda', peso: 1.6 },
    { em: 1.86, tipo: 'casco', quem: 'atacante' },
  ],
};

/** Na diagonal: do ombro ao quadril oposto. Depois a maça volta pelo mesmo caminho e arranca o elmo. */
const bispoEsmaga: Fecho = {
  dura: 2.14,
  limite: 0.98,
  atacante: (d) => [
    { em: 0.2, pose: { raiz: [0.06, 0, d - 1.5], maoD: [-0.5, 1.96, -0.1], lamina: [-0.5, 0.7, -0.5], tronco: [-10, -24, 0], bacia: [0, -20, 0], cabeca: [4, 40, 0], quadril: [0, -0.04, 0], ...ESQUERDA_PARADA } },
    { em: 0.36, ritmo: 'golpe', pose: { raiz: [0.06, 0, d - 1.12], maoD: [-0.12, 1.56, 0.5], lamina: [0.1, 0.36, 0.92], tronco: [16, 8, 0], bacia: [8, 0, 0], cabeca: [-14, 0, 0], quadril: [0, -0.2, 0.1], peE: [0.04, 0, 0.42] } },
    { em: 0.5, ritmo: 'freio', pose: { maoD: [0.34, 0.92, 0.44], lamina: [0.72, -0.5, 0.5], tronco: [26, 30, 0], cabeca: [-22, -20, 0], quadril: [0, -0.32, 0.08] } },
    { em: 0.86, pose: { maoD: [0.4, 0.86, 0.3], lamina: [0.86, -0.4, -0.1], tronco: [20, 40, 0], bacia: [6, 14, 0], cabeca: [-16, -38, 0], raiz: [0.02, 0, d - 1.2] } },
    { em: 1.08, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.08], maoD: [-0.06, 1.3, 0.56], lamina: [0.05, 0.12, 0.99], tronco: [4, 0, 0], bacia: [2, -4, 0], cabeca: [-6, 0, 0], quadril: [0, -0.12, 0.1] } },
    { em: 1.22, ritmo: 'freio', pose: { maoD: [-0.56, 1.86, 0.2], lamina: [-0.6, 0.76, 0.2], tronco: [-8, -30, 0], bacia: [0, -20, 0], cabeca: [4, 36, 0], quadril: [0, -0.04, 0.04] } },
    // Bênção curta: a maça desce devagar diante do peito.
    { em: 1.76, pose: { raiz: [0, 0, d - 1.5], maoD: [-0.1, 1.26, 0.4], lamina: [0, 1, 0.08], face: [1, 0, 0], tronco: [4, 0, 0], bacia: [0, -10, 0], cabeca: [22, 8, 0], quadril: [0, -0.04, 0], peE: [0.03, 0, 0.18], peD: [-0.08, 0, -0.18] } },
  ],
  vitima: [
    { em: 0.3, pose: { raiz: [0, 0, 0], tronco: [-4, 0, 0] } },
    ...sofrer({ joelhos: 0.66, golpe: 1.08, tomba: 1.44, fim: 'joelhos' }),
  ],
  decepadas: [{ em: 1.09, parte: 'cabeca', impulso: [1.35, 1.5, -0.3], rodopio: [-2, 3, -7], fio: [0.7, 0.6, -0.4], esmaga: true }],
  closes: [{ em: 0.9, ate: 1.6, perto: 0.24, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.26, tipo: 'vento' },
    { em: 0.36, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'maca' },
    { em: 0.37, tipo: 'jorro', quantas: 40, som: 'esmagar', pausa: 0.1 },
    { em: 0.66, tipo: 'queda', peso: 0.8 },
    { em: 1.0, tipo: 'vento' },
    { em: 1.07, tipo: 'golpe', pausa: 0.2, som: 'esmagar' },
    { em: 1.64, tipo: 'queda', peso: 0.6 },
  ],
};

/** Em linha reta: uma estocada que arrasta o corpo até o fim da casa, e o elmo afunda sob o martelo. */
const torreAtravessa: Fecho = {
  dura: 2.2,
  limite: 0.92,
  recuo: 0.5,
  atacante: (d) => [
    { em: 0.22, pose: { raiz: [0.06, 0, d - 1.95], maoD: [-0.34, 1.16, -0.1], lamina: [0.1, 0.12, 0.98], face: [1, 0, 0], pega: [1, 0.36, 0], tronco: [4, -30, 0], bacia: [4, -30, 0], cabeca: [-6, 54, 0], quadril: [0, -0.26, -0.08], peE: [0.06, 0, 0.36], peD: [-0.12, 0, -0.36] } },
    { em: 0.38, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.64], maoD: [-0.1, 1.24, 0.5], lamina: [0.02, 0.08, 1], tronco: [18, 6, 0], bacia: [8, -8, 0], cabeca: [-16, 6, 0], quadril: [0, -0.26, 0.16], peE: [0.06, 0, 0.5] } },
    // Empurra pela fileira.
    { em: 0.66, ritmo: 'freio', pose: { raiz: [0, 0, d - 0.94] } },
    { em: 0.94, pose: { raiz: [0, 0, d - 0.68], maoD: [-0.14, 2.06, 0.02], lamina: [-0.08, 0.5, -0.86], tronco: [-14, -4, 0], bacia: [-2, -8, 0], cabeca: [14, 8, 0], quadril: [0, -0.02, 0], pega: [1, 0.36, 0], peE: [0.06, 0, 0.3], peD: [-0.1, 0, -0.3] } },
    { em: 1.14, ritmo: 'golpe', pose: { raiz: [0, 0, d - 0.64], maoD: [-0.08, 1.38, 0.52], lamina: [0.02, 0.04, 1], tronco: [26, 2, 0], bacia: [10, -4, 0], cabeca: [-18, 0, 0], quadril: [0, -0.3, 0.12] } },
    { em: 1.36, pose: { maoD: [-0.08, 1.34, 0.5] } },
    { em: 1.8, pose: { raiz: [0, 0, d - 0.95], maoD: [-0.3, 1.0, 0.3], lamina: [-0.5, -0.5, 0.7], pega: [0, 0.36, 0], maoE: [0.46, 1.0, 0.1], tronco: [-2, -8, 0], bacia: [0, -14, 0], cabeca: [4, 20, 0], quadril: [0, -0.08, 0], peE: [0.05, 0, 0.22], peD: [-0.1, 0, -0.22] } },
  ],
  vitima: [
    { em: 0.34, pose: { raiz: [0, 0, 0], tronco: [0, 0, 0], maoD: [-0.4, 1.3, 0.3] } },
    { em: 0.44, ritmo: 'freio', pose: { raiz: [0, 0, -0.16], tronco: [34, 0, 0], cabeca: [20, 0, 0], quadril: [0, -0.24, -0.2], pega: [0, 0.36, 0], maoD: [-0.56, 1.1, 0.5], maoE: [0.56, 1.1, 0.5] } },
    ...sofrer({ joelhos: 0.7, golpe: 1.14, tomba: 1.66, fim: 'costas' })
      .filter((q) => q.em >= 0.7)
      .map((q): QuadroAPe => ({ ...q, pose: { ...q.pose, raiz: [0, 0, q.em < 0.8 ? -0.86 : -0.92] as V3 } })),
  ],
  decepadas: [{ em: 0.4, parte: 'bracoD', impulso: [-1.2, 2.2, 0.5], rodopio: [3, 2, 6], fio: [-0.7, 0.4, 0.4], esmaga: true }],
  closes: [{ em: 0.96, ate: 1.6, perto: 0.18, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.3, tipo: 'vento' },
    { em: 0.38, tipo: 'choque', quem: 'atacante', ponto: 1, som: 'martelo' },
    { em: 0.39, tipo: 'jorro', quantas: 60, som: 'esmagar', pausa: 0.12 },
    { em: 0.42, tipo: 'arrasto', ate: 0.72 },
    { em: 0.7, tipo: 'queda', peso: 0.8 },
    { em: 1.06, tipo: 'vento' },
    { em: 1.14, tipo: 'golpe', pausa: 0.2, som: 'esmagar', ferida: 'cabeca', afunda: true },
    { em: 1.66, tipo: 'queda', peso: 1.7, racha: true },
  ],
};

/** Em todas as direções: os dois braços em um giro, e as espadas se fecham em X no pescoço. */
const damaEmX: Fecho = {
  dura: 2.46,
  limite: 0.72,
  atacante: (d) => {
    const z = d - 2.15;
    const giro = { pose: { raiz: [-0.4, 0.1, 0.75 + z], rodar: [0, -160, 0], quadril: [0, 0.02, 0], tronco: [0, 0, 0], bacia: [0, 0, 0], cabeca: [0, 0, 0], maoD: [-0.6, 1.62, 0.1], lamina: [-0.96, 0.16, 0.1], face: [0, 1, 0], maoE: [0.6, 1.62, 0.1], laminaE: [0.96, 0.16, 0.1], faceE: [0, 1, 0], peE: [0.06, 0.05, 0.2], peD: [-0.1, 0.05, -0.2] } } satisfies Omit<QuadroAPe, 'em'>;
    return [
      { em: 0.16, pose: { raiz: [-0.5, 0, 0.1 + z], quadril: [0, -0.46, 0], tronco: [10, 30, 0], bacia: [6, 20, 0], cabeca: [-6, -30, 0], maoD: [-0.1, 1.2, 0.5], lamina: [0.9, 0.1, 0.3], face: [0, 1, 0], maoE: [0.5, 1.2, -0.1], laminaE: [0.7, 0.1, -0.6], faceE: [0, 1, 0], peE: [0.08, 0, 0.4], peD: [-0.14, 0, -0.4], rodar: [0, 0, 0] } },
      { em: 0.34, ritmo: 'golpe', ...giro },
      { em: 0.46, ritmo: 'reto', pose: { raiz: [-0.3, 0.06, 0.62 + z], rodar: [0, -290, 0] } },
      { em: 0.64, ritmo: 'freio', pose: { raiz: [-0.12, 0, 0.36 + z], rodar: [0, -360, 0], quadril: [0, -0.3, 0], tronco: [8, 0, 0], bacia: [2, -10, 0], cabeca: [-8, 8, 0], maoD: [-0.6, 1.2, -0.1], lamina: [-0.8, -0.1, 0.5], maoE: [0.6, 1.2, -0.1], laminaE: [0.8, -0.1, 0.5], peE: [0.06, 0, 0.34], peD: [-0.12, 0, -0.34] } },
      { em: 1.0, pose: { raiz: [-0.02, 0, 0.62 + z], quadril: [0, -0.2, 0], tronco: [4, 0, 0], maoD: [-0.56, 1.22, 0.3], lamina: [-0.3, 0.1, 0.95], maoE: [0.56, 1.22, 0.3], laminaE: [0.3, 0.1, 0.95] } },
      { em: 1.12, pose: { maoD: [-0.62, 1.22, 0.26], lamina: [-0.42, 0.1, 0.9], maoE: [0.62, 1.22, 0.26], laminaE: [0.42, 0.1, 0.9] } },
      { em: 1.26, ritmo: 'golpe', pose: { raiz: [0, 0, 0.74 + z], quadril: [0, -0.24, 0.1], tronco: [10, 0, 0], maoD: [0.06, 1.12, 0.5], lamina: [0.62, 0.05, 0.78], maoE: [-0.06, 1.18, 0.54], laminaE: [-0.62, 0.05, 0.78] } },
      { em: 1.38, ritmo: 'freio', pose: { maoD: [0.3, 1.08, 0.42], lamina: [0.95, 0, 0.3], maoE: [-0.3, 1.16, 0.48], laminaE: [-0.95, 0, 0.3] } },
      { em: 1.6, pose: { raiz: [-0.2, 0, 0.3 + z], quadril: [0, -0.14, 0], tronco: [4, 0, 0] } },
      { em: 1.9, ritmo: 'freio', pose: { raiz: [-0.42, 0, z], maoD: [-0.56, 1.0, 0.16], lamina: [-0.5, -0.62, 0.6], face: [1, 0, 0], maoE: [0.54, 1.02, 0.16], laminaE: [0.5, -0.6, 0.62], faceE: [-1, 0, 0], tronco: [-4, 8, 0], bacia: [0, -18, 0], cabeca: [8, 14, 0], quadril: [0, -0.07, 0], peE: [0.04, 0, 0.24], peD: [-0.1, 0, -0.24], giroPeD: [0, -36, 0] } },
    ];
  },
  vitima: [
    { em: 0.26, pose: { raiz: [0, 0, 0], maoD: [-0.3, 1.7, 0.46], lamina: [-0.1, 0.9, -0.2], maoE: [0.34, 1.6, 0.46], tronco: [-6, 0, 0], bacia: [2, -6, 0], cabeca: [0, 8, 0], quadril: [0, -0.1, 0] } },
    { em: 0.42, ritmo: 'freio', pose: { raiz: [0, 0, -0.08], maoD: [-0.42, 1.7, 0.42], maoE: [0.42, 1.7, 0.42], pega: [0, 0.36, 0], tronco: [-14, 0, 0], cabeca: [-8, 0, 0] } },
    { em: 0.68, pose: { raiz: [0, 0, -0.14], maoD: [-0.36, 1.44, 0.5], maoE: [0.36, 1.44, 0.5], tronco: [4, 0, 0], cabeca: [24, -10, 0], quadril: [0, -0.14, -0.04] } },
    ...sofrer({ joelhos: 1.02, golpe: 1.26, tomba: 1.78, fim: 'brucos' }).filter((q) => q.em >= 1.02),
  ],
  decepadas: [
    { em: 0.32, parte: 'bracoD', impulso: [-0.55, 2.3, 0.75], rodopio: [3, 2, 7], fio: [-0.9, 0.3, 0.2], pausa: 0.1 },
    { em: 0.37, parte: 'bracoE', impulso: [0.85, 1.5, 0.1], rodopio: [-4, 3, -5], fio: [0.9, 0.3, 0.2] },
    { em: 1.265, parte: 'cabeca', impulso: [1.15, 1.5, 0.55], rodopio: [4, 1, -5], fio: [0.8, 0.35, 0.3] },
  ],
  closes: [{ em: 0.96, ate: 1.74, perto: 0.22, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.24, tipo: 'vento' },
    { em: 1.02, tipo: 'queda', peso: 0.8 },
    { em: 1.18, tipo: 'vento' },
    { em: 1.23, tipo: 'golpe', pausa: 0.2 },
    { em: 1.78, tipo: 'queda', peso: 1.6 },
  ],
};

/** Uma casa e um golpe só. De joelhos, o pescoço à mostra, a espada demora no alto e desce. */
const reiExecuta: Fecho = {
  dura: 2.46,
  limite: 0.72,
  atacante: (d) => [
    // O pomo no peito o põe de joelhos.
    { em: 0.24, ritmo: 'golpe', pose: { raiz: [0, 0, d - 1.05], maoD: [-0.06, 1.42, 0.46], lamina: [-0.3, 0.86, -0.4], face: [1, 0, 0], pega: [1, 0.17, 0], tronco: [12, 10, 0], bacia: [6, 0, 0], cabeca: [-10, 0, 0], quadril: [0, -0.18, 0.12], peE: [0.05, 0, 0.44], peD: [-0.1, 0, -0.3], rodar: [0, 0, 0] } },
    { em: 0.6, pose: { raiz: [0.42, 0, d - 1.2], maoD: [-0.2, 1.2, 0.36], lamina: [-0.2, 0.7, 0.68], tronco: [2, -6, 0], cabeca: [10, 20, 0], quadril: [0, -0.06, 0], peE: [0.05, 0, 0.2], peD: [-0.1, 0, -0.24] } },
    { em: 0.92, pose: { ...NO_ALTO, raiz: [0.42, 0, d - 1.2], cabeca: [16, 14, 0] } },
    // Sem pressa.
    { em: 1.14, pose: { tronco: [-18, -8, 0] } },
    { em: 1.3, ritmo: 'golpe', pose: { raiz: [0.4, 0, d - 1.12], maoD: [-0.2, 1.1, 0.5], lamina: [-0.2, -0.06, 0.98], tronco: [28, 2, 0], bacia: [10, -4, 0], cabeca: [-6, 0, 0], quadril: [0, -0.24, 0.12] } },
    { em: 1.4, ritmo: 'freio', pose: { maoD: [-0.2, 0.76, 0.46], lamina: [-0.18, -0.56, 0.8], tronco: [36, 4, 0], cabeca: [-14, 0, 0], quadril: [0, -0.34, 0.1] } },
    { em: 1.62, pose: {} },
    { em: 2.04, pose: { ...VITORIA, raiz: [0.3, 0, d - 1.5] } },
  ],
  vitima: [
    { em: 0.2, pose: { raiz: [0, 0, 0] } },
    ...sofrer({ joelhos: 0.54, golpe: 1.3, tomba: 1.84, fim: 'brucos', curva: 34 }),
  ],
  decepadas: [{ em: 1.305, parte: 'cabeca', impulso: [0.35, 0.5, 1.0], rodopio: [6, 0, -2], fio: [0, -0.6, 0.5] }],
  closes: [{ em: 0.8, ate: 1.78, perto: 0.2, onde: 'cabeca' }],
  acontecimentos: [
    { em: 0.24, tipo: 'choque', quem: 'atacante', ponto: 0, som: 'armadura' },
    { em: 0.54, tipo: 'queda', peso: 0.8 },
    { em: 1.22, tipo: 'vento' },
    { em: 1.28, tipo: 'golpe', pausa: 0.26 },
    { em: 1.84, tipo: 'queda', peso: 1.6 },
  ],
};

export function fechoDe(atacante: Tipo, vitima: Tipo): Fecho {
  if (atacante === 'peao') return vitima === 'peao' ? peaoDegola : peaoDesarma;
  return { cavalo: cavaloEmL, bispo: bispoEsmaga, torre: torreAtravessa, dama: damaEmX, rei: reiExecuta }[atacante];
}
