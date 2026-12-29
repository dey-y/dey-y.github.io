/*
  Monitor. Tiene dos láminas:
    - pantalla:   el código que se ve desde el cuarto
    - paginaWeb:  una copia de «Mis proyectos» que aparece durante el zoom
*/
import * as THREE from 'three';
import { COLOR } from '../base/colores.js';
import { crearLienzo } from '../base/lienzo.js';
import { caja, crearGrupo, lamina } from '../base/piezas.js';

export const MEDIDAS_PANTALLA = [1.95, 1.1];

export function crearMonitor(mesa) {
  const monitor = crearGrupo(mesa, [0.88, 2.1, -0.5], [0, 0.06, 0]);
  const pantalla = crearLienzo(320, 180);
  const { negro } = COLOR;

  // base, brazo y marco
  caja(monitor, { medidas: [0.75, 0.06, 0.5], color: negro, en: [0, 0.03, 0.05], redondeo: 0.02 });
  caja(monitor, { medidas: [0.16, 0.6, 0.1], color: negro, en: [0, 0.35, -0.08], redondeo: 0.03 });
  caja(monitor, { medidas: [2.05, 1.22, 0.1], color: negro, en: [0, 1.02, 0], redondeo: 0.03 });
  lamina(monitor, { medidas: MEDIDAS_PANTALLA, color: pantalla.material, en: [0, 1.03, 0.055] });

  return { pantalla, paginaWeb: crearLaminaDeLaWeb(monitor) };
}

function crearLaminaDeLaWeb(monitor) {
  const { pincel, textura, material } = crearLienzo(2, 2);
  textura.minFilter = THREE.LinearMipmapLinearFilter;
  Object.assign(material, { transparent: true, opacity: 0, depthWrite: false });
  const malla = lamina(monitor, { medidas: MEDIDAS_PANTALLA, color: material, en: [0, 1.03, 0.059] });
  malla.visible = false;
  return { pincel, textura, material, malla };
}
