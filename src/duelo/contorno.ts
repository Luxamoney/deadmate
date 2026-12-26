import { type BufferGeometry, type Matrix4, type Mesh, type Object3D, SkinnedMesh, Vector3 } from 'three';

/** Lados em que se procura o ponto mais distante: os seis eixos e as oito diagonais. */
const LADOS = [-1, 0, 1]
  .flatMap((x) => [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((z) => new Vector3(x, y, z))))
  .filter((v) => v.lengthSq() === 1 || v.lengthSq() === 3);

/** Os vértices mais afastados em cada direção, separados pelo osso que mais os puxa (0 em quem não tem ossos). */
type Extremos = Map<number, Vector3[]>;

const guardados = new WeakMap<BufferGeometry, Extremos>();

function extremosDe(malha: Mesh): Extremos {
  const { geometry: geometria } = malha;
  const pronto = guardados.get(geometria);
  if (pronto) return pronto;
  const { position, skinIndex, skinWeight } = geometria.attributes;
  const extremos: Extremos = new Map();
  const alcances = new Map<number, number[]>();
  const v = new Vector3();
  // Quem tirou peças do modelo deixou os vértices delas sem uso; só contam os que são desenhados.
  const usados = geometria.index ? new Set(geometria.index.array) : Array.from({ length: position!.count }, (_, i) => i);
  for (const i of usados) {
    let osso = 0;
    if (skinIndex && skinWeight) {
      let maior = -1;
      for (let k = 0; k < 4; k++) {
        const peso = skinWeight.getComponent(i, k);
        if (peso > maior) [maior, osso] = [peso, skinIndex.getComponent(i, k)];
      }
    }
    v.fromBufferAttribute(position!, i);
    let pontos = extremos.get(osso);
    let alcance = alcances.get(osso);
    if (!pontos || !alcance) {
      extremos.set(osso, (pontos = LADOS.map(() => new Vector3())));
      alcances.set(osso, (alcance = LADOS.map(() => -Infinity)));
    }
    for (let l = 0; l < LADOS.length; l++) {
      const d = v.dot(LADOS[l]!);
      if (d > alcance[l]!) {
        alcance[l] = d;
        pontos[l]!.copy(v);
      }
    }
  }
  guardados.set(geometria, extremos);
  return extremos;
}

/** O contorno da parte da malha que segue um osso, nas medidas do próprio osso. */
export function contornoDoOsso(malha: SkinnedMesh, osso: Object3D): Vector3[] {
  const i = malha.skeleton.bones.findIndex((b) => b === osso);
  return (extremosDe(malha).get(i) ?? []).map((p) => p.clone().applyMatrix4(malha.bindMatrix).applyMatrix4(malha.skeleton.boneInverses[i]!));
}

/** Pontos, no mundo, que envolvem a malha na posição em que ela está agora. */
export function contornoDaMalha(malha: Mesh): Vector3[] {
  const pontos: Vector3[] = [];
  const levar = (locais: Vector3[], ...matrizes: Matrix4[]) => {
    for (const p of locais) pontos.push(matrizes.reduce((q, m) => q.applyMatrix4(m), p.clone()));
  };
  for (const [osso, locais] of extremosDe(malha)) {
    if (malha instanceof SkinnedMesh) {
      const { bones, boneInverses } = malha.skeleton;
      levar(locais, malha.bindMatrix, boneInverses[osso]!, bones[osso]!.matrixWorld);
    } else levar(locais, malha.matrixWorld);
  }
  return pontos;
}

/** Contorno de tudo o que está visível dentro de `raiz`. */
export function contorno(raiz: Object3D): Vector3[] {
  const pontos: Vector3[] = [];
  raiz.traverseVisible((o) => {
    if ((o as Mesh).isMesh) pontos.push(...contornoDaMalha(o as Mesh));
  });
  return pontos;
}
