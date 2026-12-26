import {
  type Database,
  get,
  limitToFirst,
  onDisconnect,
  onValue,
  orderByChild,
  query,
  ref,
  remove,
  serverTimestamp,
  set,
  update,
} from 'firebase/database';
import { gerarCodigo } from './codigo';
import type { Conexao } from './conexao';
import { type Assento, cheia, type Fim, outroAssento, type Sala, VALIDADE } from './sala';

export const DEZ_MINUTOS = 10 * 60 * 1000;
/** Quanto quem entra pela busca espera o outro lado confirmar que está ali. */
const ESPERA_DA_CONFIRMACAO = 8000;

export class ErroDeSala extends Error {
  constructor(readonly motivo: 'inexistente' | 'ocupada') {
    super(motivo);
  }
}

const recusado = (erro: unknown) => /permission.denied/i.test(String((erro as { code?: string }).code ?? erro));

type Regulagem = Pick<Sala, 'publica' | 'relogio' | 'primeiro'>;

async function gravarSala({ db, uid }: Conexao, nome: string, regulagem: Regulagem, naFila: boolean): Promise<string> {
  for (let tentativa = 0; ; tentativa++) {
    const codigo = gerarCodigo();
    const sala = { ...regulagem, criada: serverTimestamp(), assentos: { a: { uid, nome } } };
    try {
      await update(ref(db), { [`salas/${codigo}`]: sala, ...(naFila && { [`fila/${uid}`]: { sala: codigo, t: serverTimestamp() } }) });
      return codigo;
    } catch (erro) {
      // Código repetido é raro; outro sorteio resolve.
      if (!recusado(erro) || tentativa >= 3) throw erro;
    }
  }
}

export const criarSala = (c: Conexao, nome: string, relogio: number, primeiro: 0 | 1): Promise<string> =>
  gravarSala(c, nome, { publica: false, relogio, primeiro }, false);

export async function lerSala(db: Database, codigo: string): Promise<Sala | null> {
  const sala = (await get(ref(db, `salas/${codigo}`))).val() as Sala | null;
  return sala && sala.criada > Date.now() - VALIDADE ? sala : null;
}

export function meuAssento(sala: Sala, uid: string): Assento | null {
  return sala.assentos.a.uid === uid ? 'a' : sala.assentos.b?.uid === uid ? 'b' : null;
}

/** Senta na sala, ou volta para o próprio lugar se já fazia parte dela. */
export async function entrarNaSala({ db, uid }: Conexao, codigo: string, nome: string): Promise<Assento> {
  const sala = await lerSala(db, codigo);
  if (!sala) throw new ErroDeSala('inexistente');
  const assento = meuAssento(sala, uid);
  if (assento) return assento;
  if (sala.assentos.b) throw new ErroDeSala('ocupada');
  try {
    await set(ref(db, `salas/${codigo}/assentos/b`), { uid, nome });
  } catch (erro) {
    if (recusado(erro)) throw new ErroDeSala('ocupada');
    throw erro;
  }
  return 'b';
}

/** Desfaz uma sala em que ninguém começou a jogar. */
export const desfazerSala = ({ db }: Conexao, codigo: string): Promise<void> => remove(ref(db, `salas/${codigo}`));

/** Resolve com a sala quando `condicao` aceita o estado dela, ou com null no fim do prazo ou no cancelamento. */
function esperarSala(db: Database, codigo: string, sinal: AbortSignal, condicao: (s: Sala | null) => boolean, prazo?: number): Promise<Sala | null> {
  return new Promise((pronto, falhou) => {
    const terminar = (sala: Sala | null) => {
      clearTimeout(relogio);
      sinal.removeEventListener('abort', cancelar);
      queueMicrotask(() => parar());
      pronto(sala);
    };
    const cancelar = () => terminar(null);
    const relogio = prazo === undefined ? undefined : setTimeout(cancelar, prazo);
    sinal.addEventListener('abort', cancelar);
    const parar = onValue(
      ref(db, `salas/${codigo}`),
      (s) => {
        const sala = s.val() as Sala | null;
        if (condicao(sala)) terminar(sala);
      },
      falhou,
    );
    if (sinal.aborted) cancelar();
  });
}

/** Espera o convidado; devolve false se a espera foi cancelada. */
export async function esperarConvidado({ db }: Conexao, codigo: string, sinal: AbortSignal): Promise<boolean> {
  return (await esperarSala(db, codigo, sinal, (s) => !!s?.assentos.b)) !== null;
}

/**
 * Busca automática, sem servidor próprio: quem está há mais tempo na fila espera, e os outros tentam sentar
 * na sala dele. O banco só aceita um convidado por sala, então duas pessoas nunca ocupam o mesmo lugar.
 * Devolve o código da sala, ou null se a busca foi cancelada.
 */
export async function buscarOponente(c: Conexao, nome: string, sinal: AbortSignal): Promise<string | null> {
  while (!sinal.aborted) {
    const codigo = (await sentarComQuemEspera(c, nome, sinal)) ?? (sinal.aborted ? null : await esperarNaFila(c, nome, sinal));
    if (codigo) return codigo;
  }
  return null;
}

async function sentarComQuemEspera(c: Conexao, nome: string, sinal: AbortSignal): Promise<string | null> {
  const { db, uid } = c;
  const fila = await get(query(ref(db, 'fila'), orderByChild('t'), limitToFirst(20)));
  const esperando: { dono: string; sala: string }[] = [];
  fila.forEach((e) => {
    if (e.key !== uid) esperando.push({ dono: e.key, sala: (e.val() as { sala: string }).sala });
  });
  for (const { dono, sala } of esperando) {
    if (sinal.aborted) return null;
    const limparFila = () => remove(ref(db, `fila/${dono}`)).catch(() => undefined);
    try {
      await entrarNaSala(c, sala, nome);
    } catch (erro) {
      if (!(erro instanceof ErroDeSala)) throw erro;
      void limparFila();
      continue;
    }
    const confirmada = await esperarSala(db, sala, sinal, (s) => !s || !!s.comecou, ESPERA_DA_CONFIRMACAO);
    if (confirmada) return sala;
    // Quem esperava sumiu, ou a busca foi cancelada. Se a confirmação chegou por último, a partida vale.
    void limparFila();
    try {
      await desfazerSala(c, sala);
    } catch (erro) {
      if (recusado(erro) && (await lerSala(db, sala))) return sala;
    }
  }
  return null;
}

async function esperarNaFila(c: Conexao, nome: string, sinal: AbortSignal): Promise<string | null> {
  const { db, uid } = c;
  const sala = await gravarSala(c, nome, { publica: true, relogio: DEZ_MINUTOS, primeiro: Math.random() < 0.5 ? 0 : 1 }, true);
  const [naFila, naSala] = [ref(db, `fila/${uid}`), ref(db, `salas/${sala}`)];
  void onDisconnect(naFila).remove();
  void onDisconnect(naSala).remove();
  const parada = new AbortController();
  const parar = () => parada.abort();
  sinal.addEventListener('abort', parar);
  // Se alguém chegou antes, quem chegou depois desiste da própria sala e vai até lá.
  const deixarDeOuvir = onValue(query(ref(db, 'fila'), orderByChild('t'), limitToFirst(1)), (fila) => {
    fila.forEach((e) => {
      if (e.key !== uid) parar();
    });
  });
  try {
    if (sinal.aborted) parar();
    const chegou = await esperarSala(db, sala, parada.signal, (s) => !s || !!s.assentos.b);
    if (!chegou) {
      try {
        await update(ref(db), { [`fila/${uid}`]: null, [`salas/${sala}`]: null });
        return null;
      } catch (erro) {
        // Recusado: alguém sentou neste instante, e a partida começa mesmo assim.
        if (!recusado(erro)) throw erro;
      }
    }
    await update(ref(db), { [`fila/${uid}`]: null, [`salas/${sala}/comecou`]: true });
    return sala;
  } catch (erro) {
    // O convidado desistiu antes da confirmação: a busca recomeça.
    if (recusado(erro)) return null;
    throw erro;
  } finally {
    deixarDeOuvir();
    sinal.removeEventListener('abort', parar);
    void remove(naFila).catch(() => undefined);
    void onDisconnect(naFila).cancel();
    void onDisconnect(naSala).cancel();
  }
}

export interface Ouvintes {
  aoMudar(sala: Sala): void;
  aoConectar(sim: boolean): void;
}

/** Uma sala aberta neste aparelho: ouve o que muda e grava o que esta pessoa faz. */
export class SalaAoVivo {
  private readonly paradas: (() => void)[] = [];
  private diferenca = 0;

  constructor(private readonly db: Database, readonly codigo: string, readonly assento: Assento, ouvintes: Ouvintes) {
    const presenca = this.em(`presenca/${assento}`);
    this.paradas.push(
      onValue(ref(db, '.info/serverTimeOffset'), (s) => (this.diferenca = (s.val() as number | null) ?? 0)),
      onValue(ref(db, '.info/connected'), (s) => {
        const sim = s.val() === true;
        ouvintes.aoConectar(sim);
        if (!sim) return;
        onDisconnect(presenca)
          .set(serverTimestamp())
          .then(() => set(presenca, true))
          .catch((erro: unknown) => console.error(erro));
      }),
      onValue(this.em(''), (s) => {
        const sala = s.val() as Sala | null;
        if (sala && cheia(sala)) ouvintes.aoMudar(sala);
      }),
    );
  }

  /** Hora do servidor: os relógios dos dois aparelhos podem estar errados. */
  agora(): number {
    return Date.now() + this.diferenca;
  }

  jogar(jogo: number, i: number, l: string): void {
    this.gravar(set(this.em(`jogos/${jogo}/lances/${i}`), { i, j: jogo, l, t: serverTimestamp() }));
  }

  proporEmpate(jogo: number, i: number): void {
    this.gravar(set(this.em(`jogos/${jogo}/proposta`), { por: this.assento, i }));
  }

  recusarEmpate(jogo: number, i: number): void {
    this.gravar(set(this.em(`jogos/${jogo}/recusa`), { por: this.assento, i }));
  }

  /** Sem `culpado`, a própria pessoa é a causa do fim. */
  encerrar(jogo: number, motivo: Fim['motivo'], culpado: Assento = this.assento): void {
    this.gravar(set(this.em(`jogos/${jogo}/fim`), { motivo, por: culpado }));
  }

  aceitarJogo(jogo: number): void {
    this.gravar(set(this.em(`pronto/${this.assento}`), jogo));
  }

  sair(): void {
    for (const parar of this.paradas.splice(0)) parar();
    const presenca = this.em(`presenca/${this.assento}`);
    void onDisconnect(presenca).cancel();
    this.gravar(set(presenca, serverTimestamp()));
  }

  get outro(): Assento {
    return outroAssento(this.assento);
  }

  private em(caminho: string) {
    return ref(this.db, `salas/${this.codigo}/${caminho}`);
  }

  /** Um pedido recusado volta sozinho ao estado do banco, que é o que vale. */
  private gravar(pedido: Promise<void>): void {
    pedido.catch((erro: unknown) => console.warn(erro));
  }
}
