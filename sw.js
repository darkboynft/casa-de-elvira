/* Service worker: guarda el juego para jugar sin conexión (PWA).
   Sube CACHE a otro nombre cuando publiques cambios para forzar la actualización. */
const CACHE = 'casa-elvira-v5';
const FILES = ['./', 'index.html', 'manifest.json', 'css/style.css',
  'js/state.js', 'js/audio.js', 'js/draw.js', 'js/items.js', 'js/ui.js', 'js/puzzles.js',
  'js/scenes.js', 'js/level2.js', 'js/level3.js', 'js/levels.js', 'js/main.js',
  'icons/icon-192.png', 'icons/icon-512.png', 'icons/icon-180.png'];

self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// Red primero (siempre la última versión); si no hay red, caché
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && new URL(e.request.url).origin === location.origin) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request)));
});
