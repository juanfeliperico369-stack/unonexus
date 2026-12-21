/* NEXUS CAOS — service worker: guarda el juego en caché para abrir sin internet.
 * El nombre de caché es propio del juego y de la versión; al cambiar de versión se borran las anteriores. */
const CACHE = 'nexus-caos-eclipse-v2.4.0-normal';
const ARCHIVOS = ["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./apple-touch-icon.png","./favicon-32.png"];
// Familia de caché: 'nexus-caos-v…' (Original) o 'nexus-caos-eclipse-v…' (Eclipse). Cada edición solo borra las suyas.
const FAMILIA = CACHE.replace(/v\d[\s\S]*$/, 'v');
// Carpeta propia: este service worker no controla otras ediciones publicadas en subcarpetas (/eclipse/, /historias/)
const BASE = new URL('./', self.location).pathname;
const propio = url => url.pathname.startsWith(BASE) && url.pathname.slice(BASE.length).indexOf('/') < 0;
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith(FAMILIA) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const url = new URL(r.url);
  if (url.origin !== self.location.origin || !propio(url)) return;
  if (r.mode === 'navigate') {
    // Red primero (para recibir actualizaciones); sin conexión, el juego guardado.
    e.respondWith(fetch(r).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copia)); }
      return res;
    }).catch(() => caches.match('./index.html', { ignoreSearch: true })));
    return;
  }
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(r, copia)); }
    return res;
  })));
});
