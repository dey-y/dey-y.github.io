/* Qué hace el personaje en cada momento: trabaja, toma café, va al puf, juega y vuelve. */
const SEGUNDOS_CAMINANDO = 3.6;
const RUTINA = [
  { actividad: 'trabajar', segundos: 9 },
  { actividad: 'cafe', segundos: 9 },
  { actividad: 'irAlPuf', segundos: SEGUNDOS_CAMINANDO },
  { actividad: 'jugar', segundos: 11 },
  { actividad: 'volverAlPc', segundos: SEGUNDOS_CAMINANDO },
];
const CAMINO_HACIA = { trabajar: 'volverAlPc', jugar: 'irAlPuf' };
const PRISA = 1.9; // cuánto acelera el paso cuando el visitante le espera

export function crearRutina() {
  let turno = 0;
  let quedan = RUTINA[0].segundos;

  const actividad = () => RUTINA[turno].actividad;
  const empezar = (nombre) => (turno = RUTINA.findIndex((paso) => paso.actividad === nombre));

  function siguiente() {
    turno = (turno + 1) % RUTINA.length;
    quedan = RUTINA[turno].segundos;
  }

  /** Si se pide una actividad, deja lo que hace, va para allá y se queda. */
  function avanzar(segundos, pedida) {
    if (pedida === 'trabajar' && actividad() === 'cafe') empezar('trabajar'); // ya está en la silla
    if (pedida === actividad()) return;

    if (pedida) {
      ponerEnCaminoHacia(pedida);
      quedan -= segundos * PRISA;
    } else {
      quedan -= segundos;
    }
    if (quedan <= 0) siguiente();
  }

  function ponerEnCaminoHacia(pedida) {
    const camino = CAMINO_HACIA[pedida];
    if (actividad() === camino) return;
    // si iba en sentido contrario, da la vuelta desde donde está
    const ibaAlReves = Object.values(CAMINO_HACIA).includes(actividad());
    quedan = ibaAlReves ? SEGUNDOS_CAMINANDO - quedan : SEGUNDOS_CAMINANDO;
    empezar(camino);
  }

  return {
    actividad,
    /** De 0 (acaba de empezar) a 1 (termina). */
    progreso: () => 1 - quedan / RUTINA[turno].segundos,
    avanzar,
    siguiente,
    empezar,
    seguirDurante: (segundos) => (quedan = segundos),
  };
}
