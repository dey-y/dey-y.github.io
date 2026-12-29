/* La barra de «Mis proyectos»: baja hasta el proyecto elegido. */
import { buscar, raiz, sinMovimiento } from './pagina.js';

const ALTO_BARRA = 70;

/** Sin nombre, sube al principio de la página. */
export function bajarHastaProyecto(nombre) {
  const pagina = buscar('#proyectos');
  const proyecto = nombre && document.getElementById(`proyecto-${nombre}`);
  const distancia = proyecto
    ? proyecto.getBoundingClientRect().top - pagina.getBoundingClientRect().top - ALTO_BARRA
    : -pagina.scrollTop;
  const suave = pagina.classList.contains('visible') && !sinMovimiento;
  pagina.scrollTo({ top: pagina.scrollTop + distancia, behavior: suave ? 'smooth' : 'auto' });
}

// Sin 3D la página se desplaza entera, así que el enlace lleva directo al proyecto.
for (const enlace of document.querySelectorAll('.barra a')) {
  enlace.addEventListener('click', (evento) => {
    if (raiz.classList.contains('con-3d')) return;
    evento.preventDefault();
    const [, nombre] = enlace.hash.split('/');
    document.getElementById(`proyecto-${nombre}`).scrollIntoView();
  });
}
