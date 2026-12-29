# Portfolio de Deimar

Mi portfolio: un cuarto en 3D que sirve de menú. Se ve en **[dey-y.github.io](https://dey-y.github.io)**. Hecho con [Astro](https://astro.build) y [Three.js](https://threejs.org), con ayuda de IA.

## Uso

```sh
npm install
npm run dev      # http://localhost:4321
npm run build    # genera dist/
```

Necesita Node 22.23.4 o superior.

## Añadir un proyecto

1. Copia `src/content/proyectos/_plantilla.md` con otro nombre, sin espacios ni `_` delante: `mi-proyecto.md`.
2. Rellénalo. La propia plantilla explica cada dato.

No hay que tocar nada más. Si falta algo obligatorio, `npm run build` dice qué es y en qué archivo.

Los textos de «Sobre mí» están en `src/content/sobre_mi.md`.

## Publicar

Cada cambio que se sube a `main` se publica solo en GitHub Pages (`.github/workflows/publicar.yml`).

## Dónde está cada cosa

```
src/
├── content/          textos: proyectos y «Sobre mí»
├── components/       las secciones de la página
├── styles/           un archivo de estilos por sección
└── scripts/
    ├── web/          botón de la luz y barra de proyectos
    └── cuarto/       la escena 3D
        ├── index.js      punto de partida: une todo y lo pone en marcha
        ├── construir.js  coloca los objetos en el cuarto
        ├── base/         luces, colores y piezas básicas (caja, cilindro…)
        ├── muebles/      cama, tele, lámpara, armario de red…
        ├── escritorio/   mesa, monitor, portátil, teclado, silla…
        ├── balda/        figuras y mangas
        ├── personaje/    el muñeco
        ├── dibujos/      lo que se ve en las pantallas y en la ventana
        └── movimiento/   rutina del personaje, cámara y controles
```

Three.js está fijado en la versión 0.128: las posteriores cambian cómo se calculan la luz y los colores.

Si el navegador no puede mostrar 3D, la web se ve como una página normal.

## Créditos

- Modelo «[EVA-01](https://sketchfab.com/3d-models/eva-01-5be173cb71c24a93827fb3fd1de593ea)» de AngryBearr, con licencia [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/deed.es). Simplificado y con colores ajustados.
- Letra [Gabarito](https://fonts.google.com/specimen/Gabarito), con licencia OFL.
