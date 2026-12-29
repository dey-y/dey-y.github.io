/*
  Marca un objeto como pulsable.
    - destino: dirección de la web ('#proyectos'), 'luz' o 'personaje'
    - figura:  número de la figura, para los objetos de la balda
*/
export function hacerPulsable(grupo, destino) {
  grupo.userData.destino = destino;
  return grupo;
}

export function marcarFigura(grupo, numero) {
  grupo.userData.figura = numero;
  return grupo;
}

/** Busca, desde la pieza tocada hacia arriba, a qué objeto pulsable pertenece. */
export function buscarPulsable(pieza) {
  let figura = -1;
  for (let objeto = pieza; objeto; objeto = objeto.parent) {
    if (objeto.userData.destino) return { grupo: objeto, destino: objeto.userData.destino, figura };
    if (objeto.userData.figura >= 0) figura = objeto.userData.figura;
  }
  return null;
}
