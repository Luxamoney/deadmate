import { Cena } from './cena/cena';
import { carregarModelos } from './cena/modelos';
import { resolverToque } from './cena/toque';
import { lerPreferencias, salvarPreferencias } from './duelo/preferencias';
import { Som } from './duelo/som';
import { Oponente } from './ia/oponente';
import { type Acoes, Interface, mostrarCarregando, mostrarFalha } from './interface/interface';
import { lerCodigo } from './online/codigo';
import { CONFIGURACAO } from './online/configuracao';
import { salaGuardada } from './online/lembranca';
import type { Saguao, Tela } from './online/saguao';
import { Partida } from './partida/partida';
import { type Cor, outraCor } from './regras/regras';

const tela = document.querySelector<HTMLCanvasElement>('#tela')!;
const raiz = document.querySelector<HTMLElement>('#interface')!;

/** Em desenvolvimento, ?fen=... abre uma posição específica para teste. */
const fenDeTeste = import.meta.env.DEV ? new URLSearchParams(location.search).get('fen') : null;

async function iniciar(): Promise<void> {
  mostrarCarregando(raiz);
  let preferencias = lerPreferencias();
  const som = new Som();
  som.ligado = preferencias.som;
  let cena: Cena;
  try {
    cena = new Cena(tela, await carregarModelos(), som);
  } catch (erro) {
    console.error(erro);
    mostrarFalha(raiz, () => void iniciar());
    return;
  }

  const partida = new Partida(fenDeTeste ?? undefined);
  const oponente = new Oponente();
  let nivel = preferencias.adversario;
  let lado: Cor = 'brancas';
  let pensando = false;
  const pararDePensar = () => {
    pensando = false;
    oponente.cancelar();
  };
  const talvezPensar = () => {
    const posicoes = partida.vezDoComputador();
    if (!posicoes || pensando) return;
    pensando = true;
    oponente.pensar(posicoes, nivel, (j) => {
      pensando = false;
      partida.jogarPeloComputador(j.de, j.para, j.promocao);
    });
  };
  addEventListener('pointerup', () => som.acordar());
  // No meio de uma animação a partida não recomeça; o pedido espera ela terminar.
  let esperas: (() => void)[] = [];
  const livre = () => new Promise<void>((pronto) => (partida.estado().animando ? esperas.push(pronto) : pronto()));

  const telaDoDuelo: Tela = {
    livre,
    esperar: (espera) => interfaceDoJogo.esperar(espera),
    comecar: (minhaCor) => {
      pararDePensar();
      lado = minhaCor;
      interfaceDoJogo.comecar(lado);
      void cena.virar(lado);
    },
    mostrar: (duelo) => interfaceDoJogo.mostrarDuelo(duelo),
    relogio: (resta) => interfaceDoJogo.mostrarRelogio(resta),
  };
  let saguao: Saguao | null = null;
  /** O Firebase só é baixado por quem joga online. */
  const abrirSaguao = async (): Promise<Saguao> => {
    if (!CONFIGURACAO) throw new Error('desligado');
    const { Saguao } = await import('./online/saguao');
    return (saguao ??= new Saguao(partida, telaDoDuelo));
  };
  const apelido = () => preferencias.apelido.trim() || 'Jogador';
  let pedido = 0;
  const pedirOnline = (acao: (s: Saguao) => Promise<void>) => {
    const este = ++pedido;
    interfaceDoJogo.esperar({ tipo: 'abrindo' });
    abrirSaguao()
      .then((s) => (este === pedido ? acao(s) : undefined))
      .catch((erro: unknown) => {
        console.error(erro);
        if (este !== pedido) return;
        saguao?.cancelarEspera();
        interfaceDoJogo.falhar(explicarFalha(erro));
      });
  };

  const acoes: Acoes = {
    voltar: () => {
      pararDePensar();
      partida.voltar();
    },
    novaPartida: () => {
      saguao?.sair();
      const este = ++pedido;
      void livre().then(() => {
        if (este !== pedido) return;
        pararDePensar();
        nivel = preferencias.adversario;
        lado = preferencias.lado !== 'sorteio' ? preferencias.lado : Math.random() < 0.5 ? 'brancas' : 'pretas';
        interfaceDoJogo.comecar(lado, nivel);
        void cena.virar(lado);
        partida.novaPartida({ tipo: 'computador', cor: outraCor(lado) });
      });
    },
    online: {
      buscar: () => pedirOnline((s) => s.buscar(apelido())),
      criar: (relogio) => pedirOnline((s) => s.criar(apelido(), relogio, preferencias.lado)),
      entrar: (codigo) => pedirOnline((s) => s.entrar(codigo, apelido())),
      cancelar: () => {
        pedido++;
        saguao?.cancelarEspera();
        tirarConviteDoEndereco();
      },
      empate: () => saguao?.empate(),
      desistir: () => saguao?.desistir(),
      revanche: () => saguao?.revanche(),
    },
    promover: (peca) => partida.escolherPromocao(peca),
    virar: () => {
      lado = lado === 'brancas' ? 'pretas' : 'brancas';
      interfaceDoJogo.virar(lado);
      void cena.virar(lado);
    },
    pularDuelo: () => cena.pularDuelo(),
    preferir: (novas) => {
      preferencias = novas;
      som.ligado = novas.som;
      salvarPreferencias(novas);
    },
  };
  const interfaceDoJogo = new Interface(raiz, acoes, preferencias);

  partida.ouvir((e) => {
    if (e.tipo === 'estado') {
      cena.destacar(e.estado);
      interfaceDoJogo.mostrar(e.estado);
      talvezPensar();
    } else if (e.tipo === 'posicao') {
      cena.montar(e.pecas);
    } else if (e.tipo === 'invalido') {
      saguao?.aoLanceInvalido();
    } else {
      saguao?.aoLance(e.lance);
      cena
        .animarLance(e.lance, preferencias, (sim) => interfaceDoJogo.duelar(sim), () => interfaceDoJogo.capturar())
        .then(() => {
          const mate = partida.mate();
          return mate && cena.derrubarRei(mate.algoz, mate.rei, preferencias, (sim) => interfaceDoJogo.duelar(sim));
        })
        .catch((erro: unknown) => {
          // As regras são a verdade: se a animação falhar, a cena é remontada.
          console.error(erro);
          cena.montar(partida.pecas());
        })
        .finally(() => {
          partida.liberar();
          const prontos = esperas;
          esperas = [];
          for (const pronto of prontos) pronto();
        });
    }
  });

  cena.aoTocar((toque) => {
    partida.tocar(resolverToque(toque, partida.estado().destinos.map((d) => d.casa)));
  });

  cena.montar(partida.pecas());
  cena.destacar(partida.estado());
  interfaceDoJogo.mostrar(partida.estado());

  if (!fenDeTeste) void abrirPrimeiraTela();

  /** Quem chega por um convite, ou volta a um duelo interrompido, vai direto para a sala. */
  async function abrirPrimeiraTela(): Promise<void> {
    const doLink = lerCodigo(location.search);
    const guardada = salaGuardada();
    if (!CONFIGURACAO || (!doLink && !guardada)) {
      interfaceDoJogo.escolherPartida(true, doLink ? explicarFalha(new Error('desligado')) : '');
      return;
    }
    const este = ++pedido;
    interfaceDoJogo.esperar({ tipo: 'abrindo' });
    try {
      const s = await abrirSaguao();
      if (este !== pedido) return;
      const retomou = !!guardada && (!doLink || doLink === guardada) && (await s.retomar(guardada));
      if (retomou || este !== pedido) return;
      if (!doLink) return interfaceDoJogo.escolherPartida(true);
      const convite = await s.olhar(doLink);
      if (este !== pedido) return;
      if (convite.sala === 'minha') {
        if (await s.retomar(doLink)) return;
        tirarConviteDoEndereco();
        interfaceDoJogo.escolherPartida(true);
      } else {
        interfaceDoJogo.convidar(doLink, convite.anfitriao, convite.relogio);
      }
    } catch (erro) {
      console.error(erro);
      if (este === pedido) interfaceDoJogo.falhar(explicarFalha(erro));
    }
  }

  som.carregar().catch((erro: unknown) => console.error(erro));
  // Sem os guerreiros, o jogo continua, com capturas simples.
  cena.prepararDuelos(interfaceDoJogo.clarao).catch((erro: unknown) => console.error(erro));
}

function explicarFalha(erro: unknown): string {
  const { message } = erro as Error;
  if (message === 'desligado') return 'O duelo online ainda não foi ligado. Por enquanto, jogue contra o computador.';
  if (message === 'inexistente') return 'Essa sala não existe mais. Confira o código ou peça outro convite.';
  if (message === 'ocupada') return 'Essa sala já tem dois jogadores.';
  return 'Não deu para conectar. Confira a internet e tente de novo.';
}

function tirarConviteDoEndereco(): void {
  const url = new URL(location.href);
  if (!url.searchParams.has('sala')) return;
  url.searchParams.delete('sala');
  history.replaceState(null, '', url);
}

void iniciar();
