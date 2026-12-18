# PWAs & Advanced Web APIs

## Introduction
The web is no longer just documents. Modern browsers have capabilities that rival native desktop and mobile applications. A true frontend master knows how to leverage these advanced APIs to create rich, offline-capable experiences.

---

## 1. Progressive Web Apps (PWAs)
PWAs allow users to "install" your web application on their phone or desktop, run it standalone outside of the browser UI, and access it offline.

### Key PWA Technologies:
* **Web App Manifest:** A JSON file that defines the app's name, icons, and theme colors.
* **Service Workers:** Background scripts that act as a proxy between the browser and network, intercepting requests to serve cached assets when offline.

### Web App Manifest Example

```json
{
  "name": "My Awesome App",
  "short_name": "Awesome",
  "start_url": "/index.html",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0d47a1",
  "icons": [
    {
      "src": "/icons/icon-192.png",
      "sizes": "192x192",
      "type": "image/png"
    },
    {
      "src": "/icons/icon-512.png",
      "sizes": "512x512",
      "type": "image/png"
    }
  ]
}
```

**Summary Table — Web App Manifest Example**

| Key | Why it's used |
|---|---|
| `name` | Full app name shown on the splash screen and app listings. |
| `short_name` | Shorter label used under the home-screen icon where space is limited. |
| `start_url` | The URL loaded when the user launches the installed app. |
| `display: "standalone"` | Hides the browser UI (address bar, tabs) so the app looks native. |
| `background_color` | Color shown on the splash screen before the app's CSS loads. |
| `theme_color` | Colors the OS UI elements (status bar, task switcher) to match your brand. |
| `icons` array | Provides different icon sizes for home screens, app switchers, and splash screens. |

### Service Worker Example

```js
// sw.js
const CACHE_NAME = 'app-cache-v1';
const ASSETS_TO_CACHE = ['/', '/index.html', '/styles.css', '/app.js'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
  );
});

self.addEventListener('fetch', (event) => {
  event.respondWith(
    caches.match(event.request).then((cached) => cached || fetch(event.request))
  );
});
```

**Summary Table — Service Worker Example**

| Variable / Keyword | Why it's used |
|---|---|
| `CACHE_NAME` | A version label for the cache — bumping it lets you invalidate old caches on updates. |
| `ASSETS_TO_CACHE` | The list of core files pre-cached so the app can load without a network connection. |
| `install` event | Fired when the service worker is first registered — used to populate the cache upfront. |
| `event.waitUntil()` | Tells the browser not to finish the install step until the promise inside resolves. |
| `caches.open()` / `cache.addAll()` | Opens (or creates) a named cache and stores all listed assets in it. |
| `fetch` event | Fired on every network request the page makes — this is where offline logic lives. |
| `caches.match(event.request)` | Checks if a cached response already exists for this request before hitting the network. |

---

## 2. Advanced Browser Storage
Beyond `localStorage` (which is synchronous and limited), complex web apps require robust storage.
* **IndexedDB:** A low-level, asynchronous API for client-side storage of significant amounts of structured data, including files/blobs.

```js
const request = indexedDB.open('MyAppDB', 1);

request.onupgradeneeded = (event) => {
  const db = event.target.result;
  db.createObjectStore('notes', { keyPath: 'id' });
};

request.onsuccess = (event) => {
  const db = event.target.result;
  const tx = db.transaction('notes', 'readwrite');
  const store = tx.objectStore('notes');
  store.put({ id: 1, text: 'Remember to ship the PWA' });
};
```

**Summary Table — IndexedDB Example**

| Variable / Keyword | Why it's used |
|---|---|
| `indexedDB.open('MyAppDB', 1)` | Opens (or creates) a database named `MyAppDB` at schema version `1`. |
| `onupgradeneeded` | Fires only when the DB is created or the version number increases — the place to define/modify object stores. |
| `createObjectStore('notes', { keyPath: 'id' })` | Creates a "table" called `notes`, using each record's `id` field as its unique key. |
| `onsuccess` | Fires once the database is successfully opened, giving access to the `db` instance. |
| `transaction('notes', 'readwrite')` | Opens a transaction scoped to the `notes` store, allowing both reads and writes. |
| `store.put({...})` | Inserts or updates a record in the object store. |

**Quick Comparison — `localStorage` vs `IndexedDB`**

| Feature | `localStorage` | `IndexedDB` |
|---|---|---|
| API style | Synchronous | Asynchronous |
| Data type | Strings only | Structured data, files, blobs |
| Storage limit | ~5–10MB | Hundreds of MB+ (browser-dependent) |
| Best for | Small flags/settings | Large datasets, offline app data |

---

## 3. Real-Time Communication
HTTP is stateless and request/response driven. For real-time chat, live dashboards, or multiplayer games, you need:
* **WebSockets:** Full-duplex, persistent connections between client and server.
* **Server-Sent Events (SSE):** A simpler, unidirectional standard for pushing updates from the server to the browser.

### WebSockets Example

```js
const socket = new WebSocket('wss://example.com/chat');

socket.addEventListener('open', () => {
  socket.send(JSON.stringify({ type: 'join', user: 'Alex' }));
});

socket.addEventListener('message', (event) => {
  const data = JSON.parse(event.data);
  console.log('New message:', data);
});
```

**Summary Table — WebSockets Example**

| Variable / Keyword | Why it's used |
|---|---|
| `new WebSocket('wss://...')` | Opens a persistent, full-duplex connection using the secure WebSocket protocol (`wss`). |
| `'open'` event | Fires once the connection handshake completes — safe point to start sending data. |
| `socket.send()` | Sends data to the server over the open connection (here, a JSON-stringified message). |
| `'message'` event | Fires whenever the server pushes new data to the client. |
| `JSON.parse(event.data)` | Converts the incoming raw string payload back into a usable JS object. |

### Server-Sent Events Example

```js
const events = new EventSource('/api/live-updates');

events.onmessage = (event) => {
  console.log('Update received:', event.data);
};

events.onerror = () => {
  console.error('Connection lost, browser will auto-reconnect');
};
```

**Summary Table — SSE Example**

| Variable / Keyword | Why it's used |
|---|---|
| `new EventSource('/api/live-updates')` | Opens a one-way, long-lived HTTP connection to receive a stream of server updates. |
| `onmessage` | Fires each time the server sends a new event/data chunk. |
| `event.data` | The payload sent from the server for that particular update. |
| `onerror` | Fires on connection loss — SSE automatically retries, unlike raw WebSockets. |

**Quick Comparison — WebSockets vs SSE**

| Feature | WebSockets | Server-Sent Events |
|---|---|---|
| Direction | Bidirectional | Server → Client only |
| Protocol | `ws` / `wss` | Plain HTTP |
| Auto-reconnect | Manual | Built-in |
| Best for | Chat, multiplayer games | Live feeds, notifications, dashboards |

---

## 4. Hardware APIs
* **WebRTC:** For peer-to-peer video, audio, and arbitrary data streaming.
* **Geolocation API:** To access the device's location.

### WebRTC (getUserMedia) Example

```js
const stream = await navigator.mediaDevices.getUserMedia({
  video: true,
  audio: true
});

const videoElement = document.querySelector('#localVideo');
videoElement.srcObject = stream;
```

**Summary Table — WebRTC Example**

| Variable / Keyword | Why it's used |
|---|---|
| `navigator.mediaDevices.getUserMedia()` | Requests permission to access the user's camera/microphone and returns a media stream. |
| `{ video: true, audio: true }` | Config object specifying which media inputs to request. |
| `stream` | The resulting `MediaStream` object containing live audio/video tracks. |
| `videoElement.srcObject` | Attaches the live stream directly to a `<video>` element for real-time preview. |

### Geolocation API Example

```js
navigator.geolocation.getCurrentPosition(
  (position) => {
    console.log(position.coords.latitude, position.coords.longitude);
  },
  (error) => {
    console.error('Location access denied or unavailable:', error.message);
  },
  { enableHighAccuracy: true, timeout: 5000 }
);
```

**Summary Table — Geolocation API Example**

| Variable / Keyword | Why it's used |
|---|---|
| `getCurrentPosition()` | Requests a one-time read of the device's current location. |
| Success callback `(position)` | Runs when location access is granted, exposing `position.coords`. |
| `position.coords.latitude/longitude` | The actual coordinate values returned by the device. |
| Error callback `(error)` | Runs if the user denies permission or location can't be determined. |
| `enableHighAccuracy: true` | Requests GPS-level precision instead of coarser network-based location. |
| `timeout: 5000` | Fails the request if no location is found within 5000ms. |

---

## 5. Senior-Level PWA Mastery

Writing a Service Worker from scratch is error-prone. The following tools and APIs represent the next level of native-like web experiences.

---

### Workbox & Advanced Service Worker Strategies

**Workbox** (by Google) is the industry standard library for Service Worker logic. Instead of writing cache-matching code manually, you declare a **routing strategy** per resource type and Workbox handles the rest — no bugs from forgetting to call `event.waitUntil()` or `event.respondWith()`.

```js
// sw.js — using Workbox to define caching strategies declaratively
import { registerRoute } from 'workbox-routing'
import { CacheFirst, NetworkFirst, StaleWhileRevalidate } from 'workbox-strategies'
import { precacheAndRoute } from 'workbox-precaching'

// 1. Precache — cache critical assets at SW install time
// (The __WB_MANIFEST token is replaced by your build tool with a versioned asset list)
precacheAndRoute(self.__WB_MANIFEST)

// 2. CacheFirst — for static assets that rarely change (fonts, images)
// Serve from cache immediately; only go to network if not cached
registerRoute(
  ({ request }) => request.destination === 'image',
  new CacheFirst({
    cacheName: 'images-cache',
    plugins: [
      new ExpirationPlugin({ maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 }), // 30 days
    ],
  })
)

// 3. NetworkFirst — for API data that should be fresh but needs offline fallback
// Try network first; fall back to cache if offline
registerRoute(
  ({ url }) => url.pathname.startsWith('/api/'),
  new NetworkFirst({
    cacheName: 'api-cache',
    networkTimeoutSeconds: 3,  // if network takes >3s, serve cached version instead
  })
)

// 4. StaleWhileRevalidate — for assets that should be fast but reasonably fresh
// Serve from cache immediately, then update the cache in the background
registerRoute(
  ({ request }) => request.destination === 'script' || request.destination === 'style',
  new StaleWhileRevalidate({
    cacheName: 'static-assets',
  })
)
```

**Workbox Strategy Comparison**

| Strategy | Behavior | Best for |
|---|---|---|
| `CacheFirst` | Cache → network (only if not cached) | Images, fonts, versioned static files |
| `NetworkFirst` | Network → cache fallback on failure | API responses, frequently updated content |
| `StaleWhileRevalidate` | Cache (instantly) + background network update | CSS, JS chunks, app shell assets |
| `NetworkOnly` | Network only, no caching | Analytics pings, payment requests |
| `CacheOnly` | Cache only, never network | Pre-cached offline pages |

| Variable / Keyword | Why it's used |
|---|---|
| `precacheAndRoute(self.__WB_MANIFEST)` | Caches the build-tool-generated asset list at install time — the `__WB_MANIFEST` token is injected by `vite-plugin-pwa` or `workbox-webpack-plugin`. |
| `registerRoute(matchFn, strategy)` | Declaratively maps a URL pattern (or request type) to a caching strategy — replaces manual `fetch` event `if/else` chains. |
| `ExpirationPlugin` | Automatically evicts old entries from a cache — prevents it from growing indefinitely on the user's device. |
| `networkTimeoutSeconds: 3` | NetworkFirst timeout — prevents the user from waiting forever if the server is slow; serves cache after 3 seconds. |

---

### Background Sync & Periodic Sync

**Background Sync** solves offline mutations: the user submits a form or "likes" a post while offline. Instead of showing an error, the browser queues the request and automatically retries it when the network returns — even if the browser tab is closed.

```js
// main.js — register the sync when the user submits offline
async function submitMessage(message) {
  if ('serviceWorker' in navigator && 'SyncManager' in window) {
    // Save the payload to IndexedDB first (SW can't access fetch directly)
    await saveToIndexedDB('pending-messages', message)

    const registration = await navigator.serviceWorker.ready
    await registration.sync.register('send-message')  // tag name for the sync event
    console.log('Message queued for background sync')
  } else {
    // Fallback for browsers that don't support Background Sync
    await fetch('/api/messages', { method: 'POST', body: JSON.stringify(message) })
  }
}
```

```js
// sw.js — handle the sync event when network is restored
self.addEventListener('sync', (event) => {
  if (event.tag === 'send-message') {
    event.waitUntil(
      // Retrieve from IndexedDB and send to the server
      getFromIndexedDB('pending-messages').then(async (messages) => {
        for (const message of messages) {
          await fetch('/api/messages', {
            method: 'POST',
            body: JSON.stringify(message),
            headers: { 'Content-Type': 'application/json' },
          })
          await removeFromIndexedDB('pending-messages', message.id)
        }
      })
    )
  }
})

// Periodic Background Sync — fetch fresh content on a schedule (e.g., news feed)
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'update-news-feed') {
    event.waitUntil(
      fetch('/api/news').then(async (res) => {
        const data = await res.json()
        const cache = await caches.open('news-cache')
        cache.put('/api/news', new Response(JSON.stringify(data)))
      })
    )
  }
})
```

| Variable / Keyword | Why it's used |
|---|---|
| `registration.sync.register('send-message')` | Registers a one-time sync — the browser fires the `sync` event in the SW as soon as connectivity is available, retrying automatically on failure. |
| `event.tag === 'send-message'` | Multiple sync types can be registered — the `tag` is how the SW distinguishes which operation to perform. |
| `event.waitUntil(...)` | Tells the browser not to terminate the SW until the promise resolves — critical for async operations in background events. |
| IndexedDB (as intermediate store) | The SW and the page can't share memory — IndexedDB is the only persistent storage both can access, making it the bridge for Background Sync payloads. |
| `periodicsync` event | Periodic Background Sync fires at a browser-controlled interval (respecting battery/network conditions) — ideal for pre-caching content for offline reading. |

---

### Web Push Notifications

Web Push allows your Service Worker to receive messages from your server and display native OS notifications — even when the browser is closed.

```js
// main.js — subscribe the user to push notifications
async function subscribeToPush() {
  const registration = await navigator.serviceWorker.ready

  const subscription = await registration.pushManager.subscribe({
    userVisibleOnly: true,  // required: all pushes must show a notification (no silent pushes)
    applicationServerKey: urlBase64ToUint8Array(PUBLIC_VAPID_KEY),
  })

  // Send the subscription object to your server so it can push to this user
  await fetch('/api/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subscription),
  })
}
```

```js
// sw.js — wake up and show a notification when a push arrives
self.addEventListener('push', (event) => {
  const data = event.data?.json() ?? { title: 'New Update', body: '' }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: '/icons/icon-192.png',
      badge: '/icons/badge-72.png',
      data: { url: data.actionUrl },  // store data to use on click
    })
  )
})

// Handle the user clicking the notification
self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  event.waitUntil(
    clients.openWindow(event.notification.data.url ?? '/')
  )
})
```

| Variable / Keyword | Why it's used |
|---|---|
| `pushManager.subscribe({ userVisibleOnly: true, applicationServerKey })` | Requests push permission and returns a `PushSubscription` object containing the endpoint and encryption keys specific to this browser/device. |
| `userVisibleOnly: true` | Required by browsers — guarantees every push message results in a visible notification (no silent background data pushes). |
| `applicationServerKey` (VAPID) | A public key from your server's VAPID key pair — proves to the push service that the push originated from your server, not a third party. |
| `push` event in SW | Fires when the push server delivers a message to this device's SW — the SW is woken up even if the browser tab is closed. |
| `event.data?.json()` | Parses the encrypted payload sent by your server — the `?.` handles the case where a push has no payload body. |
| `notificationclick` event | Fired in the SW when the user taps the notification — used to navigate them to the relevant page. |

---

### Hardware & OS Integration APIs

Modern browsers expose OS-level capabilities directly to web apps, reducing the gap between web and native.

#### Web Share API

```js
// Trigger the native OS share sheet (iOS, Android, Windows)
async function sharePost(post) {
  if (!navigator.share) {
    // Fallback: copy URL to clipboard
    await navigator.clipboard.writeText(window.location.href)
    return
  }

  await navigator.share({
    title: post.title,
    text: post.excerpt,
    url: window.location.href,
  })
}
```

#### File System Access API

```js
// Read a local file the user selects (no <input type="file"> needed)
async function openFile() {
  const [fileHandle] = await window.showOpenFilePicker({
    types: [{ description: 'Text files', accept: { 'text/plain': ['.txt', '.md'] } }],
  })
  const file = await fileHandle.getFile()
  return await file.text()
}

// Write a file back to disk (save dialog)
async function saveFile(content) {
  const fileHandle = await window.showSaveFilePicker({
    suggestedName: 'document.txt',
    types: [{ description: 'Text file', accept: { 'text/plain': ['.txt'] } }],
  })
  const writable = await fileHandle.createWritable()
  await writable.write(content)
  await writable.close()
}
```

| API | Variable / Keyword | Why it's used |
|---|---|---|
| Web Share | `navigator.share({ title, text, url })` | Invokes the native OS share sheet — users can share to WhatsApp, Email, AirDrop, etc., without you building each integration. |
| Web Share | `if (!navigator.share)` | Feature-detection fallback — Safari and most mobile browsers support it; Firefox desktop does not. |
| File System | `showOpenFilePicker()` | Opens the native OS file picker and returns a `FileSystemFileHandle` — persistent reference to the file, unlike `<input type="file">`. |
| File System | `fileHandle.createWritable()` | Opens a writable stream to the selected file — enables saving directly back to disk, like a native desktop app. |

---

### WebAssembly (Wasm)

**WebAssembly** is a binary instruction format that runs near-native speed in the browser. You write performance-critical code in C++, Rust, or Go, compile it to `.wasm`, and call it from JavaScript. Use cases: video/image editing, 3D rendering, cryptography, compression.

```rust
// lib.rs — a Rust function compiled to WebAssembly via wasm-pack
use wasm_bindgen::prelude::*;

#[wasm_bindgen]
pub fn fibonacci(n: u32) -> u32 {
    match n {
        0 => 0,
        1 => 1,
        _ => fibonacci(n - 1) + fibonacci(n - 2),
    }
}
```

```js
// main.js — loading and calling the .wasm module from JavaScript
import init, { fibonacci } from './pkg/my_module.js'  // generated by wasm-pack

async function run() {
  // Initialises the Wasm module (fetches and compiles the .wasm binary)
  await init()

  // Call Rust code from JS — runs at near-native speed
  console.log(fibonacci(40))  // computed in microseconds, not milliseconds
}

run()
```

```js
// For maximum performance — load Wasm in a Web Worker
// worker.js
import init, { processImageData } from './pkg/image_processor.js'

self.addEventListener('message', async (event) => {
  await init()
  const result = processImageData(event.data.pixels)  // heavy computation off main thread
  self.postMessage(result)
})
```

| Variable / Keyword | Why it's used |
|---|---|
| `#[wasm_bindgen]` | Rust attribute that exposes the function to JavaScript — `wasm-pack` generates the JS glue code. |
| `await init()` | Downloads and compiles the `.wasm` binary — must complete before calling any exported functions. |
| `import { fibonacci } from './pkg/...'` | The generated JS wrapper — calls the Wasm function with automatic type conversion (JS Number ↔ Rust u32). |
| Wasm + Web Worker | The most powerful combination — heavy Wasm computation runs off the main thread, keeping the UI at 60fps. |
| Use cases | FFmpeg.wasm (video processing), Photon (image filters), Figma's rendering engine, Google Earth — all use WebAssembly for performance-critical paths. |

---

## 5. Choosing the Right API

| Need | API to reach for |
|---|---|
| App installable + works offline | Web App Manifest + Service Worker |
| Store large structured/offline data | IndexedDB |
| Two-way real-time updates (chat, games) | WebSockets |
| One-way live updates (feeds, tickers) | Server-Sent Events |
| Video/audio calls or P2P data | WebRTC |
| Location-based features | Geolocation API |

---

## Summary
Mastering these APIs transforms you from a "webpage builder" into a "software engineer" building powerful applications that happen to run in a browser.

---

## Knowledge Check

1. What two files/scripts are required to make a web app installable as a PWA?
2. Why would you choose IndexedDB over `localStorage` for storing offline notes with attached images?
3. What's the key difference between WebSockets and Server-Sent Events?
4. Why does a Service Worker's `fetch` event let an app work offline?
5. What permission-related step is common to both WebRTC and the Geolocation API?

---

→ Challenge: Build an Offline-First Feature
**Mini-Lab:**
1. Your app's icon doesn't appear correctly when installed on a phone home screen. Which manifest field(s) control this?
2. A user opens your app with no internet connection and sees a blank white screen. What Service Worker event should you implement to fix this?
3. You need to sync 50MB of structured offline data (with attached files) — is `localStorage` or `IndexedDB` the right tool, and why?
4. You're building a live sports score ticker that only needs server-to-client updates. Would you reach for WebSockets or SSE, and why?
5. You want to show nearby store locations. Which API do you call, and what two callback functions do you need to handle?