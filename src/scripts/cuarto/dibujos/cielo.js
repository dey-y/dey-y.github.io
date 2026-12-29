/* Lo que se ve por la ventana: cielo, nubes y edificios, de día o de noche. */
import { circulo, rectangulo } from '../base/lienzo.js';

const DE_DIA = { arriba: '#7cc8f0', abajo: '#d9f1fb', nubes: '#fff', edificios: '#5f8fc4' };
const DE_NOCHE = { arriba: '#0b1330', abajo: '#2c3f80', nubes: '#40549b', edificios: '#070c20' };
const LUNA = '#fff6d8';

const NUBES = [
  { salida: 0, y: 60, escala: 1 },
  { salida: 150, y: 95, escala: 0.75 },
];
/* Cada nube son tres círculos: [x, y, radio]. */
const FORMA_NUBE = [
  [0, 0, 16],
  [18, -8, 20],
  [38, 0, 15],
];
const ALTURAS_EDIFICIOS = [30, 58, 40, 72, 34, 50, 26];

export function dibujarCielo({ pincel, textura, ancho, alto }, tiempo, esDeNoche) {
  const color = esDeNoche ? DE_NOCHE : DE_DIA;

  const degradado = pincel.createLinearGradient(0, 0, 0, alto);
  degradado.addColorStop(0, color.arriba);
  degradado.addColorStop(1, color.abajo);
  rectangulo(pincel, 0, 0, ancho, alto, degradado);

  if (esDeNoche) {
    circulo(pincel, 196, 48, 20, LUNA);
    for (let i = 0; i < 22; i++) rectangulo(pincel, (i * 67) % ancho, (i * 41) % 110, 2, 2, LUNA);
  }
  for (const { salida, y, escala } of NUBES) {
    const x = ((salida + tiempo * 7) % 330) - 50;
    for (const [dx, dy, radio] of FORMA_NUBE) {
      circulo(pincel, x + dx * escala, y + dy * escala, radio * escala, color.nubes);
    }
  }
  ALTURAS_EDIFICIOS.forEach((altura, i) => {
    rectangulo(pincel, i * 38, alto - altura, 32, altura, color.edificios);
  });
  textura.needsUpdate = true;
}
