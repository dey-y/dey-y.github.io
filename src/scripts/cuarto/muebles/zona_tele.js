/* La tele con su mueble y, delante, la alfombra, el puf y el mando. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { crearLienzo } from '../base/lienzo.js';
import { caja, cilindro, crearGrupo, esfera, lamina } from '../base/piezas.js';

export function crearTele(cuarto) {
  const tele = hacerPulsable(crearGrupo(cuarto, [-4.2, 0, 1.6]), '#sobre-mi');
  const pantalla = crearLienzo(320, 180);
  const { madera, remate, oscuro, crema } = COLOR;

  // mueble y sus dos puertas
  caja(tele, { medidas: [1.25, 1, 4.3], color: madera, en: [0, 0.55, 0], redondeo: 0.08 });
  for (const z of [-1.05, 1.05]) {
    caja(tele, { medidas: [0.06, 0.72, 1.95], color: remate, en: [0.62, 0.55, z], redondeo: 0.03 });
  }
  // pie, marco y pantalla
  caja(tele, { medidas: [0.5, 0.1, 1.2], color: oscuro, en: [0, 1.1, 0], redondeo: 0.04 });
  caja(tele, { medidas: [0.16, 1.95, 3.3], color: oscuro, en: [-0.05, 2.15, 0], redondeo: 0.06 });
  lamina(tele, {
    medidas: [3.08, 1.74],
    color: pantalla.material,
    en: [0.045, 2.15, 0],
    giro: [0, Math.PI / 2, 0],
  });
  // consola
  caja(tele, { medidas: [0.7, 0.22, 0.75], color: crema, en: [0.1, 1.16, -1.72] });
  return { grupo: tele, pantalla };
}

export function crearAlfombraYPuf(cuarto) {
  cilindro(cuarto, { radio: 2.35, alto: 0.05, color: COLOR.granate, en: [-0.9, 0.055, 1.75] });
  cilindro(cuarto, { radio: 1.75, alto: 0.05, color: 0xd9c7b4, en: [-0.9, 0.075, 1.75] });

  const puf = crearGrupo(cuarto, [-0.3, 0, 2.1]);
  const asiento = esfera(puf, { radio: 1.02, detalle: [36, 24], color: COLOR.gris, en: [0, 0.62, 0] });
  asiento.scale.set(1, 0.68, 1);
  const respaldo = esfera(puf, { radio: 0.72, detalle: [30, 20], color: COLOR.gris, en: [0.5, 1.12, 0] });
  respaldo.scale.set(0.62, 0.95, 1.1);
}

/** El mando que se queda en la alfombra cuando nadie juega. */
export function crearMandoEnElSuelo(cuarto) {
  const mando = hacerPulsable(crearGrupo(cuarto, [-2, 0, 2.5]), '#sobre-mi');
  caja(mando, { medidas: [0.38, 0.16, 0.72], color: COLOR.crema, en: [0, 0.2, 0] });
  for (const z of [-0.17, 0.17]) {
    cilindro(mando, { radio: 0.07, alto: 0.09, color: COLOR.oscuro, en: [0, 0.31, z] });
  }
  return mando;
}
