/*
  Vigila si el cuarto va fluido. En un equipo justo de fuerza baja la nitidez, escalón a escalón,
  hasta que se mueva bien.
*/
const NITIDECES = [2, 1.5, 1]; // puntos dibujados por cada punto de la web
const FOTOGRAMAS_POR_MEDIDA = 40;
const LENTO = 30; // milisegundos por fotograma; más es que va a tirones
const PAUSA = 700; // un hueco así de largo es que la pestaña estaba parada

export function crearVigilante({ dibujante, alBajar }) {
  let suma = 0;
  let contados = -10; // los primeros son lentos en cualquier equipo

  /** Se llama en cada fotograma con lo que ha tardado, en milisegundos. */
  return function vigilar(duracion) {
    if (duracion > PAUSA) return;
    contados++;
    if (contados > 0) suma += duracion;
    if (contados < FOTOGRAMAS_POR_MEDIDA) return;

    const vaLento = suma / contados > LENTO;
    suma = contados = 0;
    const menor = NITIDECES.find((nitidez) => nitidez < dibujante.getPixelRatio());
    if (!vaLento || !menor) return;
    dibujante.setPixelRatio(menor);
    alBajar();
  };
}
