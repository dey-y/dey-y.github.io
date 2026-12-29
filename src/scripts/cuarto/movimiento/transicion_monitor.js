/*
  Lo que pasa mientras la cámara se acerca al monitor:
    - el personaje y la silla se disuelven, porque tapan la pantalla
    - la página de proyectos aparece poco a poco en el monitor
*/
import { sinMovimiento } from '../../web/pagina.js';

export function crearTransicionMonitor({ camara, estorban, paginaWeb }) {
  const disuelto = { value: 0 }; // 0 se ve entero, 1 no se ve; lo lee la tarjeta gráfica
  estorban.forEach((grupo) => hacerDisolvible(grupo, disuelto));

  function hayQueDisolver() {
    const seccion = camara.seccion();
    if (seccion) return seccion !== 'sobre-mi' && camara.progreso() > 0.28;
    return disuelto.value > 0 && camara.progreso() < 0.5; // al volver, espera a alejarse
  }

  function hayQueEnsenarLaWeb() {
    const seccion = camara.seccion();
    const volviendo = !seccion && !camara.haLlegado() && paginaWeb.material.opacity > 0;
    return seccion === 'proyectos' || volviendo;
  }

  function avanzar(segundos) {
    disuelto.value = acercar(disuelto.value, hayQueDisolver(), segundos * 4);
    for (const grupo of estorban) grupo.visible = disuelto.value < 1;

    const { material, malla } = paginaWeb;
    material.opacity = acercar(material.opacity, hayQueEnsenarLaWeb(), segundos * 3.5);
    malla.visible = material.opacity > 0;
  }
  return { avanzar };
}

function acercar(valor, activar, cantidad) {
  if (sinMovimiento) return activar ? 1 : 0;
  return Math.min(1, Math.max(0, valor + (activar ? cantidad : -cantidad)));
}

/** Cambia los materiales del grupo por copias que descartan píxeles sueltos según se disuelven. */
function hacerDisolvible(grupo, disuelto) {
  const copias = new Map();
  grupo.traverse((objeto) => {
    if (!objeto.isMesh) return;
    if (!copias.has(objeto.material)) copias.set(objeto.material, copiaDisolvible(objeto.material, disuelto));
    objeto.material = copias.get(objeto.material);
  });
}

function copiaDisolvible(original, disuelto) {
  const PUNTO_DE_INSERCION = '#include <clipping_planes_fragment>';
  const RUIDO = 'fract(52.98 * fract(dot(floor(gl_FragCoord.xy), vec2(.0671, .00584))))';
  const copia = original.clone();
  copia.onBeforeCompile = (programa) => {
    programa.uniforms.disuelto = disuelto;
    programa.fragmentShader =
      'uniform float disuelto;\n' +
      programa.fragmentShader.replace(
        PUNTO_DE_INSERCION,
        `${PUNTO_DE_INSERCION}\nif (${RUIDO} < disuelto) discard;`,
      );
  };
  return copia;
}
