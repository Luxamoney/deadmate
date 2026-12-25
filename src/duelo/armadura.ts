import { BufferAttribute, type BufferGeometry, ExtrudeGeometry, Mesh, type Object3D, Shape, Vector3 } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';

/** Tira espada, escudo e elmo da armadura e engrossa em `reforco` metros as placas que sobram. */
function despir(original: BufferGeometry, reforco: number): BufferGeometry {
  const g = original.clone();
  const uv = g.attributes.uv!;
  const lugar = g.attributes.position!;
  const normal = g.attributes.normal!;
  const indice = g.index!;
  // A textura reúne as partes em uma grade de três colunas e duas linhas.
  const sai = (i: number) => {
    const coluna = Math.floor(uv.getX(i) * 3);
    return coluna === 1 || (coluna === 2 && uv.getY(i) < 0.5);
  };
  const ficam: number[] = [];
  for (let i = 0; i < indice.count; i += 3) {
    const t = [indice.getX(i), indice.getX(i + 1), indice.getX(i + 2)];
    if (!t.some(sai)) ficam.push(...t);
  }
  g.setIndex(ficam);

  // Vértices repetidos nas emendas andam juntos, para não abrir frestas.
  const somas = new Map<string, Vector3>();
  const chave = (i: number) => [lugar.getX(i), lugar.getY(i), lugar.getZ(i)].map((n) => Math.round(n * 1000)).join();
  for (let i = 0; i < lugar.count; i++) {
    const n = new Vector3().fromBufferAttribute(normal, i);
    const soma = somas.get(chave(i));
    if (soma) soma.add(n);
    else somas.set(chave(i), n);
  }
  original.computeBoundingBox();
  const medidas = original.boundingBox!.getSize(new Vector3());
  const metro = Math.max(medidas.x, medidas.y, medidas.z) / 2.1;
  const novo = new Float32Array(lugar.count * 3);
  for (let i = 0; i < lugar.count; i++) {
    const n = somas.get(chave(i))!.clone().normalize();
    new Vector3().fromBufferAttribute(lugar, i).addScaledVector(n, reforco * metro).toArray(novo, i * 3);
  }
  g.setAttribute('position', new BufferAttribute(novo, 3));
  return g;
}

/** Só a armadura do cavaleiro, para vestir outro guerreiro com elmo e armas próprios. */
export function moldeSemArmas(cavaleiro: Object3D, reforco: number): Object3D {
  const molde = clone(cavaleiro);
  molde.traverse((o) => {
    if (o instanceof Mesh) o.geometry = despir(o.geometry as BufferGeometry, reforco);
  });
  return molde;
}

/** Trecho de anel deitado, com a base em y = 0. */
export function arco(raio: number, espessura: number, altura: number, de: number, ate: number): BufferGeometry {
  const s = new Shape();
  s.absarc(0, 0, raio, de, ate, false);
  s.absarc(0, 0, raio - espessura, ate, de, true);
  s.closePath();
  const g = new ExtrudeGeometry(s, { depth: altura, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 1, curveSegments: 8 });
  return g.rotateX(-Math.PI / 2);
}
