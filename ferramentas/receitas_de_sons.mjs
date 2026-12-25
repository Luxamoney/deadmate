/**
 * Como cada som é montado. Em cada camada:
 * `de` é a gravação; `em`, onde o golpe começa nela; `veloc` abaixo de 1 deixa mais grave;
 * `grave` e `agudo` são os limites dos filtros, em Hz; `queda` é a rapidez com que o som morre.
 */
const PANCADA = { de: 'Mace Spear Haft.wav', em: 5.669, dura: 0.42, veloc: 0.24, grave: 420, queda: 5 };
const SURDA = { de: 'Spear Spear Haft on Haft.wav', em: 3.004, dura: 0.42, veloc: 0.3, grave: 360, queda: 5 };

/** Notas do aço, em Hz e segundos. Lâminas finas soam mais agudo e por mais tempo. */
const LAMINAS = [
  [[2380, 0.9], [3790, 1], [5630, 0.8], [7420, 0.6], [9880, 0.4]],
  [[2050, 0.9], [3410, 1.05], [4980, 0.85], [6870, 0.6], [9150, 0.4]],
  [[2690, 0.8], [4170, 0.95], [6040, 0.75], [8230, 0.5], [10900, 0.35]],
];
const PESADAS = [
  [[1130, 0.6], [1870, 0.7], [2940, 0.6], [4410, 0.5], [6350, 0.35]],
  [[980, 0.6], [1660, 0.7], [2710, 0.6], [4020, 0.5], [5870, 0.35]],
];

const espada = (de, em, outra, outraEm, notas) => ({
  peso: 1.3,
  anel: { notas, volume: 0.4 },
  camadas: [
    { de, em, dura: 0.5, veloc: 0.95, agudo: 700, volume: 1, queda: 3 },
    { de: outra, em: outraEm, dura: 0.6, veloc: 0.55, agudo: 500, volume: 0.6, queda: 3.5 },
    { ...PANCADA, volume: 0.4 },
  ],
});

const machado = (de, em, outra, outraEm) => ({
  peso: 1.6,
  camadas: [
    { de, em, dura: 0.6, veloc: 0.8, agudo: 450, volume: 1, queda: 3.5 },
    { de: outra, em: outraEm, dura: 0.7, veloc: 0.42, agudo: 200, volume: 0.6, queda: 4 },
    { ...PANCADA, veloc: 0.18, dura: 0.55, volume: 0.75 },
  ],
});

/** Escudo forrado de aço: a madeira dá o corpo; a chapa, o estalo. */
const escudo = (de, em, metalEm, notas) => ({
  peso: 1.7,
  anel: { notas, volume: 0.2 },
  camadas: [
    { de: 'Mace Spear Blade.wav', em: metalEm, dura: 0.5, veloc: 0.75, agudo: 600, volume: 0.75, queda: 4 },
    { de, em, dura: 0.4, veloc: 0.7, agudo: 150, volume: 0.8, queda: 5 },
    { de, em, dura: 0.5, veloc: 0.26, grave: 700, volume: 0.75, queda: 6 },
  ],
});

/** Cabeça de aço pesada: dois metais secos e um baque curto. Sem anel, que fazia o golpe soar como sino. */
const martelo = (em, outraEm) => ({
  peso: 1.7,
  camadas: [
    { de: 'Mace Norse Sword Blade.wav', em, dura: 0.5, veloc: 0.8, agudo: 300, volume: 1, entrada: 0.0005, queda: 5 },
    { de: 'Axe Norse Sword Blade on Blade.wav', em: outraEm, dura: 0.5, veloc: 0.55, agudo: 250, volume: 0.8, queda: 5 },
    { ...PANCADA, veloc: 0.3, dura: 0.2, volume: 0.35, queda: 7 },
  ],
});

/** Aletas de aço em chapa grossa: estalo duro na frente, peso curto embaixo e a chapa soando depois. */
const maca = (em, outraEm) => ({
  peso: 1.5,
  camadas: [
    { de: 'Mace Norse Sword Blade.wav', em, dura: 0.6, veloc: 1, agudo: 700, volume: 1, entrada: 0.0005, queda: 2.5 },
    { de: 'Axe Norse Sword Blade on Blade.wav', em: outraEm, dura: 0.6, veloc: 0.7, agudo: 500, volume: 0.7, queda: 3 },
    { ...PANCADA, veloc: 0.26, dura: 0.24, volume: 0.6, queda: 6 },
  ],
});

/** Arma pesada na armadura: a chapa estala e amassa; por baixo, uma pancada curta e carne. */
const esmagar = (metalEm, outraEm, carne) => ({
  peso: 1.7,
  camadas: [
    { de: 'Mace Norse Sword Blade.wav', em: metalEm, dura: 0.55, veloc: 0.85, agudo: 550, volume: 1, entrada: 0.0005, queda: 3 },
    { de: 'Axe Norse Sword Blade on Blade.wav', em: outraEm, dura: 0.5, veloc: 0.6, agudo: 400, volume: 0.65, atraso: 0.012, queda: 3.5 },
    { ...SURDA, veloc: 0.19, dura: 0.32, volume: 0.75, queda: 6 },
    { de: carne, em: 0, dura: 0.45, veloc: 0.8, agudo: 200, volume: 0.5, atraso: 0.025, queda: 3 },
  ],
});

const vento = (de, em, veloc = 1.5) => ({
  peso: 1,
  camadas: [
    { de, em, dura: 0.32, veloc, agudo: 1800, volume: 1, entrada: 0.06, queda: 1.5 },
    { de, em, dura: 0.34, veloc: veloc * 0.3, agudo: 120, grave: 1600, volume: 0.4, entrada: 0.04, queda: 1.5 },
  ],
});

/** A lâmina rasga: o fio soa agudo e raspa enquanto passa, e por baixo vêm a pancada e a carne. */
const corte = (metal, metalEm, carne, notas) => ({
  peso: 1.4,
  anel: { notas, volume: 0.4 },
  camadas: [
    { de: metal, em: metalEm, dura: 0.5, veloc: 1.1, agudo: 1500, volume: 1, queda: 3.5 },
    { de: 'Sabre Swing.wav', em: 18.95, dura: 0.3, veloc: 1.9, agudo: 2600, volume: 0.6, entrada: 0.012, queda: 2 },
    { ...SURDA, veloc: 0.2, dura: 0.5, volume: 0.5 },
    { de: carne, em: 0, dura: 0.45, veloc: 1, agudo: 250, volume: 0.6, atraso: 0.03, queda: 2.5 },
  ],
});

/** Corpo com armadura no chão: baque, metal solto e um segundo baque. */
const queda = (passo, metal, metalEm) => ({
  peso: 2,
  camadas: [
    { ...SURDA, veloc: 0.15, dura: 0.7, volume: 1 },
    { de: 'Mace Spear Haft.wav', em: 0.664, dura: 0.4, veloc: 0.32, grave: 1500, volume: 0.6, queda: 6 },
    { de: passo, em: 0, dura: 0.24, veloc: 0.9, agudo: 400, volume: 0.6, atraso: 0.03, queda: 2 },
    { de: metal, em: metalEm, dura: 0.4, veloc: 0.75, agudo: 700, volume: 0.35, atraso: 0.05, queda: 5 },
    { ...PANCADA, veloc: 0.2, dura: 0.45, volume: 0.45, atraso: 0.16 },
    { de: metal, em: metalEm, dura: 0.35, veloc: 0.95, agudo: 900, volume: 0.22, atraso: 0.18, queda: 5 },
  ],
});

/** Espada que cai no chão: bate, quica e raspa. Metal seco, sem anel. */
const tinir = (de, em, veloc) => ({
  peso: 1.2,
  camadas: [
    { de, em, dura: 0.3, veloc, agudo: 900, volume: 1, queda: 6 },
    { ...PANCADA, veloc: 0.36, dura: 0.16, volume: 0.35, queda: 7 },
    { de, em, dura: 0.24, veloc: veloc * 1.12, agudo: 1200, volume: 0.5, atraso: 0.13, queda: 7 },
    { de, em, dura: 0.2, veloc: veloc * 1.2, agudo: 1500, volume: 0.28, atraso: 0.21, queda: 8 },
  ],
});

/** A coroa é pequena e oca: três quiques curtos, cada vez mais juntos. */
const coroa = (de, em) => ({
  peso: 1.1,
  camadas: [0, 0.17, 0.28, 0.35].map((atraso, i) => ({ de, em, dura: 0.22, veloc: 1.55 + i * 0.07, agudo: 1400, volume: 0.62 ** i, atraso, queda: 6 })),
});

/** Peça de madeira pousando no tabuleiro. */
const pousar = (em, veloc) => ({
  peso: 1.3,
  camadas: [
    { de: 'Spear Spear Haft on Haft.wav', em, dura: 0.16, veloc, agudo: 180, grave: 6500, volume: 1, queda: 6 },
    { de: 'Spear Spear Haft on Haft.wav', em, dura: 0.2, veloc: veloc * 0.5, agudo: 90, grave: 900, volume: 0.7, queda: 6 },
  ],
});

/** O feltro da base roçando a madeira. */
const deslizar = (em) => ({
  peso: 1,
  camadas: [
    { de: 'Sabre Swing.wav', em, dura: 0.5, veloc: 0.35, agudo: 350, grave: 2600, volume: 1, entrada: 0.05, queda: 0.4 },
    { de: 'Katana Swing.wav', em: 6.99, dura: 0.5, veloc: 0.25, agudo: 250, grave: 1800, volume: 0.6, entrada: 0.08, queda: 0.4 },
  ],
});

const passo = (de) => ({
  peso: 1.2,
  camadas: [
    { de, em: 0, dura: 0.23, volume: 1, queda: 2 },
    { ...SURDA, veloc: 0.3, dura: 0.2, volume: 0.35 },
  ],
});

const casco = (em) => ({
  peso: 1.8,
  camadas: [
    { de: 'galope.wav', em, dura: 0.12, volume: 0.8, queda: 2.5 },
    { de: 'galope.wav', em, dura: 0.2, veloc: 0.5, grave: 700, volume: 0.9, queda: 3 },
  ],
});

export const RECEITAS = {
  'espada-1': espada('Sabre Norse Sword Blade on Blade.wav', 12.459, 'Seax Norse Sword Blade on Blade.wav', 1.379, LAMINAS[0]),
  'espada-2': espada('Norse Sword Katana Blade on Blade.wav', 13.859, 'Sabre Norse Sword Blade on Blade.wav', 11.484, LAMINAS[1]),
  'espada-3': espada('Seax Norse Sword Blade on Blade.wav', 1.879, 'Norse Sword Katana Blade on Blade.wav', 14.854, LAMINAS[2]),
  'machado-1': machado('Axe Norse Sword Blade on Blade.wav', 4.054, 'Mace Norse Sword Blade.wav', 5.324),
  'machado-2': machado('Axe Norse Sword Blade on Blade.wav', 2.094, 'Mace Norse Sword Blade.wav', 0.599),
  'escudo-1': escudo('Mace Spear Haft.wav', 2.999, 3.184, PESADAS[0]),
  'escudo-2': escudo('Mace Spear Haft.wav', 1.209, 2.574, PESADAS[1]),
  'escudo-3': escudo('Axe Spear Haft on Haft.wav', 1.394, 5.179, PESADAS[0]),
  'martelo-1': martelo(5.324, 2.094),
  'martelo-2': martelo(0.599, 4.054),
  'maca-1': maca(5.324, 4.054),
  'maca-2': maca(0.599, 2.094),
  'armadura-1': maca(5.324, 1.379),
  'armadura-2': maca(1.134, 4.054),
  'armadura-3': maca(3.659, 2.094),
  'esmagar-1': esmagar(5.324, 2.094, 'squish_03.wav'),
  'esmagar-2': esmagar(0.599, 4.054, 'squish_02.wav'),
  'vento-1': vento('Sabre Swing.wav', 19.02),
  'vento-2': vento('Katana Swing.wav', 6.99),
  'vento-3': vento('Axe Swing.wav', 4.17, 1.2),
  'corte-1': corte('Norse Sword Katana Blade on Blade.wav', 13.859, 'squish_03.wav', LAMINAS[2]),
  'corte-2': corte('Sabre Norse Sword Blade on Blade.wav', 12.459, 'squish_02.wav', LAMINAS[0]),
  'tinir-1': tinir('Axe Norse Sword Blade on Blade.wav', 4.054, 1.15),
  'tinir-2': tinir('Seax Norse Sword Blade on Blade.wav', 1.379, 1.05),
  'coroa-1': coroa('Mace Norse Sword Blade.wav', 3.659),
  'queda-1': queda('step_metal (3).wav', 'Mace Norse Sword Blade.wav', 1.134),
  'queda-2': queda('step_metal (2).wav', 'Mace Norse Sword Blade.wav', 3.659),
  'passo-1': passo('step_metal (2).wav'),
  'passo-2': passo('step_metal (3).wav'),
  'passo-3': passo('step_metal.wav'),
  'casco-1': casco(2.425),
  'casco-2': casco(8.195),
  'casco-3': casco(9.945),
  'casco-4': casco(11.585),
  'pousar-1': pousar(3.004, 0.8),
  'pousar-2': pousar(3.004, 0.72),
  'pousar-3': pousar(3.004, 0.88),
  'deslizar-1': deslizar(19.02),
  'relincho-1': { peso: 1, camadas: [{ de: 'relincho.wav', em: 0.28, dura: 1.15, volume: 1, entrada: 0.02, queda: 1 }] },
};
