import {
  CanvasTexture,
  Color,
  CylinderGeometry,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  ShaderMaterial,
  Sprite,
  SpriteMaterial,
  Vector3,
} from 'three';
import { somarLuz } from './somarLuz';

const TURQUESA = new Color('#4ff2e0');

function manchaMacia(miolo: number): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, 'rgba(255,255,255,1)');
  d.addColorStop(miolo, 'rgba(255,255,255,0.45)');
  d.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

/** Fumaça de contorno irregular: muitos borrões pequenos somados. */
function fumacaDensa(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d')!;
  for (let i = 0; i < 70; i++) {
    const a = Math.random() * Math.PI * 2;
    const longe = Math.random() ** 0.7 * 38;
    const raio = 8 + Math.random() * (24 - longe * 0.3);
    const x = 64 + Math.cos(a) * longe;
    const y = 64 + Math.sin(a) * longe;
    const tom = 170 + Math.random() * 85;
    const d = g.createRadialGradient(x, y, 0, x, y, raio);
    d.addColorStop(0, `rgba(${tom},${tom},${tom},0.22)`);
    d.addColorStop(1, `rgba(${tom},${tom},${tom},0)`);
    g.fillStyle = d;
    g.fillRect(0, 0, 128, 128);
  }
  return new CanvasTexture(c);
}

const VERTICE = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';

const luminoso = (fragmento: string) =>
  somarLuz(new ShaderMaterial({
    uniforms: { cor: { value: TURQUESA }, forca: { value: 0 }, tempo: { value: 0 } },
    vertexShader: VERTICE,
    fragmentShader: `uniform vec3 cor; uniform float forca; uniform float tempo; varying vec2 vUv; ${fragmento}`,
    side: DoubleSide,
  }));

/** Coluna de luz com anéis no chão: a passagem entre peça e guerreiro. */
export class Transformacao {
  readonly grupo = new Group();
  private readonly coluna = luminoso(`void main() {
    float faixas = 0.55 + 0.45 * sin(vUv.x * 44.0 + sin(vUv.x * 13.0) * 3.0);
    float espiral = smoothstep(0.86, 1.0, sin((vUv.x + vUv.y * 1.6 - tempo * 2.2) * 6.2832 * 2.0));
    float a = pow(1.0 - vUv.y, 2.2) * (faixas * 0.35 + espiral * 1.3) * forca;
    gl_FragColor = vec4(cor, a);
  }`);
  private readonly anel = luminoso(`void main() {
    vec2 p = vUv * 2.0 - 1.0;
    float r = length(p);
    float giro = 0.55 + 0.45 * sin(atan(p.y, p.x) * 3.0 + tempo * 14.0);
    float a = (smoothstep(0.05, 0.0, abs(r - 0.82)) * giro * 1.4 + smoothstep(0.03, 0.0, abs(r - 0.6)) * (1.2 - giro)
      + smoothstep(0.9, 0.1, r) * 0.3) * forca;
    gl_FragColor = vec4(cor, a);
  }`);

  constructor() {
    const coluna = new Mesh(new CylinderGeometry(0.36, 0.42, 2.6, 40, 1, true), this.coluna);
    coluna.position.y = 1.3;
    const anel = new Mesh(new PlaneGeometry(1.5, 1.5), this.anel);
    anel.rotation.x = -Math.PI / 2;
    anel.position.y = 0.02;
    this.grupo.add(coluna, anel);
  }

  /** `andamento` vai de 0 a 1; fora disso, some. */
  mostrar(lugar: Vector3, andamento: number): void {
    const forca = andamento <= 0 || andamento >= 1 ? 0 : Math.sin(Math.PI * andamento ** 0.7);
    this.grupo.visible = forca > 0;
    this.grupo.position.set(lugar.x, 0, lugar.z);
    this.grupo.scale.set(0.7 + andamento * 0.5, 0.4 + forca * 0.8, 0.7 + andamento * 0.5);
    for (const m of [this.coluna, this.anel]) {
      m.uniforms.forca!.value = forca;
      m.uniforms.tempo!.value = andamento;
    }
  }
}

/** Estouro de luz que aparece e some em poucos quadros. */
export class Estouro {
  readonly sprite = new Sprite(
    somarLuz(new SpriteMaterial({ map: manchaMacia(0.18), depthTest: false, toneMapped: false, fog: false })),
  );
  private idade = 1;
  private tamanho = 1;

  estourar(lugar: Vector3, tamanho: number, cor: string): void {
    this.sprite.position.copy(lugar);
    this.sprite.material.color.set(cor);
    this.tamanho = tamanho;
    this.idade = 0;
  }

  limpar(): void {
    this.idade = 1;
    this.sprite.visible = false;
  }

  /** Devolve a força atual, para a luz da cena acompanhar. */
  avancar(dt: number): number {
    this.idade = Math.min(1, this.idade + dt / 0.14);
    const forca = (1 - this.idade) ** 2;
    this.sprite.visible = forca > 0.001;
    this.sprite.material.opacity = forca;
    this.sprite.scale.setScalar(this.tamanho * (0.5 + this.idade * 0.7));
    return forca;
  }
}

interface Tufo {
  sprite: Sprite;
  velocidade: Vector3;
  idade: number;
  vida: number;
  tamanho: number;
  opacidade: number;
}

export class Fumaca {
  readonly grupo = new Group();
  private readonly tufos: Tufo[] = [];
  private proximo = 0;

  constructor(quantos = 44) {
    const map = fumacaDensa();
    for (let i = 0; i < quantos; i++) {
      const sprite = new Sprite(new SpriteMaterial({ map, depthWrite: false, rotation: Math.random() * 6 }));
      sprite.visible = false;
      this.grupo.add(sprite);
      this.tufos.push({ sprite, velocidade: new Vector3(), idade: 1, vida: 1, tamanho: 0, opacidade: 0 });
    }
  }

  soltar(lugar: Vector3, quantos: number, espalhar: number, cor: string, opacidade: number, tamanho = 1): void {
    for (let i = 0; i < quantos; i++) {
      const t = this.tufos[this.proximo++ % this.tufos.length]!;
      const angulo = Math.random() * Math.PI * 2;
      t.velocidade.set(Math.cos(angulo) * espalhar * (0.5 + Math.random()), 0.1 + Math.random() * 0.25, Math.sin(angulo) * espalhar * (0.5 + Math.random()));
      t.idade = 0;
      t.vida = 0.45 + Math.random() * 0.5 * Math.max(1, tamanho * 0.8);
      t.tamanho = (0.16 + Math.random() * 0.22) * tamanho;
      t.opacidade = opacidade;
      t.sprite.position.copy(lugar).addScaledVector(t.velocidade, 0.08);
      t.sprite.material.color.set(cor);
    }
  }

  avancar(dt: number): void {
    for (const t of this.tufos) {
      t.idade += dt;
      const s = t.idade / t.vida;
      t.sprite.visible = s < 1;
      if (s >= 1) continue;
      t.velocidade.multiplyScalar(1 - Math.min(1, dt * 2.5));
      t.sprite.position.addScaledVector(t.velocidade, dt);
      t.sprite.scale.setScalar(t.tamanho * (0.6 + s * 1.6));
      t.sprite.material.opacity = t.opacidade * (1 - s) * Math.min(1, s * 8);
    }
  }

  limpar(): void {
    for (const t of this.tufos) {
      t.idade = t.vida;
      t.sprite.visible = false;
    }
  }
}
