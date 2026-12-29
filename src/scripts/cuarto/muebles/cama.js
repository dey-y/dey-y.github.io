/* Cama con la colcha granate arrugada y su almohada. */
import * as THREE from 'three';
import { COLOR } from '../base/colores.js';
import { bulto, caja, crearGrupo, material, pieza } from '../base/piezas.js';

export function crearCama(cuarto) {
  const cama = crearGrupo(cuarto, [3.65, 0, 2.32]);
  // base, colchón y cabecero
  caja(cama, { medidas: [2.2, 0.62, 4.9], color: COLOR.remate, en: [0, 0.4, 0], redondeo: 0.06 });
  caja(cama, { medidas: [2.24, 0.46, 4.94], color: 0xefe4d6, en: [0, 0.68, 0], redondeo: 0.1 });
  caja(cama, { medidas: [2.3, 1.42, 0.26], color: COLOR.remate, en: [0, 0.76, -2.5], redondeo: 0.09 });

  // colcha, su doblez y la almohada, apoyada en el colchón
  pieza(cama, geometriaDeLaColcha(), { color: material(0x78182f, { side: THREE.DoubleSide }) });
  pieza(cama, geometriaDelDoblez(), { color: material(0x8f2a43, { side: THREE.DoubleSide }) });
  bulto(cama, { medidas: [1.7, 0.42, 0.85], color: 0xe3d3c1, en: [0, 1.08, -1.95] });
}

/**
 * Posa un punto de tela sobre la cama: al llegar al borde del colchón, cae por los lados y por los pies.
 *   ancho: distancia al centro de la cama
 *   largo: distancia al principio de la colcha
 */
function posarTela(ancho, largo) {
  const MEDIO_ANCHO = 1.14; // a partir de aquí la tela cae por el lado
  const LARGO = 3.72; // a partir de aquí cae por los pies
  const caidaLado = Math.max(0, Math.abs(ancho) - MEDIO_ANCHO);
  const caidaPies = Math.max(0, largo - LARGO);

  let x = Math.sign(ancho) * Math.min(Math.abs(ancho), MEDIO_ANCHO + caidaLado * 0.12);
  let z = -1.2 + Math.min(largo, LARGO) + caidaPies * 0.12;
  let y = 1.02 - caidaLado * (0.95 + 0.12 * Math.sin(largo * 4)) - caidaPies * 0.95;

  if (caidaLado) x += 0.03 * Math.sin(largo * 6);
  if (caidaPies) z += 0.03 * Math.sin(ancho * 7);
  if (!caidaLado && !caidaPies) y += arrugas(ancho, largo);
  return [x, Math.max(0.16, y), z];
}

function geometriaDeLaColcha() {
  return crearTela(44, 60, (u, v) => posarTela(u * 3.2, (v + 0.5) * 4.45));
}

/** El borde de la colcha vuelto hacia fuera: un rollo blando que sigue la misma caída. */
function geometriaDelDoblez() {
  const GROSOR = 0.09;
  return crearTela(44, 16, (u, v) => {
    const ancho = u * 2.96;
    const [x, y, z] = posarTela(ancho, 0.12 + v * 0.62);
    const abultado = Math.sqrt(Math.max(0, 1 - (2 * v) ** 2)) * GROSOR * 1.6 - GROSOR * 0.6;
    const cuelga = Math.min(1, Math.max(0, (Math.abs(ancho) - 1.02) / 0.2)); // 0 encima, 1 en el lado
    return [x + Math.sign(ancho) * abultado * cuelga, y + abultado * (1 - cuelga), z];
  });
}

/** Rejilla de puntos; colocar(u, v) dice dónde va cada uno, con u y v de -0.5 a 0.5. */
function crearTela(columnas, filas, colocar) {
  const geometria = new THREE.PlaneGeometry(1, 1, columnas, filas);
  const vertices = geometria.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    vertices.setXYZ(i, ...colocar(vertices.getX(i), -vertices.getY(i)));
  }
  geometria.computeVertexNormals();
  return geometria;
}

const arrugas = (x, z) =>
  0.05 * Math.sin(x * 2.1 + z * 1.7) + 0.035 * Math.sin(x * 5 - z * 2.6) + 0.02 * Math.sin(z * 7 + x * 3);
