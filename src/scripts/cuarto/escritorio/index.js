/* La mesa y todo lo que hay encima. De izquierda a derecha: estantería, portátil, monitor y torre. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { bulto, caja, cilindro, crearGrupo, piloto } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';
import { crearEstanteria } from './estanteria.js';
import { crearMonitor } from './monitor.js';
import { crearPortatil } from './portatil.js';
import { crearTeclado } from './teclado.js';

export function crearEscritorio(cuarto) {
  const mesa = hacerPulsable(crearGrupo(cuarto, [0.8, 0, -3.75]), '#proyectos');
  crearTablero(mesa);
  crearEstanteria(mesa);
  crearPortatil(mesa);
  const monitor = crearMonitor(mesa);
  crearTorre(mesa);
  crearTeclado(mesa);
  crearRaton(mesa);
  // alfombrilla de la izquierda
  caja(mesa, { medidas: [0.85, 0.03, 0.62], color: COLOR.negro, en: [-1.75, 2.115, 0.55], redondeo: 0.01 });
  const taza = cilindro(mesa, {
    radio: [0.13, 0.11],
    alto: 0.28,
    color: COLOR.crema,
    en: [-0.62, 2.24, 0.5],
  });
  return { grupo: mesa, monitor, taza: seMueve(taza) };
}

function crearTablero(mesa) {
  caja(mesa, { medidas: [5.9, 0.16, 1.9], color: 0x9a6a48, en: [0, 2.02, 0], redondeo: 0.05 });
  for (const x of [-2.7, 2.7]) {
    for (const z of [-0.72, 0.72]) {
      caja(mesa, { medidas: [0.15, 1.95, 0.15], color: COLOR.remate, en: [x, 0.97, z], redondeo: 0.04 });
    }
  }
}

function crearTorre(mesa) {
  const torre = crearGrupo(mesa, [2.42, 2.1, -0.1]);
  caja(torre, { medidas: [0.8, 1.75, 1.5], color: COLOR.negro, en: [0, 0.92, 0], redondeo: 0.04 });
  // cristal lateral, frontal y rejillas
  caja(torre, { medidas: [0.03, 1.5, 1.3], color: 0x2a2d38, en: [0.4, 0.95, 0], redondeo: 0.01 });
  caja(torre, { medidas: [0.66, 1.5, 0.03], color: 0x24262e, en: [0, 0.95, 0.75], redondeo: 0.01 });
  for (let i = 0; i < 9; i++) {
    const en = [0, 0.35 + i * 0.15, 0.765];
    caja(torre, { medidas: [0.56, 0.03, 0.03], color: 0x3b3e4a, en, redondeo: 0.01 });
  }
  piloto(torre, { medidas: [0.3, 0.025, 0.02], color: 0x7fb4ff, en: [0, 1.66, 0.775] });
}

function crearRaton(mesa) {
  // alfombrilla ergonómica: base y reposamuñecas
  const alfombrilla = cilindro(mesa, { radio: 0.42, alto: 0.03, color: COLOR.negro, en: [1.52, 2.115, 0.3] });
  alfombrilla.scale.z = 0.85;
  const reposo = cilindro(mesa, { radio: 0.27, alto: 0.03, color: COLOR.negro, en: [1.72, 2.114, 0.68] });
  reposo.scale.z = 0.8;
  bulto(mesa, { medidas: [0.2, 0.14, 0.32], color: 0x2b2d36, en: [1.48, 2.19, 0.26] });

  const receptor = crearGrupo(mesa, [1.62, 2.1, -0.3], [0, 0.5, 0]);
  caja(receptor, { medidas: [0.24, 0.1, 0.16], color: COLOR.negro, en: [0, 0.06, 0], redondeo: 0.03 });
  piloto(receptor, { medidas: [0.12, 0.025, 0.02], color: 0xff4fd0, en: [-0.07, 0.03, 0.09] });
  piloto(receptor, { medidas: [0.12, 0.025, 0.02], color: 0x5cff8a, en: [0.07, 0.03, 0.09] });
}
