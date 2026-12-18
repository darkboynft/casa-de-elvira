# La Casa de Elvira

Escape room de terror en formato aventura gráfica (point and click), en español, con pixel art dibujado por código (Canvas) y sonido sintetizado (Web Audio API). Sin imágenes ni audios externos, sin frameworks, sin build.

## Historia
Cuatro amigos se pierden en el bosque. Una anciana de sonrisa amable, Elvira, los lleva a su casa y les sirve té. Tú eres el único superviviente: despiertas encerrado en un dormitorio. Los rastros de tus amigos (notas, diarios, fotos, abrigos) cuentan lo ocurrido. Debes escapar antes de que ella te atrape. Tres niveles (la casa, los terrenos y el camino del bosque), unos 45-70 minutos.

## Cómo jugar
- **Clic / toque** en las zonas de la escena para examinar o recoger. Las puertas cambian de estancia.
- **Inventario** (barra inferior): toca un objeto para seleccionarlo y luego toca una zona para usarlo. Toca otro objeto para combinarlos. Con una nota seleccionada, pulsa **Leer**.
- **Pista**: resalta las zonas interactivas y da una pista del objetivo; una segunda pulsación da una pista clara, pero Elvira se acerca.
- **Pantalla completa**: botón del juego o tecla **F**. Teclas: **M** sonido, **H** pista.
- **Esc** o clic derecho: deseleccionar objeto. **Sonido**: silencia/activa el audio.
- **Peligro**: el medidor ELVIRA sube con el tiempo y con los errores. Al llegar al máximo, haz clic en el escondite marcado antes de que acabe la cuenta atrás, o es Game Over (puedes reintentar).
- El juego se guarda solo (localStorage); usa **Continuar** en el menú.

## Guía de victoria (spoilers)
### Nivel 1 — La casa
1. **Dormitorio:** coge la *linterna* y la *nota de Marta*. El reloj marca 3:15 → candado de la cómoda **315** → *llave oxidada*.
2. **Cocina:** *pilas* (radio), *lata* (despensa), *abrelatas* (cajón), *queso* (nevera). Linterna + pilas; lata + abrelatas. Sardinas al **gato** → alacena → *llave de la biblioteca*. El **bordado** dice: «Luna, ojo, llave, sol».
3. **Pasillo:** *espejo de mano*. **Biblioteca:** espejo al **cuervo** → *diario de Lucía*. El retrato dice **1931**.
4. **Sótano:** queso a la **rata** → baúl **1931** → *palanca*. Cuadro eléctrico: **Luna, Ojo, Llave, Sol**.
5. **Puerta de la calle:** con la luz cortada, palanca → pulsa el picaporte 4 veces.

### Nivel 2 — Los terrenos de Elvira
1. **Jardín:** coge el *cubo*, la *nota de Pablo* (espantapájaros) y lee la placa del **reloj de sol** (rojo, amarillo, naranja, violeta).
2. **Invernadero:** coge la *cuerda* y riega las macetas en ese orden → *llave pequeña*.
3. Cubo + cuerda → úsalo en el **pozo** → *hueso*.
4. **Huerto:** hueso al **perro esquelético**. Candado de ruedas del cobertizo: **ojo, llave, sol**.
5. **Cobertizo:** llave pequeña en la caja roja → *cortapernos*. Corta la cadena de la **verja** y empuja 5 veces.

### Nivel 3 — El camino del bosque
1. **Sendero:** coge el *palo*. La lápida dice **1974** → candado de la **cabaña**.
2. **Cabaña:** *cerillas* y *bidón*. Lee la nota de los murciélagos.
3. **Capilla:** *mantel* del altar. Órgano: **Mi, Sol, Si, La, Sol, Mi, Fa, Mi** → *llave de contacto*.
4. Palo + mantel → + cerillas = *antorcha*. **Cripta** (baja con la linterna): antorcha a los **murciélagos** → *batería*.
5. **Camioneta:** bidón, batería y llave → arranca y pulsa 6 veces para acelerar.

## Móvil y tablet
El juego se adapta solo: vertical (inventario en cuadrícula bajo la escena), horizontal (inventario en panel lateral) y escritorio. En móvil usa **Pantalla completa**. También es instalable (PWA): en Android, menú → «Instalar aplicación»; en iPhone, Compartir → «Añadir a pantalla de inicio». Una vez cargado funciona sin conexión. Tocar una nota o diario del inventario lo abre directamente para leerlo.

En **horizontal** la escena ocupa toda la altura de la pantalla, el diálogo se superpone sobre la imagen y el panel lateral lleva inventario y botones grandes. Además: zonas táctiles con margen extra para acertar con el dedo, vibración en los sustos (si el sonido está activado), la pantalla no se apaga durante la partida y el audio se pausa al cambiar de pestaña.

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
js/scenes.js      nivel 1, zonas interactivas, cinemáticas, registro de estancias
js/level2.js      nivel 2: jardín, invernadero, huerto, cobertizo
js/level3.js      nivel 3: sendero, cabaña, capilla, cripta
js/levels.js      niveles: textos, transiciones, pistas y final
manifest.json, sw.js, icons/   instalación PWA y modo sin conexión
js/main.js        arranque, bucle, peligro y finales
```
Para añadir un nivel: crea `js/levelN.js` con sus estancias (`Scenes.register`), descríbelo en `levels.js` y termínalo con `Main.startChase({... onWin: Main.finishLevel})`. Si cambias archivos al publicar, sube el nombre de `CACHE` en `sw.js`.

## Créditos y licencia
Diseño, código y arte generados con Claude. Fuente *Press Start 2P* (Google Fonts, licencia OFL; si no carga se usa una monoespaciada). Licencia MIT.
