/* =========================================================
   level3.js — NIVEL 3: El camino del bosque
   Estancias: sendero (nexo y camioneta), cabaña, capilla, cripta.

   Cadena de puzles:
   1. Sendero: lápida (año 1974) y palo. Candado de la cabaña = 1974.
   2. Cabaña: bidón de gasolina, cerillas y la nota de los murciélagos.
   3. Capilla: mantel (trapo). Palo + trapo + cerillas = antorcha.
      Partitura: tocar la nana de Elvira en el órgano -> llave de contacto.
   4. Cripta (oscura, con linterna): la antorcha ahuyenta a los
      murciélagos -> batería.
   5. Camioneta: gasolina + batería + llave -> arrancar (persecución final).
   ========================================================= */
(() => {
  const { S, R, disc, line, dither, glow, rng } = Gfx;
  const A = Scenes.art, hs = A.hs;
  const W = 320, H = 180;
  const F = k => G.flag(k);
  const say = (t, k) => UI.say(t, k);
  const has = Items.has, go = Scenes.go;

  /* =======================================================
     SENDERO
     ======================================================= */
  const SE = {
    cabana: { x: 6, y: 56, w: 84, h: 68 }, lapida: { x: 96, y: 92, w: 24, h: 32 }, capilla: { x: 124, y: 50, w: 80, h: 74 },
    palo: { x: 206, y: 114, w: 26, h: 12 }, camion: { x: 228, y: 78, w: 90, h: 48 }, hide: { x: 56, y: 126, w: 66, h: 30 }
  };

  function bgSendero() {
    A.nightSky(); A.grass(100);
    for (let y = 100; y < H; y++) { const hw = 22 + (y - 100) * 1.7; R(160 - hw, y, hw * 2, 1, '#26201a'); }
    dither(60, 130, 200, 50, '#1c1712');
    // cabaña de troncos
    R(6, 64, 84, 60, '#3d2d1c'); for (let y = 64; y < 124; y += 6) { R(6, y, 84, 1, '#24180e'); R(6, y + 3, 84, 1, '#4a3825'); }
    R(0, 50, 96, 14, '#24180e'); R(8, 42, 80, 9, '#1a1008'); R(70, 26, 12, 18, '#3a4152');
    R(14, 76, 18, 16, '#0a1426'); R(14, 76, 18, 16, '#1d2a1a'); R(22, 76, 1, 16, S.k); R(14, 84, 18, 1, S.k); glow(23, 84, 30, '255,200,90', 0.12);
    A.doorFrame(44, 84, 26, 40); R(44, 84, 26, 40, '#2a1c10'); R(47, 88, 20, 14, '#33220f');
    // capilla de piedra
    R(126, 60, 72, 64, '#3a4152'); for (let y = 60; y < 124; y += 8) R(126, y, 72, 1, '#2a3040');
    R(120, 52, 84, 10, '#24180e'); R(152, 22, 20, 32, '#3a4152'); R(156, 14, 12, 8, '#3a4152'); R(159, 8, 6, 6, '#3a4152');
    R(161, 0, 2, 10, '#7d8499'); R(158, 3, 8, 2, '#7d8499');
    R(148, 88, 28, 36, '#1a1424'); R(150, 90, 24, 34, '#0c0912'); R(161, 90, 1, 34, '#24180e');
    disc(162, 74, 6, '#7a4a9a'); disc(162, 74, 3, '#d9c25a'); glow(162, 74, 40, '180,140,220', 0.12);
    // lápida de Aurelio con flores
    R(98, 100, 20, 22, '#566078'); R(100, 96, 16, 6, '#566078'); R(106, 100, 4, 10, '#2a3040'); R(103, 103, 10, 3, '#2a3040');
    R(96, 118, 24, 5, '#c9604a'); R(100, 116, 6, 3, '#d9c25a');
    // tronco caído
    R(56, 128, 66, 11, '#2a1c10'); R(56, 128, 66, 2, '#3d2d1c'); disc(58, 133, 5, '#4a3825'); disc(58, 133, 2, '#24180e');
  }

  function drawTruck(t, ready) {
    // camioneta verde de Aurelio, mirando a la izquierda
    R(232, 100, 36, 20, '#2f4a31'); R(232, 100, 36, 2, '#3b5a3a');     // capó
    R(266, 82, 34, 38, '#2f4a31'); R(266, 82, 34, 3, '#3b5a3a');       // cabina
    R(270, 88, 24, 14, '#0a1426'); R(270, 88, 24, 14, '#10243a'); R(282, 88, 1, 14, S.k);
    R(300, 104, 20, 16, '#243a26'); R(300, 100, 20, 4, '#1b2e22');     // caja
    R(228, 112, 6, 8, '#9a9a9a');                                       // parachoques
    disc(246, 120, 8, '#06070c'); disc(246, 120, 4, '#566078'); disc(292, 120, 8, '#06070c'); disc(292, 120, 4, '#566078');
    R(234, 102, 6, 5, ready ? '#f7e9a0' : '#3a4152');
    if (ready) { glow(232, 104, 70, '255,240,170', 0.3 + 0.1 * Math.sin(t * 20)); }
    // hojas encima
    R(240, 96, 8, 3, '#3b5a3a'); R(272, 80, 6, 3, '#587a43');
  }

  function drawSendero(t) {
    Gfx.blit(Gfx.bake('sendero', bgSendero));
    drawTruck(t, F('truck_listo'));
    if (!F('got_palo')) { line(208, 124, 228, 116, S.s4, 2); line(208, 123, 228, 115, S.s3); }
    if (!F('cabana_abierta')) { R(64, 98, 6, 8, S.n5); R(65, 96, 4, 3, S.n5); R(66, 101, 2, 3, S.k); }
    else { R(44, 84, 26, 40, '#05080c'); R(44, 84, 8, 40, '#2a1c10'); }
    A.fireflies(t, 6); A.silhouette(t, 122);
  }

  function level3Chase() {
    Main.startChase({
      room: 'sendero', y: 128, need: 6, max: 9, target: 'camioneta', label: '¡ACELERA!',
      msg: '¡El motor tose y ruge! Elvira corre por el camino con el farol en alto. ¡Pulsa la camioneta para acelerar!',
      onWin: () => Main.finishLevel()
    });
  }

  const PIEZAS = { bidon: ['truck_bidon', 'Vierto la gasolina en el depósito. Huele fuerte, pero entra bien.'],
    bateria: ['truck_bateria', 'Conecto la batería a los bornes oxidados. Las luces del salpicadero parpadean.'],
    llave_contacto: ['truck_llave', 'La llave entra en el contacto como si la hubiera esperado todos estos años.'] };

  const senderoHotspots = () => [
    !F('got_palo') && hs('palo', SE.palo, 'Palo', () => {
      G.set('got_palo'); Items.add('palo'); say('Un palo largo, recto y seco. Con algo en la punta sería una buena antorcha.');
    }),
    hs('lapida', SE.lapida, 'Lápida', () => { Sound.sfx.click(); Puzzles.readDoc('lapida'); }),
    hs('cabana', SE.cabana, 'Cabaña', () => {
      if (F('cabana_abierta')) { go('cabana'); return; }
      Puzzles.keypad({
        title: 'Candado de la cabaña', length: 4, code: '1974',
        hint: 'Cuatro dígitos. En este camino hay un año grabado en piedra.',
        onSuccess() { G.set('cabana_abierta'); Sound.sfx.creak(); say('El candado cede y la puerta de la cabaña se entreabre sola.'); }
      });
    }),
    hs('capilla', SE.capilla, 'Capilla', () => go('capilla')),
    hs('camioneta', SE.camion, 'Camioneta', () => {
      if (G.chase) { Main.chaseClick(); return; }
      if (F('truck_listo')) { level3Chase(); return; }
      const f = [];
      if (!F('truck_bidon')) f.push('gasolina'); if (!F('truck_bateria')) f.push('una batería'); if (!F('truck_llave')) f.push('la llave de contacto');
      say('La camioneta verde de Aurelio, cubierta de hojas. Le falta: ' + f.join(', ') + '.');
    }, id => {
      const p = PIEZAS[id]; if (!p || F(p[0])) return false;
      G.set(p[0]); Items.remove(id); Sound.sfx.combine();
      if (F('truck_bidon') && F('truck_bateria') && F('truck_llave')) {
        G.set('truck_listo'); G.lockUntil = performance.now() + 1500; Sound.sfx.bang();
        say(p[1] + ' ¡El motor ruge! Pero algo se mueve entre los árboles: un farol se acerca...', 'warn');
        setTimeout(level3Chase, 1500);
      } else say(p[1]);
      return true;
    })
  ];

  /* =======================================================
     CABAÑA
     ======================================================= */
  const CA = {
    cama: { x: 14, y: 78, w: 78, h: 46 }, bidon: { x: 98, y: 96, w: 26, h: 28 }, cerillas: { x: 148, y: 82, w: 18, h: 10 },
    nota: { x: 170, y: 78, w: 22, h: 14 }, mesa: { x: 136, y: 90, w: 76, h: 34 }, estufa: { x: 218, y: 70, w: 46, h: 54 },
    ventana: { x: 118, y: 22, w: 44, h: 38 }, puerta: { x: 274, y: 44, w: 38, h: 80 }, hide: { x: 14, y: 120, w: 78, h: 32 }
  };

  function bgCabana() {
    R(0, 0, W, 122, '#26190d'); for (let y = 0; y < 122; y += 8) { R(0, y, W, 1, '#170f08'); R(0, y + 4, W, 1, '#33220f'); }
    R(0, 114, W, 8, '#170f08'); R(0, 122, W, 58, '#1a1008'); for (let x = 0; x < W; x += 18) R(x, 122, 1, 58, '#0e0804');
    R(118, 22, 44, 38, S.s3); R(121, 25, 38, 32, '#0a1426'); disc(146, 36, 5, '#aeb8c8'); R(139, 25, 2, 32, S.s3); R(121, 40, 38, 2, S.s3);
    // cama
    R(14, 100, 78, 24, '#3d2d1c'); R(14, 82, 8, 42, '#3d2d1c'); R(16, 90, 74, 12, '#2f3f66'); R(16, 90, 74, 2, '#43557f'); R(16, 86, 18, 6, '#a9a395');
    // mesa
    R(136, 90, 76, 5, S.s4); R(140, 95, 4, 29, S.s2); R(204, 95, 4, 29, S.s2); R(150, 84, 8, 7, S.w); R(188, 82, 18, 8, S.s5);
    // estufa
    R(218, 70, 46, 54, '#24242c'); R(218, 68, 46, 4, S.n4); R(228, 96, 26, 16, S.k); R(256, 30, 8, 40, S.n4);
    // estante con botes
    R(228, 34, 28, 3, S.s3); R(232, 24, 6, 10, S.g4); R(242, 26, 8, 8, S.r4);
    A.doorFrame(274, 44, 38, 80); A.doorLeaf(274, 44, 38, 80, false); R(278, 86, 3, 3, S.y);
  }

  function drawCabana(t) {
    Gfx.blit(Gfx.bake('cabana', bgCabana));
    if (!F('got_bidon')) { R(100, 102, 20, 22, S.r4); R(100, 102, 20, 2, S.r5); R(111, 97, 8, 5, S.r3); R(113, 98, 4, 2, S.w); R(104, 108, 12, 7, S.r3); R(106, 110, 8, 3, S.y); }
    if (!F('got_cerillas')) { R(148, 84, 16, 6, S.r4); R(148, 84, 16, 2, S.s5); }
    // fuego de la estufa
    const fl = 2 + Math.round(Math.sin(t * 15) * 2);
    R(232, 104 - fl, 18, 8 + fl, S.r5); R(236, 106 - fl, 10, 4, S.y); glow(241, 104, 70, '255,130,60', 0.2);
    A.silhouette(t, 122);
  }

  const cabanaHotspots = () => [
    !F('got_cerillas') && hs('cerillas', CA.cerillas, 'Cerillas', () => {
      G.set('got_cerillas'); Items.add('cerillas'); say('Una caja de cerillas sobre la mesa. Quedan unas pocas, secas por suerte.');
    }),
    hs('nota', CA.nota, 'Nota clavada', () => { Sound.sfx.click(); Puzzles.readDoc('nota_cabana'); }),
    !F('got_bidon') && hs('bidon', CA.bidon, 'Bidón rojo', () => {
      G.set('got_bidon'); Items.add('bidon'); say('Un bidón de gasolina, pesado y lleno hasta arriba. ¡Justo lo que necesita la camioneta!');
    }),
    hs('mesa', CA.mesa, 'Mesa', () => say('Una mesa con dos tazas. Una está vacía; en la otra, un resto de té que se mueve solo.')),
    hs('estufa', CA.estufa, 'Estufa', () => say('La estufa está encendida, y nadie la ha atendido. Quien viva aquí no está lejos... o nunca se fue.')),
    hs('cama', CA.cama, 'Cama', () => say('Una cama de hombre, bien hecha. Sobre la almohada hay unas gafas viejas dobladas con cuidado.')),
    hs('ventana', CA.ventana, 'Ventana', () => say('Por la ventana veo la capilla, con una luz violeta dentro. Alguien canturrea allí.')),
    hs('puerta', CA.puerta, 'Sendero', () => go('sendero'))
  ];

  /* =======================================================
     CAPILLA
     ======================================================= */
  const CP = {
    altar: { x: 128, y: 84, w: 66, h: 38 }, vidriera: { x: 124, y: 8, w: 76, h: 62 }, organo: { x: 232, y: 38, w: 74, h: 86 },
    partitura: { x: 236, y: 62, w: 24, h: 14 }, trampilla: { x: 138, y: 130, w: 46, h: 24 }, bancos: { x: 40, y: 80, w: 82, h: 46 },
    puerta: { x: 6, y: 44, w: 34, h: 80 }, hide: { x: 40, y: 118, w: 82, h: 36 }
  };
  const NOTAS = { mi: 329.6, fa: 349.2, sol: 392, la: 440, si: 493.9 };

  function bgCapilla() {
    R(0, 0, W, 122, '#161826'); for (let x = 0; x < W; x += 30) { R(x, 0, 2, 122, '#1e2133'); }
    R(0, 114, W, 8, '#0e0f1a'); R(0, 122, W, 58, '#1a1624'); for (let y = 122; y < H; y += 14) R(0, y, W, 1, '#0e0b14');
    R(160, 122, 1, 58, '#0e0b14');
    // vidriera de colores
    R(124, 8, 76, 62, '#2a3140'); const cols = ['#7a4a9a', '#9a3a34', '#d9c25a', '#2f6a8a', '#587a43', '#d9843a'];
    for (let i = 0; i < 6; i++) { const x = 128 + (i % 3) * 23, y = 12 + ((i / 3) | 0) * 28; R(x, y, 21, 26, cols[i]); R(x + 10, y, 1, 26, '#2a3140'); }
    R(124, 8, 76, 62, 'rgba(0,0,0,0)'); glow(162, 40, 100, '180,140,220', 0.1);
    // altar
    R(128, 84, 66, 38, S.s3); R(126, 82, 70, 4, S.s4); R(150, 64, 2, 18, S.s5); R(145, 68, 12, 2, S.s5);
    // bancos
    for (let i = 0; i < 3; i++) { R(40 + i * 4, 84 + i * 14, 82 - i * 8, 6, S.s3); R(40 + i * 4, 90 + i * 14, 82 - i * 8, 2, S.s1); R(44 + i * 4, 92 + i * 14, 3, 8, S.s2); }
    // órgano
    R(232, 40, 74, 84, S.s2); for (let i = 0; i < 8; i++) { R(236 + i * 9, 40, 6, 28 - (i % 3) * 4, S.n5); R(236 + i * 9, 40, 2, 28 - (i % 3) * 4, S.w); }
    R(232, 82, 74, 6, S.s4); R(236, 88, 66, 12, S.w); for (let i = 0; i < 11; i++) R(236 + i * 6, 88, 1, 12, S.k);
    for (let i = 0; i < 7; i++) R(240 + i * 9, 88, 4, 7, S.k);
    R(236, 62, 24, 14, S.s5); R(238, 65, 20, 1, S.k); R(238, 69, 20, 1, S.k); R(238, 73, 14, 1, S.k);
    A.doorFrame(6, 44, 34, 80); A.doorLeaf(6, 44, 34, 80, false); R(34, 86, 3, 3, S.y);
  }

  function drawCapilla(t) {
    Gfx.blit(Gfx.bake('capilla', bgCapilla));
    // velas en el altar
    A.flame(136, 82, t); A.flame(186, 82, t + 1);
    // mantel
    if (!F('got_trapo')) { R(132, 84, 58, 8, S.w); R(132, 84, 58, 1, S.s5); R(136, 90, 4, 6, S.w); R(182, 90, 4, 6, S.w); R(150, 86, 22, 1, S.r4); }
    // órgano abierto
    if (F('organo_ok')) { R(246, 44, 22, 18, '#05080c'); if (!F('got_llave_contacto')) { R(252, 50, 10, 3, S.w); R(250, 48, 5, 5, S.s3); glow(256, 51, 16, '255,255,220', 0.35); } }
    // trampilla a la cripta
    R(138, 130, 46, 24, '#1a1008'); R(140, 132, 42, 20, '#24180e'); R(160, 132, 1, 20, '#0e0804'); R(158, 140, 5, 4, S.n5);
    A.silhouette(t, 122);
  }

  const capillaHotspots = () => [
    !F('got_trapo') && hs('trapo', CP.altar, 'Mantel del altar', () => {
      G.set('got_trapo'); Items.add('trapo'); say('El mantel del altar, de lino grueso y empapado en cera. Con esto prenderá fácil.');
    }),
    hs('altar', CP.altar, 'Altar', () => say('Un altar con dos velas siempre encendidas y una taza de té llena. Nadie las cambia, pero nunca se apagan.')),
    hs('partitura', CP.partitura, 'Partitura', () => { Sound.sfx.click(); Puzzles.readDoc('partitura'); }),
    hs('organo', CP.organo, 'Órgano', () => {
      if (F('organo_ok')) {
        if (!F('got_llave_contacto')) { G.set('got_llave_contacto'); Items.add('llave_contacto'); say('En el hueco secreto del órgano hay una llave de coche con un llavero de cuero: «A. Montero». ¡La llave de la camioneta!'); }
        else say('El órgano suena solo, muy bajito, repitiendo la nana de Elvira.');
        return;
      }
      Puzzles.colors({
        title: 'Órgano de la capilla', order: ['mi', 'sol', 'si', 'la', 'sol', 'mi', 'fa', 'mi'],
        items: [{ id: 'mi', label: 'Mi', color: '#c9604a' }, { id: 'fa', label: 'Fa', color: '#d9843a' }, { id: 'sol', label: 'Sol', color: '#d9c25a' },
          { id: 'la', label: 'La', color: '#8aa65a' }, { id: 'si', label: 'Si', color: '#7fa6d0' }],
        hint: 'Ocho notas, una tras otra. Toca la nana de Elvira, la que he oído por toda la casa.',
        onPress(id) { Sound.tone(NOTAS[id], 0.5, 'triangle', 0.2); Sound.tone(NOTAS[id] * 2, 0.4, 'sine', 0.05); },
        onSuccess() { G.set('organo_ok'); Sound.sfx.creak(); say('Al sonar la última nota, un panel secreto se abre en el órgano con un chasquido.'); },
        onFail() { say('Suena una nota falsa, tan horrible que me duelen los oídos. Algo se mueve en el piso de arriba...', 'warn'); Main.raiseDanger(1); }
      });
    }),
    hs('vidriera', CP.vidriera, 'Vidriera', () => say('Una vidriera con una anciana sonriente rodeada de comensales dormidos. Los santos tienen caras de gente que conozco.')),
    hs('bancos', CP.bancos, 'Bancos', () => say('Los bancos están llenos de tazas de té, vacías y alineadas, una por cada invitado que ha pasado por aquí.')),
    hs('trampilla', CP.trampilla, 'Trampilla', () => {
      if (has('linterna_on')) go('cripta');
      else say('Una trampilla abierta que baja a una escalera negra como la boca de un lobo. No pienso bajar sin una luz.');
    }),
    hs('puerta', CP.puerta, 'Sendero', () => go('sendero'))
  ];

  /* =======================================================
     CRIPTA (oscura: se ve con la linterna)
     ======================================================= */
  const CR = {
    escaleras: { x: 4, y: 8, w: 56, h: 116 }, tumbas: { x: 66, y: 112, w: 54, h: 40 }, cuaderno: { x: 124, y: 86, w: 34, h: 18 },
    murci: { x: 196, y: 14, w: 90, h: 52 }, bateria: { x: 214, y: 92, w: 44, h: 32 }, sarc: { x: 160, y: 104, w: 46, h: 46 },
    hide: { x: 160, y: 108, w: 48, h: 46 }
  };

  function bgCripta() {
    R(0, 0, W, 124, S.n1); const r = rng(51);
    for (let y = 0, row = 0; y < 124; y += 10, row++) {
      R(0, y, W, 1, S.n2); for (let x = (row % 2) * 14; x < W; x += 28) R(x, y, 1, 10, S.n2);
    }
    R(0, 124, W, 56, '#0e0f1a'); dither(0, 130, W, 50, '#14152a');
    R(4, 6, 56, 6, S.s3); for (let i = 0; i < 7; i++) { R(4 + i * 8, 18 + i * 14, 56 - i * 8, 5, S.s3); R(4 + i * 8, 23 + i * 14, 56 - i * 8, 9, S.s2); }
    // nichos con ataúdes
    [[70, 30], [110, 30], [150, 30]].forEach(([x, y]) => { R(x, y, 34, 40, '#05060a'); R(x + 3, y + 8, 28, 24, '#3d2d1c'); R(x + 3, y + 8, 28, 3, S.s4); R(x + 13, y + 14, 8, 2, S.s5); });
    // losa central y sarcófago
    R(124, 96, 34, 10, '#3a4152'); R(126, 106, 6, 18, '#2a3040'); R(150, 106, 6, 18, '#2a3040'); R(128, 86, 26, 10, S.s5); R(128, 86, 26, 2, S.w);
    R(160, 108, 46, 18, '#566078'); R(160, 108, 46, 3, '#7d8499'); R(164, 102, 38, 8, '#3a4152');
    // estante de piedra para la batería
    R(212, 120, 50, 6, '#3a4152'); R(216, 124, 6, 14, '#2a3040'); R(252, 124, 6, 14, '#2a3140');
    // tumbas frescas
    [[70, 126], [88, 130], [106, 126]].forEach(([x, y], i) => { R(x, y, 14, 18, '#566078'); R(x + 1, y - 3, 12, 5, '#566078'); R(x - 3, y + 12, 20, 8, '#2a1c10'); R(x, y + 14, 4, 3, i === 1 ? S.y : S.r5); });
  }

  /** Murciélago colgado o en vuelo */
  function bat(x, y, t, fly) {
    const c = '#1a1424', w = fly ? Math.round(Math.sin(t * 22 + x) * 3) : 0;
    if (!fly) { R(x, y, 4, 7, c); R(x - 1, y + 2, 1, 5, c); R(x + 4, y + 2, 1, 5, c); R(x + 1, y + 6, 2, 1, S.r4); return; }
    R(x, y, 5, 4, c); R(x - 6, y + w - 2, 6, 2, c); R(x + 5, y - w - 2, 6, 2, c); R(x + 1, y + 1, 1, 1, S.r5); R(x + 3, y + 1, 1, 1, S.r5);
  }

  function drawCripta(t) {
    Gfx.blit(Gfx.bake('cripta', bgCripta));
    if (!F('got_bateria')) { R(216, 106, 40, 14, S.n4); R(216, 106, 40, 3, S.n5); R(220, 102, 7, 4, S.r5); R(244, 102, 7, 4, S.w); R(222, 112, 28, 2, S.k); R(232, 113, 6, 4, S.y); }
    if (!F('murcielagos_fuera')) {
      [[206, 18], [220, 26], [236, 16], [250, 30], [264, 20], [276, 34], [228, 42], [258, 46]].forEach(([x, y]) => bat(x, y + Math.round(Math.sin(t * 2 + x) * 1), t, false));
      if (G.fx.hiss > 0) [[210, 50], [236, 60], [262, 56], [248, 76]].forEach(([x, y]) => bat(x, y, t, true));
    } else {
      [0, 1, 2].forEach(i => bat(((t * 60 + i * 120) % 360) - 20, 30 + i * 22 + Math.sin(t * 6 + i) * 8, t, true));
    }
    A.silhouette(t, 122);
  }

  const murcielagosBloquean = () => {
    Sound.sfx.flap(); G.fx.hiss = 1.5;
    say('¡Un enjambre de murciélagos se abalanza sobre mí chillando! La linterna no les asusta lo más mínimo. Necesito algo con fuego de verdad.', 'warn');
    if (!G.fx.hissCool) { G.fx.hissCool = true; setTimeout(() => { G.fx.hissCool = false; }, 6000); Main.raiseDanger(1); }
  };

  const criptaHotspots = () => [
    !F('murcielagos_fuera') && hs('murcielagos', CR.murci, 'Murciélagos', murcielagosBloquean, id => {
      if (id !== 'antorcha') return false;
      G.set('murcielagos_fuera'); Items.remove('antorcha'); Sound.sfx.flap();
      say('Agito la antorcha y los murciélagos huyen chillando por las rendijas del techo. ¡El estante queda libre!'); return true;
    }),
    hs('bateria', CR.bateria, 'Batería', () => {
      if (!F('murcielagos_fuera')) return murcielagosBloquean();
      if (!F('got_bateria')) { G.set('got_bateria'); Items.add('bateria'); say('Una batería de coche, enorme y pesada. ¡Será la de la camioneta de Aurelio!'); }
      else say('El estante de piedra está vacío y frío.');
    }),
    hs('cuaderno', CR.cuaderno, 'Cuaderno', () => { Sound.sfx.click(); Puzzles.readDoc('cuaderno_elvira'); }),
    hs('tumbas', CR.tumbas, 'Tumbas', () => { Sound.sfx.click(); Puzzles.readDoc('tumbas'); }),
    hs('sarc', CR.sarc, 'Sarcófago', () => say('Un sarcófago enorme de piedra, con la tapa corrida. Dentro suena algo como un canturreo muy bajito. No lo abro.')),
    hs('escaleras', CR.escaleras, 'Subir', () => go('capilla'))
  ];

  /* ---------- Registro ---------- */
  const noDark = () => false;
  Scenes.register({
    sendero: { name: 'Sendero', draw: drawSendero, hotspots: senderoHotspots, hide: SE.hide, hideName: 'Tras el tronco', dark: noDark },
    cabana: { name: 'Cabaña', draw: drawCabana, hotspots: cabanaHotspots, hide: CA.hide, hideName: 'Bajo la cama', dark: noDark },
    capilla: { name: 'Capilla', draw: drawCapilla, hotspots: capillaHotspots, hide: CP.hide, hideName: 'Tras los bancos', dark: noDark },
    cripta: { name: 'Cripta', draw: drawCripta, hotspots: criptaHotspots, hide: CR.hide, hideName: 'Tras el sarcófago', dark: () => true }
  }, {
    sendero: 'Un camino de tierra entre pinos negros. A la izquierda, una cabaña de troncos; en el centro, una capilla de piedra; a la derecha, una vieja camioneta verde. Junto al camino, una lápida con flores frescas.',
    cabana: 'Una cabaña pequeña y ordenada. La estufa está encendida, pero no hay nadie. Sobre la mesa, un papel clavado con un cuchillo.',
    capilla: 'Velas encendidas, bancos llenos de tazas de té y un órgano con las teclas hundidas. Huele a cera y a flores muertas.',
    cripta: 'Bajo la escalera con la linterna temblando. Nichos, ataúdes y un enjambre de siluetas colgadas del techo que se agitan en la oscuridad...'
  });
})();
