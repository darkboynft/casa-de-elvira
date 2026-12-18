/* =========================================================
   audio.js — Sonido 100 % sintetizado con Web Audio API
   Sin archivos externos: osciladores, ruido y filtros.
   El audio arranca tras el primer clic (política de autoplay).
   ========================================================= */
const Sound = (() => {
  let ctx = null, master = null, noiseBuf = null;
  let muted = false, tension = 0, drone = null, hbTimer = null;
  try { muted = localStorage.getItem('casaElviraMute') === '1'; } catch (e) { /* nada */ }

  /** Crea el contexto de audio (debe llamarse desde un gesto del usuario) */
  function init() {
    if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = muted ? 0 : 0.9;
      const comp = ctx.createDynamicsCompressor();
      master.connect(comp); comp.connect(ctx.destination);
      // Búfer de ruido blanco reutilizable
      const len = ctx.sampleRate * 2;
      noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      startDrone();
      heartbeatLoop();
    } catch (e) { ctx = null; }
  }

  /** Tono simple con envolvente */
  function tone(f, d, type = 'sine', vol = 0.2, slide = null, delay = 0) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + d);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.02, d / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    o.connect(g); g.connect(master);
    o.start(t); o.stop(t + d + 0.05);
  }

  /** Ráfaga de ruido filtrado */
  function noise(d, vol = 0.2, ftype = 'lowpass', freq = 1000, q = 1, delay = 0, sweepTo = null) {
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const s = ctx.createBufferSource();
    s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter();
    f.type = ftype; f.Q.value = q;
    f.frequency.setValueAtTime(freq, t);
    if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + d);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + Math.min(0.03, d / 3));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    s.connect(f); f.connect(g); g.connect(master);
    s.start(t, Math.random() * 0.4); s.stop(t + d + 0.05);
  }

  /** Drone ambiental inquietante en bucle */
  function startDrone() {
    const g = ctx.createGain();
    g.gain.value = 0.0001; g.connect(master);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass'; lp.frequency.value = 220; lp.Q.value = 2; lp.connect(g);
    const mk = (type, f, vol, dest) => {
      const o = ctx.createOscillator(), og = ctx.createGain();
      o.type = type; o.frequency.value = f; og.gain.value = vol;
      o.connect(og); og.connect(dest); o.start(); return og;
    };
    mk('sawtooth', 55, 0.5, lp);
    mk('sawtooth', 55.7, 0.5, lp);
    mk('sine', 82.4, 0.5, lp);
    const dis = mk('triangle', 77.8, 0.0, lp); // tritono: sube con la tensión
    // LFO que abre y cierra el filtro lentamente
    const lfo = ctx.createOscillator(), lg = ctx.createGain();
    lfo.frequency.value = 0.07; lg.gain.value = 70;
    lfo.connect(lg); lg.connect(lp.frequency); lfo.start();
    g.gain.exponentialRampToValueAtTime(0.1, ctx.currentTime + 4);
    drone = { g, lp, dis };
  }

  /** Nivel de tensión (0-5): más grave y disonante, más latido */
  function setTension(n) {
    tension = n;
    if (!ctx || !drone) return;
    const t = ctx.currentTime;
    drone.lp.frequency.setTargetAtTime(200 + n * 120, t, 1.2);
    drone.dis.gain.setTargetAtTime(n * 0.35, t, 1.2);
    drone.g.gain.setTargetAtTime(0.09 + n * 0.014, t, 1.2);
  }

  function heartbeatLoop() {
    clearTimeout(hbTimer);
    if (tension >= 2 && ctx && !muted && G.mode === 'play') {
      tone(62, 0.13, 'sine', 0.55, 38);
      tone(55, 0.15, 'sine', 0.4, 34, 0.17);
    }
    hbTimer = setTimeout(heartbeatLoop, Math.max(380, 1250 - tension * 170));
  }

  function setMuted(m) {
    muted = m;
    try { localStorage.setItem('casaElviraMute', m ? '1' : '0'); } catch (e) { /* nada */ }
    if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05);
  }
  /** Suspende/reanuda el audio (pestaña oculta) */
  function pause(p) { if (!ctx) return; try { if (p) ctx.suspend(); else ctx.resume(); } catch (e) { /* nada */ } }
  function toggleMute() { setMuted(!muted); return muted; }
  function isMuted() { return muted; }

  /* ---------------- Efectos de sonido ---------------- */
  const sfx = {
    click() { tone(900, 0.04, 'square', 0.04); },
    key() { tone(660, 0.06, 'square', 0.05); },
    pickup() { tone(520, 0.09, 'triangle', 0.18); tone(780, 0.14, 'triangle', 0.18, null, 0.08); },
    combine() { tone(300, 0.1, 'square', 0.08); tone(450, 0.1, 'square', 0.08, null, 0.1); tone(700, 0.2, 'triangle', 0.15, null, 0.2); },
    error() { tone(140, 0.25, 'sawtooth', 0.14, 90); },
    unlock() { noise(0.05, 0.3, 'bandpass', 2500, 4); noise(0.06, 0.3, 'bandpass', 1800, 4, 0.12); tone(300, 0.1, 'square', 0.06, null, 0.2); },
    step() { noise(0.09, 0.22, 'lowpass', 400, 1); },
    steps(n = 4, gap = 0.45) { for (let i = 0; i < n; i++) noise(0.1, 0.2 + i * 0.03, 'lowpass', 350, 1, i * gap); },
    creak() { tone(110, 0.7, 'sawtooth', 0.07, 70); noise(0.7, 0.08, 'bandpass', 700, 8, 0, 300); },
    door() { sfx.creak(); noise(0.18, 0.4, 'lowpass', 160, 1, 0.55); },
    bang() { noise(0.25, 0.6, 'lowpass', 140, 1); tone(60, 0.25, 'sine', 0.5, 35); },
    spark() { for (let i = 0; i < 6; i++) noise(0.05, 0.35, 'highpass', 3000, 1, i * 0.045 + Math.random() * 0.02); tone(120, 0.3, 'sawtooth', 0.12, 60); },
    plank() { noise(0.12, 0.5, 'bandpass', 900, 3); tone(180, 0.15, 'square', 0.12, 90); },
    meow() { tone(520, 0.45, 'sawtooth', 0.09, 880); tone(880, 0.35, 'sawtooth', 0.09, 480, 0.35); },
    hiss() { noise(0.7, 0.28, 'highpass', 4000, 1); },
    growl() { tone(70, 0.9, 'sawtooth', 0.16, 52); tone(75, 0.9, 'sawtooth', 0.12, 55); noise(0.9, 0.18, 'lowpass', 260, 2); },
    flap() { for (let i = 0; i < 6; i++) noise(0.07, 0.25, 'bandpass', 900, 2, i * 0.06); },
    caw() { for (let i = 0; i < 3; i++) { tone(420, 0.16, 'square', 0.1, 260, i * 0.22); noise(0.14, 0.1, 'bandpass', 1500, 3, i * 0.22); } },
    squeak() { tone(2100, 0.09, 'sine', 0.1, 3200); tone(2300, 0.09, 'sine', 0.1, 3400, 0.14); },
    whisper() { noise(1.3, 0.12, 'bandpass', 1900, 6, 0, 1100); noise(1.0, 0.08, 'bandpass', 2600, 8, 0.5, 1500); },
    /** Canturreo de Elvira: nana en tono menor (vol 0-1) */
    hum(vol = 0.5) {
      const notes = [329.6, 392, 493.9, 440, 392, 329.6, 349.2, 329.6];
      notes.forEach((f, i) => {
        tone(f, 0.55, 'triangle', 0.07 * vol, null, i * 0.5);
        tone(f * 1.012, 0.55, 'sine', 0.05 * vol, null, i * 0.5);
      });
    },
    scare() {
      noise(0.9, 0.6, 'bandpass', 900, 1, 0, 3500);
      tone(180, 0.9, 'sawtooth', 0.22, 400); tone(190, 0.9, 'sawtooth', 0.22, 420);
      tone(66, 0.8, 'sine', 0.5, 40);
    },
    powerdown() { tone(300, 1.2, 'sawtooth', 0.15, 30); noise(0.5, 0.3, 'lowpass', 3000, 1, 0, 80); sfx.bang(); },
    alarm() { tone(90, 0.5, 'sawtooth', 0.2, 80); tone(95, 0.5, 'sawtooth', 0.2, 85, 0.5); },
    win() { [392, 494, 587, 784].forEach((f, i) => tone(f, 0.9, 'triangle', 0.14, null, i * 0.28)); },
    over() { tone(110, 1.6, 'sawtooth', 0.2, 35); noise(1.2, 0.4, 'lowpass', 2000, 1, 0, 100); }
  };

  /** Envoltorio seguro: si no hay audio, no hace nada */
  const safe = {};
  Object.keys(sfx).forEach(k => { safe[k] = (...a) => { if (ctx) { try { sfx[k](...a); } catch (e) { /* nada */ } } }; });

  return { init, pause, setTension, setMuted, toggleMute, isMuted, tone, noise, sfx: safe };
})();
