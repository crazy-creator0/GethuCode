/**
 * How much a learner downloads before the first page shows, and how long that takes.
 *
 *   npm run build && node scripts/measure.mjs [folder with a build]
 *
 * Compare the numbers of two builds on the same computer. The times are the middle one of five cold starts,
 * with a processor four times slower (a cheap phone) and a 4G line (9 Mbit/s, 170 ms).
 */
import { readFileSync, readdirSync } from 'node:fs';
import { gzipSync } from 'node:zlib';
import { Buffer } from 'node:buffer';
import path from 'node:path';
import process from 'node:process';
import { chromium } from 'playwright';
import { serve } from '../tests/safety-browser.mjs';

const dir = process.argv[2] || 'dist';
const kb = bytes => Math.round(bytes / 1024) + ' KB';
const page1 = readFileSync(path.join(dir, 'app.html'), 'utf8');
const files = ['app.html', ...[...page1.matchAll(/(?:src|href)="\.\/(assets\/[^"]+\.(?:js|css))"/g)].map(m => m[1])];
const row = (name, bytes) => console.log(name.padEnd(34), kb(bytes.length).padStart(9), kb(gzipSync(bytes).length).padStart(9));
console.log('file'.padEnd(34), 'size'.padStart(9), 'gzip'.padStart(9));
for (const file of files) row(file, readFileSync(path.join(dir, file)));
row('all of assets/', Buffer.concat(readdirSync(path.join(dir, 'assets')).map(f => readFileSync(path.join(dir, 'assets', f)))));

const site = await serve(dir, { gzip: true });
const browser = await chromium.launch();
const times = [];
for (let i = 0; i < 5; i++) {
  const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 170, downloadThroughput: 9e6 / 8, uploadThroughput: 9e6 / 8 });
  const start = Date.now();
  await page.goto(site.url, { waitUntil: 'commit' });
  await page.waitForSelector('.rm-h1');
  times.push(Date.now() - start);
  await context.close();
}
console.log(`\nfirst page after ${times.sort((a, b) => a - b)[2]} ms (${times.join(', ')})`);
await browser.close();
await site.close();
