import './pagina.js';
/* Si el navegador no puede con el 3D, la web se queda como una página normal. */
const root = document.documentElement;
try {
  await import('./cuarto/recorrido.js');
} catch (e) {
  console.error(e);
  root.classList.remove('tres', 'fuera');
}
root.classList.remove('cargando');
