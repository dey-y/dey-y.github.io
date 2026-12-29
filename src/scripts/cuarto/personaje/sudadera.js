/* Sudadera negra con cremallera y una estrella cromada en el pecho. */
import * as THREE from 'three';
import { crearLienzo, rectangulo } from '../base/lienzo.js';
import { aro, bulto, caja, cilindro, pieza } from '../base/piezas.js';
import { COLOR_PERSONAJE as TONO } from './colores.js';

export function crearSudadera(cuerpo) {
  bulto(cuerpo, { medidas: [1.06, 0.98, 0.78], color: TONO.sudadera, en: [0, 0.44, 0], forma: 3.4 });
  // elástico de abajo y bolsillo
  bulto(cuerpo, { medidas: [1, 0.2, 0.74], color: TONO.punos, en: [0, 0.02, 0], forma: 3.6 });
  bulto(cuerpo, { medidas: [0.6, 0.26, 0.12], color: TONO.punos, en: [0, 0.2, -0.36] });
  ponerDibujo(cuerpo);
  // tirador de la cremallera
  caja(cuerpo, {
    medidas: [0.07, 0.14, 0.04],
    color: TONO.cremallera,
    en: [0, 0.76, -0.44],
    redondeo: 0.015,
  });
  // cuello de la capucha y sus cordones
  const cuello = aro(cuerpo, {
    radio: 0.36,
    grosor: 0.15,
    detalle: [14, 30],
    color: TONO.sudadera,
    en: [0, 0.86, 0.08],
    giro: [1.35, 0, 0],
  });
  cuello.scale.set(1.12, 1, 1);
  for (const x of [-0.27, 0.27]) {
    cilindro(cuerpo, { radio: 0.022, alto: 0.17, color: TONO.cordones, en: [x, 0.76, -0.42] });
  }
}

/** El dibujo va en una lámina curvada para que siga la forma del pecho. */
function ponerDibujo(cuerpo) {
  const dibujo = crearLienzo(256, 180);
  dibujarEstrellaConOrbita(dibujo.pincel);
  dibujo.material.transparent = true;

  const geometria = new THREE.PlaneGeometry(0.88, 0.62, 10, 10);
  const vertices = geometria.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const x = Math.abs(vertices.getX(i));
    const y = Math.abs(vertices.getY(i));
    vertices.setZ(i, -(x ** 3) * 0.9 - y ** 3 * 0.5);
  }
  pieza(cuerpo, geometria, {
    color: dibujo.material,
    en: [0, 0.5, -0.425],
    giro: [0, Math.PI, 0],
    sombra: false,
  });
}

function dibujarEstrellaConOrbita(pincel) {
  const BLANCO = '#fff';
  const NEGRO = '#1c1c23';
  const VUELTA = Math.PI * 2;

  // la órbita, detrás de la estrella
  orbita(pincel, 15, BLANCO, 0, VUELTA);
  orbita(pincel, 4, NEGRO, 0, VUELTA);
  // estrella grande, con borde y brillo
  estrella(pincel, 128, 90, 88, 0.33, NEGRO);
  estrella(pincel, 128, 90, 80, 0.29, BLANCO);
  estrella(pincel, 128, 90, 42, 0.2, NEGRO);
  // el trozo de órbita que pasa por delante
  orbita(pincel, 25, NEGRO, 0.45, 2.45);
  orbita(pincel, 15, BLANCO, 0.4, 2.5);
  orbita(pincel, 4, NEGRO, 0.4, 2.5);
  // estrellas pequeñas
  estrella(pincel, 222, 30, 27, 0.24, BLANCO);
  estrella(pincel, 36, 150, 25, 0.24, BLANCO);
  estrella(pincel, 208, 152, 15, 0.24, BLANCO);

  // cremallera
  rectangulo(pincel, 116, 0, 24, 180, '#101015');
  for (let y = 2; y < 180; y += 11) {
    rectangulo(pincel, 120, y, 9, 6, '#c9d1e0');
    rectangulo(pincel, 127, y + 5, 9, 6, '#c9d1e0');
  }
}

/** Estrella de cuatro puntas. hundido: cuánto se meten los lados hacia el centro. */
function estrella(pincel, x, y, radio, hundido, color) {
  pincel.beginPath();
  for (let i = 0; i < 8; i++) {
    const angulo = (i * Math.PI) / 4 - Math.PI / 2;
    const distancia = i % 2 ? radio * hundido : radio;
    const estrechar = i % 4 ? 0.78 : 1;
    pincel.lineTo(x + Math.cos(angulo) * distancia * estrechar, y + Math.sin(angulo) * distancia);
  }
  pincel.closePath();
  pincel.fillStyle = color;
  pincel.fill();
}

function orbita(pincel, grosor, color, desde, hasta) {
  pincel.lineWidth = grosor;
  pincel.strokeStyle = color;
  pincel.beginPath();
  pincel.ellipse(128, 90, 114, 34, -0.42, desde, hasta);
  pincel.stroke();
}
