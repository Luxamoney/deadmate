import type { FirebaseOptions } from 'firebase/app';

/**
 * Projeto do Firebase que liga os dois aparelhos. Estes dados identificam o projeto e não são senha:
 * quem protege as salas são as regras de database.rules.json.
 */
const PROJETO: FirebaseOptions | null = null;

/** `VITE_EMULADOR=1 npm run dev` usa o emulador do Firebase, no próprio computador. */
export const EMULADOR = import.meta.env.VITE_EMULADOR === '1';

export const CONFIGURACAO: FirebaseOptions | null = EMULADOR
  ? { apiKey: 'demo', projectId: 'demo-deadmate', databaseURL: 'http://127.0.0.1:9000/?ns=demo-deadmate-default-rtdb' }
  : PROJETO;
