/* Lleva la cámara de un encuadre a otro. */
import { buscar, sinMovimiento } from '../../web/pagina.js';
import { encuadreBalda, encuadreCuarto, encuadreMonitor, encuadreSobreMi } from './encuadres.js';

export function crearCamara(camara3D, ventana) {
  const hueco = buscar('#hueco-cuarto');
  let seccion = null; // null es el cuarto entero
  let figura = -1;
  let progreso = 1; // de 0 a 1, cuánto lleva del viaje
  let salida = null; // encuadre desde el que empezó el viaje
  let actual = null;

  function calcularMeta() {
    if (seccion === 'proyectos') return encuadreMonitor(ventana);
    if (seccion === 'sobre-mi') return encuadreSobreMi(ventana);
    if (seccion === 'balda') return encuadreBalda(ventana, figura);
    return encuadreCuarto(ventana, hueco.getBoundingClientRect());
  }

  function mirarA(nuevaSeccion, nuevaFigura = -1) {
    seccion = nuevaSeccion;
    figura = nuevaFigura;
    const viaja = actual && !sinMovimiento;
    salida = viaja ? { ...actual } : null;
    progreso = viaja ? 0 : 1;
  }

  /** Devuelve true mientras está viajando. */
  function avanzar(segundos) {
    if (progreso >= 1) return false;
    const duracion = seccion === 'balda' || !seccion ? 1 : 1.35;
    progreso = Math.min(1, progreso + segundos / duracion);
    return true;
  }

  function colocar() {
    const meta = calcularMeta();
    const parte = suavizar(progreso);
    actual = {};
    for (const dato in meta) {
      actual[dato] = salida ? salida[dato] + (meta[dato] - salida[dato]) * parte : meta[dato];
    }
    aplicarEncuadre(camara3D, actual, ventana);
  }

  return {
    mirarA,
    avanzar,
    colocar,
    seccion: () => seccion,
    progreso: () => progreso,
    haLlegado: () => progreso >= 1,
  };
}

export function aplicarEncuadre(camara3D, encuadre, { ancho, alto }) {
  const { x, y, z, giro, elevacion, distancia, zoom, desvioX, desvioY } = encuadre;
  const alejar = Math.cos(elevacion) * distancia;
  camara3D.position.set(
    x + Math.sin(giro) * alejar,
    y + Math.sin(elevacion) * distancia,
    z + Math.cos(giro) * alejar,
  );
  camara3D.lookAt(x, y, z);

  const escala = Math.exp(zoom);
  const medioAncho = ancho / 2 / escala;
  const medioAlto = alto / 2 / escala;
  camara3D.left = -medioAncho - desvioX;
  camara3D.right = medioAncho - desvioX;
  camara3D.top = medioAlto - desvioY;
  camara3D.bottom = -medioAlto - desvioY;
  camara3D.updateProjectionMatrix();
}

/** Empieza y termina despacio. */
const suavizar = (p) => (p < 0.5 ? 4 * p ** 3 : 1 - (2 - 2 * p) ** 3 / 2);
