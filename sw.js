// Offline support. Pages, lessons and data are network-first (so updates reach
// learners right away) with the cache as an offline fallback. Hashed build assets
// never change, so they are cache-first. Paths are relative, so this works on a
// GitHub Pages sub-path such as /gethucode/.
const CACHE = 'gethucode-v3';
const PRECACHE = ['./', './index.html', './app.html'];

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      // One missing file must not break the whole install.
      return Promise.all(PRECACHE.map(function (u) { return cache.add(u).catch(function () {}); }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function putInCache(request, response) {
  if (response && response.status === 200 && response.type === 'basic') {
    const copy = response.clone();
    caches.open(CACHE).then(function (cache) { cache.put(request, copy); });
  }
  return response;
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  // Hashed build output (e.g. assets/app-3f9a1c2b.js) and Go, which has its version in the path: safe to serve from cache.
  if (/\/(?:go|csharp|ruby|kotlin|swift|rust)-runtime\/[\d.]+\//.test(url.pathname) || /\/assets\/.+-[A-Za-z0-9_-]{8,}\.(js|css|png|jpg|gif|svg|ico|woff2?)$/.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(function (cached) {
        return cached || fetch(request).then(function (r) { return putInCache(request, r); });
      })
    );
    return;
  }

  // Everything else: network first, cache when offline.
  event.respondWith(
    fetch(request).then(function (r) { return putInCache(request, r); }).catch(function () {
      return caches.match(request).then(function (cached) {
        return cached || (request.mode === 'navigate' ? caches.match('./app.html') : Response.error());
      });
    })
  );
});
