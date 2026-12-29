/*
  Piezas básicas con las que se construye todo el cuarto.

  Todas funcionan igual: pieza(grupo, { medidas, color, en, giro })
    - grupo:  a qué objeto se añade la pieza
    - color:  un color (0xffffff) o un material ya creado
    - en:     posición [x, y, z] dentro del grupo; y es la altura
    - giro:   rotación [x, y, z] en radianes
    - sombra: si la pieza proyecta sombra
*/
import * as THREE from 'three';

export const material = (color, opciones) => new THREE.MeshLambertMaterial({ color, ...opciones });

/** Color que no depende de la luz del cuarto: pantallas, pilotos, ojos… */
export const luminoso = (color) => new THREE.MeshBasicMaterial({ color });

/** Agrupa piezas para moverlas o girarlas juntas. */
export function crearGrupo(padre, en = [0, 0, 0], giro = [0, 0, 0]) {
  const grupo = new THREE.Group();
  grupo.position.set(...en);
  grupo.rotation.set(...giro);
  padre.add(grupo);
  return grupo;
}

/** Añade cualquier geometría a un grupo. Las demás piezas acaban llamando a esta. */
export function pieza(grupo, geometria, { color, en = [0, 0, 0], giro = [0, 0, 0], sombra = true }) {
  const malla = new THREE.Mesh(geometria, color.isMaterial ? color : material(color));
  malla.position.set(...en);
  malla.rotation.set(...giro);
  malla.castShadow = sombra;
  malla.receiveShadow = true;
  grupo.add(malla);
  return malla;
}

/** Caja con los bordes redondeados. medidas: [ancho, alto, fondo]. */
export function caja(grupo, { medidas, redondeo = 0.07, ...resto }) {
  const [ancho, alto, fondo] = medidas;
  const radio = Math.min(redondeo, ancho / 2.2, alto / 2.2, fondo / 2.2);
  const x = ancho / 2 - radio;
  const y = alto / 2 - radio;

  const cara = new THREE.Shape();
  cara.moveTo(-x, -y);
  cara.lineTo(x, -y);
  cara.lineTo(x, y);
  cara.lineTo(-x, y);

  const geometria = new THREE.ExtrudeGeometry(cara, {
    depth: fondo - 2 * radio,
    bevelSize: radio,
    bevelThickness: radio,
    bevelSegments: 3,
  });
  geometria.translate(0, 0, -(fondo / 2 - radio));
  return pieza(grupo, geometria, resto);
}

/** Cilindro de pie. radio: un número, o [arriba, abajo] si se estrecha. */
export function cilindro(grupo, { radio, alto, ...resto }) {
  const [arriba, abajo] = Array.isArray(radio) ? radio : [radio, radio];
  return pieza(grupo, new THREE.CylinderGeometry(arriba, abajo, alto, 36), resto);
}

/** detalle: [vueltas, alturas]; cuanto más alto, más lisa. */
export function esfera(grupo, { radio, detalle = [18, 14], ...resto }) {
  return pieza(grupo, new THREE.SphereGeometry(radio, ...detalle), resto);
}

/** Bulto blando, entre una esfera y una caja. forma: 2 es ovalado; 5, casi cuadrado. */
export function bulto(grupo, { medidas, forma = 3, ...resto }) {
  const geometria = new THREE.SphereGeometry(1, 32, 24);
  const vertices = geometria.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const punto = [vertices.getX(i), vertices.getY(i), vertices.getZ(i)];
    const suma = punto.reduce((total, valor) => total + Math.abs(valor) ** forma, 0);
    const estirar = suma ** (-1 / forma);
    vertices.setXYZ(i, ...punto.map((valor, eje) => (valor * estirar * medidas[eje]) / 2));
  }
  geometria.computeVertexNormals();
  return pieza(grupo, geometria, resto);
}

/** Aro o arco. detalle: [lados del tubo, tramos del aro]. */
export function aro(grupo, { radio, grosor, detalle, arco = Math.PI * 2, ...resto }) {
  return pieza(grupo, new THREE.TorusGeometry(radio, grosor, ...detalle, arco), resto);
}

/** Tubo que sigue una curva o una lista de puntos [x, y, z]. */
export function tubo(grupo, { puntos, radio, tramos, lados = 8, ...resto }) {
  const curva = puntos instanceof THREE.Curve ? puntos : curvaPor(puntos);
  return pieza(grupo, new THREE.TubeGeometry(curva, tramos, radio, lados), resto);
}

export const curvaPor = (puntos) =>
  new THREE.CatmullRomCurve3(puntos.map((punto) => new THREE.Vector3(...punto)));

/** Lámina plana para pantallas y dibujos. medidas: [ancho, alto]. */
export function lamina(grupo, { medidas, ...resto }) {
  return pieza(grupo, new THREE.PlaneGeometry(...medidas), { sombra: false, ...resto });
}

/** Lucecita rectangular encendida. */
export function piloto(grupo, { medidas, color, en }) {
  return pieza(grupo, new THREE.BoxGeometry(...medidas), { color: luminoso(color), en, sombra: false });
}
