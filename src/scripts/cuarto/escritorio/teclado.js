/* Teclado compacto retroiluminado, con rueda de volumen y cable en espiral. */
import { COLOR } from '../base/colores.js';
import { crearLienzo, rectangulo } from '../base/lienzo.js';
import { caja, cilindro, crearGrupo, lamina, tubo } from '../base/piezas.js';

const GRIS = 0x3a3d46;

export function crearTeclado(mesa) {
  const teclado = crearGrupo(mesa, [0.3, 2.1, 0.48]);
  const teclas = crearLienzo(512, 208);
  dibujarTeclas(teclas.pincel);

  caja(teclado, { medidas: [1.42, 0.12, 0.58], color: COLOR.negro, en: [0, 0.07, 0], redondeo: 0.03 });
  lamina(teclado, {
    medidas: [1.34, 0.5],
    color: teclas.material,
    en: [0, 0.134, 0],
    giro: [-Math.PI / 2, 0, 0],
  });
  cilindro(teclado, { radio: 0.04, alto: 0.07, color: GRIS, en: [0.63, 0.16, -0.2] });
  tubo(teclado, { puntos: puntosDelCable(), radio: 0.014, tramos: 500, lados: 5, color: GRIS });
}

function puntosDelCable() {
  const PUNTOS = 220;
  const VUELTAS = 17;
  return Array.from({ length: PUNTOS + 1 }, (_, i) => {
    const avance = i / PUNTOS;
    const angulo = avance * Math.PI * 2 * VUELTAS;
    return [
      -0.3 + avance * 0.62,
      0.09 + Math.cos(angulo) * 0.045,
      -0.42 - avance * 0.16 + Math.sin(angulo) * 0.045,
    ];
  });
}

/* Cada fila indica el ancho de sus teclas; 1 es una tecla normal. */
function dibujarTeclas(pincel) {
  const normales = (cantidad) => Array(cantidad).fill(1);
  const FILAS = [
    { anchos: normales(14), color: '#4a4d57' },
    { anchos: [...normales(13), 1.7, 1], color: '#30323b' },
    { anchos: [1.5, ...normales(12), 1.2, 1], color: '#24262d' },
    { anchos: [1.7, ...normales(11), 2, 1], color: '#1b1c22' },
    { anchos: [2.2, ...normales(10), 1.5, 1, 1], color: '#1b1c22' },
    { anchos: [1.2, 1.2, 1.2, 6, 1.2, 1.2, 1, 1, 1], color: '#1b1c22' },
  ];
  const TECLA = 32;

  rectangulo(pincel, 0, 0, 512, 208, '#7fb4ff'); // la luz que asoma entre las teclas
  FILAS.forEach(({ anchos, color }, fila) => {
    const y = 2 + fila * 34;
    let x = 5;
    for (const ancho of anchos) {
      rectangulo(pincel, x + 2, y + 2, ancho * TECLA - 5, 29, color);
      rectangulo(pincel, x + (ancho * TECLA) / 2 - 4, y + 20, 8, 5, '#e6f0ff');
      x += ancho * TECLA;
    }
  });
}
