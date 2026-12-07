# Un día con Benito

Página de fan estática (HTML, CSS y JS, sin build) con los ocho álbumes de estudio de Bad Bunny.
La idea: la discografía es un solo día en Puerto Rico y cada álbum sale como el sol a la hora que le toca.

- Abrí `index.html` en el navegador; no necesita servidor.
- Hace falta internet: GSAP, Lenis y las fuentes vienen de CDN, y los adelantos de 30 segundos de Apple Music (API pública de iTunes).
- Las portadas están en `assets/covers`. Los datos (hora, textos, canciones) están en `js/data.js`.
- El cielo es un shader en `js/sky.js`; los colores por hora están en la tabla `KEYS`.
- `DESIGN.md` tiene el concepto y el sistema de diseño.
