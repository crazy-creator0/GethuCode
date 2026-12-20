import { pythonLessonOrder } from './pythonLessonOrder.js';
import { defineConfig } from 'vite';
import fs from 'node:fs';
import path from 'node:path';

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
      const extras = ['sw.js', 'vendor/react-runtime.js', 'languages/python/lesson/animlab_designs.html', 'lessons/img/tea.svg', 'lessons/img/kadai.svg'];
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
      console.log('[copy-runtime-files] copied ' + copied + ' of ' + files.length + ' runtime files (lessons, sw.js, animlab)');
      const filesToExclude = fs.readdirSync('dist', { recursive: true }).filter(file =>
        /(^|[\\/])(__tests__|tests?)([\\/]|$)|\.map$|\.(test|spec)\.[cm]?[jt]sx?$/i.test(file));
      if (filesToExclude.length) this.error(`Unexpected release files: ${filesToExclude.join(', ')}`);
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [copyLessons(), pythonLessonOrder()],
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
