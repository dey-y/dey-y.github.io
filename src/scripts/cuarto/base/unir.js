/*
  Junta las piezas sueltas para que la tarjeta gráfica trabaje mucho menos.

  El cuarto se construye con cientos de piezas pequeñas, y dibujarlas una a una es lento en un móvil.
  Aquí se funden en pocas mallas grandes; el color de cada pieza pasa a sus vértices, así que se ve igual.
  Solo se juntan las que se mueven a la vez: lo que se anima por separado se marca con seMueve().
*/
import * as THREE from 'three';

/** Marca un grupo o una pieza que se mueve, se esconde o cambia de color por su cuenta. */
export function seMueve(objeto) {
  objeto.userData.seMueve = true;
  return objeto;
}

export function unirPiezas(cuarto) {
  cuarto.updateMatrixWorld(true);
  const conjuntos = new Map(); // mallas que pueden acabar siendo una sola

  cuarto.traverse((objeto) => {
    if (!objeto.isMesh || objeto.userData.seMueve || !sePuedeUnir(objeto.material)) return;
    const dueno = buscarDueno(objeto, cuarto);
    const clave = `${dueno.id} ${objeto.castShadow} ${acabado(objeto.material)}`;
    if (!conjuntos.has(clave)) conjuntos.set(clave, { dueno, mallas: [] });
    conjuntos.get(clave).mallas.push(objeto);
  });

  for (const { dueno, mallas } of conjuntos.values()) {
    if (mallas.length > 1) dueno.add(fundir(mallas, dueno));
  }
}

/** Los dibujos, los cristales y lo que brilla se quedan como están. */
function sePuedeUnir(material) {
  if (Array.isArray(material)) return false;
  const brilla = material.emissive?.getHex() > 0;
  return !material.map && !material.transparent && !material.vertexColors && !brilla;
}

/** Dos materiales con el mismo acabado solo se diferencian en el color. */
function acabado({ type, side, flatShading, specular, shininess }) {
  return [type, side, flatShading, specular?.getHex(), shininess].join(' ');
}

/** El grupo más cercano que se mueve o que se puede pulsar. */
function buscarDueno(malla, cuarto) {
  let objeto = malla.parent;
  while (objeto !== cuarto) {
    const marcas = objeto.userData;
    if (marcas.seMueve || marcas.destino || marcas.figura >= 0) break;
    objeto = objeto.parent;
  }
  return objeto;
}

function fundir(mallas, dueno) {
  const contar = (cuantos) => mallas.reduce((total, { geometry }) => total + cuantos(geometry), 0);
  const vertices = contar((geometria) => geometria.attributes.position.count);
  const posicion = new Float32Array(vertices * 3);
  const normal = new Float32Array(vertices * 3);
  const color = new Float32Array(vertices * 3);
  const triangulos = new Uint32Array(
    contar((geometria) => (geometria.index ?? geometria.attributes.position).count),
  );
  const haciaElDueno = dueno.matrixWorld.clone().invert();
  let vertice = 0;
  let esquina = 0;

  for (const malla of mallas) {
    const { material } = malla;
    const geometria = malla.geometry.clone();
    geometria.applyMatrix4(haciaElDueno.clone().multiply(malla.matrixWorld));
    const cantidad = geometria.attributes.position.count;
    posicion.set(geometria.attributes.position.array, vertice * 3);
    normal.set(geometria.attributes.normal.array, vertice * 3);
    for (let i = 0; i < cantidad; i++) material.color.toArray(color, (vertice + i) * 3);

    const indices = geometria.index?.array;
    const esquinas = indices?.length ?? cantidad;
    for (let i = 0; i < esquinas; i++) triangulos[esquina + i] = vertice + (indices ? indices[i] : i);
    vertice += cantidad;
    esquina += esquinas;
    malla.parent.remove(malla);
  }

  const unida = new THREE.BufferGeometry();
  unida.setAttribute('position', new THREE.BufferAttribute(posicion, 3));
  unida.setAttribute('normal', new THREE.BufferAttribute(normal, 3));
  unida.setAttribute('color', new THREE.BufferAttribute(color, 3));
  unida.setIndex(new THREE.BufferAttribute(triangulos, 1));

  const material = mallas[0].material.clone();
  material.color.set(0xffffff);
  material.vertexColors = true;
  const resultado = new THREE.Mesh(unida, material);
  resultado.castShadow = mallas[0].castShadow;
  resultado.receiveShadow = true;
  return resultado;
}
