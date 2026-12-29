/* Armario de red con sus luces, y el cable que va hasta la ventana. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { caja, crearGrupo, curvaPor, esfera, luminoso, piloto, tubo } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';

const LUZ_APAGADA = 0x24232a;

export function crearRack(cuarto) {
  const rack = hacerPulsable(crearGrupo(cuarto, [-4.05, 0, -3.75]), '#sobre-mi/intereses');
  const pilotos = [];
  caja(rack, { medidas: [1.75, 3.9, 1.75], color: COLOR.oscuro, en: [0, 1.97, 0], redondeo: 0.08 });

  for (let equipo = 0; equipo < 5; equipo++) {
    const altura = 0.65 + equipo * 0.68;
    const frontal = equipo % 2 ? 0x3a3943 : 0x4c4a56;
    caja(rack, { medidas: [0.06, 0.54, 1.45], color: frontal, en: [0.88, altura, 0], redondeo: 0.02 });

    for (let i = 0; i < 5; i++) {
      const luz = piloto(rack, {
        medidas: [0.05, 0.09, 0.09],
        color: COLOR.amarillo,
        en: [0.93, altura + 0.08, -0.5 + i * 0.17],
      });
      // cada luz parpadea a su ritmo
      pilotos.push({ luz: seMueve(luz), desfase: Math.random() * 9, velocidad: 1 + Math.random() * 4 });
    }
    for (let i = 0; i < 3; i++) {
      const en = [0.92, altura - 0.13, -0.4 + i * 0.4];
      caja(rack, { medidas: [0.04, 0.05, 0.3], color: COLOR.oscuro, en, redondeo: 0.01 });
    }
  }

  function animar(tiempo) {
    for (const { luz, desfase, velocidad } of pilotos) {
      const encendida = Math.sin(tiempo * velocidad + desfase) > -0.2;
      luz.material.color.set(encendida ? COLOR.amarillo : LUZ_APAGADA);
    }
  }
  return { grupo: rack, animar };
}

export function crearCableDeRed(cuarto) {
  const recorrido = curvaPor([
    [-3.1, 0.09, -3.4],
    [-2.6, 0.09, -2.9],
    [-1.9, 0.09, -3.55],
    [-0.9, 0.09, -4],
    [1, 0.09, -4.3],
    [2.7, 0.09, -4.55],
    [3.2, 0.5, -4.78],
    [3.22, 1.9, -4.8],
    [3.22, 2.6, -4.6],
  ]);
  tubo(cuarto, { puntos: recorrido, radio: 0.05, tramos: 90, color: 0xc23a56 });
  const paquete = seMueve(esfera(cuarto, { radio: 0.13, color: luminoso(COLOR.amarillo) }));

  /** El paquete de datos recorre el cable una y otra vez. */
  const animar = (tiempo) => recorrido.getPointAt((tiempo * 0.28) % 1, paquete.position);
  return { animar };
}
