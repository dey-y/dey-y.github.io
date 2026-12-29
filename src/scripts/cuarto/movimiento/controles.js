/* Ratón, dedo y teclado: pulsar objetos, girar el cuarto y moverse por la balda. */
import * as THREE from 'three';
import { buscar, sinMovimiento } from '../../web/pagina.js';
import { FICHAS } from '../balda/fichas.js';
import { buscarPulsable } from '../base/interactivo.js';

const GIRO_MAXIMO = 0.6;
const PIXELES_DE_UN_CLIC = 6; // si se mueve más, es que está arrastrando

export function activarControles(partes) {
  const { escena, etiquetas, giro, balda, recorrido, animarUnPaso, pintar } = partes;
  const { lienzo, camara, cuarto } = escena;
  const rayo = new THREE.Raycaster();
  let arrastre = null;

  function objetoBajo(evento) {
    const marco = lienzo.getBoundingClientRect();
    const punto = {
      x: ((evento.clientX - marco.x) / marco.width) * 2 - 1,
      y: 1 - ((evento.clientY - marco.y) / marco.height) * 2,
    };
    rayo.setFromCamera(punto, camara);
    const [tocado] = rayo.intersectObjects(cuarto.children, true);
    return tocado ? buscarPulsable(tocado.object) : null;
  }

  function pulsar({ destino, figura }) {
    if (recorrido.abierta()) {
      if (destino === '#balda' && figura >= 0) recorrido.elegirFigura(figura);
    } else if (destino === 'luz') {
      buscar('#luz').click();
    } else if (destino === 'personaje') {
      animarUnPaso();
    } else {
      recorrido.ir(destino.slice(1));
      if (destino === '#balda' && figura >= 0) recorrido.elegirFigura(figura);
    }
  }

  lienzo.addEventListener('pointerdown', (evento) => {
    const abierta = recorrido.abierta();
    if (abierta && abierta !== 'balda') return;
    const seGira = abierta && FICHAS[recorrido.figura()]?.sePuedeGirar;
    const figura = seGira ? balda.figuras[recorrido.figura()] : null;
    arrastre = {
      x: evento.clientX,
      y: evento.clientY,
      distancia: 0,
      giroDelCuarto: giro.meta,
      figura,
      giroDeLaFigura: figura?.rotation.y,
    };
    lienzo.setPointerCapture(evento.pointerId);
  });

  lienzo.addEventListener('pointermove', (evento) => {
    if (arrastre) return arrastrar(evento);
    const objeto = objetoBajo(evento);
    etiquetas.resaltar(objeto?.destino);
    lienzo.style.cursor = objeto ? 'pointer' : 'grab';
  });

  function arrastrar(evento) {
    const recorridoX = evento.clientX - arrastre.x;
    const recorridoY = evento.clientY - arrastre.y;
    arrastre.distancia = Math.max(arrastre.distancia, Math.hypot(recorridoX, recorridoY));

    if (arrastre.figura) {
      arrastre.figura.rotation.y = arrastre.giroDeLaFigura + recorridoX * 0.012;
    } else if (!recorrido.abierta()) {
      const nuevo = arrastre.giroDelCuarto + recorridoX * 0.005;
      giro.meta = Math.min(GIRO_MAXIMO, Math.max(-GIRO_MAXIMO, nuevo));
    }
    if (sinMovimiento) {
      giro.actual = giro.meta;
      pintar();
    }
  }

  lienzo.addEventListener('pointerup', (evento) => {
    const eraUnClic = arrastre && arrastre.distancia < PIXELES_DE_UN_CLIC;
    arrastre = null;
    const objeto = eraUnClic && objetoBajo(evento);
    if (objeto) pulsar(objeto);
  });
  lienzo.addEventListener('pointercancel', () => (arrastre = null));
  lienzo.addEventListener('pointerleave', () => {
    if (!arrastre) etiquetas.resaltar(null);
  });

  activarEnlaces(recorrido);
  activarBalda(recorrido);
}

/** Los enlaces de la web a una sección mueven la cámara en vez de saltar. */
function activarEnlaces(recorrido) {
  document.addEventListener('click', (evento) => {
    const enlace = evento.target.closest('a[href^="#"]');
    if (!enlace) return;
    evento.preventDefault();
    recorrido.ir(enlace.hash.slice(1));
  });
  buscar('#volver').addEventListener('click', () => recorrido.ir());
  addEventListener('popstate', () => {
    recorrido.ir(location.hash.slice(1), { guardarEnHistorial: false });
  });
}

function activarBalda(recorrido) {
  const TOTAL = FICHAS.length;
  const anterior = () => {
    const actual = recorrido.figura();
    recorrido.elegirFigura(actual <= 0 ? TOTAL - 1 : actual - 1);
  };
  const siguiente = () => recorrido.elegirFigura((recorrido.figura() + 1) % TOTAL);

  buscar('#figura-anterior').addEventListener('click', anterior);
  buscar('#figura-siguiente').addEventListener('click', siguiente);

  addEventListener('keydown', (evento) => {
    const enLaBalda = recorrido.abierta() === 'balda';
    if (evento.key === 'Escape' && recorrido.abierta()) {
      if (enLaBalda && recorrido.figura() >= 0) recorrido.elegirFigura(-1);
      else recorrido.ir();
    }
    if (!enLaBalda || evento.target.tagName === 'BUTTON') return;
    if (evento.key === 'ArrowRight') siguiente();
    if (evento.key === 'ArrowLeft') anterior();
  });
}
