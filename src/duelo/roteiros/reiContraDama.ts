import type { Roteiro } from '../roteiro';
import { damaContraDama } from './damaContraDama';
import { AO_LADO, NO_ALTO, VITORIA } from './posesDoRei';
import { DE_JOELHOS } from './quedas';

const { vitima } = damaContraDama;
if (vitima.quem !== 'duelista') throw new Error('Esperava a dama');

/** Coroa contra coroa. Ele segura as investidas, arranca a guarda e corta uma vez só: por um instante, nada acontece. */
export const reiContraDama: Roteiro = {
  duracao: 3.4,
  inicioRapido: 1.0,
  distancia: 2.25,
  abertura: 1.44,
  direita: 'atacante',

  atacante: { quem: 'soberano', quadros: [
    { em: 0, pose: { ...VITORIA, raiz: [0, 0, -0.1] } },
    { em: 0.3, pose: { raiz: [0, 0, 0], maoD: [-0.3, 1.2, 0.34], lamina: [-0.3, 0.6, 0.74], face: [1, 0, 0], quadril: [0, -0.14, 0], bacia: [2, -20, 0], tronco: [2, -10, 0], cabeca: [-2, 28, 0], peE: [0.05, 0, 0.28], giroPeE: [0, 0, 0], peD: [-0.1, 0, -0.28], giroPeD: [0, -40, 0] } },
    // Uma parada para cada espada, e as duas juntas no meio.
    { em: 0.48, ritmo: 'golpe', pose: { maoD: [-0.2, 1.36, 0.46], lamina: [-0.3, 0.72, 0.62], tronco: [4, -14, 0] } },
    { em: 0.66, ritmo: 'golpe', pose: { maoD: [0.04, 1.36, 0.46], lamina: [0.34, 0.72, 0.6], tronco: [4, 12, 0], cabeca: [-4, 8, 0] } },
    { em: 0.86, ritmo: 'golpe', pose: { maoD: [-0.28, 1.48, 0.44], lamina: [0.8, 0.5, 0.34], face: [0, -0.5, 0.86], tronco: [6, 2, 0], bacia: [3, -12, 0], cabeca: [-6, 10, 0], quadril: [0, -0.2, 0.08] } },
    { em: 1.0, pose: { raiz: [0, 0, 0.06], quadril: [0, -0.26, 0.04] } },
    // Recua do rodopio com a lâmina de pé.
    { em: 1.18, ritmo: 'freio', pose: { raiz: [0, 0, -0.16], maoD: [-0.16, 1.28, 0.4], lamina: [-0.06, 0.94, 0.34], face: [1, 0, 0], tronco: [-8, -4, 0], cabeca: [4, 18, 0], quadril: [0, -0.18, -0.08] } },
    { em: 1.38, pose: { ...AO_LADO, raiz: [0, 0, -0.06] } },
    // Arranca as duas espadas de lado.
    { em: 1.56, ritmo: 'golpe', pose: { raiz: [0, 0, 0.16], maoD: [-0.06, 1.42, 0.5], lamina: [0.06, 0.26, 0.96], tronco: [8, 14, 0], bacia: [4, -4, 0], cabeca: [-4, 0, 0], quadril: [0, -0.2, 0.14], peE: [0.05, 0, 0.42] } },
    { em: 1.73, pose: { ...NO_ALTO, raiz: [0, 0, 0.16] } },
    // O corte.
    { em: 1.86, ritmo: 'golpe', pose: { raiz: [0, 0, 0.34], maoD: [-0.06, 1.44, 0.52], lamina: [0.06, 0.1, 0.99], tronco: [20, 6, 0], bacia: [7, -4, 0], cabeca: [-10, 0, 0], quadril: [0, -0.26, 0.2], peE: [0.05, 0, 0.48], giroPeD: [22, -40, 0] } },
    { em: 1.96, ritmo: 'reto', pose: { maoD: [0.06, 0.94, 0.48], lamina: [0.3, -0.62, 0.72], tronco: [36, 14, 0], cabeca: [-22, -6, 0], quadril: [0, -0.4, 0.16] } },
    // Fica abaixado enquanto a cena para.
    { em: 2.2, pose: { cabeca: [-10, -10, 0] } },
    { em: 2.56, pose: { raiz: [-0.1, 0, 0.12], maoD: [-0.24, 1.1, 0.36], lamina: [-0.3, -0.5, 0.8], tronco: [8, -4, 0], cabeca: [0, 14, 0], quadril: [0, -0.16, 0.04], giroPeD: [0, -36, 0] } },
    { em: 2.92, pose: { ...VITORIA, raiz: [-0.1, 0, 0] } },
  ] },

  vitima: { quem: 'duelista', quadros: [
    ...vitima.quadros.filter((q) => q.em <= 1.85),
    // Não sente o corte na hora.
    { em: 1.98, ritmo: 'freio', pose: { tronco: [-8, 0, 0], cabeca: [-12, 0, 0], quadril: [0, -0.14, -0.08], maoD: [-0.56, 1.2, 0.16], lamina: [-0.4, -0.3, 0.86], maoE: [0.54, 1.22, 0.16], laminaE: [0.4, -0.3, 0.86] } },
    { em: 2.24, pose: { tronco: [-4, 0, 0], cabeca: [2, 0, 0], maoD: [-0.42, 1.0, 0.2], maoE: [0.4, 1.0, 0.2] } },
    // De uma vez, as forças acabam.
    { em: 2.4, ritmo: 'freio', pose: { tronco: [-18, 8, 6], cabeca: [-36, 0, 8], maoD: [-0.6, 1.16, 0.02], maoE: [0.6, 1.2, 0.02], quadril: [0, -0.2, -0.12] } },
    { em: 2.6, pose: { ...DE_JOELHOS, tronco: [6, 6, 10], cabeca: [30, 0, 12] } },
    { em: 2.86, ritmo: 'golpe', pose: { rodar: [0, 400, 0], quadril: [0.14, -0.98, -0.2], bacia: [38, 20, 74], tronco: [10, 0, 6], cabeca: [16, 10, 16], maoD: [-0.3, 0.2, 0.5], maoE: [0.5, 0.24, 0.5], peE: [0.1, -0.04, -0.5], giroPeE: [60, 0, 30], peD: [0, -0.1, -0.7], giroPeD: [60, 0, 30] } },
    { em: 2.94, ritmo: 'freio', pose: { quadril: [0.14, -0.95, -0.2] } },
    { em: 3.02, pose: { quadril: [0.14, -0.98, -0.2], cabeca: [22, 16, 20] } },
  ], soltas: [
    { em: 2.12, oque: 'esquerda', impulso: [0.25, 0.1, 0.1], voltas: 0, rumo: 60 },
    { em: 2.28, oque: 'direita', impulso: [-0.3, 0.1, 0.1], voltas: 0, rumo: -40 },
    { em: 2.36, oque: 'coroa', impulso: [0.3, 1.5, -0.7], voltas: 2, rumo: 150 },
  ] },

  acontecimentos: [
    { em: 0.2, tipo: 'passo' },
    { em: 0.4, tipo: 'vento' },
    { em: 0.48, tipo: 'choque', quem: 'vitima', ponto: 0.7, som: 'espada' },
    { em: 0.66, tipo: 'choque', quem: 'vitima', mao: 'esquerda', ponto: 0.7, som: 'espada' },
    { em: 0.86, tipo: 'choque', quem: 'vitima', som: 'espada' },
    { em: 1.1, tipo: 'vento' },
    { em: 1.22, tipo: 'vento' },
    { em: 1.56, tipo: 'choque', quem: 'atacante', ponto: 0.75, som: 'machado' },
    { em: 1.76, tipo: 'vento' },
    { em: 1.86, tipo: 'golpe', pausa: 0.34 },
    { em: 2.38, tipo: 'jorro', quantas: 150, som: 'corte', pausa: 0.12 },
    { em: 2.86, tipo: 'queda', peso: 1.1 },
  ],
};
