import type { Nivel } from '../ia/pensar';

export const NIVEIS: [Nivel, string][] = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']];

/** Vale só neste aparelho. Sem mutilação, as finalizações dão lugar ao golpe comum; sem sangue, sobram faíscas e poeira. */
export type Violencia = 'completa' | 'sem-mutilacao' | 'sem-sangue';

export const VIOLENCIAS: [Violencia, string][] = [['completa', 'Completa'], ['sem-mutilacao', 'Sem mutilação'], ['sem-sangue', 'Sem sangue']];

export interface Preferencias {
  duelos: 'completos' | 'rapidos' | 'desligados';
  violencia: Violencia;
  som: boolean;
  /** Quadro de impacto em preto e branco no golpe final. */
  clarao: boolean;
  /** Última escolha na tela de nova partida. */
  modo: 'computador' | 'online';
  adversario: Nivel;
  /** Nome que o oponente vê no duelo online. */
  apelido: string;
  lado: 'brancas' | 'pretas' | 'sorteio';
}

export const TAMANHO_DO_APELIDO = 16;

/** Mantém o nome antigo do jogo para não perder as opções já salvas. */
const CHAVE = 'anichess.preferencias';

export function lerPreferencias(): Preferencias {
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const padrao: Preferencias = { duelos: menosMovimento ? 'desligados' : 'completos', violencia: 'completa', som: true, clarao: !menosMovimento, modo: 'computador', apelido: '', adversario: 'facil', lado: 'brancas' };
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Preferencias>;
    return {
      duelos: ['completos', 'rapidos', 'desligados'].includes(salvo.duelos ?? '') ? salvo.duelos! : padrao.duelos,
      violencia: VIOLENCIAS.some(([v]) => v === salvo.violencia) ? salvo.violencia! : padrao.violencia,
      som: typeof salvo.som === 'boolean' ? salvo.som : padrao.som,
      clarao: typeof salvo.clarao === 'boolean' ? salvo.clarao : padrao.clarao,
      modo: salvo.modo === 'online' ? 'online' : padrao.modo,
      apelido: typeof salvo.apelido === 'string' ? salvo.apelido.slice(0, TAMANHO_DO_APELIDO) : padrao.apelido,
      adversario: ['facil', 'medio', 'dificil'].includes(salvo.adversario ?? '') ? salvo.adversario! : padrao.adversario,
      lado: ['brancas', 'pretas', 'sorteio'].includes(salvo.lado ?? '') ? salvo.lado! : padrao.lado,
    };
  } catch {
    return padrao;
  }
}

export function salvarPreferencias(p: Preferencias): void {
  try {
    localStorage.setItem(CHAVE, JSON.stringify(p));
  } catch {
    // Em navegação privada, vale só até fechar a página.
  }
}
