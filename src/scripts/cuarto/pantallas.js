/* Lo que se dibuja en la ventana, el monitor, y la tele. */
import { noche } from '../pagina.js';
import { pane, game } from './muebles.js';
import { pc } from './escritorio.js';

const drawPane = (t) => {
  const night = noche.activa;
  const c = pane.c,
    g = c.createLinearGradient(0, 0, 0, 168);
  g.addColorStop(0, night ? '#0b1330' : '#7cc8f0');
  g.addColorStop(1, night ? '#2c3f80' : '#d9f1fb');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 168);
  if (night) {
    c.fillStyle = '#fff6d8';
    c.beginPath();
    c.arc(196, 48, 20, 0, 7);
    c.fill();
    for (let i = 0; i < 22; i++) c.fillRect((i * 67) % 256, (i * 41) % 110, 2, 2);
  }
  c.fillStyle = night ? '#40549b' : '#fff';
  for (const [o, y, s] of [
    [0, 60, 1],
    [150, 95, 0.75],
  ]) {
    const x = ((o + t * 7) % 330) - 50;
    for (const [a, b, r] of [
      [0, 0, 16],
      [18, -8, 20],
      [38, 0, 15],
    ]) {
      c.beginPath();
      c.arc(x + a * s, y + b * s, r * s, 0, 7);
      c.fill();
    }
  }
  c.fillStyle = night ? '#070c20' : '#5f8fc4';
  [30, 58, 40, 72, 34, 50, 26].forEach((h, i) => c.fillRect(i * 38, 168 - h, 32, h));
  pane.t.needsUpdate = true;
};
const code = Array.from({ length: 40 }, (_, i) => [
  ((i * 7) % 4) * 16,
  40 + ((i * 53) % 120),
  ['#ffc13d', '#a9dcf5', '#ff8a70', '#fdf8ec'][i % 4],
]);
const drawPc = (t) => {
  const c = pc.c;
  c.fillStyle = '#1f1b24';
  c.fillRect(0, 0, 320, 180);
  const n = t * 2.2,
    s = Math.floor(n);
  for (let r = 0; r < 9; r++) {
    const i = s - 8 + r;
    if (i < 0) continue;
    const [a, w, k] = code[i % 40];
    c.fillStyle = k;
    c.fillRect(18 + a, 10 + r * 18.5, r === 8 ? w * (n - s) : w, 9);
  }
  pc.t.needsUpdate = true;
};
// tele: en cola mientras no está en el sofá; al sentarse, partida de tres carriles vista desde arriba
const drawGame = (t, clock, jugando) => {
  const c = game.c,
    disc = (x, y, q, k) => {
      c.fillStyle = k;
      c.beginPath();
      c.arc(x, y, q, 0, 7);
      c.fill();
    };
  c.textAlign = 'center';
  if (!jugando) {
    const g = c.createRadialGradient(160, 86, 10, 160, 86, 170);
    g.addColorStop(0, '#1c5a8c');
    g.addColorStop(1, '#06101f');
    c.fillStyle = g;
    c.fillRect(0, 0, 320, 180);
    c.lineWidth = 5;
    c.strokeStyle = '#14385a';
    c.beginPath();
    c.arc(160, 86, 62, 0, 7);
    c.stroke();
    c.strokeStyle = '#4fd6ea';
    c.beginPath();
    c.arc(160, 86, 62, clock * 1.6, clock * 1.6 + 1.9);
    c.stroke();
    c.lineWidth = 2;
    c.strokeStyle = '#c8a45a';
    c.beginPath();
    c.arc(160, 86, 70, 0, 7);
    c.stroke();
    c.fillStyle = '#f0e2bd';
    c.font = '800 25px Gabarito,sans-serif';
    c.fillText('EN COLA', 160, 86);
    c.fillStyle = '#4fd6ea';
    c.font = '700 21px Gabarito,sans-serif';
    const n = Math.floor(clock) % 60;
    c.fillText('0:' + (n < 10 ? '0' : '') + n, 160, 110);
    game.t.needsUpdate = true;
    return;
  }
  const L = (q, o = 0) => [26 + q * 268 + o * 0.4, 142 - q * 112 + o],
    bar = (x, y, w, v, k) => {
      c.fillStyle = '#0b0f14';
      c.fillRect(x - w / 2 - 1, y - 1, w + 2, 6);
      c.fillStyle = k;
      c.fillRect(x - w / 2, y, w * Math.max(0, v), 4);
    };
  c.fillStyle = '#2c6242';
  c.fillRect(0, 0, 320, 180);
  c.strokeStyle = '#4b9aa8';
  c.lineWidth = 26;
  c.beginPath();
  c.moveTo(70, -10);
  c.quadraticCurveTo(150, 70, 262, 190);
  c.stroke();
  c.lineCap = 'round';
  c.strokeStyle = '#8f7750';
  c.lineWidth = 50;
  c.beginPath();
  c.moveTo(...L(-0.1));
  c.lineTo(...L(1.1));
  c.stroke();
  c.strokeStyle = '#c4a873';
  c.lineWidth = 40;
  c.stroke();
  c.lineCap = 'butt';
  for (const [x, y] of [
    [28, 30],
    [50, 18],
    [74, 36],
    [104, 60],
    [232, 150],
    [262, 128],
    [296, 120],
    [206, 164],
  ]) {
    disc(x, y + 3, 17, '#173a28');
    disc(x - 3, y - 2, 14, '#3b8353');
  }
  for (const [q, a, b] of [
    [0.03, '#3f8fe0', '#a8dcff'],
    [0.97, '#c93a45', '#ffb3a8'],
  ]) {
    const [x, y] = L(q);
    disc(x, y + 6, 15, '#5a5a62');
    c.fillStyle = '#8c8c95';
    c.fillRect(x - 8, y - 24, 16, 30);
    disc(x, y - 26, 10, a);
    disc(x, y - 28, 5, b);
    bar(x, y - 44, 30, q < 0.5 ? 1 : 0.55, a);
  }
  const k = (t * 0.13) % 1,
    m = Math.min(k * 1.7, 0.36);
  for (let i = 0; i < 4; i++) {
    const h = 1 - Math.max(0, k - 0.24 - i * 0.13) * 7,
      [x, y] = L(0.9 - m + i * 0.062, Math.sin(t * 9 + i) * 1.2);
    if (h > 0) {
      disc(x, y, 7, '#7c1e2b');
      disc(x, y - 2, 5, '#e2606a');
      bar(x, y - 14, 15, h, '#e2505a');
    }
    const [u, v] = L(0.09 + m - i * 0.062 + Math.max(0, k - 0.76) * 0.5, Math.sin(t * 9 + i + 2) * 1.2);
    disc(u, v, 7, '#1d4a86');
    disc(u, v - 2, 5, '#6fb4ff');
    bar(u, v - 14, 15, 1 - i * 0.05 - (i ? 0 : Math.min(0.6, k * 0.6)), '#5aa9ff');
  }
  const hero = (x, y, a, b, h, l) => {
    c.strokeStyle = b;
    c.lineWidth = 2;
    c.beginPath();
    c.ellipse(x, y + 8, 15, 7, 0, 0, 7);
    c.stroke();
    c.fillStyle = a;
    c.beginPath();
    c.moveTo(x, y - 16);
    c.lineTo(x + 12, y + 9);
    c.lineTo(x - 12, y + 9);
    c.fill();
    disc(x, y - 12, 8, '#f0c09a');
    disc(x, y - 15, 8, b);
    bar(x, y - 33, 34, h, l);
  };
  const [ex, ey] = L(0.77 + 0.03 * Math.sin(t * 1.1), -20 + 6 * Math.sin(t * 1.7)),
    [hx, hy] = L(0.27 + 0.04 * Math.sin(t * 1.3), 22 + 7 * Math.cos(t * 1.9)),
    z = (t % 1.5) / 1.5;
  hero(ex, ey, '#5b3a86', '#d9a0ff', 0.9 - (t % 12) / 16, '#e2505a');
  hero(hx, hy, '#8a1c36', '#24242c', 0.86, '#58d66a');
  if (z < 0.6) {
    const p = z / 0.6,
      x = hx + (ex - hx) * p,
      y = hy - 6 + (ey - hy) * p;
    disc(x, y, 8, 'rgba(255,214,102,.4)');
    disc(x, y, 4.5, '#fff3c4');
  } else if (z < 0.8) {
    c.strokeStyle = '#ffd666';
    c.lineWidth = 3;
    c.beginPath();
    c.arc(ex, ey - 4, (z - 0.6) * 95, 0, 7);
    c.stroke();
  }
  c.fillStyle = '#0c1620';
  c.fillRect(72, 150, 150, 30);
  c.strokeStyle = '#c8a45a';
  c.lineWidth = 2;
  c.strokeRect(72, 150, 150, 34);
  disc(72, 163, 16, '#c8a45a');
  disc(72, 163, 13, '#8a1c36');
  disc(72, 162, 7, '#24242c');
  ['#e2505a', '#4fd6ea', '#ffc13d', '#a56be0'].forEach((q, i) => {
    c.fillStyle = q;
    c.fillRect(96 + i * 23, 153, 19, 14);
    const w = 1 - ((t * 0.5 + i * 0.27) % 1);
    c.fillStyle = 'rgba(6,12,20,.7)';
    c.fillRect(96 + i * 23, 153, 19, 14 * w);
  });
  c.fillStyle = '#58d66a';
  c.fillRect(96, 170, 106, 4);
  c.fillStyle = '#4f9bff';
  c.fillRect(96, 175, 78, 3);
  c.fillStyle = '#0c1620';
  c.fillRect(268, 128, 52, 52);
  c.fillStyle = '#2c6242';
  c.fillRect(271, 131, 46, 46);
  c.strokeStyle = '#c4a873';
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(273, 175);
  c.lineTo(315, 133);
  c.moveTo(274, 174);
  c.lineTo(274, 134);
  c.lineTo(314, 134);
  c.moveTo(274, 174);
  c.lineTo(314, 174);
  c.lineTo(314, 134);
  c.stroke();
  disc(286, 164, 3, '#58d66a');
  disc(303, 144, 3, '#ff5964');
  c.fillStyle = '#0c1620';
  c.fillRect(248, 0, 72, 18);
  c.fillStyle = '#f0e2bd';
  c.font = '700 14px Gabarito,sans-serif';
  c.fillText('7 / 2 / 11', 284, 13);
  game.t.needsUpdate = true;
};
export { drawPane, drawPc, drawGame };
