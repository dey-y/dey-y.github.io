/*
  Descarga y descomprime el modelo del EVA-01 (src/assets/eva.bin).

  El archivo guarda, uno detrás de otro:
    1. la posición de cada vértice   (3 números de 16 bits)
    2. los triángulos                (3 vértices cada uno)
    3. hacia dónde mira cada vértice (2 números de 8 bits)
    4. el número de color de cada vértice
*/
import * as THREE from 'three';
import direccion from '../../../assets/eva.bin?url';

const VERTICES = 35758;
const INDICES = 120000;
const MEDIDAS = [0.3302528255505226, 1, 0.8710809665398405];

// prettier-ignore
const COLORES = [
  '#2c2a2e', '#664a96', '#41dd4c', '#2a292c', '#6a6ba6', '#333333', '#664a96',
  '#e7343a', '#6a6ba6', '#ffffe0', '#202020', '#664a96', '#000000', '#ad5011',
  '#c86b1c', '#4f4f4f', '#333333', '#664a96', '#1f1f1f', '#664a96', '#e79033',
];
const COLOR_VERDE = 2;
const COLOR_OJOS = 9;

export async function cargarEva() {
  const respuesta = await fetch(direccion);
  if (!respuesta.ok) throw new Error('No se ha podido cargar el modelo del EVA-01');
  return montarModelo(leerArchivo(await respuesta.arrayBuffer()));
}

function leerArchivo(datos) {
  let inicio = 0;
  const leer = (Tipo, cantidad) => {
    const trozo = new Tipo(datos, inicio, cantidad);
    inicio += trozo.byteLength;
    return trozo;
  };
  return {
    posiciones: leer(Uint16Array, VERTICES * 3),
    triangulos: leer(Uint16Array, INDICES),
    direcciones: leer(Int8Array, VERTICES * 2),
    colores: leer(Uint8Array, VERTICES),
  };
}

function montarModelo({ posiciones, triangulos, direcciones, colores }) {
  const paleta = COLORES.map((color) => new THREE.Color(color));
  const posicion = new Float32Array(VERTICES * 3);
  const normal = new Float32Array(VERTICES * 3);
  const color = new Float32Array(VERTICES * 3);

  for (let i = 0; i < VERTICES; i++) {
    for (let eje = 0; eje < 3; eje++) {
      const centrar = eje === 1 ? 0 : MEDIDAS[eje] / 2; // en vertical se apoya en el suelo
      posicion[i * 3 + eje] = posiciones[i * 3 + eje] / 65535 - centrar;
    }
    normal.set(descomprimirDireccion(direcciones[i * 2] / 127, direcciones[i * 2 + 1] / 127), i * 3);
    paleta[colores[i]].toArray(color, i * 3);
  }

  const partes = repartirPorAcabado(triangulos, colores);
  const atributos = {
    position: new THREE.BufferAttribute(posicion, 3),
    normal: new THREE.BufferAttribute(normal, 3),
    color: new THREE.BufferAttribute(color, 3),
  };
  const modelo = new THREE.Group();
  for (const { indices, acabado } of partes) {
    const geometria = new THREE.BufferGeometry();
    for (const nombre in atributos) geometria.setAttribute(nombre, atributos[nombre]);
    geometria.setIndex(indices);
    const malla = new THREE.Mesh(geometria, acabado);
    malla.castShadow = malla.receiveShadow = true;
    modelo.add(malla);
  }
  return modelo;
}

/** La armadura es brillante, lo verde se ilumina un poco y los ojos brillan siempre. */
function repartirPorAcabado(triangulos, colores) {
  const comun = { vertexColors: true, side: THREE.DoubleSide };
  const armadura = {
    indices: [],
    acabado: new THREE.MeshPhongMaterial({ ...comun, specular: 0x8a8598, shininess: 42 }),
  };
  const verde = {
    indices: [],
    acabado: new THREE.MeshPhongMaterial({ ...comun, specular: 0x446644, shininess: 30, emissive: 0x0a4d16 }),
  };
  const ojos = { indices: [], acabado: new THREE.MeshBasicMaterial(comun) };

  for (let i = 0; i < triangulos.length; i += 3) {
    const color = colores[triangulos[i]];
    const parte = color === COLOR_VERDE ? verde : color === COLOR_OJOS ? ojos : armadura;
    parte.indices.push(triangulos[i], triangulos[i + 1], triangulos[i + 2]);
  }
  return [armadura, verde, ojos];
}

/** Recupera una dirección 3D guardada en solo dos números (codificación octaédrica). */
function descomprimirDireccion(a, b) {
  let x = a;
  let y = b;
  const z = 1 - Math.abs(a) - Math.abs(b);
  if (z < 0) {
    x = (1 - Math.abs(b)) * (a < 0 ? -1 : 1);
    y = (1 - Math.abs(a)) * (b < 0 ? -1 : 1);
  }
  const largo = Math.hypot(x, y, z) || 1;
  return [x / largo, y / largo, z / largo];
}
