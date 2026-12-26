import { type CanvasTexture, Color, DoubleSide, type Group, MathUtils, Mesh, PlaneGeometry, Quaternion, ShaderMaterial, Vector3 } from 'three';
import type { Nobre } from './nobre';
import { somarLuz } from './somarLuz';

export const OURO = '#ffc45a';
export const DEITADO = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
export const VERTICE = 'varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }';
export const sorteio = (min: number, max: number) => min + Math.random() * (max - min);

/** Os efeitos que são só de um personagem. O palco avisa o que acontece com ele. */
export interface Aura {
  readonly grupo: Group;
  entrar(lugar: Vector3): void;
  /** `dt` é o tempo da cena; `real`, o do relógio, que não para no golpe final. */
  avancar(dt: number, real: number, dono: Nobre, camera: Quaternion): void;
  /** Um golpe comum que encontra metal. */
  golpear(contato: Vector3, esquerda: boolean, camera: Quaternion): void;
  /** `contido`: nas finalizações a luz abre espaço para o corte. */
  vencer(peito: Vector3, eixo: Vector3, contido?: boolean): void;
  morrer(peito: Vector3, eixo: Vector3): void;
  tombar(lugar: Vector3): void;
  limpar(): void;
}

/** Meia-lua que o corte deixa no ar, sempre de frente para a câmera. */
export class MeiaLua {
  readonly malha: Mesh<PlaneGeometry, ShaderMaterial>;
  private idade = 1;
  private vida = 1;
  private giro = 0;
  private espera = 0;

  constructor(cor: string, grossura = 0.26) {
    this.malha = new Mesh(
      new PlaneGeometry(2, 2),
      somarLuz(
        new ShaderMaterial({
          uniforms: { cor: { value: new Color(cor) }, ouro: { value: new Color(OURO) }, s: { value: 1 } },
          vertexShader: VERTICE,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform float s; varying vec2 vUv;
            void main() {
              vec2 p = vUv * 2.0 - 1.0;
              // Arco aberto: o centro fica longe, para o corte sair comprido e quase reto.
              vec2 c = vec2(p.x + 1.3, p.y);
              float r = length(c);
              float ao = atan(c.y, c.x) / 0.78;
              float frente = mix(-1.1, 1.5, min(1.0, s * 3.2));
              float atras = mix(-1.6, 1.15, smoothstep(0.25, 1.0, s));
              float corpo = max(0.0, 1.0 - ao * ao);
              float largo = ${grossura.toFixed(3)} * corpo * (1.0 - s * 0.55);
              float dentro = 1.35 - r;
              float mancha = smoothstep(-0.012, 0.004, dentro) * smoothstep(largo, 0.0, dentro) * step(0.001, corpo);
              float fio = smoothstep(0.05 * corpo + 0.001, 0.0, abs(dentro - 0.012)) * corpo;
              float riscos = 0.6 + 0.4 * sin(dentro * 210.0 + sin(ao * 5.0) * 2.0);
              float janela = smoothstep(frente, frente - 0.18, ao) * smoothstep(atras, atras + 0.5, ao);
              float a = (mancha * mancha * riscos * 0.95 + fio * 1.3) * janela * (1.0 - s * s);
              vec3 tom = mix(cor, ouro, smoothstep(0.35, 0.95, mancha) * 0.55);
              gl_FragColor = vec4(mix(tom, vec3(1.0, 0.97, 0.9), fio), a);
            }`,
          side: DoubleSide,
          depthTest: false,
        }),
      ),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 5;
    this.limpar();
  }

  get livre(): boolean {
    return this.idade >= 1;
  }

  /** `giro` é o ângulo do corte na tela. */
  cortar(lugar: Vector3, giro: number, tamanho: number, vida: number, espera = 0): void {
    this.malha.position.copy(lugar);
    this.malha.scale.setScalar(tamanho);
    this.giro = giro;
    this.vida = vida;
    this.espera = espera;
    this.idade = 0;
  }

  avancar(dt: number, camera: Quaternion): void {
    this.espera -= dt;
    if (this.espera <= 0) this.idade = Math.min(1, this.idade + dt / this.vida);
    this.malha.visible = this.espera <= 0 && this.idade < 1;
    if (!this.malha.visible) return;
    this.malha.quaternion.copy(camera).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 0, 1), this.giro));
    this.malha.material.uniforms.s!.value = this.idade;
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}

function noChao(lado: number, altura: number, luz: string, uniforms: object, fragmento: string): Mesh<PlaneGeometry, ShaderMaterial> {
  const m = new Mesh(
    new PlaneGeometry(lado, lado),
    somarLuz(new ShaderMaterial({ uniforms: { cor: { value: new Color(luz) }, ouro: { value: new Color(OURO) }, s: { value: 0 }, ...uniforms }, vertexShader: VERTICE, fragmentShader: fragmento })),
  );
  m.quaternion.copy(DEITADO);
  m.position.y = altura;
  m.visible = false;
  return m;
}

/** Brasão de luz que se abre no chão, gira e se apaga; na derrota, parte-se em fatias. */
export class Selo {
  readonly malha: Mesh<PlaneGeometry, ShaderMaterial>;
  private idade = 1;
  private vida = 1;

  /** A partir de `miolo`, do centro (0) à borda (1), o desenho gira. */
  constructor(desenho: CanvasTexture, luz: string, lado: number, miolo = 0.6) {
    this.malha = noChao(lado, 0.024, luz, { mapa: { value: desenho }, forca: { value: 0 }, quebra: { value: 0 }, giro: { value: 0 } }, `
      uniform vec3 cor; uniform vec3 ouro; uniform sampler2D mapa; uniform float forca; uniform float quebra; uniform float giro; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        // Ao quebrar, cada fatia se afasta do centro.
        float fatia = floor(atan(p.y, p.x) / 0.8976 + 0.5);
        vec2 fora = vec2(cos(fatia * 0.8976), sin(fatia * 0.8976));
        vec2 q = p - fora * quebra * 0.3;
        if (quebra > 0.0 && abs(floor(atan(q.y, q.x) / 0.8976 + 0.5) - fatia) > 0.5 && abs(abs(floor(atan(q.y, q.x) / 0.8976 + 0.5) - fatia) - 7.0) > 0.5) discard;
        float r = length(q);
        float a = r > ${miolo.toFixed(3)} ? giro : 0.0;
        vec2 u = mat2(cos(a), -sin(a), sin(a), cos(a)) * q;
        float t = r > 1.0 ? 0.0 : texture2D(mapa, u * 0.5 + 0.5).a;
        float halo = smoothstep(1.0, 0.2, length(p)) * 0.2 * (1.0 - quebra);
        gl_FragColor = vec4(mix(cor, ouro, t * 0.55), (t * 1.1 + halo) * forca);
      }`);
  }

  abrir(lugar: Vector3, vida: number): void {
    this.malha.position.set(lugar.x, 0.024, lugar.z);
    this.idade = 0;
    this.vida = vida;
  }

  avancar(real: number, quebrado: boolean): void {
    this.idade = Math.min(1, this.idade + real / this.vida);
    const s = this.idade;
    this.malha.visible = s < 1;
    const u = this.malha.material.uniforms;
    u.forca!.value = Math.min(1, s * 7) * (1 - s) ** 0.8;
    u.giro!.value = s * 1.7;
    u.quebra!.value = quebrado ? MathUtils.smoothstep(s, 0.12, 1) : 0;
    this.malha.scale.setScalar(quebrado ? 1.1 : 0.72 + 0.34 * (1 - (1 - s) ** 4));
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}

const FENDAS = `float ang = atan(p.y, p.x) * 2.5465;
        float acaso = fract(sin(floor(ang) * 12.9898 + 4.1) * 43758.5453);
        float torto = (fract(ang) - 0.5 + 0.13 * sin(r * 23.0 + acaso * 40.0) + (acaso - 0.5) * 0.4) * r;
        float fenda = smoothstep(0.045 * (1.0 - r), 0.0, abs(torto)) * step(d, 0.0) * smoothstep(0.45 + acaso * 0.5, 0.1, r);
        a += fenda * 1.4 * pow(1.0 - s, 1.2);`;

/** Anel de luz que corre pelo chão. Com `fendas`, abre rachaduras acesas por onde passa. */
export class Onda {
  readonly malha: Mesh<PlaneGeometry, ShaderMaterial>;
  private idade = 1;

  constructor(luz: string, lado: number, private readonly vida = 0.6, fendas = false) {
    this.malha = noChao(lado, 0.03, luz, {}, `
      uniform vec3 cor; uniform vec3 ouro; uniform float s; varying vec2 vUv;
      void main() {
        vec2 p = vUv * 2.0 - 1.0;
        float r = length(p);
        float d = r - (0.1 + 0.85 * (1.0 - pow(1.0 - s, 2.6)));
        float a = (smoothstep(0.02, 0.0, abs(d)) + smoothstep(-0.32, 0.0, d) * step(d, 0.0) * 0.4) * (1.0 - s) * (1.0 - s);
        ${fendas ? FENDAS : ''}
        gl_FragColor = vec4(mix(cor, ouro, smoothstep(0.03, 0.0, abs(d))), a);
      }`);
  }

  abrir(lugar: Vector3): void {
    this.malha.position.set(lugar.x, 0.03, lugar.z);
    this.idade = 0;
  }

  avancar(real: number): void {
    this.idade = Math.min(1, this.idade + real / this.vida);
    this.malha.visible = this.idade < 1;
    this.malha.material.uniforms.s!.value = this.idade;
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}
