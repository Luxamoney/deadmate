import { criarFaixa } from './faixa';
import { NIVEIS, type Preferencias } from '../duelo/preferencias';
import type { Estado } from '../partida/partida';
import type { Cor, Promocao, Resultado, Tipo } from '../regras/regras';

const SIMBOLOS: Record<Tipo, string> = { rei: '♚', dama: '♛', torre: '♜', bispo: '♝', cavalo: '♞', peao: '♟' };
const VALORES: Record<Tipo, number> = { rei: 0, dama: 9, torre: 5, bispo: 3, cavalo: 3, peao: 1 };
const PROMOCOES: [Promocao, string][] = [['dama', 'Dama'], ['torre', 'Torre'], ['bispo', 'Bispo'], ['cavalo', 'Cavalo']];
const NOMES: Record<Cor, string> = { brancas: 'Brancas', pretas: 'Pretas' };
const MOTIVOS = {
  afogamento: 'Rei afogado: não há lances possíveis.',
  material: 'Faltam peças para dar mate.',
  repeticao: 'A mesma posição se repetiu três vezes.',
  cinquenta: 'Cinquenta lances sem captura nem peão movido.',
} as const;

const outra = (cor: Cor): Cor => (cor === 'brancas' ? 'pretas' : 'brancas');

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
}

export class Interface {
  /** Camada do quadro de impacto, controlada pelo duelo. */
  readonly clarao = criar('div', 'clarao');
  private readonly faixa = criarFaixa('Peça Capturada!');
  private readonly pular = criar('button', 'pular', criar('span', '', 'Pular duelo'));
  private readonly topo = this.criarPlacar();
  private readonly base = this.criarPlacar();
  private readonly aviso = criar('p', 'aviso');
  private readonly botaoVoltar: HTMLButtonElement;
  private readonly janela = criar('dialog', 'janela');
  private lado: Cor = 'brancas';
  private estado: Estado | null = null;
  private fimFechado = false;
  /** Nível da partida em andamento, que pode ser diferente do marcado na tela de escolha. */
  private preferenciaDaPartida: Preferencias['adversario'] = 'pessoa';

  constructor(raiz: HTMLElement, private readonly acoes: Acoes, private preferencias: Preferencias) {
    this.clarao.hidden = true;
    this.clarao.setAttribute('aria-hidden', 'true');
    this.pular.type = 'button';
    this.pular.hidden = true;
    this.pular.addEventListener('click', () => acoes.pularDuelo());
    this.aviso.setAttribute('role', 'status');
    this.botaoVoltar = this.botao('Voltar', () => acoes.voltar());
    const barra = criar(
      'nav',
      'barra',
      this.botaoVoltar,
      this.botao('Virar', () => acoes.virar()),
      this.botao('Novo jogo', () => this.escolherPartida()),
      this.botao('Opções', () => this.abrirOpcoes()),
    );
    this.janela.addEventListener('cancel', (e) => {
      e.preventDefault();
      if (this.estado?.promocaoPendente) acoes.promover(null);
      else if (this.janela.dataset.tipo === 'partida') this.cancelarEscolha();
      else this.fecharFim();
    });
    raiz.replaceChildren(
      criar('header', 'topo', this.topo.raiz, this.aviso),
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
    this.base.raiz.parentElement!.inert = sim;
  }

  /** Anuncia a derrota de uma peça. Não segura o jogo: os toques passam por baixo. */
  capturar(): void {
    this.faixa.mostrar();
  }

  comecar(adversario: Preferencias['adversario'], lado: Cor): void {
    this.preferenciaDaPartida = adversario;
    this.lado = lado;
  }

  virar(lado: Cor): void {
    this.lado = lado;
    if (this.estado) this.mostrar(this.estado);
  }

  mostrar(estado: Estado): void {
    this.estado = estado;
    this.preencher(this.base, this.lado, estado);
    this.preencher(this.topo, outra(this.lado), estado);
    this.botaoVoltar.disabled = !estado.podeVoltar;

    const acabou = estado.resultado.tipo !== 'andamento';
    if (!acabou) this.fimFechado = false;
    this.aviso.textContent = estado.xeque && !acabou && !estado.animando ? 'Xeque!' : '';

    if (estado.promocaoPendente) this.abrirPromocao(estado.promocaoPendente.cor);
    else if (acabou && !estado.animando && !this.fimFechado) this.abrirFim(estado.resultado);
    else if (!['partida', 'opcoes'].includes(this.janela.dataset.tipo ?? '')) this.janela.close();
  }

  private criarPlacar() {
    const nome = criar('strong', 'nome');
    const vez = criar('span', 'vez');
    const capturas = criar('span', 'capturas');
    const escudo = criar('span', 'escudo', simbolo('rei'));
    escudo.setAttribute('aria-hidden', 'true');
    return { raiz: criar('section', 'placar', escudo, criar('div', 'dados', nome, capturas), vez), nome, vez, capturas };
  }

  private preencher(placar: ReturnType<Interface['criarPlacar']>, cor: Cor, estado: Estado): void {
    const minhas = [...estado.capturas[cor]].sort((a, b) => VALORES[b] - VALORES[a]);
    const soma = (c: Cor) => estado.capturas[c].reduce((s, t) => s + VALORES[t], 0);
    const vantagem = soma(cor) - soma(outra(cor));
    const jogando = estado.vez === cor && estado.resultado.tipo === 'andamento';
    placar.raiz.dataset.cor = cor;
    placar.raiz.classList.toggle('ativo', jogando);
    placar.nome.textContent = this.nome(cor, estado);
    placar.vez.textContent = !jogando ? '' : cor === estado.computador ? 'Pensando…' : 'Sua vez';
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
    const mate = resultado.tipo === 'mate';
    this.abrir(
      'fim',
      criar('h2', '', mate ? 'Xeque-mate' : 'Empate'),
      criar('p', '', mate ? this.vitoria(resultado.vencedor) : MOTIVOS[resultado.motivo]),
      this.botao('Jogar de novo', () => this.acoes.novaPartida(), 'principal'),
      this.botao('Mudar adversário', () => this.escolherPartida()),
      this.botao('Ver o tabuleiro', () => this.fecharFim(), 'discreto'),
    );
  }

  /** Escolha do adversário, do nível e do lado. Aparece ao abrir o jogo e no botão "Novo jogo". */
  escolherPartida(aoAbrir = false): void {
    const { adversario, lado } = this.preferencias;
    const lados = this.escolha('Suas peças', [['brancas', 'Brancas'], ['pretas', 'Pretas'], ['sorteio', 'Sorteio']], lado, (v) => this.mudar({ lado: v }));
    const niveis = this.escolha('Nível', NIVEIS, adversario === 'pessoa' ? 'facil' : adversario, (v) => this.mudar({ adversario: v }));
    let nivel = adversario === 'pessoa' ? NIVEIS[0]![0] : adversario;
    niveis.addEventListener('change', () => {
      if (this.preferencias.adversario !== 'pessoa') nivel = this.preferencias.adversario;
    });
    const mostrarDetalhes = (contra: boolean) => {
      niveis.hidden = !contra;
      lados.hidden = !contra;
    };
    const contra = this.escolha(
      'Adversário',
      [['computador', 'Computador'], ['pessoa', 'Dois no aparelho']],
      adversario === 'pessoa' ? 'pessoa' : 'computador',
      (v) => {
        this.mudar({ adversario: v === 'pessoa' ? 'pessoa' : nivel });
        mostrarDetalhes(v !== 'pessoa');
      },
    );
    mostrarDetalhes(adversario !== 'pessoa');
    this.abrir(
      'partida',
      criar('h2', '', aoAbrir ? 'Deadmate' : 'Novo jogo'),
      criar('p', '', this.estado?.podeVoltar && this.estado.resultado.tipo === 'andamento' ? 'A partida atual será perdida.' : 'Escolha como vai ser a batalha.'),
      contra,
      niveis,
      lados,
      this.botao('Começar', () => {
        this.fecharFim();
        this.acoes.novaPartida();
      }, 'principal'),
      ...(aoAbrir ? [] : [this.botao('Cancelar', () => this.cancelarEscolha(), 'discreto')]),
    );
  }

  private cancelarEscolha(): void {
    this.fecharFim();
    if (this.estado) this.mostrar(this.estado);
  }

  private nome(cor: Cor, { computador }: Estado): string {
    if (!computador) return NOMES[cor];
    if (cor !== computador) return 'Você';
    return `Computador · ${NIVEIS.find(([n]) => n === this.preferenciaDaPartida)?.[1] ?? ''}`;
  }

  private vitoria(vencedor: Cor): string {
    if (!this.estado?.computador) return `${NOMES[vencedor]} vencem a batalha.`;
    return vencedor === this.estado.computador ? 'O computador venceu a batalha.' : 'Você venceu a batalha!';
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
      chave('Som', 'som'),
      chave('Clarão no golpe final', 'clarao'),
      this.botao('Pronto', () => this.fecharFim(), 'principal'),
    );
  }

  private fecharFim(): void {
    if (this.janela.dataset.tipo === 'fim') this.fimFechado = true;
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
