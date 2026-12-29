/* Zapatilla estilo Jordan 4: alas laterales, malla, lengüeta alta, cámara de aire y talonera. */
import { COLOR } from '../base/colores.js';
import { bulto, caja, crearGrupo } from '../base/piezas.js';

const NEGRO = 0x15151a;
const BLANCO = 0xffffff;
const MALLA = 0x8b919e;
const CAMARA_DE_AIRE = 0x8fd3f5;

export function crearZapatilla(pierna, z) {
  const zapatilla = crearGrupo(pierna, [0, -0.79, z]);
  zapatilla.scale.set(0.9, 0.9, 0.86);
  crearSuela(zapatilla);
  crearEmpeine(zapatilla);
  crearLenguetaYCordones(zapatilla);
  crearLaterales(zapatilla);
  // talonera
  caja(zapatilla, { medidas: [0.2, 0.26, 0.06], color: COLOR.granate, en: [0, 0.42, 0.45], redondeo: 0.025 });
}

function crearSuela(zapatilla) {
  bulto(zapatilla, { medidas: [0.5, 0.08, 1.04], color: NEGRO, en: [0, 0.04, 0], forma: 5 });
  bulto(zapatilla, { medidas: [0.51, 0.15, 1.03], color: BLANCO, en: [0, 0.125, 0], forma: 5 });
  bulto(zapatilla, { medidas: [0.52, 0.14, 0.44], color: NEGRO, en: [0, 0.125, 0.28], forma: 5 });
  for (const x of [-0.255, 0.255]) {
    caja(zapatilla, {
      medidas: [0.02, 0.065, 0.2],
      color: CAMARA_DE_AIRE,
      en: [x, 0.115, 0.25],
      redondeo: 0.008,
    });
  }
}

function crearEmpeine(zapatilla) {
  bulto(zapatilla, { medidas: [0.44, 0.26, 0.56], color: BLANCO, en: [0, 0.25, -0.2], forma: 2.6 });
  bulto(zapatilla, { medidas: [0.475, 0.17, 0.66], color: MALLA, en: [0, 0.215, -0.17] });
  bulto(zapatilla, { medidas: [0.43, 0.42, 0.52], color: BLANCO, en: [0, 0.33, 0.2], forma: 2.8 });
}

function crearLenguetaYCordones(zapatilla) {
  const giro = [0.42, 0, 0];
  caja(zapatilla, { medidas: [0.25, 0.4, 0.09], color: BLANCO, en: [0, 0.47, -0.06], giro, redondeo: 0.035 });
  caja(zapatilla, {
    medidas: [0.17, 0.1, 0.03],
    color: COLOR.granate,
    en: [0, 0.6, -0.07],
    giro,
    redondeo: 0.01,
  });
  for (let i = 0; i < 3; i++) {
    const en = [0, 0.33 + i * 0.065, -0.235 + i * 0.05];
    caja(zapatilla, { medidas: [0.26, 0.035, 0.05], color: NEGRO, en, redondeo: 0.014 });
  }
}

/** En cada lado: el ala de los cordones, el refuerzo y tres tiras de malla. */
function crearLaterales(zapatilla) {
  for (const lado of [-1, 1]) {
    caja(zapatilla, {
      medidas: [0.03, 0.25, 0.1],
      color: NEGRO,
      en: [lado * 0.215, 0.37, -0.05],
      giro: [0.5, 0, 0],
      redondeo: 0.012,
    });
    caja(zapatilla, {
      medidas: [0.03, 0.08, 0.3],
      color: NEGRO,
      en: [lado * 0.22, 0.29, 0.07],
      giro: [-0.25, 0, 0],
      redondeo: 0.012,
    });
    for (let i = 0; i < 3; i++) {
      const en = [lado * 0.222, 0.35 + i * 0.045, 0.12];
      caja(zapatilla, { medidas: [0.02, 0.02, 0.17], color: MALLA, en, redondeo: 0.006 });
    }
  }
}
