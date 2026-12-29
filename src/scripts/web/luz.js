/* Botón que enciende y apaga la luz. El cuarto 3D se apunta en «alCambiar» para enterarse. */
import { buscar, raiz } from './pagina.js';

export const luz = { esDeNoche: false, alCambiar() {} };

buscar('#luz').addEventListener('click', ({ currentTarget: boton }) => {
  luz.esDeNoche = !luz.esDeNoche;
  raiz.toggleAttribute('data-noche', luz.esDeNoche);
  boton.textContent = luz.esDeNoche ? 'Encender la luz' : 'Apagar la luz';
  boton.setAttribute('aria-pressed', luz.esDeNoche);
  luz.alCambiar();
});
