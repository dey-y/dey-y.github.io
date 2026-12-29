/*
  Cómo se coloca el personaje en cada actividad. Los ángulos van en radianes.
    x, z:          sitio en el cuarto        altura:      altura de las caderas
    direccion:     hacia dónde mira          inclinacion: cuánto se echa hacia delante
    hombro, codo:  cuánto se doblan          abertura:    cuánto se cierran los brazos
    cadera, rodilla: lo mismo, en las piernas
    sillaZ, sillaGiro: dónde queda la silla
*/
const SILLA_APARTADA = { sillaZ: -1.75, sillaGiro: 0.35 };

// prettier-ignore
export const POSTURAS = {
  trabajar: {
    x: 1.1, z: -2.5, altura: 1.6, direccion: 0, inclinacion: -0.05, cabeza: -0.08,
    hombroIzq: 1.42, codoIzq: 0.1, aberturaIzq: 0.28,
    hombroDer: 1.42, codoDer: 0.1, aberturaDer: 0.28,
    cadera: 1.5, rodilla: -1.35, sillaZ: -2.5, sillaGiro: 0,
  },
  cafe: {
    x: 1.1, z: -1.7, altura: 1.6, direccion: -2.3, inclinacion: 0.06, cabeza: 0,
    hombroIzq: 0.4, codoIzq: 0.5, aberturaIzq: -0.1,
    hombroDer: 0.6, codoDer: 1, aberturaDer: -0.12,
    cadera: 1.5, rodilla: -1.35, sillaZ: -1.7, sillaGiro: -2.3,
  },
  jugar: {
    x: -0.42, z: 2.1, altura: 1.36, direccion: Math.PI / 2, inclinacion: 0.16, cabeza: -0.06,
    hombroIzq: 0.8, codoIzq: 0.9, aberturaIzq: 0.42,
    hombroDer: 0.8, codoDer: 0.9, aberturaDer: 0.42,
    cadera: 1.42, rodilla: -0.55, ...SILLA_APARTADA,
  },
  caminar: {
    x: 0, z: 0, altura: 1.22, direccion: 0, inclinacion: -0.03, cabeza: 0,
    hombroIzq: 0, codoIzq: 0.35, aberturaIzq: -0.12,
    hombroDer: 0, codoDer: 0.35, aberturaDer: -0.12,
    cadera: 0, rodilla: -0.05, ...SILLA_APARTADA,
  },
};
