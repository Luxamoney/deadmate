/**
 * Monta os sons das finalizações com as gravações livres que já estão em public/sons:
 * o elmo que bate, quica e rola no mármore, e a lâmina que atravessa armadura e carne.
 *
 * Uso: node ferramentas/misturar_finalizacoes.mjs
 */
import { readFileSync, writeFileSync } from 'node:fs';

const TAXA = 44100;
const pasta = new URL('../public/sons/', import.meta.url);

function ler(nome) {
  const b = readFileSync(new URL(`${nome}.wav`, pasta));
  let p = 12;
  while (b.toString('latin1', p, p + 4) !== 'data') p += 8 + b.readUInt32LE(p + 4);
  const n = Math.min(b.readUInt32LE(p + 4), b.length - p - 8) / 2;
  return Float32Array.from({ length: n }, (_, i) => b.readInt16LE(p + 8 + i * 2) / 32768);
}

/** Sorteio fixo: o arquivo sai igual toda vez. */
let semente = 5;
const sorte = () => (semente = (semente * 16807) % 2147483647) / 2147483647;

function mesa(dura) {
  const y = new Float32Array(Math.round(dura * TAXA));
  return {
    /** `veloc` abaixo de 1 deixa mais grave; `ate` corta o som, em segundos. */
    por(x, em, volume, veloc = 1, ate = 9) {
      const inicio = Math.round(em * TAXA);
      const n = Math.min((x.length - 1) / veloc, ate * TAXA, y.length - inicio);
      for (let i = 0; i < n; i++) {
        const o = i * veloc;
        const k = Math.floor(o);
        const some = Math.min(1, (n - i) / (0.3 * n));
        y[inicio + i] += (x[k] + (x[k + 1] - x[k]) * (o - k)) * volume * some;
      }
    },
    gravar(nome, pico) {
      const maior = y.reduce((m, v) => Math.max(m, Math.abs(v)), 0);
      const b = Buffer.alloc(44 + y.length * 2);
      b.write('RIFF', 0); b.writeUInt32LE(36 + y.length * 2, 4); b.write('WAVEfmt ', 8);
      b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22); b.writeUInt32LE(TAXA, 24);
      b.writeUInt32LE(TAXA * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write('data', 36); b.writeUInt32LE(y.length * 2, 40);
      const fim = 0.08 * TAXA;
      y.forEach((v, i) => b.writeInt16LE(Math.round((v / maior) * pico * Math.min(1, (y.length - i) / fim) * 32767), 44 + i * 2));
      writeFileSync(new URL(`${nome}.wav`, pasta), b);
    },
  };
}

const [placa, placa2, coroa, tinir, tinir2, baque, aco, corte, corte2] =
  ['armadura-1', 'armadura-2', 'coroa-1', 'tinir-1', 'tinir-2', 'queda-1', 'espada-2', 'corte-1', 'corte-2'].map(ler);

for (const [nome, grave, metal] of [['elmo-1', 0.82, placa], ['elmo-2', 0.74, placa2]]) {
  const m = mesa(1.5);
  // Oco e pesado: a pancada, e quiques cada vez mais próximos.
  m.por(baque, 0, 0.5, 1.25, 0.25);
  for (const [em, forca] of [[0, 1], [0.2, 0.5], [0.33, 0.3], [0.42, 0.18]]) {
    m.por(metal, em, forca, grave + forca * 0.05, 0.4);
    m.por(coroa, em, forca * 0.45, grave * 0.75, 0.3);
  }
  // Rola: as bordas batem no mármore num ritmo que afrouxa até parar.
  let em = 0.5;
  for (let i = 0; em < 1.3; i++) {
    const resta = 1 - (em - 0.5) / 0.85;
    m.por(i % 2 ? tinir : tinir2, em, 0.17 * resta * (0.6 + 0.4 * sorte()), 0.62 + 0.1 * sorte(), 0.12);
    em += 0.045 + 0.06 * (1 - resta) + 0.012 * sorte();
  }
  m.gravar(nome, 0.8);
}

for (const [nome, carne, tom] of [['decepar-1', corte, 1.12], ['decepar-2', corte2, 1.04]]) {
  const m = mesa(0.75);
  m.por(aco, 0, 0.6, tom * 1.15, 0.6);
  m.por(carne, 0.012, 1, tom, 0.6);
  m.por(placa2, 0.02, 0.35, 1.3, 0.25);
  m.gravar(nome, 0.85);
}
