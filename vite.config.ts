import { defineConfig } from 'vite';

/** Dia e hora da montagem, para um print já dizer qual versão estava aberta. */
const versao = new Date().toLocaleString('pt-BR', { timeZone: 'America/Bahia', dateStyle: 'short', timeStyle: 'short' });

export default defineConfig({
  define: { __VERSAO__: JSON.stringify(versao) },
  // Caminhos relativos funcionam em qualquer pasta do GitHub Pages.
  base: './',
  // Se outra janela do jogo já estiver aberta, usa a porta seguinte em vez de dar erro.
  server: { port: 5173, strictPort: false },
});
