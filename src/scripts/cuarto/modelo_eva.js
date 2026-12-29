/* Lee el modelo del EVA-01 (src/assets/eva.bin).
   «EVA-01» de AngryBearr, CC BY 4.0, https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea
   Simplificado, sin escenario y con colores ajustados. */
import * as X from 'three';

import evaUrl from '../../assets/eva.bin?url';
/* modelo del EVA-01: posiciones de 16 bits, normales octaédricas y un color por material */
const modelo = (M, b) => {
  const n = M.v,
    IA = M.w ? Uint32Array : Uint16Array;
  let o = 0;
  const q = new Uint16Array(b, o, n * 3);
  o += n * 6;
  const ix = new IA(b.slice(o, o + M.i * IA.BYTES_PER_ELEMENT));
  o += M.i * IA.BYTES_PER_ELEMENT;
  const e = new Int8Array(b, o, n * 2);
  o += n * 2;
  const k = new Uint8Array(b, o, n),
    P = new Float32Array(n * 3),
    N = new Float32Array(n * 3),
    K = new Float32Array(n * 3),
    pal = M.pal.map((h) => new X.Color('#' + h));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < 3; j++) P[i * 3 + j] = q[i * 3 + j] / 65535 - (j === 1 ? 0 : M.size[j] / 2);
    let x = e[i * 2] / 127,
      y = e[i * 2 + 1] / 127;
    const z = 1 - Math.abs(x) - Math.abs(y);
    if (z < 0) {
      const t = x;
      x = (1 - Math.abs(y)) * (t < 0 ? -1 : 1);
      y = (1 - Math.abs(t)) * (y < 0 ? -1 : 1);
    }
    const l = Math.hypot(x, y, z) || 1;
    N.set([x / l, y / l, z / l], i * 3);
    pal[k[i]].toArray(K, i * 3);
  }
  const at = [P, N, K].map((a) => new X.BufferAttribute(a, 3)),
    G = new X.Group(),
    S = X.DoubleSide,
    mt = {
      a: new X.MeshPhongMaterial({ vertexColors: true, specular: 0x8a8598, shininess: 42, side: S }),
      b: new X.MeshPhongMaterial({
        vertexColors: true,
        specular: 0x446644,
        shininess: 30,
        emissive: 0x0a4d16,
        side: S,
      }),
      c: new X.MeshBasicMaterial({ vertexColors: true, side: S }),
    },
    I = { a: [], b: [], c: [] };
  for (let i = 0; i < ix.length; i += 3) {
    const m = M.mat[k[ix[i]]];
    I[m === 'EvaGr' ? 'b' : m === 'EvaEyes' ? 'c' : 'a'].push(ix[i], ix[i + 1], ix[i + 2]);
  }
  for (const t in I) {
    const g = new X.BufferGeometry();
    g.setAttribute('position', at[0]);
    g.setAttribute('normal', at[1]);
    g.setAttribute('color', at[2]);
    g.setIndex(I[t]);
    const o = new X.Mesh(g, mt[t]);
    o.castShadow = o.receiveShadow = true;
    G.add(o);
  }
  return G;
};
const EVA_M = {
  v: 35758,
  i: 120000,
  w: 0,
  size: [0.3302528255505226, 1, 0.8710809665398405],
  pal: [
    '2c2a2e',
    '664a96',
    '41dd4c',
    '2a292c',
    '6a6ba6',
    '333333',
    '664a96',
    'e7343a',
    '6a6ba6',
    'ffffe0',
    '202020',
    '664a96',
    '000000',
    'ad5011',
    'c86b1c',
    '4f4f4f',
    '333333',
    '664a96',
    '1f1f1f',
    '664a96',
    'e79033',
  ],
  mat: [
    'Carbon_FIber_Shader',
    'VilTorso',
    'EvaGr',
    'Torso',
    'TorsoVil2',
    'EvaBl',
    'EvaVil',
    'EvaRed.001',
    'EvaDop',
    'EvaEyes',
    'EvaBlack',
    'EVA_LEGS',
    'Material.003',
    'EvaOr',
    'EvaOrange.001',
    'material',
    'HandBlack',
    'Hands',
    'HDSblack',
    'HDSvil',
    'EvaOrange',
  ],
};
const respuesta = await fetch(evaUrl);
if (!respuesta.ok) throw new Error('No se ha podido cargar el modelo del EVA-01');
const eva = modelo(EVA_M, await respuesta.arrayBuffer());
export { eva };
