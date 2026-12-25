/**
 * The learner's work is safe, and a mistake in their code never blocks the page.
 *
 *   npm run build && node tests/safety-browser.mjs [folder with a build] [part of a check's name]
 *
 * Every check uses the built site in a real browser and is written so that it fails when the problem is back.
 */
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';
import { Buffer } from 'node:buffer';
import { FRONTEND_CHALLENGES } from '../js/data/frontendChallenges.js';

const KEY = 'webdevMastery.v3';
const MINE = 'js-c2-greet';
const EDITOR = `#codeEditor_${MINE}`;
const TYPES = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', md: 'text/plain', svg: 'image/svg+xml', woff2: 'font/woff2' };

/** A small web server. `site.edit(path, body)` stands for a new release, close() for "no internet". */
export async function serve(dir, { gzip } = {}) {
  const edits = new Map();
  const server = createServer((req, res) => {
    const name = decodeURIComponent(new URL(req.url, 'http://x').pathname).replace(/\/$/, '/index.html');
    const file = path.join(dir, path.normalize(name));
    if (!edits.has(name) && !(existsSync(file) && statSync(file).isFile())) { res.writeHead(404).end(); return; }
    let body = readFileSync(file);
    if (edits.has(name)) body = edits.get(name)(body.toString());
    res.writeHead(200, { 'Content-Type': TYPES[name.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache', ...(gzip && { 'Content-Encoding': 'gzip' }) })
      .end(gzip ? gzipSync(body) : body);
  });
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  return {
    url: `http://127.0.0.1:${server.address().port}/app.html`,
    edit: (name, change) => edits.set(name, change),
    close: () => new Promise(resolve => { server.close(resolve); server.closeAllConnections(); })
  };
}

const saved = page => page.evaluate(key => JSON.parse(localStorage.getItem(key) || 'null'), KEY);
const passed = async page => Object.entries((await saved(page))?.progress || {}).filter(([, r]) => r?.pass).map(([id]) => id).sort();

async function openHome(page, url) {
  await page.goto(url);
  await page.waitForSelector('.rm-h1');
}
async function openTrack(page, url) {
  await openHome(page, url);
  await page.click('#mobileNavBtn');
  await page.evaluate(() => [...document.querySelectorAll('.tree-track')].find(n => n.getAttribute('aria-label')?.startsWith('JavaScript Core (')).click());
}
async function openExercise(page, url, id = MINE) {
  await openTrack(page, url);
  await page.click(`[data-cid="${id}"]`);
  await page.waitForSelector(`#codeEditor_${id}`);
}
async function openPlayground(page, url, js) {
  await openHome(page, url);
  await page.click('#playgroundBtn');
  await page.click('[data-tab=js]');
  // From a timer, so that a frozen page can't hold up the test itself.
  await page.evaluate(code => {
    const editor = document.getElementById('playgroundJs');
    editor.value = code;
    setTimeout(() => editor.dispatchEvent(new Event('input')), 30);
  }, js);
}
/** The page answers within three seconds at every moment of the next seconds. */
async function staysAlive(page) {
  for (let i = 0; i < 4; i++) {
    await new Promise(resolve => setTimeout(resolve, 600));
    const answer = await Promise.race([page.evaluate(() => true), new Promise(resolve => setTimeout(resolve, 3000, false))]);
    assert(answer, 'the page is frozen');
  }
}
async function solve(page, id) {
  await page.fill(`#codeEditor_${id}`, FRONTEND_CHALLENGES.find(c => c.id === id).solutionCode);
  await page.click(`#runBtn_${id}`);
  await page.waitForSelector('.all-pass', { timeout: 10000 });
}

const checks = {
  async 'two tabs keep the progress of both'({ context, page, url }) {
    const other = await context.newPage();
    await openExercise(page, url, 'js-c2-greet');
    await openExercise(other, url, 'js-c2-bill');
    await solve(page, 'js-c2-greet');
    await solve(other, 'js-c2-bill');
    assert.deepEqual(await passed(page), ['js-c2-bill', 'js-c2-greet']);
    await page.click('.bookmark-btn'); // the first tab saves again
    assert.deepEqual(await passed(other), ['js-c2-bill', 'js-c2-greet']);
    assert.deepEqual((await saved(other)).bookmarks, [MINE]);
  },

  async 'a damaged save is kept, reported and replaced by the last good copy'({ page, url }) {
    await openHome(page, url);
    const good = JSON.stringify({ version: 4, progress: { [MINE]: { pass: true, attempts: 2 } }, notes: { _global: 'my notes' } });
    await page.evaluate(([key, text]) => { localStorage.clear(); localStorage.setItem(key, text); }, [KEY, good]);
    await openHome(page, url);
    const damaged = good.slice(0, -9);
    await page.evaluate(([key, text]) => localStorage.setItem(key, text), [KEY, damaged]);
    await openHome(page, url);
    await page.click('#themeToggleBtn'); // any click that saves
    const texts = await page.evaluate(() => Object.values(localStorage));
    assert(texts.includes(damaged), 'the text of the damaged save is gone');
    assert.deepEqual(await passed(page), [MINE]);
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('.damaged-notice .primary')]);
    assert.equal(readFileSync(await download.path(), 'utf8'), damaged);
  },

  async 'old saves open with every passed exercise'({ page, url }) {
    for (const version of [undefined, 2, 3, 4]) {
      await openHome(page, url);
      await page.evaluate(([key, text]) => { localStorage.clear(); localStorage.setItem(key, text); },
        [KEY, JSON.stringify({ version, progress: { [MINE]: { pass: true }, 'html-c1-hello': { pass: true, attempts: 3 }, 'js-c2-bill': { attempts: 1 } }, bookmarks: ['x'] })]);
      await openHome(page, url);
      await page.click('#themeToggleBtn');
      assert.deepEqual(await passed(page), ['html-c1-hello', MINE].sort());
      assert.deepEqual((await saved(page)).bookmarks, ['x']);
    }
  },

  async 'code that was typed is there after a reload'({ page, url }) {
    const code = 'function greet(name) {\n  // half done';
    await openExercise(page, url);
    await page.fill(EDITOR, code);
    await page.reload(); // at once, before any timer
    await openExercise(page, url);
    assert.equal(await page.inputValue(EDITOR), code);
    await page.fill(EDITOR, code + ' more');
    await page.waitForFunction(([key, id]) => JSON.parse(localStorage.getItem(key)).testAnswers[id + '_code'].endsWith('more'), [KEY, MINE], { timeout: 4000 });
  },

  async 'notes are saved while typing, and "saved" is true'({ page, url }) {
    await openHome(page, url);
    await page.click('#mobileNavBtn');
    await page.locator('#notebookTextarea').pressSequentially('call Kavi');
    await page.waitForSelector('#noteSaved.show', { timeout: 4000 });
    assert.equal((await saved(page))?.notes?._global, 'call Kavi');
    await page.locator('#notebookTextarea').pressSequentially(' at 5');
    await page.reload();
    assert.equal((await saved(page)).notes._global, 'call Kavi at 5');
  },

  async 'a backup holds the review cards and the goal'({ page, url }) {
    await openHome(page, url);
    const cards = { 'python-c1-print': { level: 2, due: 1790000000000 } };
    await page.evaluate(([key, id, text]) => {
      localStorage.setItem(key, JSON.stringify({ version: 4, progress: { [id]: { pass: true } } }));
      localStorage.setItem('gethucode.recall.v1', text);
      localStorage.setItem('gethucode.goal', 'data');
    }, [KEY, MINE, JSON.stringify(cards)]);
    await openHome(page, url);
    await page.click('#mobileNavBtn');
    const [download] = await Promise.all([page.waitForEvent('download'), page.click('#exportProgressBtn')]);
    const file = await download.path();
    const restore = async files => {
      await page.evaluate(() => localStorage.clear());
      await openHome(page, url);
      await page.click('#mobileNavBtn');
      const [chooser] = await Promise.all([page.waitForEvent('filechooser'), page.click('#importProgressBtn')]);
      await chooser.setFiles(files);
      await page.waitForFunction(([key, id]) => JSON.parse(localStorage.getItem(key) || '{}').progress?.[id]?.pass, [KEY, MINE], { timeout: 5000 });
    };
    await restore(file);
    assert.deepEqual(await page.evaluate(() => [JSON.parse(localStorage.getItem('gethucode.recall.v1')), localStorage.getItem('gethucode.goal')]), [cards, 'data']);
    // A file from before this change has neither.
    await restore({ name: 'old.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify({ version: 3, progress: { [MINE]: { pass: true } } })) });
  },

  async 'an endless loop in the playground does not freeze the page'({ page, url }) {
    await openPlayground(page, url, 'while (true) {}');
    await staysAlive(page);
  },

  async 'an endless loop in an exercise does not freeze the page and fails the tests'({ page, url }) {
    await openExercise(page, url);
    await page.evaluate(id => {
      const editor = document.getElementById('codeEditor_' + id);
      editor.value = 'while (true) {}';
      setTimeout(() => editor.dispatchEvent(new Event('input')), 30);
    }, MINE);
    await staysAlive(page);
    await page.fill(EDITOR, 'function greet() { try { while (true) {} } catch (e) { return "Hello" } }');
    await page.evaluate(id => setTimeout(() => document.getElementById('runBtn_' + id).click(), 30), MINE);
    await staysAlive(page);
    await page.waitForFunction(([key, id]) => JSON.parse(localStorage.getItem(key) || '{}').progress?.[id]?.attempts, [KEY, MINE], { timeout: 15000 });
    assert.deepEqual(await passed(page), []);
  },

  async 'code in the playground cannot reach the progress or the page'({ page, url }) {
    await openPlayground(page, url, `document.body.innerHTML = '<p id="ran">ran</p>'; localStorage.setItem('${KEY}', 'wiped'); parent.document.title = 'changed';`);
    await page.frameLocator('#playgroundIframe').locator('#ran').waitFor();
    assert.notEqual(await page.evaluate(key => localStorage.getItem(key), KEY), 'wiped');
    assert.notEqual(await page.title(), 'changed');
  },

  async 'Enter on a button or a link does only what it says'({ page, url }) {
    await openExercise(page, url);
    await page.fill(EDITOR, 'function greet() { return 1 }');
    await page.focus('.bookmark-btn');
    await page.keyboard.press('Enter');
    await page.waitForTimeout(1500);
    const state = await saved(page);
    assert.deepEqual(state.bookmarks, [MINE]);
    assert.equal(state.progress[MINE]?.attempts || 0, 0, 'the answer was sent');
  },

  async 'the app and an unopened lesson work offline after one visit'({ page, url, site }) {
    await openHome(page, url);
    const stored = () => page.evaluate(async () => {
      for (const name of await caches.keys()) {
        if ((await (await caches.open(name)).keys()).some(r => r.url.endsWith('/lessons/html/tutorial.md'))) return true;
      }
      return false;
    });
    for (let i = 0; i < 30 && !await stored(); i++) await page.waitForTimeout(500); // the lesson below tells if it never came
    await site.close();
    await openHome(page, url);
    await page.click('#mobileNavBtn');
    await page.evaluate(() => [...document.querySelectorAll('.lesson-row')].find(n => n.getAttribute('aria-label')?.includes('HTML Fund')).click());
    await page.waitForSelector('.chapter-page', { timeout: 5000 });
  },

  async 'a new release removes the files of old ones'({ page, url, site }) {
    const release = async n => {
      site.edit('/sw.js', text => text.replace(/^(const BUILD = ).*$/m, `$1'release-${n}';`) + `\n// ${n}`);
      await page.evaluate(async () => {
        const registration = await navigator.serviceWorker.ready;
        const before = registration.active;
        await registration.update();
        for (let i = 0; i < 50 && (registration.active === before || registration.active.state !== 'activated'); i++) await new Promise(resolve => setTimeout(resolve, 100));
      });
    };
    await openHome(page, url);
    await page.evaluate(async () => {
      await navigator.serviceWorker.ready;
      await (await caches.open('gethucode-v3')).put('./assets/app-OLDOLDOLD.js', new Response('old'));
      await (await caches.open('other-site')).put('./x', new Response('not ours'));
    });
    for (const n of [1, 2, 3]) await release(n);
    const names = await page.evaluate(() => caches.keys());
    assert(!names.includes('gethucode-v3'), 'the old cache is still there');
    assert.deepEqual(names.filter(name => name.startsWith('gethucode-app-')), ['gethucode-app-release-2', 'gethucode-app-release-3']);
    assert(names.includes('other-site'), 'the cache of another site on the same address is gone');
  }
};

/** Runs all checks, four at a time. Returns the names of the failed ones. */
export async function verifySafety(browser, dir = 'dist', only = '') {
  const failed = [];
  const queue = Object.entries(checks).filter(([name]) => name.includes(only));
  await Promise.all([1, 2, 3, 4].map(async () => {
    for (let next = queue.shift(); next; next = queue.shift()) {
      const [name, check] = next;
      const site = await serve(dir);
      const context = await browser.newContext({ acceptDownloads: true, viewport: { width: 1366, height: 768 } });
      const page = await context.newPage();
      page.setDefaultTimeout(10000);
      page.on('dialog', dialog => dialog.accept().catch(() => {}));
      let timer;
      try {
        await Promise.race([check({ context, page, site, url: site.url }),
          new Promise((_, reject) => { timer = setTimeout(reject, 60000, new Error('no end after 60 seconds')); })]);
        console.log('✓ ' + name);
      } catch (e) {
        failed.push(name);
        console.log('✗ ' + name + '\n    ' + String(e.message).split('\n').slice(0, 4).join('\n    '));
      }
      clearTimeout(timer);
      await Promise.race([context.close().catch(() => {}), new Promise(resolve => setTimeout(resolve, 3000))]); // a frozen page never closes
      await site.close().catch(() => {});
    }
  }));
  return failed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { chromium } = await import('playwright');
  const browser = await chromium.launch();
  const failed = await verifySafety(browser, process.argv[2], process.argv[3]);
  console.log(failed.length ? `${failed.length} failed` : 'All checks passed');
  process.exit(failed.length ? 1 : 0); // not browser.close(): it would wait for a frozen page
}
