/* Lámpara de pie. Al pulsarla se enciende o se apaga la luz del cuarto. */
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { cilindro, crearGrupo, material } from '../base/piezas.js';

export function crearLampara(cuarto) {
  const lampara = hacerPulsable(crearGrupo(cuarto, [-4.15, 0, -1.65]), 'luz');
  const pantalla = material(0xf7dfb2, { emissive: 0xffb060 });

  cilindro(lampara, { radio: [0.45, 0.5], alto: 0.12, color: COLOR.oscuro, en: [0, 0.1, 0] });
  cilindro(lampara, { radio: 0.05, alto: 3.6, color: COLOR.oscuro, en: [0, 1.9, 0] });
  cilindro(lampara, { radio: [0.42, 0.72], alto: 0.85, color: pantalla, en: [0, 3.8, 0] });

  const encender = (encendida) => (pantalla.emissiveIntensity = encendida ? 0.2 : 0);
  encender(true);
  return { grupo: lampara, encender };
}
