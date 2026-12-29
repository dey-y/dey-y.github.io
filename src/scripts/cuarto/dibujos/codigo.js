/* El monitor: líneas de código de colores que se van escribiendo mientras el personaje trabaja. */
import { rectangulo } from '../base/lienzo.js';

const COLORES = ['#ffc13d', '#a9dcf5', '#ff8a70', '#fdf8ec'];
const LINEAS = Array.from({ length: 40 }, (_, i) => ({
  sangria: ((i * 7) % 4) * 16,
  largo: 40 + ((i * 53) % 120),
  color: COLORES[i % 4],
}));
const LINEAS_VISIBLES = 9;

export function dibujarCodigo({ pincel, textura, ancho, alto }, segundosTrabajando) {
  const escritas = segundosTrabajando * 2.2;
  const actual = Math.floor(escritas);
  rectangulo(pincel, 0, 0, ancho, alto, '#1f1b24');

  for (let fila = 0; fila < LINEAS_VISIBLES; fila++) {
    const numero = actual - (LINEAS_VISIBLES - 1) + fila;
    if (numero < 0) continue;
    const { sangria, largo, color } = LINEAS[numero % LINEAS.length];
    const esLaUltima = numero === actual;
    const escrito = esLaUltima ? largo * (escritas - actual) : largo;
    rectangulo(pincel, 18 + sangria, 10 + fila * 18.5, escrito, 9, color);
  }
  textura.needsUpdate = true;
}
