/* Piezas más finas que las del cuarto, para modelar figuras pequeñas. */
import * as THREE from 'three';
import { pieza } from '../base/piezas.js';

/** Plástico con reflejo. brillo: de 0 a 1; pulido: cuanto más alto, reflejo más pequeño. */
export const plastico = (color, brillo = 0.35, pulido = 45) =>
  new THREE.MeshPhongMaterial({
    color,
    specular: new THREE.Color(brillo, brillo, brillo),
    shininess: pulido,
  });

/** Punto intermedio entre dos puntos: 0 es el primero y 1 el segundo. */
export const entre = (a, b, parte) => a.map((valor, eje) => valor + (b[eje] - valor) * parte);

/**
 * Da grosor a un contorno plano.
 *   puntos: el contorno, como lista de [x, y]
 *   afinar: función (x, y) que devuelve cuánto se estrecha el grosor en ese punto
 */
export function recorte(grupo, { puntos, grosor, bisel = 0.007, afinar, ...resto }) {
  const contorno = new THREE.Shape();
  puntos.forEach(([x, y], i) => (i ? contorno.lineTo(x, y) : contorno.moveTo(x, y)));
  const geometria = new THREE.ExtrudeGeometry(contorno, {
    depth: Math.max(0.001, grosor - 2 * bisel),
    bevelSize: bisel,
    bevelThickness: bisel,
    bevelSegments: 2,
  });
  geometria.translate(0, 0, -(grosor / 2 - bisel));

  if (afinar) {
    const vertices = geometria.attributes.position;
    for (let i = 0; i < vertices.count; i++) {
      vertices.setZ(i, vertices.getZ(i) * afinar(vertices.getX(i), vertices.getY(i)));
    }
    geometria.computeVertexNormals();
  }
  return pieza(grupo, geometria, resto);
}

/** Igual que recorte, pero el contorno se dibuja de perfil: [hacia delante, altura]. */
export const recorteDePerfil = (grupo, { giroExtra = 0, ...opciones }) =>
  recorte(grupo, { ...opciones, giro: [0, -Math.PI / 2 + giroExtra, 0] });

/**
 * Pieza redonda entre dos puntos, como un brazo o una pierna.
 *   perfil:   lista de [parte del recorrido, radio]
 *   aplastar: cuánto se estrecha a lo ancho y a lo hondo
 */
export function torneado(grupo, { desde, hasta, perfil, color, aplastar = [1, 1] }) {
  const inicio = new THREE.Vector3(...desde);
  const direccion = new THREE.Vector3(...hasta).sub(inicio);
  const largo = direccion.length();

  const curva = new THREE.CatmullRomCurve3(
    perfil.map(([parte, radio]) => new THREE.Vector3(radio, parte * largo, 0)),
  );
  const silueta = curva.getPoints(26).map(({ x, y }) => new THREE.Vector2(Math.max(0, x), y));
  // tapas de los dos extremos
  silueta.unshift(new THREE.Vector2(0, silueta[0].y));
  silueta.push(new THREE.Vector2(0, silueta[silueta.length - 1].y));

  color.side = THREE.DoubleSide;
  const malla = pieza(grupo, new THREE.LatheGeometry(silueta, 28), { color, en: desde });
  malla.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), direccion.normalize());
  malla.scale.set(aplastar[0], 1, aplastar[1]);
  return malla;
}

/**
 * Une en una sola pieza todas las que comparten material.
 * Se ve igual, pero la tarjeta gráfica trabaja mucho menos.
 */
export function unirPiezas(grupo) {
  grupo.updateMatrixWorld(true);
  const haciaElGrupo = grupo.matrixWorld.clone().invert();
  const porMaterial = new Map();

  grupo.traverse((objeto) => {
    if (!objeto.isMesh) return;
    const { geometry, material, matrixWorld } = objeto;
    const copia = geometry.index ? geometry.toNonIndexed() : geometry.clone();
    copia.applyMatrix4(haciaElGrupo.clone().multiply(matrixWorld));
    geometry.dispose();
    if (!porMaterial.has(material)) porMaterial.set(material, []);
    porMaterial.get(material).push(copia);
  });

  grupo.clear();
  for (const [material, geometrias] of porMaterial) {
    const unida = new THREE.BufferGeometry();
    unida.setAttribute('position', juntar(geometrias, 'position'));
    unida.setAttribute('normal', juntar(geometrias, 'normal'));
    pieza(grupo, unida, { color: material });
  }
}

function juntar(geometrias, atributo) {
  const listas = geometrias.map((geometria) => geometria.attributes[atributo].array);
  const total = new Float32Array(listas.reduce((suma, lista) => suma + lista.length, 0));
  let inicio = 0;
  for (const lista of listas) {
    total.set(lista, inicio);
    inicio += lista.length;
  }
  return new THREE.BufferAttribute(total, 3);
}
