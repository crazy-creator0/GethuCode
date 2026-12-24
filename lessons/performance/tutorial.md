# Web Performance Optimization

> **Speed is a feature.** A slow website loses users, sales, and SEO ranking. Modern frontend developers must know how to measure and improve web performance.

> [!tip]
> This is the short overview. In **Frontend at Work**, Chapters 8–10, you measure a real page and make it fast step by step.

---

## Chapter 1 — Core Web Vitals

Google uses **Core Web Vitals** as the primary metrics for page experience and SEO ranking.

It doesn't look at the average. It takes the **75th percentile** of the visits: three of four people have at least this speed. So your new laptop with fast Wi-Fi says very little.

**→ Challenge: Is Your Page Good?**

### 1. Largest Contentful Paint (LCP)
**What it measures:** How fast does the largest element (usually a hero image or text block) render on the screen?
**Target:** < 2.5 seconds.
**How to fix:**
- Compress images (use WebP format).
- Use Content Delivery Networks (CDNs).
- Preload critical assets (`<link rel="preload" ...>`).

```html
<!-- Preload Example -->
<link rel="preload" href="/images/hero.webp" as="image" type="image/webp" fetchpriority="high">
```

**Summary Table — Preload Example**

| Keyword / Attribute | Why it's used |
|---|---|
| `<link rel="preload">` | Tells the browser to fetch this resource early, before it's discovered normally in the HTML/CSS. |
| `href="/images/hero.webp"` | Path to the actual asset being preloaded — here, the hero image. |
| `as="image"` | Tells the browser what type of resource this is, so it can apply the correct priority and request headers. |
| `type="image/webp"` | Specifies the MIME type, letting the browser skip loading it if it doesn't support WebP. |
| `fetchpriority="high"` | Explicitly bumps this resource above others in the browser's fetch queue. |

**→ Challenge: The Big Picture Is Late**

---

### 2. Interaction to Next Paint (INP)
**What it measures:** How fast does the page respond when you click a button or type in an input?
**Target:** < 200 milliseconds.
**How to fix:**
- Break up long JavaScript tasks.
- Avoid rendering massive amounts of DOM nodes at once.
- Use Web Workers for heavy computations.

```js local
// Breaking up a long task using setTimeout (yields to the main thread)
function processLargeArray(items) {
  let index = 0;

  function processChunk() {
    const chunkSize = 100;
    const end = Math.min(index + chunkSize, items.length);

    for (; index < end; index++) {
      doWork(items[index]);
    }

    if (index < items.length) {
      setTimeout(processChunk, 0); // yield back to the browser
    }
  }

  processChunk();
}
```

**Summary Table — Task Splitting Example**

| Variable / Keyword | Why it's used |
|---|---|
| `items` | The full dataset that would otherwise block the main thread if processed all at once. |
| `chunkSize` | Limits how many items are processed per batch, keeping each task short. |
| `index` | Tracks progress across batches so the function can resume where it left off. |
| `setTimeout(processChunk, 0)` | Yields control back to the browser so it can handle clicks, taps, and paints before continuing work. |
| `doWork(items[index])` | Placeholder for the actual per-item computation being performed. |

---

### 3. Cumulative Layout Shift (CLS)
**What it measures:** Does the page content jump around unexpectedly while loading?
**Target:** < 0.1 score.
**How to fix:**
- Always set explicit `width` and `height` attributes on `<img>` tags.
- Pre-allocate space for ads or dynamic content.
- Use CSS Aspect Ratios.

```html
<img src="/images/product.jpg" width="800" height="600" alt="Product photo">
```

```css
.ad-slot {
  aspect-ratio: 16 / 9;
  width: 100%;
}
```

**Summary Table — Layout Stability Example**

| Attribute / Property | Why it's used |
|---|---|
| `width="800"` / `height="600"` | Reserves the exact space the image will occupy before it finishes loading, preventing surrounding content from shifting. |
| `alt="Product photo"` | Provides fallback/accessible text; doesn't affect CLS directly but is best practice on every image. |
| `aspect-ratio: 16 / 9` | Reserves proportional space for dynamic content (like ads) even before it loads. |
| `.ad-slot` (class) | A dedicated container that guarantees consistent sizing regardless of what loads inside it. |

Jumps that come close together are added up. The browser reports the **worst group** of jumps, and a jump just after a click of the person doesn't count.

**→ Challenge: Calculate the Jumping**

---

## Chapter 2 — JavaScript Optimization Techniques

### Code Splitting & Lazy Loading
Instead of sending a massive 5MB JavaScript bundle, split it! Only send the code required for the current page.

```jsx
// React Lazy Loading Example
import React, { lazy, Suspense } from 'react';

// Only loaded when the user navigates here
const HeavyChart = lazy(() => import('./HeavyChart'));

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <HeavyChart />
    </Suspense>
  );
}
```

**Summary Table — Lazy Loading Example**

| Variable / Keyword | Why it's used |
|---|---|
| `lazy()` | React function that wraps a dynamic `import()`, telling React to load the component's code only when it's needed. |
| `import('./HeavyChart')` | Dynamic import — creates a separate JS chunk instead of bundling `HeavyChart` into the main file. |
| `Suspense` | A wrapper component that lets React "wait" for lazy content to load without breaking the UI. |
| `fallback={<div>Loading...</div>}` | Defines what's shown to the user while the lazy component is still being fetched. |
| `HeavyChart` | The heavy/expensive component being deferred — only downloaded when this route/view is visited. |

---

### Tree Shaking
Modern bundlers (like Vite/Webpack) automatically remove "dead code". If you install a huge library but only import one function, Tree Shaking ensures the rest isn't included in the final bundle.

```js local
// utils.js
export function usedFunction() { /* ... */ }
export function unusedFunction() { /* ... */ } // removed by tree shaking

// main.js
import { usedFunction } from './utils.js';
usedFunction();
```

**Summary Table — Tree Shaking Example**

| Keyword | Why it's used |
|---|---|
| `export function usedFunction()` | Exported normally, and since it's actually imported and called, the bundler keeps it. |
| `export function unusedFunction()` | Exported but never imported anywhere — the bundler's static analysis detects this and strips it from the final build. |
| `import { usedFunction } from './utils.js'` | Named (ES Module) import syntax — required for tree shaking to work, since bundlers can statically analyze what's actually used. |
| ES Modules (`import`/`export`) | Tree shaking relies on this static module syntax; it generally does **not** work with CommonJS (`require`). |

---

## Chapter 3 — Network & Asset Delivery

Beyond JavaScript, how assets travel from server to browser has a huge performance impact.

### Content Delivery Networks (CDNs)
A CDN caches your static assets (images, CSS, JS) on servers physically closer to your users, cutting down network latency.

### Compression (Gzip / Brotli)
Text-based assets (HTML, CSS, JS, JSON) can be compressed before sending, drastically reducing transfer size.

```nginx
# Nginx example: enabling Brotli compression
brotli on;
brotli_types text/plain text/css application/javascript application/json;
```

**Summary Table — Compression Example**

| Directive | Why it's used |
|---|---|
| `brotli on;` | Enables Brotli compression on the server — generally smaller output than Gzip for text assets. |
| `brotli_types` | Specifies which MIME types should be compressed (no point compressing already-compressed images). |
| `text/css`, `application/javascript`, `application/json` | Common text-based asset types that benefit most from compression. |

### HTTP Caching
Proper cache headers let browsers reuse assets instead of re-downloading them on every visit.

```
Cache-Control: public, max-age=31536000, immutable
```

**Summary Table — Caching Header Example**

| Directive | Why it's used |
|---|---|
| `public` | Allows the response to be cached by browsers **and** intermediate caches/CDNs. |
| `max-age=31536000` | Sets cache lifetime in seconds (here, 1 year) — ideal for versioned/fingerprinted assets. |
| `immutable` | Tells the browser the file will never change at this URL, so it skips revalidation requests entirely. |

This works only for files whose name changes with the content, such as `app.4f9a2c1b.js`. A page always keeps its address, so give it `no-cache`: "keep it, but ask me every time if it is still right". Personal data gets `no-store`.

**→ Challenge: How Long May It Be Kept?**

---

## Chapter 4 — Rendering Strategies

How and where your HTML is generated affects perceived speed just as much as asset size.

| Strategy | What it means | Best for |
|---|---|---|
| **CSR** (Client-Side Rendering) | Browser downloads a blank shell + JS, then renders everything client-side. | Highly interactive apps (dashboards) where SEO matters less. |
| **SSR** (Server-Side Rendering) | Server renders full HTML per request and sends it ready-to-paint. | Content sites needing fast first paint + SEO. |
| **SSG** (Static Site Generation) | HTML is pre-built at deploy time and served as static files. | Blogs, docs, marketing pages — content that doesn't change per-request. |
| **ISR** (Incremental Static Regeneration) | Static pages that regenerate in the background after a set interval. | Large sites (e-commerce catalogs) needing freshness without full rebuilds. |

---

## Chapter 5 — Senior-Level Performance Mastery

Diagnosing real-world performance regressions requires going beyond Lighthouse scores. Senior developers use low-level browser tooling and advanced browser primitives to find and fix the root cause.

---

### Profiling & DevTools Deep Dive

The **Performance Tab** records a timeline of everything the browser does. The **Flame Chart** shows call stacks over time — a wide bar means a long-running function. **Forced Synchronous Layout (Layout Thrashing)** is one of the most common culprits: reading a layout property (e.g., `offsetHeight`) immediately after writing a DOM style forces the browser to recalculate layout right now, instead of batching it.

```js local
// ❌ Layout Thrashing — reads and writes are interleaved
const boxes = document.querySelectorAll('.box')
boxes.forEach((box) => {
  const height = box.offsetHeight  // READ — forces layout to flush
  box.style.height = height * 2 + 'px'  // WRITE
  // On the NEXT iteration, offsetHeight reads again — layout flushes again!
})

// ✅ Fix — batch all reads, then all writes
const heights = Array.from(boxes).map((box) => box.offsetHeight)  // all READs
boxes.forEach((box, i) => {
  box.style.height = heights[i] * 2 + 'px'  // all WRITEs
})
```

| Pattern | Why it matters |
|---|---|
| `offsetHeight` (read) after `style.height` (write) | Interleaving reads and writes forces the browser to synchronously recalculate layout on every read — visible in the flame chart as cascading purple "Recalculate Style / Layout" blocks. |
| Batch reads first, then writes | Lets the browser collect all writes and flush layout once, not N times. |
| **Memory Tab → Heap Snapshot** | Captures all live JS objects at a point in time — compare two snapshots to find objects that grew unexpectedly (detached DOM nodes, closure leaks). |
| **Detached DOM nodes** | Elements removed from the page but still referenced by JS — they stay in memory indefinitely and appear in the Memory Tab as `Detached HTMLElement`. |

---

### Advanced Rendering Pipeline

The browser renders frames in this order: **Style → Layout → Paint → Composite**. Triggering Style or Layout is expensive. Animations that only trigger **Composite** (the last step) run on the GPU thread and stay at 60 fps even when the main thread is busy.

```css
/* ❌ Triggers Layout + Paint — expensive */
.box-bad {
  transition: width 0.3s, height 0.3s;
}

/* ✅ Triggers Composite only — GPU-accelerated */
.box-good {
  transition: transform 0.3s, opacity 0.3s;
}

/* Hint to the browser to promote this element to its own compositor layer */
.will-animate {
  will-change: transform;
  /* Equivalent hack for older browsers: */
  transform: translateZ(0);
}
```

| Property / Value | Why it's used |
|---|---|
| `transition: width` | Width changes trigger **Layout** (recalculate all affected boxes) — one of the most expensive pipeline stages. |
| `transition: transform` | `transform` skips Style, Layout, and Paint — only the Composite step runs, entirely on the GPU thread. |
| `transition: opacity` | Same as `transform` — opacity is a composite-only property. |
| `will-change: transform` | Tells the browser to promote this element to its own layer *before* the animation starts, avoiding the promotion cost mid-animation. |
| `transform: translateZ(0)` | Legacy trick that forces layer promotion by creating a 3D transform context — use `will-change` instead in modern browsers. |

> **Caution:** `will-change` consumes GPU memory. Only apply it to elements that will actually animate — never blanket the whole page with it.

---

### Web Workers & Threading

JavaScript is single-threaded. If you run a heavy computation (parsing 50MB of JSON, image filtering, crypto) on the main thread, the UI freezes. **Web Workers** run scripts in a background thread with no access to the DOM, communicating with the main thread via `postMessage`.

```js local
// worker.js — runs in background thread
self.addEventListener('message', (event) => {
  const { items } = event.data

  // CPU-heavy computation — won't block the UI
  const result = items
    .map((item) => item.value * 2)
    .filter((v) => v > 100)

  self.postMessage({ result })
})
```

```js local
// main.js — runs on the main thread
const worker = new Worker(new URL('./worker.js', import.meta.url), {
  type: 'module'
})

// Send data to the worker
worker.postMessage({ items: largeDataset })

// Receive the result without blocking
worker.addEventListener('message', (event) => {
  console.log('Worker result:', event.data.result)
  renderResults(event.data.result)
})

// Clean up when done
worker.terminate()
```

| Variable / Keyword | Why it's used |
|---|---|
| `self.addEventListener('message', ...)` | Inside a worker, `self` is the worker's global scope — this is how it receives data from the main thread. |
| `self.postMessage({ result })` | Sends the computed result back to the main thread — the main thread's `message` listener fires. |
| `new Worker(new URL(...), { type: 'module' })` | Creates a background thread running `worker.js`; `type: 'module'` enables ES module `import` syntax inside the worker. |
| `worker.postMessage(...)` | Serialises the payload (structured clone) and sends it to the worker thread. |
| `worker.terminate()` | Kills the worker immediately — important to avoid orphaned background threads that waste CPU. |
| `OffscreenCanvas` | A variant of `<canvas>` that can be transferred to a Worker, allowing canvas rendering (e.g., data visualisations) off the main thread entirely. |

**→ Challenge: The Button That Sleeps**

---

### Web Fonts & Typography Optimization

Fonts are often the invisible performance killer. Without proper configuration, the browser may show invisible text (FOIT — Flash of Invisible Text) or swap to a fallback first (FOUT — Flash of Unstyled Text) while the font loads.

```css
/* ✅ Use font-display: swap — show fallback immediately, swap when ready */
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Regular.woff2') format('woff2');
  font-display: swap;
}

/* ✅ Variable fonts — one file, all weights */
@font-face {
  font-family: 'InterVariable';
  src: url('/fonts/InterVariable.woff2') format('woff2-variations');
  font-weight: 100 900; /* supports any weight in this range */
  font-display: optional; /* best for body text — no layout shift */
}

body {
  font-family: 'InterVariable', system-ui, sans-serif;
  font-weight: 450; /* any value 100–900 works with a variable font */
}
```

```html
<!-- Preload the font file to start downloading it as early as possible -->
<link rel="preload" href="/fonts/InterVariable.woff2" as="font" type="font/woff2" crossorigin>
```

| Property / Value | Why it's used |
|---|---|
| `font-display: swap` | Shows the fallback font immediately; swaps to the loaded font when ready. Prevents FOIT but allows FOUT. Best for headings. |
| `font-display: optional` | Gives the font a very short load window; if it misses, the fallback is used for the entire page visit. Zero layout shift — best for body text. |
| `font-display: block` | Hides text for up to 3 seconds (FOIT), then swaps — generally discouraged for performance. |
| Variable font (`woff2-variations`) | One file replaces the entire font family (thin, regular, bold, black) — typically 50–80% smaller total download than separate files. |
| `<link rel="preload" as="font">` | Tells the browser to fetch the font file at the highest priority, before the CSS that references it is even parsed. |
| `crossorigin` attribute | Required on font preloads even for same-origin fonts — the browser makes the font request with CORS mode and the preload must match. |

---

### Resource Hints Masterclass

Resource hints are `<link>` tags that instruct the browser how to prioritise fetching resources it hasn't discovered yet.

```html
<!-- 1. preload: fetch this resource RIGHT NOW, I'll need it very soon -->
<!-- Use for: hero images, critical fonts, above-the-fold CSS -->
<link rel="preload" href="/fonts/Inter.woff2" as="font" crossorigin>

<!-- 2. prefetch: fetch this when idle, I'll need it on the NEXT page -->
<!-- Use for: next-page JS chunks, images for the route the user is likely to visit -->
<link rel="prefetch" href="/dashboard.js">

<!-- 3. preconnect: open the TCP+TLS handshake NOW, I'll make requests there soon -->
<!-- Use for: third-party origins (fonts.googleapis.com, cdn.stripe.com) -->
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>

<!-- 4. dns-prefetch: resolve the DNS now (cheaper than preconnect) -->
<!-- Use for: origins you'll use but not immediately — a safe default for analytics etc. -->
<link rel="dns-prefetch" href="https://analytics.example.com">
```

| Hint | When the fetch happens | Bandwidth cost | Best used for |
|---|---|---|---|
| `preload` | Immediately, high priority | High | Critical same-page resources (hero image, font, key CSS) |
| `prefetch` | Idle time, low priority | Low (browser may skip on slow connections) | Resources for the *next* page the user will visit |
| `preconnect` | Immediately (TCP+TLS only, no content) | Minimal | Third-party origins you'll make multiple requests to |
| `dns-prefetch` | Immediately (DNS only) | Negligible | Origins you'll use but not as urgently — safe for analytics, CDNs |

> **Rule of thumb:** Use `preconnect` for origins where you know the exact URL (e.g., your font CDN). Use `dns-prefetch` as a fallback for everything else. Never `preload` everything — it competes with the browser's own priorities.

---

## Summary
Optimizing performance isn't just about writing fast loops; it's about network requests, asset delivery, and rendering strategies. Keep your bundles small, your images optimized, and your main thread unblocked.

---

## Knowledge Check

1. What does LCP stand for, and what is its target threshold?
2. Why is it important to set explicit `width` and `height` attributes on images?
3. How does Tree Shaking reduce the final bundle size sent to the user?
4. What's the difference between SSR and SSG, and when would you choose one over the other?
5. Why does `immutable` in a `Cache-Control` header help performance?

### Think About It

Review a mock application that is failing its Core Web Vitals.
1. The hero image takes 4.5 seconds to load (Failing LCP). What 2 changes can you make to fix this?
2. The page content shifts down suddenly when an ad loads (Failing CLS). How do you resolve this?
3. The page is downloading 3MB of JavaScript on the initial load. What React feature can you use to split this bundle?
4. Your text assets aren't compressed on the server. What two techniques from Chapter 3 would you apply?
5. Your marketing pages rebuild on every request even though content rarely changes. Which rendering strategy from Chapter 4 would reduce server load?