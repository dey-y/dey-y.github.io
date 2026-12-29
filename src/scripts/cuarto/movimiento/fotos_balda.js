/* Fotos de la balda para «Sobre mí». Se hacen una sola vez, con la propia escena. */
import { aplicarEncuadre } from './camara.js';

const LADO = 480;
const ENCUADRES = [
  { y: 4.52, z: 3.53, ancho: 1.62 },
  { y: 5.83, z: 1.5, ancho: 1.72 },
  { y: 5.44, z: 0.8, ancho: 0.8 },
];

export function crearFotografo({ dibujante, camara, cuarto, lienzo, dibujar }, ventana) {
  let hechas = false;

  return function hacerFotos() {
    if (hechas) return;
    hechas = true;
    const giro = cuarto.rotation.y;
    const nitidez = dibujante.getPixelRatio();
    cuarto.rotation.y = 0;
    dibujante.setPixelRatio(1);
    dibujante.setSize(LADO, LADO, false);

    document.querySelectorAll('.fotos canvas').forEach((foto, i) => {
      const { y, z, ancho } = ENCUADRES[i];
      const encuadre = {
        x: -4.4,
        y,
        z,
        giro: Math.PI / 2 - 0.1,
        elevacion: 0.1,
        distancia: 5,
        zoom: Math.log(LADO / ancho),
        desvioX: 0,
        desvioY: 0,
      };
      aplicarEncuadre(camara, encuadre, { ancho: LADO, alto: LADO });
      dibujar();
      foto.getContext('2d').drawImage(lienzo, 0, 0, LADO, LADO);
    });

    // deja todo como estaba
    dibujante.setPixelRatio(nitidez);
    dibujante.setSize(ventana.ancho, ventana.alto, false);
    cuarto.rotation.y = giro;
  };
}
