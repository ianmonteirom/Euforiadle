import { writeFileSync } from 'node:fs';

const INCLINACAO = 0.2;
let estado = 41;
const sorteio = () => (estado = (estado * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * sorteio();

const reta = (ax, ay, bx, by) => (t) => [ax + (bx - ax) * t, ay + (by - ay) * t];
const curva = (...p) => (t) => {
  let q = p;
  while (q.length > 1) q = q.slice(1).map(([x, y], i) => [q[i][0] + (x - q[i][0]) * t, q[i][1] + (y - q[i][1]) * t]);
  return q[0];
};
const arco = (cx, cy, rx, ry, de, ate) => (t) => {
  const a = ((de + (ate - de) * t) * Math.PI) / 180;
  return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
};

const LETRAS = {
  E: [62, [reta(8, -4, 4, 106), 9], [reta(-6, 5, 66, -3), 7], [reta(-2, 51, 50, 46), 7], [reta(-22, 103, 58, 91), 8]],
  U: [56, [curva([6, 22], [0, 78], [4, 104], [24, 97]), 8], [curva([18, 99], [38, 98], [44, 72], [46, 12]), 8]],
  F: [54, [reta(8, -6, 2, 118), 9], [reta(-8, 6, 68, -3), 7], [reta(-6, 51, 46, 46), 7]],
  O: [78, [arco(36, 52, 27, 40, 100, 262), 6], [arco(36, 52, 27, 40, -82, 84), 6], [reta(36, -10, 36, 116), 8], [reta(-10, 53, 82, 51), 8]],
  R: [62, [reta(8, -4, 2, 108), 9], [curva([-6, 5], [66, -10], [74, 46], [6, 54]), 8], [curva([10, 50], [34, 66], [46, 86], [64, 116]), 8]],
  I: [26, [reta(9, 24, 6, 106), 8], [reta(6, 10, 16, 2), 6]],
  A: [66, [reta(36, -8, -8, 112), 8], [reta(30, -6, 60, 110), 9], [reta(-6, 68, 64, 62), 7]],
  D: [64, [reta(8, -4, 4, 108), 9], [curva([-8, 4], [78, -6], [76, 100], [-10, 101]), 8]],
  L: [64, [reta(8, -8, 4, 106), 9], [reta(-14, 102, 58, 92), 8]],
};

const n = (v) => v.toFixed(1);
const traco = (f, largura, dx = 0, dy = 0, de = 0, ate = 1) => {
  const passos = 14;
  const cima = [];
  const baixo = [];
  for (let i = 0; i <= passos; i++) {
    const t = de + ((ate - de) * i) / passos;
    const [x, y] = f(t);
    const [x2, y2] = f(t + 0.01);
    const c = Math.hypot(x2 - x, y2 - y);
    const u = i / passos;
    const w = (largura / 2) * Math.min(1, u * 5, (1 - u) * 3.5) * entre(0.82, 1.1);
    const nx = (-(y2 - y) / c) * w;
    const ny = ((x2 - x) / c) * w;
    cima.push([x + dx + nx, y + dy + ny]);
    baixo.unshift([x + dx - nx, y + dy - ny]);
  }
  return [...cima, ...baixo];
};

const corpo = [];
const miolo = [];
const riscos = [];
let x0 = 40;
const poe = (lista, pontos) =>
  lista.push('M' + pontos.map(([x, y]) => `${n(x0 + x + (100 - y) * INCLINACAO)} ${n(y + 24)}`).join('L') + 'Z');

for (const letra of 'EUFORIADLE') {
  const [avanco, ...tracos] = LETRAS[letra];
  for (const [f, largura] of tracos) {
    poe(corpo, traco(f, largura));
    poe(miolo, traco(f, largura * 0.36, 0, 0, 0.1, 0.86));
    for (let i = 0; i < 2; i++) {
      const de = entre(-0.1, 0.35);
      poe(riscos, traco(f, 1.6, entre(-6, 6), entre(-6, 6), de, de + entre(0.45, 0.75)));
    }
  }
  x0 += avanco + 14;
}

const largura = Math.ceil(x0 + 26);
writeFileSync(
  new URL('../src/tela/logo.svg', import.meta.url),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${largura} 150" aria-hidden="true"><path fill="#ff2a5f" d="${riscos.join('')}"/><path fill="#ff2a5f" d="${corpo.join('')}"/><path fill="#ffd3df" d="${miolo.join('')}"/></svg>\n`,
);
