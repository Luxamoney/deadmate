const DURACAO = 1500;

/** Espada na vertical, com a ponta para cima e o meio na origem. */
const ESPADA = `
  <path d="M0-33 4.6-25.5V9H-4.6V-25.5Z" fill="url(#faixa-lamina)" stroke="#5c3a10" stroke-width="1"/>
  <path d="M0-30V9" stroke="#8a5a1c" stroke-width="1.2"/>
  <path d="M-12 9.5C-7 12.5 7 12.5 12 9.5L13 14C7 16.5-7 16.5-13 14Z" fill="url(#faixa-ouro)" stroke="#5c3a10" stroke-width="1"/>
  <path d="M-2.4 15H2.4V24H-2.4Z" fill="#7a4a18"/>
  <circle cy="27" r="4" fill="url(#faixa-ouro)" stroke="#5c3a10" stroke-width="1"/>`;

const ALTO = `<svg viewBox="0 0 460 62" aria-hidden="true">
  <defs>
    <linearGradient id="faixa-ouro" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#fff0b8"/><stop offset=".5" stop-color="#f0b84e"/><stop offset="1" stop-color="#a8681c"/></linearGradient>
    <linearGradient id="faixa-lamina" x1="0" y1="0" x2="1" y2="0"><stop stop-color="#fff3c9"/><stop offset=".5" stop-color="#f4c768"/><stop offset=".52" stop-color="#c98a30"/><stop offset="1" stop-color="#e8b552"/></linearGradient>
    <linearGradient id="faixa-linha" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="460" y2="0"><stop stop-color="#f3bd58" stop-opacity="0"/><stop offset=".25" stop-color="#f3bd58"/><stop offset=".5" stop-color="#fff2c4"/><stop offset=".75" stop-color="#f3bd58"/><stop offset="1" stop-color="#f3bd58" stop-opacity="0"/></linearGradient>
    <filter id="faixa-brilho" x="-30%" y="-60%" width="160%" height="220%"><feGaussianBlur stdDeviation="3.2" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>
  <g filter="url(#faixa-brilho)">
    <path d="M0 60H188L204 48M460 60H272L256 48" fill="none" stroke="url(#faixa-linha)" stroke-width="2"/>
    <path d="M120 54H180L192 45M340 54H280L268 45" fill="none" stroke="url(#faixa-linha)" stroke-width="1.2"/>
    <g transform="translate(230 31) rotate(45)">${ESPADA}</g>
    <g transform="translate(230 31) rotate(-45)">${ESPADA}</g>
  </g>
</svg>`;

const BAIXO = `<svg viewBox="0 0 460 24" aria-hidden="true">
  <g filter="url(#faixa-brilho)">
    <path d="M0 2H206L218 10M460 2H254L242 10" fill="none" stroke="url(#faixa-linha)" stroke-width="2"/>
    <path d="M150 8H200L212 15M310 8H260L248 15" fill="none" stroke="url(#faixa-linha)" stroke-width="1.2"/>
    <path d="M230 0 239 10 230 22 221 10Z" fill="url(#faixa-ouro)" stroke="#5c3a10" stroke-width="1"/>
    <path d="M230 5 234 10 230 16 226 10Z" fill="#fff6d8"/>
  </g>
</svg>`;

export interface Faixa {
  raiz: HTMLElement;
  /** Aparece por um instante e some sozinha; chamar de novo recomeça. */
  mostrar(): void;
  /** No duelo ela fica embaixo dos lutadores; no tabuleiro, longe do placar de quem joga. */
  noDuelo(sim: boolean): void;
}

/** Faixa que apareceu há menos que isto ainda não foi vista: muda de lugar em vez de sumir. */
const RECENTE = 200;

export function criarFaixa(texto: string): Faixa {
  const raiz = document.createElement('div');
  raiz.className = 'faixa';
  raiz.innerHTML = `${ALTO}<p role="status"></p>${BAIXO}`;
  const letreiro = raiz.querySelector('p')!;
  letreiro.textContent = '\u00a0';
  let animacao: Animation | undefined;
  let duelando = false;
  const apagar = () => (letreiro.textContent = '\u00a0');
  const posicionar = () => raiz.classList.toggle('no-duelo', duelando);
  return {
    raiz,
    mostrar() {
      animacao?.cancel();
      // Uma captura pode interromper a mudança de lugar da anterior.
      posicionar();
      letreiro.textContent = texto;
      const parada = matchMedia('(prefers-reduced-motion: reduce)').matches;
      animacao = raiz.animate(
        [
          { opacity: 0, transform: parada ? 'none' : 'scale(1.25)', easing: 'cubic-bezier(0.2, 0.9, 0.3, 1)' },
          { opacity: 1, transform: 'none', offset: 0.14 },
          { opacity: 1, transform: 'none', offset: 0.78, easing: 'ease-in' },
          { opacity: 0, transform: 'none' },
        ],
        DURACAO,
      );
      animacao.onfinish = apagar;
    },
    noDuelo(sim) {
      duelando = sim;
      const mostrando = animacao?.playState === 'running';
      if (sim || !mostrando || Number(animacao!.currentTime) < RECENTE) {
        if (sim) animacao?.cancel();
        posicionar();
        return;
      }
      // Os painéis estão voltando para o lugar dela: sai antes de cobri-los e termina de ser lida em cima.
      const resta = DURACAO - Number(animacao!.currentTime);
      const { opacity } = getComputedStyle(raiz);
      animacao!.cancel();
      animacao = raiz.animate([{ opacity }, { opacity: 0 }], 140);
      animacao.onfinish = () => {
        posicionar();
        if (resta < 500) {
          apagar();
          return;
        }
        animacao = raiz.animate([{ opacity: 0 }, { opacity: 1, offset: 0.15 }, { opacity: 1, offset: 0.7 }, { opacity: 0 }], resta);
        animacao.onfinish = apagar;
      };
    },
  };
}
