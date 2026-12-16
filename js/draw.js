/* =========================================================
   draw.js — Motor gráfico pixel art (Canvas 320x180)
   Paleta limitada, utilidades de dibujo, criaturas, Elvira
   y efectos atmosféricos (viñeta, niebla, polvo, grano).
   ========================================================= */
const Gfx = (() => {
  const W = 320, H = 180;

  /** Paleta oscura y limitada: azules, verdes enfermizos, rojos apagados, sepia */
  const S = {
    k: '#06070c',
    n1: '#0b101c', n2: '#121a2e', n3: '#1b2745', n4: '#2a3a62', n5: '#44587f',
    g1: '#101c15', g2: '#1b2e22', g3: '#2f4a31', g4: '#587a43', g5: '#8aa65a',
    r1: '#24090d', r2: '#44121a', r3: '#6b2024', r4: '#9a3a34', r5: '#c9604a',
    s1: '#221910', s2: '#3d2d1c', s3: '#664c2d', s4: '#9a7a4a', s5: '#c9ad78',
    w: '#cdc6b0', y: '#d9c25a', p: '#4a3250'
  };

  let mainCtx = null, cx = null, time = 0;
  const cache = {};
  let vign, fogImg, mask;
  const grains = [];
  const dust = [];

  /* ---------- Utilidades de dibujo ---------- */
  /** Crea un conjunto de utilidades ligadas a un contexto 2D */
  function tools(get) {
    const R = (x, y, w, h, c) => {
      const g = get(); g.fillStyle = c;
      g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
    };
    const disc = (x, y, r, c) => {
      for (let dy = -r; dy <= r; dy++) {
        const w = Math.floor(Math.sqrt(r * r - dy * dy + 0.5));
        R(x - w, y + dy, 2 * w + 1, 1, c);
      }
    };
    const line = (x0, y0, x1, y1, c, w = 1) => {
      x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
      const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
      const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
      let err = dx + dy;
      for (let i = 0; i < 600; i++) {
        R(x0, y0, w, w, c);
        if (x0 === x1 && y0 === y1) break;
        const e2 = 2 * err;
        if (e2 >= dy) { err += dy; x0 += sx; }
        if (e2 <= dx) { err += dx; y0 += sy; }
      }
    };
    const dither = (x, y, w, h, c) => {
      for (let j = 0; j < h; j++) for (let i = (j % 2); i < w; i += 2) R(x + i, y + j, 1, 1, c);
    };
    const box = (x, y, w, h, c, hi, lo) => {
      R(x, y, w, h, c);
      if (hi) { R(x, y, w, 1, hi); R(x, y, 1, h, hi); }
      if (lo) { R(x, y + h - 1, w, 1, lo); R(x + w - 1, y, 1, h, lo); }
    };
    return { R, disc, line, dither, box };
  }
  const T = tools(() => cx);
  const { R, disc, line, dither, box } = T;

  function text(str, x, y, c = S.w, align = 'left', size = 8) {
    cx.font = `${size}px "Press Start 2P", "Courier New", monospace`;
    cx.textBaseline = 'top'; cx.textAlign = align; cx.fillStyle = c;
    cx.fillText(str, Math.round(x), Math.round(y));
    cx.textAlign = 'left';
  }
  /** Resplandor suave (luz de vela, farol...) */
  function glow(x, y, r, rgb = '255,200,90', a = 0.35) {
    const g = cx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, `rgba(${rgb},${a})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    cx.fillStyle = g; cx.fillRect(x - r, y - r, r * 2, r * 2);
  }
  /** Generador pseudoaleatorio con semilla (texturas estables) */
  function rng(seed) {
    let a = seed >>> 0;
    return () => {
      a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function offscreen(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    const x = c.getContext('2d'); x.imageSmoothingEnabled = false;
    return { c, x };
  }
  /** Dibuja una sola vez en un lienzo oculto y lo reutiliza */
  function bake(key, fn, w = W, h = H) {
    if (!cache[key]) {
      const o = offscreen(w, h), prev = cx;
      cx = o.x; fn(); cx = prev; cache[key] = o.c;
    }
    return cache[key];
  }
  function blit(img, x = 0, y = 0) { cx.drawImage(img, x, y); }

  /* ---------- Inicialización y efectos ---------- */
  function init(canvas) {
    mainCtx = canvas.getContext('2d');
    mainCtx.imageSmoothingEnabled = false;
    cx = mainCtx;
    // Viñeteado
    const v = offscreen(W, H);
    const vg = v.x.createRadialGradient(W / 2, H / 2, 50, W / 2, H / 2, 200);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.88)');
    v.x.fillStyle = vg; v.x.fillRect(0, 0, W, H); vign = v.c;
    // Tres lienzos de grano
    for (let n = 0; n < 3; n++) {
      const o = offscreen(W, H), id = o.x.createImageData(W, H);
      for (let i = 0; i < W * H; i++) {
        const v2 = Math.random() < 0.5 ? 255 : 0;
        id.data[i * 4] = id.data[i * 4 + 1] = id.data[i * 4 + 2] = v2;
        id.data[i * 4 + 3] = Math.random() < 0.18 ? 22 : 0;
      }
      o.x.putImageData(id, 0, 0); grains.push(o.c);
    }
    // Niebla (se repite horizontalmente)
    const f = offscreen(W, 70), r = rng(5);
    for (let i = 0; i < 14; i++) {
      const x = r() * W, y = 15 + r() * 40, rad = 28 + r() * 26;
      [-W, 0, W].forEach(dx => {
        const g = f.x.createRadialGradient(x + dx, y, 0, x + dx, y, rad);
        g.addColorStop(0, 'rgba(120,140,170,0.16)'); g.addColorStop(1, 'rgba(120,140,170,0)');
        f.x.fillStyle = g; f.x.fillRect(x + dx - rad, y - rad, rad * 2, rad * 2);
      });
    }
    fogImg = f.c;
    mask = offscreen(W, H);
    for (let i = 0; i < 38; i++) dust.push({ x: Math.random() * W, y: Math.random() * H, vx: (Math.random() - .5) * 3, vy: 1 + Math.random() * 3, a: Math.random() });
  }

  /** Oscuridad con luz de linterna alrededor de (x,y) */
  function darkness(x, y, r, a = 0.9) {
    const m = mask.x;
    m.globalCompositeOperation = 'source-over';
    m.clearRect(0, 0, W, H);
    m.fillStyle = `rgba(2,3,8,${a})`; m.fillRect(0, 0, W, H);
    m.globalCompositeOperation = 'destination-out';
    const fl = 1 + Math.sin(time * 19) * 0.025 + Math.sin(time * 7.3) * 0.03;
    const g = m.createRadialGradient(x, y, 2, x, y, r * fl);
    // Escalones de luz: aspecto pixelado
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(0.34, 'rgba(0,0,0,1)');
    g.addColorStop(0.35, 'rgba(0,0,0,0.78)'); g.addColorStop(0.66, 'rgba(0,0,0,0.78)');
    g.addColorStop(0.67, 'rgba(0,0,0,0.42)'); g.addColorStop(0.98, 'rgba(0,0,0,0.42)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    m.fillStyle = g; m.fillRect(0, 0, W, H);
    m.globalCompositeOperation = 'source-over';
    cx.drawImage(mask.c, 0, 0);
    // tinte cálido en la zona iluminada
    glow(x, y, r * 0.8, '255,190,100', 0.08);
  }

  /** Efectos finales: niebla, polvo, viñeta, grano y parpadeo */
  function post(dt, o = {}) {
    time += dt;
    // niebla desplazándose
    const off = (time * 4) % W;
    cx.globalAlpha = o.fog === undefined ? 0.8 : o.fog;
    cx.drawImage(fogImg, -off, 112); cx.drawImage(fogImg, W - off, 112);
    cx.globalAlpha = 1;
    // polvo
    for (const p of dust) {
      p.x += p.vx * dt; p.y += p.vy * dt * 0.6;
      if (p.y > H) { p.y = 0; p.x = Math.random() * W; }
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      const a = 0.25 + 0.35 * Math.abs(Math.sin(time * 0.8 + p.a * 6));
      cx.fillStyle = `rgba(205,198,176,${a})`; cx.fillRect(p.x | 0, p.y | 0, 1, 1);
    }
    cx.drawImage(vign, 0, 0);
    cx.drawImage(grains[(time * 14 | 0) % 3], (Math.random() * 6) | 0, 0);
    // parpadeo de luz (aleatorio suave + evento)
    let fl = 0;
    if (Math.sin(time * 41) * Math.sin(time * 13.7) > 0.93) fl = 0.12;
    if (o.flicker > 0) fl = Math.random() < 0.55 ? 0.35 + Math.random() * 0.45 : 0;
    if (fl) { cx.fillStyle = `rgba(0,0,0,${fl})`; cx.fillRect(0, 0, W, H); }
  }

  /* ---------- Criaturas ---------- */
  /** Gato negro. mode: 'sit' | 'hiss' | 'eat' ; look: dirección de la mirada -1..1 */
  function cat(x, y, mode = 'sit', t = 0, look = 0) {
    const c = '#0a0a12', hl = '#1b1b2b';
    const wag = Math.round(Math.sin(t * 2) * 2);
    if (mode === 'eat') {
      R(x, y - 8, 20, 8, c); R(x + 18, y - 10, 9, 8, c); R(x + 18, y - 13, 3, 3, c); R(x + 24, y - 13, 3, 3, c);
      R(x - 8 + wag, y - 6, 9, 3, c); R(x + 2, y - 9, 12, 1, hl);
      R(x + 22, y - 6, 1, 1, S.y);
      return;
    }
    R(x + 3, y - 14, 17, 14, c); R(x + 1, y - 9, 5, 9, c); // cuerpo y anca
    R(x + 5, y - 14, 10, 1, hl);
    R(x + 15, y - 25, 11, 11, c);                          // cabeza
    R(x + 15, y - 28, 3, 4, c); R(x + 23, y - 28, 3, 4, c); // orejas
    R(x - 6 + wag, y - 4, 8, 3, c); R(x - 8 + wag, y - 8, 3, 6, c); // cola
    R(x + 18, y - 2, 3, 2, c); R(x + 8, y - 2, 3, 2, c);
    const blink = (Math.sin(t * 1.3) > 0.97);
    const ex = Math.round(look);
    if (!blink) { R(x + 17 + ex, y - 22, 3, 3, S.y); R(x + 22 + ex, y - 22, 3, 3, S.y); R(x + 18 + ex, y - 22, 1, 3, S.k); R(x + 23 + ex, y - 22, 1, 3, S.k); }
    if (mode === 'hiss') { R(x + 18, y - 17, 6, 3, S.r4); R(x + 19, y - 17, 1, 2, S.w); R(x + 22, y - 17, 1, 2, S.w); }
  }

  /** Cuervo. mode: 'perch' | 'fly' */
  function crow(x, y, mode = 'perch', t = 0) {
    const c = '#0c0e1c', hl = '#252a4a';
    const bob = Math.round(Math.sin(t * 3) * 1);
    if (mode === 'fly') {
      const f = Math.sin(t * 20) > 0 ? -6 : 6;
      R(x, y, 14, 7, c); R(x + 12, y - 3, 7, 6, c); R(x + 18, y - 1, 5, 2, S.s4);
      R(x + 2, y + f - 3, 10, 3, hl); R(x + 2, y - f + 4, 10, 3, c); R(x - 6, y + 2, 7, 3, c);
      return;
    }
    R(x, y - 16 + bob, 16, 14, c); R(x + 3, y - 19 + bob, 10, 4, c); R(x + 2, y - 15 + bob, 11, 1, hl);
    R(x + 12, y - 23 + bob, 8, 8, c); R(x + 19, y - 20 + bob, 6, 3, S.s4);
    R(x + 16, y - 21 + bob, 2, 2, S.y);
    R(x - 8, y - 8 + bob, 9, 4, c); R(x + 5, y - 2, 1, 4, S.s3); R(x + 10, y - 2, 1, 4, S.s3);
  }

  /** Rata gigante. mode: 'guard' | 'eat' */
  function rat(x, y, mode = 'guard', t = 0) {
    const c = '#2c2833', hl = '#473f4d';
    const tw = Math.round(Math.sin(t * 3) * 2);
    R(x, y - 13, 26, 13, c); R(x + 2, y - 13, 20, 1, hl);
    R(x + 24, y - 11, 10, 8, c); R(x + 33, y - 9, 4, 4, '#5a4650');
    R(x + 27, y - 15, 4, 4, c); R(x + 28, y - 14, 2, 2, '#5a4650');
    R(x + 30, y - 9, 2, 2, mode === 'eat' ? S.y : '#d8332f');
    R(x - 12, y - 4 + tw, 13, 2, '#5a4650'); R(x - 18, y - 6 + tw, 7, 2, '#5a4650');
    R(x + 4, y - 1, 4, 2, c); R(x + 18, y - 1, 4, 2, c);
    R(x + 36, y - 8, 7, 1, S.w); R(x + 36, y - 6, 7, 1, S.w);
  }

  /** Elvira, la anciana amable. (x,y) = pies; s = escala */
  function elvira(x, y, s = 1, t = 0, o = {}) {
    const k = (a, b, w, h, c) => R(x + a * s, y + b * s, w * s, h * s, c);
    const sway = Math.round(Math.sin(t * 2) * 0.5 * s);
    if (o.lantern !== false) glow(x + 14 * s, y - 18 * s, 34 * s, '255,200,90', 0.3);
    k(-11, -14, 22, 14, '#1c1322');          // falda
    k(-9, -32, 18, 20, '#2c1d33');           // torso
    k(-12, -36, 24, 10, '#51161b');          // chal rojo apagado
    k(-4, -28, 8, 26, '#b9ad8c');            // delantal
    k(-3, -24, 6, 1, '#8c8268');
    R(x - 7 * s + sway, y - 47 * s, 14 * s, 12 * s, '#cbbd9f'); // cara
    k(-8, -50, 16, 6, '#a9a6ad'); k(-3, -54, 6, 5, '#a9a6ad');   // pelo y moño
    k(-8, -46, 2, 8, '#a9a6ad'); k(6, -46, 2, 8, '#a9a6ad');
    k(-5, -44, 3, 3, '#07080d'); k(2, -44, 3, 3, '#07080d');     // ojos
    if (o.eyes) { k(-4, -44, 1, 1, S.y); k(3, -44, 1, 1, S.y); }
    k(-4, -38, 8, 2, '#7d2a2a'); k(-3, -38, 1, 1, '#cdc6b0'); k(0, -38, 1, 1, '#cdc6b0'); k(2, -38, 1, 1, '#cdc6b0');
    k(9, -34, 4, 15, '#51161b');                                  // brazo
    k(11, -21, 8, 10, '#3d2d1c'); k(12, -20, 6, 8, S.y);          // farol
  }

  /** Rostro de Elvira a gran escala (pantalla de Game Over) */
  function elviraFace(x, y, s = 4, t = 0) {
    const k = (a, b, w, h, c) => R(x + a * s, y + b * s, w * s, h * s, c);
    glow(x, y, 90 * s / 2, '201,96,74', 0.22);
    k(-16, -22, 32, 10, '#8f8c96');                     // pelo
    k(-20, -14, 6, 26, '#8f8c96'); k(14, -14, 6, 26, '#8f8c96');
    k(-6, -28, 12, 8, '#8f8c96');                       // moño
    k(-14, -16, 28, 34, '#cbbd9f');                     // cara
    k(-14, 8, 28, 10, '#bfae8e');
    k(-12, -9, 10, 1, '#9b8a6c'); k(2, -9, 10, 1, '#9b8a6c'); // arrugas
    k(-11, -6, 9, 7, '#07080d'); k(2, -6, 9, 7, '#07080d');   // ojos hundidos
    const dil = Math.sin(t * 3) > 0 ? 1 : 0;
    k(-8, -4 + dil, 3, 3, S.y); k(5, -4 + dil, 3, 3, S.y);    // pupilas
    k(-3, 1, 6, 8, '#a99a7a');                                // nariz
    k(-10, 11, 20, 5, '#3a0a0e');                             // boca
    for (let i = -9; i < 9; i += 3) k(i, 11, 2, 2, '#cdc6b0'); // dientes
    k(-12, 9, 3, 3, '#3a0a0e'); k(9, 9, 3, 3, '#3a0a0e');     // comisuras sonrientes
    k(-22, 14, 44, 10, '#51161b');                            // chal
  }

  return { S, W, H, R, disc, line, dither, box, text, glow, rng, tools, init, bake, blit, offscreen, post, darkness,
    cat, crow, rat, elvira, elviraFace,
    ctx: () => cx, setCtx: c => { cx = c; }, mainCtx: () => mainCtx, now: () => time };
})();
