/* Las tres notas musicales que suben desde los auriculares. */
import * as THREE from 'three';
import { COLOR } from '../base/colores.js';
import { crearLienzo } from '../base/lienzo.js';
import { COLOR_PERSONAJE } from './colores.js';

export function crearNotasMusicales(personaje) {
  const { pincel, textura } = crearLienzo(64, 64);
  dibujarCorchea(pincel);

  return [COLOR.crema, COLOR.amarillo, COLOR_PERSONAJE.nota].map((color) => {
    const nota = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: textura, color, transparent: true, depthWrite: false }),
    );
    personaje.add(nota);
    return nota;
  });
}

function dibujarCorchea(pincel) {
  pincel.fillStyle = '#fff';
  pincel.beginPath();
  pincel.ellipse(22, 48, 13, 10, -0.3, 0, Math.PI * 2);
  pincel.fill();
  pincel.fillRect(29, 10, 6, 38);
  pincel.beginPath();
  pincel.moveTo(29, 8);
  pincel.quadraticCurveTo(54, 14, 50, 36);
  pincel.quadraticCurveTo(46, 24, 29, 22);
  pincel.fill();
}
