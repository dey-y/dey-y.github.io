/*
  Figura del EVA-01.
  Modelo «EVA-01» de AngryBearr, CC BY 4.0
  https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea
  Está simplificado, sin escenario y con los colores ajustados.
*/
import * as THREE from 'three';
import { cilindro, material, pieza } from '../base/piezas.js';
import { plastico } from './piezas_figura.js';

const ALTURA_PEANA = 0.031;
const TAMANO = 0.96;

export function crearEva(hueco, modelo) {
  // peana ovalada: base negra y borde morado
  const base = cilindro(hueco, {
    radio: [0.235, 0.25],
    alto: 0.03,
    color: plastico(0x17151b, 0.4, 60),
    en: [0, 0.015, 0],
  });
  const borde = cilindro(hueco, {
    radio: 0.237,
    alto: 0.008,
    color: plastico(0x4b2f73, 0.4, 60),
    en: [0, 0.027, 0],
  });
  base.scale.z = borde.scale.z = 2.02;

  modelo.scale.setScalar(TAMANO);
  modelo.position.y = ALTURA_PEANA;
  hueco.add(modelo);
  crearRocas(hueco);
}

function crearRocas(hueco) {
  const piedra = material(0x3a3842, { flatShading: true });
  // la roca grande en la que apoya el pie
  const alto = 0.0936 * TAMANO;
  const apoyo = pieza(hueco, new THREE.CylinderGeometry(0.062, 0.098, alto, 7), {
    color: piedra,
    en: [0.083 * TAMANO, ALTURA_PEANA + alto / 2, 0.225 * TAMANO],
  });
  apoyo.scale.z = 1.45;

  const PIEDRECITAS = [
    { x: -0.15, z: -0.38, radio: 0.024 },
    { x: -0.02, z: -0.4, radio: 0.019 },
    { x: -0.12, z: -0.27, radio: 0.014 },
    { x: 0.03, z: -0.3, radio: 0.016 },
    { x: 0.16, z: 0.12, radio: 0.018 },
    { x: -0.03, z: 0.2, radio: 0.015 },
  ];
  PIEDRECITAS.forEach(({ x, z, radio }, i) => {
    pieza(hueco, new THREE.DodecahedronGeometry(radio, 0), {
      color: piedra,
      en: [x, ALTURA_PEANA + radio * 0.6, z],
      giro: [i, i * 2, i * 0.7],
    });
  });
}
