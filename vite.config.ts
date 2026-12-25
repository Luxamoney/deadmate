import { defineConfig } from 'vite';

export default defineConfig({
  // Caminhos relativos funcionam em qualquer pasta do GitHub Pages.
  base: './',
  // Se outra janela do jogo já estiver aberta, usa a porta seguinte em vez de dar erro.
  server: { port: 5173, strictPort: false },
});
