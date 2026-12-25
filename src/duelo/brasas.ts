import { BufferAttribute, BufferGeometry, Color, Points, ShaderMaterial, Vector3 } from 'three';
import { OURO, sorteio } from './aura';
import { somarLuz } from './somarLuz';

interface Brasa {
  lugar: Vector3;
  velocidade: Vector3;
  idade: number;
  vida: number;
  tamanho: number;
}

/** Fagulhas que sobem com o calor e piscam até se apagar. */
export class Brasas {
  readonly malha: Points<BufferGeometry, ShaderMaterial>;
  private vivas: Brasa[] = [];
  private readonly lugares: BufferAttribute;
  private readonly dados: BufferAttribute;

  constructor(cor: string, private readonly limite = 190) {
    this.lugares = new BufferAttribute(new Float32Array(limite * 3), 3);
    this.dados = new BufferAttribute(new Float32Array(limite * 2), 2);
    const g = new BufferGeometry();
    g.setAttribute('position', this.lugares);
    g.setAttribute('dado', this.dados);
    this.malha = new Points(
      g,
      somarLuz(
        new ShaderMaterial({
          uniforms: { cor: { value: new Color(cor) }, ouro: { value: new Color(OURO) } },
          // Tamanho em metros da cena, convertido para pontos da tela pela altura dela.
          vertexShader: `attribute vec2 dado; varying float vBrilho;
            void main() {
              vBrilho = dado.y;
              vec4 p = modelViewMatrix * vec4(position, 1.0);
              gl_Position = projectionMatrix * p;
              gl_PointSize = clamp(dado.x * projectionMatrix[1][1] * 900.0 / -p.z, 1.0, 40.0);
            }`,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; varying float vBrilho;
            void main() {
              float r = length(gl_PointCoord * 2.0 - 1.0);
              float miolo = smoothstep(0.5, 0.05, r);
              gl_FragColor = vec4(mix(cor, mix(ouro, vec3(1.0, 0.96, 0.85), miolo), miolo), (smoothstep(1.0, 0.0, r) * 0.45 + miolo) * vBrilho);
            }`,
        }),
      ),
    );
    this.malha.frustumCulled = false;
    this.limpar();
  }

  soltar(lugar: Vector3, sentido: Vector3, quantas: number, forca: number, espalha = 0.08): void {
    for (let i = 0; i < quantas && this.vivas.length < this.limite; i++) {
      const acaso = new Vector3(sorteio(-1, 1), sorteio(-0.4, 1), sorteio(-1, 1));
      this.vivas.push({
        lugar: lugar.clone().addScaledVector(acaso, espalha),
        velocidade: acaso.addScaledVector(sentido, 1).multiplyScalar(forca * sorteio(0.3, 1)),
        idade: 0,
        vida: sorteio(0.45, 1.5),
        tamanho: sorteio(0.007, 0.02),
      });
    }
  }

  avancar(dt: number): void {
    this.vivas = this.vivas.filter((b) => (b.idade += dt) < b.vida);
    this.malha.visible = this.vivas.length > 0;
    if (!this.malha.visible) return;
    this.malha.geometry.setDrawRange(0, this.vivas.length);
    for (const [i, b] of this.vivas.entries()) {
      b.velocidade.multiplyScalar(Math.exp(-2.6 * dt));
      b.velocidade.y += 0.9 * dt;
      b.velocidade.x += Math.sin(b.idade * 9 + i) * 1.3 * dt;
      b.velocidade.z += Math.cos(b.idade * 8 + i * 2) * 1.3 * dt;
      b.lugar.addScaledVector(b.velocidade, dt);
      b.lugar.y = Math.max(0.012, b.lugar.y);
      const resto = 1 - b.idade / b.vida;
      this.lugares.setXYZ(i, b.lugar.x, b.lugar.y, b.lugar.z);
      this.dados.setXY(i, b.tamanho * (0.5 + 0.5 * resto), Math.min(1, resto * 2) * (0.65 + 0.35 * Math.sin(b.idade * 31 + i * 5)));
    }
    this.lugares.needsUpdate = true;
    this.dados.needsUpdate = true;
  }

  limpar(): void {
    this.vivas = [];
    this.malha.visible = false;
  }
}
