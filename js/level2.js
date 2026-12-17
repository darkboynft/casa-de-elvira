/* =========================================================
   level2.js — NIVEL 2: Los terrenos de Elvira
   Estancias: jardín (nexo y verja), invernadero, huerto, cobertizo.

   Cadena de puzles:
   1. Jardín: placa del reloj de sol (orden de colores), nota de Pablo
      (orden de símbolos) y cubo.
   2. Invernadero: cuerda + regar las macetas en orden -> llave pequeña.
   3. Cubo + cuerda -> sacar un hueso del pozo.
   4. Huerto: el hueso distrae al perro esquelético; candado de ruedas
      (ojo, llave, sol) abre el cobertizo.
   5. Cobertizo: caja de herramientas (llave pequeña) -> cortapernos.
   6. Cortapernos en la cadena de la verja -> persecución final.
   ========================================================= */
(() => {
  const { S, R, disc, line, dither, glow, rng } = Gfx;
  const A = Scenes.art, hs = A.hs;
  const W = 320, H = 180;
  const F = k => G.flag(k);
  const say = (t, k) => UI.say(t, k);
  const has = Items.has, go = Scenes.go;

  /* ---------- Piezas comunes de exterior (también las usa el nivel 3) ---------- */
  function nightSky() {
    A.sky(A.NIGHT); disc(270, 28, 13, '#aeb8c8'); disc(275, 25, 3, '#8f9bb0'); disc(264, 32, 2, '#8f9bb0');
    const r = rng(9);
    for (let i = 0; i < 26; i++) A.pine(i * 13 + ((r() * 6) | 0), 104, 30 + ((r() * 18) | 0), '#070b14');
  }
  function grass(y0, base = '#0c1710', alt = '#12221a') {
    R(0, y0, W, H - y0, base); dither(0, y0, W, H - y0, alt);
    const r = rng(4);
    for (let i = 0; i < 150; i++) R((r() * W) | 0, y0 + 4 + ((r() * (H - y0 - 6)) | 0), 1, 2, '#1c3a22');
  }
  function fireflies(t, n = 7) {
    for (let i = 0; i < n; i++) {
      const x = (i * 47 + t * (4 + i)) % W, y = 100 + Math.sin(t * 0.8 + i * 2) * 16 + (i % 3) * 8;
      const a = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
      R(x, y, 2, 2, `rgba(190,230,110,${a})`); glow(x + 1, y + 1, 7, '190,230,110', 0.25 * a);
    }
  }
  /** Silueta de Elvira que cruza el fondo (evento ambiental) */
  function silhouette(t, y = 120) {
    if (G.fx.shadow <= 0) return;
    const p = 1 - G.fx.shadow / 3, x = 20 + p * 260, g = Gfx.ctx();
    g.globalAlpha = 0.9;
    R(x - 9, y - 38, 18, 38, '#010103'); R(x - 6, y - 50, 12, 12, '#010103'); R(x - 3, y - 54, 6, 5, '#010103'); R(x + 9, y - 30, 4, 14, '#010103');
    glow(x + 14, y - 20, 28, '255,200,90', 0.2); g.globalAlpha = 1;
  }
  A.nightSky = nightSky; A.grass = grass; A.fireflies = fireflies; A.silhouette = silhouette;

  /* =======================================================
     JARDÍN
     ======================================================= */
  const J = {
    inver: { x: 4, y: 66, w: 60, h: 58 }, espanta: { x: 64, y: 64, w: 34, h: 60 }, pozo: { x: 100, y: 70, w: 40, h: 54 },
    cubo: { x: 142, y: 108, w: 16, h: 14 }, reloj: { x: 158, y: 94, w: 26, h: 30 }, huerto: { x: 198, y: 76, w: 30, h: 48 },
    verja: { x: 234, y: 60, w: 74, h: 64 }, hide: { x: 96, y: 118, w: 50, h: 36 }
  };

  function bgJardin() {
    nightSky(); grass(100);
    // verja de hierro a todo lo ancho
    R(0, 96, W, 2, '#1a1e2a'); R(0, 114, W, 2, '#1a1e2a');
    for (let x = 0; x < W; x += 6) { R(x, 88, 2, 34, '#10141c'); R(x, 86, 2, 2, '#2a3140'); }
    // sendero de tierra
    R(110, 122, 170, 58, '#231c15'); dither(110, 122, 170, 58, '#1a1510');
    // invernadero (silueta con cristales)
    R(4, 70, 60, 54, '#0c1c20'); R(4, 62, 60, 8, '#0e2226'); R(10, 56, 48, 6, '#0e2226');
    for (let x = 4; x < 64; x += 10) R(x, 56, 1, 68, '#2a4a4c');
    R(4, 96, 60, 1, '#2a4a4c'); glow(34, 96, 50, '140,220,170', 0.13);
    // pozo
    R(104, 100, 32, 22, '#3a4152'); R(104, 100, 32, 3, '#566078');
    for (let y = 106; y < 122; y += 5) R(104, y, 32, 1, '#2a3040');
    R(106, 78, 3, 24, '#4a3825'); R(131, 78, 3, 24, '#4a3825'); R(100, 72, 40, 8, '#3d2d1c'); R(102, 70, 36, 3, '#664c2d');
    R(118, 80, 2, 10, S.s4); R(116, 90, 6, 3, S.s4);
    // reloj de sol
    R(164, 110, 14, 12, '#3a4152'); R(160, 104, 22, 6, '#566078'); R(160, 104, 22, 1, '#7d8499'); R(170, 94, 2, 10, S.s4);
    // espantapájaros
    R(80, 66, 3, 58, '#4a3825'); R(66, 84, 30, 3, '#4a3825');
    R(72, 86, 18, 22, '#2e3a2a'); R(72, 86, 18, 2, '#3b4a36'); R(76, 100, 4, 8, '#1a2418');
    disc(81, 72, 6, '#a88c5a'); R(75, 62, 12, 4, '#2a1c10'); R(72, 66, 18, 2, '#2a1c10');
    R(78, 71, 2, 2, S.k); R(83, 71, 2, 2, S.k); R(78, 76, 6, 1, S.k);
    R(64, 86, 4, 6, '#a88c5a'); R(94, 86, 4, 6, '#a88c5a');
    // portillo del huerto
    R(196, 70, 34, 54, '#1d2230'); R(200, 74, 26, 50, '#3d2d1c'); R(213, 74, 1, 50, '#24180e');
    R(200, 74, 26, 2, '#664c2d'); R(206, 94, 3, 4, S.y);
    // portón de la salida (hoja)
    R(236, 64, 10, 58, '#1d2230'); R(296, 64, 10, 58, '#1d2230'); R(234, 62, 14, 4, '#2a3140'); R(294, 62, 14, 4, '#2a3140');
  }

  function drawJardin(t) {
    Gfx.blit(Gfx.bake('jardin', bgJardin));
    // hoja del portón: cerrada con cadena o abierta si se cortó
    if (!F('cadena_cortada')) {
      for (let x = 248; x < 296; x += 5) { R(x, 70, 2, 52, '#161a26'); R(x, 68, 2, 2, '#2a3140'); }
      R(248, 84, 48, 2, '#161a26'); R(248, 108, 48, 2, '#161a26');
      line(250, 92, 292, 100, '#5a6478', 2); line(250, 100, 292, 92, '#5a6478', 2); R(268, 94, 7, 8, S.s4); R(270, 96, 3, 3, S.k);
    } else {
      R(248, 70, 48, 52, '#05080d');
      for (let x = 238; x < 250; x += 5) { R(x, 70, 2, 52, '#161a26'); }
      line(252, 120, 262, 118, '#5a6478', 2); line(290, 121, 280, 119, '#5a6478', 2);
    }
    if (!F('got_cubo')) { R(146, 112, 10, 9, S.n5); R(146, 112, 10, 1, S.w); R(147, 108, 1, 4, S.n4); R(154, 108, 1, 4, S.n4); R(147, 108, 8, 1, S.n4); }
    fireflies(t); silhouette(t);
    // farol lejano de Elvira en la casa (parpadea)
    if (Math.sin(t * 1.5) > 0.2) { R(300, 104, 3, 3, S.y); glow(301, 105, 14, '255,200,90', 0.2); }
  }

  /** Llamada al finalizar el nivel 2: persecución en la verja */
  function level2Chase() {
    Main.startChase({
      room: 'jardin', y: 126, need: 5, max: 9, target: 'verja', label: '¡EMPUJA LA VERJA!',
      msg: '¡Elvira corre hacia mí con el farol en alto! ¡Empuja la verja con todas tus fuerzas!',
      onWin: () => Main.finishLevel()
    });
  }

  const jardinHotspots = () => [
    !F('got_cubo') && hs('cubo', J.cubo, 'Cubo', () => {
      G.set('got_cubo'); Items.add('cubo'); say('Un cubo de zinc tirado junto al pozo. Está abollado, pero sirve.');
    }),
    hs('invernadero', J.inver, 'Invernadero', () => go('invernadero')),
    hs('espanta', J.espanta, 'Espantapájaros', () => {
      if (!F('got_nota_pablo')) {
        G.set('got_nota_pablo'); Items.add('nota_pablo');
        say('En el bolsillo del espantapájaros hay un papel mojado. ¡Es la letra de Pablo! Selecciónalo y pulsa «Leer».');
      } else say('El espantapájaros me mira con su sonrisa de trapo. Juraría que su cabeza se ha girado un poco.');
    }),
    hs('pozo', J.pozo, 'Pozo', () => {
      if (F('got_hueso')) say('Del fondo del pozo sube un susurro: «Cielo...». Mejor no asomarse más.');
      else say('Un pozo muy hondo. Al fondo, algo claro brilla en el agua negra. Necesito algo para bajar a buscarlo.');
    }, id => {
      if (id === 'cubo_soga') {
        G.set('got_hueso'); Items.remove('cubo_soga'); Items.add('hueso'); Sound.sfx.creak();
        say('Bajo el cubo con la cuerda... y subo un hueso enorme, limpio y blanquísimo. Ruego que sea de animal.'); return true;
      }
      if (id === 'cubo') { say('El cubo solo no llega al fondo. Necesito atarlo a una cuerda.'); return true; }
      return false;
    }),
    hs('reloj', J.reloj, 'Reloj de sol', () => { Sound.sfx.click(); Puzzles.readDoc('reloj_sol'); }),
    hs('huerto', J.huerto, 'Portillo al huerto', () => go('huerto')),
    hs('verja', J.verja, 'Verja', () => {
      if (G.chase) { Main.chaseClick(); return; }
      if (F('cadena_cortada')) { level2Chase(); return; }
      Sound.sfx.click();
      say('La verja de hierro, cerrada con una cadena gruesa y un candado enorme. Más allá, el camino del bosque. Necesito algo que corte el metal.');
    }, id => {
      if (id !== 'cortapernos') return false;
      G.set('cadena_cortada'); Items.remove('cortapernos'); Sound.sfx.plank(); Sound.sfx.bang();
      G.lockUntil = performance.now() + 1400; G.fx.flicker = 0.6;
      say('¡CRAC! La cadena cae al suelo. Pero el estruendo ha despertado a la casa: una luz se enciende en el piso de arriba...', 'warn');
      setTimeout(level2Chase, 1400); return true;
    })
  ];

  /* =======================================================
     INVERNADERO
     ======================================================= */
  const I = {
    armario: { x: 12, y: 40, w: 50, h: 84 }, macetas: { x: 84, y: 70, w: 156, h: 38 }, tierra: { x: 88, y: 108, w: 148, h: 16 },
    cuerda: { x: 248, y: 54, w: 28, h: 40 }, cartel: { x: 100, y: 16, w: 120, h: 26 }, puerta: { x: 278, y: 44, w: 34, h: 80 },
    hide: { x: 96, y: 124, w: 140, h: 30 }
  };
  const FLOWERS = [{ id: 'rojo', c: '#b5382f' }, { id: 'amarillo', c: '#d9c25a' }, { id: 'naranja', c: '#d9843a' }, { id: 'violeta', c: '#7a4a9a' }];

  function bgInver() {
    R(0, 0, W, 122, '#0a161a');
    for (let x = 0; x < W; x += 40) R(x, 0, 2, 122, '#1c3a3c');
    for (let y = 0; y < 122; y += 30) R(0, y, W, 2, '#1c3a3c');
    disc(290, 26, 9, '#aeb8c8'); glow(290, 26, 70, '170,200,220', 0.15);
    const r = rng(12);
    for (let i = 0; i < 26; i++) { const x = (r() * W) | 0, h = 10 + ((r() * 30) | 0); R(x, 0, 1, h, '#1f4a2a'); R(x - 1, h, 3, 2, '#2f6a3a'); }
    R(0, 122, W, 58, '#16251f');
    for (let x = 0; x < W; x += 20) R(x, 122, 1, 58, '#0e1a15'); for (let y = 122; y < H; y += 14) R(0, y, W, 1, '#0e1a15');
    // mesa
    R(80, 100, 164, 6, S.s3); R(80, 100, 164, 1, S.s4); R(84, 106, 4, 18, S.s2); R(236, 106, 4, 18, S.s2);
    // cartel
    R(100, 16, 120, 26, S.s3); R(102, 18, 116, 22, S.s2); for (let i = 0; i < 5; i++) R(110 + i * 20, 24 + (i % 2) * 6, 14, 2, S.s5);
    // armario de cristal
    R(12, 40, 50, 84, S.s3); R(15, 44, 44, 76, '#0a0f14'); R(36, 44, 1, 76, S.s2);
    // puerta de cristal
    A.doorFrame(278, 44, 34, 80); R(278, 44, 34, 80, '#0e2226'); R(280, 46, 30, 76, '#143034'); R(294, 46, 1, 76, '#2a4a4c');
    // gancho
    R(256, 50, 3, 6, S.n5);
  }

  function drawInver(t) {
    Gfx.blit(Gfx.bake('inver', bgInver));
    // macetas con flores (brillan cuando el puzle está resuelto)
    FLOWERS.forEach((f, i) => {
      const x = 92 + i * 38, ok = F('macetas_ok');
      R(x, 90, 20, 12, '#7a4a2a'); R(x - 1, 88, 22, 3, '#8f5a32'); R(x + 9, 76, 2, 14, '#2f6a3a');
      R(x + 3, 80, 5, 3, '#2f6a3a'); R(x + 12, 82, 5, 3, '#2f6a3a');
      disc(x + 10, 74, 5, f.c); disc(x + 10, 74, 2, S.y);
      if (ok) glow(x + 10, 74, 20, '255,230,160', 0.2 + 0.08 * Math.sin(t * 4 + i));
    });
    // cuerda colgada
    if (!F('got_cuerda')) { disc(264, 68, 8, S.s4); disc(264, 68, 4, '#0a161a'); R(262, 76, 2, 14, S.s4); R(268, 76, 2, 10, S.s4); }
    // armario: abierto cuando se riegan las macetas
    if (F('macetas_ok')) {
      R(15, 44, 44, 76, '#05080c'); R(15, 44, 10, 76, S.s2);
      R(30, 60, 24, 2, S.s2); R(30, 90, 24, 2, S.s2);
      if (!F('got_llave_caja')) { R(38, 80, 9, 2, S.w); R(36, 78, 4, 4, S.w); glow(40, 80, 16, '255,255,230', 0.3); }
    } else { R(15, 44, 44, 76, 'rgba(20,40,40,.6)'); R(30, 80, 12, 8, S.n5); R(34, 83, 4, 3, S.k); }
    A.fireflies(t, 4); A.silhouette(t);
  }

  const inverHotspots = () => [
    !F('got_cuerda') && hs('cuerda', I.cuerda, 'Cuerda', () => {
      G.set('got_cuerda'); Items.add('cuerda'); say('Una cuerda larga y resistente, colgada de un gancho. Me será útil.');
    }),
    hs('armario', I.armario, 'Armario de cristal', () => {
      if (!F('macetas_ok')) { Sound.sfx.error(); say('Un armarito de cristal cerrado con un mecanismo que no es una cerradura. En una placa pone: «Que florezcan como el día».'); return; }
      if (!F('got_llave_caja')) { G.set('got_llave_caja'); Items.add('llave_caja'); say('Dentro del armario, sobre un lecho de pétalos, hay una llavecita plateada.'); return; }
      say('El armario está vacío, salvo por pétalos secos.');
    }),
    hs('macetas', I.macetas, 'Macetas', () => {
      if (F('macetas_ok')) { say('Las cuatro flores brillan, abiertas de par en par. Huelen a algo dulce... demasiado dulce.'); return; }
      Puzzles.colors({
        title: 'Regar las macetas', order: ['rojo', 'amarillo', 'naranja', 'violeta'],
        items: [{ id: 'violeta', label: 'Violetas', color: '#7a4a9a' }, { id: 'rojo', label: 'Rojas', color: '#b5382f' },
          { id: 'naranja', label: 'Naranjas', color: '#d9843a' }, { id: 'amarillo', label: 'Amarillas', color: '#d9c25a' }],
        hint: 'Cuatro macetas que regar, una detrás de otra. ¿En qué orden se suceden los colores del día?',
        onPress() { Sound.sfx.click(); Sound.tone(500 + Math.random() * 300, 0.12, 'sine', 0.06); },
        onSuccess() {
          G.set('macetas_ok'); Sound.sfx.creak();
          say('Las flores se abren una tras otra, y el armario de cristal se abre con un clic.');
        },
        onFail() {
          say('Las flores se marchitan de golpe y todo huele a podrido. Elvira ha debido notarlo...', 'warn'); Main.raiseDanger(1);
        }
      });
    }),
    hs('tierra', I.tierra, 'Tierra removida', () => say('Tierra recién removida bajo las macetas, con etiquetas clavadas: «Marta», «Pablo», «Lucía». Las flores crecen preciosas, demasiado. No pienso escarbar.')),
    hs('cartel', I.cartel, 'Cartel', () => say('Un cartel de madera: «Invernadero de Aurelio y Elvira. Aquí florece todo lo que se cuida con cariño». Debajo, alguien tachó «cuida» y escribió «abona».')),
    hs('puerta', I.puerta, 'Jardín', () => go('jardin'))
  ];

  /* =======================================================
     HUERTO (perro esquelético)
     ======================================================= */
  const HU = {
    perro: { x: 140, y: 92, w: 52, h: 36 }, perrera: { x: 44, y: 90, w: 56, h: 36 }, surcos: { x: 104, y: 106, w: 108, h: 50 },
    cobert: { x: 244, y: 82, w: 34, h: 42 }, salida: { x: 0, y: 74, w: 36, h: 52 }, hide: { x: 76, y: 130, w: 64, h: 34 }
  };

  /** Perro esquelético. mode: 'guard' | 'chew' */
  function dog(x, y, mode, t) {
    const b = '#cbbd9f', d = '#2a2330';
    if (mode === 'chew') {
      R(x, y - 8, 28, 8, d); for (let i = 0; i < 5; i++) R(x + 2 + i * 5, y - 8, 2, 8, b);
      R(x + 26, y - 6, 12, 7, b); R(x + 34, y - 4, 8, 3, b); R(x + 33, y - 5, 2, 2, '#d8332f');
      R(x + 40, y - 2, 12, 3, S.w); R(x + 50, y - 4, 3, 3, S.w); R(x + 50, y, 3, 3, S.w);
      R(x - 6, y - 6, 8, 2, b); R(x + 3, y, 2, 3, b); R(x + 22, y, 2, 3, b);
      return;
    }
    const br = Math.round(Math.sin(t * 2.5));
    R(x + 3, y - 9, 2, 9, b); R(x + 9, y - 9, 2, 9, b); R(x + 24, y - 9, 2, 9, b); R(x + 30, y - 9, 2, 9, b);
    R(x + 2, y - 18 + br, 30, 9, d); for (let i = 0; i < 7; i++) R(x + 4 + i * 4, y - 18 + br, 2, 9, b); R(x + 2, y - 19 + br, 30, 1, b);
    R(x + 30, y - 25, 6, 10, b); R(x + 34, y - 31, 13, 11, b); R(x + 44, y - 27, 9, 6, b);
    R(x + 38, y - 29, 3, 3, d); R(x + 39, y - 28, 2, 2, '#d8332f'); R(x + 36, y - 35, 3, 5, b);
    R(x + 40, y - 21, 12, 3, d); for (let i = 0; i < 5; i++) R(x + 41 + i * 2, y - 22, 1, 2, b);
    R(x - 6, y - 19 + br, 9, 2, b); R(x - 8, y - 22 + br, 3, 4, b);
  }

  function bgHuerto() {
    nightSky(); grass(100);
    // vallado y portillo de vuelta
    R(0, 96, W, 2, '#1a1e2a'); for (let x = 0; x < W; x += 6) R(x, 90, 2, 28, '#10141c');
    R(0, 74, 38, 52, '#1d2230'); R(4, 78, 30, 48, '#3d2d1c'); R(18, 78, 1, 48, '#24180e'); R(8, 100, 3, 4, S.y);
    // surcos de tierra con plantas
    [[104, 108], [104, 120], [104, 134], [104, 150]].forEach(([x, y], i) => {
      R(x, y, 108, 6, '#1a120c'); R(x, y, 108, 1, '#2a1c10');
      for (let k = 0; k < 9; k++) { R(x + 4 + k * 12, y - 4, 2, 5, '#2f6a3a'); R(x + 2 + k * 12, y - 6, 6, 3, '#3b7d44'); }
    });
    // perrera
    R(44, 96, 56, 28, '#3d2d1c'); R(40, 88, 64, 10, '#24180e'); R(46, 84, 52, 6, '#24180e');
    R(58, 104, 28, 20, '#030406'); R(46, 98, 6, 26, '#2e2114');
    // cobertizo
    R(224, 62, 84, 62, '#3d2d1c'); for (let x = 224; x < 308; x += 7) R(x, 62, 1, 62, '#24180e');
    R(218, 50, 96, 14, '#24180e'); R(222, 46, 88, 6, '#1a1008');
    R(228, 72, 14, 14, '#05080d'); R(228, 72, 14, 14, '#0a1426'); R(234, 72, 1, 14, S.k); R(228, 78, 14, 1, S.k);
    A.doorFrame(244, 82, 34, 42); R(244, 82, 34, 42, '#2a1c10'); R(247, 86, 28, 18, '#33220f'); R(247, 108, 28, 14, '#33220f');
  }

  function drawHuerto(t) {
    Gfx.blit(Gfx.bake('huerto', bgHuerto));
    // candado de ruedas en la puerta del cobertizo
    if (!F('cobertizo_abierto')) { R(268, 98, 7, 9, S.n5); R(270, 100, 3, 3, S.k); R(269, 96, 1, 3, S.n5); R(273, 96, 1, 3, S.n5); }
    else { R(244, 82, 34, 42, '#05080c'); R(244, 82, 10, 42, '#2a1c10'); }
    if (!F('perro_distraido')) dog(146, 126, 'guard', t);
    else dog(58, 124, 'chew', t);
    A.fireflies(t, 5); A.silhouette(t);
  }

  const perroBloquea = () => {
    Sound.sfx.growl(); G.fx.hiss = 1.5;
    say('El perro esquelético se lanza hasta el final de su cadena. ¡Chasquea la mandíbula a un palmo de mi cara! No me deja pasar al cobertizo.', 'warn');
    if (!G.fx.hissCool) { G.fx.hissCool = true; setTimeout(() => { G.fx.hissCool = false; }, 6000); Main.raiseDanger(1); }
  };

  const huertoHotspots = () => [
    !F('perro_distraido') && hs('perro', HU.perro, 'Perro esquelético', perroBloquea, id => {
      if (id !== 'hueso') return false;
      G.set('perro_distraido'); Items.remove('hueso'); Sound.sfx.growl();
      say('Muestro el hueso y los ojos rojos del perro se encienden. Se lo lanzo a su caseta y corre a roerlo, olvidándose de mí. ¡Paso libre!'); return true;
    }),
    hs('cobertizo', HU.cobert, 'Cobertizo', () => {
      if (!F('perro_distraido')) return perroBloquea();
      if (F('cobertizo_abierto')) { go('cobertizo'); return; }
      Puzzles.dials({
        title: 'Candado de tres ruedas', symbols: ['sol', 'luna', 'ojo', 'llave'], code: ['ojo', 'llave', 'sol'],
        hint: 'Tres ruedas con símbolos. «Así abre», decía una nota de alguien que lo vio...',
        onSuccess() { G.set('cobertizo_abierto'); Sound.sfx.creak(); say('El candado se abre y la puerta del cobertizo chirría sola.'); }
      });
    }),
    hs('perrera', HU.perrera, 'Caseta', () => say('Una caseta con una cadena roída. Dentro, nombres arañados en la madera: «Rex», «Fido», «Nero»... y muchos más.')),
    hs('surcos', HU.surcos, 'Hortalizas', () => say('Hileras de verduras enormes y brillantes, regadas con algo oscuro. Crecen demasiado bien en esta tierra.')),
    hs('salida', HU.salida, 'Jardín', () => go('jardin'))
  ];

  /* =======================================================
     COBERTIZO
     ======================================================= */
  const CO = {
    caja: { x: 148, y: 68, w: 46, h: 26 }, cuaderno: { x: 28, y: 28, w: 24, h: 16 }, foto: { x: 236, y: 38, w: 30, h: 36 },
    banco: { x: 108, y: 92, w: 128, h: 34 }, puerta: { x: 6, y: 44, w: 34, h: 80 }, hide: { x: 112, y: 126, w: 120, h: 28 }
  };

  function bgCobertizo() {
    R(0, 0, W, 122, '#1c140c');
    for (let x = 0; x < W; x += 9) { R(x, 0, 1, 122, '#120c07'); if (x % 27 === 0) R(x + 3, 0, 1, 122, '#241a10'); }
    R(0, 114, W, 8, '#2a1c10'); R(0, 122, W, 58, '#140e08');
    for (let y = 122; y < H; y += 12) R(0, y, W, 1, '#0a0704');
    // ventana
    R(120, 24, 44, 34, S.s2); R(123, 27, 38, 28, '#0a1426'); disc(150, 38, 5, '#aeb8c8'); R(141, 27, 2, 28, S.s2); R(123, 40, 38, 2, S.s2);
    // estante y herramientas colgadas
    R(10, 44, 90, 4, S.s3); R(14, 20, 4, 24, S.s2); R(86, 20, 4, 24, S.s2); R(10, 74, 90, 4, S.s3);
    R(20, 52, 8, 20, S.n5); R(34, 52, 10, 20, S.n4); R(52, 56, 18, 16, S.s4); R(76, 50, 14, 22, S.n4);
    R(28, 28, 24, 16, '#664c2d'); R(28, 28, 24, 2, S.s4); R(32, 34, 16, 1, S.y);
    // banco de trabajo
    R(108, 92, 128, 6, S.s4); R(108, 98, 128, 3, S.s3); R(112, 101, 5, 23, S.s2); R(226, 101, 5, 23, S.s2);
    R(200, 80, 14, 12, S.n5); R(204, 74, 6, 6, S.n4); // tornillo de banco
    // fotografía de Aurelio
    R(236, 38, 30, 36, S.s4); R(239, 41, 24, 30, '#2a3140'); disc(251, 53, 6, S.s5); R(244, 61, 14, 10, '#4a3a2a'); R(246, 44, 10, 4, S.w);
    A.doorFrame(6, 44, 34, 80); A.doorLeaf(6, 44, 34, 80, false); R(34, 86, 3, 3, S.y);
  }

  function drawCobertizo(t) {
    Gfx.blit(Gfx.bake('cobertizo', bgCobertizo));
    // caja de herramientas
    if (!F('caja_abierta')) { R(150, 78, 42, 14, '#9a3a34'); R(150, 74, 42, 5, '#c9604a'); R(168, 82, 6, 6, S.w); R(169, 84, 4, 2, S.k); }
    else {
      R(150, 78, 42, 14, '#9a3a34'); R(150, 66, 42, 5, '#c9604a'); R(152, 71, 38, 7, S.k);
      if (!F('got_cortapernos')) { R(158, 72, 28, 3, S.n5); R(158, 70, 4, 5, S.r4); R(182, 70, 4, 5, S.r4); }
    }
    // farol colgado
    R(72, 2, 1, 12, S.k); R(68, 14, 9, 11, S.s3); R(69, 16, 7, 7, S.y); A.flame(72, 24, t); glow(72, 22, 90, '255,200,90', 0.14);
  }

  const cobertizoHotspots = () => [
    hs('caja', CO.caja, 'Caja de herramientas', () => {
      if (!F('caja_abierta')) { Sound.sfx.error(); say('Una caja de herramientas roja, cerrada con una cerradura diminuta. Necesito una llave pequeña.'); return; }
      if (!F('got_cortapernos')) { G.set('got_cortapernos'); Items.add('cortapernos'); say('¡Un cortapernos de mangos largos! Con esto podré cortar la cadena de la verja.'); return; }
      say('La caja está vacía salvo por clavos oxidados.');
    }, id => {
      if (id === 'llave_caja' && !F('caja_abierta')) {
        G.set('caja_abierta'); Items.remove('llave_caja'); Sound.sfx.unlock();
        say('La llavecita gira y la tapa se abre. Dentro hay herramientas... y algo con los mangos largos y rojos.'); return true;
      }
      return false;
    }),
    hs('cuaderno', CO.cuaderno, 'Cuaderno', () => { Sound.sfx.click(); Puzzles.readDoc('cuaderno_aurelio'); }),
    hs('foto', CO.foto, 'Fotografía', () => say('Una foto de un hombre mayor de bigote, Aurelio. Sonríe junto a una camioneta verde. A su lado, Elvira, joven y radiante, sostiene una taza de té.')),
    hs('banco', CO.banco, 'Banco de trabajo', () => say('Un banco lleno de serrín y virutas. Aquí se trabajó con cariño durante años. Alguien ha dejado una taza de té sin acabar... todavía humea.')),
    hs('puerta', CO.puerta, 'Huerto', () => go('huerto'))
  ];

  /* ---------- Registro ---------- */
  const noDark = () => false;
  Scenes.register({
    jardin: { name: 'Jardín', draw: drawJardin, hotspots: jardinHotspots, hide: J.hide, hideName: 'Tras el pozo', dark: noDark },
    invernadero: { name: 'Invernadero', draw: drawInver, hotspots: inverHotspots, hide: I.hide, hideName: 'Bajo la mesa', dark: noDark },
    huerto: { name: 'Huerto', draw: drawHuerto, hotspots: huertoHotspots, hide: HU.hide, hideName: 'Entre los surcos', dark: noDark },
    cobertizo: { name: 'Cobertizo', draw: drawCobertizo, hotspots: cobertizoHotspots, hide: CO.hide, hideName: 'Bajo el banco', dark: noDark }
  }, {
    jardin: 'Aire frío y olor a tierra mojada. Un jardín de flores demasiado perfectas. Al fondo, una verja de hierro con una cadena. A la izquierda, un invernadero; a la derecha, un portillo al huerto.',
    invernadero: 'Cristales empañados y flores que no deberían florecer en pleno invierno. Huele a tierra removida y a algo dulzón.',
    huerto: 'Surcos recién cavados. Un perro esquelético, atado con una cadena larga, levanta el cráneo y me mira con cuencas rojas. Detrás, un cobertizo cerrado con candado.',
    cobertizo: 'Herramientas colgadas, serrín y olor a aceite viejo. Alguien trabajó aquí durante años... con cariño.'
  });
})();
