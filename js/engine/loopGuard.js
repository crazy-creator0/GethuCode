/**
 * Stops endless loops in the learner's JavaScript.
 *
 * On many phones the preview frame shares one thread with the page, so `while (true) {}` freezes the whole
 * app and no timer can fire. The guard puts a small check at the start of every loop body. It counts how long
 * loops run without giving the browser a turn: normal loops never notice it, and loops that wait (await,
 * timers) get a new start each turn. Line numbers stay the same. Graders read __loopStopped, because the
 * learner's code may catch the error.
 */
import { parse } from 'acorn';

const LOOPS = { ForStatement: 1, ForInStatement: 1, ForOfStatement: 1, WhileStatement: 1, DoWhileStatement: 1 };
export const LOOP_MESSAGE = 'Stopped: a loop ran too long. Does it ever end?';

/** Defines __loop() once per page. It must stay on one line and must not use anything outside itself. */
export function loopPrelude(limitMs = 1000) {
  return 'var __loop=globalThis.__loop||(globalThis.__loop=(function(){var now=performance.now.bind(performance),turn=0,n=0,limit=' + limitMs + ';' +
    'var t=setInterval(function(){turn=0},50);if(t&&t.unref)t.unref();' +
    // After the first stop the others get less time, so ten endless loops do not add up.
    'return function(){if(++n%50)return;if(!turn){turn=now();return}if(now()-turn<limit)return;turn=0;limit=Math.min(limit,200);globalThis.__loopStopped=true;throw new Error(' + JSON.stringify(LOOP_MESSAGE) + ')}})());';
}

function parseCode(code) {
  const options = { ecmaVersion: 'latest', allowAwaitOutsideFunction: true, allowReturnOutsideFunction: true, allowHashBang: true };
  for (const sourceType of ['script', 'module']) {
    try { return parse(code, { ...options, sourceType }); } catch { /* try the next one */ }
  }
  return null;
}

/** The code with a check in every loop. Code with a syntax error comes back unchanged, because it never runs. */
export function guardLoops(code, { limitMs, prelude = true } = {}) {
  if (!/\b(for|while|do)\b/.test(code)) return code;
  const tree = parseCode(code);
  if (!tree) return code;
  const inserts = [];
  const visit = node => {
    if (Array.isArray(node)) { node.forEach(visit); return; }
    if (!node || typeof node.type !== 'string') return;
    if (LOOPS[node.type]) {
      const { start, end, type } = node.body;
      if (type === 'BlockStatement') inserts.push([start + 1, '__loop();']);
      else inserts.push([start, '{__loop();'], [end, '}']);
    }
    for (const key in node) if (key !== 'type') visit(node[key]);
  };
  visit(tree);
  if (!inserts.length) return code;
  if (prelude) {
    const first = tree.body.find(s => !s.directive); // "use strict" has to stay first
    inserts.push([first ? first.start : 0, loopPrelude(limitMs)]);
  }
  // From the end, so earlier positions stay right.
  return inserts.sort((a, b) => b[0] - a[0]).reduce((out, [at, text]) => out.slice(0, at) + text + out.slice(at), code);
}

/** The same for every inline script of an HTML page. */
export function guardHtml(html, options) {
  return String(html).replace(/(<script\b(?![^>]*\bsrc\s*=)[^>]*>)([\s\S]*?)(<\/script\s*>)/gi,
    (all, open, code, close) => open + guardLoops(code, options) + close);
}
