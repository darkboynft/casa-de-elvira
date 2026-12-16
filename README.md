# La Casa de Elvira

Escape room de terror en formato aventura gráfica (point and click), en español, con pixel art dibujado por código (Canvas) y sonido sintetizado (Web Audio API). Sin imágenes ni audios externos, sin frameworks, sin build.

## Historia
Cuatro amigos se pierden en el bosque. Una anciana de sonrisa amable, Elvira, los lleva a su casa y les sirve té. Tú eres el único superviviente: despiertas encerrado en un dormitorio. Los rastros de tus amigos (notas, diarios, fotos, abrigos) cuentan lo ocurrido. Debes escapar antes de que ella te atrape. Duración: 20-30 minutos.

## Cómo jugar
- **Clic / toque** en las zonas de la escena para examinar o recoger. Las puertas cambian de estancia.
- **Inventario** (barra inferior): toca un objeto para seleccionarlo y luego toca una zona para usarlo. Toca otro objeto para combinarlos. Con una nota seleccionada, pulsa **Leer**.
- **Pista**: resalta unos segundos las zonas interactivas.
- **Esc** o clic derecho: deseleccionar objeto. **Sonido**: silencia/activa el audio.
- **Peligro**: el medidor ELVIRA sube con el tiempo y con los errores. Al llegar al máximo, haz clic en el escondite marcado antes de que acabe la cuenta atrás, o es Game Over (puedes reintentar).
- El juego se guarda solo (localStorage); usa **Continuar** en el menú.

## Guía de victoria (spoilers)
1. **Dormitorio:** coge la *linterna* (cómoda) y la *nota de Marta* (cama). El reloj marca 3:15 → candado de la cómoda **315** → *llave oxidada* → abre la puerta.
2. **Cocina:** *pilas* (radio), *lata* (despensa), *abrelatas* (cajón), *queso* (nevera). Linterna + pilas; lata + abrelatas. Usa las sardinas con el **gato** → abre la alacena → *llave de la biblioteca*. Lee el **bordado**: «Luna, ojo, llave, sol».
3. **Pasillo:** coge el *espejo de mano*. Abre la biblioteca con su llave.
4. **Biblioteca:** usa el espejo con el **cuervo** → coge el *diario de Lucía* (pistas). El retrato dice **1931**.
5. **Sótano** (necesita linterna con pilas): usa el queso con la **rata** → baúl con código **1931** → *palanca*. Cuadro eléctrico: pulsa **Luna, Ojo, Llave, Sol** (un fallo da chispazos y sube el peligro).
6. **Puerta de la calle:** con la luz cortada, usa la palanca en ella; luego pulsa el picaporte 4 veces antes de que Elvira llegue.

## Ejecutar en local
Abre `index.html` con el navegador (doble clic). Funciona sin servidor. Opcional: `python3 -m http.server` y visita `http://localhost:8000`.

## Publicar en GitHub Pages
1. Crea un repositorio en GitHub y sube estos archivos a la raíz (`index.html`, `css/`, `js/`, `README.md`).
2. En el repositorio: **Settings → Pages**.
3. En *Build and deployment* elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`. Guarda.
4. En un minuto tendrás el juego en `https://TU-USUARIO.github.io/NOMBRE-REPO/`.

## Estructura
```
index.html        página y contenedores
css/style.css     estilos pixelados y responsive
js/state.js       estado global y guardado
js/audio.js       sonido (Web Audio)
js/draw.js        motor gráfico, criaturas y efectos
js/items.js       objetos, inventario y combinaciones
js/ui.js          diálogo, inventario, modales
js/puzzles.js     candados, panel de símbolos y textos de pistas
js/scenes.js      estancias, zonas interactivas, cinemáticas
js/main.js        arranque, bucle, peligro y finales
```
Para añadir una estancia: crea su `draw`/`hotspots` y regístrala en `rooms` (scenes.js); enlázala con `go('id')` desde otra.

## Créditos y licencia
Diseño, código y arte generados con Claude. Fuente *Press Start 2P* (Google Fonts, licencia OFL; si no carga se usa una monoespaciada). Licencia MIT.
