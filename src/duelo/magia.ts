import { CanvasTexture, Color, CylinderGeometry, DoubleSide, DynamicDrawUsage, InstancedBufferAttribute, InstancedMesh, Matrix4, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from 'three';
import { OURO, VERTICE } from './aura';
import { somarLuz } from './somarLuz';

const NADA = new Matrix4().makeScale(0, 0, 0);
const DE_PE = new Vector3(0, 1, 0);
const luzDe = (cor: string) => ({ cor: { value: new Color(cor) }, ouro: { value: new Color(OURO) } });

/** Aura que envolve a lâmina: línguas de luz que correm do punho até a ponta. */
export class Fulgor {
  readonly malha: Mesh<PlaneGeometry, ShaderMaterial>;
  private tempo = 0;
  private forca = 0;

  constructor(cor: string, private readonly largura: number) {
    this.malha = new Mesh(
      new PlaneGeometry(1, 1).translate(0, 0.5, 0),
      somarLuz(
        new ShaderMaterial({
          uniforms: { ...luzDe(cor), forca: { value: 0 }, tempo: { value: 0 } },
          vertexShader: VERTICE,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform float forca; uniform float tempo; varying vec2 vUv;
            void main() {
              float x = abs(vUv.x * 2.0 - 1.0);
              float lado = vUv.x > 0.5 ? 2.1 : 0.0;
              float onda = sin(vUv.y * 17.0 - tempo * 13.0 + lado) * 0.5 + sin(vUv.y * 39.0 - tempo * 23.0 + lado * 3.0) * 0.32;
              float corpo = smoothstep(0.0, 0.14, vUv.y) * smoothstep(1.0, 0.86, vUv.y);
              float beira = (0.5 + 0.24 * onda) * corpo + 0.02;
              float chama = smoothstep(beira, beira * 0.15, x) * corpo;
              float halo = exp(-x * x * 5.0) * corpo * 0.4 * (1.0 - x);
              gl_FragColor = vec4(mix(cor, ouro, chama * 0.45), (chama * 0.5 + halo) * forca);
            }`,
          side: DoubleSide,
        }),
      ),
    );
    this.malha.matrixAutoUpdate = false;
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 3;
  }

  /** `alvo` é a força que a aura procura, de 0 a 1. */
  avancar(dt: number, base: Vector3, ponta: Vector3, alvo: number, camera: Quaternion): void {
    this.tempo += dt;
    this.forca += (alvo - this.forca) * (1 - Math.exp(-(alvo > this.forca ? 18 : 6) * dt));
    this.malha.visible = this.forca > 0.02;
    if (!this.malha.visible) return;
    const lamina = ponta.clone().sub(base).multiplyScalar(1.06);
    const frente = new Vector3(0, 0, 1).applyQuaternion(camera);
    const lado = lamina.clone().cross(frente).normalize().multiplyScalar(this.largura * (0.8 + 0.4 * this.forca));
    this.malha.matrix.makeBasis(lado, lamina, frente).setPosition(base);
    this.malha.matrixWorldNeedsUpdate = true;
    this.malha.material.uniforms.forca!.value = this.forca;
    this.malha.material.uniforms.tempo!.value = this.tempo;
  }

  limpar(): void {
    this.forca = 0;
    this.malha.visible = false;
  }
}

/** Clarão em estrela no ponto exato do golpe. */
export class Estrela {
  readonly malha: Mesh<PlaneGeometry, ShaderMaterial>;
  private idade = 1;
  private vida = 1;
  private giro = 0;

  constructor(cor: string) {
    this.malha = new Mesh(
      new PlaneGeometry(2, 2),
      somarLuz(
        new ShaderMaterial({
          uniforms: { ...luzDe(cor), s: { value: 1 } },
          vertexShader: VERTICE,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform float s; varying vec2 vUv;
            float ponta(vec2 p, float fina) { return smoothstep(1.0, 0.0, abs(p.x)) * smoothstep(fina * (1.0 - abs(p.x)), 0.0, abs(p.y)); }
            void main() {
              vec2 p = vUv * 2.0 - 1.0;
              vec2 q = vec2(p.x + p.y, p.y - p.x) * 1.15;
              float fina = 0.055 * (1.0 - s);
              float a = ponta(p, fina) + ponta(p.yx * 1.35, fina) + 0.55 * (ponta(q, fina * 0.8) + ponta(q.yx, fina * 0.8));
              float r = length(p);
              float miolo = exp(-r * r * 46.0);
              float aro = smoothstep(0.035, 0.0, abs(r - 0.18 - s * 0.7)) * (1.0 - s) * 0.5;
              gl_FragColor = vec4(mix(mix(cor, ouro, 0.4), vec3(1.0, 0.98, 0.92), clamp(miolo + a * 0.6, 0.0, 1.0)), (a + miolo * 1.3 + aro) * pow(1.0 - s, 1.4));
            }`,
          depthTest: false,
        }),
      ),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 6;
    this.limpar();
  }

  brilhar(lugar: Vector3, tamanho: number, vida: number, giro = 0): void {
    this.malha.position.copy(lugar);
    this.malha.scale.setScalar(tamanho);
    this.giro = giro;
    this.vida = vida;
    this.idade = 0;
  }

  avancar(real: number, camera: Quaternion): void {
    this.idade = Math.min(1, this.idade + real / this.vida);
    this.malha.visible = this.idade < 1;
    if (!this.malha.visible) return;
    this.malha.quaternion.copy(camera).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), this.giro + this.idade * 0.25));
    this.malha.material.uniforms.s!.value = this.idade;
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}

const CHAMAS = `float n = 0.5 + 0.22 * sin(vUv.x * 50.27 + s * 9.0) + 0.17 * sin(vUv.x * 113.1 - s * 21.0) + 0.11 * sin(vUv.x * 188.5 + s * 37.0);
              float topo = n * (0.35 + 0.65 * pow(1.0 - s, 0.7));
              float a = smoothstep(topo, topo * 0.2, vUv.y) * (0.45 + 0.55 * smoothstep(topo * 0.7, 0.0, vUv.y));
              float quente = smoothstep(topo * 0.6, 0.0, vUv.y);`;
const VENTO = `float f = fract(vUv.x * 5.0 - vUv.y * 1.3 + s * 2.6);
              float fita = smoothstep(0.0, 0.5, f) * smoothstep(0.56, 0.5, f);
              float fios = 0.55 + 0.45 * sin(f * 70.0);
              float a = fita * (0.4 + 0.6 * fios) * smoothstep(0.0, 0.12, vUv.y) * pow(1.0 - vUv.y, 0.9) * 1.1;
              float quente = smoothstep(0.42, 0.5, f) * smoothstep(0.54, 0.5, f);`;

/** Anel que se levanta do chão e se abre: de chamas, para o rei, ou de fitas de vento, para a rainha. */
export class Anel {
  readonly malha: Mesh<CylinderGeometry, ShaderMaterial>;
  private idade = 1;
  private vida = 1;
  private raio = 1;
  private altura = 1;

  constructor(cor: string, tipo: 'chamas' | 'vento') {
    this.malha = new Mesh(
      new CylinderGeometry(tipo === 'vento' ? 0.8 : 1.06, 1, 1, 40, 1, true).translate(0, 0.5, 0),
      somarLuz(
        new ShaderMaterial({
          uniforms: { ...luzDe(cor), s: { value: 1 } },
          vertexShader: VERTICE,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform float s; varying vec2 vUv;
            void main() {
              ${tipo === 'chamas' ? CHAMAS : VENTO}
              gl_FragColor = vec4(mix(cor, mix(ouro, vec3(1.0, 0.96, 0.85), quente * 0.5), quente), a * min(1.0, s * 9.0) * pow(1.0 - s, 1.1) * 0.75);
            }`,
          side: DoubleSide,
        }),
      ),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 4;
    this.limpar();
  }

  abrir(lugar: Vector3, raio: number, altura: number, vida: number): void {
    this.malha.position.set(lugar.x, 0.01, lugar.z);
    Object.assign(this, { raio, altura, vida, idade: 0 });
  }

  avancar(real: number): void {
    this.idade = Math.min(1, this.idade + real / this.vida);
    this.malha.visible = this.idade < 1;
    const r = this.raio * (0.3 + 0.7 * (1 - (1 - this.idade) ** 2.4));
    this.malha.scale.set(r, this.altura, r);
    this.malha.material.uniforms.s!.value = this.idade;
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}

/** Silhueta de uma espada com a ponta para baixo, só em contornos e brilho. */
function silhueta(real: boolean): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = 128;
  c.height = 512;
  const g = c.getContext('2d')!;
  g.translate(64, 0);
  g.strokeStyle = g.fillStyle = '#fff';
  g.shadowColor = '#fff';
  const forma = new Path2D();
  // [largura, altura] do lado direito, do pomo até a ponta.
  const lado: readonly (readonly [number, number])[] = real
    ? [[0, 14], [8, 22], [9, 36], [5, 46], [5, 104], [13, 108], [52, 98], [56, 108], [50, 116], [16, 124], [13, 136], [13, 440], [0, 500]]
    : [[0, 30], [7, 38], [4, 50], [4, 106], [12, 108], [40, 108], [44, 116], [40, 124], [15, 124], [17, 178], [9, 192], [14, 206], [12, 420], [0, 500]];
  forma.moveTo(0, lado[0]![1]);
  for (const [x, y] of lado) forma.lineTo(x, y);
  for (const [x, y] of [...lado].reverse()) forma.lineTo(-x, y);
  forma.closePath();
  g.globalAlpha = 0.34;
  g.fill(forma);
  g.globalAlpha = 1;
  g.shadowBlur = 9;
  g.lineWidth = 2.6;
  g.stroke(forma);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(0, 140);
  g.lineTo(0, 470);
  g.stroke();
  return new CanvasTexture(c);
}

interface Lamina {
  lugar: Vector3;
  giro: Quaternion;
  tamanho: number;
  idade: number;
  cravou: boolean;
}

const QUEDA = 0.15;

/** Espadas de luz que caem do alto, cravam-se no chão e se desfazem de baixo para cima. */
export class EspadasDeLuz {
  readonly malha: InstancedMesh<PlaneGeometry, ShaderMaterial>;
  private vivas: Lamina[] = [];
  private readonly estado: InstancedBufferAttribute;

  constructor(cor: string, real: boolean, private readonly limite: number, private readonly vida: number, private readonly aoCravar: (lugar: Vector3) => void) {
    const g = new PlaneGeometry(0.25, 1).translate(0, 0.45, 0);
    this.estado = new InstancedBufferAttribute(new Float32Array(limite * 2), 2).setUsage(DynamicDrawUsage) as InstancedBufferAttribute;
    g.setAttribute('estado', this.estado);
    this.malha = new InstancedMesh(
      g,
      somarLuz(
        new ShaderMaterial({
          uniforms: { ...luzDe(cor), mapa: { value: silhueta(real) } },
          vertexShader: `attribute vec2 estado; varying vec2 vUv; varying vec2 vEstado;
            void main() { vUv = uv; vEstado = estado; gl_Position = projectionMatrix * modelViewMatrix * instanceMatrix * vec4(position, 1.0); }`,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform sampler2D mapa; varying vec2 vUv; varying vec2 vEstado;
            void main() {
              float t = texture2D(mapa, vUv).a;
              // A linha de luz sobe apagando a espada.
              float linha = vEstado.y * 1.25 - 0.12 + 0.03 * sin(vUv.x * 40.0 + vUv.y * 60.0);
              float fica = smoothstep(linha, linha + 0.05, vUv.y);
              float brasa = smoothstep(0.09, 0.0, abs(vUv.y - linha - 0.03)) * step(0.001, vEstado.y);
              gl_FragColor = vec4(mix(mix(cor, vec3(1.0), t * t * 0.55), ouro, brasa * 0.8), t * (fica * 1.15 + brasa) * vEstado.x);
            }`,
          side: DoubleSide,
        }),
      ),
      limite,
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 4;
    this.limpar();
  }

  /** `inclinacao` afasta o cabo do centro; `espera` em segundos do relógio. */
  cair(lugar: Vector3, tamanho: number, espera: number, fora?: Vector3, inclinacao = 0): void {
    if (this.vivas.length >= this.limite) return;
    const giro = new Quaternion();
    if (fora) giro.setFromAxisAngle(DE_PE.clone().cross(fora).normalize(), inclinacao);
    this.vivas.push({ lugar: lugar.clone().setY(0), giro, tamanho, idade: -espera, cravou: false });
  }

  avancar(real: number, camera: Quaternion): void {
    if (!this.malha.visible && !this.vivas.length) return;
    this.vivas = this.vivas.filter((l) => (l.idade += real) < this.vida);
    this.malha.visible = this.vivas.length > 0;
    const m = new Matrix4();
    const frente = new Vector3(0, 0, 1).applyQuaternion(camera).setY(0).normalize();
    const deFrente = new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), frente);
    for (let i = 0; i < this.limite; i++) {
      const l = this.vivas[i];
      if (!l || l.idade < 0) {
        this.malha.setMatrixAt(i, NADA);
        continue;
      }
      const desce = Math.min(1, l.idade / QUEDA);
      if (desce === 1 && !l.cravou) {
        l.cravou = true;
        this.aoCravar(l.lugar);
      }
      const eixo = DE_PE.clone().applyQuaternion(l.giro);
      const alto = l.tamanho * 1.5 * (1 - desce ** 2);
      this.malha.setMatrixAt(i, m.compose(l.lugar.clone().addScaledVector(eixo, alto), l.giro.clone().multiply(deFrente), new Vector3(l.tamanho, l.tamanho, l.tamanho)));
      const some = Math.max(0, (l.idade - this.vida * 0.5) / (this.vida * 0.5));
      this.estado.setXY(i, Math.min(1, l.idade / 0.06), some);
    }
    this.malha.instanceMatrix.needsUpdate = true;
    this.estado.needsUpdate = true;
  }

  limpar(): void {
    this.vivas = [];
    this.malha.visible = false;
    for (let i = 0; i < this.limite; i++) this.malha.setMatrixAt(i, NADA);
    this.malha.instanceMatrix.needsUpdate = true;
  }
}
