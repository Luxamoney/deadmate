import { defineConfig } from 'vitest/config';

/** Testes que precisam do emulador do Firebase; rode com `npm run test:online`. */
export default defineConfig({ test: { include: ['testes/online/*.test.ts'], testTimeout: 20_000 } });
