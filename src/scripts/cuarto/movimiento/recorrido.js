/*
  Lleva al visitante de una sección a otra:
    1. el personaje deja lo que hace y va a su sitio
    2. la cámara se acerca
    3. aparece la página
*/
import { FICHA_GENERAL, FICHAS } from '../balda/fichas.js';
import { bajarHastaProyecto } from '../../web/barra_proyectos.js';
import { buscar, raiz, sinMovimiento } from '../../web/pagina.js';
import { marcoProyectos, marcoSobreMi } from './encuadres.js';

/*
  actividad:    qué debe estar haciendo el personaje
  esperar:      si la cámara espera a que el personaje llegue
  visibleDesde: en qué momento del viaje de la cámara aparece la página (de 0 a 1)
*/
const SECCIONES = {
  proyectos: {
    pagina: buscar('#proyectos'),
    actividad: 'trabajar',
    esperar: true,
    aviso: 'Voy al PC…',
    visibleDesde: 0.999,
    calcularMarco: marcoProyectos,
  },
  'sobre-mi': {
    pagina: buscar('#sobre-mi'),
    actividad: 'jugar',
    aviso: 'Voy al puf…',
    visibleDesde: 0.35,
    calcularMarco: marcoSobreMi,
  },
  balda: { pagina: buscar('#balda'), visibleDesde: 0.5 },
};

export function crearRecorrido(partes) {
  const { ventana, rutina, animacion, camara, transicion, copiaMonitor, hacerFotos, pintar } = partes;
  let abierta = null; // sección abierta, o null si se ve el cuarto
  let detalle; // lo que va detrás de la barra: #proyectos/relay
  let figura = -1;
  let tieneElFoco = false;
  let focoAnterior = null;

  /** Abre una dirección como «proyectos/relay». Vacía, vuelve al cuarto. */
  function ir(direccion = '', { guardarEnHistorial = true } = {}) {
    const [nombre, resto] = direccion.split('/');
    const destino = SECCIONES[nombre] ? nombre : null;
    detalle = resto;
    prepararPagina(destino);
    if (destino === abierta) return;

    if (abierta === 'proyectos') copiaMonitor.actualizar();
    if (!abierta) focoAnterior = document.activeElement;
    const anterior = abierta;
    abierta = destino;
    tieneElFoco = false;
    if (destino === 'balda') escribirFicha(FICHAS[detalle] ? Number(detalle) : -1);

    actualizarPortada();

    if (destino) acercarse(destino);
    else alejarse(anterior);
    if (guardarEnHistorial) history.pushState(null, '', destino ? `#${direccion}` : '#inicio');
    if (sinMovimiento) colocarTodoDeGolpe();
    actualizarPaginas();
  }

  /** Esconde la portada, enseña el botón de volver y avisa de a dónde va el personaje. */
  function actualizarPortada() {
    raiz.classList.toggle('en-seccion', Boolean(abierta));
    buscar('#volver').hidden = !abierta;
    buscar('#aviso').textContent = SECCIONES[abierta]?.aviso ?? '';
  }

  function prepararPagina(destino) {
    colocarPagina(destino);
    if (destino === 'proyectos') bajarHastaProyecto(detalle);
    if (destino === 'sobre-mi') {
      hacerFotos();
      SECCIONES[destino].pagina.scrollTop = 0;
    }
  }

  /** Pone la página justo encima del monitor, o al lado del personaje. */
  function colocarPagina(nombre) {
    const { pagina, calcularMarco } = SECCIONES[nombre] ?? {};
    if (!calcularMarco) return;
    const { x, y, ancho, alto } = calcularMarco(ventana);
    Object.assign(pagina.style, {
      left: `${x}px`,
      top: `${y}px`,
      width: `${ancho}px`,
      height: `${alto}px`,
    });
  }

  function acercarse(destino) {
    if (!SECCIONES[destino].esperar) camara.mirarA(destino, figura);
    else if (camara.seccion()) camara.mirarA(null); // primero vuelve a verse el cuarto
  }

  function alejarse(anterior) {
    if (camara.seccion()) camara.mirarA(null);
    if (SECCIONES[anterior].actividad === rutina.actividad()) rutina.seguirDurante(6);
    focoAnterior?.focus?.({ preventScroll: true });
  }

  /** Para quien prefiere no ver animaciones. */
  function colocarTodoDeGolpe() {
    const actividad = SECCIONES[abierta]?.actividad;
    if (actividad) {
      rutina.empezar(actividad);
      camara.mirarA(abierta);
    }
    animacion.avanzar(0, rutina, { deGolpe: true });
    transicion.avanzar(1);
    pintar();
  }

  /** Enseña cada página cuando la cámara ya está lo bastante cerca. */
  function actualizarPaginas() {
    for (const nombre in SECCIONES) {
      const { pagina, visibleDesde } = SECCIONES[nombre];
      const seVe = abierta === nombre && camara.seccion() === nombre && camara.progreso() > visibleDesde;
      pagina.classList.toggle('visible', seVe);
      if (seVe && !tieneElFoco) darElFoco(nombre);
    }
  }

  function darElFoco(nombre) {
    tieneElFoco = true;
    if (nombre === 'proyectos' && detalle) bajarHastaProyecto(detalle);
    const enfocar = () => {
      if (abierta === nombre) SECCIONES[nombre].pagina.focus({ preventScroll: true });
    };
    setTimeout(enfocar, sinMovimiento ? 0 : 90);
  }

  function escribirFicha(numero) {
    figura = numero;
    const { titulo, texto, credito = '', sePuedeGirar } = FICHAS[figura] ?? FICHA_GENERAL;
    buscar('#ficha-titulo').textContent = titulo;
    buscar('#ficha-texto').textContent = texto + (sePuedeGirar ? ' Arrástrala para girarla.' : '');
    buscar('#ficha-credito').innerHTML = credito;
  }

  function elegirFigura(numero) {
    escribirFicha(numero);
    camara.mirarA('balda', numero);
    if (sinMovimiento) pintar();
  }

  /** Se llama en cada fotograma. */
  function avanzar(segundos) {
    const actividad = SECCIONES[abierta]?.actividad;
    const estaEnSuSitio = actividad === rutina.actividad() && animacion.haLlegadoA(actividad);
    if (abierta && camara.seccion() !== abierta && camara.haLlegado() && estaEnSuSitio) {
      if (abierta === 'proyectos') {
        bajarHastaProyecto(detalle); // la copia tiene que enseñar lo mismo que la página
        copiaMonitor.actualizar();
      }
      camara.mirarA(abierta);
      buscar('#aviso').textContent = '';
    }
    if (camara.avanzar(segundos)) actualizarPaginas();
  }

  return {
    ir,
    avanzar,
    elegirFigura,
    esSeccion: (direccion) => Boolean(SECCIONES[direccion.split('/')[0]]),
    abierta: () => abierta,
    figura: () => figura,
    actividadPedida: () => SECCIONES[abierta]?.actividad,
    recolocar() {
      colocarPagina(abierta);
      if (camara.seccion() === 'proyectos') copiaMonitor.actualizar();
    },
  };
}
