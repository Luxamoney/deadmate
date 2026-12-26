import { BoxGeometry, type BufferGeometry, Group, LatheGeometry, Mesh, MeshStandardMaterial, SphereGeometry, TorusGeometry, Vector2 } from 'three';
import type { Cor } from '../regras/regras';
import { VELHO } from './acabamento';
import { TECIDO } from './trajes';

/** Contorno do elmo, do pescoço ao alto: raio e altura em metros. */
const PERFIL: readonly (readonly [number, number])[] = [
  [0.121, 0], [0.127, 0.05], [0.13, 0.12], [0.129, 0.19], [0.123, 0.235], [0.109, 0.275], [0.084, 0.31], [0.05, 0.336], [0.018, 0.349], [0, 0.352],
];

/** Raio do casco nesta altura. */
function raio(y: number): number {
  const i = Math.max(1, PERFIL.findIndex(([, alto]) => alto >= y));
  const [[r0, y0], [r1, y1]] = [PERFIL[i - 1]!, PERFIL[i]!];
  return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
}

/**
 * Elmo fechado de alto redondo, para o cruzado. O do arquivo tem pouco mais de cem triângulos e
 * uma tampa chata da cor do exército, que parecia um tubo aberto; este o cobre por inteiro.
 * Origem na base do pescoço, com o rosto para +z.
 */
export function elmoDoCruzado(cor: Cor): Group {
  const claro = cor === 'brancas';
  const metal = (color: string, roughness: number, metalness = 1) => {
    const m = new MeshStandardMaterial({ color, roughness, metalness });
    m.userData[VELHO] = true;
    return m;
  };
  const aco = metal(claro ? '#96928c' : '#4c4854', 0.38);
  const latao = metal('#b98a45', 0.34);
  const esmalte = metal(TECIDO[cor], 0.36, 0.2);
  const escuro = metal('#0d0a08', 0.8, 0);

  const g = new Group();
  const por = (geometria: BufferGeometry, material: MeshStandardMaterial, x = 0, y = 0, z = 0) => {
    const m = new Mesh(geometria, material);
    m.position.set(x, y, z);
    g.add(m);
    return m;
  };
  /** Chapa que acompanha a curva do casco, com as quatro bordas dobradas para dentro. */
  const chapa = (de: number, ate: number, centro: number, meia: number, alto: number, material: MeshStandardMaterial) => {
    const meio = PERFIL.filter(([, y]) => y > de && y < ate).map(([, y]) => y);
    const contorno = [de, ...meio, ate].map((y) => new Vector2(raio(y) + alto, y));
    const [baixo, cima] = [new Vector2(raio(de) - 0.002, de), new Vector2(raio(ate) - 0.002, ate)];
    por(new LatheGeometry([baixo, ...contorno, cima], Math.max(2, Math.ceil(meia * 14)), centro - meia, meia * 2), material);
  };

  por(new LatheGeometry(PERFIL.map(([r, y]) => new Vector2(r, y)), 40), aco);
  // Bordas: a gola embaixo e a emenda entre o rosto e a calota.
  por(new TorusGeometry(raio(0) + 0.001, 0.006, 6, 40).rotateX(Math.PI / 2), latao);
  chapa(0.196, 0.21, 0, Math.PI, 0.003, aco);

  // Cruz de latão com o esmalte do exército por dentro; o braço de pé sobe até o alto da calota.
  chapa(0.012, 0.345, 0, 0.15, 0.005, latao);
  chapa(0.022, 0.343, 0, 0.085, 0.0075, esmalte);
  chapa(0.125, 0.185, 0, 1.2, 0.0045, latao);
  chapa(0.21, 0.345, Math.PI, 0.13, 0.004, latao);
  for (const lado of [-1, 1]) {
    chapa(0.145, 0.163, lado * 0.62, 0.44, 0.0062, escuro);
    // Respiros, em três filas.
    for (const [fila, y] of [0.045, 0.07, 0.095].entries()) {
      for (let i = 0; i < 4; i++) {
        const a = lado * (0.36 + i * 0.17 + (fila % 2) * 0.085);
        por(new BoxGeometry(0.008, 0.012, 0.009), escuro, Math.sin(a) * raio(y), y, Math.cos(a) * raio(y)).rotation.y = a;
      }
    }
    for (const a of [0.34, 0.9, 1.5, 2.1, 2.7]) {
      for (const y of [0.018, 0.203]) {
        const r = raio(y) + 0.003;
        por(new SphereGeometry(0.0052, 8, 5), latao, Math.sin(lado * a) * r, y, Math.cos(a) * r);
      }
    }
  }
  por(new SphereGeometry(0.013, 12, 8), latao, 0, 0.356);
  // Mais fundo que largo, como uma cabeça.
  g.scale.z = 1.14;
  return g;
}
