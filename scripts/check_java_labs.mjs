// Compile the exact complete JDK labs printed in the reader. Framework fragments stay in their project.
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const md = fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8').replace(/\r/g, '');
const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'java-labs-'));
const run = (tool, ...args) => execFileSync(tool, args, { cwd: folder, encoding: 'utf8', timeout: 30000 });
try {
  const files = [];
  for (const [, name, code] of md.matchAll(/^```java local\n\/\/ (\w+\.java)\n([\s\S]*?)^```/gm)) {
    if (name === 'DeskClientLab.java') {
      assert.equal(fs.readFileSync('scripts/java/reservation/' + name, 'utf8').replace(/\r/g, ''), '// DeskClientLab.java\n' + code);
      continue;
    }
    if (!['MinuteQuota.java', 'Main.java'].includes(name) && !name.endsWith('Lab.java')) continue;
    assert(!files.includes(name), name);
    fs.writeFileSync(path.join(folder, name), code);
    files.push(name);
  }
  assert.deepEqual(files.slice().sort(), [
    'Main', 'MinuteQuota', 'DecimalLab', 'ColdLab', 'DispatchLab', 'RecoveryLab', 'TestBenchLab',
    'RetentionLab', 'ProfileLab', 'WorkerLab', 'PublishLab', 'RaceLab', 'PoolLab', 'QuoteLab',
    'ClockLab', 'ReceiptLab', 'FileLab', 'RulesLab', 'PartnerLab', 'IncidentLab'
  ].map(name => name + '.java').sort());
  fs.writeFileSync(path.join(folder, 'QuotaCheck.java'), `package office;
import java.time.*;
import java.util.concurrent.atomic.AtomicInteger;
import java.util.stream.IntStream;

public class QuotaCheck {
    static final class TestTime extends Clock {
        long now;
        public ZoneId getZone() { return ZoneOffset.UTC; }
        public Clock withZone(ZoneId zone) { return Clock.fixed(instant(), zone); }
        public Instant instant() { return Instant.ofEpochMilli(now); }
    }
    public static void main(String[] args) {
        var t = new TestTime();
        var q = new MinuteQuota(t, 1, 1);
        assert q.retryAfter("A") == 0;
        assert q.retryAfter("A") == 60;
        t.now = 59_001;
        assert q.retryAfter("A") == 1;
        assert q.retryAfter("B") == 1;
        assert q.size() == 1;
        t.now = 120_000;
        assert q.retryAfter("B") == 0 && q.size() == 1;
        t.now = 180_000;
        var hits = new AtomicInteger();
        IntStream.range(0, 50).parallel().forEach(i -> {
            if (q.retryAfter("one") == 0) hits.incrementAndGet();
        });
        assert hits.get() == 1;
    }
}`);
  const moduleFiles = [];
  for (const [, name, code] of md.matchAll(/^```java local\n\/\/ src\/((?:desk\/|ink\/)?[\w-]+\.java)\n([\s\S]*?)^```/gm)) {
    const file = path.join(folder, 'src', name);
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, code);
    moduleFiles.push(file);
  }
  assert.equal(moduleFiles.length, 4);
  run('javac', '--release', '21', '-d', 'out', ...moduleFiles);
  assert.equal(run('java', '--module-path', 'out', '-m', 'dispatch/desk.Boot').trim(), '[007]');
  console.log('PASS printer module');
  run('javac', '--release', '21', '-encoding', 'UTF-8', '-d', '.', ...files, 'QuotaCheck.java');
  run('java', '-ea', 'office.QuotaCheck');
  for (const file of files.filter(f => f !== 'MinuteQuota.java')) {
    const name = file.slice(0, -5);
    const output = run('java', '-ea', name);
    assert(output.trim(), name);
    if (name === 'Main') assert.match(run('javap', '-c', name), /iadd/);
    if (name === 'ColdLab') assert.match(output.replace(/\r/g, ''), /base instance\n0\ncold instance\nTN\n4/);
    if (name === 'DispatchLab') assert.equal(output.trim(), 'ticket 2 base 9');
    if (name === 'IncidentLab') assert.match(output.replace(/\r/g, ''), /0 1000 1000000\n[\s\S]*7 8000 15000000\naccepted=8000/);
    if (name === 'RaceLab') assert.equal(output.trim(), '1 vs 2');
    console.log('PASS', name);
  }
  console.log('PASS bounded minute quota');
} finally {
  fs.rmSync(folder, { recursive: true, force: true });
}
