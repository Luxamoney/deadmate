import { Euler, Group, MathUtils, Matrix4, Mesh, type MeshStandardMaterial, type Object3D, Quaternion, Vector3 } from 'three';
import { clone } from 'three/addons/utils/SkeletonUtils.js';
import { fundir } from './acabamento';
import { contorno } from './contorno';
import { dobrar } from './membro';
import type { V3 } from './pose';

export const v = (p: V3) => new Vector3(p[0], p[1], p[2]);

/** Graus: inclinar para a frente, girar para a esquerda, tombar para a direita. */
export const giro = (g: V3) =>
  new Quaternion().setFromEuler(
    new Euler(MathUtils.degToRad(g[0]), MathUtils.degToRad(g[1]), MathUtils.degToRad(g[2]), 'YXZ'),
  );

/** Rotação que leva os eixos padrão para um eixo principal e um secundário aproximado. */
export function base(principal: Vector3, secundario: Vector3): Quaternion {
  const x = principal.clone().normalize();
  const z = new Vector3().crossVectors(x, secundario);
  if (z.lengthSq() < 1e-8) z.crossVectors(x, new Vector3(x.y, x.z, x.x + 0.5));
  z.normalize();
  return new Quaternion().setFromRotationMatrix(new Matrix4().makeBasis(x, new Vector3().crossVectors(z, x), z));
}

export const entre = (de: Quaternion, para: Quaternion) => para.clone().multiply(de.clone().invert());

interface Osso {
  no: Object3D;
  /** Rotação e posição originais, no espaço do boneco. */
  giro: Quaternion;
  lugar: Vector3;
  /** Alguns arquivos medem os ossos em centímetros. */
  escala: number;
}

/** O que o palco precisa saber de quem luta. */
export interface Lutador {
  readonly raiz: Group;
  /** Tamanho em relação a um cavaleiro comum. */
  readonly porte: number;
  /** Ponto da arma no mundo: 0 é a mão, 1 é a ponta. */
  pontoDaArma(fracao: number): Vector3;
  /** Pontos, no mundo, que envolvem o corpo, a roupa e as armas. */
  corpo(): Vector3[];
  /** Enterra a cabeça nos ombros, de 0 a 1. */
  afundar(quanto: number): void;
  /** Onde o golpe final acerta. */
  peito(): Vector3;
  /** Onde este lutador apara os golpes. */
  defesa(): Vector3;
  /** O mesmo que `pontoDaArma`, para quem luta com uma arma em cada mão. */
  pontoDaOutraArma?(fracao: number): Vector3;
}

/** Um lugar do tronco que acompanha o corpo. */
export interface Marca {
  /** O mesmo lugar na postura original. */
  emPe: Vector3;
  agora(): Vector3;
}

/** Modelo com ossos, posado por rotações medidas a partir da postura original do arquivo. */
export class Boneco {
  readonly raiz = new Group();
  /** O corpo dentro da raiz. O palco move a raiz; quem dá cambalhotas gira o eixo. */
  protected readonly eixo = new Group();
  private readonly ossos = new Map<string, Osso>();
  private cabecaInteira: { lugar: Vector3; escala: Vector3 } | null = null;

  constructor(molde: Object3D, vestir: (material: MeshStandardMaterial) => void) {
    const corpo = clone(molde);
    this.raiz.add(this.eixo);
    this.eixo.add(corpo);
    this.raiz.updateMatrixWorld(true);
    let temMalha = false;
    corpo.traverse((o) => {
      if (o instanceof Mesh) {
        temMalha = true;
        const material = (o.material as MeshStandardMaterial).clone();
        vestir(material);
        o.material = material;
        o.castShadow = true;
        o.receiveShadow = true;
        o.frustumCulled = false;
      }
      this.ossos.set(o.name, {
        no: o,
        giro: o.getWorldQuaternion(new Quaternion()),
        lugar: o.getWorldPosition(new Vector3()),
        escala: o.getWorldScale(new Vector3()).x,
      });
    });
    if (!temMalha) throw new Error('Boneco sem malha');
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

  /** Pontos, no mundo, que envolvem o corpo, a roupa e as armas. */
  corpo(): Vector3[] {
    return contorno(this.raiz);
  }

  /** Achata a cabeça e a enterra nos ombros. `quanto` vai de 0 a 1, e com 0 ela volta ao normal. */
  afundar(quanto: number): void {
    if (!quanto && !this.cabecaInteira) return;
    const { no } = this.cabeca();
    this.cabecaInteira ??= { lugar: no.position.clone(), escala: no.scale.clone() };
    no.position.copy(this.cabecaInteira.lugar).multiplyScalar(1 - 0.95 * quanto);
    no.scale.copy(this.cabecaInteira.escala).multiplyScalar(1 - 0.06 * quanto);
    no.updateWorldMatrix(false, true);
  }

  private cabeca(): Osso {
    return this.ossos.get('elmo') ?? this.osso('head');
  }

  /** O meio do elmo. */
  lugarDaCabeca(): Vector3 {
    const { no } = this.cabeca();
    const pai = no.parent!.getWorldPosition(new Vector3());
    const base = no.getWorldPosition(new Vector3());
    return base.clone().addScaledVector(base.clone().sub(pai).normalize(), 0.08);
  }

  /** Prende um lugar do mundo ao tronco. */
  marcar(lugar: Vector3): Marca {
    const nome = this.ossos.has('tronco') ? 'tronco' : 'spine_03';
    const o = this.osso(nome);
    const local = o.no.worldToLocal(lugar.clone());
    return {
      emPe: local.clone().multiplyScalar(o.escala).applyQuaternion(o.giro).add(o.lugar),
      agora: () => o.no.localToWorld(local.clone()),
    };
  }

  lugarDoOsso(nome: string): Vector3 {
    return this.osso(nome).no.getWorldPosition(new Vector3());
  }

  protected osso(nome: string): Osso {
    const o = this.ossos.get(nome);
    if (!o) throw new Error(`Boneco sem o osso ${nome}`);
    return o;
  }

  /** Onde está agora, no mundo, um ponto que na postura original acompanhava o osso. */
  protected preso(nome: string, pontoOriginal: Vector3): Vector3 {
    const o = this.osso(nome);
    const local = pontoOriginal.clone().sub(o.lugar).applyQuaternion(o.giro.clone().invert()).divideScalar(o.escala);
    return o.no.localToWorld(local);
  }

  /**
   * Gira a junta só o bastante para a parte presa a ela encostar no piso em vez de atravessá-lo.
   * Os pontos são medidos no espaço do osso.
   */
  protected pousar(nome: string, pontos: readonly Vector3[]): void {
    const { no } = this.osso(nome);
    const piso = this.raiz.getWorldPosition(new Vector3()).y;
    // Ao subir um lado, outro ponto pode virar o mais baixo.
    for (let vez = 0; vez < 3; vez++) {
      const junta = no.getWorldPosition(new Vector3());
      const altura = junta.y - piso;
      let braco: Vector3 | undefined;
      for (const p of pontos) {
        const q = no.localToWorld(p.clone()).sub(junta);
        if (q.y < (braco?.y ?? -altura - 0.002)) braco = q;
      }
      if (!braco || altura <= 0) return;
      const deitado = Math.hypot(braco.x, braco.z);
      if (deitado < 1e-4) return;
      const angulo = Math.asin(altura / braco.length()) - Math.atan2(-braco.y, deitado);
      const subir = new Quaternion().setFromAxisAngle(new Vector3(braco.z, 0, -braco.x).divideScalar(deitado), angulo);
      const mundo = no.getWorldQuaternion(new Quaternion()).premultiply(subir);
      no.quaternion.copy(no.parent!.getWorldQuaternion(new Quaternion()).invert().multiply(mundo));
      no.updateWorldMatrix(false, true);
    }
  }

  /** Aplica uma rotação, no espaço do boneco, sobre a postura original do osso. */
  protected girar(nome: string, rotacao: Quaternion): void {
    const { no, giro: original } = this.osso(nome);
    const mundo = this.eixo.getWorldQuaternion(new Quaternion()).multiply(rotacao).multiply(original);
    no.quaternion.copy(no.parent!.getWorldQuaternion(new Quaternion()).invert().multiply(mundo));
    no.updateWorldMatrix(false, false);
  }

  protected mover({ no }: Osso, lugar: Vector3): void {
    no.position.copy(no.parent!.worldToLocal(this.eixo.localToWorld(lugar)));
    no.updateWorldMatrix(false, false);
  }

  /** `dobraOriginal` diz para onde a junta aponta no arquivo, quando o membro vem quase esticado. */
  protected membro(a: string, b: string, c: string, alvo: Vector3, ladoDaDobra: Vector3, dobraOriginal?: Vector3): void {
    const [oa, ob, oc] = [this.osso(a), this.osso(b), this.osso(c)];
    const ab = ob.lugar.clone().sub(oa.lugar);
    const bc = oc.lugar.clone().sub(ob.lugar);
    const normal = dobraOriginal ? dobraOriginal.clone().cross(ab.clone().add(bc)) : new Vector3().crossVectors(ab, bc);

    // O pai já foi posado, mas um osso do meio, como a clavícula, ainda não foi atualizado.
    oa.no.updateWorldMatrix(true, false);
    const inicio = this.eixo.worldToLocal(oa.no.getWorldPosition(new Vector3()));
    const { meio, ponta } = dobrar(inicio, alvo, ladoDaDobra, ab.length(), bc.length());
    const novoAb = meio.clone().sub(inicio);
    const novoBc = ponta.sub(meio);
    const novaNormal = new Vector3().crossVectors(novoAb, novoBc);
    this.girar(a, entre(base(ab, normal), base(novoAb, novaNormal)));
    this.girar(b, entre(base(bc, normal), base(novoBc, novaNormal)));
  }
}
