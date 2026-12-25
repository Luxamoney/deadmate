/**
 * Tabuleiro enxuto para a IA calcular milhares de posições por segundo.
 * As regras oficiais da partida continuam em `regras`; os testes conferem que os dois concordam.
 *
 * Casas em 0x88: fileira * 16 + coluna, e `casa & 0x88` diz se saiu do tabuleiro.
 * Peças: 1 peão, 2 cavalo, 3 bispo, 4 torre, 5 dama, 6 rei; positivas são as brancas.
 */
export const [PEAO, CAVALO, BISPO, TORRE, DAMA, REI] = [1, 2, 3, 4, 5, 6] as const;

const LETRAS = ' pnbrqk';
const SALTOS_DO_CAVALO = [-33, -31, -18, -14, 14, 18, 31, 33];
const RETAS = [-16, -1, 1, 16];
const DIAGONAIS = [-17, -15, 15, 17];
const TODAS = [...RETAS, ...DIAGONAIS];
const NADA: number[] = [];
const DIRECOES = [NADA, NADA, SALTOS_DO_CAVALO, DIAGONAIS, RETAS, TODAS, TODAS];

/** Lance em um número: de (7 bits), para (7), promoção (3) e tipo (2). */
export const deOnde = (l: number) => l & 127;
export const paraOnde = (l: number) => (l >> 7) & 127;
export const promocaoDo = (l: number) => (l >> 14) & 7;
const tipoDo = (l: number) => l >> 17;
const [COMUM, EN_PASSANT, ROQUE, DUPLO] = [0, 1, 2, 3] as const;
const lance = (de: number, para: number, promocao = 0, tipo = COMUM as number) => de | (para << 7) | (promocao << 14) | (tipo << 17);

export const nomeDaCasa = (c: number) => 'abcdefgh'[c & 7]! + ((c >> 4) + 1);
const casaDoNome = (n: string) => (Number(n[1]) - 1) * 16 + n.charCodeAt(0) - 97;

/** Números fixos e bem espalhados: cada posição ganha uma assinatura de 52 bits. */
const sorteados = (() => {
  let s = 0x9e3779b9;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) | 0;
  };
})();
const tabela = (n: number) => Int32Array.from({ length: n }, sorteados);
const PECAS = [tabela(13 * 128), tabela(13 * 128)] as const;
const DIREITOS = [tabela(16), tabela(16)] as const;
const COLUNAS = [tabela(8), tabela(8)] as const;
const VEZ = [sorteados(), sorteados()] as const;

/** Direitos de roque que se perdem quando uma casa é mexida: 1 e 2 das brancas, 4 e 8 das pretas. */
const PERDE = new Uint8Array(128);
for (const [casa, bits] of [['e1', 3], ['h1', 1], ['a1', 2], ['e8', 12], ['h8', 4], ['a8', 8]] as const) PERDE[casaDoNome(casa)] = bits;

interface Volta {
  lance: number;
  capturada: number;
  roques: number;
  passagem: number;
  relogio: number;
  a: number;
  b: number;
}

export class Tabuleiro {
  readonly casas = new Int8Array(128);
  /** 1 quando jogam as brancas, -1 quando jogam as pretas. */
  vez = 1;
  relogio = 0;
  private roques = 0;
  private passagem = -1;
  private readonly reis = [0, 0];
  private a = 0;
  private b = 0;
  private readonly feitos: Volta[] = [];

  constructor(fen: string) {
    const [pecas, vez, roques, passagem, relogio] = fen.split(' ');
    pecas!.split('/').forEach((fileira, i) => {
      let c = (7 - i) * 16;
      for (const l of fileira) {
        if (l >= '1' && l <= '8') c += Number(l);
        else this.por(c++, LETRAS.indexOf(l.toLowerCase()) * (l === l.toLowerCase() ? -1 : 1));
      }
    });
    this.vez = vez === 'b' ? -1 : 1;
    if (this.vez < 0) this.trocarAssinatura(VEZ[0], VEZ[1]);
    for (const l of roques ?? '') this.roques |= { K: 1, Q: 2, k: 4, q: 8 }[l] ?? 0;
    this.trocarAssinatura(DIREITOS[0][this.roques]!, DIREITOS[1][this.roques]!);
    this.abrirPassagem(passagem && passagem !== '-' ? casaDoNome(passagem) : -1);
    this.relogio = Number(relogio ?? 0);
  }

  get assinatura(): number {
    return (this.a >>> 0) * 0x100000 + (this.b >>> 12);
  }

  emXeque(): boolean {
    return this.atacada(this.reis[this.vez > 0 ? 0 : 1]!, -this.vez);
  }

  atacada(casa: number, por: number): boolean {
    const { casas } = this;
    // Um peão branco ataca para cima; então, visto da casa atacada, ele está embaixo.
    for (const d of [15, 17]) {
      const c = casa - d * por;
      if (!(c & 0x88) && casas[c] === PEAO * por) return true;
    }
    for (const d of SALTOS_DO_CAVALO) if (!((casa + d) & 0x88) && casas[casa + d] === CAVALO * por) return true;
    for (let i = 0; i < 8; i++) {
      const d = TODAS[i]!;
      const corredor = i < 4 ? TORRE : BISPO;
      for (let c = casa + d, n = 0; !(c & 0x88); c += d, n++) {
        const p = casas[c]! * por;
        if (p === 0) continue;
        if (p === corredor || p === DAMA || (p === REI && n === 0)) return true;
        break;
      }
    }
    return false;
  }

  /** Lances possíveis, ainda sem conferir se o próprio rei fica em xeque: isso é `fazer` que diz. */
  lances(soCapturas = false): number[] {
    const { casas, vez } = this;
    const lista: number[] = [];
    for (let de = 0; de < 120; de++) {
      if (de & 0x88) {
        de += 7;
        continue;
      }
      const p = casas[de]! * vez;
      if (p <= 0) continue;
      if (p === PEAO) {
        this.lancesDoPeao(de, soCapturas, lista);
        continue;
      }
      for (const d of DIRECOES[p]!) {
        for (let c = de + d; !(c & 0x88); c += d) {
          const alvo = casas[c]! * vez;
          if (alvo > 0) break;
          if (alvo < 0 || !soCapturas) lista.push(lance(de, c));
          if (alvo < 0 || p === CAVALO || p === REI) break;
        }
      }
      if (p === REI && !soCapturas) this.lancesDeRoque(de, lista);
    }
    return lista;
  }

  /** Devolve falso, sem mudar nada, se o lance deixar o próprio rei em xeque. */
  fazer(l: number): boolean {
    const { casas, vez } = this;
    const [de, para, tipo] = [deOnde(l), paraOnde(l), tipoDo(l)];
    const vitima = tipo === EN_PASSANT ? para - 16 * vez : para;
    this.feitos.push({ lance: l, capturada: casas[vitima]!, roques: this.roques, passagem: this.passagem, relogio: this.relogio, a: this.a, b: this.b });
    const p = casas[de]!;
    this.relogio = p * vez === PEAO || casas[vitima] ? 0 : this.relogio + 1;
    if (casas[vitima]) this.tirar(vitima);
    this.tirar(de);
    this.por(para, promocaoDo(l) ? promocaoDo(l) * vez : p);
    if (tipo === ROQUE) {
      const curto = para > de;
      this.tirar(curto ? para + 1 : para - 2);
      this.por(curto ? para - 1 : para + 1, TORRE * vez);
    }
    const roques = this.roques & ~(PERDE[de]! | PERDE[para]!);
    if (roques !== this.roques) {
      this.trocarAssinatura(DIREITOS[0][this.roques]! ^ DIREITOS[0][roques]!, DIREITOS[1][this.roques]! ^ DIREITOS[1][roques]!);
      this.roques = roques;
    }
    this.abrirPassagem(tipo === DUPLO ? de + 16 * vez : -1);
    this.passarVez();
    if (!this.atacada(this.reis[vez > 0 ? 0 : 1]!, -vez)) return true;
    this.desfazer();
    return false;
  }

  desfazer(): void {
    const v = this.feitos.pop()!;
    const { casas } = this;
    this.vez = -this.vez;
    const { vez } = this;
    const [de, para, tipo] = [deOnde(v.lance), paraOnde(v.lance), tipoDo(v.lance)];
    casas[de] = promocaoDo(v.lance) ? PEAO * vez : casas[para]!;
    casas[para] = 0;
    if (v.capturada) casas[tipo === EN_PASSANT ? para - 16 * vez : para] = v.capturada;
    if (tipo === ROQUE) {
      const curto = para > de;
      casas[curto ? para - 1 : para + 1] = 0;
      casas[curto ? para + 1 : para - 2] = TORRE * vez;
    }
    if (casas[de] === REI * vez) this.reis[vez > 0 ? 0 : 1] = de;
    ({ roques: this.roques, passagem: this.passagem, relogio: this.relogio, a: this.a, b: this.b } = v);
  }

  /** Passa a vez sem jogar: serve para a IA medir se a posição já é boa demais. */
  pularVez(): void {
    this.feitos.push({ lance: 0, capturada: 0, roques: this.roques, passagem: this.passagem, relogio: this.relogio, a: this.a, b: this.b });
    this.abrirPassagem(-1);
    this.passarVez();
  }

  voltarVez(): void {
    this.vez = -this.vez;
    ({ passagem: this.passagem, a: this.a, b: this.b } = this.feitos.pop()!);
  }

  captura(l: number): boolean {
    return this.casas[paraOnde(l)] !== 0 || tipoDo(l) === EN_PASSANT;
  }

  private lancesDoPeao(de: number, soCapturas: boolean, lista: number[]): void {
    const { casas, vez } = this;
    const frente = de + 16 * vez;
    const promove = (frente >> 4) % 7 === 0;
    const juntar = (para: number, tipo?: number) => {
      if (promove) for (const p of [DAMA, CAVALO, TORRE, BISPO]) lista.push(lance(de, para, p));
      else lista.push(lance(de, para, 0, tipo));
    };
    for (const c of [frente - 1, frente + 1]) {
      if (c & 0x88) continue;
      if (casas[c]! * vez < 0) juntar(c);
      else if (c === this.passagem) juntar(c, EN_PASSANT);
    }
    if (casas[frente] !== 0 || (soCapturas && !promove)) return;
    juntar(frente);
    if (de >> 4 === (vez > 0 ? 1 : 6) && casas[frente + 16 * vez] === 0) juntar(frente + 16 * vez, DUPLO);
  }

  private lancesDeRoque(rei: number, lista: number[]): void {
    const { casas, vez } = this;
    const direitos = vez > 0 ? this.roques & 3 : this.roques >> 2;
    if (!direitos || this.atacada(rei, -vez)) return;
    if (direitos & 1 && !casas[rei + 1] && !casas[rei + 2] && !this.atacada(rei + 1, -vez)) lista.push(lance(rei, rei + 2, 0, ROQUE));
    if (direitos & 2 && !casas[rei - 1] && !casas[rei - 2] && !casas[rei - 3] && !this.atacada(rei - 1, -vez)) lista.push(lance(rei, rei - 2, 0, ROQUE));
  }

  private por(casa: number, p: number): void {
    this.casas[casa] = p;
    if (p === REI) this.reis[0] = casa;
    if (p === -REI) this.reis[1] = casa;
    this.assinarPeca(casa, p);
  }

  private tirar(casa: number): void {
    this.assinarPeca(casa, this.casas[casa]!);
    this.casas[casa] = 0;
  }

  private assinarPeca(casa: number, p: number): void {
    const i = (p + 6) * 128 + casa;
    this.trocarAssinatura(PECAS[0][i]!, PECAS[1][i]!);
  }

  private trocarAssinatura(a: number, b: number): void {
    this.a ^= a;
    this.b ^= b;
  }

  /** O en passant só conta quando há mesmo um peão ao lado para capturar. */
  private abrirPassagem(casa: number): void {
    if (this.passagem >= 0) this.trocarAssinatura(COLUNAS[0][this.passagem & 7]!, COLUNAS[1][this.passagem & 7]!);
    this.passagem = -1;
    if (casa < 0) return;
    const branca = casa >> 4 === 2;
    const peao = branca ? casa + 16 : casa - 16;
    const inimigo = branca ? -PEAO : PEAO;
    if (![peao - 1, peao + 1].some((c) => !(c & 0x88) && this.casas[c] === inimigo)) return;
    this.passagem = casa;
    this.trocarAssinatura(COLUNAS[0][casa & 7]!, COLUNAS[1][casa & 7]!);
  }

  private passarVez(): void {
    this.vez = -this.vez;
    this.trocarAssinatura(VEZ[0], VEZ[1]);
  }
}
