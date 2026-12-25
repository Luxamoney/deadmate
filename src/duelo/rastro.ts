import { BufferAttribute, BufferGeometry, CatmullRomCurve3, Color, DoubleSide, Mesh, ShaderMaterial, Vector3 } from 'three';
import { somarLuz } from './somarLuz';

/** Divisões da faixa: bem mais que os quadros guardados, para a curva sair lisa. */
const PASSOS = 40;
const QUADROS = 24;

export interface Feitio {
  /** Segundos até sumir. */
  vida: number;
  /** Abaixo desta velocidade da ponta, em casas por segundo, não há rastro. */
  minima: number;
  /** Segunda cor, perto do fio: o rastro vira uma chama de luz em vez de um reflexo. */
  ouro?: string;
}

interface Corte {
  meio: Vector3;
  ponta: Vector3;
  idade: number;
  forca: number;
}

/** Reflexo do metal que a lâmina deixa no ar nos golpes rápidos. */
export class Rastro {
  readonly malha: Mesh;
  private readonly posicoes = new BufferAttribute(new Float32Array(PASSOS * 6), 3);
  /** Distância até a ponta, de 0 a 1, brilho e idade. */
  private readonly dados = new BufferAttribute(new Float32Array(PASSOS * 6), 3);
  private cortes: Corte[] = [];

  constructor(cor: string, private readonly feitio: Feitio = { vida: 0.11, minima: 5 }) {
    const g = new BufferGeometry();
    g.setAttribute('position', this.posicoes);
    g.setAttribute('dado', this.dados);
    const indices: number[] = [];
    for (let i = 0; i < PASSOS - 1; i++) indices.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
    g.setIndex(indices);
    this.malha = new Mesh(
      g,
      somarLuz(
        new ShaderMaterial({
          uniforms: { cor: { value: new Color(cor) }, ouro: { value: new Color(feitio.ouro) } },
          vertexShader:
            'attribute vec3 dado; varying vec3 vDado; void main() { vDado = dado; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
          // Riscos finos ao longo do corte, mais fortes perto do fio.
          fragmentShader: feitio.ouro
            ? `uniform vec3 cor; uniform vec3 ouro; varying vec3 vDado;
            void main() {
              float d = vDado.x;
              float lingua = 0.5 + 0.5 * sin(d * 34.0 + sin(vDado.z * 9.0 + d * 7.0) * 2.6);
              float fio = smoothstep(0.93, 1.0, d);
              // Com a idade, a chama recua para perto da ponta.
              float corpo = smoothstep(vDado.z * 0.75, 1.0, d);
              float a = (corpo * corpo * (0.35 + 0.65 * lingua) * 1.15 + fio * 0.9) * vDado.y;
              gl_FragColor = vec4(mix(mix(cor, ouro, smoothstep(0.84, 0.98, d) * 0.6), vec3(1.0, 0.97, 0.9), fio * 0.8), a);
            }`
            : `uniform vec3 cor; varying vec3 vDado;
            void main() {
              float riscos = 0.55 + 0.3 * sin(vDado.x * 61.0) + 0.15 * sin(vDado.x * 137.0 + 1.7);
              float fio = smoothstep(0.9, 1.0, vDado.x);
              float a = (pow(vDado.x, 2.4) * riscos * 0.42 + fio * 0.5) * vDado.y;
              gl_FragColor = vec4(mix(cor, vec3(1.0), fio * 0.6), a);
            }`,
          side: DoubleSide,
        }),
      ),
    );
    this.malha.frustumCulled = false;
  }

  avancar(dt: number, meio: Vector3, ponta: Vector3): void {
    for (const c of this.cortes) c.idade += dt;
    this.cortes = this.cortes.filter((c) => c.idade < this.feitio.vida);
    if (dt > 0) {
      const ultimo = this.cortes[0];
      const rapidez = ultimo ? ponta.distanceTo(ultimo.ponta) / dt : 0;
      const forca = Math.min(1, Math.max(0, (rapidez - this.feitio.minima) / 8));
      this.cortes.unshift({ meio, ponta, idade: 0, forca });
      this.cortes.length = Math.min(this.cortes.length, QUADROS);
    }
    this.malha.visible = this.cortes.length > 1 && this.cortes.some((c) => c.forca > 0);
    if (!this.malha.visible) return;
    const meios = new CatmullRomCurve3(this.cortes.map((c) => c.meio));
    const pontas = new CatmullRomCurve3(this.cortes.map((c) => c.ponta));
    for (let i = 0; i < PASSOS; i++) {
      const u = i / (PASSOS - 1);
      const lugar = u * (this.cortes.length - 1);
      const a = this.cortes[Math.floor(lugar)]!;
      const b = this.cortes[Math.ceil(lugar)]!;
      const resto = lugar % 1;
      const idade = a.idade + (b.idade - a.idade) * resto;
      const forca = a.forca + (b.forca - a.forca) * resto;
      const brilho = Math.max(0, 1 - idade / this.feitio.vida) ** (this.feitio.ouro ? 1.3 : 2) * (1 - u) * forca;
      this.posicoes.setXYZ(i * 2, ...meios.getPoint(u).toArray());
      this.posicoes.setXYZ(i * 2 + 1, ...pontas.getPoint(u).toArray());
      const velho = Math.min(1, idade / this.feitio.vida);
      this.dados.setXYZ(i * 2, 0, brilho, velho);
      this.dados.setXYZ(i * 2 + 1, 1, brilho, velho);
    }
    this.posicoes.needsUpdate = true;
    this.dados.needsUpdate = true;
  }

  limpar(): void {
    this.cortes = [];
    this.malha.visible = false;
  }
}
