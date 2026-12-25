import type { FirebaseOptions } from 'firebase/app';

/**
 * Projeto do Firebase que liga os dois aparelhos. Estes dados identificam o projeto e não são senha:
 * quem protege as salas são as regras de database.rules.json.
 */
const PROJETO: FirebaseOptions = {
  apiKey: 'AIzaSyA7mQS2181gVEfzlV7uZ_0NujJ37F0fLYU',
  authDomain: 'deadmate.firebaseapp.com',
  databaseURL: 'https://deadmate-default-rtdb.firebaseio.com',
  projectId: 'deadmate',
  appId: '1:290218200242:web:3c60ef7454469bd2298dab',
};

/** `VITE_EMULADOR=1 npm run dev` usa o emulador do Firebase, no próprio computador. */
export const EMULADOR = import.meta.env.VITE_EMULADOR === '1';

export const CONFIGURACAO: FirebaseOptions = EMULADOR
  ? { apiKey: 'demo', projectId: 'demo-deadmate', databaseURL: 'http://127.0.0.1:9000/?ns=demo-deadmate-default-rtdb' }
  : PROJETO;
