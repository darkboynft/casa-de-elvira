/* =========================================================
   levels.js — Definición de niveles, cinemáticas de transición,
   pistas contextuales y final del juego.

   Para añadir un nivel nuevo:
   1. Crea js/levelN.js que registre sus estancias con Scenes.register().
   2. Añade aquí su entrada en `defs` (sala inicial, textos, pistas).
   3. Termínalo llamando a Main.startChase({... onWin: Main.finishLevel}).
   4. Incluye el script en index.html antes de main.js.
   ========================================================= */
const Levels = (() => {
  const { S, R, text, glow, disc } = Gfx;
  const A = Scenes.art;
  const W = 320, H = 180;
  const F = k => G.flag(k);

  /** Fotograma "cartel de nivel" */
  const titleCard = (n, name) => ({
    draw: t => {
      R(0, 0, W, H, '#000'); const g = Gfx.ctx();
      g.globalAlpha = Math.min(1, t * 1.1); text('NIVEL ' + n, 160, 62, S.r5, 'center', 16);
      g.globalAlpha = Math.min(1, Math.max(0, t - 0.5) * 1.1); text(name.toUpperCase(), 160, 96, S.w, 'center', 8);
      g.globalAlpha = 1;
    },
    text: 'Nivel ' + n + ' — ' + name
  });

  /** Camioneta sencilla para las cinemáticas */
  function truck(x, y, t) {
    R(x, y - 20, 36, 20, '#2f4a31'); R(x + 34, y - 38, 34, 38, '#2f4a31'); R(x + 38, y - 32, 24, 14, '#10243a');
    R(x + 68, y - 16, 20, 16, '#243a26'); R(x - 4, y - 8, 4, 8, '#9a9a9a');
    const w = Math.round(Math.sin(t * 25));
    disc(x + 14, y, 8, '#06070c'); disc(x + 14, y, 3 + w, '#566078'); disc(x + 60, y, 8, '#06070c'); disc(x + 60, y, 3 + w, '#566078');
    glow(x - 4, y - 14, 60, '255,240,170', 0.3);
  }

  const defs = {
    1: {
      name: 'La casa', start: 'dormitorio', period: 70,
      startText: 'Estoy encerrado en un dormitorio frío. Debo encontrar la forma de salir. Pulsa «Pista» si no sé dónde mirar.',
      intro: Scenes.cinema.intro,
      outro: [
        { draw: t => { R(0, 0, W, H, '#05070d'); glow(160, 90, 120, '200,220,255', 0.25 + 0.1 * Math.sin(t * 6)); R(120, 30, 80, 120, '#9fb4cf'); R(124, 34, 72, 112, '#d8e4f4'); },
          text: 'La puerta cede de golpe. Aire frío, olor a pino... y a mis espaldas, la casa canturrea. Salgo al porche y la puerta se cierra de un portazo.' },
        { draw: t => A.drawForest(t, { walkers: false }),
          text: 'Delante, un jardín de flores demasiado perfectas y una verja de hierro cerrada con cadenas. Todavía no he escapado: Elvira nunca deja marchar a sus invitados.' }
      ],
      hints: [
        { done: () => F('puerta_dorm'), vague: 'Tengo que salir de este dormitorio. La cómoda tiene un candado y la nota de Marta habla de relojes.', strong: 'El reloj de pared marca las 3:15. Prueba 315 en el candado de la cómoda.' },
        { done: () => F('biblio_abierta'), vague: 'La biblioteca está cerrada con llave. Quizá la guarde alguien en la cocina...', strong: 'Lata + abrelatas = sardinas para el gato. Después abre la alacena para coger la llave.' },
        { done: () => F('got_diario'), vague: 'El cuervo vigila el diario del escritorio. Algo brillante lo distraería.', strong: 'Coge el espejo de mano de la consola del pasillo y úsalo con el cuervo.' },
        { done: () => F('got_palanca'), vague: 'Necesito una palanca. El sótano tiene un baúl, pero está oscuro y vigilado por una rata.', strong: 'Linterna + pilas (radio). Queso de la nevera para la rata. Candado: 1931 (retrato).' },
        { done: () => F('power_off'), vague: 'Hay que cortar la corriente en el cuadro eléctrico del sótano. El orden sale de la canción.', strong: 'Orden: Luna, Ojo, Llave, Sol (bordado de la cocina).' },
        { done: () => false, vague: 'Con la luz cortada, la palanca puede con los tablones de la puerta de la calle.', strong: 'Usa la palanca con la puerta de la calle y pulsa el picaporte.' }
      ]
    },
    2: {
      name: 'Los terrenos de Elvira', start: 'jardin', period: 62,
      startText: 'Respiro. Pero la verja está cerrada con una cadena y desde la casa me observan. Hay que encontrar algo que corte el metal.',
      intro: [titleCard(2, 'Los terrenos de Elvira')],
      outro: [
        { draw: t => A.drawForest(t, { run: (t * 30) % 200 }),
          text: 'La verja cede. Corro por el camino sin mirar atrás... hasta que veo luz entre los pinos: una cabaña, una capilla y una vieja camioneta cubierta de hojas.' }
      ],
      hints: [
        { done: () => F('got_llave_caja'), vague: 'El invernadero esconde una llave. Las macetas deben regarse en el orden de los colores del día (placa del reloj de sol).', strong: 'Rojas, amarillas, naranjas y violetas, en ese orden.' },
        { done: () => F('got_hueso'), vague: 'Algo claro brilla en el fondo del pozo. Necesito un cubo atado a una cuerda.', strong: 'Cubo (jardín) + cuerda (invernadero). Úsalo en el pozo.' },
        { done: () => F('cobertizo_abierto'), vague: 'El perro vigila el cobertizo. Un hueso lo distraería, y el candado de ruedas tiene una pista en un bolsillo.', strong: 'Hueso al perro. Ruedas: ojo, llave, sol (nota de Pablo en el espantapájaros).' },
        { done: () => F('got_cortapernos'), vague: 'La caja de herramientas del cobertizo está cerrada con una llave pequeña.', strong: 'Usa la llavecita del invernadero con la caja roja.' },
        { done: () => false, vague: 'Con el cortapernos puedo cortar la cadena de la verja.', strong: 'Usa el cortapernos con la verja y empuja con todas tus fuerzas.' }
      ]
    },
    3: {
      name: 'El camino del bosque', start: 'sendero', period: 55,
      startText: 'Una camioneta vieja. Según Aurelio, solo le faltan gasolina, una batería y la llave. Tengo que encontrarlas antes de que ella llegue.',
      intro: [titleCard(3, 'El camino del bosque')],
      outro: [],
      hints: [
        { done: () => F('cabana_abierta'), vague: 'La cabaña tiene un candado de cuatro dígitos. En el camino hay un año grabado en piedra.', strong: 'La lápida de Aurelio dice 1974.' },
        { done: () => F('got_llave_contacto'), vague: 'La llave de contacto está escondida «bajo la música». La capilla tiene un órgano y una partitura.', strong: 'Mi, Sol, Si, La, Sol, Mi, Fa, Mi en el órgano.' },
        { done: () => F('got_bateria'), vague: 'La batería está en la cripta, bajo un enjambre de murciélagos que temen al fuego.', strong: 'Palo (sendero) + mantel (altar) + cerillas (cabaña) = antorcha. Baja con la linterna encendida.' },
        { done: () => F('got_bidon'), vague: 'Aún me falta la gasolina. La cabaña tiene un bidón.', strong: 'Coge el bidón rojo de la cabaña.' },
        { done: () => false, vague: 'Ya tengo todo: gasolina, batería y llave. A la camioneta.', strong: 'Usa cada pieza con la camioneta y pisa el acelerador.' }
      ]
    }
  };
  const count = Object.keys(defs).length;

  /** Cinemática final: la huida en camioneta */
  const finalFrames = [
    { draw: t => { A.drawForest(t, {}); truck(((t * 55) % 460) - 110, 160, t); },
      text: 'El motor ruge. Elvira se desvanece entre los faros, con su farol y su sonrisa de abuelita... y la camioneta salta hacia el camino.' },
    { draw: t => { A.drawForest(t, { dawn: true }); truck(((t * 45) % 440) - 100, 162, t); },
      text: 'Conduzco hasta que sale el sol. Marta, Pablo, Lucía... os recordaré siempre. Y a Aurelio, que dejó la camioneta lista.' },
    { draw: t => A.drawHouse(t, { dawn: true, wave: true }),
      text: 'Desde una ventana lejana, una anciana me dice adiós con la mano... y sonríe. Nadie me creerá. Pero estoy vivo.' }
  ];

  /** Siguiente pista según el progreso (strong = pista concreta) */
  function hint(strong) {
    const lv = defs[G.state.level], h = lv.hints.find(x => !x.done());
    return h ? { id: lv.hints.indexOf(h), text: strong ? h.strong : h.vague } : null;
  }

  return { defs, count, hint, finalFrames, titleCard };
})();
