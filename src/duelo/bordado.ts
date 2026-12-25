import { CanvasTexture, DoubleSide, MeshStandardMaterial, RepeatWrapping, SRGBColorSpace } from 'three';

type Desenho = (c: CanvasRenderingContext2D, largura: number, altura: number) => void;

/** Pano com fios de ouro: o mesmo desenho pinta a cor e diz onde o tecido brilha como metal. */
export function bordado(fundo: string, largura: number, altura: number, desenhar: Desenho): MeshStandardMaterial {
  const pintar = (pano: string, fio: string) => {
    const tela = document.createElement('canvas');
    tela.width = largura;
    tela.height = altura;
    const c = tela.getContext('2d')!;
    c.fillStyle = pano;
    c.fillRect(0, 0, largura, altura);
    c.fillStyle = fio;
    c.strokeStyle = fio;
    c.lineJoin = 'round';
    desenhar(c, largura, altura);
    const t = new CanvasTexture(tela);
    t.wrapS = RepeatWrapping;
    t.anisotropy = 4;
    return t;
  };
  const map = pintar(fundo, '#d9a441');
  map.colorSpace = SRGBColorSpace;
  // No verde vai a aspereza; no azul, o quanto é metal.
  const brilho = pintar('rgb(0, 225, 0)', 'rgb(0, 95, 215)');
  return new MeshStandardMaterial({ map, metalnessMap: brilho, roughnessMap: brilho, metalness: 1, roughness: 1, side: DoubleSide });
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
