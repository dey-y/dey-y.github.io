/* Baldas con las figuras y los mangas. */
import * as X from 'three';
import { grp, box, C, put, screen, mat, cyl, blob } from './base.js';
import { eva } from './modelo_eva.js';

// baldas con figuras, todas mirando a la habitación
const sh = grp(-4.2, 0, 1.6, '#balda'),
  pz = [];
box(sh, 0.75, 0.12, 3.06, C.wood, -0.35, 3.85, 1.03, 0.04);
box(sh, 0.75, 0.12, 1.9, C.wood, -0.35, 5.05, -0.75, 0.04);
{
  const f = (y, z, k = 1) => {
      const g = new X.Group();
      g.position.set(-0.3, y, z);
      g.rotation.y = Math.PI / 2;
      g.scale.setScalar(k);
      sh.add(g);
      return g;
    },
    eye = (g, x, y, z, q = 0.035, c = 0x17161b) => {
      const o = put(new X.SphereGeometry(q, 12, 10), new X.MeshBasicMaterial({ color: c }), g, x, y, z);
      o.castShadow = false;
    },
    CR = 0xf4ece1,
    GR = 0xb52f4c,
    TE = 0x2f8f93,
    GY = 0x8d8995;
  // mangas: lomo con título y número
  const book = (p, w, h, d, bg, up, draw) => {
    const g = new X.Group();
    p.add(g);
    box(g, w, h, d, bg, 0, 0, 0, 0.006);
    box(g, w * (up ? 0.72 : 1.004), h * (up ? 1.004 : 0.72), d * 0.97, 0xf3ead6, 0, 0, -0.012, 0.003);
    const q = screen(1024, up ? 200 : 144);
    draw(q.c);
    q.t.anisotropy = 8;
    const l = up ? h : w,
      o = put(
        new X.PlaneGeometry(l - 0.004, (up ? w : h) - 0.004),
        mat(0xffffff, { map: q.t }),
        g,
        0,
        0,
        d / 2 + 0.003,
      );
    if (up) o.rotation.z = -Math.PI / 2;
    o.castShadow = false;
    return g;
  };
  const tx = (c, t, x, y, font, col, w, al = 'left') => {
    c.font = font;
    c.fillStyle = col;
    c.textAlign = al;
    c.textBaseline = 'middle';
    c.fillText(t, x, y, w);
  };
  // unidad 01
  const ext = (p, pts, d, c, x, y, z, tap, b = 0.007) => {
    const s = new X.Shape();
    pts.forEach((q, i) => (i ? s.lineTo(q[0], q[1]) : s.moveTo(q[0], q[1])));
    const g = new X.ExtrudeGeometry(s, {
      depth: Math.max(0.001, d - 2 * b),
      bevelSize: b,
      bevelThickness: b,
      bevelSegments: 2,
    });
    g.translate(0, 0, -(d / 2 - b));
    if (tap) {
      const a = g.attributes.position;
      for (let i = 0; i < a.count; i++) a.setZ(i, a.getZ(i) * tap(a.getX(i), a.getY(i)));
      g.computeVertexNormals();
    }
    return put(g, c, p, x, y, z);
  };
  const side = (...a) => {
    const o = ext(...a);
    o.rotation.y = -Math.PI / 2;
    return o;
  };
  const tube = (p, a, b, r1, r2, c, fx = 1, fz = 1) => {
    const A = new X.Vector3(...a),
      B = new X.Vector3(...b),
      D = B.clone().sub(A),
      o = cyl(p, r2, r1, D.length(), c, 0, 0, 0);
    o.position.copy(A).addScaledVector(D, 0.5);
    o.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), D.normalize());
    o.scale.set(fx, 1, fz);
    return o;
  };
  const ball = (p, r, c, x, y, z) => put(new X.SphereGeometry(r, 18, 14), c, p, x, y, z);
  /* piezas con volumen: perfil torneado entre dos puntos */
  const pv = (c, s = 0.35, n = 45) =>
    new X.MeshPhongMaterial({ color: c, specular: new X.Color(s, s, s), shininess: n });
  const org = (p, a, b, pr, c, fx = 1, fz = 1) => {
    const A = new X.Vector3(...a),
      D = new X.Vector3(...b).sub(A),
      L = D.length(),
      cv = new X.CatmullRomCurve3(pr.map((q) => new X.Vector3(q[1], q[0] * L, 0))),
      pt = cv.getPoints(26).map((v) => new X.Vector2(Math.max(0, v.x), v.y));
    pt.unshift(new X.Vector2(0, pt[0].y));
    pt.push(new X.Vector2(0, pt[pt.length - 1].y));
    const o = put(new X.LatheGeometry(pt, 28), c, p, ...a);
    if (!c.isMaterial) o.material.side = X.DoubleSide;
    else c.side = X.DoubleSide;
    o.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), D.normalize());
    o.scale.set(fx, 1, fz);
    return o;
  };
  const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const peana = (g, c) => {
    cyl(g, 0.25, 0.265, 0.03, pv(0x17151b, 0.4, 60), 0, 0.015, 0);
    cyl(g, 0.252, 0.252, 0.008, pv(c, 0.4, 60), 0, 0.027, 0);
  };
  /* une las piezas de cada figura por material: mismas formas, muchas menos llamadas de dibujo */
  const fuse = (g) => {
    g.updateMatrixWorld(true);
    const inv = new X.Matrix4().copy(g.matrixWorld).invert(),
      by = {},
      old = [],
      ex = [];
    g.traverse((o) => {
      if (!o.isMesh) return;
      const m = o.material;
      if (m.map) {
        const q = new X.Mesh(
          o.geometry.clone().applyMatrix4(new X.Matrix4().multiplyMatrices(inv, o.matrixWorld)),
          m,
        );
        q.receiveShadow = true;
        ex.push(q);
        old.push(o);
        return;
      }
      const k = m.type + m.color.getHex() + (m.shininess || '') + o.castShadow + (m.side || 0);
      (by[k] = by[k] || []).push(o);
      old.push(o);
    });
    for (const k in by) {
      const P = [],
        N = [];
      by[k].forEach((o) => {
        const q = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(
          new X.Matrix4().multiplyMatrices(inv, o.matrixWorld),
        );
        P.push(q.attributes.position.array);
        N.push(q.attributes.normal.array);
      });
      const j = (l) => {
          const a = new Float32Array(l.reduce((n, x) => n + x.length, 0));
          let i = 0;
          l.forEach((x) => {
            a.set(x, i);
            i += x.length;
          });
          return new X.BufferAttribute(a, 3);
        },
        b = new X.BufferGeometry();
      b.setAttribute('position', j(P));
      b.setAttribute('normal', j(N));
      const o = by[k][0],
        n = new X.Mesh(b, o.material);
      n.castShadow = o.castShadow;
      n.receiveShadow = true;
      by[k].n = n;
    }
    old.forEach((o) => {
      o.parent.remove(o);
      o.geometry.dispose();
    });
    while (g.children.length) g.remove(g.children[0]);
    for (const k in by) g.add(by[k].n);
    ex.forEach((o) => g.add(o));
  };
  /* secciones a lo largo de z: [z, medio ancho, y alta, y baja] */
  const loft = (p, S, c, x = 0, y = 0, z = 0, e = 2, n = 28) => {
    const P = [],
      I = [];
    S.forEach((q) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2,
          C = Math.cos(a),
          D = Math.sin(a),
          k = (Math.abs(C) ** e + Math.abs(D) ** e) ** (-1 / e);
        P.push(C * k * q[1], (q[2] + q[3]) / 2 + (D * k * (q[2] - q[3])) / 2, q[0]);
      }
    });
    for (let j = 0; j < S.length - 1; j++)
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n);
        I.push(a, b, a + n, b, b + n, a + n);
      }
    for (const j of [0, S.length - 1]) {
      const m = P.length / 3,
        q = S[j];
      P.push(0, (q[2] + q[3]) / 2, q[0]);
      for (let i = 0; i < n; i++) {
        const a = j * n + i,
          b = j * n + ((i + 1) % n);
        j ? I.push(a, b, m) : I.push(b, a, m);
      }
    }
    const g = new X.BufferGeometry();
    g.setAttribute('position', new X.BufferAttribute(new Float32Array(P), 3));
    g.setIndex(I);
    g.computeVertexNormals();
    return put(g, c, p, x, y, z);
  };
  /* EVA-01: «EVA-01» de AngryBearr, CC BY 4.0, https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea · simplificado, sin escenario y con colores ajustados */
  {
    const g = f(3.91, 1.93, 1.26);
    g.rotation.y = 0.32;
    pz[0] = g;
    g.userData.item = 0;
    for (const [a, b, h, c, y] of [
      [0.235, 0.25, 0.03, 0x17151b, 0.015],
      [0.237, 0.237, 0.008, 0x4b2f73, 0.027],
    ])
      cyl(g, a, b, h, pv(c, 0.4, 60), 0, y, 0).scale.z = 2.02;
    const r = eva,
      k = 0.96;
    r.scale.setScalar(k);
    r.position.y = 0.031;
    g.add(r);
    const R = new X.MeshLambertMaterial({ color: 0x3a3842, flatShading: true }),
      p = put(
        new X.CylinderGeometry(0.062, 0.098, 0.0936 * k, 7),
        R,
        g,
        0.083 * k,
        0.031 + 0.0468 * k,
        0.225 * k,
      );
    p.scale.z = 1.45;
    [
      [-0.15, -0.38, 0.024],
      [-0.02, -0.4, 0.019],
      [-0.12, -0.27, 0.014],
      [0.03, -0.3, 0.016],
      [0.16, 0.12, 0.018],
      [-0.03, 0.2, 0.015],
    ].forEach(([x, z, s], i) => {
      const q = put(new X.DodecahedronGeometry(s, 0), R, g, x, 0.031 + s * 0.6, z);
      q.rotation.set(i, i * 2, i * 0.7);
    });
  }
  /* Chainsaw Man: Denji transformado */
  {
    const g = f(5.11, -0.1, 1.3);
    g.rotation.y = 0.95;
    pz[2] = g;
    g.userData.item = 2;
    peana(g, 0xe8571c);
    const r = new X.Group();
    r.position.y = 0.03;
    g.add(r);
    const SK = pv(0xeebf99, 0.12, 20),
      SH = pv(0xf8f5ee, 0.08, 12),
      SD = pv(0xd8d1c4, 0.08, 12),
      B = pv(0x1d1b22, 0.15, 20),
      OR = pv(0xe4531a, 0.3, 28),
      OD = pv(0xa83210, 0.45, 60),
      ST = pv(0xd4dae3, 0.8, 90),
      DK = pv(0x34363f, 0.6, 70),
      MO = pv(0x4d0d12, 0.3, 30),
      TE = pv(0xf6f1e2, 0.5, 60),
      RD = pv(0xc22a20, 0.3, 40);
    for (const [x, k, a, yw] of [
      [1, [0.115, 0.2, 0.045], [0.135, 0.05, -0.005], 0.4],
      [-1, [-0.1, 0.2, 0.035], [-0.14, 0.05, -0.04], -0.45],
    ]) {
      const h = [x * 0.05, 0.355, 0];
      org(
        r,
        h,
        k,
        [
          [0, 0.058],
          [0.4, 0.056],
          [1, 0.042],
        ],
        B,
        1,
        1.05,
      );
      ball(r, 0.041, B, ...k);
      org(
        r,
        k,
        a,
        [
          [0, 0.041],
          [0.4, 0.043],
          [0.85, 0.038],
          [1, 0.044],
        ],
        B,
      );
      const s = new X.Group();
      s.position.set(a[0], 0, a[2]);
      s.rotation.y = yw;
      r.add(s);
      side(
        s,
        [
          [-0.05, 0],
          [0.1, 0],
          [0.108, 0.018],
          [0.07, 0.042],
          [0.01, 0.062],
          [-0.05, 0.055],
        ],
        0.07,
        pv(0x2a1a15, 0.6, 70),
        0,
        0,
        0,
        (z, y) => (z > 0.05 ? 1 - (z - 0.05) * 5 : 1),
        0.01,
      );
      box(s, 0.076, 0.012, 0.165, 0x120d0c, 0, 0.004, 0.028, 0.004);
    }
    blob(r, 0.19, 0.09, 0.135, B, 0, 0.36, 0, 2.5);
    org(
      r,
      [0, 0.382, 0],
      [0, 0.4, 0],
      [
        [0, 0.092],
        [1, 0.092],
      ],
      pv(0x3b2a22, 0.3),
      1,
      0.7,
    );
    box(r, 0.03, 0.024, 0.012, ST, 0, 0.391, 0.067, 0.003);
    org(
      r,
      [0, 0.39, 0],
      [0, 0.61, 0.012],
      [
        [0, 0.09],
        [0.3, 0.1],
        [0.62, 0.12],
        [0.84, 0.11],
        [0.95, 0.066],
        [1, 0.04],
      ],
      SH,
      1,
      0.7,
    );
    for (const x of [-1, 1])
      ext(
        r,
        [
          [0, 0],
          [0.05, 0.022],
          [0.048, 0.046],
          [0.006, 0.036],
        ].map((q) => [q[0] * x, q[1]]),
        0.014,
        SH,
        0,
        0.565,
        0.066,
        null,
        0.004,
      ).rotation.x = -0.55;
    ext(
      r,
      [
        [-0.013, 0],
        [0.013, 0],
        [0.017, -0.026],
        [-0.017, -0.026],
      ],
      0.022,
      B,
      0,
      0.578,
      0.079,
      null,
      0.005,
    );
    const tie = ext(
      r,
      [
        [-0.011, 0],
        [0.011, 0],
        [0.023, -0.115],
        [0, -0.142],
        [-0.023, -0.115],
      ],
      0.012,
      B,
      0,
      0.556,
      0.092,
      null,
      0.004,
    );
    tie.rotation.set(-0.02, 0, 0.1);
    org(
      r,
      [-0.052, 0.52, 0.078],
      [-0.057, 0.482, 0.094],
      [
        [0, 0.003],
        [1, 0.003],
      ],
      DK,
    );
    put(new X.TorusGeometry(0.014, 0.004, 8, 20), RD, r, -0.058, 0.466, 0.095);
    org(
      r,
      [0, 0.59, 0.01],
      [0, 0.64, 0.025],
      [
        [0, 0.036],
        [1, 0.034],
      ],
      SK,
    );
    /* motosierra: hoja, raíl y cadena */
    const saw = (p, L, w) => {
      const pt = [],
        n = Math.round(L / 0.028),
        e = w + 0.004;
      pt.push([-e, 0]);
      for (let i = 0; i < n; i++) {
        const a = (i * L) / n,
          b = L / n;
        pt.push([-e, a + b * 0.15], [-e - 0.014, a + b * 0.62], [-e, a + b * 0.8]);
      }
      for (let i = 0; i <= 8; i++) {
        const t = Math.PI * (1 - i / 8);
        if (i % 2) pt.push([Math.cos(t) * (e + 0.013), L + Math.sin(t) * (e + 0.013)]);
        else pt.push([Math.cos(t) * e, L + Math.sin(t) * e]);
      }
      for (let i = n - 1; i >= 0; i--) {
        const a = (i * L) / n,
          b = L / n;
        pt.push([e, a + b * 0.8], [e + 0.014, a + b * 0.38], [e, a + b * 0.15]);
      }
      pt.push([e, 0]);
      ext(p, pt, 0.013, DK, 0, 0, 0, null, 0.002);
      const bar = [
        [-w * 0.72, -0.01],
        [w * 0.72, -0.01],
        [w * 0.72, L],
      ];
      for (let i = 0; i <= 8; i++)
        bar.push([Math.cos((Math.PI * i) / 8) * w * 0.72, L + Math.sin((Math.PI * i) / 8) * w * 0.72]);
      ext(p, bar, 0.022, ST, 0, 0, 0, null, 0.004);
      for (let i = 0; i < 3; i++)
        ext(
          p,
          [
            [-w * 0.2, L * (0.22 + i * 0.24)],
            [w * 0.2, L * (0.22 + i * 0.24)],
            [w * 0.2, L * (0.36 + i * 0.24)],
            [-w * 0.2, L * (0.36 + i * 0.24)],
          ],
          0.025,
          DK,
          0,
          0,
          0,
          null,
          0.001,
        );
    };
    const hoja = (p, a, d, ro, L, w) => {
      const s = new X.Group(),
        q = new X.Group();
      s.position.set(...a);
      s.quaternion.setFromUnitVectors(new X.Vector3(0, 1, 0), new X.Vector3(...d).normalize());
      q.rotation.y = ro;
      s.add(q);
      p.add(s);
      saw(q, L, w);
      return q;
    };
    for (const [x, e, w, ro] of [
      [1, [0.225, 0.47, 0.05], [0.315, 0.575, 0.11], 0.35],
      [-1, [-0.215, 0.44, 0.03], [-0.33, 0.4, 0.11], -0.35],
    ]) {
      const s = [x * 0.112, 0.56, 0.008];
      ball(r, 0.047, SH, ...s);
      org(
        r,
        s,
        e,
        [
          [0, 0.045],
          [0.35, 0.047],
          [0.8, 0.042],
          [1, 0.04],
        ],
        SH,
      );
      ball(r, 0.04, SH, ...e);
      org(
        r,
        lerp(e, w, -0.12),
        lerp(e, w, 0.3),
        [
          [0, 0.04],
          [0.6, 0.046],
          [1, 0.045],
        ],
        SD,
      );
      org(
        r,
        e,
        w,
        [
          [0, 0.032],
          [0.4, 0.035],
          [1, 0.029],
        ],
        SK,
      );
      const d = [w[0] - e[0], w[1] - e[1], w[2] - e[2]];
      blob(r, 0.056, 0.056, 0.056, SK, ...w, 2.5);
      for (let i = 0; i < 4; i++)
        ball(
          r,
          0.0135,
          SK,
          w[0] + d[0] * 0.2 + (i - 1.5) * 0.013,
          w[1] + 0.012 - (i % 2) * 0.003,
          w[2] + d[2] * 0.22,
        );
      const q = hoja(r, lerp(e, w, 0.62), d, ro, 0.33, 0.027);
    }
    /* cabeza */
    const h = new X.Group();
    h.position.set(0, 0.735, 0.035);
    h.rotation.set(0.04, 0, 0.05);
    r.add(h);
    const HP = (a, b) => (a > 0.05 ? 1 - (a - 0.05) * 3.2 : 1);
    side(
      h,
      [
        [-0.13, -0.045],
        [-0.142, 0.04],
        [-0.115, 0.105],
        [-0.05, 0.142],
        [0.03, 0.138],
        [0.1, 0.098],
        [0.15, 0.04],
        [0.158, 0.004],
        [0.13, -0.012],
        [0.02, -0.012],
        [-0.05, -0.05],
      ],
      0.225,
      OR,
      0,
      0,
      0,
      (a, b) => HP(a) * (b > 0.05 ? 1 - (b - 0.05) * 3.6 : 1),
      0.022,
    );
    side(
      h,
      [
        [-0.1, -0.045],
        [-0.06, -0.06],
        [0.03, -0.066],
        [0.115, -0.056],
        [0.135, -0.066],
        [0.105, -0.106],
        [0.02, -0.122],
        [-0.07, -0.105],
      ],
      0.19,
      OD,
      0,
      -0.048,
      -0.004,
      HP,
      0.018,
    ).rotation.x = 0.0;
    blob(h, 0.17, 0.12, 0.2, MO, 0, -0.055, 0.008, 3);
    const arc = [];
    for (let i = 0; i < 15; i++) {
      const u = -1.75 + (i * 3.5) / 14;
      arc.push([Math.sin(u) * 0.09, Math.cos(u) * 0.118 + 0.018, u]);
    }
    arc.forEach(([x, z, u], i) => {
      const m = i % 2;
      for (const s of [1, -1]) {
        const L = (m ? 0.042 : 0.056) * (s > 0 ? 1 : 0.8),
          o = put(
            new X.ConeGeometry(0.0125, L, 8),
            TE,
            h,
            x * (s > 0 ? 1.02 : 0.97),
            s > 0 ? -0.026 - L / 2 : -0.1 + L / 2,
            z * (s > 0 ? 1.04 : 1),
          );
        o.rotation.x = s > 0 ? Math.PI : 0;
        o.scale.z = 0.75;
      }
    });
    /* rejillas, arranque, asas y tornillos */
    for (const x of [-1, 1]) {
      const c = cyl(h, 0.05, 0.056, 0.03, DK, x * 0.108, 0.035, -0.055);
      c.rotation.z = (-x * Math.PI) / 2;
      const c2 = cyl(h, 0.03, 0.034, 0.02, OD, x * 0.127, 0.035, -0.055);
      c2.rotation.z = (-x * Math.PI) / 2;
      for (let i = 0; i < 3; i++) {
        const o = side(
          h,
          [
            [0.012 + i * 0.026, 0.022],
            [0.024 + i * 0.026, 0.022],
            [0.034 + i * 0.026, 0.07 - i * 0.012],
            [0.022 + i * 0.026, 0.07 - i * 0.012],
          ],
          0.016,
          DK,
          x * (0.098 - i * 0.0085),
          0,
          0,
          null,
          0.003,
        );
        o.rotation.y += x * 0.32;
      }
    }
    const asa = (pts, q = 0.012) =>
      put(
        new X.TubeGeometry(new X.CatmullRomCurve3(pts.map((v) => new X.Vector3(...v))), 36, q, 10),
        DK,
        h,
        0,
        0,
        0,
      );
    asa([
      [-0.118, 0.03, -0.03],
      [-0.135, 0.12, -0.045],
      [-0.08, 0.19, -0.06],
      [0.08, 0.19, -0.06],
      [0.135, 0.12, -0.045],
      [0.118, 0.03, -0.03],
    ]);
    asa(
      [
        [0, 0.115, -0.1],
        [0, 0.12, -0.19],
        [0, 0.05, -0.225],
        [0, -0.03, -0.185],
        [0, -0.035, -0.11],
      ],
      0.017,
    );
    ext(
      h,
      [
        [-0.03, 0],
        [0.03, 0],
        [0.036, 0.05],
        [-0.036, 0.05],
      ],
      0.05,
      DK,
      0,
      0.085,
      0.085,
      null,
      0.008,
    ).rotation.x = -0.75;
    const q = hoja(h, [0, 0.085, 0.085], [0, 0.62, 0.78], Math.PI / 2, 0.4, 0.033);
    fuse(g);
  }
  {
    const g = f(3.91, 0.86);
    g.rotation.y = 0.25;
    box(g, 0.32, 0.14, 0.72, TE, 0, 0.16, 0, 0.05);
    box(g, 0.27, 0.13, 0.36, 0x1f1b24, 0, 0.28, -0.04, 0.05);
    box(g, 0.33, 0.03, 0.12, CR, 0, 0.23, 0.2, 0.01);
    for (const x of [-0.16, 0.16])
      for (const z of [-0.22, 0.22]) {
        const w = cyl(g, 0.09, 0.09, 0.07, 0x17161b, x, 0.09, z);
        w.rotation.z = Math.PI / 2;
      }
  }
  // Chainsaw Man, ocho tomos en pie
  {
    const g = f(4.17, 0.03);
    pz[1] = g;
    g.userData.item = 1;
    [
      ['#e8661a', 0x2faa46],
      ['#dd6a9f', 0x9fc6a8],
      ['#aeb01c', 0x4c6358],
      ['#cb2a2f', 0x3b86b4],
      ['#2b7fc2', 0xe9c63a],
      ['#d62b7e', 0x6b4a9c],
      ['#1d9c86', 0xd6377f],
      ['#dfa400', 0x1f8f86],
    ].forEach(([a, b], i) => {
      const k = book(g, 0.098, 0.5, 0.34, b, true, (c) => {
        c.fillStyle = '#fbfaf6';
        c.fillRect(0, 0, 1024, 200);
        c.save();
        c.translate(28, 104);
        c.scale(1, 1.5);
        tx(c, 'CHAINSAW MAN', 0, 0, '900 82px Impact,"Arial Black",sans-serif', a, 520);
        c.restore();
        tx(c, String(i + 1), 622, 106, '900 128px Impact,"Arial Black",sans-serif', a, 90, 'center');
        tx(c, 'TATSUKI', 690, 76, '800 38px Gabarito,Arial,sans-serif', '#1b191f', 170);
        tx(c, 'FUJIMOTO', 690, 122, '800 38px Gabarito,Arial,sans-serif', '#1b191f', 170);
        tx(c, 'NORMA', 996, 102, '900 36px Gabarito,Arial,sans-serif', '#1b191f', 110, 'right');
      });
      k.position.x = -0.36 + i * 0.102;
      if (i === 7) {
        k.rotation.z = 0.16;
        k.position.x += 0.045;
      }
    });
  }
  // Denji a medio transformar
  {
    const g = f(5.11, -0.78);
    pz[3] = g;
    g.userData.item = 3;
    [
      ['#b3261e', '#e9dcc4'],
      ['#5d6b4a', '#d8c79a'],
      ['#7a2f23', '#d99a4e'],
      ['#c8742a', '#f1c77a'],
      ['#3f5668', '#c9d2d4'],
      ['#6d5a44', '#d9b98a'],
      ['#4a3a5a', '#c6a8b4'],
    ].forEach(([a, b], i) => {
      const k = book(g, 0.52, 0.07, 0.34, 0x141216, false, (c) => {
        c.fillStyle = '#121014';
        c.fillRect(0, 0, 1024, 144);
        const q = c.createLinearGradient(0, 0, 190, 0);
        q.addColorStop(0, b);
        q.addColorStop(0.55, a);
        q.addColorStop(1, '#121014');
        c.fillStyle = q;
        c.fillRect(0, 0, 190, 144);
        c.save();
        c.translate(196, 74);
        c.scale(1, 1.3);
        tx(c, 'ATAQUE A LOS TITANES', 0, 0, '900 66px Rockwell,"Roboto Slab",Georgia,serif', '#f4f1ea', 530);
        c.restore();
        c.fillStyle = '#b3261e';
        c.beginPath();
        c.arc(782, 72, 46, 0, 7);
        c.fill();
        tx(c, String(i + 1), 782, 76, '900 66px Rockwell,Georgia,serif', '#fff', 70, 'center');
        tx(c, 'NORMA', 1000, 74, '900 38px Gabarito,Arial,sans-serif', '#f4f1ea', 140, 'right');
      });
      k.position.y = 0.036 + i * 0.072;
      k.rotation.y = [0.03, -0.07, 0.05, -0.02, 0.1, -0.05, 0.14][i];
    });
  }
  // cactus
  {
    const g = f(5.11, -1.4);
    cyl(g, 0.15, 0.11, 0.2, CR, 0, 0.1, 0);
    blob(g, 0.2, 0.46, 0.2, C.green, 0, 0.4, 0, 2.4);
    for (const [x, y] of [
      [-0.15, 0.4],
      [0.15, 0.48],
    ])
      blob(g, 0.1, 0.2, 0.1, C.green, x, y, 0, 2.4);
    put(new X.SphereGeometry(0.05, 12, 10), GR, g, 0, 0.65, 0);
  }
}
export { sh, pz };
