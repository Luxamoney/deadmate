import { Color, DoubleSide, FrontSide, MathUtils, Mesh, type MeshStandardMaterial, type Object3D, Quaternion, SkinnedMesh, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { fundir } from './acabamento';
import { base, Boneco, entre, giro, type Lutador, v } from './boneco';
import { contornoDoOsso } from './contorno';
import type { Pose, V3 } from './pose';
import { TECIDO, Traje } from './trajes';

/** Altura do cavaleiro no arquivo, em metros. */
export const ALTURA = 2.19;

/** Eixos medidos no arquivo do cavaleiro, na postura original. */
export const LAMINA = new Vector3(0.362, -0.169, 0.917);
export const FACE = new Vector3(0.793, -0.461, -0.398);
export const ESCUDO = new Vector3(0.883, 0.199, 0.425);
export const ESCUDO_ACIMA = new Vector3(-0.268, 0.957, 0.107);
/** Do osso da mão direita até o centro do punho fechado; na esquerda, x troca de sinal. */
export const PUNHO = new Vector3(-0.065, -0.101, 0.007);
/** Do punho até a ponta da espada. */
const COMPRIMENTO_DA_LAMINA = 1.26;

/** Aço claro de um lado, aço escurecido no fogo do outro. */
const ACO: Record<Cor, string> = { brancas: '#c9c6c1', pretas: '#7d7889' };

/** O esmalte vem em verde na textura e passa para a cor do exército. */
function tingir(material: MeshStandardMaterial, cor: Cor): void {
  // A armadura é fechada: desenhar o avesso só custava tempo. A sombra segue como era.
  material.side = FrontSide;
  material.shadowSide = DoubleSide;
  const uniformes = { exercito: { value: new Color(TECIDO[cor]) }, aco: { value: new Color(ACO[cor]) } };
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniformes);
    shader.fragmentShader = shader.fragmentShader.replace('#include <common>', '#include <common>\nuniform vec3 exercito;\nuniform vec3 aco;').replace(
      '#include <map_fragment>',
      `#include <map_fragment>
      float claro = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
      float esmalte = smoothstep(0.35, 0.75, (diffuseColor.g - max(diffuseColor.r, diffuseColor.b)) / max(claro, 0.01));
      // O latão escapa do escurecimento do aço.
      float latao = smoothstep(0.35, 0.6, (diffuseColor.r - diffuseColor.b) / max(claro, 0.01));
      diffuseColor.rgb = mix(diffuseColor.rgb * mix(aco, vec3(1.0), latao), exercito * (0.4 + claro * 4.5), esmalte);
      // Na emenda entre o esmalte e o latão, a mistura das duas cores não pode ficar verde.
      diffuseColor.g = mix(min(diffuseColor.g, max(diffuseColor.r * 0.6, diffuseColor.b)), diffuseColor.g, esmalte);`,
    );
  };
}

export class Guerreiro extends Boneco implements Lutador {
  readonly porte: number = 1;
  protected readonly traje: Traje;
  /** O que não pode atravessar o piso quando o guerreiro cai: o escudo e os pés. */
  private readonly apoios = new Map<string, Vector3[]>();

  constructor(molde: Object3D, cor: Cor) {
    super(molde, (material) => tingir(material, cor));
    for (const nome of ['pelvis', 'spine_03', 'head', 'hand_l', 'hand_r', 'foot_l', 'foot_r']) this.osso(nome);
    this.fecharMaos();
    this.traje = new Traje(cor);
    for (const [parte, osso] of [['frente', 'pelvis'], ['tras', 'pelvis'], ['penacho', 'head']] as const) {
      this.traje[parte].position.copy(this.traje.lugares[parte]);
      // `attach` mantém a peça onde está, agora seguindo o osso.
      this.osso(osso).no.attach(this.traje[parte]);
    }
    this.eixo.updateMatrixWorld(true);
    this.eixo.traverse((o) => {
      if (!(o instanceof SkinnedMesh)) return;
      for (const [junta, pontas] of [['hand_l', ['hand_l']], ['foot_l', ['foot_l', 'ball_l']], ['foot_r', ['foot_r', 'ball_r']]] as const) {
        const { no } = this.osso(junta);
        const pontos = pontas.flatMap((nome) => contornoDoOsso(o, this.osso(nome).no).map((p) => no.worldToLocal(this.osso(nome).no.localToWorld(p))));
        this.apoios.set(junta, [...(this.apoios.get(junta) ?? []), ...pontos]);
      }
    });
  }

  /** O modelo vem de mãos abertas. Fecha os dedos em volta do cabo e da alça. */
  private fecharMaos(): void {
    for (const [lado, sentido] of [['r', 1], ['l', -1]] as const) {
      const cabo = new Vector3(LAMINA.x * sentido, LAMINA.y, LAMINA.z).normalize();
      for (const dedo of ['index', 'middle', 'ring', 'pinky']) {
        for (const [i, graus] of [50, 115, 165].entries()) {
          const rotacao = new Quaternion().setFromAxisAngle(cabo, MathUtils.degToRad(graus * sentido));
          this.girar(`${dedo}_0${i + 1}_${lado}`, rotacao);
        }
      }
    }
  }

  /** Uma peça colocada na postura original passa a seguir o osso. */
  protected prender(osso: string, peca: Object3D): void {
    const junta = fundir(peca);
    junta.traverse((o) => {
      if (o instanceof Mesh) {
        o.castShadow = true;
        o.receiveShadow = true;
      }
    });
    this.eixo.add(junta);
    this.osso(osso).no.attach(junta);
  }

  /** Chamar depois de posicionar `raiz`. */
  posar(p: Pose): void {
    this.eixo.updateWorldMatrix(true, false);
    const avanco = v(p.raiz);

    const bacia = giro(p.bacia);
    const pelve = this.osso('pelvis');
    this.girar('pelvis', bacia);
    this.mover(pelve, pelve.lugar.clone().add(v(p.quadril)).add(avanco));

    // O giro do tronco se divide pelas vértebras.
    const terco = new Quaternion().slerp(giro(p.tronco), 1 / 3);
    const tronco = bacia.clone();
    for (const nome of ['spine_01', 'spine_02', 'spine_03']) this.girar(nome, tronco.multiply(terco));
    const pescoco = tronco.clone().multiply(new Quaternion().slerp(giro(p.cabeca), 0.4));
    this.girar('neck_01', pescoco);
    this.girar('head', tronco.clone().multiply(giro(p.cabeca)));

    const perna = (lado: 'l' | 'r', deslocamento: V3, g: V3) => {
      const pe = this.osso(`foot_${lado}`);
      const giroDoPe = giro(g);
      const frente = new Vector3(lado === 'l' ? 0.18 : -0.18, 0, 1).applyQuaternion(
        new Quaternion().slerp(giroDoPe, 0.6).multiply(new Quaternion().slerp(bacia, 0.3)),
      );
      this.membro(`thigh_${lado}`, `calf_${lado}`, `foot_${lado}`, pe.lugar.clone().add(v(deslocamento)).add(avanco), frente);
      this.girar(`foot_${lado}`, giroDoPe);
    };
    perna('l', p.peE, p.giroPeE);
    perna('r', p.peD, p.giroPeD);

    // O pano abre caminho para a coxa que avança.
    this.traje.frente.children[0]!.rotation.x = -0.12 - 0.75 * Math.max(0, p.peE[2], p.peD[2]) + p.quadril[2] * 0.4;
    this.traje.tras.children[0]!.rotation.x = 0.1 + 0.5 * Math.max(0, -p.peD[2], -p.peE[2]);

    this.membro('upperarm_r', 'lowerarm_r', 'hand_r', v(p.maoD).add(avanco), new Vector3(-0.75, -0.8, -0.35).applyQuaternion(tronco));
    this.girar('hand_r', entre(base(LAMINA, FACE), base(v(p.lamina), v(p.face))));
    this.bracoEsquerdo(p, tronco, avanco);
    for (const [junta, pontos] of this.apoios) this.pousar(junta, pontos);
  }

  protected bracoEsquerdo(p: Pose, tronco: Quaternion, avanco: Vector3): void {
    this.membro('upperarm_l', 'lowerarm_l', 'hand_l', v(p.maoE).add(avanco), new Vector3(0.75, -0.8, -0.35).applyQuaternion(tronco));
    this.girar('hand_l', entre(base(ESCUDO, ESCUDO_ACIMA), base(v(p.escudo), new Vector3(0, 1, 0.001))));
  }

  pontoDaArma(fracao: number): Vector3 {
    const ponto = this.osso('hand_r').lugar.clone().addScaledVector(LAMINA.clone().normalize(), COMPRIMENTO_DA_LAMINA * fracao);
    ponto.y -= 0.1;
    return this.preso('hand_r', ponto);
  }

  peito(): Vector3 {
    return this.lugarDoOsso('spine_03');
  }

  defesa(): Vector3 {
    const mao = this.osso('hand_l');
    return this.preso('hand_l', mao.lugar.clone().addScaledVector(ESCUDO, 0.12));
  }
}
