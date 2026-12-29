/*
  Dibuja la página «Mis proyectos» en la pantalla del monitor 3D, para que ya se vea durante el zoom.
  Recorre los elementos de la página y los repinta uno a uno: fondos, imágenes y textos.
*/
import { buscar } from '../../web/pagina.js';
import { pantallaEnPixeles } from './encuadres.js';

const ANCHO_MAXIMO = 4096;

export function crearCopiaMonitor({ pincel, textura }, ventana) {
  const pagina = buscar('#proyectos');

  function actualizar() {
    const marco = pagina.getBoundingClientRect();
    const pantalla = pantallaEnPixeles(ventana);
    const nitidez = Math.min(devicePixelRatio || 1, 2, ANCHO_MAXIMO / pantalla.ancho);
    pincel.canvas.width = Math.round(pantalla.ancho * nitidez);
    pincel.canvas.height = Math.round(pantalla.alto * nitidez);
    pincel.fillStyle = getComputedStyle(pagina).backgroundColor;
    pincel.fillRect(0, 0, pincel.canvas.width, pincel.canvas.height);

    // a partir de aquí se dibuja con las coordenadas de la ventana, centrado en la pantalla
    const x = (pantalla.ancho - marco.width) / 2 - marco.left;
    const y = (pantalla.alto - marco.height) / 2 - marco.top;
    pincel.setTransform(nitidez, 0, 0, nitidez, x * nitidez, y * nitidez);
    pincel.beginPath();
    pincel.rect(marco.left, marco.top, marco.width, marco.height);
    pincel.clip();
    pincel.textBaseline = 'alphabetic';

    // la barra va la última porque se queda fija por encima
    const barra = pagina.querySelector('.barra');
    for (const hijo of pagina.children) if (hijo !== barra) copiar(hijo, marco);
    copiar(barra, marco);
    textura.needsUpdate = true;
  }

  function copiar(elemento, marco) {
    const sitio = elemento.getBoundingClientRect();
    const estilo = getComputedStyle(elemento);
    const seVe = sitio.bottom >= marco.top && sitio.top <= marco.bottom && estilo.display !== 'none';
    if (!seVe || elemento.matches('.solo-lectores')) return;

    const radio = parseFloat(estilo.borderTopLeftRadius) || 0;
    copiarFondo(sitio, estilo, radio);
    if (elemento.tagName === 'IMG') return copiarImagen(elemento, sitio, radio);
    if (elemento.matches('li')) copiarVineta(elemento, sitio);

    for (const hijo of elemento.childNodes) {
      if (hijo.nodeType === Node.ELEMENT_NODE) copiar(hijo, marco);
      else if (hijo.nodeType === Node.TEXT_NODE) copiarTexto(hijo, estilo);
    }
  }

  function copiarFondo(sitio, estilo, radio) {
    const esTransparente = /, 0\)$/.test(estilo.backgroundColor);
    if (!esTransparente) {
      rectanguloRedondeado(sitio.left, sitio.top, sitio.width, sitio.height, radio);
      pincel.fillStyle = estilo.backgroundColor;
      pincel.fill();
    }
    const linea = parseFloat(estilo.borderTopWidth);
    if (linea) {
      pincel.fillStyle = estilo.borderTopColor;
      pincel.fillRect(sitio.left, sitio.top, sitio.width, linea);
    }
  }

  /** Recorta la imagen por el centro, como «object-fit: cover». */
  function copiarImagen(imagen, sitio, radio) {
    if (!imagen.naturalWidth) return;
    const escala = Math.max(sitio.width / imagen.naturalWidth, sitio.height / imagen.naturalHeight);
    const ancho = sitio.width / escala;
    const alto = sitio.height / escala;
    const x = (imagen.naturalWidth - ancho) / 2;
    const y = (imagen.naturalHeight - alto) / 2;
    pincel.save();
    rectanguloRedondeado(sitio.left, sitio.top, sitio.width, sitio.height, radio);
    pincel.clip();
    pincel.drawImage(imagen, x, y, ancho, alto, sitio.left, sitio.top, sitio.width, sitio.height);
    pincel.restore();
  }

  function copiarVineta(elemento, sitio) {
    const vineta = getComputedStyle(elemento, '::before');
    if (vineta.content === 'none') return;
    const lado = parseFloat(vineta.width);
    rectanguloRedondeado(sitio.left, sitio.top + parseFloat(vineta.top), lado, lado, 3);
    pincel.fillStyle = vineta.backgroundColor;
    pincel.fill();
  }

  /** Palabra a palabra, para respetar los saltos de línea de la página. */
  function copiarTexto(nodo, estilo) {
    pincel.font = `${estilo.fontWeight} ${estilo.fontSize} ${estilo.fontFamily}`;
    pincel.letterSpacing = estilo.letterSpacing === 'normal' ? '0px' : estilo.letterSpacing;
    pincel.fillStyle = estilo.color;
    const seleccion = document.createRange();
    for (const { 0: palabra, index } of nodo.data.matchAll(/\S+/g)) {
      seleccion.setStart(nodo, index);
      seleccion.setEnd(nodo, index + palabra.length);
      const sitio = seleccion.getBoundingClientRect();
      if (!sitio.width) continue;
      const { fontBoundingBoxAscent: arriba, fontBoundingBoxDescent: abajo } = pincel.measureText(palabra);
      pincel.fillText(palabra, sitio.left, sitio.top + (sitio.height + arriba - abajo) / 2);
    }
  }

  function rectanguloRedondeado(x, y, ancho, alto, radio) {
    pincel.beginPath();
    pincel.roundRect(x, y, ancho, alto, Math.min(radio, ancho / 2, alto / 2));
  }

  return { actualizar };
}
