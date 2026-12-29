/*
  Una partida inventada, vista desde arriba: un carril en diagonal con dos torres,
  súbditos que chocan en el centro y dos campeones que se disparan.
*/
import { circulo, rectangulo } from '../base/lienzo.js';

const AZUL = { oscuro: '#1d4a86', claro: '#6fb4ff', vida: '#5aa9ff' };
const ROJO = { oscuro: '#7c1e2b', claro: '#e2606a', vida: '#e2505a' };
const HIERBA = '#2c6242';
const TIERRA = '#c4a873';
const DORADO = '#c8a45a';
const PANEL = '#0c1620';
const VIDA = '#58d66a';

/** Punto del carril: 0 es la base azul y 1 la roja. desvio lo separa del centro. */
const enElCarril = (avance, desvio = 0) => [26 + avance * 268 + desvio * 0.4, 142 - avance * 112 + desvio];

export function dibujarPartida(pincel, tiempo) {
  dibujarTerreno(pincel);
  dibujarTorre(pincel, 0.03, { base: '#3f8fe0', brillo: '#a8dcff', vida: 1 });
  dibujarTorre(pincel, 0.97, { base: '#c93a45', brillo: '#ffb3a8', vida: 0.55 });
  dibujarSubditos(pincel, tiempo);
  dibujarCombate(pincel, tiempo);
  dibujarHabilidades(pincel, tiempo);
  dibujarMinimapa(pincel);
  dibujarMarcador(pincel);
}

function dibujarTerreno(pincel) {
  rectangulo(pincel, 0, 0, 320, 180, HIERBA);
  // río
  pincel.strokeStyle = '#4b9aa8';
  pincel.lineWidth = 26;
  pincel.beginPath();
  pincel.moveTo(70, -10);
  pincel.quadraticCurveTo(150, 70, 262, 190);
  pincel.stroke();
  // carril, con su borde
  pincel.lineCap = 'round';
  linea(pincel, enElCarril(-0.1), enElCarril(1.1), 50, '#8f7750');
  linea(pincel, enElCarril(-0.1), enElCarril(1.1), 40, TIERRA);
  pincel.lineCap = 'butt';

  const ARBOLES = [
    [28, 30],
    [50, 18],
    [74, 36],
    [104, 60],
    [232, 150],
    [262, 128],
    [296, 120],
    [206, 164],
  ];
  for (const [x, y] of ARBOLES) {
    circulo(pincel, x, y + 3, 17, '#173a28');
    circulo(pincel, x - 3, y - 2, 14, '#3b8353');
  }
}

function dibujarTorre(pincel, avance, { base, brillo, vida }) {
  const [x, y] = enElCarril(avance);
  circulo(pincel, x, y + 6, 15, '#5a5a62');
  rectangulo(pincel, x - 8, y - 24, 16, 30, '#8c8c95');
  circulo(pincel, x, y - 26, 10, base);
  circulo(pincel, x, y - 28, 5, brillo);
  barraDeVida(pincel, x, y - 44, 30, vida, base);
}

/** Las dos filas avanzan hasta encontrarse; los rojos van cayendo y la oleada vuelve a empezar. */
function dibujarSubditos(pincel, tiempo) {
  const oleada = (tiempo * 0.13) % 1;
  const avance = Math.min(oleada * 1.7, 0.36);
  const empujeFinal = Math.max(0, oleada - 0.76) * 0.5;

  for (let i = 0; i < 4; i++) {
    const vidaRojo = 1 - Math.max(0, oleada - 0.24 - i * 0.13) * 7;
    if (vidaRojo > 0) {
      const sitio = enElCarril(0.9 - avance + i * 0.062, Math.sin(tiempo * 9 + i) * 1.2);
      dibujarSubdito(pincel, sitio, ROJO, vidaRojo);
    }
    const esElPrimero = i === 0;
    const vidaAzul = 1 - i * 0.05 - (esElPrimero ? Math.min(0.6, oleada * 0.6) : 0);
    const sitio = enElCarril(0.09 + avance - i * 0.062 + empujeFinal, Math.sin(tiempo * 9 + i + 2) * 1.2);
    dibujarSubdito(pincel, sitio, AZUL, vidaAzul);
  }
}

function dibujarSubdito(pincel, [x, y], equipo, vida) {
  circulo(pincel, x, y, 7, equipo.oscuro);
  circulo(pincel, x, y - 2, 5, equipo.claro);
  barraDeVida(pincel, x, y - 14, 15, vida, equipo.vida);
}

function dibujarCombate(pincel, tiempo) {
  const rival = enElCarril(0.77 + 0.03 * Math.sin(tiempo * 1.1), -20 + 6 * Math.sin(tiempo * 1.7));
  const jugador = enElCarril(0.27 + 0.04 * Math.sin(tiempo * 1.3), 22 + 7 * Math.cos(tiempo * 1.9));
  dibujarCampeon(pincel, rival, {
    ropa: '#5b3a86',
    pelo: '#d9a0ff',
    vida: 0.9 - (tiempo % 12) / 16,
    colorVida: ROJO.vida,
  });
  dibujarCampeon(pincel, jugador, { ropa: '#8a1c36', pelo: '#24242c', vida: 0.86, colorVida: VIDA });

  // cada segundo y medio sale un disparo: primero vuela y luego estalla
  const disparo = (tiempo % 1.5) / 1.5;
  if (disparo < 0.6) {
    const vuelo = disparo / 0.6;
    const x = jugador[0] + (rival[0] - jugador[0]) * vuelo;
    const y = jugador[1] - 6 + (rival[1] - jugador[1]) * vuelo;
    circulo(pincel, x, y, 8, 'rgba(255,214,102,.4)');
    circulo(pincel, x, y, 4.5, '#fff3c4');
  } else if (disparo < 0.8) {
    pincel.strokeStyle = '#ffd666';
    pincel.lineWidth = 3;
    pincel.beginPath();
    pincel.arc(rival[0], rival[1] - 4, (disparo - 0.6) * 95, 0, Math.PI * 2);
    pincel.stroke();
  }
}

function dibujarCampeon(pincel, [x, y], { ropa, pelo, vida, colorVida }) {
  // aro del suelo
  pincel.strokeStyle = pelo;
  pincel.lineWidth = 2;
  pincel.beginPath();
  pincel.ellipse(x, y + 8, 15, 7, 0, 0, Math.PI * 2);
  pincel.stroke();
  // capa
  pincel.fillStyle = ropa;
  pincel.beginPath();
  pincel.moveTo(x, y - 16);
  pincel.lineTo(x + 12, y + 9);
  pincel.lineTo(x - 12, y + 9);
  pincel.fill();
  // cabeza
  circulo(pincel, x, y - 12, 8, '#f0c09a');
  circulo(pincel, x, y - 15, 8, pelo);
  barraDeVida(pincel, x, y - 33, 34, vida, colorVida);
}

function dibujarHabilidades(pincel, tiempo) {
  rectangulo(pincel, 72, 150, 150, 30, PANEL);
  pincel.strokeStyle = DORADO;
  pincel.lineWidth = 2;
  pincel.strokeRect(72, 150, 150, 34);
  // retrato
  circulo(pincel, 72, 163, 16, DORADO);
  circulo(pincel, 72, 163, 13, '#8a1c36');
  circulo(pincel, 72, 162, 7, '#24242c');
  // cuatro habilidades que se van recargando
  ['#e2505a', '#4fd6ea', '#ffc13d', '#a56be0'].forEach((color, i) => {
    const x = 96 + i * 23;
    const falta = 1 - ((tiempo * 0.5 + i * 0.27) % 1);
    rectangulo(pincel, x, 153, 19, 14, color);
    rectangulo(pincel, x, 153, 19, 14 * falta, 'rgba(6,12,20,.7)');
  });
  // vida y energía
  rectangulo(pincel, 96, 170, 106, 4, VIDA);
  rectangulo(pincel, 96, 175, 78, 3, '#4f9bff');
}

function dibujarMinimapa(pincel) {
  rectangulo(pincel, 268, 128, 52, 52, PANEL);
  rectangulo(pincel, 271, 131, 46, 46, HIERBA);
  pincel.strokeStyle = TIERRA;
  pincel.lineWidth = 3;
  pincel.beginPath();
  // los tres carriles
  pincel.moveTo(273, 175);
  pincel.lineTo(315, 133);
  pincel.moveTo(274, 174);
  pincel.lineTo(274, 134);
  pincel.lineTo(314, 134);
  pincel.moveTo(274, 174);
  pincel.lineTo(314, 174);
  pincel.lineTo(314, 134);
  pincel.stroke();
  circulo(pincel, 286, 164, 3, VIDA);
  circulo(pincel, 303, 144, 3, '#ff5964');
}

function dibujarMarcador(pincel) {
  rectangulo(pincel, 248, 0, 72, 18, PANEL);
  pincel.fillStyle = '#f0e2bd';
  pincel.font = '700 14px Gabarito,sans-serif';
  pincel.fillText('7 / 2 / 11', 284, 13);
}

function linea(pincel, desde, hasta, grosor, color) {
  pincel.strokeStyle = color;
  pincel.lineWidth = grosor;
  pincel.beginPath();
  pincel.moveTo(...desde);
  pincel.lineTo(...hasta);
  pincel.stroke();
}

function barraDeVida(pincel, x, y, ancho, vida, color) {
  rectangulo(pincel, x - ancho / 2 - 1, y - 1, ancho + 2, 6, '#0b0f14');
  rectangulo(pincel, x - ancho / 2, y, ancho * Math.max(0, vida), 4, color);
}
