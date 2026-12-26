import { criarFaixa } from './faixa';
import { NIVEIS, type Preferencias, TAMANHO_DO_APELIDO, VIOLENCIAS } from '../duelo/preferencias';
import { lerCodigo } from '../online/codigo';
import { escreverTempo } from '../online/relogio';
import type { DueloVisto, Espera } from '../online/saguao';
import type { Estado } from '../partida/partida';
import { type Cor, outraCor, type Promocao, type Resultado, type Tipo } from '../regras/regras';
import type { AreaLivre } from '../cena/enquadramento';
import { VERSAO } from '../versao';

const SIMBOLOS: Record<Tipo, string> = { rei: '♚', dama: '♛', torre: '♜', bispo: '♝', cavalo: '♞', peao: '♟' };
const VALORES: Record<Tipo, number> = { rei: 0, dama: 9, torre: 5, bispo: 3, cavalo: 3, peao: 1 };
const PROMOCOES: [Promocao, string][] = [['dama', 'Dama'], ['torre', 'Torre'], ['bispo', 'Bispo'], ['cavalo', 'Cavalo']];
const NOMES: Record<Cor, string> = { brancas: 'Brancas', pretas: 'Pretas' };
const MOTIVOS = {
  afogamento: 'Rei afogado: não há lances possíveis.',
  material: 'Faltam peças para dar mate.',
  repeticao: 'A mesma posição se repetiu três vezes.',
  cinquenta: 'Cinquenta lances sem captura nem peão movido.',
  acordo: 'Os dois lados aceitaram o empate.',
} as const;

/** Força o desenho em texto, e não em emoji. */
const simbolo = (tipo: Tipo) => `${SIMBOLOS[tipo]}︎`;

function criar<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classe: string,
  ...filhos: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag);
  el.className = classe;
  el.append(...filhos);
  return el;
}

export interface Acoes {
  voltar(): void;
  virar(): void;
  /** Começa com o adversário e o lado escolhidos nas preferências. */
  novaPartida(): void;
  promover(peca: Promocao | null): void;
  pularDuelo(): void;
  preferir(preferencias: Preferencias): void;
  online: {
    buscar(): void;
    criar(relogio: number): void;
    entrar(codigo: string): void;
    cancelar(): void;
    empate(): void;
    recusarEmpate(): void;
    desistir(): void;
    revanche(): void;
  };
}

type FormaDeDuelo = 'buscar' | 'criar' | 'entrar';

export class Interface {
  /** Camada do quadro de impacto, controlada pelo duelo. */
  readonly clarao = criar('div', 'clarao');
  private readonly faixa = criarFaixa('Peça Capturada!');
  private readonly pular = criar('button', 'pular', criar('span', '', 'Pular duelo'));
  private readonly topo = this.criarPlacar();
  private readonly base = this.criarPlacar();
  private readonly aviso = criar('p', 'aviso');
  /** Resposta ao empate, longe da barra para ninguém aceitar sem querer. */
  private readonly respostaAoEmpate: HTMLElement;
  private readonly botaoVoltar: HTMLButtonElement;
  private readonly botaoNovo: HTMLButtonElement;
  private readonly janela = criar('dialog', 'janela');
  private lado: Cor = 'brancas';
  private estado: Estado | null = null;
  private fimFechado = false;
  /** Nível da partida em andamento, que pode ser diferente do marcado na tela de escolha. */
  private nivelDaPartida: Preferencias['adversario'] = 'facil';
  private duelo: DueloVisto | null = null;
  private formaDeDuelo: FormaDeDuelo = 'buscar';
  private relogioDaSala = 10;

  constructor(raiz: HTMLElement, private readonly acoes: Acoes, private preferencias: Preferencias) {
    this.clarao.hidden = true;
    this.clarao.setAttribute('aria-hidden', 'true');
    this.pular.type = 'button';
    this.pular.hidden = true;
    this.pular.addEventListener('click', () => acoes.pularDuelo());
    this.aviso.setAttribute('role', 'status');
    this.respostaAoEmpate = criar(
      'div',
      'resposta',
      this.botao('Recusar', () => acoes.online.recusarEmpate()),
      this.botao('Aceitar empate', () => acoes.online.empate(), 'principal'),
    );
    this.respostaAoEmpate.hidden = true;
    this.botaoVoltar = this.botao('Voltar', () => this.primeiroBotao());
    this.botaoNovo = this.botao('Novo jogo', () => (this.duelando() ? this.confirmarDesistencia() : this.escolherPartida()));
    const barra = criar(
      'nav',
      'barra',
      this.botaoVoltar,
      this.botao('Virar', () => acoes.virar()),
      this.botaoNovo,
      this.botao('Opções', () => this.abrirOpcoes()),
    );
    this.janela.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (this.estado?.promocaoPendente) acoes.promover(null);
      else if (this.janela.dataset.tipo === 'espera') this.cancelarEspera();
      else if (this.janela.dataset.tipo === 'partida') this.cancelarEscolha();
      else this.fecharFim();
    });
    raiz.replaceChildren(
      criar('header', 'topo', this.topo.raiz, this.aviso, this.respostaAoEmpate),
      criar('footer', 'base', this.base.raiz, barra),
      this.clarao,
      this.pular,
      this.faixa.raiz,
      this.janela,
    );
  }

  /** Durante o duelo, os botões saem da frente e a tela inteira serve para pular. */
  duelar(sim: boolean): void {
    this.pular.hidden = !sim;
    this.faixa.noDuelo(sim);
    this.base.raiz.parentElement!.inert = sim;
  }

  /** A parte da tela que o placar, a faixa e o botão de pular deixam livre para os lutadores. */
  areaLivre(): AreaLivre {
    const { innerWidth: l, innerHeight: a } = window;
    const placar = this.topo.raiz.getBoundingClientRect();
    const deitada = l > a;
    // A faixa cresce ao aparecer; `offsetTop` ignora esse efeito.
    const [cima, baixo] = deitada ? [a * 0.08, this.pular.firstElementChild!.getBoundingClientRect().top - 6] : [placar.bottom + 8, this.faixa.raiz.offsetTop];
    const esquerda = deitada ? placar.right + 8 : 8;
    return { esquerda: (esquerda / l) * 2 - 1, direita: 1 - 16 / l, cima: 1 - (cima / a) * 2, baixo: 1 - (baixo / a) * 2 };
  }

  /** Anuncia a derrota de uma peça. Não segura o jogo: os toques passam por baixo. */
  capturar(): void {
    this.faixa.mostrar();
  }

  /** Prepara o placar para uma partida nova; sem nível, é um duelo online. */
  comecar(lado: Cor, nivel?: Preferencias['adversario']): void {
    if (nivel) this.nivelDaPartida = nivel;
    this.duelo = null;
    this.lado = lado;
    this.fimFechado = false;
    for (const { relogio } of [this.topo, this.base]) relogio.textContent = '';
    this.fechar();
  }

  mostrarDuelo(duelo: DueloVisto): void {
    this.duelo = duelo;
    if (this.estado) this.mostrar(this.estado);
  }

  mostrarRelogio(resta: Record<Cor, number>): void {
    for (const { raiz, relogio } of [this.topo, this.base]) {
      const cor = raiz.dataset.cor as Cor | undefined;
      if (!cor) continue;
      const texto = escreverTempo(resta[cor]);
      if (relogio.textContent !== texto) relogio.textContent = texto;
      relogio.classList.toggle('acabando', resta[cor] < 30_000);
    }
  }

  virar(lado: Cor): void {
    this.lado = lado;
    if (this.estado) this.mostrar(this.estado);
  }

  mostrar(estado: Estado): void {
    this.estado = estado;
    this.preencher(this.base, this.lado, estado);
    this.preencher(this.topo, outraCor(this.lado), estado);
    this.nomearBotoes(estado);

    const acabou = estado.resultado.tipo !== 'andamento';
    if (!acabou) this.fimFechado = false;
    this.aviso.textContent = acabou ? '' : this.avisoDoDuelo(estado) || (estado.xeque && !estado.animando ? 'Xeque!' : '');

    const janela = this.janela.dataset.tipo ?? '';
    if (['partida', 'espera'].includes(janela)) return;
    if (estado.promocaoPendente) this.abrirPromocao(estado.promocaoPendente.cor);
    else if (acabou && !estado.animando && !this.fimFechado) this.abrirFim(estado.resultado);
    else if (['promocao', 'fim'].includes(janela)) this.fechar();
  }

  /** Na tela de escolha, sem nada que uma recarga da página fizesse perder. */
  escolhendo(): boolean {
    return this.janela.open && this.janela.dataset.tipo === 'partida';
  }

  private duelando(): boolean {
    return !!this.duelo && this.estado?.resultado.tipo === 'andamento';
  }

  /** O primeiro botão volta um lance no treino; no duelo, cuida do empate e da revanche. */
  private primeiroBotao(): void {
    if (!this.duelo) this.acoes.voltar();
    else if (this.duelando()) this.acoes.online.empate();
    else this.acoes.online.revanche();
  }

  private nomearBotoes(estado: Estado): void {
    const { duelo } = this;
    const duelando = this.duelando();
    // Uma proposta que chega no meio de um duelo espera a cena acabar.
    this.respostaAoEmpate.hidden = !(duelando && !estado.animando && duelo?.empate === 'recebido');
    this.botaoVoltar.textContent = !duelo ? 'Voltar' : duelando ? 'Empate' : 'Revanche';
    this.botaoVoltar.disabled = !duelo ? !estado.podeVoltar : duelando ? duelo.empate !== null : !this.podePedirRevanche(duelo);
    this.botaoNovo.textContent = duelando ? 'Desistir' : 'Novo jogo';
  }

  private podePedirRevanche(duelo: DueloVisto): boolean {
    return duelo.conectado && duelo.oponentePresente && duelo.revanche !== 'pedida';
  }

  private avisoDoDuelo({ animando }: Estado): string {
    const { duelo } = this;
    if (!duelo) return '';
    if (!duelo.conectado) return 'Reconectando…';
    if (animando) return '';
    if (duelo.empate === 'recebido') return `${this.oponente(duelo)} propõe empate`;
    if (duelo.empate === 'recusado') return `${this.oponente(duelo)} recusou o empate`;
    return duelo.empate === 'proposto' ? 'Empate proposto' : '';
  }

  private oponente({ nomes, minhaCor }: DueloVisto): string {
    return nomes[outraCor(minhaCor)];
  }

  private confirmarDesistencia(): void {
    this.abrir(
      'confirmar',
      criar('h2', '', 'Desistir do duelo?'),
      criar('p', '', `A vitória fica com ${this.duelo ? this.oponente(this.duelo) : 'o oponente'}.`),
      this.botao('Continuar lutando', () => this.fechar(), 'principal'),
      this.botao('Desistir', () => {
        this.fechar();
        this.acoes.online.desistir();
      }),
    );
  }

  /** Enquanto o oponente não chega. */
  esperar(espera: Espera): void {
    const cancelar = this.botao('Cancelar', () => this.cancelarEspera(), 'discreto');
    const pulso = criar('span', 'pulso', simbolo('cavalo'));
    pulso.setAttribute('aria-hidden', 'true');
    if (espera.tipo !== 'sala') {
      const busca = espera.tipo === 'busca';
      this.abrir(
        'espera',
        pulso,
        criar('h2', '', busca ? 'Procurando oponente…' : 'Abrindo a sala…'),
        criar('p', '', busca ? 'O duelo começa assim que alguém aparecer. Deixe esta página aberta.' : 'Só um instante.'),
        cancelar,
      );
      return;
    }
    const { codigo, link } = espera;
    const mostrado = criar('output', 'codigo', codigo);
    mostrado.setAttribute('aria-label', `Código da sala: ${[...codigo].join(' ')}`);
    const copiar = this.botao('Copiar link', () => {
      navigator.clipboard.writeText(link).then(
        () => (copiar.textContent = 'Link copiado'),
        () => (copiar.textContent = 'Não deu para copiar'),
      );
    }, typeof navigator.share === 'function' ? '' : 'principal');
    const enviar = this.botao('Enviar convite', () => {
      navigator.share({ title: 'Deadmate', text: `Aceita um duelo no Deadmate? Código da sala: ${codigo}`, url: link }).catch(() => undefined);
    }, 'principal');
    this.abrir(
      'espera',
      criar('h2', '', 'Chame seu oponente'),
      criar('p', '', 'Envie o link ou diga o código. O duelo começa quando a pessoa entrar.'),
      mostrado,
      ...(typeof navigator.share === 'function' ? [enviar] : []),
      copiar,
      cancelar,
    );
  }

  private cancelarEspera(): void {
    this.acoes.online.cancelar();
    this.escolherPartida(!this.estado?.ultimoLance);
  }

  /** Tela de quem abriu o link de um convite. */
  convidar(codigo: string, anfitriao: string, relogio: number): void {
    this.abrir(
      'partida',
      criar('h2', '', 'Convite para um duelo'),
      criar('p', '', `${anfitriao} espera você no tabuleiro. ${relogio ? `São ${relogio / 60_000} minutos para cada lado.` : 'A partida é sem relógio.'}`),
      this.campoDoApelido(),
      this.botao('Aceitar duelo', () => this.acoes.online.entrar(codigo), 'principal'),
      this.botao('Agora não', () => {
        this.acoes.online.cancelar();
        this.escolherPartida(true);
      }, 'discreto'),
    );
  }

  /** Volta à tela de escolha com o motivo da falha. */
  falhar(motivo: string): void {
    this.escolherPartida(!this.estado?.ultimoLance, motivo);
  }

  private criarPlacar() {
    const nome = criar('strong', 'nome');
    const vez = criar('span', 'vez');
    const capturas = criar('span', 'capturas');
    const relogio = criar('span', 'relogio');
    const escudo = criar('span', 'escudo', simbolo('rei'));
    escudo.setAttribute('aria-hidden', 'true');
    return { raiz: criar('section', 'placar', escudo, criar('div', 'dados', nome, capturas), criar('div', 'lado', relogio, vez)), nome, vez, capturas, relogio };
  }

  private preencher(placar: ReturnType<Interface['criarPlacar']>, cor: Cor, estado: Estado): void {
    const minhas = [...estado.capturas[cor]].sort((a, b) => VALORES[b] - VALORES[a]);
    const soma = (c: Cor) => estado.capturas[c].reduce((s, t) => s + VALORES[t], 0);
    const vantagem = soma(cor) - soma(outraCor(cor));
    const jogando = estado.vez === cor && estado.resultado.tipo === 'andamento';
    placar.raiz.dataset.cor = cor;
    placar.raiz.classList.toggle('ativo', jogando);
    placar.nome.textContent = this.nome(cor, estado);
    const ausente = !!this.duelo && cor !== this.duelo.minhaCor && !this.duelo.oponentePresente;
    placar.vez.textContent = ausente ? 'Sem conexão' : !jogando ? '' : cor === estado.oponente?.cor ? 'Pensando…' : 'Sua vez';
    const antes = placar.capturas.dataset.total;
    placar.capturas.dataset.total = String(minhas.length);
    // A peça capturada chega ao placar com um brilho.
    if (antes !== undefined && minhas.length > Number(antes)) {
      placar.capturas.animate([{ color: '#fff', transform: 'scale(1.35)' }, {}], { duration: 600, easing: 'ease-out' });
    }
    placar.capturas.textContent = minhas.map(simbolo).join('') + (vantagem > 0 ? ` +${vantagem}` : '');
    placar.capturas.setAttribute('aria-label', `${minhas.length} peças capturadas`);
  }

  private abrirPromocao(cor: Cor): void {
    const opcoes = PROMOCOES.map(([peca, nome]) => {
      const b = this.botao('', () => this.acoes.promover(peca), 'opcao');
      b.append(criar('span', `icone ${cor}`, simbolo(peca)), nome);
      return b;
    });
    this.abrir(
      'promocao',
      criar('h2', '', 'Promover o peão'),
      criar('div', 'opcoes', ...opcoes),
      this.botao('Cancelar', () => this.acoes.promover(null), 'discreto'),
    );
  }

  private abrirFim(resultado: Resultado): void {
    if (resultado.tipo === 'andamento') return;
    const { duelo } = this;
    const titulo = resultado.tipo === 'mate' ? 'Xeque-mate' : resultado.tipo === 'empate' ? 'Empate' : resultado.vencedor === duelo?.minhaCor ? 'Vitória' : 'Derrota';
    const revanche = this.botao(duelo?.revanche === 'recebida' ? 'Aceitar revanche' : 'Revanche', () => this.acoes.online.revanche(), 'principal');
    revanche.disabled = !!duelo && !this.podePedirRevanche(duelo);
    this.abrir(
      'fim',
      criar('h2', '', titulo),
      criar('p', '', this.explicarFim(resultado)),
      ...(duelo ? [criar('p', 'recado', this.recadoDaRevanche(duelo))] : []),
      duelo ? revanche : this.botao('Jogar de novo', () => this.acoes.novaPartida(), 'principal'),
      this.botao(duelo ? 'Novo jogo' : 'Mudar adversário', () => this.escolherPartida()),
      this.botao('Ver o tabuleiro', () => this.fecharFim(), 'discreto'),
    );
  }

  private explicarFim(resultado: Exclude<Resultado, { tipo: 'andamento' }>): string {
    if (resultado.tipo === 'mate') return this.vitoria(resultado.vencedor);
    if (resultado.tipo === 'empate') return MOTIVOS[resultado.motivo];
    const venci = resultado.vencedor === this.duelo?.minhaCor;
    const outro = this.duelo ? this.oponente(this.duelo) : 'O oponente';
    switch (resultado.motivo) {
      case 'desistencia':
        return venci ? `${outro} desistiu do duelo.` : 'Você desistiu do duelo.';
      case 'tempo':
        return venci ? `O tempo de ${outro} acabou.` : 'O seu tempo acabou.';
      case 'abandono':
        return venci ? `${outro} saiu do duelo.` : 'Você ficou tempo demais sem conexão.';
      case 'invalido':
        return 'O duelo parou porque um dos aparelhos enviou um lance inválido.';
    }
  }

  private recadoDaRevanche(duelo: DueloVisto): string {
    const outro = this.oponente(duelo);
    if (!duelo.oponentePresente) return `${outro} já saiu da sala.`;
    if (duelo.revanche === 'recebida') return `${outro} quer revanche!`;
    return duelo.revanche === 'pedida' ? `Esperando ${outro} aceitar…` : '';
  }

  /** Escolha entre o treino e o duelo online. Aparece ao abrir o jogo e no botão "Novo jogo". */
  escolherPartida(aoAbrir = false, falha = ''): void {
        const detalhes = criar('div', 'detalhes');
    const comecar = this.botao('', () => this.comecarEscolhida(detalhes), 'principal');
    const erro = criar('p', 'erro', falha);
    erro.setAttribute('role', 'alert');
    const lados = () => this.escolha('Suas peças', [['brancas', 'Brancas'], ['pretas', 'Pretas'], ['sorteio', 'Sorteio']], this.preferencias.lado, (v) => this.mudar({ lado: v }));
    const detalhar = () => {
      if (this.preferencias.modo === 'computador') {
        detalhes.replaceChildren(this.escolha('Nível', NIVEIS, this.preferencias.adversario, (v) => this.mudar({ adversario: v })), lados());
        comecar.textContent = 'Começar';
        return;
      }
      const forma = this.escolha<FormaDeDuelo>('Oponente', [['buscar', 'Buscar'], ['criar', 'Criar sala'], ['entrar', 'Código']], this.formaDeDuelo, (v) => {
        this.formaDeDuelo = v;
        detalhar();
        detalhes.querySelector<HTMLInputElement>('.escolha input:checked')?.focus();
      });
      const partes = {
        buscar: [criar('p', 'ajuda', 'Encontramos alguém que também esteja procurando. São 10 minutos para cada lado, com cores sorteadas.')],
        criar: [
          lados(),
          this.escolha('Relógio', [['10', '10 minutos'], ['0', 'Sem relógio']], String(this.relogioDaSala), (v) => (this.relogioDaSala = Number(v))),
        ],
        entrar: [this.campoDoCodigo(comecar)],
      }[this.formaDeDuelo];
      detalhes.replaceChildren(this.campoDoApelido(), forma, ...partes);
      comecar.textContent = { buscar: 'Buscar oponente', criar: 'Criar sala', entrar: 'Entrar na sala' }[this.formaDeDuelo];
    };
    const adversarios = this.escolha('Adversário', [['computador', 'Computador'], ['online', 'Duelo online']], this.preferencias.modo, (v) => {
      this.mudar({ modo: v });
      erro.textContent = '';
      detalhar();
    });
    detalhar();
    this.abrir(
      'partida',
      criar('h2', '', aoAbrir ? 'Deadmate' : 'Novo jogo'),
      criar('p', '', this.estado?.podeVoltar && this.estado.resultado.tipo === 'andamento' ? 'A partida atual será perdida.' : 'Escolha como vai ser a batalha.'),
      adversarios,
      detalhes,
      erro,
      comecar,
      ...(aoAbrir ? [] : [this.botao('Cancelar', () => this.cancelarEscolha(), 'discreto')]),
    );
  }

  private comecarEscolhida(detalhes: HTMLElement): void {
    if (this.preferencias.modo === 'computador') {
      this.fechar();
      return this.acoes.novaPartida();
    }
    if (this.formaDeDuelo === 'buscar') return this.acoes.online.buscar();
    if (this.formaDeDuelo === 'criar') return this.acoes.online.criar(this.relogioDaSala * 60_000);
    const campo = detalhes.querySelector<HTMLInputElement>('.campo-codigo')!;
    const codigo = lerCodigo(campo.value);
    if (codigo) return this.acoes.online.entrar(codigo);
    this.janela.querySelector('.erro')!.textContent = 'O código tem 5 letras ou números, como AB2CD.';
    campo.focus();
  }

  private campoDoApelido(): HTMLLabelElement {
    const campo = criar('input', '');
    campo.type = 'text';
    campo.maxLength = TAMANHO_DO_APELIDO;
    campo.placeholder = 'Jogador';
    campo.value = this.preferencias.apelido;
    campo.addEventListener('input', () => this.mudar({ apelido: campo.value }));
    return criar('label', 'campo', 'Seu apelido', campo);
  }

  private campoDoCodigo(comecar: HTMLButtonElement): HTMLLabelElement {
    const campo = criar('input', 'campo-codigo');
    campo.type = 'text';
    campo.placeholder = 'AB2CD';
    campo.autocomplete = 'off';
    campo.autocapitalize = 'characters';
    campo.spellcheck = false;
    campo.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') comecar.click();
    });
    return criar('label', 'campo', 'Código da sala', campo);
  }

  private cancelarEscolha(): void {
    this.fechar();
    if (this.estado) this.mostrar(this.estado);
  }

  private nome(cor: Cor, { oponente }: Estado): string {
    if (this.duelo) return this.duelo.nomes[cor];
    if (!oponente) return NOMES[cor];
    if (cor !== oponente.cor) return 'Você';
    return `Computador · ${NIVEIS.find(([n]) => n === this.nivelDaPartida)?.[1] ?? ''}`;
  }

  private vitoria(vencedor: Cor): string {
    const oponente = this.estado?.oponente;
    if (!oponente) return `${NOMES[vencedor]} vencem a batalha.`;
    if (vencedor !== oponente.cor) return 'Você venceu a batalha!';
    return `${this.duelo ? this.oponente(this.duelo) : 'O computador'} venceu a batalha.`;
  }

  private mudar(parte: Partial<Preferencias>): void {
    this.preferencias = { ...this.preferencias, ...parte };
    this.acoes.preferir(this.preferencias);
  }

  /** Botões lado a lado, com um só marcado. */
  private escolha<V extends string>(titulo: string, itens: readonly (readonly [V, string])[], atual: V, aoMudar: (v: V) => void): HTMLFieldSetElement {
    const grupo = criar('fieldset', 'escolha', criar('legend', '', titulo));
    for (const [valor, texto] of itens) {
      const marca = criar('input', '');
      marca.type = 'radio';
      marca.name = titulo;
      marca.checked = valor === atual;
      marca.addEventListener('change', () => aoMudar(valor));
      grupo.append(criar('label', '', marca, criar('span', '', texto)));
    }
    return grupo;
  }

  private abrirOpcoes(): void {
    const duelos = criar('select', '');
    for (const [valor, nome] of [['completos', 'Completos'], ['rapidos', 'Rápidos'], ['desligados', 'Desligados']] as const) {
      duelos.add(new Option(nome, valor, false, this.preferencias.duelos === valor));
    }
    duelos.addEventListener('change', () => this.mudar({ duelos: duelos.value as Preferencias['duelos'] }));
    const violencia = criar('select', '');
    for (const [valor, nome] of VIOLENCIAS) violencia.add(new Option(nome, valor, false, this.preferencias.violencia === valor));
    violencia.addEventListener('change', () => this.mudar({ violencia: violencia.value as Preferencias['violencia'] }));
    const chave = (nome: string, qual: 'som' | 'clarao') => {
      const caixa = criar('input', '');
      caixa.type = 'checkbox';
      caixa.checked = this.preferencias[qual];
      caixa.addEventListener('change', () => this.mudar({ [qual]: caixa.checked }));
      return criar('label', 'opcao-linha', nome, caixa);
    };
    this.abrir(
      'opcoes',
      criar('h2', '', 'Opções'),
      criar('label', 'opcao-linha', 'Duelos', duelos),
      criar('label', 'opcao-linha', 'Violência', violencia),
      chave('Som', 'som'),
      chave('Clarão no golpe final', 'clarao'),
      this.botao('Pronto', () => this.fecharFim(), 'principal'),
      criar('p', 'versao', `Versão de ${VERSAO}`),
    );
  }

  private fecharFim(): void {
    if (this.janela.dataset.tipo === 'fim') this.fimFechado = true;
    this.fechar();
  }

  private fechar(): void {
    this.janela.dataset.tipo = '';
    this.janela.close();
  }

  private abrir(tipo: string, ...conteudo: Node[]): void {
    this.janela.dataset.tipo = tipo;
    this.janela.replaceChildren(...conteudo);
    if (!this.janela.open) this.janela.showModal();
  }

  private botao(texto: string, aoClicar: () => void, classe = ''): HTMLButtonElement {
    const b = criar('button', classe, texto);
    b.type = 'button';
    b.addEventListener('click', aoClicar);
    return b;
  }
}

export function mostrarCarregando(raiz: HTMLElement): void {
  raiz.replaceChildren(criar('div', 'abertura', criar('h1', '', 'Deadmate'), criar('p', '', 'Preparando o tabuleiro…')));
}

export function mostrarFalha(raiz: HTMLElement, tentarDeNovo: () => void): void {
  const b = criar('button', 'principal', 'Tentar de novo');
  b.addEventListener('click', tentarDeNovo);
  raiz.replaceChildren(
    criar(
      'div',
      'abertura',
      criar('h1', '', 'Deadmate'),
      criar('p', '', 'O tabuleiro não carregou. Confira a conexão e tente de novo.'),
      b,
    ),
  );
}
