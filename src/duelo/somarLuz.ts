import { AddEquation, CustomBlending, type Material, OneFactor, SrcAlphaFactor, ZeroFactor } from 'three';

/**
 * Soma a cor ao que já está atrás. A mistura pronta do Three.js também soma a
 * opacidade, e o fundo da página, que aparece através da tela, ficaria preto.
 */
export function somarLuz<M extends Material>(material: M): M {
  material.blending = CustomBlending;
  material.blendEquation = AddEquation;
  material.blendSrc = SrcAlphaFactor;
  material.blendDst = OneFactor;
  material.blendSrcAlpha = ZeroFactor;
  material.blendDstAlpha = OneFactor;
  material.transparent = true;
  material.depthWrite = false;
  return material;
}
