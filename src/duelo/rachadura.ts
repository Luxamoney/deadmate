import { CanvasTexture, Mesh, MeshBasicMaterial, PlaneGeometry, type Vector3 } from 'three';

/** Fendas que se abrem a partir de um ponto, cada vez mais finas. */
function fendas(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.translate(256, 256);
  g.lineCap = 'round';
  // Sorteio próprio: o desenho é sempre o mesmo.
  let semente = 11;
  const sorte = () => ((semente = (semente * 16807) % 2147483647) / 2147483647);
  const fenda = (x: number, y: number, rumo: number, largura: number, passos: number) => {
    for (let i = 0; i < passos; i++) {
      const longe = 10 + sorte() * 20;
      const [nx, ny] = [x + Math.cos(rumo) * longe, y + Math.sin(rumo) * longe];
      const l = largura * (1 - i / passos) + 0.6;
      for (const [cor, soma, desvio] of [['rgba(214,184,142,0.5)', 1.6, 1.4], ['rgba(14,8,4,0.95)', 0, 0]] as const) {
        g.strokeStyle = cor;
        g.lineWidth = l + soma;
        g.beginPath();
        g.moveTo(x + desvio, y + desvio);
        g.lineTo(nx + desvio, ny + desvio);
        g.stroke();
      }
      if (sorte() < 0.3 && largura > 2.4) fenda(nx, ny, rumo + (sorte() < 0.5 ? 0.8 : -0.8), largura * 0.5, Math.ceil((passos - i) * 0.6));
      [x, y] = [nx, ny];
      rumo += (sorte() - 0.5) * 0.9;
    }
  };
  const fundo = g.createRadialGradient(0, 0, 0, 0, 0, 120);
  fundo.addColorStop(0, 'rgba(10,5,2,0.85)');
  fundo.addColorStop(1, 'rgba(10,5,2,0)');
  g.fillStyle = fundo;
  g.fillRect(-256, -256, 512, 512);
  for (let i = 0; i < 11; i++) fenda(0, 0, (i / 11) * Math.PI * 2 + sorte() * 0.4, 7, 11);
  return new CanvasTexture(c);
}

/** O tabuleiro trincado sob uma pancada muito pesada. Some com o fim do duelo. */
export class Rachadura {
  readonly malha = new Mesh(
    new PlaneGeometry(1.7, 1.7),
    new MeshBasicMaterial({ map: fendas(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1 }),
  );
  private idade = 0;

  constructor() {
    this.malha.rotation.x = -Math.PI / 2;
    this.limpar();
  }

  abrir(lugar: Vector3): void {
    this.malha.position.set(lugar.x, 0.0035, lugar.z);
    this.malha.visible = true;
    this.idade = 0;
  }

  /** `resta` vai de 1 a 0 no fim do duelo. */
  avancar(dt: number, resta: number): void {
    this.idade += dt;
    this.malha.scale.setScalar(0.35 + 0.65 * (1 - (1 - Math.min(1, this.idade / 0.12)) ** 3));
    this.malha.material.opacity = resta;
  }

  limpar(): void {
    this.malha.visible = false;
  }
}
