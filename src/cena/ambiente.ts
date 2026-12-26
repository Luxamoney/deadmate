import { BackSide, BoxGeometry, Color, Mesh, MeshBasicMaterial, PlaneGeometry, Scene, SphereGeometry } from 'three';

const PEDRA = { teto: '#8c8d94', parede: '#a3a4a8', fundo: '#9d9ea4', chao: '#8a7c6e' };

/** Cor mais forte que a da tela: é ela que ilumina e brilha no metal. */
const forte = (cor: string, forca: number) => new Color(cor).multiplyScalar(forca);

/**
 * O salão que os metais refletem: fogo e velas à esquerda, janelas altas de luz fria à direita.
 * Nunca aparece na tela; só vira o mapa de reflexos.
 */
export function salaoMedieval(): Scene {
  const cena = new Scene();
  const por = (geometria: ConstructorParameters<typeof Mesh>[0], cor: Color, x: number, y: number, z: number) => {
    const m = new Mesh(geometria, new MeshBasicMaterial({ color: cor }));
    m.position.set(x, y, z);
    cena.add(m);
    return m;
  };

  const lados = [PEDRA.parede, PEDRA.parede, PEDRA.teto, PEDRA.chao, PEDRA.fundo, PEDRA.fundo];
  const sala = new Mesh(new BoxGeometry(20, 12, 20), lados.map((c, i) => new MeshBasicMaterial({ color: forte(c, i === 3 ? 2.6 : 3.9), side: BackSide })));
  sala.position.y = 4;
  cena.add(sala);

  // Pilares e vigas escuros: sem eles o aço reflete só parede e parece giz.
  const sombra = forte('#17120f', 1);
  for (const z of [-8.6, -4, 1.2, 6.8]) for (const x of [-9.6, 9.6]) por(new BoxGeometry(0.8, 12, 1.5), sombra, x, 4, z);
  for (const x of [-7.4, -4.4, 0, 4.4, 7.4]) for (const z of [-9.6, 9.6]) por(new BoxGeometry(1.3, 12, 0.8), sombra, x, 4, z);
  for (const x of [-7.5, -4.2, 0, 4.2, 7.5]) por(new BoxGeometry(0.9, 0.8, 20), sombra, x, 9.6, 0);
  // Lambri escuro na altura da cintura.
  for (const s of [1, -1]) {
    por(new BoxGeometry(0.3, 1.9, 20), sombra, s * 9.7, -1.05, 0);
    por(new BoxGeometry(20, 1.9, 0.3), sombra, 0, -1.05, s * 9.7);
  }

  // Janelas em pares, com o pilar escuro no meio: no metal polido viram riscos nítidos.
  for (const z of [-6.4, -1.2, 4]) {
    for (const passo of [0, 1.35]) {
      const janela = por(new PlaneGeometry(1.05, 6), forte('#c4d8ff', 9), 9.8, 5, z + passo);
      janela.rotation.y = -Math.PI / 2;
    }
  }
  // Uma janela menor em cada ponta do salão marca a silhueta de quem está de frente ou de costas.
  for (const s of [1, -1]) {
    for (const x of [-0.8, 0.8]) por(new PlaneGeometry(1, 4.6), forte('#dde6ff', 8), x + s * 2.5, 5.4, s * 9.8).rotation.y = s > 0 ? Math.PI : 0;
  }

  // Lareira e tochas.
  const lareira = por(new PlaneGeometry(4.2, 2.6), forte('#ffa25e', 6.5), -9.8, 0.6, 1);
  lareira.rotation.y = Math.PI / 2;
  for (const z of [-7, -3.4, 5.4, 8]) por(new SphereGeometry(0.55, 12, 8), forte('#ffc48a', 20), -9, 4.6, z);
  // Lustre de velas, no alto.
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2;
    por(new SphereGeometry(0.3, 10, 6), forte('#ffe2bd', 30), Math.cos(a) * 3.4, 8.2, Math.sin(a) * 3.4);
  }
  return cena;
}

export function desfazer(cena: Scene): void {
  cena.traverse((o) => {
    if (!(o instanceof Mesh)) return;
    o.geometry.dispose();
    for (const m of [o.material].flat()) m.dispose();
  });
}
