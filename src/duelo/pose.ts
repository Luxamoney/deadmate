/**
 * Pose de um guerreiro, em metros e graus, no espaço dele:
 * frente em +z, esquerda em +x, alto em +y, origem no chão entre os pés.
 */
export type V3 = readonly [number, number, number];

export interface Pose {
  /** Deslocamento do corpo inteiro. */
  raiz: V3;
  /** Deslocamento do quadril em relação à postura ereta. */
  quadril: V3;
  /** Rotação do quadril: inclinar para a frente, girar para a esquerda, tombar para a direita. */
  bacia: V3;
  /** Rotação do tronco somada à do quadril. */
  tronco: V3;
  cabeca: V3;
  /** Punho da mão direita, direção da lâmina e direção da face larga dela. */
  maoD: V3;
  lamina: V3;
  face: V3;
  /** Punho da mão esquerda e direção para onde o escudo aponta. */
  maoE: V3;
  escudo: V3;
  /** Deslocamento dos tornozelos, em relação à postura ereta. */
  peD: V3;
  peE: V3;
  /** Rotação dos pés: ponta para baixo, girar para a esquerda, tombar. */
  giroPeD: V3;
  giroPeE: V3;
}

/** Pose de quem segura a arma com as duas mãos. */
export interface PosePesada extends Pose {
  /** Mão esquerda no cabo (1) ou solta em `maoE` (0), e distância entre as mãos. */
  pega: V3;
}

/** Pose de quem pode girar o corpo inteiro. */
export interface PoseGirante extends Pose {
  /** Giro no ar ou nos pés: para a frente, para a esquerda, para a direita. */
  rodar: V3;
}

/** Pose de quem luta com uma espada em cada mão. */
export interface PoseDupla extends PoseGirante {
  /** Direção da lâmina da mão esquerda e da face larga dela. */
  laminaE: V3;
  faceE: V3;
}

/** Pose do rei: espada longa nas duas mãos. */
export type PoseReal = PosePesada & PoseGirante;

/**
 * Pose de quem luta montado, no mesmo espaço: origem no chão, sob o meio do cavalo.
 * Ângulos em graus; nas patas, positivo leva para trás.
 */
export interface PoseMontada {
  raiz: V3;
  /** Inclinar (negativo empina), girar para a esquerda, tombar para a direita. */
  corpo: V3;
  /** Ciclos já galopados e amplitude, de 0 a 1. */
  galope: V3;
  pescoco: V3;
  cabeca: V3;
  /** Patas da frente: ângulo da coxa, dobra do joelho, diferença entre as duas. */
  maos: V3;
  /** Patas de trás, do mesmo jeito. */
  pernas: V3;
  /** Quanto as duas partes do rabo levantam. */
  rabo: V3;
  tronco: V3;
  elmo: V3;
  /** Mão direita, direção do cabo até a lâmina e direção do fio, com quem monta ereto. */
  mao: V3;
  machado: V3;
  fio: V3;
}

/** Como o movimento chega neste quadro. */
export type Ritmo = 'suave' | 'golpe' | 'freio' | 'reto';

export interface Quadro<P = Pose> {
  em: number;
  ritmo?: Ritmo;
  /** O que não for citado continua como no quadro anterior. */
  pose: Partial<P>;
}

export const GUARDA: Pose = {
  raiz: [0, 0, 0],
  quadril: [0, -0.1, 0],
  bacia: [2, -22, 0],
  tronco: [6, -8, 0],
  cabeca: [0, 28, 0],
  maoD: [-0.44, 1.3, 0.12],
  lamina: [0.22, 0.72, 0.65],
  face: [1, 0, 0],
  maoE: [0.24, 1.34, 0.4],
  escudo: [0.2, 0.05, 1],
  peD: [-0.08, 0, -0.26],
  peE: [0.02, 0, 0.26],
  giroPeD: [0, -40, 0],
  giroPeE: [0, 0, 0],
};

export const GUARDA_PESADA: PosePesada = {
  ...GUARDA,
  quadril: [0, -0.14, 0],
  maoD: [-0.22, 1.28, 0.36],
  lamina: [-0.45, 0.82, 0.28],
  maoE: [0.4, 1.2, 0.3],
  pega: [1, 0.4, 0],
  peD: [-0.12, 0, -0.28],
  peE: [0.06, 0, 0.28],
};

export const GUARDA_DUPLA: PoseDupla = {
  ...GUARDA,
  quadril: [0, -0.16, 0],
  bacia: [2, -28, 0],
  tronco: [6, -6, 0],
  cabeca: [0, 32, 0],
  maoD: [-0.46, 1.16, 0.14],
  lamina: [0.1, -0.2, 0.97],
  maoE: [0.26, 1.5, 0.4],
  laminaE: [-0.34, 0.5, 0.8],
  faceE: [-1, 0, 0],
  rodar: [0, 0, 0],
  peD: [-0.1, 0, -0.34],
  peE: [0.04, 0, 0.32],
};

export const GUARDA_REAL: PoseReal = {
  ...GUARDA,
  quadril: [0, -0.1, 0],
  bacia: [2, -24, 0],
  tronco: [2, -4, 0],
  cabeca: [0, 26, 0],
  maoD: [-0.14, 1.16, 0.4],
  lamina: [-0.1, 0.8, 0.58],
  maoE: [0.4, 1.2, 0.3],
  pega: [1, 0.17, 0],
  rodar: [0, 0, 0],
  peD: [-0.1, 0, -0.26],
  peE: [0.04, 0, 0.28],
};

export const MONTADO: PoseMontada = {
  raiz: [0, 0, 0],
  corpo: [0, 0, 0],
  galope: [0, 0, 0],
  pescoco: [0, 0, 0],
  cabeca: [0, 0, 0],
  maos: [0, 0, 0],
  pernas: [0, 0, 0],
  rabo: [0, 0, 0],
  tronco: [4, 0, 0],
  elmo: [-18, 0, 0],
  mao: [-0.6, 1.86, 0.12],
  machado: [-0.15, 0.85, 0.5],
  fio: [0, -0.5, 0.85],
};

const RITMOS: Record<Ritmo, (t: number) => number> = {
  reto: (t) => t,
  suave: (t) => t * t * (3 - 2 * t),
  golpe: (t) => t ** 2.4,
  freio: (t) => 1 - (1 - t) ** 2.6,
};

const misturar = (a: V3, b: V3, t: number): V3 => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

export type Trilha<P = Pose> = (tempo: number) => P;

/** Transforma quadros parciais em uma função contínua do tempo. */
export function criarTrilha(quadros: readonly Quadro[]): Trilha;
export function criarTrilha<P extends object>(quadros: readonly Quadro<P>[], base: P): Trilha<P>;
export function criarTrilha(quadros: readonly Quadro<object>[], base: object = GUARDA): Trilha<object> {
  if (!quadros.length) throw new Error('Trilha sem quadros');
  let anterior = base as Record<string, V3>;
  const completos = quadros.map((q, i) => {
    if (i > 0 && q.em <= quadros[i - 1]!.em) throw new Error(`Quadro fora de ordem em ${q.em}`);
    anterior = { ...anterior, ...q.pose };
    return { em: q.em, ritmo: RITMOS[q.ritmo ?? 'suave'], pose: anterior };
  });
  return (tempo) => {
    const i = completos.findIndex((q) => q.em >= tempo);
    if (i === 0) return completos[0]!.pose;
    if (i < 0) return completos.at(-1)!.pose;
    const a = completos[i - 1]!;
    const b = completos[i]!;
    const t = b.ritmo((tempo - a.em) / (b.em - a.em));
    const pose: Record<string, V3> = {};
    for (const k of Object.keys(base)) pose[k] = misturar(a.pose[k]!, b.pose[k]!, t);
    return pose;
  };
}
