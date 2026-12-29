/* Las dos baldas de la pared, con las figuras y los mangas mirando a la habitación. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable, marcarFigura } from '../base/interactivo.js';
import { bulto, caja, cilindro, crearGrupo, esfera } from '../base/piezas.js';
import { crearDenji } from './denji.js';
import { crearEva } from './eva.js';
import { crearMangasChainsawMan, crearMangasTitanes } from './mangas.js';

const ALTURA_ABAJO = 3.91;
const ALTURA_ARRIBA = 5.11;
const HACIA_EL_CUARTO = Math.PI / 2;

export function crearBalda(cuarto, modeloEva) {
  const balda = hacerPulsable(crearGrupo(cuarto, [-4.2, 0, 1.6]), '#balda');
  caja(balda, { medidas: [0.75, 0.12, 3.06], color: COLOR.madera, en: [-0.35, 3.85, 1.03], redondeo: 0.04 });
  caja(balda, { medidas: [0.75, 0.12, 1.9], color: COLOR.madera, en: [-0.35, 5.05, -0.75], redondeo: 0.04 });

  /** Hueco de la balda en el que se coloca un objeto. */
  const hueco = (altura, z, { giro = HACIA_EL_CUARTO, escala = 1 } = {}) => {
    const grupo = crearGrupo(balda, [-0.3, altura, z], [0, giro, 0]);
    grupo.scale.setScalar(escala);
    return grupo;
  };

  const eva = hueco(ALTURA_ABAJO, 1.93, { giro: 0.32, escala: 1.26 });
  crearEva(eva, modeloEva);
  crearCoche(hueco(ALTURA_ABAJO, 0.86, { giro: 0.25 }));
  const mangasChainsaw = hueco(4.17, 0.03);
  crearMangasChainsawMan(mangasChainsaw);

  const denji = hueco(ALTURA_ARRIBA, -0.1, { giro: 0.95, escala: 1.3 });
  crearDenji(denji);
  const mangasTitanes = hueco(ALTURA_ARRIBA, -0.78);
  crearMangasTitanes(mangasTitanes);
  crearCactus(hueco(ALTURA_ARRIBA, -1.4));

  // mismo orden que en fichas.js
  const figuras = [eva, mangasChainsaw, denji, mangasTitanes];
  figuras.forEach(marcarFigura);
  return { grupo: balda, figuras };
}

function crearCoche(coche) {
  // carrocería, cabina y franja
  caja(coche, { medidas: [0.32, 0.14, 0.72], color: 0x2f8f93, en: [0, 0.16, 0], redondeo: 0.05 });
  caja(coche, { medidas: [0.27, 0.13, 0.36], color: 0x1f1b24, en: [0, 0.28, -0.04], redondeo: 0.05 });
  caja(coche, { medidas: [0.33, 0.03, 0.12], color: COLOR.crema, en: [0, 0.23, 0.2], redondeo: 0.01 });
  for (const x of [-0.16, 0.16]) {
    for (const z of [-0.22, 0.22]) {
      cilindro(coche, {
        radio: 0.09,
        alto: 0.07,
        color: 0x17161b,
        en: [x, 0.09, z],
        giro: [0, 0, Math.PI / 2],
      });
    }
  }
}

function crearCactus(cactus) {
  cilindro(cactus, { radio: [0.15, 0.11], alto: 0.2, color: COLOR.crema, en: [0, 0.1, 0] });
  bulto(cactus, { medidas: [0.2, 0.46, 0.2], color: COLOR.verde, en: [0, 0.4, 0], forma: 2.4 });
  bulto(cactus, { medidas: [0.1, 0.2, 0.1], color: COLOR.verde, en: [-0.15, 0.4, 0], forma: 2.4 });
  bulto(cactus, { medidas: [0.1, 0.2, 0.1], color: COLOR.verde, en: [0.15, 0.48, 0], forma: 2.4 });
  esfera(cactus, { radio: 0.05, detalle: [12, 10], color: 0xb52f4c, en: [0, 0.65, 0] });
}
