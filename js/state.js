/* =========================================================
   state.js — Estado global del juego y guardado automático
   ========================================================= */
const G = {
  W: 320, H: 180,          // resolución interna
  mode: 'menu',            // menu | cut | play | over | win
  state: null,             // partida actual (se guarda en localStorage)
  t: 0,                    // tiempo total (s)
  selected: null,          // objeto seleccionado del inventario
  alert: null,             // {t,max} Elvira llega: hay que esconderse
  hiding: null,            // {t,dur} escondido
  chase: null,             // {t,max,clicks,need} persecución final
  fade: null,              // transición entre estancias
  fx: { flicker: 0, shadow: 0, face: 0, hiss: 0, shake: 0 },
  mouse: { x: 160, y: 90 },
  hintT: 0,                // resalta zonas interactivas
  modalOpen: false,
  lockUntil: 0,            // bloqueo breve de clics (animaciones)
  dangerT: 0,              // contador del peligro
  ambT: 12,                // contador de eventos ambientales
  SAVE_KEY: 'casaElviraSave_v1',

  /** Partida nueva */
  newState() {
    return { room: 'dormitorio', level: 1, inv: [], flags: {}, danger: 0, time: 0, deaths: 0 };
  },
  /** Completa campos que no existían en partidas guardadas antiguas */
  upgrade(s) {
    const d = this.newState();
    Object.keys(d).forEach(k => { if (s[k] === undefined) s[k] = d[k]; });
    return s;
  },
  flag(k) { return !!this.state.flags[k]; },
  set(k, v = true) { this.state.flags[k] = v; this.save(); },

  /** Guardado automático (localStorage, tolerante a errores) */
  save() {
    if (!this.state) return;
    try { localStorage.setItem(this.SAVE_KEY, JSON.stringify(this.state)); } catch (e) { /* modo privado */ }
  },
  load() {
    try {
      const s = localStorage.getItem(this.SAVE_KEY);
      return s ? this.upgrade(JSON.parse(s)) : null;
    } catch (e) { return null; }
  },
  hasSave() { return !!this.load(); },
  clearSave() { try { localStorage.removeItem(this.SAVE_KEY); } catch (e) { /* nada */ } }
};
