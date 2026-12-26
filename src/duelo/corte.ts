import {
  type Bone,
  BufferAttribute,
  BufferGeometry,
  Color,
  DoubleSide,
  Group,
  type Material,
  Matrix3,
  Matrix4,
  Mesh,
  MeshStandardMaterial,
  type Object3D,
  SkinnedMesh,
  Vector3,
} from 'three';

export type Parte = 'cabeca' | 'bracoD' | 'bracoE';

/** Onde o corpo se separa: um plano que atravessa `osso`, a uma fração do caminho até `seguinte`. */
export interface Emenda {
  osso: string;
  /** O que se move com este osso sai inteiro, mesmo que passe do plano: elmo, mão, arma, escudo. */
  seguinte: string;
  fracao: number;
}

export type Emendas = Partial<Record<Parte, Emenda>>;

export const EMENDAS: Emendas = {
  cabeca: { osso: 'neck_01', seguinte: 'head', fracao: 0.45 },
  bracoD: { osso: 'lowerarm_r', seguinte: 'hand_r', fracao: 0.3 },
  bracoE: { osso: 'lowerarm_l', seguinte: 'hand_l', fracao: 0.3 },
};

/** Da borda para o meio: distância, saliência em metros e cor. O osso fica um pouco para fora. */
const ANEIS = [
  { r: 1, fora: 0, cor: '#2b0202' },
  { r: 0.86, fora: 0.004, cor: '#5a0606' },
  { r: 0.6, fora: 0.012, cor: '#8a1410' },
  { r: 0.34, fora: 0.01, cor: '#5e0907' },
  { r: 0.27, fora: 0.026, cor: '#c9b392' },
  { r: 0.13, fora: 0.026, cor: '#a8876a' },
  { r: 0, fora: 0.018, cor: '#5c1a12' },
].map((a) => ({ ...a, cor: new Color(a.cor) }));

interface Fatia {
  /** Trechos do índice que saem com a parte. */
  sai: number[];
  /** Tampa de carne, na postura original, com a normal apontando para a parte que sai. */
  tampa: BufferGeometry | null;
}

interface Fatiada {
  /** Os mesmos triângulos do original, com os da emenda divididos no plano. */
  inteira: BufferGeometry;
  /** Triângulos que nunca se separam. */
  fica: number[];
  partes: Partial<Record<Parte, Fatia>>;
}

const NOMES = ['cabeca', 'bracoD', 'bracoE'] as const satisfies readonly Parte[];

/** Cresce à medida que a emenda cria vértices, sem copiar o original. */
class Vertices {
  private readonly novos = new Map<string, number[]>();
  private total: number;

  constructor(private readonly g: BufferGeometry) {
    this.total = g.attributes.position!.count;
    for (const nome of Object.keys(g.attributes)) this.novos.set(nome, []);
  }

  ler(nome: string, i: number): number[] {
    const a = this.g.attributes[nome]!;
    const n = a.itemSize;
    if (i >= a.count) return this.novos.get(nome)!.slice((i - a.count) * n, (i - a.count + 1) * n);
    return Array.from({ length: n }, (_, c) => a.getComponent(i, c));
  }

  /** Vértice no meio de uma aresta. Os ossos vêm da ponta mais próxima, porque índices não se misturam. */
  entre(a: number, b: number, t: number): number {
    for (const [nome, lista] of this.novos) {
      const [va, vb] = [this.ler(nome, a), this.ler(nome, b)];
      if (nome === 'skinIndex' || nome === 'skinWeight') lista.push(...(t < 0.5 ? va : vb));
      else lista.push(...va.map((x, c) => x + (vb[c]! - x) * t));
    }
    return this.total++;
  }

  fechar(): Record<string, BufferAttribute> {
    return Object.fromEntries(
      Object.entries(this.g.attributes).map(([nome, a]) => {
        const Tipo = (nome === 'skinIndex' ? Uint16Array : Float32Array) as Float32ArrayConstructor;
        const dados = new Tipo(this.total * a.itemSize);
        for (let i = 0; i < a.count; i++) for (let c = 0; c < a.itemSize; c++) dados[i * a.itemSize + c] = a.getComponent(i, c);
        dados.set(this.novos.get(nome)!, a.count * a.itemSize);
        return [nome, new BufferAttribute(dados, a.itemSize)];
      }),
    );
  }
}

const descendentes = (o: Object3D): Set<string> => {
  const nomes = new Set<string>();
  o.traverse((f) => nomes.add(f.name));
  return nomes;
};

/** Lugar e direção da emenda na postura original, no espaço da malha. */
function planoDe(malha: SkinnedMesh, e: Emenda): { ponto: Vector3; normal: Vector3 } | null {
  const lugar = (nome: string) => {
    const i = malha.skeleton.bones.findIndex((b) => b.name === nome);
    if (i < 0) return null;
    const daMalha = malha.skeleton.boneInverses[i]!.clone().multiply(malha.bindMatrix).invert();
    return new Vector3().setFromMatrixPosition(daMalha);
  };
  const [de, ate] = [lugar(e.osso), lugar(e.seguinte)];
  if (!de || !ate) return null;
  return { ponto: de.clone().lerp(ate, e.fracao), normal: ate.sub(de).normalize() };
}

function tampar(v: Vertices, bordas: [number, number][], normal: Vector3, metro: number): BufferGeometry | null {
  if (bordas.length < 3) return null;
  const lugar = (i: number) => new Vector3().fromArray(v.ler('position', i));
  const meio = new Vector3();
  for (const [a, b] of bordas) meio.add(lugar(a)).add(lugar(b));
  meio.divideScalar(bordas.length * 2);
  const posicoes: number[] = [];
  const cores: number[] = [];
  const ossos: number[] = [];
  const pesos: number[] = [];
  const indice: number[] = [];
  for (const [a, b] of bordas) {
    const inicio = posicoes.length / 3;
    for (const anel of ANEIS) {
      for (const i of [a, b]) {
        const p = lugar(i);
        // Relevo irregular, igual nas duas pontas vizinhas para não abrir fresta.
        const ruido = Math.sin(p.x * 91.7 / metro + p.y * 57.3 / metro + p.z * 73.1 / metro);
        const vivo = anel.r > 0.3 && anel.r < 1 ? 1 : 0;
        meio.clone().lerp(p, anel.r * (1 + vivo * ruido * 0.05)).addScaledVector(normal, (anel.fora + vivo * ruido * 0.004) * metro).toArray(posicoes, posicoes.length);
        anel.cor.clone().multiplyScalar(1 + ruido * 0.25).toArray(cores, cores.length);
        ossos.push(...v.ler('skinIndex', i));
        pesos.push(...v.ler('skinWeight', i));
      }
    }
    for (let k = 0; k < ANEIS.length - 1; k++) {
      const n = inicio + k * 2;
      indice.push(n, n + 1, n + 3, n, n + 3, n + 2);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(posicoes), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(cores), 3));
  g.setAttribute('skinIndex', new BufferAttribute(new Uint16Array(ossos), 4));
  g.setAttribute('skinWeight', new BufferAttribute(new Float32Array(pesos), 4));
  g.setIndex(indice);
  // A tampa é quase plana: a normal do corte serve para todos os pontos, e o relevo dá o resto.
  const normais = new Float32Array(posicoes.length);
  for (let i = 0; i < normais.length; i += 3) {
    const fora = new Vector3().fromArray(posicoes, i).sub(meio);
    fora.addScaledVector(normal, -fora.dot(normal)).normalize().multiplyScalar(0.35).add(normal).normalize().toArray(normais, i);
  }
  g.setAttribute('normal', new BufferAttribute(normais, 3));
  return g;
}

function fatiar(malha: SkinnedMesh, emendas: Emendas): Fatiada {
  const g = malha.geometry;
  const v = new Vertices(g);
  const nomes = malha.skeleton.bones.map((b) => b.name);
  const osso = (nome: string): Bone | undefined => malha.skeleton.bones.find((b) => b.name === nome);
  const i0 = malha.skeleton.boneInverses[0]!;
  // Quantas unidades da malha valem um metro.
  const metro = 1 / new Vector3().setFromMatrixScale(i0.clone().multiply(malha.bindMatrix).invert().premultiply(malha.skeleton.bones[0]!.matrixWorld.clone().multiply(i0))).x || 1;
  let triangulos: [number, number, number][] = [];
  const indice = g.index;
  const quantos = indice ? indice.count : g.attributes.position!.count;
  for (let i = 0; i < quantos; i += 3) triangulos.push([0, 1, 2].map((k) => (indice ? indice.getX(i + k) : i + k)) as [number, number, number]);

  const partes: Fatiada['partes'] = {};
  for (const parte of NOMES) {
    const e = emendas[parte];
    const plano = e && planoDe(malha, e);
    const [cortado, seguinte] = [e && osso(e.osso), e && osso(e.seguinte)];
    if (!plano || !cortado || !seguinte) continue;
    const saem = descendentes(seguinte);
    const dividem = descendentes(cortado);
    const peso = (i: number): [number, number] => {
      const [is, ps] = [v.ler('skinIndex', i), v.ler('skinWeight', i)];
      let [inteiro, dividido] = [0, 0];
      is.forEach((b, k) => {
        if (saem.has(nomes[b]!)) inteiro += ps[k]!;
        else if (dividem.has(nomes[b]!)) dividido += ps[k]!;
      });
      return [inteiro, dividido];
    };
    const lado = (i: number) => new Vector3().fromArray(v.ler('position', i)).sub(plano.ponto).dot(plano.normal);
    const sai: number[] = [];
    const bordas: [number, number][] = [];
    const ficam: [number, number, number][] = [];
    for (const t of triangulos) {
      const somas = t.map(peso).reduce(([a, b], [c, d]) => [a + c, b + d], [0, 0]);
      if (somas[0] + somas[1] < 1.5) {
        ficam.push(t);
        continue;
      }
      const d = t.map(lado);
      const alem = d.filter((x) => x >= 0).length;
      if (alem === 3 || somas[0] > 1.5) sai.push(...t);
      else if (alem === 0) ficam.push(t);
      else {
        // Um vértice de um lado, dois do outro.
        const k = d.findIndex((x) => x >= 0 === (alem === 1));
        const [a, b, c] = [t[k]!, t[(k + 1) % 3]!, t[(k + 2) % 3]!];
        const [da, db, dc] = [d[k]!, d[(k + 1) % 3]!, d[(k + 2) % 3]!];
        const ab = v.entre(a, b, da / (da - db));
        const ac = v.entre(a, c, da / (da - dc));
        const ponta: [number, number, number][] = [[a, ab, ac]];
        const resto: [number, number, number][] = [[ab, b, c], [ab, c, ac]];
        sai.push(...(alem === 1 ? ponta : resto).flat());
        ficam.push(...(alem === 1 ? resto : ponta));
        bordas.push([ab, ac]);
      }
    }
    triangulos = ficam;
    partes[parte] = { sai, tampa: tampar(v, bordas, plano.normal, metro) };
  }

  const inteira = new BufferGeometry();
  for (const [nome, a] of Object.entries(v.fechar())) inteira.setAttribute(nome, a);
  const fica = triangulos.flat();
  inteira.setIndex([...fica, ...Object.values(partes).flatMap((p) => p.sai)]);
  return { inteira, fica, partes };
}

/** Pontos mais afastados em várias direções: bastam para apoiar a peça no chão. */
function extremos(pontos: Vector3[]): Vector3[] {
  const achados = new Set<Vector3>();
  for (let i = 0; i < 42; i++) {
    const y = 1 - (2 * i + 1) / 42;
    const r = Math.sqrt(1 - y * y);
    const d = new Vector3(Math.cos(i * 2.39996) * r, y, Math.sin(i * 2.39996) * r);
    let melhor = pontos[0]!;
    for (const p of pontos) if (p.dot(d) > melhor.dot(d)) melhor = p;
    achados.add(melhor);
  }
  return [...achados];
}

export interface Pedaco {
  /** No espaço da raiz do lutador, com a origem no centro da peça. */
  readonly grupo: Group;
  readonly apoios: readonly Vector3[];
  /** Meio da ferida e direção para onde ela aponta, no espaço do grupo. */
  readonly ferida: { lugar: Vector3; sentido: Vector3 };
}

const fatiadas = new WeakMap<BufferGeometry, Fatiada>();
const CARNE = new MeshStandardMaterial({ vertexColors: true, roughness: 0.28, metalness: 0, side: DoubleSide });

/** Um corpo que pode perder cabeça e antebraços, e que volta inteiro com `refazer`. */
export class Cortavel {
  private readonly malhas: { malha: SkinnedMesh; fatiada: Fatiada; tocos: Partial<Record<Parte, SkinnedMesh>> }[] = [];
  private readonly cortadas = new Map<Parte, Pedaco>();
  /** Elmo, arma e outros objetos presos aos ossos, para devolver ao lugar. */
  private levados: { no: Object3D; pai: Object3D; matriz: Matrix4 }[] = [];

  constructor(private readonly raiz: Object3D, private readonly emendas: Emendas = EMENDAS) {
    raiz.updateMatrixWorld(true);
    const malhas: SkinnedMesh[] = [];
    raiz.traverse((o) => o instanceof SkinnedMesh && malhas.push(o));
    for (const malha of malhas) {
      let fatiada = fatiadas.get(malha.geometry);
      if (!fatiada) {
        fatiada = fatiar(malha, emendas);
        fatiadas.set(malha.geometry, fatiada);
        // Os dois exércitos dividem a mesma malha.
        fatiadas.set(fatiada.inteira, fatiada);
      }
      malha.geometry = fatiada.inteira;
      const tocos: Partial<Record<Parte, SkinnedMesh>> = {};
      for (const parte of NOMES) {
        const tampa = fatiada.partes[parte]?.tampa;
        if (!tampa) continue;
        const toco = new SkinnedMesh(tampa, CARNE);
        toco.bind(malha.skeleton, malha.bindMatrix);
        toco.position.copy(malha.position);
        toco.quaternion.copy(malha.quaternion);
        toco.scale.copy(malha.scale);
        toco.frustumCulled = false;
        toco.visible = false;
        malha.parent!.add(toco);
        tocos[parte] = toco;
      }
      this.malhas.push({ malha, fatiada, tocos });
    }
  }

  tem(parte: Parte): boolean {
    return this.cortadas.has(parte);
  }

  pedaco(parte: Parte): Pedaco | undefined {
    return this.cortadas.get(parte);
  }

  /** Separa a parte na pose de agora. Ela fica parada no ar até alguém movê-la. */
  cortar(parte: Parte): Pedaco {
    const ja = this.cortadas.get(parte);
    if (ja) return ja;
    const e = this.emendas[parte];
    if (!e) throw new Error(`Este corpo não se separa em ${parte}`);
    this.raiz.updateMatrixWorld(true);
    const daRaiz = this.raiz.matrixWorld.clone().invert();
    const prontas: { geometria: BufferGeometry; material: Material | Material[] }[] = [];
    const feridas: { lugar: Vector3; sentido: Vector3; tamanho: number }[] = [];
    for (const { malha, fatiada, tocos } of this.malhas) {
      const fatia = fatiada.partes[parte];
      if (fatia?.sai.length) prontas.push({ geometria: endurecer(malha, fatiada.inteira, fatia.sai, daRaiz), material: malha.material });
      const toco = tocos[parte];
      if (fatia?.tampa && toco) {
        const tampa = endurecer(malha, fatia.tampa, Array.from(fatia.tampa.index!.array), daRaiz);
        prontas.push({ geometria: tampa, material: CARNE });
        toco.visible = true;
        const p = tampa.attributes.position!;
        const n = tampa.attributes.normal!;
        const lugar = new Vector3();
        const sentido = new Vector3();
        for (let i = 0; i < p.count; i++) {
          lugar.add(new Vector3().fromBufferAttribute(p, i));
          sentido.add(new Vector3().fromBufferAttribute(n, i));
        }
        feridas.push({ lugar: lugar.divideScalar(p.count), sentido: sentido.normalize().negate(), tamanho: p.count });
      }
    }
    const pontos = prontas.flatMap(({ geometria }) => {
      const p = geometria.attributes.position!;
      return Array.from({ length: Math.ceil(p.count / 3) }, (_, i) => new Vector3().fromBufferAttribute(p, i * 3));
    });

    const grupo = new Group();
    this.raiz.add(grupo);
    const osso = this.raiz.getObjectByName(e.osso)!;
    const soltos: Object3D[] = [];
    const procurar = (o: Object3D) => {
      for (const f of o.children) {
        if ((f as Bone).isBone) procurar(f);
        else soltos.push(f);
      }
    };
    procurar(osso);
    for (const no of soltos) {
      no.updateMatrix();
      this.levados.push({ no, pai: no.parent!, matriz: no.matrix.clone() });
      no.traverseVisible((o) => {
        if (!(o instanceof Mesh)) return;
        const p = (o.geometry as BufferGeometry).attributes.position!;
        const m = daRaiz.clone().multiply(o.matrixWorld);
        for (let i = 0; i < p.count; i += 3) pontos.push(new Vector3().fromBufferAttribute(p, i).applyMatrix4(m));
      });
    }
    const apoios = extremos(pontos);
    const centro = apoios.reduce((s, p) => s.add(p), new Vector3()).divideScalar(apoios.length);
    grupo.position.copy(centro);
    grupo.updateMatrixWorld(true);
    for (const no of soltos) grupo.attach(no);
    for (const { geometria, material } of prontas) {
      geometria.translate(-centro.x, -centro.y, -centro.z);
      const m = new Mesh(geometria, material);
      m.castShadow = m.receiveShadow = true;
      grupo.add(m);
    }
    const maior = feridas.sort((a, b) => b.tamanho - a.tamanho)[0];
    const pedaco: Pedaco = {
      grupo,
      apoios: apoios.map((p) => p.sub(centro)),
      ferida: maior ? { lugar: maior.lugar.sub(centro), sentido: maior.sentido } : { lugar: new Vector3(), sentido: new Vector3(0, -1, 0) },
    };
    this.cortadas.set(parte, pedaco);
    this.vestirOQueSobrou();
    return pedaco;
  }

  refazer(): void {
    if (!this.cortadas.size) return;
    for (const { no, pai, matriz } of this.levados.reverse()) {
      pai.add(no);
      matriz.decompose(no.position, no.quaternion, no.scale);
    }
    this.levados = [];
    for (const { grupo } of this.cortadas.values()) {
      grupo.removeFromParent();
      for (const m of grupo.children) if (m instanceof Mesh) (m.geometry as BufferGeometry).dispose();
    }
    this.cortadas.clear();
    for (const { malha, fatiada, tocos } of this.malhas) {
      if (malha.geometry !== fatiada.inteira) malha.geometry.dispose();
      malha.geometry = fatiada.inteira;
      for (const t of Object.values(tocos)) t.visible = false;
    }
  }

  private vestirOQueSobrou(): void {
    for (const { malha, fatiada } of this.malhas) {
      const resto = new BufferGeometry();
      // Os vértices são os mesmos: só muda a lista de triângulos.
      for (const [nome, a] of Object.entries(fatiada.inteira.attributes)) resto.setAttribute(nome, a);
      const ainda = NOMES.filter((p) => !this.cortadas.has(p)).flatMap((p) => fatiada.partes[p]?.sai ?? []);
      resto.setIndex([...fatiada.fica, ...ainda]);
      if (malha.geometry !== fatiada.inteira) malha.geometry.dispose();
      malha.geometry = resto;
    }
  }
}

/** Congela na pose de agora os triângulos pedidos, no espaço da raiz. */
function endurecer(malha: SkinnedMesh, g: BufferGeometry, triangulos: number[], daRaiz: Matrix4): BufferGeometry {
  const matrizes = malha.skeleton.bones.map((b, i) => daRaiz.clone().multiply(b.matrixWorld).multiply(malha.skeleton.boneInverses[i]!).multiply(malha.bindMatrix));
  const giros = matrizes.map((m) => new Matrix3().getNormalMatrix(m));
  const novos = new Map<number, number>();
  const usados: number[] = [];
  const indice = triangulos.map((i) => {
    let n = novos.get(i);
    if (n === undefined) {
      novos.set(i, (n = usados.length));
      usados.push(i);
    }
    return n;
  });
  const saida = new BufferGeometry();
  for (const [nome, a] of Object.entries(g.attributes)) {
    if (nome === 'skinIndex' || nome === 'skinWeight') continue;
    const dados = new Float32Array(usados.length * a.itemSize);
    usados.forEach((i, n) => {
      if (nome === 'position' || nome === 'normal') {
        const original = new Vector3().fromBufferAttribute(a, i);
        const soma = new Vector3();
        for (let c = 0; c < 4; c++) {
          const peso = g.attributes.skinWeight!.getComponent(i, c);
          if (!peso) continue;
          const b = g.attributes.skinIndex!.getComponent(i, c);
          soma.addScaledVector(nome === 'position' ? original.clone().applyMatrix4(matrizes[b]!) : original.clone().applyMatrix3(giros[b]!).normalize(), peso);
        }
        if (nome === 'normal') soma.normalize();
        soma.toArray(dados, n * 3);
      } else for (let c = 0; c < a.itemSize; c++) dados[n * a.itemSize + c] = a.getComponent(i, c);
    });
    saida.setAttribute(nome, new BufferAttribute(dados, a.itemSize));
  }
  saida.setIndex(indice);
  return saida;
}
