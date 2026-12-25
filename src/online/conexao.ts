import { initializeApp } from 'firebase/app';
import { browserLocalPersistence, connectAuthEmulator, indexedDBLocalPersistence, initializeAuth, signInAnonymously } from 'firebase/auth';
import { connectDatabaseEmulator, type Database, getDatabase } from 'firebase/database';
import { CONFIGURACAO, EMULADOR } from './configuracao';

export interface Conexao {
  db: Database;
  uid: string;
}

let pendente: Promise<Conexao> | null = null;

/** Entra sem cadastro. O navegador guarda a identidade, e por isso dá para voltar à mesma sala. */
export function conectar(): Promise<Conexao> {
  pendente ??= abrir().catch((erro: unknown) => {
    pendente = null;
    throw erro;
  });
  return pendente;
}

let servicos: { auth: ReturnType<typeof initializeAuth>; db: Database } | null = null;

async function abrir(): Promise<Conexao> {
  if (!CONFIGURACAO) throw new Error('Firebase não configurado');
  if (!servicos) {
    const app = initializeApp(CONFIGURACAO);
    servicos = { auth: initializeAuth(app, { persistence: [indexedDBLocalPersistence, browserLocalPersistence] }), db: getDatabase(app) };
    if (EMULADOR) {
      connectAuthEmulator(servicos.auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      connectDatabaseEmulator(servicos.db, '127.0.0.1', 9000);
    }
  }
  const { auth, db } = servicos;
  await auth.authStateReady();
  const usuario = auth.currentUser ?? (await signInAnonymously(auth)).user;
  return { db, uid: usuario.uid };
}
