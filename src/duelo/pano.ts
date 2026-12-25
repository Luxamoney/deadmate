import { MathUtils, Matrix4, Mesh, type MeshStandardMaterial, PlaneGeometry, Quaternion, type SkinnedMesh, Vector3 } from 'three';

/** Onde a capa se prende, entre os ombros. */
export const GOLA = new Vector3(0, 1.75, -0.15);
const PARA_BAIXO = new Vector3(0, -1, 0);

/** Rotação de um pano que cai na direção `queda` e mantém `lado` como sua largura. */
export function pendurar(queda: Vector3, lado: Vector3): Quaternion {
  const y = queda.clone().negate();
  const x = lado.clone().addScaledVector(y, -lado.dot(y)).normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, y, new Vector3().crossVectors(x, y)));
}

/** Até onde a armadura avança para trás em cada altura, na postura original. */
export function costasDe(corpo: SkinnedMesh): (y: number) => number {
  const tras: Vector3[] = [];
  for (const i of new Set(corpo.geometry.index!.array)) {
    const p = corpo.getVertexPosition(i, new Vector3()).applyMatrix4(corpo.matrixWorld);
    if (p.z < 0 && Math.abs(p.x) < 0.2 && p.y > 0.85) tras.push(p);
  }
  return (y) => tras.reduce((z, p) => (Math.abs(p.y - y) < 0.08 ? Math.min(z, p.z) : z), 0);
}

const COMPRIMENTO = 1.16;
const ABERTURA = 0.155;
const FOLGA = 0.12;

/** Capa presa entre os ombros, que cai com o peso e chega um pouco atrasada. */
export class Capa {
  readonly malha: Mesh;
  /** Para onde a capa cai agora, no espaço de quem a veste. */
  private readonly caimento = PARA_BAIXO.clone();

  constructor(material: MeshStandardMaterial, costas: (y: number) => number) {
    // O pano cai reto a partir do ponto mais saliente.
    const recuo: number[] = [];
    for (let l = 0; l <= 12; l++) recuo.push(Math.min(recuo[l - 1] ?? 0, costas(GOLA.y - (l / 12) * COMPRIMENTO) - GOLA.z - 0.035));
    const g = new PlaneGeometry(1, COMPRIMENTO, 22, 12);
    const p = g.attributes.position!;
    for (let i = 0; i < p.count; i++) {
      const u = p.getX(i) * 2;
      const s = (COMPRIMENTO / 2 - p.getY(i)) / COMPRIMENTO;
      const largura = 0.235 + ABERTURA * s;
      // Abraça os ombros em cima e abre em dobras embaixo.
      const z = recuo[Math.round(s * 12)]! + (0.15 + 0.06 * Math.sin(s * 3)) * u * u - Math.cos(u * 11) * 0.03 * s;
      p.setXYZ(i, u * largura, -s * COMPRIMENTO - 0.03 * Math.abs(u) * s, z);
    }
    g.computeVertexNormals();
    this.malha = new Mesh(g, material);
    this.malha.castShadow = true;
    this.malha.receiveShadow = true;
  }

  acompanhar(tronco: Quaternion, lugar: Vector3, chao = PARA_BAIXO): void {
    const costas = new Vector3(0, 0, -1).applyQuaternion(tronco);
    const abaixo = new Vector3(0, -1, 0).applyQuaternion(tronco);
    // Cai com o peso, sem atravessar o corpo; deitado, acompanha as costas.
    const queda = chao.clone();
    const paraTras = queda.dot(costas);
    const folga = FOLGA * Math.max(0.1, queda.dot(abaixo));
    queda.addScaledVector(costas, MathUtils.clamp(paraTras, folga, folga + 0.08) - paraTras).addScaledVector(abaixo, 0.35).normalize();
    this.caimento.lerp(queda, 0.22).normalize();
    this.malha.quaternion.copy(pendurar(this.caimento, new Vector3(1, 0, 0).applyQuaternion(tronco)));
    this.malha.position.copy(lugar);
  }
}
