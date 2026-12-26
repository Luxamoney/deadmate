/** Gravações em `public/sons`. As variações se alternam para o mesmo golpe não soar sempre igual. */
const GRAVACOES = {
  espada: { arquivos: ['espada-1', 'espada-2', 'espada-3'], volume: 0.9 },
  machado: { arquivos: ['machado-1', 'machado-2'], volume: 1 },
  martelo: { arquivos: ['martelo-1', 'martelo-2'], volume: 1 },
  maca: { arquivos: ['maca-1', 'maca-2'], volume: 1 },
  escudo: { arquivos: ['escudo-1', 'escudo-2', 'escudo-3'], volume: 1 },
  armadura: { arquivos: ['armadura-1', 'armadura-2', 'armadura-3'], volume: 1 },
  vento: { arquivos: ['vento-1', 'vento-2', 'vento-3'], volume: 0.5 },
  corte: { arquivos: ['corte-1', 'corte-2'], volume: 1 },
  esmagar: { arquivos: ['esmagar-1', 'esmagar-2'], volume: 1 },
  tinir: { arquivos: ['tinir-1', 'tinir-2'], volume: 0.7 },
  coroa: { arquivos: ['coroa-1'], volume: 0.75 },
  elmo: { arquivos: ['elmo-1', 'elmo-2'], volume: 0.95 },
  decepar: { arquivos: ['decepar-1', 'decepar-2'], volume: 0.95 },
  queda: { arquivos: ['queda-1', 'queda-2'], volume: 1 },
  passo: { arquivos: ['passo-1', 'passo-2', 'passo-3'], volume: 0.5 },
  casco: { arquivos: ['casco-1', 'casco-2', 'casco-3', 'casco-4'], volume: 0.75 },
  pousar: { arquivos: ['pousar-1', 'pousar-2', 'pousar-3'], volume: 0.7 },
  deslizar: { arquivos: ['deslizar-1'], volume: 0.16 },
  relincho: { arquivos: ['relincho-1'], volume: 0.55 },
} as const;

export type Gravacao = keyof typeof GRAVACOES;

export class Som {
  ligado = true;
  private contexto: AudioContext | null = null;
  private saida: AudioNode | null = null;
  private readonly bytes = new Map<string, Promise<ArrayBuffer>>();
  private readonly prontos = new Map<string, AudioBuffer>();
  private readonly tocando = new Set<{ fonte: AudioBufferSourceNode; volume: GainNode }>();
  private vez = 0;

  /** Baixa as gravações com antecedência, para o primeiro golpe já ter som. */
  async carregar(): Promise<void> {
    const nomes = Object.values(GRAVACOES).flatMap((g) => g.arquivos);
    for (const nome of nomes) {
      this.bytes.set(
        nome,
        fetch(`${import.meta.env.BASE_URL}sons/${nome}.wav`).then((r) => {
          if (!r.ok) throw new Error(`Som ${nome}: ${r.status}`);
          return r.arrayBuffer();
        }),
      );
    }
    await Promise.all(this.bytes.values());
    if (this.contexto) await this.decodificar(this.contexto);
  }

  /** O navegador só libera som depois de um toque da pessoa. */
  acordar(): void {
    if (!this.ligado || typeof AudioContext === 'undefined') return;
    if (!this.contexto) {
      this.contexto = new AudioContext({ latencyHint: 'interactive' });
      this.saida = this.montarSaida(this.contexto);
      void this.decodificar(this.contexto).catch((erro: unknown) => console.error(erro));
    }
    if (this.contexto.state === 'suspended') void this.contexto.resume().catch(() => undefined);
  }

  /** `daqui` é quanto falta, em segundos, para o instante em que o som deve ser ouvido; `dura` o encerra antes do fim. */
  tocar(qual: Gravacao, daqui = 0, dura?: number): void {
    const c = this.contexto;
    if (!this.ligado || !c || !this.saida || c.state !== 'running') return;
    const { arquivos, volume } = GRAVACOES[qual];
    const gravacao = this.prontos.get(arquivos[this.vez++ % arquivos.length]!);
    if (!gravacao) return;
    const fonte = c.createBufferSource();
    fonte.buffer = gravacao;
    fonte.playbackRate.value = 0.95 + Math.random() * 0.1;
    const g = c.createGain();
    g.gain.value = volume;
    fonte.connect(g).connect(this.saida);
    // O aparelho demora um pouco para soltar o som: adianta essa demora.
    const comeco = c.currentTime + Math.max(0, daqui - (c.outputLatency || c.baseLatency || 0));
    fonte.start(comeco);
    if (dura) {
      g.gain.setTargetAtTime(0, comeco + dura * 0.75, dura * 0.08);
      fonte.stop(comeco + dura * 1.25);
    }
    const item = { fonte, volume: g };
    this.tocando.add(item);
    fonte.onended = () => this.tocando.delete(item);
  }

  /** Ao pular o duelo, os sons somem depressa, sem estalo. */
  parar(): void {
    const agora = this.contexto?.currentTime ?? 0;
    for (const { fonte, volume } of this.tocando) {
      volume.gain.setTargetAtTime(0, agora, 0.03);
      fonte.stop(agora + 0.15);
    }
  }

  private async decodificar(c: AudioContext): Promise<void> {
    await Promise.all(
      [...this.bytes].map(async ([nome, bytes]) => {
        // Decodificar esvazia os bytes; a cópia permite tentar de novo.
        if (!this.prontos.has(nome)) this.prontos.set(nome, await c.decodeAudioData((await bytes).slice(0)));
      }),
    );
  }

  /** Um pouco de eco de salão de pedra e um limitador para os golpes somados não distorcerem. */
  private montarSaida(c: AudioContext): AudioNode {
    const limitador = c.createDynamicsCompressor();
    limitador.threshold.value = -9;
    limitador.ratio.value = 8;
    limitador.attack.value = 0.002;
    limitador.release.value = 0.16;
    limitador.connect(c.destination);

    const duracao = Math.floor(c.sampleRate * 0.7);
    const eco = c.createBuffer(2, duracao, c.sampleRate);
    for (let canal = 0; canal < 2; canal++) {
      const d = eco.getChannelData(canal);
      let grave = 0;
      for (let i = 0; i < duracao; i++) {
        grave += (Math.random() * 2 - 1 - grave) * 0.25;
        d[i] = grave * (1 - i / duracao) ** 4;
      }
    }
    const sala = c.createConvolver();
    sala.buffer = eco;
    const entrada = c.createGain();
    const molhado = c.createGain();
    molhado.gain.value = 0.22;
    entrada.connect(limitador);
    entrada.connect(sala).connect(molhado).connect(limitador);
    return entrada;
  }
}
