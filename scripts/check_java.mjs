/**
 * Checks the Java track with the real engine: node scripts/check_java.mjs [part/parts]
 * - every solution passes its own tests, and no starter does
 * - every runnable lesson block and chapter demo compiles and runs
 *   (a block with "fails on purpose" must fail; ```java local blocks are skipped)
 */
import fs from 'node:fs';
import path from 'node:path';
import { nodeJava, gradeJava, traceJava } from './java_engine.mjs';
import { AI_WORK } from '../js/data/aiWork.js';
import { SOLO } from '../js/data/solo.js';
import { JAVA_DEMOS } from '../js/render/javademo.js';

const [part, parts] = (process.argv[2] || '1/1').split('/').map(Number);
const jobs = [];
const java = await nodeJava();

const root = 'languages/java/challenges';
const exercises = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.json')).sort()
  .map(rel => JSON.parse(fs.readFileSync(path.join(root, rel), 'utf8')))
  .concat([...AI_WORK, ...SOLO].filter(c => c.language === 'java'));
for (const c of exercises) {
  if (c.type !== 'code') continue;
  jobs.push(async () => {
    const good = await gradeJava(java, c.solutionCode, c.testCases);
    if (good.errors.length) return `${c.id}: the solution does not compile: ${good.errors[0].message}`;
    const failed = good.results.filter(r => !r.pass);
    if (failed.length) return `${c.id}: the solution gives ${failed[0].actual} instead of ${failed[0].expected}`;
    const start = await gradeJava(java, c.starterCode, c.testCases);
    if (!start.errors.length && start.results.every(r => r.pass)) return `${c.id}: the starter already passes`;
    return '';
  });
}

const run = (where, code) => async () => {
  const stdin = [...code.matchAll(/^\/\/ input: ?(.*)$/gm)].map(m => `${m[1]}\n`).join('');
  const r = await traceJava(java, code, stdin);
  const why = r.errors ? r.errors[0].message : r.error ? `${r.error.type}: ${r.error.msg}` : '';
  if (/fails on purpose/.test(code)) return why ? '' : `${where}: should fail, but runs`;
  return why ? `${where}: ${why}` : '';
};
const lesson = 'languages/java/lesson/tutorial.md';
const md = fs.readFileSync(lesson, 'utf8').replace(/\r\n/g, '\n');
for (const m of md.matchAll(/^```java\n([\s\S]*?)^```/gm)) {
  jobs.push(run(`${lesson}:${md.slice(0, m.index).split('\n').length}`, m[1]));
}
for (const [chapter, demo] of Object.entries(JAVA_DEMOS)) jobs.push(run(`demo of Chapter ${chapter}`, demo.code.join('\n')));

const mine = jobs.filter((_, i) => i % parts === part - 1);
const problems = [];
for (const job of mine) {
  const problem = await job();
  if (problem) problems.push(problem);
}
problems.forEach(p => console.log(`FAIL ${p}`));
console.log(`${mine.length} Java checks, ${problems.length} failed`);
process.exit(problems.length ? 1 : 0);
