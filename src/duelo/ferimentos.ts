import { type Object3D, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { Acabamento } from './acabamento';
import { type Boneco, type Lutador, type Marca, v } from './boneco';
import { Cortavel, type Emendas, type Parte } from './corte';
import type { Estouro, Fumaca } from './luzes';
import type { Particulas } from './particulas';
import type { Violencia } from './preferencias';
import { Queda } from './queda';
import type { Decepada, Papel } from './roteiro';
import { Sangue } from './sangue';
import type { Som } from './som';

const POEIRA = '#7d674c';
const NEVOA_DE_SANGUE = '#5e0808';
const NEVOA_SECA = '#a0968a';

/** O que cada arma faz: a lâmina corta fino, o machado entra fundo, a maça e o martelo amassam. */
type Marcas = 'lamina' | 'machado' | 'macica';
const ARMAS: Record<Papel['quem'], Marcas> = {
  guerreiro: 'lamina',
  duelista: 'lamina',
  soberano: 'lamina',
  cruzado: 'machado',
  pesado: 'macica',
  religioso: 'macica',
};

interface Corpo {
  lutador: Boneco & Lutador;
  cortavel: Cortavel;
  acabamento: Acabamento;
  /** Na postura original: o peito e onde o sangue pega em cada arma. */
  laminas: Vector3[];
}

interface Caindo {
  em: number;
  parte: Parte;
  queda: Queda;
  batidas: Queda['batidas'][number][];
  ferida: Vector3;
  sentido: Vector3;
}

/** Ferida que continua escorrendo depois do golpe. */
interface Aberta {
  em: number;
  marca: Marca;
  sentido: Vector3;
  forca: number;
}

/** Tudo o que o golpe final faz ao corpo: onde fere, por onde sangra, o que cai e o que fica sujo. */
export class Ferimentos {
  private readonly sangue = new Sangue();
  private readonly corpos = new Map<Lutador, Corpo>();
  private caindo: Caindo[] = [];
  private abertas: Aberta[] = [];
  private depois: { em: number; fazer: () => void }[] = [];
  private pontas: { agora: Vector3; velocidade: Vector3 }[] = [];
  private seco = false;
  private atacante!: Corpo;
  private vitima!: Corpo;
  private arma: Marcas = 'lamina';

  constructor(
    private readonly particulas: Particulas,
    private readonly fumaca: Fumaca,
    private readonly estouro: Estouro,
    private readonly som: Som,
  ) {}

  get grupo(): Object3D {
    return this.sangue.grupo;
  }

  /** Chamar com o lutador ainda na postura original: é nela que as manchas são marcadas. */
  preparar(lutador: Boneco & Lutador, cor: Cor, emendas: Emendas): void {
    // Antes do acabamento, que veste também as tampas dos cortes.
    const cortavel = new Cortavel(lutador.raiz, emendas);
    const acabamento = new Acabamento(lutador.raiz, cor, lutador.peito());
    const laminas = [lutador.pontoDaArma(0.65), ...(lutador.pontoDaOutraArma ? [lutador.pontoDaOutraArma(0.65)] : [])];
    this.corpos.set(lutador, { lutador, cortavel, acabamento, laminas });
  }

  /** Deixa tudo à mostra para o primeiro duelo não engasgar. */
  aquecer(sim: boolean): void {
    for (const c of this.corpos.values()) c.cortavel.aquecer(sim);
    if (sim) this.sangue.cortar({ de: new Vector3(0, -1, 0), ate: new Vector3(0.001, -1, 0), sentido: new Vector3(0, 0, 0.001), forca: 0.001 });
    else this.sangue.limpar();
  }

  comecar(atacante: Lutador, vitima: Lutador, quem: Papel['quem'], violencia: Violencia): void {
    this.atacante = this.corpos.get(atacante)!;
    this.vitima = this.corpos.get(vitima)!;
    this.arma = ARMAS[quem];
    this.seco = violencia === 'sem-sangue';
    this.particulas.seco = this.seco;
    this.limpar();
  }

  limpar(): void {
    this.caindo = [];
    this.abertas = [];
    this.depois = [];
    this.pontas = [];
    this.sangue.limpar();
    for (const c of [this.atacante, this.vitima]) {
      c?.cortavel.refazer();
      c?.acabamento.limpar();
    }
  }

  semArma(l: Lutador): boolean {
    return this.corpos.get(l)!.cortavel.tem('bracoD');
  }

  tem(parte: Parte): boolean {
    return this.vitima.cortavel.tem(parte);
  }

  /** O pescoço de quem perde, com ou sem a cabeça. */
  pescoco(): Vector3 {
    return this.vitima.cortavel.toco('cabeca')?.lugar ?? this.vitima.lutador.peito();
  }

  private nevoa(lugar: Vector3, quantas: number, forca: number, tamanho: number): void {
    this.fumaca.soltar(lugar, quantas, forca, this.seco ? NEVOA_SECA : NEVOA_DE_SANGUE, tamanho, 0.9);
  }

  /** O sangue fica em quem bateu de perto: no peito e nas lâminas. */
  private sujar(): void {
    if (this.seco) return;
    this.atacante.acabamento.abrir(this.arma === 'machado' ? 0.16 : 0.3);
    for (const lugar of this.atacante.laminas) this.atacante.acabamento.abrir(0.34, lugar);
  }

  /** Onde a arma toca o corpo agora, e em que sentido ela vem. */
  private contato(eixo: Vector3): { lugar: Vector3; vindo: Vector3 } {
    const { lutador } = this.atacante;
    const alto = this.pescoco();
    const peito = this.vitima.lutador.peito();
    const baixo = peito.clone().addScaledVector(alto.clone().sub(peito), -1.1);
    const tronco = alto.sub(baixo);
    let melhor = { longe: Infinity, noEixo: peito, ponto: peito, mao: 0 };
    const pontos = [(f: number) => lutador.pontoDaArma(f), ...(lutador.pontoDaOutraArma ? [(f: number) => lutador.pontoDaOutraArma!(f)] : [])];
    for (const [mao, em] of pontos.entries()) {
      for (let f = 0.4; f <= 1.001; f += 0.1) {
        const ponto = em(f);
        const s = Math.min(1, Math.max(0, ponto.clone().sub(baixo).dot(tronco) / tronco.lengthSq()));
        const noEixo = baixo.clone().addScaledVector(tronco, s);
        const longe = noEixo.distanceTo(ponto);
        if (longe < melhor.longe) melhor = { longe, noEixo, ponto, mao };
      }
    }
    // A ferida fica na pele do tronco, não no meio dele nem no ar.
    const fora = melhor.ponto.clone().sub(melhor.noEixo).addScaledVector(eixo, -0.06);
    const lugar = melhor.noEixo.clone().add(fora.clampLength(0, 0.1));
    const vindo = this.pontas[melhor.mao]?.velocidade.clone() ?? eixo.clone();
    return { lugar, vindo: vindo.lengthSq() > 0.01 ? vindo.normalize() : eixo.clone() };
  }

  /** O golpe que decide um duelo sem mutilação: a ferida abre onde a arma toca, no sentido dela. */
  ferir(eixo: Vector3, t: number, onde?: 'cabeca' | 'peito'): Vector3 {
    const { vindo, ...toque } = this.contato(eixo);
    const lugar = onde === 'cabeca' ? this.vitima.lutador.lugarDaCabeca() : toque.lugar;
    const marca = this.vitima.lutador.marcar(lugar);
    const reto = vindo.dot(eixo) > 0.82;
    const saida = vindo.clone().multiplyScalar(0.8).addScaledVector(eixo, 0.35).normalize();
    const forca = { lamina: 1, machado: 1.3, macica: 0.8 }[this.arma];
    this.estouro.estourar(lugar, this.arma === 'macica' ? 0.5 : 0.34, '#ffd9b0');
    this.particulas.faiscar(lugar, saida, this.arma === 'macica' ? 60 : 30);
    if (!this.seco) this.vitima.acabamento.abrir(this.arma === 'macica' ? 0.34 : 0.5, marca.emPe);
    this.sujar();

    if (this.arma === 'macica') {
      // Não corta: o metal afunda e o sangue sai fino pelas frestas da armadura e da viseira.
      this.vitima.acabamento.amassar(marca.emPe);
      const cabeca = this.vitima.lutador.lugarDaCabeca();
      for (let i = 0; i < 9; i++) {
        const a = (i / 9) * Math.PI * 2;
        const fresta = new Vector3(Math.cos(a) * -eixo.z, Math.sin(a), Math.cos(a) * eixo.x).addScaledVector(eixo, -0.35).normalize();
        this.particulas.esguichar(lugar.clone().addScaledVector(fresta, 0.05), fresta, 7, 1.25);
      }
      this.particulas.esguichar(cabeca.clone().addScaledVector(eixo, -0.09), eixo.clone().multiplyScalar(-0.8).setY(-0.1), 22, 1.4);
      this.nevoa(lugar, 7, 0.55, 0.3);
      this.nevoa(cabeca, 3, 0.3, 0.18);
    } else if (reto) {
      // Estocada: atravessa e espirra pelas costas; na frente, só quando a lâmina sai.
      const costas = lugar.clone().addScaledVector(eixo, 0.2);
      const emPe = (d: Vector3) => this.vitima.lutador.marcar(lugar.clone().add(d)).emPe;
      this.vitima.acabamento.rasgar(marca.emPe, emPe(new Vector3(0, 0.05, 0)), emPe(eixo.clone().multiplyScalar(-0.1)), 0.012);
      this.particulas.sangrar(costas, eixo, 80);
      this.particulas.desfiar(costas, eixo, 14, 1.7);
      this.nevoa(costas, 4, 0.5, 0.24);
    } else {
      const fino = this.arma === 'lamina';
      const atraves = vindo.clone().addScaledVector(eixo, -vindo.dot(eixo)).normalize().multiplyScalar(fino ? 0.15 : 0.1);
      if (!this.seco) this.sangue.cortar({ de: lugar.clone().sub(atraves), ate: lugar.clone().add(atraves), sentido: saida, forca: 2.5 * forca, leque: fino ? 0.3 : 0.55 });
      const emPe = (d: Vector3) => this.vitima.lutador.marcar(lugar.clone().add(d)).emPe;
      this.vitima.acabamento.rasgar(marca.emPe, emPe(atraves), emPe(eixo.clone().multiplyScalar(-0.1)), fino ? 0.013 : 0.026);
      this.particulas.desfiar(lugar, saida, 14, 1.8 * forca);
      this.particulas.sangrar(lugar, saida, 75);
      this.nevoa(lugar, 4, 0.4, 0.26);
    }
    this.abertas.push({ em: t, marca, sentido: eixo.clone().multiplyScalar(-1), forca: 0.7 * forca });
    // A arma sai puxada e traz sangue com ela, na direção de quem bateu.
    if (this.arma === 'machado' || reto) {
      this.depois.push({
        em: t + 0.2,
        fazer: () => {
          const de = marca.agora();
          const volta = eixo.clone().multiplyScalar(-1).setY(0.45).normalize();
          this.particulas.esguichar(de, volta, this.arma === 'machado' ? 55 : 35, 1.5);
          this.nevoa(de, 3, 0.3, 0.2);
        },
      });
    }
    return lugar;
  }

  /** Um segundo golpe no mesmo lugar, ou a arma que é arrancada. */
  jorrar(eixo: Vector3, quantas: number, t: number): void {
    const peito = this.vitima.lutador.peito();
    const lugar = this.abertas.at(-1)?.marca.agora() ?? peito.clone().addScaledVector(eixo, -0.08);
    if (!this.abertas.length) this.abertas.push({ em: t, marca: this.vitima.lutador.marcar(lugar), sentido: eixo.clone().multiplyScalar(-1), forca: 0.5 });
    if (!this.seco) this.vitima.acabamento.abrir(0.5, this.abertas.at(-1)!.marca.emPe);
    this.particulas.sangrar(lugar, eixo.clone().multiplyScalar(0.7).setY(0.35), Math.round(quantas * 0.7));
    this.particulas.esguichar(lugar, eixo.clone().multiplyScalar(-1).setY(0.2), Math.round(quantas * 0.3), 1.2);
    this.estouro.estourar(lugar, 0.36, '#ff5a3c');
    this.nevoa(lugar, 4, 0.5, 0.32);
  }

  /** O aço chega ao pescoço: o sangue vem do corte, aqui é só o contato. */
  encostar(eixo: Vector3): Vector3 {
    const lugar = this.pescoco();
    this.particulas.faiscar(lugar, eixo, 22);
    this.estouro.estourar(lugar, 0.22, '#ffd9b0');
    this.sujar();
    return lugar;
  }

  /** Tira uma parte de quem perde: ela sai voando, e a ferida abre em folha, fios e gotas. */
  decepar(d: Decepada, t: number): void {
    const { cortavel, acabamento, lutador } = this.vitima;
    if (cortavel.tem(d.parte)) return;
    const { grupo, apoios, ferida } = cortavel.cortar(d.parte);
    const queda = new Queda(apoios, { lugar: grupo.position, impulso: v(d.impulso), rodopio: v(d.rodopio) });
    const lugar = grupo.position.clone().add(ferida.lugar);
    this.caindo.push({ em: t, parte: d.parte, queda, batidas: [...queda.batidas], ferida: ferida.lugar, sentido: ferida.sentido });
    acabamento.abrir(d.parte === 'cabeca' ? 0.42 : 0.2, cortavel.emPe[d.parte]);
    const { raiz } = lutador;
    const noMundo = raiz.localToWorld(lugar.clone());
    const giro = (x: Vector3) => raiz.localToWorld(x.clone().add(lugar)).sub(noMundo).normalize();
    const fio = giro(v(d.fio).normalize());
    // A ferida que fica no corpo aponta ao contrário da que sai.
    const fora = giro(ferida.sentido.clone().negate());
    const grande = d.parte === 'cabeca' ? 1 : 0.75;
    // A folha se abre no plano do corte, ao longo da ferida.
    const atraves = fio.clone().cross(fora).normalize().multiplyScalar(0.065 * grande);
    if (!d.esmaga) this.sangue.cortar({ de: noMundo.clone().sub(atraves), ate: noMundo.clone().add(atraves), sentido: fio.clone().addScaledVector(fora, 0.55).normalize(), forca: 3.1 * grande, leque: 0.4 });
    this.particulas.desfiar(noMundo, fio, Math.round((d.esmaga ? 26 : 16) * grande), 1.9);
    this.particulas.sangrar(noMundo, fio, Math.round((d.esmaga ? 85 : 55) * grande));
    this.particulas.faiscar(noMundo, fio, d.esmaga ? 70 : 26);
    this.nevoa(noMundo, d.esmaga ? 7 : 3, 0.35, d.esmaga ? 0.28 : 0.2);
  }

  /** Rastro no piso de quem é arrastado. */
  arrastar(): void {
    this.particulas.riscar(this.vitima.lutador.peito().setY(0));
  }

  /** Depois de posar os dois e antes de espelhar a cena. */
  mover(t: number): void {
    const { raiz } = this.vitima.lutador;
    for (const c of this.caindo) {
      const { grupo } = this.vitima.cortavel.pedaco(c.parte)!;
      const { lugar, giro } = c.queda.em(t - c.em);
      grupo.position.copy(lugar);
      grupo.quaternion.copy(giro);
      grupo.updateMatrixWorld(true);
      while (c.batidas[0] && c.batidas[0].em <= t - c.em) {
        const { forca } = c.batidas.shift()!;
        const chao = raiz.localToWorld(lugar.clone().setY(0));
        // O elmo quica e rola num som só; o resto bate a cada toque.
        const primeira = c.batidas.length === c.queda.batidas.length - 1;
        if (c.parte !== 'cabeca') this.som.tocar(forca > 2 ? 'armadura' : 'tinir');
        else if (primeira) this.som.tocar('elmo');
        this.particulas.faiscar(chao.clone().setY(0.02), new Vector3(0, 0.6, 0), Math.round(5 * forca));
        this.fumaca.soltar(chao, 2, 0.25, POEIRA, 0.35, 0.6);
        if (c.batidas.length === 0) this.particulas.empocar(chao, 0.13);
      }
    }
  }

  /** Com a cena já no lugar. `dt` já vem na velocidade da cena. */
  avancar(t: number, dt: number): void {
    const { lutador } = this.atacante;
    const agora = [lutador.pontoDaArma(0.85), ...(lutador.pontoDaOutraArma ? [lutador.pontoDaOutraArma(0.85)] : [])];
    this.pontas = agora.map((p, i) => ({ agora: p, velocidade: this.pontas[i] && dt > 0 ? p.clone().sub(this.pontas[i].agora).divideScalar(dt) : new Vector3() }));
    this.depois = this.depois.filter((d) => {
      if (d.em > t) return true;
      d.fazer();
      return false;
    });
    this.sangrar(t, dt);
    this.sangue.avancar(dt);
  }

  /** O que foi ferido continua sangrando em pulsos até secar. */
  private sangrar(t: number, dt: number): void {
    const quantas = (n: number) => Math.floor(n * dt + Math.random());
    const pulso = (idade: number, seca: number) => Math.exp(-idade * seca) * (0.55 + 0.45 * Math.sin(idade * 15) ** 2);
    for (const c of this.caindo) {
      const idade = t - c.em;
      const forca = pulso(idade, 1.5);
      if (forca < 0.06) continue;
      const toco = this.vitima.cortavel.toco(c.parte);
      const cabeca = c.parte === 'cabeca';
      if (toco) this.particulas.esguichar(toco.lugar, toco.sentido, quantas((cabeca ? 190 : 95) * forca), (cabeca ? 2 : 1.5) * forca);
      if (idade > 0.7) continue;
      const { grupo } = this.vitima.cortavel.pedaco(c.parte)!;
      const de = grupo.localToWorld(c.ferida.clone());
      this.particulas.esguichar(de, grupo.localToWorld(c.ferida.clone().add(c.sentido)).sub(de).normalize(), quantas(40 * forca), forca);
    }
    for (const a of this.abertas) {
      const forca = a.forca * pulso(t - a.em, 1.7);
      if (forca < 0.05) continue;
      this.particulas.esguichar(a.marca.agora(), a.sentido, quantas(70 * forca), 0.75 * forca);
    }
  }
}
