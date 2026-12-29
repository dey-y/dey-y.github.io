/* Suelo, paredes, ventana y el cuadro de la pared. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { circulo, crearLienzo, rectangulo } from '../base/lienzo.js';
import { caja, crearGrupo, lamina } from '../base/piezas.js';

export function crearSueloYParedes(cuarto) {
  const { madera, suelo, paredIzquierda, paredFondo, remate } = COLOR;
  caja(cuarto, { medidas: [10.6, 0.5, 10.6], color: madera, en: [-0.15, -0.27, -0.15], redondeo: 0.1 });
  caja(cuarto, { medidas: [10, 0.06, 10], color: suelo, redondeo: 0.02 });
  caja(cuarto, { medidas: [0.4, 6.9, 10.6], color: paredIzquierda, en: [-5.2, 3.2, -0.15], redondeo: 0.1 });
  caja(cuarto, { medidas: [10.6, 6.9, 0.4], color: paredFondo, en: [-0.15, 3.2, -5.2], redondeo: 0.1 });
  // rodapiés
  caja(cuarto, { medidas: [0.12, 0.35, 10], color: remate, en: [-4.95, 0.2, 0], redondeo: 0.04 });
  caja(cuarto, { medidas: [10, 0.35, 0.12], color: remate, en: [0, 0.2, -4.95], redondeo: 0.04 });
}

/** Devuelve el lienzo del cristal, donde se dibuja el cielo. */
export function crearVentana(cuarto) {
  const ventana = crearGrupo(cuarto, [2.35, 4.85, -4.95]);
  const cristal = crearLienzo(256, 168);

  caja(ventana, { medidas: [3.3, 2.2, 0.2], color: COLOR.crema, redondeo: 0.08 });
  lamina(ventana, { medidas: [2.95, 1.85], color: cristal.material, en: [0, 0, 0.12] });

  const PERSIANA = 0xd3dcd0;
  for (let i = 0; i < 5; i++) {
    const altura = 0.86 - i * 0.12;
    caja(ventana, { medidas: [2.95, 0.115, 0.05], color: PERSIANA, en: [0, altura, 0.13], redondeo: 0.02 });
  }
  // travesaño y repisa
  caja(ventana, { medidas: [0.09, 1.85, 0.08], color: COLOR.crema, en: [0, 0, 0.17], redondeo: 0.03 });
  caja(ventana, { medidas: [3.6, 0.14, 0.45], color: COLOR.crema, en: [0, -1.12, 0.15], redondeo: 0.05 });
  return cristal;
}

export function crearCuadro(cuarto) {
  const cuadro = hacerPulsable(crearGrupo(cuarto, [-3.35, 4.55, -4.9]), '#sobre-mi');
  const retrato = crearLienzo(160, 190);
  dibujarSilueta(retrato);

  caja(cuadro, { medidas: [1.45, 1.7, 0.14], color: COLOR.crema, redondeo: 0.05 });
  lamina(cuadro, { medidas: [1.15, 1.4], color: retrato.material, en: [0, 0, 0.08] });
  return cuadro;
}

function dibujarSilueta({ pincel }) {
  const CLARO = '#f4ece1';
  rectangulo(pincel, 0, 0, 160, 190, '#a3243f');
  circulo(pincel, 80, 78, 32, CLARO);
  pincel.beginPath();
  pincel.ellipse(80, 186, 58, 62, 0, 0, Math.PI * 2);
  pincel.fill();
}
