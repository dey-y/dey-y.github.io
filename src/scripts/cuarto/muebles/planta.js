/* Planta de la esquina: una maceta y nueve hojas en espiral. */
import { COLOR } from '../base/colores.js';
import { cilindro, crearGrupo, esfera } from '../base/piezas.js';

export function crearPlanta(cuarto) {
  const planta = crearGrupo(cuarto, [4.35, 0, -3.9]);
  cilindro(planta, { radio: [0.42, 0.32], alto: 0.7, color: COLOR.crema, en: [0, 0.38, 0] });

  for (let i = 0; i < 9; i++) {
    const angulo = i * 2.4;
    const haciaX = Math.cos(angulo);
    const haciaZ = Math.sin(angulo);
    const hoja = esfera(planta, {
      radio: 0.5,
      detalle: [16, 12],
      color: COLOR.verde,
      en: [haciaX * 0.32, 1.25 + i * 0.13, haciaZ * 0.32],
      giro: [haciaZ * 0.6, angulo, -haciaX * 0.6],
    });
    hoja.scale.set(0.28, 1.15, 0.5);
  }
}
