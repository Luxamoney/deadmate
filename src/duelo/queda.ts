import { Quaternion, Vector3 } from 'three';

const PASSO = 1 / 240;
const GRAVIDADE = 9.8;
const QUIQUE = 0.28;
const ATRITO = 0.55;

interface Instante {
  lugar: Vector3;
  giro: Quaternion;
}

export interface Partida {
  lugar: Vector3;
  /** Metros por segundo. */
  impulso: Vector3;
  /** Voltas em radianos por segundo, em torno de cada eixo. */
  rodopio: Vector3;
}

/**
 * Corpo rígido que cai sobre o piso (y = 0), bate, rola e se deita.
 * A queda inteira é calculada na saída, então qualquer instante pode ser lido direto e os dois aparelhos veem a mesma.
 */
export class Queda {
  private readonly instantes: Instante[] = [];
  /** Batidas no piso, em segundos desde a saída, com a força de cada uma. */
  readonly batidas: { em: number; forca: number }[] = [];

  constructor(apoios: readonly Vector3[], { lugar, impulso, rodopio }: Partida, duracao = 3) {
    const meia = apoios.reduce((m, p) => m.max(new Vector3(Math.abs(p.x), Math.abs(p.y), Math.abs(p.z))), new Vector3(0.01, 0.01, 0.01));
    // Inércia de uma caixa do mesmo tamanho, com massa 1.
    const inercia = new Vector3(meia.y ** 2 + meia.z ** 2, meia.x ** 2 + meia.z ** 2, meia.x ** 2 + meia.y ** 2).divideScalar(3);
    const onde = lugar.clone();
    const giro = new Quaternion();
    const v = impulso.clone();
    const w = rodopio.clone();
    /** Aplica a inércia inversa a um vetor do mundo. */
    const ceder = (x: Vector3) => x.applyQuaternion(giro.clone().invert()).divide(inercia).applyQuaternion(giro);
    let parado = false;
    let ultima = -1;
    for (let i = 0; i <= duracao / PASSO; i++) {
      if (i % 4 === 0) this.instantes.push({ lugar: onde.clone(), giro: giro.clone() });
      if (parado) continue;
      v.y -= GRAVIDADE * PASSO;
      const contatos = apoios.map((p) => p.clone().applyQuaternion(giro)).filter((r) => onde.y + r.y < 0.002);
      let maior = 0;
      for (let volta = 0; volta < 6; volta++) {
        for (const r of contatos) {
          const u = w.clone().cross(r).add(v);
          if (u.y >= 0) continue;
          if (!volta) maior = Math.max(maior, -u.y);
          const impulsoEm = (d: Vector3, alvo: number) => {
            const braco = ceder(r.clone().cross(d)).cross(r).dot(d);
            return alvo / (1 + braco);
          };
          const cima = new Vector3(0, 1, 0);
          const jn = impulsoEm(cima, -u.y * (1 + (volta || -u.y < 0.5 ? 0 : QUIQUE)));
          const j = cima.multiplyScalar(jn);
          const raspa = u.clone().setY(0);
          const rapidez = raspa.length();
          if (rapidez > 1e-4) {
            raspa.divideScalar(-rapidez);
            j.addScaledVector(raspa, Math.min(ATRITO * jn, impulsoEm(raspa, rapidez)));
          }
          v.add(j);
          w.add(ceder(r.clone().cross(j)));
        }
      }
      if (maior > 0.7 && i * PASSO - ultima > 0.12) {
        ultima = i * PASSO;
        this.batidas.push({ em: ultima, forca: maior });
      }
      if (contatos.length) {
        // Rolar gasta energia; sem isso um elmo redondo não para.
        w.multiplyScalar(Math.exp(-2.6 * PASSO));
        v.multiplyScalar(Math.exp(-0.7 * PASSO));
        const fundo = Math.min(...contatos.map((r) => onde.y + r.y));
        if (fundo < 0) onde.y -= fundo * 0.4;
        if (contatos.length > 2 && v.lengthSq() < 0.0025 && w.lengthSq() < 0.04) parado = true;
      }
      onde.addScaledVector(v, PASSO);
      const angulo = w.length() * PASSO;
      if (angulo > 1e-7) giro.premultiply(new Quaternion().setFromAxisAngle(w.clone().normalize(), angulo)).normalize();
    }
  }

  em(t: number): Instante {
    const i = Math.min(this.instantes.length - 1, Math.max(0, t / (PASSO * 4)));
    const [a, b] = [this.instantes[Math.floor(i)]!, this.instantes[Math.ceil(i)]!];
    return { lugar: a.lugar.clone().lerp(b.lugar, i % 1), giro: a.giro.clone().slerp(b.giro, i % 1) };
  }
}
