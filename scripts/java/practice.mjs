import { WHY } from './why.mjs';

// Each row of cases supplies the arguments for one invocation in the browser compiler.
function literal(x) {
  if (Array.isArray(x)) return 'new int[]{' + x.join(', ') + '}';
  if (x && x.java) return x.java;
  return JSON.stringify(x);
}

export const args = (...values) => ({ values });
export const raw = java => ({ java });
export const words = (...values) => raw('new String[]{' + values.map(literal).join(', ') + '}');

export function exercise(title, method, topic, prompt, body, cases, direction, explanation, options = {}) {
  const name = method.match(/(\w+)\(/)[1];
  if (!WHY[title]) throw new Error('No "why it matters" line for ' + title);
  const bug = options.fix && body.replace(...options.fix);
  const tests = cases.map(c => {
    if (c && c.call) return c;
    const values = c && Object.hasOwn(c, 'values') ? c.values : [c];
    const call = name + '(' + values.map(literal).join(', ') + ')';
    return [call, call.replace(/new \w+\[\]\{/g, '{')];
  });
  return {
    id: options.assessment ? 'mastery' : name.replace(/[A-Z]/g, c => '-' + c.toLowerCase()),
    title: (bug ? 'Spot the Bug: ' : '') + title,
    concepts: topic.split(', '), m: 'static ' + method, body, bug, tests,
    imp: ['java.util.*', 'java.util.function.*'], pre: options.pre,
    why: WHY[title],
    prompt: (bug ? 'Repair the supplied implementation. ' : '') + prompt, example: true,
    hints: options.assessment ? [] : [direction, explanation.split('. ')[0]+'.'],
    expl: explanation, assessment: options.assessment
  };
}

export function ladder(...rows) {
  const levels = { 8:'eeemmmhh', 6:'eemmhh', 4:'emmh' };
  const normal = rows.filter(r => !r.assessment).length;
  return rows.map((s,i) => ({...s, diff:s.assessment ? 'hard' : ({e:'easy',m:'medium',h:'hard'})[levels[normal][i]]}));
}
