// Offline support: cache the app shell + KJV. Bump CACHE when you change files.
const CACHE = 'bibletyper-v16';
const SHELL = ['./', 'index.html', 'img/opening.png','styles.css', 'config.js', 'app.js', 'privacy.html','manifest.webmanifest', 'data/kjv.json', 'icons/icon-192.png', 'icons/icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // downloads & API.Bible go straight to the network
  // Network first for the app files (so updates show up), cache as fallback when offline.
  // 'no-cache' makes the browser re-check with the server instead of reusing its own 10-minute copy.
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then(r => {
      const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }))
  );
});
