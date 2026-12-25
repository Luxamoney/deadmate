import { Cena } from './cena/cena';
import { carregarModelos } from './cena/modelos';
import { resolverToque } from './cena/toque';
import { lerPreferencias, salvarPreferencias } from './duelo/preferencias';
import { Som } from './duelo/som';
import { Oponente } from './ia/oponente';
import { type Acoes, Interface, mostrarCarregando, mostrarFalha } from './interface/interface';
import { Partida } from './partida/partida';
import type { Cor } from './regras/regras';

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
    if (!posicoes || pensando || nivel === 'pessoa') return;
    pensando = true;
    oponente.pensar(posicoes, nivel, (j) => {
      pensando = false;
      partida.jogarPeloComputador(j.de, j.para, j.promocao);
    });
  };
  addEventListener('pointerup', () => som.acordar());
  let recomecar = false;
  const acoes: Acoes = {
    voltar: () => {
      pararDePensar();
      partida.voltar();
    },
    novaPartida: () => {
      // No meio de uma animação a partida não recomeça; o pedido espera ela terminar.
      if (partida.estado().animando) return void (recomecar = true);
      recomecar = false;
      pararDePensar();
      nivel = preferencias.adversario;
      const meuLado: Cor = nivel === 'pessoa' ? 'brancas' : preferencias.lado !== 'sorteio' ? preferencias.lado : Math.random() < 0.5 ? 'brancas' : 'pretas';
      lado = meuLado;
      interfaceDoJogo.comecar(nivel, lado);
      void cena.virar(lado);
      partida.novaPartida(nivel === 'pessoa' ? null : lado === 'brancas' ? 'pretas' : 'brancas');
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
    } else {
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
          if (recomecar) acoes.novaPartida();
        });
    }
  });

  cena.aoTocar((toque) => {
    partida.tocar(resolverToque(toque, partida.estado().destinos.map((d) => d.casa)));
  });

  cena.montar(partida.pecas());
  cena.destacar(partida.estado());
  interfaceDoJogo.mostrar(partida.estado());

  if (!fenDeTeste) interfaceDoJogo.escolherPartida(true);

  som.carregar().catch((erro: unknown) => console.error(erro));
  // Sem os guerreiros, o jogo continua, com capturas simples.
  cena.prepararDuelos(interfaceDoJogo.clarao).catch((erro: unknown) => console.error(erro));
}

void iniciar();
