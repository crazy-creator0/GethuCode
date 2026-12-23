import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'java-shop-'));
const run = (bin, args) => execFileSync(bin, args, { cwd: dir, encoding: 'utf8', timeout: 30000, stdio: 'pipe' });
try {
  run('jar', ['xf', path.resolve('public/java/shop.zip'), 'Shop.java']);
  const file = path.join(dir, 'Shop.java');
  let src = fs.readFileSync(file, 'utf8').replace(/\r/g, '');
  assert.equal(src, fs.readFileSync('scripts/java/Shop.java', 'utf8').replace(/\r/g, ''));
  const lesson = fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8').replace(/\r/g, '').split('### Lab 20.10')[1].split('\n## Chapter ')[0];
  const blocks = [...lesson.matchAll(/^```java local\n([\s\S]*?)^```/gm)];
  assert.equal(blocks.length, 3);
  assert.throws(() => run('java', ['Shop.java', '1']), /AssertionError/);
  for (const [index, block] of blocks.entries()) {
    const step = String(index + 1);
    src = src.replace(new RegExp('return [0-9]+; // TODO ' + step), block[1]);
    fs.writeFileSync(file, src);
    const output = run('java', ['Shop.java', step]).trim();
    assert.equal(output, 'PASS step ' + step);
    console.log(output);
  }
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
