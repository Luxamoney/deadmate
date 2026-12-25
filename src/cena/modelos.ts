import { Mesh, type BufferGeometry, type Material, type MeshStandardMaterial, type Object3D } from 'three';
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

/** Parte do reflexo que sobra no tabuleiro. */
const BRILHO_DO_PISO = '0.08';

/** Xadrez de borda nítida a qualquer distância e veios finos, que só aparecem de perto, nos duelos. */
const VEIOS = `varying vec2 lugar;
  float casaClara(vec2 p) {
    vec2 w = fwidth(p) + 1e-4;
    vec2 i = 2.0 * (abs(fract((p - 0.5 * w) * 0.5) - 0.5) - abs(fract((p + 0.5 * w) * 0.5) - 0.5)) / w;
    return 0.5 + 0.5 * i.x * i.y;
  }
  float acaso(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float ruido(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(acaso(i), acaso(i + vec2(1, 0)), f.x), mix(acaso(i + vec2(0, 1)), acaso(i + vec2(1, 1)), f.x), f.y);
  }
  float veios(vec2 p) {
    // Cada casa é uma pedra diferente.
    p += acaso(floor(p)) * 40.0;
    float perto = 1.0 - smoothstep(0.003, 0.0065, max(fwidth(lugar.x), fwidth(lugar.y)));
    if (perto <= 0.0) return 0.0;
    float torto = ruido(p * 3.0) * 2.4 + ruido(p * 9.0) * 0.8;
    float fio = 1.0 - abs(sin((p.x + p.y * 0.6) * 5.0 + torto * 2.5));
    // Os veios aparecem e somem ao longo da pedra, para não virar um desenho de linhas.
    return (pow(fio, 7.0) * 0.7 * smoothstep(0.35, 0.8, ruido(p * 2.3 + 9.0)) + (ruido(p * 46.0) - 0.5) * 0.3) * perto;
  }`;

/**
 * O mármore original é quase da cor das peças. Trocar os tons por mel e nogueira,
 * mantendo os veios, separa as peças pretas e brancas de qualquer casa.
 */
function aquecerMarmore(material: MeshStandardMaterial): void {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec2 lugar;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nlugar = (modelMatrix * vec4(position, 1.0)).xz;');
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${VEIOS}`).replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float luz = dot(diffuseColor.rgb, vec3(0.2126, 0.7152, 0.0722));
      float clara = smoothstep(0.18, 0.5, luz);
      // Dentro do campo, o xadrez é calculado: de perto, nos duelos, a borda da textura ficaria borrada.
      float campo = step(max(abs(lugar.x), abs(lugar.y)), 3.96);
      float casa = casaClara(lugar);
      clara = mix(clara, casa, campo);
      luz = mix(luz, mix(min(luz, 0.12), max(luz, 0.5), casa), campo);
      float veio = veios(lugar);
      vec3 nogueira = vec3(0.115, 0.05, 0.026) * (0.72 + luz * 5.0) * (0.86 + veio * 0.5);
      vec3 mel = vec3(0.4, 0.232, 0.112) * (0.35 + luz * 0.8) * (1.06 - veio * 0.3);
      diffuseColor.rgb = mix(nogueira, mel, clara);`,
    ).replace(
      '#include <lights_physical_fragment>',
      `#include <lights_physical_fragment>
      // Polido demais, o piso virava um clarão branco quando visto contra a luz.
      material.specularColor *= ${BRILHO_DO_PISO};
      material.specularColorBlended *= ${BRILHO_DO_PISO};
      material.specularF90 *= ${BRILHO_DO_PISO};`,
    );
  };
}

/** Mantém as texturas nítidas nas superfícies vistas de lado, como o piso. */
export function afinarTexturas(cena: Object3D): void {
  cena.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const m = o.material as MeshStandardMaterial;
    for (const t of [m.map, m.normalMap, m.roughnessMap, m.metalnessMap, m.aoMap]) if (t) t.anisotropy = 8;
  });
}

type Malha = Mesh<BufferGeometry, Material>;

export interface Modelos {
  tabuleiro: Mesh;
  peca(tipo: Tipo, cor: Cor): Mesh;
}

export async function carregarModelos(): Promise<Modelos> {
  const url = `${import.meta.env.BASE_URL}modelos/xadrez/chess_set.gltf`;
  const { scene } = await new GLTFLoader().loadAsync(url);
  afinarTexturas(scene);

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

  // Marfim claro, para as brancas não sumirem nas casas claras.
  (buscar('piece_king_white').material as MeshStandardMaterial).color.set('#fff3df');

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
