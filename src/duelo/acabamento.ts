import {
  BufferGeometry, Color, DataTexture, Group, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshStandardMaterial, type Object3D,
  RepeatWrapping, RGBAFormat, SkinnedMesh, Vector3, Vector4,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { Cor } from '../regras/regras';

/** Luz de contorno de cada exército, para o guerreiro se destacar do fundo escuro. */
const CONTORNO: Record<Cor, string> = { brancas: '#5f9cff', pretas: '#ff5a3c' };
const LADO = 512;

/** Sorteio que dá sempre o mesmo resultado: a textura sai igual em todo aparelho. */
function dado(semente: number): () => number {
  let s = semente;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}

let fina: DataTexture | null = null;

/**
 * Detalhe miúdo que se repete em todos os guerreiros e só aparece de perto.
 * Vermelho e verde inclinam o metal (riscos e marcas de polimento); azul e alfa, o pano (trama).
 */
function texturaFina(): DataTexture {
  if (fina) return fina;
  const sorte = dado(11);
  const metal = new Float32Array(LADO * LADO);
  const pano = new Float32Array(LADO * LADO);
  const em = (x: number, y: number) => ((Math.round(y) + LADO * 8) % LADO) * LADO + ((Math.round(x) + LADO * 8) % LADO);
  for (let i = 0; i < 900; i++) {
    let [x, y] = [sorte() * LADO, sorte() * LADO];
    let rumo = sorte() < 0.75 ? 0.5 + (sorte() - 0.5) * 0.7 : sorte() * Math.PI;
    const [fundo, curva] = [0.15 + sorte() ** 3 * 0.85, (sorte() - 0.5) * 0.01];
    for (let passo = 10 + sorte() ** 2 * 170; passo > 0; passo--) {
      metal[em(x, y)]! -= fundo;
      x += Math.cos(rumo);
      y += Math.sin(rumo);
      rumo += curva;
    }
  }
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) {
      metal[y * LADO + x]! += (sorte() - 0.5) * 0.12;
      // Tafetá: cada fio passa por cima de um e por baixo do seguinte.
      const [u, w] = [x / 8, y / 8];
      const cima = (Math.floor(u) + Math.floor(w)) % 2 === 0;
      const [atravessa, segue] = cima ? [u % 1, w % 1] : [w % 1, u % 1];
      pano[y * LADO + x] = Math.sin(Math.PI * atravessa) * (0.55 + 0.45 * Math.sin(Math.PI * segue)) + (sorte() - 0.5) * 0.22;
    }
  }
  const dados = new Uint8Array(LADO * LADO * 4);
  const inclinar = (h: Float32Array, x: number, y: number, forca: number) =>
    [h[em(x - 1, y)]! - h[em(x + 1, y)]!, h[em(x, y - 1)]! - h[em(x, y + 1)]!].map((d) => 127.5 + 127.5 * Math.max(-1, Math.min(1, d * forca)));
  for (let y = 0; y < LADO; y++) {
    for (let x = 0; x < LADO; x++) dados.set([...inclinar(metal, x, y, 0.5), ...inclinar(pano, x, y, 0.6)], (y * LADO + x) * 4);
  }
  fina = new DataTexture(dados, LADO, LADO, RGBAFormat);
  fina.wrapS = fina.wrapT = RepeatWrapping;
  fina.magFilter = LinearFilter;
  fina.minFilter = LinearMipmapLinearFilter;
  fina.generateMipmaps = true;
  fina.needsUpdate = true;
  return fina;
}

/** Um só interruptor para todos os guerreiros: 0 desliga o detalhe miúdo nos aparelhos lentos. */
const capricho = { value: 1 };

export function caprichar(sim: boolean): void {
  capricho.value = sim ? 1 : 0;
}

const VERTICE = `varying vec3 vNoCorpo;
varying vec3 vNormalNoCorpo;
uniform mat4 paraCorpo;
uniform vec4 amassado;`;

const FRAGMENTO = `varying vec3 vNoCorpo;
varying vec3 vNormalNoCorpo;
uniform sampler2D fina;
uniform vec3 contorno;
uniform vec4 feridas[3];
uniform vec4 talho[3];
uniform float capricho;
float grao(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  vec4 n = vec4(0.0, 57.0, 113.0, 170.0) + dot(i, vec3(1.0, 57.0, 113.0));
  vec4 a = fract(sin(n) * 43758.5453), b = fract(sin(n + 1.0) * 43758.5453);
  vec4 c = mix(a, b, f.x);
  return mix(mix(c.x, c.y, f.y), mix(c.z, c.w, f.y), f.z);
}`;

/** O detalhe é projetado pelo lado para onde a superfície mais aponta: serve a qualquer malha, com o mesmo tamanho em todas. */
const DETALHE = `#include <normal_fragment_maps>
if (capricho > 0.5) {
  vec3 na = abs(vNormalNoCorpo);
  vec2 onde = na.x > na.y && na.x > na.z ? vNoCorpo.zy : na.y > na.z ? vNoCorpo.xz : vNoCorpo.xy;
  vec4 miudo = texture2D(fina, onde * mix(5.0, 11.0, ehPano)) * 2.0 - 1.0;
  vec2 inclina = mix(miudo.rg * mix(0.18, 0.55, metalnessFactor), miudo.ba * 0.6, ehPano);
  vec3 px = dFdx(-vViewPosition), py = dFdy(-vViewPosition);
  vec2 ux = dFdx(onde), uy = dFdy(onde);
  vec3 q0 = cross(py, normal), q1 = cross(normal, px);
  vec3 T = q0 * ux.x + q1 * uy.x, B = q0 * ux.y + q1 * uy.y;
  float maior = max(dot(T, T), dot(B, B));
  // Na emenda entre dois lados a projeção salta: ali o detalhe some.
  float emenda = 1.0 - smoothstep(0.02, 0.06, max(length(ux), length(uy)));
  if (maior > 0.0) normal = normalize(normal + (T * inclina.x + B * inclina.y) * inversesqrt(maior) * emenda);
  roughnessFactor = clamp(roughnessFactor + length(miudo.rg) * 0.16 * metalnessFactor * (1.0 - ehPano), 0.05, 1.0);
}`;

const SANGUE = `#include <metalnessmap_fragment>
float ehPano = PANO;
if (feridas[0].w + feridas[1].w + feridas[2].w > 0.0) {
  float mancha = grao(vNoCorpo * vec3(13.0, 7.0, 13.0)) * 0.6 + grao(vNoCorpo * 38.0) * 0.4;
  float gota = grao(vNoCorpo * vec3(70.0, 52.0, 70.0));
  float sangue = 0.0;
  for (int i = 0; i < 3; i++) {
    vec4 ferida = feridas[i];
    if (ferida.w <= 0.0) continue;
    // Respingos em volta do golpe, mais cheios no meio e escorrendo para baixo.
    vec3 d = vNoCorpo - ferida.xyz;
    d.y *= d.y < 0.0 ? 0.55 : 1.25;
    float perto = exp(-dot(d, d) / (0.16 * ferida.w));
    sangue = max(sangue, max(smoothstep(0.0, 0.1, mancha - 1.02 + perto * 0.85), smoothstep(0.8, 0.86, gota) * smoothstep(0.08, 0.4, perto)) * min(1.0, ferida.w * 3.0));
  }
  diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.13, 0.004, 0.004), sangue);
  roughnessFactor = mix(roughnessFactor, 0.2, sangue);
  metalnessFactor = mix(metalnessFactor, 0.0, sangue);
}
if (talho[0].w > 0.0) {
  // A fenda aberta pela lâmina: carne no meio, metal rasgado e claro na beira.
  vec3 d = vNoCorpo - talho[0].xyz;
  float ao = dot(d, talho[1].xyz) / talho[0].w;
  float largura = talho[1].w * sqrt(max(0.0, 1.0 - ao * ao)) * (0.75 + 0.5 * grao(vNoCorpo * 60.0));
  float perto = abs(dot(d, cross(talho[1].xyz, talho[2].xyz)));
  if (abs(ao) < 1.0 && dot(d, talho[2].xyz) > -0.09) {
    float dentro = 1.0 - smoothstep(largura * 0.8, largura, perto);
    float beira = (1.0 - smoothstep(largura, largura * 1.5, perto)) * (1.0 - dentro);
    vec3 carne = mix(vec3(0.02, 0.0, 0.0), vec3(0.32, 0.02, 0.012), smoothstep(0.15, 0.8, perto / max(largura, 0.0001)));
    diffuseColor.rgb = mix(mix(diffuseColor.rgb, vec3(0.62, 0.5, 0.46), beira * 0.8), carne, dentro);
    metalnessFactor = mix(metalnessFactor, 0.0, dentro);
    roughnessFactor = mix(roughnessFactor, 0.25, dentro);
  }
}`;

const LUZ = `{
  float beira = 1.0 - saturate(dot(normal, normalize(vViewPosition)));
  // Penugem do pano, e o contorno que vem de trás e do alto.
  outgoingLight += diffuseColor.rgb * ehPano * pow(beira, 3.0) * 0.5;
  outgoingLight += contorno * pow(beira, 3.6) * smoothstep(-0.35, 0.75, normal.y + abs(normal.x) * 0.45);
}
#include <opaque_fragment>`;

/** Conta no shader que diz quanto de cada ponto é pano, de 0 a 1. */
export const PANO = 'pano';

/** Marca o aço liso das peças montadas no código, que ganha manchas e uso. */
export const VELHO = 'velho';

const USO = `if (capricho > 0.5) {
  float mancha = grao(vNoCorpo * 21.0) * 0.6 + grao(vNoCorpo * 67.0) * 0.4;
  diffuseColor.rgb *= mix(0.62, 1.12, smoothstep(0.25, 0.7, mancha));
  roughnessFactor = clamp(roughnessFactor + (0.5 - mancha) * 0.34, 0.08, 1.0);
}`;

type Feridas = { value: Vector4[] };

/** Soma detalhe, contorno e ferimentos a um material, sem perder o que ele já fazia. */
function acabar(material: MeshStandardMaterial, paraCorpo: Matrix4, cor: Cor, feridas: Feridas, amassado: { value: Vector4 }, talho: Feridas): void {
  const antes = material.onBeforeCompile;
  const velho = material.userData[VELHO] === true;
  const pano = (material.userData[PANO] as string | undefined) ?? '0.0';
  const uniformes = {
    paraCorpo: { value: paraCorpo },
    fina: { value: texturaFina() },
    contorno: { value: new Color(CONTORNO[cor]).multiplyScalar(0.3) },
    feridas,
    amassado,
    talho,
    capricho,
  };
  material.onBeforeCompile = (shader, renderer) => {
    antes.call(material, shader, renderer);
    // O que o material já somava também pode usar o lugar do ponto no corpo.
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', `#include <common>\n${FRAGMENTO}`);
    Object.assign(shader.uniforms, uniformes);
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${VERTICE}`)
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvNoCorpo = (paraCorpo * vec4(position, 1.0)).xyz;\nvNormalNoCorpo = mat3(paraCorpo) * normal;\nif (amassado.w > 0.0) { vec3 fundo = vNoCorpo - amassado.xyz; transformed -= normal * (amassado.w * exp(-dot(fundo, fundo) / 0.006) / length(paraCorpo[0].xyz)); }');
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <metalnessmap_fragment>', SANGUE.replace('PANO', pano).replace('if (feridas', `${velho ? USO : ''}\nif (feridas`))
      .replace('#include <normal_fragment_maps>', DETALHE)
      .replace('#include <opaque_fragment>', LUZ);
  };
  // Sem isto, materiais com receitas diferentes dividiriam o mesmo programa.
  const chave = `${antes.toString()}|${pano}|${velho}`;
  material.customProgramCacheKey = () => chave;
  material.needsUpdate = true;
}

/** Da malha, como veio no arquivo, para o corpo ereto em metros. */
function matrizDoCorpo(malha: Mesh, raiz: Matrix4): Matrix4 {
  const m = raiz.clone().invert();
  if (!(malha instanceof SkinnedMesh)) return m.multiply(malha.matrixWorld);
  const [osso, inversa] = [malha.skeleton.bones[0]!, malha.skeleton.boneInverses[0]!];
  return m.multiply(osso.matrixWorld).multiply(inversa).multiply(malha.bindMatrix);
}

/** Ferimento de um guerreiro: `abrir` suja a armadura em volta do peito. */
export class Acabamento {
  private readonly feridas: Feridas = { value: [new Vector4(), new Vector4(), new Vector4()] };

  /** Centro e meio comprimento; direção e meia largura; e o lado de fora do corpo. */
  private readonly talho: Feridas = { value: [new Vector4(), new Vector4(), new Vector4()] };
  /** Lugar e fundura, em metros, da marca de maça ou martelo. */
  private readonly amassado = { value: new Vector4() };

  /** Chamar com o guerreiro ainda na postura original. */
  constructor(raiz: Object3D, cor: Cor, private readonly peito: Vector3) {
    raiz.updateMatrixWorld(true);
    raiz.traverse((o) => {
      if (!(o instanceof Mesh) || !(o.material instanceof MeshStandardMaterial)) return;
      const material = o.material.clone();
      // `clone` não leva o que foi somado ao shader.
      material.onBeforeCompile = o.material.onBeforeCompile;
      acabar(material, matrizDoCorpo(o, raiz.matrixWorld), cor, this.feridas, this.amassado, this.talho);
      o.material = material;
    });
  }

  /** `onde` é o ponto do golpe em metros, com o corpo ereto na postura original; sem ele, fica no peito. */
  abrir(tamanho: number, onde = this.peito): void {
    // Cada golpe ocupa um lugar; sem lugar livre, o novo substitui o menor.
    const vagas = this.feridas.value;
    const vaga = vagas.find((f) => f.w && Math.hypot(f.x - onde.x, f.y - onde.y, f.z - onde.z) < 0.1) ?? vagas.reduce((a, b) => (b.w < a.w ? b : a));
    vaga.set(onde.x, onde.y, onde.z, Math.max(tamanho, vaga.x === onde.x ? vaga.w : 0));
  }

  /** O metal afunda onde a arma pesada bateu. */
  amassar(onde: Vector3): void {
    this.amassado.value.set(onde.x, onde.y, onde.z, 0.05);
  }

  /** Fenda no metal e no pano, na postura original. */
  rasgar(centro: Vector3, ponta: Vector3, fora: Vector3, largura: number): void {
    const [a, b, c] = this.talho.value as [Vector4, Vector4, Vector4];
    const ao = ponta.clone().sub(centro);
    const lado = fora.clone().sub(centro);
    lado.addScaledVector(ao, -lado.dot(ao) / ao.lengthSq()).normalize();
    a.set(centro.x, centro.y, centro.z, ao.length());
    ao.normalize();
    b.set(ao.x, ao.y, ao.z, largura);
    c.set(lado.x, lado.y, lado.z, 0);
  }

  limpar(): void {
    this.talho.value[0]!.w = 0;
    this.amassado.value.w = 0;
    for (const f of this.feridas.value) f.w = 0;
  }
}

/** Junta as partes de um objeto montado por material: dezenas de desenhos viram três ou quatro. */
export function fundir(grupo: Object3D): Group {
  grupo.updateMatrixWorld(true);
  const paraGrupo = grupo.matrixWorld.clone().invert();
  const porMaterial = new Map<MeshStandardMaterial, BufferGeometry[]>();
  grupo.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    const original = (o.geometry as BufferGeometry).index ? (o.geometry as BufferGeometry).toNonIndexed() : (o.geometry as BufferGeometry).clone();
    const g = new BufferGeometry();
    for (const nome of ['position', 'normal', 'uv']) g.setAttribute(nome, original.getAttribute(nome));
    g.applyMatrix4(paraGrupo.clone().multiply(o.matrixWorld));
    const material = o.material as MeshStandardMaterial;
    porMaterial.set(material, [...(porMaterial.get(material) ?? []), g]);
  });
  const junto = new Group();
  junto.position.copy(grupo.position);
  junto.quaternion.copy(grupo.quaternion);
  junto.scale.copy(grupo.scale);
  for (const [material, partes] of porMaterial) junto.add(new Mesh(mergeGeometries(partes), material));
  return junto;
}
