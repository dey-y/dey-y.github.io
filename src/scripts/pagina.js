/* Elementos de la página que usan los demás archivos. */

const $ = (s) => document.querySelector(s),
  root = document.documentElement,
  stage = $('#stage'),
  tags = [...document.querySelectorAll('.tag')],
  quiet = matchMedia('(prefers-reduced-motion:reduce)').matches;
/* baja hasta un proyecto dentro de la página del monitor */
const page = (n) => {
  const s = $('#proyectos'),
    e = n && document.getElementById('p-' + n);
  s.scrollTo({
    top: e ? s.scrollTop + e.getBoundingClientRect().top - s.getBoundingClientRect().top - 70 : 0,
    behavior: s.classList.contains('ver') && !quiet ? 'smooth' : 'auto',
  });
};
document.querySelectorAll('.nave a').forEach((a) =>
  a.addEventListener('click', (e) => {
    if (!root.classList.contains('tres')) {
      e.preventDefault();
      document.getElementById('p-' + a.hash.split('/')[1]).scrollIntoView();
    }
  }),
);
/* luz del cuarto: la escena 3D cambia `alCambiar` cuando está lista */
const noche = { activa: false, alCambiar() {} };
$('#light').onclick = (e) => {
  noche.activa = !noche.activa;
  root.toggleAttribute('data-night', noche.activa);
  e.target.textContent = noche.activa ? 'Encender la luz' : 'Apagar la luz';
  e.target.setAttribute('aria-pressed', noche.activa);
  noche.alCambiar();
};
export { root, stage, noche, $, quiet, page, tags };
