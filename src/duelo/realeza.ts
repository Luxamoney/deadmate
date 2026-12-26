import { CanvasTexture, Color, DoubleSide, Group, InstancedMesh, Matrix4, MeshStandardMaterial, PlaneGeometry, Quaternion, SRGBColorSpace, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { type Aura, DEITADO, MeiaLua, Onda, OURO, Selo, sorteio } from './aura';
import { Brasas } from './brasas';
import { Anel, EspadasDeLuz, Estrela, Fulgor } from './magia';
import type { Nobre } from './nobre';
import { Rastro } from './rastro';

const TONS: Record<Cor, { luz: string; petalas: readonly string[] }> = {
  brancas: { luz: '#4f9dff', petalas: ['#2f62d8', '#5b8dff', '#dfe8ff'] },
  pretas: { luz: '#ff3b2e', petalas: ['#b30f1a', '#e0303a', '#4a0610'] },
};
/** Espadas de luz que cercam o derrotado. */
const CERCO = 6;
const NADA = new Matrix4().makeScale(0, 0, 0);

/** O selo da rainha: dois anéis, oito losangos e a coroa no meio. */
function selo(): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = 512;
  const g = c.getContext('2d')!;
  g.translate(256, 256);
  g.strokeStyle = g.fillStyle = '#fff';
  g.shadowColor = '#fff';
  g.shadowBlur = 10;
  for (const [r, l] of [[240, 5], [224, 2], [158, 3]] as const) {
    g.lineWidth = l;
    g.beginPath();
    g.arc(0, 0, r, 0, Math.PI * 2);
    g.stroke();
  }
  for (let i = 0; i < 24; i++) {
    g.save();
    g.rotate((i * Math.PI) / 12);
    const grande = i % 3 === 0;
    const [alto, largo] = grande ? [27, 12] : [9, 4];
    g.beginPath();
    g.moveTo(0, -191 - alto);
    g.lineTo(largo, -191);
    g.lineTo(0, -191 + alto);
    g.lineTo(-largo, -191);
    g.closePath();
    if (grande) g.fill();
    else g.stroke();
    g.restore();
  }
  // Coroa de cinco pontas.
  g.beginPath();
  g.moveTo(-84, 58);
  g.lineTo(-104, -38);
  g.lineTo(-58, 8);
  g.lineTo(-40, -68);
  g.lineTo(0, -4);
  g.lineTo(40, -68);
  g.lineTo(58, 8);
  g.lineTo(104, -38);
  g.lineTo(84, 58);
  g.closePath();
  g.lineWidth = 7;
  g.stroke();
  g.fillRect(-84, 72, 168, 10);
  for (const [x, y] of [[-104, -50], [-40, -82], [40, -82], [104, -50]] as const) {
    g.beginPath();
    g.arc(x, y, 9, 0, Math.PI * 2);
    g.fill();
  }
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

/** Pétala abaulada, mais larga na ponta. */
function petala(): PlaneGeometry {
  const g = new PlaneGeometry(1, 1.25, 4, 4);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const [x, y] = [p.getX(i), p.getY(i) / 1.25 + 0.5];
    p.setXYZ(i, x * (0.25 + 0.95 * Math.sin(Math.min(1, y * 0.86 + 0.08) * Math.PI) ** 0.7), p.getY(i), (x * x + (y - 0.5) ** 2) * 0.75);
  }
  g.computeVertexNormals();
  return g;
}

interface Petala {
  lugar: Vector3;
  velocidade: Vector3;
  eixo: Vector3;
  giro: number;
  ritmo: number;
  tamanho: number;
  idade: number;
  vida: number;
}

/** Leves: perdem velocidade no ar, descem balançando e pousam. */
class Petalas {
  readonly malha: InstancedMesh;
  private vivas: Petala[] = [];
  private acesa = false;

  constructor(cores: readonly string[], private readonly limite = 130) {
    const material = new MeshStandardMaterial({ side: DoubleSide, roughness: 0.5, emissive: new Color(cores[0]), emissiveIntensity: 0.35 });
    this.malha = new InstancedMesh(petala(), material, limite);
    this.malha.frustumCulled = false;
    for (let i = 0; i < limite; i++) this.malha.setColorAt(i, new Color(cores[i % 5 === 0 ? 2 : i % 2]));
    this.limpar();
  }

  soltar(lugar: Vector3, sentido: Vector3, quantas: number, forca: number, abertura = 1): void {
    for (let i = 0; i < quantas && this.vivas.length < this.limite; i++) {
      const solta = new Vector3(sorteio(-1, 1), sorteio(-0.5, 1.2), sorteio(-1, 1)).multiplyScalar(abertura);
      this.vivas.push({
        lugar: lugar.clone().addScaledVector(solta, 0.06),
        velocidade: solta.addScaledVector(sentido, 0.8).multiplyScalar(forca * sorteio(0.4, 1)),
        eixo: new Vector3(sorteio(-1, 1), sorteio(-1, 1), sorteio(-1, 1)).normalize(),
        giro: sorteio(0, 6.28),
        ritmo: sorteio(4, 11),
        tamanho: sorteio(0.02, 0.04),
        idade: 0,
        vida: sorteio(0.8, 2),
      });
    }
  }

  avancar(dt: number): void {
    if (!this.vivas.length && !this.acesa) return;
    this.acesa = this.vivas.length > 0;
    const m = new Matrix4();
    this.vivas = this.vivas.filter((p) => (p.idade += dt) < p.vida);
    for (let i = 0; i < this.limite; i++) {
      const p = this.vivas[i];
      if (!p) {
        this.malha.setMatrixAt(i, NADA);
        continue;
      }
      const pousada = p.lugar.y < 0.012;
      if (pousada) {
        p.lugar.y = 0.01 + (i % 9) * 0.0006;
        p.velocidade.set(0, 0, 0);
      } else {
        p.velocidade.multiplyScalar(Math.exp(-3.1 * dt));
        p.velocidade.y -= 1.35 * dt;
        p.velocidade.x += Math.sin(p.idade * 6 + p.giro) * 0.9 * dt;
        p.velocidade.z += Math.cos(p.idade * 5 + p.giro) * 0.9 * dt;
        p.lugar.addScaledVector(p.velocidade, dt);
        p.giro += p.ritmo * dt;
      }
      const some = Math.min(1, p.idade * 14) * Math.min(1, (p.vida - p.idade) * 4);
      const rotacao = pousada ? new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), p.giro).multiply(DEITADO) : new Quaternion().setFromAxisAngle(p.eixo, p.giro);
      this.malha.setMatrixAt(i, m.compose(p.lugar, rotacao, new Vector3().setScalar(p.tamanho * some)));
    }
    this.malha.instanceMatrix.needsUpdate = true;
  }

  limpar(): void {
    this.vivas = [];
    for (let i = 0; i < this.limite; i++) this.malha.setMatrixAt(i, NADA);
    this.malha.instanceMatrix.needsUpdate = true;
  }
}

/** Tudo que só a rainha tem: lâminas envoltas em luz, rastros longos, meias-luas, pétalas da cor do exército, o selo no chão e o cerco de espadas do golpe final. */
export class Realeza implements Aura {
  readonly grupo = new Group();
  private readonly rastros: readonly [Rastro, Rastro];
  private readonly petalas: Petalas;
  private readonly luas: readonly MeiaLua[];
  private readonly selo: Selo;
  private readonly onda: Onda;
  private readonly fulgores: readonly [Fulgor, Fulgor];
  private readonly brilhos: Brasas;
  private readonly estrelas: readonly Estrela[];
  private readonly vento: Anel;
  private readonly cerco: EspadasDeLuz;
  private readonly pontas = [new Vector3(), new Vector3()] as const;
  private readonly rumos = [new Vector3(), new Vector3()] as const;
  private comecou = false;
  private morta = false;
  private aCair = 0;

  constructor(cor: Cor) {
    const tons = TONS[cor];
    const feitio = { vida: 0.24, ouro: OURO, minima: 3.5 };
    this.rastros = [new Rastro(tons.luz, feitio), new Rastro(tons.luz, feitio)];
    this.petalas = new Petalas(tons.petalas);
    this.luas = Array.from({ length: 5 }, () => new MeiaLua(tons.luz));
    this.selo = new Selo(selo(), tons.luz, 1.55);
    this.onda = new Onda(tons.luz, 3.2);
    this.fulgores = [new Fulgor(tons.luz, 0.15), new Fulgor(tons.luz, 0.15)];
    this.brilhos = new Brasas(tons.luz, 110);
    this.estrelas = [new Estrela(tons.luz), new Estrela(tons.luz)];
    this.vento = new Anel(tons.luz, 'vento');
    this.cerco = new EspadasDeLuz(tons.luz, false, CERCO, 1.25, (lugar) => this.brilhos.soltar(lugar.clone().setY(0.04), new Vector3(0, 1.2, 0), 7, 1.1, 0.03));
    this.grupo.add(...this.fulgores.map((f) => f.malha), this.brilhos.malha, ...this.estrelas.map((e) => e.malha), this.vento.malha, this.cerco.malha);
    this.grupo.add(...this.rastros.map((r) => r.malha), this.petalas.malha, ...this.luas.map((l) => l.malha), this.selo.malha, this.onda.malha);
  }

  /** O selo se abre sob ela quando a peça vira guerreira. */
  entrar(lugar: Vector3): void {
    this.selo.abrir(lugar, 1.15);
    this.vento.abrir(lugar, 0.5, 0.95, 0.9);
    this.petalas.soltar(lugar.clone().setY(0.5), new Vector3(0, 0.8, 0), 26, 1.5, 1.2);
  }

  /** `dt` é o tempo da cena; `real`, o do relógio, que não para no golpe final. */
  avancar(dt: number, real: number, ela: Nobre, camera: Quaternion): void {
    const pontas = [ela.pontoDaArma(1), ela.pontoDaOutraArma!(1)] as const;
    const meios = [ela.pontoDaArma(0.12), ela.pontoDaOutraArma!(0.12)] as const;
    let rapidez = 0;
    const ritmos = [0, 0];
    for (const i of [0, 1] as const) {
      if (this.comecou && dt > 0) {
        const rumo = pontas[i].clone().sub(this.pontas[i]).divideScalar(dt);
        const r = rumo.length();
        if (r > 1.5) this.rumos[i].copy(rumo);
        rapidez = Math.max(rapidez, r);
        ritmos[i] = r;
        if (!this.morta && r > 4 && Math.random() < dt * 70) this.brilhos.soltar(ela[i ? 'pontoDaOutraArma' : 'pontoDaArma']!(sorteio(0.4, 1)), rumo.clone().normalize(), 1, 0.6, 0.02);
        // Nos golpes rápidos a lâmina solta pétalas pelo caminho.
        if (!this.morta && r > 6 && Math.random() < dt * 34) this.petalas.soltar(pontas[i], rumo.normalize(), 1, 0.8);
      }
      this.pontas[i].copy(pontas[i]);
      this.fulgores[i].avancar(real, meios[i], pontas[i], this.morta ? 0 : 0.34 + Math.min(1, ritmos[i]! / 10) * 0.66, camera);
      if (this.morta) this.rastros[i].limpar();
      else this.rastros[i].avancar(dt, meios[i], pontas[i]);
    }
    this.comecou = true;
    ela.acender(this.morta ? 0 : 0.55 + Math.min(1, rapidez / 12) * 2.2, dt);
    this.petalas.avancar(dt);
    for (const l of this.luas) l.avancar(real, camera);

    this.selo.avancar(real, this.morta);
    this.onda.avancar(real);
    this.brilhos.avancar(dt);
    for (const e of this.estrelas) e.avancar(real, camera);
    this.vento.avancar(real);
    this.cerco.avancar(real, camera);
  }

  /** Um golpe comum dela que encontra metal. */
  golpear(contato: Vector3, esquerda: boolean, camera: Quaternion): void {
    this.lua(contato, this.angulo(esquerda ? 1 : 0, camera), 0.5, 0.24);
    const rumo = this.rumos[esquerda ? 1 : 0].clone().normalize();
    this.estrelas[esquerda ? 1 : 0]!.brilhar(contato, 0.36, 0.22, esquerda ? 0.9 : 0.2);
    this.brilhos.soltar(contato, rumo, 14, 1.6);
    this.petalas.soltar(contato, rumo, 9, 1.5);
  }

  /** O golpe final dela: dois cortes cruzados, uma chuva de pétalas e seis espadas de luz que caem em volta do derrotado. */
  vencer(peito: Vector3, eixo: Vector3, contido = false): void {
    if (contido) {
      this.selo.abrir(peito.clone().addScaledVector(eixo, 0.1), 1.5);
      this.petalas.soltar(peito, eixo, 34, 2.2, 1.1);
      return;
    }
    this.lua(peito, Math.PI * 0.27, 1.02, 0.42);
    this.lua(peito, Math.PI * 0.73, 1.02, 0.42, 0.055);
    this.estrelas[0]!.brilhar(peito, 0.75, 0.38, 0.2);
    const alvo = peito.clone().addScaledVector(eixo, 0.3);
    this.selo.abrir(alvo, 1.9);
    this.onda.abrir(peito);
    this.vento.abrir(alvo, 0.75, 0.8, 1.1);
    for (let i = 0; i < CERCO; i++) {
      const a = ((i * 5) % CERCO) * ((Math.PI * 2) / CERCO) + 0.4;
      const fora = new Vector3(Math.cos(a), 0, Math.sin(a));
      this.cerco.cair(alvo.clone().addScaledVector(fora, 0.5), 0.85, 0.24 + i * 0.06, fora, 0.3);
    }
    this.petalas.soltar(peito, eixo, 70, 2.6, 1.15);
  }

  /** A derrota: as lâminas se apagam, o selo se parte e as pétalas caem todas de uma vez. */
  morrer(peito: Vector3, eixo: Vector3): void {
    this.morta = true;
    this.selo.abrir(peito, 1.5);
    this.petalas.soltar(peito, eixo, 90, 2.9, 1.3);
    this.aCair = 1;
  }

  /** O corpo dela no chão levanta as pétalas em volta. */
  tombar(lugar: Vector3): void {
    if (!this.aCair) return;
    this.aCair = 0;
    this.onda.abrir(lugar);
    this.petalas.soltar(lugar.clone().setY(0.05), new Vector3(0, 0.9, 0), 40, 1.7, 1.3);
  }

  limpar(): void {
    this.comecou = false;
    this.morta = false;
    this.aCair = 0;
    this.selo.limpar();
    this.onda.limpar();
    this.rastros.forEach((r) => r.limpar());
    this.petalas.limpar();
    this.luas.forEach((l) => l.limpar());
    this.fulgores.forEach((f) => f.limpar());
    this.estrelas.forEach((e) => e.limpar());
    this.brilhos.limpar();
    this.vento.limpar();
    this.cerco.limpar();
  }

  private lua(lugar: Vector3, giro: number, tamanho: number, vida: number, espera = 0): void {
    (this.luas.find((l) => l.livre) ?? this.luas[0]!).cortar(lugar, giro, tamanho, vida, espera);
  }

  /** Direção do corte vista da câmera; a meia-lua é desenhada subindo. */
  private angulo(mao: 0 | 1, camera: Quaternion): number {
    const r = this.rumos[mao].clone().applyQuaternion(camera.clone().invert());
    return Math.atan2(r.y, r.x) - Math.PI / 2;
  }
}
