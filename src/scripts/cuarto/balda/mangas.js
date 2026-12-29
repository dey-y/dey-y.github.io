/* Los mangas de la balda: tomos con el título dibujado en el lomo. */
import { circulo, crearLienzo, rectangulo } from '../base/lienzo.js';
import { caja, crearGrupo, lamina, material } from '../base/piezas.js';

const PAPEL = 0xf3ead6;
const LETRA_CHAINSAW = 'Impact,"Arial Black",sans-serif';
const LETRA_NORMAL = 'Gabarito,Arial,sans-serif';

export function crearMangasChainsawMan(hueco) {
  const TOMOS = [
    { titulo: '#e8661a', cubierta: 0x2faa46 },
    { titulo: '#dd6a9f', cubierta: 0x9fc6a8 },
    { titulo: '#aeb01c', cubierta: 0x4c6358 },
    { titulo: '#cb2a2f', cubierta: 0x3b86b4 },
    { titulo: '#2b7fc2', cubierta: 0xe9c63a },
    { titulo: '#d62b7e', cubierta: 0x6b4a9c },
    { titulo: '#1d9c86', cubierta: 0xd6377f },
    { titulo: '#dfa400', cubierta: 0x1f8f86 },
  ];
  TOMOS.forEach(({ titulo, cubierta }, i) => {
    const tomo = crearTomo(hueco, {
      medidas: [0.098, 0.5, 0.34],
      cubierta,
      dePie: true,
      dibujarLomo: (pincel) => lomoChainsawMan(pincel, i + 1, titulo),
    });
    tomo.position.x = -0.36 + i * 0.102;
  });
  // el último tomo se apoya en los demás
  const ultimo = hueco.children[hueco.children.length - 1];
  ultimo.rotation.z = 0.16;
  ultimo.position.x += 0.045;
}

export function crearMangasTitanes(hueco) {
  const TOMOS = [
    { color: '#b3261e', brillo: '#e9dcc4', giro: 0.03 },
    { color: '#5d6b4a', brillo: '#d8c79a', giro: -0.07 },
    { color: '#7a2f23', brillo: '#d99a4e', giro: 0.05 },
    { color: '#c8742a', brillo: '#f1c77a', giro: -0.02 },
    { color: '#3f5668', brillo: '#c9d2d4', giro: 0.1 },
    { color: '#6d5a44', brillo: '#d9b98a', giro: -0.05 },
    { color: '#4a3a5a', brillo: '#c6a8b4', giro: 0.14 },
  ];
  TOMOS.forEach(({ color, brillo, giro }, i) => {
    const tomo = crearTomo(hueco, {
      medidas: [0.52, 0.07, 0.34],
      cubierta: 0x141216,
      dePie: false,
      dibujarLomo: (pincel) => lomoTitanes(pincel, i + 1, color, brillo),
    });
    tomo.position.y = 0.036 + i * 0.072;
    tomo.rotation.y = giro;
  });
}

function crearTomo(hueco, { medidas, cubierta, dePie, dibujarLomo }) {
  const [ancho, alto, fondo] = medidas;
  const tomo = crearGrupo(hueco);
  caja(tomo, { medidas, color: cubierta, redondeo: 0.006 });
  // las hojas asoman por los cantos
  const hojas = dePie
    ? [ancho * 0.72, alto * 1.004, fondo * 0.97]
    : [ancho * 1.004, alto * 0.72, fondo * 0.97];
  caja(tomo, { medidas: hojas, color: PAPEL, en: [0, 0, -0.012], redondeo: 0.003 });

  const lomo = crearLienzo(1024, dePie ? 200 : 144);
  lomo.textura.anisotropy = 8;
  dibujarLomo(lomo.pincel);
  const [largo, grueso] = dePie ? [alto, ancho] : [ancho, alto];
  lamina(tomo, {
    medidas: [largo - 0.004, grueso - 0.004],
    color: material(0xffffff, { map: lomo.textura }),
    en: [0, 0, fondo / 2 + 0.003],
    giro: [0, 0, dePie ? -Math.PI / 2 : 0],
  });
  return tomo;
}

function lomoChainsawMan(pincel, numero, color) {
  const NEGRO = '#1b191f';
  rectangulo(pincel, 0, 0, 1024, 200, '#fbfaf6');
  escribirEstirado(pincel, 1.5, {
    texto: 'CHAINSAW MAN',
    en: [28, 104],
    letra: `900 82px ${LETRA_CHAINSAW}`,
    color,
    ancho: 520,
  });
  const letraAutor = `800 38px ${LETRA_NORMAL}`;
  escribir(pincel, {
    texto: numero,
    en: [622, 106],
    letra: `900 128px ${LETRA_CHAINSAW}`,
    color,
    ancho: 90,
    alinear: 'center',
  });
  escribir(pincel, { texto: 'TATSUKI', en: [690, 76], letra: letraAutor, color: NEGRO, ancho: 170 });
  escribir(pincel, { texto: 'FUJIMOTO', en: [690, 122], letra: letraAutor, color: NEGRO, ancho: 170 });
  escribir(pincel, {
    texto: 'NORMA',
    en: [996, 102],
    letra: `900 36px ${LETRA_NORMAL}`,
    color: NEGRO,
    ancho: 110,
    alinear: 'right',
  });
}

function lomoTitanes(pincel, numero, color, brillo) {
  const FONDO = '#121014';
  const CLARO = '#f4f1ea';
  rectangulo(pincel, 0, 0, 1024, 144, FONDO);
  const degradado = pincel.createLinearGradient(0, 0, 190, 0);
  degradado.addColorStop(0, brillo);
  degradado.addColorStop(0.55, color);
  degradado.addColorStop(1, FONDO);
  rectangulo(pincel, 0, 0, 190, 144, degradado);

  escribirEstirado(pincel, 1.3, {
    texto: 'ATAQUE A LOS TITANES',
    en: [196, 74],
    letra: '900 66px Rockwell,"Roboto Slab",Georgia,serif',
    color: CLARO,
    ancho: 530,
  });
  circulo(pincel, 782, 72, 46, '#b3261e');
  escribir(pincel, {
    texto: numero,
    en: [782, 76],
    letra: '900 66px Rockwell,Georgia,serif',
    color: '#fff',
    ancho: 70,
    alinear: 'center',
  });
  escribir(pincel, {
    texto: 'NORMA',
    en: [1000, 74],
    letra: `900 38px ${LETRA_NORMAL}`,
    color: CLARO,
    ancho: 140,
    alinear: 'right',
  });
}

function escribir(pincel, { texto, en, letra, color, ancho, alinear = 'left' }) {
  pincel.font = letra;
  pincel.fillStyle = color;
  pincel.textAlign = alinear;
  pincel.textBaseline = 'middle';
  pincel.fillText(texto, ...en, ancho);
}

/** Texto estirado hacia arriba, como en los lomos de verdad. */
function escribirEstirado(pincel, estirar, opciones) {
  pincel.save();
  pincel.translate(...opciones.en);
  pincel.scale(1, estirar);
  escribir(pincel, { ...opciones, en: [0, 0] });
  pincel.restore();
}
