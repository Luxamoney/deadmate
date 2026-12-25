import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
import type { Cor } from '../regras/regras';

export const FOV = 32;
/** Visão de quem está sentado atrás das próprias peças. Nunca olha de cima. */
const ELEVACAO = MathUtils.degToRad(55);
/** Com a tela deitada, a imagem sobe esta parte da altura, para centralizar o tabuleiro sem mudar o ângulo. */
const SUBIDA = 0.06;
/** Metade do tabuleiro com a moldura, na escala em que uma casa mede 1. */
export const MEIA_LARGURA = 4.78;
const FOLGA = 0.98;
/** Largura da borda próxima em relação à altura da tela, quando é a altura que limita. */
const LARGURA_PELA_ALTURA = 0.895;

/** Parte da largura livre para o tabuleiro. Com a tela deitada, os painéis ficam dos lados (ver estilo.css). */
function larguraLivre(largura: number, altura: number): number {
  if (largura <= altura) return 1;
  return 1 - (2 * (Math.min(largura * 0.26, 300) + 20)) / largura;
}

/**
 * Distância em que a borda próxima do tabuleiro ocupa quase toda a largura.
 * Em telas largas, quem limita é a altura.
 */
export function enquadrar(largura: number, altura: number, lado: Cor): { posicao: Vector3; alvo: Vector3; subida: number } {
  const tanV = Math.tan(MathUtils.degToRad(FOV / 2));
  const tanH = (tanV * largura) / altura;
  // A borda próxima está mais perto da câmera do que o centro.
  const avanco = MEIA_LARGURA * Math.cos(ELEVACAO);
  const porLargura = MEIA_LARGURA / (tanH * FOLGA * larguraLivre(largura, altura)) + avanco;
  const porAltura = MEIA_LARGURA / (tanV * LARGURA_PELA_ALTURA) + avanco;
  const distancia = Math.max(porLargura, porAltura);

  const sentido = lado === 'brancas' ? 1 : -1;
  // Mirar um pouco além do centro desce o tabuleiro na tela e libera o topo.
  const recuo = Math.min(distancia * tanV * 0.1, 1.2);
  return {
    posicao: new Vector3(0, Math.sin(ELEVACAO) * distancia, sentido * Math.cos(ELEVACAO) * distancia),
    alvo: new Vector3(0, 0, -sentido * recuo),
    subida: largura > altura ? SUBIDA : 0,
  };
}

/** Desloca a imagem para cima, sem mexer na câmera, e atualiza a projeção. */
export function subirImagem(camera: PerspectiveCamera, subida: number): void {
  camera.setViewOffset(camera.aspect, 1, 0, subida, camera.aspect, 1);
}
