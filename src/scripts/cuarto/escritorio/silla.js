/* Silla de oficina con respaldo de malla. */
import * as THREE from 'three';
import { bulto, caja, cilindro, crearGrupo, esfera, material, pieza } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';

const ESTRUCTURA = 0x2c2f39;
const MALLA = 0x434754;

export function crearSilla(cuarto) {
  const silla = seMueve(crearGrupo(cuarto, [1.1, 0, -1.75]));
  crearPatas(silla);
  cilindro(silla, { radio: [0.07, 0.09], alto: 0.85, color: ESTRUCTURA, en: [0, 0.6, 0] });
  bulto(silla, { medidas: [1.3, 0.28, 1.25], color: MALLA, en: [0, 1.12, 0] });
  crearRespaldo(silla);
  return silla;
}

/** Cinco patas en estrella, cada una con su rueda. */
function crearPatas(silla) {
  for (let i = 0; i < 5; i++) {
    const angulo = i * Math.PI * 0.4 + 0.3;
    const x = Math.cos(angulo);
    const z = Math.sin(angulo);
    caja(silla, {
      medidas: [0.72, 0.08, 0.1],
      color: ESTRUCTURA,
      en: [x * 0.36, 0.2, z * 0.36],
      giro: [0, -angulo, 0],
      redondeo: 0.03,
    });
    esfera(silla, { radio: 0.1, detalle: [14, 10], color: 0x6d7280, en: [x * 0.72, 0.11, z * 0.72] });
  }
}

function crearRespaldo(silla) {
  const respaldo = crearGrupo(silla, [0, 1.1, 0.6], [0.42, 0, 0]);
  const contorno = new THREE.Shape();
  contorno.moveTo(-0.56, 0);
  contorno.quadraticCurveTo(-0.5, 0.75, -0.32, 1.75);
  contorno.lineTo(0.32, 1.75);
  contorno.quadraticCurveTo(0.5, 0.75, 0.56, 0);
  contorno.closePath();
  const geometria = new THREE.ExtrudeGeometry(contorno, {
    depth: 0.03,
    bevelSize: 0.03,
    bevelThickness: 0.02,
    bevelSegments: 2,
  });
  pieza(respaldo, geometria, { color: material(MALLA, { transparent: true, opacity: 0.8 }) });
  // barra central y reposacabezas
  caja(respaldo, { medidas: [0.13, 1.8, 0.06], color: ESTRUCTURA, en: [0, 0.9, 0.06], redondeo: 0.02 });
  bulto(respaldo, { medidas: [0.82, 0.36, 0.24], color: ESTRUCTURA, en: [0, 1.86, 0], forma: 4 });
}
