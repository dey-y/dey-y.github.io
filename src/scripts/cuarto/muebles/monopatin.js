/* Monopatín con las puntas levantadas. */
import * as THREE from 'three';
import { caja, cilindro, crearGrupo, pieza } from '../base/piezas.js';

export function crearMonopatin(cuarto) {
  const monopatin = crearGrupo(cuarto, [-2.75, 0, 4.3], [0, 0.22, 0]);
  const MADERA = 0xc98d52;
  const LIJA = 0x24262e;
  crearTabla(monopatin, { grosor: 0.05, altura: 0.24, color: MADERA, medioAncho: 0.27 });
  crearTabla(monopatin, { grosor: 0.012, altura: 0.29, color: LIJA, medioAncho: 0.27 * 0.98 });

  for (const x of [-0.5, 0.5]) {
    caja(monopatin, { medidas: [0.1, 0.1, 0.34], color: 0xaab0ba, en: [x, 0.19, 0], redondeo: 0.02 });
    for (const z of [-0.2, 0.2]) {
      const giro = [Math.PI / 2, 0, 0];
      cilindro(monopatin, { radio: 0.095, alto: 0.1, color: 0xf1dfba, en: [x, 0.12, z], giro });
    }
  }
}

function crearTabla(monopatin, { grosor, altura, color, medioAncho }) {
  const MEDIO_LARGO = 0.68;
  const contorno = new THREE.Shape();
  contorno.absarc(MEDIO_LARGO, 0, medioAncho, -Math.PI / 2, Math.PI / 2);
  contorno.absarc(-MEDIO_LARGO, 0, medioAncho, Math.PI / 2, Math.PI * 1.5);

  const geometria = new THREE.ExtrudeGeometry(contorno, {
    depth: grosor,
    bevelEnabled: false,
    curveSegments: 20,
  });
  geometria.rotateX(-Math.PI / 2);

  // levanta las dos puntas
  const vertices = geometria.attributes.position;
  for (let i = 0; i < vertices.count; i++) {
    const punta = Math.max(0, Math.abs(vertices.getX(i)) - 0.62);
    vertices.setY(i, vertices.getY(i) + punta * punta * 0.9);
  }
  geometria.computeVertexNormals();
  pieza(monopatin, geometria, { color, en: [0, altura, 0] });
}
