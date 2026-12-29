/* Copia la página de proyectos en la pantalla del monitor 3D, para que se vea durante el zoom. */
import { $ } from '../pagina.js';
import { WEB } from './escritorio.js';

const copia = () => {
  const el = $('#proyectos'),
    R = el.getBoundingClientRect(),
    { w, h } = WEB,
    k = Math.min(devicePixelRatio || 1, 2, 4096 / w),
    g = WEB.c.getContext('2d');
  WEB.c.width = Math.round(w * k);
  WEB.c.height = Math.round(h * k);
  const S = getComputedStyle(el);
  g.fillStyle = S.backgroundColor;
  g.fillRect(0, 0, 9999, 9999);
  g.setTransform(k, 0, 0, k, ((w - R.width) / 2 - R.left) * k, ((h - R.height) / 2 - R.top) * k);
  g.beginPath();
  g.rect(R.left, R.top, R.width, R.height);
  g.clip();
  g.textBaseline = 'alphabetic';
  const caja = (x, y, a, b, q) => {
    q = Math.min(q, a / 2, b / 2);
    g.beginPath();
    g.moveTo(x + q, y);
    g.arcTo(x + a, y, x + a, y + b, q);
    g.arcTo(x + a, y + b, x, y + b, q);
    g.arcTo(x, y + b, x, y, q);
    g.arcTo(x, y, x + a, y, q);
    g.closePath();
  };
  const pinta = (e) => {
    const q = e.getBoundingClientRect(),
      c = getComputedStyle(e);
    if (q.bottom < R.top || q.top > R.bottom || c.display === 'none' || e.className === 'ocu') return;
    const rad = parseFloat(c.borderTopLeftRadius) || 0;
    if (!/, 0\)$/.test(c.backgroundColor)) {
      g.fillStyle = c.backgroundColor;
      caja(q.left, q.top, q.width, q.height, rad);
      g.fill();
    }
    const bt = parseFloat(c.borderTopWidth);
    if (bt) {
      g.fillStyle = c.borderTopColor;
      g.fillRect(q.left, q.top, q.width, bt);
    }
    if (e.tagName === 'IMG') {
      if (e.naturalWidth) {
        const z = Math.max(q.width / e.naturalWidth, q.height / e.naturalHeight),
          a = q.width / z,
          b = q.height / z;
        g.save();
        caja(q.left, q.top, q.width, q.height, rad);
        g.clip();
        g.drawImage(
          e,
          (e.naturalWidth - a) / 2,
          (e.naturalHeight - b) / 2,
          a,
          b,
          q.left,
          q.top,
          q.width,
          q.height,
        );
        g.restore();
      }
      return;
    }
    if (e.matches('.pt li')) {
      const b = getComputedStyle(e, ':before');
      g.fillStyle = b.backgroundColor;
      caja(q.left, q.top + parseFloat(b.top), 9, 9, 3);
      g.fill();
    }
    for (const n of e.childNodes)
      if (n.nodeType === 1) n.className === 'nave' || pinta(n);
      else if (n.nodeType === 3) {
        g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
        g.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing;
        g.fillStyle = c.color;
        const o = document.createRange();
        for (const m of n.data.matchAll(/\S+/g)) {
          o.setStart(n, m.index);
          o.setEnd(n, m.index + m[0].length);
          const b = o.getBoundingClientRect(),
            f = g.measureText(m[0]);
          if (b.width)
            g.fillText(
              m[0],
              b.left,
              b.top + (b.height + f.fontBoundingBoxAscent - f.fontBoundingBoxDescent) / 2,
            );
        }
      }
  };
  for (const n of el.children) n.className === 'nave' || pinta(n);
  pinta(el.querySelector('.nave'));
  WEB.t.needsUpdate = true;
};
export { copia };
