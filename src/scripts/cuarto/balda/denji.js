/* Figura de Denji transformado en Chainsaw Man. Mide algo menos de 1 de alto y mira hacia +z. */
import * as THREE from 'three';
import { aro, bulto, caja, cilindro, crearGrupo, esfera, pieza, tubo } from '../base/piezas.js';
import { entre, plastico, recorte, recorteDePerfil, torneado, unirPiezas } from './piezas_figura.js';

const LADOS = [1, -1];

const crearMateriales = () => ({
  piel: plastico(0xeebf99, 0.12, 20),
  camisa: plastico(0xf8f5ee, 0.08, 12),
  camisaRemangada: plastico(0xd8d1c4, 0.08, 12),
  negro: plastico(0x1d1b22, 0.15, 20),
  zapato: plastico(0x2a1a15, 0.6, 70),
  cinturon: plastico(0x3b2a22, 0.3),
  naranja: plastico(0xe4531a, 0.3, 28),
  mandibula: plastico(0xa83210, 0.45, 60),
  acero: plastico(0xd4dae3, 0.8, 90),
  aceroOscuro: plastico(0x34363f, 0.6, 70),
  boca: plastico(0x4d0d12, 0.3, 30),
  dientes: plastico(0xf6f1e2, 0.5, 60),
  tirador: plastico(0xc22a20, 0.3, 40),
});

export function crearDenji(hueco) {
  const materiales = crearMateriales();
  crearPeana(hueco);
  const figura = crearGrupo(hueco, [0, 0.03, 0]);
  crearPiernas(figura, materiales);
  crearTorso(figura, materiales);
  crearCorbataYTirador(figura, materiales);
  crearBrazos(figura, materiales);
  crearCabeza(figura, materiales);
  unirPiezas(hueco);
}

function crearPeana(hueco) {
  const negro = plastico(0x17151b, 0.4, 60);
  const naranja = plastico(0xe8571c, 0.4, 60);
  cilindro(hueco, { radio: [0.25, 0.265], alto: 0.03, color: negro, en: [0, 0.015, 0] });
  cilindro(hueco, { radio: 0.252, alto: 0.008, color: naranja, en: [0, 0.027, 0] });
}

function crearPiernas(figura, { negro, zapato }) {
  const PIERNAS = [
    { cadera: [0.05, 0.355, 0], rodilla: [0.115, 0.2, 0.045], tobillo: [0.135, 0.05, -0.005], giroPie: 0.4 },
    { cadera: [-0.05, 0.355, 0], rodilla: [-0.1, 0.2, 0.035], tobillo: [-0.14, 0.05, -0.04], giroPie: -0.45 },
  ];
  for (const { cadera, rodilla, tobillo, giroPie } of PIERNAS) {
    torneado(figura, {
      desde: cadera,
      hasta: rodilla,
      perfil: [
        [0, 0.058],
        [0.4, 0.056],
        [1, 0.042],
      ],
      color: negro,
      aplastar: [1, 1.05],
    });
    esfera(figura, { radio: 0.041, color: negro, en: rodilla });
    torneado(figura, {
      desde: rodilla,
      hasta: tobillo,
      perfil: [
        [0, 0.041],
        [0.4, 0.043],
        [0.85, 0.038],
        [1, 0.044],
      ],
      color: negro,
    });
    crearZapato(crearGrupo(figura, [tobillo[0], 0, tobillo[2]], [0, giroPie, 0]), zapato);
  }
  // cadera
  bulto(figura, { medidas: [0.19, 0.09, 0.135], color: negro, en: [0, 0.36, 0], forma: 2.5 });
}

function crearZapato(pie, color) {
  recorteDePerfil(pie, {
    puntos: [
      [-0.05, 0],
      [0.1, 0],
      [0.108, 0.018],
      [0.07, 0.042],
      [0.01, 0.062],
      [-0.05, 0.055],
    ],
    grosor: 0.07,
    bisel: 0.01,
    color,
    afinar: (delante) => (delante > 0.05 ? 1 - (delante - 0.05) * 5 : 1),
  });
  caja(pie, { medidas: [0.076, 0.012, 0.165], color: 0x120d0c, en: [0, 0.004, 0.028], redondeo: 0.004 });
}

function crearTorso(figura, { camisa, cinturon, acero, piel }) {
  torneado(figura, {
    desde: [0, 0.382, 0],
    hasta: [0, 0.4, 0],
    perfil: [
      [0, 0.092],
      [1, 0.092],
    ],
    color: cinturon,
    aplastar: [1, 0.7],
  });
  caja(figura, { medidas: [0.03, 0.024, 0.012], color: acero, en: [0, 0.391, 0.067], redondeo: 0.003 });
  torneado(figura, {
    desde: [0, 0.39, 0],
    hasta: [0, 0.61, 0.012],
    perfil: [
      [0, 0.09],
      [0.3, 0.1],
      [0.62, 0.12],
      [0.84, 0.11],
      [0.95, 0.066],
      [1, 0.04],
    ],
    color: camisa,
    aplastar: [1, 0.7],
  });
  // las dos puntas del cuello de la camisa
  for (const lado of LADOS) {
    recorte(figura, {
      puntos: [
        [0, 0],
        [0.05 * lado, 0.022],
        [0.048 * lado, 0.046],
        [0.006 * lado, 0.036],
      ],
      grosor: 0.014,
      bisel: 0.004,
      color: camisa,
      en: [0, 0.565, 0.066],
      giro: [-0.55, 0, 0],
    });
  }
  // cuello
  torneado(figura, {
    desde: [0, 0.59, 0.01],
    hasta: [0, 0.64, 0.025],
    perfil: [
      [0, 0.036],
      [1, 0.034],
    ],
    color: piel,
  });
}

function crearCorbataYTirador(figura, { negro, aceroOscuro, tirador }) {
  // nudo
  recorte(figura, {
    puntos: [
      [-0.013, 0],
      [0.013, 0],
      [0.017, -0.026],
      [-0.017, -0.026],
    ],
    grosor: 0.022,
    bisel: 0.005,
    color: negro,
    en: [0, 0.578, 0.079],
  });
  // corbata
  recorte(figura, {
    puntos: [
      [-0.011, 0],
      [0.011, 0],
      [0.023, -0.115],
      [0, -0.142],
      [-0.023, -0.115],
    ],
    grosor: 0.012,
    bisel: 0.004,
    color: negro,
    en: [0, 0.556, 0.092],
    giro: [-0.02, 0, 0.1],
  });
  // el cordón del pecho, del que tira para transformarse
  torneado(figura, {
    desde: [-0.052, 0.52, 0.078],
    hasta: [-0.057, 0.482, 0.094],
    perfil: [
      [0, 0.003],
      [1, 0.003],
    ],
    color: aceroOscuro,
  });
  aro(figura, { radio: 0.014, grosor: 0.004, detalle: [8, 20], color: tirador, en: [-0.058, 0.466, 0.095] });
}

function crearBrazos(figura, materiales) {
  const BRAZOS = [
    { hombro: [0.112, 0.56, 0.008], codo: [0.225, 0.47, 0.05], muneca: [0.315, 0.575, 0.11], giroHoja: 0.35 },
    {
      hombro: [-0.112, 0.56, 0.008],
      codo: [-0.215, 0.44, 0.03],
      muneca: [-0.33, 0.4, 0.11],
      giroHoja: -0.35,
    },
  ];
  const { camisa, camisaRemangada, piel } = materiales;

  for (const { hombro, codo, muneca, giroHoja } of BRAZOS) {
    // manga
    esfera(figura, { radio: 0.047, color: camisa, en: hombro });
    torneado(figura, {
      desde: hombro,
      hasta: codo,
      perfil: [
        [0, 0.045],
        [0.35, 0.047],
        [0.8, 0.042],
        [1, 0.04],
      ],
      color: camisa,
    });
    esfera(figura, { radio: 0.04, color: camisa, en: codo });
    torneado(figura, {
      desde: entre(codo, muneca, -0.12),
      hasta: entre(codo, muneca, 0.3),
      perfil: [
        [0, 0.04],
        [0.6, 0.046],
        [1, 0.045],
      ],
      color: camisaRemangada,
    });
    // antebrazo y mano
    torneado(figura, {
      desde: codo,
      hasta: muneca,
      perfil: [
        [0, 0.032],
        [0.4, 0.035],
        [1, 0.029],
      ],
      color: piel,
    });
    const direccion = muneca.map((valor, eje) => valor - codo[eje]);
    bulto(figura, { medidas: [0.056, 0.056, 0.056], color: piel, en: muneca, forma: 2.5 });
    for (let dedo = 0; dedo < 4; dedo++) {
      esfera(figura, {
        radio: 0.0135,
        color: piel,
        en: [
          muneca[0] + direccion[0] * 0.2 + (dedo - 1.5) * 0.013,
          muneca[1] + 0.012 - (dedo % 2) * 0.003,
          muneca[2] + direccion[2] * 0.22,
        ],
      });
    }
    crearMotosierra(figura, materiales, {
      en: entre(codo, muneca, 0.62),
      direccion,
      giro: giroHoja,
      largo: 0.33,
      medioAncho: 0.027,
    });
  }
}

function crearCabeza(figura, materiales) {
  const cabeza = crearGrupo(figura, [0, 0.735, 0.035], [0.04, 0, 0.05]);
  const { naranja, mandibula, boca } = materiales;
  const morroFino = (delante) => (delante > 0.05 ? 1 - (delante - 0.05) * 3.2 : 1);
  const coronillaFina = (alto) => (alto > 0.05 ? 1 - (alto - 0.05) * 3.6 : 1);

  // parte de arriba
  recorteDePerfil(cabeza, {
    puntos: [
      [-0.13, -0.045],
      [-0.142, 0.04],
      [-0.115, 0.105],
      [-0.05, 0.142],
      [0.03, 0.138],
      [0.1, 0.098],
      [0.15, 0.04],
      [0.158, 0.004],
      [0.13, -0.012],
      [0.02, -0.012],
      [-0.05, -0.05],
    ],
    grosor: 0.225,
    bisel: 0.022,
    color: naranja,
    afinar: (delante, alto) => morroFino(delante) * coronillaFina(alto),
  });
  // mandíbula
  recorteDePerfil(cabeza, {
    puntos: [
      [-0.1, -0.045],
      [-0.06, -0.06],
      [0.03, -0.066],
      [0.115, -0.056],
      [0.135, -0.066],
      [0.105, -0.106],
      [0.02, -0.122],
      [-0.07, -0.105],
    ],
    grosor: 0.19,
    bisel: 0.018,
    color: mandibula,
    en: [0, -0.048, -0.004],
    afinar: morroFino,
  });
  bulto(cabeza, { medidas: [0.17, 0.12, 0.2], color: boca, en: [0, -0.055, 0.008] });

  crearDientes(cabeza, materiales);
  crearMotorDeArranque(cabeza, materiales);
  crearAsas(cabeza, materiales);
  crearMotosierra(cabeza, materiales, {
    en: [0, 0.085, 0.085],
    direccion: [0, 0.62, 0.78],
    giro: Math.PI / 2,
    largo: 0.4,
    medioAncho: 0.033,
  });
}

/** Quince dientes por mandíbula, repartidos en arco y alternando grandes y pequeños. */
function crearDientes(cabeza, { dientes }) {
  for (let i = 0; i < 15; i++) {
    const angulo = -1.75 + (i * 3.5) / 14;
    const x = Math.sin(angulo) * 0.09;
    const z = Math.cos(angulo) * 0.118 + 0.018;
    const largo = i % 2 ? 0.042 : 0.056;
    const largoAbajo = largo * 0.8;

    const deArriba = pieza(cabeza, new THREE.ConeGeometry(0.0125, largo, 8), {
      color: dientes,
      en: [x * 1.02, -0.026 - largo / 2, z * 1.04],
      giro: [Math.PI, 0, 0],
    });
    const deAbajo = pieza(cabeza, new THREE.ConeGeometry(0.0125, largoAbajo, 8), {
      color: dientes,
      en: [x * 0.97, -0.1 + largoAbajo / 2, z],
    });
    deArriba.scale.z = deAbajo.scale.z = 0.75;
  }
}

/** A cada lado, la tapa redonda del arranque y tres rejillas. */
function crearMotorDeArranque(cabeza, { aceroOscuro, mandibula }) {
  for (const lado of LADOS) {
    const giro = [0, 0, (-lado * Math.PI) / 2];
    cilindro(cabeza, {
      radio: [0.05, 0.056],
      alto: 0.03,
      color: aceroOscuro,
      en: [lado * 0.108, 0.035, -0.055],
      giro,
    });
    cilindro(cabeza, {
      radio: [0.03, 0.034],
      alto: 0.02,
      color: mandibula,
      en: [lado * 0.127, 0.035, -0.055],
      giro,
    });
    for (let i = 0; i < 3; i++) {
      const delante = i * 0.026;
      const arriba = 0.07 - i * 0.012;
      recorteDePerfil(cabeza, {
        puntos: [
          [0.012 + delante, 0.022],
          [0.024 + delante, 0.022],
          [0.034 + delante, arriba],
          [0.022 + delante, arriba],
        ],
        grosor: 0.016,
        bisel: 0.003,
        color: aceroOscuro,
        en: [lado * (0.098 - i * 0.0085), 0, 0],
        giroExtra: lado * 0.32,
      });
    }
  }
}

function crearAsas(cabeza, { aceroOscuro }) {
  // de lado a lado, por encima
  tubo(cabeza, {
    puntos: [
      [-0.118, 0.03, -0.03],
      [-0.135, 0.12, -0.045],
      [-0.08, 0.19, -0.06],
      [0.08, 0.19, -0.06],
      [0.135, 0.12, -0.045],
      [0.118, 0.03, -0.03],
    ],
    radio: 0.012,
    tramos: 36,
    lados: 10,
    color: aceroOscuro,
  });
  // por detrás
  tubo(cabeza, {
    puntos: [
      [0, 0.115, -0.1],
      [0, 0.12, -0.19],
      [0, 0.05, -0.225],
      [0, -0.03, -0.185],
      [0, -0.035, -0.11],
    ],
    radio: 0.017,
    tramos: 36,
    lados: 10,
    color: aceroOscuro,
  });
  // soporte de la hoja
  recorte(cabeza, {
    puntos: [
      [-0.03, 0],
      [0.03, 0],
      [0.036, 0.05],
      [-0.036, 0.05],
    ],
    grosor: 0.05,
    bisel: 0.008,
    color: aceroOscuro,
    en: [0, 0.085, 0.085],
    giro: [-0.75, 0, 0],
  });
}

/** Hoja de motosierra que sale de un punto en una dirección. */
function crearMotosierra(grupo, { acero, aceroOscuro }, { en, direccion, giro, largo, medioAncho }) {
  const soporte = crearGrupo(grupo, en);
  soporte.quaternion.setFromUnitVectors(
    new THREE.Vector3(0, 1, 0),
    new THREE.Vector3(...direccion).normalize(),
  );
  const hoja = crearGrupo(soporte, [0, 0, 0], [0, giro, 0]);

  recorte(hoja, {
    puntos: contornoDeLaCadena(largo, medioAncho),
    grosor: 0.013,
    bisel: 0.002,
    color: aceroOscuro,
  });
  recorte(hoja, {
    puntos: contornoDelRail(largo, medioAncho * 0.72),
    grosor: 0.022,
    bisel: 0.004,
    color: acero,
  });
  // ranuras del raíl
  const medio = medioAncho * 0.2;
  for (let i = 0; i < 3; i++) {
    const abajo = largo * (0.22 + i * 0.24);
    const arriba = largo * (0.36 + i * 0.24);
    recorte(hoja, {
      puntos: [
        [-medio, abajo],
        [medio, abajo],
        [medio, arriba],
        [-medio, arriba],
      ],
      grosor: 0.025,
      bisel: 0.001,
      color: aceroOscuro,
    });
  }
}

function contornoDelRail(largo, medioAncho) {
  const puntos = [
    [-medioAncho, -0.01],
    [medioAncho, -0.01],
    [medioAncho, largo],
  ];
  for (let i = 0; i <= 8; i++) {
    const angulo = (Math.PI * i) / 8;
    puntos.push([Math.cos(angulo) * medioAncho, largo + Math.sin(angulo) * medioAncho]);
  }
  return puntos;
}

/** Sube por la izquierda, rodea la punta y baja por la derecha, con un diente en cada tramo. */
function contornoDeLaCadena(largo, medioAncho) {
  const borde = medioAncho + 0.004;
  const DIENTE = 0.014;
  const dientes = Math.round(largo / 0.028);
  const paso = largo / dientes;
  const puntos = [[-borde, 0]];

  for (let i = 0; i < dientes; i++) {
    const y = i * paso;
    puntos.push([-borde, y + paso * 0.15], [-borde - DIENTE, y + paso * 0.62], [-borde, y + paso * 0.8]);
  }
  for (let i = 0; i <= 8; i++) {
    const angulo = Math.PI * (1 - i / 8);
    const radio = i % 2 ? borde + 0.013 : borde;
    puntos.push([Math.cos(angulo) * radio, largo + Math.sin(angulo) * radio]);
  }
  for (let i = dientes - 1; i >= 0; i--) {
    const y = i * paso;
    puntos.push([borde, y + paso * 0.8], [borde + DIENTE, y + paso * 0.38], [borde, y + paso * 0.15]);
  }
  puntos.push([borde, 0]);
  return puntos;
}
