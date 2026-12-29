/* Estantería blanca de sobremesa, con sus cosas y la mano robótica que sujeta un mando. */
import { COLOR } from '../base/colores.js';
import { aro, bulto, caja, cilindro, crearGrupo, esfera } from '../base/piezas.js';

const PARTE_DE_ARRIBA = 1.81;

export function crearEstanteria(mesa) {
  const estanteria = crearGrupo(mesa, [-2.2, 2.1, -0.6]);
  crearEstructura(estanteria);
  llenarBaldaDeAbajo(estanteria);
  llenarBaldasDelMedio(estanteria);
  llenarParteDeArriba(estanteria);
  crearManoRobotica(estanteria);
}

function crearEstructura(estanteria) {
  const BLANCO = 0xf4f1ec;
  for (const x of [-0.66, 0.66]) {
    caja(estanteria, { medidas: [0.07, 1.8, 0.62], color: BLANCO, en: [x, 0.9, 0], redondeo: 0.02 });
  }
  caja(estanteria, { medidas: [1.3, 1.8, 0.04], color: 0xe4dfd8, en: [0, 0.9, -0.29], redondeo: 0.01 });
  for (const y of [0.04, 0.47, 0.9, 1.33, 1.78]) {
    caja(estanteria, { medidas: [1.36, 0.06, 0.62], color: BLANCO, en: [0, y, 0], redondeo: 0.02 });
  }
}

function llenarBaldaDeAbajo(estanteria) {
  // caja azul claro
  caja(estanteria, { medidas: [0.5, 0.2, 0.36], color: 0xc9d6e4, en: [-0.32, 0.18, 0.04], redondeo: 0.03 });
  // bote con bolígrafos
  cilindro(estanteria, { radio: [0.11, 0.09], alto: 0.24, color: 0xb9bfca, en: [0.12, 0.2, 0.08] });
  for (const [x, z] of [
    [0.08, 0.06],
    [0.15, 0.1],
    [0.12, 0.03],
  ]) {
    caja(estanteria, {
      medidas: [0.025, 0.36, 0.025],
      color: COLOR.negro,
      en: [x, 0.28, z],
      redondeo: 0.008,
    });
  }
  // caja roja con franja amarilla
  caja(estanteria, { medidas: [0.19, 0.28, 0.15], color: 0xd8342f, en: [0.42, 0.22, 0.08], redondeo: 0.02 });
  caja(estanteria, {
    medidas: [0.195, 0.11, 0.155],
    color: COLOR.amarillo,
    en: [0.42, 0.14, 0.08],
    redondeo: 0.02,
  });
}

function llenarBaldasDelMedio(estanteria) {
  // funda con etiqueta naranja, caja de cartón y estuche azul
  bulto(estanteria, { medidas: [0.58, 0.28, 0.3], color: 0x3a2a3c, en: [-0.05, 0.65, 0.04] });
  caja(estanteria, { medidas: [0.12, 0.1, 0.02], color: 0xff9a3d, en: [-0.05, 0.66, 0.19], redondeo: 0.01 });
  caja(estanteria, { medidas: [0.3, 0.13, 0.3], color: 0xb98a55, en: [0.44, 0.57, 0.04], redondeo: 0.01 });
  caja(estanteria, { medidas: [0.22, 0.09, 0.12], color: 0x2f4f8f, en: [-0.48, 0.55, 0.12], redondeo: 0.03 });
  // caja azul, aro negro y caja granate
  caja(estanteria, { medidas: [0.36, 0.12, 0.24], color: 0x31406f, en: [-0.42, 0.99, 0.08], redondeo: 0.02 });
  aro(estanteria, {
    radio: 0.12,
    grosor: 0.016,
    detalle: [8, 28],
    color: COLOR.negro,
    en: [0.02, 1.06, 0.08],
    giro: [0.5, 0, 0],
  });
  caja(estanteria, { medidas: [0.36, 0.09, 0.24], color: 0x8c1f2e, en: [0.42, 0.98, 0.05], redondeo: 0.02 });
}

function llenarParteDeArriba(estanteria) {
  const y = PARTE_DE_ARRIBA;
  // botella roja con su tapón
  cilindro(estanteria, { radio: 0.12, alto: 0.5, color: 0xc4202e, en: [-0.45, y + 0.25, 0] });
  cilindro(estanteria, { radio: [0.07, 0.1], alto: 0.12, color: 0xa81824, en: [-0.45, y + 0.55, 0] });
  // lata plateada con franja oscura
  cilindro(estanteria, { radio: 0.08, alto: 0.32, color: 0xd9dde4, en: [-0.18, y + 0.16, 0.02] });
  cilindro(estanteria, { radio: 0.083, alto: 0.1, color: 0x2b2d36, en: [-0.18, y + 0.17, 0.02] });
}

function crearManoRobotica(estanteria) {
  const mano = crearGrupo(estanteria, [0.34, PARTE_DE_ARRIBA, 0]);
  const PLATA = 0xaab0ba;
  cilindro(mano, { radio: [0.17, 0.2], alto: 0.09, color: PLATA, en: [0, 0.045, 0] });
  // antebrazo: cuatro varillas y cinco anillos
  for (const [x, z] of [
    [-0.07, 0],
    [0.07, 0],
    [0, 0.07],
    [0, -0.06],
  ]) {
    cilindro(mano, { radio: 0.026, alto: 0.42, color: PLATA, en: [x, 0.28, z] });
  }
  for (let i = 0; i < 5; i++) {
    aro(mano, {
      radio: 0.085,
      grosor: 0.016,
      detalle: [6, 20],
      color: 0x7c828e,
      en: [0, 0.14 + i * 0.07, 0],
      giro: [Math.PI / 2, 0, 0],
    });
  }
  // palma y dedos
  bulto(mano, { medidas: [0.26, 0.2, 0.16], color: PLATA, en: [0, 0.56, -0.03] });
  for (let i = 0; i < 4; i++) {
    const en = [-0.12 + i * 0.08, 0.78, -0.1];
    cilindro(mano, { radio: [0.024, 0.028], alto: 0.38, color: PLATA, en, giro: [0.12, 0, 0] });
  }
  crearMandoVerde(mano);
}

function crearMandoVerde(mano) {
  const mando = crearGrupo(mano, [0, 0.76, 0.06], [-0.15, 0.35, 0.12]);
  const VERDE_AZULADO = 0x1f7a80;
  bulto(mando, { medidas: [0.5, 0.27, 0.16], color: VERDE_AZULADO, en: [0, 0.03, 0] });
  for (const lado of [-1, 1]) {
    bulto(mando, {
      medidas: [0.17, 0.36, 0.15],
      color: VERDE_AZULADO,
      en: [lado * 0.21, -0.1, 0.01],
      giro: [0, 0, lado * 0.35],
    });
  }
  // palancas
  for (const [x, y] of [
    [-0.13, 0.07],
    [0.07, -0.02],
  ]) {
    const giro = [Math.PI / 2, 0, 0];
    cilindro(mando, { radio: 0.045, alto: 0.05, color: COLOR.negro, en: [x, y, 0.09], giro });
  }
  // botones
  for (const [x, y, color] of [
    [0.15, 0.11, COLOR.amarillo],
    [0.19, 0.07, COLOR.granate],
    [0.11, 0.07, COLOR.celeste],
    [0.15, 0.03, COLOR.verde],
  ]) {
    esfera(mando, { radio: 0.018, detalle: [8, 6], color, en: [x, y, 0.085] });
  }
}
