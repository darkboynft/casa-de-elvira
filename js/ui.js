/* =========================================================
   ui.js — Interfaz: diálogo, inventario, ventanas modales y menús
   ========================================================= */
const UI = (() => {
  let dlg, dlgText, invEl, modal, modalTitle, modalBody, btnRead, typing = null, fullText = '', onModalClose = null;
  const $ = id => document.getElementById(id);

  function init() {
    dlg = $('dialog'); dlgText = $('dialog-text'); invEl = $('inventory');
    modal = $('ov-modal'); modalTitle = $('modal-title'); modalBody = $('modal-body'); btnRead = $('btn-read');
    // Un clic en el diálogo completa el texto
    dlg.addEventListener('click', () => { if (typing) { clearInterval(typing); typing = null; dlgText.textContent = fullText; } });
    $('modal-close').addEventListener('click', closeModal);
    // Esc cierra el modal o deselecciona
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape') { if (G.modalOpen) closeModal(); else if (G.selected) { G.selected = null; renderInventory(); } }
    });
    // Clic derecho: deseleccionar
    $('screen').addEventListener('contextmenu', e => { e.preventDefault(); if (G.selected) { G.selected = null; renderInventory(); } });
    btnRead.addEventListener('click', () => { Sound.init(); if (G.selected) Items.read(G.selected); });
    $('btn-hint').addEventListener('click', () => { Sound.init(); if (G.mode === 'play') { G.hintT = 2.2; say('Las zonas con las que puedo interactuar brillan un momento.'); } });
    $('btn-mute').addEventListener('click', () => { Sound.init(); Sound.toggleMute(); syncSoundLabels(); });
    $('b-sound').addEventListener('click', () => { Sound.init(); Sound.toggleMute(); syncSoundLabels(); });
    syncSoundLabels();
    renderInventory();
  }

  function syncSoundLabels() {
    const m = Sound.isMuted();
    $('b-sound').textContent = 'Sonido: ' + (m ? 'no' : 'sí');
    $('btn-mute').textContent = m ? 'Mudo' : 'Sonido';
  }

  /** Escribe en el cuadro de diálogo con efecto máquina de escribir */
  function say(text, kind) {
    clearInterval(typing);
    fullText = text; dlgText.textContent = '';
    dlg.classList.toggle('warn', kind === 'warn');
    let i = 0;
    typing = setInterval(() => {
      i += 2; dlgText.textContent = fullText.slice(0, i);
      if (i >= fullText.length) { clearInterval(typing); typing = null; }
    }, 16);
  }

  /** Dibuja el inventario (barra inferior) */
  function renderInventory(flash) {
    if (!invEl) return;
    invEl.innerHTML = '';
    for (let i = 0; i < Items.SLOTS; i++) {
      const slot = document.createElement('div');
      slot.className = 'slot';
      const id = G.state ? G.state.inv[i] : null;
      if (id) {
        const c = document.createElement('canvas'); c.width = 16; c.height = 16;
        Items.drawIcon(id, c); slot.appendChild(c);
        slot.title = Items.defs[id].name;
        if (G.selected === id) slot.classList.add('sel');
        if (flash === id) slot.classList.add('combine');
        slot.addEventListener('click', () => Items.clickSlot(id));
      }
      invEl.appendChild(slot);
    }
    const sel = G.selected && Items.defs[G.selected];
    btnRead.disabled = !(sel && sel.readable);
  }

  /* ---------- Ventanas modales ---------- */
  function modalOpen(title, node, onClose) {
    modalTitle.textContent = title;
    modalBody.innerHTML = ''; modalBody.appendChild(node);
    modal.classList.remove('hidden');
    G.modalOpen = true; onModalClose = onClose || null;
  }
  function closeModal() {
    if (!G.modalOpen) return;
    modal.classList.add('hidden'); G.modalOpen = false;
    const f = onModalClose; onModalClose = null; if (f) f();
  }
  /** Nota en papel: lines = párrafos; sign = firma opcional */
  function note(title, lines, sign) {
    const d = document.createElement('div'); d.className = 'paper';
    lines.forEach(l => { const p = document.createElement('p'); p.textContent = l; d.appendChild(p); });
    if (sign) { const s = document.createElement('p'); s.className = 'sign'; s.textContent = sign; d.appendChild(s); }
    modalOpen(title, d);
  }
  function html(title, htmlStr) {
    const d = document.createElement('div'); d.className = 'how'; d.innerHTML = htmlStr; modalOpen(title, d);
  }

  /* ---------- Menús ---------- */
  const show = id => $(id).classList.remove('hidden');
  const hide = id => $(id).classList.add('hidden');

  return { init, say, renderInventory, modalOpen, closeModal, note, html, show, hide, syncSoundLabels, $ };
})();
