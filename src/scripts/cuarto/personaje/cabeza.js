/* Cabeza: cara, pelo mullet, capucha puesta y auriculares. */
import * as THREE from 'three';
import { aro, bulto, caja, cilindro, crearGrupo, esfera, luminoso, pieza } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';
import { COLOR_PERSONAJE as TONO } from './colores.js';

const LADOS = [-1, 1];

export function crearCabeza(cuerpo) {
  const cabeza = seMueve(crearGrupo(cuerpo, [0, 0.9, 0]));
  bulto(cabeza, { medidas: [1.42, 1.2, 1.26], color: TONO.piel, en: [0, 0.6, 0], forma: 2.7 });
  const ojos = crearCara(cabeza);
  crearPelo(cabeza);
  crearCapucha(cabeza);
  crearAuriculares(cabeza);
  return { cabeza, ojos };
}

function crearCara(cabeza) {
  const ojos = seMueve(crearGrupo(cabeza, [0, 0.5, 0])); // van aparte para poder parpadear
  for (const x of [-0.3, 0.3]) {
    const ojo = esfera(ojos, {
      radio: 1,
      detalle: [20, 16],
      color: luminoso(0x241a2b),
      en: [x, 0, -0.585],
      sombra: false,
    });
    ojo.scale.set(0.1, 0.155, 0.05);
    const brillo = esfera(ojos, {
      radio: 0.04,
      detalle: [12, 10],
      color: luminoso(0xffffff),
      en: [x + 0.03, 0.065, -0.628],
      sombra: false,
    });
    brillo.scale.z = 0.5;
    // ceja
    caja(cabeza, {
      medidas: [0.17, 0.035, 0.04],
      color: TONO.pelo,
      en: [x, 0.745, -0.59],
      giro: [0, 0, x > 0 ? -0.12 : 0.12],
      redondeo: 0.015,
    });
  }
  // sonrisa
  aro(cabeza, {
    radio: 0.065,
    grosor: 0.017,
    detalle: [8, 16],
    arco: Math.PI,
    color: TONO.boca,
    en: [0, 0.32, -0.615],
    giro: [0, 0, Math.PI],
    sombra: false,
  });
  return ojos;
}

/** Mullet: flequillo y lados cortos, nuca larga. */
function crearPelo(cabeza) {
  bulto(cabeza, { medidas: [1.36, 0.72, 1.2], color: TONO.pelo, en: [0, 0.98, -0.02], forma: 2.6 });
  bulto(cabeza, { medidas: [1.4, 1.05, 0.72], color: TONO.pelo, en: [0, 0.66, 0.4], forma: 2.7 });

  const FLEQUILLO = [
    { x: -0.5, largo: 0.3, giro: 0.34 },
    { x: -0.27, largo: 0.36, giro: 0.16 },
    { x: -0.02, largo: 0.34, giro: -0.1 },
    { x: 0.22, largo: 0.38, giro: -0.22 },
    { x: 0.46, largo: 0.32, giro: -0.38 },
  ];
  for (const { x, largo, giro } of FLEQUILLO) {
    const z = -0.56 + Math.abs(x) * 0.14;
    crearMechon(cabeza, { medidas: [0.36, largo * 1.35, 0.26], en: [x, 0.93, z], giro: [0.16, 0, giro] });
  }
  for (const lado of LADOS) {
    const x = lado * 0.6;
    crearMechon(cabeza, { medidas: [0.24, 0.5, 0.26], en: [x, 0.74, -0.42], giro: [0.05, 0, lado * 0.04] });
    crearMechon(cabeza, { medidas: [0.2, 0.4, 0.2], en: [x, 0.44, -0.4], giro: [0.1, 0, lado * 0.12] });
  }
  for (const x of [-0.42, -0.2, 0.02, 0.24, 0.44]) {
    const z = 0.42 - Math.abs(x) * 0.2;
    crearMechon(cabeza, { medidas: [0.28, 0.3, 0.24], en: [x, 0.12, z], giro: [-0.2, 0, x * 0.3] });
  }
}

/** Mechón que acaba en punta. */
function crearMechon(cabeza, { medidas, en, giro }) {
  const [ancho, largo, fondo] = medidas;
  const geometria = new THREE.SphereGeometry(0.5, 16, 14);
  const vertices = geometria.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const altura = vertices.getY(i);
    const grosor = 0.22 + 0.95 * Math.min(1, altura + 0.75);
    vertices.setXYZ(
      i,
      vertices.getX(i) * ancho * grosor,
      (altura - 0.35) * largo,
      vertices.getZ(i) * fondo * grosor,
    );
  }
  geometria.computeVertexNormals();
  pieza(cabeza, geometria, { color: TONO.pelo, en, giro });
}

function crearCapucha(cabeza) {
  bulto(cabeza, { medidas: [1.68, 1.58, 1.44], color: TONO.capucha, en: [0, 0.72, 0.2], forma: 3.5 });
  const borde = aro(cabeza, {
    radio: 0.7,
    grosor: 0.1,
    detalle: [14, 48],
    color: TONO.capucha,
    en: [0, 0.71, -0.36],
  });
  borde.scale.set(1.07, 1, 1.9);
}

/** Auriculares negros mate, ovalados y con la diadema acolchada. */
function crearAuriculares(cabeza) {
  const MATE = 0x101014;
  const ACOLCHADO = 0x08080a;
  const ARO_GRIS = 0x7a7a88;

  const diadema = aro(cabeza, {
    radio: 0.85,
    grosor: 0.06,
    detalle: [12, 48],
    arco: Math.PI,
    color: MATE,
    en: [0, 0.64, 0.02],
  });
  diadema.scale.set(1.09, 1.12, 1.9);
  const almohadilla = aro(cabeza, {
    radio: 0.815,
    grosor: 0.055,
    detalle: [12, 40],
    arco: Math.PI / 2,
    color: ACOLCHADO,
    en: [0, 0.64, 0.02],
    giro: [0, 0, Math.PI / 4],
  });
  almohadilla.scale.set(1.09, 1.12, 1.8);

  // de dentro hacia fuera
  const CAPAS = [
    { fuera: 0.27, dentro: 0.27, grosor: 0.13, color: ACOLCHADO, x: 0.83 },
    { fuera: 0.31, dentro: 0.31, grosor: 0.13, color: MATE, x: 0.94 },
    { fuera: 0.31, dentro: 0.25, grosor: 0.07, color: MATE, x: 1.035 },
    { fuera: 0.2, dentro: 0.2, grosor: 0.02, color: ARO_GRIS, x: 1.074 },
    { fuera: 0.185, dentro: 0.185, grosor: 0.024, color: MATE, x: 1.078 },
  ];
  for (const lado of LADOS) {
    const x = lado * 0.945;
    caja(cabeza, { medidas: [0.075, 0.42, 0.17], color: MATE, en: [x, 0.78, 0.02], redondeo: 0.03 });
    for (const capa of CAPAS) {
      const casco = cilindro(cabeza, {
        // tumbado, «arriba» queda hacia la izquierda
        radio: lado > 0 ? [capa.dentro, capa.fuera] : [capa.fuera, capa.dentro],
        alto: capa.grosor,
        color: capa.color,
        en: [lado * capa.x, 0.54, 0.02],
        giro: [0, 0, Math.PI / 2],
      });
      casco.scale.x = 1.2;
    }
  }
}
