# Portfolio de Deimar

Mi portfolio: un cuarto en 3D que sirve de menú. Hecho con [Astro](https://astro.build) y [Three.js](https://threejs.org), con ayuda de IA.

## Uso

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
```

Necesita Node 22.23.4 o superior.

## Dónde está cada cosa

- `src/components/`: los textos de cada sección.
- `src/styles/`: colores, páginas y cuarto.
- `src/scripts/cuarto/`: la escena 3D (muebles, balda, personaje, pantallas y cámara).

Three.js está fijado en la versión 0.128: las posteriores cambian cómo se calculan la luz y los colores.

Si el navegador no puede mostrar 3D, la web se ve como una página normal.

## Créditos

- Modelo «[EVA-01](https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea)» de AngryBearr, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Simplificado y con colores ajustados.
- Letra [Gabarito](https://fonts.google.com/specimen/Gabarito), con licencia OFL.
