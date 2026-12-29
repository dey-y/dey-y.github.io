/*
  Dónde se pone la cámara en cada sección. Cada encuadre dice:
    x, y, z:             a qué punto del cuarto mira
    giro, elevacion:     desde qué lado y desde qué altura (en radianes)
    distancia:           a qué distancia está
    zoom:                logaritmo de los píxeles que ocupa una unidad del cuarto
                         (con el logaritmo, el zoom se ve a velocidad constante)
    desvioX, desvioY:    cuánto se aparta ese punto del centro de la ventana
*/
import { FICHA_GENERAL, FICHAS } from '../balda/fichas.js';
import { MEDIDAS_PANTALLA } from '../escritorio/monitor.js';

const ANCHO_MOVIL = 760;
const BARRA_SUPERIOR = 66; // hueco para el botón «Volver al cuarto»
const MARGEN = 16;

const esMovil = ({ ancho, alto }) => ancho <= ANCHO_MOVIL && alto >= ancho; // solo en vertical

export function encuadreCuarto(ventana, hueco) {
  const mediaAltura = Math.max(7.5, 7.75 / (hueco.width / hueco.height));
  const escala = hueco.height / 2 / mediaAltura;
  return {
    x: 0,
    y: 2,
    z: 0,
    giro: Math.PI / 4,
    elevacion: Math.atan2(14.5, Math.hypot(20, 20)),
    distancia: 32,
    zoom: Math.log(escala),
    desvioX: (hueco.left + hueco.width / 2 - ventana.ancho / 2) / escala,
    desvioY: (ventana.alto / 2 - hueco.top - hueco.height / 2) / escala + 0.15,
  };
}

export function encuadreBalda(ventana, figura) {
  const { centro, marco } = FICHAS[figura] ?? FICHA_GENERAL;
  const PANEL_DE_ABAJO = 150;
  const altoLibre = ventana.alto - BARRA_SUPERIOR - PANEL_DE_ABAJO;
  const escala = Math.min((ventana.ancho - 24) / marco[0], altoLibre / marco[1]);
  return {
    x: centro[0],
    y: centro[1],
    z: centro[2],
    giro: Math.PI / 2 - 0.1,
    elevacion: 0.1,
    distancia: 5,
    zoom: Math.log(escala),
    desvioX: 0,
    desvioY: (PANEL_DE_ABAJO - BARRA_SUPERIOR) / 2 / escala,
  };
}

/** Sitio que ocupa el personaje en «Sobre mí»: a la izquierda o, en el móvil, arriba. */
function zonaDelPersonaje(ventana) {
  return esMovil(ventana)
    ? { ancho: ventana.ancho, alto: ventana.alto * 0.36 }
    : { ancho: ventana.ancho * 0.38, alto: ventana.alto };
}

export function marcoSobreMi(ventana) {
  const zona = zonaDelPersonaje(ventana);
  return esMovil(ventana)
    ? { x: 0, y: zona.alto, ancho: ventana.ancho, alto: ventana.alto - zona.alto }
    : { x: zona.ancho, y: 0, ancho: ventana.ancho - zona.ancho, alto: ventana.alto };
}

export function encuadreSobreMi(ventana) {
  const movil = esMovil(ventana);
  const zona = zonaDelPersonaje(ventana);
  const escala = Math.min(zona.ancho / 3.7, zona.alto / (movil ? 4.25 : 4.6));
  const bajar = movil ? 0.12 : Math.max(0, ventana.alto / 2 / escala - 2.55);
  return {
    x: -0.3,
    y: 1.62,
    z: 2.1,
    giro: -0.5,
    elevacion: 0.2,
    distancia: 6,
    zoom: Math.log(escala),
    desvioX: (zona.ancho - ventana.ancho) / 2 / escala + (movil ? 0.75 : 0),
    desvioY: (ventana.alto - zona.alto) / 2 / escala - bajar,
  };
}

/** Tamaño y altura del monitor en la ventana. En el móvil la página llena la pantalla. */
function monitorEnLaVentana(ventana) {
  const [ancho, alto] = MEDIDAS_PANTALLA;
  if (esMovil(ventana)) {
    const altoLibre = ventana.alto - BARRA_SUPERIOR - MARGEN;
    return {
      escala: Math.max((ventana.ancho - 20) / ancho, altoLibre / alto),
      centroY: BARRA_SUPERIOR + altoLibre / 2,
    };
  }
  const altoVisible = ventana.alto < 700 ? 1.4 : 1.74; // el monitor entero y algo de mesa
  const escalaIdeal = Math.min((ventana.ancho * 0.94) / 2.05, ventana.alto / altoVisible);
  // si el monitor taparía el botón de volver, se baja un poco
  const tapaElBoton = ventana.ancho / 2 - 1.03 * escalaIdeal < 190;
  const cabecera = tapaElBoton ? 58 : 0;
  const altoLibre = ventana.alto - cabecera;
  const escala = Math.min(escalaIdeal, altoLibre / altoVisible);
  const subir = 1.03 - (1.7 - altoVisible / 2);
  return { escala, centroY: cabecera + altoLibre / 2 - subir * escala };
}

export function encuadreMonitor(ventana) {
  const { escala, centroY } = monitorEnLaVentana(ventana);
  return {
    x: 1.683,
    y: 3.13,
    z: -4.195,
    giro: 0.06,
    elevacion: 0,
    distancia: 2.2,
    zoom: Math.log(escala),
    desvioX: 0,
    desvioY: (ventana.alto / 2 - centroY) / escala,
  };
}

export function marcoProyectos(ventana) {
  const { centroY } = monitorEnLaVentana(ventana);
  const pantalla = pantallaEnPixeles(ventana);
  const ancho = esMovil(ventana) ? ventana.ancho - 20 : pantalla.ancho;
  const alto = esMovil(ventana) ? ventana.alto - BARRA_SUPERIOR - MARGEN : pantalla.alto;
  return { x: (ventana.ancho - ancho) / 2, y: centroY - alto / 2, ancho, alto };
}

export function pantallaEnPixeles(ventana) {
  const { escala } = monitorEnLaVentana(ventana);
  return { ancho: MEDIDAS_PANTALLA[0] * escala, alto: MEDIDAS_PANTALLA[1] * escala };
}
