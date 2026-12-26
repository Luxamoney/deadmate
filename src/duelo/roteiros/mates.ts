import type { PoseReal, Quadro } from '../pose';
import type { Acontecimento, Decepada, Roteiro } from '../roteiro';
import type { Solta } from '../solta';
import { bispoContraTorre } from './bispoContraTorre';
import { cavaloContraTorre } from './cavaloContraTorre';
import { damaContraTorre } from './damaContraTorre';
import { peaoContraTorre } from './peaoContraTorre';
import { DE_BRUCOS, DE_COSTAS, DE_JOELHOS } from './quedas';
import { torreContraTorre } from './torreContraTorre';

/** O fim do rei, com os tempos contados a partir do golpe. */
interface Queda {
  dura: number;
  quadros: readonly Quadro<PoseReal>[];
  soltas: readonly Solta[];
  acontecimentos: readonly Acontecimento[];
  decepadas?: readonly Decepada[];
}

/** Tenta continuar de pé: apoia-se na espada, a coroa cai primeiro e ele vai atrás dela. A espada fica. */
const apoiadoNaEspada: Queda = {
  dura: 2.35,
  quadros: [
    { em: 0.14, ritmo: 'freio', pose: { raiz: [0, 0, -0.16], tronco: [-16, 0, 0], cabeca: [-28, 0, 0], bacia: [-2, -6, 0], quadril: [0, -0.14, -0.12], pega: [0, 0.17, 0], maoE: [0.2, 1.42, 0.24], maoD: [-0.46, 1.24, 0.26], lamina: [-0.3, -0.3, 0.9], face: [1, 0, 0], peE: [0.06, 0, 0.3], giroPeE: [0, 0, 0], peD: [-0.12, 0, -0.38], giroPeD: [0, -36, 0] } },
    // A ponta acha o chão.
    { em: 0.42, pose: { raiz: [0, 0, -0.2], tronco: [16, -4, 0], cabeca: [16, 6, 0], quadril: [0, -0.24, -0.04], maoD: [-0.3, 1.18, 0.46], lamina: [0.02, -1, 0.04], face: [0, 0, 1], maoE: [0.12, 1.24, 0.24] } },
    { em: 0.78, pose: { ...DE_JOELHOS, bacia: [4, -6, 0], tronco: [10, -8, 0], cabeca: [10, 4, 0], maoD: [-0.3, 1.16, 0.44], lamina: [0.02, -1, 0.04], face: [0, 0, 1], maoE: [0.14, 0.94, 0.26] } },
    // Olha uma última vez para quem o venceu.
    { em: 1.06, pose: { tronco: [2, -6, 0], cabeca: [-26, 0, 0] } },
    { em: 1.26, pose: { tronco: [16, -4, 4], cabeca: [34, 0, 6], maoD: [-0.32, 1.12, 0.42], maoE: [0.3, 0.7, 0.24] } },
    { em: 1.4, pose: { maoD: [-0.42, 0.9, 0.36], tronco: [24, 0, 6] } },
    { em: 1.68, ritmo: 'golpe', pose: { ...DE_BRUCOS, rodar: [0, 34, 0], maoD: [-0.5, 0.18, 0.1], maoE: [0.6, 0.2, 0.3] } },
    { em: 1.77, ritmo: 'freio', pose: { quadril: [0.02, -0.95, -0.36] } },
    { em: 1.88, pose: { quadril: [0.02, -0.99, -0.36], cabeca: [2, 42, 0] } },
  ],
  soltas: [
    { em: 1.2, oque: 'coroa', impulso: [0.35, 0.5, 1.0], voltas: 1, rumo: 70 },
    { em: 1.32, oque: 'direita', impulso: [0, 0, 0], voltas: 0, rumo: 0, cravar: true },
  ],
  acontecimentos: [
    { em: 0.42, tipo: 'choque', quem: 'vitima', ponto: 0.98, som: 'machado' },
    { em: 0.78, tipo: 'queda', quem: 'vitima', peso: 0.7 },
    { em: 1.24, tipo: 'jorro', quantas: 60 },
    { em: 1.68, tipo: 'queda', peso: 1.8 },
  ],
};

/** O golpe o tira do chão. A coroa sobe, a espada crava longe, o tabuleiro racha; ele ainda tenta erguer a cabeça. */
const arrancadoDoChao: Queda = {
  dura: 2.1,
  quadros: [
    { em: 0.12, ritmo: 'freio', pose: { raiz: [0, 0.16, -0.3], rodar: [-24, 10, 0], quadril: [0, -0.06, -0.12], bacia: [6, 0, 0], tronco: [22, 8, 0], cabeca: [26, 0, 0], pega: [0, 0.17, 0], maoD: [-0.6, 1.4, 0.44], lamina: [-0.5, 0.3, 0.8], face: [1, 0, 0], maoE: [0.6, 1.44, 0.46], peE: [0.08, 0.1, 0.4], giroPeE: [20, 0, 0], peD: [-0.12, 0.08, 0.3], giroPeD: [24, -10, 0] } },
    { em: 0.44, ritmo: 'golpe', pose: { ...DE_COSTAS, raiz: [0, 0, -0.7], rodar: [0, 10, 0] } },
    { em: 0.56, ritmo: 'freio', pose: { raiz: [0, 0.08, -0.84], quadril: [0, -0.94, -0.05], cabeca: [26, -10, 0], peE: [0.12, 0.02, 0.8], peD: [-0.04, 0.06, 0.62] } },
    { em: 0.7, ritmo: 'golpe', pose: { raiz: [0, 0, -0.92], quadril: [0, -1.02, -0.05], cabeca: [8, -20, 0], peE: [0.1, -0.12, 0.92], peD: [-0.02, -0.1, 0.74] } },
    // Procura a coroa com a mão.
    { em: 1.16, pose: { tronco: [20, -6, 0], cabeca: [34, 20, 0], maoE: [0.62, 0.5, -0.1] } },
    { em: 1.36, ritmo: 'golpe', pose: { tronco: [4, -4, 0], cabeca: [8, 36, 0], maoE: [0.74, 0.16, -0.24] } },
  ],
  soltas: [
    { em: 0.05, oque: 'coroa', impulso: [0.55, 3.1, -0.5], voltas: 3, rumo: 120 },
    { em: 0.08, oque: 'direita', impulso: [-0.7, 2.4, -0.1], voltas: 2, rumo: -30, cravar: true },
  ],
  acontecimentos: [
    { em: 0.1, tipo: 'jorro', quantas: 80 },
    { em: 0.44, tipo: 'queda', peso: 2.1, racha: true },
    { em: 0.7, tipo: 'queda', peso: 0.8 },
    { em: 1.36, tipo: 'queda', peso: 0.35 },
  ],
};

/** Perde o braço da espada, a coroa vai até o pé de quem venceu, e ele tomba de lado, duro, como a peça que se deita no fim da partida. */
const deitado = (decepadas: readonly Decepada[], rumo = 60): Queda => ({
  dura: 2.4,
  decepadas,
  quadros: [
    { em: 0.14, ritmo: 'freio', pose: { raiz: [0, 0, -0.14], tronco: [-14, -26, 0], cabeca: [-10, 0, 0], bacia: [-2, -6, 0], quadril: [0, -0.14, -0.1], pega: [0, 0.17, 0], maoE: [0.46, 1.3, 0.26], maoD: [-0.42, 1.5, 0.34], peE: [0.06, 0, 0.3], giroPeE: [0, 0, 0], peD: [-0.12, 0, -0.38], giroPeD: [0, -36, 0] } },
    // Procura a espada e não acha a mão.
    { em: 0.44, pose: { raiz: [0, 0, -0.18], maoD: [-0.32, 1.4, 0.46], maoE: [0.06, 1.24, 0.4], tronco: [8, -8, 0], cabeca: [28, -16, 0], quadril: [0, -0.2, -0.06] } },
    { em: 0.8, ritmo: 'golpe', pose: { ...DE_JOELHOS, bacia: [2, -4, 0], tronco: [6, 0, 0], cabeca: [16, 0, 0], maoD: [-0.44, 1.02, 0.26], maoE: [0.3, 0.92, 0.3] } },
    // Olha uma última vez para quem o venceu.
    { em: 1.08, pose: { tronco: [-4, 0, 0], cabeca: [-22, 0, 0] } },
    { em: 1.34, pose: { tronco: [0, 0, 8], cabeca: [0, 0, 6], maoE: [0.4, 0.7, 0.16] } },
    { em: 1.72, ritmo: 'golpe', pose: { quadril: [-0.18, -1.0, -0.1], bacia: [0, 0, 84], tronco: [2, 0, 2], cabeca: [4, 0, 2], maoD: [-0.62, 0.2, 0.3], maoE: [-0.2, 0.42, 0.34], peE: [0.62, 0.02, -0.16], giroPeE: [0, 0, 84], peD: [0.78, -0.12, 0.1], giroPeD: [0, 0, 84] } },
    { em: 1.8, ritmo: 'freio', pose: { quadril: [-0.18, -0.95, -0.1] } },
    { em: 1.9, pose: { quadril: [-0.18, -0.99, -0.1] } },
  ],
  soltas: [{ em: 0.62, oque: 'coroa', impulso: [0.25, 0.7, 1.05], voltas: 1, rumo }],
  acontecimentos: [
    { em: 0.8, tipo: 'queda', quem: 'vitima', peso: 0.8 },
    { em: 1.72, tipo: 'queda', peso: 1.9 },
  ],
});

const bracoDaEspada = { em: 0.015, parte: 'bracoD', impulso: [-0.8, 2.3, 0.4], rodopio: [3, 2, 6], fio: [-0.8, 0.2, 0.4] } satisfies Decepada;

/** Arrancado do chão, a espada vai embora com o braço. */
const arrancadoSemBraco: Queda = {
  ...arrancadoDoChao,
  decepadas: [{ ...bracoDaEspada, impulso: [-0.9, 3.0, 0.5], esmaga: true }],
  soltas: arrancadoDoChao.soltas.filter((s) => s.oque === 'coroa'),
};

/** O rei defende com a espada longa o que a torre defendia com o martelo; o fim é só dele. */
function contraORei(base: Roteiro, queda: Queda, abertura = base.abertura): Roteiro {
  const { vitima } = base;
  if (vitima.quem !== 'pesado') throw new Error('O rei precisa de uma defesa de duas mãos');
  const golpe = base.acontecimentos.flatMap((a) => (a.tipo === 'golpe' ? [a] : []))[0]!;
  const depois = <T extends { em: number }>(coisas: readonly T[]): T[] => coisas.map((c) => ({ ...c, em: golpe.em + c.em }));
  return {
    ...base,
    duracao: golpe.em + queda.dura,
    abertura,
    vitima: {
      quem: 'soberano',
      quadros: [...vitima.quadros.filter((q) => q.em < golpe.em + 0.05), ...depois(queda.quadros)],
      soltas: depois(queda.soltas),
    },
    acontecimentos: [
      ...base.acontecimentos.filter((a) => a.em < golpe.em).map((a): Acontecimento => (a.tipo === 'choque' && a.quem === 'vitima' ? { ...a, som: 'machado' } : a)),
      { ...golpe, pausa: 0.42, ...(queda.decepadas && { ferida: 'peito' as const }) },
      ...depois(queda.acontecimentos),
    ],
    ...(queda.decepadas && { decepadas: depois(queda.decepadas) }),
  };
}

/** Xeque-mate: o rei nunca é capturado, mas quem dá o mate o derruba. */
export const MATES = {
  peao: contraORei(peaoContraTorre, apoiadoNaEspada, 1.4),
  bispo: contraORei(bispoContraTorre, apoiadoNaEspada, 1.42),
  dama: contraORei(damaContraTorre, apoiadoNaEspada, 1.56),
  torre: { ...contraORei(torreContraTorre, arrancadoDoChao), recuo: 0.55 },
  cavalo: { ...contraORei(cavaloContraTorre, arrancadoDoChao), recuo: 0.55 },
} as const;

/** Com a violência completa, o rei perde o braço da espada; cada peça tira de um jeito. */
export const MATES_COMPLETOS = {
  peao: contraORei(peaoContraTorre, deitado([bracoDaEspada]), 1.4),
  bispo: contraORei(bispoContraTorre, deitado([{ ...bracoDaEspada, impulso: [-1.1, 2.0, -0.3], esmaga: true }], 100), 1.42),
  // A rainha leva os dois braços.
  dama: contraORei(damaContraTorre, deitado([bracoDaEspada, { em: 0.05, parte: 'bracoE', impulso: [0.9, 1.6, 0.2], rodopio: [-4, 3, -5], fio: [0.8, 0.3, 0.3] }], 20), 1.56),
  torre: { ...contraORei(torreContraTorre, arrancadoSemBraco), recuo: 0.55 },
  cavalo: { ...contraORei(cavaloContraTorre, { ...arrancadoSemBraco, decepadas: [{ ...bracoDaEspada, impulso: [-1.2, 2.6, 1.0] }] }), recuo: 0.55 },
} as const;
