/* El muñeco: cuerpo, ropa, auriculares, zapatillas y notas musicales. */
import * as X from 'three';
import { grp, put, blob, screen, box, cyl, C, mat } from './base.js';

// monigote: mira hacia -z; los ángulos positivos llevan brazos y piernas hacia delante
const me = grp(1.1, 0, -1.75, 'me'),
  K_ = {
    skin: 0xf0c09a,
    hair: 0x2a1c1a,
    top: 0x24242c,
    cuff: 0x101015,
    leg: 0x2b2b34,
    fold: 0x474754,
    hood: 0x30303a,
    shoe: 0xfdf8ec,
    pink: 0xff8fb0,
    met: 0xdfe5f0,
  };
// blob: caja muy redondeada; lock: mechón que acaba en punta
const lock = (p, w, h, d, x, y, z, rx = 0, rz = 0) => {
  const g = new X.SphereGeometry(0.5, 16, 14),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const y0 = a.getY(i),
      k = 0.22 + 0.95 * Math.min(1, y0 + 0.75);
    a.setXYZ(i, a.getX(i) * w * k, (y0 - 0.35) * h, a.getZ(i) * d * k);
  }
  g.computeVertexNormals();
  const o = put(g, K_.hair, p, x, y, z);
  o.rotation.set(rx, 0, rz);
  return o;
};
const hips = new X.Group();
me.add(hips);
blob(hips, 1.02, 0.52, 0.76, K_.leg, 0, 0.02, 0);
const body = new X.Group();
hips.add(body);
blob(body, 1.06, 0.98, 0.78, K_.top, 0, 0.44, 0, 3.4);
blob(body, 1, 0.2, 0.74, K_.cuff, 0, 0.02, 0, 3.6);
blob(body, 0.6, 0.26, 0.12, K_.cuff, 0, 0.2, -0.36);
// dibujo de la sudadera: estrella cromada con órbita
const art = screen(256, 180);
{
  const c = art.c,
    star = (x, y, R, q, f) => {
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4 - Math.PI / 2,
          k = i % 2 ? R * q : R;
        c.lineTo(x + Math.cos(a) * k * (i % 4 ? 0.78 : 1), y + Math.sin(a) * k);
      }
      c.closePath();
      c.fillStyle = f;
      c.fill();
    };
  const ring = (w, k, a, b) => {
    c.lineWidth = w;
    c.strokeStyle = k;
    c.beginPath();
    c.ellipse(128, 90, 114, 34, -0.42, a, b);
    c.stroke();
  };
  ring(15, '#fff', 0, 7);
  ring(4, '#1c1c23', 0, 7);
  star(128, 90, 88, 0.33, '#1c1c23');
  star(128, 90, 80, 0.29, '#fff');
  star(128, 90, 42, 0.2, '#1c1c23');
  ring(25, '#1c1c23', 0.45, 2.45);
  ring(15, '#fff', 0.4, 2.5);
  ring(4, '#1c1c23', 0.4, 2.5);
  star(222, 30, 27, 0.24, '#fff');
  star(36, 150, 25, 0.24, '#fff');
  star(208, 152, 15, 0.24, '#fff');
  c.fillStyle = '#101015';
  c.fillRect(116, 0, 24, 256);
  c.fillStyle = '#c9d1e0';
  for (let y = 2; y < 256; y += 11) {
    c.fillRect(120, y, 9, 6);
    c.fillRect(127, y + 5, 9, 6);
  }
}
box(body, 0.07, 0.14, 0.04, K_.met, 0, 0.76, -0.44, 0.015);
{
  const g = new X.PlaneGeometry(0.88, 0.62, 10, 10),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++)
    a.setZ(i, -(Math.abs(a.getX(i)) ** 3) * 0.9 - Math.abs(a.getY(i)) ** 3 * 0.5);
  const o = put(g, new X.MeshBasicMaterial({ map: art.t, transparent: true }), body, 0, 0.5, -0.425);
  o.rotation.y = Math.PI;
  o.castShadow = false;
}
const hood = put(new X.TorusGeometry(0.36, 0.15, 14, 30), K_.top, body, 0, 0.86, 0.08);
hood.rotation.x = 1.35;
hood.scale.set(1.12, 1, 1);
for (const x of [-0.27, 0.27]) cyl(body, 0.022, 0.022, 0.17, K_.shoe, x, 0.76, -0.42);
const head = new X.Group();
head.position.set(0, 0.9, 0);
body.add(head);
blob(head, 1.42, 1.2, 1.26, K_.skin, 0, 0.6, 0, 2.7);
const eyes = new X.Group();
eyes.position.set(0, 0.5, 0);
head.add(eyes);
for (const x of [-0.3, 0.3]) {
  const e = put(
    new X.SphereGeometry(1, 20, 16),
    new X.MeshBasicMaterial({ color: 0x241a2b }),
    eyes,
    x,
    0,
    -0.585,
  );
  e.scale.set(0.1, 0.155, 0.05);
  const w = put(
    new X.SphereGeometry(0.04, 12, 10),
    new X.MeshBasicMaterial({ color: 0xffffff }),
    eyes,
    x + 0.03,
    0.065,
    -0.628,
  );
  w.scale.z = 0.5;
  for (const o of [e, w]) o.castShadow = false;
  const v = box(head, 0.17, 0.035, 0.04, K_.hair, x, 0.745, -0.59, 0.015);
  v.rotation.z = x > 0 ? -0.12 : 0.12;
}
{
  const m = put(new X.TorusGeometry(0.065, 0.017, 8, 16, Math.PI), 0xa8483f, head, 0, 0.32, -0.615);
  m.rotation.z = Math.PI;
  m.castShadow = false;
}
// mullet: flequillo y lados cortos, nuca larga
blob(head, 1.36, 0.72, 1.2, K_.hair, 0, 0.98, -0.02, 2.6);
blob(head, 1.4, 1.05, 0.72, K_.hair, 0, 0.66, 0.4, 2.7);
[
  [-0.5, 0.3, 0.34],
  [-0.27, 0.36, 0.16],
  [-0.02, 0.34, -0.1],
  [0.22, 0.38, -0.22],
  [0.46, 0.32, -0.38],
].forEach(([x, h, z]) => lock(head, 0.36, h * 1.35, 0.26, x, 0.93, -0.56 + Math.abs(x) * 0.14, 0.16, z));
for (const x of [-1, 1]) {
  lock(head, 0.24, 0.5, 0.26, x * 0.6, 0.74, -0.42, 0.05, x * 0.04);
  lock(head, 0.2, 0.4, 0.2, x * 0.6, 0.44, -0.4, 0.1, x * 0.12);
}
for (const x of [-0.42, -0.2, 0.02, 0.24, 0.44])
  lock(head, 0.28, 0.3, 0.24, x, 0.12, 0.42 - Math.abs(x) * 0.2, -0.2, x * 0.3);
blob(head, 1.68, 1.58, 1.44, K_.hood, 0, 0.72, 0.2, 3.5);
{
  const h = put(new X.TorusGeometry(0.7, 0.1, 14, 48), K_.hood, head, 0, 0.71, -0.36);
  h.scale.set(1.07, 1, 1.9);
}
// auriculares negros mate, ovalados y con diadema acolchada
{
  const M = 0x101014,
    S = 0x08080a,
    E = 0x7a7a88;
  const band = put(new X.TorusGeometry(0.85, 0.06, 12, 48, Math.PI), M, head, 0, 0.64, 0.02);
  band.scale.set(1.09, 1.12, 1.9);
  const cush = put(new X.TorusGeometry(0.815, 0.055, 12, 40, Math.PI * 0.5), S, head, 0, 0.64, 0.02);
  cush.rotation.z = Math.PI * 0.25;
  cush.scale.set(1.09, 1.12, 1.8);
  for (const x of [-1, 1]) {
    box(head, 0.075, 0.42, 0.17, M, x * 0.945, 0.78, 0.02, 0.03);
    const cup = (a, b, h, c, px) => {
      const o = cyl(head, x > 0 ? b : a, x > 0 ? a : b, h, c, x * px, 0.54, 0.02);
      o.rotation.z = Math.PI / 2;
      o.scale.x = 1.2;
      return o;
    };
    cup(0.27, 0.27, 0.13, S, 0.83);
    cup(0.31, 0.31, 0.13, M, 0.94);
    cup(0.31, 0.25, 0.07, M, 1.035);
    cup(0.2, 0.2, 0.02, E, 1.074);
    cup(0.185, 0.185, 0.024, M, 1.078);
  }
}
const limb = (p, x, y, a) => {
  const u = new X.Group();
  u.position.set(x, y, 0);
  u.rotation.order = 'YXZ';
  p.add(u);
  const l = new X.Group();
  l.position.y = -a;
  u.add(l);
  return [u, l];
};
const arm = (x) => {
    const a = limb(body, x, 0.7, 0.36);
    blob(a[0], 0.4, 0.62, 0.42, K_.top, 0, -0.16, 0, 2.6);
    blob(a[1], 0.38, 0.56, 0.4, K_.top, 0, -0.16, 0, 2.6);
    blob(a[1], 0.3, 0.12, 0.3, K_.cuff, 0, -0.4, 0);
    put(new X.SphereGeometry(0.14, 16, 12), K_.skin, a[1], 0, -0.5, 0);
    return a;
  },
  aL = arm(-0.5),
  aR = arm(0.5);
// zapatilla estilo Jordan 4: alas laterales, malla, lengüeta alta, cámara de aire y talonera
const shoe = (p, o) => {
  const g = new X.Group();
  g.position.set(0, -0.79, o ? -0.33 : -0.22);
  g.scale.set(0.9, 0.9, 0.86);
  p.add(g);
  const B = 0x15151a,
    W = 0xffffff,
    G = 0x8b919e,
    A = 0x8fd3f5;
  blob(g, 0.5, 0.08, 1.04, B, 0, 0.04, 0, 5);
  blob(g, 0.51, 0.15, 1.03, W, 0, 0.125, 0, 5);
  blob(g, 0.52, 0.14, 0.44, B, 0, 0.125, 0.28, 5);
  for (const x of [-0.255, 0.255]) box(g, 0.02, 0.065, 0.2, A, x, 0.115, 0.25, 0.008);
  blob(g, 0.44, 0.26, 0.56, W, 0, 0.25, -0.2, 2.6);
  blob(g, 0.475, 0.17, 0.66, G, 0, 0.215, -0.17, 3);
  blob(g, 0.43, 0.42, 0.52, W, 0, 0.33, 0.2, 2.8);
  box(g, 0.25, 0.4, 0.09, W, 0, 0.47, -0.06, 0.035).rotation.x = 0.42;
  box(g, 0.17, 0.1, 0.03, C.red, 0, 0.6, -0.07, 0.01).rotation.x = 0.42;
  for (let i = 0; i < 3; i++) box(g, 0.26, 0.035, 0.05, B, 0, 0.33 + i * 0.065, -0.235 + i * 0.05, 0.014);
  for (const x of [-1, 1]) {
    const w = box(g, 0.03, 0.25, 0.1, B, x * 0.215, 0.37, -0.05, 0.012);
    w.rotation.x = 0.5;
    const v = box(g, 0.03, 0.08, 0.3, B, x * 0.22, 0.29, 0.07, 0.012);
    v.rotation.x = -0.25;
    for (let i = 0; i < 3; i++) box(g, 0.02, 0.02, 0.17, G, x * 0.222, 0.35 + i * 0.045, 0.12, 0.006);
  }
  box(g, 0.2, 0.26, 0.06, C.red, 0, 0.42, 0.45, 0.025);
};
// pantalón baggy: cae ancho y hace arrugas sobre la zapatilla
const leg = (x, o) => {
    const a = limb(hips, x, 0, 0.42);
    blob(a[0], 0.64, 0.76, 0.68, K_.leg, 0, -0.2, 0, 2.7);
    const pts = [
      [0.02, 0.16],
      [0.25, 0.12],
      [0.29, -0.06],
      [0.33, -0.24],
      [0.31, -0.31],
      [0.37, -0.38],
      [0.34, -0.45],
      [0.41, -0.53],
      [0.4, -0.61],
      [0.3, -0.63],
      [0.02, -0.6],
    ].map((v) => new X.Vector2(...v));
    const m = put(new X.LatheGeometry(pts.reverse(), 30), mat(K_.leg, { side: X.DoubleSide }), a[1], 0, 0, 0);
    m.scale.set(1.12, o ? 0.82 : 0.93, o ? 1.02 : 1.14);
    m.position.z = o ? 0.05 : 0;
    for (const [y, q] of o
      ? [
          [-0.25, 0.36],
          [-0.37, 0.39],
        ]
      : [
          [-0.29, 0.362],
          [-0.42, 0.392],
        ]) {
      const f = put(new X.TorusGeometry(q, 0.018, 6, 30), K_.fold, a[1], 0, y, o ? 0.05 : 0);
      if (o) f.scale.y = 0.92;
      f.rotation.x = Math.PI / 2;
    }
    shoe(a[1], o);
    return a;
  },
  lL = leg(-0.33, 1),
  lR = leg(0.33);
const cup = cyl(aR[1], 0.16, 0.14, 0.32, C.white, 0, -0.52, -0.17),
  joy = new X.Group();
joy.position.set(0, 0.5, -0.86);
body.add(joy);
box(joy, 0.6, 0.14, 0.34, C.white, 0, 0, 0, 0.06);
for (const x of [-0.17, 0.17]) cyl(joy, 0.05, 0.05, 0.07, C.dark, x, 0.09, 0);
const nt = screen(64, 64);
nt.c.fillStyle = '#fff';
nt.c.beginPath();
nt.c.ellipse(22, 48, 13, 10, -0.3, 0, 7);
nt.c.fill();
nt.c.fillRect(29, 10, 6, 38);
nt.c.beginPath();
nt.c.moveTo(29, 8);
nt.c.quadraticCurveTo(54, 14, 50, 36);
nt.c.quadraticCurveTo(46, 24, 29, 22);
nt.c.fill();
const notes = [0, 1, 2].map((i) => {
  const o = new X.Sprite(
    new X.SpriteMaterial({
      map: nt.t,
      color: [C.white, C.yel, K_.pink][i],
      transparent: true,
      depthWrite: false,
    }),
  );
  me.add(o);
  return o;
});
export { me, hips, body, eyes, notes, head, aL, aR, lL, lR, cup, joy };
