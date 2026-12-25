import { DoubleSide, ExtrudeGeometry, Group, Mesh, MeshStandardMaterial, PlaneGeometry, Shape, Vector3 } from 'three';
import type { Cor } from '../regras/regras';

export const TECIDO: Record<Cor, string> = { brancas: '#163a78', pretas: '#6b1013' };

/** Tira de pano presa ao cinto, na frente ou atrás, que balança com o corpo. */
function tira(material: MeshStandardMaterial, sentido: number): Group {
  const g = new PlaneGeometry(0.3, 0.56, 14, 8);
  const p = g.attributes.position!;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i);
    const descida = 0.28 - p.getY(i);
    // Curva em volta do quadril, com dobras que se abrem até a barra.
    const z = -x * x * 1.6 + Math.sin(x * 46) * 0.028 * (descida / 0.56) + descida * 0.05;
    // A barra desce mais no meio, em ponta.
    p.setXYZ(i, x * (1 + descida * 0.25), -descida * (1.12 - Math.abs(x) * 1.6), z * sentido);
  }
  g.computeVertexNormals();
  const pano = new Mesh(g, material);
  pano.castShadow = true;
  pano.receiveShadow = true;
  const preso = new Group();
  preso.add(pano);
  return preso;
}

function penacho(material: MeshStandardMaterial): Mesh {
  const s = new Shape();
  s.moveTo(0.02, -0.02);
  s.bezierCurveTo(0.05, 0.16, -0.1, 0.22, -0.2, 0.12);
  s.bezierCurveTo(-0.28, 0.04, -0.27, -0.1, -0.24, -0.2);
  s.bezierCurveTo(-0.2, -0.08, -0.16, 0.0, -0.08, 0.0);
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: 0.02, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.014, bevelSegments: 2, curveSegments: 10 });
  g.translate(0, 0, -0.01);
  // O desenho é de perfil: x vira a frente do guerreiro.
  g.rotateY(-Math.PI / 2);
  const m = new Mesh(g, material);
  m.castShadow = true;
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
    const pano = new MeshStandardMaterial({ color: TECIDO[cor], roughness: 0.85, side: DoubleSide });
    this.frente = tira(pano, 1);
    this.tras = tira(pano, -1);
    this.penacho = penacho(pano);
  }
}
