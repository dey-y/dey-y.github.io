/* Lienzo, cámara, luces y las piezas básicas con las que se construye todo el cuarto. */
import * as X from 'three';
import { root, stage } from '../pagina.js';

/* colores */
const C = {
  wall: 0x53515d,
  wall2: 0x474550,
  floor: 0x66636e,
  wood: 0x7d5039,
  dark: 0x1d1c22,
  white: 0xf4ece1,
  red: 0x8a1c36,
  yel: 0xffc13d,
  sky: 0xa9dcf5,
  green: 0x3c8f6a,
  mid: 0xa09aa8,
  trim: 0x2b2a31,
};
const ren = new X.WebGLRenderer({ antialias: true, alpha: true });
root.classList.add('tres');
requestAnimationFrame(() => requestAnimationFrame(() => root.classList.add('ya')));
ren.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
ren.shadowMap.enabled = true;
ren.shadowMap.type = X.PCFSoftShadowMap;
stage.prepend(ren.domElement);
const cv = ren.domElement;
cv.setAttribute('aria-hidden', 'true');
const sc = new X.Scene(),
  cam = new X.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
cam.position.set(20, 16.5, 20);
cam.lookAt(0, 2, 0);
const amb = new X.HemisphereLight(0xffffff, 0xffe2b8, 0.72),
  sun = new X.DirectionalLight(0xfff1d6, 0.55);
sun.position.set(9, 15, 5);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
Object.assign(sun.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
sun.shadow.bias = -0.0006;
sun.shadow.normalBias = 0.03;
const bulb = new X.PointLight(0xffb65c, 0, 15, 1.5),
  glow = new X.PointLight(0x6fb4ff, 0, 8, 1.6);
sc.add(amb, sun);
const room = new X.Group();
sc.add(room);
const mat = (c, o) => new X.MeshLambertMaterial({ color: c, ...o });
const put = (g, m, p, x, y, z) => {
  const o = new X.Mesh(g, m.isMaterial ? m : mat(m));
  o.position.set(x, y, z);
  o.castShadow = o.receiveShadow = true;
  p.add(o);
  return o;
};
const box = (p, w, h, d, c, x, y, z, r = 0.07) => {
  r = Math.min(r, w / 2.2, h / 2.2, d / 2.2);
  const a = w / 2 - r,
    b = h / 2 - r,
    s = new X.Shape();
  s.moveTo(-a, -b);
  s.lineTo(a, -b);
  s.lineTo(a, b);
  s.lineTo(-a, b);
  const g = new X.ExtrudeGeometry(s, { depth: d - 2 * r, bevelSize: r, bevelThickness: r, bevelSegments: 3 });
  g.translate(0, 0, -(d / 2 - r));
  return put(g, c, p, x, y, z);
};
const cyl = (p, a, b, h, c, x, y, z) => put(new X.CylinderGeometry(a, b, h, 36), c, p, x, y, z);
const blob = (p, w, h, d, c, x, y, z, n = 3) => {
  const g = new X.SphereGeometry(1, 32, 24),
    a = g.attributes.position;
  for (let i = 0; i < a.count; i++) {
    const q = [a.getX(i), a.getY(i), a.getZ(i)],
      k = q.reduce((m, v) => m + Math.abs(v) ** n, 0) ** (-1 / n);
    a.setXYZ(i, (q[0] * k * w) / 2, (q[1] * k * h) / 2, (q[2] * k * d) / 2);
  }
  g.computeVertexNormals();
  return put(g, c, p, x, y, z);
};
const grp = (x, y, z, link) => {
  const g = new X.Group();
  g.position.set(x, y, z);
  g.userData = { link, y, k: 0 };
  room.add(g);
  return g;
};
const screen = (w, h) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const t = new X.CanvasTexture(c);
  t.minFilter = X.LinearFilter;
  return { c: c.getContext('2d'), t, m: new X.MeshBasicMaterial({ map: t }) };
};
export { box, room, C, grp, screen, put, cyl, mat, bulb, glow, blob, ren, cam, sc, cv, amb, sun };
