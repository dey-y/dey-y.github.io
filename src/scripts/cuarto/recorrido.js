/* Lo que hace el muñeco, los viajes de la cámara y los clics. */
import * as X from 'three';
import { $, quiet, page, root, noche, tags, stage } from '../pagina.js';
import { room, ren, cam, sc, cv, amb, sun, bulb, glow, C } from './base.js';
import { pad, tv, shade, path, pack, leds, rack, pic, lamp } from './muebles.js';
import { mug, chair, desk, WEB } from './escritorio.js';
import { sh, pz } from './balda.js';
import { me, hips, body, eyes, notes, head, aL, aR, lL, lR, cup, joy } from './personaje.js';
import { drawPane, drawPc, drawGame } from './pantallas.js';
import { copia } from './copia_monitor.js';

// rutina: [actividad, segundos]
const RUT = [
    ['work', 9],
    ['cafe', 9],
    ['ir', 3.6],
    ['sofa', 11],
    ['volver', 3.6],
  ],
  way = [
    [1.1, -1.75],
    [-0.4, -1.2],
    [-1.95, 0.5],
    [-1.5, 2.1],
  ].map((a) => new X.Vector3(a[0], 0, a[1]));
const go = new X.CatmullRomCurve3(way, false, 'centripetal'),
  back = new X.CatmullRomCurve3([...way].reverse(), false, 'centripetal');
const P = {
  work: {
    x: 1.1,
    z: -2.5,
    y: 1.6,
    f: 0,
    lean: -0.05,
    head: -0.08,
    s1: 1.42,
    e1: 0.1,
    i1: 0.28,
    s2: 1.42,
    e2: 0.1,
    i2: 0.28,
    h: 1.5,
    k: -1.35,
    cz: -2.5,
    cf: 0,
  },
  cafe: {
    x: 1.1,
    z: -1.7,
    y: 1.6,
    f: -2.3,
    lean: 0.06,
    head: 0,
    s1: 0.4,
    e1: 0.5,
    i1: -0.1,
    s2: 0.6,
    e2: 1,
    i2: -0.12,
    h: 1.5,
    k: -1.35,
    cz: -1.7,
    cf: -2.3,
  },
  sofa: {
    x: -0.42,
    z: 2.1,
    y: 1.36,
    f: Math.PI / 2,
    lean: 0.16,
    head: -0.06,
    s1: 0.8,
    e1: 0.9,
    i1: 0.42,
    s2: 0.8,
    e2: 0.9,
    i2: 0.42,
    h: 1.42,
    k: -0.55,
    cz: -1.75,
    cf: 0.35,
  },
  walk: {
    x: 0,
    z: 0,
    y: 1.22,
    f: 0,
    lean: -0.03,
    head: 0,
    s1: 0,
    e1: 0.35,
    i1: -0.12,
    s2: 0,
    e2: 0.35,
    i2: -0.12,
    h: 0,
    k: -0.05,
    cz: -1.75,
    cf: 0.35,
  },
};
const VIEWS = {
  proyectos: { need: 'work', el: $('#proyectos'), say: 'Voy al PC…' },
  'sobre-mi': { need: 'sofa', el: $('#sobre-mi'), say: 'Voy al puf…' },
  balda: { el: $('#balda') },
};
let view = null,
  sel = -1;
let turn = 0,
  left = RUT[0][1],
  tp = 3,
  tg = 3,
  clock = 0;
const Q = { ...P.work },
  turnTo = (a, b) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a));
const next = () => {
  turn = (turn + 1) % RUT.length;
  left = RUT[turn][1];
};
const live = (d, snap) => {
  clock += d;
  const need = view && VIEWS[view].need;
  if (need) {
    let n = RUT[turn][0];
    if (n === 'cafe' && need === 'work') {
      turn = 0;
      n = 'work';
    }
    if (n !== need) {
      const w = need === 'work' ? 4 : 2;
      if (turn !== w) {
        left = turn === 6 - w ? 3.6 - left : 3.6;
        turn = w;
      }
      left -= d * 1.9;
      if (left <= 0) next();
    }
  } else {
    left -= d;
    if (left <= 0) next();
  }
  const now = RUT[turn][0],
    walk = now === 'ir' || now === 'volver',
    T = { ...P[walk ? 'walk' : now] };
  let st = 0;
  if (walk) {
    const q = 1 - left / RUT[turn][1],
      c = now === 'ir' ? go : back,
      p = c.getPoint(Math.min(1, q)),
      g = c.getTangent(Math.min(1, q));
    T.x = p.x;
    T.z = p.z;
    T.f = Math.atan2(-g.x, -g.z);
    st = Math.min(1, q * 7, (1 - q) * 7);
  }
  if (now === 'cafe') {
    const c = Math.max(0, Math.sin(clock * 1.25)) ** 0.6;
    T.s2 += c * 0.7;
    T.e2 += c * 0.12;
    T.i2 += c * 0.62;
    T.head += c * 0.1;
  }
  for (const n in T) {
    const goal = n === 'f' ? turnTo(Q[n], T[n]) : T[n];
    Q[n] += (goal - Q[n]) * (snap ? 1 : Math.min(1, d * (walk && (n === 'x' || n === 'z') ? 14 : 6)));
  }
  const w = clock * 8.5,
    sw = Math.sin(w) * st,
    ty = now === 'work' ? 1 : 0,
    pl = now === 'sofa' ? 1 : 0;
  if (ty) tp += d;
  if (pl) tg += d;
  me.position.set(Q.x, 0, Q.z);
  me.rotation.y = Q.f;
  hips.position.y = Q.y + Math.abs(Math.cos(w)) * 0.07 * st;
  body.rotation.x = Q.lean;
  body.scale.y = 1 + Math.sin(clock * 2) * 0.008;
  const beat = Math.abs(Math.sin(clock * 3.4)),
    kick = walk ? 0 : Math.sin(clock * 3.4) * 0.12;
  eyes.scale.y = clock % 3.7 < 0.12 ? 0.12 : 1;
  notes.forEach((o, i) => {
    const q = (clock * 0.32 + i / 3) % 1;
    o.position.set((i % 2 ? 1 : -1) * (0.95 + q * 0.35) + Math.sin(q * 9 + i) * 0.1, Q.y + 1.7 + q * 1.15, 0);
    o.scale.setScalar(0.42 * Math.min(1, q * 5));
    o.material.opacity = Math.min(1, (1 - q) * 2.5);
  });
  head.rotation.set(
    Q.head - beat * 0.05,
    Math.sin(clock * 0.6) * (ty ? 0.12 : 0.1) +
      pl * Math.min(1, Math.max(0, Math.sin(clock * 0.95) - 0.6) * 5) * 1.15,
    pl * Math.sin(clock * 2.1) * 0.07,
  );
  aL[0].rotation.set(Q.s1 - sw * 0.55, -Q.i1, 0);
  aR[0].rotation.set(Q.s2 + sw * 0.55, Q.i2, 0);
  aL[1].rotation.x = Q.e1 + ty * Math.sin(clock * 17) * 0.07;
  aR[1].rotation.x = Q.e2 + ty * Math.sin(clock * 14 + 1) * 0.07;
  lL[0].rotation.x = Q.h + sw * 0.6;
  lR[0].rotation.x = Q.h - sw * 0.6;
  lL[1].rotation.x = Q.k + kick - Math.max(0, -Math.cos(w)) * 0.75 * st;
  lR[1].rotation.x = Q.k - kick - Math.max(0, Math.cos(w)) * 0.75 * st;
  cup.visible = now === 'cafe';
  mug.visible = !cup.visible;
  cup.rotation.x = -(Q.s2 + Q.e2 + Q.lean) + Math.max(0, Q.s2 - 1) * 1.1;
  joy.visible = pl === 1 && Q.y < 1.45;
  pad.visible = !joy.visible;
  joy.rotation.set(0.35, 0, pl * Math.sin(clock * 2.6) * 0.12);
  chair.position.z = Q.cz;
  chair.rotation.y = Q.cf;
};
const at = [
    [desk, 1.95, 1.55, 1],
    [tv, 0.7, 0.55, 0],
    [sh, -0.3, 7.15, -0.6],
  ],
  v = new X.Vector3();
let W = 1,
  H = 1,
  rot = 0,
  goal = 0,
  drag = null,
  hot = null,
  t = 3,
  last = 0,
  p = 1,
  aim = null,
  A = null,
  cur = null;
const FICHAS = [
  [
    'EVA-01',
    'Neon Genesis Evangelion, la serie de Hideaki Anno.',
    'Modelo 3D de <a href="https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea" target="_blank" rel="noopener">AngryBearr</a>, con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>, adaptado.',
  ],
  ['Chainsaw Man, el manga', 'La obra de Tatsuki Fujimoto, en la edición española.'],
  ['Chainsaw Man', 'Denji transformado, con la motosierra en marcha.'],
  ['Ataque a los Titanes', 'El manga de Hajime Isayama, en la edición española.'],
];
const ENC = [
  [-4.4, 4.5, 3.53, 1.7, 1.5],
  [-4.35, 4.17, 1.66, 1.15, 0.66],
  [-4.4, 5.78, 1.52, 1.8, 1.55],
  [-4.35, 5.37, 0.82, 0.95, 0.66],
];
const base = () => {
  const q = $('#slot').getBoundingClientRect(),
    h0 = Math.max(7.5, 7.75 / (q.width / q.height)),
    u = q.height / 2 / h0;
  return {
    x: 0,
    y: 2,
    z: 0,
    a: Math.PI / 4,
    b: Math.atan2(14.5, Math.hypot(20, 20)),
    l: Math.log(u),
    d: 32,
    ox: (q.left + q.width / 2 - W / 2) / u,
    oy: (H / 2 - q.top - q.height / 2) / u + 0.15,
  };
};
const TOP = 66,
  PAD = 16;
const shot = (id) => {
  const m = W < 760,
    hh = H - TOP - PAD;
  if (id === 'balda') {
    const e = sel < 0 ? [-4.4, 5.1, 2.05, 4.1, 2.95] : ENC[sel],
      bot = 150,
      u = Math.min((W - 24) / e[3], (H - TOP - bot) / e[4]);
    return {
      x: e[0],
      y: e[1],
      z: e[2],
      a: Math.PI / 2 - 0.1,
      b: 0.1,
      l: Math.log(u),
      d: 5,
      ox: 0,
      oy: (bot - TOP) / 2 / u,
    };
  }
  if (id === 'sobre-mi') {
    const fw = m ? W : W * 0.38,
      fh = m ? H * 0.36 : H,
      u = Math.min(fw / 3.7, fh / (m ? 4.25 : 4.6));
    VIEWS[id].el.style.cssText = m
      ? `left:0;top:${fh}px;width:${W}px;height:${H - fh}px`
      : `left:${fw}px;top:0;width:${W - fw}px;height:${H}px`;
    return {
      x: -0.3,
      y: 1.62,
      z: 2.1,
      a: -0.5,
      b: 0.2,
      l: Math.log(u),
      d: 6,
      ox: (fw / 2 - W / 2) / u + (m ? 0.75 : 0),
      oy: (H / 2 - fh / 2) / u - (m ? 0.12 : Math.max(0, H / 2 / u - 2.55)),
    };
  }
  const pc = id === 'proyectos',
    sw = pc ? 1.95 : 3.08,
    shh = pc ? 1.1 : 1.74,
    alto = H < 700 ? 1.4 : 1.74,
    cab = (u) => (W / 2 - 1.03 * u < 190 ? 58 : 0),
    u0 = Math.min((W * 0.94) / 2.05, H / alto),
    u = m ? Math.max((W - 20) / sw, hh / shh) : Math.min(u0, (H - cab(u0)) / alto),
    cy = m ? TOP + hh / 2 : cab(u0) + (H - cab(u0)) / 2 - (1.03 - (1.7 - alto / 2)) * u,
    o = pc ? { x: 1.683, y: 3.13, z: -4.195, a: 0.06 } : { x: -4.155, y: 2.15, z: 1.6, a: Math.PI / 2 };
  const w = m ? W - 20 : sw * u,
    h = m ? hh : shh * u;
  VIEWS[id].el.style.cssText = `left:${(W - w) / 2}px;top:${cy - h / 2}px;width:${w}px;height:${h}px`;
  WEB.w = sw * u;
  WEB.h = shh * u;
  return { ...o, b: 0, l: Math.log(u), d: 2.2, ox: 0, oy: (H / 2 - cy) / u };
};
/* fotos de la balda para «Sobre mí»: se hacen una vez con la propia escena */
let hechas = 0;
const fotos = () => {
  if (hechas) return;
  hechas = 1;
  const R = room.rotation.y,
    pr = ren.getPixelRatio();
  room.rotation.y = 0;
  ren.setPixelRatio(1);
  ren.setSize(480, 480, false);
  document.querySelectorAll('.fotos canvas').forEach((c, i) => {
    const [y, z, w] = [
        [4.52, 3.53, 1.62],
        [5.83, 1.5, 1.72],
        [5.44, 0.8, 0.8],
      ][i],
      a = Math.PI / 2 - 0.1,
      b = 0.1;
    cam.position.set(
      -4.4 + Math.sin(a) * Math.cos(b) * 5,
      y + Math.sin(b) * 5,
      z + Math.cos(a) * Math.cos(b) * 5,
    );
    cam.lookAt(-4.4, y, z);
    cam.left = -w / 2;
    cam.right = w / 2;
    cam.top = w / 2;
    cam.bottom = -w / 2;
    cam.updateProjectionMatrix();
    ren.render(sc, cam);
    c.getContext('2d').drawImage(cv, 0, 0, 480, 480);
  });
  ren.setPixelRatio(pr);
  ren.setSize(W, H, false);
  room.rotation.y = R;
};
const aimCam = () => {
  const B = aim ? shot(aim) : base(),
    k = p < 1 ? (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2) : 1;
  cur = {};
  for (const n in B) cur[n] = A ? A[n] + (B[n] - A[n]) * k : B[n];
  const u = Math.exp(cur.l),
    cb = Math.cos(cur.b);
  cam.position.set(
    cur.x + Math.sin(cur.a) * cb * cur.d,
    cur.y + Math.sin(cur.b) * cur.d,
    cur.z + Math.cos(cur.a) * cb * cur.d,
  );
  cam.lookAt(cur.x, cur.y, cur.z);
  const hw = W / 2 / u,
    h = H / 2 / u;
  cam.left = -hw - cur.ox;
  cam.right = hw - cur.ox;
  cam.top = h - cur.oy;
  cam.bottom = -h - cur.oy;
  cam.updateProjectionMatrix();
};
const fly = () => {
  const no = quiet || !cur;
  A = no ? null : { ...cur };
  p = no ? 1 : 0;
};
const ficha = (n) => {
  sel = n;
  $('#bt').textContent = n < 0 ? 'Mi balda' : FICHAS[n][0];
  $('#bd').textContent =
    n < 0
      ? 'Pulsa una figura o un manga para verlo de cerca.'
      : FICHAS[n][1] + (n === 0 || n === 2 ? ' Arrástrala para girarla.' : '');
  $('#bc').innerHTML = n < 0 ? '' : FICHAS[n][2] || '';
  if (aim === 'balda') fly();
  if (quiet && aim) frame();
};
let from = null;
const show = () => {
  for (const n in VIEWS)
    VIEWS[n].el.classList.toggle(
      'ver',
      aim === n && view === n && p > (n === 'balda' ? 0.5 : n === 'sobre-mi' ? 0.35 : 0.999),
    );
  const on = !!view;
  if (on && aim === view && p > (view === 'sobre-mi' ? 0.35 : 0.999) && !VIEWS[view].foc) {
    VIEWS[view].foc = 1;
    const h = location.hash.split('/');
    if (h[0] === '#proyectos' && h[1]) page(h[1]);
    const q = view,
      e = VIEWS[q].el;
    setTimeout(
      () => {
        if (view === q) (e.querySelector('[aria-selected=true]') || e).focus({ preventScroll: true });
      },
      quiet ? 0 : 90,
    );
  }
};
const open = (id, push = 1) => {
  let sub;
  [id, sub] = (id || '').split('/');
  if (!VIEWS[id]) id = null;
  if (id === 'sobre-mi') {
    fotos();
    $('#sobre-mi').scrollTop = 0;
  }
  if (id === 'proyectos') {
    shot(id);
    page(sub);
  }
  if (id === view) return;
  if (view === 'proyectos') copia();
  const was = view;
  view = id;
  for (const n in VIEWS) VIEWS[n].foc = 0;
  if (id === 'balda') ficha(FICHAS[sub] ? +sub : -1);
  if (!was && id) from = document.activeElement;
  root.classList.toggle('fuera', !!id);
  $('#back').hidden = !id;
  $('#wait').textContent = id ? VIEWS[id].say || '' : '';
  goal = 0;
  if (!id) {
    if (aim) {
      aim = null;
      fly();
    }
    if (VIEWS[was] && VIEWS[was].need && RUT[turn][0] === VIEWS[was].need) left = 6;
    from && from.focus && from.focus({ preventScroll: true });
  } else if (!VIEWS[id].need || id === 'sobre-mi') {
    aim = id;
    fly();
  } else if (aim) {
    aim = null;
    fly();
  }
  if (push)
    try {
      history.pushState(null, '', id ? '#' + id + (sub ? '/' + sub : '') : '#inicio');
    } catch (e) {}
  if (quiet) {
    const n = id && VIEWS[id].need;
    if (n) {
      turn = n === 'work' ? 0 : 3;
      aim = id;
    }
    live(0, true);
    p = 1;
    A = null;
    velar(1);
    frame();
  }
  show();
};
const ready = () => {
  const n = RUT[turn][0],
    q = VIEWS[view].need;
  return n === q ? Math.hypot(Q.x - P[q].x, Q.z - P[q].z) < 0.12 && Math.abs(Q.y - P[q].y) < 0.08 : false;
};
/* lo que queda delante del monitor se disuelve en vez de cortarse de golpe */
const VELO = { value: 0 },
  ve = new Map();
for (const G of [me, chair])
  G.traverse((o) => {
    if (!o.isMesh) return;
    if (!ve.has(o.material)) {
      const n = o.material.clone();
      n.onBeforeCompile = (q) => {
        q.uniforms.uV = VELO;
        q.fragmentShader =
          'uniform float uV;\n' +
          q.fragmentShader.replace(
            '#include <clipping_planes_fragment>',
            '#include <clipping_planes_fragment>\nif(fract(52.98*fract(dot(floor(gl_FragCoord.xy),vec2(.0671,.00584))))<uV)discard;',
          );
      };
      ve.set(o.material, n);
    }
    o.material = ve.get(o.material);
  });
const velar = (d) => {
  const g = aim ? aim !== 'sobre-mi' && p > 0.28 : VELO.value > 0 && p < 0.5;
  VELO.value = quiet ? +g : Math.max(0, Math.min(1, VELO.value + (g ? 1 : -1) * d * 4));
  me.visible = chair.visible = VELO.value < 1;
  const on = aim === 'proyectos' || (!aim && p < 1 && WEB.m.opacity > 0);
  WEB.m.opacity = quiet ? +on : Math.max(0, Math.min(1, WEB.m.opacity + (on ? 1 : -1) * d * 3.5));
  WEB.o.visible = WEB.m.opacity > 0;
};
noche.alCambiar = () => {
  const night = noche.activa;
  amb.intensity = night ? 0.5 : 0.72;
  amb.color.set(night ? 0x8fa6ff : 0xffffff);
  sun.intensity = night ? 0.12 : 0.55;
  bulb.intensity = 0;
  glow.intensity = night ? 1.5 : 0;
  shade.emissiveIntensity = night ? 0 : 0.2;
  if (quiet) frame();
};
const frame = () => {
  room.rotation.y = rot;
  aimCam();
  drawPane(t);
  drawPc(tp);
  drawGame(tg, clock, RUT[turn][0] === 'sofa');
  path.getPointAt((t * 0.28) % 1, pack.position);
  for (const [m, o, s] of leds) m.color.set(Math.sin(t * s + o) > -0.2 ? C.yel : 0x24232a);
  ren.render(sc, cam);
  room.updateMatrixWorld();
  at.forEach(([g, x, y, z], i) => {
    v.set(x, y, z).applyMatrix4(g.matrixWorld).project(cam);
    const a = tags[i],
      w = a.offsetWidth / 2 + 8;
    a.style.transform = `translate(${Math.min(W - w, Math.max(w, ((v.x + 1) / 2) * W))}px,${((1 - v.y) / 2) * H}px) translate(-50%,-50%)`;
  });
};
live(0, true);
const size = () => {
  W = stage.clientWidth;
  H = stage.clientHeight;
  ren.setSize(W, H, false);
  frame();
  if (aim === 'proyectos') copia();
};
new ResizeObserver(size).observe(stage);
document.fonts.ready.then(() => size());
const things = [desk, rack, tv, pad, pic, lamp, sh],
  ray = new X.Raycaster(),
  pick = (e) => {
    const r = cv.getBoundingClientRect();
    ray.setFromCamera(
      { x: ((e.clientX - r.x) / r.width) * 2 - 1, y: 1 - ((e.clientY - r.y) / r.height) * 2 },
      cam,
    );
    const h = ray.intersectObjects(room.children, true)[0];
    let o = h && h.object;
    let it = -1;
    while (o && !o.userData.link) {
      if (o.userData.item >= 0) it = o.userData.item;
      o = o.parent;
    }
    if (o) o.userData.it = it;
    return o || null;
  };
const heat = (l) => {
  hot = l;
  tags.forEach((a) => a.classList.toggle('on', l && a.hash === l.split('/')[0]));
};
cv.onpointerdown = (e) => {
  if (view && view !== 'balda') return;
  drag = {
    x: e.clientX,
    y: e.clientY,
    g: goal,
    m: 0,
    r: view && (sel === 0 || sel === 2) ? pz[sel].rotation.y : null,
  };
  cv.setPointerCapture(e.pointerId);
};
cv.onpointermove = (e) => {
  if (drag) {
    const d = e.clientX - drag.x;
    drag.m = Math.max(drag.m, Math.hypot(d, e.clientY - drag.y));
    if (drag.r !== null && sel >= 0) {
      pz[sel].rotation.y = drag.r + d * 0.012;
      if (quiet) frame();
    }
    goal = view ? 0 : Math.max(-0.6, Math.min(0.6, drag.g + d * 0.005));
    if (quiet) {
      rot = goal;
      frame();
    }
  } else {
    const o = pick(e);
    heat(o && o.userData.link);
    cv.style.cursor = o ? 'pointer' : 'grab';
  }
};
cv.onpointerup = (e) => {
  const d = drag;
  drag = null;
  if (d && d.m < 6) {
    const o = pick(e);
    if (!o) return;
    if (view) {
      if (o === sh && o.userData.it >= 0) ficha(o.userData.it);
      return;
    }
    if (o === lamp) $('#light').click();
    else if (o === me) {
      next();
      if (RUT[turn][0] === 'ir' && quiet) next();
      if (quiet) {
        live(0, true);
        frame();
      }
    } else {
      const l = o.userData.link.slice(1),
        it = o.userData.it;
      open(l);
      if (l === 'balda' && it >= 0) ficha(it);
    }
  }
};
cv.onpointercancel = () => (drag = null);
cv.onpointerleave = () => {
  if (!drag) heat(null);
};
tags.forEach((a) => {
  a.onpointerenter = a.onfocus = () => heat(a.hash);
  a.onpointerleave = a.onblur = () => heat(null);
});
document.addEventListener('click', (e) => {
  const a = e.target.closest('a[href^="#"]');
  if (a) {
    e.preventDefault();
    open(a.hash.slice(1));
  }
});
$('#back').onclick = () => open();
$('#ant').onclick = () => ficha((sel + (sel < 0 ? 4 : 3)) % 4);
$('#sig').onclick = () => ficha((sel + 1) % 4);
addEventListener('keydown', (e) => {
  if (!view) return;
  if (e.key === 'Escape') {
    if (view === 'balda' && sel >= 0) ficha(-1);
    else open();
  } else if (view === 'balda' && e.target.tagName !== 'BUTTON') {
    if (e.key === 'ArrowRight') $('#sig').click();
    if (e.key === 'ArrowLeft') $('#ant').click();
  }
});
addEventListener('popstate', () => open(location.hash.slice(1), 0));
if (VIEWS[location.hash.slice(1).split('/')[0]]) open(location.hash.slice(1), 0);
const tick = (ts) => {
  requestAnimationFrame(tick);
  if (document.hidden) return;
  const d = Math.min(0.05, (ts - last) / 1000);
  last = ts;
  t += d;
  live(d);
  if (view && aim !== view && p >= 1 && ready()) {
    aim = view;
    if (aim === 'proyectos') {
      shot(aim);
      copia();
    }
    fly();
    $('#wait').textContent = '';
    show();
  }
  if (p < 1) {
    p = Math.min(1, p + d / (aim === 'balda' || !aim ? 1 : 1.35));
    show();
  }
  velar(d);
  notes.forEach((o) => (o.material.visible = me.visible));
  rot += (goal - rot) * Math.min(1, d * 8);
  for (const g of things) {
    const u = g.userData;
    u.k += ((u.link === hot ? 1 : 0) - u.k) * Math.min(1, d * 12);
    g.position.y = u.y + u.k * (view ? 0 : 0.22);
  }
  frame();
};
if (!quiet) requestAnimationFrame(tick);
