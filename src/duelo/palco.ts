import { Fog, Group, MathUtils, type Mesh, type MeshStandardMaterial, type Object3D, type PerspectiveCamera, PointLight, type Scene, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { type AreaLivre, encaixar, subirImagem } from '../cena/enquadramento';
import { afinarTexturas } from '../cena/modelos';
import type { Cor } from '../regras/regras';
import { Acabamento } from './acabamento';
import { moldeSemArmas } from './armadura';
import type { Aura } from './aura';
import type { Lutador } from './boneco';
import { Cortavel, DE_ARMADURA, DE_CORPO, type Parte } from './corte';
import { Cruzado } from './cruzado';
import { Duelista } from './duelista';
import { ALTURA, Guerreiro } from './guerreiro';
import { Estouro, Fumaca, Transformacao } from './luzes';
import { Majestade } from './majestade';
import type { Nobre } from './nobre';
import { Particulas } from './particulas';
import { Pesado } from './pesado';
import { v } from './boneco';
import { criarTrilha, GUARDA_DUPLA, GUARDA_PESADA, GUARDA_REAL, MONTADO } from './pose';
import type { Preferencias } from './preferencias';
import { Queda } from './queda';
import { Rachadura } from './rachadura';
import { Rastro } from './rastro';
import { Realeza } from './realeza';
import { Religioso } from './religioso';
import type { Acontecimento, Decepada, Papel, Roteiro } from './roteiro';
import { Sangue } from './sangue';
import { Soberano } from './soberano';
import type { Gravacao, Som } from './som';

/** Um cavaleiro ocupa pouco mais de uma casa de altura. */
const ESCALA = 1.2 / ALTURA;
const FOV_DO_DUELO = 40;
const APROXIMAR = 0.42;
const AFASTAR = 0.45;
const DURACAO_DO_CLARAO = 0.1;
const POEIRA = '#7d674c';
const FUMACA = '#a0968a';
const NEVOA_DE_SANGUE = '#5e0808';
/** Com quanta antecedência os sons são agendados, para caírem no instante do golpe. */
const ANTECEDENCIA = 0.15;
/** Velocidade da cena logo depois do golpe final. */
const CAMERA_LENTA = 0.12;
/** Andamento dos golpes no modo completo; os roteiros são escritos para 1. */
const ANDAMENTO = 0.85;
const SEM_NEBLINA = 1000;
/** Velocidade com que a câmera se ajusta ao fim do duelo: abre depressa, porque o vencedor ergue a arma de repente. */
const AJUSTE = { abrir: 16, fechar: 6 };

const suave = (t: number) => t * t * (3 - 2 * t);
const trecho = (t: number, de: number, ate: number) => MathUtils.clamp((t - de) / (ate - de), 0, 1);

const gravacaoDe = (a: Acontecimento): Gravacao | null =>
  a.tipo === 'choque' ? a.som : a.tipo === 'golpe' ? (a.som ?? 'corte') : a.tipo === 'jorro' ? (a.som ?? null) : a.tipo;

export interface Vista {
  posicao: Vector3;
  alvo: Vector3;
  fov: number;
  subida: number;
  livre: AreaLivre;
}

export interface Combate {
  roteiro: Roteiro;
  cor: Cor;
  atacante: Mesh;
  vitima: Mesh;
  destino: Vector3;
  outras: Mesh[];
  /** Chamado antes de cada quadro, para ajustar a nitidez ao que o aparelho aguenta. */
  medir(posando: boolean): void;
  /** Chamada uma vez, quando o derrotado cai ou quando o duelo é pulado. */
  aoDerrotar: () => void;
  /** No xeque-mate, o atacante volta para a casa dele e a peça do rei fica deitada na dela. */
  deitar?: () => void;
}

/** O rei e a rainha usam o mesmo aço nas espadas: as texturas dele vão uma vez só para a placa de vídeo. */
function dividirTexturas(de: Object3D, para: Object3D): void {
  const aco = (o: Object3D) => {
    let achado: MeshStandardMaterial | undefined;
    o.traverse((m) => {
      const material = (m as Mesh).material as MeshStandardMaterial | undefined;
      if (material?.name === 'aco') achado = material;
    });
    return achado;
  };
  const [origem, destino] = [aco(de), aco(para)];
  if (!origem || !destino) return;
  for (const mapa of ['map', 'normalMap', 'emissiveMap', 'roughnessMap', 'metalnessMap'] as const) destino[mapa] = origem[mapa];
}

/** Encena um duelo sobre o tabuleiro e devolve tudo ao lugar no final. */
export class Palco {
  private readonly particulas = new Particulas();
  private readonly fumaca = new Fumaca();
  private readonly rastros: Record<Cor, Rastro> = { brancas: new Rastro('#8fc4ff'), pretas: new Rastro('#ff8a70') };
  /** Efeitos que são só da rainha ou só do rei. */
  private readonly auras = new Map<Lutador, Aura>();
  private readonly acabamentos = new Map<Lutador, Acabamento>();
  private readonly cortaveis = new Map<Lutador, Cortavel>();
  private readonly laminas = new Map<Lutador, Vector3[]>();
  private readonly sangue = new Sangue();
  /** O que já foi cortado nesta cena. */
  private caindo: { em: number; parte: Parte; queda: Queda; batidas: Queda['batidas'][number][]; origem: Vector3; ferida: Vector3; sentido: Vector3 }[] = [];
  private readonly rachadura = new Rachadura();
  private readonly estouro = new Estouro();
  private readonly passagens = [new Transformacao(), new Transformacao()] as const;
  private readonly luz = new PointLight('#ffb066', 0, 5, 1.6);
  private readonly neblina = new Fog('#140d09', SEM_NEBLINA, SEM_NEBLINA + 1);
  private readonly guerreiros: Record<Cor, Guerreiro>;
  private readonly cruzados: Record<Cor, Cruzado>;
  private readonly pesados: Record<Cor, Pesado>;
  private readonly religiosos: Record<Cor, Religioso>;
  private readonly duelistas: Record<Cor, Duelista>;
  private readonly soberanos: Record<Cor, Soberano>;
  /** Guarda os dois lutadores; virá-lo do avesso espelha o duelo inteiro. */
  private readonly arena = new Group();
  private pulado = false;
  /** Quanto a câmera já se moveu para enquadrar o fim, nos eixos dela. */
  private readonly ajuste = new Vector3();

  private constructor(
    cavaleiro: Object3D,
    cruzado: Object3D,
    rainha: Object3D,
    rei: Object3D,
    private readonly cena: Scene,
    private readonly camera: PerspectiveCamera,
    private readonly desenhar: () => void,
    private readonly clarao: HTMLElement,
    private readonly som: Som,
  ) {
    this.guerreiros = { brancas: new Guerreiro(cavaleiro, 'brancas'), pretas: new Guerreiro(cavaleiro, 'pretas') };
    this.cruzados = { brancas: new Cruzado(cruzado, 'brancas'), pretas: new Cruzado(cruzado, 'pretas') };
    const pesado = moldeSemArmas(cavaleiro, 0.022);
    this.pesados = { brancas: new Pesado(pesado, 'brancas'), pretas: new Pesado(pesado, 'pretas') };
    const religioso = moldeSemArmas(cavaleiro, 0.006);
    this.religiosos = { brancas: new Religioso(religioso, 'brancas'), pretas: new Religioso(religioso, 'pretas') };
    this.duelistas = { brancas: new Duelista(rainha, 'brancas'), pretas: new Duelista(rainha, 'pretas') };
    this.soberanos = { brancas: new Soberano(rei, 'brancas'), pretas: new Soberano(rei, 'pretas') };
    for (const cor of ['brancas', 'pretas'] as const) {
      this.auras.set(this.duelistas[cor], new Realeza(cor)).set(this.soberanos[cor], new Majestade(cor));
    }
    for (const nobre of [...Object.values(this.duelistas), ...Object.values(this.soberanos)]) {
      nobre.aoTocarOChao = (oque, lugar) => {
        this.som.tocar(oque === 'coroa' ? 'coroa' : 'tinir');
        this.particulas.faiscar(lugar, new Vector3(0, 0.6, 0), oque === 'coroa' ? 12 : 22);
        this.fumaca.soltar(lugar, 2, 0.3, POEIRA, 0.4, 0.6);
      };
    }
    for (const cor of ['brancas', 'pretas'] as const) {
      // Antes do acabamento, que veste também as tampas dos cortes.
      for (const l of [this.guerreiros, this.pesados, this.religiosos]) this.cortaveis.set(l[cor], new Cortavel(l[cor].raiz, DE_ARMADURA));
      for (const l of [this.duelistas, this.soberanos]) this.cortaveis.set(l[cor], new Cortavel(l[cor].raiz, DE_CORPO));
      for (const l of [this.guerreiros, this.cruzados, this.pesados, this.religiosos, this.duelistas, this.soberanos]) {
        const lutador: Lutador = l[cor];
        this.acabamentos.set(lutador, new Acabamento(lutador.raiz, cor, lutador.peito()));
        // Ainda na postura original: é nela que as manchas são marcadas.
        this.laminas.set(lutador, [lutador.pontoDaArma(0.65), ...(lutador.pontoDaOutraArma ? [lutador.pontoDaOutraArma(0.65)] : [])]);
      }
    }
    // Luz e neblina ficam sempre na cena: ligá-las só no duelo obrigaria a refazer todos os materiais.
    this.cena.add(this.luz);
    this.cena.fog = this.neblina;
    this.aquecer();
  }

  static async montar(
    cena: Scene,
    camera: PerspectiveCamera,
    desenhar: () => void,
    clarao: HTMLElement,
    som: Som,
  ): Promise<Palco> {
    const [cavaleiro, cruzado, rainha, rei] = await Promise.all(
      ['cavaleiro', 'cruzado', 'rainha', 'rei'].map((nome) => new GLTFLoader().loadAsync(`${import.meta.env.BASE_URL}modelos/${nome}/${nome}.glb`)),
    );
    dividirTexturas(rainha!.scene, rei!.scene);
    for (const g of [cavaleiro, cruzado, rainha, rei]) afinarTexturas(g!.scene);
    return new Palco(cavaleiro!.scene, cruzado!.scene, rainha!.scene, rei!.scene, cena, camera, desenhar, clarao, som);
  }

  /** Desenha tudo uma vez, minúsculo, para o primeiro duelo não engasgar. */
  private aquecer(): void {
    const lutadores = [this.guerreiros, this.cruzados, this.pesados, this.religiosos, this.duelistas, this.soberanos].flatMap((l) => [l.brancas, l.pretas]);
    const elenco = this.elenco(lutadores);
    for (const a of this.auras.values()) a.vencer(new Vector3(), new Vector3());
    this.rachadura.abrir(new Vector3());
    this.passagens.forEach((p) => p.mostrar(new Vector3(), 0.5));
    this.estouro.estourar(new Vector3(), 0.001, '#ffffff');
    this.estouro.avancar(0);
    this.fumaca.soltar(new Vector3(), 1, 0, POEIRA, 0.001);
    this.fumaca.avancar(0.01);
    for (const l of lutadores) l.raiz.scale.setScalar(0.001);
    // Escondido sob o tabuleiro: só precisa ser compilado.
    for (const [l, a] of this.auras) a.avancar(0.02, 0.06, l as Nobre, this.camera.quaternion);
    for (const c of this.cortaveis.values()) c.aquecer(true);
    this.sangue.cortar({ de: new Vector3(0, -1, 0), ate: new Vector3(0.001, -1, 0), sentido: new Vector3(0, 0, 0.001), forca: 0.001 });
    this.cena.add(...elenco);
    this.desenhar();
    this.cena.remove(...elenco);
    this.sangue.limpar();
    for (const c of this.cortaveis.values()) c.aquecer(false);
    for (const l of lutadores) l.corpo();
    this.fumaca.limpar();
    this.estouro.limpar();
    this.rachadura.limpar();
    for (const a of this.auras.values()) a.limpar();
    this.desenhar();
  }

  private elenco(lutadores: Lutador[]): Object3D[] {
    this.arena.clear();
    this.arena.add(...lutadores.map((l) => l.raiz));
    return [
      this.arena,
      this.particulas.grupo,
      this.sangue.grupo,
      this.fumaca.grupo,
      this.estouro.sprite,
      this.rastros.brancas.malha,
      this.rastros.pretas.malha,
      this.rachadura.malha,
      ...lutadores.flatMap((l) => this.auras.get(l)?.grupo ?? []),
      ...this.passagens.map((p) => p.grupo),
    ];
  }

  pular(): void {
    this.pulado = true;
  }

  /** `vistaDoTabuleiro` é lida a cada quadro, porque a tela pode girar no meio. */
  async encenar(c: Combate, preferencias: Preferencias, vistaDoTabuleiro: () => Vista): Promise<void> {
    this.pulado = false;
    this.ajuste.set(0, 0, 0);
    const { roteiro } = c;
    const rapido = preferencias.duelos === 'rapidos';
    const inicio = rapido ? roteiro.inicioRapido : 0;
    const andamento = rapido ? 1 : ANDAMENTO;
    const outra = c.cor === 'brancas' ? 'pretas' : 'brancas';
    const [atacante, posarAtacante] = this.escalar(roteiro.atacante, c.cor);
    const [vitima, posarVitima] = this.escalar(roteiro.vitima, outra);
    const elenco = this.elenco([atacante, vitima]);

    const ate = c.vitima.position.clone();
    const longe = c.atacante.position.clone().sub(ate).setY(0);
    // Um mate pode vir do outro lado do tabuleiro: a cena acontece sempre junto do rei.
    const de = ate.clone().add(c.deitar ? longe.normalize() : longe);
    const eixo = ate.clone().sub(de).setY(0).normalize();
    const centro = de.clone().add(ate).multiplyScalar(0.5).setY(0);
    const meia = (roteiro.distancia * ESCALA) / 2;
    this.arena.position.copy(centro);
    this.arena.rotation.y = Math.atan2(eixo.x, eixo.z);
    atacante.raiz.position.set(0, 0, -meia);
    vitima.raiz.position.set(0, 0, meia);
    atacante.raiz.rotation.y = 0;
    vitima.raiz.rotation.y = Math.PI;

    const lado = this.ladoDaCamera(eixo, vistaDoTabuleiro().posicao.z);
    const direitaDoAtacante = lado.dot(new Vector3(-eixo.z, 0, eixo.x)) > 0;
    const espelho = direitaDoAtacante === (roteiro.direita === 'atacante') ? 1 : -1;
    const escondidas = c.outras.filter((p) => p.visible && this.atrapalha(p.position, centro, lado, roteiro.abertura));
    const escalas = [c.atacante.scale.x, c.vitima.scale.x] as const;
    this.cena.add(...elenco);
    this.particulas.limpar();
    this.fumaca.limpar();
    for (const l of [atacante, vitima]) this.acabamentos.get(l)?.limpar();

    try {
      let t = inicio;
      let pausa = 0;
      let tremor = 0;
      let claraoAte = -1;
      let real = 0;
      let pousou = false;
      let entraram = false;
      let deitou = false;
      const fila = roteiro.acontecimentos.filter((a) => a.em >= inicio);
      const decepadas = (roteiro.decepadas ?? []).filter((d) => d.em >= inicio);
      const sons = roteiro.acontecimentos.filter((a) => a.em >= inicio);
      const total = roteiro.duracao;
      const golpeFinal = roteiro.acontecimentos.find((a) => a.tipo === 'golpe')?.em ?? total;

      const derrota = roteiro.acontecimentos.find((a) => a.tipo === 'queda' && !a.quem && a.em > golpeFinal)?.em ?? golpeFinal + 0.5;
      let derrotado = false;
      const derrotar = () => {
        if (!derrotado) c.aoDerrotar();
        derrotado = true;
      };

      await this.repetir((dt) => {
        real += dt;
        // Na pose final quase nada se mexe: é a hora de gastar em nitidez.
        c.medir(t > Math.min(derrota + 0.1, total - AFASTAR - 0.3) && t < total - AFASTAR);
        // Depois do golpe final, a cena quase para por um instante.
        const ritmo = pausa > 0 ? dt * CAMERA_LENTA : dt;
        pausa = Math.max(0, pausa - dt);
        t += ritmo * andamento;
        tremor = Math.max(0, tremor - dt * 3.2);

        const entrada = trecho(real, 0, 0.26);
        const saida = trecho(t, total - AFASTAR, total);
        for (const [i, peca] of [c.atacante, c.vitima].entries()) {
          peca.visible = entrada < 1;
          peca.scale.setScalar(escalas[i]! * Math.max(0.001, 1 - suave(entrada)));
        }
        for (const p of escondidas) p.visible = saida > 0.6;
        atacante.raiz.scale.setScalar(ESCALA * atacante.porte * Math.max(0.001, suave(entrada) * (1 - suave(trecho(saida, 0.35, 0.8)))));
        vitima.raiz.scale.setScalar(ESCALA * vitima.porte * Math.max(0.001, suave(entrada)));
        if (c.deitar && saida > 0.35) {
          if (!deitou) c.deitar();
          deitou = true;
          c.vitima.visible = true;
          c.vitima.scale.setScalar(escalas[1] * Math.max(0.001, suave(trecho(saida, 0.35, 0.8))));
        }
        vitima.raiz.position.y = -0.5 * suave(trecho(saida, 0.1, 0.8));
        this.particulas.secar(1 - trecho(saida, 0.3, 1));
        if (saida > 0.35) {
          c.atacante.visible = true;
          if (!pousou) this.som.tocar('pousar', (AFASTAR * 0.3) / andamento);
          pousou = true;
          c.atacante.position.copy(c.destino);
          c.atacante.scale.setScalar(escalas[0] * Math.max(0.001, suave(trecho(saida, 0.35, 0.8))));
        }

        // As poses são calculadas do lado certo e só depois espelhadas.
        this.arena.scale.x = 1;
        this.arena.updateMatrixWorld(true);
        posarAtacante(t);
        posarVitima(t);
        this.moverDecepadas(vitima, t);
        this.arena.scale.x = espelho;
        this.arena.updateMatrixWorld(true);

        // Nada depois do golpe final é agendado antes dele, porque ele muda o ritmo da cena.
        while (sons[0] && sons[0].em - t <= ANTECEDENCIA && !(sons[0].em > golpeFinal && t < golpeFinal)) {
          const s = sons.shift()!;
          const gravacao = gravacaoDe(s);
          if (gravacao) this.som.tocar(gravacao, (s.em - t) / andamento);
        }

        while (fila[0] && fila[0].em <= t) {
          const a = fila.shift()!;
          this.acontecer(a, atacante, vitima, eixo, !!roteiro.decepadas);
          if (a.tipo === 'choque') tremor = Math.max(tremor, a.som === 'espada' ? 0.45 : a.som === 'martelo' ? 0.9 : 0.65);
          if (a.tipo === 'casco') tremor = Math.max(tremor, 0.22);
          if (a.tipo === 'queda') tremor = Math.max(tremor, 0.4 * (a.peso ?? 1));
          if (a.tipo === 'jorro') {
            tremor = Math.max(tremor, 0.7);
            pausa = a.pausa ?? 0;
          }
          if (a.tipo === 'golpe') {
            tremor = 1;
            pausa = a.pausa;
            if (preferencias.clarao) claraoAte = real + DURACAO_DO_CLARAO;
          }
        }
        while (decepadas[0] && decepadas[0].em <= t) {
          const d = decepadas.shift()!;
          this.decepar(vitima, d, t);
          tremor = Math.max(tremor, 0.8);
          pausa = Math.max(pausa, d.pausa ?? 0);
        }
        this.sangrarFeridas(vitima, t, ritmo);
        this.sangue.avancar(ritmo);
        if (t >= derrota) derrotar();
        this.particulas.avancar(ritmo);
        this.fumaca.avancar(ritmo);
        this.rachadura.avancar(ritmo, 1 - trecho(saida, 0.3, 1));
        for (const [cor, l] of [[c.cor, atacante], [outra, vitima]] as const) {
          const aura = this.auras.get(l);
          if (aura) {
            if (!entraram) aura.entrar(l.peito());
            aura.avancar(ritmo, dt, l as Nobre, this.camera.quaternion);
          } else if (this.cortaveis.get(l)?.tem('bracoD')) this.rastros[cor].limpar();
          else this.rastros[cor].avancar(ritmo, l.pontoDaArma(0.6), l.pontoDaArma(1));
        }
        entraram = true;
        const brilho = this.estouro.avancar(dt);
        this.luz.position.copy(this.estouro.sprite.position).setY(this.estouro.sprite.position.y + 0.15);
        this.luz.intensity = brilho * 6;
        const [ida, volta] = [trecho(real, 0, 0.55), trecho(saida, 0.12, 1)];
        this.passagens[0].mostrar(volta > 0 ? c.destino : atacante.peito(), volta > 0 ? volta : ida);
        this.passagens[1].mostrar(vitima.peito(), ida);

        const proximidade = suave(trecho(real, 0, APROXIMAR)) * (1 - suave(saida));
        // Depois do golpe final, a câmera acompanha quem cai.
        const queda = suave(trecho(t, golpeFinal, golpeFinal + 0.45));
        const foco = centro.clone().addScaledVector(eixo, (roteiro.recuo ?? 0.26) * queda);
        let perto = 0;
        for (const f of roteiro.closes ?? []) {
          const quanto = suave(trecho(t, f.em, f.em + 0.14)) * (1 - suave(trecho(t, f.ate - 0.3, f.ate)));
          perto += quanto * f.perto;
          foco.lerp(vitima.peito().setY(0), quanto * 0.75);
        }
        // O fundo escurece com a distância e deixa os lutadores em destaque.
        const longe = this.camera.position.distanceTo(centro);
        this.neblina.near = proximidade > 0.02 ? longe + 0.7 + (1 - proximidade) * 14 : SEM_NEBLINA;
        this.neblina.far = this.neblina.near + 4.5;
        this.filmar(vistaDoTabuleiro(), foco, lado, proximidade, t / total, tremor, real, roteiro.abertura * (1 - perto) * (this.auras.has(vitima) && !roteiro.recuo ? 1 - 0.14 * queda : 1), perto);
        if (queda > 0) this.enquadrarFim([atacante, vitima], vistaDoTabuleiro().livre, dt, proximidade);
        this.desenhar();
        this.clarear(real < claraoAte ? vitima.peito() : null);
        return !this.pulado && t < total;
      });
      derrotar();
    } finally {
      this.clarear(null);
      this.cena.remove(...elenco);
      this.caindo = [];
      for (const l of [atacante, vitima]) this.cortaveis.get(l)?.refazer();
      this.sangue.limpar();
      if (this.pulado) this.som.parar();
      this.particulas.limpar();
      this.fumaca.limpar();
      this.estouro.limpar();
      this.rastros.brancas.limpar();
      this.rastros.pretas.limpar();
      for (const a of this.auras.values()) a.limpar();
      this.rachadura.limpar();
      this.luz.intensity = 0;
      this.neblina.near = SEM_NEBLINA;
      this.neblina.far = SEM_NEBLINA + 1;
      for (const p of escondidas) p.visible = true;
      for (const [i, peca] of [c.atacante, c.vitima].entries()) {
        peca.visible = true;
        peca.scale.setScalar(escalas[i]!);
      }
      c.atacante.position.copy(c.destino);
      c.deitar?.();
    }
  }

  /** O sangue fica em quem bateu: no peito e nas lâminas. */
  private sujar(l: Lutador): void {
    this.acabamentos.get(l)?.abrir(0.3);
    for (const lugar of this.laminas.get(l) ?? []) this.acabamentos.get(l)?.abrir(0.34, lugar);
  }

  /** Tira uma parte de quem perde: ela sai voando, e a ferida abre em folha, fios e gotas. */
  private decepar(vitima: Lutador, d: Decepada, t: number): void {
    const corpo = this.cortaveis.get(vitima);
    if (!corpo || corpo.tem(d.parte)) return;
    const { grupo, apoios, ferida } = corpo.cortar(d.parte);
    const queda = new Queda(apoios, { lugar: grupo.position, impulso: v(d.impulso), rodopio: v(d.rodopio) });
    // A ferida que fica no corpo aponta ao contrário da que sai.
    const lugar = grupo.position.clone().add(ferida.lugar);
    this.caindo.push({ em: t, parte: d.parte, queda, batidas: [...queda.batidas], origem: grupo.position.clone(), ferida: ferida.lugar, sentido: ferida.sentido });
    this.acabamentos.get(vitima)?.abrir(d.parte === 'cabeca' ? 0.42 : 0.2, corpo.emPe[d.parte]);
    const noMundo = vitima.raiz.localToWorld(lugar.clone());
    const giro = (x: Vector3) => vitima.raiz.localToWorld(x.clone().add(lugar)).sub(noMundo).normalize();
    const fio = giro(v(d.fio).normalize());
    const fora = giro(ferida.sentido.clone().negate());
    const grande = d.parte === 'cabeca' ? 1 : 0.75;
    // A folha se abre no plano do corte, ao longo da ferida.
    const atraves = fio.clone().cross(fora).normalize().multiplyScalar(0.065 * grande);
    this.sangue.cortar({ de: noMundo.clone().sub(atraves), ate: noMundo.clone().add(atraves), sentido: fio.clone().addScaledVector(fora, 0.55).normalize(), forca: 3.1 * grande, leque: 0.4 });
    this.particulas.desfiar(noMundo, fio, Math.round(16 * grande), 1.9);
    this.particulas.sangrar(noMundo, fio, Math.round(55 * grande));
    this.particulas.faiscar(noMundo, fio, 26);
    this.fumaca.soltar(noMundo, 3, 0.35, NEVOA_DE_SANGUE, 0.2, 0.7);
  }

  private moverDecepadas(vitima: Lutador, t: number): void {
    const corpo = this.cortaveis.get(vitima);
    for (const c of this.caindo) {
      const { grupo } = corpo!.pedaco(c.parte)!;
      const { lugar, giro } = c.queda.em(t - c.em);
      grupo.position.copy(lugar);
      grupo.quaternion.copy(giro);
      grupo.updateMatrixWorld(true);
      while (c.batidas[0] && c.batidas[0].em <= t - c.em) {
        const { forca } = c.batidas.shift()!;
        const chao = vitima.raiz.localToWorld(lugar.clone().setY(0));
        this.som.tocar(forca > 2 ? 'armadura' : 'tinir');
        this.particulas.faiscar(chao.clone().setY(0.02), new Vector3(0, 0.6, 0), Math.round(5 * forca));
        this.fumaca.soltar(chao, 2, 0.25, POEIRA, 0.35, 0.6);
        if (c.batidas.length === 0) this.particulas.empocar(chao, 0.13);
      }
    }
  }

  /** O que foi cortado continua sangrando em pulsos, dos dois lados, até secar. */
  private sangrarFeridas(vitima: Lutador, t: number, dt: number): void {
    const corpo = this.cortaveis.get(vitima);
    for (const c of this.caindo) {
      const idade = t - c.em;
      const forca = Math.exp(-idade * 1.5) * (0.55 + 0.45 * Math.sin(idade * 15) ** 2);
      if (forca < 0.06) continue;
      const quantas = (n: number) => Math.floor(n * dt + Math.random());
      const toco = corpo!.toco(c.parte);
      if (toco) this.particulas.esguichar(toco.lugar, toco.sentido, quantas((c.parte === 'cabeca' ? 190 : 95) * forca), (c.parte === 'cabeca' ? 2 : 1.5) * forca);
      if (idade > 0.7) continue;
      const { grupo } = corpo!.pedaco(c.parte)!;
      const de = grupo.localToWorld(c.ferida.clone());
      this.particulas.esguichar(de, grupo.localToWorld(c.ferida.clone().add(c.sentido)).sub(de).normalize(), quantas(40 * forca), forca);
    }
  }

  /** Quem interpreta um papel e a função que o coloca na pose de cada instante. */
  private escalar(papel: Papel, cor: Cor): [Lutador, (t: number) => void] {
    if (papel.quem === 'cruzado') {
      const cruzado = this.cruzados[cor];
      const trilha = criarTrilha(papel.quadros, MONTADO);
      return [cruzado, (t) => cruzado.posar(trilha(t))];
    }
    if (papel.quem === 'pesado') {
      const pesado = this.pesados[cor];
      const trilha = criarTrilha(papel.quadros, GUARDA_PESADA);
      return [pesado, (t) => pesado.posar(trilha(t))];
    }
    if (papel.quem === 'duelista') {
      const duelista = this.duelistas[cor];
      const trilha = criarTrilha(papel.quadros, GUARDA_DUPLA);
      return [duelista, (t) => duelista.posar(trilha(t), t, papel.soltas)];
    }
    if (papel.quem === 'soberano') {
      const soberano = this.soberanos[cor];
      const trilha = criarTrilha(papel.quadros, GUARDA_REAL);
      return [soberano, (t) => soberano.posar(trilha(t), t, papel.soltas)];
    }
    const guerreiro = (papel.quem === 'religioso' ? this.religiosos : this.guerreiros)[cor];
    const trilha = criarTrilha(papel.quadros);
    return [guerreiro, (t) => guerreiro.posar(trilha(t))];
  }

  private acontecer(a: Acontecimento, atacante: Lutador, vitima: Lutador, eixo: Vector3, decepa: boolean): void {
    const outro = 'quem' in a && a.quem === 'vitima' ? atacante : vitima;
    const autor = outro === vitima ? atacante : vitima;
    const sentido = eixo.clone().multiplyScalar(autor === atacante ? 1 : -1);
    switch (a.tipo) {
      case 'choque': {
        const contato = a.ponto === undefined ? outro.defesa() : ((a.mao && autor.pontoDaOutraArma?.(a.ponto)) ?? autor.pontoDaArma(a.ponto));
        const metal = a.som !== 'escudo';
        this.particulas.faiscar(contato, sentido, metal ? 90 : 35);
        this.estouro.estourar(contato, metal ? 0.75 : 0.4, '#ffb45e');
        this.fumaca.soltar(contato, metal ? 3 : 5, 0.3, FUMACA, 0.35, 0.8);
        if (!metal) this.particulas.espalhar(contato, 14, 0.8);
        this.auras.get(autor)?.golpear(contato, a.mao === 'esquerda', this.camera.quaternion);
        break;
      }
      case 'golpe': {
        if (decepa) {
          // O sangue da finalização sai do corte, não do peito; aqui só o contato do aço.
          const lugar = this.cortaveis.get(vitima)?.toco('cabeca')?.lugar ?? vitima.peito();
          this.particulas.faiscar(lugar, eixo, 22);
          this.estouro.estourar(lugar, 0.22, '#ffd9b0');
          this.auras.get(atacante)?.vencer(lugar, eixo, true);
          this.auras.get(vitima)?.morrer(lugar, eixo);
          this.sujar(atacante);
          break;
        }
        const peito = vitima.peito();
        this.particulas.sangrar(peito.clone().addScaledVector(eixo, -0.08), eixo);
        this.particulas.faiscar(peito, eixo, 30);
        this.estouro.estourar(peito, 0.6, '#ffd9b0');
        this.fumaca.soltar(peito, 6, 0.5, NEVOA_DE_SANGUE, 0.32, 0.9);
        this.acabamentos.get(vitima)?.abrir(1);
        this.sujar(atacante);
        this.auras.get(atacante)?.vencer(peito, eixo);
        const caindo = this.auras.get(vitima);
        if (caindo) {
          caindo.morrer(peito, eixo);
          this.estouro.estourar(peito, 1.2, '#ffd9b0');
        }
        break;
      }
      case 'jorro': {
        const peito = vitima.peito();
        this.particulas.sangrar(peito, eixo.clone().multiplyScalar(0.7).setY(0.35), a.quantas);
        this.estouro.estourar(peito, 0.5, '#ff5a3c');
        this.fumaca.soltar(peito, 5, 0.6, NEVOA_DE_SANGUE, 0.4, 1);
        break;
      }
      case 'queda': {
        const peso = a.peso ?? 1;
        const chao = (a.quem ? autor : vitima).peito().setY(0.06);
        this.fumaca.soltar(chao, Math.round(12 * peso), 0.75 * peso, POEIRA, 0.6, 1.1 * peso);
        this.particulas.espalhar(chao, Math.round(22 * peso), 1.05);
        if (a.racha) this.rachadura.abrir(chao);
        const caido = a.quem ? undefined : this.auras.get(vitima);
        caido?.tombar(chao);
        // Só o corpo inteiro no chão forma poça; joelhos, não.
        if (!a.quem && peso >= 1) this.particulas.empocar(chao, caido || decepa ? 0.52 : 0.4);
        break;
      }
      case 'casco': {
        const chao = autor.peito().setY(0.04);
        this.fumaca.soltar(chao, 4, 0.45, POEIRA, 0.7, 1.2);
        this.particulas.espalhar(chao, 7, 0.9);
        break;
      }
      case 'passo':
        for (const l of [atacante, vitima]) this.fumaca.soltar(l.peito().setY(0.03), 1, 0.25, POEIRA, 0.35, 0.7);
        break;
    }
  }

  /**
   * De três quartos, sempre do lado de quem está jogando: em tela estreita,
   * ver um lutador por cima do ombro do outro os deixa maiores.
   */
  private ladoDaCamera(eixo: Vector3, sentidoZ: number): Vector3 {
    const s = Math.sign(sentidoZ) || 1;
    const atras = eixo.clone().multiplyScalar(eixo.z * s > 0 ? 1 : -1);
    const lateral = new Vector3(eixo.z, 0, -eixo.x);
    if (lateral.z * s < 0) lateral.negate();
    return lateral.multiplyScalar(0.72).addScaledVector(atras, 0.69).setY(0).normalize();
  }

  private atrapalha(peca: Vector3, centro: Vector3, lado: Vector3, abertura: number): boolean {
    const d = peca.clone().sub(centro).setY(0);
    const aFrente = d.dot(lado);
    const deLado = d.addScaledVector(lado, -aFrente).length();
    return aFrente > -0.3 ? deLado < 1.5 * abertura : Math.hypot(aFrente, deLado) < 1.25 * abertura;
  }

  private filmar(tabuleiro: Vista, centro: Vector3, lado: Vector3, proximidade: number, andamento: number, tremor: number, real: number, abertura: number, perto = 0): void {
    const tanV = Math.tan(MathUtils.degToRad(FOV_DO_DUELO / 2));
    const distancia = Math.max(0.76 / (tanV * this.camera.aspect), 0.92 / tanV) * abertura * (1 - 0.1 * andamento);
    const direcao = lado.clone().applyAxisAngle(new Vector3(0, 1, 0), (andamento - 0.5) * 0.3);
    const onde = centro.clone().addScaledVector(direcao, distancia * 0.96);
    // Câmera baixa, na altura do peito, como a de quem está no meio da briga.
    onde.y = distancia * 0.13 + 0.34;
    const alvoPerto = centro.clone().setY(0.5 * abertura + perto * 0.9);

    this.camera.position.lerpVectors(tabuleiro.posicao, onde, proximidade);
    const alvo = tabuleiro.alvo.clone().lerp(alvoPerto, proximidade);
    // Ondas de períodos diferentes: treme como uma câmera na mão, sem saltos.
    const forca = (tremor * tremor * 0.055 + 0.004 * proximidade) * abertura;
    alvo.x += (Math.sin(real * 47) + Math.sin(real * 31 + 1.3)) * 0.5 * forca;
    alvo.y += (Math.sin(real * 53 + 0.7) + Math.sin(real * 37)) * 0.6 * forca;
    this.camera.fov = MathUtils.lerp(tabuleiro.fov, FOV_DO_DUELO, proximidade);
    // No duelo a imagem fica centrada nos lutadores.
    subirImagem(this.camera, tabuleiro.subida * (1 - proximidade));
    this.camera.lookAt(alvo);
  }

  /** Traz o vencedor e o derrotado para a parte da tela sem placar, faixa nem botão. */
  private enquadrarFim(lutadores: Lutador[], livre: AreaLivre, dt: number, proximidade: number): void {
    this.camera.updateMatrixWorld();
    const pontos = lutadores.flatMap((l) => l.corpo());
    const alvo = encaixar(this.camera, pontos, livre);
    const velocidade = alvo.z > this.ajuste.z ? AJUSTE.abrir : AJUSTE.fechar;
    this.ajuste.lerp(alvo, 1 - Math.exp(-dt * velocidade));
    this.camera.position.add(this.ajuste.clone().multiplyScalar(proximidade).applyQuaternion(this.camera.quaternion));
    this.camera.position.y = Math.max(this.camera.position.y, 0.15);
  }

  private clarear(lugar: Vector3 | null): void {
    this.clarao.hidden = !lugar;
    if (!lugar) return;
    this.camera.updateMatrixWorld();
    const p = lugar.project(this.camera);
    this.clarao.style.setProperty('--x', `${(p.x + 1) * 50}%`);
    this.clarao.style.setProperty('--y', `${(1 - p.y) * 50}%`);
  }

  private repetir(quadro: (dt: number) => boolean): Promise<void> {
    return new Promise((pronto, falhou) => {
      let anterior = performance.now();
      const passo = (agora: number) => {
        // O limite evita um salto quando a aba volta do segundo plano.
        const dt = MathUtils.clamp((agora - anterior) / 1000, 0, 0.05);
        anterior = agora;
        try {
          if (quadro(dt)) requestAnimationFrame(passo);
          else pronto();
        } catch (erro) {
          falhou(erro as Error);
        }
      };
      requestAnimationFrame(passo);
    });
  }
}
