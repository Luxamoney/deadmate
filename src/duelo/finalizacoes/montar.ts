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

/** Contra quem está montado, o duelo aprovado continua igual; o golpe final leva a cabeça ou o braço do cavaleiro, nunca o cavalo. */
function contraMontado(base: Roteiro, atacante: Tipo): Roteiro {
  const golpe = base.acontecimentos.find((a) => a.tipo === 'golpe')!.em;
  const esmaga = atacante === 'bispo' || atacante === 'torre';
  const decepadas: Decepada[] =
    atacante === 'peao' || atacante === 'torre'
      ? [{ em: golpe + 0.02, parte: 'bracoD', impulso: [-1.0, 1.9, 0.5], rodopio: [4, 1, 5], fio: [-0.7, 0.3, 0.3], esmaga }]
      : [{ em: golpe + 0.02, parte: 'cabeca', impulso: [-1.0, 1.7, 0.7], rodopio: [5, 1, 5], fio: [-0.8, 0.4, 0.2], esmaga }];
  // Sem um braço, o golpe também precisa entrar no corpo.
  const acontecimentos = base.acontecimentos.map((a) => (a.tipo === 'golpe' && decepadas[0]!.parte !== 'cabeca' ? { ...a, ferida: 'peito' as const } : a));
  return { ...base, acontecimentos, decepadas };
}

/** `dePassagem`: en passant. */
export function montarFinalizacao(base: Roteiro, atacante: Tipo, vitima: Tipo, dePassagem = false): Roteiro {
  if (vitima === 'cavalo') return contraMontado(base, atacante);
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
