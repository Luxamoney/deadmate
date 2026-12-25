/** Sem 0, O, 1, I e L, que se confundem ao ditar ou digitar. */
const LETRAS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const TAMANHO_DO_CODIGO = 5;

export function gerarCodigo(): string {
  const sorteio = crypto.getRandomValues(new Uint32Array(TAMANHO_DO_CODIGO));
  return Array.from(sorteio, (n) => LETRAS[n % LETRAS.length]).join('');
}

/** Aceita minúsculas, espaços e o link inteiro do convite; null se não houver um código. */
export function lerCodigo(texto: string): string | null {
  const doLink = /[?&]sala=([^&#\s]+)/.exec(texto)?.[1];
  const codigo = (doLink ?? texto).replace(/[\s-]/g, '').toUpperCase();
  return codigo.length === TAMANHO_DO_CODIGO && [...codigo].every((c) => LETRAS.includes(c)) ? codigo : null;
}

export function linkDaSala(codigo: string, endereco = location.href): string {
  const url = new URL(endereco);
  url.search = `?sala=${codigo}`;
  url.hash = '';
  return url.href;
}
