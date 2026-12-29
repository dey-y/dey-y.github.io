/* Lo que se ve en la tele: una partida mientras juega y, si no, la pantalla de «en cola». */
import { rectangulo } from '../base/lienzo.js';
import { dibujarPartida } from './partida.js';

const AZUL = '#4fd6ea';
const DORADO = '#c8a45a';

export function dibujarTele({ pincel, textura }, { reloj, segundosJugando, estaJugando }) {
  pincel.textAlign = 'center';
  if (estaJugando) dibujarPartida(pincel, segundosJugando);
  else dibujarCola(pincel, reloj);
  textura.needsUpdate = true;
}

function dibujarCola(pincel, reloj) {
  const fondo = pincel.createRadialGradient(160, 86, 10, 160, 86, 170);
  fondo.addColorStop(0, '#1c5a8c');
  fondo.addColorStop(1, '#06101f');
  rectangulo(pincel, 0, 0, 320, 180, fondo);

  const VUELTA = Math.PI * 2;
  const giro = reloj * 1.6;
  arco(pincel, { radio: 62, grosor: 5, color: '#14385a', desde: 0, hasta: VUELTA });
  arco(pincel, { radio: 62, grosor: 5, color: AZUL, desde: giro, hasta: giro + 1.9 });
  arco(pincel, { radio: 70, grosor: 2, color: DORADO, desde: 0, hasta: VUELTA });

  const segundos = String(Math.floor(reloj) % 60).padStart(2, '0');
  escribir(pincel, 'EN COLA', 86, 25, 800, '#f0e2bd');
  escribir(pincel, `0:${segundos}`, 110, 21, 700, AZUL);
}

function arco(pincel, { radio, grosor, color, desde, hasta }) {
  pincel.lineWidth = grosor;
  pincel.strokeStyle = color;
  pincel.beginPath();
  pincel.arc(160, 86, radio, desde, hasta);
  pincel.stroke();
}

function escribir(pincel, texto, y, tamano, peso, color) {
  pincel.fillStyle = color;
  pincel.font = `${peso} ${tamano}px Gabarito,sans-serif`;
  pincel.fillText(texto, 160, y);
}
