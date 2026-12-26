import {
  type BufferGeometry,
  CircleGeometry,
  Color,
  DodecahedronGeometry,
  Group,
  InstancedMesh,
  type Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Quaternion,
  SphereGeometry,
  Vector3,
} from 'three';
import { somarLuz } from './somarLuz';

interface Particula {
  lugar: Vector3;
  velocidade: Vector3;
  tamanho: number;
  idade: number;
  vida: number;
  mancha: number;
}

interface Jeito {
  gravidade: number;
  /** Quanto a velocidade estica cada partícula. */
  alongar: number;
  /** Quanto da velocidade sobra ao bater no chão. */
  quique?: number;
  /** Do nascimento ao fim. */
  cores?: readonly Color[];
  forma?: BufferGeometry;
  mancha?: MeshStandardMaterial;
}

const ACIMA = new Vector3(0, 1, 0);
const DEITADO = new Quaternion().setFromAxisAngle(new Vector3(1, 0, 0), -Math.PI / 2);
const NADA = new Matrix4().makeScale(0, 0, 0);
const sorteio = (min: number, max: number) => min + Math.random() * (max - min);
const solto = () => new Vector3(sorteio(-1, 1), sorteio(-1, 1), sorteio(-1, 1));

/** Poça de contorno irregular. */
function poca(): CircleGeometry {
  const g = new CircleGeometry(1, 22);
  const p = g.attributes.position!;
  for (let i = 1; i < p.count; i++) {
    const a = ((i - 1) / 22) * Math.PI * 2;
    const r = 0.72 + 0.16 * Math.sin(a * 3 + 1) + 0.12 * Math.sin(a * 7);
    p.setXY(i, Math.cos(a) * r, Math.sin(a) * r);
  }
  return g;
}

class Conjunto {
  readonly malha: InstancedMesh;
  readonly manchas: InstancedMesh | null;
  private vivas: Particula[] = [];
  private proximaMancha = 0;

  constructor(
    private readonly limite: number,
    material: Material,
    private readonly jeito: Jeito,
  ) {
    this.malha = new InstancedMesh(jeito.forma ?? new SphereGeometry(1, 6, 4), material, limite);
    this.malha.frustumCulled = false;
    this.manchas = jeito.mancha ? new InstancedMesh(poca(), jeito.mancha, limite) : null;
    if (this.manchas) {
      this.manchas.frustumCulled = false;
      this.manchas.receiveShadow = true;
    }
    if (jeito.cores) for (let i = 0; i < limite; i++) this.malha.setColorAt(i, jeito.cores[0]!);
    this.limpar();
  }

  soltar(p: Omit<Particula, 'idade' | 'mancha'>): void {
    if (this.vivas.length < this.limite) this.vivas.push({ ...p, idade: 0, mancha: sorteio(2.4, 6) });
  }

  avancar(dt: number): void {
    const m = new Matrix4();
    const cor = new Color();
    const { gravidade, alongar, quique, cores } = this.jeito;
    this.vivas = this.vivas.filter((p) => {
      p.idade += dt;
      p.velocidade.y -= gravidade * dt;
      p.lugar.addScaledVector(p.velocidade, dt);
      if (quique && p.lugar.y < 0.008 && p.velocidade.y < 0) {
        p.lugar.y = 0.008;
        p.velocidade.multiplyScalar(quique);
        p.velocidade.y *= -1;
      }
      if (this.manchas && p.lugar.y < 0.012) {
        // Quanto mais rasante e rápida a gota, mais comprida a marca, no sentido em que ela vinha.
        const rasante = Math.hypot(p.velocidade.x, p.velocidade.z);
        const comprida = 1 + Math.min(3.2, rasante * 1.5);
        const raio = (p.tamanho * p.mancha) / Math.sqrt(comprida);
        const giro = new Quaternion().setFromAxisAngle(ACIMA, Math.atan2(-p.velocidade.z, p.velocidade.x)).multiply(DEITADO);
        m.compose(
          new Vector3(p.lugar.x, 0.004 + (this.proximaMancha % 40) * 0.00008, p.lugar.z),
          giro,
          new Vector3(raio * comprida, raio * sorteio(0.7, 1), 1),
        );
        this.manchas.setMatrixAt(this.proximaMancha++ % this.limite, m);
        this.manchas.instanceMatrix.needsUpdate = true;
        return false;
      }
      return p.idade < p.vida && p.lugar.y > -0.3;
    });
    for (let i = 0; i < this.limite; i++) {
      const p = this.vivas[i];
      if (!p) {
        this.malha.setMatrixAt(i, NADA);
        continue;
      }
      const s = p.idade / p.vida;
      const fim = 1 - s ** 3;
      const rapidez = p.velocidade.length();
      const giro = new Quaternion().setFromUnitVectors(ACIMA, p.velocidade.clone().divideScalar(rapidez || 1));
      // Sem esticar, a partícula é um caco, que gira no ar.
      if (!alongar) giro.multiply(new Quaternion().setFromAxisAngle(ACIMA, p.idade * p.mancha * 5));
      const largura = p.tamanho * fim;
      m.compose(p.lugar, giro, new Vector3(largura, largura * (alongar ? 1 + rapidez * alongar : 0.5), largura));
      this.malha.setMatrixAt(i, m);
      if (cores) {
        const lugar = s * (cores.length - 1);
        const j = Math.min(cores.length - 2, Math.floor(lugar));
        this.malha.setColorAt(i, cor.lerpColors(cores[j]!, cores[j + 1]!, lugar - j));
      }
    }
    this.malha.instanceMatrix.needsUpdate = true;
    if (this.malha.instanceColor) this.malha.instanceColor.needsUpdate = true;
  }

  limpar(): void {
    this.vivas = [];
    this.proximaMancha = 0;
    for (const malha of [this.malha, this.manchas]) {
      if (!malha) continue;
      for (let i = 0; i < this.limite; i++) malha.setMatrixAt(i, NADA);
      malha.instanceMatrix.needsUpdate = true;
    }
  }
}

export class Particulas {
  readonly grupo = new Group();
  private readonly materialDaMancha = new MeshStandardMaterial({
    color: '#650303',
    roughness: 0.75,
    envMapIntensity: 0.12,
    transparent: true,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });
  private readonly sangue = new Conjunto(
    340,
    new MeshStandardMaterial({ color: '#6e0505', roughness: 0.2, emissive: new Color('#1c0000') }),
    { gravidade: 6.5, alongar: 0.75, mancha: this.materialDaMancha },
  );
  /** Fios compridos que ligam uma gota à outra logo depois do corte. */
  private readonly fios = new Conjunto(
    70,
    new MeshStandardMaterial({ color: '#6e0505', roughness: 0.15, emissive: new Color('#1c0000') }),
    { gravidade: 6.5, alongar: 4.5, mancha: this.materialDaMancha },
  );
  /** Aço quente: nasce quase branco e esfria até o vermelho. */
  private readonly faiscas = new Conjunto(160, somarLuz(new MeshBasicMaterial({ toneMapped: false, fog: false })), {
    gravidade: 5.5,
    alongar: 2.6,
    quique: 0.45,
    cores: ['#fff4d6', '#ffc061', '#ff7a1f', '#a32705'].map((c) => new Color(c)),
  });
  private readonly terra = new Conjunto(90, new MeshStandardMaterial({ color: '#4a3524', roughness: 1 }), {
    gravidade: 6,
    alongar: 0,
    quique: 0.3,
    forma: new DodecahedronGeometry(1, 0),
  });
  private readonly todos = [this.sangue, this.fios, this.faiscas, this.terra];
  /** Sangue que se espalha devagar sob quem caiu e sob o que foi cortado. */
  private readonly pocas = Array.from({ length: 4 }, () => ({ malha: new Mesh(poca(), this.materialDaMancha), idade: 0, raio: 0 }));
  private proximaPoca = 0;

  /** Sem sangue: tudo o que seria sangue vira faísca. */
  seco = false;

  constructor() {
    for (const c of this.todos) {
      this.grupo.add(c.malha);
      if (c.manchas) this.grupo.add(c.manchas);
    }
    for (const [i, { malha }] of this.pocas.entries()) {
      malha.rotation.set(-Math.PI / 2, 0, 0.7 + i * 1.9);
      malha.receiveShadow = true;
      malha.visible = false;
      this.grupo.add(malha);
    }
  }

  /** As faíscas saem em leque no sentido do golpe. */
  faiscar(lugar: Vector3, sentido: Vector3, quantas: number): void {
    for (let i = 0; i < quantas; i++) {
      const longe = Math.random() ** 2.2;
      const velocidade = solto()
        .addScaledVector(sentido, 0.75)
        .add(new Vector3(0, 0.35, 0))
        .normalize()
        .multiplyScalar(0.5 + longe * 4.2);
      const saida = lugar.clone().addScaledVector(velocidade, sorteio(0, 0.012));
      this.faiscas.soltar({ lugar: saida, velocidade, tamanho: sorteio(0.002, 0.0045), vida: sorteio(0.12, 0.3) + longe * 0.4 });
    }
  }

  sangrar(lugar: Vector3, direcao: Vector3, quantas = 170): void {
    if (this.seco) return this.faiscar(lugar, direcao, Math.round(quantas / 4));
    for (let i = 0; i < quantas; i++) {
      // Um jato principal e respingos soltos em volta.
      const jato = i < quantas * 0.6;
      const abertura = jato ? 0.28 : 0.8;
      const velocidade = direcao
        .clone()
        .multiplyScalar(jato ? sorteio(0.8, 2.9) : sorteio(-0.2, 1.5))
        .add(solto().multiplyScalar(abertura))
        .add(new Vector3(0, sorteio(0.2, jato ? 1.3 : 1.7), 0));
      const tamanho = Math.random() < 0.12 ? sorteio(0.008, 0.012) : sorteio(0.0025, 0.006);
      this.sangue.soltar({ lugar: lugar.clone().addScaledVector(solto(), 0.02), velocidade, tamanho, vida: 3 });
    }
  }

  /** Jato fino e contínuo de uma ferida aberta. `forca` vai de 0 a 1 e segue o pulso. */
  esguichar(lugar: Vector3, sentido: Vector3, quantas: number, forca: number): void {
    if (this.seco) return;
    for (let i = 0; i < quantas; i++) {
      const velocidade = sentido.clone().multiplyScalar(sorteio(0.35, 1.35) * forca).add(solto().multiplyScalar(0.13)).add(new Vector3(0, 0.25 * forca, 0));
      const jato = { lugar: lugar.clone().addScaledVector(solto(), 0.012), velocidade, vida: 2.5 };
      if (Math.random() < 0.25) this.fios.soltar({ ...jato, tamanho: sorteio(0.0025, 0.004) });
      else this.sangue.soltar({ ...jato, tamanho: sorteio(0.003, 0.0085) });
    }
  }

  /** Fios que acompanham a lâmina, em leque. */
  desfiar(lugar: Vector3, sentido: Vector3, quantos: number, forca: number): void {
    if (this.seco) return;
    for (let i = 0; i < quantos; i++) {
      const velocidade = sentido.clone().multiplyScalar(sorteio(0.5, 1.5) * forca).add(solto().multiplyScalar(0.4)).add(new Vector3(0, sorteio(0.1, 0.9), 0));
      this.fios.soltar({ lugar: lugar.clone().addScaledVector(solto(), 0.025), velocidade, tamanho: sorteio(0.002, 0.0045), vida: 2.5 });
    }
  }

  empocar(lugar: Vector3, raio = 0.52): void {
    if (this.seco) return;
    const p = this.pocas[this.proximaPoca++ % this.pocas.length]!;
    p.malha.position.set(lugar.x, 0.003 + (this.proximaPoca % 4) * 0.0004, lugar.z);
    p.malha.visible = true;
    p.idade = 0;
    p.raio = raio;
  }

  /** Rastro de quem é arrastado: gotas rentes ao piso, que mancham na hora. */
  riscar(lugar: Vector3): void {
    if (this.seco) return;
    for (let i = 0; i < 3; i++) {
      const de = lugar.clone().add(new Vector3(sorteio(-0.07, 0.07), 0.013, sorteio(-0.07, 0.07)));
      this.sangue.soltar({ lugar: de, velocidade: new Vector3(sorteio(-0.05, 0.05), -1, sorteio(-0.05, 0.05)), tamanho: sorteio(0.007, 0.014), vida: 1 });
    }
  }

  /** Torrões de terra e lascas. */
  espalhar(lugar: Vector3, quantos: number, forca: number): void {
    for (let i = 0; i < quantos; i++) {
      const velocidade = solto().multiplyScalar(forca * 0.7).setY(sorteio(0.5, 1.6) * forca);
      this.terra.soltar({ lugar: lugar.clone(), velocidade, tamanho: sorteio(0.004, 0.015), vida: sorteio(0.5, 0.95) });
    }
  }

  avancar(dt: number): void {
    for (const c of this.todos) c.avancar(dt);
    for (const p of this.pocas) {
      p.idade += dt;
      const raio = Math.max(0.001, p.raio * (1 - Math.exp(-p.idade * 3)));
      p.malha.scale.set(raio, raio * 0.8, 1);
    }
  }

  /** De 1, visível, a 0, sumido. */
  secar(opacidade: number): void {
    this.materialDaMancha.opacity = opacidade;
  }

  limpar(): void {
    for (const c of this.todos) c.limpar();
    for (const p of this.pocas) p.malha.visible = false;
    this.secar(1);
  }
}
