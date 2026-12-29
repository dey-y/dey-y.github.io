/* Mueve el personaje: pasa de una postura a otra con suavidad y añade los gestos de cada actividad. */
import { curvaPor } from '../base/piezas.js';
import { POSTURAS } from './posturas.js';

const DEL_PC_AL_PUF = [
  [1.1, 0, -1.75],
  [-0.4, 0, -1.2],
  [-1.95, 0, 0.5],
  [-1.5, 0, 2.1],
];
const { sin, cos, abs, max, min } = Math;

export function crearAnimacion({ personaje, silla, tazaDeLaMesa, mandoDelSuelo }) {
  const caminos = {
    irAlPuf: curvaPor(DEL_PC_AL_PUF),
    volverAlPc: curvaPor([...DEL_PC_AL_PUF].reverse()),
  };
  const postura = { ...POSTURAS.trabajar };
  const tiempos = { reloj: 0, segundosTrabajando: 3, segundosJugando: 3 };

  function avanzar(segundos, rutina, { deGolpe = false } = {}) {
    const actividad = rutina.actividad();
    const camino = caminos[actividad];
    tiempos.reloj += segundos;
    if (actividad === 'trabajar') tiempos.segundosTrabajando += segundos;
    if (actividad === 'jugar') tiempos.segundosJugando += segundos;

    const meta = { ...POSTURAS[camino ? 'caminar' : actividad] };
    const paso = camino ? seguirCamino(meta, camino, rutina.progreso()) : 0;
    if (actividad === 'cafe') beber(meta, tiempos.reloj);

    acercar(postura, meta, { segundos, deGolpe, caminando: Boolean(camino) });
    colocar(actividad, paso);
  }

  function colocar(actividad, paso) {
    const { reloj } = tiempos;
    const trabaja = actividad === 'trabajar' ? 1 : 0;
    const juega = actividad === 'jugar' ? 1 : 0;
    const zancada = reloj * 8.5;

    personaje.grupo.position.set(postura.x, 0, postura.z);
    personaje.grupo.rotation.y = postura.direccion;
    personaje.caderas.position.y = postura.altura + abs(cos(zancada)) * 0.07 * paso;
    personaje.cuerpo.rotation.x = postura.inclinacion;
    personaje.cuerpo.scale.y = 1 + sin(reloj * 2) * 0.008; // respira
    personaje.ojos.scale.y = reloj % 3.7 < 0.12 ? 0.12 : 1; // parpadea

    moverCabeza({ trabaja, juega });
    moverBrazos({ trabaja, balanceo: sin(zancada) * paso });
    moverPiernas({ zancada, paso });
    moverNotas();

    const bebe = actividad === 'cafe';
    personaje.taza.visible = bebe;
    tazaDeLaMesa.visible = !bebe;
    // la taza se mantiene recta y solo se inclina al beber
    const brazoLevantado = postura.hombroDer + postura.codoDer + postura.inclinacion;
    personaje.taza.rotation.x = -brazoLevantado + max(0, postura.hombroDer - 1) * 1.1;

    const tieneElMando = juega === 1 && postura.altura < 1.45;
    personaje.mando.visible = tieneElMando;
    mandoDelSuelo.visible = !tieneElMando;
    personaje.mando.rotation.set(0.35, 0, juega * sin(reloj * 2.6) * 0.12);

    silla.position.z = postura.sillaZ;
    silla.rotation.y = postura.sillaGiro;
  }

  function moverCabeza({ trabaja, juega }) {
    const { reloj } = tiempos;
    const ritmo = abs(sin(reloj * 3.4));
    const mirarAlrededor = sin(reloj * 0.6) * (trabaja ? 0.12 : 0.1);
    const mirarAlVisitante = juega * min(1, max(0, sin(reloj * 0.95) - 0.6) * 5) * 1.15;
    personaje.cabeza.rotation.set(
      postura.cabeza - ritmo * 0.05,
      mirarAlrededor + mirarAlVisitante,
      juega * sin(reloj * 2.1) * 0.07,
    );
  }

  function moverBrazos({ trabaja, balanceo }) {
    const { reloj } = tiempos;
    const { brazoIzquierdo, brazoDerecho } = personaje;
    brazoIzquierdo.arriba.rotation.set(postura.hombroIzq - balanceo * 0.55, -postura.aberturaIzq, 0);
    brazoDerecho.arriba.rotation.set(postura.hombroDer + balanceo * 0.55, postura.aberturaDer, 0);
    // al trabajar, las manos teclean
    brazoIzquierdo.abajo.rotation.x = postura.codoIzq + trabaja * sin(reloj * 17) * 0.07;
    brazoDerecho.abajo.rotation.x = postura.codoDer + trabaja * sin(reloj * 14 + 1) * 0.07;
  }

  function moverPiernas({ zancada, paso }) {
    const { piernaIzquierda, piernaDerecha } = personaje;
    const balanceo = sin(zancada) * paso;
    const alCompas = paso ? 0 : sin(tiempos.reloj * 3.4) * 0.12;
    piernaIzquierda.arriba.rotation.x = postura.cadera + balanceo * 0.6;
    piernaDerecha.arriba.rotation.x = postura.cadera - balanceo * 0.6;
    piernaIzquierda.abajo.rotation.x = postura.rodilla + alCompas - max(0, -cos(zancada)) * 0.75 * paso;
    piernaDerecha.abajo.rotation.x = postura.rodilla - alCompas - max(0, cos(zancada)) * 0.75 * paso;
  }

  function moverNotas() {
    personaje.notas.forEach((nota, i) => {
      const vuelo = (tiempos.reloj * 0.32 + i / 3) % 1;
      const lado = i % 2 ? 1 : -1;
      nota.position.set(
        lado * (0.95 + vuelo * 0.35) + sin(vuelo * 9 + i) * 0.1,
        postura.altura + 1.7 + vuelo * 1.15,
        0,
      );
      nota.scale.setScalar(0.42 * min(1, vuelo * 5));
      nota.material.opacity = min(1, (1 - vuelo) * 2.5);
    });
  }

  /** Si ya está sentado en su sitio, no a medio camino. */
  function haLlegadoA(actividad) {
    const meta = POSTURAS[actividad];
    const distancia = Math.hypot(postura.x - meta.x, postura.z - meta.z);
    return distancia < 0.12 && abs(postura.altura - meta.altura) < 0.08;
  }

  return { tiempos, avanzar, haLlegadoA };
}

/** Coloca la meta en el camino y devuelve la fuerza del paso: arranca y frena poco a poco. */
function seguirCamino(meta, camino, progreso) {
  const punto = camino.getPoint(min(1, progreso));
  const rumbo = camino.getTangent(min(1, progreso));
  meta.x = punto.x;
  meta.z = punto.z;
  meta.direccion = Math.atan2(-rumbo.x, -rumbo.z);
  return min(1, progreso * 7, (1 - progreso) * 7);
}

/** De vez en cuando se lleva la taza a la boca. */
function beber(meta, reloj) {
  const sorbo = max(0, sin(reloj * 1.25)) ** 0.6;
  meta.hombroDer += sorbo * 0.7;
  meta.codoDer += sorbo * 0.12;
  meta.aberturaDer += sorbo * 0.62;
  meta.cabeza += sorbo * 0.1;
}

/** Acerca cada valor de la postura a su meta, un poco en cada fotograma. */
function acercar(postura, meta, { segundos, deGolpe, caminando }) {
  for (const parte in meta) {
    const destino = parte === 'direccion' ? girarPorLoCorto(postura[parte], meta[parte]) : meta[parte];
    const velocidad = caminando && (parte === 'x' || parte === 'z') ? 14 : 6;
    postura[parte] += (destino - postura[parte]) * (deGolpe ? 1 : min(1, segundos * velocidad));
  }
}

const girarPorLoCorto = (desde, hasta) => desde + Math.atan2(sin(hasta - desde), cos(hasta - desde));
