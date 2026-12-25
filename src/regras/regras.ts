import { Chess, type Move, type Square } from 'chess.js';

export type Cor = 'brancas' | 'pretas';
export type Tipo = 'peao' | 'torre' | 'cavalo' | 'bispo' | 'dama' | 'rei';
export type Promocao = 'dama' | 'torre' | 'bispo' | 'cavalo';
export type Casa = Square;

export interface PecaNaCasa {
  casa: Casa;
  tipo: Tipo;
  cor: Cor;
}

export interface Destino {
  casa: Casa;
  captura: boolean;
  promocao: boolean;
}

export interface Lance {
  de: Casa;
  para: Casa;
  cor: Cor;
  peca: Tipo;
  /** No en passant, a casa da vítima é diferente da casa de destino. */
  capturada?: { peca: Tipo; casa: Casa };
  torre?: { de: Casa; para: Casa };
  promocao?: Promocao;
  notacao: string;
}

export type Resultado =
  | { tipo: 'andamento' }
  | { tipo: 'mate'; vencedor: Cor }
  | { tipo: 'empate'; motivo: 'afogamento' | 'material' | 'repeticao' | 'cinquenta' | 'acordo' }
  /** Só no duelo online: a partida acaba sem mate. */
  | { tipo: 'vitoria'; vencedor: Cor; motivo: 'desistencia' | 'tempo' | 'abandono' | 'invalido' };

export interface Situacao {
  vez: Cor;
  xeque: boolean;
  casaDoRei: Casa;
  resultado: Resultado;
}

const TIPOS = { p: 'peao', r: 'torre', n: 'cavalo', b: 'bispo', q: 'dama', k: 'rei' } as const;
const LETRAS = { dama: 'q', torre: 'r', bispo: 'b', cavalo: 'n' } as const;
export const outraCor = (cor: Cor): Cor => (cor === 'brancas' ? 'pretas' : 'brancas');
const corDe = (c: 'w' | 'b'): Cor => (c === 'w' ? 'brancas' : 'pretas');

/** Lance em cinco letras no máximo, como "e2e4" ou "e7e8q". É o que viaja entre os aparelhos. */
export const escreverLance = ({ de, para, promocao }: Pick<Lance, 'de' | 'para' | 'promocao'>): string =>
  de + para + (promocao ? LETRAS[promocao] : '');

export function lerLance(texto: string): { de: Casa; para: Casa; promocao?: Promocao } {
  const letra = texto[4];
  const promocao = letra ? (TIPOS[letra as keyof typeof TIPOS] as Promocao) : undefined;
  return { de: texto.slice(0, 2) as Casa, para: texto.slice(2, 4) as Casa, ...(promocao && { promocao }) };
}

export class Regras {
  private readonly jogo: Chess;

  constructor(fen?: string) {
    this.jogo = new Chess(fen);
  }

  pecas(): PecaNaCasa[] {
    return this.jogo
      .board()
      .flat()
      .filter((p) => p !== null)
      .map((p) => ({ casa: p.square, tipo: TIPOS[p.type], cor: corDe(p.color) }));
  }

  pecaEm(casa: Casa): PecaNaCasa | null {
    const p = this.jogo.get(casa);
    return p ? { casa, tipo: TIPOS[p.type], cor: corDe(p.color) } : null;
  }

  /** Quem dá o xeque; se forem dois, a peça que está em `preferida`. */
  quemDaXeque(preferida?: Casa): PecaNaCasa | null {
    const { vez, casaDoRei } = this.situacao();
    const casas = this.jogo.attackers(casaDoRei, vez === 'brancas' ? 'b' : 'w');
    const casa = casas.find((c) => c === preferida) ?? casas[0];
    return casa ? this.pecaEm(casa) : null;
  }

  destinos(casa: Casa): Destino[] {
    const porCasa = new Map<Casa, Destino>();
    for (const m of this.jogo.moves({ square: casa, verbose: true })) {
      porCasa.set(m.to, {
        casa: m.to,
        captura: m.captured !== undefined,
        promocao: m.promotion !== undefined,
      });
    }
    return [...porCasa.values()];
  }

  /** Devolve null se o lance for inválido ou se faltar escolher a promoção. */
  mover(de: Casa, para: Casa, promocao?: Promocao): Lance | null {
    const destino = this.destinos(de).find((d) => d.casa === para);
    if (!destino || (destino.promocao && !promocao)) return null;
    const m = this.jogo.move({
      from: de,
      to: para,
      promotion: destino.promocao && promocao ? LETRAS[promocao] : undefined,
    });
    return traduzir(m);
  }

  /** Todas as posições da partida em FEN, da primeira à atual. */
  posicoes(): string[] {
    return [...this.jogo.history({ verbose: true }).map((m) => m.before), this.jogo.fen()];
  }

  desfazer(): Lance | null {
    const m = this.jogo.undo();
    return m ? traduzir(m) : null;
  }

  situacao(): Situacao {
    const vez = corDe(this.jogo.turn());
    const rei = this.pecas().find((p) => p.tipo === 'rei' && p.cor === vez);
    if (!rei) throw new Error('Posição sem rei');
    return { vez, xeque: this.jogo.isCheck(), casaDoRei: rei.casa, resultado: this.resultado(vez) };
  }

  private resultado(vez: Cor): Resultado {
    const j = this.jogo;
    if (j.isCheckmate()) return { tipo: 'mate', vencedor: vez === 'brancas' ? 'pretas' : 'brancas' };
    if (j.isStalemate()) return { tipo: 'empate', motivo: 'afogamento' };
    if (j.isInsufficientMaterial()) return { tipo: 'empate', motivo: 'material' };
    if (j.isThreefoldRepetition()) return { tipo: 'empate', motivo: 'repeticao' };
    if (j.isDrawByFiftyMoves()) return { tipo: 'empate', motivo: 'cinquenta' };
    return { tipo: 'andamento' };
  }
}

function traduzir(m: Move): Lance {
  const lance: Lance = {
    de: m.from,
    para: m.to,
    cor: corDe(m.color),
    peca: TIPOS[m.piece],
    notacao: m.san,
  };
  if (m.captured) {
    const casa = m.isEnPassant() ? ((m.to[0]! + m.from[1]!) as Casa) : m.to;
    lance.capturada = { peca: TIPOS[m.captured], casa };
  }
  const fileira = m.from[1]!;
  if (m.isKingsideCastle()) lance.torre = { de: `h${fileira}` as Casa, para: `f${fileira}` as Casa };
  if (m.isQueensideCastle()) lance.torre = { de: `a${fileira}` as Casa, para: `d${fileira}` as Casa };
  if (m.promotion) lance.promocao = TIPOS[m.promotion] as Promocao;
  return lance;
}
