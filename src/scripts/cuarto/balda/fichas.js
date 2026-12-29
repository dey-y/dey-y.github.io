/*
  Texto de cada figura y cómo la enfoca la cámara.
    - centro: punto al que mira la cámara [x, y, z]
    - marco:  ancho y alto que deben caber en la ventana
*/
const CREDITO_EVA =
  'Modelo 3D de <a href="https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea" target="_blank" rel="noopener">AngryBearr</a>, ' +
  'con licencia <a href="https://creativecommons.org/licenses/by/4.0/deed.es" target="_blank" rel="noopener">CC BY 4.0</a>, adaptado.';

export const FICHAS = [
  {
    titulo: 'EVA-01',
    texto: 'Neon Genesis Evangelion, la serie de Hideaki Anno.',
    credito: CREDITO_EVA,
    sePuedeGirar: true,
    centro: [-4.4, 4.5, 3.53],
    marco: [1.7, 1.5],
  },
  {
    titulo: 'Chainsaw Man, el manga',
    texto: 'La obra de Tatsuki Fujimoto, en la edición española.',
    centro: [-4.35, 4.17, 1.66],
    marco: [1.15, 0.66],
  },
  {
    titulo: 'Chainsaw Man',
    texto: 'Denji transformado, con la motosierra en marcha.',
    sePuedeGirar: true,
    centro: [-4.4, 5.78, 1.52],
    marco: [1.8, 1.55],
  },
  {
    titulo: 'Ataque a los Titanes',
    texto: 'El manga de Hajime Isayama, en la edición española.',
    centro: [-4.35, 5.37, 0.82],
    marco: [0.95, 0.66],
  },
];

/** Lo que se ve al entrar, antes de elegir una figura. */
export const FICHA_GENERAL = {
  titulo: 'Mi balda',
  texto: 'Pulsa una figura o un manga para verlo de cerca.',
  centro: [-4.4, 5.1, 2.05],
  marco: [4.1, 2.95],
};
