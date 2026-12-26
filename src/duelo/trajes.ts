import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { PANO } from './acabamento';
import { bordado, desenhoDoTabardo } from './bordado';

export const TECIDO: Record<Cor, string> = { brancas: '#163a78', pretas: '#6b1013' };

const LARGURA = 0.34;
const ALTURA = 0.58;

/** Tira de pano presa ao cinto, na frente ou atrás, que balança com o corpo. */
function tira(material: MeshStandardMaterial, sentido: number): Group {
  const g = new PlaneGeometry(LARGURA, ALTURA, 28, 18);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const descida = ALTURA / 2 - p.getY(i);
    const s = descida / ALTURA;
    // Franzido no cinto, que se abre em dobras fundas até a barra.
    const dobra = Math.sin(x * 52 + 0.6) * 0.03 * s + Math.sin(x * 97 - s * 2.2) * 0.009 * (0.35 + s);
    const z = -x * x * 1.5 + dobra + descida * 0.05 + Math.sin(s * Math.PI) * 0.012;
    // A barra desce mais no meio, em ponta, e vem gasta de tanto roçar.
    const gasta = s > 0.97 ? Math.abs(Math.sin(x * 190) * Math.sin(x * 71)) * 0.022 : 0;
    p.setXYZ(i, x * (0.86 + s * 0.3), -descida * (1.14 - Math.abs(x) * 1.5) + gasta, z * sentido);
  }
  g.computeVertexNormals();
  const pano = new Mesh(g, material);
  pano.castShadow = true;
  pano.receiveShadow = true;
  const preso = new Group();
  preso.add(pano);
  return preso;
}

const FIOS = 130;
const NOS = 7;

/** Crina em leque: cada mecha nasce no alto do elmo, sobe, e cai para a nuca. */
function penacho(cor: Cor): Mesh {
  const lugares: number[] = [];
  const cores: number[] = [];
  const indices: number[] = [];
  const [raiz, ponta] = [new Color(TECIDO[cor]).multiplyScalar(0.5), new Color(TECIDO[cor]).multiplyScalar(2.1)];
  // Espalhamento fixo, sem sorteio, para os dois lados saírem iguais.
  const acaso = (i: number, k: number) => {
    const n = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
    return n - Math.floor(n);
  };
  for (let i = 0; i < FIOS; i++) {
    // 0 é a testa, 1 é a nuca.
    const atras = i / (FIOS - 1);
    const lado = acaso(i, 1) * 2 - 1;
    const comprimento = (0.2 + 0.12 * Math.sin(atras * Math.PI * 0.9) + 0.13 * atras) * (0.82 + 0.3 * acaso(i, 2));
    const abre = lado * (0.028 + 0.03 * acaso(i, 3));
    const largo = 0.0095 + 0.007 * acaso(i, 4);
    const lugar = new Vector3(lado * 0.013, -0.022, 0.085 - atras * 0.17);
    // Ângulo a partir da vertical, crescendo para trás ao longo da mecha.
    const inclina = -0.12 + atras * 0.75 + (acaso(i, 5) - 0.5) * 0.22;
    const queda = 1.75 + atras * 0.5 + acaso(i, 6) * 0.35;
    const inicio = lugares.length / 3;
    for (let n = 0; n < NOS; n++) {
      const s = n / (NOS - 1);
      const a = inclina + queda * s ** 1.35;
      const grossura = largo * Math.sin(Math.PI * Math.min(0.98, 0.22 + s * 0.78)) ** 0.7;
      // Três arestas dão volume à mecha por qualquer lado.
      for (let k = 0; k < 3; k++) {
        const r = (k / 3) * Math.PI * 2 + i;
        lugares.push(lugar.x + Math.cos(r) * grossura, lugar.y + Math.sin(r) * grossura * 0.6, lugar.z + Math.sin(r) * grossura * 0.6);
        const c = raiz.clone().lerp(ponta, s ** 1.4 * (0.55 + 0.45 * acaso(i, 7)));
        cores.push(c.r, c.g, c.b);
      }
      const passo = comprimento / (NOS - 1);
      lugar.x += abre * (passo / comprimento) * (1 + s);
      lugar.y += Math.cos(a) * passo;
      lugar.z -= Math.sin(a) * passo;
      if (n === NOS - 1) continue;
      for (let k = 0; k < 3; k++) {
        const [b, c] = [inicio + n * 3 + k, inicio + n * 3 + ((k + 1) % 3)];
        indices.push(b, c, b + 3, c, c + 3, b + 3);
      }
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new BufferAttribute(new Float32Array(lugares), 3));
  g.setAttribute('color', new BufferAttribute(new Float32Array(cores), 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const material = new MeshStandardMaterial({ vertexColors: true, roughness: 0.62, side: DoubleSide });
  const m = new Mesh(g, material);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

/** Peças de pano nas cores de cada lado. Posições em metros, no espaço do guerreiro. */
export class Traje {
  readonly frente: Group;
  readonly tras: Group;
  readonly penacho: Mesh;
  readonly lugares = {
    frente: new Vector3(0, 1.19, 0.185),
    tras: new Vector3(0, 1.19, -0.2),
    penacho: new Vector3(0, 2.17, -0.02),
  };

  constructor(cor: Cor) {
    const pano = bordado(TECIDO[cor], 384, 640, desenhoDoTabardo, { fio: '#d8cfbb', metal: false, gasto: true });
    pano.userData[PANO] = '1.0';
    this.frente = tira(pano, 1);
    this.tras = tira(pano, -1);
    this.penacho = penacho(cor);
  }
}
