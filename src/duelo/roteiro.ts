import type { Lance, Tipo } from '../regras/regras';
import type { Parte } from './corte';
import type { Pose, PoseDupla, PoseMontada, PosePesada, PoseReal, Quadro, V3 } from './pose';
import type { Solta } from './solta';
import { montarFinalizacao } from './finalizacoes/montar';
import { MATES, MATES_COMPLETOS } from './roteiros/mates';
import { reiContraBispo } from './roteiros/reiContraBispo';
import { reiContraCavalo } from './roteiros/reiContraCavalo';
import { reiContraDama } from './roteiros/reiContraDama';
import { reiContraPeao } from './roteiros/reiContraPeao';
import { reiContraTorre } from './roteiros/reiContraTorre';
import { damaContraBispo } from './roteiros/damaContraBispo';
import { damaContraCavalo } from './roteiros/damaContraCavalo';
import { damaContraDama } from './roteiros/damaContraDama';
import { damaContraPeao } from './roteiros/damaContraPeao';
import { damaContraTorre } from './roteiros/damaContraTorre';
import { peaoContraDama } from './roteiros/peaoContraDama';
import { cavaloContraDama } from './roteiros/cavaloContraDama';
import { torreContraDama } from './roteiros/torreContraDama';
import { bispoContraDama } from './roteiros/bispoContraDama';
import { bispoContraBispo } from './roteiros/bispoContraBispo';
import { bispoContraCavalo } from './roteiros/bispoContraCavalo';
import { bispoContraPeao } from './roteiros/bispoContraPeao';
import { bispoContraTorre } from './roteiros/bispoContraTorre';
import { cavaloContraBispo } from './roteiros/cavaloContraBispo';
import { peaoContraBispo } from './roteiros/peaoContraBispo';
import { torreContraBispo } from './roteiros/torreContraBispo';
import { cavaloContraCavalo } from './roteiros/cavaloContraCavalo';
import { cavaloContraPeao } from './roteiros/cavaloContraPeao';
import { cavaloContraTorre } from './roteiros/cavaloContraTorre';
import { peaoContraCavalo } from './roteiros/peaoContraCavalo';
import { peaoContraPeao } from './roteiros/peaoContraPeao';
import { peaoContraTorre } from './roteiros/peaoContraTorre';
import { torreContraCavalo } from './roteiros/torreContraCavalo';
import { torreContraPeao } from './roteiros/torreContraPeao';
import { torreContraTorre } from './roteiros/torreContraTorre';

type Lado = 'atacante' | 'vitima';

export type Acontecimento =
  /** Arma contra arma, escudo ou armadura. Sem `ponto`, o contato é onde o outro se defende. */
  | { em: number; tipo: 'choque'; quem: Lado; ponto?: number; mao?: 'esquerda'; som: 'espada' | 'escudo' | 'armadura' | 'machado' | 'martelo' | 'maca' }
  | { em: number; tipo: 'golpe'; pausa: number; som?: 'corte' | 'esmagar'; /** Nas finalizações que não cortam o pescoço, onde a arma entra. */ ferida?: 'cabeca' | 'peito'; /** A cabeça é enterrada nos ombros. */ afunda?: true }
  /** Quem perde é arrastado e deixa um rastro de sangue. */
  | { em: number; tipo: 'arrasto'; ate: number }
  /** Algo pesado bate no chão. */
  | { em: number; tipo: 'queda'; quem?: Lado; peso?: number; /** Trinca o tabuleiro. */ racha?: true }
  /** Mais sangue de quem perde, depois do golpe final. `pausa` segura a cena de novo. */
  | { em: number; tipo: 'jorro'; quantas: number; som?: 'corte' | 'esmagar'; pausa?: number }
  | { em: number; tipo: 'casco'; quem: Lado }
  | { em: number; tipo: 'vento' | 'passo' | 'relincho' };

/** Parte que se separa de quem perde. */
export interface Decepada {
  em: number;
  parte: Parte;
  /** Empurrão ao sair, em metros por segundo, no espaço de quem perde: frente dele em +z, esquerda em +x. */
  impulso: V3;
  /** Giro ao sair, em radianos por segundo. */
  rodopio: V3;
  /** Direção da lâmina ao passar, no mesmo espaço. */
  fio: V3;
  pausa?: number;
  /** Arrancada por maça ou martelo: menos lâmina de sangue, mais faísca e respingo. */
  esmaga?: boolean;
}

/** A câmera chega perto de um ponto de quem perde e volta. */
export interface Close {
  em: number;
  ate: number;
  /** Quanto se aproxima: 0,3 é um terço da distância. */
  perto: number;
  onde: 'cabeca' | 'peito';
}

export type Papel =
  | { quem: 'guerreiro' | 'religioso'; quadros: readonly Quadro<Pose>[] }
  | { quem: 'pesado'; quadros: readonly Quadro<PosePesada>[] }
  | { quem: 'duelista'; quadros: readonly Quadro<PoseDupla>[]; /** O que escapa dela na derrota. */ soltas?: readonly Solta[] }
  | { quem: 'soberano'; quadros: readonly Quadro<PoseReal>[]; soltas?: readonly Solta[] }
  | { quem: 'cruzado'; quadros: readonly Quadro<PoseMontada>[] };

/** Tudo que define um duelo. Criar outro é escrever outro destes e registrá-lo abaixo. */
export interface Roteiro {
  duracao: number;
  /** De onde o modo rápido começa. */
  inicioRapido: number;
  /** Distância entre os dois, em metros. */
  distancia: number;
  /** Quanto a câmera abre em relação a dois lutadores a pé. */
  abertura: number;
  /** Quanto a câmera acompanha quem é jogado para longe, em casas. */
  recuo?: number;
  /** Quem mostra o lado direito, o da arma, para a câmera. O duelo é espelhado quando preciso. */
  direita: Lado;
  atacante: Papel;
  vitima: Papel;
  acontecimentos: readonly Acontecimento[];
  /** Só nas finalizações: o que é cortado de quem perde, em ordem. */
  decepadas?: readonly Decepada[];
  closes?: readonly Close[];
}

const ROTEIROS: Partial<Record<`${Tipo}-${Tipo}`, Roteiro>> = {
  'peao-peao': peaoContraPeao,
  'cavalo-peao': cavaloContraPeao,
  'peao-cavalo': peaoContraCavalo,
  'cavalo-cavalo': cavaloContraCavalo,
  'torre-peao': torreContraPeao,
  'torre-cavalo': torreContraCavalo,
  'torre-torre': torreContraTorre,
  'peao-torre': peaoContraTorre,
  'cavalo-torre': cavaloContraTorre,
  'bispo-bispo': bispoContraBispo,
  'bispo-cavalo': bispoContraCavalo,
  'bispo-peao': bispoContraPeao,
  'bispo-torre': bispoContraTorre,
  'cavalo-bispo': cavaloContraBispo,
  'peao-bispo': peaoContraBispo,
  'torre-bispo': torreContraBispo,
  'dama-bispo': damaContraBispo,
  'dama-cavalo': damaContraCavalo,
  'dama-dama': damaContraDama,
  'dama-peao': damaContraPeao,
  'dama-torre': damaContraTorre,
  'peao-dama': peaoContraDama,
  'cavalo-dama': cavaloContraDama,
  'torre-dama': torreContraDama,
  'bispo-dama': bispoContraDama,
  'rei-peao': reiContraPeao,
  'rei-cavalo': reiContraCavalo,
  'rei-torre': reiContraTorre,
  'rei-bispo': reiContraBispo,
  'rei-dama': reiContraDama,
};

/** Sem roteiro, a captura usa a queda simples da peça. */
export function roteiroPara(atacante: Tipo, vitima: Tipo): Roteiro | null {
  return ROTEIROS[`${atacante}-${vitima}`] ?? null;
}

const prontas = new Map<string, Roteiro>();

/** A versão com corte de cabeça e braços, para os lances que merecem. */
export function finalizacaoPara(atacante: Tipo, vitima: Tipo, dePassagem = false): Roteiro | null {
  const chave = `${atacante}-${vitima}-${dePassagem}`;
  const base = roteiroPara(atacante, vitima);
  if (!base) return null;
  const pronta = prontas.get(chave) ?? montarFinalizacao(base, atacante, vitima, dePassagem);
  prontas.set(chave, pronta);
  return pronta;
}

/** A cena de uma captura. No en passant, a vítima não está na casa de destino. */
export function roteiroDaCaptura({ peca, para, capturada }: Pick<Lance, 'peca' | 'para' | 'capturada'>, finaliza: boolean): Roteiro | null {
  if (!capturada) return null;
  return finaliza ? finalizacaoPara(peca, capturada.peca, capturada.casa !== para) : roteiroPara(peca, capturada.peca);
}

/** A cena final: quem dá o xeque-mate derruba o rei. */
export function roteiroDoMate(algoz: Exclude<Tipo, 'rei'>, completo = false): Roteiro {
  return (completo ? MATES_COMPLETOS : MATES)[algoz];
}
