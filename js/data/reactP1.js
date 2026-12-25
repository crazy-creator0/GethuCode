/**
 * React track, part 1 (Dec 2026): chapters 1–9. JSX exercises run real React in a sandbox
 * and are graded by clicking, typing and reading the page (see reactHelpers.js).
 */
import { R, M, S, T, txt, notTxt, click, type, submit, wait, has, none, count, val, attr, uses, avoid } from './reactHelpers.js';

export const REACT_P1 = [
  // ── Chapter 1 — Why React? ──
  R('react-c1-hello', ['components', 'JSX'], 'Hello, React',
    'Every React app starts as one function that returns what the screen should look like.',
    'Make `App` return a `<div>` with:\n- an `<h1>` saying **Vanakkam, React!**\n- a `<p id="shop">` saying **Kavi\'s Tea Kadai**',
    `function App() {
  return (
    <div>
      {/* your JSX here */}
    </div>
  );
}
`,
    `function App() {
  return (
    <div>
      <h1>Vanakkam, React!</h1>
      <p id="shop">Kavi's Tea Kadai</p>
    </div>
  );
}
`,
    [T('The h1 greets', txt('h1', 'Vanakkam, React!')), T('The shop name is shown', txt('#shop', "Kavi's Tea Kadai"))],
    ['A component is a function that returns JSX.', 'Put both tags inside the `<div>`.'],
    'React calls `App()` and turns the returned JSX into real DOM. That is the whole idea: a function that describes the screen.'),
  R('react-c1-two', ['components', 'composition'], 'Two Components',
    'Real apps are trees of small components. Splitting early keeps each piece easy to read and reuse.',
    'Write two components and use them in `App`:\n- `Header` returns `<h2>Kavi\'s Tea Kadai</h2>`\n- `Footer` returns `<footer>Open 6am to 10pm</footer>`\n`App` renders `<Header />` then `<Footer />`.',
    `// Write Header and Footer here

function App() {
  return (
    <div>
      <h2>Kavi's Tea Kadai</h2>
    </div>
  );
}
`,
    `function Header() {
  return <h2>Kavi's Tea Kadai</h2>;
}

function Footer() {
  return <footer>Open 6am to 10pm</footer>;
}

function App() {
  return (
    <div>
      <Header />
      <Footer />
    </div>
  );
}
`,
    [T('The header shows', txt('h2', "Kavi's Tea Kadai")), T('The footer shows', txt('footer', 'Open 6am to 10pm')),
      T('Header and Footer are components used in App', uses('function\\s+Header[\\s\\S]*<Header\\s*\\/>', 'Write a Header function and use it as <Header />.'), uses('function\\s+Footer[\\s\\S]*<Footer\\s*\\/>', 'Write a Footer function and use it as <Footer />.'))],
    ['`function Header() { return <h2>...</h2>; }`', 'Use a component like a tag: `<Header />`.'],
    'Components compose like HTML tags. Each one owns a small part of the screen, and `App` just arranges them.'),
  R('react-c1-caps', ['components', 'naming'], 'Capital Letters Matter',
    'A lowercase name silently renders an HTML tag instead of your component. No error, just a blank spot.',
    'The menu doesn\'t show. Fix the component name so React uses **your** component (the list of Tea and Coffee must appear).',
    `function menu() {
  return (
    <ul>
      <li>Tea</li>
      <li>Coffee</li>
    </ul>
  );
}

function App() {
  return <div><menu /></div>;
}
`,
    `function Menu() {
  return (
    <ul>
      <li>Tea</li>
      <li>Coffee</li>
    </ul>
  );
}

function App() {
  return <div><Menu /></div>;
}
`,
    [T('Two menu items appear', count('li', 2)), T('Tea is listed', txt('li', 'Tea'))],
    ['`<menu />` is a real HTML tag. React treats lowercase names as HTML.', 'Rename the function and the tag to `Menu`.'],
    'JSX rule: lowercase = HTML element, Capitalised = your component. `<menu />` rendered an empty HTML `<menu>` element.'),
  M('react-kc-c1-rerun', ['rendering', 'state'], 'What Does React Re-run?',
    'Knowing that the whole function re-runs explains most React behaviour, and most React bugs.',
    'A component\'s state changes. What does React do?',
    null,
    ['Calls the component function again, then updates only the DOM parts that changed',
      'Reloads the whole page',
      'Re-runs only the line that changed',
      'Replaces the whole DOM of the component with new elements, so that nothing old is left'],
    ['React compares the new JSX with the old one.'],
    'React re-runs the component to get fresh JSX, compares it with the last one, and touches only the DOM nodes that differ.'),
  M('react-kc-c1-declarative', ['declarative', 'JSX'], 'Imperative or Declarative?',
    'React code describes the screen for the current data. Mixing in manual DOM edits fights React.',
    'Which line is the declarative React way to show the tea count?',
    null,
    ['return <p>{count} teas</p>;',
      'document.querySelector("p").textContent = count + " teas";',
      'p.innerHTML += count;',
      'setInterval(() => updateP(count), 100);'],
    ['Declarative = describe the result; React does the DOM work.'],
    'You describe what the screen should look like for the current `count`; React works out the DOM changes. The other options poke the DOM by hand.'),

  // ── Chapter 2 — JSX ──
  R('react-c2-bill', ['JSX expressions', 'curly braces'], 'Show the Bill',
    'Curly braces are how data reaches the screen. Every price, name and total uses them.',
    'Using the three constants, show `<p id="bill">3 × Tea = ₹45</p>`. Calculate the total with `{qty * price}`; don\'t type 45.',
    `function App() {
  const item = "Tea";
  const qty = 3;
  const price = 15;
  return <p id="bill">? × ? = ₹?</p>;
}
`,
    `function App() {
  const item = "Tea";
  const qty = 3;
  const price = 15;
  return <p id="bill">{qty} × {item} = ₹{qty * price}</p>;
}
`,
    [T('The bill reads 3 × Tea = ₹45', txt('#bill', '3 × Tea = ₹45')), T('The total is calculated', uses('qty\\s*\\*\\s*price|price\\s*\\*\\s*qty', 'Calculate the total with qty * price.'))],
    ['Any JavaScript expression goes inside `{ }`.'],
    '`{qty * price}` is evaluated on every render, so if qty changes, the bill updates by itself.'),
  R('react-c2-attrs', ['JSX attributes', 'className', 'style'], 'Fix the HTML Habits',
    'Pasting HTML into JSX is the most common beginner error. Three attributes are spelled differently.',
    'Make this valid JSX:\n- `class` → `className`\n- `for` → `htmlFor`\n- the `style` string → a style **object** (`color` red)',
    `function App() {
  return (
    <div>
      <label class="label" for="name">Name</label>
      <input id="name" />
      <p id="warn" style="color: red">Shop closes at 10pm</p>
    </div>
  );
}
`,
    `function App() {
  return (
    <div>
      <label className="label" htmlFor="name">Name</label>
      <input id="name" />
      <p id="warn" style={{ color: "red" }}>Shop closes at 10pm</p>
    </div>
  );
}
`,
    [T('The label has class "label"', has('label.label')), T('The label points at the input', attr('label', 'for', 'name')),
      T('The warning is red', attr('#warn', 'style', 'color: red')), T('No HTML-style attributes left', avoid('class="'))],
    ['React crashes on a string `style`. Use `style={{ color: "red" }}`.', 'Double braces: outer = JSX expression, inner = the object.'],
    'JSX is JavaScript, so it uses the DOM property names: `className`, `htmlFor`, and style as an object with camelCase keys.'),
  R('react-c2-parent', ['JSX', 'fragments'], 'Return One Parent',
    'A component returns one thing. Fragments group tags without adding a useless div to the page.',
    'This doesn\'t compile: it returns two tags. Wrap them in a **fragment** `<>...</>` (not a div), so the `<h2>` and `<p>` stay direct children of the root.',
    `function App() {
  return (
    <h2>Today's special</h2>
    <p>Ginger tea ₹18</p>
  );
}
`,
    `function App() {
  return (
    <>
      <h2>Today's special</h2>
      <p>Ginger tea ₹18</p>
    </>
  );
}
`,
    [T('The heading is shown', has('#root > h2')), T('The paragraph is shown', has('#root > p'))],
    ['Adjacent JSX elements must be wrapped.', '`<>` and `</>` wrap without adding an element.'],
    'A function can only return one value; the fragment is that one value, and it leaves no extra element in the DOM.'),
  M('react-kc-c2-object', ['JSX', 'children'], 'Objects Are Not Valid Children',
    'This error appears the first time you render API data. Knowing it saves a lot of searching.',
    'What happens?',
    ['const user = { name: "Mani", role: "staff" };', 'return <p>{user}</p>;'],
    ['React throws "Objects are not valid as a React child"; render {user.name} instead',
      'It prints [object Object], because React turns every value into a string first',
      'It prints the JSON of the object',
      'It shows nothing, silently'],
    ['React can render strings, numbers, arrays and elements, but not plain objects.'],
    'React won\'t guess how to show an object. Pick the field (`{user.name}`) or map it to JSX.'),
  S('react-c2-spot', ['JSX', 'self-closing tags'], 'Spot the Broken JSX',
    'JSX is stricter than HTML. One unclosed tag stops the whole file from compiling.',
    'Which line breaks the JSX?',
    ['function Card() {', '  return (', '    <div className="card">', '      <img src="tea.svg" alt="Tea">', '      <p>Masala Tea</p>', '    </div>', '  );', '}'],
    3,
    ['HTML lets some tags stay open. JSX doesn\'t.'],
    'In JSX every tag must close: `<img ... />`, `<br />`, `<input />`.'),

  // ── Chapter 3 — Components and Props ──
  R('react-c3-menucard', ['props', 'reuse'], 'A Reusable Menu Card',
    'Props turn one component into many: the same card shows every item on the menu.',
    'Write `MenuCard({ name, price })` that returns `<div className="card"><h3>{name}</h3><p>₹{price}</p></div>`.\nIn `App`, show three cards: Tea 15, Coffee 20, Vada 12.',
    `function MenuCard() {
  return <div className="card"><h3>Tea</h3><p>₹15</p></div>;
}

function App() {
  return (
    <div>
      <MenuCard />
    </div>
  );
}
`,
    `function MenuCard({ name, price }) {
  return <div className="card"><h3>{name}</h3><p>₹{price}</p></div>;
}

function App() {
  return (
    <div>
      <MenuCard name="Tea" price={15} />
      <MenuCard name="Coffee" price={20} />
      <MenuCard name="Vada" price={12} />
    </div>
  );
}
`,
    [T('Three cards', count('.card', 3)), T('Coffee has its own card', txt('.card h3', 'Coffee')), T('Vada costs ₹12', txt('.card p', '₹12'))],
    ['Destructure the props: `function MenuCard({ name, price })`.', 'Pass numbers with braces: `price={15}`.'],
    'One component, three uses. Change the card design once and every item updates.'),
  R('react-c3-default', ['props', 'default values'], 'Default Badge',
    'Defaults make components easy to use: callers pass only what is different.',
    '`Badge` should show **New** when no `label` is passed. Use a default value in the destructuring.',
    `function Badge({ label }) {
  return <span className="badge">{label}</span>;
}

function App() {
  return (
    <p>
      Ginger Tea <Badge /> Rose Milk <Badge label="Hot" />
    </p>
  );
}
`,
    `function Badge({ label = "New" }) {
  return <span className="badge">{label}</span>;
}

function App() {
  return (
    <p>
      Ginger Tea <Badge /> Rose Milk <Badge label="Hot" />
    </p>
  );
}
`,
    [T('Two badges', count('.badge', 2)), T('The first badge says New', txt('.badge', 'New')), T('The second still says Hot', txt('.badge', 'Hot'))],
    ['`{ label = "New" }`'],
    'A default in the destructuring applies only when the prop is `undefined`, exactly when the caller leaves it out.'),
  R('react-c3-children', ['children', 'composition'], 'A Card With Children',
    '`children` lets a component wrap any content: cards, modals, layouts all use it.',
    'Make `Card` render whatever is placed **between** its tags, below the title.',
    `function Card({ title }) {
  return (
    <section className="card">
      <h3>{title}</h3>
    </section>
  );
}

function App() {
  return (
    <Card title="Today's special">
      <p id="special">Ginger tea ₹18</p>
    </Card>
  );
}
`,
    `function Card({ title, children }) {
  return (
    <section className="card">
      <h3>{title}</h3>
      {children}
    </section>
  );
}

function App() {
  return (
    <Card title="Today's special">
      <p id="special">Ginger tea ₹18</p>
    </Card>
  );
}
`,
    [T('The title shows', txt('.card h3', "Today's special")), T('The content inside the card shows', has('.card #special'))],
    ['The content between the tags arrives as `props.children`.'],
    '`children` is just another prop. Render it with `{children}` wherever the content should go.'),
  M('react-kc-c3-mutate', ['props', 'one-way data flow'], 'Can a Component Change Its Props?',
    'Props flow one way. Changing them breaks React\'s idea of who owns the data.',
    'A `MenuCard` wants to show a discounted price. Can it change `props.price`?',
    null,
    ['No: props are read-only. Compute a new value, or ask the parent to change it via a callback prop',
      'Yes: `props.price = 10` updates the screen, because React watches the props of every component for changes',
      'Yes, but only inside useEffect',
      'Only if the prop is a number'],
    ['Who owns the data: the child or the parent?'],
    'The parent owns props. The child can derive (`const shown = price * 0.9`) or call a function the parent passed in.'),
  S('react-c3-spot', ['props', 'immutability'], 'Spot the Prop Mutation',
    'Mutating props causes "it changed but the screen didn\'t" bugs that are hard to trace.',
    'Which line breaks a React rule?',
    ['function PriceTag(props) {', '  const tax = 0.05;', '  props.price = props.price * (1 + tax);', '  return <b>₹{props.price}</b>;', '}'],
    2,
    ['Props are read-only.'],
    'Write `const total = props.price * (1 + tax);` instead. Never assign to props.'),

  // ── Chapter 4 — Lists and Conditional Rendering ──
  R('react-c4-menu', ['lists', 'map', 'keys'], 'Render the Menu',
    'Every list on every site (orders, messages, products) is an array mapped to JSX.',
    'Render `MENU` as `<ul id="menu">` with one `<li>` per item showing `Name ₹price`, e.g. **Vada ₹12**. Give each `li` a `key`.',
    `const MENU = [
  { id: 1, name: "Tea", price: 15 },
  { id: 2, name: "Coffee", price: 20 },
  { id: 3, name: "Vada", price: 12 },
];

function App() {
  return <ul id="menu"></ul>;
}
`,
    `const MENU = [
  { id: 1, name: "Tea", price: 15 },
  { id: 2, name: "Coffee", price: 20 },
  { id: 3, name: "Vada", price: 12 },
];

function App() {
  return (
    <ul id="menu">
      {MENU.map(item => (
        <li key={item.id}>{item.name} ₹{item.price}</li>
      ))}
    </ul>
  );
}
`,
    [T('Three items', count('#menu li', 3)), T('Vada ₹12 is listed', txt('#menu li', 'Vada ₹12')), T('Each item has a key', uses('key=\\{', 'Add key={item.id} to the li.'))],
    ['`{MENU.map(item => <li key={item.id}>...</li>)}`'],
    '`map` turns data into JSX. The `key` lets React match rows between renders.'),
  R('react-c4-badge', ['conditional rendering', 'ternary', '&&'], 'Veg Badge and Sold Out',
    'Ternaries and && are how UIs show different things for different data.',
    'For each item show `🟢 Name` if veg, `🔴 Name` if not, and add `<em>Sold out</em>` inside the `li` only when `soldOut` is true.',
    `const MENU = [
  { id: 1, name: "Masala Tea", veg: true, soldOut: false },
  { id: 2, name: "Egg Puff", veg: false, soldOut: false },
  { id: 3, name: "Medu Vada", veg: true, soldOut: true },
];

function App() {
  return (
    <ul id="menu">
      {MENU.map(m => <li key={m.id}>{m.name}</li>)}
    </ul>
  );
}
`,
    `const MENU = [
  { id: 1, name: "Masala Tea", veg: true, soldOut: false },
  { id: 2, name: "Egg Puff", veg: false, soldOut: false },
  { id: 3, name: "Medu Vada", veg: true, soldOut: true },
];

function App() {
  return (
    <ul id="menu">
      {MENU.map(m => (
        <li key={m.id}>
          {m.veg ? "🟢" : "🔴"} {m.name} {m.soldOut && <em>Sold out</em>}
        </li>
      ))}
    </ul>
  );
}
`,
    [T('Egg Puff gets a red dot', txt('#menu li', '🔴 Egg Puff')), T('Masala Tea gets a green dot', txt('#menu li', '🟢 Masala Tea')), T('Exactly one Sold out', count('#menu em', 1))],
    ['`{m.veg ? "🟢" : "🔴"}`', '`{m.soldOut && <em>Sold out</em>}`'],
    'Ternary for either/or, `&&` for show-or-nothing.'),
  R('react-c4-empty', ['conditional rendering', 'empty state'], 'Empty Cart Message',
    'Empty states are part of every real list. A blank area looks broken.',
    'Make `Cart` show `<p id="empty">Your cart is empty</p>` when `items` is empty, otherwise a `<ul>` of the items.',
    `function Cart({ items }) {
  return <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>;
}

function App() {
  return (
    <div>
      <div id="a"><Cart items={[]} /></div>
      <div id="b"><Cart items={["Tea", "Vada"]} /></div>
    </div>
  );
}
`,
    `function Cart({ items }) {
  if (items.length === 0) return <p id="empty">Your cart is empty</p>;
  return <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>;
}

function App() {
  return (
    <div>
      <div id="a"><Cart items={[]} /></div>
      <div id="b"><Cart items={["Tea", "Vada"]} /></div>
    </div>
  );
}
`,
    [T('An empty cart shows the message', txt('#a #empty', 'Your cart is empty')), T('A full cart has no message', none('#b #empty')), T('A full cart lists items', count('#b li', 2))],
    ['An early `return` works: `if (items.length === 0) return <p ...>`'],
    'Early return keeps the empty case separate and readable.'),
  M('react-kc-c4-index', ['keys', 'lists'], 'Why Not Index Keys?',
    'Index keys cause inputs and state to jump to the wrong row, one of the classic React bugs.',
    'Why is `key={index}` a problem for a list where items can be added at the top or removed?',
    null,
    ['React matches rows by key, so after a change the same index points at a different item and state/inputs stick to the wrong row',
      'Index keys are slower to type',
      'React throws an error for numeric keys, because a key has to be a string that is unique in the whole app and never changes',
      'It isn\'t a problem; index is the recommended key'],
    ['What does index 0 mean before and after adding a new first item?'],
    'Use a stable id from the data. Index is fine only for lists that never reorder, insert or delete.'),
  S('react-c4-spot', ['&&', 'conditional rendering'], 'Spot the 0 Bug',
    '`0 && ...` renders a lone "0" on the screen. It ships to production surprisingly often.',
    'With an empty cart, a stray **0** appears on screen. Which line causes it?',
    ['function CartBar({ cart }) {', '  return (', '    <div>', '      {cart.length && <p>{cart.length} items</p>}', '    </div>', '  );', '}'],
    3,
    ['`0 && x` evaluates to 0, and React renders numbers.'],
    'Use `{cart.length > 0 && ...}` so the left side is a boolean.'),

  // ── Chapter 5 — State With useState ──
  R('react-c5-counter', ['useState', 'events'], 'Tea Counter',
    'A normal variable resets on every render. State is how a component remembers.',
    'Clicking `#add` should increase the number in `#count`. Use `useState`.',
    `function App() {
  let count = 0;
  return (
    <div>
      <p>Teas: <span id="count">{count}</span></p>
      <button id="add" onClick={() => { count = count + 1; }}>+1 Tea</button>
    </div>
  );
}
`,
    `function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <p>Teas: <span id="count">{count}</span></p>
      <button id="add" onClick={() => setCount(count + 1)}>+1 Tea</button>
    </div>
  );
}
`,
    [T('Starts at 0', txt('#count', '0')), T('Two clicks show 2', click('#add'), click('#add'), txt('#count', '2'))],
    ['`const [count, setCount] = useState(0);`', 'Changing a plain variable doesn\'t re-render. Calling the setter does.'],
    'The setter stores the new value and tells React to render again. A `let` variable is reset to 0 on every render.'),
  R('react-c5-cart', ['useState', 'arrays', 'immutability'], 'Add to Cart Without Mutating',
    'React only re-renders when state is a new value. `push` changes the old array, so nothing updates.',
    'Clicking `#tea` / `#vada` should add that item to `#cart`. Replace the mutation with a **new array**.',
    `function App() {
  const [cart, setCart] = useState([]);
  const add = item => {
    cart.push(item);
    setCart(cart);
  };
  return (
    <div>
      <button id="tea" onClick={() => add("Tea")}>Tea</button>
      <button id="vada" onClick={() => add("Vada")}>Vada</button>
      <ul id="cart">{cart.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
}
`,
    `function App() {
  const [cart, setCart] = useState([]);
  const add = item => setCart([...cart, item]);
  return (
    <div>
      <button id="tea" onClick={() => add("Tea")}>Tea</button>
      <button id="vada" onClick={() => add("Vada")}>Vada</button>
      <ul id="cart">{cart.map((x, i) => <li key={i}>{x}</li>)}</ul>
    </div>
  );
}
`,
    [T('Two clicks add two items', click('#tea'), click('#vada'), count('#cart li', 2)), T('Vada is in the cart', txt('#cart', 'Vada')), T('No push on state', avoid('.push('))],
    ['`setCart([...cart, item])`'],
    'Spread copies the old items into a new array. React sees a new reference and re-renders.'),
  R('react-c5-total', ['derived state', 'reduce'], 'Total From the Cart',
    'Storing a value you can calculate means two things to keep in sync. One day they won\'t be.',
    '`#total` never updates. Remove the `total` state and **calculate** the total from `cart` on each render (`Total: ₹27` after Tea + Vada).',
    `const PRICES = { Tea: 15, Vada: 12 };

function App() {
  const [cart, setCart] = useState([]);
  const [total, setTotal] = useState(0);
  return (
    <div>
      <button id="tea" onClick={() => setCart([...cart, "Tea"])}>Tea ₹15</button>
      <button id="vada" onClick={() => setCart([...cart, "Vada"])}>Vada ₹12</button>
      <p id="total">Total: ₹{total}</p>
    </div>
  );
}
`,
    `const PRICES = { Tea: 15, Vada: 12 };

function App() {
  const [cart, setCart] = useState([]);
  const total = cart.reduce((sum, item) => sum + PRICES[item], 0);
  return (
    <div>
      <button id="tea" onClick={() => setCart([...cart, "Tea"])}>Tea ₹15</button>
      <button id="vada" onClick={() => setCart([...cart, "Vada"])}>Vada ₹12</button>
      <p id="total">Total: ₹{total}</p>
    </div>
  );
}
`,
    [T('Starts at ₹0', txt('#total', '₹0')), T('Tea + Vada = ₹27', click('#tea'), click('#vada'), txt('#total', '₹27')), T('total is calculated, not stored', avoid('setTotal'))],
    ['`const total = cart.reduce((sum, item) => sum + PRICES[item], 0);`'],
    'Derived values are computed during render, so they can never be out of date.'),
  M('react-kc-c5-snapshot', ['state snapshot', 'batching'], 'Predict the Snapshot',
    'State is a snapshot per render. This explains "why did it only add one?" bugs.',
    '`count` is 0. After one click, what does the screen show?',
    ['<button onClick={() => {', '  setCount(count + 1);', '  setCount(count + 1);', '}}>{count}</button>'],
    ['1', '2', '0', 'It throws an error'],
    ['In this render, `count` is 0 in both lines.'],
    'Both calls say "set to 0 + 1". Use the updater form `setCount(c => c + 1)` twice to get 2.'),
  S('react-c5-spot', ['immutability', 'useState'], 'Spot the push',
    'Mutating state is the #1 reason "the screen didn\'t update".',
    'Clicking Add does nothing on screen. Which line is the bug?',
    ['function Orders() {', '  const [orders, setOrders] = useState([]);', '  function add() {', '    orders.push("Tea");', '    setOrders(orders);', '  }', '  return <button onClick={add}>{orders.length}</button>;', '}'],
    3,
    ['`setOrders(orders)` passes the same array React already has.'],
    '`push` changes the existing array, so the next state is the same reference and React skips the update. Use `setOrders([...orders, "Tea"])`.'),

  // ── Chapter 6 — Events and Forms ──
  R('react-c6-greet', ['controlled input', 'onChange'], 'Greet as You Type',
    'Controlled inputs keep the screen and the data in sync. Every form in React uses this.',
    'Make `#name` a controlled input: keep its value in state, and show `Vanakkam, <name>!` in `#hi`.',
    `function App() {
  return (
    <div>
      <input id="name" placeholder="Your name" />
      <p id="hi">Vanakkam, !</p>
    </div>
  );
}
`,
    `function App() {
  const [name, setName] = useState("");
  return (
    <div>
      <input id="name" placeholder="Your name" value={name} onChange={e => setName(e.target.value)} />
      <p id="hi">Vanakkam, {name}!</p>
    </div>
  );
}
`,
    [T('Typing Mani greets Mani', type('#name', 'Mani'), txt('#hi', 'Vanakkam, Mani!')), T('The input keeps the text', val('#name', 'Mani'))],
    ['`value={name}` + `onChange={e => setName(e.target.value)}`'],
    'State is the single source of truth: the input shows it, and every keystroke updates it.'),
  R('react-c6-order', ['forms', 'onSubmit', 'preventDefault'], 'Take the Order',
    'Forms reload the page by default. Every React form handler starts with preventDefault.',
    'On submit of `#order`: stop the page reload, add the name from `#cust` to `<ul id="orders">`, and clear the input. Ignore empty names.',
    `function App() {
  const [name, setName] = useState("");
  const [orders, setOrders] = useState([]);
  return (
    <form id="order">
      <input id="cust" value={name} onChange={e => setName(e.target.value)} />
      <button type="submit">Add order</button>
      <ul id="orders">{orders.map((o, i) => <li key={i}>{o}</li>)}</ul>
    </form>
  );
}
`,
    `function App() {
  const [name, setName] = useState("");
  const [orders, setOrders] = useState([]);
  function handleSubmit(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setOrders([...orders, name.trim()]);
    setName("");
  }
  return (
    <form id="order" onSubmit={handleSubmit}>
      <input id="cust" value={name} onChange={e => setName(e.target.value)} />
      <button type="submit">Add order</button>
      <ul id="orders">{orders.map((o, i) => <li key={i}>{o}</li>)}</ul>
    </form>
  );
}
`,
    [T('Submitting adds Ravi', type('#cust', 'Ravi'), submit('#order'), txt('#orders li', 'Ravi')), T('The input is cleared', val('#cust', '')),
      T('An empty name is ignored', submit('#order'), count('#orders li', 1))],
    ['`<form onSubmit={handleSubmit}>` and `e.preventDefault()` first.', 'Clear with `setName("")`.'],
    'preventDefault keeps the single-page app alive; clearing state clears the controlled input.'),
  R('react-c6-parcel', ['checkbox', 'select', 'forms'], 'Parcel Checkbox and Size',
    'Checkboxes use `checked`, selects use `value`. Mixing them up is a common form bug.',
    'Control the checkbox `#parcel` (`checked` + `e.target.checked`) and the select `#size` (`value`). Show `<size> tea, parcel: yes|no` in `#summary`.',
    `function App() {
  const [parcel, setParcel] = useState(false);
  const [size, setSize] = useState("regular");
  return (
    <div>
      <label><input id="parcel" type="checkbox" /> Parcel</label>
      <select id="size">
        <option value="small">small</option>
        <option value="regular">regular</option>
        <option value="large">large</option>
      </select>
      <p id="summary">{size} tea, parcel: {parcel ? "yes" : "no"}</p>
    </div>
  );
}
`,
    `function App() {
  const [parcel, setParcel] = useState(false);
  const [size, setSize] = useState("regular");
  return (
    <div>
      <label><input id="parcel" type="checkbox" checked={parcel} onChange={e => setParcel(e.target.checked)} /> Parcel</label>
      <select id="size" value={size} onChange={e => setSize(e.target.value)}>
        <option value="small">small</option>
        <option value="regular">regular</option>
        <option value="large">large</option>
      </select>
      <p id="summary">{size} tea, parcel: {parcel ? "yes" : "no"}</p>
    </div>
  );
}
`,
    [T('Starts as regular, no parcel', txt('#summary', 'regular tea, parcel: no')), T('Ticking parcel says yes', click('#parcel'), txt('#summary', 'parcel: yes')),
      T('Choosing large updates the size', type('#size', 'large'), txt('#summary', 'large tea'))],
    ['Checkbox: `checked={parcel}` and `e.target.checked`.', 'Select: `value={size}` and `e.target.value`.'],
    'Each input type has its own "value" property; React mirrors it from state.'),
  M('react-kc-c6-onload', ['events', 'handlers'], 'Why Does It Run on Load?',
    'Calling the handler instead of passing it causes a state update during render, often "Too many re-renders".',
    'Why does `addTea` run as soon as the page loads, not on click?',
    ['<button onClick={addTea()}>Add</button>'],
    ['`addTea()` is called during render; pass the function itself: onClick={addTea}',
      'onClick always runs once when the page loads, so that React knows what it does',
      'Buttons need type="button"',
      'React runs handlers early to test them'],
    ['Look at the brackets.'],
    'With `()`, you pass the *result* of calling it. Pass `addTea` or `() => addTea("Tea")`.'),
  S('react-c6-spot', ['forms', 'preventDefault'], 'Spot the Missing preventDefault',
    'Without preventDefault the page reloads and all state is lost.',
    'Submitting this form reloads the page and loses the order. `e.preventDefault()` should go right after which line?',
    ['function OrderForm() {', '  const [item, setItem] = useState("");', '  function handleSubmit(e) {', '    sendOrder(item);', '    setItem("");', '  }', '  return <form onSubmit={handleSubmit}>...</form>;', '}'],
    3,
    ['What should the handler do first?'],
    'Add `e.preventDefault();` at the top of handleSubmit (before sending the order).'),

  // ── Chapter 7 — Thinking in React ──
  R('react-c7-lift', ['lifting state', 'callback props'], 'Lift the Cart Up',
    'When two components need the same data, the state moves to their closest common parent.',
    '`#count` in `CartCount` never changes because each component has its own state. Move the count into `App`, pass `onAdd` to `MenuButtons` and `count` to `CartCount`.',
    `function MenuButtons() {
  const [count, setCount] = useState(0);
  return <button id="tea" onClick={() => setCount(count + 1)}>Add Tea</button>;
}

function CartCount() {
  const [count] = useState(0);
  return <p>Cart: <span id="count">{count}</span></p>;
}

function App() {
  return (
    <div>
      <MenuButtons />
      <CartCount />
    </div>
  );
}
`,
    `function MenuButtons({ onAdd }) {
  return <button id="tea" onClick={onAdd}>Add Tea</button>;
}

function CartCount({ count }) {
  return <p>Cart: <span id="count">{count}</span></p>;
}

function App() {
  const [count, setCount] = useState(0);
  return (
    <div>
      <MenuButtons onAdd={() => setCount(count + 1)} />
      <CartCount count={count} />
    </div>
  );
}
`,
    [T('Starts at 0', txt('#count', '0')), T('Two clicks show 2', click('#tea'), click('#tea'), txt('#count', '2'))],
    ['State lives in App. Pass down `count` and a function `onAdd`.'],
    'Data goes down as props; events come up through callback props. That\'s "lifting state up".'),
  R('react-c7-stepper', ['controlled components', 'callback props'], 'A Controlled Stepper',
    'Controlled components (value + onChange from the parent) are how design-system inputs work.',
    'Make `Stepper` controlled: it takes `value` and `onChange` and keeps no state. `App` owns `qty` (start 1, never below 1) and shows `Qty: N` in `#qty`.',
    `function Stepper() {
  const [value, setValue] = useState(1);
  return (
    <span>
      <button className="minus" onClick={() => setValue(value - 1)}>−</button>
      <b className="val">{value}</b>
      <button className="plus" onClick={() => setValue(value + 1)}>+</button>
    </span>
  );
}

function App() {
  const [qty, setQty] = useState(1);
  return (
    <div>
      <Stepper />
      <p id="qty">Qty: {qty}</p>
    </div>
  );
}
`,
    `function Stepper({ value, onChange }) {
  return (
    <span>
      <button className="minus" onClick={() => onChange(value - 1)}>−</button>
      <b className="val">{value}</b>
      <button className="plus" onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

function App() {
  const [qty, setQty] = useState(1);
  return (
    <div>
      <Stepper value={qty} onChange={n => setQty(Math.max(1, n))} />
      <p id="qty">Qty: {qty}</p>
    </div>
  );
}
`,
    [T('Two + clicks: Qty 3', click('.plus'), click('.plus'), txt('#qty', 'Qty: 3')), T('Three − clicks stop at 1', click('.minus'), click('.minus'), click('.minus'), txt('#qty', 'Qty: 1'), txt('.val', '1'))],
    ['`function Stepper({ value, onChange })`', 'The parent decides the rule: `setQty(Math.max(1, n))`.'],
    'The parent owns the number and the rule; the stepper only shows it and reports clicks.'),
  R('react-c7-search', ['derived data', 'filtering'], 'Search and Filter Together',
    'Filtered lists are derived from state on each render, no effect and no second copy.',
    'Show `MENU` in `#list`, filtered by the text in `#q` (case-insensitive) **and** by the `#veg` checkbox (veg only when ticked).',
    `const MENU = [
  { id: 1, name: "Masala Tea", veg: true },
  { id: 2, name: "Egg Puff", veg: false },
  { id: 3, name: "Ginger Tea", veg: true },
  { id: 4, name: "Chicken Roll", veg: false },
  { id: 5, name: "Medu Vada", veg: true },
];

function App() {
  const [q, setQ] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const shown = MENU.filter(m => m.name.toLowerCase().includes(q.toLowerCase()));
  return (
    <div>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <label><input id="veg" type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      <ul id="list">{shown.map(m => <li key={m.id}>{m.name}</li>)}</ul>
    </div>
  );
}
`,
    `const MENU = [
  { id: 1, name: "Masala Tea", veg: true },
  { id: 2, name: "Egg Puff", veg: false },
  { id: 3, name: "Ginger Tea", veg: true },
  { id: 4, name: "Chicken Roll", veg: false },
  { id: 5, name: "Medu Vada", veg: true },
];

function App() {
  const [q, setQ] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const shown = MENU.filter(m =>
    m.name.toLowerCase().includes(q.toLowerCase()) && (!vegOnly || m.veg)
  );
  return (
    <div>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <label><input id="veg" type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      <ul id="list">{shown.map(m => <li key={m.id}>{m.name}</li>)}</ul>
    </div>
  );
}
`,
    [T('All 5 at first', count('#list li', 5)), T('"R" finds Ginger Tea and Chicken Roll', type('#q', 'R'), count('#list li', 2)),
      T('Veg only leaves Ginger Tea', click('#veg'), count('#list li', 1), txt('#list li', 'Ginger Tea')), T('No effect needed', avoid('useEffect'))],
    ['Add a second condition: `&& (!vegOnly || m.veg)`.'],
    'Both filters are computed from state during render. Nothing to sync.'),
  M('react-kc-c7-where', ['state placement'], 'Where Does This State Live?',
    'Placing state well is the main design skill in React.',
    '`Header` shows the cart count, and `CartPage` lists the items. Both are children of `Layout`, which is inside `App`. Where should the cart state live?',
    null,
    ['In Layout: the closest common parent of Header and CartPage',
      'In Header',
      'In both, and useEffect keeps the two copies the same when one of them changes',
      'In a global variable'],
    ['Find the nearest component above both.'],
    'Put state in the closest common parent and pass it down. (If it needs to go very deep, context comes in Chapter 12.)'),
  S('react-c7-spot', ['derived state', 'duplication'], 'Spot the Duplicated State',
    'Duplicated state goes out of sync: change the first name and the full name stays old.',
    'Which line stores something that should be calculated?',
    ['function Profile() {', '  const [first, setFirst] = useState("Kavi");', '  const [last, setLast] = useState("R");', '  const [fullName, setFullName] = useState(first + " " + last);', '  return <h3>{fullName}</h3>;', '}'],
    3,
    ['Can it be computed from other state?'],
    'Write `const fullName = first + " " + last;`. It\'s always correct and needs no setter.'),

  // ── Chapter 8 — Effects ──
  R('react-c8-title', ['useEffect', 'dependencies'], 'Pending Orders in the Title',
    'Effects sync React with things outside it: the tab title, timers, subscriptions.',
    'Keep the tab title in sync: `document.title` should be `(N) Kavi\'s` where N is `orders`. Use `useEffect` with the right dependency.',
    `function App() {
  const [orders, setOrders] = useState(0);
  return (
    <div>
      <p>Pending: {orders}</p>
      <button id="add" onClick={() => setOrders(orders + 1)}>New order</button>
    </div>
  );
}
`,
    `function App() {
  const [orders, setOrders] = useState(0);
  useEffect(() => {
    document.title = "(" + orders + ") Kavi's";
  }, [orders]);
  return (
    <div>
      <p>Pending: {orders}</p>
      <button id="add" onClick={() => setOrders(orders + 1)}>New order</button>
    </div>
  );
}
`,
    [T('The title starts at (0)', txt('title', "(0) Kavi's")), T('Two orders: (2)', click('#add'), click('#add'), txt('title', "(2) Kavi's")), T('Uses useEffect', uses('useEffect\\(', 'Set the title inside useEffect.'))],
    ['`useEffect(() => { document.title = ... }, [orders]);`'],
    'The effect runs after each render where `orders` changed, keeping the outside world in sync.'),
  R('react-c8-clock', ['useEffect', 'cleanup', 'setInterval'], 'A Clock That Cleans Up',
    'Forgotten intervals keep running after a component is gone: leaks and "state update on unmounted" bugs.',
    '`Clock` shows seconds in `#sec`, adding 1 every second. Start the interval in an effect and **clear it in the cleanup**. `#toggle` hides/shows the clock.',
    `function Clock() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    setInterval(() => setSec(s => s + 1), 1000);
  }, []);
  return <p>Seconds: <b id="sec">{sec}</b></p>;
}

function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button id="toggle" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
      {show && <Clock />}
    </div>
  );
}
`,
    `function Clock() {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSec(s => s + 1), 1000);
    return () => clearInterval(id);
  }, []);
  return <p>Seconds: <b id="sec">{sec}</b></p>;
}

function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button id="toggle" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
      {show && <Clock />}
    </div>
  );
}
`,
    [T('After a second it shows 1', wait(1150), txt('#sec', '1')), T('The effect returns a cleanup that clears the interval', uses('return\\s*\\(\\s*\\)\\s*=>\\s*\\{?\\s*clearInterval', 'Return () => clearInterval(id) from the effect.')),
      T('Hide removes the clock', click('#toggle'), none('#sec'))],
    ['Save the id: `const id = setInterval(...)`.', '`return () => clearInterval(id);`'],
    'React runs the cleanup when the component unmounts (and before re-running the effect). No leaks.'),
  R('react-c8-stale', ['stale closure', 'updater function'], 'Auto Counter Without the Stale Bug',
    'Stale closures are the most famous useEffect bug: the interval sees the first render\'s value forever.',
    'The counter gets stuck at 1. It should go up every 200 ms and stop at 5. Fix it with the **updater** form of `setCount`, keeping the `[]` dependency.',
    `function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(count < 5 ? count + 1 : count);
    }, 200);
    return () => clearInterval(id);
  }, []);
  return <p>Count: <b id="count">{count}</b></p>;
}
`,
    `function App() {
  const [count, setCount] = useState(0);
  useEffect(() => {
    const id = setInterval(() => {
      setCount(c => (c < 5 ? c + 1 : c));
    }, 200);
    return () => clearInterval(id);
  }, []);
  return <p>Count: <b id="count">{count}</b></p>;
}
`,
    [T('Reaches 5', wait(1400), txt('#count', '5')), T('Uses the updater form', uses('setCount\\(\\s*\\(?\\s*\\w+\\s*\\)?\\s*=>', 'Use setCount(c => ...).'))],
    ['Inside the interval, `count` is always 0 (from the first render).', '`setCount(c => ...)` gets the latest value.'],
    'The updater function receives the current state, so the interval doesn\'t need to "see" new renders.'),
  M('react-kc-c8-need', ['useEffect', 'derived state'], 'Which Ones Need an Effect?',
    'Unneeded effects cause extra renders and sync bugs. Most code doesn\'t need them.',
    'Which task actually needs `useEffect`?',
    null,
    ['Starting a timer that must be stopped when the component goes away',
      'Calculating the cart total from the cart',
      'Filtering a list by the search text every time that the text changes',
      'Turning a name to uppercase for display'],
    ['Effects are for syncing with something outside React.'],
    'Calculations belong in render. Effects are for timers, subscriptions, the document title, network requests.'),
  S('react-c8-spot', ['useEffect', 'infinite loop'], 'Spot the Infinite Loop',
    'An effect that sets state on every render loops forever and freezes the tab.',
    'This freezes the page. Which line is missing something?',
    ['function Visits() {', '  const [visits, setVisits] = useState(0);', '  useEffect(() => {', '    setVisits(visits + 1);', '  });', '  return <p>{visits}</p>;', '}'],
    4,
    ['When does an effect with no dependency array run?'],
    'With no array, the effect runs after every render, sets state, causes a render… Add `[]` to run once.'),

  // ── Chapter 9 — Fetching Data ──
  R('react-c9-load', ['fetching', 'loading state', 'useEffect'], 'Load the Menu',
    'Every app loads data. The loading → data flow is the first thing users notice.',
    'Load the menu with `fakeApi()` in an effect. Show `<p id="loading">Loading…</p>` until it arrives, then `<ul id="menu">` with one `li` per item.',
    `// A pretend server: answers after 300 ms.
const fakeApi = () => new Promise(res => setTimeout(() => res(["Tea", "Coffee", "Vada"]), 300));

function App() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    // load here
  }, []);
  if (menu === null) return <p id="loading">Loading…</p>;
  return <ul id="menu">{menu.map(m => <li key={m}>{m}</li>)}</ul>;
}
`,
    `// A pretend server: answers after 300 ms.
const fakeApi = () => new Promise(res => setTimeout(() => res(["Tea", "Coffee", "Vada"]), 300));

function App() {
  const [menu, setMenu] = useState(null);
  useEffect(() => {
    fakeApi().then(data => setMenu(data));
  }, []);
  if (menu === null) return <p id="loading">Loading…</p>;
  return <ul id="menu">{menu.map(m => <li key={m}>{m}</li>)}</ul>;
}
`,
    [T('Shows Loading… first', has('#loading')), T('Then the 3 items', wait(500), count('#menu li', 3)), T('Loading is gone', none('#loading'))],
    ['`fakeApi().then(data => setMenu(data));` inside the effect.'],
    'The effect starts the request after the first render; when the data arrives, setting state shows it.'),
  R('react-c9-retry', ['error state', 'retry', 'async'], 'Show the Error and Retry',
    'Servers fail. An app that hangs on "Loading…" forever loses users.',
    'The first call fails with "Server is down". Show it in `#error` with a `#retry` button. Retry loads again (the second call works) and shows `#menu`.',
    `let calls = 0;
const fakeApi = () => new Promise((res, rej) =>
  setTimeout(() => (++calls === 1 ? rej(new Error("Server is down")) : res(["Tea", "Vada"])), 200));

function App() {
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    fakeApi().then(setMenu);
  }, [attempt]);
  if (error) return <p id="error">{error}</p>;
  if (!menu) return <p>Loading…</p>;
  return <ul id="menu">{menu.map(m => <li key={m}>{m}</li>)}</ul>;
}
`,
    `let calls = 0;
const fakeApi = () => new Promise((res, rej) =>
  setTimeout(() => (++calls === 1 ? rej(new Error("Server is down")) : res(["Tea", "Vada"])), 200));

function App() {
  const [menu, setMenu] = useState(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    setError("");
    fakeApi().then(setMenu).catch(e => setError(e.message));
  }, [attempt]);
  if (error) return <p id="error">{error} <button id="retry" onClick={() => setAttempt(attempt + 1)}>Retry</button></p>;
  if (!menu) return <p>Loading…</p>;
  return <ul id="menu">{menu.map(m => <li key={m}>{m}</li>)}</ul>;
}
`,
    [T('The error message shows', wait(400), txt('#error', 'Server is down')), T('Retry loads the menu', click('#retry'), wait(400), count('#menu li', 2)), T('The error is gone', none('#error'))],
    ['Add `.catch(e => setError(e.message))`.', 'Retry changes `attempt`, which re-runs the effect. Clear the error first.'],
    'Loading, error and data are three separate states; retry is just "run the effect again".'),
  R('react-c9-race', ['race condition', 'cleanup', 'ignore flag'], 'Search Without Old Answers',
    'A slow old response overwriting a new one is a real bug in search boxes everywhere.',
    'Short queries answer slowly, so the answer for "T" arrives after the one for "Tea". Add an `ignore` flag in the effect cleanup so old answers are dropped.',
    `const DB = ["Tea", "Tomato Soup", "Toast", "Masala Tea"];
const search = q => new Promise(res =>
  setTimeout(() => res(DB.filter(x => x.toLowerCase().includes(q.toLowerCase()))), q.length === 1 ? 600 : 100));

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  useEffect(() => {
    search(q).then(r => setResults(r));
  }, [q]);
  return (
    <div>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <ul id="results">{results.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
`,
    `const DB = ["Tea", "Tomato Soup", "Toast", "Masala Tea"];
const search = q => new Promise(res =>
  setTimeout(() => res(DB.filter(x => x.toLowerCase().includes(q.toLowerCase()))), q.length === 1 ? 600 : 100));

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  useEffect(() => {
    let ignore = false;
    search(q).then(r => { if (!ignore) setResults(r); });
    return () => { ignore = true; };
  }, [q]);
  return (
    <div>
      <input id="q" value={q} onChange={e => setQ(e.target.value)} />
      <ul id="results">{results.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
`,
    [T('Typing "T" then "Tea" shows only the Tea results', type('#q', 'T'), type('#q', 'Tea'), wait(900), count('#results li', 2)), T('Masala Tea is there', txt('#results', 'Masala Tea'))],
    ['`let ignore = false;` … `return () => { ignore = true; };`', 'Only call setResults when `!ignore`.'],
    'When `q` changes, React runs the old effect\'s cleanup, so the old request\'s answer is ignored when it finally arrives.'),
  M('react-kc-c9-async', ['useEffect', 'async'], 'Why Can\'t the Effect Be async?',
    'This is the first thing everyone tries with fetch. Knowing why avoids confusing warnings.',
    'Why is `useEffect(async () => { ... }, [])` wrong?',
    null,
    ['An async function returns a Promise, but React expects the effect to return a cleanup function or nothing',
      'useEffect doesn\'t allow await anywhere inside it, so data can only be loaded in a click handler or outside of React',
      'async functions run twice',
      'It is fine and recommended'],
    ['What does an async function always return?'],
    'Define `async function load() {...}` inside the effect and call `load()`. The effect itself stays synchronous.'),
  S('react-c9-spot', ['fetch', 'error handling'], 'Spot the Missing res.ok',
    'fetch doesn\'t reject on 404 or 500. Without a check, error pages get parsed as data.',
    'The server returns 500 and the app crashes with a JSON error instead of showing "Could not load". Which line should check the response first?',
    ['async function loadMenu() {', '  const res = await fetch("/api/menu");', '  const data = await res.json();', '  return data;', '}'],
    2,
    ['fetch only rejects on network failure.'],
    'Before parsing, add `if (!res.ok) throw new Error("HTTP " + res.status);`.'),
];
