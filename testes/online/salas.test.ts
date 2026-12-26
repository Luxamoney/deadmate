import { deleteApp, type FirebaseApp, initializeApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, signInAnonymously } from 'firebase/auth';
import { connectDatabaseEmulator, get, getDatabase, ref, serverTimestamp, set, update } from 'firebase/database';
import { afterEach, describe, expect, it } from 'vitest';
import type { Conexao } from '../../src/online/conexao';
import { cheia, empatePara, ESPERA_DO_EMPATE, type Sala } from '../../src/online/sala';
import { buscarOponente, criarSala, desfazerSala, entrarNaSala, lerSala, SalaAoVivo } from '../../src/online/salas';

const apps: FirebaseApp[] = [];
let numero = 0;

/** Cada chamada é uma pessoa em outro aparelho. */
async function pessoa(): Promise<Conexao> {
  const app = initializeApp({ apiKey: 'demo', projectId: 'demo-deadmate', databaseURL: 'http://127.0.0.1:9000/?ns=demo-deadmate-default-rtdb' }, `p${numero++}`);
  apps.push(app);
  const auth = getAuth(app);
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  const db = getDatabase(app);
  connectDatabaseEmulator(db, '127.0.0.1', 9000);
  return { db, uid: (await signInAnonymously(auth)).user.uid };
}

afterEach(async () => {
  await Promise.all(apps.splice(0).map(deleteApp));
});

const sempre = () => new AbortController().signal;
const lance = (i: number, l: string, j = 0) => ({ i, j, l, t: serverTimestamp() });
const RECUSADO = /permission_denied/i;

async function duelo() {
  const [ana, beto, intruso] = await Promise.all([pessoa(), pessoa(), pessoa()]);
  const codigo = await criarSala(ana, 'Ana', 600_000, 0);
  await entrarNaSala(beto, codigo, 'Beto');
  const em = (c: Conexao, caminho: string) => ref(c.db, `salas/${codigo}/${caminho}`);
  return { ana, beto, intruso, codigo, em };
}

describe('sala por convite', () => {
  it('aceita um só convidado e deixa os dois voltarem', async () => {
    const { ana, beto, intruso, codigo } = await duelo();
    await expect(entrarNaSala(intruso, codigo, 'Zé')).rejects.toThrow('ocupada');
    expect(await entrarNaSala(ana, codigo, 'Ana')).toBe('a');
    expect(await entrarNaSala(beto, codigo, 'Beto')).toBe('b');
    await expect(entrarNaSala(intruso, 'ZZZZZ', 'Zé')).rejects.toThrow('inexistente');
    await expect(desfazerSala(ana, codigo)).rejects.toThrow(RECUSADO);
  });

  it('só grava lances na vez certa, em ordem, por quem está na sala', async () => {
    const { ana, beto, intruso, em } = await duelo();
    await expect(set(em(beto, 'jogos/0/lances/0'), lance(0, 'e2e4'))).rejects.toThrow(RECUSADO);
    await expect(set(em(intruso, 'jogos/0/lances/0'), lance(0, 'e2e4'))).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'jogos/0/lances/2'), lance(2, 'e2e4'))).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'jogos/0/lances/0'), lance(1, 'e2e4'))).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'jogos/0/lances/0'), { ...lance(0, 'e2e4'), t: 5 })).rejects.toThrow(RECUSADO);
    await set(em(ana, 'jogos/0/lances/0'), lance(0, 'e2e4'));
    await expect(set(em(ana, 'jogos/0/lances/0'), lance(0, 'd2d4'))).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'jogos/0/lances/1'), lance(1, 'e7e5'))).rejects.toThrow(RECUSADO);
    await set(em(beto, 'jogos/0/lances/1'), lance(1, 'e7e5'));
    await expect(set(em(ana, 'assentos/b'), { uid: ana.uid, nome: 'Ana' })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'primeiro'), 1)).rejects.toThrow(RECUSADO);
  });

  it('desistência e empate só valem pela própria pessoa, e encerram a partida', async () => {
    const { ana, beto, intruso, em } = await duelo();
    const fim = 'jogos/0/fim';
    await expect(set(em(ana, fim), { motivo: 'desistencia', por: 'b' })).rejects.toThrow(RECUSADO);
    await expect(set(em(intruso, fim), { motivo: 'desistencia', por: 'a' })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, fim), { motivo: 'acordo', por: 'a' })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, fim), { motivo: 'abandono', por: 'b' })).rejects.toThrow(RECUSADO);
    await set(em(ana, 'jogos/0/proposta'), { por: 'a', i: 0 });
    await expect(set(em(ana, fim), { motivo: 'acordo', por: 'a' })).rejects.toThrow(RECUSADO);
    await set(em(beto, fim), { motivo: 'acordo', por: 'b' });
    await expect(set(em(ana, 'jogos/0/lances/0'), lance(0, 'e2e4'))).rejects.toThrow(RECUSADO);
  });

  it('recusar o empate não encerra a partida, e o oponente fica sabendo', async () => {
    const { ana, beto, codigo, em } = await duelo();
    let sala: Sala | null = null;
    const deAna = new SalaAoVivo(ana.db, codigo, 'a', { aoMudar: (s) => (sala = s), aoConectar: () => undefined });
    const deBeto = new SalaAoVivo(beto.db, codigo, 'b', { aoMudar: () => undefined, aoConectar: () => undefined });
    const visto = () => empatePara('a', sala?.jogos?.[0] ?? {}, 0);
    deAna.proporEmpate(0, 0);
    await expect.poll(visto).toBe('proposto');
    deBeto.recusarEmpate(0, 0);
    await expect.poll(visto).toBe('recusado');
    await set(em(ana, 'jogos/0/lances/0'), lance(0, 'e2e4'));
    deAna.sair();
    deBeto.sair();
  });

  it('só quem recebeu recusa, e a recusa impede o acordo dos dois lados', async () => {
    const { ana, beto, intruso, em } = await duelo();
    const [proposta, recusa, fim] = ['jogos/0/proposta', 'jogos/0/recusa', 'jogos/0/fim'];
    await expect(set(em(beto, recusa), { por: 'b', i: 0 })).rejects.toThrow(RECUSADO);
    await set(em(ana, proposta), { por: 'a', i: 0 });
    await expect(set(em(ana, recusa), { por: 'a', i: 0 })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, recusa), { por: 'b', i: 0 })).rejects.toThrow(RECUSADO);
    await expect(set(em(intruso, recusa), { por: 'b', i: 0 })).rejects.toThrow(RECUSADO);
    await expect(set(em(beto, recusa), { por: 'b', i: 1 })).rejects.toThrow(RECUSADO);
    await set(em(beto, recusa), { por: 'b', i: 0 });
    await expect(set(em(ana, fim), { motivo: 'acordo', por: 'a' })).rejects.toThrow(RECUSADO);
    await expect(set(em(beto, fim), { motivo: 'acordo', por: 'b' })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, proposta), { por: 'a', i: 0 })).rejects.toThrow(RECUSADO);
    await set(em(beto, proposta), { por: 'b', i: 0 });
    await set(em(ana, fim), { motivo: 'acordo', por: 'a' });
  });

  it('proposta antiga não vale acordo nem recusa, e a espera depois da recusa vale no banco', async () => {
    const { ana, beto, em } = await duelo();
    const jogar = (i: number) => set(em(i % 2 ? beto : ana, `jogos/0/lances/${i}`), lance(i, ['b1c3', 'b8c6', 'c3b1', 'c6b8'][i % 4]!));
    await set(em(ana, 'jogos/0/proposta'), { por: 'a', i: 0 });
    // O lance chega junto com a recusa: a proposta cai de qualquer jeito.
    await jogar(0);
    await expect(set(em(beto, 'jogos/0/recusa'), { por: 'b', i: 0 })).rejects.toThrow(RECUSADO);
    await expect(set(em(beto, 'jogos/0/fim'), { motivo: 'acordo', por: 'b' })).rejects.toThrow(RECUSADO);
    await expect(set(em(ana, 'jogos/0/proposta'), { por: 'a', i: 0 })).rejects.toThrow(RECUSADO);
    await set(em(ana, 'jogos/0/proposta'), { por: 'a', i: 1 });
    await set(em(beto, 'jogos/0/recusa'), { por: 'b', i: 1 });
    for (let i = 1; i < ESPERA_DO_EMPATE; i++) await jogar(i);
    await expect(set(em(ana, 'jogos/0/proposta'), { por: 'a', i: ESPERA_DO_EMPATE })).rejects.toThrow(RECUSADO);
    await jogar(ESPERA_DO_EMPATE);
    await set(em(ana, 'jogos/0/proposta'), { por: 'a', i: ESPERA_DO_EMPATE + 1 });
    await set(em(beto, 'jogos/0/fim'), { motivo: 'acordo', por: 'b' });
  });

  it('quando os dois propõem juntos, fica uma proposta só, que o outro pode aceitar', async () => {
    const { ana, beto, em } = await duelo();
    await Promise.all([set(em(ana, 'jogos/0/proposta'), { por: 'a', i: 0 }), set(em(beto, 'jogos/0/proposta'), { por: 'b', i: 0 })]);
    const { por } = (await get(em(ana, 'jogos/0/proposta'))).val() as { por: 'a' | 'b' };
    await set(em(por === 'a' ? beto : ana, 'jogos/0/fim'), { motivo: 'acordo', por: por === 'a' ? 'b' : 'a' });
  });

  it('a revanche precisa dos dois e inverte as cores', async () => {
    const { ana, beto, em } = await duelo();
    await set(em(ana, 'pronto/a'), 1);
    await expect(set(em(ana, 'pronto/b'), 1)).rejects.toThrow(RECUSADO);
    await expect(set(em(beto, 'jogos/1/lances/0'), lance(0, 'e2e4', 1))).rejects.toThrow(RECUSADO);
    await set(em(beto, 'pronto/b'), 1);
    await expect(set(em(ana, 'jogos/1/lances/0'), lance(0, 'e2e4', 1))).rejects.toThrow(RECUSADO);
    await set(em(beto, 'jogos/1/lances/0'), lance(0, 'e2e4', 1));
  });

  it('mostra quando o outro cai', async () => {
    const { ana, beto, codigo } = await duelo();
    let sala: Sala | null = null;
    const viva = new SalaAoVivo(ana.db, codigo, 'a', { aoMudar: (s) => (sala = s), aoConectar: () => undefined });
    const outra = new SalaAoVivo(beto.db, codigo, 'b', { aoMudar: () => undefined, aoConectar: () => undefined });
    await expect.poll(() => sala?.presenca).toEqual({ a: true, b: true });
    await deleteApp(apps.splice(1, 1)[0]!);
    await expect.poll(() => typeof sala?.presenca?.b).toBe('number');
    viva.sair();
    void outra;
  });
});

describe('busca de oponente', () => {
  it('junta quem busca em pares, sem deixar ninguém de fora nem dois no mesmo lugar', async () => {
    const pessoas = await Promise.all(Array.from({ length: 6 }, pessoa));
    // Todos ao mesmo tempo é o pior caso: ninguém encontra a fila pronta.
    const codigos = await Promise.all(pessoas.map((p, i) => buscarOponente(p, `J${i}`, sempre())));
    const vezes = new Map<string | null, number>();
    for (const c of codigos) vezes.set(c, (vezes.get(c) ?? 0) + 1);
    expect([...vezes.values()]).toEqual([2, 2, 2]);
    for (const c of vezes.keys()) expect(cheia((await lerSala(pessoas[0]!.db, c!))!)).toBe(true);
    await expect.poll(async () => (await get(ref(pessoas[0]!.db, 'fila'))).exists()).toBe(false);
  });

  it('cancelar tira a pessoa da fila', async () => {
    const [ana, beto] = await Promise.all([pessoa(), pessoa()]);
    const parada = new AbortController();
    const busca = buscarOponente(ana, 'Ana', parada.signal);
    await expect.poll(async () => (await get(ref(beto.db, 'fila'))).exists()).toBe(true);
    parada.abort();
    expect(await busca).toBeNull();
    expect((await get(ref(beto.db, 'fila'))).exists()).toBe(false);
  });

  it('pula quem sumiu sem sair da fila', async () => {
    const [sumido, ana, beto] = await Promise.all([pessoa(), pessoa(), pessoa()]);
    const sala = { criada: serverTimestamp(), publica: true, relogio: 0, primeiro: 0, assentos: { a: { uid: sumido.uid, nome: 'Sumido' } } };
    await update(ref(sumido.db), { 'salas/SUMDE': sala, [`fila/${sumido.uid}`]: { sala: 'SUMDE', t: serverTimestamp() } });
    const [a, b] = await Promise.all([buscarOponente(ana, 'Ana', sempre()), buscarOponente(beto, 'Beto', sempre())]);
    expect(a).toBe(b);
    expect(a).not.toBe('SUMDE');
  });
});
