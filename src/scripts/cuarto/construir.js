/* Coloca todos los objetos en el cuarto. */
import { crearBalda } from './balda/index.js';
import { unirPiezas } from './base/unir.js';
import { crearEscritorio } from './escritorio/index.js';
import { crearSilla } from './escritorio/silla.js';
import { crearCama } from './muebles/cama.js';
import { crearCuadro, crearSueloYParedes, crearVentana } from './muebles/habitacion.js';
import { crearLampara } from './muebles/lampara.js';
import { crearMonopatin } from './muebles/monopatin.js';
import { crearPlanta } from './muebles/planta.js';
import { crearCableDeRed, crearRack } from './muebles/rack.js';
import { crearAlfombraYPuf, crearMandoEnElSuelo, crearTele } from './muebles/zona_tele.js';
import { crearPersonaje } from './personaje/index.js';

export function construirCuarto(cuarto, modeloEva) {
  crearSueloYParedes(cuarto);
  crearAlfombraYPuf(cuarto);
  crearCama(cuarto);
  crearMonopatin(cuarto);
  crearPlanta(cuarto);
  const objetos = {
    cristal: crearVentana(cuarto),
    cuadro: crearCuadro(cuarto),
    rack: crearRack(cuarto),
    cable: crearCableDeRed(cuarto),
    tele: crearTele(cuarto),
    mandoDelSuelo: crearMandoEnElSuelo(cuarto),
    lampara: crearLampara(cuarto),
    escritorio: crearEscritorio(cuarto),
    silla: crearSilla(cuarto),
    balda: crearBalda(cuarto, modeloEva),
    personaje: crearPersonaje(cuarto),
  };
  unirPiezas(cuarto);
  return objetos;
}
