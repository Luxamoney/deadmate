import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, Vector3 } from 'three';

const LARGO = 14;
const LONGO = 20;
const GRAVIDADE = 5.2;

/** Golpe que abre uma lâmina de sangue. Medidas do tabuleiro: uma casa vale 1. */
export interface Corte {
  /** As duas pontas da ferida. */
  de: Vector3;
  ate: Vector3;
  /** Para onde a arma ia, com 1 de comprimento. */
  sentido: Vector3;
  /** Casas por segundo na ponta do jato. */
  forca: number;
  /** Quanto o leque se abre. */
  leque?: number;
}

/** Folha de líquido que sai do corte, se curva no ar e se rasga em fios. */
class Folha {
  readonly malha: Mesh<BufferGeometry, MeshStandardMaterial>;
  private readonly rasgo = { value: 0 };
  private readonly semente = { value: 0 };
  private readonly saida: Vector3[] = [];
  private readonly velocidade: Vector3[] = [];
  private idade = 0;

  constructor(private readonly vida = 1) {
    const g = new BufferGeometry();
    const uv = new Float32Array(LARGO * LONGO * 2);
    const indice: number[] = [];
    for (let j = 0; j < LONGO; j++) {
      for (let i = 0; i < LARGO; i++) {
        uv.set([i / (LARGO - 1), j / (LONGO - 1)], (j * LARGO + i) * 2);
        if (i && j) {
          const [a, b, c, d] = [(j - 1) * LARGO + i - 1, (j - 1) * LARGO + i, j * LARGO + i - 1, j * LARGO + i];
          indice.push(a, b, d, a, d, c);
        }
      }
    }
    g.setAttribute('position', new BufferAttribute(new Float32Array(LARGO * LONGO * 3), 3));
    g.setAttribute('normal', new BufferAttribute(new Float32Array(LARGO * LONGO * 3), 3));
    g.setAttribute('uv', new BufferAttribute(uv, 2));
    g.setIndex(indice);
    const material = new MeshStandardMaterial({ color: '#8c0606', roughness: 0.16, metalness: 0, emissive: new Color('#240000'), side: DoubleSide });
    material.defines = { USE_UV: '' };
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, { rasgo: this.rasgo, semente: this.semente });
      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
          uniform float rasgo;
          uniform float semente;
          float sorte(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7)) + semente) * 43758.5453); }
          float onda(vec2 p) {
            vec2 i = floor(p), f = fract(p);
            f = f * f * (3.0 - 2.0 * f);
            return mix(mix(sorte(i), sorte(i + vec2(1.0, 0.0)), f.x), mix(sorte(i + vec2(0.0, 1.0)), sorte(i + vec2(1.0, 1.0)), f.x), f.y);
          }
          float corpo(vec2 p) { return onda(p * vec2(9.0, 3.2)) * 0.62 + onda(p * vec2(23.0, 9.0) + 7.0) * 0.38; }`,
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
          // Fios compridos no sentido do jato; a beira e a ponta se desfazem primeiro.
          float beira = 1.0 - pow(abs(vUv.x * 2.0 - 1.0), 2.5);
          float cheio = corpo(vUv) * 0.75 + 0.42 * beira - 0.3 * vUv.y * vUv.y;
          float falta = cheio - mix(0.24, 1.0, rasgo);
          if (falta < 0.0) discard;
          diffuseColor.rgb *= mix(1.5, 0.75, smoothstep(0.0, 0.3, falta));`,
        )
        .replace(
          '#include <normal_fragment_maps>',
          `#include <normal_fragment_maps>
          vec2 passo = vec2(0.012, 0.03);
          float h = corpo(vUv);
          vec2 inclina = vec2(corpo(vUv + vec2(passo.x, 0.0)) - h, corpo(vUv + vec2(0.0, passo.y)) - h);
          normal = normalize(normal + (dFdx(vViewPosition) * inclina.x + dFdy(vViewPosition) * inclina.y) * 260.0 + vec3(inclina * 2.2, 0.0));`,
        );
    };
    this.malha = new Mesh(g, material);
    this.malha.frustumCulled = false;
    this.malha.castShadow = true;
    this.malha.visible = false;
    for (let i = 0; i < LARGO * LONGO; i++) {
      this.saida.push(new Vector3());
      this.velocidade.push(new Vector3());
    }
  }

  get livre(): boolean {
    return !this.malha.visible;
  }

  abrir({ de, ate, sentido, forca, leque = 0.5 }: Corte): void {
    const fio = ate.clone().sub(de).normalize();
    const semente = Math.random() * 50;
    this.semente.value = semente;
    for (let j = 0; j < LONGO; j++) {
      const longe = j / (LONGO - 1);
      for (let i = 0; i < LARGO; i++) {
        const u = i / (LARGO - 1);
        const k = j * LARGO + i;
        // Ondulação larga: a folha nunca é um pano esticado.
        const dobra = Math.sin(u * 7 + semente) * 0.16 + Math.sin(u * 15 + longe * 5 + semente * 2) * 0.08;
        this.saida[k]!.lerpVectors(de, ate, u);
        this.velocidade[k]!.copy(sentido)
          .multiplyScalar(forca * longe * (0.72 + 0.28 * Math.sin(u * Math.PI) + dobra))
          .addScaledVector(fio, (u - 0.5) * 2 * leque * forca * longe)
          .add(new Vector3(0, 0.55 * longe + dobra * 0.9 * longe, 0));
      }
    }
    this.idade = 0;
    this.malha.visible = true;
    this.avancar(0.012);
  }

  avancar(dt: number): void {
    if (this.livre) return;
    this.idade += dt;
    if (this.idade > this.vida) {
      this.limpar();
      return;
    }
    // O ar segura o jato: ele salta depressa e depois quase para.
    const t = (1 - Math.exp(-3.2 * this.idade)) / 3.2;
    const cai = (GRAVIDADE * this.idade ** 2) / 2;
    const p = this.malha.geometry.attributes.position as BufferAttribute;
    this.saida.forEach((s, k) => {
      const v = this.velocidade[k]!;
      const longe = Math.floor(k / LARGO) / (LONGO - 1);
      p.setXYZ(k, s.x + v.x * t, Math.max(0.006, s.y + v.y * t - cai * (0.25 + 0.75 * longe)), s.z + v.z * t);
    });
    p.needsUpdate = true;
    this.malha.geometry.computeVertexNormals();
    this.rasgo.value = (this.idade / this.vida) ** 0.8;
  }

  limpar(): void {
    this.malha.visible = false;
  }
}

/** As folhas de sangue dos golpes que cortam. Gotas, fios e poças ficam em `Particulas`. */
export class Sangue {
  readonly grupo = new Group();
  private readonly folhas = Array.from({ length: 4 }, () => new Folha());

  constructor() {
    this.grupo.add(...this.folhas.map((f) => f.malha));
  }

  cortar(c: Corte): void {
    (this.folhas.find((f) => f.livre) ?? this.folhas[0]!).abrir(c);
  }

  avancar(dt: number): void {
    for (const f of this.folhas) f.avancar(dt);
  }

  limpar(): void {
    for (const f of this.folhas) f.limpar();
  }
}
