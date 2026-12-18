/* =========================================================
   main.js — Arranque, bucle principal, entrada (ratón/táctil),
   maquetación responsive, pantalla completa, mecánica de peligro,
   niveles, cinemáticas y finales.

   Mecánica de riesgo:
   - El medidor ELVIRA (0-5) sube con el tiempo (más rápido en cada nivel),
     con los errores (chispazos, notas falsas) y al provocar a las mascotas.
   - Al llegar a 5, Elvira llega: hay ~8 s para hacer clic en el escondite
     resaltado. Si no lo logras: GAME OVER (puedes reintentar).
   - Cada nivel termina con una persecución: pulsa el objetivo varias veces
     antes de que Elvira te alcance.
   ========================================================= */
const Main = (() => {
  const $ = id => document.getElementById(id);
  let canvas, bgfx, bgCtx, last = 0, cut = null;
  let lastHint = { id: -1, t: 0 };
  const ALERT_TIME = 8; // segundos para esconderse

  /* ---------- Maquetación responsive ---------- */
  function fit() {
    const iw = window.innerWidth, ih = window.innerHeight, root = document.documentElement;
    const portrait = ih > iw * 1.05, compact = !portrait && ih < 520;
    root.dataset.layout = portrait ? 'portrait' : (compact ? 'compact' : 'desk');
    root.style.setProperty('--fs', Math.max(9, Math.min(14, Math.min(iw / 32, ih / 40))).toFixed(1) + 'px');
    let w;
    if (portrait) w = iw;
    else if (compact) {
      // la escena usa toda la altura; el resto del ancho es el panel lateral
      const side = Math.max(190, Math.min(300, iw * 0.3));
      w = Math.floor(Math.min(iw - side - 20, (ih - 4) * 16 / 9));
    } else {
      w = Math.min(iw - 4, 1100);
      root.style.setProperty('--w', w + 'px');
      const hud = $('hud').offsetHeight + 10, avail = ih - hud - 8;
      if (w * 9 / 16 > avail) w = Math.max(240, Math.floor(avail * 16 / 9));
    }
    root.style.setProperty('--w', w + 'px');
  }

  /* ---------- Pantalla completa ---------- */
  function toggleFullscreen() {
    const d = document, el = d.documentElement;
    const isFs = d.fullscreenElement || d.webkitFullscreenElement;
    try {
      if (isFs) { (d.exitFullscreen || d.webkitExitFullscreen).call(d); return; }
      const rq = el.requestFullscreen || el.webkitRequestFullscreen;
      if (rq) {
        const p = rq.call(el);
        if (p && p.then) p.then(() => { try { screen.orientation.lock('landscape').catch(() => {}); } catch (e) { /* nada */ } }).catch(() => {});
      } else UI.say('Este navegador no permite pantalla completa. En iPhone: Compartir → «Añadir a pantalla de inicio» y ábrelo desde el icono.');
    } catch (e) { UI.say('No se pudo activar la pantalla completa.'); }
  }

  /* ---------- Peligro y eventos ---------- */
  function raiseDanger(n) {
    if (G.mode !== 'play') return;
    const s = G.state, before = s.danger;
    s.danger = Math.min(5, s.danger + n);
    Sound.setTension(s.danger);
    if (s.danger !== before) {
      if (s.danger === 2) Sound.sfx.creak();
      if (s.danger === 3) Sound.sfx.hum(0.5);
      if (s.danger === 4) { G.fx.flicker = 1; Sound.sfx.steps(4); }
    }
    if (s.danger >= 5 && !G.alert && !G.hiding && !G.chase) startAlert();
    G.save();
  }
  /** Vibración corta en móviles (solo si el sonido está activado) */
  function buzz(p) { try { if (!Sound.isMuted() && navigator.vibrate) navigator.vibrate(p); } catch (e) { /* nada */ } }
  function startAlert() {
    buzz([120, 80, 120]);
    G.alert = { t: ALERT_TIME, max: ALERT_TIME };
    Sound.sfx.alarm(); Sound.sfx.steps(8, 0.5); G.fx.flicker = 1;
    UI.say('¡Pasos! ¡Elvira viene hacia aquí! ¡Escóndete en el lugar marcado, rápido!', 'warn');
  }
  function doHide() {
    G.alert = null; G.hiding = { t: 0, dur: 5 };
    G.selected = null; UI.renderInventory();
    Sound.sfx.door(); Sound.sfx.hum(0.7); Sound.sfx.steps(5, 0.7);
    UI.say('Contengo la respiración. Una luz de farol pasa por la rendija...');
  }
  function ambient() {
    const room = G.state.room, r = Math.random();
    if (r < 0.2) { Sound.sfx.creak(); UI.say('Algo cruje en alguna parte. Pasos lentos, arrastrados.'); }
    else if (r < 0.4) { Sound.sfx.whisper(); UI.say('Un susurro me roza la nuca: «No te vayas, cielo...»', 'warn'); }
    else if (r < 0.55) { G.fx.flicker = 0.8; Sound.sfx.spark(); }
    else if (r < 0.7) {
      if (room === 'dormitorio') { G.fx.face = 1.6; Sound.sfx.scare(); buzz(150); }
      else { G.fx.shadow = 3; Sound.sfx.hum(0.4); }
    } else if (r < 0.85) {
      if (room === 'cocina') Sound.sfx.meow();
      else if (room === 'biblioteca') Sound.sfx.caw();
      else if (room === 'sotano' || room === 'cabana') Sound.sfx.squeak();
      else if (room === 'huerto') Sound.sfx.growl();
      else if (room === 'cripta') Sound.sfx.flap();
      else Sound.sfx.creak();
    } else Sound.sfx.hum(0.45);
  }

  /* ---------- Pistas ---------- */
  function hint() {
    if (G.mode !== 'play' || G.modalOpen) return;
    Sound.init();
    const h1 = Levels.hint(false);
    if (!h1) { UI.say('No se me ocurre nada más. Quizá deba probar lo que llevo encima.'); return; }
    G.hintT = 2.2;
    const now = performance.now();
    if (lastHint.id === h1.id && now - lastHint.t < 25000) {
      UI.say('Pista clara: ' + Levels.hint(true).text + ' (Elvira se acerca...)', 'warn');
      lastHint.t = now; raiseDanger(1);
    } else {
      UI.say(h1.text + ' [Otra pulsación de «Pista» dará una pista clara, pero Elvira se acercará.]');
      lastHint = { id: h1.id, t: now };
    }
  }

  /* ---------- Final: derrota ---------- */
  function caught() {
    if (G.mode !== 'play') return;
    G.mode = 'over'; G.alert = null; G.chase = null; G.hiding = null;
    G.state.deaths++; G.save(); buzz([300, 100, 400]);
    Sound.sfx.scare(); Sound.sfx.over(); Sound.setTension(0);
    setTimeout(() => { if (G.mode === 'over') UI.show('ov-over'); }, 1200);
  }
  function retry() {
    UI.hide('ov-over');
    const saved = G.load();
    const deaths = G.state ? G.state.deaths : 0;
    G.state = saved || G.newState();
    G.state.deaths = Math.max(deaths, G.state.deaths);
    G.state.danger = 1; // Elvira se aleja un poco
    resetRuntime(); G.mode = 'play';
    Sound.setTension(1); UI.renderInventory();
    UI.say('Despierto de nuevo en el mismo sitio. Esta vez no pienso fallar.');
  }

  /* ---------- Persecución final de cada nivel ---------- */
  /** opts: {room, y, need, max, target, label, msg, onWin} */
  function startChase(opts) {
    if (G.mode !== 'play') return;
    G.alert = null; G.selected = null; UI.renderInventory();
    G.chase = Object.assign({ t: 0, clicks: 0 }, opts);
    Sound.setTension(5); Sound.sfx.hum(0.9); Sound.sfx.steps(10, 0.6);
    UI.say(opts.msg, 'warn');
  }
  function chaseClick() {
    if (!G.chase) return;
    G.chase.clicks++; Sound.sfx.bang();
    if (G.chase.clicks >= G.chase.need) { const w = G.chase.onWin; G.chase = null; if (w) w(); }
  }

  /* ---------- Niveles ---------- */
  function finishLevel() {
    const lv = G.state.level, d = Levels.defs[lv];
    G.chase = null; G.alert = null; Sound.sfx.win(); Sound.setTension(0);
    if (lv >= Levels.count) {
      G.clearSave();
      startCut(Levels.finalFrames, () => { G.mode = 'win'; showEnd(); });
      return;
    }
    const next = Levels.defs[lv + 1];
    startCut(d.outro.concat(next.intro), () => beginLevel(lv + 1));
  }
  function beginLevel(n) {
    const s = G.state, d = Levels.defs[n];
    s.level = n; s.room = d.start; s.flags['v_' + d.start] = true;
    s.inv = s.inv.filter(i => i === 'linterna_on'); // solo se conserva la linterna
    s.danger = 1; G.save();
    resetRuntime(); G.mode = 'play'; Sound.setTension(1); UI.renderInventory();
    UI.say(d.startText);
  }
  function showEnd() {
    const t = Math.round(G.state.time / 60);
    $('end-stats').textContent = 'Tiempo de juego: ' + t + ' min · Veces atrapado: ' + G.state.deaths;
    Sound.sfx.win(); UI.show('ov-end');
  }

  /* ---------- Cinemáticas ---------- */
  function startCut(frames, done) {
    G.mode = 'cut'; cut = { frames, i: 0, t: 0, done };
    UI.show('b-skip'); UI.say(frames[0].text);
  }
  function nextCut() {
    if (!cut) return;
    cut.i++; cut.t = 0;
    if (cut.i >= cut.frames.length) endCut(); else UI.say(cut.frames[cut.i].text);
  }
  function endCut() {
    const d = cut && cut.done; cut = null; UI.hide('b-skip'); if (d) d();
  }

  /* ---------- Partidas ---------- */
  function resetRuntime() {
    G.alert = null; G.chase = null; G.hiding = null; G.selected = null; G.fade = null;
    G.dangerT = 0; G.ambT = 14; G.hintT = 0; G.fx = { flicker: 0, shadow: 0, face: 0, hiss: 0, shake: 0 };
    UI.closeModal();
  }
  function newGame() {
    Sound.init(); G.clearSave();
    G.state = G.newState(); G.save();
    resetRuntime(); UI.hide('ov-menu'); UI.renderInventory();
    Sound.sfx.hum(0.5);
    startCut(Levels.defs[1].intro, () => {
      G.mode = 'play'; resetRuntime(); UI.say(Levels.defs[1].startText);
    });
  }
  function continueGame() {
    Sound.init();
    const s = G.load(); if (!s) return newGame();
    G.state = s; G.state.danger = Math.min(G.state.danger, 1);
    resetRuntime(); UI.hide('ov-menu'); G.mode = 'play'; UI.renderInventory();
    Sound.setTension(G.state.danger);
    UI.say('Retomo la partida (nivel ' + s.level + '). Siguen cantando en algún lugar...');
  }
  function toMenu() {
    cut = null; UI.hide('b-skip'); UI.hide('ov-over'); UI.hide('ov-end'); UI.closeModal();
    G.mode = 'menu'; Sound.setTension(0);
    const sv = G.load(), b = $('b-continue');
    b.classList.toggle('hidden', !sv);
    if (sv) b.textContent = 'Continuar (nivel ' + sv.level + ')';
    UI.show('ov-menu');
    UI.say('La Casa de Elvira. Pulsa «Jugar» para empezar.');
  }

  /* ---------- Entrada ---------- */
  function toXY(e) {
    const r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * G.W / r.width, y: (e.clientY - r.top) * G.H / r.height };
  }
  let touchPad = 0; // margen extra de acierto con el dedo (px internos)
  const hit = (x, y) => {
    const hs = Scenes.hotspots();
    return hs.find(h => Scenes.inside(h, x, y)) ||
      (touchPad ? hs.find(h => Scenes.inside({ x: h.x - touchPad, y: h.y - touchPad, w: h.w + 2 * touchPad, h: h.h + 2 * touchPad }, x, y)) : null) || null;
  };

  function onDown(e) {
    Sound.init();
    touchPad = e.pointerType === 'touch' ? 5 : 0;
    const p = toXY(e); G.mouse.x = p.x; G.mouse.y = p.y;
    if (e.button === 2) return;
    if (G.mode === 'cut') { nextCut(); return; }
    if (G.mode !== 'play' || G.modalOpen || G.fade || G.hiding) return;
    if (performance.now() < G.lockUntil) return;
    Sound.sfx.click();
    const h = hit(p.x, p.y);
    if (G.alert && Scenes.inside(Scenes.hideRect(), p.x, p.y)) { doHide(); return; }
    if (G.chase) {
      if (h && h.id === G.chase.target) h.click(); else UI.say('¡No hay tiempo! ¡' + (G.chase.label || 'Rápido') + '!', 'warn');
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
  function onMove(e) { const p = toXY(e); G.mouse.x = p.x; G.mouse.y = p.y; }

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
    s.time += dt;

    if (G.hiding) {
      G.hiding.t += dt;
      if (G.hiding.t >= G.hiding.dur) {
        G.hiding = null; s.danger = 1; G.dangerT = 0; Sound.setTension(1);
        UI.say('Se aleja canturreando. Me quedo quieto un rato... y salgo con cuidado.');
      }
      return;
    }
    if (G.chase) { G.chase.t += dt; if (G.chase.t >= G.chase.max) caught(); return; }
    if (G.alert) { G.alert.t -= dt; if (G.alert.t <= 0) caught(); return; }
    // el peligro crece con el tiempo (más rápido sin luz y en niveles avanzados)
    const period = Levels.defs[s.level].period;
    G.dangerT += dt * (G.flag('power_off') && s.level === 1 ? 1.4 : 1);
    if (G.dangerT >= period) { G.dangerT = 0; raiseDanger(1); }
    G.ambT -= dt;
    if (G.ambT <= 0) { ambient(); G.ambT = Math.max(6, 16 + Math.random() * 12 - s.danger * 2.5); }
  }

  /** Dibuja en el lienzo de fondo a pantalla completa (menú, game over, final) */
  function renderBg(dt, fn, opts) {
    Gfx.setCtx(bgCtx); fn(); Gfx.post(dt, opts); Gfx.setCtx(Gfx.mainCtx());
  }

  function render(dt) {
    const g = Gfx.mainCtx();
    const full = G.mode === 'menu' || G.mode === 'over' || G.mode === 'win';
    bgfx.classList.toggle('hidden', !full);
    g.save();
    if (G.fx.shake > 0 && G.mode === 'play') g.translate((Math.random() * 4 - 2) | 0, (Math.random() * 4 - 2) | 0);

    if (G.mode === 'menu') renderBg(dt, () => Scenes.drawMenuBg(G.t));
    else if (G.mode === 'over') renderBg(dt, () => Scenes.drawOver(G.t), { flicker: Math.sin(G.t * 3) > 0.5 ? 1 : 0, fog: 0 });
    else if (G.mode === 'win') renderBg(dt, () => Levels.finalFrames[Levels.finalFrames.length - 1].draw(G.t), { fog: 0.4 });
    else if (G.mode === 'cut') { cut.frames[cut.i].draw(cut.t); Gfx.post(dt, { fog: 0.4 }); }
    else if (G.hiding) { Scenes.drawHiding(G.hiding.t / G.hiding.dur); Gfx.post(dt, { fog: 0 }); }
    else {
      Scenes.draw(G.t);
      Gfx.post(dt, { flicker: G.fx.flicker });
      const h = (G.modalOpen || G.fade) ? null : hit(G.mouse.x, G.mouse.y);
      Scenes.drawHud(G.t, h);
      canvas.style.cursor = h ? 'pointer' : 'default';
    }
    if (G.fade) {
      const half = G.fade.dur / 2, a = G.fade.t < half ? G.fade.t / half : 1 - (G.fade.t - half) / half;
      g.fillStyle = `rgba(0,0,0,${Math.max(0, Math.min(1, a))})`; g.fillRect(0, 0, G.W, G.H);
    }
    g.restore();
  }

  function loop(ts) {
    const dt = Math.min(0.1, (ts - last) / 1000 || 0); last = ts;
    if (!document.hidden) { update(dt); render(dt); }
    requestAnimationFrame(loop);
  }

  /* ---------- Arranque ---------- */
  function boot() {
    canvas = $('screen'); bgfx = $('bgfx'); bgCtx = bgfx.getContext('2d'); bgCtx.imageSmoothingEnabled = false;
    G.state = G.newState();
    Gfx.init(canvas);
    UI.init();
    fit();
    ['resize', 'orientationchange', 'fullscreenchange', 'webkitfullscreenchange'].forEach(ev => window.addEventListener(ev, () => { fit(); setTimeout(fit, 250); }));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

    // Entrada unificada (ratón + táctil) con Pointer Events
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    // iOS exige un gesto "click/touchend" para desbloquear el audio
    ['click', 'touchend', 'keydown'].forEach(ev => document.addEventListener(ev, () => Sound.init(), { passive: true }));

    $('b-play').addEventListener('click', newGame);
    $('b-continue').addEventListener('click', continueGame);
    $('b-how').addEventListener('click', () => UI.html('Instrucciones', HOW));
    $('b-credits').addEventListener('click', () => UI.html('Créditos', CREDITS));
    $('b-retry').addEventListener('click', retry);
    $('b-over-menu').addEventListener('click', toMenu);
    $('b-end-menu').addEventListener('click', toMenu);
    $('btn-menu').addEventListener('click', () => { if (G.mode === 'play' || G.mode === 'cut') toMenu(); });
    $('btn-hint').addEventListener('click', hint);
    $('btn-full').addEventListener('click', toggleFullscreen);
    $('b-full').addEventListener('click', toggleFullscreen);
    $('b-skip').addEventListener('click', e => { e.stopPropagation(); endCut(); });
    // atajos de teclado
    document.addEventListener('keydown', e => {
      if (G.modalOpen) return;
      if (e.key === 'f' || e.key === 'F') toggleFullscreen();
      else if (e.key === 'm' || e.key === 'M') { Sound.toggleMute(); UI.syncSoundLabels(); }
      else if (e.key === 'h' || e.key === 'H') hint();
    });

    // Evita que el móvil apague la pantalla durante la partida y silencia el audio al salir de la pestaña
    let wl = null;
    const lock = async () => { try { if (navigator.wakeLock && G.mode !== 'menu' && !wl) { wl = await navigator.wakeLock.request('screen'); wl.addEventListener('release', () => { wl = null; }); } } catch (e) { /* nada */ } };
    document.addEventListener('pointerdown', lock, { passive: true });
    document.addEventListener('visibilitychange', () => { Sound.pause(document.hidden); if (!document.hidden) lock(); });

    // PWA: funciona sin conexión y se puede instalar (solo sobre http/https)
    if ('serviceWorker' in navigator && /^https?:/.test(location.protocol)) navigator.serviceWorker.register('sw.js').catch(() => {});

    toMenu();
    requestAnimationFrame(loop);
  }

  const HOW = `
    <p><b>Objetivo:</b> escapa de Elvira a lo largo de 3 niveles: la casa, los terrenos y el camino del bosque.</p>
    <p><b>Clic / toque:</b> examina o usa las zonas de la escena. Las puertas te llevan a otras estancias.</p>
    <p><b>Inventario:</b> toca un objeto para seleccionarlo y luego una zona para usarlo. Toca otro objeto para combinarlos. Con una nota seleccionada, pulsa «Leer».</p>
    <p><b>Pista:</b> resalta las zonas interactivas y da una pista del objetivo. Una segunda pulsación da una pista clara, pero Elvira se acerca.</p>
    <p><b>Peligro:</b> el medidor ELVIRA sube con el tiempo y con tus errores. Al llegar al máximo, ¡haz clic en el escondite marcado antes de que acabe la cuenta atrás!</p>
    <p><b>Teclas:</b> F pantalla completa · M sonido · H pista · Esc deselecciona.</p>
    <p><b>Guardado:</b> automático. Usa «Continuar» en el menú.</p>`;
  const CREDITS = `
    <p>La Casa de Elvira — escape room de terror en 3 niveles.</p>
    <p>Diseño, código y arte: generados con Claude. Gráficos en Canvas, sonido con Web Audio API.</p>
    <p>Fuente Press Start 2P (Google Fonts, licencia OFL).</p>
    <p>Licencia: MIT.</p>`;

  window.addEventListener('DOMContentLoaded', boot);

  return { raiseDanger, startChase, chaseClick, caught, doHide, finishLevel, hint, toggleFullscreen };
})();
