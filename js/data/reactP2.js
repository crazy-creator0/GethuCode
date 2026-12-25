/**
 * React track, part 2 (Dec 2026): chapters 10–18 (refs, reducers, context, custom hooks,
 * performance, routing, React + TypeScript, debugging, projects and the final check).
 */
import { R, M, S, X, T, txt, click, type, submit, wait, has, none, count, val, attr, uses, avoid, focused, FINAL, PROJECT } from './reactHelpers.js';

const ok = (types, description) => ({ types, expectError: false, description });
const no = (types, description) => ({ types, expectError: true, description });
const run = (runCode, expected, description) => ({ runCode, expected, description });
const noAny = { source: '(:\\s*any\\b|\\bas\\s+any\\b|<any>)', not: true, description: 'No `any` in your code', hint: 'Use real types.' };

export const REACT_P2 = [
  // ── Chapter 10 — Refs ──
  R('react-c10-focus', ['useRef', 'DOM refs'], 'Focus the Name Box',
    'Focus, scroll and measuring need the real DOM node. Refs are React\'s safe door to it.',
    'Clicking `#focus` should put the cursor in `#name`. Use `useRef` and `ref.current.focus()`.',
    `function App() {
  return (
    <div>
      <input id="name" placeholder="Customer name" />
      <button id="focus">Start typing</button>
    </div>
  );
}
`,
    `function App() {
  const nameRef = useRef(null);
  return (
    <div>
      <input id="name" placeholder="Customer name" ref={nameRef} />
      <button id="focus" onClick={() => nameRef.current.focus()}>Start typing</button>
    </div>
  );
}
`,
    [T('Clicking the button focuses the input', click('#focus'), focused('#name')), T('Uses a ref, not querySelector', uses('useRef\\(', 'Create the ref with useRef(null).'), avoid('querySelector'))],
    ['`const nameRef = useRef(null);` and `<input ref={nameRef} />`', '`nameRef.current` is the DOM input.'],
    'After render, React puts the DOM node in `ref.current`. Calling `.focus()` on it is a normal DOM call.'),
  R('react-c10-timer', ['useRef', 'intervals'], 'Start and Stop the Timer',
    'Timer ids, sockets and previous values must survive renders without causing them: that is a ref\'s job.',
    'Every 100 ms while brewing, a `<li>` is added to `#log`. `#stop` doesn\'t work because the interval id lives in a plain variable that resets on each render. Keep it in a **ref**.',
    `function App() {
  const [ticks, setTicks] = useState(0);
  let intervalId = null;
  const start = () => {
    intervalId = setInterval(() => setTicks(t => t + 1), 100);
  };
  const stop = () => clearInterval(intervalId);
  return (
    <div>
      <button id="start" onClick={start}>Start brewing</button>
      <button id="stop" onClick={stop}>Stop</button>
      <ul id="log">{Array.from({ length: ticks }, (_, i) => <li key={i}>tick {i + 1}</li>)}</ul>
    </div>
  );
}
`,
    `function App() {
  const [ticks, setTicks] = useState(0);
  const intervalRef = useRef(null);
  const start = () => {
    clearInterval(intervalRef.current);
    intervalRef.current = setInterval(() => setTicks(t => t + 1), 100);
  };
  const stop = () => clearInterval(intervalRef.current);
  return (
    <div>
      <button id="start" onClick={start}>Start brewing</button>
      <button id="stop" onClick={stop}>Stop</button>
      <ul id="log">{Array.from({ length: ticks }, (_, i) => <li key={i}>tick {i + 1}</li>)}</ul>
    </div>
  );
}
`,
    [T('Start adds ticks', click('#start'), wait(260), count('#log li', 1, 4)), T('Stop really stops', click('#stop'), wait(450), count('#log li', 1, 5)), T('Uses useRef', uses('useRef\\(', 'Keep the id in useRef(null).'))],
    ['`const intervalRef = useRef(null);`', 'Save with `intervalRef.current = setInterval(...)`.'],
    'A ref keeps the same object across renders, so `stop` sees the id that `start` saved.'),
  R('react-c10-renders', ['useRef', 'render count'], 'Count Renders With a Ref',
    'Refs hold values that change without causing a re-render (debug counters, previous values).',
    'Show how many times `App` rendered in `#renders`. A local `let` resets every time; use a ref and add 1 on each render.',
    `function App() {
  const [name, setName] = useState("");
  let renders = 0;
  renders = renders + 1;
  return (
    <div>
      <input id="name" value={name} onChange={e => setName(e.target.value)} />
      <p>Renders: <b id="renders">{renders}</b></p>
    </div>
  );
}
`,
    `function App() {
  const [name, setName] = useState("");
  const renders = useRef(0);
  renders.current = renders.current + 1;
  return (
    <div>
      <input id="name" value={name} onChange={e => setName(e.target.value)} />
      <p>Renders: <b id="renders">{renders.current}</b></p>
    </div>
  );
}
`,
    [T('First render: 1', txt('#renders', '1')), T('Typing renders again: 2', type('#name', 'a'), txt('#renders', '2'))],
    ['`const renders = useRef(0);` then `renders.current += 1`.'],
    'The ref object survives renders; changing `.current` doesn\'t trigger one (it shows because the typing re-rendered).'),
  M('react-kc-c10-reforstate', ['useRef', 'useState'], 'ref or state?',
    'Choosing wrong means either a screen that doesn\'t update (ref) or wasted re-renders (state).',
    'Which value belongs in a **ref**, not state?',
    null,
    ['The id of a setInterval that is never shown on screen',
      'The number of items in the cart that is shown in the header',
      'The text of a search box',
      'Whether a menu is open'],
    ['Does the screen need to change when it changes?'],
    'If the value affects what\'s shown, use state. If it\'s only for your code (ids, DOM nodes, previous values), use a ref.'),
  S('react-c10-spot', ['useRef', 'rendering'], 'Spot the Ref Shown on Screen',
    'Showing ref.current on screen gives a display that lags or never updates.',
    'The like count never updates on screen. Which line is the root cause?',
    ['function Like() {', '  const likes = useRef(0);', '  return (', '    <button onClick={() => { likes.current += 1; }}>', '      ♥ {likes.current}', '    </button>', '  );', '}'],
    1,
    ['Changing a ref doesn\'t re-render.'],
    'A value shown on screen must be state: `const [likes, setLikes] = useState(0);`.'),

  // ── Chapter 11 — useReducer ──
  R('react-c11-counter', ['useReducer', 'actions'], 'Counter With a Reducer',
    'Reducers put every state change in one place. Redux and many big apps work this way.',
    'Rewrite the counter with `useReducer`. Actions: `{ type: "inc" }`, `{ type: "dec" }`, `{ type: "reset" }`.',
    `function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <b id="count">{count}</b>
      <button id="inc" onClick={() => setCount(count + 1)}>+</button>
      <button id="dec" onClick={() => setCount(count - 1)}>−</button>
      <button id="reset" onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
`,
    `function reducer(state, action) {
  switch (action.type) {
    case "inc": return state + 1;
    case "dec": return state - 1;
    case "reset": return 0;
    default: return state;
  }
}

function App() {
  const [count, dispatch] = useReducer(reducer, 0);
  return (
    <div>
      <b id="count">{count}</b>
      <button id="inc" onClick={() => dispatch({ type: "inc" })}>+</button>
      <button id="dec" onClick={() => dispatch({ type: "dec" })}>−</button>
      <button id="reset" onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </div>
  );
}
`,
    [T('+ + − shows 1', click('#inc'), click('#inc'), click('#dec'), txt('#count', '1')), T('Reset shows 0', click('#reset'), txt('#count', '0')),
      T('Uses useReducer and dispatch', uses('useReducer\\(', 'Use useReducer(reducer, 0).'), uses('dispatch\\(\\s*\\{\\s*type', 'Buttons should dispatch({ type: ... }).'))],
    ['`function reducer(state, action) { switch (action.type) { ... } }`', '`const [count, dispatch] = useReducer(reducer, 0);`'],
    'The component just says what happened; the reducer decides the new state.'),
  R('react-c11-cart', ['useReducer', 'arrays', 'immutability'], 'The Cart Reducer',
    'The cart reducer (add or increase qty) is in almost every shop app.',
    'Adding an item that is already in the cart should increase its `qty`, not add a second line. Each `li` shows `Name × qty`.',
    `function cartReducer(cart, action) {
  switch (action.type) {
    case "add":
      return [...cart, { name: action.name, qty: 1 }];
    default:
      return cart;
  }
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return (
    <div>
      <button id="tea" onClick={() => dispatch({ type: "add", name: "Tea" })}>Tea</button>
      <button id="vada" onClick={() => dispatch({ type: "add", name: "Vada" })}>Vada</button>
      <ul id="cart">{cart.map(i => <li key={i.name}>{i.name} × {i.qty}</li>)}</ul>
    </div>
  );
}
`,
    `function cartReducer(cart, action) {
  switch (action.type) {
    case "add": {
      const found = cart.find(i => i.name === action.name);
      if (found) return cart.map(i => (i.name === action.name ? { ...i, qty: i.qty + 1 } : i));
      return [...cart, { name: action.name, qty: 1 }];
    }
    default:
      return cart;
  }
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return (
    <div>
      <button id="tea" onClick={() => dispatch({ type: "add", name: "Tea" })}>Tea</button>
      <button id="vada" onClick={() => dispatch({ type: "add", name: "Vada" })}>Vada</button>
      <ul id="cart">{cart.map(i => <li key={i.name}>{i.name} × {i.qty}</li>)}</ul>
    </div>
  );
}
`,
    [T('Tea, Tea, Vada gives two lines', click('#tea'), click('#tea'), click('#vada'), count('#cart li', 2)), T('Tea × 2', txt('#cart li', 'Tea × 2')), T('No mutation', avoid('.push('), avoid('qty++'), avoid('qty += '))],
    ['Use `find` to check, then `map` to copy with the new qty.'],
    'Return new arrays and objects. `map` + spread changes one item without touching the old state.'),
  R('react-c11-undo', ['useReducer', 'history'], 'Add Undo',
    'Undo is easy when every change goes through one reducer: keep the old values.',
    'State is `{ count, history }`. "add" pushes the old count onto history (as a new array) and adds 1. Make "undo" restore the last value from history.',
    `function reducer(state, action) {
  switch (action.type) {
    case "add":
      return { count: state.count + 1, history: [...state.history, state.count] };
    case "undo":
      return state;
    default:
      return state;
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, { count: 0, history: [] });
  return (
    <div>
      <b id="count">{state.count}</b>
      <button id="add" onClick={() => dispatch({ type: "add" })}>+1</button>
      <button id="undo" onClick={() => dispatch({ type: "undo" })} disabled={state.history.length === 0}>Undo</button>
    </div>
  );
}
`,
    `function reducer(state, action) {
  switch (action.type) {
    case "add":
      return { count: state.count + 1, history: [...state.history, state.count] };
    case "undo": {
      if (state.history.length === 0) return state;
      return { count: state.history[state.history.length - 1], history: state.history.slice(0, -1) };
    }
    default:
      return state;
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, { count: 0, history: [] });
  return (
    <div>
      <b id="count">{state.count}</b>
      <button id="add" onClick={() => dispatch({ type: "add" })}>+1</button>
      <button id="undo" onClick={() => dispatch({ type: "undo" })} disabled={state.history.length === 0}>Undo</button>
    </div>
  );
}
`,
    [T('Three adds: 3', click('#add'), click('#add'), click('#add'), txt('#count', '3')), T('Undo: 2', click('#undo'), txt('#count', '2')), T('Undo again: 1', click('#undo'), txt('#count', '1'))],
    ['The last old value is `state.history[state.history.length - 1]`.', 'Remove it with `slice(0, -1)` (a new array).'],
    'History is just more state. Because the reducer is pure, undo is a few lines.'),
  M('react-kc-c11-which', ['useReducer', 'useState'], 'State or Reducer?',
    'Picking the right tool keeps components small and changes easy to follow.',
    'When is `useReducer` the better choice?',
    null,
    ['Many related changes to the same data (add, remove, change qty, clear the cart)',
      'A single value that is only on or off, for example whether the menu is open right now',
      'The text of one input',
      'Whenever a component has any state'],
    ['Think about how many different ways the state changes.'],
    'useState for simple, independent values; useReducer when several actions change one piece of data.'),
  S('react-c11-spot', ['reducer', 'purity'], 'Spot the Impure Reducer',
    'A reducer that mutates returns the same object, so React skips the update.',
    'Adding an item doesn\'t update the screen. Which line breaks the reducer rule?',
    ['function reducer(state, action) {', '  if (action.type === "add") {', '    state.items.push(action.item);', '    return state;', '  }', '  return state;', '}'],
    2,
    ['Reducers must not change the old state.'],
    'Return a new object: `return { ...state, items: [...state.items, action.item] };`.'),

  // ── Chapter 12 — Context ──
  R('react-c12-staff', ['context', 'useContext', 'Provider'], 'Share the Staff Name',
    'Context removes prop drilling for values many components need: user, theme, language.',
    '`Slip` shows "Nobody" because nothing provides the context. Wrap the page in `<StaffContext value={staff}>` so `#slip` shows the current staff, and `#shift` switches Divya/Arun.',
    `const StaffContext = createContext("Nobody");

function Slip() {
  const staff = useContext(StaffContext);
  return <p id="slip">Served by {staff}</p>;
}
function OrderPanel() { return <div><h4>Order</h4><Slip /></div>; }

function App() {
  const [staff, setStaff] = useState("Divya");
  return (
    <div>
      <button id="shift" onClick={() => setStaff(staff === "Divya" ? "Arun" : "Divya")}>Change shift</button>
      <OrderPanel />
    </div>
  );
}
`,
    `const StaffContext = createContext("Nobody");

function Slip() {
  const staff = useContext(StaffContext);
  return <p id="slip">Served by {staff}</p>;
}
function OrderPanel() { return <div><h4>Order</h4><Slip /></div>; }

function App() {
  const [staff, setStaff] = useState("Divya");
  return (
    <StaffContext value={staff}>
      <button id="shift" onClick={() => setStaff(staff === "Divya" ? "Arun" : "Divya")}>Change shift</button>
      <OrderPanel />
    </StaffContext>
  );
}
`,
    [T('Shows Divya', txt('#slip', 'Served by Divya')), T('Change shift shows Arun', click('#shift'), txt('#slip', 'Served by Arun'))],
    ['React 19: `<StaffContext value={staff}>...</StaffContext>` (older: `StaffContext.Provider`).'],
    'Readers get the nearest provider\'s value; when the state behind `value` changes, they re-render.'),
  R('react-c12-theme', ['context', 'theme'], 'Theme Toggle With Context',
    'Theme switching is the classic context example on every big site.',
    'Create a `ThemeContext` holding `{ theme, toggle }`. `Panel` (`#panel`) gets `className={theme}`; `ToggleButton` (`#toggle`), deep inside, switches light/dark. No theme props.',
    `function Panel({ children }) {
  return <div id="panel" className="light">{children}</div>;
}
function ToggleButton() {
  return <button id="toggle">Switch theme</button>;
}
function Toolbar() { return <p><ToggleButton /></p>; }

function App() {
  return (
    <Panel>
      <Toolbar />
    </Panel>
  );
}
`,
    `const ThemeContext = createContext(null);

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

function Panel({ children }) {
  const { theme } = useContext(ThemeContext);
  return <div id="panel" className={theme}>{children}</div>;
}
function ToggleButton() {
  const { toggle } = useContext(ThemeContext);
  return <button id="toggle" onClick={toggle}>Switch theme</button>;
}
function Toolbar() { return <p><ToggleButton /></p>; }

function App() {
  return (
    <ThemeProvider>
      <Panel>
        <Toolbar />
      </Panel>
    </ThemeProvider>
  );
}
`,
    [T('Starts light', attr('#panel', 'class', 'light')), T('Toggle makes it dark', click('#toggle'), attr('#panel', 'class', 'dark')), T('Toggle again: light', click('#toggle'), attr('#panel', 'class', 'light')),
      T('Uses context', uses('createContext\\(', 'Create a ThemeContext.'), uses('useContext\\(', 'Read it with useContext.'))],
    ['A provider component that owns the state: `ThemeProvider`.', 'Both `Panel` and `ToggleButton` read `useContext(ThemeContext)`.'],
    'One provider, many readers at any depth. `Toolbar` never touches the theme.'),
  R('react-c12-cartprovider', ['context', 'custom hook', 'provider pattern'], 'A Cart Provider',
    'Provider + custom hook is how real apps share carts, auth and settings.',
    'The badge and buttons each keep their own count. Make one `CartProvider` that owns the cart, a `useCart()` hook, and use it in `AddButton` and `CartBadge` (`#badge` shows `🛒 N`).',
    `function AddButton({ item }) {
  const [cart, setCart] = useState([]);
  return <button id={"add-" + item.toLowerCase()} onClick={() => setCart([...cart, item])}>+ {item}</button>;
}
function CartBadge() {
  const [cart] = useState([]);
  return <b id="badge">🛒 {cart.length}</b>;
}

function App() {
  return (
    <div>
      <p><CartBadge /></p>
      <AddButton item="Tea" /> <AddButton item="Vada" />
    </div>
  );
}
`,
    `const CartContext = createContext(null);

function CartProvider({ children }) {
  const [cart, setCart] = useState([]);
  const add = item => setCart(c => [...c, item]);
  return <CartContext value={{ cart, add }}>{children}</CartContext>;
}
function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

function AddButton({ item }) {
  const { add } = useCart();
  return <button id={"add-" + item.toLowerCase()} onClick={() => add(item)}>+ {item}</button>;
}
function CartBadge() {
  const { cart } = useCart();
  return <b id="badge">🛒 {cart.length}</b>;
}

function App() {
  return (
    <CartProvider>
      <p><CartBadge /></p>
      <AddButton item="Tea" /> <AddButton item="Vada" />
    </CartProvider>
  );
}
`,
    [T('Starts at 0', txt('#badge', '🛒 0')), T('Tea, Tea, Vada: 3', click('#add-tea'), click('#add-tea'), click('#add-vada'), txt('#badge', '🛒 3')),
      T('A useCart hook reads the context', uses('function\\s+useCart', 'Write function useCart() { return useContext(CartContext); }'))],
    ['`CartProvider` owns `useState([])` and provides `{ cart, add }`.', '`function useCart() { return useContext(CartContext); }`'],
    'All readers share the provider\'s one cart. The hook hides the context and can give a clear error when used outside.'),
  M('react-kc-c12-drilling', ['prop drilling', 'context'], 'What Is Prop Drilling?',
    'Recognising prop drilling tells you when context (or composition) will simplify the code.',
    'What is "prop drilling"?',
    null,
    ['Passing a prop through several components that don\'t use it, just to reach a deep child',
      'Passing too many props to one component',
      'Changing a prop inside a child, so that the parent and all of its other children get the new value',
      'Using a prop before it is defined'],
    ['Think of App → Layout → Page → Slip.'],
    'When the middle components only pass a value along, context (or passing JSX as children) removes the chain.'),
  S('react-c12-spot', ['context', 'Provider'], 'Spot the Missing Provider',
    'Without a provider, useContext silently returns the default value, so it looks like "context doesn\'t work".',
    '`Header` always shows "Guest", even though `user` is "Kavi". Which line should be different?',
    ['const UserContext = createContext("Guest");', 'function Header() {', '  const user = useContext(UserContext);', '  return <h3>Hi, {user}</h3>;', '}', 'function App() {', '  const [user] = useState("Kavi");', '  return <Header />;', '}'],
    7,
    ['Where does Header get "Kavi" from?'],
    'Wrap it: `return <UserContext value={user}><Header /></UserContext>;`.'),

  // ── Chapter 13 — Custom Hooks ──
  R('react-c13-toggle', ['custom hooks', 'useState'], 'Write useToggle',
    'Custom hooks remove copy-paste: write the logic once, use it everywhere.',
    'Write `useToggle(initial)` that returns `[on, toggle]`. Use it twice in `App`: `#parcel` (starts No) and `#sugar` (starts Yes). Each must toggle on its own.',
    `// write useToggle here

function App() {
  const [parcel, setParcel] = useState(false);
  return (
    <div>
      <button id="parcel" onClick={() => setParcel(!parcel)}>Parcel: {parcel ? "Yes" : "No"}</button>
      <button id="sugar">Sugar: Yes</button>
    </div>
  );
}
`,
    `function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn(v => !v);
  return [on, toggle];
}

function App() {
  const [parcel, toggleParcel] = useToggle(false);
  const [sugar, toggleSugar] = useToggle(true);
  return (
    <div>
      <button id="parcel" onClick={toggleParcel}>Parcel: {parcel ? "Yes" : "No"}</button>
      <button id="sugar" onClick={toggleSugar}>Sugar: {sugar ? "Yes" : "No"}</button>
    </div>
  );
}
`,
    [T('Starts: parcel No, sugar Yes', txt('#parcel', 'No'), txt('#sugar', 'Yes')), T('Toggling parcel leaves sugar alone', click('#parcel'), txt('#parcel', 'Yes'), txt('#sugar', 'Yes')),
      T('Sugar toggles too', click('#sugar'), txt('#sugar', 'No')), T('useToggle is a hook used twice', uses('function\\s+useToggle', 'Write function useToggle(initial).'), uses('useToggle\\([^)]*\\)[\\s\\S]*useToggle\\(', 'Call useToggle for both buttons.'))],
    ['`function useToggle(initial = false) { const [on, setOn] = useState(initial); ... }`'],
    'Each call to a custom hook gets its own state. The hook shares logic, not data.'),
  R('react-c13-counter', ['custom hooks', 'limits'], 'useCounter With Limits',
    'Hooks that return objects ({ count, inc, dec }) read clearly and grow easily.',
    'Write `useCounter(start, { min, max })` returning `{ count, inc, dec }` that never goes past the limits. `App` uses min 1, max 3.',
    `function useCounter(start) {
  const [count, setCount] = useState(start);
  return { count, inc: () => setCount(count + 1), dec: () => setCount(count - 1) };
}

function App() {
  const qty = useCounter(1, { min: 1, max: 3 });
  return (
    <div>
      <button id="dec" onClick={qty.dec}>−</button>
      <b id="count">{qty.count}</b>
      <button id="inc" onClick={qty.inc}>+</button>
    </div>
  );
}
`,
    `function useCounter(start, { min = 0, max = 10 } = {}) {
  const [count, setCount] = useState(start);
  const inc = () => setCount(c => Math.min(max, c + 1));
  const dec = () => setCount(c => Math.max(min, c - 1));
  return { count, inc, dec };
}

function App() {
  const qty = useCounter(1, { min: 1, max: 3 });
  return (
    <div>
      <button id="dec" onClick={qty.dec}>−</button>
      <b id="count">{qty.count}</b>
      <button id="inc" onClick={qty.inc}>+</button>
    </div>
  );
}
`,
    [T('Starts at 1', txt('#count', '1')), T('Stops at 3', click('#inc'), click('#inc'), click('#inc'), click('#inc'), txt('#count', '3')), T('Stops at 1', click('#dec'), click('#dec'), click('#dec'), txt('#count', '1'))],
    ['Destructure the options: `{ min = 0, max = 10 } = {}`.', '`Math.min(max, c + 1)` and `Math.max(min, c - 1)`.'],
    'The rule lives in the hook, so every counter that uses it gets the limits for free.'),
  R('react-c13-storage', ['custom hooks', 'localStorage', 'lazy initial state'], 'Save the Name With useLocalStorage',
    'Saving drafts and settings across reloads is a real feature users notice.',
    'Write `useLocalStorage(key, initial)`: read the saved JSON once (lazy `useState`), and save `JSON.stringify(value)` in an effect whenever it changes. The page already saved `"Divya"` under `"staff"`.',
    `function useLocalStorage(key, initial) {
  const [value, setValue] = useState(initial);
  return [value, setValue];
}

function App() {
  const [name, setName] = useLocalStorage("staff", "");
  return <input id="name" value={name} onChange={e => setName(e.target.value)} />;
}
`,
    `function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue];
}

function App() {
  const [name, setName] = useLocalStorage("staff", "");
  return <input id="name" value={name} onChange={e => setName(e.target.value)} />;
}
`,
    [T('Reads the saved name', val('#name', 'Divya')), T('Saves new text', type('#name', 'Mani'), click('#peek'), txt('#peek-out', '"Mani"'))],
    ['`useState(() => ...)` runs the reader only once.', '`useEffect(() => localStorage.setItem(key, JSON.stringify(value)), [key, value]);`'],
    'Lazy initial state reads storage once; the effect writes after every change.',
    { html: '<script>localStorage.setItem("staff", JSON.stringify("Divya"));<\/script><p style="font-size:12px;color:#667">Storage check: <button id="peek" onclick="document.getElementById(\'peek-out\').textContent = localStorage.getItem(\'staff\')">Read storage</button> <code id="peek-out"></code></p>' }),
  M('react-kc-c13-rule', ['rules of hooks'], 'Which Rule of Hooks Is Broken?',
    'Breaking hook order causes "Rendered fewer hooks than expected" crashes.',
    'What is wrong with this component?',
    ['function Order({ isStaff }) {', '  if (isStaff) {', '    const [notes, setNotes] = useState("");', '  }', '  const [qty, setQty] = useState(1);', '}'],
    ['A hook is called inside a condition, so the order of hooks changes between renders',
      'useState cannot hold strings',
      'A component can\'t have two useState calls: put both values into one object instead',
      'Nothing; this is fine'],
    ['React matches hooks by their call order.'],
    'Call every hook at the top level, every render. Put the condition inside: use `notes` only when `isStaff`.'),
  S('react-c13-spot', ['rules of hooks', 'early return'], 'Spot the Conditional Hook',
    'An early return above a hook is the sneakiest way to break the rules of hooks.',
    'This crashes when `user` goes from null to a value. Which line must move above the `if`?',
    ['function Dashboard({ user }) {', '  if (!user) return <Login />;', '  const [tab, setTab] = useState("orders");', '  return <Tabs value={tab} onChange={setTab} />;', '}'],
    2,
    ['Hooks must run on every render, before any return.'],
    'Move `useState` above the `if (!user) return ...` line.'),

  // ── Chapter 14 — Performance ──
  R('react-c14-memo', ['memo', 're-renders'], 'Stop the Extra Re-render With memo',
    'memo is the first performance tool you reach for when a big child re-renders for nothing.',
    'Typing a note re-renders `MenuList` (see the `[n]` counter). Wrap `MenuList` in `memo` so it renders only once while you type.',
    `let listRenders = 0;
const MENU = ["Tea", "Coffee", "Vada"];

function MenuList({ items }) {
  listRenders++;
  return <ul>{items.map(i => <li key={i}>{i}</li>)}<li id="lr">[{listRenders}]</li></ul>;
}

function App() {
  const [note, setNote] = useState("");
  return (
    <div>
      <input id="note" value={note} onChange={e => setNote(e.target.value)} />
      <MenuList items={MENU} />
    </div>
  );
}
`,
    `let listRenders = 0;
const MENU = ["Tea", "Coffee", "Vada"];

const MenuList = memo(function MenuList({ items }) {
  listRenders++;
  return <ul>{items.map(i => <li key={i}>{i}</li>)}<li id="lr">[{listRenders}]</li></ul>;
});

function App() {
  const [note, setNote] = useState("");
  return (
    <div>
      <input id="note" value={note} onChange={e => setNote(e.target.value)} />
      <MenuList items={MENU} />
    </div>
  );
}
`,
    [T('After typing, the list rendered only once', type('#note', 'h'), type('#note', 'hi'), txt('#lr', '[1]')), T('Uses memo', uses('memo\\(', 'Wrap the component: const MenuList = memo(function MenuList(...) {...});'))],
    ['`const MenuList = memo(function MenuList({ items }) { ... });`', '`MENU` is defined outside, so the prop is the same each time.'],
    'memo skips the render when every prop is the same as last time.'),
  R('react-c14-usememo', ['useMemo', 'expensive calculations'], 'Filter Only When the Search Changes',
    'useMemo stops slow calculations from running on unrelated renders (like a theme switch).',
    '`slowFilter` runs on every render (see `#runs`). Wrap it in `useMemo` so the theme button doesn\'t re-run it; only a new search does.',
    `let runs = 0;
const ITEMS = ["Masala Tea", "Ginger Tea", "Filter Coffee", "Medu Vada"];
function slowFilter(q) {
  runs++;
  return ITEMS.filter(i => i.toLowerCase().includes(q.toLowerCase()));
}

function App() {
  const [q, setQ] = useState("");
  const [dark, setDark] = useState(false);
  const shown = slowFilter(q);
  return (
    <div style={{ background: dark ? "#222" : "#fff", color: dark ? "#fff" : "#000" }}>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <button id="theme" onClick={() => setDark(!dark)}>Theme</button>
      <ul>{shown.map(i => <li key={i}>{i}</li>)}</ul>
      <p id="runs">[{runs}]</p>
    </div>
  );
}
`,
    `let runs = 0;
const ITEMS = ["Masala Tea", "Ginger Tea", "Filter Coffee", "Medu Vada"];
function slowFilter(q) {
  runs++;
  return ITEMS.filter(i => i.toLowerCase().includes(q.toLowerCase()));
}

function App() {
  const [q, setQ] = useState("");
  const [dark, setDark] = useState(false);
  const shown = useMemo(() => slowFilter(q), [q]);
  return (
    <div style={{ background: dark ? "#222" : "#fff", color: dark ? "#fff" : "#000" }}>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <button id="theme" onClick={() => setDark(!dark)}>Theme</button>
      <ul>{shown.map(i => <li key={i}>{i}</li>)}</ul>
      <p id="runs">[{runs}]</p>
    </div>
  );
}
`,
    [T('Theme clicks don\'t re-filter', click('#theme'), click('#theme'), txt('#runs', '[1]')), T('A new search filters again', type('#q', 'tea'), txt('#runs', '[2]'), count('li', 2))],
    ['`const shown = useMemo(() => slowFilter(q), [q]);`'],
    'useMemo keeps the last result and recalculates only when a dependency (`q`) changes.'),
  R('react-c14-statedown', ['state placement', 'performance'], 'Move the State Down',
    'Moving state into the component that uses it is the cheapest performance fix: no memo needed.',
    'Typing re-renders `BigMenu` because the note state lives in `App`. Move the input and its state into a new `NoteBox` component. Don\'t use `memo`.',
    `let bigRenders = 0;
function BigMenu() {
  bigRenders++;
  return <p id="big">Big menu [{bigRenders}]</p>;
}

function App() {
  const [note, setNote] = useState("");
  return (
    <div>
      <input id="note" value={note} onChange={e => setNote(e.target.value)} />
      <BigMenu />
    </div>
  );
}
`,
    `let bigRenders = 0;
function BigMenu() {
  bigRenders++;
  return <p id="big">Big menu [{bigRenders}]</p>;
}

function NoteBox() {
  const [note, setNote] = useState("");
  return <input id="note" value={note} onChange={e => setNote(e.target.value)} />;
}

function App() {
  return (
    <div>
      <NoteBox />
      <BigMenu />
    </div>
  );
}
`,
    [T('Typing still works', type('#note', 'abc'), val('#note', 'abc')), T('BigMenu rendered once', txt('#big', '[1]')), T('No memo needed', avoid('memo('))],
    ['Make `function NoteBox()` with the `useState` and the `<input>` inside.'],
    'Only the component whose state changed (and its children) re-render. `BigMenu` is now a sibling.'),
  M('react-kc-c14-usememo', ['useMemo', 'premature optimisation'], 'Does This Need useMemo?',
    'Over-memoising adds bugs and cost without speed. Knowing when not to is a senior skill.',
    'Should this be wrapped in `useMemo`?',
    ['const total = price * qty;'],
    ['No: it\'s a tiny calculation; useMemo would cost more than it saves',
      'Yes: every calculation in a component should be memoised, because it runs again on each render',
      'Yes: otherwise total is wrong',
      'Only inside useEffect'],
    ['How slow is one multiplication?'],
    'Memoise only slow work (big filters/sorts) or values passed to memo children. Measure first.'),
  S('react-c14-spot', ['memo', 'props identity'], 'Spot the memo That Never Works',
    'A new function or object prop each render silently defeats memo.',
    '`MenuList` is wrapped in `memo` but still re-renders on every keystroke. Which line causes it?',
    ['const MenuList = memo(function MenuList({ items, onPick }) { /* ... */ });', 'function App() {', '  const [note, setNote] = useState("");', '  return (', '    <div>', '      <input value={note} onChange={e => setNote(e.target.value)} />', '      <MenuList items={MENU} onPick={name => console.log(name)} />', '    </div>', '  );', '}'],
    6,
    ['Is every prop the same object as last render?'],
    'The arrow function is new each render. Use `const onPick = useCallback(name => ..., [])` and pass `onPick`.'),

  // ── Chapter 15 — Routing ──
  R('react-c15-pages', ['routing', 'conditional rendering'], 'Show the Right Page',
    'A router is just "URL → component". Building one shows there\'s no magic.',
    'Clicking `#nav-menu`, `#nav-cart`, `#nav-about` should set `path` to `/`, `/cart`, `/about` and show the matching page in `#page`.',
    `function Menu() { return <p>Menu page</p>; }
function Cart() { return <p>Cart page</p>; }
function About() { return <p>About page</p>; }

function App() {
  const [path, setPath] = useState("/");
  return (
    <div>
      <nav>
        <button id="nav-menu">Menu</button>
        <button id="nav-cart">Cart</button>
        <button id="nav-about">About</button>
      </nav>
      <div id="page"><Menu /></div>
    </div>
  );
}
`,
    `function Menu() { return <p>Menu page</p>; }
function Cart() { return <p>Cart page</p>; }
function About() { return <p>About page</p>; }

const ROUTES = { "/": Menu, "/cart": Cart, "/about": About };

function App() {
  const [path, setPath] = useState("/");
  const Page = ROUTES[path];
  return (
    <div>
      <nav>
        <button id="nav-menu" onClick={() => setPath("/")}>Menu</button>
        <button id="nav-cart" onClick={() => setPath("/cart")}>Cart</button>
        <button id="nav-about" onClick={() => setPath("/about")}>About</button>
      </nav>
      <div id="page"><Page /></div>
    </div>
  );
}
`,
    [T('Starts on the menu', txt('#page', 'Menu page')), T('Cart', click('#nav-cart'), txt('#page', 'Cart page')), T('About', click('#nav-about'), txt('#page', 'About page')), T('Back to menu', click('#nav-menu'), txt('#page', 'Menu page'))],
    ['A map `{ "/": Menu, ... }` and `const Page = ROUTES[path];`', 'Then `<Page />`.'],
    'Routing is state (the path) → component. Libraries add the URL bar, links and params on top.'),
  R('react-c15-404', ['routing', 'fallback'], 'A 404 Page',
    'Unknown URLs happen (typos, old links). A friendly 404 beats a crash.',
    'Clicking `#nav-oops` crashes the app: `ROUTES["/oops"]` is undefined. Show `<p>404: page not found</p>` in `#page` for unknown paths.',
    `function Menu() { return <p>Menu page</p>; }
const ROUTES = { "/": Menu };

function App() {
  const [path, setPath] = useState("/");
  const Page = ROUTES[path];
  return (
    <div>
      <button id="nav-menu" onClick={() => setPath("/")}>Menu</button>
      <button id="nav-oops" onClick={() => setPath("/oops")}>Old link</button>
      <div id="page"><Page /></div>
    </div>
  );
}
`,
    `function Menu() { return <p>Menu page</p>; }
function NotFound() { return <p>404: page not found</p>; }
const ROUTES = { "/": Menu };

function App() {
  const [path, setPath] = useState("/");
  const Page = ROUTES[path] ?? NotFound;
  return (
    <div>
      <button id="nav-menu" onClick={() => setPath("/")}>Menu</button>
      <button id="nav-oops" onClick={() => setPath("/oops")}>Old link</button>
      <div id="page"><Page /></div>
    </div>
  );
}
`,
    [T('Unknown path shows 404', click('#nav-oops'), txt('#page', '404')), T('Menu still works after', click('#nav-menu'), txt('#page', 'Menu page'))],
    ['`const Page = ROUTES[path] ?? NotFound;`'],
    'A fallback route is React Router\'s `path="*"`.'),
  R('react-c15-param', ['route params', 'types'], 'Read the Item Id From the Path',
    'Params are always strings. Comparing them with number ids is a very common routing bug.',
    'For `/item/3`, `#item` should show `Vada costs ₹12`; for an unknown id, `No item 9`. Fix `itemIdFrom` (it returns a string) so the item is found.',
    `const MENU = [{ id: 1, name: "Tea", price: 15 }, { id: 2, name: "Coffee", price: 20 }, { id: 3, name: "Vada", price: 12 }];

function itemIdFrom(path) {
  return path.split("/")[2];
}

function App() {
  const [path, setPath] = useState("/item/1");
  const id = itemIdFrom(path);
  const item = MENU.find(m => m.id === id);
  return (
    <div>
      <button id="go-3" onClick={() => setPath("/item/3")}>Vada</button>
      <button id="go-9" onClick={() => setPath("/item/9")}>Item 9</button>
      <p id="item">{item ? item.name + " costs ₹" + item.price : "No item " + id}</p>
    </div>
  );
}
`,
    `const MENU = [{ id: 1, name: "Tea", price: 15 }, { id: 2, name: "Coffee", price: 20 }, { id: 3, name: "Vada", price: 12 }];

function itemIdFrom(path) {
  return Number(path.split("/")[2]);
}

function App() {
  const [path, setPath] = useState("/item/1");
  const id = itemIdFrom(path);
  const item = MENU.find(m => m.id === id);
  return (
    <div>
      <button id="go-3" onClick={() => setPath("/item/3")}>Vada</button>
      <button id="go-9" onClick={() => setPath("/item/9")}>Item 9</button>
      <p id="item">{item ? item.name + " costs ₹" + item.price : "No item " + id}</p>
    </div>
  );
}
`,
    [T('/item/1 is Tea', txt('#item', 'Tea costs ₹15')), T('/item/3 is Vada', click('#go-3'), txt('#item', 'Vada costs ₹12')), T('/item/9 is not found', click('#go-9'), txt('#item', 'No item 9'))],
    ['`"3" === 3` is false.', 'Convert: `Number(...)`.'],
    'URL parts are text. Convert once, where you read the param.'),
  M('react-kc-c15-link', ['routing', 'Link'], 'Link or a Tag?',
    'A plain <a> in a React Router app reloads the page and wipes all state.',
    'In a React Router app, what happens with `<a href="/cart">Cart</a>`?',
    null,
    ['The browser does a full page reload, so app state (like the cart) is lost; use <Link to="/cart">',
      'It works the same as <Link>: React Router catches every click on a link in the page and changes only the parts that differ',
      'It throws an error',
      'It opens a new tab'],
    ['Who handles the click: the browser or the router?'],
    '`<Link>` changes the URL with the History API and lets React swap components, with no reload.'),
  S('react-c15-spot', ['route params', 'types'], 'Spot the String Id Bug',
    'This bug shows "Item not found" for every item, even ones that exist.',
    'Every item page says "Not found". Which line has the bug?',
    ['function ItemPage() {', '  const { id } = useParams();', '  const item = MENU.find(m => m.id === id);', '  if (!item) return <p>Not found</p>;', '  return <h3>{item.name}</h3>;', '}'],
    2,
    ['`id` from the URL is a string; `m.id` is a number.'],
    'Use `m.id === Number(id)`.'),

  // ── Chapter 16 — React + TypeScript ──
  X('react-c16-props', ['props types', 'optional props', 'function props'], 'Type the MenuCard Props',
    'Typed props turn "₹undefined in production" into a red line in the editor.',
    'Replace `any` with a real `MenuCardProps` type: `name` string, `price` number, `veg` optional boolean, `onAdd` a function that takes a string and returns nothing. Keep `label` working.',
    'function label(p: MenuCardProps): string',
    `type MenuCardProps = any;

function label(p: MenuCardProps): string {
  return p.name + " ₹" + p.price + (p.veg === false ? "" : " 🟢");
}
`,
    `type MenuCardProps = {
  name: string;
  price: number;
  veg?: boolean;
  onAdd: (name: string) => void;
};

function label(p: MenuCardProps): string {
  return p.name + " ₹" + p.price + (p.veg === false ? "" : " 🟢");
}
`,
    [run('return label({ name: "Tea", price: 15, onAdd: () => {} });', 'Tea ₹15 🟢', 'veg by default'),
      run('return label({ name: "Egg Puff", price: 25, veg: false, onAdd: () => {} });', 'Egg Puff ₹25', 'non-veg'),
      ok('const p: MenuCardProps = { name: "Tea", price: 15, onAdd: n => console.log(n.toUpperCase()) };', 'veg is optional; onAdd gets a string'),
      no('const p: MenuCardProps = { name: "Tea", price: "15", onAdd: () => {} };', 'price must be a number'),
      no('const p: MenuCardProps = { name: "Tea", price: 15 };', 'onAdd is required'),
      no('const p: MenuCardProps = { name: "Tea", price: 15, veg: "yes", onAdd: () => {} };', 'veg must be a boolean'), noAny],
    ['`veg?: boolean` makes it optional.', 'A function type: `onAdd: (name: string) => void`.'],
    'In a .tsx file you write `function MenuCard({ name, price, veg = true, onAdd }: MenuCardProps)` and every `<MenuCard ...>` is checked.'),
  X('react-c16-actions', ['discriminated union', 'reducer', 'useReducer'], 'Type the Cart Actions',
    'Typed actions make reducers safe: a typo in an action type is caught before it runs.',
    'Write `type Action` as a union: `{ type: "add"; name: string }` | `{ type: "remove"; name: string }` | `{ type: "clear" }`. Then complete `cartReducer` (add increases qty if present).',
    'function cartReducer(state: CartItem[], action: Action): CartItem[]',
    `type CartItem = { name: string; qty: number };
type Action = any;

function cartReducer(state: CartItem[], action: Action): CartItem[] {
  return state;
}
`,
    `type CartItem = { name: string; qty: number };
type Action =
  | { type: "add"; name: string }
  | { type: "remove"; name: string }
  | { type: "clear" };

function cartReducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case "add": {
      const found = state.some(i => i.name === action.name);
      return found
        ? state.map(i => (i.name === action.name ? { ...i, qty: i.qty + 1 } : i))
        : [...state, { name: action.name, qty: 1 }];
    }
    case "remove":
      return state.filter(i => i.name !== action.name);
    case "clear":
      return [];
  }
}
`,
    [run('let s = cartReducer([], { type: "add", name: "Tea" }); s = cartReducer(s, { type: "add", name: "Tea" }); s = cartReducer(s, { type: "add", name: "Vada" }); return s;', [{ name: 'Tea', qty: 2 }, { name: 'Vada', qty: 1 }], 'add merges'),
      run('return cartReducer([{ name: "Tea", qty: 1 }, { name: "Vada", qty: 1 }], { type: "remove", name: "Tea" });', [{ name: 'Vada', qty: 1 }], 'remove'),
      run('return cartReducer([{ name: "Tea", qty: 1 }], { type: "clear" });', [], 'clear'),
      run('const s0 = [{ name: "Tea", qty: 1 }]; cartReducer(s0, { type: "add", name: "Tea" }); return s0[0].qty;', 1, 'no mutation'),
      no('cartReducer([], { type: "ad", name: "Tea" });', 'A typo in type is an error'),
      no('cartReducer([], { type: "add" });', 'add needs a name'),
      no('cartReducer([], { type: "clear", name: "x" });', 'clear takes no name'), noAny],
    ['Union with `|`, one object type per action.', '`switch (action.type)` narrows each case.'],
    'This is exactly `useReducer(cartReducer, [])` in a .tsx file: `dispatch` only accepts valid actions.'),
  X('react-c16-status', ['discriminated union', 'loading state'], 'Type the Loading State',
    'One status union removes impossible states like "loading and error at once".',
    'Write `type MenuState` = `{ status: "loading" }` | `{ status: "error"; message: string }` | `{ status: "done"; items: string[] }`, and `view(s)` returning `"Loading…"`, `"Error: <message>"`, or the items joined with `", "` (or `"No items"` if empty).',
    'function view(s: MenuState): string',
    `type MenuState = any;

function view(s: MenuState): string {
  return "";
}
`,
    `type MenuState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; items: string[] };

function view(s: MenuState): string {
  switch (s.status) {
    case "loading": return "Loading…";
    case "error": return "Error: " + s.message;
    case "done": return s.items.length ? s.items.join(", ") : "No items";
  }
}
`,
    [run('return view({ status: "loading" });', 'Loading…', 'loading'),
      run('return view({ status: "error", message: "Server is down" });', 'Error: Server is down', 'error'),
      run('return view({ status: "done", items: ["Tea", "Vada"] });', 'Tea, Vada', 'done'),
      run('return view({ status: "done", items: [] });', 'No items', 'empty'),
      no('view({ status: "done" });', 'done needs items'),
      no('view({ status: "loading", items: [] });', 'loading has no items'),
      no('view({ status: "error" });', 'error needs a message'), noAny],
    ['Three object types joined with `|`, each with a literal `status`.'],
    'In React: `const [state, setState] = useState<MenuState>({ status: "loading" });` and the JSX switches on `state.status`.'),
  M('react-kc-c16-usestate', ['useState', 'generics'], 'Which useState Needs a Type?',
    'Most useState calls infer their type. Knowing the two that don\'t saves confusing errors.',
    'Which `useState` call needs an explicit type argument?',
    null,
    ['const [user, setUser] = useState<User | null>(null);',
      'const [count, setCount] = useState(0);',
      'const [name, setName] = useState("");',
      'const [open, setOpen] = useState(false);'],
    ['What can TypeScript learn from `null` alone?'],
    'Starting with `null` or `[]` tells TS nothing about the real shape, so you say it: `useState<User | null>(null)`, `useState<Item[]>([])`.'),
  S('react-c16-spot', ['useState', 'never[]'], 'Spot the never[] State',
    '`useState([])` in TypeScript makes an array of `never`, so adding anything is an error.',
    '`setItems([...items, item])` shows "Type CartItem is not assignable to type never". Which line should change?',
    ['type CartItem = { name: string; qty: number };', 'function Cart() {', '  const [items, setItems] = useState([]);', '  const add = (item: CartItem) => setItems([...items, item]);', '  return <p>{items.length}</p>;', '}'],
    2,
    ['What type does `[]` give TypeScript?'],
    'Write `useState<CartItem[]>([])`.'),

  // ── Chapter 17 — Debugging, Testing and Judging AI Code ──
  R('react-c17-rerender', ['debugging', 'event handlers'], 'Fix the Too Many Re-renders',
    '"Too many re-renders" is one of the first React errors everyone meets. Reading it is a skill.',
    'This crashes with "Too many re-renders". Fix it so the menu (`#menu`) opens only when `#open` is clicked.',
    `function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button id="open" onClick={setOpen(true)}>Show menu</button>
      {open && <ul id="menu"><li>Tea</li><li>Vada</li></ul>}
    </div>
  );
}
`,
    `function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button id="open" onClick={() => setOpen(true)}>Show menu</button>
      {open && <ul id="menu"><li>Tea</li><li>Vada</li></ul>}
    </div>
  );
}
`,
    [T('Closed at first', has('#open'), none('#menu')), T('Opens on click', click('#open'), has('#menu'))],
    ['`setOpen(true)` runs during render. Pass a function instead.'],
    '`onClick={() => setOpen(true)}` waits for the click. Calling the setter while rendering re-renders forever.'),
  R('react-c17-total', ['debugging', 'types'], 'Fix the String Total',
    '"₹01515" is a real production bug: prices from forms and APIs often arrive as strings.',
    'Prices come from the API as strings, so the total becomes text glued together. Fix the total so Tea + Tea shows `₹30`.',
    `const MENU = [{ name: "Tea", price: "15" }, { name: "Vada", price: "12" }];

function App() {
  const [cart, setCart] = useState([]);
  const total = cart.reduce((sum, item) => sum + item.price, 0);
  return (
    <div>
      {MENU.map(m => <button key={m.name} id={m.name.toLowerCase()} onClick={() => setCart([...cart, m])}>{m.name}</button>)}
      <p id="total">Total: ₹{total}</p>
    </div>
  );
}
`,
    `const MENU = [{ name: "Tea", price: "15" }, { name: "Vada", price: "12" }];

function App() {
  const [cart, setCart] = useState([]);
  const total = cart.reduce((sum, item) => sum + Number(item.price), 0);
  return (
    <div>
      {MENU.map(m => <button key={m.name} id={m.name.toLowerCase()} onClick={() => setCart([...cart, m])}>{m.name}</button>)}
      <p id="total">Total: ₹{total}</p>
    </div>
  );
}
`,
    [T('Tea + Tea = ₹30', click('#tea'), click('#tea'), txt('#total', 'Total: ₹30')), T('+ Vada = ₹42', click('#vada'), txt('#total', 'Total: ₹42'))],
    ['`0 + "15"` is `"015"`.', 'Convert with `Number(item.price)`.'],
    'Odd output (₹01515) is a clue: strings were joined. Convert at the boundary, or better, fix the data when it arrives.'),
  R('react-c17-label', ['accessibility', 'labels', 'buttons'], 'Fix the Missing Label',
    'Inaccessible forms lock out screen-reader and keyboard users, and fail audits.',
    'Fix three accessibility problems:\n- give `#cust` a real `<label htmlFor="cust">`\n- make "Place order" a `<button id="place">` (not a div)\n- give the image `alt="A glass of tea"`\nClicking `#place` still shows `Order placed` in `#msg`.',
    `function App() {
  const [msg, setMsg] = useState("");
  return (
    <div>
      <img src="lessons/img/tea.svg" width="40" />
      <input id="cust" placeholder="Name" />
      <div id="place" onClick={() => setMsg("Order placed")}>Place order</div>
      <p id="msg" role="status">{msg}</p>
    </div>
  );
}
`,
    `function App() {
  const [msg, setMsg] = useState("");
  return (
    <div>
      <img src="lessons/img/tea.svg" width="40" alt="A glass of tea" />
      <label htmlFor="cust">Customer name</label>
      <input id="cust" placeholder="Name" />
      <button id="place" onClick={() => setMsg("Order placed")}>Place order</button>
      <p id="msg" role="status">{msg}</p>
    </div>
  );
}
`,
    [T('The input has a label', has('label[for="cust"]')), T('Place order is a real button', has('button#place')), T('The image has alt text', attr('img', 'alt', 'tea')),
      T('It still works', click('#place'), txt('#msg', 'Order placed'))],
    ['`<label htmlFor="cust">` (JSX spelling).', 'A `<button>` gets keyboard and screen-reader support for free.'],
    'Native elements bring accessibility built in. A div with onClick has no role, no focus and no Enter key.'),
  M('react-kc-c17-query', ['testing', 'React Testing Library'], 'Which Query Should a Test Use?',
    'Tests that find elements like users do stay green through refactors and catch a11y bugs.',
    'In React Testing Library, which query is the best default for finding the "Add tea" button?',
    null,
    ['screen.getByRole("button", { name: "Add tea" })',
      'container.querySelector(".btn-primary")',
      'screen.getByTestId("add-btn")',
      'document.getElementsByTagName("button")[0]'],
    ['Test the way a user (or screen reader) finds things.'],
    'getByRole matches what assistive tech sees, so the test also proves the button is accessible.'),
  R('react-c17-review', ['code review', 'AI-written code', 'derived state'], 'Review the AI Component',
    'AI writes React fast, with the same classic mistakes. Spotting and fixing them is the job.',
    'An AI wrote this search. Typing "tea" shows the wrong results (it filters with the old text). Fix it:\n- remove the `shown` state; calculate it from `q`\n- use the item as the `key`, not the index\n- wrap the input in a `<label>`',
    `const ITEMS = ["Masala Tea", "Filter Coffee", "Ginger Tea", "Medu Vada"];

function App() {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(ITEMS);
  function onChange(e) {
    setQ(e.target.value);
    setShown(ITEMS.filter(i => i.toLowerCase().includes(q.toLowerCase())));
  }
  return (
    <div>
      <input id="q" value={q} onChange={onChange} placeholder="Search" />
      <ul id="list">{shown.map((item, index) => <li key={index}>{item}</li>)}</ul>
    </div>
  );
}
`,
    `const ITEMS = ["Masala Tea", "Filter Coffee", "Ginger Tea", "Medu Vada"];

function App() {
  const [q, setQ] = useState("");
  const shown = ITEMS.filter(i => i.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <label>Search <input id="q" value={q} onChange={e => setQ(e.target.value)} /></label>
      <ul id="list">{shown.map(item => <li key={item}>{item}</li>)}</ul>
    </div>
  );
}
`,
    [T('"tea" shows the 2 teas', type('#q', 'tea'), count('#list li', 2)), T('No duplicated state', avoid('setShown')), T('No index keys', avoid('key={index}')), T('The input is labelled', has('label #q'))],
    ['In `onChange`, `q` is still the old value.', 'Derived data needs no state: `const shown = ITEMS.filter(...)`.'],
    'Three classic AI-code smells: duplicated state, index keys, no label. The first one was a real bug.',
    { difficulty: 'medium' }),

  // ── Chapter 18 — Projects, Capstone and Final ──
  R('react-c18-todo', ['project', 'lists', 'forms', 'filters'], 'Project: Todo With Filters',
    'Todo apps cover add, toggle, delete and filter: the CRUD loop of every real app.',
    'Build a todo list:\n- `<form id="add">` with `#text`: adds a todo (ignore empty), then clears the input\n- `<ul id="todos">`: each `li` has a checkbox `.done` and a button `.del`\n- filter buttons `#f-all`, `#f-active`, `#f-done`\n- `#left` shows `N left` (not done)',
    `function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  return (
    <div>
      <form id="add">
        <input id="text" value={text} onChange={e => setText(e.target.value)} />
        <button>Add</button>
      </form>
      <ul id="todos"></ul>
      <p id="left">0 left</p>
    </div>
  );
}
`,
    `let nextId = 1;

function App() {
  const [todos, setTodos] = useState([]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");

  function add(e) {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: nextId++, text: text.trim(), done: false }]);
    setText("");
  }
  const toggle = id => setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = id => setTodos(todos.filter(t => t.id !== id));
  const shown = todos.filter(t => filter === "all" || (filter === "done" ? t.done : !t.done));

  return (
    <div>
      <form id="add" onSubmit={add}>
        <input id="text" value={text} onChange={e => setText(e.target.value)} />
        <button>Add</button>
      </form>
      <button id="f-all" onClick={() => setFilter("all")}>All</button>
      <button id="f-active" onClick={() => setFilter("active")}>Active</button>
      <button id="f-done" onClick={() => setFilter("done")}>Done</button>
      <ul id="todos">
        {shown.map(t => (
          <li key={t.id}>
            <input type="checkbox" className="done" checked={t.done} onChange={() => toggle(t.id)} /> {t.text}
            <button className="del" onClick={() => remove(t.id)}>✕</button>
          </li>
        ))}
      </ul>
      <p id="left">{todos.filter(t => !t.done).length} left</p>
    </div>
  );
}
`,
    [T('Adds two todos', type('#text', 'Boil milk'), submit('#add'), type('#text', 'Fry vada'), submit('#add'), count('#todos li', 2), txt('#left', '2 left')),
      T('Clears the input and ignores empty', val('#text', ''), submit('#add'), count('#todos li', 2)),
      T('Ticking one: 1 left', click('#todos li:first-child .done'), txt('#left', '1 left')),
      T('Done filter shows the ticked one', click('#f-done'), count('#todos li', 1), txt('#todos li', 'Boil milk')),
      T('Active filter shows the other', click('#f-active'), count('#todos li', 1), txt('#todos li', 'Fry vada')),
      T('Delete works', click('#f-all'), click('#todos li:first-child .del'), count('#todos li', 1), txt('#todos li', 'Fry vada'))],
    ['Each todo: `{ id, text, done }`.', 'Filtered list is derived: `todos.filter(...)`.'],
    'Add/toggle/delete without mutation, a derived filtered list and a derived count: the core of every CRUD screen.',
    PROJECT),
  R('react-c18-search', ['project', 'fetching', 'race conditions'], 'Project: Live Search',
    'Search-as-you-type with a server is in almost every product, and it\'s full of timing bugs.',
    'Build live search with `searchApi(q)` (short queries answer slowly):\n- `#q` input\n- `#status`: `Searching…` while waiting, then `N found`\n- `<ul id="results">` with the matches\n- old answers must never overwrite newer ones',
    `const DB = ["Masala Tea", "Ginger Tea", "Filter Coffee", "Medu Vada", "Onion Bajji", "Rose Milk"];
const searchApi = q => new Promise(res =>
  setTimeout(() => res(DB.filter(x => x.toLowerCase().includes(q.toLowerCase()))), q.length <= 1 ? 500 : 100));

function App() {
  return <input id="q" />;
}
`,
    `const DB = ["Masala Tea", "Ginger Tea", "Filter Coffee", "Medu Vada", "Onion Bajji", "Rose Milk"];
const searchApi = q => new Promise(res =>
  setTimeout(() => res(DB.filter(x => x.toLowerCase().includes(q.toLowerCase()))), q.length <= 1 ? 500 : 100));

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    searchApi(q).then(r => {
      if (!ignore) { setResults(r); setLoading(false); }
    });
    return () => { ignore = true; };
  }, [q]);

  return (
    <div>
      <label>Search <input id="q" value={q} onChange={e => setQ(e.target.value)} /></label>
      <p id="status">{loading ? "Searching…" : results.length + " found"}</p>
      <ul id="results">{results.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
`,
    [T('Shows Searching… first', txt('#status', 'Searching')), T('Then all 6', wait(700), txt('#status', '6 found'), count('#results li', 6)),
      T('"R" then "Rose" ends with only Rose Milk', type('#q', 'R'), type('#q', 'Rose'), wait(900), count('#results li', 1), txt('#results li', 'Rose Milk'), txt('#status', '1 found'))],
    ['Three pieces of state: q, results, loading.', 'An `ignore` flag in the effect cleanup drops old answers.'],
    'Loading state + effect cleanup is the full pattern. Libraries like TanStack Query do this (and caching) for you.',
    PROJECT),
  R('react-c18-wizard', ['project', 'multi-step form', 'validation'], 'Project: Multi-Step Form',
    'Checkout and sign-up flows are multi-step forms with validation between steps.',
    'Build a 3-step order form. `#step` shows `Step N of 3`.\n- Step 1: `#name`, `#phone`. `#next` shows `#error` unless the name is filled and the phone is exactly 10 digits.\n- Step 2: select `#item` (Tea/Coffee) and `#qty`. `#next` goes on.\n- Step 3: `#done` shows `<qty> × <item> for <name>`.\nKeep all fields in one state object.',
    `function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", phone: "", item: "Tea", qty: 1 });
  return (
    <div>
      <p id="step">Step {step} of 3</p>
      <button id="next" onClick={() => setStep(step + 1)}>Next</button>
    </div>
  );
}
`,
    `function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", phone: "", item: "Tea", qty: 1 });
  const [error, setError] = useState("");
  const set = e => setForm({ ...form, [e.target.name]: e.target.value });

  function next() {
    if (step === 1 && (!form.name.trim() || !/^\\d{10}$/.test(form.phone))) {
      setError("Enter a name and a 10-digit phone");
      return;
    }
    setError("");
    setStep(step + 1);
  }

  return (
    <div>
      <p id="step">Step {step} of 3</p>
      {step === 1 && (
        <>
          <label>Name <input id="name" name="name" value={form.name} onChange={set} /></label>
          <label>Phone <input id="phone" name="phone" value={form.phone} onChange={set} /></label>
        </>
      )}
      {step === 2 && (
        <>
          <select id="item" name="item" value={form.item} onChange={set}>
            <option>Tea</option>
            <option>Coffee</option>
          </select>
          <input id="qty" name="qty" type="number" min="1" value={form.qty} onChange={set} />
        </>
      )}
      {step === 3 && <p id="done">{form.qty} × {form.item} for {form.name}</p>}
      {error && <p id="error" role="alert">{error}</p>}
      {step < 3 && <button id="next" onClick={next}>Next</button>}
    </div>
  );
}
`,
    [T('Empty step 1 shows an error', click('#next'), has('#error'), txt('#step', 'Step 1 of 3')),
      T('A short phone is rejected', type('#name', 'Ravi'), type('#phone', '98765'), click('#next'), has('#error'), txt('#step', 'Step 1')),
      T('A valid phone moves to step 2', type('#phone', '9876543210'), click('#next'), txt('#step', 'Step 2 of 3'), none('#error')),
      T('Step 3 sums it up', type('#item', 'Coffee'), type('#qty', '2'), click('#next'), txt('#done', '2 × Coffee for Ravi'))],
    ['One object + `[e.target.name]: e.target.value` handles every field.', 'Validate in `next()` before `setStep`.', 'Phone check: `/^\\d{10}$/.test(phone)`.'],
    'All data lives in the parent, so moving between steps never loses it.',
    PROJECT),
  R('react-c18-capstone', ['capstone', 'useReducer', 'context', 'derived state'], 'Capstone: Kavi\'s Order App',
    'This is the whole track in one small app: data → components, state, reducer, derived totals and a clean flow.',
    'Build the order app with `MENU`:\n- `#veg` checkbox: show veg items only\n- `<ul id="menu">`: one `li` per item with a `.add` button\n- the cart is a **`useReducer`**: `<ul id="cart">` lines `Name × qty`, each with a `.dec` button (qty 0 removes the line)\n- `#empty` shows `Cart is empty` when there are no lines\n- `#total` shows `Total: ₹N`\n- `#place` shows `#placed` with `Order placed: ₹N` and empties the cart',
    `const MENU = [
  { id: 1, name: "Masala Tea", price: 15, veg: true },
  { id: 2, name: "Filter Coffee", price: 20, veg: true },
  { id: 3, name: "Egg Puff", price: 25, veg: false },
  { id: 4, name: "Medu Vada", price: 12, veg: true },
];

function App() {
  return <h3>Kavi's Tea Kadai</h3>;
}
`,
    `const MENU = [
  { id: 1, name: "Masala Tea", price: 15, veg: true },
  { id: 2, name: "Filter Coffee", price: 20, veg: true },
  { id: 3, name: "Egg Puff", price: 25, veg: false },
  { id: 4, name: "Medu Vada", price: 12, veg: true },
];

function cartReducer(cart, action) {
  switch (action.type) {
    case "add": {
      const found = cart.find(l => l.id === action.item.id);
      if (found) return cart.map(l => (l.id === found.id ? { ...l, qty: l.qty + 1 } : l));
      return [...cart, { ...action.item, qty: 1 }];
    }
    case "dec":
      return cart.map(l => (l.id === action.id ? { ...l, qty: l.qty - 1 } : l)).filter(l => l.qty > 0);
    case "clear":
      return [];
    default:
      return cart;
  }
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  const [vegOnly, setVegOnly] = useState(false);
  const [placed, setPlaced] = useState("");
  const shown = MENU.filter(m => !vegOnly || m.veg);
  const total = cart.reduce((s, l) => s + l.price * l.qty, 0);

  function place() {
    setPlaced("Order placed: ₹" + total);
    dispatch({ type: "clear" });
  }

  return (
    <div>
      <h3>Kavi's Tea Kadai</h3>
      <label><input id="veg" type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      <ul id="menu">
        {shown.map(m => (
          <li key={m.id}>{m.name} ₹{m.price} <button className="add" onClick={() => { setPlaced(""); dispatch({ type: "add", item: m }); }}>+</button></li>
        ))}
      </ul>
      {cart.length === 0 ? <p id="empty">Cart is empty</p> : (
        <ul id="cart">
          {cart.map(l => (
            <li key={l.id}>{l.name} × {l.qty} <button className="dec" onClick={() => dispatch({ type: "dec", id: l.id })}>−</button></li>
          ))}
        </ul>
      )}
      <p id="total">Total: ₹{total}</p>
      <button id="place" onClick={place} disabled={cart.length === 0}>Place order</button>
      {placed && <p id="placed">{placed}</p>}
    </div>
  );
}
`,
    [T('Shows 4 items and an empty cart', count('#menu li', 4), has('#empty')),
      T('Veg only hides Egg Puff', click('#veg'), count('#menu li', 3), click('#veg'), count('#menu li', 4)),
      T('2 × Masala Tea + 1 × Medu Vada = ₹42', click('#menu li:nth-child(1) .add'), click('#menu li:nth-child(1) .add'), click('#menu li:nth-child(4) .add'), count('#cart li', 2), txt('#cart li', 'Masala Tea × 2'), txt('#total', '₹42'), none('#empty')),
      T('− removes one tea: ₹27', click('#cart li:first-child .dec'), txt('#total', '₹27')),
      T('Placing the order empties the cart', click('#place'), txt('#placed', 'Order placed: ₹27'), has('#empty'), txt('#total', '₹0')),
      T('The cart uses useReducer', uses('useReducer\\(', 'Keep the cart in useReducer.'))],
    ['Start with the reducer: add (merge qty), dec (remove at 0), clear.', 'Everything else (shown, total) is derived.'],
    'Data drives the UI, a pure reducer owns the cart, and every number on screen is calculated. That\'s React thinking.',
    PROJECT),
  M('react-c18-final-rerender', ['rendering', 'state', 'props'], 'Final: When Does React Re-render?',
    'Knowing exactly what triggers a render is the base of debugging and performance work.',
    'Which of these does **not** make a component re-render?',
    null,
    ['Changing a variable declared with let inside the component',
      'Calling its state setter with a new value',
      'Its parent re-rendering',
      'A context value it reads changing'],
    [],
    'Only state, parent renders and context trigger a render. Plain variables reset every render and never trigger one.',
    FINAL),
  M('react-c18-final-state', ['state placement', 'derived state'], 'Final: Where Should This State Live?',
    'Placing state well is the main design decision in every React feature.',
    '`SearchBox` edits the search text; `ResultList` shows filtered items; both are children of `ShopPage`. What is the best design?',
    null,
    ['Keep the text in ShopPage, pass it to SearchBox with a setter and derive the filtered list for ResultList',
      'Keep the text in SearchBox and copy it to ResultList with useEffect every time that somebody types a letter into the box',
      'Keep the text in both components',
      'Store the filtered list in state and update it in useEffect'],
    [],
    'Closest common parent owns the state; the filtered list is calculated, not stored.',
    FINAL),
  R('react-c18-final-like', ['useState', 'events'], 'Final: A Like Button',
    'Small toggles with counts are everywhere (likes, stars, follows).',
    '`#likes` shows `♥ N likes`, starting at 10. `#like` toggles: first click adds 1 and the button says `Unlike`, next click removes it and says `Like`.',
    `function App() {
  return <button id="like">Like</button>;
}
`,
    `function App() {
  const [liked, setLiked] = useState(false);
  const likes = 10 + (liked ? 1 : 0);
  return (
    <div>
      <p id="likes">♥ {likes} likes</p>
      <button id="like" onClick={() => setLiked(!liked)}>{liked ? "Unlike" : "Like"}</button>
    </div>
  );
}
`,
    [T('Starts at 10', txt('#likes', '♥ 10 likes'), txt('#like', 'Like')), T('Click: 11 and Unlike', click('#like'), txt('#likes', '♥ 11 likes'), txt('#like', 'Unlike')), T('Click again: 10 and Like', click('#like'), txt('#likes', '♥ 10 likes'))],
    [], 'One boolean is enough; the count is derived from it.', FINAL),
  R('react-c18-final-menu', ['lists', 'filtering', 'empty state'], 'Final: Filtered Menu',
    'Filter + list + empty state is the most common UI in apps.',
    'Show `MENU` in `<ul id="menu">`, filtered by `#q` (case-insensitive). `#count` shows `N items`. When nothing matches, show `<p id="none">No match</p>` instead of the list.',
    `const MENU = ["Masala Tea", "Filter Coffee", "Ginger Tea", "Medu Vada", "Onion Bajji"];

function App() {
  return <input id="q" />;
}
`,
    `const MENU = ["Masala Tea", "Filter Coffee", "Ginger Tea", "Medu Vada", "Onion Bajji"];

function App() {
  const [q, setQ] = useState("");
  const shown = MENU.filter(m => m.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <p id="count">{shown.length} items</p>
      {shown.length === 0 ? <p id="none">No match</p> : <ul id="menu">{shown.map(m => <li key={m}>{m}</li>)}</ul>}
    </div>
  );
}
`,
    [T('All 5 at first', count('#menu li', 5), txt('#count', '5 items')), T('"TEA" finds 2', type('#q', 'TEA'), count('#menu li', 2), txt('#count', '2 items')),
      T('No match shows the message', type('#q', 'pizza'), has('#none'), none('#menu'), txt('#count', '0 items'))],
    [], 'Derived list, derived count, and an explicit empty state.', FINAL),
  R('react-c18-final-reducer', ['useReducer'], 'Final: A Reducer Counter',
    'Reducers with payloads (add N) are how real stores update.',
    'Use `useReducer`. `#step` is a number input (start 1). `#add` dispatches `{ type: "add", by: step }`, `#reset` sets 0. `#count` shows the value.',
    `function App() {
  return <b id="count">0</b>;
}
`,
    `function reducer(state, action) {
  switch (action.type) {
    case "add": return state + action.by;
    case "reset": return 0;
    default: return state;
  }
}

function App() {
  const [count, dispatch] = useReducer(reducer, 0);
  const [step, setStep] = useState(1);
  return (
    <div>
      <b id="count">{count}</b>
      <input id="step" type="number" value={step} onChange={e => setStep(Number(e.target.value))} />
      <button id="add" onClick={() => dispatch({ type: "add", by: step })}>Add</button>
      <button id="reset" onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </div>
  );
}
`,
    [T('Add with step 1: 1', click('#add'), txt('#count', '1')), T('Step 5, add twice: 11', type('#step', '5'), click('#add'), click('#add'), txt('#count', '11')),
      T('Reset: 0', click('#reset'), txt('#count', '0')), T('Uses useReducer', uses('useReducer\\(', 'Use useReducer.'))],
    [], 'The action carries its data (`by`). Note `Number(...)`: inputs give strings.', FINAL),
  R('react-c18-final-load', ['fetching', 'loading', 'error'], 'Final: Load and Show',
    'Loading, data and error states are in every screen that talks to a server.',
    'Load with `api()` on mount: show `#loading` while waiting, then `<ul id="menu">`. `#reload` loads again; the second call fails, so show `#error` with the message.',
    `let calls = 0;
const api = () => new Promise((res, rej) =>
  setTimeout(() => (++calls === 2 ? rej(new Error("Server is down")) : res(["Tea", "Vada"])), 200));

function App() {
  return <p id="loading">Loading…</p>;
}
`,
    `let calls = 0;
const api = () => new Promise((res, rej) =>
  setTimeout(() => (++calls === 2 ? rej(new Error("Server is down")) : res(["Tea", "Vada"])), 200));

function App() {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let ignore = false;
    setState({ status: "loading" });
    api()
      .then(items => { if (!ignore) setState({ status: "done", items }); })
      .catch(e => { if (!ignore) setState({ status: "error", message: e.message }); });
    return () => { ignore = true; };
  }, [attempt]);
  return (
    <div>
      <button id="reload" onClick={() => setAttempt(attempt + 1)}>Reload</button>
      {state.status === "loading" && <p id="loading">Loading…</p>}
      {state.status === "error" && <p id="error">{state.message}</p>}
      {state.status === "done" && <ul id="menu">{state.items.map(i => <li key={i}>{i}</li>)}</ul>}
    </div>
  );
}
`,
    [T('Loading first', has('#loading')), T('Then 2 items', wait(400), count('#menu li', 2), none('#loading')),
      T('Reload shows loading again', click('#reload'), has('#loading')), T('The failed reload shows the error', wait(400), txt('#error', 'Server is down'), none('#menu'))],
    [], 'One status union (loading/error/done) means the screen is always in exactly one state.', FINAL),
];
