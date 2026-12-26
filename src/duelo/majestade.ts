import { CanvasTexture, Color, CylinderGeometry, DoubleSide, Group, Mesh, Quaternion, ShaderMaterial, SRGBColorSpace, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { type Aura, MeiaLua, Onda, OURO, Selo, sorteio } from './aura';
import { Brasas } from './brasas';
import { Anel, EspadasDeLuz, Estrela, Fulgor } from './magia';
import type { Nobre } from './nobre';
import { Rastro } from './rastro';
import { somarLuz } from './somarLuz';

/** O rei é ouro e fogo nos dois exércitos; a cor do time aparece no brasão e na coluna de luz. */
const TONS: Record<Cor, { fogo: string; time: string }> = {
  brancas: { fogo: '#ffa62b', time: '#3f86ff' },
  pretas: { fogo: '#ff6a1c', time: '#ff2a1e' },
};

const DE_PE = new Vector3(0, 1, 0);

/** O brasão do rei: um sol de dezesseis raios com a cruz da peça no meio. */
function brasao(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.translate(256, 256);
  g.strokeStyle = g.fillStyle = '#fff';
  g.shadowColor = '#fff';
  g.shadowBlur = 10;
  const anel = (raio: number, largura: number) => {
    g.lineWidth = largura;
    g.beginPath();
    g.arc(0, 0, raio, 0, Math.PI * 2);
    g.stroke();
  };
  anel(132, 6);
  anel(120, 2);
  for (let i = 0; i < 16; i++) {
    g.save();
    g.rotate((i * Math.PI) / 8);
    g.beginPath();
    if (i % 2) {
      // Raio ondulado.
      g.moveTo(-9, -146);
      g.bezierCurveTo(-22, -172, 10, -186, 0, -216);
      g.bezierCurveTo(20, -190, -8, -172, 9, -146);
    } else {
      g.moveTo(-15, -146);
      g.lineTo(0, -246);
      g.lineTo(15, -146);
    }
    g.closePath();
    g.fill();
    g.restore();
  }
  // Cruz pátea.
  for (let i = 0; i < 4; i++) {
    g.save();
    g.rotate((i * Math.PI) / 2);
    g.beginPath();
    g.moveTo(-9, -8);
    g.quadraticCurveTo(-13, -56, -40, -96);
    g.quadraticCurveTo(0, -84, 40, -96);
    g.quadraticCurveTo(13, -56, 9, -8);
    g.closePath();
    g.fill();
    g.restore();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Coluna de luz que desce do alto sobre um ponto do tabuleiro. */
class Coluna {
  readonly malha: Mesh<CylinderGeometry, ShaderMaterial>;
  private idade = 1;
  private vida = 1;
  private largura = 1;

  constructor(cor: string) {
    const g = new CylinderGeometry(1, 1, 1, 28, 1, true);
    g.translate(0, 0.5, 0);
    this.malha = new Mesh(
      g,
      somarLuz(
        new ShaderMaterial({
          uniforms: { cor: { value: new Color(cor) }, ouro: { value: new Color(OURO) }, s: { value: 0 } },
          vertexShader: `varying vec2 vUv; varying float vBorda;
            void main() {
              vUv = uv;
              vec4 p = modelViewMatrix * vec4(position, 1.0);
              // Some nas laterais do cilindro, para parecer cheio de luz e não uma casca.
              vBorda = abs(dot(normalize(normalMatrix * normal), normalize(p.xyz)));
              gl_Position = projectionMatrix * p;
            }`,
          fragmentShader: `uniform vec3 cor; uniform vec3 ouro; uniform float s; varying vec2 vUv; varying float vBorda;
            void main() {
              float fios = 0.55 + 0.25 * sin(vUv.x * 75.4 + s * 5.0) + 0.2 * sin(vUv.x * 188.5 - s * 9.0);
              float desce = smoothstep(1.0 - min(1.0, s * 7.0) - 0.15, 1.0 - min(1.0, s * 7.0) + 0.05, vUv.y);
              float a = pow(vBorda, 1.6) * fios * desce * pow(1.0 - vUv.y, 1.3) * pow(1.0 - s, 1.6);
              gl_FragColor = vec4(mix(cor, ouro, vBorda * (1.0 - vUv.y)), a * 0.62);
            }`,
          side: DoubleSide,
        }),
      ),
    );
    this.malha.frustumCulled = false;
    this.malha.renderOrder = 4;
    this.limpar();
  }

  descer(lugar: Vector3, largura: number, vida: number): void {
    this.malha.position.set(lugar.x, 0, lugar.z);
    this.largura = largura;
    this.vida = vida;
    this.idade = 0;
  }

  avancar(real: number): void {
    this.idade = Math.min(1, this.idade + real / this.vida);
    this.malha.visible = this.idade < 1;
    const l = this.largura * (1 - 0.55 * this.idade ** 0.6);
    this.malha.scale.set(l, 2.6, l);
    this.malha.material.uniforms.s!.value = this.idade;
  }

  limpar(): void {
    this.idade = 1;
    this.malha.visible = false;
  }
}

/** Tudo que só o rei tem: a lâmina em chamas, coluna de luz, brasão do sol, brasas de ouro e uma espada de luz que cai do alto no golpe final. */
export class Majestade implements Aura {
  readonly grupo = new Group();
  private readonly rastro: Rastro;
  private readonly brasas: Brasas;
  private readonly luas: readonly MeiaLua[];
  private readonly selo: Selo;
  private readonly onda: Onda;
  private readonly coluna: Coluna;
  private readonly fulgor: Fulgor;
  private readonly estrela: Estrela;
  private readonly chamas: Anel;
  private readonly espada: EspadasDeLuz;
  private readonly ponta = new Vector3();
  private readonly rumo = new Vector3();
  private comecou = false;
  private morto = false;

  constructor(cor: Cor) {
    const { fogo, time } = TONS[cor];
    this.rastro = new Rastro(fogo, { vida: 0.27, ouro: '#fff0c0', minima: 3 });
    this.brasas = new Brasas(fogo);
    this.luas = Array.from({ length: 3 }, () => new MeiaLua(fogo, 0.4));
    this.selo = new Selo(brasao(), time, 1.8, 0.5);
    this.onda = new Onda(fogo, 3.8, 0.95, true);
    this.coluna = new Coluna(time);
    this.fulgor = new Fulgor(fogo, 0.2);
    this.estrela = new Estrela(fogo);
    this.chamas = new Anel(fogo, 'chamas');
    this.espada = new EspadasDeLuz(time, true, 1, 1.5, (lugar) => {
      this.onda.abrir(lugar);
      this.chamas.abrir(lugar, 0.75, 0.42, 0.85);
      this.estrela.brilhar(lugar.clone().setY(0.08), 0.5, 0.35);
      this.brasas.soltar(lugar.clone().setY(0.05), new Vector3(0, 1.6, 0), 50, 1.7, 0.1);
    });
    this.grupo.add(this.fulgor.malha, this.estrela.malha, this.chamas.malha, this.espada.malha, this.rastro.malha, this.brasas.malha, ...this.luas.map((l) => l.malha), this.selo.malha, this.onda.malha, this.coluna.malha);
  }

  /** Ele chega dentro de uma coluna de luz, sobre o próprio brasão. */
  entrar(lugar: Vector3): void {
    this.selo.abrir(lugar, 1.4);
    this.coluna.descer(lugar, 0.42, 0.95);
    this.chamas.abrir(lugar, 0.5, 0.34, 0.8);
    this.brasas.soltar(lugar.clone().setY(0.15), new Vector3(0, 1.4, 0), 46, 1.1, 0.3);
  }

  avancar(dt: number, real: number, ele: Nobre, camera: Quaternion): void {
    const ponta = ele.pontoDaArma(1);
    const base = ele.pontoDaArma(0.12);
    let rapidez = 0;
    if (this.comecou && dt > 0) {
      const rumo = ponta.clone().sub(this.ponta).divideScalar(dt);
      rapidez = rumo.length();
      if (rapidez > 1.5) this.rumo.copy(rumo);
      // A lâmina solta brasas pelo caminho inteiro.
      if (!this.morto && rapidez > 4 && Math.random() < dt * 80) this.brasas.soltar(ele.pontoDaArma(sorteio(0.5, 1)), rumo.normalize(), 1, 0.7, 0.02);
    }
    // Mesmo parada, a espada arde um pouco.
    if (!this.morto && Math.random() < dt * 16) this.brasas.soltar(ele.pontoDaArma(sorteio(0.2, 0.95)), DE_PE, 1, 0.35, 0.01);
    this.ponta.copy(ponta);
    this.comecou = true;
    if (this.morto) this.rastro.limpar();
    else this.rastro.avancar(dt, ele.pontoDaArma(0.2), ponta);
    this.fulgor.avancar(real, base, ponta, this.morto ? 0 : 0.42 + Math.min(1, rapidez / 9) * 0.58, camera);
    ele.acender(this.morto ? 0 : 0.9 + Math.min(1, rapidez / 10) * 2.6, dt);
    this.brasas.avancar(dt);
    for (const l of this.luas) l.avancar(real, camera);
    this.selo.avancar(real, this.morto);
    this.onda.avancar(real);
    this.coluna.avancar(real);
    this.estrela.avancar(real, camera);
    this.chamas.avancar(real);
    this.espada.avancar(real, camera);
  }

  golpear(contato: Vector3, _esquerda: boolean, camera: Quaternion): void {
    const r = this.rumo.clone().applyQuaternion(camera.clone().invert());
    this.lua(contato, Math.atan2(r.y, r.x) - Math.PI / 2, 0.62, 0.28);
    this.estrela.brilhar(contato, 0.42, 0.24, 0.4);
    this.brasas.soltar(contato, this.rumo.clone().normalize(), 34, 1.9);
  }

  /** O golpe final dele: um corte só, enorme, e uma espada de luz do tamanho de uma torre se crava atrás do derrotado. */
  vencer(peito: Vector3, eixo: Vector3, contido = false): void {
    if (contido) {
      this.selo.abrir(peito.clone().addScaledVector(eixo, 0.1), 1.5);
      this.brasas.soltar(peito, eixo, 40, 2, 0.12);
      return;
    }
    this.lua(peito, Math.PI * 1.36, 1.35, 0.5);
    this.estrela.brilhar(peito, 0.85, 0.4, 0.3);
    const alvo = peito.clone().addScaledVector(eixo, 0.42);
    this.selo.abrir(alvo, 2);
    this.coluna.descer(alvo, 0.34, 1);
    this.espada.cair(alvo, 1.5, 0.3);
    this.brasas.soltar(peito, eixo, 90, 2.4, 0.12);
  }

  /** O rei cai: a luz dele se apaga e o brasão se parte. */
  morrer(peito: Vector3, eixo: Vector3): void {
    this.morto = true;
    this.selo.abrir(peito, 2.2);
    this.onda.abrir(peito);
    this.brasas.soltar(peito, eixo, 110, 2.6, 0.12);
  }

  tombar(lugar: Vector3): void {
    if (!this.morto) return;
    this.onda.abrir(lugar);
    this.brasas.soltar(lugar.clone().setY(0.05), new Vector3(0, 1.5, 0), 60, 1.3, 0.35);
  }

  limpar(): void {
    this.comecou = false;
    this.morto = false;
    this.rastro.limpar();
    this.brasas.limpar();
    this.luas.forEach((l) => l.limpar());
    this.selo.limpar();
    this.onda.limpar();
    this.coluna.limpar();
    this.fulgor.limpar();
    this.estrela.limpar();
    this.chamas.limpar();
    this.espada.limpar();
  }

  private lua(lugar: Vector3, giro: number, tamanho: number, vida: number): void {
    (this.luas.find((l) => l.livre) ?? this.luas[0]!).cortar(lugar, giro, tamanho, vida);
  }
}
