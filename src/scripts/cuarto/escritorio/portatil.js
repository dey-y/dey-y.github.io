/* Portátil abierto sobre un soporte, con el grafo del vault en pantalla. */
import { COLOR } from '../base/colores.js';
import { circulo, crearLienzo, rectangulo } from '../base/lienzo.js';
import { caja, crearGrupo, lamina } from '../base/piezas.js';

export function crearPortatil(mesa) {
  const portatil = crearGrupo(mesa, [-1, 2.1, -0.16], [0, 0.2, 0]);
  const METAL = 0x3a3d46;
  // soporte
  caja(portatil, { medidas: [0.7, 0.05, 0.6], color: METAL, en: [0, 0.03, 0], redondeo: 0.02 });
  for (const x of [-0.28, 0.28]) {
    caja(portatil, { medidas: [0.07, 0.75, 0.07], color: METAL, en: [x, 0.36, -0.05], redondeo: 0.02 });
  }

  const base = crearGrupo(portatil, [0, 0.72, -0.12], [0.62, 0, 0]);
  const teclas = crearLienzo(256, 128);
  dibujarTeclas(teclas.pincel);
  caja(base, { medidas: [1.25, 0.06, 0.82], color: COLOR.negro, en: [0, 0, 0.36], redondeo: 0.02 });
  lamina(base, {
    medidas: [1.1, 0.46],
    color: teclas.material,
    en: [0, 0.034, 0.25],
    giro: [-Math.PI / 2, 0, 0],
  });

  const tapa = crearGrupo(portatil, [0, 0.74, -0.14], [-0.16, 0, 0]);
  const pantalla = crearLienzo(320, 206);
  dibujarGrafo(pantalla.pincel);
  caja(tapa, { medidas: [1.25, 0.82, 0.05], color: COLOR.negro, en: [0, 0.42, 0], redondeo: 0.02 });
  lamina(tapa, { medidas: [1.17, 0.74], color: pantalla.material, en: [0, 0.42, 0.03] });
}

function dibujarTeclas(pincel) {
  rectangulo(pincel, 0, 0, 256, 128, '#17181d');
  for (let fila = 0; fila < 5; fila++) {
    for (let columna = 0; columna < 13; columna++) {
      const x = 6 + columna * 19;
      const y = 8 + fila * 23;
      rectangulo(pincel, x, y, 16, 19, '#2b2d36');
      rectangulo(pincel, x + 6, y + 6, 4, 5, '#e8ecff');
    }
  }
}

/* Imita la vista de grafo de Obsidian: barra lateral y notas unidas por líneas. */
function dibujarGrafo(pincel) {
  rectangulo(pincel, 0, 0, 320, 206, '#f6f3f4');
  rectangulo(pincel, 0, 0, 62, 206, '#e6e0e4');
  for (let i = 0; i < 9; i++) {
    rectangulo(pincel, 8, 14 + i * 13, 24 + ((i * 17) % 24), 4, '#a79aa3');
  }

  const notas = Array.from({ length: 90 }, (_, i) => {
    const angulo = i * 2.4;
    const distancia = Math.sqrt(i) * 7.6;
    return [190 + Math.cos(angulo) * distancia, 103 + Math.sin(angulo) * distancia];
  });

  pincel.strokeStyle = '#cfc4cb';
  for (let i = 9; i < notas.length; i++) {
    const vecina = notas[i - (i % 3 ? 8 : 5)];
    pincel.beginPath();
    pincel.moveTo(...notas[i]);
    pincel.lineTo(...vecina);
    pincel.stroke();
  }
  notas.forEach(([x, y], i) => {
    const esImportante = i % 11 === 0;
    circulo(pincel, x, y, esImportante ? 5 : 2.6, esImportante ? '#8c1f3b' : '#5c4a55');
  });
}
