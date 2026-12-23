// Run with --build to package the same sources tested by the workshop.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const source = path.resolve('scripts/java/reservation');
const archive = path.resolve('public/java/reservation.zip');
const names = ['README.md', 'DeskClientLab.java', 'pom.xml', ...fs.readdirSync(path.join(source, 'src'), { recursive: true })
  .map(f => path.join('src', f)).filter(f => fs.statSync(path.join(source, f)).isFile())].sort();
if (process.argv.includes('--build')) {
  execFileSync('jar', ['--create', '--file', archive, '--no-manifest', '--date=2024-01-01T00:00:00Z', ...names], { cwd: source });
}
const entries = execFileSync('jar', ['tf', archive], { encoding: 'utf8' }).trim().split(/\r?\n/).sort();
assert.deepEqual(entries, names.map(name => name.split(path.sep).join('/')).sort());
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reservation-'));
try {
  execFileSync('jar', ['xf', archive], { cwd: dir });
  const read = (root, name) => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r/g, '');
  for (const file of names) assert.equal(read(dir, file), read(source, file), file);
  execFileSync('javac', ['--release', '21', 'DeskClientLab.java'], { cwd: dir });
  console.log('PASS workshop archive and HTTP client');
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
