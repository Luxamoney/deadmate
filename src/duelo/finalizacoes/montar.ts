import type { Tipo } from '../../regras/regras';
import { type PoseMontada, type Quadro, type V3 } from '../pose';
import type { Acontecimento, Decepada, Papel, Roteiro } from '../roteiro';
import { damaDecepaTorre } from './damaDecepaTorre';
import { fechoDe, PEAO_DE_PASSAGEM } from './fechos';
import { GUARDAS, type QuadroAPe } from './quedas';

/** Folga entre o último choque do duelo comum e o começo do fecho. */
const FOLGA = 0.06;

/** Junta o começo de um papel com o fecho, sem que voltas ou galopes já dados se desfaçam. */
function emendar(papel: Papel, corte: number, fecho: readonly (QuadroAPe | Quadro<PoseMontada>)[]): Papel {
  const antes = (papel.quadros as readonly Quadro<Record<string, V3>>[]).filter((q) => q.em <= corte);
  const ultimo = (chave: string): V3 => [...antes].reverse().find((q) => q.pose[chave])?.pose[chave] ?? [0, 0, 0];
  const voltas = ultimo('rodar').map((g) => Math.round(g / 360) * 360) as unknown as V3;
  const ciclos = ultimo('galope')[0];
  const depois = (fecho as readonly Quadro<Record<string, V3>>[]).map((q, i) => {
    const guarda = i || papel.quem === 'cruzado' ? {} : { ...GUARDAS[papel.quem], rodar: [0, 0, 0] as V3 };
    const pose: Record<string, V3> = { ...guarda, ...(q.pose as Record<string, V3>) };
    if (pose.rodar) pose.rodar = pose.rodar.map((g, k) => g + voltas[k]!) as unknown as V3;
    if (pose.galope) pose.galope = [pose.galope[0] + ciclos, pose.galope[1], pose.galope[2]];
    return { ...q, em: corte + q.em, pose };
  });
  return { quem: papel.quem, quadros: [...antes, ...depois] } as unknown as Papel;
}

const depoisDe = <T extends { em: number }>(corte: number, coisas: readonly T[]): T[] =>
  coisas.map((c) => ({ ...c, em: c.em + corte, ...('ate' in c ? { ate: (c.ate as number) + corte } : {}) }));

/** O que o golpe final do duelo comum leva, pela altura em que cada arma passa. Na falta, o braço da arma. */
const LEVA_A_CABECA: Partial<Record<Tipo, readonly Tipo[]>> = {
  peao: ['bispo', 'torre', 'dama'],
  bispo: ['peao', 'torre', 'cavalo', 'dama'],
  torre: ['bispo', 'dama'],
  dama: ['bispo', 'torre', 'cavalo', 'dama'],
  rei: ['peao', 'torre', 'cavalo', 'dama'],
};

/** O duelo comum continua igual, mas o golpe final corta: leva a cabeça ou o braço da arma. De quem está montado, nunca do cavalo. */
export function comCorte(base: Roteiro, atacante: Tipo, vitima: Tipo): Roteiro {
  const golpe = base.acontecimentos.find((a) => a.tipo === 'golpe')!.em;
  const esmaga = atacante === 'bispo' || atacante === 'torre';
  const cabeca = LEVA_A_CABECA[atacante]?.includes(vitima);
  const decepada: Decepada = cabeca
    ? { em: golpe + 0.02, parte: 'cabeca', impulso: [-1.1, 1.0, 0.7], rodopio: [4, 1, 4], fio: [-0.8, 0.4, 0.2], esmaga }
    : { em: golpe + 0.02, parte: 'bracoD', impulso: [-1.0, 1.3, 0.5], rodopio: [3, 1, 4], fio: [-0.7, 0.3, 0.3], esmaga };
  // Sem um braço, o golpe também precisa entrar no corpo.
  const acontecimentos = base.acontecimentos.map((a) => (a.tipo === 'golpe' && !cabeca ? { ...a, ferida: 'peito' as const } : a));
  return { ...base, acontecimentos, decepadas: [decepada] };
}

/** `dePassagem`: en passant. */
export function montarFinalizacao(base: Roteiro, atacante: Tipo, vitima: Tipo, dePassagem = false): Roteiro {
  if (vitima === 'cavalo') return comCorte(base, atacante, vitima);
  if (atacante === 'dama' && vitima === 'torre') return damaDecepaTorre;
  const fecho = dePassagem ? PEAO_DE_PASSAGEM : fechoDe(atacante, vitima);
  // O duelo comum é interrompido logo depois do último choque que cabe no tempo.
  const choque = [...base.acontecimentos].reverse().find((a) => (a.tipo === 'choque' || a.tipo === 'queda') && a.em <= fecho.limite - FOLGA);
  const corte = (choque?.em ?? Math.min(0.5, fecho.limite - FOLGA)) + FOLGA;
  const papel = emendar(base.vitima, corte, fecho.vitima);
  const cabeca = fecho.decepadas.find((d) => d.parte === 'cabeca');
  if (papel.quem === 'duelista' || papel.quem === 'soberano') {
    // A coroa se solta um instante antes e rola até o pé de quem venceu.
    const quando = corte + (cabeca ? cabeca.em - 0.005 : fecho.acontecimentos.find((a) => a.tipo === 'golpe')!.em + 0.05);
    papel.soltas = [{ em: quando, oque: 'coroa', impulso: [0.2, 1.7, 1.15], voltas: 2, rumo: 60 }];
  }
  return {
    duracao: corte + fecho.dura,
    inicioRapido: Math.max(0, corte - 0.2),
    distancia: base.distancia,
    abertura: Math.max(base.abertura, 1.4),
    direita: fecho.direita ?? base.direita,
    recuo: fecho.recuo ?? base.recuo,
    atacante: emendar(base.atacante, corte, fecho.atacante(base.distancia)),
    vitima: papel,
    acontecimentos: [...base.acontecimentos.filter((a) => a.em <= corte), ...depoisDe<Acontecimento>(corte, fecho.acontecimentos)],
    decepadas: depoisDe(corte, fecho.decepadas),
    closes: depoisDe(corte, fecho.closes ?? []),
  };
}
