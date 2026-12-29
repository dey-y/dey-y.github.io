/* Punto de partida del cuarto en 3D: lo construye, une sus partes y lo pone en marcha. */
import { luz } from '../web/luz.js';
import { buscar, raiz, sinMovimiento } from '../web/pagina.js';
import { cargarEva } from './balda/cargar_eva.js';
import { crearEscena } from './base/escena.js';
import { construirCuarto } from './construir.js';
import { dibujarCielo } from './dibujos/cielo.js';
import { dibujarCodigo } from './dibujos/codigo.js';
import { dibujarTele } from './dibujos/tele.js';
import { crearAnimacion } from './movimiento/animacion.js';
import { crearVigilante } from './movimiento/calidad.js';
import { crearCamara } from './movimiento/camara.js';
import { activarControles } from './movimiento/controles.js';
import { crearCopiaMonitor } from './movimiento/copia_monitor.js';
import { crearEtiquetas } from './movimiento/etiquetas.js';
import { crearFotografo } from './movimiento/fotos_balda.js';
import { crearRecorrido } from './movimiento/recorrido.js';
import { crearRutina } from './movimiento/rutina.js';
import { crearTransicionMonitor } from './movimiento/transicion_monitor.js';

const SALTO_MAXIMO = 0.05; // segundos por fotograma; evita tirones al volver a la pestaña

export async function montarCuarto() {
  const contenedor = buscar('#cuarto');
  const escena = crearEscena(contenedor);
  raiz.classList.add('con-3d');
  activarTransiciones();

  // la letra hace falta para dibujar los lomos de los mangas
  const [modeloEva] = await Promise.all([cargarEva(), document.fonts.ready]);
  const objetos = construirCuarto(escena.cuarto, modeloEva);
  const { balda, cable, cristal, cuadro, escritorio, lampara, mandoDelSuelo } = objetos;
  const { personaje, rack, silla, tele } = objetos;

  const ventana = { ancho: contenedor.clientWidth, alto: contenedor.clientHeight };
  const giro = { actual: 0, meta: 0 };
  let tiempo = 3;

  const rutina = crearRutina();
  const animacion = crearAnimacion({
    personaje,
    silla,
    mandoDelSuelo,
    tazaDeLaMesa: escritorio.taza,
  });
  const camara = crearCamara(escena.camara, ventana);
  const { pantalla, paginaWeb } = escritorio.monitor;
  const transicion = crearTransicionMonitor({ camara, paginaWeb, estorban: [personaje.grupo, silla] });
  const etiquetas = crearEtiquetas({
    camara: escena.camara,
    ventana,
    anclas: [
      { destino: '#proyectos', grupo: escritorio.grupo, en: [1.95, 1.55, 1] },
      { destino: '#sobre-mi', grupo: tele.grupo, en: [0.7, 0.55, 0] },
      { destino: '#balda', grupo: balda.grupo, en: [-0.3, 7.15, -0.6] },
    ],
    objetos: [escritorio.grupo, rack.grupo, tele.grupo, mandoDelSuelo, cuadro, lampara.grupo, balda.grupo],
  });
  const recorrido = crearRecorrido({
    ventana,
    rutina,
    animacion,
    camara,
    transicion,
    copiaMonitor: crearCopiaMonitor(paginaWeb, ventana),
    hacerFotos: crearFotografo(escena, ventana),
    pintar,
  });

  /** Dibuja un fotograma con el estado actual. */
  function pintar() {
    const { reloj, segundosTrabajando, segundosJugando } = animacion.tiempos;
    escena.cuarto.rotation.y = giro.actual;
    camara.colocar();
    dibujarCielo(cristal, tiempo, luz.esDeNoche);
    dibujarCodigo(pantalla, segundosTrabajando);
    dibujarTele(tele.pantalla, {
      reloj,
      segundosJugando,
      estaJugando: rutina.actividad() === 'jugar',
    });
    cable.animar(tiempo);
    rack.animar(tiempo);
    escena.dibujar();
    etiquetas.colocar();
  }

  /** Hace avanzar todo lo que se mueve. */
  function avanzar(segundos) {
    tiempo += segundos;
    rutina.avanzar(segundos, recorrido.actividadPedida());
    animacion.avanzar(segundos, rutina);
    recorrido.avanzar(segundos);
    transicion.avanzar(segundos);
    if (recorrido.abierta()) giro.meta = 0;
    giro.actual += (giro.meta - giro.actual) * Math.min(1, segundos * 8);
    etiquetas.avanzar(segundos, { levantar: !recorrido.abierta() });
  }

  function ajustarTamano() {
    ventana.ancho = contenedor.clientWidth;
    ventana.alto = contenedor.clientHeight;
    escena.dibujante.setSize(ventana.ancho, ventana.alto, false);
    pintar();
    recorrido.recolocar();
  }

  /** Al pulsar el personaje, pasa a lo siguiente que tenga que hacer. */
  function animarUnPaso() {
    rutina.siguiente();
    if (!sinMovimiento) return;
    if (rutina.actividad() === 'irAlPuf') rutina.siguiente(); // sin animaciones no se le ve caminar
    animacion.avanzar(0, rutina, { deGolpe: true });
    pintar();
  }

  luz.alCambiar = () => {
    escena.ponerLuz(luz.esDeNoche);
    lampara.encender(!luz.esDeNoche);
    if (sinMovimiento) pintar();
  };

  animacion.avanzar(0, rutina, { deGolpe: true });
  camara.colocar();
  await escena.prepararPorPartes();
  ajustarTamano();
  new ResizeObserver(ajustarTamano).observe(contenedor);
  activarControles({ escena, etiquetas, giro, balda, recorrido, animarUnPaso, pintar });

  const direccion = location.hash.slice(1);
  if (recorrido.esSeccion(direccion)) recorrido.ir(direccion, { guardarEnHistorial: false });
  if (!sinMovimiento) {
    const vigilar = crearVigilante({ dibujante: escena.dibujante, alBajar: ajustarTamano });
    ponerEnMarcha({ avanzar, pintar, vigilar });
  }
}

/** Espera dos fotogramas para que nada se anime al cargar la página. */
function activarTransiciones() {
  requestAnimationFrame(() => requestAnimationFrame(() => raiz.classList.add('listo')));
}

function ponerEnMarcha({ avanzar, pintar, vigilar }) {
  let anterior = 0;
  requestAnimationFrame(function fotograma(ahora) {
    requestAnimationFrame(fotograma);
    if (document.hidden) return;
    const duracion = ahora - anterior;
    anterior = ahora;
    avanzar(Math.min(SALTO_MAXIMO, duracion / 1000));
    pintar();
    vigilar(duracion);
  });
}
