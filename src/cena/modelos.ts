import { Mesh, type BufferGeometry, type Material, type MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Cor, Tipo } from '../regras/regras';

/** No arquivo original, cada casa mede 0,0578881 m. */
export const ESCALA = 1 / 0.0578881;
/** Altura do tampo no arquivo original. */
export const ALTURA_DO_TAMPO = 0.0173926;

const NOMES: Record<Tipo, string> = {
  peao: 'pawn_XX_01',
  torre: 'rook_XX_01',
  cavalo: 'knight_XX_01',
  bispo: 'bishop_XX_01',
  dama: 'queen_XX',
  rei: 'king_XX',
};

/**
 * O mármore original é quase da cor das peças. Trocar os tons por areia e nogueira,
 * mantendo os veios, separa as peças pretas e brancas de qualquer casa.
 */
function aquecerMarmore(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float luz = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      float clara = smoothstep(0.18, 0.5, luz);
      vec3 nogueira = vec3(0.115, 0.05, 0.026) * (0.72 + luz * 5.0);
      vec3 areia = vec3(0.6, 0.41, 0.24) * (0.35 + luz * 0.8);
      diffuseColor.rgb = mix(nogueira, areia, clara);`,
    );
  };
}

type Malha =Mesh<BufferGeometry, Material>;

export interface Modelos {
  tabuleiro: Mesh;
  peca(tipo: Tipo, cor: Cor): Mesh;
}

export async function carregarModelos(): Promise<Modelos> {
  const url = `${import.meta.env.BASE_URL}modelos/xadrez/chess_set.gltf`;
  const { scene } = await new GLTFLoader().loadAsync(url);

  const buscar = (nome: string): Malha => {
    const partes: Malha[] = [];
    scene.getObjectByName(nome)?.traverse((o) => {
      if (o instanceof Mesh) partes.push(o as Malha);
    });
    const primeira = partes[0];
    if (!primeira) throw new Error(`Modelo sem a parte ${nome}`);
    if (partes.length === 1) return primeira.clone();
    // O bispo vem em duas partes do mesmo material; juntas, contam como uma peça.
    return new Mesh(mergeGeometries(partes.map((p) => p.geometry)), primeira.material);
  };

  const tabuleiro = buscar('board');
  tabuleiro.scale.setScalar(ESCALA);
  tabuleiro.position.set(0, -ALTURA_DO_TAMPO * ESCALA, 0);
  tabuleiro.receiveShadow = true;
  aquecerMarmore(tabuleiro.material as MeshStandardMaterial);

  // Marfim, para as brancas não sumirem nas casas claras.
  (buscar('piece_king_white').material as MeshStandardMaterial).color.set('#f4e3c6');

  // Preparar tudo já aqui faz um arquivo incompleto falhar na abertura, e não no meio da partida.
  const moldes = new Map<string, Malha>();
  for (const [cor, lado] of [['brancas', 'white'], ['pretas', 'black']] as const) {
    for (const [tipo, nome] of Object.entries(NOMES)) {
      const mesh = buscar(`piece_${nome.replace('XX', lado)}`);
      mesh.scale.setScalar(ESCALA);
      // No arquivo original, as brancas ficam em z negativo; aqui, em z positivo.
      mesh.rotation.y = Math.PI;
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      moldes.set(`${tipo}-${cor}`, mesh);
    }
  }

  return { tabuleiro, peca: (tipo, cor) => moldes.get(`${tipo}-${cor}`)!.clone() };
}
