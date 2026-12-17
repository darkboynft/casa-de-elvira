/* =========================================================
   puzzles.js — Puzles (candados numéricos, panel de símbolos)
   y textos de notas y pistas ambientales.
   ========================================================= */
const Puzzles = (() => {
  const S = Gfx.S;

  /* ---------- Textos de pistas ---------- */
  const DOCS = {
    nota_marta: {
      title: 'Nota de Marta',
      lines: [
        'Si encuentras esto, no bebas nada y no te fíes de su sonrisa.',
        'Elvira nos sirvió té y bizcocho. Pablo dijo que sabía raro y se quedó dormido sobre la mesa. Después Lucía. Yo escupí el té, pero ella me vio.',
        'Me encerró aquí. Dijo que la llave de este cuarto está guardada en la cómoda, y que el candado «es cosa de relojes». Mira el reloj de la pared, el que se paró: hora y minutos, seguidos.',
        'Ya no me quedan fuerzas. Sal de aquí, por favor.'
      ],
      sign: '— Marta'
    },
    diario_lucia: {
      title: 'Diario de Lucía',
      lines: [
        'Día 2. Pablo encontró el cuadro eléctrico en el sótano. Toda la casa funciona con ese trasto, hasta la puerta de la calle: Elvira la conectó a la corriente para que nadie salga.',
        'Pablo logró apagarlo una vez siguiendo la canción que Elvira canturrea mientras cocina: cada verso es un interruptor. «Quien conozca la canción, conoce el orden», dijo.',
        'Para quitar los tablones hace falta una palanca. Elvira guarda sus herramientas en el baúl del sótano. El candado lleva el año de su boda: está en el retrato de esta biblioteca.',
        'Tengo sueño. El té...'
      ],
      sign: '— Lucía'
    },
    bordado: {
      title: 'Bordado de la cocina',
      lines: [
        'Un bordado enmarcado, con puntadas rojas sobre tela amarillenta:',
        '«Luna que vela,\nojo que ve,\nllave que cierra,\nsol que despierta.\nDulces sueños, mis queridos.»'
      ]
    },
    retrato: {
      title: 'Retrato',
      lines: [
        'Una joven Elvira sonríe junto a un hombre serio de bigote. Sus ojos parecen seguirme por la sala.',
        'En la placa dorada: «Elvira y Aurelio Montero — 19 de junio de 1931».'
      ]
    },

    /* ---------- Nivel 2 ---------- */
    nota_pablo: {
      title: 'Nota de Pablo',
      lines: [
        'Si lees esto, estoy en el huerto y ya no me responden las piernas. Vi a Elvira rezar ante el cobertizo: el candado tiene tres ruedas con símbolos.',
        'Primero el ojo, que todo lo vigila. Luego la llave, que encierra. Y al final el sol, que despierta. Así abre.',
        'Lo apunto por si alguno de vosotros llega hasta aquí. Sed más listos que yo.'
      ],
      sign: '— Pablo'
    },
    reloj_sol: {
      title: 'Reloj de sol',
      lines: [
        'Una placa de bronce, cubierta de musgo, en la base del reloj de sol:',
        '«Amanece en rojo.\nEl mediodía es amarillo.\nLa tarde se pone naranja.\nLa noche se cierra en violeta.\nQue florezcan así.»'
      ]
    },
    cuaderno_aurelio: {
      title: 'Cuaderno de Aurelio',
      lines: [
        'Una libreta de tapas de cuero, con la letra apretada de un anciano:',
        '«Estoy enfermo y no pasaré de este invierno. Elvira no soporta la soledad. Cuando yo falte, invitará a gente a tomar el té para que le hagan compañía... y el té siempre los duerme.»',
        '«Dejo preparada la camioneta del camino. Solo le falta gasolina, una batería y la llave, que escondí bajo la música que ella canturrea. Si alguien lee esto: huid por la verja y no miréis atrás.»'
      ],
      sign: '— Aurelio'
    },

    /* ---------- Nivel 3 ---------- */
    lapida: {
      title: 'Lápida',
      lines: [
        'Una lápida de granito con flores frescas, demasiado frescas:',
        '«AURELIO MONTERO\n1905 – 1974\nEsposo fiel. Esperaré.»'
      ]
    },
    partitura: {
      title: 'Partitura del órgano',
      lines: [
        'Una partitura amarillenta, con las notas escritas con letra temblorosa:',
        '«Mi · Sol · Si · La · Sol · Mi · Fa · Mi»',
        'Es la nana de Elvira. Reconozco el canturreo que me ha perseguido por toda la casa.'
      ]
    },
    nota_cabana: {
      title: 'Nota en la cabaña',
      lines: [
        'Un papel clavado con un cuchillo en la mesa:',
        '«Los murciélagos de la cripta le tienen pánico al fuego. Ni la linterna los espanta: hace falta llama de verdad. El mantel del altar, un palo y unas cerillas bastan.»'
      ],
      sign: '— A.'
    },
    cuaderno_elvira: {
      title: 'Cuaderno de Elvira',
      lines: [
        '«Hoy he recibido cuatro invitados. Son tan jóvenes... Me han prometido quedarse a cenar. El té siempre los calma. Ahora ya nunca estaré sola.»',
        'Debajo, con otra letra, temblorosa y apresurada:',
        '«Corred. La camioneta os espera junto al camino. — A.»'
      ]
    },
    tumbas: {
      title: 'Tres tumbas nuevas',
      lines: [
        'Tres lápidas recientes, con la tierra aún removida y flores del jardín:',
        '«MARTA»   «PABLO»   «LUCÍA»',
        'Una cuarta lápida, vacía, tiene mi nombre grabado a medias.'
      ]
    }
  };

  function readDoc(id) {
    const d = DOCS[id]; if (!d) return;
    UI.note(d.title, d.lines, d.sign);
  }

  /* ---------- Candado numérico ---------- */
  /** opts: {title, length, code, hint, onSuccess} */
  function keypad(opts) {
    const wrap = document.createElement('div');
    const disp = document.createElement('div'); disp.className = 'kp-display';
    const digits = [];
    for (let i = 0; i < opts.length; i++) {
      const d = document.createElement('div'); d.className = 'kp-digit'; d.textContent = '_';
      disp.appendChild(d); digits.push(d);
    }
    const pad = document.createElement('div'); pad.className = 'kp-pad';
    let val = '', busy = false;

    const update = () => digits.forEach((d, i) => { d.textContent = val[i] || '_'; });
    const press = n => {
      if (busy || val.length >= opts.length) return;
      val += n; Sound.sfx.key(); update();
      if (val.length === opts.length) { busy = true; setTimeout(check, 260); }
    };
    const back = () => { if (!busy) { val = val.slice(0, -1); update(); } };
    function check() {
      if (val === opts.code) {
        disp.classList.add('ok'); Sound.sfx.unlock();
        setTimeout(() => { UI.closeModal(); opts.onSuccess(); }, 500);
      } else {
        disp.classList.add('bad'); Sound.sfx.error();
        setTimeout(() => { disp.classList.remove('bad'); val = ''; update(); busy = false; }, 520);
      }
    }
    [1, 2, 3, 4, 5, 6, 7, 8, 9, '←', 0].forEach(n => {
      const b = document.createElement('button'); b.className = 'kp-btn'; b.textContent = n;
      b.addEventListener('click', () => (n === '←' ? back() : press(String(n))));
      pad.appendChild(b);
    });
    const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = opts.hint || '';
    wrap.append(disp, pad, hint);

    const onKey = e => {
      if (/^[0-9]$/.test(e.key)) press(e.key);
      else if (e.key === 'Backspace') back();
    };
    document.addEventListener('keydown', onKey);
    UI.modalOpen(opts.title, wrap, () => document.removeEventListener('keydown', onKey));
  }

  /* ---------- Panel de símbolos (cuadro eléctrico) ---------- */
  function drawSymbol(canvas, name) {
    const g = canvas.getContext('2d'); g.clearRect(0, 0, 16, 16);
    const { R, disc } = Gfx.tools(() => g);
    if (name === 'sol') {
      disc(8, 8, 3, S.y);
      [[7, 0, 2, 3], [7, 13, 2, 3], [0, 7, 3, 2], [13, 7, 3, 2], [2, 2, 2, 2], [12, 2, 2, 2], [2, 12, 2, 2], [12, 12, 2, 2]].forEach(r => R(r[0], r[1], r[2], r[3], S.y));
    } else if (name === 'luna') {
      disc(8, 8, 6, '#cfd6e6'); disc(11, 6, 5, '#0f1628');
    } else if (name === 'ojo') {
      R(1, 7, 14, 2, S.w); R(3, 5, 10, 6, S.w); R(5, 4, 6, 8, S.w);
      disc(8, 8, 3, S.g5); disc(8, 8, 1, S.k);
    } else if (name === 'llave') {
      disc(5, 5, 3, S.s5); disc(5, 5, 1, '#0f1628'); R(7, 5, 8, 2, S.s5); R(11, 7, 2, 4, S.s5); R(14, 7, 1, 3, S.s5);
    }
  }

  /**
   * Cuadro eléctrico: hay que pulsar los 4 símbolos en el orden correcto.
   * opts: {order, onSuccess, onFail}
   */
  function breaker(opts) {
    const wrap = document.createElement('div');
    const lamps = document.createElement('div'); lamps.className = 'sym-lamps';
    const ls = opts.order.map(() => { const l = document.createElement('div'); l.className = 'lamp'; lamps.appendChild(l); return l; });
    const panel = document.createElement('div'); panel.className = 'sym-panel';
    const names = { sol: 'SOL', luna: 'LUNA', ojo: 'OJO', llave: 'LLAVE' };
    let pos = 0, busy = false;
    // Orden de presentación distinto al de la solución
    ['sol', 'llave', 'ojo', 'luna'].forEach(sym => {
      const b = document.createElement('button'); b.className = 'sym-btn';
      const c = document.createElement('canvas'); c.width = 16; c.height = 16; drawSymbol(c, sym);
      const l = document.createElement('span'); l.textContent = names[sym];
      b.append(c, l);
      b.addEventListener('click', () => {
        if (busy || b.classList.contains('on')) return;
        if (sym === opts.order[pos]) {
          b.classList.add('on'); ls[pos].classList.add('on'); pos++; Sound.sfx.key();
          if (pos === opts.order.length) { busy = true; setTimeout(() => { UI.closeModal(); opts.onSuccess(); }, 600); }
        } else {
          busy = true; ls.forEach(x => x.classList.add('bad')); Sound.sfx.spark();
          setTimeout(() => {
            ls.forEach(x => x.classList.remove('bad', 'on'));
            panel.querySelectorAll('.sym-btn').forEach(x => x.classList.remove('on'));
            pos = 0; busy = false;
          }, 700);
          if (opts.onFail) opts.onFail();
        }
      });
      panel.appendChild(b);
    });
    const hint = document.createElement('p'); hint.className = 'hint';
    hint.textContent = 'Cuatro interruptores con símbolos. Un fallo provoca chispazos... y Elvira los oye.';
    wrap.append(lamps, panel, hint);
    UI.modalOpen('Cuadro eléctrico', wrap);
  }

  /* ---------- Teclas / macetas de colores (se pueden repetir) ---------- */
  /** opts: {title, items:[{id,label,color}], order:[ids], hint, onPress(id), onSuccess, onFail} */
  function colors(opts) {
    const wrap = document.createElement('div');
    const lamps = document.createElement('div'); lamps.className = 'sym-lamps';
    const ls = opts.order.map(() => { const l = document.createElement('div'); l.className = 'lamp'; lamps.appendChild(l); return l; });
    const panel = document.createElement('div'); panel.className = 'col-panel'; panel.style.setProperty('--n', opts.items.length);
    let pos = 0, busy = false;
    opts.items.forEach(it => {
      const b = document.createElement('button'); b.className = 'col-btn'; b.textContent = it.label; b.style.background = it.color;
      b.addEventListener('click', () => {
        if (busy) return;
        if (opts.onPress) opts.onPress(it.id); else Sound.sfx.key();
        b.classList.add('on'); setTimeout(() => b.classList.remove('on'), 160);
        if (it.id === opts.order[pos]) {
          ls[pos].classList.add('on'); pos++;
          if (pos === opts.order.length) { busy = true; setTimeout(() => { UI.closeModal(); opts.onSuccess(); }, 600); }
        } else {
          busy = true; ls.forEach(x => x.classList.add('bad')); Sound.sfx.error();
          setTimeout(() => { ls.forEach(x => x.classList.remove('bad', 'on')); pos = 0; busy = false; }, 650);
          if (opts.onFail) opts.onFail();
        }
      });
      panel.appendChild(b);
    });
    const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = opts.hint || '';
    wrap.append(lamps, panel, hint);
    UI.modalOpen(opts.title, wrap);
  }

  /* ---------- Candado de ruedas con símbolos ---------- */
  /** opts: {title, symbols:[names], code:[names], hint, onSuccess, onFail} */
  function dials(opts) {
    const wrap = document.createElement('div');
    const row = document.createElement('div'); row.className = 'dial-row';
    const idx = opts.code.map(() => 0), cvs = [];
    const paint = i => drawSymbol(cvs[i], opts.symbols[idx[i]]);
    opts.code.forEach((_, i) => {
      const col = document.createElement('div'); col.className = 'dial-col';
      const up = document.createElement('button'); up.className = 'dial-btn'; up.textContent = '▲';
      const dn = document.createElement('button'); dn.className = 'dial-btn'; dn.textContent = '▼';
      const win = document.createElement('div'); win.className = 'dial-win';
      const c = document.createElement('canvas'); c.width = 16; c.height = 16; win.appendChild(c); cvs.push(c);
      const turn = d => { idx[i] = (idx[i] + d + opts.symbols.length) % opts.symbols.length; paint(i); Sound.sfx.key(); };
      up.addEventListener('click', () => turn(1)); dn.addEventListener('click', () => turn(-1));
      col.append(up, win, dn); row.appendChild(col); paint(i);
    });
    const go = document.createElement('button'); go.className = 'pbtn'; go.textContent = 'Abrir candado'; go.style.margin = '8px auto 0'; go.style.display = 'block';
    go.addEventListener('click', () => {
      if (opts.code.every((s, i) => opts.symbols[idx[i]] === s)) {
        row.classList.add('ok'); Sound.sfx.unlock();
        setTimeout(() => { UI.closeModal(); opts.onSuccess(); }, 500);
      } else {
        row.classList.add('bad'); Sound.sfx.error(); setTimeout(() => row.classList.remove('bad'), 400);
        if (opts.onFail) opts.onFail();
      }
    });
    const hint = document.createElement('p'); hint.className = 'hint'; hint.textContent = opts.hint || '';
    wrap.append(row, go, hint);
    UI.modalOpen(opts.title, wrap);
  }

  return { DOCS, readDoc, keypad, breaker, colors, dials, drawSymbol };
})();
