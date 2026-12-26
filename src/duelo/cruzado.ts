import { Color, MathUtils, type MeshStandardMaterial, type Object3D, Quaternion, Vector3 } from 'three';
import type { Cor } from '../regras/regras';
import { PANO } from './acabamento';
import { base, Boneco, entre, giro, type Lutador, v } from './boneco';
import { elmoDoCruzado } from './elmo';
import type { PoseMontada, V3 } from './pose';
import { TECIDO } from './trajes';

/** Medidas no arquivo do cruzado, em metros, na postura original. */
const MAO = new Vector3(-0.54, 1.58, -0.216);
const CABO = new Vector3(-0.07, -0.515, 0.505).normalize();
const FIO = new Vector3(0, 0.7, 0.7);
const ATE_A_LAMINA = 1.15;
const BASE_DO_ELMO = new Vector3(0.006, 2.41, -0.058);

const X = new Vector3(1, 0, 0);
const volta = (ciclos: number) => ciclos * Math.PI * 2;
/** Rotação para a frente, em graus: positivo leva a pata para trás. */
const balanco = (graus: number) => new Quaternion().setFromAxisAngle(X, MathUtils.degToRad(graus));

/** O manto branco passa para a cor do exército; aço claro de um lado, enegrecido do outro. */
function vestir(material: MeshStandardMaterial, cor: Cor): void {
  const exercito = { value: new Color(TECIDO[cor]) };
  const brilho = { value: cor === 'brancas' ? 2.1 : 1.15 };
  const aco = { value: new Color(cor === 'brancas' ? '#d5d3cf' : '#8a8593') };
  material.userData[PANO] = 'manto';
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { exercito, brilho, aco });
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform vec3 exercito;\nuniform float brilho;\nuniform vec3 aco;')
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float claro = max(diffuseColor.r, max(diffuseColor.g, diffuseColor.b));
        float cinza = 1.0 - (claro - min(diffuseColor.r, min(diffuseColor.g, diffuseColor.b))) / max(claro, 0.01);
        float ferro = texture2D(metalnessMap, vMetalnessMapUv).b;
        float manto = smoothstep(0.16, 0.34, claro) * smoothstep(0.5, 0.72, cinza) * (1.0 - smoothstep(0.2, 0.5, ferro));
        diffuseColor.rgb = mix(mix(min(diffuseColor.rgb * brilho, vec3(0.8)), diffuseColor.rgb * mix(aco, vec3(1.0), smoothstep(0.7, 0.45, cinza)), ferro), exercito * (0.25 + claro * 1.5), manto);`,
      );
  };
}

/** Cavaleiro montado, com machado. */
export class Cruzado extends Boneco implements Lutador {
  readonly porte = 1;

  constructor(molde: Object3D, cor: Cor) {
    super(molde, (m) => vestir(m, cor));
    const elmo = elmoDoCruzado(cor);
    elmo.position.copy(BASE_DO_ELMO);
    // Quem monta olha um pouco para baixo, como no arquivo.
    elmo.rotation.x = 0.12;
    this.prender('elmo', elmo);
  }

  /** Chamar depois de posicionar `raiz`. */
  posar(p: PoseMontada): void {
    this.eixo.updateWorldMatrix(true, false);
    const [ciclos, forca] = p.galope;
    const salto = Math.sin(volta(ciclos) + 0.6);
    const tomba = giro([0, p.corpo[1], 0]).multiply(giro([0, 0, p.corpo[2]]));
    const corpo = tomba.clone().multiply(balanco(p.corpo[0] + forca * 6 * Math.sin(volta(ciclos) - 0.9)));
    const quadril = this.osso('corpo');
    this.girar('corpo', corpo);
    this.mover(quadril, quadril.lugar.clone().add(v(p.raiz)).add(new Vector3(0, forca * 0.09 * salto, 0)));

    const pescoco = corpo.clone().multiply(giro(p.pescoco)).multiply(balanco(forca * -8 * salto));
    this.girar('pescoco', pescoco);
    this.girar('cabeca', pescoco.clone().multiply(giro(p.cabeca)));
    const rabo = corpo.clone().multiply(balanco(p.rabo[0] + forca * (38 + 10 * salto)));
    this.girar('rabo_1', rabo);
    this.girar('rabo_2', rabo.clone().multiply(balanco(p.rabo[1] + forca * (12 - 14 * salto))));

    // As patas usam ângulos em relação ao chão: o cavalo empina sem que elas saiam do lugar.
    const pata = (nomes: string[], angulos: number[]) =>
      nomes.forEach((nome, i) => this.girar(nome, tomba.clone().multiply(balanco(angulos[i]!))));
    for (const [lado, sinal, atraso] of [['e', 1, 0], ['d', -1, 0.12]] as const) {
      const f = volta(ciclos + 0.5 + atraso);
      const [a, b, diferenca] = p.maos;
      const levanta = Math.max(0, -Math.sin(f)) * forca;
      const coxa = a + sinal * diferenca - Math.cos(f) * 38 * forca;
      const canela = coxa + b + levanta * 85;
      pata([`frente_${lado}_1`, `frente_${lado}_2`, `frente_${lado}_3`], [coxa, canela, canela + levanta * 30 + b * 0.35]);

      const t = volta(ciclos + atraso);
      const [c, d, outra] = p.pernas;
      const recolhe = Math.max(0, -Math.sin(t)) * forca;
      const anca = c + sinal * outra - Math.cos(t) * 32 * forca;
      pata(
        [`tras_${lado}_1`, `tras_${lado}_2`, `tras_${lado}_3`, `tras_${lado}_4`],
        [anca - recolhe * 18, anca + d + recolhe * 46, anca - d * 0.6 + recolhe * 14, anca - d * 0.4 + recolhe * 55],
      );
    }

    const tronco = corpo.clone().multiply(giro(p.tronco));
    this.girar('tronco', tronco);
    this.girar('elmo', tronco.clone().multiply(giro(p.elmo)));

    // A mão e o machado acompanham o tronco, como se quem monta estivesse sempre ereto.
    const cintura = this.osso('tronco');
    const alvo = this.raiz.worldToLocal(cintura.no.getWorldPosition(new Vector3())).add(v(p.mao).sub(cintura.lugar).applyQuaternion(tronco));
    this.membro('braco', 'antebraco', 'machado', alvo, new Vector3(-0.8, -0.5, -0.45).applyQuaternion(tronco));
    const direcao = (d: V3) => v(d).applyQuaternion(tronco);
    this.girar('machado', entre(base(CABO, FIO), base(direcao(p.machado), direcao(p.fio))));
  }

  pontoDaArma(fracao: number): Vector3 {
    return this.preso('machado', MAO.clone().addScaledVector(CABO, ATE_A_LAMINA * fracao));
  }

  peito(): Vector3 {
    return this.preso('tronco', new Vector3(0, 2.0, 0.02));
  }

  defesa(): Vector3 {
    return this.pontoDaArma(0.35);
  }
}
