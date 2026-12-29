import './web/luz.js';
import './web/barra_proyectos.js';
import { raiz } from './web/pagina.js';

/* Si el navegador no puede con el 3D, la web se queda como una página normal. */
try {
  const { montarCuarto } = await import('./cuarto/index.js');
  await montarCuarto();
} catch (error) {
  console.error(error);
  raiz.classList.remove('con-3d', 'en-seccion');
}
raiz.classList.remove('cargando');
