import type { Partida } from '../partida/partida';
import { type Cor, escreverLance, type Lance, lerLance, outraCor, Regras, type Resultado } from '../regras/regras';
import { linkDaSala } from './codigo';
import { type Conexao, conectar } from './conexao';
import { guardarSala } from './lembranca';
import { tempoRestante } from './relogio';
import { type Assento, cheia, corDe, type Empate, empatePara, type Fim, jogoAtual, lancesDe, type Sala } from './sala';
import { buscarOponente, criarSala, desfazerSala, entrarNaSala, ErroDeSala, esperarConvidado, lerSala, meuAssento, SalaAoVivo } from './salas';

/** O que a interface mostra durante um duelo online. */
export interface DueloVisto {
  nomes: Record<Cor, string>;
  minhaCor: Cor;
  conectado: boolean;
  oponentePresente: boolean;
  empate: Empate;
  revanche: 'pedida' | 'recebida' | null;
}

export type Espera = { tipo: 'abrindo' } | { tipo: 'busca' } | { tipo: 'sala'; codigo: string; link: string };

export interface Tela {
  /** Resolve quando nenhuma animação está em andamento. */
  livre(): Promise<void>;
  esperar(espera: Espera): void;
  /** Entra no tabuleiro, com a câmera atrás das peças desta pessoa. */
  comecar(minhaCor: Cor): void;
  mostrar(duelo: DueloVisto): void;
  relogio(resta: Record<Cor, number>): void;
}

export type Convite = { sala: 'minha' } | { sala: 'aberta'; anfitriao: string; relogio: number };

const PRAZO = 15_000;
/** Folga para o lance do oponente chegar antes de declarar que o tempo dele acabou. */
const FOLGA = 2000;
const ABANDONO = 62_000;
function comPrazo<T>(promessa: Promise<T>): Promise<T> {
  let relogio: ReturnType<typeof setTimeout>;
  const prazo = new Promise<never>((_, falhou) => {
    relogio = setTimeout(() => falhou(new Error('Sem resposta do servidor')), PRAZO);
  });
  return Promise.race([promessa, prazo]).finally(() => clearTimeout(relogio));
}

/** Leva a pessoa da tela inicial até o duelo e mantém o tabuleiro igual à sala. */
export class Saguao {
  private busca: AbortController | null = null;
  private duelo: DueloAoVivo | null = null;

  constructor(private readonly partida: Partida, private readonly tela: Tela) {}

  /** Olha um convite sem entrar nele. */
  async olhar(codigo: string): Promise<Convite> {
    const { db, uid } = await comPrazo(conectar());
    const sala = await comPrazo(lerSala(db, codigo));
    if (!sala) throw new ErroDeSala('inexistente');
    if (meuAssento(sala, uid)) return { sala: 'minha' };
    if (sala.assentos.b) throw new ErroDeSala('ocupada');
    return { sala: 'aberta', anfitriao: sala.assentos.a.nome, relogio: sala.relogio };
  }

  async buscar(nome: string): Promise<void> {
    const sinal = this.novaEspera();
    this.tela.esperar({ tipo: 'busca' });
    const c = await comPrazo(conectar());
    const codigo = await buscarOponente(c, nome, sinal);
    if (codigo) await this.abrir(c, codigo);
  }

  async criar(nome: string, relogio: number, lado: Cor | 'sorteio'): Promise<void> {
    const sinal = this.novaEspera();
    this.tela.esperar({ tipo: 'abrindo' });
    const c = await comPrazo(conectar());
    const primeiro = lado === 'sorteio' ? (Math.random() < 0.5 ? 0 : 1) : lado === 'brancas' ? 0 : 1;
    const codigo = await comPrazo(criarSala(c, nome, relogio, primeiro));
    await this.aguardarConvidado(c, codigo, sinal);
  }

  async entrar(codigo: string, nome: string): Promise<void> {
    const sinal = this.novaEspera();
    this.tela.esperar({ tipo: 'abrindo' });
    const c = await comPrazo(conectar());
    await comPrazo(entrarNaSala(c, codigo, nome));
    const sala = await comPrazo(lerSala(c.db, codigo));
    if (sala && !sala.assentos.b) await this.aguardarConvidado(c, codigo, sinal);
    else await this.abrir(c, codigo);
  }

  /** Volta à sala guardada se ainda há partida nela. */
  async retomar(codigo: string): Promise<boolean> {
    const c = await comPrazo(conectar());
    const sala = await comPrazo(lerSala(c.db, codigo));
    if (!sala || !meuAssento(sala, c.uid) || (sala.assentos.b && (!cheia(sala) || terminou(sala)))) return false;
    if (sala.assentos.b) await this.abrir(c, codigo);
    // A espera continua até o convidado chegar, sem segurar quem chamou.
    else void this.aguardarConvidado(c, codigo, this.novaEspera()).catch((erro: unknown) => console.error(erro));
    return true;
  }

  cancelarEspera(): void {
    this.busca?.abort();
    this.busca = null;
  }

  sair(): void {
    this.cancelarEspera();
    if (!this.duelo) return;
    this.duelo.fechar();
    this.duelo = null;
    guardarSala(null);
  }

  /** Lance que apareceu no tabuleiro; os do oponente já vieram da sala. */
  aoLance(lance: Lance): void {
    this.duelo?.aoLance(lance);
  }

  aoLanceInvalido(): void {
    this.duelo?.acusar();
  }

  empate(): void {
    this.duelo?.empate();
  }

  recusarEmpate(): void {
    this.duelo?.recusarEmpate();
  }

  desistir(): void {
    this.duelo?.desistir();
  }

  revanche(): void {
    this.duelo?.revanche();
  }

  private novaEspera(): AbortSignal {
    this.sair();
    this.busca = new AbortController();
    return this.busca.signal;
  }

  private async aguardarConvidado(c: Conexao, codigo: string, sinal: AbortSignal): Promise<void> {
    if (!sinal.aborted) {
      guardarSala(codigo);
      this.tela.esperar({ tipo: 'sala', codigo, link: linkDaSala(codigo) });
    }
    if (await esperarConvidado(c, codigo, sinal)) return this.abrir(c, codigo);
    guardarSala(null);
    await desfazerSala(c, codigo).catch(() => undefined);
  }

  private async abrir({ db, uid }: Conexao, codigo: string): Promise<void> {
    this.busca = null;
    const sala = await comPrazo(lerSala(db, codigo));
    const assento = sala && meuAssento(sala, uid);
    if (!assento) throw new ErroDeSala('inexistente');
    await this.tela.livre();
    guardarSala(codigo);
    this.duelo = new DueloAoVivo(this.partida, this.tela, (ouvintes) => new SalaAoVivo(db, codigo, assento, ouvintes), assento);
  }
}

function terminou(sala: Sala): boolean {
  const jogo = jogoAtual(sala);
  if (sala.jogos?.[jogo]?.fim) return true;
  const regras = new Regras();
  for (const { l } of lancesDe(sala, jogo)) {
    const { de, para, promocao } = lerLance(l);
    if (!regras.mover(de, para, promocao)) return true;
  }
  return regras.situacao().resultado.tipo !== 'andamento';
}

class DueloAoVivo {
  private readonly aoVivo: SalaAoVivo;
  private readonly batida: ReturnType<typeof setInterval>;
  private sala: Sala | null = null;
  private jogo = -1;
  private conectado = true;
  private conectadoDesde = 0;
  private lances: string[] = [];
  /** Acompanha a sala, sem esperar as animações, para saber quais lances foram capturas. */
  private regras = new Regras();
  private capturou: boolean[] = [];
  /** Último empate recusado neste aparelho. */
  private recusado: { jogo: number; i: number } | null = null;

  constructor(
    private readonly partida: Partida,
    private readonly tela: Tela,
    ligar: (ouvintes: { aoMudar(s: Sala): void; aoConectar(sim: boolean): void }) => SalaAoVivo,
    private readonly assento: Assento,
  ) {
    this.aoVivo = ligar({
      // A primeira resposta pode vir antes de o construtor terminar.
      aoMudar: (sala) => queueMicrotask(() => this.mudar(sala)),
      aoConectar: (sim) => {
        this.conectado = sim;
        this.conectadoDesde = Date.now();
        queueMicrotask(() => this.avisar());
      },
    });
    this.batida = setInterval(() => this.bater(), 250);
  }

  fechar(): void {
    clearInterval(this.batida);
    this.sala = null;
    this.aoVivo.sair();
  }

  aoLance(lance: Lance): void {
    if (!this.sala || lance.cor !== this.minhaCor) return;
    const i = this.partida.lancesFeitos() - 1;
    if (i >= this.lances.length) this.aoVivo.jogar(this.jogo, i, escreverLance(lance));
  }

  acusar(): void {
    this.aoVivo.encerrar(this.jogo, 'invalido', this.aoVivo.outro);
  }

  /** Propõe o empate ou aceita o que o oponente propôs. */
  empate(): void {
    const empate = this.propostaDeEmpate();
    if (empate === 'recebido') this.aoVivo.encerrar(this.jogo, 'acordo');
    else if (!empate) this.aoVivo.proporEmpate(this.jogo, this.lances.length);
  }

  recusarEmpate(): void {
    if (this.propostaDeEmpate() !== 'recebido') return;
    // Vale aqui mesmo que a gravação falhe.
    this.recusado = { jogo: this.jogo, i: this.lances.length };
    this.aoVivo.recusarEmpate(this.jogo, this.lances.length);
    this.avisar();
  }

  desistir(): void {
    this.aoVivo.encerrar(this.jogo, 'desistencia');
  }

  revanche(): void {
    if ((this.sala?.pronto?.[this.assento] ?? 0) <= this.jogo) this.aoVivo.aceitarJogo(this.jogo + 1);
  }

  private get minhaCor(): Cor {
    return corDe(this.sala!, this.assento, this.jogo);
  }

  private mudar(sala: Sala): void {
    const primeira = !this.sala;
    if (primeira && this.jogo !== -1) return;
    this.sala = sala;
    const jogo = jogoAtual(sala);
    if (jogo !== this.jogo) {
      this.jogo = jogo;
      this.recontar();
      this.partida.novaPartida({ tipo: 'online', cor: outraCor(this.minhaCor) });
      this.tela.comecar(this.minhaCor);
    }
    const lances = lancesDe(sala, jogo).map(({ l }) => l);
    this.contarCapturas(lances);
    this.partida.sincronizar(lances, !primeira);
    const fim = sala.jogos?.[jogo]?.fim;
    if (fim) this.partida.encerrar(this.resultado(fim));
    this.avisar();
    this.bater();
  }

  private recontar(): void {
    this.regras = new Regras();
    this.lances = [];
    this.capturou = [];
  }

  private contarCapturas(lances: string[]): void {
    if (this.lances.some((l, i) => l !== lances[i])) this.recontar();
    for (const texto of lances.slice(this.lances.length)) {
      const { de, para, promocao } = lerLance(texto);
      this.capturou.push(!!this.regras.mover(de, para, promocao)?.capturada);
    }
    this.lances = lances;
  }

  private resultado({ motivo, por }: Fim): Resultado {
    if (motivo === 'acordo') return { tipo: 'empate', motivo };
    return { tipo: 'vitoria', vencedor: outraCor(corDe(this.sala!, por, this.jogo)), motivo };
  }

  private propostaDeEmpate(): Empate {
    const i = this.lances.length;
    const empate = empatePara(this.assento, this.sala?.jogos?.[this.jogo] ?? {}, i);
    const recusei = this.recusado?.jogo === this.jogo && this.recusado.i === i;
    return empate === 'recebido' && recusei ? null : empate;
  }

  private avisar(): void {
    const sala = this.sala;
    if (!sala) return;
    const { a, b } = sala.assentos;
    const cor = this.minhaCor;
    const [meu, outro] = this.assento === 'a' ? [a, b!] : [b!, a];
    const pediu = (assento: Assento) => (sala.pronto?.[assento] ?? 0) > this.jogo;
    this.tela.mostrar({
      nomes: { [cor]: meu.nome, [outraCor(cor)]: outro.nome } as Record<Cor, string>,
      minhaCor: cor,
      conectado: this.conectado,
      oponentePresente: typeof sala.presenca?.[this.aoVivo.outro] !== 'number',
      empate: this.propostaDeEmpate(),
      revanche: pediu(this.assento) ? 'pedida' : pediu(this.aoVivo.outro) ? 'recebida' : null,
    });
  }

  /** Atualiza o relógio e percebe quando o tempo ou a paciência acabam. */
  private bater(): void {
    const sala = this.sala;
    if (!sala) return;
    const acabou = !!sala.jogos?.[this.jogo]?.fim || this.regras.situacao().resultado.tipo !== 'andamento';
    const agora = this.aoVivo.agora();
    const outro = this.aoVivo.outro;
    // Logo depois de reconectar, os últimos lances do oponente ainda podem estar a caminho.
    const seguro = this.conectado && Date.now() - this.conectadoDesde > 4000;

    if (sala.relogio) {
      const horas = lancesDe(sala, this.jogo).map(({ t }) => t);
      const resta = tempoRestante(sala.relogio, horas, this.capturou, acabou ? null : agora);
      const fim = sala.jogos?.[this.jogo]?.fim;
      if (fim?.motivo === 'tempo') resta[corDe(sala, fim.por, this.jogo)] = 0;
      this.tela.relogio(resta);
      if (!acabou && seguro) {
        if (resta[this.minhaCor] <= 0) return this.aoVivo.encerrar(this.jogo, 'tempo');
        if (resta[outraCor(this.minhaCor)] <= -FOLGA) return this.aoVivo.encerrar(this.jogo, 'tempo', outro);
      }
    }
    const saiu = sala.presenca?.[outro];
    if (!acabou && seguro && sala.publica && typeof saiu === 'number' && agora - saiu > ABANDONO) {
      this.aoVivo.encerrar(this.jogo, 'abandono', outro);
    }
  }
}
