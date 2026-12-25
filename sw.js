/* Apre subito la copia salvata (anche senza internet) e intanto scarica quella nuova:
   dopo un push, gli aggiornamenti si vedono alla seconda apertura. */
const CACHE = 'impostore-v1';
const FILES = ['./', 'manifest.webmanifest', 'titoli.woff2', 'testo.woff2', 'icona-180.png', 'icona-192.png', 'icona-512.png', 'icona-maschera-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

/* Cancella solo le vecchie copie di questo gioco: altri siti sullo stesso dominio github.io non si toccano. */
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k.startsWith('impostore-') && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  const key = e.request.mode === 'navigate' ? self.registration.scope : e.request.url;
  const fresh = fetch(e.request.url, { cache: 'no-cache' }).then(async r => {
    if (r.ok) await (await caches.open(CACHE)).put(key, r.clone());
    return r;
  });
  e.waitUntil(fresh.catch(() => {}));
  e.respondWith(caches.open(CACHE).then(c => c.match(key)).then(hit => hit || fresh));
});
