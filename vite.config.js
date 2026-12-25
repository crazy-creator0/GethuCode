import { lessonOrder } from './lessonOrder.js';
import { exerciseFiles } from './exerciseFiles.js';
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';

const hash = text => createHash('sha256').update(text).digest('hex').slice(0, 12);

/**
 * Tells the service worker which files belong to this release, so that one visit is enough to work offline
 * and the files of old releases can go. The TypeScript checker (8 MB) is left out: it is stored on first use.
 */
function fillServiceWorker(lessonFiles) {
  const assets = fs.readdirSync('dist/assets').filter(f => !/^(tsworker|lib\.)/.test(f)).map(f => './assets/' + f);
  const pages = ['./index.html', './app.html'];
  const lessons = Object.fromEntries(lessonFiles.map(f => ['./' + f, hash(fs.readFileSync(path.join('dist', f)))]));
  const build = hash(pages.map(f => fs.readFileSync(path.join('dist', f), 'utf8')).join() + assets.join());
  let code = fs.readFileSync('sw.js', 'utf8');
  for (const [name, value] of Object.entries({ BUILD: build, APP_FILES: ['./', ...pages, ...assets], LESSON_FILES: lessons })) {
    const line = new RegExp(`^const ${name} = .*$`, 'm');
    if (!line.test(code)) throw new Error('sw.js has no line for ' + name);
    code = code.replace(line, () => `const ${name} = ${JSON.stringify(value)};`);
  }
  fs.writeFileSync('dist/sw.js', code);
}

/** The first page stays light: every script that app.html loads at once, compressed. Exercises and big pages come later. */
const MAX_START_KB = 200;
function checkStartSize() {
  const scripts = [...fs.readFileSync('dist/app.html', 'utf8').matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.js)"/g)].map(m => m[1]);
  const kb = Math.round(scripts.reduce((sum, f) => sum + gzipSync(fs.readFileSync(path.join('dist', f))).length, 0) / 1024);
  console.log('[start-size] ' + kb + ' KB of JavaScript before the first page');
  if (kb > MAX_START_KB) throw new Error('The first page loads ' + kb + ' KB of JavaScript, more than ' + MAX_START_KB + ' KB. Import big parts with import() when they are needed (js/render/pages.js).');
}

/**
 * Lessons are Markdown files fetched at runtime (see js/data/lessons.js), so Vite
 * never bundles them. Copy every file lessons.js points to into dist/, otherwise
 * the production site (GitHub Pages, Docker) shows "Failed to load lesson".
 */
function copyLessons() {
  return {
    name: 'copy-runtime-files',
    apply: 'build',
    closeBundle() {
      const src = fs.readFileSync(path.resolve('js/data/lessons.js'), 'utf8');
      const lessonFiles = [...src.matchAll(/path:\s*'([^']+\.md)'/g)].map(m => m[1]);
      // Other files the app loads at runtime by URL (not via import).
      const extras = ['vendor/react-runtime.js', 'languages/python/lesson/animlab_designs.html', 'lessons/img/tea.svg', 'lessons/img/kadai.svg'];
      const files = [...new Set([...lessonFiles, ...extras])];
      let copied = 0;
      for (const rel of files) {
        const from = path.resolve(rel);
        if (!fs.existsSync(from)) {
          this.warn('runtime file missing: ' + rel);
          continue;
        }
        const to = path.resolve('dist', rel);
        fs.mkdirSync(path.dirname(to), { recursive: true });
        fs.copyFileSync(from, to);
        copied++;
      }
      console.log('[copy-runtime-files] copied ' + copied + ' of ' + files.length + ' runtime files (lessons, animlab)');
      fillServiceWorker(files.filter(f => fs.existsSync(path.join('dist', f))));
      checkStartSize();
      const filesToExclude = fs.readdirSync('dist', { recursive: true }).filter(file =>
        /(^|[\\/])(__tests__|tests?)([\\/]|$)|\.map$|\.(test|spec)\.[cm]?[jt]sx?$/i.test(file));
      if (filesToExclude.length) this.error(`Unexpected release files: ${filesToExclude.join(', ')}`);
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [copyLessons(), lessonOrder(), exerciseFiles()],
  // The TypeScript checker worker loads lib files on demand, which needs ES module workers.
  worker: { format: 'es' },
  build: {
    outDir: 'dist',
    sourcemap: false,
    minify: 'esbuild',
    target: 'es2020',
    cssCodeSplit: true,
    chunkSizeWarningLimit: 300,
    rollupOptions: {
      input: {
        main: './index.html',
        app: './app.html'
      }
    }
  },
  server: {
    port: 5173,
    open: !process.env.CI && !process.env.NO_OPEN,
    headers: {
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'Referrer-Policy': 'strict-origin-when-cross-origin',
    },
  },
});
