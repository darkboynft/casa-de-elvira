/* =========================================================
   main.js — Arranque, bucle principal, entrada (ratón/táctil),
   mecánica de peligro, cinemáticas y finales.

   Mecánica de riesgo:
   - El medidor ELVIRA (0-5) sube con el tiempo (+1 cada ~70 s),
     con los errores (chispazos) y al provocar a las mascotas.
   - Al llegar a 5, Elvira llega: hay ~8 s para hacer clic en el
     escondite resaltado. Si no lo logras: GAME OVER.
   - Al cortar la luz y retirar los tablones empieza la persecución final.
   ========================================================= */
const Main = (() => {
  const $ = id => document.getElementById(id);
  let canvas, last = 0, cut = null;
  const DANGER_PERIOD = 70;   // segundos por punto de peligro
  const ALERT_TIME = 8;       // segundos para esconderse

  /* ---------- Ajuste responsive del tamaño ---------- */
  function fit() {
    const maxW = Math.min(window.innerWidth, 1100);
    let w = maxW;
    document.documentElement.style.setProperty('--w', w + 'px');
    const hud = $('hud').offsetHeight + 10;
    const avail = window.innerHeight - hud - 6;
    if (w * 9 / 16 > avail) w = Math.max(240, Math.floor(avail * 16 / 9));
    document.documentElement.style.setProperty('--w', w + 'px');
  }

  /* ---------- Peligro y eventos ---------- */
  function raiseDanger(n) {
    if (G.mode !== 'play') return;
    const s = G.state;
    const before = s.danger;
    s.danger = Math.min(5, s.danger + n);
    Sound.setTension(s.danger);
    if (s.danger !== before) {
      if (s.danger === 2) Sound.sfx.creak();
      if (s.danger === 3) { Sound.sfx.hum(0.5); }
      if (s.danger === 4) { G.fx.flicker = 1; Sound.sfx.steps(4); }
    }
    if (s.danger >= 5 && !G.alert && !G.hiding && !G.chase) startAlert();
    G.save();
  }

  function startAlert() {
    G.alert = { t: ALERT_TIME, max: ALERT_TIME };
    Sound.sfx.alarm(); Sound.sfx.steps(8, 0.5); G.fx.flicker = 1;
    UI.say('¡Pasos! ¡Elvira baja por el pasillo! ¡Escóndete en el lugar marcado, rápido!', 'warn');
  }

  function doHide() {
    G.alert = null; G.hiding = { t: 0, dur: 5 };
    G.selected = null; UI.renderInventory();
    Sound.sfx.door(); Sound.sfx.hum(0.7); Sound.sfx.steps(5, 0.7);
    UI.say('Contengo la respiración. Una luz de farol pasa por la rendija...');
  }

  function ambient() {
    const room = G.state.room, r = Math.random();
    if (r < 0.2) { Sound.sfx.creak(); UI.say('Algo cruje en el piso de arriba. Pasos lentos, arrastrados.'); }
    else if (r < 0.4) { Sound.sfx.whisper(); UI.say('Un susurro me roza la nuca: «No te vayas, cielo...»', 'warn'); }
    else if (r < 0.55) { G.fx.flicker = 0.8; Sound.sfx.spark(); }
    else if (r < 0.7) {
      if (room === 'pasillo') G.fx.shadow = 3;
      else if (room === 'dormitorio') { G.fx.face = 1.6; Sound.sfx.scare(); }
      else Sound.sfx.hum(0.4);
    } else if (r < 0.85) {
      if (room === 'cocina') Sound.sfx.meow();
      else if (room === 'biblioteca') Sound.sfx.caw();
      else if (room === 'sotano') Sound.sfx.squeak();
      else Sound.sfx.creak();
    } else Sound.sfx.hum(0.45);
  }

  /* ---------- Final: derrota ---------- */
  function caught() {
    if (G.mode !== 'play') return;
    G.mode = 'over'; G.alert = null; G.chase = null; G.hiding = null;
    Sound.sfx.scare(); Sound.sfx.over(); Sound.setTension(0);
    setTimeout(() => { if (G.mode === 'over') UI.show('ov-over'); }, 1200);
  }
  function retry() {
    UI.hide('ov-over');
    const saved = G.load();
    G.state = saved || G.newState();
    G.state.danger = 1; // Elvira se aleja un poco
    G.alert = null; G.chase = null; G.hiding = null; G.selected = null; G.fade = null;
    G.dangerT = 0; G.ambT = 10; G.mode = 'play';
    Sound.setTension(1); UI.renderInventory();
    UI.say('Despierto de nuevo en el mismo sitio. Esta vez no pienso fallar.');
  }

  /* ---------- Persecución final ---------- */
  function startChase() {
    if (G.mode !== 'play') return;
    G.alert = null;
    G.chase = { t: 0, max: 10, clicks: 0, need: 4 };
    Sound.setTension(5); Sound.sfx.hum(0.9); Sound.sfx.steps(10, 0.6);
    UI.say('¡Elvira viene por el pasillo con su farol! ¡Pulsa la puerta varias veces para forzar el picaporte!', 'warn');
  }
  function chaseClick() {
    if (!G.chase) return;
    G.chase.clicks++; Sound.sfx.bang();
    if (G.chase.clicks >= G.chase.need) { G.chase = null; win(); }
  }

  /* ---------- Final: victoria ---------- */
  function win() {
    Sound.sfx.win(); Sound.setTension(0);
    G.clearSave();
    startCut(Scenes.cinema.win, () => { G.mode = 'win'; UI.show('ov-end'); });
  }

  /* ---------- Cinemáticas (intro y final) ---------- */
  function startCut(frames, done) {
    G.mode = 'cut'; cut = { frames, i: 0, t: 0, done };
    UI.show('b-skip'); UI.say(frames[0].text, 'cut');
  }
  function nextCut() {
    if (!cut) return;
    cut.i++; cut.t = 0;
    if (cut.i >= cut.frames.length) endCut();
    else UI.say(cut.frames[cut.i].text);
  }
  function endCut() {
    const d = cut && cut.done; cut = null; UI.hide('b-skip'); if (d) d();
  }

  /* ---------- Partidas ---------- */
  function newGame() {
    Sound.init(); G.clearSave();
    G.state = G.newState(); G.save();
    resetRuntime(); UI.hide('ov-menu'); UI.renderInventory();
    Sound.sfx.hum(0.5);
    startCut(Scenes.cinema.intro, () => {
      G.mode = 'play'; G.dangerT = 0; G.ambT = 14;
      UI.say('Estoy encerrado en un dormitorio frío. Debo encontrar la forma de salir. Pulsa «Pista» si no sé dónde mirar.');
    });
  }
  function continueGame() {
    Sound.init();
    const s = G.load(); if (!s) return newGame();
    G.state = s; G.state.danger = Math.min(G.state.danger, 1);
    resetRuntime(); UI.hide('ov-menu'); G.mode = 'play'; UI.renderInventory();
    Sound.setTension(G.state.danger);
    UI.say('Retomo la partida. Siguen cantando en algún lugar de la casa.');
  }
  function resetRuntime() {
    G.alert = null; G.chase = null; G.hiding = null; G.selected = null; G.fade = null; G.cutLock = 0;
    G.dangerT = 0; G.ambT = 14; G.hintT = 0; G.fx = { flicker: 0, shadow: 0, face: 0, hiss: 0, shake: 0 };
  }
  function toMenu() {
    cut = null; UI.hide('b-skip'); UI.hide('ov-over'); UI.hide('ov-end'); UI.closeModal();
    G.mode = 'menu'; Sound.setTension(0);
    $('b-continue').classList.toggle('hidden', !G.hasSave());
    UI.show('ov-menu');
    UI.say('La Casa de Elvira. Pulsa «Jugar» para empezar.');
  }

  /* ---------- Entrada ---------- */
  function toCanvasXY(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height };
  }
  function hit(x, y) {
    return Scenes.hotspots().find(h => Scenes.inside(h, x, y)) || null;
  }
  function onDown(e) {
    Sound.init();
    const p = toCanvasXY(e); G.mouse.x = p.x; G.mouse.y = p.y;
    if (e.button === 2) return;
    if (G.mode === 'cut') { nextCut(); return; }
    if (G.mode !== 'play' || G.modalOpen || G.fade || G.hiding) return;
    if (performance.now() < G.lockUntil) return;
    Sound.sfx.click();
    const h = hit(p.x, p.y);
    // Alerta: el escondite tiene prioridad
    if (G.alert && Scenes.inside(Scenes.hideRect(), p.x, p.y)) { doHide(); return; }
    if (G.chase) {
      if (h && h.id === 'principal') h.click(); else UI.say('¡No hay tiempo! ¡La puerta!', 'warn');
      return;
    }
    if (!h) { if (G.selected) UI.say('Aquí no puedo usar eso.'); return; }
    if (G.selected) {
      const ok = h.use && h.use(G.selected);
      if (!ok) { Sound.sfx.error(); UI.say(['No creo que eso funcione aquí.', 'Eso no sirve para esto.', 'Mejor pruebo otra cosa.'][(Math.random() * 3) | 0]); }
      else { G.selected = null; UI.renderInventory(); }
      return;
    }
    h.click();
  }
  function onMove(e) { const p = toCanvasXY(e); G.mouse.x = p.x; G.mouse.y = p.y; }

  /* ---------- Bucle principal ---------- */
  function update(dt) {
    G.t += dt;
    G.hintT = Math.max(0, G.hintT - dt);
    ['flicker', 'shadow', 'face', 'hiss', 'shake'].forEach(k => { G.fx[k] = Math.max(0, G.fx[k] - dt); });
    if (G.fade) {
      G.fade.t += dt;
      if (!G.fade.done && G.fade.t >= G.fade.dur / 2) { G.fade.done = true; G.fade.cb(); }
      if (G.fade.t >= G.fade.dur) G.fade = null;
    }
    if (cut) cut.t += dt;
    if (G.mode !== 'play' || G.modalOpen) return;
    const s = G.state;

    if (G.hiding) {
      G.hiding.t += dt;
      if (G.hiding.t >= G.hiding.dur) {
        G.hiding = null; s.danger = 1; G.dangerT = 0; Sound.setTension(1);
        UI.say('Se aleja canturreando. Me quedo quieto un rato... y salgo con cuidado.');
      }
      return;
    }
    if (G.chase) {
      G.chase.t += dt;
      if (G.chase.t >= G.chase.max) caught();
      return;
    }
    if (G.alert) {
      G.alert.t -= dt;
      if (G.alert.t <= 0) caught();
      return;
    }
    // el peligro crece con el tiempo (más rápido sin luz)
    G.dangerT += dt * (G.flag('power_off') ? 1.4 : 1);
    if (G.dangerT >= DANGER_PERIOD) { G.dangerT = 0; raiseDanger(1); }
    // eventos ambientales aleatorios
    G.ambT -= dt;
    if (G.ambT <= 0) { ambient(); G.ambT = Math.max(6, 16 + Math.random() * 12 - s.danger * 2.5); }
  }

  function render(dt) {
    const g = Gfx.ctx();
    g.save();
    if (G.fx.shake > 0 && G.mode === 'play') g.translate((Math.random() * 4 - 2) | 0, (Math.random() * 4 - 2) | 0);

    if (G.mode === 'menu') {
      Scenes.drawMenuBg(G.t); Gfx.post(dt);
    } else if (G.mode === 'cut') {
      cut.frames[cut.i].draw(G.t); Gfx.post(dt, { fog: 0.4 });
    } else if (G.mode === 'over') {
      Scenes.drawOver(G.t); Gfx.post(dt, { flicker: Math.sin(G.t * 3) > 0.5 ? 1 : 0, fog: 0 });
    } else if (G.mode === 'win') {
      Scenes.cinema.win[Scenes.cinema.win.length - 1].draw(G.t); Gfx.post(dt, { fog: 0.4 });
    } else {
      if (G.hiding) {
        Scenes.drawHiding(G.hiding.t / G.hiding.dur); Gfx.post(dt, { fog: 0 });
      } else {
        Scenes.draw(G.t);
        Gfx.post(dt, { flicker: G.fx.flicker });
        const h = (G.modalOpen || G.fade) ? null : hit(G.mouse.x, G.mouse.y);
        Scenes.drawHud(G.t, h);
        if (h && !G.hiding) canvas.style.cursor = 'pointer'; else canvas.style.cursor = 'default';
      }
    }
    // transición negra
    if (G.fade) {
      const half = G.fade.dur / 2, a = G.fade.t < half ? G.fade.t / half : 1 - (G.fade.t - half) / half;
      g.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`; g.fillRect(0, 0, G.W, G.H);
    }
    g.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts;
    update(dt); render(dt);
    requestAnimationFrame(loop);
  }

  /* ---------- Arranque ---------- */
  function boot() {
    canvas = $('screen');
    G.state = G.newState();
    Gfx.init(canvas);
    UI.init();
    fit(); window.addEventListener('resize', fit); window.addEventListener('orientationchange', fit);
    // el cambio de fuente puede alterar la altura del HUD
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    // ratón y táctil unificados con Pointer Events
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);

    $('b-play').addEventListener('click', newGame);
    $('b-continue').addEventListener('click', continueGame);
    $('b-how').addEventListener('click', () => { Sound.init(); UI.html('Instrucciones', HOW); });
    $('b-credits').addEventListener('click', () => { Sound.init(); UI.html('Créditos', CREDITS); });
    $('b-retry').addEventListener('click', retry);
    $('b-over-menu').addEventListener('click', toMenu);
    $('b-end-menu').addEventListener('click', toMenu);
    $('btn-menu').addEventListener('click', () => { if (G.mode === 'play' || G.mode === 'cut') toMenu(); });
    $('b-skip').addEventListener('click', e => { e.stopPropagation(); endCut(); });

    toMenu();
    requestAnimationFrame(loop);
  }

  const HOW = `
    <p><b>Objetivo:</b> escapa de la casa de Elvira antes de que te atrape.</p>
    <p><b>Clic / toque:</b> examina o usa las zonas de la escena. Las puertas te llevan a otras estancias.</p>
    <p><b>Inventario:</b> toca un objeto para seleccionarlo y luego una zona para usarlo. Toca otro objeto para combinarlos. Con una nota seleccionada, pulsa «Leer».</p>
    <p><b>Pista:</b> resalta un momento las zonas interactivas. Esc o clic derecho deselecciona.</p>
    <p><b>Peligro:</b> el medidor ELVIRA sube con el tiempo y con tus errores. Al llegar al máximo, ¡haz clic en el escondite marcado antes de que acabe la cuenta atrás!</p>
    <p><b>Guardado:</b> automático. Usa «Continuar» en el menú.</p>`;
  const CREDITS = `
    <p>La Casa de Elvira — escape room de terror.</p>
    <p>Diseño, código y arte: generados con Claude. Gráficos en Canvas, sonido con Web Audio API.</p>
    <p>Fuente Press Start 2P (Google Fonts, licencia OFL).</p>
    <p>Licencia: MIT.</p>`;

  window.addEventListener('DOMContentLoaded', boot);

  return { raiseDanger, startChase, chaseClick, caught, win, doHide, G_state: () => G.state };
})();
