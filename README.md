# Deadmate

**Xadrez medieval em 3D em que cada captura vira um duelo.** Jogue de graça no navegador, no celular ou no computador, sem instalar nada.

### ▶ [Jogar agora](https://luxamoney.github.io/deadmate/)

![O rei azul ergue a espada em chamas contra a rainha vermelha, no meio do tabuleiro](imagens/duelo-rei.jpg)

## Como funciona

É xadrez de verdade, com as regras oficiais. As peças têm o formato clássico até alguém capturar: aí as duas viram guerreiros, a câmera desce até o tabuleiro e a captura se resolve na espada, na maça, no martelo ou na carga a cavalo. Quem captura sempre vence o duelo, então a estratégia continua sendo a do xadrez.

1. **Escolha a batalha:** contra o computador ou em um duelo online, cada pessoa no seu aparelho.
2. **Toque em uma peça:** as casas para onde ela pode ir se acendem.
3. **Toque no destino:** se houver uma peça adversária ali, começa o duelo.

| Escolha do adversário | Os lances possíveis se acendem |
| :---: | :---: |
| <img src="imagens/menu.jpg" width="300" alt="Tela inicial com o duelo online: apelido e as opções de buscar oponente, criar sala ou usar um código"> | <img src="imagens/lances.jpg" width="300" alt="Partida contra o computador, com os lances do cavalo destacados no tabuleiro"> |

A mesma página se adapta à tela do computador:

![Partida no meio do jogo, na tela do computador](imagens/tabuleiro.jpg)

## Os duelos

São 30 duelos, um para cada combinação de quem captura e quem é capturado. Cada peça tem armas e jeito de lutar próprios:

| Peça | No duelo |
| --- | --- |
| Peão | Cavaleiro a pé, com espada e escudo |
| Cavalo | Cavaleiro montado, em carga |
| Bispo | Guerreiro religioso, com maça, escudo e mitra |
| Torre | Cavaleiro pesado, com martelo de guerra |
| Rainha | Duas espadas, uma em cada mão |
| Rei | Armadura de ouro e uma espada longa |

| | |
| :---: | :---: |
| ![O cavalo azul empina diante de um peão vermelho](imagens/duelo-cavalo.jpg) | ![A rainha azul ataca a torre vermelha com duas espadas](imagens/duelo-rainha.jpg) |
| **Cavalo contra peão** | **Rainha contra torre** |
| ![Dois peões com espada e escudo se enfrentam](imagens/duelo-peao.jpg) | ![A rainha vermelha caída diante do rei azul, com a faixa Peça Capturada](imagens/captura.jpg) |
| **Peão contra peão** | **Fim do duelo** |

O xeque-mate também tem a sua cena: a peça que dá o mate derruba o rei.

![A rainha azul cerca o rei adversário com espadas de luz no xeque-mate](imagens/xeque-mate.jpg)

Está com pressa? Todo duelo tem o botão **Pular duelo**, e em **Opções** dá para deixar os duelos rápidos ou desligados e tirar o som. O jogo tem violência e sangue.

## Duelo online

Sem cadastro: basta escolher um apelido.

- **Buscar oponente:** entra na fila e joga com quem também estiver procurando, com 10 minutos para cada lado.
- **Criar sala:** gera um link de convite e um código de 5 letras para mandar a um amigo. Você escolhe as peças e se a partida tem relógio.
- **Código:** entra direto na sala de quem chamou você.

Se a conexão cair ou a página fechar, é só abrir o link de novo para voltar à mesma partida. Dá para propor empate, desistir e pedir revanche, que inverte as cores.

## O que tem

- Regras oficiais completas: roque, en passant, promoção, xeque, mate e empates.
- Computador em três níveis: fácil, médio e difícil.
- Jogar de brancas, de pretas ou por sorteio, voltar um lance e virar o tabuleiro.
- Duelo online por busca, convite ou código, com relógio.
- Uma só página para celular e computador.

## Rodar no seu computador

Com o [Node.js](https://nodejs.org) instalado:

```
npm install
npm run dev
```

`npm test` roda os testes. `npm run build -- --outDir docs --emptyOutDir` refaz a pasta `docs`, que é o jogo pronto servido pelo GitHub Pages; o arquivo vazio `.nojekyll`, de que ela precisa, vem de `public`.

O duelo online usa o Firebase Realtime Database, com o acesso protegido por `database.rules.json`. Para testar sem internet, `npx firebase-tools@14 --project demo-deadmate emulators:start` abre o emulador e `VITE_EMULADOR=1 npm run dev` liga o jogo a ele. `npm run test:online` testa as salas e as regras no emulador; precisa do Java.

## Pastas

- `src`: código do jogo, em TypeScript com [Three.js](https://threejs.org) e [chess.js](https://github.com/jhlywa/chess.js). A inteligência artificial fica em `src/ia`, e o duelo online, em `src/online`.
- `testes`: testes automáticos.
- `public`: modelos e sons prontos.
- `ferramentas`: programas que preparam os modelos, no Blender (aberto no programa ou instalado como o pacote `bpy` do Python), e os sons. Os arquivos originais não estão aqui; os endereços estão nos créditos.
- `imagens`: os prints desta página.
- `docs`: o jogo pronto.

## Créditos

Modelos e sons são de outras pessoas, com licenças livres: veja [os créditos dos modelos](public/modelos/CREDITOS.md) e [os créditos dos sons](public/sons/CREDITOS.md).
