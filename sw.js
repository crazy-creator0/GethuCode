// Offline support. After one visit the app and all lessons open without internet. The big parts, the
// TypeScript checker and the languages that run in the browser, are stored the first time they are used.
// Pages, lessons and data are network-first, so updates reach learners right away. Files whose name or path
// has a version never change, so they are cache-first. Paths are relative, so this works on a GitHub Pages
// sub-path such as /gethucode/.

// vite.config.js fills in these three lines for a release.
const BUILD = 'dev';
const APP_FILES = ['./', './index.html', './app.html'];
const LESSON_FILES = {}; // path → hash of its content

const APP = 'gethucode-app-' + BUILD;          // one per release: the pages and the files with a hash in the name
const FILES = 'gethucode-files';               // lessons and everything else, the newest version seen
const RUNTIMES = 'gethucode-runtimes';         // languages, 5 to 60 MB each, so a release must not drop them
const RUNTIME = /\/((?:go|csharp|ruby|kotlin|swift|rust)-runtime)\/([\d.]+)\//;
const HASHED = /\/assets\/.+-[A-Za-z0-9_-]{8,}\.(js|css|png|jpg|gif|svg|ico|woff2?)$/;
const scoped = path => new URL(path, self.registration.scope).href;

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(APP);
    // All or nothing: when one file is missing, the version before stays in place.
    await Promise.all(APP_FILES.map(async path => {
      const known = HASHED.test(path) && await caches.match(scoped(path));
      const response = known || await fetch(path, HASHED.test(path) ? {} : { cache: 'no-cache' });
      if (!response.ok) throw new Error(path + ': ' + response.status);
      await cache.put(scoped(path), response);
    }));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const names = await caches.keys(); // oldest first
    // The release before stays, because a tab may still be open with it.
    const before = names.filter(name => name.startsWith('gethucode-app-') && name !== APP).pop();
    const keep = [APP, FILES, RUNTIMES, before];
    await Promise.all(names.filter(name => name.startsWith('gethucode-') && !keep.includes(name)).map(name => caches.delete(name)));
    await self.clients.claim();
  })());
});

/** Stores the lessons that are new or changed. The page asks for it once it has started, see js/main.js. */
async function storeLessons() {
  if (self.navigator.connection && self.navigator.connection.saveData) return;
  const cache = await caches.open(FILES);
  const list = scoped('./lesson-hashes.json');
  const saved = await cache.match(list);
  const hashes = saved ? await saved.json() : {};
  for (const [path, hash] of Object.entries(LESSON_FILES)) {
    if (hashes[path] === hash) continue;
    const response = await fetch(path, { cache: 'no-cache' });
    if (!response.ok) continue;
    await cache.put(scoped(path), response);
    hashes[path] = hash;
    await cache.put(list, new Response(JSON.stringify(hashes)));
  }
}

self.addEventListener('message', event => {
  if (event.data === 'store-lessons') event.waitUntil(storeLessons().catch(() => { /* offline: the next visit goes on */ }));
});

/** Another version of the same language is of no use any more. */
async function dropOldRuntimes(cache, url) {
  const [, name, version] = RUNTIME.exec(url);
  for (const request of await cache.keys()) {
    const match = RUNTIME.exec(request.url);
    if (match && match[1] === name && match[2] !== version) await cache.delete(request);
  }
}

async function fromCacheFirst(event, name) {
  const cache = await caches.open(name);
  let response = await cache.match(event.request);
  if (response) return response;
  response = await caches.match(event.request) || await fetch(event.request);
  if (response.status === 200 && response.type === 'basic') {
    const copy = response.clone();
    event.waitUntil(cache.put(event.request, copy)
      .then(() => (name === RUNTIMES ? dropOldRuntimes(cache, event.request.url) : null))
      .catch(() => { /* no room: it still works online */ }));
  }
  return response;
}

async function fromNetworkFirst(event) {
  const { request } = event;
  const page = request.mode === 'navigate';
  try {
    const response = await fetch(request);
    // The app's own pages are stored at install only, together with the files they need.
    const own = APP_FILES.some(path => scoped(path) === request.url.split(/[?#]/)[0]);
    if (response.status === 200 && response.type === 'basic' && !own) {
      const copy = response.clone();
      event.waitUntil(caches.open(FILES).then(cache => cache.put(request, copy)).catch(() => { /* no room */ }));
    }
    return response;
  } catch {
    const app = await caches.open(APP);
    return await app.match(request, { ignoreSearch: page }) || await caches.match(request) ||
      (page ? await app.match(scoped('./app.html')) : null) || Response.error();
  }
}

self.addEventListener('fetch', event => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return;
  if (RUNTIME.test(url.pathname)) event.respondWith(fromCacheFirst(event, RUNTIMES));
  else if (HASHED.test(url.pathname)) event.respondWith(fromCacheFirst(event, APP));
  else event.respondWith(fromNetworkFirst(event));
});
