/*
  El muñeco. Mira hacia -z, así que los ángulos positivos llevan brazos y piernas hacia delante.
  Aquí solo se construye; quien lo mueve es movimiento/animacion.js.
*/
import { COLOR } from '../base/colores.js';
import { hacerPulsable } from '../base/interactivo.js';
import { bulto, caja, cilindro, crearGrupo } from '../base/piezas.js';
import { seMueve } from '../base/unir.js';
import { crearCabeza } from './cabeza.js';
import { COLOR_PERSONAJE as TONO } from './colores.js';
import { crearBrazo, crearPierna } from './extremidades.js';
import { crearNotasMusicales } from './notas.js';
import { crearSudadera } from './sudadera.js';

export function crearPersonaje(cuarto) {
  const grupo = hacerPulsable(crearGrupo(cuarto, [1.1, 0, -1.75]), 'personaje');

  const caderas = seMueve(crearGrupo(grupo));
  bulto(caderas, { medidas: [1.02, 0.52, 0.76], color: TONO.pantalon, en: [0, 0.02, 0] });

  const cuerpo = seMueve(crearGrupo(caderas));
  crearSudadera(cuerpo);
  const { cabeza, ojos } = crearCabeza(cuerpo);
  const brazoIzquierdo = crearBrazo(cuerpo, -0.5);
  const brazoDerecho = crearBrazo(cuerpo, 0.5);

  return {
    grupo,
    caderas,
    cuerpo,
    cabeza,
    ojos,
    brazoIzquierdo,
    brazoDerecho,
    piernaIzquierda: crearPierna(caderas, -0.33, { ensenaZapatilla: true }),
    piernaDerecha: crearPierna(caderas, 0.33),
    taza: seMueve(crearTaza(brazoDerecho.abajo)),
    mando: crearMando(cuerpo),
    notas: crearNotasMusicales(grupo),
  };
}

const crearTaza = (antebrazo) =>
  cilindro(antebrazo, { radio: [0.16, 0.14], alto: 0.32, color: COLOR.crema, en: [0, -0.52, -0.17] });

function crearMando(cuerpo) {
  const mando = seMueve(crearGrupo(cuerpo, [0, 0.5, -0.86]));
  caja(mando, { medidas: [0.6, 0.14, 0.34], color: COLOR.crema, redondeo: 0.06 });
  for (const x of [-0.17, 0.17]) {
    cilindro(mando, { radio: 0.05, alto: 0.07, color: COLOR.oscuro, en: [x, 0.09, 0] });
  }
  return mando;
}
