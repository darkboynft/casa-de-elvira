/* =========================================================
   items.js — Objetos, iconos pixel art, inventario y combinación
   Para añadir un objeto: agrega una entrada en `defs`.
   Para una combinación: agrega una entrada en `combos`.
   ========================================================= */
const Items = (() => {
  const S = Gfx.S;
  const SLOTS = 8;

  /* Cada icono se dibuja en un lienzo de 16x16 con las utilidades R/disc */
  const defs = {
    linterna: {
      name: 'Linterna sin pilas', desc: 'Una linterna oxidada. El compartimento de las pilas está vacío.',
      icon(t) { const { R } = t; R(5, 2, 6, 3, S.s4); R(4, 5, 8, 2, S.n5); R(5, 7, 6, 7, S.n4); R(6, 8, 1, 5, S.n5); R(7, 14, 2, 1, S.k); R(5, 3, 6, 1, S.w); }
    },
    linterna_on: {
      name: 'Linterna', desc: 'Funciona. Su luz amarillenta tiembla, pero alumbra.',
      icon(t) { const { R } = t; R(5, 2, 6, 3, S.s4); R(4, 5, 8, 2, S.n5); R(5, 7, 6, 7, S.n4); R(6, 8, 1, 5, S.n5); R(5, 3, 6, 1, S.y); R(3, 0, 1, 2, S.y); R(12, 0, 1, 2, S.y); R(7, 0, 2, 1, S.y); }
    },
    pilas: {
      name: 'Pilas', desc: 'Dos pilas viejas. Aún les queda algo de carga.',
      icon(t) { const { R } = t; R(3, 4, 4, 9, S.g4); R(4, 3, 2, 1, S.w); R(4, 6, 2, 1, S.y); R(9, 4, 4, 9, S.g4); R(10, 3, 2, 1, S.w); R(10, 6, 2, 1, S.y); }
    },
    nota_marta: {
      name: 'Nota de Marta', desc: 'Una nota arrugada de Marta. Puedo leerla.', readable: true,
      icon(t) { const { R } = t; R(3, 2, 10, 12, S.s5); R(3, 2, 10, 1, S.w); R(5, 5, 6, 1, S.s3); R(5, 7, 6, 1, S.s3); R(5, 9, 4, 1, S.s3); R(5, 11, 5, 1, S.r3); }
    },
    llave_oxidada: {
      name: 'Llave oxidada', desc: 'Una llave pequeña y roñosa. Huele a hierro.',
      icon(t) { const { R, disc } = t; disc(5, 5, 3, S.s4); disc(5, 5, 1, S.k); R(7, 6, 7, 2, S.s4); R(11, 8, 2, 3, S.s4); R(13, 8, 1, 2, S.s4); }
    },
    abrelatas: {
      name: 'Abrelatas', desc: 'Un abrelatas de rueda. Sirve para las latas.',
      icon(t) { const { R, disc } = t; R(2, 10, 9, 3, S.r4); R(10, 5, 2, 6, S.n5); disc(11, 4, 2, S.w); disc(11, 4, 1, S.k); R(2, 10, 9, 1, S.r5); }
    },
    lata: {
      name: 'Lata de sardinas', desc: 'Una lata cerrada. Necesito algo para abrirla.',
      icon(t) { const { R } = t; R(2, 5, 12, 7, S.n5); R(2, 5, 12, 1, S.w); R(2, 11, 12, 1, S.n3); R(5, 7, 6, 3, S.r4); R(7, 8, 2, 1, S.y); }
    },
    sardinas: {
      name: 'Sardinas abiertas', desc: 'Huelen fatal... para un gato, es un manjar.',
      icon(t) { const { R } = t; R(2, 6, 12, 6, S.n5); R(3, 7, 10, 3, S.s5); R(4, 7, 3, 2, S.n4); R(8, 8, 4, 2, S.n4); R(12, 4, 3, 3, S.w); R(2, 11, 12, 1, S.n3); }
    },
    queso: {
      name: 'Trozo de queso', desc: 'Queso curado, duro como una piedra. Una rata no se resistiría.',
      icon(t) { const { R } = t; R(2, 7, 12, 6, S.y); R(4, 4, 8, 3, S.y); R(6, 3, 4, 1, S.y); R(2, 12, 12, 1, S.s4); R(5, 9, 2, 2, S.s4); R(10, 8, 2, 2, S.s4); R(8, 11, 1, 1, S.s4); }
    },
    llave_biblio: {
      name: 'Llave de la biblioteca', desc: 'Una llave con una etiqueta: «Biblioteca».',
      icon(t) { const { R, disc } = t; disc(5, 5, 3, S.g5); disc(5, 5, 1, S.k); R(7, 6, 7, 2, S.g5); R(11, 8, 2, 3, S.g5); R(13, 8, 1, 2, S.g5); R(3, 10, 4, 4, S.s5); }
    },
    espejo: {
      name: 'Espejo de mano', desc: 'Un espejo de mano con marco de plata ennegrecida. Brilla mucho.',
      icon(t) { const { R, disc } = t; disc(8, 6, 5, S.n5); disc(8, 6, 4, '#9fb4cf'); R(5, 4, 2, 1, S.w); R(7, 11, 2, 5, S.n5); R(10, 3, 1, 1, S.w); }
    },
    diario: {
      name: 'Diario de Lucía', desc: 'El diario de Lucía. Su letra tiembla en las últimas páginas.', readable: true,
      icon(t) { const { R } = t; R(3, 2, 10, 12, S.r3); R(3, 2, 2, 12, S.r2); R(6, 5, 5, 1, S.y); R(6, 7, 5, 1, S.s4); R(12, 2, 1, 12, S.w); }
    },
    palanca: {
      name: 'Palanca', desc: 'Una palanca de hierro. Pesada y con filo en la punta.',
      icon(t) { const { R } = t; R(3, 2, 3, 2, S.n5); R(5, 3, 2, 3, S.n5); R(6, 5, 3, 3, S.n5); R(8, 7, 3, 4, S.n5); R(10, 10, 3, 4, S.n5); R(3, 2, 1, 1, S.w); R(10, 10, 1, 4, S.w); }
    },

    /* ---------- Nivel 2: los terrenos ---------- */
    nota_pablo: {
      name: 'Nota de Pablo', desc: 'Un papel mojado que estaba en el bolsillo del espantapájaros. Es de Pablo.', readable: true,
      icon(t) { const { R } = t; R(3, 2, 10, 12, S.w); R(3, 2, 10, 1, S.n5); R(5, 5, 6, 1, S.n4); R(5, 7, 6, 1, S.n4); R(5, 9, 5, 1, S.n4); R(5, 11, 3, 1, S.r3); }
    },
    cubo: {
      name: 'Cubo', desc: 'Un cubo de zinc abollado. Le falta algo con lo que colgarlo.',
      icon(t) { const { R } = t; R(3, 5, 10, 9, S.n5); R(3, 5, 10, 1, S.w); R(4, 13, 8, 1, S.n3); R(3, 2, 1, 4, S.n4); R(12, 2, 1, 4, S.n4); R(3, 2, 10, 1, S.n4); }
    },
    cuerda: {
      name: 'Cuerda', desc: 'Un rollo de cuerda áspera, largo y resistente.',
      icon(t) { const { R, disc } = t; disc(8, 8, 6, S.s4); disc(8, 8, 3, '#0a0f1c'); R(2, 8, 2, 6, S.s5); R(11, 4, 4, 1, S.s5); R(5, 3, 3, 1, S.s3); }
    },
    cubo_soga: {
      name: 'Cubo con cuerda', desc: 'Un cubo atado a una cuerda. Ya puedo descolgarlo por un pozo.',
      icon(t) { const { R } = t; R(3, 8, 10, 7, S.n5); R(3, 8, 10, 1, S.w); R(4, 14, 8, 1, S.n3); R(8, 0, 1, 8, S.s5); R(7, 1, 1, 1, S.s4); R(9, 4, 1, 1, S.s4); R(3, 6, 10, 1, S.n4); }
    },
    hueso: {
      name: 'Hueso grande', desc: 'Un hueso enorme, ya limpio. Cualquier perro lo querría.',
      icon(t) { const { R, disc } = t; R(4, 7, 9, 3, S.w); disc(3, 6, 2, S.w); disc(3, 11, 2, S.w); disc(13, 6, 2, S.w); disc(13, 11, 2, S.w); R(5, 8, 7, 1, S.s5); }
    },
    llave_caja: {
      name: 'Llave pequeña', desc: 'Una llavecita plateada. Parece de una caja de herramientas.',
      icon(t) { const { R, disc } = t; disc(4, 5, 2, S.w); disc(4, 5, 1, S.k); R(5, 6, 8, 2, S.w); R(10, 8, 2, 3, S.w); R(13, 8, 1, 2, S.w); }
    },
    cortapernos: {
      name: 'Cortapernos', desc: 'Un cortapernos de mangos largos. Podría cortar una cadena gruesa.',
      icon(t) { const { R } = t; R(2, 12, 2, 4, S.r4); R(10, 12, 2, 4, S.r4); R(3, 8, 2, 5, S.n5); R(9, 8, 2, 5, S.n5); R(4, 4, 3, 4, S.n5); R(8, 4, 3, 4, S.n5); R(5, 1, 2, 3, S.w); R(8, 1, 2, 3, S.w); }
    },

    /* ---------- Nivel 3: el bosque ---------- */
    palo: {
      name: 'Palo largo', desc: 'Un palo recto y seco. Con algo en la punta sería una buena antorcha.',
      icon(t) { const { R } = t; R(11, 1, 3, 2, S.s4); R(9, 3, 3, 3, S.s4); R(7, 6, 3, 3, S.s3); R(5, 9, 3, 3, S.s4); R(3, 12, 3, 3, S.s3); }
    },
    trapo: {
      name: 'Mantel del altar', desc: 'Un paño de lino viejo, empapado en cera y aceite. Arde bien.',
      icon(t) { const { R } = t; R(2, 3, 12, 10, S.w); R(2, 3, 12, 1, S.s5); R(4, 6, 8, 1, S.r4); R(4, 9, 8, 1, S.r4); R(2, 12, 2, 2, S.w); R(10, 12, 3, 2, S.w); }
    },
    cerillas: {
      name: 'Cerillas', desc: 'Una caja de cerillas. Quedan unas pocas, secas por suerte.',
      icon(t) { const { R } = t; R(2, 6, 12, 8, S.r4); R(2, 6, 12, 2, S.s5); R(4, 10, 8, 1, S.r2); R(10, 1, 1, 5, S.s5); R(10, 0, 1, 1, S.r5); R(7, 2, 1, 4, S.s5); R(7, 1, 1, 1, S.r5); }
    },
    antorcha_off: {
      name: 'Antorcha sin encender', desc: 'Un palo con el mantel enrollado en la punta. Falta fuego.',
      icon(t) { const { R } = t; R(6, 5, 4, 5, S.w); R(6, 5, 4, 1, S.s5); R(7, 10, 2, 2, S.s4); R(6, 12, 2, 2, S.s3); R(5, 14, 2, 2, S.s4); }
    },
    antorcha: {
      name: 'Antorcha', desc: 'Una antorcha encendida. Las criaturas de la oscuridad le tienen miedo.',
      icon(t) { const { R } = t; R(6, 6, 4, 4, S.w); R(7, 10, 2, 2, S.s4); R(6, 12, 2, 2, S.s3); R(5, 14, 2, 2, S.s4); R(6, 2, 4, 4, S.r5); R(7, 0, 2, 3, S.y); R(7, 3, 2, 3, '#f7e9a0'); }
    },
    bidon: {
      name: 'Bidón de gasolina', desc: 'Un bidón rojo, pesado. Todavía suena a líquido dentro.',
      icon(t) { const { R } = t; R(3, 4, 10, 11, S.r4); R(3, 4, 10, 1, S.r5); R(9, 1, 4, 3, S.r3); R(10, 2, 2, 1, S.w); R(5, 7, 6, 4, S.r3); R(6, 8, 4, 2, S.y); }
    },
    bateria: {
      name: 'Batería de coche', desc: 'Una batería de coche, grande y pesada. Aún conserva algo de carga.',
      icon(t) { const { R } = t; R(1, 5, 14, 9, S.n4); R(1, 5, 14, 2, S.n5); R(3, 3, 3, 2, S.r5); R(10, 3, 3, 2, S.w); R(3, 9, 10, 1, S.k); R(7, 10, 2, 3, S.y); }
    },
    llave_contacto: {
      name: 'Llave de contacto', desc: 'Una llave de coche antigua con un llavero de cuero: «A. Montero».',
      icon(t) { const { R } = t; R(1, 3, 6, 6, S.s3); R(2, 4, 4, 4, S.s2); R(6, 5, 8, 2, S.w); R(11, 7, 2, 3, S.w); R(13, 7, 1, 2, S.w); }
    }
  };

  /** Combinaciones de objetos */
  const combos = [
    { a: 'linterna', b: 'pilas', out: 'linterna_on', msg: 'Coloco las pilas en la linterna... ¡se enciende! Ahora podré ver en la oscuridad.' },
    { a: 'lata', b: 'abrelatas', out: 'sardinas', consume: ['lata', 'abrelatas'], msg: 'Abro la lata con esfuerzo. El olor a pescado es atroz.' },
    // Nivel 2
    { a: 'cubo', b: 'cuerda', out: 'cubo_soga', msg: 'Ato bien la cuerda al asa del cubo. Ya puedo bajarlo a un pozo.' },
    // Nivel 3 (antorcha en dos pasos)
    { a: 'palo', b: 'trapo', out: 'antorcha_off', msg: 'Enrollo el mantel en la punta del palo y lo ato fuerte. Una antorcha... sin fuego.' },
    { a: 'antorcha_off', b: 'cerillas', out: 'antorcha', msg: 'La cerilla prende al segundo intento. ¡La antorcha arde con fuerza!' }
  ];

  const has = id => G.state.inv.includes(id);

  function add(id) {
    if (!has(id)) G.state.inv.push(id);
    UI.renderInventory(); G.save(); Sound.sfx.pickup();
  }
  function remove(id) {
    G.state.inv = G.state.inv.filter(i => i !== id);
    if (G.selected === id) G.selected = null;
    UI.renderInventory(); G.save();
  }

  /** Dibuja el icono de un objeto en un <canvas> */
  function drawIcon(id, canvas) {
    const g = canvas.getContext('2d');
    g.clearRect(0, 0, 16, 16);
    defs[id].icon(Gfx.tools(() => g));
  }

  /** Clic en una casilla del inventario: seleccionar o combinar */
  function clickSlot(id) {
    if (G.mode !== 'play' || G.modalOpen || G.hiding) return;
    Sound.sfx.click();
    if (G.selected && G.selected !== id) { tryCombine(G.selected, id); return; }
    // Notas y diarios: un toque los abre para leer (y quedan seleccionados por si se usan en la escena)
    if (defs[id].readable && (!G.selected || G.selected === id)) {
      G.selected = id; UI.renderInventory(); Puzzles.readDoc(id); return;
    }
    if (G.selected === id) { G.selected = null; UI.say('Guardo ' + defs[id].name.toLowerCase() + '.'); }
    else { G.selected = id; UI.say(defs[id].name + ': ' + defs[id].desc); }
    UI.renderInventory();
  }

  function tryCombine(a, b) {
    const c = combos.find(c => (c.a === a && c.b === b) || (c.a === b && c.b === a));
    G.selected = null;
    if (!c) {
      Sound.sfx.error(); UI.say('No veo cómo combinar eso.'); UI.renderInventory(); return;
    }
    (c.consume || [c.a, c.b]).forEach(remove);
    add(c.out); Sound.sfx.combine();
    UI.say(c.msg);
    UI.renderInventory(c.out);
  }

  /** Leer el objeto seleccionado (notas y diarios) */
  function read(id) {
    if (!id || !defs[id] || !defs[id].readable) return;
    Puzzles.readDoc(id);
  }

  return { defs, combos, SLOTS, has, add, remove, drawIcon, clickSlot, read };
})();
