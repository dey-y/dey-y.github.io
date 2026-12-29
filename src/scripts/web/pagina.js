/* Atajos que usan los demás archivos. */
export const buscar = (selector) => document.querySelector(selector);
export const raiz = document.documentElement;

/** true si el visitante ha pedido a su sistema que no haya animaciones. */
export const sinMovimiento = matchMedia('(prefers-reduced-motion:reduce)').matches;
