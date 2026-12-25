/**
 * Python, Java and PHP load from the real jsDelivr, pass the fingerprint check and run. A changed file is refused.
 *
 *   npm run dev -- --port 4173 & node tests/engines-browser.mjs [address]
 */
import assert from 'node:assert/strict';
import process from 'node:process';
import { chromium } from 'playwright';

const origin = process.argv[2] || 'http://127.0.0.1:4173';
const browser = await chromium.launch();

const run = page => page.evaluate(async () => {
  const [{ tracePython }, { runJava }, { runPhpCode }] = await Promise.all([import('/js/engine/executor.js'), import('/js/engine/java/client.js'), import('/js/engine/php/client.js')]);
  const [python, java, php] = await Promise.all([
    tracePython('print(6 * 7)', []),
    runJava('public class Main { public static void main(String[] a) { System.out.println(6 * 7); } }', ''),
    runPhpCode('<?php echo 6 * 7;', '', {})
  ]);
  return { python: python.error || python.output, java: java.error || java.output, php: php.fail ? php.msg : php.out };
});

const page = await browser.newPage();
await page.goto(origin + '/app.html');
const good = await run(page);
for (const name of ['python', 'java', 'php']) assert.equal(String(good[name]).trim(), '42', name + ' ' + JSON.stringify(good[name]));
console.log('✓ Python, Java and PHP load and run');

const changed = await browser.newPage();
await changed.context().route(/pyodide\.mjs|compiler\.wasm-runtime\.js|PhpWeb\.mjs/, async route => {
  const response = await route.fetch();
  await route.fulfill({ response, body: '/* changed */' + await response.text() });
});
await changed.goto(origin + '/app.html');
const refused = await run(changed);
for (const name of ['python', 'java', 'php']) assert.notEqual(String(refused[name]).trim(), '42', name + ' ran a changed file');
console.log('✓ a changed engine file is refused');
await browser.close();
