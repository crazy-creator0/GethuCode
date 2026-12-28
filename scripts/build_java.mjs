/**
 * Builds the Java exercises: node scripts/build_java.mjs [ch3]
 * Specs live in scripts/java/chN.mjs. Expected values come from running each solution in the
 * same Java engine the browser uses. Stops if a starter already passes.
 */
import fs from 'node:fs';
import path from 'node:path';
import { nodeJava, gradeJava } from './java_engine.mjs';
import { LABS } from './java/labs.mjs';
import { labs } from './java/jvmLabs.mjs';
import { DEEP } from './java/deepLabs.mjs';

const only = process.argv.slice(2);
const root = 'languages/java/challenges';
const indent = (s, n) => s.split('\n').map(l => (l ? ' '.repeat(n) + l : l)).join('\n');

/** A full file around one method. */
export function program(spec, body) {
  if (spec.main) return `public class Main {\n    public static void main(String[] args) {\n${indent(body, 8)}\n    }\n}`;
  const imports = [].concat(spec.imp || []).map(i => `import ${i};\n`).join('');
  const pre = spec.pre ? `${indent(spec.pre, 4)}\n\n` : '';
  return `${imports}${imports ? '\n' : ''}public class Main {\n${pre}    ${spec.m} {\n${indent(body, 8)}\n    }\n}`;
}

const java = await nodeJava();
let made = 0;
for (const file of fs.readdirSync('scripts/java').filter(f => /^ch\d+[bc]?\.mjs$/.test(f)).sort((a, b) => parseInt(a.slice(2), 10) - parseInt(b.slice(2), 10))) {
  const ch = file.slice(2, -4);
  if (only.length && !only.includes(`ch${ch}`)) continue;
  const specs = (await import(`./java/${file}`)).default.concat(LABS[ch] || [], labs[ch] || [], DEEP[ch] || []);
  const dir = path.join(root, `ch${ch.replace(/^\d+/, n => n.padStart(2, '0'))}`);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [i, s] of specs.entries()) {
    const blank = '// Write your code here';
    const starterCode = s.starter || program(s, s.bug || blank);
    const solutionCode = s.solution || program(s, s.body || s.sol);
    const tests = s.tests.map(t => (Array.isArray(t) ? { call: t[0], d: t[1] } : { ...t })).map(({ d, ...t }) => ({ ...t, description: d }));
    // Run once without expectations to learn the answers, once more to confirm them.
    const printed = tests.map(t => t.run !== undefined || t.stdin !== undefined || t.stdout !== undefined);
    const probe = await gradeJava(java, solutionCode, tests.map((t, k) => ({ ...t, ...(printed[k] ? { stdout: '\u0000' } : { expected: '\u0000' }) })));
    if (probe.errors.length) throw new Error(`${file} ${s.id}: ${JSON.stringify(probe.errors)}`);
    const testCases = tests.map((t, k) => {
      const { actual } = probe.results[k];
      if (t.stdout !== undefined && t.stdout !== actual) throw new Error(`${file} ${s.id}: printed ${actual}`);
      if (/^throws /.test(actual) && !t.throws) throw new Error(`${file} ${s.id}: ${t.description} ${actual} ${JSON.stringify(probe.results[k].error)}`);
      return printed[k] ? { ...t, stdout: actual } : { ...t, expected: actual };
    });
    if (s.example) s.prompt += '\n\nExample: `' + (tests[0].setup ? tests[0].setup + ' ' : '') + tests[0].call + '` returns `' + testCases[0].expected + '`.';
    const start = await gradeJava(java, starterCode, testCases);
    if (s.bug && start.errors.length) throw new Error(s.id + JSON.stringify(start.errors));
    if (!start.errors.length && start.results.every(r => r.pass)) throw new Error(`${file} ${s.id}: the starter passes`);
    // The typical mistakes of labs.mjs must all fail.
    for (const { from, to, code } of s.mistakes || []) {
      const bad = await gradeJava(java, code, testCases);
      if (bad.errors.length) console.log(`${s.id}: ${JSON.stringify(to)} does not compile: ${bad.errors[0].message}`);
      else if (bad.results.every(r => r.pass)) throw new Error(`${file} ${s.id}: the tests accept ${JSON.stringify(to)} instead of ${from}`);
    }
    const json = {
      id: `java-c${ch}-${s.id}`, track: 'java', type: 'code', difficulty: s.diff, concepts: s.concepts, title: s.title,
      whyMatters: s.why, prompt: s.prompt, functionSignature: s.m || 'public static void main(String[] args)',
      ...(s.assessment ? { assessment: true, level: 'mastery' } : {}),
      starterCode, testCases, solutionCode, hints: s.hints, explanation: s.expl
    };
    fs.writeFileSync(path.join(dir, `${String(i + 1).padStart(2, '0')}-${s.id}.json`), `${JSON.stringify(json, null, 2)}\n`);
    made++;
  }
  console.log(file, specs.length);
}
// The page shows these numbers before it loads any exercise.
const metaFile = 'languages/java/meta.json';
const meta = JSON.parse(fs.readFileSync(metaFile, 'utf8'));
const chapters = [...fs.readFileSync('languages/java/lesson/tutorial.md', 'utf8').matchAll(/^## Chapter (\w+) /gm)];
const written = fs.readdirSync(root, { recursive: true }).filter(f => f.endsWith('.json'))
  .map(f => JSON.parse(fs.readFileSync(path.join(root, f), 'utf8')));
meta.lessonChapters = chapters.filter(m => /^\d+$/.test(m[1])).length;
meta.readerEntries = chapters.length;
meta.challengeCount = written.length;
meta.codingExercises = written.filter(c => c.type === 'code').length;
meta.knowledgeChecks = written.filter(c => c.type === 'mcq').length;
fs.writeFileSync(metaFile, `${JSON.stringify(meta, null, 2)}\n`);
console.log(made, 'exercises written');
process.exit(0);
