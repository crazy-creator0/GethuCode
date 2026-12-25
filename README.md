# GethuCode

**Code with gethu. Skills AI can't replace.**

An interactive, browser-based path from your first line of HTML to full-stack and Python, with lessons you can edit live and challenges that are graded automatically.

## What's inside

- **Interactive lessons:** HTML, CSS, JavaScript, TypeScript, React, Vue, Angular, Node.js, SQL, testing, DevOps, security and more. Code blocks are editable and render live.
- **Auto-graded challenges:** multiple choice, spot-the-bug, fix-the-code, and write-the-function tasks.
  - JavaScript and CSS run in a sandboxed iframe.
  - Python runs as real Python in the browser through [Pyodide](https://pyodide.org).
- **Python track:** Foundations through NumPy and Pandas. It's open from day one, so data-science learners don't have to finish the web track first.
- **Works offline:** after the first visit, the app and all lessons open without internet. The TypeScript checker and languages such as Go or Kotlin follow once you have used them online. Python and SQL need internet. Progress is stored in your browser and can be exported or imported as JSON.

## Run it locally

```bash
npm ci
npm run dev      # http://localhost:5173
```

| Command | What it does |
|---|---|
| `npm test` | Unit tests (Vitest) |
| `npm run lint` | ESLint |
| `npm run build` | Production build in `dist/` (includes lesson Markdown and the service worker) |
| `npm run preview` | Serve the production build locally |

## Deploy

Pushing to `main` runs `.github/workflows/ci.yml`: lint, then tests, then build, then deploy to **GitHub Pages**.
Turn it on once in the repo under **Settings → Pages → Source: GitHub Actions**.

A `Dockerfile` (nginx) is also included if you want to host it yourself. It leaves out the engines for Go, C#, Ruby, Kotlin,
Swift and Rust, because CI builds them with their own tools (`scripts/build_*_runtime.mjs`). Build them into `public/` first if you need these tracks.

## Project layout

```
index.html, app.html   landing page and app shell
js/engine/             grading (executor.js), progress, lab progress (labs.js), recommended order
js/render/             UI: lessons (reader.js), challenges, sidebar
js/data/               tracks, lesson list, built-in challenges, challengeHealth.js
                       catalog.js holds a small entry per exercise; exerciseFiles.js puts the rest into one file per track
lessons/               web lessons (Markdown)
languages/<lang>/      language lessons and challenge JSON
tests/                 Vitest tests
```

## Content status

- `COMING_SOON` in `js/data/constants.js` hides a language until real lessons exist. It is empty now.
- `js/data/solo.js` and `soloTasks.js` hold "Code Without Help": debugging and building tasks with one version each in ten languages (Python, JavaScript, Java and PHP in `soloTasks.js`, the others in `js/data/solo/`). `node --stack-size=60000 scripts/check_solo.mjs go rust …` runs them. A debugging task is a broken program plus a list of fixes, and `tests/solo.test.js` checks that no single bug may stay.
- Go runs on the page with the real compiler (`js/engine/go/`). `node scripts/build_go_runtime.mjs` builds its files into `public/go-runtime/` and needs the Go version in `js/engine/go/version.js`. The workflow does it for the live site. Without these files a local copy loads them from there. After a change to the lessons or exercises run `node scripts/check_go.mjs`.
- C# runs on the page with the real compiler, ASP.NET Core, Entity Framework and xUnit (`js/engine/csharp/`, `scripts/csharp/`). `node scripts/build_csharp_runtime.mjs` builds its files into `public/csharp-runtime/` and needs the .NET 10 SDK. After a change in `scripts/csharp/` raise the number in `js/engine/csharp/version.js`. After a change to the lessons or exercises run `node scripts/check_csharp.mjs`.
- Ruby runs on the page with the official WebAssembly build, Sinatra, Minitest and SQLite (`js/engine/ruby/`). `node scripts/build_ruby_runtime.mjs` gets its files from npm and RubyGems and puts them into `public/ruby-runtime/`. After a change of a version raise the last number in `js/engine/ruby/version.js`. After a change to the lessons or exercises run `node scripts/check_ruby.mjs`, which compares everything with an installed Ruby 3.4.
- Kotlin runs on the page with the real compiler for WebAssembly (`js/engine/kotlin/`). `node scripts/build_kotlin_runtime.mjs` gets it from npm and puts it into `public/kotlin-runtime/`. Coroutines, flows, `kotlin.test` and a few Java classes are small versions of our own (`coroutines.js`, `shims.js`). After a change of the version raise the last number in `js/engine/kotlin/version.js`. After a change to the lessons or exercises run `node scripts/check_kotlin.mjs` with Node 24, which compares everything with an installed Kotlin 2.5.
- Swift runs on the page with the real compiler, linker and Foundation for WebAssembly (`js/engine/swift/`). `node --stack-size=60000 scripts/build_swift_runtime.mjs` gets them from npm and puts them into `public/swift-runtime/` (Node 24). `import Testing` is a small version of our own (`harness.js`). After a change of the version raise the last number in `js/engine/swift/version.js`. After a change to the lessons or exercises run `node --stack-size=60000 scripts/check_swift.mjs`, which compares everything with an installed Swift 6.4.
- Rust runs on the page with the real compiler for WebAssembly (`js/engine/rust/`). `node scripts/build_rust_runtime.mjs` gets it and puts it into `public/rust-runtime/`. Only the standard library is there, threads run one after the other (`harness.js`). After a change of the files raise the last number in `js/engine/rust/version.js`. After a change to the lessons or exercises run `node --stack-size=60000 scripts/check_rust.mjs`, which compares everything with an installed Rust.
- `js/engine/drill.js` picks "Today's drill" for the roadmap page.
- `js/data/challengeHealth.js` lists challenges whose official solution fails its own tests. To bring one back, fix its JSON so the solution passes, then remove its id from that list.

## License

| Part | License |
|---|---|
| Source code | [Apache 2.0](LICENSE) |
| Lessons and challenges (`lessons/`, `languages/`, built-in challenge data) | [CC BY-NC-SA 4.0](LICENSE-CONTENT): free to learn from and share with credit, not for resale |

The GethuCode name is not covered by either license. See [NOTICE](NOTICE).
