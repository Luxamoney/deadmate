/**
 * Corta e mistura as gravações originais nos sons curtos do jogo.
 * Cada som soma camadas reais: o metal, o mesmo metal mais grave e uma pancada surda.
 *
 * Uso: node ferramentas/preparar_sons.mjs <pasta com as gravações> public/sons
 * Com --livres no fim, deixa de fora os sons do Uppbeat e do YouTube. Use sempre antes de publicar.
 * As gravações, de uso livre, estão listadas em public/sons/CREDITOS.md.
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { RECEITAS } from './receitas_de_sons.mjs';

const [origem, destino] = process.argv.slice(2).map((p) => resolve(p));
const TAXA = 44100;
// As receitas provisórias só existem na versão local.
const PROVISORIAS = new URL('./receitas_provisorias.mjs', import.meta.url);
const livres = process.argv.includes('--livres') || !existsSync(PROVISORIAS);
const receitas = livres ? RECEITAS : { ...RECEITAS, ...(await import(PROVISORIAS)).PROVISORIAS };

function lerWav(arquivo) {
  const b = readFileSync(arquivo);
  let p = 12;
  let f = null;
  while (p + 8 <= b.length) {
    const nome = b.toString('latin1', p, p + 4);
    const tamanho = b.readUInt32LE(p + 4);
    if (nome === 'fmt ') {
      const tipo = b.readUInt16LE(p + 8);
      f = { real: tipo === 3 || (tipo === 0xfffe && b.readUInt16LE(p + 32) === 3), canais: b.readUInt16LE(p + 10), taxa: b.readUInt32LE(p + 12), bytes: b.readUInt16LE(p + 22) / 8 };
    }
    if (nome === 'data') {
      const { canais, bytes, real } = f;
      const fim = Math.min(b.length, p + 8 + tamanho);
      const x = new Float32Array(Math.floor((fim - p - 8) / bytes / canais));
      for (let i = 0; i < x.length; i++) {
        for (let c = 0; c < canais; c++) {
          const o = p + 8 + (i * canais + c) * bytes;
          x[i] += (real ? b.readFloatLE(o) : b.readIntLE(o, bytes) / 2 ** (bytes * 8 - 1)) / canais;
        }
      }
      return { x, taxa: f.taxa };
    }
    p += 8 + tamanho + (tamanho % 2);
  }
  throw new Error(`Sem áudio: ${arquivo}`);
}

const lidos = new Map();
function ler(nome) {
  if (!lidos.has(nome)) lidos.set(nome, lerWav(join(origem, nome)));
  return lidos.get(nome);
}

/** Muda a velocidade, e com ela a altura, usando toda a banda das gravações em 192 kHz. */
function recortar({ x, taxa }, em, dura, veloc) {
  const passo = (taxa * veloc) / TAXA;
  const corte = Math.min(0.5, 0.5 / passo) * 0.94;
  const meia = Math.ceil(10 / corte);
  const y = new Float32Array(Math.ceil(dura * TAXA));
  for (let i = 0; i < y.length; i++) {
    const centro = em * taxa + i * passo;
    let soma = 0;
    for (let k = Math.ceil(centro - meia); k <= centro + meia; k++) {
      const d = k - centro;
      const s = d === 0 ? 2 * corte : Math.sin(2 * Math.PI * corte * d) / (Math.PI * d);
      soma += (x[k] ?? 0) * s * (0.5 + 0.5 * Math.cos((Math.PI * d) / meia));
    }
    y[i] = soma;
  }
  return y;
}

/** Filtro de dois polos: `grave` deixa passar o que está abaixo, `agudo` o que está acima. */
function filtrar(x, tipo, freq) {
  const w = (2 * Math.PI * freq) / TAXA;
  const alfa = Math.sin(w) / Math.SQRT2;
  const c = Math.cos(w);
  const s = tipo === 'grave' ? 1 : -1;
  const b = (1 - s * c) / 2 / (1 + alfa);
  const [b0, b1, b2, a1, a2] = [b, 2 * s * b, b, (-2 * c) / (1 + alfa), (1 - alfa) / (1 + alfa)];
  let [x1, x2, y1, y2] = [0, 0, 0, 0];
  return x.map((v) => {
    const y = b0 * v + b1 * x1 + b2 * x2 - a1 * y1 - a2 * y2;
    [x2, x1, y2, y1] = [x1, v, y1, y];
    return y;
  });
}

const pico = (x) => x.reduce((m, v) => Math.max(m, Math.abs(v)), 1e-9);

function camada({ de, em, dura = 0.6, veloc = 1, grave, agudo, volume = 1, entrada = 0.002, queda = 5 }) {
  let y = recortar(ler(de), em, dura, veloc);
  if (agudo) y = filtrar(y, 'agudo', agudo);
  if (grave) y = filtrar(y, 'grave', grave);
  const ganho = volume / pico(y);
  return y.map((v, i) => {
    const s = i / y.length;
    return v * ganho * Math.min(1, i / (entrada * TAXA)) * Math.exp(-queda * s) * Math.min(1, (1 - s) * 12);
  });
}

/**
 * O aço continua soando depois da batida. A própria gravação faz vibrar algumas
 * notas desafinadas entre si, como as de uma lâmina; em cada uma, frequência e segundos até sumir.
 */
function ressoar(x, { notas, volume }) {
  const soma = new Float32Array(Math.ceil(Math.max(...notas.map(([, s]) => s)) * 0.75 * TAXA));
  notas.forEach(([freq, some], ordem) => {
    const r = 10 ** (-3 / (some * TAXA));
    const a = 2 * r * Math.cos((2 * Math.PI * freq) / TAXA);
    const y = new Float32Array(soma.length);
    for (let i = 0; i < y.length; i++) y[i] = (x[i] ?? 0) + a * (y[i - 1] ?? 0) - r * r * (y[i - 2] ?? 0);
    const ganho = 1 / pico(y) / (1 + ordem * 0.25);
    y.forEach((v, i) => (soma[i] += v * ganho));
  });
  const ganho = volume / pico(soma);
  return soma.map((v, i) => v * ganho * Math.min(1, (1 - i / soma.length) * 6));
}

function gravar(nome, x) {
  const b = Buffer.alloc(44 + x.length * 2);
  b.write('RIFF', 0, 'latin1');
  b.writeUInt32LE(36 + x.length * 2, 4);
  b.write('WAVEfmt ', 8, 'latin1');
  b.writeUInt32LE(16, 16);
  b.writeUInt16LE(1, 20);
  b.writeUInt16LE(1, 22);
  b.writeUInt32LE(TAXA, 24);
  b.writeUInt32LE(TAXA * 2, 28);
  b.writeUInt16LE(2, 32);
  b.writeUInt16LE(16, 34);
  b.write('data', 36, 'latin1');
  b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32767), 44 + i * 2));
  writeFileSync(join(destino, `${nome}.wav`), b);
  return b.length;
}

/** Parte da energia em cada faixa, para comparar os sons entre si. */
function faixas(x) {
  const energia = (y) => y.reduce((s, v) => s + v * v, 0);
  const cortes = [250, 1000, 3000].map((f) => energia(filtrar(x, 'grave', f)) / energia(x));
  return `até 250 Hz ${Math.round(cortes[0] * 100)}%, até 1 kHz ${Math.round(cortes[1] * 100)}%, até 3 kHz ${Math.round(cortes[2] * 100)}%`;
}

mkdirSync(destino, { recursive: true });
let total = 0;
for (const [nome, { camadas, anel, peso = 1.6, volume = 0.95 }] of Object.entries(receitas)) {
  const partes = camadas.map((c) => ({ y: camada(c), inicio: Math.round((c.atraso ?? 0) * TAXA) }));
  // O metal que ressoa é o da primeira camada.
  if (anel) partes.push({ y: ressoar(filtrar(partes[0].y, 'agudo', 900), anel), inicio: partes[0].inicio });
  const x = new Float32Array(Math.max(...partes.map((p) => p.inicio + p.y.length)));
  for (const { y, inicio } of partes) y.forEach((v, i) => (x[inicio + i] += v));
  // Satura de leve: encorpa a pancada sem aumentar o pico.
  const alto = pico(x);
  const cheio = x.map((v) => Math.tanh((v / alto) * peso));
  const ganho = volume / pico(cheio);
  const pronto = cheio.map((v) => v * ganho);
  const forte = pronto.findIndex((v) => Math.abs(v) > 0.5);
  total += gravar(nome, pronto);
  console.log(`${nome}: ${(x.length / TAXA).toFixed(2)} s, forte em ${Math.round((forte / TAXA) * 1000)} ms, ${faixas(pronto)}`);
}
console.log(`Total: ${Math.round(total / 1024)} KB`);
