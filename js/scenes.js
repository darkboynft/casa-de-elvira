/* =========================================================
   scenes.js — Estancias, zonas interactivas, mascotas y cinemáticas

   Cada estancia define:
     name      nombre
     draw(t)   dibuja la escena (los fondos estáticos se "hornean" una vez)
     hotspots  lista de zonas interactivas {id,x,y,w,h,name,click(),use(item)}
     hide      zona donde esconderse cuando Elvira llega

   Para ampliar el juego: añade una entrada en `rooms`, una flecha/puerta
   en otra estancia (con go('nueva')) y un texto en ENTER.
   ========================================================= */
const Scenes = (() => {
  const { S, R, disc, line, dither, box, text, glow, rng } = Gfx;
  const W = 320, H = 180;
  const F = k => G.flag(k);
  const say = (t, k) => UI.say(t, k);
  const has = id => Items.has(id);
  const inside = (r, x, y) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  const hs = (id, r, name, click, use) => ({ id, x: r.x, y: r.y, w: r.w, h: r.h, name, click, use });

  /* ---------- Piezas de decorado reutilizables ---------- */
  function wall(base, stripe, step, sw) {
    R(0, 0, W, 122, base);
    for (let x = 0; x < W; x += step) R(x, 0, sw, 122, stripe);
  }
  function skirting() { R(0, 114, W, 8, S.s2); R(0, 114, W, 1, S.s3); R(0, 121, W, 1, S.s1); }
  function floorBoards(c1, c2, seed) {
    R(0, 122, W, 58, c1);
    const r = rng(seed); let y = 122;
    for (const hgt of [10, 12, 16, 20]) {
      const y2 = y + hgt; R(0, y2 - 1, W, 1, c2);
      for (let x = r() * 50; x < W; x += 30 + r() * 50) R(x, y, 1, hgt, c2);
      y = y2;
    }
  }
  function doorFrame(x, y, w, h) {
    R(x - 3, y - 3, w + 6, h + 3, S.s2); R(x - 3, y - 3, w + 6, 1, S.s3);
  }
  function doorLeaf(x, y, w, h, open) {
    if (open) {
      R(x, y, w, h, S.k); R(x + 2, y + 2, w - 4, h - 2, '#05080f');
      R(x, y, Math.round(w * 0.28), h, S.s3); R(x + 2, y + 4, Math.round(w * 0.28) - 4, h * 0.4 | 0, S.s2);
      R(x + Math.round(w * 0.28), y, 1, h, S.s1);
      return;
    }
    R(x, y, w, h, S.s3);
    R(x + 3, y + 4, w - 6, (h * 0.38) | 0, S.s2); R(x + 3, y + (h * 0.5) | 0, w - 6, (h * 0.5 - 6) | 0, S.s2);
    R(x + 3, y + 4, w - 6, 1, S.s4);
  }
  function flame(x, y, t) {
    const h = 5 + Math.round(Math.sin(t * 17 + x) * 1.5);
    R(x, y - h, 3, h, S.y); R(x + 1, y - h - 1, 1, 2, '#f7e9a0');
    glow(x + 1, y - 4, 30, '255,190,90', 0.26 + 0.05 * Math.sin(t * 9 + x));
  }
  const isDark = () => { const r = rooms[G.state.room]; return !!(r && r.dark && r.dark()); };

  /* =======================================================
     DORMITORIO (habitación inicial)
     ======================================================= */
  const D = {
    ventana: { x: 28, y: 18, w: 56, h: 68 }, reloj: { x: 148, y: 22, w: 26, h: 26 },
    marcas: { x: 204, y: 26, w: 44, h: 36 }, cama: { x: 94, y: 64, w: 100, h: 60 },
    comoda: { x: 198, y: 78, w: 60, h: 46 }, linterna: { x: 212, y: 62, w: 18, h: 16 },
    puerta: { x: 264, y: 38, w: 48, h: 86 }, hide: { x: 98, y: 112, w: 92, h: 42 }
  };

  function bgDorm() {
    wall(S.n2, S.n1, 14, 6);
    dither(222, 0, 44, 30, S.n1); dither(8, 92, 28, 22, S.n1);
    skirting(); floorBoards(S.s1, S.s2, 11);
    // alfombra
    R(104, 138, 96, 26, S.r1); R(106, 140, 92, 22, S.r2); R(110, 144, 84, 14, S.r1); dither(110, 144, 84, 14, S.r2);
    // ventana con barrotes
    R(28, 18, 56, 68, S.s3); R(30, 20, 52, 64, S.s2); R(33, 23, 46, 58, '#0a1426');
    disc(62, 40, 7, '#aeb8c8'); disc(65, 38, 6, '#0a1426');
    for (let i = 0; i < 6; i++) { R(35 + i * 8, 70 - (i % 3) * 5, 5, 11, '#04101a'); R(36 + i * 8, 64 - (i % 3) * 5, 3, 7, '#04101a'); }
    R(45, 23, 2, 58, S.k); R(62, 23, 2, 58, S.k); R(33, 50, 46, 2, S.k);
    R(22, 14, 10, 78, S.r2); R(24, 14, 2, 78, S.r3); R(29, 14, 1, 78, S.r1);
    R(80, 14, 10, 78, S.r2); R(86, 14, 2, 78, S.r3); R(82, 14, 1, 78, S.r1);
    R(18, 12, 76, 3, S.s4);
    // reloj parado (3:15)
    disc(161, 35, 11, S.s3); disc(161, 35, 9, S.w);
    R(160, 27, 2, 2, S.k); R(169, 34, 2, 2, S.k); R(160, 42, 2, 2, S.k); R(152, 34, 2, 2, S.k);
    R(161, 34, 7, 1, S.k); line(161, 35, 165, 37, S.r3); R(160, 34, 2, 2, S.k);
    // cama
    R(94, 62, 6, 62, S.s3); R(94, 62, 6, 2, S.s4); R(188, 82, 6, 42, S.s3);
    R(100, 112, 88, 12, S.k);                                     // sombra bajo la cama
    R(98, 88, 92, 22, '#2f3f66'); R(98, 88, 92, 3, '#43557f'); R(98, 106, 92, 4, S.n3);
    R(120, 91, 2, 15, '#243457'); R(152, 91, 2, 15, '#243457');
    R(100, 80, 28, 10, '#a9a395'); R(100, 88, 28, 2, '#7d7968');
    R(94, 108, 5, 16, S.s2); R(189, 108, 5, 16, S.s2);
    // arañazos en la pared
    for (let i = 0; i < 4; i++) line(208 + i * 9, 28, 214 + i * 9, 60, S.r3);
    // cómoda
    R(200, 80, 56, 44, S.s3); R(198, 78, 60, 4, S.s4); R(200, 82, 56, 1, S.s2);
    R(204, 86, 48, 16, S.s2); R(204, 106, 48, 14, S.s2); R(224, 106, 4, 3, S.s5);
    // marco de la puerta
    doorFrame(264, 38, 48, 86);
  }

  function drawDorm(t) {
    Gfx.blit(Gfx.bake('dorm', bgDorm));
    if (!F('power_off')) glow(160, 70, 120, '120,140,200', 0.05);
    // cajón y candado
    if (F('comoda_abierta')) { R(204, 86, 48, 18, S.s4); R(206, 88, 44, 8, S.k); }
    else { R(224, 88, 12, 12, S.n5); R(225, 89, 10, 3, S.n3); R(226, 94, 8, 4, S.n4); R(225, 89, 2, 2, S.r5); }
    if (F('comoda_abierta')) R(225, 108, 2, 2, S.g5);
    // linterna sobre la cómoda y vela
    if (!F('got_linterna')) { R(214, 72, 12, 5, S.n5); R(213, 69, 5, 4, S.s4); R(214, 70, 3, 1, S.w); }
    R(238, 70, 6, 8, S.w); R(238, 76, 6, 2, S.s5); flame(240, 70, t);
    // puerta
    doorLeaf(266, 40, 44, 84, F('puerta_dorm'));
    if (!F('puerta_dorm')) { R(272, 84, 4, 4, S.y); R(272, 89, 2, 3, S.k); }
    else glow(285, 100, 40, '120,160,140', 0.1);
    // rostro de Elvira en la ventana (evento)
    if (G.fx.face > 0) {
      const g = Gfx.ctx(); g.globalAlpha = Math.min(1, G.fx.face) * 0.85;
      Gfx.elviraFace(56, 50, 1, t); g.globalAlpha = 1;
    }
    // destello rojo bajo la cama cuando hay alerta
  }

  const dormHotspots = () => [
    !F('got_linterna') && hs('linterna', D.linterna, 'Linterna', () => {
      Items.add('linterna'); G.set('got_linterna');
      say('Una linterna sobre la cómoda. Sin pilas, pero puede servirme.');
    }),
    hs('reloj', D.reloj, 'Reloj', () => say('Un reloj de pared parado. Las agujas marcan las 3:15. Se detuvo hace mucho tiempo.')),
    hs('marcas', D.marcas, 'Marcas', () => say('Cuatro arañazos profundos y, debajo, escrito con uñas: «NO BEBÁIS EL TÉ». Es la letra de Pablo.')),
    hs('ventana', D.ventana, 'Ventana', () => {
      say('Barrotes y bosque negro. Entre los árboles, una luz de farol que se mueve... Alguien canturrea allá abajo.');
      Sound.sfx.hum(0.25);
    }),
    hs('cama', D.cama, 'Cama', () => {
      if (!F('got_nota')) {
        G.set('got_nota'); Items.add('nota_marta');
        say('Bajo la almohada hay una nota doblada. Es de Marta. Selecciónala en el inventario y pulsa «Leer».');
      } else say('Una cama deshecha. Las sábanas están frías y huelen a humedad.');
    }),
    hs('comoda', D.comoda, 'Cómoda', () => {
      if (F('comoda_abierta')) { say('El cajón está vacío. Solo polvo y una cuenta de collar.'); return; }
      Puzzles.keypad({
        title: 'Candado de la cómoda', length: 3, code: '315',
        hint: 'Un candado de tres dígitos. «Es cosa de relojes.»',
        onSuccess() {
          G.set('comoda_abierta'); Items.add('llave_oxidada');
          say('¡Clic! El cajón se abre. Dentro hay una llave oxidada.');
        }
      });
    }),
    hs('puerta', D.puerta, 'Puerta', () => {
      if (F('puerta_dorm')) go('pasillo');
      else { Sound.sfx.error(); say('Cerrada con llave. La cerradura está oxidada, pero parece de una llave pequeña.'); }
    }, id => {
      if (id === 'llave_oxidada' && !F('puerta_dorm')) {
        G.set('puerta_dorm'); Items.remove('llave_oxidada'); Sound.sfx.unlock();
        say('La llave chirría y la cerradura cede. ¡La puerta está abierta! Ahora, sin hacer ruido...');
        return true;
      }
      return false;
    })
  ];

  /* =======================================================
     PASILLO (nexo central y puerta de salida)
     ======================================================= */
  const P = {
    dorm: { x: 8, y: 40, w: 28, h: 82 }, cocina: { x: 46, y: 40, w: 28, h: 82 }, biblio: { x: 84, y: 40, w: 28, h: 82 },
    sotano: { x: 122, y: 50, w: 28, h: 72 }, foto: { x: 158, y: 46, w: 22, h: 26 }, espejo: { x: 164, y: 80, w: 18, h: 16 },
    consola: { x: 154, y: 96, w: 38, h: 26 }, cortina: { x: 194, y: 24, w: 32, h: 100 },
    principal: { x: 230, y: 32, w: 82, h: 92 }, hide: { x: 194, y: 60, w: 32, h: 64 }
  };

  function bgPasillo() {
    wall(S.g2, S.g1, 16, 8);
    R(0, 72, W, 44, S.g1); R(0, 72, W, 2, S.s3);
    for (let x = 4; x < W; x += 26) { R(x, 78, 20, 34, S.g2); dither(x, 78, 20, 34, S.g1); }
    dither(0, 0, W, 16, S.g1);
    skirting(); floorBoards(S.s1, S.s2, 21);
    R(0, 134, W, 22, S.r2); R(0, 134, W, 2, S.s4); R(0, 154, W, 2, S.s4); dither(0, 140, W, 10, S.r1);
    // puertas
    [P.dorm, P.cocina, P.biblio].forEach(d => { doorFrame(d.x, d.y, d.w, d.h); doorLeaf(d.x, d.y, d.w, d.h, false); R(d.x + d.w - 6, d.y + 44, 3, 3, S.y); });
    // arco de escalera al sótano
    R(119, 47, 34, 77, S.s2); R(122, 50, 28, 74, S.k);
    for (let i = 0; i < 6; i++) { R(122, 92 + i * 5, 28, 1, S.n3); R(122 + i * 2, 96 + i * 5, 24 - i * 3, 1, S.n2); }
    // foto
    R(158, 46, 22, 26, S.s4); R(160, 48, 18, 22, S.n3);
    for (let i = 0; i < 4; i++) { disc(164 + i * 4, 57, 1, S.s5); R(163 + i * 4, 59, 3, 8, S.n5); }
    line(161, 50, 177, 68, S.r4); R(160, 54, 1, 1, S.r4);
    // consola
    R(154, 96, 38, 5, S.s4); R(156, 101, 3, 21, S.s3); R(188, 101, 3, 21, S.s3); R(158, 104, 28, 8, S.s2); R(170, 107, 4, 2, S.s5);
    // cortina
    R(190, 20, 40, 3, S.s4);
    R(194, 23, 32, 101, S.r2); for (let x = 0; x < 32; x += 5) { R(194 + x, 23, 2, 101, S.r3); R(197 + x, 23, 1, 101, S.r1); }
    // puerta principal
    R(228, 30, 86, 94, S.s2); R(232, 34, 78, 88, S.s3);
    R(236, 38, 30, 36, S.s2); R(274, 38, 30, 36, S.s2); R(236, 80, 30, 38, S.s2); R(274, 80, 30, 38, S.s2);
    R(298, 84, 4, 5, S.y); R(299, 89, 2, 3, S.k);
    R(244, 44, 14, 18, '#0a1426'); disc(252, 52, 4, '#aeb8c8'); // ventanuco con luna
    // cable del techo
    R(158, 0, 1, 14, S.k);
  }

  function drawPasillo(t) {
    Gfx.blit(Gfx.bake('pasillo', bgPasillo));
    const on = !F('power_off');
    // bombilla
    R(155, 14, 8, 8, on ? S.y : S.n4);
    if (on) glow(159, 18, 90, '255,210,120', 0.18 + (Math.sin(t * 13) > 0.8 ? -0.1 : 0.02));
    // espejo de mano sobre la consola
    if (!F('got_espejo')) { disc(172, 86, 5, S.n5); disc(172, 86, 4, '#9fb4cf'); R(171, 91, 2, 5, S.n5); R(169, 84, 2, 1, S.w); }
    // tablones, cables y chispas en la puerta principal
    const shake = G.chase ? Math.round(Math.sin(t * 40) * (G.chase.clicks > 0 ? 1 : 0)) : 0;
    if (!F('tablones_fuera')) {
      [[46, 10], [72, 10], [98, 11]].forEach(([y, h], i) => {
        R(222 + i, y, 96, h, S.s4); R(222 + i, y, 96, 1, S.s5); R(222 + i, y + h - 1, 96, 1, S.s2);
        for (let x = 230; x < 310; x += 18) R(x + i * 3, y + 2, 7, 1, S.s3);
        R(236, y + 4, 2, 2, S.n5); R(300, y + 4, 2, 2, S.n5);
      });
      const col = on ? S.y : S.n4;
      line(270, 0, 268, 30, col); line(268, 30, 276, 52, col); line(276, 52, 264, 76, col); line(264, 76, 280, 104, col);
      if (on && Math.random() < 0.5) {
        const sx = 232 + Math.random() * 70, sy = 40 + Math.random() * 70;
        line(sx, sy, sx + (Math.random() * 12 - 6), sy + (Math.random() * 12 - 6), '#bfe8ff');
        glow(sx, sy, 22, '150,210,255', 0.35);
      }
    } else {
      // escombros en el suelo
      R(206, 118, 30, 5, S.s4); R(214, 123, 26, 4, S.s3); R(246, 120, 20, 4, S.s4);
      if (shake) R(232 + shake, 34, 78, 2, S.s4);
    }
    // sombra fugaz de Elvira por el pasillo (evento)
    if (G.fx.shadow > 0) {
      const p = 1 - G.fx.shadow / 3, x = 20 + p * 260;
      const g = Gfx.ctx(); g.globalAlpha = 0.9;
      R(x - 9, 84, 18, 38, '#010103'); R(x - 6, 72, 12, 12, '#010103'); R(x - 3, 68, 6, 5, '#010103'); R(x + 9, 92, 4, 14, '#010103');
      glow(x + 14, 100, 28, '255,200,90', 0.2); g.globalAlpha = 1;
    }
  }

  function lightsOff() {
    G.set('power_off');
    Sound.sfx.powerdown(); G.fx.flicker = 1.6;
    say('¡CLAC! Toda la casa se queda a oscuras. La puerta de la calle ya no debería tener corriente... Pero Elvira sabe que estuve aquí.');
    Main.raiseDanger(1);
    setTimeout(() => { if (G.mode === 'play') { Sound.sfx.whisper(); say('Desde arriba, dulce y lejana: «¿Dónde vas, cielo? Se enfría el té...»', 'warn'); } }, 5200);
  }

  const pasilloHotspots = () => [
    hs('dorm', P.dorm, 'Dormitorio', () => go('dormitorio')),
    hs('cocina', P.cocina, 'Cocina', () => go('cocina')),
    hs('biblio', P.biblio, 'Biblioteca', () => {
      if (F('biblio_abierta')) go('biblioteca');
      else { Sound.sfx.error(); say('Cerrada con llave. Hay una pequeña placa: «Biblioteca».'); }
    }, id => {
      if (id === 'llave_biblio' && !F('biblio_abierta')) {
        G.set('biblio_abierta'); Items.remove('llave_biblio'); Sound.sfx.unlock();
        say('La llave encaja. La puerta de la biblioteca cede con un quejido.'); return true;
      }
      return false;
    }),
    hs('sotano', P.sotano, 'Sótano', () => {
      if (has('linterna_on')) go('sotano');
      else say('Una escalera que baja a una oscuridad total. No pienso bajar ahí sin una luz.');
    }),
    !F('got_espejo') && hs('espejo', P.espejo, 'Espejo de mano', () => {
      G.set('got_espejo'); Items.add('espejo');
      say('Un espejo de mano de plata ennegrecida. Brilla tanto que casi duele mirarlo.');
    }),
    hs('foto', P.foto, 'Fotografía', () => say('Nuestra foto de esta tarde: Marta, Pablo, Lucía y yo. Sobre las tres primeras caras, una cruz de carboncillo. Sobre la mía, un corazoncito.')),
    hs('consola', P.consola, 'Consola', () => say('Una consola con un cajón atascado. Una capa de polvo... y huellas pequeñas de dedos de anciana.')),
    hs('cortina', P.cortina, 'Cortina', () => say('Una cortina pesada y roja. Detrás solo hay pared húmeda... y sitio suficiente para esconderse.')),
    hs('principal', P.principal, 'Puerta de la calle', () => {
      if (G.chase) { Main.chaseClick(); return; }
      if (F('tablones_fuera')) { level1Chase(); return; }
      Sound.sfx.spark();
      say('La salida: una puerta tapiada con tablones y cables pelados que chisporrotean. Hay que cortar la corriente y arrancar esos tablones con una palanca.');
    }, id => {
      if (id !== 'palanca') return false;
      if (!F('power_off')) {
        Sound.sfx.spark(); G.fx.flicker = 1; G.fx.shake = 0.5;
        say('¡ZAS! La corriente me lanza hacia atrás. El estruendo habrá llegado hasta el piso de arriba...', 'warn');
        Main.raiseDanger(2); return true;
      }
      G.set('tablones_fuera'); G.lockUntil = performance.now() + 1500;
      [0, 450, 900].forEach(d => setTimeout(() => Sound.sfx.plank(), d));
      say('¡Crac! ¡Crac! ¡CRAC! Los tablones saltan. Y entonces lo oigo: pasos y un canturreo que se acerca por el pasillo...', 'warn');
      setTimeout(level1Chase, 1500);
      return true;
    })
  ];

  /** Final del nivel 1: forzar el picaporte antes de que Elvira llegue */
  function level1Chase() {
    Main.startChase({
      room: 'pasillo', y: 126, need: 4, max: 10, target: 'principal', label: '¡GIRA EL PICAPORTE!',
      msg: '¡Elvira viene por el pasillo con su farol! ¡Pulsa la puerta varias veces para forzar el picaporte!',
      onWin: () => Main.finishLevel()
    });
  }

  /* =======================================================
     COCINA
     ======================================================= */
  const C = {
    nevera: { x: 6, y: 34, w: 38, h: 90 }, despensa: { x: 52, y: 26, w: 52, h: 42 }, lata: { x: 78, y: 34, w: 14, h: 14 },
    aparador: { x: 52, y: 70, w: 52, h: 54 }, cajon: { x: 56, y: 78, w: 44, h: 18 }, radio: { x: 120, y: 66, w: 32, h: 30 },
    tazas: { x: 150, y: 86, w: 52, h: 10 }, mesa: { x: 112, y: 96, w: 96, h: 28 },
    alacena: { x: 160, y: 22, w: 48, h: 44 }, gato: { x: 166, y: 34, w: 32, h: 32 },
    cocina: { x: 216, y: 60, w: 48, h: 64 }, bordado: { x: 212, y: 26, w: 36, h: 30 }, puerta: { x: 274, y: 42, w: 40, h: 84 },
    hide: { x: 112, y: 104, w: 96, h: 50 }
  };

  function bgCocina() {
    R(0, 0, W, 64, S.g2); dither(30, 4, 60, 30, S.g1); dither(240, 8, 40, 20, S.g1);
    R(0, 64, W, 58, S.n3); R(0, 64, W, 3, S.s3);
    for (let x = 0; x < W; x += 12) R(x, 67, 1, 55, S.n2);
    for (let y = 67; y < 122; y += 12) R(0, y, W, 1, S.n2);
    for (let y = 122, j = 0; y < H; y += 12, j++) for (let x = 0; x < W; x += 12) R(x, y, 12, 12, ((x / 12 + j) % 2) ? S.s1 : S.s2);
    R(0, 119, W, 3, S.s1);
    // nevera
    R(6, 34, 38, 90, S.n5); R(38, 34, 6, 90, S.n4); R(6, 70, 38, 2, S.n3); R(6, 34, 38, 2, S.w);
    R(36, 46, 3, 14, S.w); R(36, 78, 3, 14, S.w);
    // despensa y aparador
    R(52, 26, 52, 42, S.s2); R(54, 28, 48, 38, S.s1); R(54, 46, 48, 2, S.s3);
    R(58, 34, 8, 12, S.g4); R(69, 36, 8, 10, S.r4); R(94, 34, 8, 12, S.s4); R(58, 52, 10, 14, S.r3); R(72, 54, 12, 12, S.g3); R(88, 52, 12, 14, S.s5);
    R(52, 70, 52, 54, S.s3); R(52, 70, 52, 3, S.s4); R(56, 98, 44, 20, S.s2); R(76, 106, 4, 3, S.s5);
    // mesa
    R(112, 96, 96, 5, S.s4); R(112, 101, 96, 2, S.s3); R(116, 103, 4, 21, S.s3); R(200, 103, 4, 21, S.s3);
    // alacena y estante
    R(160, 22, 48, 44, S.s3); R(162, 24, 22, 40, S.s2); R(186, 24, 20, 40, S.s2); R(180, 42, 2, 4, S.s5); R(186, 42, 2, 4, S.s5);
    R(156, 64, 56, 4, S.s4); R(156, 68, 56, 1, S.s1);
    // cocina económica y tubo
    R(216, 78, 48, 46, '#24242c'); R(216, 76, 48, 4, S.n4); R(222, 100, 36, 18, S.k); R(222, 99, 36, 1, S.n4);
    R(258, 22, 8, 56, S.n4); R(258, 22, 2, 56, S.n5);
    // bordado
    R(212, 26, 36, 30, S.s4); R(214, 28, 32, 26, S.s5);
    [[218, 33, 24], [220, 38, 20], [218, 43, 24], [222, 48, 16]].forEach(([x, y, w]) => R(x, y, w, 1, S.r4));
    // puerta
    doorFrame(274, 42, 40, 84); doorLeaf(274, 42, 40, 84, false); R(278, 86, 3, 3, S.y);
  }

  function drawCocina(t) {
    Gfx.blit(Gfx.bake('cocina', bgCocina));
    // nevera abierta
    if (F('nevera_abierta')) {
      R(8, 36, 34, 86, S.k); R(10, 60, 30, 2, S.n4); R(10, 92, 30, 2, S.n4);
      R(12, 40, 8, 14, S.g3); R(24, 44, 10, 10, S.r3); R(14, 66, 12, 10, S.s4); R(30, 98, 8, 20, S.n4);
      if (!F('got_queso')) { R(14, 78, 14, 8, S.y); R(18, 82, 3, 3, S.s4); R(24, 79, 2, 2, S.s4); }
      glow(25, 80, 40, '170,220,190', 0.18);
    }
    // lata
    if (!F('got_lata')) { R(80, 37, 10, 9, S.n5); R(80, 37, 10, 1, S.w); R(81, 40, 8, 3, S.r4); }
    // cajón
    if (F('cajon_abierto')) {
      R(56, 78, 44, 22, S.s4); R(58, 80, 40, 10, S.k);
      if (!F('got_abrelatas')) { R(62, 82, 12, 4, S.r4); R(72, 80, 2, 4, S.w); }
    } else R(56, 78, 44, 18, S.s2), R(74, 85, 8, 3, S.s5);
    // radio con pilas
    R(122, 80, 26, 16, S.s3); R(122, 80, 26, 2, S.s4); R(126, 84, 9, 9, S.s5); R(128, 86, 5, 5, S.k); R(138, 84, 8, 2, S.k); R(138, 88, 8, 2, S.k);
    line(144, 80, 152, 66, S.w);
    if (!F('got_pilas')) { R(140, 92, 8, 4, S.g4); R(141, 92, 2, 1, S.y); }
    // tazas
    for (let i = 0; i < 4; i++) { R(152 + i * 12, 89, 7, 7, S.w); R(153 + i * 12, 89, 5, 2, i === 3 ? S.s4 : S.r2); R(159 + i * 12, 91, 2, 3, S.w); }
    // fuego y marmita
    const fl = 2 + Math.round(Math.sin(t * 15) * 2);
    R(226, 106, 28, 10, S.r3); R(228, 110 - fl, 24, 6 + fl, S.r5); R(234, 108 - fl, 12, 4, S.y);
    glow(240, 110, 56, '255,120,60', 0.2);
    R(224, 62, 28, 3, S.n5); R(226, 65, 24, 13, '#3a3a46'); R(228, 65, 20, 2, S.g4);
    glow(238, 66, 30, '140,220,100', 0.14);
    for (let i = 0; i < 4; i++) { // vapor
      const p = ((t * 0.5 + i * 0.25) % 1);
      const g = Gfx.ctx(); g.globalAlpha = (1 - p) * 0.5;
      R(232 + i * 5 + Math.sin(t * 2 + i) * 2, 58 - p * 34, 3, 3, S.w); g.globalAlpha = 1;
    }
    // alacena abierta
    if (F('alacena_abierta')) {
      R(162, 24, 44, 40, S.k); R(163, 44, 42, 2, S.s2);
      if (!F('got_llave_biblio')) { R(180, 34, 2, 12, S.g5); R(177, 32, 7, 4, S.g5); R(180, 44, 4, 2, S.g5); }
    }
    // cuenco del gato
    R(54, 134, 14, 4, S.s5); R(55, 132, 12, 2, S.n4);
    // el gato negro
    if (!F('gato_distraido')) {
      const look = Math.max(-1, Math.min(1, (G.mouse.x - 180) / 90));
      Gfx.cat(168, 64, G.fx.hiss > 0 ? 'hiss' : 'sit', t, look);
    } else { R(56, 132, 10, 2, S.s5); Gfx.cat(70, 138, 'eat', t); }
  }

  const gatoBloquea = () => {
    Sound.sfx.hiss(); G.fx.hiss = 1.5;
    say('El gato negro bufa y arquea el lomo, con los ojos amarillos clavados en mí. No me deja acercarme a la alacena.', 'warn');
    if (!G.fx.hissCool) { G.fx.hissCool = true; setTimeout(() => { G.fx.hissCool = false; }, 6000); Main.raiseDanger(1); }
  };

  const cocinaHotspots = () => [
    !F('gato_distraido') && hs('gato', C.gato, 'Gato negro', gatoBloquea, id => {
      if (id !== 'sardinas') return false;
      G.set('gato_distraido'); Items.remove('sardinas'); Sound.sfx.meow();
      say('El gato olisquea las sardinas, salta de la repisa y corre a devorarlas al cuenco. ¡Vía libre!'); return true;
    }),
    hs('alacena', C.alacena, 'Alacena', () => {
      if (!F('gato_distraido')) return gatoBloquea();
      if (!F('alacena_abierta')) { G.set('alacena_abierta'); Sound.sfx.creak(); say('Abro la alacena. Dentro, colgada de un clavo, hay una llave con etiqueta.'); return; }
      if (!F('got_llave_biblio')) { G.set('got_llave_biblio'); Items.add('llave_biblio'); say('Una llave con la etiqueta «Biblioteca». ¡Ya es mía!'); return; }
      say('La alacena está vacía, salvo por un olor dulzón.');
    }),
    !F('got_lata') && hs('lata', C.lata, 'Lata de sardinas', () => {
      G.set('got_lata'); Items.add('lata'); say('Una lata de sardinas sin abrir. Caducada hace años... pero para un gato no importa.');
    }),
    hs('despensa', C.despensa, 'Despensa', () => say('Frascos de hierbas, setas secas y algo rojo en un tarro. Prefiero no saber qué es.')),
    hs('cajon', C.cajon, 'Cajón', () => {
      if (!F('cajon_abierto')) { G.set('cajon_abierto'); Sound.sfx.creak(); say(F('got_abrelatas') ? 'El cajón está vacío.' : 'Abro el cajón: cubiertos oxidados y un abrelatas.'); return; }
      if (!F('got_abrelatas')) { G.set('got_abrelatas'); Items.add('abrelatas'); say('Me guardo el abrelatas.'); return; }
      say('Un cajón con cubiertos viejos.');
    }),
    hs('aparador', C.aparador, 'Aparador', () => say('Un aparador de madera oscura. Huele a cera y a cebolla pasada.')),
    hs('radio', C.radio, 'Radio vieja', () => {
      if (!F('got_pilas')) { G.set('got_pilas'); Items.add('pilas'); say('Una radio vieja. Abro la tapa trasera: ¡hay dos pilas! Todavía tienen algo de carga.'); }
      else say('La radio no emite más que un siseo. A veces, entre el ruido, parece que alguien tararea.');
    }),
    hs('tazas', C.tazas, 'Tazas de té', () => say('Cuatro tazas. Tres vacías y manchadas, y una llena todavía, humeante... para mí.')),
    hs('mesa', C.mesa, 'Mesa', () => say('Una mesa grande con una mancha oscura que alguien intentó fregar.')),
    hs('nevera', C.nevera, 'Nevera', () => {
      if (!F('nevera_abierta')) { G.set('nevera_abierta'); Sound.sfx.creak(); say(F('got_queso') ? 'La nevera huele a humedad.' : 'La nevera huele a rancio. En una balda hay un trozo de queso.'); return; }
      if (!F('got_queso')) { G.set('got_queso'); Items.add('queso'); say('Cojo el queso. Dura como una piedra, pero huele fuerte.'); return; }
      say('Una nevera casi vacía y muy fría.');
    }),
    hs('cocina', C.cocina, 'Marmita', () => say('Una marmita burbujea con algo verdoso. Flota una pulsera de cuentas: la de Lucía. Aparto la vista antes de que me tiemblen las piernas.')),
    hs('bordado', C.bordado, 'Bordado', () => { Sound.sfx.click(); Puzzles.readDoc('bordado'); }),
    hs('puerta', C.puerta, 'Pasillo', () => go('pasillo'))
  ];

  /* =======================================================
     BIBLIOTECA
     ======================================================= */
  const B = {
    estL: { x: 4, y: 20, w: 48, h: 102 }, sillon: { x: 54, y: 80, w: 52, h: 46 }, retrato: { x: 126, y: 12, w: 48, h: 58 },
    cuervo: { x: 146, y: 68, w: 30, h: 26 }, diario: { x: 142, y: 84, w: 24, h: 10 },
    lampara: { x: 114, y: 72, w: 18, h: 20 }, escritorio: { x: 106, y: 92, w: 92, h: 32 },
    estR: { x: 206, y: 20, w: 64, h: 102 }, puerta: { x: 274, y: 42, w: 40, h: 84 }, hide: { x: 54, y: 100, w: 52, h: 54 }
  };

  function bookshelf(x, y, w, h, seed) {
    R(x, y, w, h, S.s3); R(x + 2, y + 2, w - 4, h - 4, S.k);
    const r = rng(seed), cols = [S.r3, S.g3, S.n4, S.s4, S.s2, S.p, S.r2, S.n5];
    for (let sy = y + 2; sy < y + h - 6; sy += 24) {
      for (let bx = x + 3; bx < x + w - 5;) {
        const bw = 3 + (r() * 4 | 0), bh = 14 + (r() * 7 | 0);
        R(bx, sy + 22 - bh, bw, bh, cols[(r() * cols.length) | 0]);
        bx += bw + 1;
      }
      R(x + 2, sy + 22, w - 4, 2, S.s3);
    }
  }

  function bgBiblio() {
    R(0, 0, W, 122, S.s1); for (let x = 0; x < W; x += 20) { R(x, 0, 1, 122, S.s2); R(x + 10, 0, 1, 122, S.k); }
    skirting(); floorBoards(S.s1, S.s2, 33);
    R(70, 130, 140, 30, S.g1); R(72, 132, 136, 26, S.g2); dither(72, 132, 136, 26, S.g1);
    bookshelf(4, 20, 48, 102, 5); bookshelf(206, 20, 64, 102, 8);
    // retrato
    R(126, 12, 48, 50, S.s4); R(128, 14, 44, 46, S.s2); R(130, 16, 40, 42, S.g2);
    R(140, 44, 20, 14, S.r2); R(144, 26, 12, 15, S.s5); R(142, 22, 16, 6, S.w); R(147, 18, 6, 5, S.w);
    R(147, 31, 2, 2, S.k); R(152, 31, 2, 2, S.k); R(148, 37, 5, 1, S.r3);
    R(136, 63, 28, 7, S.y); R(140, 66, 20, 1, S.s2);
    // escritorio
    R(106, 92, 92, 5, S.s4); R(106, 97, 92, 27, S.s3);
    R(112, 100, 36, 20, S.s2); R(156, 100, 36, 20, S.s2); R(127, 108, 5, 3, S.s5); R(171, 108, 5, 3, S.s5);
    // lámpara
    R(120, 86, 8, 6, S.g4); R(116, 74, 16, 12, S.g4); R(117, 75, 14, 3, S.g5);
    // sillón
    R(54, 94, 8, 30, S.r3); R(98, 94, 8, 30, S.r3); R(58, 80, 44, 22, S.r3); R(60, 82, 40, 4, S.r4);
    R(62, 102, 36, 20, S.r2); R(58, 122, 4, 4, S.s1); R(98, 122, 4, 4, S.s1);
    doorFrame(274, 42, 40, 84); doorLeaf(274, 42, 40, 84, false); R(278, 86, 3, 3, S.y);
  }

  function drawBiblio(t) {
    Gfx.blit(Gfx.bake('biblio', bgBiblio));
    if (!F('power_off')) glow(124, 80, 70, '200,230,140', 0.16 + (Math.sin(t * 11) > 0.85 ? -0.08 : 0));
    else R(116, 74, 16, 12, S.g2);
    if (!F('got_diario')) { R(144, 86, 20, 6, S.r3); R(144, 86, 20, 1, S.r4); R(146, 88, 14, 1, S.y); }
    if (!F('cuervo_distraido')) {
      Gfx.crow(148, 90, 'perch', t);
      if (G.fx.hiss > 0) { R(168, 71, 3, 1, S.r5); }
    } else {
      Gfx.crow(232, 22, 'perch', t + 1);
      R(246, 14, 6, 8, '#9fb4cf'); R(247, 15, 2, 3, S.w);  // espejo en la balda
    }
  }

  const cuervoBloquea = () => {
    Sound.sfx.caw(); G.fx.hiss = 1.5;
    say('¡CRAAA! El cuervo me picotea la mano y grazna con furia sobre el diario. Si sigue así, atraerá a Elvira.', 'warn');
    if (!G.fx.hissCool) { G.fx.hissCool = true; setTimeout(() => { G.fx.hissCool = false; }, 6000); Main.raiseDanger(1); }
  };

  const biblioHotspots = () => [
    !F('cuervo_distraido') && hs('cuervo', B.cuervo, 'Cuervo', cuervoBloquea, id => {
      if (id !== 'espejo') return false;
      G.set('cuervo_distraido'); Items.remove('espejo'); Sound.sfx.caw();
      say('Muestro el espejo y el cuervo se queda fascinado. Salta tras el brillo hasta lo alto de la estantería, y allí se pone a picotear su reflejo.'); return true;
    }),
    !F('got_diario') && hs('diario', B.diario, 'Diario', () => {
      if (!F('cuervo_distraido')) return cuervoBloquea();
      G.set('got_diario'); Items.add('diario');
      say('Un diario de tapas rojas: el de Lucía. Lo selecciono y pulso «Leer»... tiene pistas importantes.');
    }),
    hs('retrato', B.retrato, 'Retrato', () => { Sound.sfx.click(); Puzzles.readDoc('retrato'); }),
    hs('lampara', B.lampara, 'Lámpara', () => say('Una lámpara de pantalla verde. Su luz enfermiza parpadea.')),
    hs('escritorio', B.escritorio, 'Escritorio', () => say('Un escritorio con los cajones atascados. Hay tinta seca y un pañuelo con iniciales bordadas: «L.R.» Lucía.')),
    hs('sillon', B.sillon, 'Sillón', () => say('Un sillón de terciopelo rojo. Está caliente, como si alguien acabase de levantarse.')),
    hs('estL', B.estL, 'Estantería', () => say('Libros de cuentos, recetas y venenos «para plagas». Uno se titula «Cómo atender a los invitados».')),
    hs('estR', B.estR, 'Estantería', () => say('Tratados de botánica, fotos de decenas de excursionistas... todos sonriendo, todos con una taza de té.')),
    hs('puerta', B.puerta, 'Pasillo', () => go('pasillo'))
  ];

  /* =======================================================
     SÓTANO
     ======================================================= */
  const SO = {
    escaleras: { x: 4, y: 8, w: 62, h: 116 }, panel: { x: 124, y: 32, w: 62, h: 66 }, barriles: { x: 74, y: 84, w: 44, h: 42 },
    baul: { x: 210, y: 92, w: 62, h: 36 }, rata: { x: 172, y: 110, w: 54, h: 18 }, abrigos: { x: 274, y: 26, w: 44, h: 96 },
    hide: { x: 74, y: 104, w: 46, h: 50 }
  };
  const SW_X = [134, 147, 160, 173];

  function bgSotano() {
    R(0, 0, W, 124, S.n1);
    const r = rng(77);
    for (let y = 0, row = 0; y < 124; y += 10, row++) {
      R(0, y, W, 1, S.n2);
      for (let x = (row % 2) * 14; x < W; x += 28) { R(x, y, 1, 10, S.n2); if (r() < 0.3) R(x + 2, y + 2, 24, 7, S.n2); }
    }
    dither(180, 60, 50, 40, S.g1);
    R(0, 124, W, 56, S.s1); dither(0, 130, W, 50, S.s2); R(0, 124, W, 2, S.n2);
    R(0, 12, W, 5, S.s3); R(0, 13, W, 1, S.s4); R(60, 10, 4, 9, S.s4); R(200, 10, 4, 9, S.s4);
    // escalera descendente (izquierda)
    R(4, 6, 62, 6, S.s3);
    for (let i = 0; i < 7; i++) { R(4 + i * 8, 18 + i * 14, 64 - i * 8, 5, S.s3); R(4 + i * 8, 23 + i * 14, 64 - i * 8, 9, S.s2); }
    // cuadro eléctrico
    R(124, 32, 62, 66, S.n4); R(127, 35, 56, 60, S.n3); R(127, 35, 56, 2, S.n5);
    SW_X.forEach((x, i) => {
      R(x, 48, 8, 34, S.k); R(x + 3, 50, 2, 30, S.n2);
      // símbolos tiny sobre cada interruptor: sol, llave, ojo, luna
      if (i === 0) { R(x + 2, 39, 4, 4, S.y); R(x + 3, 37, 2, 1, S.y); R(x + 3, 44, 2, 1, S.y); }
      if (i === 1) { R(x, 39, 4, 4, S.s5); R(x + 3, 40, 5, 2, S.s5); }
      if (i === 2) { R(x, 40, 8, 3, S.w); R(x + 3, 39, 2, 5, S.g5); }
      if (i === 3) { R(x + 1, 38, 5, 6, '#cfd6e6'); R(x + 3, 37, 4, 5, S.n3); }
    });
    // barriles
    R(76, 86, 20, 38, S.s3); R(98, 94, 18, 30, S.s3);
    [90, 102, 114].forEach(y => R(76, y, 20, 2, S.n4)); [98, 110].forEach(y => R(98, y, 18, 2, S.n4));
    R(76, 86, 20, 2, S.s4); R(98, 94, 18, 2, S.s4);
    // abrigos colgados
    R(274, 26, 44, 3, S.n5);
    R(278, 30, 14, 62, S.r3); R(278, 30, 14, 3, S.r4); R(294, 32, 12, 58, S.g3); R(307, 32, 9, 66, S.s4); R(308, 34, 2, 60, S.s3);
  }

  function drawSotano(t) {
    Gfx.blit(Gfx.bake('sotano', bgSotano));
    const on = !F('power_off');
    // interruptores (arriba = encendido)
    SW_X.forEach(x => { R(x + 1, on ? 50 : 66, 6, 12, on ? S.r4 : S.n5); R(x + 1, on ? 50 : 66, 6, 2, on ? S.r5 : S.w); });
    R(150, 87, 8, 5, on ? S.r5 : S.g5);
    // bombilla
    R(158, 0, 1, 24, S.k); R(155, 24, 8, 8, on ? S.y : S.n4);
    if (on) glow(159, 28, 70, '255,210,120', 0.2 + (Math.sin(t * 17) > 0.7 ? -0.12 : 0));
    // baúl
    const open = F('baul_abierto');
    R(212, 102, 58, 24, S.s3); R(212, 102, 58, 2, S.s4); R(222, 102, 4, 24, S.n5); R(256, 102, 4, 24, S.n5);
    if (!open) { R(210, 94, 62, 9, S.s4); R(222, 94, 4, 9, S.n5); R(256, 94, 4, 9, S.n5); R(237, 100, 8, 8, S.s5); R(239, 102, 4, 4, S.k); }
    else {
      R(212, 88, 58, 6, S.s4); R(212, 94, 58, 8, S.k);
      if (!F('got_palanca')) { line(222, 96, 262, 100, S.n5, 2); R(260, 94, 4, 6, S.n5); }
    }
    // la rata gigante
    if (!F('rata_distraida')) {
      Gfx.rat(184, 126, 'guard', t);
      if (G.fx.hiss > 0) R(215, 118, 4, 1, S.w);
    } else { R(46, 148, 8, 4, S.y); Gfx.rat(18, 152, 'eat', t); }
  }

  const rataBloquea = () => {
    Sound.sfx.squeak(); G.fx.hiss = 1.5;
    say('Una rata del tamaño de un perro me enseña unos dientes amarillos. Protege el baúl. Si me acerco, me muerde.', 'warn');
    if (!G.fx.hissCool) { G.fx.hissCool = true; setTimeout(() => { G.fx.hissCool = false; }, 6000); Main.raiseDanger(1); }
  };

  const sotanoHotspots = () => [
    !F('rata_distraida') && hs('rata', SO.rata, 'Rata gigante', rataBloquea, id => {
      if (id !== 'queso') return false;
      G.set('rata_distraida'); Items.remove('queso'); Sound.sfx.squeak();
      say('Lanzo el queso al rincón. La rata chilla, corre tras él y se pone a roerlo. ¡El baúl queda libre!'); return true;
    }),
    hs('baul', SO.baul, 'Baúl', () => {
      if (!F('rata_distraida')) return rataBloquea();
      if (F('baul_abierto')) { say(F('got_palanca') ? 'El baúl está vacío, salvo por telarañas.' : 'Dentro hay una palanca.'); if (!F('got_palanca')) { G.set('got_palanca'); Items.add('palanca'); } return; }
      Puzzles.keypad({
        title: 'Candado del baúl', length: 4, code: '1931',
        hint: 'Cuatro dígitos. «El año de su boda.»',
        onSuccess() {
          G.set('baul_abierto'); Sound.sfx.creak();
          G.set('got_palanca'); Items.add('palanca');
          say('El candado salta. Entre herramientas oxidadas, ¡una palanca de hierro! Con esto podré arrancar los tablones.');
        }
      });
    }),
    hs('panel', SO.panel, 'Cuadro eléctrico', () => {
      if (F('power_off')) { say('El cuadro eléctrico está apagado. Silencio y oscuridad.'); return; }
      Puzzles.breaker({
        order: ['luna', 'ojo', 'llave', 'sol'],
        onSuccess: lightsOff,
        onFail() {
          G.fx.flicker = 0.8; G.fx.shake = 0.4;
          say('¡Chispazos! Me quemo los dedos y el ruido retumba en toda la casa. «¿Quién anda ahí?», canturrea una voz arriba.', 'warn');
          Main.raiseDanger(2);
        }
      });
    }),
    hs('barriles', SO.barriles, 'Barriles', () => say('Barriles con tapa de cera. Huelen a vinagre y a algo más dulce, que me revuelve el estómago.')),
    hs('abrigos', SO.abrigos, 'Abrigos', () => say('Tres prendas colgadas: el abrigo rojo de Marta, la chaqueta de Pablo, la bufanda de Lucía. Ya no los necesitarán. Mejor no pensar por qué.')),
    hs('escaleras', SO.escaleras, 'Subir', () => go('pasillo'))
  ];

  /* ---------- Registro de estancias ---------- */
  const rooms = {
    dormitorio: { name: 'Dormitorio', draw: drawDorm, hotspots: dormHotspots, hide: D.hide, hideName: 'Bajo la cama', dark: () => F('power_off') },
    pasillo: { name: 'Pasillo', draw: drawPasillo, hotspots: pasilloHotspots, hide: P.hide, hideName: 'Tras la cortina', dark: () => F('power_off') },
    cocina: { name: 'Cocina', draw: drawCocina, hotspots: cocinaHotspots, hide: C.hide, hideName: 'Bajo la mesa', dark: () => F('power_off') },
    biblioteca: { name: 'Biblioteca', draw: drawBiblio, hotspots: biblioHotspots, hide: B.hide, hideName: 'Tras el sillón', dark: () => F('power_off') },
    sotano: { name: 'Sótano', draw: drawSotano, hotspots: sotanoHotspots, hide: SO.hide, hideName: 'Tras los barriles', dark: () => true }
  };

  /** Texto al entrar por primera vez en cada estancia */
  const ENTER = {
    pasillo: 'Un pasillo largo y helado. Al fondo, la puerta de la calle, tapiada con tablones y cables que chisporrotean. Esa es la salida. Más cerca, oigo un canturreo...',
    cocina: 'Huele a hierbas y a algo dulzón. Sobre una repisa, un gato negro me observa sin pestañear.',
    biblioteca: 'Libros hasta el techo. Sobre el escritorio, un cuervo enorme vigila un diario de tapas rojas.',
    sotano: 'Bajo despacio con la linterna temblando. Un cuadro eléctrico, un baúl... y junto a él, dos ojillos rojos que brillan en la oscuridad.'
  };

  /* ---------- Navegación con transición ---------- */
  function go(room) {
    if (G.fade) return;
    Sound.sfx.door();
    G.fade = { t: 0, dur: 0.7, done: false, cb: () => { G.state.room = room; G.save(); enter(room); } };
  }
  function enter(room) {
    const key = 'v_' + room;
    if (!G.state.flags[key]) {
      G.state.flags[key] = true; G.save();
      if (ENTER[room]) say(ENTER[room]);
      if (room === 'pasillo') { G.fx.shadow = 3; Sound.sfx.hum(0.35); }
      if (room === 'sotano') setTimeout(() => Sound.sfx.squeak(), 700);
    }
  }

  /* =======================================================
     DIBUJO GENERAL Y HUD
     ======================================================= */
  const cur = () => rooms[G.state.room];
  const hotspots = () => cur().hotspots().filter(Boolean);
  const hideRect = () => cur().hide;

  function draw(t) {
    cur().draw(t);
    // persecución final: Elvira se acerca caminando
    if (G.chase && G.chase.room === G.state.room) {
      const p = G.chase.t / G.chase.max;
      Gfx.elvira(-30 + p * 230, G.chase.y, 1.25, t, { eyes: true });
    }
    if (isDark()) Gfx.darkness(G.mouse.x, G.mouse.y, 58, 0.9);
  }

  /** HUD dentro del lienzo: pistas, alerta, medidor de peligro, etiqueta */
  function drawHud(t, hover) {
    const g = Gfx.ctx();
    if (G.hintT > 0) {
      g.strokeStyle = `rgba(217,194,90,${0.5 + 0.4 * Math.sin(t * 12)})`; g.lineWidth = 1;
      hotspots().forEach(h => g.strokeRect(h.x + 0.5, h.y + 0.5, h.w - 1, h.h - 1));
    }
    if (G.alert) {
      const a = 0.07 + 0.08 * (0.5 + 0.5 * Math.sin(t * 9));
      g.fillStyle = `rgba(201,60,50,${a})`; g.fillRect(0, 0, W, H);
      const r = hideRect(), p = 0.5 + 0.5 * Math.sin(t * 10);
      g.strokeStyle = `rgba(255,${(120 + 100 * p) | 0},90,1)`; g.lineWidth = 2; g.strokeRect(r.x + 1, r.y + 1, r.w - 2, r.h - 2);
      if (Math.sin(t * 8) > -0.3) text('¡ESCÓNDETE!', 160, 6, S.r5, 'center');
      text('▶ ' + rooms[G.state.room].hideName, r.x + r.w / 2, r.y + r.h / 2 - 4, S.w, 'center');
      R(60, 18, 200, 3, S.r1); R(60, 18, (200 * Math.max(0, G.alert.t / G.alert.max)) | 0, 3, S.r5);
    }
    if (G.chase) {
      if (Math.sin(t * 10) > -0.3) text(G.chase.label, 160, 6, S.r5, 'center');
      R(60, 18, 200, 3, S.r1); R(60, 18, (200 * Math.max(0, 1 - G.chase.t / G.chase.max)) | 0, 3, S.r5);
      text(G.chase.clicks + '/' + G.chase.need, 160, 24, S.y, 'center');
    }
    // medidor de peligro
    text('ELVIRA', 234, 4, S.r4);
    for (let i = 0; i < 5; i++) {
      const lit = i < G.state.danger;
      R(282 + i * 7, 4, 5, 8, lit ? (G.state.danger >= 4 && Math.sin(t * 12) > 0 ? S.r5 : S.r4) : S.r1);
    }
    text('N' + G.state.level + ' · ' + rooms[G.state.room].name, 4, 4, S.n5);
    // etiqueta inferior
    let label = hover ? hover.name : '';
    if (G.selected) label = 'Usar ' + Items.defs[G.selected].name.toLowerCase() + (hover ? ' con ' + hover.name.toLowerCase() : ' con...');
    if (label) { text(label, 5, 171, S.k); text(label, 4, 170, S.w); }
  }

  /** Escondido: solo se ve una rendija por la que pasa Elvira */
  function drawHiding(p) {
    const g = Gfx.ctx();
    R(0, 0, W, H, '#000');
    const sx = 130, sy = 40, sw = 60, sh = 84;
    g.save(); g.beginPath(); g.rect(sx, sy, sw, sh); g.clip();
    R(sx, sy, sw, sh, '#0d0709');
    const ex = sx - 30 + p * (sw + 60);
    Gfx.elvira(ex, sy + sh, 1.5, G.t, { eyes: true });
    g.restore();
    g.strokeStyle = '#1b1b2b'; g.lineWidth = 2; g.strokeRect(sx, sy, sw, sh);
    if (Math.sin(G.t * 6) > -0.4) text('shhh...', 160, 142, S.r4, 'center');
    text('«¿Dónde estás, cielo?»', 160, 156, S.r3, 'center');
  }

  /** Pantalla de derrota: Elvira te atrapa */
  function drawOver(t) {
    R(0, 0, W, H, '#14040a');
    for (let i = 0; i < 12; i++) R(0, i * 15, W, 1, '#1d060d');
    Gfx.elviraFace(160, 92, 3, t);
  }

  /* =======================================================
     CINEMÁTICAS: bosque, casa exterior, menú
     ======================================================= */
  const NIGHT = ['#04050b', '#060914', '#080d1b', '#0b1224', '#0e172c', '#121c33', '#16223a', '#1a2842', '#1d2c4a', '#20304e'];
  const DAWN = ['#2a2038', '#3e2a48', '#5a3050', '#7d2a40', '#9a3a38', '#b05040', '#c9704a', '#d9905a', '#e0a868', '#e0b878'];
  function sky(cols) { const h = Math.ceil(130 / cols.length); cols.forEach((c, i) => R(0, i * h, W, h + 1, c)); }
  function pine(x, base, h, c) {
    for (let i = 0; i < h; i += 2) { const w = Math.round(i * 0.3) + 1; R(x - w, base - h + i, 2 * w + 1, 2, c); }
    R(x - 1, base, 3, 8, c);
  }
  function bgForest(dawn) {
    sky(dawn ? DAWN : NIGHT);
    if (!dawn) { disc(250, 34, 15, '#aeb8c8'); disc(255, 31, 3, '#8f9bb0'); disc(244, 40, 2, '#8f9bb0'); }
    else { disc(70, 118, 20, '#f0c070'); disc(70, 118, 14, '#f7dc9a'); }
    const r = rng(3);
    for (let i = 0; i < 24; i++) pine(i * 14 + ((r() * 8) | 0), 130, 34 + ((r() * 20) | 0), dawn ? '#3a2438' : '#080d18');
    R(0, 130, W, 50, dawn ? '#1a2418' : '#05080d');
    for (let i = 0; i < 12; i++) pine(i * 29 + ((r() * 10) | 0), 178, 70 + ((r() * 30) | 0), dawn ? '#0f150c' : '#030508');
  }
  function person(x, y, t, c, ph) {
    R(x - 3, y - 14, 7, 10, c); disc(x, y - 17, 3, c);
    const s = Math.round(Math.sin(t * 6 + ph) * 2);
    R(x - 3 + s, y - 4, 3, 5, c); R(x + 1 - s, y - 4, 3, 5, c);
  }
  function drawForest(t, o = {}) {
    Gfx.blit(Gfx.bake(o.dawn ? 'forestD' : 'forestN', () => bgForest(o.dawn)));
    if (o.walkers) [0, 1, 2, 3].forEach(i => person(60 + i * 18 + (o.dx || 0), 150, t, '#020306', i));
    if (o.run) { person(60 + o.run, 158, t * 2.4, '#020306', 0); }
    if (o.elvira) Gfx.elvira(o.elvira, 160, 1.6, t, { eyes: true });
  }
  function bgHouse(dawn) {
    sky(dawn ? DAWN : NIGHT);
    if (!dawn) disc(60, 30, 13, '#aeb8c8'); else disc(250, 100, 20, '#f0c070');
    R(0, 140, W, 40, dawn ? '#1a2418' : '#05080d');
    const hc = dawn ? '#140e12' : '#05070d';
    R(90, 84, 140, 60, hc);
    for (let i = 0; i < 30; i++) R(80 + i * 2, 84 - i * 1.3 | 0, 160 - i * 4 < 4 ? 4 : 160 - i * 4, 2, hc);
    R(104, 52, 10, 26, hc); R(100, 50, 18, 4, hc);
    for (let i = 0; i < 10; i++) pine(18 + i * 8 + (i % 2) * 4, 160, 40 + (i * 7) % 30, hc);
    for (let i = 0; i < 9; i++) pine(250 + i * 8, 162, 46 + (i * 11) % 30, hc);
    R(150, 112, 22, 32, '#1c1020'); R(148, 110, 26, 3, '#2a1c2c');
  }
  function drawHouse(t, o = {}) {
    Gfx.blit(Gfx.bake(o.dawn ? 'houseD' : 'houseN', () => bgHouse(o.dawn)));
    const lit = (x, y) => {
      const fl = 0.85 + 0.15 * Math.sin(t * 9 + x);
      R(x, y, 16, 18, o.dawn ? '#3a2c28' : `rgba(217,194,90,${fl})`); R(x + 7, y, 2, 18, S.k); R(x, y + 8, 16, 2, S.k);
      if (!o.dawn) glow(x + 8, y + 9, 36, '255,200,90', 0.2);
    };
    lit(112, 94); lit(196, 94);
    if (o.wave) {
      // Elvira se despide desde la ventana
      R(196, 94, 16, 18, '#d9c25a'); glow(204, 103, 40, '255,200,90', 0.3);
      R(201, 99, 6, 7, '#cbbd9f'); R(200, 96, 8, 4, '#a9a6ad'); R(202, 101, 1, 1, S.k); R(205, 101, 1, 1, S.k); R(202, 104, 3, 1, S.r3);
      R(198, 106, 12, 6, '#51161b');
      const w = Math.sin(t * 5) > 0 ? 0 : 3;
      R(210 + w, 100 - w, 3, 7, '#cbbd9f'); R(196, 94, 16, 1, S.k); R(203, 94, 1, 18, S.k);
    }
  }
  function drawMenuBg(t) {
    drawHouse(t, {});
    // niebla densa
    const g = Gfx.ctx();
    g.globalAlpha = 0.6; g.drawImage(Gfx.bake('fogMenu', () => { glow(160, 30, 200, '120,140,170', 0.3); }, W, 60), 0, 120); g.globalAlpha = 1;
  }

  /** Secuencias de cinemáticas: draw(t) + texto */
  const cinema = {
    intro: [
      { draw: t => drawForest(t, { walkers: true, dx: (t * 6) % 40 }), text: 'Cuatro amigos, un bosque y una tarde que se hizo noche. Nos habíamos perdido.' },
      { draw: t => drawForest(t, { walkers: true, elvira: 250 }), text: '—Ay, mis niños, ¡qué frío hace! Venid a mi casa. Tengo té caliente y bizcocho de miel.' },
      { draw: t => drawHouse(t, {}), text: 'Debimos desconfiar de aquella sonrisa tan amable. Dentro, la casa olía a flores marchitas.' },
      { draw: t => { R(0, 0, W, H, '#000'); if (Math.sin(t * 3) > -0.2) { Gfx.glow(160, 90, 60, '217,194,90', 0.12); } text('...', 160, 84, S.n5, 'center'); }, text: 'Del té solo recuerdo el sueño. Y una canción que no se acaba nunca.' },
      { draw: t => { R(0, 0, W, H, '#05070d'); text('3:15', 160, 80, S.n4, 'center', 16); }, text: 'Despierto encerrado. Marta, Pablo, Lucía... no contestan. Tengo que salir de aquí antes de que ella vuelva.' }
    ]
  };

  /** Registro de estancias nuevas (niveles 2, 3...): rooms = {id: {...}}, enterTexts = {id: texto} */
  function register(newRooms, enterTexts) {
    Object.assign(rooms, newRooms);
    Object.assign(ENTER, enterTexts || {});
  }

  /** Piezas de decorado y utilidades compartidas con los demás niveles */
  const art = { sky, pine, person, NIGHT, DAWN, wall, skirting, floorBoards, doorFrame, doorLeaf, flame, hs, inside, drawForest, drawHouse };

  return { rooms, register, art, go, enter, draw, drawHud, drawHiding, drawOver, drawMenuBg, cinema, hotspots, hideRect, inside, isDark, cur };
})();
