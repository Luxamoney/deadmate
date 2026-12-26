import { Color, MathUtils, type MeshStandardMaterial, type Object3D, Quaternion, Vector2, Vector3 } from 'three';
import { PANO } from './acabamento';
import { base, Boneco, entre, giro, type Lutador, v } from './boneco';
import type { PoseGirante, V3 } from './pose';
import { type Perna, Saia } from './saia';
import { PecaSolta, type Solta } from './solta';

export type Lado = 'l' | 'r';
export const LADOS = ['l', 'r'] as const;
/** Em volta deste ponto o corpo inteiro gira nos rodopios e saltos. */
const CENTRO_DO_GIRO = new Vector3(0, 1.05, 0);
const JOELHO = new Vector3(0, 0, 1);

export interface Tons {
  vestido: string;
  manto: string;
  veu?: string;
  /** Multiplica o que não é pano. */
  metal?: string;
  /** Quanto da cor do metal do corpo se perde, de 0 a 1: ouro vira aço. */
  semCor?: number;
  joia: string;
  gravura: string;
}

export interface Feitio {
  /** Material do corpo, com os panos em cores-marca. */
  corpo: string;
  tons: Tons;
  /** Tornozelo de cada lado com o corpo ereto. */
  tornozelo: Record<Lado, Vector3>;
}

/** Nos modelos, um pano vem em verde, outro em azul e o véu em magenta, só com luz e dobras. Aqui ganham a cor do exército. */
function vestir(material: MeshStandardMaterial, { corpo, tons }: Feitio, piso: { value: Vector2 }, laminas: MeshStandardMaterial[]): void {
  const nome = material.name.split('.')[0];
  const metal = new Color(tons.metal ?? '#ffffff');
  // Os panos do rei dividem o nome do corpo, com um número no fim, e guardam os bordados de ouro.
  const semCor = material.name === corpo ? (tons.semCor ?? 0) : 0;
  if (nome === 'aco') {
    // A gravura da lâmina se acende na cor do exército.
    material.emissive = new Color(tons.gravura);
    laminas.push(material);
  }
    if (nome === 'joia') {
    material.color = new Color(tons.joia);
    material.emissive = new Color(tons.joia).multiplyScalar(0.25);
  }
  if (nome !== corpo) return;
  material.userData[PANO] = 'tecido';
  // A sombra das dobras vem no vermelho da textura de materiais.
  if (!material.aoMap) material.aoMap = material.roughnessMap;
  // Os panos dos modelos são escuros: o tom é clareado para chegar à cor escolhida.
  const tinta = (cor = '#ffffff') => ({ value: new Color(cor).multiplyScalar(1.5) });
  const uniformes = { vestido: tinta(tons.vestido), manto: tinta(tons.manto), veu: tinta(tons.veu), metal: { value: semCor ? metal : new Color('#ffffff') }, semCor: { value: semCor } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniformes, { piso });
    // A barra se deita no chão em vez de atravessá-lo.
    shader.vertexShader = shader.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 piso;').replace(
      '#include <project_vertex>',
      `vec4 noMundo = modelMatrix * vec4(transformed, 1.0);
      float acima = (noMundo.y - piso.x) / piso.y;
      // O pouco que resta da inclinação mantém a ordem das dobras.
      if (acima < 4.0) {
        noMundo.y = piso.x + piso.y * (0.8 - 0.8 * smoothstep(-1.0, 4.0, acima) + 0.05 * clamp(acima, -14.0, 0.0) + log(1.0 + exp(max(acima, -20.0))));
        transformed = (inverse(modelMatrix) * noMundo).xyz;
      }
      #include <project_vertex>`,
    );
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 vestido;\nuniform vec3 manto;\nuniform vec3 veu;\nuniform vec3 metal;\nuniform float semCor;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        vec3 cru = diffuseColor.rgb;
        vec3 marca = vec3(max(0.0, cru.g - cru.r), max(0.0, cru.b - cru.r), max(0.0, min(cru.r, cru.b) - cru.g));
        float soma = marca.x + marca.y + marca.z;
        float claro = max(cru.r, max(cru.g, cru.b));
        float tecido = smoothstep(0.25, 0.6, soma / max(claro, 0.004));
        vec3 tinta = (vestido * marca.x + manto * marca.y + veu * marca.z) / max(soma, 0.0001);
        // Ao virar aço, a armadura guarda os frisos, que nela ficam de ouro.
        float friso = (1.0 - smoothstep(0.42, 0.68, (claro - min(cru.r, min(cru.g, cru.b))) / max(claro, 0.004))) * smoothstep(0.25, 0.45, claro);
        vec3 nu = mix(cru * metal, mix(vec3(dot(cru, vec3(0.3, 0.6, 0.1))) * metal, claro * vec3(0.95, 0.62, 0.26), friso), semCor);
        diffuseColor.rgb = mix(nu, tinta * claro, tecido);`,
      )
      // Pano grosso brilha menos que o mármore do original.
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor = mix(roughnessFactor, min(1.0, roughnessFactor * 1.3 + 0.12), tecido);');
  };
}

export interface Panos {
  nomes: string[];
  ancora: string;
  direcoes: Vector3[][];
  saia: Saia;
}

/** Rainha e rei: mesmos ossos, panos que balançam, coroa e armas que podem se soltar. */
export abstract class Nobre extends Boneco implements Lutador {
  abstract readonly porte: number;
  /** Chamado quando a coroa ou uma espada solta bate no chão. */
  aoTocarOChao: (oque: Solta['oque'], lugar: Vector3) => void = () => undefined;
  protected readonly armas: Record<Lado, { cabo: Vector3; lamina: Vector3; face: Vector3 }>;
  protected readonly pecas: Partial<Record<Solta['oque'], PecaSolta>> = {};
  private readonly tornozelo: Feitio['tornozelo'];
  private readonly laminas: readonly MeshStandardMaterial[];
  /** Altura do chão no mundo e espessura do pano deitado nele. */
  private readonly piso: { value: Vector2 };

  constructor(molde: Object3D, feitio: Feitio) {
    const piso = { value: new Vector2(0, 0.01) };
    const laminas: MeshStandardMaterial[] = [];
    super(molde, (m) => vestir(m, feitio, piso, laminas));
    this.piso = piso;
    this.laminas = laminas;
    this.tornozelo = feitio.tornozelo;
    const arma = (lado: Lado) => {
      const { giro: q, lugar } = this.osso(`arma_${lado}`);
      return { cabo: lugar, lamina: new Vector3(0, 1, 0).applyQuaternion(q), face: new Vector3(1, 0, 0).applyQuaternion(q) };
    };
    this.armas = { l: arma('l'), r: arma('r') };
  }

  /** Chamar depois de posicionar `raiz`. `t` é o tempo do duelo, para o balanço dos panos. */
  protected posarCorpo(p: PoseGirante, t: number, soltas: readonly Solta[]): void {
    // Rodopios e cambalhotas giram o corpo todo; o resto da pose é dito como se ele estivesse de pé.
    const volta = giro(p.rodar);
    this.eixo.quaternion.copy(volta);
    this.eixo.position.copy(CENTRO_DO_GIRO).sub(CENTRO_DO_GIRO.clone().applyQuaternion(volta)).add(v(p.raiz));
    this.eixo.updateWorldMatrix(true, false);

    const bacia = giro(p.bacia);
    const pelve = this.osso('pelvis');
    this.girar('pelvis', bacia);
    this.mover(pelve, pelve.lugar.clone().add(v(p.quadril)));

    // O giro do tronco se divide pelas vértebras.
    const terco = new Quaternion().slerp(giro(p.tronco), 1 / 3);
    const tronco = bacia.clone();
    for (const nome of ['spine_01', 'spine_02', 'spine_03']) this.girar(nome, tronco.multiply(terco));
    this.girar('neck_01', tronco.clone().multiply(new Quaternion().slerp(giro(p.cabeca), 0.45)));
    this.girar('head', tronco.clone().multiply(giro(p.cabeca)));

    const perna = (lado: Lado, deslocamento: V3, g: V3) => {
      const giroDoPe = giro(g);
      const frente = new Vector3(lado === 'l' ? 0.18 : -0.18, 0, 1).applyQuaternion(
        new Quaternion().slerp(giroDoPe, 0.6).multiply(new Quaternion().slerp(bacia, 0.3)),
      );
      this.membro(`thigh_${lado}`, `calf_${lado}`, `foot_${lado}`, this.tornozelo[lado].clone().add(v(deslocamento)), frente, JOELHO);
      this.girar(`foot_${lado}`, this.pisar(lado, giroDoPe));
    };
    perna('l', p.peE, p.giroPeE);
    perna('r', p.peD, p.giroPeD);

    this.bracos(tronco);
    this.balancar(t, bacia, tronco, volta);
    this.piso.value.set(this.raiz.getWorldPosition(new Vector3()).y, 0.01 * this.raiz.getWorldScale(new Vector3()).y);
    for (const oque of ['coroa', 'direita', 'esquerda'] as const) {
      const toque = this.pecas[oque]?.seguir(t, this.raiz, soltas.find((s) => s.oque === oque));
      if (toque) this.aoTocarOChao(oque, toque);
    }
  }

  protected abstract bracos(tronco: Quaternion): void;
  protected abstract balancar(t: number, bacia: Quaternion, tronco: Quaternion, volta: Quaternion): void;

  protected pisar(_lado: Lado, giroDoPe: Quaternion): Quaternion {
    return giroDoPe;
  }

  /** Brilho das gravuras das lâminas, que muda aos poucos. */
  acender(forca: number, dt: number): void {
    for (const m of this.laminas) m.emissiveIntensity = MathUtils.damp(m.emissiveIntensity, forca, 14, dt);
  }

  protected braco(lado: Lado, mao: V3, lamina: V3, face: V3, tronco: Quaternion): void {
    const arma = this.armas[lado];
    this.membro(`upperarm_${lado}`, `lowerarm_${lado}`, `hand_${lado}`, v(mao), this.cotovelo(lado, tronco));
    this.empunhar(lado, entre(base(arma.lamina, arma.face), base(v(lamina), v(face))));
  }

  protected cotovelo(lado: Lado, tronco: Quaternion): Vector3 {
    return new Vector3(lado === 'l' ? 0.75 : -0.75, -0.8, -0.35).applyQuaternion(tronco);
  }

  protected empunhar(lado: Lado, punho: Quaternion): void {
    const [b, c] = [`lowerarm_${lado}`, `hand_${lado}`];
    this.torcer(b, this.osso(c).lugar.clone().sub(this.osso(b).lugar).normalize(), punho);
    this.girar(c, punho);
  }

  /** O antebraço acompanha metade da torção do punho, para o pulso não afinar. */
  private torcer(nome: string, eixo: Vector3, punho: Quaternion): void {
    const { no, giro: original } = this.osso(nome);
    const agora = this.eixo.getWorldQuaternion(new Quaternion()).invert().multiply(no.getWorldQuaternion(new Quaternion())).multiply(original.clone().invert());
    const falta = agora.clone().invert().multiply(punho);
    const ao = eixo.x * falta.x + eixo.y * falta.y + eixo.z * falta.z;
    const angulo = 2 * Math.atan2(ao, falta.w);
    const curto = Math.atan2(Math.sin(angulo), Math.cos(angulo));
    this.girar(nome, agora.multiply(new Quaternion().setFromAxisAngle(eixo, curto / 2)));
  }

  /** Correntes de três ossos presas a `ancora`. `ponta` é o comprimento do último osso. */
  protected pendurar(nomes: string[], ancora: string, ponta: number, foras?: Vector3[], solto = false): Panos {
    const topo = this.osso(ancora).lugar;
    const correntes = nomes.map((nome) => {
      const nos = [1, 2, 3].map((i) => this.osso(`${nome}_${i}`).lugar.clone().sub(topo));
      return [...nos, nos[2]!.clone().add(new Vector3(0, ponta, 0).applyQuaternion(this.osso(`${nome}_3`).giro))];
    });
    return { nomes, ancora, saia: new Saia(correntes, foras, solto), direcoes: correntes.map((c) => c.slice(1).map((p, i) => p.clone().sub(c[i]!).normalize())) };
  }

  protected aqui(osso: string): Vector3 {
    return this.raiz.worldToLocal(this.lugarDoOsso(osso));
  }

  protected pernas(coxa: number, canela: number): Perna[] {
    return LADOS.flatMap((l) => {
      const [quadril, joelho, pe] = [this.aqui(`thigh_${l}`), this.aqui(`calf_${l}`), this.aqui(`foot_${l}`)];
      return [{ de: quadril, ate: joelho, raio: coxa }, { de: joelho, ate: pe, raio: canela }];
    });
  }

  /** `giroDaAncora` é o do osso que segura os panos, já com a volta do corpo inteiro. */
  protected ondular(panos: Panos, t: number, giroDaAncora: Quaternion, volta: Quaternion, obstaculos: Perna[]): void {
    const daRaiz = volta.clone().invert();
    panos.saia.acompanhar(t, giroDaAncora, this.aqui(panos.ancora), obstaculos).forEach((corrente, k) =>
      corrente.forEach((direcao, i) => {
        const original = panos.direcoes[k]![i]!.clone().applyQuaternion(giroDaAncora);
        const rotacao = new Quaternion().setFromUnitVectors(original, direcao).multiply(giroDaAncora);
        this.girar(`${panos.nomes[k]}_${i + 1}`, daRaiz.clone().multiply(rotacao));
      }),
    );
  }

  protected naLamina(lado: Lado, metros: number): Vector3 {
    const { cabo, lamina } = this.armas[lado];
    return this.preso(`hand_${lado}`, cabo.clone().addScaledVector(lamina, metros));
  }

  abstract pontoDaArma(fracao: number): Vector3;
  pontoDaOutraArma?(fracao: number): Vector3;
  abstract defesa(): Vector3;

  peito(): Vector3 {
    return this.lugarDoOsso('spine_03');
  }
}
