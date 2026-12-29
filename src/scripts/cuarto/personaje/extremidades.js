/* Brazos y piernas. Cada uno tiene dos partes que giran: «arriba» (hombro o cadera) y «abajo» (codo o rodilla). */
import * as THREE from 'three';
import { aro, bulto, crearGrupo, esfera, material, pieza } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';
import { COLOR_PERSONAJE as TONO } from './colores.js';
import { crearZapatilla } from './zapatilla.js';

function crearArticulacion(padre, x, y, largo) {
  const arriba = seMueve(crearGrupo(padre, [x, y, 0]));
  arriba.rotation.order = 'YXZ';
  const abajo = seMueve(crearGrupo(arriba, [0, -largo, 0]));
  return { arriba, abajo };
}

export function crearBrazo(cuerpo, x) {
  const brazo = crearArticulacion(cuerpo, x, 0.7, 0.36);
  const { arriba, abajo } = brazo;
  bulto(arriba, { medidas: [0.4, 0.62, 0.42], color: TONO.sudadera, en: [0, -0.16, 0], forma: 2.6 });
  bulto(abajo, { medidas: [0.38, 0.56, 0.4], color: TONO.sudadera, en: [0, -0.16, 0], forma: 2.6 });
  bulto(abajo, { medidas: [0.3, 0.12, 0.3], color: TONO.punos, en: [0, -0.4, 0] });
  esfera(abajo, { radio: 0.14, detalle: [16, 12], color: TONO.piel, en: [0, -0.5, 0] });
  return brazo;
}

/*
  Las dos perneras no son iguales: una se queda detrás de la lengüeta y enseña la zapatilla;
  la otra cae por encima.
*/
const PERNERA_RECOGIDA = {
  escala: [1.12, 0.82, 1.02],
  z: 0.05,
  arrugas: [
    { y: -0.25, radio: 0.36 },
    { y: -0.37, radio: 0.39 },
  ],
  arrugaEstrecha: 0.92,
  zapatillaZ: -0.33,
};
const PERNERA_CAIDA = {
  escala: [1.12, 0.93, 1.14],
  z: 0,
  arrugas: [
    { y: -0.29, radio: 0.362 },
    { y: -0.42, radio: 0.392 },
  ],
  arrugaEstrecha: 1,
  zapatillaZ: -0.22,
};

/** Silueta del pantalón ancho de rodilla para abajo: [radio, altura], de abajo arriba. */
const SILUETA_PERNERA = [
  [0.02, -0.6],
  [0.3, -0.63],
  [0.4, -0.61],
  [0.41, -0.53],
  [0.34, -0.45],
  [0.37, -0.38],
  [0.31, -0.31],
  [0.33, -0.24],
  [0.29, -0.06],
  [0.25, 0.12],
  [0.02, 0.16],
];

export function crearPierna(caderas, x, { ensenaZapatilla = false } = {}) {
  const pierna = crearArticulacion(caderas, x, 0, 0.42);
  const { arriba, abajo } = pierna;
  const corte = ensenaZapatilla ? PERNERA_RECOGIDA : PERNERA_CAIDA;

  bulto(arriba, { medidas: [0.64, 0.76, 0.68], color: TONO.pantalon, en: [0, -0.2, 0], forma: 2.7 });
  const silueta = SILUETA_PERNERA.map((punto) => new THREE.Vector2(...punto));
  const pernera = pieza(abajo, new THREE.LatheGeometry(silueta, 30), {
    color: material(TONO.pantalon, { side: THREE.DoubleSide }),
    en: [0, 0, corte.z],
  });
  pernera.scale.set(...corte.escala);

  for (const { y, radio } of corte.arrugas) {
    const arruga = aro(abajo, {
      radio,
      grosor: 0.018,
      detalle: [6, 30],
      color: TONO.arruga,
      en: [0, y, corte.z],
      giro: [Math.PI / 2, 0, 0],
    });
    arruga.scale.y = corte.arrugaEstrecha;
  }
  crearZapatilla(abajo, corte.zapatillaZ);
  return pierna;
}
