import { Vector3 } from 'three';

/**
 * Onde fica a articulação do meio (cotovelo ou joelho) de um membro de dois ossos.
 * Se o alvo estiver longe demais, o membro estica na direção dele.
 */
export function dobrar(
  raiz: Vector3,
  alvo: Vector3,
  ladoDaDobra: Vector3,
  comprimentoA: number,
  comprimentoB: number,
): { meio: Vector3; ponta: Vector3 } {
  const direcao = alvo.clone().sub(raiz);
  const minimo = Math.abs(comprimentoA - comprimentoB) + 1e-4;
  const maximo = (comprimentoA + comprimentoB) * 0.995;
  const distancia = Math.min(maximo, Math.max(minimo, direcao.length()));
  if (direcao.lengthSq() < 1e-10) direcao.set(0, -1, 0);
  direcao.normalize();

  const lado = ladoDaDobra.clone().addScaledVector(direcao, -ladoDaDobra.dot(direcao));
  if (lado.lengthSq() < 1e-8) lado.set(direcao.y, direcao.z, direcao.x).addScaledVector(direcao, -lado.dot(direcao));
  lado.normalize();

  const aoLongo = (comprimentoA ** 2 - comprimentoB ** 2 + distancia ** 2) / (2 * distancia);
  const altura = Math.sqrt(Math.max(0, comprimentoA ** 2 - aoLongo ** 2));
  return {
    meio: raiz.clone().addScaledVector(direcao, aoLongo).addScaledVector(lado, altura),
    ponta: raiz.clone().addScaledVector(direcao, distancia),
  };
}
