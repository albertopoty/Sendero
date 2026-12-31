const CACHE_NAME = 'sendero3d-v7';
const ASSETS = ['./index.html', './nube.js', './equipos.js', './idiomas.js', './manifest.json', './icon.svg', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Network-first: always try to fetch the latest version. Only fall back to
// the cached copy when there's no connection, so updates show up right away
// instead of waiting on a new service worker install to refresh the cache.
self.addEventListener('fetch', (event) => {
  // La cuenta y la partida en la nube nunca salen de la caché: una copia vieja se tomaría por la actual.
  if (new URL(event.request.url).hostname.endsWith('.googleapis.com')) return;
  // Tampoco la versión publicada: sin conexión, una copia vieja diría que no hay nada que actualizar.
  if (event.request.url.endsWith('/version.json')) return;
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(event.request, copy));
        return response;
      })
      .catch(() => caches.match(event.request))
  );
});
