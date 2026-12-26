import {
  ACESFilmicToneMapping,
  Box3,
  CircleGeometry,
  Color,
  DirectionalLight,
  Group,
  type BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  PCFShadowMap,
  PerspectiveCamera,
  Plane,
  PlaneGeometry,
  PMREMGenerator,
  Raycaster,
  RingGeometry,
  Scene,
  ShadowMaterial,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { caprichar } from '../duelo/acabamento';
import { type Combate, Palco } from '../duelo/palco';
import type { Preferencias } from '../duelo/preferencias';
import { roteiroDoMate, roteiroDaCaptura } from '../duelo/roteiro';
import type { Som } from '../duelo/som';
import type { Estado } from '../partida/partida';
import type { Casa, Cor, Lance, PecaNaCasa } from '../regras/regras';
import { desfazer, salaoMedieval } from './ambiente';
import { casaParaPosicao, posicaoParaCasa } from './coordenadas';
import { type AreaLivre, enquadrar, FOV, subirImagem } from './enquadramento';
import type { Modelos } from './modelos';
import { Nitidez } from './nitidez';
import type { Toque } from './toque';

const TURQUESA = new Color('#3fd9ff');
const VERMELHO = new Color('#ff3b2f');
const DOURADO = new Color('#ffc247');

const suave = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);

export class Cena {
  private readonly renderer: WebGLRenderer;
  private readonly cena = new Scene();
  private readonly camera = new PerspectiveCamera(FOV, 1, 0.5, 120);
  private readonly pecas = new Map<Casa, Mesh>();
  private readonly grupoPecas = new Group();
  private readonly marcas = new Group();
  private readonly raio = new Raycaster();
  private readonly alvo = new Vector3();
  private lado: Cor = 'brancas';
  private desenhoPedido = false;
  private movimentoDaCamera = 0;
  private palco: Palco | null = null;
  private duelando = false;
  private readonly nitidez = new Nitidez(devicePixelRatio);

  private readonly formas: Record<'casa' | 'ponto' | 'anel' | 'moldura', BufferGeometry> = {
    casa: new PlaneGeometry(0.98, 0.98),
    ponto: new CircleGeometry(0.17, 24),
    anel: new RingGeometry(0.4, 0.48, 40),
    moldura: new RingGeometry(0.6, 0.69, 4, 1, Math.PI / 4),
  };

  constructor(
    private readonly tela: HTMLCanvasElement,
    private readonly modelos: Modelos,
    private readonly som: Som,
    /** O que sobra da tela entre os painéis durante um duelo. */
    private readonly areaLivre: () => AreaLivre,
  ) {
    this.renderer = new WebGLRenderer({ canvas: tela, antialias: true, alpha: true });
    this.renderer.setPixelRatio(this.nitidez.tabuleiro);
    this.renderer.toneMapping = ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = PCFShadowMap;

    const gerador = new PMREMGenerator(this.renderer);
    const salao = salaoMedieval();
    this.cena.environment = gerador.fromScene(salao, 0.02).texture;
    desfazer(salao);
    this.cena.environmentIntensity = 0.55;
    gerador.dispose();

    const sol = new DirectionalLight('#ffdcae', 2.6);
    sol.position.set(-6, 11, 3);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    Object.assign(sol.shadow.camera, { left: -6.5, right: 6.5, top: 6.5, bottom: -6.5, near: 2, far: 24 });
    sol.shadow.normalBias = 0.03;
    sol.shadow.radius = 3;

    const mesa = new Mesh(new PlaneGeometry(40, 40), new ShadowMaterial({ opacity: 0.45 }));
    mesa.rotation.x = -Math.PI / 2;
    mesa.position.y = -0.31;
    mesa.receiveShadow = true;

    this.cena.add(sol, mesa, modelos.tabuleiro, this.marcas, this.grupoPecas);
    new ResizeObserver(() => this.ajustarTamanho()).observe(tela);
    this.ajustarTamanho();
  }

  /** Os guerreiros chegam depois do tabuleiro; até lá, as capturas são simples. */
  async prepararDuelos(clarao: HTMLElement): Promise<void> {
    const desenhar = () => this.renderer.render(this.cena, this.camera);
    this.palco = await Palco.montar(this.cena, this.camera, desenhar, clarao, this.som);
  }

  pularDuelo(): void {
    this.palco?.pular();
  }

  montar(pecas: PecaNaCasa[]): void {
    this.grupoPecas.clear();
    this.pecas.clear();
    for (const p of pecas) this.colocar(p);
    this.pedirDesenho();
  }

  aoTocar(fn: (toque: Toque) => void): void {
    let inicio: { x: number; y: number; id: number } | null = null;
    this.tela.addEventListener('pointerdown', (e) => {
      if (e.isPrimary) inicio = { x: e.clientX, y: e.clientY, id: e.pointerId };
    });
    this.tela.addEventListener('pointercancel', () => (inicio = null));
    this.tela.addEventListener('pointerup', (e) => {
      if (!inicio || inicio.id !== e.pointerId) return;
      const arrastou = Math.hypot(e.clientX - inicio.x, e.clientY - inicio.y) > 14;
      inicio = null;
      if (!arrastou) fn(this.oQueEsta(e.clientX, e.clientY));
    });
  }

  destacar(estado: Estado): void {
    this.marcas.clear();
    const { ultimoLance, xeque, casaDoRei, selecionada, destinos } = estado;
    if (ultimoLance) {
      this.marcar(ultimoLance.de, 'casa', DOURADO, 0.2);
      this.marcar(ultimoLance.para, 'casa', DOURADO, 0.3);
    }
    if (xeque) {
      this.marcar(casaDoRei, 'casa', VERMELHO, 0.5);
      this.marcar(casaDoRei, 'moldura', VERMELHO, 1);
    }
    if (selecionada) {
      this.marcar(selecionada, 'casa', TURQUESA, 0.6);
      this.marcar(selecionada, 'moldura', TURQUESA, 1);
    }
    for (const d of destinos) {
      this.marcar(d.casa, 'casa', d.captura ? VERMELHO : TURQUESA, 0.22);
      this.marcar(d.casa, d.captura ? 'anel' : 'ponto', d.captura ? VERMELHO : TURQUESA, 0.95);
    }
    this.pedirDesenho();
  }

  /** `aoDuelar` avisa quando um duelo começa e termina; `aoCapturar`, quando a peça é derrotada. */
  async animarLance(
    lance: Lance,
    preferencias: Preferencias,
    aoDuelar: (sim: boolean) => void,
    aoCapturar: () => void,
    finaliza = false,
  ): Promise<void> {
    const peca = this.pecas.get(lance.de);
    if (!peca) return;
    const vitima = lance.capturada && this.pecas.get(lance.capturada.casa);
    if (lance.capturada) this.pecas.delete(lance.capturada.casa);
    this.pecas.delete(lance.de);
    this.pecas.set(lance.para, peca);

    // Ponto único de captura: havendo roteiro para o par de peças, há duelo.
    const roteiro = roteiroDaCaptura(lance, finaliza && preferencias.violencia === 'completa');
    if (vitima && roteiro && this.palco && preferencias.duelos !== 'desligados') {
      const { x, z } = casaParaPosicao(lance.para);
      const outras = [...this.pecas.values()].filter((p) => p !== peca);
      const surge = lance.promocao && this.modelos.peca(lance.promocao, lance.cor);
      if (surge) {
        surge.position.set(x, 0, z);
        surge.visible = false;
        this.grupoPecas.add(surge);
      }
      const combate = { roteiro, surge, cor: lance.cor, atacante: peca, vitima, destino: new Vector3(x, 0, z), outras, aoDerrotar: aoCapturar, medir: this.medir };
      try {
        await this.duelar(this.palco, combate, preferencias, aoDuelar);
      } finally {
        if (surge) {
          surge.visible = true;
          this.grupoPecas.remove(peca);
          this.pecas.set(lance.para, surge);
          this.pedirDesenho();
        }
      }
      return;
    }

    const movimentos = [this.deslizar(peca, lance.para, lance.peca === 'cavalo' ? 0.9 : 0.12)];
    if (lance.torre) {
      const torre = this.pecas.get(lance.torre.de);
      if (torre) {
        this.pecas.delete(lance.torre.de);
        this.pecas.set(lance.torre.para, torre);
        movimentos.push(this.deslizar(torre, lance.torre.para, 0.12, 110));
      }
    }
    if (vitima) {
      movimentos.push(this.tombar(vitima));
      aoCapturar();
    }
    await Promise.all(movimentos);
    this.trocarPromovido(lance, peca);
  }

  /** Xeque-mate: quem deu o mate derruba o rei, que fica deitado na casa dele. */
  async derrubarRei(algoz: PecaNaCasa, casaDoRei: Casa, preferencias: Preferencias, aoDuelar: (sim: boolean) => void): Promise<void> {
    const [atacante, rei] = [this.pecas.get(algoz.casa), this.pecas.get(casaDoRei)];
    if (!atacante || !rei) return;
    const casa = rei.position.clone();
    const deitar = (s = 1) => {
      rei.rotation.z = -1.5 * s;
      rei.position.copy(casa);
      const caixa = new Box3().setFromObject(rei, true);
      // Apoiado no tabuleiro e centrado na casa.
      rei.position.y -= caixa.min.y;
      rei.position.x += (casa.x - (caixa.min.x + caixa.max.x) / 2) * s;
    };
    if (algoz.tipo === 'rei' || !this.palco || preferencias.duelos === 'desligados') {
      await this.tempo(620, (t) => deitar(t ** 2.4));
      this.som.tocar('pousar');
      return;
    }
    const outras = [...this.pecas.values()].filter((p) => p !== atacante && p !== rei);
    const combate = { roteiro: roteiroDoMate(algoz.tipo, preferencias.violencia === 'completa'), cor: algoz.cor, atacante, vitima: rei, destino: atacante.position.clone(), outras, aoDerrotar: () => undefined, medir: this.medir, deitar };
    await this.duelar(this.palco, combate, preferencias, aoDuelar);
  }

  async virar(lado: Cor): Promise<void> {
    if (lado === this.lado) return;
    this.lado = lado;
    // No fim do duelo, a câmera já volta para o lado certo.
    if (this.duelando) return;
    const vez = ++this.movimentoDaCamera;
    const de = this.camera.position.clone();
    const alvoInicial = this.alvo.clone();
    const { posicao, alvo } = this.enquadrar(lado);
    const raio = Math.abs(de.z);
    const inicio = de.z > 0 ? 0 : Math.PI;
    await this.tempo(700, (t) => {
      if (vez !== this.movimentoDaCamera) return;
      const angulo = inicio + Math.PI * suave(t);
      this.camera.position.set(Math.sin(angulo) * raio, posicao.y, Math.cos(angulo) * raio);
      this.alvo.lerpVectors(alvoInicial, alvo, suave(t));
      this.camera.lookAt(this.alvo);
    });
    if (vez === this.movimentoDaCamera) this.posicionarCamera();
  }

  private readonly medir = (posando: boolean) => {
    if (this.nitidez.quadro(performance.now(), posando)) this.renderer.setPixelRatio(this.nitidez.duelo);
    caprichar(this.nitidez.capricho);
  };

  private async duelar(
    palco: Palco,
    combate: Combate,
    preferencias: Preferencias,
    aoDuelar: (sim: boolean) => void,
  ): Promise<void> {
    this.duelando = true;
    this.movimentoDaCamera++;
    this.marcas.visible = false;
    this.nitidez.comecar();
    this.renderer.setPixelRatio(this.nitidez.duelo);
    aoDuelar(true);
    try {
      await palco.encenar(combate, preferencias, () => ({ ...this.enquadrar(this.lado), fov: FOV, livre: this.areaLivre() }));
    } finally {
      this.duelando = false;
      this.marcas.visible = true;
      this.nitidez.terminar();
      this.renderer.setPixelRatio(this.nitidez.tabuleiro);
      if (!combate.deitar) this.grupoPecas.remove(combate.vitima);
      this.posicionarCamera();
      // Mudar a nitidez limpa a tela; desenhar já evita que ela pisque.
      this.renderer.render(this.cena, this.camera);
      aoDuelar(false);
    }
  }

  private trocarPromovido(lance: Lance, peca: Mesh): void {
    if (!lance.promocao) return;
    this.grupoPecas.remove(peca);
    this.colocar({ casa: lance.para, tipo: lance.promocao, cor: lance.cor });
    this.pedirDesenho();
  }

  private colocar({ casa, tipo, cor }: PecaNaCasa): void {
    const mesh = this.modelos.peca(tipo, cor);
    const { x, z } = casaParaPosicao(casa);
    mesh.position.set(x, 0, z);
    this.grupoPecas.add(mesh);
    this.pecas.set(casa, mesh);
  }

  private marcar(casa: Casa, forma: keyof Cena['formas'], cor: Color, opacidade: number): void {
    const { x, z } = casaParaPosicao(casa);
    const material = new MeshBasicMaterial({
      color: cor,
      opacity: opacidade,
      transparent: true,
      depthWrite: false,
      toneMapped: false,
    });
    const marca = new Mesh(this.formas[forma], material);
    marca.rotation.x = -Math.PI / 2;
    marca.position.set(x, forma === 'casa' ? 0.008 : 0.014, z);
    marca.renderOrder = this.marcas.children.length;
    this.marcas.add(marca);
  }

  private deslizar(peca: Mesh, para: Casa, altura: number, espera = 0): Promise<void> {
    const de = peca.position.clone();
    const { x, z } = casaParaPosicao(para);
    const distancia = Math.hypot(x - de.x, z - de.z);
    const duracao = 220 + Math.min(distancia, 7) * 28;
    // O cavalo salta; as outras peças roçam o tabuleiro até pousar.
    if (altura < 0.5) this.som.tocar('deslizar', espera / 1000, duracao / 1000);
    this.som.tocar('pousar', (espera + duracao * 0.9) / 1000);
    const total = espera + duracao;
    return this.tempo(total, (andamento) => {
      const s = suave(Math.max(0, (andamento * total - espera) / duracao));
      peca.position.set(de.x + (x - de.x) * s, Math.sin(Math.PI * s) * altura, de.z + (z - de.z) * s);
    });
  }

  private async tombar(peca: Mesh): Promise<void> {
    const escala = peca.scale.x;
    await this.tempo(360, (t) => {
      const s = Math.max(0, (t - 0.35) / 0.65);
      peca.rotation.z = s * 1.4;
      peca.position.y = -s * 0.15;
      peca.scale.setScalar(escala * (1 - s ** 3));
    });
    this.grupoPecas.remove(peca);
  }

  private tempo(duracao: number, passo: (t: number) => void): Promise<void> {
    return new Promise((pronto) => {
      const inicio = performance.now();
      const quadro = (agora: number) => {
        const t = Math.min(1, Math.max(0, (agora - inicio) / duracao));
        passo(t);
        this.renderer.render(this.cena, this.camera);
        if (t < 1) requestAnimationFrame(quadro);
        else pronto();
      };
      requestAnimationFrame(quadro);
    });
  }

  private oQueEsta(clienteX: number, clienteY: number): Toque {
    const r = this.tela.getBoundingClientRect();
    const ponto = new Vector2(
      ((clienteX - r.left) / r.width) * 2 - 1,
      1 - ((clienteY - r.top) / r.height) * 2,
    );
    this.raio.setFromCamera(ponto, this.camera);
    const atingida = this.raio.intersectObjects(this.grupoPecas.children, false)[0]?.object;
    const peca = [...this.pecas].find(([, m]) => m === atingida)?.[0] ?? null;
    const chao = this.raio.ray.intersectPlane(new Plane(new Vector3(0, 1, 0), 0), new Vector3());
    return { peca, chao: chao && posicaoParaCasa(chao.x, chao.z) };
  }

  private ajustarTamanho(): void {
    const { clientWidth: l, clientHeight: a } = this.tela;
    if (!l || !a) return;
    this.renderer.setSize(l, a, false);
    this.camera.aspect = l / a;
    this.camera.updateProjectionMatrix();
    this.movimentoDaCamera++;
    // No duelo, quem cuida da câmera é o palco.
    if (!this.duelando) this.posicionarCamera();
    // Redimensionar limpa a tela; desenhar já evita que ela pisque.
    this.renderer.render(this.cena, this.camera);
  }

  private enquadrar(lado: Cor): ReturnType<typeof enquadrar> {
    return enquadrar(this.tela.clientWidth, this.tela.clientHeight, lado);
  }

  private posicionarCamera(): void {
    const { posicao, alvo, subida } = this.enquadrar(this.lado);
    this.camera.position.copy(posicao);
    this.alvo.copy(alvo);
    this.camera.fov = FOV;
    subirImagem(this.camera, subida);
    this.camera.lookAt(alvo);
    this.pedirDesenho();
  }

  /** Só desenha quando algo muda, para poupar bateria. */
  private pedirDesenho(): void {
    if (this.desenhoPedido) return;
    this.desenhoPedido = true;
    requestAnimationFrame(() => {
      this.desenhoPedido = false;
      this.renderer.render(this.cena, this.camera);
    });
  }
}
