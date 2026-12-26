declare const __VERSAO__: string;

export const VERSAO = __VERSAO__;

const CHAVE = 'deadmate.versao';

/** O arquivo principal muda de nome a cada publicação. */
export const arquivoPrincipal = (html: string): string | null => /assets\/index-[\w-]+\.js/.exec(html)?.[0] ?? null;

/**
 * O celular guarda a página aberta por dias. Quando a pessoa volta a ela e há versão nova,
 * recarrega, mas só se `podeTrocar` disser que nenhuma partida se perde.
 */
export function acompanharVersao(podeTrocar: () => boolean): void {
  const atual = arquivoPrincipal(document.documentElement.innerHTML);
  const conferir = async () => {
    if (document.visibilityState !== 'visible' || !podeTrocar()) return;
    const resposta = await fetch(`${location.pathname}?agora=${Date.now()}`, { cache: 'no-store' });
    const nova = resposta.ok ? arquivoPrincipal(await resposta.text()) : null;
    // Uma recarga por versão: se ela não bastar, insistir só travaria o jogo.
    if (!nova || nova === atual || sessionStorage.getItem(CHAVE) === nova || !podeTrocar()) return;
    sessionStorage.setItem(CHAVE, nova);
    location.reload();
  };
  const tentar = () => void conferir().catch(() => undefined);
  document.addEventListener('visibilitychange', tentar);
  // Ao voltar pelo histórico, o navegador pode mostrar a página como ela estava.
  addEventListener('pageshow', (e) => e.persisted && tentar());
  setTimeout(tentar, 3000);
}
