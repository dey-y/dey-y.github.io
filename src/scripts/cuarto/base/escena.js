/* Lo mínimo para ver algo en 3D: el lienzo, la cámara y las luces. */
import * as THREE from 'three';

const LUZ_DE_DIA = { ambiente: 0.72, tono: 0xffffff, sol: 0.55, tele: 0 };
const LUZ_DE_NOCHE = { ambiente: 0.5, tono: 0x8fa6ff, sol: 0.12, tele: 1.5 };

export function crearEscena(contenedor) {
  const dibujante = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  dibujante.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  dibujante.shadowMap.enabled = true;
  dibujante.shadowMap.type = THREE.PCFSoftShadowMap;
  dibujante.domElement.setAttribute('aria-hidden', 'true');
  contenedor.prepend(dibujante.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 80);
  const cuarto = new THREE.Group();
  escena.add(cuarto);

  const luces = crearLuces(escena, cuarto);

  return {
    lienzo: dibujante.domElement,
    dibujante,
    camara,
    cuarto,
    dibujar: () => dibujante.render(escena, camara),
    prepararPorPartes: () => prepararPorPartes({ dibujante, escena, camara, cuarto }),
    ponerLuz: (esDeNoche) => aplicarLuz(luces, esDeNoche ? LUZ_DE_NOCHE : LUZ_DE_DIA),
  };
}

/**
 * La primera vez que se dibuja un objeto, la tarjeta gráfica tarda en prepararlo.
 * Con todos a la vez la página se congelaría; aquí se hace de uno en uno, sin que se vea.
 */
async function prepararPorPartes({ dibujante, escena, camara, cuarto }) {
  const fueraDeLaVista = new THREE.WebGLRenderTarget(1, 1);
  const objetos = cuarto.children.filter((objeto) => objeto.visible && !objeto.isLight);
  const ensenarSolo = (elegido) => objetos.forEach((objeto) => (objeto.visible = objeto === elegido));

  for (const objeto of objetos) {
    ensenarSolo(objeto);
    dibujante.setRenderTarget(fueraDeLaVista);
    dibujante.render(escena, camara);
    dibujante.setRenderTarget(null);
    await new Promise((seguir) => setTimeout(seguir)); // deja que la página responda
  }
  for (const objeto of objetos) objeto.visible = true;
  fueraDeLaVista.dispose();
}

function crearLuces(escena, cuarto) {
  const ambiente = new THREE.HemisphereLight(0xffffff, 0xffe2b8, LUZ_DE_DIA.ambiente);

  const sol = new THREE.DirectionalLight(0xfff1d6, LUZ_DE_DIA.sol);
  sol.position.set(9, 15, 5);
  sol.castShadow = true;
  sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -10, right: 10, top: 10, bottom: -10 });
  sol.shadow.bias = -0.0006;
  sol.shadow.normalBias = 0.03;
  escena.add(ambiente, sol);

  // Resplandor azul de la tele; solo se nota de noche.
  const tele = new THREE.PointLight(0x6fb4ff, LUZ_DE_DIA.tele, 8, 1.6);
  tele.position.set(-2.6, 2.4, 1.6);
  cuarto.add(tele);

  return { ambiente, sol, tele };
}

function aplicarLuz(luces, valores) {
  luces.ambiente.intensity = valores.ambiente;
  luces.ambiente.color.set(valores.tono);
  luces.sol.intensity = valores.sol;
  luces.tele.intensity = valores.tele;
}
