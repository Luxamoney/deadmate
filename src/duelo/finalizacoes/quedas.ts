import { GUARDA, GUARDA_DUPLA, GUARDA_PESADA, GUARDA_REAL, type Pose, type PoseDupla, type PosePesada, type PoseReal, type Quadro } from '../pose';
import { DE_BRUCOS, DE_COSTAS, DE_JOELHOS } from '../roteiros/quedas';

/** Poses que servem a qualquer guerreiro a pé, seja qual for a arma dele. */
export type PoseAPe = Pose & Partial<PosePesada & PoseDupla & PoseReal>;
export type QuadroAPe = Quadro<PoseAPe>;

/** Guarda completa, para nada do trecho anterior vazar para o fecho. */
export const GUARDAS = { guerreiro: GUARDA, religioso: GUARDA, pesado: GUARDA_PESADA, duelista: GUARDA_DUPLA, soberano: GUARDA_REAL } as const;

export interface Sofrer {
  /** Quando perde o braço da arma ou os dois. */
  braco?: number;
  joelhos: number;
  /** Golpe decisivo. */
  golpe: number;
  tomba: number;
  fim: 'brucos' | 'costas' | 'joelhos';
  /** De joelhos, o quanto se curva; a execução pede o pescoço à mostra. */
  curva?: number;
}

/** Quem perde: reage ao braço, olha para o que sobrou, cai de joelhos, recebe o golpe e só depois tomba. */
export function sofrer({ braco, joelhos, golpe, tomba, fim, curva = 0 }: Sofrer): QuadroAPe[] {
  const quadros: QuadroAPe[] = [];
  if (braco) {
    quadros.push(
      { em: braco - 0.12, pose: { raiz: [0, 0, 0], maoD: [-0.34, 1.62, 0.46], lamina: [-0.1, 0.9, -0.3], tronco: [-4, 0, 0], cabeca: [0, 6, 0] } },
      { em: braco + 0.12, ritmo: 'freio', pose: { raiz: [0, 0, -0.1], maoD: [-0.42, 1.62, 0.4], pega: [0, 0.36, 0], maoE: [0.5, 1.3, 0.24], tronco: [-12, -14, 0], cabeca: [-8, 0, 0], quadril: [0, -0.14, -0.08] } },
      { em: braco + 0.36, pose: { raiz: [0, 0, -0.14], maoD: [-0.36, 1.42, 0.5], maoE: [0.3, 1.1, 0.4], tronco: [6, -4, 0], cabeca: [26, -14, 0] } },
    );
  } else {
    quadros.push({ em: joelhos - 0.22, ritmo: 'freio', pose: { raiz: [0, 0, -0.08], tronco: [18, 8, 10], cabeca: [10, 0, 0], pega: [0, 0.36, 0], quadril: [0, -0.24, -0.08] } });
  }
  quadros.push({ em: joelhos, ritmo: 'golpe', pose: { ...DE_JOELHOS, tronco: [-2 + curva, 0, 0], cabeca: [-8 + curva * 0.7, 0, 0], maoD: [-0.52, 0.96, 0.24], maoE: [0.52, 0.96, 0.24] } });
  if (golpe > joelhos + 0.05) quadros.push({ em: golpe, pose: { cabeca: [-12 + curva * 0.8, 0, 0] } });
  quadros.push({ em: golpe + 0.12, ritmo: 'freio', pose: { tronco: [curva ? curva + 6 : -10, 0, 0] } });
  if (fim === 'joelhos') {
    quadros.push({ em: tomba, pose: { tronco: [14, 4, 6], quadril: [0, -0.62, -0.2], maoD: [-0.46, 0.5, 0.2], maoE: [0.46, 0.52, 0.2] } }, { em: tomba + 0.2, pose: { tronco: [34, 4, 8], quadril: [0, -0.66, -0.24], maoD: [-0.4, 0.3, 0.3], maoE: [0.4, 0.32, 0.3] } });
    return quadros;
  }
  const chao = fim === 'brucos' ? DE_BRUCOS : DE_COSTAS;
  const fundo = chao.quadril[1];
  quadros.push(
    { em: tomba - 0.24, pose: { tronco: [curva || (fim === 'brucos' ? 4 : -16), 0, 0] } },
    { em: tomba, ritmo: 'golpe', pose: { ...chao, quadril: [chao.quadril[0], fundo + 0.02, chao.quadril[2]] } },
    { em: tomba + 0.07, ritmo: 'freio', pose: { quadril: [chao.quadril[0], fundo + 0.06, chao.quadril[2]] } },
    { em: tomba + 0.16, pose: { quadril: [chao.quadril[0], fundo + 0.02, chao.quadril[2]] } },
  );
  return quadros;
}
