/**
 * Frontend at Work: state, build tools, tests, speed, a project and the final check.
 * Lesson: lessons/frontend-pro/tutorial.md. Ids are pro-c<chapter>-<topic>, in the order of the links in the lesson.
 * tests/frontend-pro.test.js runs the solutions and a list of typical mistakes.
 */
import { T, txt, notTxt, click, type, submit, wait, focused, has, none, count, val, attr, uses, FINAL, PROJECT } from './reactHelpers.js';

const base = (kind, id, difficulty, concepts, title, whyMatters, prompt) =>
  ({ id: 'pro-' + id, track: 'frontend-pro', type: kind, difficulty, concepts, title, whyMatters, prompt });
/** The runner calls the code of a test as a normal function, so a test with await gets its own async one. */
const wrap = code => (/\bawait\b/.test(code) ? `return (async () => { ${code} })()` : code);
/** JavaScript: tests are [description, code that returns a value, expected value]. */
const C = (id, difficulty, concepts, title, why, prompt, signature, starterCode, solutionCode, tests, hints, explanation, extra) =>
  ({ ...base('code', id, difficulty, concepts, title, why, prompt), functionSignature: signature, starterCode, solutionCode,
    testCases: tests.map(([description, code, expected]) => ({ description, runCode: wrap(code), expected })), hints, explanation, ...extra });
const R = (id, difficulty, concepts, title, why, prompt, starterCode, solutionCode, testCases, hints, explanation, extra) =>
  ({ ...base('react-code', id, difficulty, concepts, title, why, prompt), lang: 'JSX', starterCode, solutionCode, testCases, hints, explanation, ...extra });
/** Multiple choice. The first option is the right one. */
const M = (id, difficulty, concepts, title, why, prompt, code, options, hints, explanation, extra) =>
  ({ ...base('mcq', 'kc-' + id, difficulty, concepts, title, why, prompt), code, options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation, ...extra });
/** Find the wrong line. answerLine counts from 0. */
const S = (id, difficulty, concepts, title, why, prompt, code, answerLine, hints, explanation, extra) =>
  ({ ...base('spot', 'kc-' + id, difficulty, concepts, title, why, prompt), code, answerLine, hints, explanation, ...extra });

export const FRONTEND_PRO = [
  // ---------- Chapter 1: Where Should State Live? ----------
  M('c1-kinds', 'easy', ['state', 'server state'], 'Predict: Whose Data Is It?',
    'Teams lose weeks because they treat borrowed data like their own.',
    'The list of today\'s orders comes from the server. Three phones in the shop change it. What is it in your app?',
    ['const [orders, setOrders] = useState([]);', 'useEffect(() => { loadOrders().then(setOrders); }, []);'],
    ['A copy that can be old. It belongs to the server', 'Local state of this component', 'Shared state that your app owns, so every component may change it directly', 'Something for the address bar'],
    ['Who else can change it while your page is open?'],
    'The server owns the orders. Your page has a photo of them. A photo gets old, so you must decide when to take a new one. Chapter 3 is about that.'),
  S('c1-lies', 'medium', ['derived state', 'bugs'], 'Spot: The Total That Lies',
    'Saved results that somebody must remember to update are among the most common bugs in React code.',
    'Sometimes the total is wrong after an item was removed. Which line is the cause: the state that should not exist?',
    ['function Cart() {', '  const [items, setItems] = useState([]);', '  const [total, setTotal] = useState(0);', '  function add(item) {', '    setItems([...items, item]);', '    setTotal(total + item.price);', '  }', '  function remove(id) {', '    setItems(items.filter(i => i.id !== id));', '  }', '  return <Bill items={items} total={total} onAdd={add} onRemove={remove} />;', '}'], 2,
    ['Can you calculate one of the two states from the other one?'],
    'The total can be calculated from the items at any time: `const total = items.reduce((sum, i) => sum + i.price, 0)`. Then nobody can forget to update it.'),
  C('c1-read', 'medium', ['URL state', 'validation'], 'Read the Filters From the Address',
    'When filters live in the address, a customer can share the link and the Back button works.',
    'Write `readFilters(search)`. It gets the text after the page name, like `?q=tea&page=2&sort=price`, and returns `{ q, page, sort }`.\n\n- `q` is the text without spaces at both ends. Missing: `""`\n- `page` is a whole number from 1. Missing or nonsense: `1`\n- `sort` is `"name"` or `"price"`. Missing or anything else: `"name"`\n\nAnybody can type anything into an address, so trust nothing.',
    'function readFilters(search)',
    'function readFilters(search) {\n  const params = new URLSearchParams(search);\n  return { q: params.get("q"), page: params.get("page"), sort: params.get("sort") };\n}',
    `function readFilters(search) {
  const params = new URLSearchParams(search);
  const page = Number(params.get("page"));
  const sort = params.get("sort");
  return {
    q: (params.get("q") ?? "").trim(),
    page: Number.isInteger(page) && page >= 1 ? page : 1,
    sort: ["name", "price"].includes(sort) ? sort : "name"
  };
}`,
    [['a full address', 'return readFilters("?q=ginger+tea&page=2&sort=price")', { q: 'ginger tea', page: 2, sort: 'price' }],
      ['an empty address', 'return readFilters("")', { q: '', page: 1, sort: 'name' }],
      ['nonsense in page', 'return ["0", "-3", "1.5", "abc", ""].map(p => readFilters("?page=" + p).page)', [1, 1, 1, 1, 1]],
      ['an unknown sort', 'return readFilters("?sort=toString").sort', 'name'],
      ['spaces around the text', 'return readFilters("?q=%20%20tea%20").q', 'tea']],
    ['`params.get()` gives text or `null`, never a number.', '`Number(null)` is 0 and `Number("abc")` is NaN. One check catches both: a whole number from 1.', 'Keep a list of the allowed words for `sort`.'],
    'The address is input from outside, like a form. After this function, the rest of the app can trust the three values.'),
  C('c1-write', 'medium', ['URL state'], 'Write the Filters Into the Address',
    'Short addresses are easy to share, and two equal pages should have one address.',
    'Now the other way: `toSearch(filters)` returns the text for the address. Leave out everything that is the default (`q: ""`, `page: 1`, `sort: "name"`). If nothing is left, return `""`.\n\nThe order is always `q`, `page`, `sort`.',
    'function toSearch(filters)',
    'function toSearch({ q, page, sort }) {\n  return "?q=" + q + "&page=" + page + "&sort=" + sort;\n}',
    `function toSearch({ q, page, sort }) {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page !== 1) params.set("page", page);
  if (sort !== "name") params.set("sort", sort);
  const text = params.toString();
  return text ? "?" + text : "";
}`,
    [['everything set', 'return toSearch({ q: "tea", page: 2, sort: "price" })', '?q=tea&page=2&sort=price'],
      ['only defaults', 'return toSearch({ q: "", page: 1, sort: "name" })', ''],
      ['only the page', 'return toSearch({ q: "", page: 3, sort: "name" })', '?page=3'],
      ['special letters survive', 'return new URLSearchParams(toSearch({ q: "tea & 100% milk", page: 1, sort: "name" })).get("q")', 'tea & 100% milk']],
    ['A customer can type `&` or `%`. Glueing texts together breaks the address then.', '`URLSearchParams` writes special letters correctly for you.'],
    '`URLSearchParams` works in both directions. Together with `readFilters`, the address is now the one place where the filters live.'),

  // ---------- Chapter 2: One Store for the App ----------
  C('c2-store', 'medium', ['store', 'subscribe', 'immutability'], 'Write Your Own Store',
    'Zustand and Redux look big, but the heart of both is these 15 lines.',
    'Write `createStore(initial)`. It returns an object with three functions:\n\n- `get()` returns the state\n- `set(change)` merges an object into the state. It also takes a function: `set(old => ({ cups: old.cups + 1 }))`\n- `subscribe(listener)` calls `listener()` after each change and returns a function that stops it\n\nEach `set` makes a **new** state object. When no value really changes, nobody is called and the object stays the same.',
    'function createStore(initial)',
    'function createStore(initial) {\n  let state = initial;\n  return {\n    get: () => state,\n    set(change) {\n      Object.assign(state, change);\n    },\n    subscribe(listener) {\n    }\n  };\n}',
    `function createStore(initial) {
  let state = initial;
  const listeners = new Set();
  return {
    get: () => state,
    set(change) {
      const part = typeof change === "function" ? change(state) : change;
      if (Object.keys(part).every(key => Object.is(part[key], state[key]))) return;
      state = { ...state, ...part };
      [...listeners].forEach(listener => listener());
    },
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    }
  };
}`,
    [['set merges', 'const s = createStore({ cups: 1, name: "Ravi" }); s.set({ cups: 2 }); return s.get()', { cups: 2, name: 'Ravi' }],
      ['set takes a function', 'const s = createStore({ cups: 1 }); s.set(o => ({ cups: o.cups + 1 })); s.set(o => ({ cups: o.cups + 1 })); return s.get().cups', 3],
      ['the old object stays as it was', 'const s = createStore({ cups: 1 }), old = s.get(); s.set({ cups: 2 }); return [old.cups, old !== s.get()]', [1, true]],
      ['listeners hear a change until they stop', 'const s = createStore({ cups: 1 }); let a = 0, b = 0; const stop = s.subscribe(() => a++); s.subscribe(() => b++); s.set({ cups: 2 }); stop(); s.set({ cups: 3 }); return [a, b]', [1, 2]],
      ['no real change, no call', 'const s = createStore({ cups: 1 }), old = s.get(); let calls = 0; s.subscribe(() => calls++); s.set({ cups: 1 }); return [calls, old === s.get()]', [0, true]],
      ['a listener may stop itself', 'const s = createStore({ n: 0 }); const seen = []; const stop = s.subscribe(() => { seen.push("a"); stop(); }); s.subscribe(() => seen.push("b")); s.set({ n: 1 }); s.set({ n: 2 }); return seen', ['a', 'b', 'b']]],
    ['Keep the listeners in a `Set`. `subscribe` returns a function that deletes the listener.', 'Never change the old object: `state = { ...state, ...part }`.', 'Compare each new value with the old one before you do anything.'],
    'A new object for each change is what makes React fast here: "is it the same object?" is one quick question, however big the state is.'),
  R('c2-usestore', 'medium', ['useSyncExternalStore', 'selectors', 're-renders'], 'Connect React to the Store',
    'A selector is the reason why a store can hold everything and still not re-render everything.',
    'Write `useStore(selector)`. A component that calls `useStore(s => s.cups)` gets the cups, and renders again **only** when the cups change. Use `useSyncExternalStore`.\n\nThe number in brackets counts how often each part was rendered.',
    `const store = (() => {
  let state = { cups: 1, note: "" };
  const listeners = new Set();
  return {
    get: () => state,
    set: part => { state = { ...state, ...part }; listeners.forEach(l => l()); },
    subscribe: l => { listeners.add(l); return () => listeners.delete(l); }
  };
})();

function useStore(selector) {
  return selector(store.get());
}

const renders = { Cups: 0, Note: 0 };

function Cups() {
  renders.Cups++;
  const cups = useStore(s => s.cups);
  return <p>
    <button id="add" onClick={() => store.set({ cups: cups + 1 })}>Add</button>
    <b id="cups">{cups}</b> cups <i id="cups-renders">({renders.Cups})</i>
  </p>;
}

function Note() {
  renders.Note++;
  const note = useStore(s => s.note);
  return <p>
    <input id="note" aria-label="Note" value={note} onChange={e => store.set({ note: e.target.value })} />
    <span id="shown">{note}</span> <i id="note-renders">({renders.Note})</i>
  </p>;
}

function App() {
  return <div><Cups /><Note /></div>;
}
`,
    `const store = (() => {
  let state = { cups: 1, note: "" };
  const listeners = new Set();
  return {
    get: () => state,
    set: part => { state = { ...state, ...part }; listeners.forEach(l => l()); },
    subscribe: l => { listeners.add(l); return () => listeners.delete(l); }
  };
})();

function useStore(selector) {
  return useSyncExternalStore(store.subscribe, () => selector(store.get()));
}

const renders = { Cups: 0, Note: 0 };

function Cups() {
  renders.Cups++;
  const cups = useStore(s => s.cups);
  return <p>
    <button id="add" onClick={() => store.set({ cups: cups + 1 })}>Add</button>
    <b id="cups">{cups}</b> cups <i id="cups-renders">({renders.Cups})</i>
  </p>;
}

function Note() {
  renders.Note++;
  const note = useStore(s => s.note);
  return <p>
    <input id="note" aria-label="Note" value={note} onChange={e => store.set({ note: e.target.value })} />
    <span id="shown">{note}</span> <i id="note-renders">({renders.Note})</i>
  </p>;
}

function App() {
  return <div><Cups /><Note /></div>;
}
`,
    [T('The button changes the cups on the page', txt('#cups', '1'), click('#add'), click('#add'), txt('#cups', '3')),
      T('The note was not rendered again for that', txt('#note-renders', '(1)')),
      T('Typing changes the note, and not the cups', type('#note', 'less sugar'), txt('#shown', 'less sugar'), txt('#cups-renders', '(3)'))],
    ['`useSyncExternalStore(subscribe, getSnapshot)`: how to listen, and what to read.', 'The snapshot is not the whole state. It is what the selector picks from it.'],
    'After each change React asks every component for its snapshot and compares it with the last one. `Note` gives the same text again, so it is left alone.'),
  M('c2-newobject', 'hard', ['selectors', 'immutability'], 'Predict: The Selector That Never Rests',
    'This mistake ends in the error "Maximum update depth exceeded", and the message does not name the line.',
    'What happens with this selector?',
    ['const open = useStore(s => s.orders.filter(o => o.open));'],
    ['`filter` makes a new array each time, so the snapshot is never the same and React renders again and again', 'It works, but only for the first change', 'It works: React compares the two arrays item by item, and they have the same content after each change', 'It never updates'],
    ['`[] === []` is `false`.'],
    'A selector must give the same thing back when nothing changed. Select `s.orders` and filter in the component, with `useMemo` if the list is long. Zustand has `useShallow` for lists.'),
  C('c2-saved', 'hard', ['persistence', 'versions', 'validation'], 'Open an Old Saved Cart',
    'Customers come back after months, with data that an old version of your app has saved.',
    'The cart is saved in the browser as text. Version 1 looked like `{"items":["tea","tea","vada"]}`. Version 2 looks like `{"v":2,"lines":{"tea":2,"vada":1}}`.\n\nWrite `openCart(text)`. It returns the lines, like `{ tea: 2, vada: 1 }`:\n\n- version 2: the lines\n- version 1: count the items\n- `null`, broken text, or a version that you do not know: `{}`',
    'function openCart(text)',
    'function openCart(text) {\n  return JSON.parse(text).lines;\n}',
    `function openCart(text) {
  let saved;
  try {
    saved = JSON.parse(text);
  } catch {
    return {};
  }
  if (saved?.v === 2 && saved.lines && typeof saved.lines === "object") return saved.lines;
  if (saved?.v === undefined && Array.isArray(saved?.items)) {
    const lines = {};
    for (const name of saved.items) lines[name] = (lines[name] ?? 0) + 1;
    return lines;
  }
  return {};
}`,
    [['version 2', 'return openCart(\'{"v":2,"lines":{"tea":2}}\')', { tea: 2 }],
      ['version 1 is counted', 'return openCart(\'{"items":["tea","vada","tea"]}\')', { tea: 2, vada: 1 }],
      ['nothing saved yet', 'return openCart(null)', {}],
      ['half of a text', 'return openCart(\'{"v":2,"lin\')', {}],
      ['a version from the future', 'return openCart(\'{"v":3,"lines":[["tea",2]]}\')', {}],
      ['JSON, but not a cart', 'return [openCart("5"), openCart("[]"), openCart(\'{"v":2}\')]', [{}, {}, {}]]],
    ['`JSON.parse(null)` gives `null`. Then `null.lines` is an error.', 'Put only `JSON.parse` into the `try`. Everything else you can check with `if`.', 'Ask for the version first. No version means version 1.'],
    'A version number costs six letters. Without it, you have to guess later what an old customer has saved.'),

  // ---------- Chapter 3: Data From the Server ----------
  C('c3-cache', 'hard', ['cache', 'promises', 'stale time'], 'One Request for Everybody',
    'Three parts of a page ask for the same menu. The server should hear the question once.',
    'Write `createCache({ load, staleMs, now })` with one function `get(key)`:\n\n- It calls `load(key)`, which returns a promise, and returns the answer\n- Asked again **while** it is loading: no second `load`\n- Asked again within `staleMs` after the answer came: no second `load`\n- When `load` fails, everybody who waits gets the error, but the next `get` tries again\n\n`now()` gives the time in milliseconds. Use it, not `Date.now()`.',
    'function createCache({ load, staleMs, now })',
    'function createCache({ load, staleMs, now }) {\n  const saved = {};\n  return {\n    async get(key) {\n      if (!saved[key]) saved[key] = await load(key);\n      return saved[key];\n    }\n  };\n}',
    `function createCache({ load, staleMs, now }) {
  const entries = new Map();
  return {
    get(key) {
      const old = entries.get(key);
      if (old && (old.time === null || now() - old.time < staleMs)) return old.promise;
      const entry = { time: null, promise: load(key) };
      entries.set(key, entry);
      entry.promise.then(
        () => { entry.time = now(); },
        () => { if (entries.get(key) === entry) entries.delete(key); }
      );
      return entry.promise;
    }
  };
}`,
    [['three questions at once, one request', 'let n = 0; const c = createCache({ load: async k => { n++; return k + "!" }, staleMs: 100, now: () => 0 }); const all = await Promise.all([c.get("menu"), c.get("menu"), c.get("menu")]); return [all, n]', [['menu!', 'menu!', 'menu!'], 1]],
      ['a slow answer is not asked for twice', 'let n = 0, t = 7000; const c = createCache({ load: async () => ++n, staleMs: 100, now: () => t }); const first = c.get("m"); t += 5000; await Promise.all([first, c.get("m")]); return n', 1],
      ['each key has its own answer', 'const c = createCache({ load: async k => k + "!", staleMs: 100, now: () => 0 }); return [await c.get("a"), await c.get("b"), await c.get("a")]', ['a!', 'b!', 'a!']],
      ['fresh for staleMs, then again', 'let n = 0, t = 0; const c = createCache({ load: async () => ++n, staleMs: 100, now: () => t }); const r = [await c.get("m")]; t = 99; r.push(await c.get("m")); t = 100; r.push(await c.get("m")); return r', [1, 1, 2]],
      ['the time counts from the answer', 'let n = 0, t = 0; const c = createCache({ load: async () => { t += 500; return ++n }, staleMs: 100, now: () => t }); await c.get("m"); t += 50; return await c.get("m")', 1],
      ['an answer can be 0 or null', 'let n = 0; const c = createCache({ load: async () => { n++; return null }, staleMs: 100, now: () => 0 }); await c.get("m"); await c.get("m"); return n', 1],
      ['an error is not kept', 'let n = 0; const c = createCache({ load: async () => { if (++n === 1) throw new Error("offline"); return "tea" }, staleMs: 100, now: () => 0 }); const first = await Promise.all([1, 2].map(() => c.get("m").catch(e => e.message))); return [first, await c.get("m"), n]', [['offline', 'offline'], 'tea', 2]]],
    ['Save the **promise**, not the answer. Then a second question can wait for the same promise.', 'Save the time only when the answer is there. No time yet means "still loading".', 'In the error case, remove the entry.'],
    'This is the heart of TanStack Query: a key, a promise and a time. All the comfort around it is built on these three.'),
  C('c3-swr', 'hard', ['stale-while-revalidate', 'callbacks'], 'Old First, Then Fresh',
    'A page that shows yesterday\'s list at once feels faster than one that shows a spinner.',
    'Write `createFeed(load)`. It returns a function `watch(key, show)`:\n\n1. If there is a saved answer for the key, it calls `show(answer, true)` **at once**. `true` means "this may be old"\n2. It always calls `load(key)`, saves the new answer and calls `show(answer, false)`\n3. `watch` returns a function `stop`. After `stop()`, `show` is never called again, but the new answer is still saved',
    'function createFeed(load)',
    'function createFeed(load) {\n  return function watch(key, show) {\n    load(key).then(answer => show(answer, false));\n    return () => {};\n  };\n}',
    `function createFeed(load) {
  const saved = new Map();
  return function watch(key, show) {
    let stopped = false;
    if (saved.has(key)) show(saved.get(key), true);
    load(key).then(answer => {
      saved.set(key, answer);
      if (!stopped) show(answer, false);
    });
    return () => { stopped = true; };
  };
}`,
    [['the first time: only the fresh answer', 'const watch = createFeed(async k => k + "1"); const seen = []; watch("menu", (a, old) => seen.push([a, old])); const atOnce = seen.length; await new Promise(r => setTimeout(r, 5)); return [atOnce, seen]', [0, [['menu1', false]]]],
      ['the second time: old at once, then fresh', 'let n = 0; const watch = createFeed(async () => ++n); watch("m", () => {}); await new Promise(r => setTimeout(r, 5)); const seen = []; watch("m", (a, old) => seen.push([a, old])); const atOnce = seen.length; await new Promise(r => setTimeout(r, 5)); return [atOnce, seen]', [1, [[1, true], [2, false]]]],
      ['another key has nothing saved', 'const watch = createFeed(async k => k); watch("a", () => {}); await new Promise(r => setTimeout(r, 5)); let calls = 0; watch("b", () => calls++); return calls', 0],
      ['stop: no more calls, but the answer is saved', 'const watch = createFeed(async () => 0); let calls = 0; const stop = watch("m", () => calls++); stop(); await new Promise(r => setTimeout(r, 5)); const seen = []; watch("m", a => seen.push(a)); return [calls, [...seen]]', [0, [0]]]],
    ['A `Map` for the saved answers, outside of `watch`.', 'An answer can be `0`. Ask `saved.has(key)`, not `if (saved.get(key))`.', 'A variable `stopped` in each call of `watch`.'],
    'The name of this pattern is stale-while-revalidate. The `stop` function is what a React effect returns, so that a closed page gets no more news.'),
  R('c3-like', 'hard', ['optimistic update', 'rollback'], 'Change It Now, Repair It Later',
    'WhatsApp shows your message before the server knows about it. That is why it feels fast.',
    'A click on the star should change it **at once**. When `save` fails, the star goes back, and the text `Not saved. Try again.` appears in the element with `role="alert"`. While one save is running, another click does nothing.\n\nThe third save in this shop fails.',
    `let calls = 0;
const save = star => new Promise((done, fail) =>
  setTimeout(() => (++calls === 3 ? fail(new Error("offline")) : done()), 60));

function App() {
  const [star, setStar] = useState(false);

  async function toggle() {
    await save(!star);
    setStar(!star);
  }

  return <div>
    <button id="star" aria-pressed={star} onClick={toggle}>{star ? "★" : "☆"} Masala tea</button>
    <p role="alert"></p>
  </div>;
}
`,
    `let calls = 0;
const save = star => new Promise((done, fail) =>
  setTimeout(() => (++calls === 3 ? fail(new Error("offline")) : done()), 60));

function App() {
  const [star, setStar] = useState(false);
  const [error, setError] = useState("");
  const saving = useRef(false);

  async function toggle() {
    if (saving.current) return;
    saving.current = true;
    const before = star;
    setStar(!before);
    setError("");
    try {
      await save(!before);
    } catch {
      setStar(before);
      setError("Not saved. Try again.");
    }
    saving.current = false;
  }

  return <div>
    <button id="star" aria-pressed={star} onClick={toggle}>{star ? "★" : "☆"} Masala tea</button>
    <p role="alert">{error}</p>
  </div>;
}
`,
    [T('The star changes at once', click('#star'), txt('#star', '★')),
      T('A second click while saving does nothing', click('#star'), wait(120), txt('#star', '★')),
      T('It can be taken away again', click('#star'), txt('#star', '☆'), wait(120), txt('#star', '☆')),
      T('When saving fails, it goes back and says so', click('#star'), txt('#star', '★'), wait(120), txt('#star', '☆'), txt('[role=alert]', 'Not saved. Try again.')),
      T('The next click clears the message', click('#star'), notTxt('[role=alert]', 'Not saved'), wait(120), txt('#star', '★'))],
    ['Remember the value from before. Then set the new one, and only then save.', 'In `catch`: set the old value back.', 'For "is it saving?" use a ref. State would only be new in the next render.'],
    'The three steps are always the same: remember, change, repair. React 19 has `useOptimistic` for it, and TanStack Query has `onMutate` and `onError`.'),
  M('c3-key', 'medium', ['query keys', 'cache'], 'Predict: The Page That Never Changes',
    'This is the most common mistake with TanStack Query.',
    'The customer goes from page 1 to page 2, but still sees page 1. Why?',
    ['const { data } = useQuery({', "  queryKey: ['products'],", '  queryFn: () => loadProducts(page)', '});'],
    ['The key has no `page`, so page 2 finds the saved answer of page 1', '`queryFn` must be an async function', '`data` must be copied into `useState` first, or it never changes', 'TanStack Query can only load one page'],
    ['What does the cache use to find an answer?'],
    'Everything that changes the answer belongs into the key: `[\'products\', page]`. Think of the key as the label on the box.'),

  // ---------- Chapter 4: Flows Without Impossible States ----------
  M('c4-booleans', 'easy', ['state machine'], 'Predict: How Many Combinations?',
    'Each impossible combination is a screen that nobody has designed.',
    'A payment page has these three states. How many combinations are possible in the code, and how many make sense?',
    ['const [loading, setLoading] = useState(false);', 'const [error, setError] = useState(false);', 'const [paid, setPaid] = useState(false);'],
    ['8 are possible, 4 make sense: waiting for a click, loading, error, paid', '3 are possible, 3 make sense', '6 are possible: two for each of the three names, and all of them make sense', '8 are possible, all make sense'],
    ['Each boolean doubles the number.'],
    '2 × 2 × 2 = 8. "Loading and paid" or "error and paid" make no sense, but the code allows them. One state with four names allows exactly four.'),
  C('c4-machine', 'medium', ['state machine', 'data driven'], 'A Machine Is a Table',
    'A table shows the whole flow on one screen. Nested `if`s hide it.',
    'Write `next(state, event)` for a payment:\n\n| In this state | this event | leads to |\n|---|---|---|\n| `cart` | `PAY` | `paying` |\n| `paying` | `DONE` | `paid` |\n| `paying` | `FAIL` | `failed` |\n| `failed` | `PAY` | `paying` |\n| `failed` | `BACK` | `cart` |\n\nAn event that has no place in the current state changes nothing: return the state as it is.',
    'function next(state, event)',
    'function next(state, event) {\n  if (event === "PAY") return "paying";\n  if (event === "DONE") return "paid";\n  if (event === "FAIL") return "failed";\n  return "cart";\n}',
    `function next(state, event) {
  const moves = {
    cart: { PAY: "paying" },
    paying: { DONE: "paid", FAIL: "failed" },
    failed: { PAY: "paying", BACK: "cart" },
    paid: {}
  };
  const from = moves[state];
  return Object.hasOwn(from, event) ? from[event] : state;
}`,
    [['the good way', 'return ["PAY", "DONE"].reduce(next, "cart")', 'paid'],
      ['fail, then try again', 'return ["PAY", "FAIL", "PAY", "DONE"].reduce(next, "cart")', 'paid'],
      ['paying twice changes nothing', 'return ["PAY", "PAY", "PAY"].reduce(next, "cart")', 'paying'],
      ['paid is the end', 'return ["PAY", "FAIL", "BACK", "DONE"].map(e => next("paid", e))', ['paid', 'paid', 'paid', 'paid']],
      ['every other pair stays', 'return ["cart:DONE", "cart:FAIL", "cart:BACK", "paying:BACK", "failed:DONE", "failed:FAIL"].map(p => next(...p.split(":")))', ['cart', 'cart', 'cart', 'paying', 'failed', 'failed']],
      ['a strange event changes nothing', 'return next("cart", "toString")', 'cart']],
    ['An object of objects: first the state, then the event.', 'No entry? Then return `state`.', 'Every object has a hidden `toString`. `Object.hasOwn` ignores it.'],
    'The late answer "DONE" can no longer turn an empty cart into a paid one. No `if` has to remember that. It is simply not in the table.'),
  R('c4-pay', 'hard', ['useReducer', 'state machine', 'double click'], 'The Pay Button',
    'A customer who pays twice calls you. A customer who sees nothing happen clicks twice.',
    'Build the payment with `useReducer` and the table. What the page shows:\n\n| State | Text of `#pay` | Button works? | `#status` |\n|---|---|---|---|\n| `cart` | `Pay ₹60` | yes | empty |\n| `paying` | `Paying…` | no | empty |\n| `failed` | `Try again` | yes | `The bank said no` |\n| `paid` | no button | | `Thank you!` |\n\nThe first payment in this shop fails, the second one works. `#asked` counts how often the bank was asked.',
    `let asked = 0;
const askBank = () => new Promise((done, fail) => {
  asked++;
  setTimeout(() => (asked === 1 ? fail(new Error("no")) : done()), 60);
});

const moves = {
  cart: { PAY: "paying" },
  paying: { DONE: "paid", FAIL: "failed" },
  failed: { PAY: "paying" },
  paid: {}
};

function App() {
  // your code
  return <div>
    <button id="pay">Pay ₹60</button>
    <p id="status"></p>
    <small id="asked">{asked}</small>
  </div>;
}
`,
    `let asked = 0;
const askBank = () => new Promise((done, fail) => {
  asked++;
  setTimeout(() => (asked === 1 ? fail(new Error("no")) : done()), 60);
});

const moves = {
  cart: { PAY: "paying" },
  paying: { DONE: "paid", FAIL: "failed" },
  failed: { PAY: "paying" },
  paid: {}
};
const labels = { cart: "Pay ₹60", paying: "Paying…", failed: "Try again" };
const messages = { failed: "The bank said no", paid: "Thank you!" };

function App() {
  const [state, send] = useReducer((s, event) => moves[s][event] ?? s, "cart");

  async function pay() {
    if (state === "paying") return;
    send("PAY");
    try {
      await askBank();
      send("DONE");
    } catch {
      send("FAIL");
    }
  }

  return <div>
    {state !== "paid" && <button id="pay" disabled={state === "paying"} onClick={pay}>{labels[state]}</button>}
    <p id="status">{messages[state]}</p>
    <small id="asked">{asked}</small>
  </div>;
}
`,
    [T('At the start', txt('#pay', 'Pay ₹60'), notTxt('#status', 'Thank you')),
      T('While paying, the button is off', click('#pay'), txt('#pay', 'Paying…'), has('#pay:disabled')),
      T('Another click asks the bank only once', click('#pay'), wait(120), txt('#asked', '1')),
      T('It failed: say it, and offer to try again', txt('#status', 'The bank said no'), txt('#pay', 'Try again'), none('#pay:disabled')),
      T('The second try works', click('#pay'), notTxt('#status', 'The bank said no'), wait(120), txt('#status', 'Thank you!'), none('#pay'))],
    ['The reducer is one line: look into the table, or stay.', 'Everything that the page shows depends on the one state. Two small objects for the texts are enough.', '`send("PAY")` first, then wait for the bank.'],
    'There is no `setLoading(false)` that somebody can forget. The state has one name, and the page follows it.'),

  // ---------- Chapter 5: From Your Files to the Browser ----------
  C('c5-order', 'medium', ['module graph', 'recursion'], 'Follow the Imports',
    'Every build tool starts like this: one file, then everything it imports.',
    'Write `loadOrder(files, entry)`. `files` tells for each file what it imports:\n\n```js\n{ "main.js": ["cart.js", "money.js"], "cart.js": ["money.js"], "money.js": [], "old.js": [] }\n```\n\nReturn the files in the order in which they run: a file runs **after** everything it imports, in the order of its imports, and only once. Files that nobody needs are not in the list.\n\nTwo files may import each other. Then do not run in circles.',
    'function loadOrder(files, entry)',
    'function loadOrder(files, entry) {\n  return Object.keys(files);\n}',
    `function loadOrder(files, entry) {
  const order = [];
  const seen = new Set();
  function visit(name) {
    if (seen.has(name)) return;
    seen.add(name);
    files[name].forEach(visit);
    order.push(name);
  }
  visit(entry);
  return order;
}`,
    [['imports first', 'return loadOrder({ "main.js": ["cart.js", "money.js"], "cart.js": ["money.js"], "money.js": [], "old.js": [] }, "main.js")', ['money.js', 'cart.js', 'main.js']],
      ['a single file', 'return loadOrder({ a: [], b: [] }, "a")', ['a']],
      ['the order of the imports counts', 'return loadOrder({ main: ["b", "a"], a: [], b: [] }, "main")', ['b', 'a', 'main']],
      ['a circle', 'return loadOrder({ main: ["a"], a: ["b"], b: ["a"] }, "main")', ['b', 'a', 'main']]],
    ['A function that calls itself for each import.', 'When do you put the file into the list: before or after its imports?', 'Remember a file as seen **before** you visit its imports. That stops the circle.'],
    'This walk is called depth-first search. You know it from the DSA chapter. Here it earns its money.'),
  C('c5-bundle', 'hard', ['bundler', 'functions as text'], 'Write a Tiny Bundler',
    'After this exercise, the output of a real build tool is no longer a mystery.',
    'Write `bundle(files, entry)`. It returns **one text** of JavaScript. When this text runs, its value is what the entry file exports.\n\nThe code of each file uses two names: `need("cart.js")` gives the exports of another file, and `exports` is the object for its own.\n\n```js\n{ "money.js": "exports.rupees = n => \'₹\' + n;",\n  "main.js": "const { rupees } = need(\'money.js\'); exports.text = rupees(60);" }\n```\n\nEach file runs at most once, and only when somebody needs it. Two files may use the same variable names.',
    'function bundle(files, entry)',
    'function bundle(files, entry) {\n  return Object.values(files).join("\\n");\n}',
    `function bundle(files, entry) {
  const boxes = Object.entries(files)
    .map(([name, code]) => JSON.stringify(name) + ": function (need, exports) {\\n" + code + "\\n}")
    .join(",\\n");
  return \`(function () {
  const boxes = {\${boxes}};
  const done = {};
  function need(name) {
    if (!done[name]) {
      done[name] = {};
      boxes[name](need, done[name]);
    }
    return done[name];
  }
  return need(\${JSON.stringify(entry)});
})()\`;
}`,
    [['two files', 'return (0, eval)(bundle({ "money.js": "exports.rupees = n => \'₹\' + n;", "main.js": "const { rupees } = need(\'money.js\'); exports.text = rupees(60);" }, "main.js")).text', '₹60'],
      ['the order in the object does not matter', 'return (0, eval)(bundle({ "main.js": "exports.x = need(\'a.js\').x + 1;", "a.js": "exports.x = 1;" }, "main.js")).x', 2],
      ['same names in two files', 'return (0, eval)(bundle({ a: "const x = 1; exports.x = x;", b: "const x = need(\'a\').x + 1; exports.x = x;" }, "b")).x', 2],
      ['each file runs once', 'globalThis.runs = 0; (0, eval)(bundle({ log: "globalThis.runs++; exports.a = 1;", a: "need(\'log\')", main: "need(\'log\'); need(\'a\');" }, "main")); return globalThis.runs', 1],
      ['a file that nobody needs does not run', 'globalThis.old = 0; (0, eval)(bundle({ old: "globalThis.old = 1;", main: "exports.ok = true;" }, "main")); return globalThis.old', 0],
      ['a comment in the last line', 'return (0, eval)(bundle({ main: "exports.ok = 1; // the end" }, "main")).ok', 1]],
    ['Put the code of each file into its own function: `function (need, exports) { …code… }`. Then the names cannot meet.', 'The text needs three things: the object with these functions, the function `need`, and the start `need("main.js")`.', '`need` keeps the exports of each file. A file that has run once is not started again.', 'A file can end with a `//` comment. Put a line break before your closing `}`.'],
    'Real tools do this too, then they shorten the names, remove what nobody uses and cut the result into pieces.'),
  C('c5-unused', 'medium', ['tree shaking', 'sets'], 'What Can Be Thrown Away?',
    'One careless import can bring 300 kB to a phone that needs two lines of it.',
    'Write `unused(files, entry)`. Each file lists what it exports, and what it takes from other files:\n\n```js\n{\n  "main.js": { exports: [], imports: { "money.js": ["rupees"] } },\n  "money.js": { exports: ["rupees", "dollars"], imports: {} }\n}\n```\n\nReturn everything that can be thrown away as `"file:name"`, sorted: here `["money.js:dollars"]`. Start at the entry. What a file imports counts only if that file is reached itself. The exports of the entry are always needed.',
    'function unused(files, entry)',
    'function unused(files, entry) {\n  const used = new Set();\n  for (const file of Object.values(files)) {\n    for (const [from, names] of Object.entries(file.imports)) names.forEach(name => used.add(name));\n  }\n  return [];\n}',
    `function unused(files, entry) {
  const used = new Set(files[entry].exports.map(name => entry + ":" + name));
  const reached = new Set([entry]);
  for (const file of reached) {
    for (const [from, names] of Object.entries(files[file].imports)) {
      reached.add(from);
      names.forEach(name => used.add(from + ":" + name));
    }
  }
  return Object.entries(files)
    .flatMap(([file, { exports }]) => exports.map(name => file + ":" + name))
    .filter(id => !used.has(id))
    .sort();
}`,
    [['one unused export', 'return unused({ "main.js": { exports: [], imports: { "money.js": ["rupees"] } }, "money.js": { exports: ["rupees", "dollars"], imports: {} } }, "main.js")', ['money.js:dollars']],
      ['a file that nobody reaches does not count', 'return unused({ main: { exports: [], imports: { a: ["x"] } }, a: { exports: ["x"], imports: {} }, old: { exports: ["y"], imports: { a: ["z"], b: ["w"] } }, b: { exports: ["w"], imports: {} } }, "main")', ['b:w', 'old:y']],
      ['the same name in two files', 'return unused({ main: { exports: [], imports: { a: ["format"] } }, a: { exports: ["format"], imports: {} }, b: { exports: ["format"], imports: {} } }, "main")', ['b:format']],
      ['reached over two steps, and in a circle', 'return unused({ main: { exports: ["app"], imports: { a: ["x"] } }, a: { exports: ["x", "back"], imports: { b: ["y"] } }, b: { exports: ["y"], imports: { a: ["back"] } } }, "main")', []]],
    ['Two sets: files that are reached, and exports that are used.', 'A `Set` can grow while `for...of` goes through it. New entries get their turn too.', 'The same name can live in two files. Remember `file:name`.'],
    'This is tree shaking. It only works with `import` and `export`, because they are fixed before the program runs.'),
  M('c5-hash', 'medium', ['HTTP cache', 'hash'], 'Predict: The Old Page After the Update',
    'Half of all "please press Ctrl+F5" messages come from this.',
    'You deploy a new version, and some customers see a white page. Which answer header was wrong?',
    ['index.html               Cache-Control: max-age=31536000', 'assets/main-Bx81kq2.js   Cache-Control: max-age=31536000, immutable', 'assets/main-Bx81kq2.css  Cache-Control: max-age=31536000, immutable'],
    ['The one of `index.html`: it must be checked each time (`no-cache`), because it names the new files', 'The one of the JavaScript files: they may never be saved, because their content changes with every new version of the app', 'All three: nothing may be saved', 'None. Customers must empty their cache'],
    ['The name of the JavaScript file changes with its content. The name of `index.html` does not.'],
    'Files with a hash can stay for a year: other content means another name. `index.html` keeps its name, so an old copy asks for files that are gone.'),
  S('c5-secret', 'medium', ['environment variables', 'secrets'], 'Spot: The Secret in the Page',
    'Search robots look for such keys all day. A stolen one costs money within hours.',
    'This is the `.env` file of a Vite project. Which line gives a secret to every visitor?',
    ['VITE_SHOP_NAME=Kavi Tea Kadai', 'VITE_API_URL=https://api.kavi.example', 'PAY_SECRET=sk_live_81xk', 'VITE_MAIL_SECRET=mk_live_77ab', 'VITE_MAPS_PUBLIC_KEY=pk_only_for_kavi.example'], 3,
    ['Which names does Vite copy into the page?', 'A public key is made for the browser. A secret is not.'],
    'Everything that starts with `VITE_` ends in the JavaScript of the page, and everybody can read it. A secret belongs on a server. `PAY_SECRET` has no `VITE_`, so it stays outside.'),

  // ---------- Chapter 6: Keep the Project Healthy ----------
  C('c6-fits', 'medium', ['semver', 'comparing'], 'What Does the ^ Allow?',
    'Every line in your `package.json` has this sign. It decides which code you get next month.',
    'Write `fits(version, range)`. Both are texts like `"2.4.1"`. The range can start with a sign:\n\n- `"2.4.1"`: exactly this version\n- `"~2.4.1"`: 2.4.1 or higher, but still 2.4\n- `"^2.4.1"`: 2.4.1 or higher, but still 2\n- `"^0.4.1"`: below version 1, small steps may break things too: 0.4.1 or higher, but still 0.4',
    'function fits(version, range)',
    'function fits(version, range) {\n  return version >= range.replace(/[\\^~]/, "");\n}',
    `function fits(version, range) {
  const sign = /^[\\^~]/.test(range) ? range[0] : "";
  const [a, b, c] = version.split(".").map(Number);
  const [x, y, z] = range.slice(sign.length).split(".").map(Number);
  if (!sign) return a === x && b === y && c === z;
  if (a !== x) return false;
  if (sign === "~" || x === 0) return b === y && c >= z;
  return b > y || (b === y && c >= z);
}`,
    [['exact', 'return [fits("2.4.1", "2.4.1"), fits("2.4.2", "2.4.1")]', [true, false]],
      ['^ allows more', 'return ["2.4.1", "2.4.9", "2.10.0", "2.5.0"].map(v => fits(v, "^2.4.1"))', [true, true, true, true]],
      ['^ has limits', 'return ["2.4.0", "2.3.9", "3.0.0", "1.9.9"].map(v => fits(v, "^2.4.1"))', [false, false, false, false]],
      ['~ is stricter', 'return ["2.4.1", "2.4.10", "2.5.0", "2.4.0"].map(v => fits(v, "~2.4.1"))', [true, true, false, false]],
      ['below version 1', 'return ["0.4.1", "0.4.7", "0.5.0", "0.4.0"].map(v => fits(v, "^0.4.1"))', [true, true, false, false]]],
    ['As text, `"2.10.0"` is smaller than `"2.4.1"`. Compare numbers.', 'Cut the sign off first, then split both texts at the dots.', 'Go from left to right: first number, second number, third number.'],
    'So `^` trusts the authors to break nothing without a new first number. The lock file writes down what you really got.'),
  S('c6-ci', 'medium', ['CI', 'lock file'], 'Spot: Green Today, Red Tomorrow',
    'A check that uses other packages than you do checks another program.',
    'Nobody changed the code, but today the check fails. Which line lets new package versions in?',
    ['steps:', '  - uses: actions/checkout@v4', '  - uses: actions/setup-node@v4', '    with: { node-version: 24, cache: npm }', '  - run: npm install', '  - run: npm run lint', '  - run: npm test', '  - run: npm run build'], 4,
    ['One command follows the lock file strictly. The other one may change it.'],
    '`npm ci` installs exactly what `package-lock.json` says, and stops when the two files do not match. `npm install` may take newer versions.'),
  M('c6-sourcemap', 'medium', ['source maps', 'errors'], 'Predict: Error in Line 1, Column 48213',
    'Your customers run code that you have never seen: the shortened one.',
    'The error report says `TypeError at main-Bx81kq2.js:1:48213`. What brings you to the right line of your own file?',
    ['TypeError: Cannot read properties of undefined (reading \'price\')', '    at r (main-Bx81kq2.js:1:48213)'],
    ['The source map of exactly this build', 'The newest source map, from today\'s build', 'A search for `r` in your code', 'Turning the shortening off for all customers'],
    ['A new build gives new names and new columns.'],
    'Keep the source map of each version, and give it to your error service instead of the public. `r` was once a function with a real name, and the map knows it.'),

  // ---------- Chapter 7: Tests That Find Real Bugs ----------
  M('c7-which', 'easy', ['testing', 'risk'], 'Predict: The First Test',
    'You never have time for all tests. So the order matters.',
    'An old shop has no tests. You have one hour. What do you test first?',
    ['A  the colour of the buttons', 'B  the whole way from the basket to "Thank you"', 'C  that React shows a list', 'D  a helper that nobody uses any more'],
    ['B: when it breaks, the shop earns nothing', 'A: it is the easiest', 'C: everything depends on React, so test that it really works', 'D: it is small, so it is quickly done'],
    ['What hurts most when it is broken?'],
    'Test what costs money or trust first. React is already tested by its own team, and unused code should be deleted.'),
  C('c7-catch', 'hard', ['unit tests', 'borders', 'mutants'], 'Write the Tests That Catch It',
    'A test that never fails is worth nothing. Here your tests are tested.',
    'Kavi delivers: below ₹100 it costs ₹30, from ₹100 it costs ₹15, and from ₹300 it is free. An empty basket (₹0) costs nothing.\n\nWrite `tests(fee, equal)`. Call `fee(amount)` and compare with `equal(got, wanted)`, which throws an error when the two are different.\n\nYour tests must accept the right function and catch six wrong ones.',
    'function tests(fee, equal)',
    'function tests(fee, equal) {\n  equal(fee(50), 30);\n}',
    `function tests(fee, equal) {
  equal(fee(0), 0);
  equal(fee(1), 30);
  equal(fee(99), 30);
  equal(fee(100), 15);
  equal(fee(299), 15);
  equal(fee(300), 0);
  equal(fee(5000), 0);
}`,
    (() => {
      const run = body => `const equal = (a, b) => { if (!Object.is(a, b)) throw new Error("caught") }; let calls = 0; const fee = n => { calls++; ${body} }; try { tests(fee, equal); return calls ? "green" : "never called"; } catch (e) { return e.message; }`;
      return [
        ['the right function stays green', run('return n === 0 || n >= 300 ? 0 : n >= 100 ? 15 : 30;'), 'green'],
        ['caught: ₹100 still costs ₹30', run('return n === 0 || n >= 300 ? 0 : n > 100 ? 15 : 30;'), 'caught'],
        ['caught: ₹300 still costs ₹15', run('return n === 0 || n > 300 ? 0 : n >= 100 ? 15 : 30;'), 'caught'],
        ['caught: ₹99 is already cheaper', run('return n === 0 || n >= 300 ? 0 : n >= 99 ? 15 : 30;'), 'caught'],
        ['caught: the empty basket costs ₹30', run('return n >= 300 ? 0 : n >= 100 ? 15 : 30;'), 'caught'],
        ['caught: ₹1 is free', run('return n <= 1 || n >= 300 ? 0 : n >= 100 ? 15 : 30;'), 'caught'],
        ['caught: free only up to ₹999', run('return n === 0 || (n >= 300 && n < 1000) ? 0 : n >= 100 ? 15 : 30;'), 'caught']
      ];
    })(),
    ['Bugs live at the borders. Test the last number before each border and the first one after it.', 'There are three borders: 0, 100 and 300.', 'One very big number, too.'],
    'Tools like Stryker do this for you: they break your code in small ways and tell you which breaks no test has noticed.'),
  C('c7-debounce', 'hard', ['fake timers', 'dependency injection'], 'A Search That You Can Test',
    'A test that really waits 300 ms, a hundred times, is a test that people switch off.',
    'Write `createSearch({ search, wait, setTimer, clearTimer })`. It returns a function `type(text)`.\n\n- `search(text)` is called only when nobody has typed for `wait` milliseconds, with the last text\n- Spaces at both ends are cut off\n- An empty text searches nothing, and it also stops a search that was waiting\n- The same text as in the last search is not searched again\n\nUse `setTimer(fn, ms)` and `clearTimer(id)` as you would use `setTimeout` and `clearTimeout`. So the test can play the clock.',
    'function createSearch({ search, wait, setTimer, clearTimer })',
    'function createSearch({ search, wait, setTimer, clearTimer }) {\n  return function type(text) {\n    search(text);\n  };\n}',
    `function createSearch({ search, wait, setTimer, clearTimer }) {
  let timer = null;
  let last = "";
  return function type(text) {
    clearTimer(timer);
    const clean = text.trim();
    if (!clean) return;
    timer = setTimer(() => {
      if (clean === last) return;
      last = clean;
      search(clean);
    }, wait);
  };
}`,
    (() => {
      const clock = 'let time = 0, id = 0; const jobs = new Map(), asked = []; const go = ms => { time += ms; for (const [k, j] of [...jobs]) if (j.at <= time) { jobs.delete(k); j.fn(); } }; const type = createSearch({ search: t => asked.push(t), wait: 300, setTimer: (fn, ms) => { jobs.set(++id, { fn, at: time + ms }); return id }, clearTimer: k => jobs.delete(k) }); ';
      return [
        ['only the last text, after the pause', clock + 'type("t"); go(100); type("te"); go(100); type("tea"); go(299); const before = asked.length; go(1); return [before, asked]', [0, ['tea']]],
        ['two pauses, two searches', clock + 'type("tea"); go(300); type("vada"); go(300); return asked', ['tea', 'vada']],
        ['spaces are cut off', clock + 'type("  tea "); go(300); return asked', ['tea']],
        ['an empty text stops the waiting search', clock + 'type("tea"); go(100); type("  "); go(1000); return asked', []],
        ['not the same text twice', clock + 'type("tea"); go(300); type("teas"); go(100); type("tea "); go(300); return asked', ['tea']]
      ];
    })(),
    ['Each key press stops the old timer and starts a new one.', 'Stop the old timer **before** you look if the text is empty.', 'Remember the last text when you really search, not when somebody types.'],
    'Everything that changes from outside (clock, network, chance) comes in as an argument. In Vitest, `vi.useFakeTimers()` does the same trick for the whole file.'),
  S('c7-flaky', 'medium', ['end-to-end tests', 'flaky tests'], 'Spot: The Test That Fails on Mondays',
    'A test that fails without a reason teaches the team to ignore red.',
    'This Playwright test fails sometimes, when the server is slow. Which line is the reason?',
    ["test('order a tea', async ({ page }) => {", "  await page.goto('/');", "  await page.getByRole('button', { name: 'Add Masala Tea' }).click();", "  await page.getByRole('button', { name: 'Place order' }).click();", '  await page.waitForTimeout(500);', "  expect(await page.getByRole('status').textContent()).toBe('Thank you!');", '});'], 4,
    ['How long does the server need? Nobody knows.'],
    'Waiting a fixed time is too short on a slow day and wasted on a fast one. `await expect(page.getByRole(\'status\')).toHaveText(\'Thank you!\')` looks again and again until it is true or the time is up.'),

  // ---------- Chapter 8: Measure Before You Repair ----------
  C('c8-rate', 'medium', ['web vitals', 'percentile'], 'Good, or Only Good for You?',
    'Google and your customers do not care about the average. They care about the slow visits too.',
    'Write `rate(name, values)`. `values` are the measurements of many visits, in any order.\n\n1. Take the 75th percentile: sort the values, and take the one at place `Math.ceil(0.75 * number of values)`, counted from 1\n2. Compare it:\n\n| Name | `good` up to | `poor` above |\n|---|---|---|\n| `LCP` | 2500 | 4000 |\n| `INP` | 200 | 500 |\n| `CLS` | 0.1 | 0.25 |\n\nBetween the two: `needs work`. No values: `null`. Do not change the list.',
    'function rate(name, values)',
    'function rate(name, values) {\n  const average = values.reduce((a, b) => a + b, 0) / values.length;\n  return average <= 2500 ? "good" : "poor";\n}',
    `function rate(name, values) {
  if (!values.length) return null;
  const [good, poor] = { LCP: [2500, 4000], INP: [200, 500], CLS: [0.1, 0.25] }[name];
  const sorted = [...values].sort((a, b) => a - b);
  const p75 = sorted[Math.ceil(0.75 * sorted.length) - 1];
  return p75 <= good ? "good" : p75 <= poor ? "needs work" : "poor";
}`,
    [['the average looks good, the customers do not', 'return rate("LCP", [900, 900, 900, 900, 900, 4500, 4500, 4500])', 'poor'],
      ['exactly at the border', 'return [rate("LCP", [2500]), rate("LCP", [4000]), rate("LCP", [4001])]', ['good', 'needs work', 'poor']],
      ['numbers are sorted as numbers', 'return rate("INP", [90, 1000, 150, 80])', 'good'],
      ['a small number', 'return [rate("CLS", [0.1, 0.02]), rate("CLS", [0.11]), rate("CLS", [0.3])]', ['good', 'needs work', 'poor']],
      ['one bad visit of four is allowed', 'return rate("INP", [100, 100, 200, 9000])', 'good'],
      ['the list stays as it was, and no list is null', 'const v = [3, 1, 2]; rate("LCP", v); return [v, rate("LCP", [])]', [[3, 1, 2], null]]],
    ['`[90, 1000].sort()` sorts as text: 1000 comes first.', '`sort` changes the list. Make a copy.', 'Place 3 is index 2.'],
    'The 75th percentile means: three of four visits were at least this good. One very slow phone cannot spoil it, but a slow quarter can.'),
  S('c8-shift', 'easy', ['CLS', 'images'], 'Spot: The Jumping Page',
    'You want to press "Cancel", the page jumps, and you have pressed "Pay".',
    'The text jumps down when the page is loading. Which line is the reason?',
    ['<h1>Kavi Tea Kadai</h1>', '<img src="/shop.avif" alt="The shop in the evening">', '<p>Open every day from 6 AM.</p>', '<img src="/tea.avif" alt="A glass of tea" width="320" height="240">', '<button>Order</button>'], 1,
    ['How much space should the browser keep free, before the picture is there?'],
    'Without `width` and `height`, the browser keeps no space free. With them, it knows the shape before the first byte arrives, also when CSS changes the size.'),
  C('c8-cls', 'hard', ['CLS', 'windows', 'algorithms'], 'Calculate the Jumping Yourself',
    'When you know how a number is made, you know how to make it better.',
    'Each jump of the page is `{ time, value }`, sorted by time in milliseconds. Jumps belong to one **group** when each comes less than 1000 ms after the one before, and the whole group is shorter than 5000 ms from its first jump.\n\nThe value of a group is the sum of its jumps. Write `cls(jumps)`: the value of the **worst** group, rounded to 3 places. No jumps: 0.\n\nA jump with `afterClick: true` was wanted by the user. Leave it out completely.',
    'function cls(jumps)',
    'function cls(jumps) {\n  return jumps.reduce((sum, jump) => sum + jump.value, 0);\n}',
    `function cls(jumps) {
  let worst = 0, sum = 0, first = 0, last = -Infinity;
  for (const { time, value, afterClick } of jumps) {
    if (afterClick) continue;
    if (time - last >= 1000 || time - first >= 5000) {
      sum = 0;
      first = time;
    }
    sum += value;
    last = time;
    worst = Math.max(worst, sum);
  }
  return Math.round(worst * 1000) / 1000;
}`,
    [['no jumps', 'return cls([])', 0],
      ['one group', 'return cls([{ time: 0, value: 0.1 }, { time: 500, value: 0.2 }])', 0.3],
      ['two groups: only the worst counts', 'return cls([{ time: 0, value: 0.1 }, { time: 400, value: 0.1 }, { time: 3000, value: 0.15 }])', 0.2],
      ['exactly one second starts a new group', 'return cls([{ time: 0, value: 0.1 }, { time: 1000, value: 0.1 }])', 0.1],
      ['a group ends after five seconds', 'return cls(Array.from({ length: 12 }, (_, i) => ({ time: i * 900, value: 0.1 })))', 0.6],
      ['after a click it does not count, and does not connect groups', 'return cls([{ time: 0, value: 0.1 }, { time: 900, value: 0.5, afterClick: true }, { time: 1800, value: 0.1 }])', 0.1]],
    ['Go through the list once, and remember: the sum of the group, its first time, and the last time.', 'When does a new group start? Two reasons, one `if`.', 'Compare with the worst group after each jump.'],
    'Long pages are not punished for being open all day, because only the worst five seconds count. That is why the rule is so strange.'),
  M('c8-waterfall', 'medium', ['LCP', 'waterfall'], 'Predict: What Helps Most?',
    'Most teams repair what they know, not what is slow.',
    'The biggest picture appears after 4.0 seconds. This is where the time goes. What do you repair first?',
    ['server answers      0.0 s  ██ 0.4 s', 'JavaScript loads    0.4 s  █████████ 2.2 s', 'picture is found    2.2 s  (the JavaScript puts it on the page)', 'picture loads       2.2 s  ████████ 3.9 s', 'picture is drawn    3.9 s  █ 4.0 s'],
    ['Put the `<img>` into the HTML, so that the picture starts loading at 0.4 s', 'Make the server twice as fast, because everything else has to wait for the first answer', 'Draw the picture faster', 'Make the JavaScript shorter by 10 kB'],
    ['Which bar waits for another bar without a good reason?'],
    'The picture waits 1.8 seconds only because nobody knows about it. In the HTML, it loads at the same time as the JavaScript. The faster server saves 0.2 seconds.'),

  // ---------- Chapter 9: Make It Fast ----------
  S('c9-lazy', 'medium', ['images', 'LCP', 'lazy loading'], 'Spot: Too Lazy',
    'This line is meant well. Pages get slower with it every day.',
    'The first picture appears very late. Which line makes it wait?',
    ['<header>Kavi Tea Kadai</header>', '<img src="/hero.avif" alt="Tea in the rain" width="800" height="400" loading="lazy">', '<h1>Hot tea, at your door</h1>', '<!-- far down, below 20 products: -->', '<img src="/map.avif" alt="Our street" width="800" height="400" loading="lazy">'], 1,
    ['Which picture does everybody see at once?'],
    '`loading="lazy"` is for pictures that are far down. The big one at the top gets `fetchpriority="high"` instead.'),
  C('c9-image', 'medium', ['responsive images', 'pixels'], 'The Right Picture for This Screen',
    'A phone that loads the picture for a TV pays with time and with money.',
    'A browser gets the same picture in several widths. Write `pickImage(widths, cssWidth, dpr)`.\n\nThe screen needs `cssWidth * dpr` real pixels. Return the **smallest** width that is enough. If none is enough, return the biggest one. The list is in no special order.',
    'function pickImage(widths, cssWidth, dpr)',
    'function pickImage(widths, cssWidth, dpr) {\n  return widths.find(w => w >= cssWidth);\n}',
    `function pickImage(widths, cssWidth, dpr) {
  const need = cssWidth * dpr;
  const enough = widths.filter(w => w >= need);
  return enough.length ? Math.min(...enough) : Math.max(...widths);
}`,
    [['a normal screen', 'return pickImage([400, 800, 1600], 390, 1)', 400],
      ['a phone with a sharp screen', 'return pickImage([400, 800, 1600], 390, 2)', 800],
      ['exactly enough', 'return pickImage([400, 800, 1600], 400, 2)', 800],
      ['nothing is big enough', 'return pickImage([400, 800], 1000, 3)', 800],
      ['mixed order', 'return pickImage([1600, 400, 800], 300, 1)', 400]],
    ['`dpr` is 2 or 3 on most phones: that many real pixels for each CSS pixel.', 'First keep the ones that are enough, then take the smallest of them.'],
    'You write `srcset` and `sizes`, and the browser does this calculation. It may also take a smaller picture on a slow connection.'),
  C('c9-chunks', 'hard', ['long tasks', 'INP', 'async'], 'Let the Customer Click',
    'A page that calculates for two seconds does not answer to a click for two seconds.',
    'Write `inPieces(items, work, { budget, now, pause })`. It calls `work(item)` for each item, in order, and returns a promise of all results.\n\nAfter each item, look at the clock `now()`. When `budget` milliseconds or more have passed since the start or the last pause, `await pause()` before the next item. Then the time starts again.\n\nNo pause after the last item.',
    'async function inPieces(items, work, { budget, now, pause })',
    'async function inPieces(items, work, { budget, now, pause }) {\n  return items.map(work);\n}',
    `async function inPieces(items, work, { budget, now, pause }) {
  const results = [];
  let start = now();
  for (const [i, item] of items.entries()) {
    if (i > 0 && now() - start >= budget) {
      await pause();
      start = now();
    }
    results.push(work(item));
  }
  return results;
}`,
    (() => {
      const setup = 'let t = 0; const log = []; const go = (n, cost, budget) => inPieces(Array.from({ length: n }, (_, i) => i), i => { t += cost; log.push(i); return i * 2 }, { budget, now: () => t, pause: async () => { log.push("pause"); t += 100 } }); ';
      return [
        ['all results, in order', setup + 'return await go(4, 1, 50)', [0, 2, 4, 6]],
        ['a pause when the budget is used up', setup + 'await go(6, 20, 40); return log', [0, 1, 'pause', 2, 3, 'pause', 4, 5]],
        ['quick work needs no pause', setup + 'await go(5, 1, 50); return log', [0, 1, 2, 3, 4]],
        ['one slow item: a pause after each', setup + 'await go(3, 90, 50); return log', [0, 'pause', 1, 'pause', 2]],
        ['it really waits for the pause', 'let t = 0, free = true; const seen = []; await inPieces([1, 2], () => { seen.push(free); t += 60 }, { budget: 50, now: () => t, pause: () => { free = false; return new Promise(r => setTimeout(() => { free = true; r() }, 5)) } }); return seen', [true, true]],
        ['nothing to do', setup + 'return [await go(0, 1, 50), log]', [[], []]]
      ];
    })(),
    ['The start time is a variable. After a pause it is set again.', 'Check before each item, but not before the first one. So there is never a pause at the end.'],
    'In the browser, `pause` is `scheduler.yield()`, or `new Promise(r => setTimeout(r))` where it is missing. 50 ms is the usual budget.'),
  C('c9-range', 'medium', ['virtual list', 'calculation'], 'Which Rows Are Visible?',
    'Nobody sees 10,000 rows. The screen has space for 12.',
    'Every row is `rowHeight` pixels high. Write `visibleRows({ scrollTop, height, rowHeight, count, extra })`. It returns `{ first, last }`: the first and the last row (from 0) that must be on the page.\n\n- A row counts when at least one pixel of it is visible in the box of `height` pixels\n- Add `extra` rows above and below, so that fast scrolling shows no white space\n- Never go below 0 or above the last row',
    'function visibleRows({ scrollTop, height, rowHeight, count, extra })',
    'function visibleRows({ scrollTop, height, rowHeight, count, extra }) {\n  return { first: 0, last: count - 1 };\n}',
    `function visibleRows({ scrollTop, height, rowHeight, count, extra }) {
  const first = Math.floor(scrollTop / rowHeight);
  const last = Math.ceil((scrollTop + height) / rowHeight) - 1;
  return { first: Math.max(0, first - extra), last: Math.min(count - 1, last + extra) };
}`,
    [['at the top', 'return visibleRows({ scrollTop: 0, height: 200, rowHeight: 40, count: 1000, extra: 0 })', { first: 0, last: 4 }],
      ['between two rows', 'return visibleRows({ scrollTop: 410, height: 200, rowHeight: 40, count: 1000, extra: 0 })', { first: 10, last: 15 }],
      ['with extra rows', 'return visibleRows({ scrollTop: 400, height: 200, rowHeight: 40, count: 1000, extra: 3 })', { first: 7, last: 17 }],
      ['not above the first row', 'return visibleRows({ scrollTop: 40, height: 200, rowHeight: 40, count: 1000, extra: 5 }).first', 0],
      ['not below the last row', 'return visibleRows({ scrollTop: 39800, height: 200, rowHeight: 40, count: 1000, extra: 5 }).last', 999]],
    ['How many whole rows are above the box?', 'The lower edge of the box is at `scrollTop + height`. A row that starts exactly there is not visible.', '`Math.max(0, …)` and `Math.min(count - 1, …)` hold the limits.'],
    'Two lines of calculation, and a list of a million rows is as fast as one of twenty.'),
  R('c9-virtual', 'hard', ['virtual list', 'scroll', 'layout'], 'Ten Thousand Rows',
    'Order lists, logs, chats: sooner or later every app has a list that is too long.',
    'The box is 200 pixels high, each row 40. All 10,000 rows are on the page. Show only the visible ones and 3 extra on each side.\n\n- The scroll bar must stay as long as before: the inner `div` keeps the full height\n- Each row stands at its right place\n- Listen to `onScroll` of the box, and use `visibleRows`\n\nThe button jumps to row 5,000.',
    `const ORDERS = Array.from({ length: 10000 }, (_, i) => "Order " + i);
const ROW = 40, BOX = 200;

function visibleRows({ scrollTop, height, rowHeight, count, extra }) {
  const first = Math.floor(scrollTop / rowHeight);
  const last = Math.ceil((scrollTop + height) / rowHeight) - 1;
  return { first: Math.max(0, first - extra), last: Math.min(count - 1, last + extra) };
}

function App() {
  const box = useRef(null);
  const jump = () => {
    box.current.scrollTop = 5000 * ROW;
    box.current.dispatchEvent(new Event("scroll"));   // hidden pages do not send it by themselves
  };
  return <div>
    <button id="jump" onClick={jump}>Row 5,000</button>
    <div id="box" ref={box} style={{ height: BOX, overflow: "auto" }}>
      <div id="all">
        {ORDERS.map(name => <div className="row" key={name} style={{ height: ROW }}>{name}</div>)}
      </div>
    </div>
  </div>;
}
`,
    `const ORDERS = Array.from({ length: 10000 }, (_, i) => "Order " + i);
const ROW = 40, BOX = 200;

function visibleRows({ scrollTop, height, rowHeight, count, extra }) {
  const first = Math.floor(scrollTop / rowHeight);
  const last = Math.ceil((scrollTop + height) / rowHeight) - 1;
  return { first: Math.max(0, first - extra), last: Math.min(count - 1, last + extra) };
}

function App() {
  const box = useRef(null);
  const jump = () => {
    box.current.scrollTop = 5000 * ROW;
    box.current.dispatchEvent(new Event("scroll"));   // hidden pages do not send it by themselves
  };
  const [scrollTop, setScrollTop] = useState(0);
  const { first, last } = visibleRows({ scrollTop, height: BOX, rowHeight: ROW, count: ORDERS.length, extra: 3 });
  return <div>
    <button id="jump" onClick={jump}>Row 5,000</button>
    <div id="box" ref={box} style={{ height: BOX, overflow: "auto" }} onScroll={e => setScrollTop(e.currentTarget.scrollTop)}>
      <div id="all" style={{ height: ORDERS.length * ROW, position: "relative" }}>
        {ORDERS.slice(first, last + 1).map((name, i) => (
          <div className="row" key={name} style={{ height: ROW, position: "absolute", top: (first + i) * ROW }}>{name}</div>
        ))}
      </div>
    </div>
  </div>;
}
`,
    [T('Only a few rows are on the page', count('.row', 5, 20), txt('#all', 'Order 0')),
      T('After the jump, the right rows are there', click('#jump'), wait(150), txt('#all', 'Order 5000'), count('.row', 5, 20), notTxt('#all', 'Order 4000')),
      T('The box keeps its full height, and each row stands in its place', { type: 'style', selector: '#all', prop: 'height', value: '400000px' }, uses('top\\s*:|translate|padding|margin', 'A row needs a place: top, transform, or empty space above the rows'))],
    ['The scroll position is state. The rest is calculated.', '`ORDERS.slice(first, last + 1)`: the end of `slice` does not belong to it.', 'The inner `div` gets `height: ORDERS.length * ROW` and `position: "relative"`. Each row: `position: "absolute"` and `top`.'],
    'This is what TanStack Virtual does. It also handles rows of different heights, and that is the hard part. Use it in real projects.'),
  M('c9-split', 'medium', ['code splitting', 'lazy'], 'Predict: Which Import Waits?',
    'The first visit decides if there will be a second one.',
    'The report page needs a big chart library, and few customers open it. Which line keeps it out of the first download?',
    ["A  import Report from './Report.jsx';", "B  const Report = lazy(() => import('./Report.jsx'));", "C  import * as Report from './Report.jsx';", "D  import Report from './Report.jsx'; const Page = memo(Report);"],
    ['B', 'A', 'C', 'D'],
    ['An `import` at the top is always loaded. Which one is a function call?'],
    '`import()` with brackets makes an own file, which is loaded at the first use. Put `<Suspense fallback={…}>` around the lazy component.'),

  // ---------- Chapter 10: Ready for Real People ----------
  R('c10-boundary', 'hard', ['error boundary', 'class component'], 'One Broken Part, Not a White Page',
    'Without this, one missing price in one product empties the whole shop.',
    'The product "Vada" has no price, and `Product` throws an error. Then React removes **everything**. Write an error boundary so that only this product shows `This part does not work right now`, and the rest of the shop stays.\n\nAn error boundary is one of the few things that still need a class.',
    `const MENU = [{ name: "Tea", price: 12 }, { name: "Vada" }, { name: "Coffee", price: 20 }];

function Product({ item }) {
  return <li className="product">{item.name} ₹{item.price.toFixed(2)}</li>;
}

class Safe extends React.Component {
  render() {
    return this.props.children;
  }
}

function App() {
  return <div>
    <h1>Kavi Tea Kadai</h1>
    <ul>{MENU.map(item => <Product key={item.name} item={item} />)}</ul>
  </div>;
}
`,
    `const MENU = [{ name: "Tea", price: 12 }, { name: "Vada" }, { name: "Coffee", price: 20 }];

function Product({ item }) {
  return <li className="product">{item.name} ₹{item.price.toFixed(2)}</li>;
}

class Safe extends React.Component {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  render() {
    return this.state.broken ? <li role="alert">This part does not work right now</li> : this.props.children;
  }
}

function App() {
  return <div>
    <h1>Kavi Tea Kadai</h1>
    <ul>{MENU.map(item => <Safe key={item.name}><Product item={item} /></Safe>)}</ul>
  </div>;
}
`,
    [T('The shop is still there', txt('h1', 'Kavi Tea Kadai')),
      T('The good products are there', count('.product', 2), txt('ul', 'Tea ₹12.00'), txt('ul', 'Coffee ₹20.00')),
      T('The broken one says so', txt('ul', 'This part does not work right now')),
      T('The error was caught, not hidden', uses('getDerivedStateFromError', 'Use getDerivedStateFromError in the class Safe'))],
    ['`static getDerivedStateFromError()` returns the new state after an error.', 'In `render`: broken? Then show the text, otherwise the children.', 'One `Safe` around **each** product, and the `key` moves to the outer element.'],
    'Put boundaries where a part can be missing: around each widget, and one around each page. `componentDidCatch` is the place to report the error.'),
  R('c10-focus', 'hard', ['focus', 'dialog', 'accessibility'], 'Where Is the Focus?',
    'People who use a keyboard or a screen reader are lost when the focus disappears.',
    'The button opens a small window for the name. Take care of the focus:\n\n- When it opens, the focus goes to the field\n- When it closes (saved or cancelled), the focus goes back to the button `#open`',
    `function App() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ravi");

  function save(e) {
    e.preventDefault();
    setName(new FormData(e.target).get("name"));
    setOpen(false);
  }

  return <div>
    <p>Name: <b id="name">{name}</b></p>
    <button id="open" onClick={() => setOpen(true)}>Change</button>
    {open && <form id="window" role="dialog" aria-label="Change the name" onSubmit={save}>
      <label>Name <input id="field" name="name" defaultValue={name} /></label>
      <button>Save</button>
      <button type="button" id="cancel" onClick={() => setOpen(false)}>Cancel</button>
    </form>}
  </div>;
}
`,
    `function App() {
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("Ravi");
  const opener = useRef(null);
  const field = useRef(null);

  useEffect(() => {
    if (!open) return;
    field.current.focus();
    return () => opener.current?.focus();
  }, [open]);

  function save(e) {
    e.preventDefault();
    setName(new FormData(e.target).get("name"));
    setOpen(false);
  }

  return <div>
    <p>Name: <b id="name">{name}</b></p>
    <button id="open" ref={opener} onClick={() => setOpen(true)}>Change</button>
    {open && <form id="window" role="dialog" aria-label="Change the name" onSubmit={save}>
      <label>Name <input id="field" ref={field} name="name" defaultValue={name} /></label>
      <button>Save</button>
      <button type="button" id="cancel" onClick={() => setOpen(false)}>Cancel</button>
    </form>}
  </div>;
}
`,
    [T('Opening moves the focus into the field', click('#open'), wait(40), focused('#field')),
      T('Cancel brings it back', click('#cancel'), wait(40), none('#window'), focused('#open')),
      T('Saving works, and brings it back too', click('#open'), wait(40), type('#field', 'Meena'), submit('#window'), wait(40), txt('#name', 'Meena'), focused('#open'))],
    ['Two refs: one for the button, one for the field.', 'An effect that depends on `open` runs after the field is on the page.', 'What an effect returns runs when `open` changes back. That is the place for the way home.'],
    'The browser has this built in: `<dialog>` with `showModal()` moves the focus, keeps it inside, closes with Escape and brings it back. Use it when you can.'),
  S('c10-live', 'medium', ['aria-live', 'screen reader'], 'Spot: The Message That Nobody Hears',
    'A blind customer presses "Add" and hears nothing. Did it work?',
    'A screen reader reads new text only from an area that was already on the page. Which line makes the message silent?',
    ['return <div>', '  <button onClick={add}>Add tea</button>', '  <p>{cups} cups in the basket</p>', '  {message && <p role="status">{message}</p>}', '</div>;'], 3,
    ['Is the `role="status"` element there before the message comes?'],
    'The area is born together with its text, and many screen readers miss it. Keep it on the page all the time: `<p role="status">{message}</p>`.'),
  M('c10-retry', 'hard', ['network errors', 'idempotency'], 'Predict: Which One May You Repeat?',
    'Automatic retries are good. They have also sold many things twice.',
    'The connection breaks, and your app repeats the request by itself. For which one is this dangerous?',
    ['A  GET    /products', 'B  PUT    /cart/items/1   {"quantity": 2}', 'C  POST   /orders', 'D  DELETE /cart/items/1'],
    ['C: perhaps the first one arrived, and then there are two orders', 'A: the list could be different', 'B: the number in the basket is set to 2 again, and then there are 4', 'D: deleting twice is an error'],
    ['What is the state on the server after the request has arrived twice?'],
    '"Set it to 2" and "delete it" have the same end after two times. A new order does not. With an `Idempotency-Key` header, the server recognises the second one.'),
  C('c10-link', 'hard', ['XSS', 'URLs', 'security'], 'A Link From a Stranger',
    'React makes text safe, but not the address of a link.',
    'Customers can put a link into their profile. `javascript:steal()` is also an address, and it runs in **your** page.\n\nWrite `safeLink(text)`. It returns the full address when it starts with `http:` or `https:`, and `null` for everything else. An address without `https://`, like `kavi.example/menu`, gets it.',
    'function safeLink(text)',
    'function safeLink(text) {\n  return text.startsWith("javascript:") ? null : text;\n}',
    `function safeLink(text) {
  const clean = text.trim();
  if (!clean) return null;
  const hasScheme = /^[a-z][a-z\\d+.-]*:/i.test(clean.replace(/[\\u0000-\\u0020]/g, ""));
  try {
    const url = new URL(hasScheme ? clean : "https://" + clean);
    return ["http:", "https:"].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}`,
    [['normal addresses', 'return ["https://kavi.example/menu", "http://kavi.example/"].map(safeLink)', ['https://kavi.example/menu', 'http://kavi.example/']],
      ['without https', 'return safeLink("kavi.example/menu")', 'https://kavi.example/menu'],
      ['script in capital letters and with spaces', 'return ["javascript:steal()", "JavaScript:steal()", "  javascript:steal()", "java\\nscript:steal()"].map(safeLink)', [null, null, null, null]],
      ['other schemes', 'return ["data:text/html,<b>x</b>", "file:///etc/passwd", "vbscript:x"].map(safeLink)', [null, null, null]],
      ['not an address at all', 'return ["", "   ", "http://"].map(safeLink)', [null, null, null]]],
    ['A list of forbidden words always has a hole. Make a list of allowed ones.', 'Let `new URL(text)` do the reading, and look at `protocol`. It throws an error for nonsense.', 'The browser ignores line breaks and spaces in `java\\nscript:`. So ignore them too when you look for the scheme.'],
    'Allow what you know, refuse the rest. The same rule holds for HTML from strangers: use a cleaner like DOMPurify, never your own list.'),

  // ---------- Chapter 11: Project: The Order Desk ----------
  R('c11-list', 'hard', ['project', 'filters', 'empty state'], 'Order Desk 1: Find an Order',
    'This is the first screen that Kavi opens in the morning.',
    'Build the list of today\'s orders:\n\n- `#q` searches in the name of the customer, in small and capital letters, without spaces at the ends\n- `#status` shows only orders with this status (`all` shows every status)\n- Each order is an `li.order`, the newest (biggest ID) first\n- `#count` says `2 of 4 orders`\n- Nothing found: `No orders found` in `#empty`, and the button `#reset` that clears both filters\n\nThink first: which values are state, and which can you calculate?',
    `const ORDERS = [
  { id: 1, customer: "Ravi", total: 60, status: "open" },
  { id: 2, customer: "Meena", total: 120, status: "paid" },
  { id: 3, customer: "Ravindran", total: 45, status: "paid" },
  { id: 4, customer: "Divya", total: 80, status: "open" }
];

function App() {
  return <div>
    <label>Customer <input id="q" /></label>
    <label>Status <select id="status">
      <option value="all">all</option><option value="open">open</option><option value="paid">paid</option>
    </select></label>
    <p id="count"></p>
  </div>;
}
`,
    `const ORDERS = [
  { id: 1, customer: "Ravi", total: 60, status: "open" },
  { id: 2, customer: "Meena", total: 120, status: "paid" },
  { id: 3, customer: "Ravindran", total: 45, status: "paid" },
  { id: 4, customer: "Divya", total: 80, status: "open" }
];

function App() {
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const text = q.trim().toLowerCase();
  const shown = ORDERS
    .filter(o => o.customer.toLowerCase().includes(text) && (status === "all" || o.status === status))
    .sort((a, b) => b.id - a.id);

  return <div>
    <label>Customer <input id="q" value={q} onChange={e => setQ(e.target.value)} /></label>
    <label>Status <select id="status" value={status} onChange={e => setStatus(e.target.value)}>
      <option value="all">all</option><option value="open">open</option><option value="paid">paid</option>
    </select></label>
    <p id="count">{shown.length} of {ORDERS.length} orders</p>
    {shown.length
      ? <ul>{shown.map(o => <li className="order" key={o.id}>#{o.id} {o.customer} ₹{o.total} ({o.status})</li>)}</ul>
      : <p id="empty">No orders found <button id="reset" onClick={() => { setQ(""); setStatus("all"); }}>Show all</button></p>}
  </div>;
}
`,
    [T('All orders, the newest first', count('.order', 4), txt('.order:first-child', 'Divya'), txt('.order:last-child', 'Ravi'), txt('#count', '4 of 4 orders')),
      T('Search for a customer', type('#q', ' RAVI '), count('.order', 2), txt('.order:first-child', 'Ravindran'), txt('#count', '2 of 4 orders')),
      T('Search and status together', type('#status', 'open'), count('.order', 1), txt('.order', 'Ravi')),
      T('Nothing found', type('#q', 'kumar'), none('.order'), txt('#empty', 'No orders found'), txt('#count', '0 of 4 orders')),
      T('Show all again', click('#reset'), count('.order', 4), val('#q', ''), val('#status', 'all'), none('#empty'))],
    ['State: the text and the status. Nothing else.', 'First filter, then sort. `filter` makes a new list, so `sort` does not touch `ORDERS`.', 'The number in `#count` is the length of the filtered list.'],
    'Two states and one calculation. When the orders come from the server later, only the first line changes.', PROJECT),
  R('c11-basket', 'hard', ['project', 'store', 'limits'], 'Order Desk 2: A New Order by Phone',
    'A customer is on the phone. Every click that is not needed costs time.',
    'Kavi takes orders by phone. Build the basket with `useReducer`:\n\n- `#add-tea` and `#add-vada` put one piece into the basket, but never more than there are in stock. At the limit, the button is disabled\n- Each product in the basket is an `li.line` like `Tea × 2 = ₹24`, with a button `.less` that takes one away. At 0 the line disappears\n- `#total` shows `₹24`. From ₹100 there are ₹10 off\n- `#clear` empties the basket. It is only there when the basket is not empty',
    `const MENU = {
  tea: { name: "Tea", price: 12, stock: 9 },
  vada: { name: "Vada", price: 15, stock: 2 }
};

function basket(state, action) {
  return state;
}

function App() {
  const [lines, send] = useReducer(basket, {});   // like { tea: 2 }
  return <div>
    <button id="add-tea">Add Tea</button>
    <button id="add-vada">Add Vada</button>
    <p id="total">₹0</p>
  </div>;
}
`,
    `const MENU = {
  tea: { name: "Tea", price: 12, stock: 9 },
  vada: { name: "Vada", price: 15, stock: 2 }
};

function basket(lines, { type, id }) {
  if (type === "clear") return {};
  const count = (lines[id] ?? 0) + (type === "add" ? 1 : -1);
  if (count > MENU[id].stock) return lines;
  const { [id]: old, ...others } = lines;
  return count > 0 ? { ...lines, [id]: count } : others;
}

function App() {
  const [lines, send] = useReducer(basket, {});
  const list = Object.entries(lines).map(([id, count]) => ({ id, count, name: MENU[id].name, sum: MENU[id].price * count }));
  const sum = list.reduce((all, line) => all + line.sum, 0);
  return <div>
    {Object.keys(MENU).map(id => (
      <button key={id} id={"add-" + id} disabled={(lines[id] ?? 0) >= MENU[id].stock} onClick={() => send({ type: "add", id })}>Add {MENU[id].name}</button>
    ))}
    <ul>{list.map(({ id, count, name, sum }) => (
      <li className="line" key={id}>{name} × {count} = ₹{sum} <button className="less" aria-label={"One " + name + " less"} onClick={() => send({ type: "less", id })}>−</button></li>
    ))}</ul>
    <p id="total">₹{sum >= 100 ? sum - 10 : sum}</p>
    {list.length > 0 && <button id="clear" onClick={() => send({ type: "clear" })}>Empty the basket</button>}
  </div>;
}
`,
    [T('Empty at the start', none('.line'), txt('#total', '₹0'), none('#clear')),
      T('Two teas', click('#add-tea'), click('#add-tea'), txt('.line', 'Tea × 2 = ₹24'), txt('#total', '₹24')),
      T('Only two vadas are left', click('#add-vada'), click('#add-vada'), has('#add-vada:disabled'), txt('.line:last-child', 'Vada × 2 = ₹30'), txt('#total', '₹54')),
      T('₹10 off from ₹100', click('#add-tea'), click('#add-tea'), click('#add-tea'), txt('#total', '₹90'), click('#add-tea'), txt('#total', '₹92')),
      T('One less, until the line is gone', click('.line:last-child .less'), none('#add-vada:disabled'), txt('.line:last-child', 'Vada × 1 = ₹15'), click('.line:last-child .less'), count('.line', 1), txt('#total', '₹72')),
      T('Empty the basket', click('#clear'), none('.line'), none('#clear'), txt('#total', '₹0'))],
    ['The state is only `{ tea: 2 }`. Names, sums and the total are calculated.', 'The reducer returns the old state when the limit is reached.', 'To remove a key: `const { [id]: old, ...others } = lines`.'],
    'The reducer keeps the rules, the page only shows. So the rules can be tested without a browser.', PROJECT),
  R('c11-send', 'hard', ['project', 'state machine', 'idempotency', 'errors'], 'Order Desk 3: Send the Order',
    'The hard part of every form is not the good way. It is everything else.',
    '`sendOrder(order, key)` sends an order and returns a promise of its number. In this shop, the first answer gets lost: the server **has** the order, but your page gets an error. The server recognises an order by its `key`.\n\n- `#name` is needed. Empty or only spaces: `Please enter a name` in `[role=alert]`, and nothing is sent\n- While sending: the button `#send` is disabled and says `Sending…`\n- Error: `Not sure if it arrived. Press Send again.` in `[role=alert]`. The name is still there\n- Good: `Order 1 for Ravi` in `#done`, and the field is empty for the next customer\n\nPressing again after an error must not make a second order. The next customer needs a new order.',
    `const server = new Map();
let tries = 0;
function sendOrder(order, key) {
  if (!server.has(key)) server.set(key, server.size + 1);
  const lost = ++tries === 1;
  return new Promise((done, fail) => setTimeout(() => (lost ? fail(new Error("offline")) : done(server.get(key))), 60));
}

function App() {
  return <form>
    <label>Name <input id="name" /></label>
    <button id="send">Send</button>
    <p role="alert"></p>
  </form>;
}
`,
    `const server = new Map();
let tries = 0;
function sendOrder(order, key) {
  if (!server.has(key)) server.set(key, server.size + 1);
  const lost = ++tries === 1;
  return new Promise((done, fail) => setTimeout(() => (lost ? fail(new Error("offline")) : done(server.get(key))), 60));
}

const newKey = () => Math.random().toString(36).slice(2);

function App() {
  const [name, setName] = useState("");
  const [state, setState] = useState({ step: "open", error: "", done: "" });
  const key = useRef(newKey());

  async function send(e) {
    e.preventDefault();
    if (state.step === "sending") return;
    const customer = name.trim();
    if (!customer) return setState({ step: "open", error: "Please enter a name", done: "" });
    setState({ step: "sending", error: "", done: "" });
    try {
      const number = await sendOrder({ customer }, key.current);
      key.current = newKey();
      setName("");
      setState({ step: "open", error: "", done: "Order " + number + " for " + customer });
    } catch {
      setState({ step: "open", error: "Not sure if it arrived. Press Send again.", done: "" });
    }
  }

  const sending = state.step === "sending";
  return <form onSubmit={send}>
    <label>Name <input id="name" value={name} onChange={e => setName(e.target.value)} /></label>
    <button id="send" disabled={sending}>{sending ? "Sending…" : "Send"}</button>
    <p role="alert">{state.error}</p>
    <p id="done" role="status">{state.done}</p>
  </form>;
}
`,
    [T('A name is needed', type('#name', '   '), submit('form'), txt('[role=alert]', 'Please enter a name')),
      T('Sending', type('#name', 'Ravi'), submit('form'), has('#send:disabled'), txt('#send', 'Sending…'), notTxt('[role=alert]', 'Please')),
      T('The answer got lost', wait(120), txt('[role=alert]', 'Not sure if it arrived. Press Send again.'), val('#name', 'Ravi'), none('#send:disabled')),
      T('Again: it is still order 1', submit('form'), wait(120), txt('#done', 'Order 1 for Ravi'), val('#name', ''), notTxt('[role=alert]', 'Not sure')),
      T('The next customer gets order 2', type('#name', 'Meena'), submit('form'), wait(120), txt('#done', 'Order 2 for Meena'))],
    ['One key belongs to one order, not to one click. Where must it live so that it survives the error?', 'A new key only after the order has arrived.', 'Take the name for `Order 1 for Ravi` before you empty the field.'],
    'The page cannot know if a lost order arrived. It does not have to: with the same key, asking again is safe.', PROJECT),

  // ---------- Chapter 12: Final Check ----------
  C('c12-undo', 'hard', ['store', 'history'], 'Final: A Store With Undo',
    'Final check: no hints, no solution.',
    'Write `createHistory(initial, limit)` with these functions:\n\n- `get()` returns the current value\n- `set(value)` changes it. Setting the same value again (`Object.is`) does nothing\n- `undo()` and `redo()` go one step back and forward. When there is no step, nothing happens\n- After a new `set`, there is nothing to redo\n- At most `limit` steps can be undone. The oldest ones are forgotten',
    'function createHistory(initial, limit)', 'function createHistory(initial, limit) {\n\n}',
    `function createHistory(initial, limit) {
  let past = [], now = initial, future = [];
  return {
    get: () => now,
    set(value) {
      if (Object.is(value, now)) return;
      past = [...past, now].slice(-limit);
      now = value;
      future = [];
    },
    undo() {
      if (!past.length) return;
      future.push(now);
      now = past.pop();
    },
    redo() {
      if (!future.length) return;
      past.push(now);
      now = future.pop();
    }
  };
}`,
    [['set and undo', 'const h = createHistory("a", 10); h.set("b"); h.set("c"); h.undo(); const x = h.get(); h.undo(); return [x, h.get()]', ['b', 'a']],
      ['redo', 'const h = createHistory(1, 10); h.set(2); h.set(3); h.undo(); h.undo(); h.redo(); const x = h.get(); h.redo(); return [x, h.get()]', [2, 3]],
      ['too far in both directions', 'const h = createHistory(1, 10); h.undo(); h.redo(); h.set(2); h.undo(); h.undo(); h.undo(); return h.get()', 1],
      ['a new value ends the redo', 'const h = createHistory(1, 10); h.set(2); h.undo(); h.set(5); h.redo(); return h.get()', 5],
      ['the same value is no step', 'const h = createHistory(1, 10); h.set(2); h.set(2); h.undo(); const x = h.get(); h.redo(); return [x, h.get()]', [1, 2]],
      ['the limit', 'const h = createHistory(0, 2); h.set(1); h.set(2); h.set(3); h.undo(); h.undo(); h.undo(); return h.get()', 1],
      ['values like undefined count too', 'const h = createHistory("x", 5); h.set(undefined); h.set("y"); h.undo(); return h.get() === undefined', true]],
    [], 'Two lists and the value between them. Every editor works like this.', FINAL),
  C('c12-latest', 'hard', ['async', 'race conditions'], 'Final: Only the Newest Answer',
    'Final check: no hints, no solution.',
    'Write `latest(load, show)`. It returns a function `ask(value)` that calls `load(value)` and then `show({ status, data })`:\n\n- `{ status: "loading", data }` at once. `data` is the last good answer, or `null`\n- `{ status: "done", data }` with the answer\n- `{ status: "error", data }` when it fails, again with the last good answer\n\nWhen `ask` is called again, the older request must not show anything any more, whether it is good or bad. `ask` itself never throws an error.',
    'function latest(load, show)', 'function latest(load, show) {\n\n}',
    `function latest(load, show) {
  let current = 0, good = null;
  return async function ask(value) {
    const mine = ++current;
    show({ status: "loading", data: good });
    try {
      const data = await load(value);
      if (mine !== current) return;
      good = data;
      show({ status: "done", data });
    } catch {
      if (mine === current) show({ status: "error", data: good });
    }
  };
}`,
    (() => {
      const s = 'const seen = []; const load = v => new Promise((ok, no) => setTimeout(() => v.bad ? no(new Error("x")) : ok(v.name), v.ms)); const ask = latest(load, x => seen.push(x.status + ":" + x.data)); const sleep = ms => new Promise(r => setTimeout(r, ms)); ';
      return [
        ['one question', s + 'const p = ask({ name: "tea", ms: 5 }); const atOnce = [...seen]; await p; return [atOnce, seen]', [['loading:null'], ['loading:null', 'done:tea']]],
        ['the slow old answer is ignored', s + 'ask({ name: "old", ms: 40 }); ask({ name: "new", ms: 5 }); await sleep(80); return seen', ['loading:null', 'loading:null', 'done:new']],
        ['an old error is ignored', s + 'ask({ bad: true, ms: 40 }); ask({ name: "new", ms: 5 }); await sleep(80); return seen', ['loading:null', 'loading:null', 'done:new']],
        ['an error keeps the last good answer', s + 'await ask({ name: "tea", ms: 1 }); await ask({ bad: true, ms: 1 }); return seen', ['loading:null', 'done:tea', 'loading:tea', 'error:tea']],
        ['load can also fail at once', 'const seen = []; const ask = latest(() => { throw new Error("x") }, x => seen.push(x.status)); await ask(1); return seen', ['loading', 'error']]
      ];
    })(),
    [], 'A number for each question is enough to know which one is the newest.', FINAL),
  S('c12-review', 'hard', ['effects', 'cleanup', 'review'], 'Final: Review This Component',
    'Final check: no hints, no solution.',
    'After an hour, the kitchen screen is slow: it opens more and more connections. Which line is the cause?',
    ['function Kitchen({ shopId }) {', '  const [orders, setOrders] = useState([]);', '  const options = { shop: shopId, live: true };', '  useEffect(() => {', '    const feed = connect(options);', '    feed.onOrder(o => setOrders(old => [...old, o]));', '    return () => feed.close();', '  }, [options]);', '  return <OrderList orders={orders} />;', '}'], 7,
    [], '`options` is a new object in each render, so the effect closes and opens the connection after every order. Use `[shopId]` and make the object inside the effect.', FINAL),
  C('c12-budget', 'hard', ['bundles', 'graphs'], 'Final: The Weight of the First Visit',
    'Final check: no hints, no solution.',
    'Each file has a size in kB, a list `now` (normal imports) and a list `later` (files behind `import()`).\n\nWrite `firstVisit(files, entry)`. It returns `{ kb, later }`:\n\n- `kb`: the size of everything that the first visit needs, each file counted once\n- `later`: the names of all files that are only loaded later, sorted. A file that is also needed now is not one of them. The normal imports of a later file are loaded later too',
    'function firstVisit(files, entry)', 'function firstVisit(files, entry) {\n\n}',
    `function firstVisit(files, entry) {
  const walk = (starts, lists) => {
    const reached = new Set(starts);
    for (const name of reached) lists.forEach(list => files[name][list].forEach(n => reached.add(n)));
    return reached;
  };
  const first = walk([entry], ["now"]);
  const all = walk([entry], ["now", "later"]);
  return {
    kb: [...first].reduce((sum, name) => sum + files[name].kb, 0),
    later: [...all].filter(name => !first.has(name)).sort()
  };
}`,
    (() => {
      const f = 'const f = (kb, now = [], later = []) => ({ kb, now, later }); ';
      return [
        ['one file', f + 'return firstVisit({ main: f(10), old: f(99) }, "main")', { kb: 10, later: [] }],
        ['now and later', f + 'return firstVisit({ main: f(10, ["react"], ["report"]), react: f(45), report: f(5, ["chart"]), chart: f(300) }, "main")', { kb: 55, later: ['chart', 'report'] }],
        ['needed now and later: now', f + 'return firstVisit({ main: f(10, ["money"], ["report"]), money: f(2), report: f(5, ["money"]) }, "main")', { kb: 12, later: ['report'] }],
        ['later files can have later files, and circles', f + 'return firstVisit({ main: f(1, ["a"], ["b"]), a: f(1, ["main"]), b: f(1, [], ["c"]), c: f(1, ["b"]) }, "main")', { kb: 2, later: ['b', 'c'] }]
      ];
    })(),
    [], 'Two walks through the same graph: one with the normal imports, one with all.', FINAL),
  R('c12-tabs', 'hard', ['accessibility', 'keyboard', 'state'], 'Final: Tabs for Everybody',
    'Final check: no hints, no solution.',
    'Build tabs for the menu. Each tab is a `button` with `role="tab"` inside an element with `role="tablist"`:\n\n- The ids are `#tab-Tea`, `#tab-Snacks`, `#tab-Sweets`. The first one is selected at the start\n- `aria-selected` is `true` for the selected tab and `false` for the others\n- Only the selected tab can be reached with the Tab key: it has `tabIndex` 0, the others -1\n- The arrow keys go to the next and the previous tab, in a circle, and take the focus with them\n- `#panel` has `role="tabpanel"` and shows the products of the selected tab\n\nThe two buttons below press the arrow keys for the test.',
    `const MENU = { Tea: "Masala, Ginger", Snacks: "Vada, Bajji", Sweets: "Kesari" };
const press = key => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

function Tabs() {
  return null;
}

function App() {
  return <div>
    <Tabs />
    <button id="right" onMouseDown={e => e.preventDefault()} onClick={() => press("ArrowRight")}>→</button>
    <button id="left" onMouseDown={e => e.preventDefault()} onClick={() => press("ArrowLeft")}>←</button>
  </div>;
}
`,
    `const MENU = { Tea: "Masala, Ginger", Snacks: "Vada, Bajji", Sweets: "Kesari" };
const press = key => document.activeElement.dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));

function Tabs() {
  const names = Object.keys(MENU);
  const [open, setOpen] = useState(names[0]);
  const tabs = useRef({});

  function onKeyDown(e) {
    const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!step) return;
    const next = names[(names.indexOf(open) + step + names.length) % names.length];
    setOpen(next);
    tabs.current[next].focus();
  }

  return <div>
    <div role="tablist" aria-label="Menu" onKeyDown={onKeyDown}>
      {names.map(name => <button key={name} id={"tab-" + name} role="tab" ref={el => { tabs.current[name] = el; }}
        aria-selected={name === open} aria-controls="panel" tabIndex={name === open ? 0 : -1} onClick={() => setOpen(name)}>{name}</button>)}
    </div>
    <div id="panel" role="tabpanel" aria-labelledby={"tab-" + open}>{MENU[open]}</div>
  </div>;
}

function App() {
  return <div>
    <Tabs />
    <button id="right" onMouseDown={e => e.preventDefault()} onClick={() => press("ArrowRight")}>→</button>
    <button id="left" onMouseDown={e => e.preventDefault()} onClick={() => press("ArrowLeft")}>←</button>
  </div>;
}
`,
    [T('Three tabs, the first one is open', count('[role=tablist] [role=tab]', 3), attr('#tab-Tea', 'aria-selected', 'true'), attr('#tab-Snacks', 'aria-selected', 'false'), txt('#panel[role=tabpanel]', 'Masala, Ginger')),
      T('A click opens another one', click('#tab-Snacks'), attr('#tab-Snacks', 'aria-selected', 'true'), attr('#tab-Tea', 'aria-selected', 'false'), txt('#panel', 'Vada, Bajji')),
      T('Only the open one is in the Tab order', attr('#tab-Snacks', 'tabindex', '0'), attr('#tab-Tea', 'tabindex', '-1'), attr('#tab-Sweets', 'tabindex', '-1')),
      T('Arrow keys, with the focus', { type: 'focus', selector: '#tab-Snacks' }, click('#right'), txt('#panel', 'Kesari'), focused('#tab-Sweets')),
      T('In a circle, in both directions', click('#right'), txt('#panel', 'Masala'), focused('#tab-Tea'), click('#left'), txt('#panel', 'Kesari'), focused('#tab-Sweets'))],
    [], 'A real button brings Enter, Space and the focus for free. You only add what a button cannot know.', FINAL),
  R('c12-orders', 'hard', ['optimistic update', 'errors', 'lists'], 'Final: The Kitchen List',
    'Final check: no hints, no solution.',
    'The kitchen marks orders as ready. `finish(id)` tells the server and returns a promise. For order 2 it always fails.\n\n- Each open order is an `li.order` with its text and a button `.ready`\n- A click removes the order from the list **at once**\n- If `finish` fails, the order comes back **at its old place**, and `[role=alert]` says `Order 2 is still open`\n- Several orders can be on their way at the same time\n- `#left` shows how many are open. When none is left: `All done`',
    `const ORDERS = [{ id: 1, text: "2 teas" }, { id: 2, text: "1 vada" }, { id: 3, text: "3 coffees" }];
const finish = id => new Promise((done, fail) => setTimeout(() => (id === 2 ? fail(new Error("offline")) : done()), 60));

function App() {
  return <div>
    <p id="left"></p>
    <ul></ul>
    <p role="alert"></p>
  </div>;
}
`,
    `const ORDERS = [{ id: 1, text: "2 teas" }, { id: 2, text: "1 vada" }, { id: 3, text: "3 coffees" }];
const finish = id => new Promise((done, fail) => setTimeout(() => (id === 2 ? fail(new Error("offline")) : done()), 60));

function App() {
  const [gone, setGone] = useState([]);
  const [error, setError] = useState("");
  const open = ORDERS.filter(o => !gone.includes(o.id));

  async function ready(id) {
    setGone(old => [...old, id]);
    setError("");
    try {
      await finish(id);
    } catch {
      setGone(old => old.filter(x => x !== id));
      setError("Order " + id + " is still open");
    }
  }

  return <div>
    <p id="left">{open.length ? open.length + " open" : "All done"}</p>
    <ul>{open.map(o => <li className="order" key={o.id}>{o.text} <button className="ready" onClick={() => ready(o.id)}>Ready</button></li>)}</ul>
    <p role="alert">{error}</p>
  </div>;
}
`,
    [T('Three open orders', count('.order', 3), txt('#left', '3')),
      T('A click removes it at once', click('.order:nth-child(2) .ready'), count('.order', 2), notTxt('ul', 'vada'), txt('#left', '2')),
      T('Another one at the same time', click('.order:nth-child(1) .ready'), count('.order', 1), txt('.order', 'coffees')),
      T('Order 2 comes back at its place, order 1 does not', wait(130), count('.order', 2), txt('.order:first-child', 'vada'), txt('[role=alert]', 'Order 2 is still open')),
      T('The last ones', click('.order:nth-child(2) .ready'), wait(130), count('.order', 1), click('.ready'), txt('#left', 'All done'), wait(130), txt('#left', '1'))],
    [], 'The list of finished orders is the state. The open ones are calculated, so an order that comes back finds its old place by itself.', FINAL)
];
