import { Bone, BoxGeometry, Float32BufferAttribute, Group, Mesh, Skeleton, SkinnedMesh, Uint16BufferAttribute, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { contorno } from '../src/duelo/contorno';

const topo = (pontos: Vector3[]) => Math.max(...pontos.map((p) => p.y));

describe('contorno', () => {
  it('chega à ponta da peça presa ao corpo, e ignora a escondida', () => {
    const raiz = new Group();
    const lanca = new Mesh(new BoxGeometry(0.1, 2, 0.1));
    lanca.position.y = 1;
    const escondida = new Mesh(new BoxGeometry(1, 20, 1));
    escondida.visible = false;
    raiz.add(lanca, escondida);
    raiz.position.y = 3;
    raiz.updateMatrixWorld(true);
    expect(topo(contorno(raiz))).toBeCloseTo(5);
  });

  it('acompanha o osso que mexe a malha', () => {
    const geometria = new BoxGeometry(0.2, 2, 0.2);
    const n = geometria.attributes.position!.count;
    geometria.setAttribute('skinIndex', new Uint16BufferAttribute(new Array(n * 4).fill(0), 4));
    geometria.setAttribute('skinWeight', new Float32BufferAttribute(Array.from({ length: n * 4 }, (_, i) => (i % 4 ? 0 : 1)), 4));
    const osso = new Bone();
    const malha = new SkinnedMesh(geometria);
    malha.add(osso);
    malha.updateMatrixWorld(true);
    malha.bind(new Skeleton([osso]));
    osso.rotation.z = Math.PI / 2;
    malha.updateMatrixWorld(true);
    const pontos = contorno(malha);
    expect(topo(pontos)).toBeCloseTo(0.1);
    expect(Math.max(...pontos.map((p) => p.x))).toBeCloseTo(1);
  });
});
