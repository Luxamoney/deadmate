import { MathUtils, Quaternion, Vector3 } from 'three';

const ACIMA = new Vector3(0, 1, 0);
/** Altura mínima da barra, para o pano pousar no chão sem atravessá-lo. */
const CHAO = 0.035;
/** Quanto cada parte volta à forma original a cada passo: a barra é a mais solta. */
const FIRMEZA = [0.34, 0.17, 0.11];
const EMBALO = 0.9;
const PESO = 3.2;
const PASSO = 1 / 60;

export interface Perna {
  de: Vector3;
  ate: Vector3;
  raio: number;
}

interface Corrente {
  /** Do quadril à barra, na postura original, a partir do osso do quadril. */
  original: Vector3[];
  comprimento: number[];
  fora: Vector3;
  agora: Vector3[];
  antes: Vector3[];
}

/**
 * Panos longos em volta do quadril. Cada corrente de pontos cai com o peso, atrasa nos giros,
 * abre caminho para as pernas e se espalha quando encosta no chão.
 */
export class Saia {
  private readonly correntes: Corrente[];
  private ultimo = Infinity;
  private passoAnterior = PASSO;

  /**
   * `foras` diz para que lado cada pano se abre; sem ele, para longe do eixo.
   * Um pano `solto` perde a forma quando o corpo deita, e se espalha pelo chão.
   */
  constructor(originais: Vector3[][], foras?: Vector3[], private readonly solto = false) {
    this.correntes = originais.map((original, k) => ({
      original,
      comprimento: original.slice(1).map((p, i) => p.distanceTo(original[i]!)),
      fora: foras?.[k]?.clone().normalize() ?? original[2]!.clone().setY(0).normalize(),
      agora: original.map((p) => p.clone()),
      antes: original.map((p) => p.clone()),
    }));
  }

  /** `giro` e `lugar` são do quadril; `t` é o tempo do duelo. Devolve a direção de cada parte de cada pano. */
  acompanhar(t: number, giro: Quaternion, lugar: Vector3, pernas: Perna[]): Vector3[][] {
    const recomecar = t < this.ultimo || t - this.ultimo > 0.3;
    const passos = recomecar ? 40 : Math.min(6, Math.max(1, Math.round((t - this.ultimo) / PASSO)));
    const dt = recomecar ? PASSO : Math.min(PASSO * 1.5, (t - this.ultimo) / passos);
    this.ultimo = t;
    // Na câmera lenta o passo encurta, e o embalo guardado encurta junto.
    const freio = Math.min(2, dt / this.passoAnterior);
    this.passoAnterior = Math.max(dt, PASSO / 50);

    // De pé, o vestido cai reto mesmo com o quadril inclinado; deitado, acompanha o corpo.
    const alto = ACIMA.clone().applyQuaternion(giro);
    const reto = new Quaternion().setFromUnitVectors(alto, ACIMA);
    const forma = new Quaternion().slerp(reto, 0.8 * MathUtils.smoothstep(alto.y, 0.15, 0.8)).multiply(giro);

    const largado = this.solto ? 1 - MathUtils.smoothstep(alto.y, 0.2, 0.7) : 0;
    const peso = PESO * (1 + 2 * largado);

    for (const c of this.correntes) {
      const fora = c.fora.clone().applyQuaternion(giro);
      fora.y *= 1 - largado;
      const topo = c.original[0]!.clone().applyQuaternion(giro).add(lugar);
      const alvos = c.original.map((p) => p.clone().sub(c.original[0]!).applyQuaternion(forma).add(topo));
      if (recomecar) c.agora.forEach((p, i) => (p.copy(alvos[i]!), c.antes[i]!.copy(p)));
      const ritmo = dt / PASSO;
      for (let n = 0; n < passos; n++) {
        c.agora[0]!.copy(topo);
        for (let i = 1; i < c.agora.length; i++) {
          const p = c.agora[i]!;
          const embalo = p.clone().sub(c.antes[i]!).multiplyScalar(recomecar ? 0 : EMBALO ** ritmo * (n ? 1 : freio));
          c.antes[i]!.copy(p);
          p.add(embalo).lerp(alvos[i]!, 1 - (1 - FIRMEZA[i - 1]! * (1 - 0.95 * largado)) ** ritmo);
          p.y -= peso * dt * dt;
          for (let v = 0; v < 2; v++) {
            this.abrir(p, fora, pernas);
            const falta = CHAO - p.y;
            if (falta > 0) p.addScaledVector(fora, falta * 0.6).setY(CHAO);
            p.sub(c.agora[i - 1]!).setLength(c.comprimento[i - 1]!).add(c.agora[i - 1]!);
          }
        }
      }
    }
    return this.correntes.map(({ agora }) => agora.slice(1).map((p, i) => p.clone().sub(agora[i]!).normalize()));
  }

  /** A perna que vem para o lado do pano o empurra para fora. */
  private abrir(p: Vector3, fora: Vector3, pernas: Perna[]): void {
    for (const { de, ate, raio } of pernas) {
      const eixo = ate.clone().sub(de);
      const s = MathUtils.clamp(p.clone().sub(de).dot(eixo) / eixo.lengthSq(), 0, 1);
      const d = p.clone().sub(de).addScaledVector(eixo, -s);
      const para = d.dot(fora);
      const lateral = d.lengthSq() - para * para;
      const minimo = raio * raio - lateral;
      if (minimo > 0 && para < Math.sqrt(minimo)) p.addScaledVector(fora, Math.sqrt(minimo) - para);
    }
  }
}
