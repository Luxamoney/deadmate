# Deadmate

Xadrez medieval em 3D para jogar no navegador, no celular ou no computador. As peças são clássicas até a hora da captura: aí elas viram guerreiros e resolvem no duelo.

**Jogar:** https://luxamoney.github.io/deadmate/

## O que tem

- Regras oficiais completas: roque, en passant, promoção, xeque, mate e empates.
- Partida contra o computador em três níveis, com brancas, pretas ou sorteio, ou duas pessoas no mesmo aparelho.
- Um duelo para cada tipo de captura, com sangue, que pode ser pulado ou desligado.
- Uma só página, que se adapta à tela.

## Rodar no seu computador

Com o [Node.js](https://nodejs.org) instalado:

```
npm install
npm run dev
```

`npm test` roda os testes. `npm run build -- --outDir docs --emptyOutDir` refaz a pasta `docs`, que é o jogo pronto servido pelo GitHub Pages; ela precisa do arquivo vazio `.nojekyll`.

## Pastas

- `src`: código do jogo, em TypeScript com [Three.js](https://threejs.org) e [chess.js](https://github.com/jhlywa/chess.js). A inteligência artificial fica em `src/ia`.
- `testes`: testes automáticos.
- `public`: modelos e sons prontos.
- `ferramentas`: programas que preparam os modelos, no Blender, e os sons. Os arquivos originais não estão aqui; os endereços estão nos créditos.
- `docs`: o jogo pronto.

## Créditos

Modelos e sons são de outras pessoas, com licenças livres: veja [os créditos dos modelos](public/modelos/CREDITOS.md) e [os créditos dos sons](public/sons/CREDITOS.md).
