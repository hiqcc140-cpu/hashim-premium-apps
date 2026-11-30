// HASHIM Namaz Times — service worker (hnt-v3).
// Caches the single self-contained page so the app opens offline.
// NOTE: on every future index.html update, bump CACHE below (hnt-v4, ...) so
// installed users get the new version.
const CACHE = 'hnt-v3';
const CORE = ['./', './index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(CORE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Same-origin (our page + files): cache first, fall back to network, then cached page.
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(event.request, { ignoreSearch: true }).then((hit) => {
        if (hit) return hit;
        return fetch(event.request).then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(event.request, copy));
          return res;
        }).catch(() => caches.match('./index.html'));
      })
    );
  }
  // Cross-origin (e.g. Aladhan timings API): network only, never cached here.
});
