const CHAVE = 'deadmate.sala';

/** Última sala em que esta pessoa jogou, para voltar depois de fechar a página. */
export const salaGuardada = (): string | null => {
  try {
    return localStorage.getItem(CHAVE);
  } catch {
    return null;
  }
};

export function guardarSala(codigo: string | null): void {
  try {
    if (codigo) localStorage.setItem(CHAVE, codigo);
    else localStorage.removeItem(CHAVE);
  } catch {
    // Sem armazenamento, o link ainda traz a pessoa de volta.
  }
  const url = new URL(location.href);
  if (codigo) url.searchParams.set('sala', codigo);
  else url.searchParams.delete('sala');
  history.replaceState(null, '', url);
}
