/* Suelo, paredes y el resto de muebles. */
import * as X from 'three';
import { box, room, C, grp, screen, put, cyl, mat, bulb, glow, blob } from './base.js';

// suelo y paredes
box(room, 10.6, 0.5, 10.6, C.wood, -0.15, -0.27, -0.15, 0.1);
box(room, 10, 0.06, 10, C.floor, 0, 0, 0, 0.02);
box(room, 0.4, 6.9, 10.6, C.wall2, -5.2, 3.2, -0.15, 0.1);
box(room, 10.6, 6.9, 0.4, C.wall, -0.15, 3.2, -5.2, 0.1);
box(room, 0.12, 0.35, 10, C.trim, -4.95, 0.2, 0, 0.04);
box(room, 10, 0.35, 0.12, C.trim, 0, 0.2, -4.95, 0.04);
// ventana
const win = grp(2.35, 4.85, -4.95);
box(win, 3.3, 2.2, 0.2, C.white, 0, 0, 0, 0.08);
const pane = screen(256, 168);
put(new X.PlaneGeometry(2.95, 1.85), pane.m, win, 0, 0, 0.12).castShadow = false;
for (let i = 0; i < 5; i++) box(win, 2.95, 0.115, 0.05, 0xd3dcd0, 0, 0.86 - i * 0.12, 0.13, 0.02);
box(win, 0.09, 1.85, 0.08, C.white, 0, 0, 0.17, 0.03);
box(win, 3.6, 0.14, 0.45, C.white, 0, -1.12, 0.15, 0.05);
// armario de red
const rack = grp(-4.05, 0, -3.75, '#sobre-mi/intereses');
box(rack, 1.75, 3.9, 1.75, C.dark, 0, 1.97, 0, 0.08);
const leds = [];
for (let i = 0; i < 5; i++) {
  const y = 0.65 + i * 0.68;
  box(rack, 0.06, 0.54, 1.45, i % 2 ? 0x3a3943 : 0x4c4a56, 0.88, y, 0, 0.02);
  for (let k = 0; k < 5; k++) {
    const m = new X.MeshBasicMaterial({ color: C.yel });
    const l = put(new X.BoxGeometry(0.05, 0.09, 0.09), m, rack, 0.93, y + 0.08, -0.5 + k * 0.17);
    l.castShadow = false;
    leds.push([m, Math.random() * 9, 1 + Math.random() * 4]);
  }
  for (let k = 0; k < 3; k++) box(rack, 0.04, 0.05, 0.3, C.dark, 0.92, y - 0.13, -0.4 + k * 0.4, 0.01);
}
// cable y paquete de datos
const path = new X.CatmullRomCurve3(
  [
    [-3.1, 0.09, -3.4],
    [-2.6, 0.09, -2.9],
    [-1.9, 0.09, -3.55],
    [-0.9, 0.09, -4],
    [1, 0.09, -4.3],
    [2.7, 0.09, -4.55],
    [3.2, 0.5, -4.78],
    [3.22, 1.9, -4.8],
    [3.22, 2.6, -4.6],
  ].map((a) => new X.Vector3(...a)),
);
put(new X.TubeGeometry(path, 90, 0.05, 8), 0xc23a56, room, 0, 0, 0);
const pack = put(
  new X.SphereGeometry(0.13, 18, 14),
  new X.MeshBasicMaterial({ color: C.yel }),
  room,
  0,
  0,
  0,
);
// mueble, consola y juegos
const tv = grp(-4.2, 0, 1.6, '#sobre-mi');
box(tv, 1.25, 1, 4.3, C.wood, 0, 0.55, 0, 0.08);
for (const z of [-1.05, 1.05]) box(tv, 0.06, 0.72, 1.95, C.trim, 0.62, 0.55, z, 0.03);
box(tv, 0.5, 0.1, 1.2, C.dark, 0, 1.1, 0, 0.04);
box(tv, 0.16, 1.95, 3.3, C.dark, -0.05, 2.15, 0, 0.06);
const game = screen(320, 180);
const gp = put(new X.PlaneGeometry(3.08, 1.74), game.m, tv, 0.045, 2.15, 0);
gp.rotation.y = Math.PI / 2;
gp.castShadow = false;
box(tv, 0.7, 0.22, 0.75, C.white, 0.1, 1.16, -1.72, 0.07);
// alfombra, puf y mando
cyl(room, 2.35, 2.35, 0.05, C.red, -0.9, 0.055, 1.75);
cyl(room, 1.75, 1.75, 0.05, 0xd9c7b4, -0.9, 0.075, 1.75);
const puf = grp(-0.3, 0, 2.1);
const pm = put(new X.SphereGeometry(1.02, 36, 24), C.mid, puf, 0, 0.62, 0);
pm.scale.set(1, 0.68, 1);
const pb = put(new X.SphereGeometry(0.72, 30, 20), C.mid, puf, 0.5, 1.12, 0);
pb.scale.set(0.62, 0.95, 1.1);
const pad = grp(-2, 0, 2.5, '#sobre-mi');
box(pad, 0.38, 0.16, 0.72, C.white, 0, 0.2, 0, 0.07);
for (const z of [-0.17, 0.17]) cyl(pad, 0.07, 0.07, 0.09, C.dark, 0, 0.31, z);
// foto
const pic = grp(-3.35, 4.55, -4.9, '#sobre-mi');
box(pic, 1.45, 1.7, 0.14, C.white, 0, 0, 0, 0.05);
const f = screen(160, 190);
f.c.fillStyle = '#a3243f';
f.c.fillRect(0, 0, 160, 190);
f.c.fillStyle = '#f4ece1';
f.c.beginPath();
f.c.arc(80, 78, 32, 0, 7);
f.c.fill();
f.c.beginPath();
f.c.ellipse(80, 186, 58, 62, 0, 0, 7);
f.c.fill();
const fp = put(new X.PlaneGeometry(1.15, 1.4), f.m, pic, 0, 0, 0.08);
fp.castShadow = false;
// lámpara
const lamp = grp(-4.15, 0, -1.65, 'light');
cyl(lamp, 0.45, 0.5, 0.12, C.dark, 0, 0.1, 0);
cyl(lamp, 0.05, 0.05, 3.6, C.dark, 0, 1.9, 0);
const shade = mat(0xf7dfb2, { emissive: 0xffb060, emissiveIntensity: 0.2 });
cyl(lamp, 0.42, 0.72, 0.85, shade, 0, 3.8, 0);
bulb.position.set(3.6, 3.3, -1.2);
glow.position.set(-2.6, 2.4, 1.6);
room.add(bulb, glow);
// cama con colcha granate
{
  const g = new X.Group();
  g.position.set(3.65, 0, 2.32);
  room.add(g);
  box(g, 2.2, 0.62, 4.9, C.trim, 0, 0.4, 0, 0.06);
  box(g, 2.24, 0.3, 4.94, 0xefe4d6, 0, 0.62, 0, 0.1);
  const N = 44,
    L = 60,
    p = new X.PlaneGeometry(1, 1, N, L),
    a = p.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const u = a.getX(i) * 3.2,
      v = 0.5 - a.getY(i),
      w = v * 4.45,
      ex = Math.max(0, Math.abs(u) - 1.14),
      ez = Math.max(0, w - 3.72),
      x = Math.sign(u) * Math.min(Math.abs(u), 1.14 + ex * 0.12),
      z = -1.2 + Math.min(w, 3.72) + ez * 0.12,
      y =
        1.02 -
        ex * (0.95 + 0.12 * Math.sin(w * 4)) -
        ez * 0.95 +
        (ex || ez
          ? 0
          : 0.05 * Math.sin(u * 2.1 + w * 1.7) +
            0.035 * Math.sin(u * 5 - w * 2.6) +
            0.02 * Math.sin(w * 7 + u * 3));
    a.setXYZ(
      i,
      x + (ex ? 0.03 * Math.sin(w * 6) : 0),
      Math.max(0.16, y),
      z + (ez ? 0.03 * Math.sin(u * 7) : 0),
    );
  }
  p.computeVertexNormals();
  put(p, mat(0x78182f, { side: X.DoubleSide }), g, 0, 0, 0);
  box(g, 2.3, 0.14, 0.5, 0x8f2a43, 0, 1.06, -1.12, 0.06);
  blob(g, 1.7, 0.42, 0.85, 0xe3d3c1, -0.12, 1.12, -1.9, 3);
  const st = screen(128, 96),
    c = st.c;
  c.fillStyle = '#f7f2e8';
  c.fillRect(0, 0, 128, 96);
  c.fillStyle = '#a3243f';
  for (let i = 0; i < 12; i++) {
    const x = 16 + (i % 4) * 32,
      y = 16 + (i >> 2) * 32;
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const q = (k * Math.PI) / 5 - Math.PI / 2,
        R = k % 2 ? 3.4 : 8;
      c.lineTo(x + Math.cos(q) * R, y + Math.sin(q) * R);
    }
    c.fill();
  }
  const cu = blob(g, 0.95, 0.7, 0.3, 0xf7f2e8, 0.55, 1.42, -1.72, 3);
  cu.rotation.x = -0.4;
  const cf = put(new X.PlaneGeometry(0.68, 0.46), mat(0xffffff, { map: st.t }), g, 0.55, 1.485, -1.565);
  cf.rotation.x = -0.4;
  cf.castShadow = false;
  box(g, 2.3, 1.42, 0.26, C.trim, 0, 0.76, -2.5, 0.09);
}
// skate
{
  const g = new X.Group();
  g.position.set(-2.75, 0.0, 4.3);
  g.rotation.y = 0.22;
  room.add(g);
  const deck = (h, y, c, k) => {
    const q = new X.Shape(),
      w = 0.27 * k,
      l = 0.68;
    q.absarc(l, 0, w, -Math.PI / 2, Math.PI / 2);
    q.absarc(-l, 0, w, Math.PI / 2, Math.PI * 1.5);
    const e = new X.ExtrudeGeometry(q, { depth: h, bevelEnabled: false, curveSegments: 20 });
    e.rotateX(-Math.PI / 2);
    const a = e.attributes.position;
    for (let i = 0; i < a.count; i++) {
      const d = Math.max(0, Math.abs(a.getX(i)) - 0.62);
      a.setY(i, a.getY(i) + d * d * 0.9);
    }
    e.computeVertexNormals();
    put(e, c, g, 0, y, 0);
  };
  deck(0.05, 0.24, 0xc98d52, 1);
  deck(0.012, 0.29, 0x24262e, 0.98);
  for (const x of [-0.5, 0.5]) {
    box(g, 0.1, 0.1, 0.34, 0xaab0ba, x, 0.19, 0, 0.02);
    for (const z of [-0.2, 0.2]) {
      const w = cyl(g, 0.095, 0.095, 0.1, 0xf1dfba, x, 0.12, z);
      w.rotation.x = Math.PI / 2;
    }
  }
}
// planta
const plant = grp(4.35, 0, -3.9);
cyl(plant, 0.42, 0.32, 0.7, C.white, 0, 0.38, 0);
for (let i = 0; i < 9; i++) {
  const l = put(
    new X.SphereGeometry(0.5, 16, 12),
    C.green,
    plant,
    Math.cos(i * 2.4) * 0.32,
    1.25 + i * 0.13,
    Math.sin(i * 2.4) * 0.32,
  );
  l.scale.set(0.28, 1.15, 0.5);
  l.rotation.set(Math.sin(i * 2.4) * 0.6, i * 2.4, -Math.cos(i * 2.4) * 0.6);
}
export { pane, game, pad, tv, shade, path, pack, leds, rack, pic, lamp };
