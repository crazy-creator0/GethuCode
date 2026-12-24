# Build Tools & Bundlers

> **Modern web development requires tooling.** Browsers don't natively understand JSX, TypeScript, or SASS. They need plain HTML, CSS, and JS. Build tools bridge this gap.

> [!tip]
> This is the short overview of all tools. In **Frontend at Work**, Chapters 5 and 6, you write a tiny bundler yourself and keep a project healthy.

---

## Chapter 1 — The Problem

Before build tools, developers included scripts manually:

```html
<script src="jquery.js"></script>
<script src="lodash.js"></script>
<script src="app.js"></script>
```

**Issues with this:**
1. **Network Overhead:** Browsers have limits on parallel connections. 50 scripts mean 50 slow requests.
2. **Global Scope:** Variables leak across files.
3. **No Modern Syntax:** You couldn't use ES6+ or TypeScript because older browsers would crash.

**Summary Table — Manual Script Tags Example**

| Element / Attribute | Why it's a problem here |
|---|---|
| `<script src="jquery.js">` | Each tag is a separate blocking network request — the browser must fetch and often execute it before moving on. |
| Multiple `<script>` tags | No shared module system — every file dumps its variables into the same global scope, risking naming collisions. |
| Manual ordering | Scripts must be listed in the exact dependency order by hand, which becomes unmanageable as the app grows. |

---

## Chapter 2 — Transpilation (Babel/SWC)

Transpilers convert modern syntax (like Arrow Functions or JSX) into backwards-compatible JavaScript.

```js local
// Input (Modern React JSX)
const App = () => <div>Hello</div>;

// Output (Transpiled for Browser)
var App = function() {
  return React.createElement("div", null, "Hello");
};
```

**Summary Table — Transpilation Example**

| Keyword / Syntax | Why it's used |
|---|---|
| `const App = () => ...` | Modern ES6 arrow function + JSX syntax — concise, but not understood natively by all browsers. |
| `<div>Hello</div>` (JSX) | Syntactic sugar for describing UI — not valid JavaScript on its own, must be compiled. |
| `var App = function() {...}` | The transpiled, backwards-compatible equivalent using plain ES5 function syntax. |
| `React.createElement(...)` | What JSX actually compiles down to — a plain JS function call the browser can execute. |

---

## Chapter 3 — Bundling (Webpack/Vite/Rollup)

Bundlers crawl your project, starting from an entry point (e.g., `index.js`), and trace every `import`. They then combine all these files into one (or a few) optimized output files.

```js local
// entry: index.js
import { formatDate } from './utils/date.js';
import { App } from './App.js';

App.render();
```

```js local
// webpack.config.js (simplified)
module.exports = {
  entry: './src/index.js',
  output: {
    filename: 'bundle.js',
    path: __dirname + '/dist'
  },
  mode: 'production'
};
```

**Summary Table — Bundler Config Example**

| Key / Keyword | Why it's used |
|---|---|
| `entry: './src/index.js'` | Tells the bundler where to start tracing `import` statements from. |
| `output.filename` | Name of the final combined JS file sent to the browser. |
| `output.path` | Folder on disk where the built bundle is written. |
| `mode: 'production'` | Enables built-in optimizations (minification, dead-code removal) automatically. |

### Webpack
The legacy industry standard. Very powerful, heavily configurable, but notoriously complex and slow on massive codebases.

### Vite
The modern standard. Vite uses native ES modules during development, meaning it doesn't bundle your entire app just to start the server. It only transforms what you request, making it incredibly fast.

```js local
// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 3000
  }
});
```

**Summary Table — Vite Config Example**

| Key / Keyword | Why it's used |
|---|---|
| `defineConfig({...})` | Helper that provides type-safety/autocomplete for Vite's config object. |
| `plugins: [react()]` | Enables the React plugin, which handles JSX transforms during dev and build. |
| `server.port` | Sets which local port the dev server runs on. |
| Native ES Modules (dev mode) | Lets the browser request files directly over `import`, so Vite skips bundling the whole app just to serve one page. |

**Quick Comparison — Webpack vs Vite**

| Feature | Webpack | Vite |
|---|---|---|
| Dev server startup | Bundles app first — slower on large projects | Uses native ESM — near-instant startup |
| Config complexity | Highly configurable, verbose | Sensible defaults, minimal config |
| Production build | Webpack | Rolldown since Vite 8, Rollup before |
| Best for | Legacy/complex custom pipelines | Most modern projects |

---

## Chapter 4 — Minification

Before sending code to production, build tools run a "minifier" (like Terser). It removes whitespace, comments, and shortens variable names to reduce file size.

```js
// Before
function calculateTotal(price, tax) {
    return price + tax; // Add tax
}

// After Minification
function a(b,c){return b+c}
```

**Summary Table — Minification Example**

| Before → After | Why it's changed |
|---|---|
| `calculateTotal` → `a` | Long, descriptive function names are shortened since readability no longer matters at runtime. |
| `price, tax` → `b, c` | Parameter names are shortened for the same reason — smaller file size. |
| `// Add tax` → *(removed)* | Comments are stripped entirely; they add size but have zero runtime value. |
| Whitespace/line breaks → *(removed)* | Formatting exists for humans, not the JS engine, so it's eliminated. |

Careful with "just remove everything after `//`": the text `"https://tea.example"` holds two slashes too. A real minifier reads the code sign by sign and knows when it is inside a text.

**→ Challenge: The Way of a File**

**→ Challenge: Remove Comments Without Breaking Texts**

---

## Chapter 5 — Source Maps & Debugging

Minified/transpiled code is unreadable in DevTools. **Source maps** map the compiled output back to your original source files, so browser DevTools can show your real code during debugging.

```js local
// webpack.config.js
module.exports = {
  // ...
  devtool: 'source-map'
};
```

**Summary Table — Source Map Config Example**

| Key / Keyword | Why it's used |
|---|---|
| `devtool: 'source-map'` | Generates a `.map` file linking minified output back to original source lines. |
| `.map` file (generated) | Loaded by browser DevTools so breakpoints and stack traces show your real, unminified code. |
| Production consideration | Source maps are often excluded or hosted privately in production to avoid exposing original source code publicly. |

---

## Chapter 6 — Common Build Tool Landscape

| Tool | Category | Known for |
|---|---|---|
| **Babel** | Transpiler | Converts modern JS/JSX to backwards-compatible JS |
| **SWC** | Transpiler | Rust-based, much faster alternative to Babel |
| **Webpack** | Bundler | Highly configurable, mature plugin ecosystem |
| **Vite** | Dev server + Bundler | Native ESM dev server, production build with Rolldown (written in Rust, since Vite 8) |
| **Rollup** | Bundler | Excellent for libraries, strong tree-shaking |
| **esbuild** | Bundler/Transpiler | Go-based, extremely fast builds |
| **Terser** | Minifier | Standard JS minifier used by most modern bundlers |

---

## Chapter 7 — Senior-Level Build Architecture

Enterprise-scale frontend projects require more than understanding individual tools. Senior developers must design the build system itself — for monorepos, micro-frontends, and optimized CI pipelines.

---

### Monorepo Architecture

A **monorepo** stores multiple apps and shared packages in one Git repository. The key challenge is performance: you don't want to rebuild all 20 packages when you changed one utility file. Tools like **Turborepo** solve this with **remote build caching** — if nothing changed, use the cached output from last time.

```
my-monorepo/
├── apps/
│   ├── web/           # Next.js marketing site
│   └── dashboard/     # Vite React dashboard app
├── packages/
│   ├── ui/            # shared component library
│   ├── utils/         # shared utility functions
│   └── config/        # shared ESLint / TS config
├── package.json       # root workspace config (npm/pnpm/yarn)
└── turbo.json         # Turborepo pipeline config
```

```json
// turbo.json — defines the build pipeline and what can be cached
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],   // build dependencies before this package
      "outputs": ["dist/**"]     // cache these folders
    },
    "lint": {
      "outputs": []              // lint has no file outputs; result is just pass/fail
    },
    "dev": {
      "cache": false,            // never cache the dev server
      "persistent": true         // keep the process alive (long-running task)
    }
  }
}
```

```json
// root package.json — npm workspaces config
{
  "name": "my-monorepo",
  "private": true,
  "workspaces": ["apps/*", "packages/*"],
  "scripts": {
    "build": "turbo run build",
    "dev":   "turbo run dev --parallel",
    "lint":  "turbo run lint"
  }
}
```

| Key / Keyword | Why it's used |
|---|---|
| `"workspaces": ["apps/*", "packages/*"]` | Tells npm (or pnpm/yarn) to treat every folder inside `apps/` and `packages/` as a local package, allowing cross-package `import` without publishing to npm. |
| `"dependsOn": ["^build"]` | The `^` prefix means "build all packages this one depends on first" — Turborepo builds in topological (dependency) order automatically. |
| `"outputs": ["dist/**"]` | Tells Turborepo what files to cache — if inputs haven't changed, Turborepo restores the output from cache instead of rebuilding. |
| `"cache": false` | Dev servers must never be cached — their output is a live running process, not a file. |
| **Turborepo remote cache** | On CI, Turborepo can share the cache across all PRs/branches (via Vercel or a custom S3 bucket), so the first build after a cached run takes seconds, not minutes. |

**→ Challenge: Test Only What Changed**

---

### Micro-frontends & Module Federation

A micro-frontend splits a monolithic SPA into **independently deployable frontend applications** — Team A deploys the Checkout app, Team B deploys the Product app, and a Shell app composes them at runtime. **Webpack 5 Module Federation** is the standard mechanism: one build can expose its own components and another can consume them **over the network at runtime** — no shared build step required.

```js local
// webpack.config.js — the "remote" app (exposes its components)
const { ModuleFederationPlugin } = require('webpack').container

module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'checkout',                      // this app's identity
      filename: 'remoteEntry.js',            // the manifest file consumers fetch
      exposes: {
        './CheckoutWidget': './src/CheckoutWidget', // what this app shares
      },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
    }),
  ],
}
```

```js local
// webpack.config.js — the "host" / Shell app (consumes remote components)
module.exports = {
  plugins: [
    new ModuleFederationPlugin({
      name: 'shell',
      remotes: {
        // tells webpack where to find the remote at runtime
        checkout: 'checkout@https://checkout.example.com/remoteEntry.js',
      },
      shared: { react: { singleton: true }, 'react-dom': { singleton: true } },
    }),
  ],
}
```

```js local
// Inside the Shell app — lazy-loading a remote component
import React, { lazy, Suspense } from 'react'

// This import is resolved over the network at runtime, not at build time
const CheckoutWidget = lazy(() => import('checkout/CheckoutWidget'))

function App() {
  return (
    <Suspense fallback={<p>Loading Checkout...</p>}>
      <CheckoutWidget />
    </Suspense>
  )
}
```

| Variable / Keyword | Why it's used |
|---|---|
| `name: 'checkout'` | Globally unique identifier for this federated module — the host app references it by this name. |
| `filename: 'remoteEntry.js'` | The generated manifest file the host fetches at runtime to discover what the remote exposes. |
| `exposes: { './CheckoutWidget': '...' }` | Declares which local modules are available for other apps to import. |
| `remotes: { checkout: 'checkout@https://...' }` | Maps the logical name (`checkout`) to the URL of the remote's `remoteEntry.js` file — fetched at runtime. |
| `shared: { react: { singleton: true } }` | Ensures both apps use the **same React instance** — sharing the module prevents duplicate React installs that would break hooks. |
| `import('checkout/CheckoutWidget')` | Dynamic import that the Module Federation plugin intercepts — it fetches the remote chunk instead of looking in the local bundle. |

---

### CI/CD Pipeline Optimization

A slow CI pipeline costs developer time and delays releases. Three high-impact optimisations are dependency caching, build output caching (via Turborepo), and pre-commit quality gates.

```yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4

      # Cache node_modules based on the lockfile
      - name: Cache dependencies
        uses: actions/cache@v4
        with:
          path: ~/.npm
          key: ${{ runner.os }}-node-${{ hashFiles('**/package-lock.json') }}
          restore-keys: ${{ runner.os }}-node-

      - uses: actions/setup-node@v4
        with:
          node-version: 24

      - run: npm ci          # clean install using lockfile
      - run: npm run lint
      - run: npm run build
      - run: npm test
```

```js local
// package.json — pre-commit hooks with lint-staged + husky
{
  "scripts": {
    "prepare": "husky"
  },
  "lint-staged": {
    "*.{js,jsx,ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{css,md}": "prettier --write"
  }
}
```

```sh
# .husky/pre-commit — runs lint-staged before every commit
npx lint-staged
```

| Tool / Keyword | Why it's used |
|---|---|
| `actions/cache` with `hashFiles('**/package-lock.json')` | Caches `node_modules` by lockfile hash — restores instantly if the lockfile didn't change, skipping `npm install` entirely. |
| `npm ci` | Installs exactly what's in the lockfile (no version resolution) — faster and reproducible compared to `npm install`. |
| **husky** | Manages Git hooks declaratively in `package.json` — runs scripts automatically at hook points (pre-commit, commit-msg, pre-push). |
| **lint-staged** | Runs linters/formatters only on *staged* (changed) files, not the entire codebase — keeps the pre-commit hook fast even in large repos. |
| `"prepare": "husky"` | npm lifecycle script that runs `husky` after `npm install` — automatically sets up Git hooks for new contributors cloning the repo. |

#### Settings and secrets

A build writes your settings **into** the files. In Vite everything that begins with `VITE_` lands in the JavaScript that every visitor can read. Addresses are fine there. Passwords and secret keys belong to the server or to the secrets of your CI, never into the bundle.

**→ Challenge: Spot: The Key in the Bundle**

---

### Custom Vite Plugins & Webpack Loaders

When the standard plugin ecosystem doesn't cover a use case — transforming a proprietary file format, injecting build-time analytics, generating type files — you write your own plugin.

```js local
// vite-plugin-inject-build-info.js — a custom Vite plugin
// Replaces the string __BUILD_DATE__ in your source with the actual build timestamp

export function injectBuildInfo() {
  const buildDate = new Date().toISOString()

  return {
    name: 'inject-build-info',          // plugin name (appears in error messages)
    enforce: 'pre',                      // run before other plugins transform the file

    transform(code, id) {
      // Only process JS/TS files
      if (!/\.[jt]sx?$/.test(id)) return null

      if (code.includes('__BUILD_DATE__')) {
        return {
          code: code.replaceAll('__BUILD_DATE__', JSON.stringify(buildDate)),
          map: null,  // no source map changes needed for simple string replacement
        }
      }
    },
  }
}
```

```js local
// vite.config.js — register the custom plugin
import { defineConfig } from 'vite'
import { injectBuildInfo } from './vite-plugin-inject-build-info'

export default defineConfig({
  plugins: [injectBuildInfo()],
})
```

```js local
// Usage in your app code
console.log('Built at:', __BUILD_DATE__)
// Becomes at build time:
// console.log('Built at:', "2025-07-15T17:00:00.000Z")
```

| Hook / Property | Why it's used |
|---|---|
| `name` | Required identifier — used in Vite's error output and plugin ordering logs. |
| `enforce: 'pre'` | Runs this plugin before Vite's built-in transforms (e.g., before TypeScript compilation) — `'post'` is the opposite. |
| `transform(code, id)` | Called for every file Vite processes — `id` is the file path, `code` is its source content. Return `null` to pass the file through unchanged. |
| Return `{ code, map }` | Replaces the file's code with the transformed version; `map` is an optional updated source map. |

**→ Challenge: Write a Build Plugin**

---

### Bundle Analysis

Before optimising, you need to **see** what's in your bundle. Bundle analyser tools generate an interactive treemap showing every package and its size.

```js local
// vite.config.js — bundle analysis with rollup-plugin-visualizer
import { defineConfig } from 'vite'
import { visualizer } from 'rollup-plugin-visualizer'

export default defineConfig({
  plugins: [
    visualizer({
      open: true,         // auto-open the report in the browser after build
      filename: 'dist/stats.html',
      gzipSize: true,     // show sizes after gzip compression
      brotliSize: true,   // show sizes after brotli compression
      template: 'treemap' // 'treemap' | 'sunburst' | 'network'
    }),
  ],
})
```

```sh
# Run the build — the visualizer generates dist/stats.html and opens it
npm run build
```

**What to look for in the report:**

| Red flag | Likely cause | Fix |
|---|---|---|
| A library appears twice | Two packages depend on different (incompatible) versions | Deduplicate via `npm dedupe` or `resolutions` in `package.json` |
| `moment.js` is 70KB+ | Imported the full library instead of tree-shaking | Replace with `date-fns` or `dayjs` (tree-shakeable) |
| A massive third-party chunk | Not code-split — loads even on pages that don't need it | Use `React.lazy()` / dynamic `import()` to split it |
| Entire `lodash` bundle present | Used `import _ from 'lodash'` instead of named imports | Change to `import { debounce } from 'lodash-es'` |

---

## Summary
Build tools (like Vite) give you a lightning-fast development experience while ensuring the code shipped to users is optimized, minified, and compatible with all browsers.

---

## Knowledge Check

1. What is the difference between Transpilation and Bundling?
2. Why is Vite significantly faster than Webpack during local development?
3. What is the purpose of Minification before deploying code to production?
4. What problem do Source Maps solve, and what's a tradeoff of shipping them to production?
5. Name one tool each for transpiling, bundling, and minifying.

### Think About It

Explain the modern frontend build pipeline.
Write a short paragraph describing the journey of a modern React component from the moment a developer types JSX to the moment the browser renders the final minified `.js` file to the user. Include the terms: Transpilation, Bundling, and Minification.

**Bonus:**
1. Your team's Webpack dev server takes 30+ seconds to start on a large codebase. Which tool from Chapter 6 would you evaluate to fix this, and why?
2. A teammate reports seeing scrambled variable names (`a`, `b`, `c`) in production error logs and can't tell which line failed. What should you enable to fix this?
3. You're publishing a small utility library (not an app). Which bundler from Chapter 6 is best suited, and why?