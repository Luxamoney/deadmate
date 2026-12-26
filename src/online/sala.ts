import type { Cor } from '../regras/regras';

/** Quem criou a sala senta em `a`; quem entrou, em `b`. As cores se invertem a cada revanche. */
export type Assento = 'a' | 'b';

export interface LanceGravado {
  /** Origem, destino e promoção, como "e7e8q". */
  l: string;
  /** Hora do servidor, em milissegundos. */
  t: number;
}

export interface Fim {
  motivo: 'desistencia' | 'acordo' | 'tempo' | 'abandono' | 'invalido';
  /** Quem causou o fim: desistiu, estourou o tempo, sumiu ou trapaceou. */
  por: Assento;
}

/** No lance `i`: quem ofereceu um empate ou, em outro campo, quem recusou o que recebeu. */
export interface NoLance {
  por: Assento;
  i: number;
}

/** Uma sala como está no banco. As regras de acesso ficam em database.rules.json. */
export interface Sala {
  criada: number;
  /** Veio da busca automática, e não de um convite. */
  publica: boolean;
  /** Tempo de cada lado em milissegundos; 0 é sem relógio. */
  relogio: number;
  /** 0 se `a` começa de brancas; 1 se é `b`. */
  primeiro: 0 | 1;
  comecou?: boolean;
  assentos: { a: { uid: string; nome: string }; b?: { uid: string; nome: string } };
  /** true com a pessoa conectada; a hora da queda quando não está. */
  presenca?: Partial<Record<Assento, true | number>>;
  /** Número da partida que cada um já aceitou jogar. */
  pronto?: Partial<Record<Assento, number>>;
  jogos?: Record<string, { lances?: Record<string, LanceGravado>; fim?: Fim; proposta?: NoLance; recusa?: NoLance }>;
}

export const VALIDADE = 7 * 24 * 60 * 60 * 1000;

export const outroAssento = (a: Assento): Assento => (a === 'a' ? 'b' : 'a');

/** Depois de uma recusa, cada lado joga cinco lances antes de uma nova proposta da mesma pessoa. */
export const ESPERA_DO_EMPATE = 10;

export type Empate = 'proposto' | 'recebido' | 'recusado' | 'aguardar' | null;

/** Como está o empate para quem senta em `assento`, com `lances` já jogados. As regras do banco repetem estas condições. */
export function empatePara(assento: Assento, { proposta, recusa }: { proposta?: NoLance; recusa?: NoLance }, lances: number): Empate {
  const recusei = recusa?.por === assento && recusa.i === lances;
  const recusado = recusa && recusa.por !== assento ? lances - recusa.i : ESPERA_DO_EMPATE;
  // Um lance novo derruba a proposta.
  if (proposta?.i === lances) {
    if (proposta.por !== assento) {
      if (!recusei) return 'recebido';
    } else if (recusado > 0) return 'proposto';
  }
  if (recusado >= ESPERA_DO_EMPATE) return null;
  return recusado === 0 ? 'recusado' : 'aguardar';
}

/** Na busca, a partida só vale depois que quem esperava confirma que ainda está ali. */
export const cheia = (s: Sala): boolean => !!s.assentos.b && (!s.publica || !!s.comecou);

/** A revanche começa quando os dois aceitam. */
export const jogoAtual = (s: Sala): number => Math.min(s.pronto?.a ?? 0, s.pronto?.b ?? 0);

export function corDe(s: Pick<Sala, 'primeiro'>, assento: Assento, jogo: number): Cor {
  const comecaA = (s.primeiro + jogo) % 2 === 0;
  return comecaA === (assento === 'a') ? 'brancas' : 'pretas';
}

/** O banco devolve chaves 0, 1, 2… como lista ou como objeto, conforme o caso. */
export function lancesDe(s: Sala, jogo: number): LanceGravado[] {
  const gravados = s.jogos?.[jogo]?.lances ?? {};
  const lances: LanceGravado[] = [];
  for (let i = 0; gravados[i]; i++) lances.push(gravados[i]!);
  return lances;
}
