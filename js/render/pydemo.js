/**
 * Chapter demos for the Python track.
 *
 * Each demo is one small, real Python program that sums up the chapter. It runs in
 * Pyodide and plays in the step visualiser (pyviz.js), so the learner watches the
 * actual code run line by line: the arrow moves, variables change, output appears.
 */
import { tracePython } from '../engine/executor.js';
import { runJava } from '../engine/java/client.js';
import { JAVA_DEMOS } from './javademo.js';
import { pyVizDoc, pyVizLoadingDoc } from './pyviz.js';

/** Demos keyed by lesson id, then by the chapter token from "Chapter 4B — ..." ("4b"). */
export const PY_DEMOS = {
  'python-foundation': {
    1: {
      title: 'Kavi adds up a tea bill',
      watch: ['Each name gets a value in Memory', 'bill is worked out from the other two', 'When cups changes, bill must be worked out again'],
      code: [
        'tea_price = 12',
        'cups = 3',
        'bill = tea_price * cups',
        'print("Cups:", cups)',
        'print("Bill: Rs", bill)',
        'cups = cups + 1',
        'bill = tea_price * cups',
        'print("One more cup! New bill: Rs", bill)'
      ]
    },
    2: {
      title: 'Kavi checks every order',
      watch: ['The loop picks one order at a time', 'Only one branch of if / elif / else runs', 'total grows on every lap'],
      code: [
        'orders = [2, 5, 1]',
        'total = 0',
        'for cups in orders:',
        '    if cups >= 5:',
        '        print(cups, "cups: big order, free biscuit!")',
        '    elif cups == 1:',
        '        print(cups, "cup: quick sip")',
        '    else:',
        '        print(cups, "cups: normal order")',
        '    total = total + cups',
        'print("Cups sold today:", total)'
      ]
    },
    3: {
      title: 'Menu card + order list = bill',
      watch: ['menu is a dict: name goes in, price comes out', 'order is a list: it keeps repeats and order', 'set() keeps each item only once'],
      code: [
        'menu = {"tea": 12, "coffee": 15, "vada": 10}',
        'order = ["tea", "vada", "tea"]',
        'bill = 0',
        'for item in order:',
        '    bill = bill + menu[item]',
        'print("Bill: Rs", bill)',
        'print("Different items:", sorted(set(order)))'
      ]
    },
    4: {
      title: 'GST in one line, tokens on demand',
      watch: ['The comprehension builds the whole new list in one line', 'The generator pauses at yield', 'Each next() wakes it up for one more token'],
      code: [
        'prices = [12, 15, 10]',
        'with_tax = [p + 1 for p in prices]',
        'print(with_tax)',
        '',
        'def token_maker():',
        '    n = 1',
        '    while True:',
        '        yield n',
        '        n = n + 1',
        '',
        'tokens = token_maker()',
        'print("Token", next(tokens))',
        'print("Token", next(tokens))'
      ]
    },
    '4b': {
      title: 'Countdown till the tea is ready',
      watch: ['Every call gets its own box in Memory', 'n gets smaller each time', 'n == 0 is the stop sign, then the boxes close one by one'],
      code: [
        'def countdown(n):',
        '    if n == 0:',
        '        print("Tea ready!")',
        '        return',
        '    print(n)',
        '    countdown(n - 1)',
        '',
        'countdown(3)'
      ]
    },
    '4c': {
      title: 'Find a price fast with binary search',
      watch: ['The list must be sorted first', 'mid is always the middle of low..high', 'Each check throws away half of what is left'],
      code: [
        'prices = [5, 8, 10, 12, 15, 20, 25]',
        'target = 20',
        'low, high = 0, len(prices) - 1',
        'while low <= high:',
        '    mid = (low + high) // 2',
        '    print("Check position", mid, "->", prices[mid])',
        '    if prices[mid] == target:',
        '        print("Found", target, "at position", mid)',
        '        break',
        '    elif prices[mid] < target:',
        '        low = mid + 1',
        '    else:',
        '        high = mid - 1'
      ]
    }
  }
};

/** The demo for a lesson chapter, or null when that chapter has none. */
export function pyDemoFor(lessonId, chapterTitle) {
  const set = lessonId === 'java' ? JAVA_DEMOS : PY_DEMOS[lessonId];
  const m = String(chapterTitle || '').match(/Chapter\s+([0-9]+[a-z]?)/i);
  if (!set || !m) return null;
  return set[m[1].toLowerCase()] || null;
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

/** Opens the demo in a modal and plays it. */
export function showPythonDemo(demo) {
  if (!demo || document.querySelector('.pydemo-overlay')) return;
  const overlay = document.createElement('div');
  overlay.className = 'pydemo-overlay';
  overlay.innerHTML =
    '<div class="pydemo-modal" role="dialog" aria-modal="true" aria-label="' + esc(demo.title) + '">' +
    '<div class="pydemo-head"><span class="pydemo-tag">🎬 Watch it run</span>' +
    '<h3 class="pydemo-title">' + esc(demo.title) + '</h3>' +
    '<button class="pydemo-close" aria-label="Close">✕</button></div>' +
    '<ul class="pydemo-watch">' + demo.watch.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul>' +
    '<iframe class="pydemo-frame" sandbox="allow-scripts" title="Code demo"></iframe>' +
    '<p class="pydemo-foot">This is real ' + (demo.lang === 'java' ? 'Java' : 'Python') + '. Use ◀ ▶ to step, or drag the slider.</p>' +
    '</div>';
  document.body.appendChild(overlay);
  const frame = overlay.querySelector('.pydemo-frame');
  const close = function () { document.removeEventListener('keydown', onKey); overlay.remove(); };
  const onKey = function (e) { if (e.key === 'Escape') close(); };
  overlay.querySelector('.pydemo-close').onclick = close;
  overlay.addEventListener('click', function (e) { if (e.target === overlay) close(); });
  document.addEventListener('keydown', onKey);
  overlay.querySelector('.pydemo-close').focus();
  const code = demo.code.join('\n') + '\n';
  const play = function () {
    frame.style.height = '76px';
    frame.srcdoc = pyVizLoadingDoc({ lang: demo.lang });
    (demo.lang === 'java' ? runJava(code) : tracePython(code, [], 15000, [])).then(function (result) {
      if (!overlay.isConnected) return;
      frame.srcdoc = pyVizDoc(code, result, { autoplay: true, speed: 900, lang: demo.lang });
    });
  };
  frame.gcRetry = play;
  play();
}
