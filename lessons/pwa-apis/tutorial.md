# Web Apps That Feel Like Apps

An icon on the home screen, no crash in a tunnel, news without reloading. All of it works with the web that you know. You need the JavaScript track, mainly promises and `fetch`.

## Chapter 1 — An App Without a Store

> [!story]
> Selvam sells flowers on the train platform in Erode. An app in the store would cost money each year and weeks of waiting, and people would have to load 60 MB on a slow network for one string of jasmine. Selvam's page is 80 KB. Somebody presses "Add to home screen", and from then on the flower sits between the bank and the camera. It opens without an address bar. Nobody asks if it is "a real app".

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Manifest | 1.1 |
| What the Browser Checks | 1.2 |
| Your Own Install Button | 1.3 |

### Lab 1.1 — The Manifest

The manifest is a small JSON file that describes your app:

```text
/* manifest.webmanifest */
{
  "name": "Selvam's Flowers",
  "short_name": "Flowers",
  "start_url": "/?from=home",
  "display": "standalone",
  "background_color": "#ffffff",
  "theme_color": "#0f766e",
  "icons": [
    { "src": "/icon-192.png", "sizes": "192x192", "type": "image/png" },
    { "src": "/icon-512.png", "sizes": "512x512", "type": "image/png" },
    { "src": "/icon-mask.png", "sizes": "512x512", "type": "image/png", "purpose": "maskable" }
  ]
}
```

Link it in every page: `<link rel="manifest" href="/manifest.webmanifest">`.

| Key | What it does |
|---|---|
| `short_name` | the name under the icon, about 12 letters |
| `start_url` | the page that opens first |
| `display` | `standalone` means without an address bar |
| `purpose: "maskable"` | an icon with free space around it, because phones cut icons into circles |

### Lab 1.2 — What the Browser Checks

Chrome and Edge offer to install the page if it has a name, the icons with 192 and 512 pixels, a `start_url`, a fitting `display`, and if it comes over **HTTPS** (or from `localhost`). A service worker is not needed for it any more.

| Where | How people install it |
|---|---|
| Android, Chrome | a hint of the browser, or the menu |
| Windows, Mac, Linux with Chrome or Edge | a sign in the address bar |
| iPhone and iPad | Share, then "Add to Home Screen". There is no hint, so explain it |
| Mac, Safari | File, then "Add to Dock" |

No install sign? Open DevTools, **Application**, **Manifest**. The errors are written there.

**→ Challenge: Can It Be Installed?**

### Lab 1.3 — Your Own Install Button

```js local
let offer = null;

addEventListener("beforeinstallprompt", event => {
  event.preventDefault();      // not now
  offer = event;
  installButton.hidden = false;
});

installButton.onclick = async () => {
  offer.prompt();
  const { outcome } = await offer.userChoice;   // "accepted" or "dismissed"
  installButton.hidden = true;
  offer = null;
};
```

This event exists only in Chrome, Edge and their relatives. So the button starts hidden, and on an iPhone it stays hidden. Show it after a success ("Your order is on its way"), not in the first second.

---

## Chapter 2 — The Helper in the Middle

> [!story]
> In a village without a shop, Pechi goes to town each morning. People tell Pechi what they need. Pechi has a cupboard at home: if there is still soap in it, nobody has to go to town. If the road is flooded, people get what the cupboard has. The town never notices, and the people never see the road. A **service worker** is Pechi: it stands between your page and the network.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Life of a Service Worker | 2.1 |
| Fill the Cupboard | 2.2 |
| Clean It Up | 2.3 |
| The Old Version That Won't Go | 2.4 |

### Lab 2.1 — The Life of a Service Worker

```js local
// in your page
if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("/sw.js");
}
```

| Event | When | What you do |
|---|---|---|
| `install` | a new version of `sw.js` was found | store the most important files |
| `activate` | the old worker is gone | delete old caches |
| `fetch` | the page needs something | answer from the cache or the network |

Three things surprise everybody:

- It has no `document` and no `localStorage`. It is a program of its own.
- The browser stops it when there is nothing to do. **A normal variable is empty after that.** Store things in a cache or in IndexedDB.
- It is responsible only for addresses below its own folder. So `sw.js` belongs into the top folder.

### Lab 2.2 — Fill the Cupboard

```js local
// sw.js
const CACHE = "flowers-v3";
const FILES = ["/", "/style.css", "/app.js", "/offline.html"];

self.addEventListener("install", event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(FILES)));
});
```

`event.waitUntil(promise)` tells the browser: "I'm not finished, don't stop me". `addAll` works completely or not at all: **one** wrong file name and the install fails. That is good, because half an app is worse than none.

**→ Challenge: Spot: The Cache That Is Sometimes Empty**

### Lab 2.3 — Clean It Up

```js local
self.addEventListener("activate", event => {
  event.waitUntil((async () => {
    for (const name of oldCaches(await caches.keys(), CACHE)) await caches.delete(name);
  })());
});
```

`caches.keys()` gives you **all** caches of this address, also those of other projects on the same address. All your projects under `name.github.io` share one cupboard.

```js
const names = ["flowers-v1", "flowers-v3", "flowers-admin-v1", "photos"];
console.log("too much:", names.filter(name => name !== "flowers-v3"));
console.log("still too much:", names.filter(name => name.startsWith("flowers") && name !== "flowers-v3"));
```

**→ Challenge: Throw Away Old Caches**

### Lab 2.4 — The Old Version That Won't Go

You change the site, reload, and see the old one. This is what happens: the new worker is installed and then **waits** until all tabs of the old one are closed. A reload doesn't close the tab.

| For whom | Way out |
|---|---|
| For you, while you work | DevTools, Application, Service workers: tick "Update on reload" |
| For customers | show "New version, press to reload". After the click, the page sends a message, and the worker calls `self.skipWaiting()` |
| In an emergency | put a `sw.js` online that deletes all caches and calls `registration.unregister()` |

> [!mistake]
> **Storing `sw.js` itself for a year.** Then nobody ever gets a new version. Give `sw.js` and the HTML the header `Cache-Control: no-cache`.

**→ Challenge: Why Do I See the Old Version?**

---

## Chapter 3 — Fresh or Fast?

> [!story]
> Gomathi reads the news to an old neighbour. For today's weather Gomathi always looks out of the window first, and only if the window is stuck, reads yesterday's paper. For the map of the district there is no need to look out of the window. It hangs on the wall and hasn't changed for ten years. **Each kind of question gets its own order of looking.**

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Three Orders of Looking | 3.1 |
| Errors Are Not All the Same | 3.2 |
| Pick for Each Address | 3.3 |

### Lab 3.1 — Three Orders of Looking

```js
const cupboard = new Map([["/menu", "old menu"]]);
const town = async (path, online) => {
  if (!online) throw new Error("offline");
  return `new ${path.slice(1)}`;
};

async function cacheFirst(path, online) {
  return cupboard.get(path) ?? await town(path, online);
}
async function networkFirst(path, online) {
  try { return await town(path, online); }
  catch { return cupboard.get(path) ?? "offline page"; }
}

console.log("cache first, online:   ", await cacheFirst("/menu", true));
console.log("network first, online: ", await networkFirst("/menu", true));
console.log("network first, offline:", await networkFirst("/menu", false));
```

The third order is called **stale-while-revalidate**: give the old one at once, and fetch a new one for the next time.

### Lab 3.2 — Errors Are Not All the Same

| What happened | What `fetch` does | What you do |
|---|---|---|
| No network | throws | look into the cupboard |
| The server answers 404 or 500 | gives an answer with `ok: false` | pass it on, but **don't store it** |
| Everything is fine | an answer with `ok: true` | store a copy, pass it on |

If you store a 500, your customer sees "server error" for days, even after you repaired the server.

And only store `GET`. An order that was answered from a cupboard was never placed.

**→ Challenge: Fresh if Possible, Old if Needed**

### Lab 3.3 — Pick for Each Address

| Address | Order |
|---|---|
| `/assets/app.4f9a2c.js`, with a fingerprint | cache first |
| HTML pages, prices | network first |
| Profile pictures, fonts | stale-while-revalidate |
| `/api/orders`, payments, login | only network, never stored |

In real projects many people let **Workbox** write this part:

```js local
import { registerRoute } from "workbox-routing";
import { CacheFirst, NetworkFirst } from "workbox-strategies";

registerRoute(({ url }) => url.pathname.startsWith("/assets/"), new CacheFirst());
registerRoute(({ request }) => request.mode === "navigate", new NetworkFirst({ networkTimeoutSeconds: 3 }));
```

The three seconds matter. A network that is **nearly** dead is worse than none, because people wait for a whole minute.

> [!tip]
> Test it in DevTools, Network: "Offline", and then also "Slow 4G". And once with a real phone in flight mode.

**→ Challenge: Pick a Strategy**

---

## Chapter 4 — Keep Data on the Phone

> [!story]
> Bala collects milk from 30 farms, and in the hills there is no signal. Bala writes every can into a small book: number, farm, litres. Back in the valley the book is read out line by line, and each line gets a tick only when the office has said "got it". Once the line broke at number 14. Bala read 14 again. The office said: "We already have number 14", and wrote it down only once.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Four Drawers | 4.1 |
| IndexedDB | 4.2 |
| The Outbox | 4.3 |

### Lab 4.1 — Four Drawers

| Drawer | For | Careful |
|---|---|---|
| Cookie | the login, `HttpOnly` | travels with every request, 4 KB |
| `localStorage` | small settings, such as the theme | only texts, stops the page, not in workers |
| Cache | files and answers | used by the service worker |
| IndexedDB | many records, photos, files | a little more code |

None of them is safe for ever. If the phone is full, the browser may delete them. `navigator.storage.persist()` asks it not to. Safari deletes the data of pages that nobody has used for seven days, unless they are on the home screen. **The truth lives on the server**, the phone has a copy and an outbox.

**→ Challenge: Where Do 500 Orders Go?**

### Lab 4.2 — IndexedDB

The built-in functions are old and work with events. The small package `idb` turns them into promises:

```js local
import { openDB } from "idb";

const db = await openDB("milk", 2, {
  upgrade(db, oldVersion) {
    if (oldVersion < 1) db.createObjectStore("cans", { keyPath: "id" });
    if (oldVersion < 2) db.createObjectStore("photos");
  }
});

await db.put("cans", { id: crypto.randomUUID(), farm: 12, litres: 18.5 });
console.log(await db.getAll("cans"));
```

The number is the version of your **shelves**. Some phones come from version 0 and some from version 1. That is why there are two `if`s and no `else`.

You see everything in DevTools, Application, IndexedDB.

### Lab 4.3 — The Outbox

Never send an order directly. Put it into the outbox, and let the outbox do the sending:

1. Give the order an id **when it is typed**.
2. Store it and show "waiting".
3. Send the oldest one. Only after "got it" does it leave the outbox.
4. If sending fails, stop and try again later: when the app opens, or when the `online` event comes.

Why the id? The most difficult case is not "the order didn't arrive". It is "it did arrive, but the **answer** got lost". You can't tell the two apart, so you must send it again. The server recognises the id and doesn't save it twice.

```js
const saved = new Map();
function server(order) {
  if (saved.has(order.id)) return "I already have it";
  saved.set(order.id, order);
  return "saved";
}
const can = { id: "a1", farm: 12, litres: 18.5 };
console.log(server(can));
console.log(server(can), "| in the book:", saved.size);
```

> [!mistake]
> **Trusting `navigator.onLine`.** It says only that there is some network, for example the hotel Wi-Fi without internet. The only real test is to send something.

Chrome can also wake your worker when the network is back (Background Sync). Safari and Firefox can't, so the outbox must work without it.

**→ Challenge: An Outbox for the Tunnel**

---

## Chapter 5 — News From the Server

> [!story]
> There are three ways to learn the cricket score at work. You can ask a colleague every minute, and after an hour the colleague hates you. You can switch on the radio: it talks, you listen. Or you can phone your cousin in the stadium, and both of you talk. Most people only need the **radio**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Ask, Listen or Phone | 5.1 |
| The Radio: Server-Sent Events | 5.2 |
| The Phone: WebSocket | 5.3 |

### Lab 5.1 — Ask, Listen or Phone

| | Ask again (polling) | Server-sent events | WebSocket |
|---|---|---|---|
| Who talks | the page asks | the server | both |
| New connection after a break | no problem | by itself | you must write it |
| Good for | "is the report ready?", every 10 seconds | scores, news, progress, AI answers | chat, games, drawing together |

Begin at the left, and go to the right only when you have a reason.

**→ Challenge: Which Wire?**

### Lab 5.2 — The Radio: Server-Sent Events

```js local
const radio = new EventSource("/api/score");
radio.addEventListener("score", event => { board.textContent = event.data; });
radio.onerror = () => { board.dataset.state = "trying again"; };
```

The server sends a text that never ends. An empty line ends a message:

```text
id: 41
event: score
data: 120 for 3

: still here

data: tea break

```

After a break the browser connects again and sends `Last-Event-ID: 41`, so the server knows what you missed.

`EventSource` can only send a GET without your own headers. Many AI services stream the answer to a **POST**. Then you read the pieces yourself, and the pieces are cut anywhere:

```js
const pieces = ["data: Hel", "lo\n", "\ndata: tea bre", "ak\n\n"];
let rest = "";
for (const piece of pieces) {
  rest += piece;
  const parts = rest.split("\n\n");
  rest = parts.pop();
  console.log("finished:", parts, " still waiting:", JSON.stringify(rest));
}
```

**→ Challenge: Read the Live Stream**

### Lab 5.3 — The Phone: WebSocket

```js local
function connect(tries = 0) {
  const socket = new WebSocket("wss://chat.example/room/7");
  socket.onopen = () => { tries = 0; };
  socket.onmessage = event => show(JSON.parse(event.data));
  socket.onclose = () => {
    const wait = Math.min(30_000, 1000 * 2 ** tries) * (0.5 + Math.random() / 2);
    setTimeout(() => connect(tries + 1), wait);
  };
}
```

Why doubling, and why `Math.random()`? If the server restarts, 10,000 phones lose the connection in the same second. Without chance they all come back in the same second too, and push the server down again.

| Forgotten part | What happens |
|---|---|
| After the reconnect, ask for what you missed | messages are gone |
| A sign of life every 30 seconds | the connection is dead, and nobody notices |
| Check who may read room 7, on the server | strangers read along |

---

## Chapter 6 — Knock Before You Enter

> [!story]
> A guest who asks for your keys, your phone and a photo of your kitchen before saying "hello" will not be invited again. Pages do that: "Notifications? Location? Camera?" in the first second. The browser remembers a "no" **for ever**. Devi, who repairs phones, asks for the unlock code only when the phone lies open on the table, and says why. Nobody has ever said no.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Ask at the Right Moment | 6.1 |
| Push Messages | 6.2 |
| Ask for the Function, Not the Browser | 6.3 |
| Camera, Location and Files | 6.4 |

### Lab 6.1 — Ask at the Right Moment

1. The person does something that needs the permission.
2. Your page explains in one sentence what it is good for.
3. The person presses **your** button. Only now does the question of the browser come.
4. After a "no", the app still works, a little less comfortable.

`Notification.permission` tells you `"default"` (never asked), `"granted"` or `"denied"`. After `"denied"` your question doesn't appear any more. Explain where people can change it.

**→ Challenge: When Do You Ask?**

### Lab 6.2 — Push Messages

A push message arrives even when the page is closed. The way of a message: your server, then the push service of the browser, then the service worker on the phone.

```js local
// page: after a click
const registration = await navigator.serviceWorker.ready;
const subscription = await registration.pushManager.subscribe({
  userVisibleOnly: true,
  applicationServerKey: PUBLIC_KEY
});
await fetch("/api/push", { method: "POST", body: JSON.stringify(subscription) });
```

```js local
// sw.js
self.addEventListener("push", event => {
  const { title, text, url } = event.data.json();
  event.waitUntil(self.registration.showNotification(title, { body: text, data: { url } }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(event.notification.data.url));
});
```

On the server, the package `web-push` does the sending. If the push service answers **410**, the subscription is gone: delete it. On iPhone and iPad this works since iOS 16.4, but only for apps on the home screen.

### Lab 6.3 — Ask for the Function, Not the Browser

```js
const old = {};
const modern = { share: async () => {}, clipboard: { writeText: async () => {} } };

for (const [name, nav] of Object.entries({ old, modern })) {
  console.log(name, "share" in nav, typeof nav.clipboard?.writeText);
}
```

`if (isChrome)` is wrong tomorrow. `if (nav.share)` is always right. And then ask: what do the others get?

Also read the **name** of an error. `AbortError` means "the person closed the window". That is an answer, not a mistake, so don't show a red message.

**→ Challenge: Share, Copy or Say Sorry**

### Lab 6.4 — Camera, Location and Files

| You want | First try | Only if you need more |
|---|---|---|
| A photo | `<input type="file" accept="image/*" capture>` | `navigator.mediaDevices.getUserMedia` |
| The place | a field for the postcode | `navigator.geolocation` |
| A file | `<input type="file">` | `showOpenFilePicker` (Chrome and Edge) |
| Heavy calculation | a Web Worker | WebAssembly, for example with Rust |

The first column of tools needs no permission and works everywhere. If you use the camera yourself, stop it afterwards. Otherwise the light stays on, and people get scared:

```js local
const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
video.srcObject = stream;
closeButton.onclick = () => stream.getTracks().forEach(track => track.stop());
```

> [!try]
> **Your project, without help:** an order list for the milk collector. It can be installed, it opens in flight mode, it keeps cans with photos, it sends them exactly once, and it has a share button. Test it with a real phone in flight mode. Then break it on purpose: stop the server in the middle of the sending. Is everything there, and only once?
