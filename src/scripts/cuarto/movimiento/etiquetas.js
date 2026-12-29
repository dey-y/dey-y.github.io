/* Los carteles que flotan sobre el cuarto y el resalte de los objetos al pasar por encima. */
import * as THREE from 'three';

const SUBIDA = 0.22; // cuánto se levanta un objeto resaltado
const MARGEN = 8;

/**
 * anclas:  en qué punto de cada objeto va su cartel → [{ grupo, en, destino }]
 * objetos: los que se levantan al pasar por encima
 */
export function crearEtiquetas({ camara, ventana, anclas, objetos }) {
  const levantables = objetos.map((grupo) => ({ grupo, suelo: grupo.position.y, altura: 0 }));
  const carteles = anclas.map((ancla) => ({
    ...ancla,
    elemento: document.querySelector(`.etiqueta[href="${ancla.destino}"]`),
  }));
  const punto = new THREE.Vector3();
  let resaltado = null;

  function resaltar(destino) {
    resaltado = destino;
    const seccion = destino?.split('/')[0];
    for (const { elemento } of carteles) {
      elemento.classList.toggle('resaltada', elemento.hash === seccion);
    }
  }

  function avanzar(segundos, { levantar }) {
    for (const objeto of levantables) {
      const meta = objeto.grupo.userData.destino === resaltado ? 1 : 0;
      objeto.altura += (meta - objeto.altura) * Math.min(1, segundos * 12);
      objeto.grupo.position.y = objeto.suelo + (levantar ? objeto.altura * SUBIDA : 0);
    }
  }

  /** Pone cada cartel encima de su objeto, sin que se salga por los lados. */
  function colocar() {
    for (const { grupo, en, elemento } of carteles) {
      punto
        .set(...en)
        .applyMatrix4(grupo.matrixWorld)
        .project(camara);
      const borde = elemento.offsetWidth / 2 + MARGEN;
      const x = ((punto.x + 1) / 2) * ventana.ancho;
      const y = ((1 - punto.y) / 2) * ventana.alto;
      const dentro = Math.min(ventana.ancho - borde, Math.max(borde, x));
      elemento.style.transform = `translate(${dentro}px, ${y}px) translate(-50%, -50%)`;
    }
  }

  for (const { elemento } of carteles) {
    for (const evento of ['pointerenter', 'focus']) {
      elemento.addEventListener(evento, () => resaltar(elemento.hash));
    }
    for (const evento of ['pointerleave', 'blur']) elemento.addEventListener(evento, () => resaltar(null));
  }
  return { resaltar, avanzar, colocar };
}
