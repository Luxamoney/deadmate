import { PANO } from './acabamento';
import { CanvasTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';

interface Fio {
  /** Cor da linha do bordado. */
  fio?: string;
  /** Fio de ouro brilha como metal; lã, não. */
  metal?: boolean;
  /** Pano de campanha: desbotado nas dobras e com a barra suja de barro. */
  gasto?: boolean;
}

type Desenho = (c: CanvasRenderingContext2D, largura: number, altura: number) => void;

/** Manchas e desbotado, sempre iguais, e o barro que sobe da barra. */
function envelhecer(tela: HTMLCanvasElement): void {
  const c = tela.getContext('2d')!;
  const { width: l, height: a } = tela;
  const acaso = (i: number) => {
    const n = Math.sin(i * 12.9898) * 43758.5453;
    return n - Math.floor(n);
  };
  for (let i = 0; i < 70; i++) {
    const [x, y, r] = [acaso(i) * l, acaso(i + 0.3) * a, l * (0.05 + 0.2 * acaso(i + 0.6))];
    const mancha = c.createRadialGradient(x, y, 0, x, y, r);
    const tom = i % 3 ? '20, 12, 8' : '235, 225, 205';
    mancha.addColorStop(0, `rgba(${tom}, ${i % 3 ? 0.16 : 0.07})`);
    mancha.addColorStop(1, `rgba(${tom}, 0)`);
    c.fillStyle = mancha;
    c.fillRect(0, 0, l, a);
  }
  for (let x = 0; x < l; x += 3) {
    const sobe = a * (0.05 + 0.13 * acaso(Math.floor(x / 11)) * acaso(x));
    const barro = c.createLinearGradient(0, a, 0, a - sobe);
    barro.addColorStop(0, 'rgba(38, 25, 15, 0.85)');
    barro.addColorStop(1, 'rgba(38, 25, 15, 0)');
    c.fillStyle = barro;
    c.fillRect(x, a - sobe, 3, sobe);
  }
}

/** Pano com fios de ouro: o mesmo desenho pinta a cor e diz onde o tecido brilha como metal. */
export function bordado(fundo: string, largura: number, altura: number, desenhar: Desenho, feitio: Fio = {}): MeshStandardMaterial {
  const { fio: linha = '#d9a441', metal = true, gasto = false } = feitio;
  const pintar = (pano: string, fio: string) => {
    const tela = document.createElement('canvas');
    tela.width = largura;
    tela.height = altura;
    const c = tela.getContext('2d')!;
    c.fillStyle = fio;
    c.strokeStyle = fio;
    c.lineJoin = 'round';
    desenhar(c, largura, altura);
    // O pano entra por trás, para o desenho poder abrir vãos no bordado.
    c.globalCompositeOperation = 'destination-over';
    c.fillStyle = pano;
    c.fillRect(0, 0, largura, altura);
    c.globalCompositeOperation = 'source-over';
    const t = new CanvasTexture(tela);
    t.wrapS = RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  const map = pintar(fundo, linha);
  if (gasto) envelhecer(map.image as HTMLCanvasElement);
  map.colorSpace = SRGBColorSpace;
  // No verde vai a aspereza; no azul, o quanto é metal.
  const brilho = pintar('rgb(0, 225, 0)', metal ? 'rgb(0, 95, 215)' : 'rgb(0, 205, 0)');
  const material = new MeshStandardMaterial({ map, metalnessMap: brilho, roughnessMap: brilho, metalness: 1, roughness: 1, side: DoubleSide });
  material.userData[PANO] = '1.0 - smoothstep(0.1, 0.45, metalnessFactor)';
  return material;
}

/** Cruz de braços abertos nas pontas. */
export function cruz(c: CanvasRenderingContext2D, x: number, y: number, raio: number): void {
  for (let i = 0; i < 4; i++) {
    c.save();
    c.translate(x, y);
    c.rotate((i * Math.PI) / 2);
    c.beginPath();
    c.moveTo(-raio * 0.1, 0);
    c.lineTo(-raio * 0.36, -raio);
    c.quadraticCurveTo(0, -raio * 0.82, raio * 0.36, -raio);
    c.lineTo(raio * 0.1, 0);
    c.fill();
    c.restore();
  }
}

/** Faixa com losangos entre dois fios, de (x, y) até `comprimento`, deitada ou em pé. */
function faixa(c: CanvasRenderingContext2D, x: number, y: number, comprimento: number, grossura: number, emPe = false): void {
  c.save();
  c.translate(x, y);
  if (emPe) c.transform(0, 1, 1, 0, 0, 0);
  const fio = grossura * 0.14;
  c.fillRect(0, 0, comprimento, fio);
  c.fillRect(0, grossura - fio, comprimento, fio);
  const n = Math.max(1, Math.round(comprimento / grossura));
  const passo = comprimento / n;
  for (let i = 0; i < n; i++) {
    const meio = (i + 0.5) * passo;
    c.beginPath();
    c.moveTo(meio - passo * 0.38, grossura / 2);
    c.lineTo(meio, grossura * 0.22);
    c.lineTo(meio + passo * 0.38, grossura / 2);
    c.lineTo(meio, grossura * 0.78);
    c.fill();
  }
  c.restore();
}

/** Tabardo do peão: debrum duplo, pesponto e a cruz do exército. */
export const desenhoDoTabardo: Desenho = (c, l, a) => {
  c.lineWidth = l * 0.03;
  c.strokeRect(l * 0.05, -a * 0.05, l * 0.9, a * 0.985);
  c.lineWidth = l * 0.008;
  c.strokeRect(l * 0.1, -a * 0.05, l * 0.8, a * 0.955);
  c.setLineDash([l * 0.022, l * 0.018]);
  c.strokeRect(l * 0.022, -a * 0.05, l * 0.956, a * 1.02);
  c.setLineDash([]);
  cruz(c, l / 2, a * 0.5, l * 0.25);
  c.beginPath();
  c.arc(l / 2, a * 0.5, l * 0.3, 0, Math.PI * 2);
  c.stroke();
};

/** Tabardo da torre: o castelo de três torres dentro da borda. */
export const desenhoDaTorre: Desenho = (c, l, a) => {
  c.lineWidth = l * 0.035;
  c.strokeRect(l * 0.05, -a * 0.05, l * 0.9, a * 0.985);
  c.setLineDash([l * 0.05, l * 0.03]);
  c.lineWidth = l * 0.012;
  c.strokeRect(l * 0.105, -a * 0.05, l * 0.79, a * 0.95);
  c.setLineDash([]);
  const torre = (x: number, y: number, largura: number, altura: number) => {
    c.fillRect(x - largura / 2, y - altura, largura, altura);
    for (const k of [-1, 0, 1]) c.fillRect(x + k * largura * 0.46 - largura * 0.14, y - altura - largura * 0.28, largura * 0.28, largura * 0.3);
  };
  const pe = a * 0.66;
  torre(l / 2, pe, l * 0.2, a * 0.32);
  torre(l * 0.3, pe, l * 0.15, a * 0.21);
  torre(l * 0.7, pe, l * 0.15, a * 0.21);
  c.fillRect(l * 0.21, pe - a * 0.08, l * 0.58, a * 0.08);
  // Porta e janelas, vazadas até o pano.
  c.globalCompositeOperation = 'destination-out';
  c.beginPath();
  c.arc(l / 2, pe - a * 0.055, l * 0.055, Math.PI, 0);
  c.rect(l / 2 - l * 0.055, pe - a * 0.056, l * 0.11, a * 0.06);
  c.fill();
  for (const x of [0.3, 0.5, 0.7]) c.fillRect(l * x - l * 0.013, pe - a * (x === 0.5 ? 0.25 : 0.165), l * 0.026, a * 0.05);
};

/** Escudo do bispo, visto de frente: anéis de folhas e raios entre os braços da cruz. */
export const desenhoDoBroquel: Desenho = (c, l) => {
  const m = l / 2;
  for (const [r, g] of [[0.47, 0.012], [0.385, 0.007], [0.19, 0.01]] as const) {
    c.lineWidth = l * g;
    c.beginPath();
    c.arc(m, m, l * r, 0, Math.PI * 2);
    c.stroke();
  }
  c.save();
  c.translate(m, m);
  for (let i = 0; i < 28; i++) {
    c.save();
    c.rotate((i / 28) * Math.PI * 2);
    c.beginPath();
    c.ellipse(l * 0.428, 0, l * 0.011, l * 0.032, 0.5, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  for (let i = 0; i < 4; i++) {
    c.save();
    c.rotate(Math.PI / 4 + (i / 4) * Math.PI * 2);
    c.lineWidth = l * 0.009;
    for (const s of [1, -1]) {
      c.beginPath();
      c.moveTo(l * 0.2, 0);
      c.quadraticCurveTo(l * 0.3, s * l * 0.02, l * 0.31, s * l * 0.07);
      c.arc(l * 0.285, s * l * 0.07, l * 0.025, 0, s * Math.PI * 1.4, s < 0);
      c.stroke();
    }
    c.beginPath();
    c.ellipse(l * 0.335, 0, l * 0.032, l * 0.012, 0, 0, Math.PI * 2);
    c.fill();
    c.restore();
  }
  c.restore();
};

export const desenhoDaCapa: Desenho = (c, l, a) => {
  c.lineWidth = 2.5;
  c.globalAlpha = 0.6;
  // Trama de losangos, com uma cruzinha em cada cruzamento.
  for (let i = -8; i < 16; i++) {
    for (const s of [1, -1]) {
      c.beginPath();
      c.moveTo(i * 64, 0);
      c.lineTo(i * 64 + s * a * 0.6, a);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
  cruz(c, l / 2, a * 0.42, l * 0.2);
  const g = l * 0.085;
  faixa(c, 0, 0, a, g, true);
  faixa(c, l - g, 0, a, g, true);
  faixa(c, 0, a - g * 1.5, l, g * 1.5);
  faixa(c, 0, 0, l, g);
};

export const desenhoDaTunica: Desenho = (c, l, a) => {
  const g = l * 0.13;
  faixa(c, 0, a * 0.02, l, g);
  faixa(c, 0, a * 0.86, l, g);
  // Faixa do meio, com cruzes, como a de uma casula.
  c.fillRect(l * 0.36, 0, l * 0.025, a);
  c.fillRect(l * 0.615, 0, l * 0.025, a);
  for (const y of [0.29, 0.52, 0.75]) cruz(c, l / 2, a * y, l * 0.1);
};

export const desenhoDaBarra: Desenho = (c, l, a) => {
  const g = l * 0.09;
  faixa(c, 0, 0, a, g, true);
  faixa(c, l - g, 0, a, g, true);
  faixa(c, 0, a * 0.8, l, a * 0.1);
  cruz(c, l / 2, a * 0.42, l * 0.2);
};

/** A volta inteira da mitra: as faixas em pé ficam na frente, em u = 0, e atrás. */
export const desenhoDaMitra: Desenho = (c, l, a) => {
  const g = l * 0.055;
  for (const x of [-g / 2, l / 2 - g / 2, l - g / 2]) faixa(c, x, 0, a, g, true);
  faixa(c, 0, a * 0.8, l, a * 0.2);
};
