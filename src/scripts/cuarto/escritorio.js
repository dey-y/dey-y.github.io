/* Escritorio, monitor, portátil, periféricos y silla. */
import * as X from 'three';
import { grp, box, C, screen, put, cyl, blob, mat } from './base.js';

// escritorio: de izquierda a derecha, estantería, portátil elevado, monitor y torre
const desk = grp(0.8, 0, -3.75, '#proyectos'),
  BK = 0x17181d,
  WD = 0x9a6a48;
box(desk, 5.9, 0.16, 1.9, WD, 0, 2.02, 0, 0.05);
for (const x of [-2.7, 2.7])
  for (const z of [-0.72, 0.72]) box(desk, 0.15, 1.95, 0.15, C.trim, x, 0.97, z, 0.04);
// monitor
const pc = screen(320, 180),
  mon = new X.Group();
mon.position.set(0.88, 2.1, -0.5);
mon.rotation.y = 0.06;
desk.add(mon);
box(mon, 0.75, 0.06, 0.5, BK, 0, 0.03, 0.05, 0.02);
box(mon, 0.16, 0.6, 0.1, BK, 0, 0.35, -0.08, 0.03);
box(mon, 2.05, 1.22, 0.1, BK, 0, 1.02, 0, 0.03);
put(new X.PlaneGeometry(1.95, 1.1), pc.m, mon, 0, 1.03, 0.055).castShadow = false;
// portátil abierto en su soporte, con el grafo del vault en pantalla
const lap = new X.Group();
lap.position.set(-1, 2.1, -0.16);
lap.rotation.y = 0.2;
desk.add(lap);
{
  box(lap, 0.7, 0.05, 0.6, 0x3a3d46, 0, 0.03, 0, 0.02);
  for (const x of [-0.28, 0.28]) box(lap, 0.07, 0.75, 0.07, 0x3a3d46, x, 0.36, -0.05, 0.02);
  const base = new X.Group();
  base.position.set(0, 0.72, -0.12);
  base.rotation.x = 0.62;
  lap.add(base);
  box(base, 1.25, 0.06, 0.82, BK, 0, 0, 0.36, 0.02);
  const kb = screen(256, 128);
  kb.c.fillStyle = '#17181d';
  kb.c.fillRect(0, 0, 256, 128);
  for (let y = 0; y < 5; y++)
    for (let x = 0; x < 13; x++) {
      kb.c.fillStyle = '#2b2d36';
      kb.c.fillRect(6 + x * 19, 8 + y * 23, 16, 19);
      kb.c.fillStyle = '#e8ecff';
      kb.c.fillRect(12 + x * 19, 14 + y * 23, 4, 5);
    }
  const k = put(new X.PlaneGeometry(1.1, 0.46), kb.m, base, 0, 0.034, 0.25);
  k.rotation.x = -Math.PI / 2;
  k.castShadow = false;
  const top = new X.Group();
  top.position.set(0, 0.74, -0.14);
  top.rotation.x = -0.16;
  lap.add(top);
  box(top, 1.25, 0.82, 0.05, BK, 0, 0.42, 0, 0.02);
  const g = screen(320, 206),
    c = g.c;
  c.fillStyle = '#f6f3f4';
  c.fillRect(0, 0, 320, 206);
  c.fillStyle = '#e6e0e4';
  c.fillRect(0, 0, 62, 206);
  c.fillStyle = '#a79aa3';
  for (let i = 0; i < 9; i++) c.fillRect(8, 14 + i * 13, 24 + ((i * 17) % 24), 4);
  const pt = Array.from({ length: 90 }, (_, i) => {
    const a = i * 2.4,
      q = Math.sqrt(i) * 7.6;
    return [190 + Math.cos(a) * q, 103 + Math.sin(a) * q];
  });
  c.strokeStyle = '#cfc4cb';
  for (let i = 9; i < 90; i++) {
    c.beginPath();
    c.moveTo(...pt[i]);
    c.lineTo(...pt[i - (i % 3 ? 8 : 5)]);
    c.stroke();
  }
  pt.forEach(([x, y], i) => {
    c.fillStyle = i % 11 ? '#5c4a55' : '#8c1f3b';
    c.beginPath();
    c.arc(x, y, i % 11 ? 2.6 : 5, 0, 7);
    c.fill();
  });
  put(new X.PlaneGeometry(1.17, 0.74), g.m, top, 0, 0.42, 0.03).castShadow = false;
}
// teclado compacto retroiluminado con rueda y cable en espiral
{
  const g = new X.Group();
  g.position.set(0.3, 2.1, 0.48);
  desk.add(g);
  box(g, 1.42, 0.12, 0.58, BK, 0, 0.07, 0, 0.03);
  const kb = screen(512, 208),
    c = kb.c;
  c.fillStyle = '#7fb4ff';
  c.fillRect(0, 0, 512, 208);
  const row = (y, ws, col) => {
    let x = 5;
    for (const w of ws) {
      c.fillStyle = col;
      c.fillRect(x + 2, y + 2, w * 32 - 5, 29);
      c.fillStyle = '#e6f0ff';
      c.fillRect(x + w * 16 - 4, y + 20, 8, 5);
      x += w * 32;
    }
  };
  const one = (n) => Array(n).fill(1);
  row(2, one(14), '#4a4d57');
  row(36, [...one(13), 1.7, 1], '#30323b');
  row(70, [1.5, ...one(12), 1.2, 1], '#24262d');
  row(104, [1.7, ...one(11), 2, 1], '#1b1c22');
  row(138, [2.2, ...one(10), 1.5, 1, 1], '#1b1c22');
  row(172, [1.2, 1.2, 1.2, 6, 1.2, 1.2, 1, 1, 1], '#1b1c22');
  const k = put(new X.PlaneGeometry(1.34, 0.5), kb.m, g, 0, 0.134, 0);
  k.rotation.x = -Math.PI / 2;
  k.castShadow = false;
  cyl(g, 0.04, 0.04, 0.07, 0x3a3d46, 0.63, 0.16, -0.2);
  const v = [];
  for (let i = 0; i <= 220; i++) {
    const q = i / 220,
      a = q * Math.PI * 2 * 17;
    v.push(
      new X.Vector3(-0.3 + q * 0.62, 0.09 + Math.cos(a) * 0.045, -0.42 - q * 0.16 + Math.sin(a) * 0.045),
    );
  }
  put(new X.TubeGeometry(new X.CatmullRomCurve3(v), 500, 0.014, 5), 0x3a3d46, g, 0, 0, 0);
}
// alfombrilla ergonómica, ratón y receptor con luces
{
  const m = cyl(desk, 0.42, 0.42, 0.03, BK, 1.52, 2.115, 0.3);
  m.scale.z = 0.85;
  const w = cyl(desk, 0.27, 0.27, 0.03, BK, 1.72, 2.114, 0.68);
  w.scale.z = 0.8;
  blob(desk, 0.2, 0.14, 0.32, 0x2b2d36, 1.48, 2.19, 0.26);
  const d = new X.Group();
  d.position.set(1.62, 2.1, -0.3);
  d.rotation.y = 0.5;
  desk.add(d);
  box(d, 0.24, 0.1, 0.16, BK, 0, 0.06, 0, 0.03);
  [
    [0xff4fd0, -0.07],
    [0x5cff8a, 0.07],
  ].forEach(
    ([c, x]) =>
      (put(
        new X.BoxGeometry(0.12, 0.025, 0.02),
        new X.MeshBasicMaterial({ color: c }),
        d,
        x,
        0.03,
        0.09,
      ).castShadow = false),
  );
}
// torre negra
{
  const t = new X.Group();
  t.position.set(2.42, 2.1, -0.1);
  desk.add(t);
  box(t, 0.8, 1.75, 1.5, BK, 0, 0.92, 0, 0.04);
  box(t, 0.03, 1.5, 1.3, 0x2a2d38, 0.4, 0.95, 0, 0.01);
  box(t, 0.66, 1.5, 0.03, 0x24262e, 0, 0.95, 0.75, 0.01);
  for (let i = 0; i < 9; i++) box(t, 0.56, 0.03, 0.03, 0x3b3e4a, 0, 0.35 + i * 0.15, 0.765, 0.01);
  const l = put(
    new X.BoxGeometry(0.3, 0.025, 0.02),
    new X.MeshBasicMaterial({ color: 0x7fb4ff }),
    t,
    0,
    1.66,
    0.775,
  );
  l.castShadow = false;
}
// segunda alfombrilla
box(desk, 0.85, 0.03, 0.62, BK, -1.75, 2.115, 0.55, 0.01);
// estantería blanca con tus cosas
{
  const g = new X.Group();
  g.position.set(-2.2, 2.1, -0.6);
  desk.add(g);
  const W = 0xf4f1ec;
  for (const x of [-0.66, 0.66]) box(g, 0.07, 1.8, 0.62, W, x, 0.9, 0, 0.02);
  box(g, 1.3, 1.8, 0.04, 0xe4dfd8, 0, 0.9, -0.29, 0.01);
  for (const y of [0.04, 0.47, 0.9, 1.33, 1.78]) box(g, 1.36, 0.06, 0.62, W, 0, y, 0, 0.02);
  box(g, 0.5, 0.2, 0.36, 0xc9d6e4, -0.32, 0.18, 0.04, 0.03);
  cyl(g, 0.11, 0.09, 0.24, 0xb9bfca, 0.12, 0.2, 0.08);
  for (const [x, z] of [
    [0.08, 0.06],
    [0.15, 0.1],
    [0.12, 0.03],
  ])
    box(g, 0.025, 0.36, 0.025, BK, x, 0.28, z, 0.008);
  box(g, 0.19, 0.28, 0.15, 0xd8342f, 0.42, 0.22, 0.08, 0.02);
  box(g, 0.195, 0.11, 0.155, C.yel, 0.42, 0.14, 0.08, 0.02);
  blob(g, 0.58, 0.28, 0.3, 0x3a2a3c, -0.05, 0.65, 0.04);
  box(g, 0.12, 0.1, 0.02, 0xff9a3d, -0.05, 0.66, 0.19, 0.01);
  box(g, 0.3, 0.13, 0.3, 0xb98a55, 0.44, 0.57, 0.04, 0.01);
  box(g, 0.22, 0.09, 0.12, 0x2f4f8f, -0.48, 0.55, 0.12, 0.03);
  box(g, 0.36, 0.12, 0.24, 0x31406f, -0.42, 0.99, 0.08, 0.02);
  const o = put(new X.TorusGeometry(0.12, 0.016, 8, 28), BK, g, 0.02, 1.06, 0.08);
  o.rotation.x = 0.5;
  box(g, 0.36, 0.09, 0.24, 0x8c1f2e, 0.42, 0.98, 0.05, 0.02);
  const T = 1.81;
  cyl(g, 0.12, 0.12, 0.5, 0xc4202e, -0.45, T + 0.25, 0);
  cyl(g, 0.07, 0.1, 0.12, 0xa81824, -0.45, T + 0.55, 0);
  cyl(g, 0.08, 0.08, 0.32, 0xd9dde4, -0.18, T + 0.16, 0.02);
  cyl(g, 0.083, 0.083, 0.1, 0x2b2d36, -0.18, T + 0.17, 0.02);
  // mano robótica con el mando
  const h = new X.Group();
  h.position.set(0.34, T, 0);
  g.add(h);
  const S = 0xaab0ba;
  cyl(h, 0.17, 0.2, 0.09, S, 0, 0.045, 0);
  for (const [x, z] of [
    [-0.07, 0],
    [0.07, 0],
    [0, 0.07],
    [0, -0.06],
  ])
    cyl(h, 0.026, 0.026, 0.42, S, x, 0.28, z);
  for (let i = 0; i < 5; i++) {
    const q = put(new X.TorusGeometry(0.085, 0.016, 6, 20), 0x7c828e, h, 0, 0.14 + i * 0.07, 0);
    q.rotation.x = Math.PI / 2;
  }
  blob(h, 0.26, 0.2, 0.16, S, 0, 0.56, -0.03);
  for (let i = 0; i < 4; i++) {
    const f = cyl(h, 0.024, 0.028, 0.38, S, -0.12 + i * 0.08, 0.78, -0.1);
    f.rotation.x = 0.12;
  }
  const p = new X.Group();
  p.position.set(0, 0.76, 0.06);
  p.rotation.set(-0.15, 0.35, 0.12);
  h.add(p);
  const TE = 0x1f7a80;
  blob(p, 0.5, 0.27, 0.16, TE, 0, 0.03, 0);
  for (const x of [-1, 1]) {
    const a = blob(p, 0.17, 0.36, 0.15, TE, x * 0.21, -0.1, 0.01);
    a.rotation.z = x * 0.35;
  }
  for (const [x, y] of [
    [-0.13, 0.07],
    [0.07, -0.02],
  ]) {
    const j = cyl(p, 0.045, 0.045, 0.05, BK, x, y, 0.09);
    j.rotation.x = Math.PI / 2;
  }
  [
    [0.15, 0.11],
    [0.19, 0.07],
    [0.11, 0.07],
    [0.15, 0.03],
  ].forEach(([x, y], i) => {
    const b = put(new X.SphereGeometry(0.018, 8, 6), [C.yel, C.red, C.sky, C.green][i], p, x, y, 0.085);
  });
}
const WEB = (() => {
  const c = document.createElement('canvas');
  c.width = c.height = 2;
  const t = new X.CanvasTexture(c);
  t.minFilter = X.LinearMipmapLinearFilter;
  const m = new X.MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false }),
    o = new X.Mesh(new X.PlaneGeometry(1.95, 1.1), m);
  o.position.set(0, 1.03, 0.059);
  o.visible = false;
  mon.add(o);
  return { c, t, m, o, w: 1, h: 1 };
})();
const mug = cyl(desk, 0.13, 0.11, 0.28, C.white, -0.62, 2.24, 0.5);
// silla
const chair = grp(1.1, 0, -1.75);
{
  const D = 0x2c2f39,
    M = 0x434754;
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4 + 0.3,
      o = box(chair, 0.72, 0.08, 0.1, D, Math.cos(a) * 0.36, 0.2, Math.sin(a) * 0.36, 0.03);
    o.rotation.y = -a;
    const w = put(
      new X.SphereGeometry(0.1, 14, 10),
      0x6d7280,
      chair,
      Math.cos(a) * 0.72,
      0.11,
      Math.sin(a) * 0.72,
    );
  }
  cyl(chair, 0.07, 0.09, 0.85, D, 0, 0.6, 0);
  blob(chair, 1.3, 0.28, 1.25, M, 0, 1.12, 0, 3);
  const b = new X.Group();
  b.position.set(0, 1.1, 0.6);
  b.rotation.x = 0.42;
  chair.add(b);
  const h = new X.Shape();
  h.moveTo(-0.56, 0);
  h.quadraticCurveTo(-0.5, 0.75, -0.32, 1.75);
  h.lineTo(0.32, 1.75);
  h.quadraticCurveTo(0.5, 0.75, 0.56, 0);
  h.closePath();
  put(
    new X.ExtrudeGeometry(h, { depth: 0.03, bevelSize: 0.03, bevelThickness: 0.02, bevelSegments: 2 }),
    mat(M, { transparent: true, opacity: 0.8 }),
    b,
    0,
    0,
    0,
  );
  box(b, 0.13, 1.8, 0.06, D, 0, 0.9, 0.06, 0.02);
  blob(b, 0.82, 0.36, 0.24, D, 0, 1.86, 0, 4);
}
export { pc, WEB, mug, chair, desk };
