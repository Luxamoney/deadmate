import type { Nivel } from '../ia/pensar';

export const NIVEIS: [Nivel, string][] = [['facil', 'Fácil'], ['medio', 'Médio'], ['dificil', 'Difícil']];

export interface Preferencias {
  duelos: 'completos' | 'rapidos' | 'desligados';
  som: boolean;
  /** Quadro de impacto em preto e branco no golpe final. */
  clarao: boolean;
  /** Última escolha na tela de nova partida. */
  adversario: Nivel | 'pessoa';
  lado: 'brancas' | 'pretas' | 'sorteio';
}

/** Mantém o nome antigo do jogo para não perder as opções já salvas. */
const CHAVE = 'anichess.preferencias';

export function lerPreferencias(): Preferencias {
  const menosMovimento = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const padrao: Preferencias = { duelos: menosMovimento ? 'desligados' : 'completos', som: true, clarao: !menosMovimento, adversario: 'facil', lado: 'brancas' };
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE) ?? '{}') as Partial<Preferencias>;
    return {
      duelos: ['completos', 'rapidos', 'desligados'].includes(salvo.duelos ?? '') ? salvo.duelos! : padrao.duelos,
      som: typeof salvo.som === 'boolean' ? salvo.som : padrao.som,
      clarao: typeof salvo.clarao === 'boolean' ? salvo.clarao : padrao.clarao,
      adversario: ['facil', 'medio', 'dificil', 'pessoa'].includes(salvo.adversario ?? '') ? salvo.adversario! : padrao.adversario,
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
