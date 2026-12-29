/* Superficies en las que se dibuja en 2D y que luego se pegan a un objeto 3D. */
import * as THREE from 'three';

export function crearLienzo(ancho, alto) {
  const canvas = document.createElement('canvas');
  canvas.width = ancho;
  canvas.height = alto;
  const textura = new THREE.CanvasTexture(canvas);
  textura.minFilter = THREE.LinearFilter;
  return {
    ancho,
    alto,
    pincel: canvas.getContext('2d'),
    textura,
    material: new THREE.MeshBasicMaterial({ map: textura }),
  };
}

export function rectangulo(pincel, x, y, ancho, alto, color) {
  pincel.fillStyle = color;
  pincel.fillRect(x, y, ancho, alto);
}

export function circulo(pincel, x, y, radio, color) {
  pincel.fillStyle = color;
  pincel.beginPath();
  pincel.arc(x, y, radio, 0, Math.PI * 2);
  pincel.fill();
}
