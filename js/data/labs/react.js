/** One exercise for each React lab that had none (Dec 2026). The lab links it by its title. */
import { M, R, X, ok, no, run, lacks } from '../exerciseKit.js';
import { T, txt, notTxt, click, type, submit, wait, focused, has, none, count, val, attr, uses, avoid } from '../reactHelpers.js';

export const REACT_LABS = [
  R('react-c1-stamp', 'easy', ['components', 'reuse'], 'One Stamp, Three Cards',
    'Change one component, and every place that uses it changes. Copies would have to be changed one by one.',
    'Kavi stamps every customer card. Write a component `Stamp` that returns `<b className="stamp">Kavi Tea Kadai</b>`, and use it in all **three** cards of `App`, after the name.',
    `// write Stamp here

function App() {
  return (
    <ul>
      <li>Mani </li>
      <li>Devi </li>
      <li>Ravi </li>
    </ul>
  );
}
`,
    `function Stamp() {
  return <b className="stamp">Kavi Tea Kadai</b>;
}

function App() {
  return (
    <ul>
      <li>Mani <Stamp /></li>
      <li>Devi <Stamp /></li>
      <li>Ravi <Stamp /></li>
    </ul>
  );
}
`,
    [T('Each of the three cards has a stamp', count('li', 3), count('li > .stamp', 3)), T('The stamp has the name of the shop', txt('li:first-child .stamp', 'Kavi Tea Kadai')), T('The names are still there', txt('li:last-child', 'Ravi')),
      T('Stamp is a component that is used three times', uses('(function\\s+Stamp|Stamp\\s*=)', 'Write a component with the name Stamp.'), uses('(<Stamp\\s*/>[\\s\\S]*){3}', 'Use <Stamp /> in all three cards.'))],
    ['A component is a function with a capital letter that returns JSX.', 'Use it like a tag: `<li>Mani <Stamp /></li>`'],
    'The text of the stamp stands in one place only. When the shop gets a new name, you change one line.'),
  R('react-c1-mount', 'medium', ['createRoot', 'main.jsx'], 'Mount It Yourself',
    'Every React project has these two lines once, in `main.jsx`. When the page stays white, look there first.',
    'In the other exercises `App` appears by itself. Here you do the job of `main.jsx`: create a root for the element with the id `root`, and render `<App />` into it. `App` itself stays as it is.',
    `function App() {
  return <h1>Kavi Tea Kadai is open</h1>;
}

// main.jsx: your lines here
`,
    `function App() {
  return <h1>Kavi Tea Kadai is open</h1>;
}

// main.jsx: your lines here
const root = createRoot(document.getElementById("root"));
root.render(<App />);
`,
    [T('Your code creates the root', uses('createRoot\\(\\s*(document\\.(getElementById|querySelector)\\(|[a-z]\\w*\\s*\\))', 'Call createRoot with the element that has the id root.')),
      T('Your code renders App as a tag', uses('\\.render\\(\\s*<App\\s*/>', 'Call render with <App />.')), T('App is on the page, once', wait(50), txt('#root > h1', 'Kavi Tea Kadai is open'), count('h1', 1))],
    ['`document.getElementById("root")` finds the empty box in the page.', '`createRoot(box)` gives you a root, and the root has a function `render`.'],
    '`index.html` has only an empty `<div id="root">`. `createRoot` hands it over to React, and from then on React fills it. You do this once per app; all other components are inside `App`.'),
  R('react-c2-plain', 'medium', ['JSX', 'createElement'], 'The Same Page Without JSX',
    'JSX is only a short way to write function calls. When you know the long way, error messages and old code make sense.',
    'Write `App` **without any JSX**, with `React.createElement`. It must build the same as:\n```\n<nav className="top">\n  <a href="/map">Find us</a>\n</nav>\n```',
    `function App() {
  // no tags here, only React.createElement
  return null;
}
`,
    `function App() {
  return React.createElement("nav", { className: "top" },
    React.createElement("a", { href: "/map" }, "Find us"));
}
`,
    [T('A nav with the class top', has('#root > nav.top')), T('The link is inside the nav', txt('nav > a', 'Find us'), attr('nav > a', 'href', '/map')),
      T('There is no JSX in your code', avoid('<nav'), avoid('<a'), avoid('</'), uses('createElement[\\s\\S]*createElement', 'You need createElement for the nav and for the link.'))],
    ['`React.createElement(tag, props, children)`', 'The child of the nav is another call of `createElement`.', 'In props the class is called `className`, as in JSX.'],
    'Every tag you write becomes such a call before the code runs. That is why JSX can stand in a variable or in a list: it is a value like any other.'),
  R('react-c3-pieces', 'medium', ['composition', 'props'], 'Take the Price Out',
    'When the same bit of markup stands in several places, one of them is always forgotten in the next change.',
    'The price tag is written three times. Take it out into a component `Price` with the prop `amount`, and use it in all three places. The page must look the same as before:\n```\n<span className="price">₹12</span>\n```',
    `function Item({ name, price }) {
  return <li>{name} <span className="price">₹{price}</span></li>;
}

function Special({ name, price }) {
  return <p id="special">Today: {name} <span className="price">₹{price}</span></p>;
}

function App() {
  return (
    <div>
      <Special name="Ginger tea" price={15} />
      <ul>
        <Item name="Tea" price={12} />
        <Item name="Vada" price={10} />
      </ul>
      <p id="total">Both: <span className="price">₹{22}</span></p>
    </div>
  );
}
`,
    `function Price({ amount }) {
  return <span className="price">₹{amount}</span>;
}

function Item({ name, price }) {
  return <li>{name} <Price amount={price} /></li>;
}

function Special({ name, price }) {
  return <p id="special">Today: {name} <Price amount={price} /></p>;
}

function App() {
  return (
    <div>
      <Special name="Ginger tea" price={15} />
      <ul>
        <Item name="Tea" price={12} />
        <Item name="Vada" price={10} />
      </ul>
      <p id="total">Both: <Price amount={22} /></p>
    </div>
  );
}
`,
    [T('All four prices are still there', count('span.price', 4), txt('#special .price', '₹15'), txt('li:first-child .price', '₹12'), txt('li:last-child .price', '₹10'), txt('#total .price', '₹22')),
      T('Price is a component that is used three times', uses('(function\\s+Price|Price\\s*=)', 'Write a component Price.'), uses('(<Price\\s[^>]*amount=[\\s\\S]*){3}', 'Use <Price amount={...} /> in Item, in Special and in App.')),
      T('The span is written only once', uses('^(?![\\s\\S]*className="price"[\\s\\S]*className="price")', 'The span with the class price should stand only in Price.'))],
    ['`function Price({ amount }) { return … }`', 'In `Item` the number is called `price`, so pass it on: `<Price amount={price} />`.'],
    '`Item` and `Special` don\'t know any more how a price looks. When Kavi wants "Rs. 12" instead of "₹12", you change one line.'),
  R('react-c4-return', 'easy', ['map', 'arrow functions'], 'Spot the Bug: The Empty List',
    'No error, no warning, just an empty list. Everybody who writes React loses time with this one once.',
    'The menu should have three items, but the page shows nothing. **Fix the bug** in the `map`.',
    `const MENU = [
  { id: 1, name: "Tea", price: 12 },
  { id: 2, name: "Coffee", price: 15 },
  { id: 3, name: "Vada", price: 10 },
];

function App() {
  return (
    <ul>
      {MENU.map(item => {
        <li key={item.id}>{item.name} ₹{item.price}</li>
      })}
    </ul>
  );
}
`,
    `const MENU = [
  { id: 1, name: "Tea", price: 12 },
  { id: 2, name: "Coffee", price: 15 },
  { id: 3, name: "Vada", price: 10 },
];

function App() {
  return (
    <ul>
      {MENU.map(item => (
        <li key={item.id}>{item.name} ₹{item.price}</li>
      ))}
    </ul>
  );
}
`,
    [T('Three items', count('ul > li', 3)), T('Name and price are shown', txt('li:first-child', 'Tea ₹12'), txt('li:last-child', 'Vada ₹10')), T('The list still comes from MENU', uses('MENU\\.map', 'Keep MENU.map.'), uses('key=\\{', 'Keep the key.'))],
    ['What does an arrow function with `{ }` give back when there is no `return`?', 'Either write `return` in front of the `<li>`, or use `( )` instead of `{ }`.'],
    'With `{ }` the arrow function has a body, and a body without `return` gives back `undefined`. `map` made a list of three times `undefined`, and React draws nothing for that.'),
  R('react-c4-cheapest', 'medium', ['sort', 'immutability', 'derived data'], 'Cheapest First, and Back',
    '`.sort()` changes the original list. You notice it only when the user wants the old order back.',
    'Show the menu, one `<li>` with the name per item, and make the button `#sort` work:\n- the first click shows the **cheapest first**, and the button then says `Menu order`\n- the next click brings back the **original** order, and the button says `Cheapest first`\n- `#count` says how many items cost less than ₹15, for example `2 under ₹15`',
    `const MENU = [
  { id: 1, name: "Coffee", price: 15 },
  { id: 2, name: "Tea", price: 12 },
  { id: 3, name: "Halwa", price: 30 },
  { id: 4, name: "Vada", price: 10 },
];

function App() {
  const [cheapest, setCheapest] = useState(false);

  return (
    <div>
      <button id="sort">Cheapest first</button>
      <ul></ul>
      <p id="count"></p>
    </div>
  );
}
`,
    `const MENU = [
  { id: 1, name: "Coffee", price: 15 },
  { id: 2, name: "Tea", price: 12 },
  { id: 3, name: "Halwa", price: 30 },
  { id: 4, name: "Vada", price: 10 },
];

function App() {
  const [cheapest, setCheapest] = useState(false);
  const shown = cheapest ? [...MENU].sort((a, b) => a.price - b.price) : MENU;
  const cheap = MENU.filter(item => item.price < 15).length;

  return (
    <div>
      <button id="sort" onClick={() => setCheapest(!cheapest)}>{cheapest ? "Menu order" : "Cheapest first"}</button>
      <ul>{shown.map(item => <li key={item.id}>{item.name}</li>)}</ul>
      <p id="count">{cheap} under ₹15</p>
    </div>
  );
}
`,
    [T('The menu starts in its own order', count('li', 4), txt('li:first-child', 'Coffee'), txt('li:last-child', 'Vada')), T('The count is right', txt('#count', '2 under ₹15')),
      T('One click: cheapest first', click('#sort'), txt('li:first-child', 'Vada'), txt('li:nth-child(2)', 'Tea'), txt('li:last-child', 'Halwa'), txt('#sort', 'Menu order')),
      T('Another click: the original order is back', click('#sort'), txt('li:first-child', 'Coffee'), txt('li:nth-child(2)', 'Tea'), txt('li:last-child', 'Vada'), txt('#sort', 'Cheapest first'))],
    ['Work out the list before the `return`: `const shown = cheapest ? … : MENU;`', 'Sort a copy: `[...MENU].sort(…)` or `MENU.toSorted(…)`.', 'The count needs no state. Filter and take the `length`.'],
    'Only one thing is state: which order the user wants. The sorted list and the count are worked out from it in every render. With `MENU.sort(…)` the original order would be lost for ever.'),
  R('react-c5-fresh', 'medium', ['key', 'state reset'], 'A Fresh Note for Each Table',
    'Chat apps, forms and editors have this bug: you switch the person, and the text of the last one is still there.',
    'Kavi types a note for table 1 and switches to table 2, but the old note is still in the box. **Fix it**, so that every switch starts with an empty note. `Note` itself stays as it is. Don\'t use an effect.',
    `function Note() {
  const [text, setText] = useState("");
  return <input id="note" value={text} onChange={e => setText(e.target.value)} />;
}

function App() {
  const [table, setTable] = useState(1);
  const [teas, setTeas] = useState(0);
  return (
    <div>
      <h2>Table {table}</h2>
      <button id="t1" onClick={() => setTable(1)}>Table 1</button>
      <button id="t2" onClick={() => setTable(2)}>Table 2</button>
      <button id="tea" onClick={() => setTeas(teas + 1)}>Teas: {teas}</button>
      <Note />
    </div>
  );
}
`,
    `function Note() {
  const [text, setText] = useState("");
  return <input id="note" value={text} onChange={e => setText(e.target.value)} />;
}

function App() {
  const [table, setTable] = useState(1);
  const [teas, setTeas] = useState(0);
  return (
    <div>
      <h2>Table {table}</h2>
      <button id="t1" onClick={() => setTable(1)}>Table 1</button>
      <button id="t2" onClick={() => setTable(2)}>Table 2</button>
      <button id="tea" onClick={() => setTeas(teas + 1)}>Teas: {teas}</button>
      <Note key={table} />
    </div>
  );
}
`,
    [T('You can type a note', type('#note', 'less sugar'), val('#note', 'less sugar')), T('Another table starts with an empty note', click('#t2'), txt('h2', 'Table 2'), val('#note', '')),
      T('Ordering a tea keeps the note', type('#note', 'no milk'), click('#tea'), txt('#tea', 'Teas: 1'), val('#note', 'no milk')), T('Switching back starts empty again', click('#t1'), val('#note', '')),
      T('No effect is needed', avoid('useEffect'))],
    ['For React, `<Note />` is the same component at the same place, so it keeps its state.', 'What tells React "this is another one"? You know it from lists.', '`<Note key={table} />`'],
    'A new `key` means a new component: React removes the old `Note` with its state and makes a fresh one. A random key would also empty the box, but at every tea, because then each render gets a new key.'),
  R('react-c6-formdata', 'medium', ['uncontrolled inputs', 'FormData', 'forms'], 'Read the Form Once',
    'A form with ten fields doesn\'t need ten states. For simple forms the browser keeps the values for you.',
    'Finish the form **without** a state for each field:\n- `item` starts with `Tea` and `qty` with `1`, and the user can change both\n- on submit, `#last` shows `<qty> × <item>`, for example `3 × Vada`, and the form goes back to its start values\n- don\'t use `onChange`',
    `function App() {
  const [last, setLast] = useState("");

  return (
    <form id="order">
      <label>Item <input name="item" /></label>
      <label>Quantity <input name="qty" type="number" /></label>
      <button>Send</button>
      <p id="last">{last}</p>
    </form>
  );
}
`,
    `function App() {
  const [last, setLast] = useState("");

  function handleSubmit(e) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    setLast(\`\${data.get("qty")} × \${data.get("item")}\`);
    e.currentTarget.reset();
  }

  return (
    <form id="order" onSubmit={handleSubmit}>
      <label>Item <input name="item" defaultValue="Tea" /></label>
      <label>Quantity <input name="qty" type="number" defaultValue={1} /></label>
      <button>Send</button>
      <p id="last">{last}</p>
    </form>
  );
}
`,
    [T('The fields have their start values', val('[name="item"]', 'Tea'), val('[name="qty"]', '1')), T('Sending shows the order', type('[name="item"]', 'Vada'), type('[name="qty"]', '3'), submit('#order'), txt('#last', '3 × Vada')),
      T('The form is back at its start values', val('[name="item"]', 'Tea'), val('[name="qty"]', '1')), T('A second order works too', type('[name="qty"]', '2'), submit('#order'), txt('#last', '2 × Tea')),
      T('The browser keeps the values, not React', avoid('onChange'))],
    ['`defaultValue` is only the start value. `value` would lock the field.', 'In the submit handler: `e.preventDefault()` first, then `new FormData(e.currentTarget)`.', '`data.get("item")` reads a field by its `name`.'],
    'React sets the start values and then leaves the fields alone. You read everything once, when it is needed. As soon as the page must react to each key, for example to show an error while typing, use controlled inputs.'),
  R('react-c7-split', 'medium', ['component tree', 'props', 'refactoring'], 'Cut the Screen Into Pieces',
    'Cutting a design into components is the first step of every React task, and the step people skip.',
    'Everything is in one big `App`. Split it like in the sketch, and the page must look the same:\n- `MenuRow` with the props `name` and `price` draws one `<li>`\n- `MenuList` with the prop `items` draws the `<ul>` with one `MenuRow` for each item\n- `App` only puts the title and the `MenuList` together',
    `const MENU = [
  { id: 1, name: "Tea", price: 12 },
  { id: 2, name: "Coffee", price: 15 },
  { id: 3, name: "Vada", price: 10 },
];

function App() {
  return (
    <div>
      <h2>Menu</h2>
      <ul>
        {MENU.map(item => (
          <li key={item.id}><b>{item.name}</b> ₹{item.price}</li>
        ))}
      </ul>
    </div>
  );
}
`,
    `const MENU = [
  { id: 1, name: "Tea", price: 12 },
  { id: 2, name: "Coffee", price: 15 },
  { id: 3, name: "Vada", price: 10 },
];

function MenuRow({ name, price }) {
  return <li><b>{name}</b> ₹{price}</li>;
}

function MenuList({ items }) {
  return (
    <ul>
      {items.map(item => <MenuRow key={item.id} name={item.name} price={item.price} />)}
    </ul>
  );
}

function App() {
  return (
    <div>
      <h2>Menu</h2>
      <MenuList items={MENU} />
    </div>
  );
}
`,
    [T('The page looks the same', txt('h2', 'Menu'), count('ul > li', 3), txt('li:first-child > b', 'Tea'), txt('li:nth-child(2)', 'Coffee ₹15')),
      T('MenuRow draws one row from its props', uses('(function\\s+MenuRow|MenuRow\\s*=)', 'Write a component MenuRow.'), uses('<MenuRow\\s[^>]*(name=[^>]*price=|price=[^>]*name=|\\{\\.\\.\\.)', 'Pass name and price to MenuRow.')),
      T('MenuList gets the items as a prop', uses('(function\\s+MenuList|MenuList\\s*=)', 'Write a component MenuList.'), uses('<MenuList\\s+items=\\{\\s*MENU\\s*\\}\\s*/>', 'Use <MenuList items={MENU} /> in App.'), uses('^(?![\\s\\S]*MENU\\.map)', 'MenuList should use its prop items, not MENU.')),
      T('Every row has a key', uses('<MenuRow\\s[^>]*key=', 'The key belongs to the MenuRow in the map.'))],
    ['Start with the smallest piece: cut out the `<li>` and call it `MenuRow`.', 'The `key` stands where the `map` is, not inside `MenuRow`.', '`MenuList` must not know `MENU`. It draws whatever it gets.'],
    '`MenuList` can now draw drinks, snacks or a search result, because the items come from outside. Each piece has one job and a name that says what it is.'),
  R('react-c8-sign', 'medium', ['useEffect', 'dependencies'], 'The Sign Outside React',
    'Maps, charts, the page title and old widgets live outside React. An effect keeps them in step with your state.',
    'The sign `#sign` over the shop is **not** part of React. `writeSign(text)` changes it, and it counts how often it was written. Call it from an effect:\n- the sign shows `<orders> orders`, also right at the start\n- it is written again **only** when `orders` changes, not when the light is switched',
    `function writeSign(text) {
  const sign = document.querySelector("#sign");
  sign.textContent = text;
  sign.dataset.times = Number(sign.dataset.times || 0) + 1;
}

function App() {
  const [orders, setOrders] = useState(2);
  const [light, setLight] = useState(false);

  // your effect here

  return (
    <div>
      <button id="order" onClick={() => setOrders(orders + 1)}>New order</button>
      <button id="light" onClick={() => setLight(!light)}>Light: {light ? "on" : "off"}</button>
    </div>
  );
}
`,
    `function writeSign(text) {
  const sign = document.querySelector("#sign");
  sign.textContent = text;
  sign.dataset.times = Number(sign.dataset.times || 0) + 1;
}

function App() {
  const [orders, setOrders] = useState(2);
  const [light, setLight] = useState(false);

  useEffect(() => {
    writeSign(orders + " orders");
  }, [orders]);

  return (
    <div>
      <button id="order" onClick={() => setOrders(orders + 1)}>New order</button>
      <button id="light" onClick={() => setLight(!light)}>Light: {light ? "on" : "off"}</button>
    </div>
  );
}
`,
    [T('The sign is written at the start', wait(50), txt('#sign', '2 orders'), has('#sign[data-times="1"]')), T('A new order changes the sign', click('#order'), wait(50), txt('#sign', '3 orders'), has('#sign[data-times="2"]')),
      T('The light does not write the sign again', click('#light'), wait(50), txt('#light', 'on'), has('#sign[data-times="2"]')), T('You use an effect', uses('useEffect\\(', 'Call writeSign inside useEffect.'))],
    ['`useEffect(() => { … }, [ … ])`', 'The list at the end names the values that the effect uses.'],
    'Without the list the effect runs after every render, also for the light. With `[]` it runs only once and the sign stays at 2. `[orders]` says exactly when the outside world is out of date.',
    '<p id="sign">?</p>'),
  M('react-c9-cache', 'medium', ['TanStack Query', 'caching'], 'Predict: How Many Requests?',
    'Asking the server again for what you already have costs time, money and battery.',
    'Two components are on the page from the start, and both use this hook. Ten seconds later the user opens a third component that uses it too. How many times is `/api/menu` loaded?',
    'function useMenu() {\n  return useQuery({\n    queryKey: ["menu"],\n    queryFn: () => fetch("/api/menu").then(r => r.json()),\n    staleTime: 60_000,\n  });\n}',
    ['Once: all three share the answer', 'Twice: once for the first two, and once more for the third, which came later', 'Three times', 'Once every minute'],
    ['All three use the same `queryKey`. What does the library do with that?', 'How old is the answer after ten seconds, and how long is it fresh?'],
    'The key `["menu"]` is the address in the cache. The first two share one request, and the third gets the saved answer, because it is younger than 60 seconds. After that time the data counts as stale: it is loaded again only when there is a reason, such as a new component or a return to the tab.'),
  R('react-c10-ownref', 'medium', ['ref as a prop', 'focus'], 'Focus Your Own Component',
    'Design systems are full of components like this one. A field that can\'t get the focus is useless in a real form.',
    '`SearchBox` is your own component. Make the button `#find` move the keyboard focus into its input. The placeholder must still arrive too.',
    `function SearchBox({ placeholder }) {
  return <label>Search <input id="search" placeholder={placeholder} /></label>;
}

function App() {
  const searchRef = useRef(null);
  return (
    <div>
      <SearchBox placeholder="Tea, vada, bun" />
      <button id="find">Find something</button>
    </div>
  );
}
`,
    `function SearchBox({ ref, placeholder }) {
  return <label>Search <input ref={ref} id="search" placeholder={placeholder} /></label>;
}

function App() {
  const searchRef = useRef(null);
  return (
    <div>
      <SearchBox ref={searchRef} placeholder="Tea, vada, bun" />
      <button id="find" onClick={() => searchRef.current.focus()}>Find something</button>
    </div>
  );
}
`,
    [T('The placeholder still arrives', attr('#search', 'placeholder', 'Tea, vada, bun')), T('The button moves the focus into the box', click('#find'), focused('#search')), T('You use a ref, not the DOM', avoid('querySelector'), avoid('getElementById'), uses('<SearchBox[^>]*\\sref=', 'Pass the ref to SearchBox.'))],
    ['In React 19 `ref` is a normal prop: `function SearchBox({ ref, placeholder })`.', 'Pass it on to the real `<input ref={ref} />`.', '`searchRef.current.focus()`'],
    '`SearchBox` decides which of its elements the ref points to. In code for React 18 and older you will see `forwardRef` for the same job.'),
  R('react-c12-children', 'medium', ['children', 'composition', 'prop drilling'], 'Skip the Middle Man',
    'Many contexts in real apps are not needed. Passing the finished element is shorter and easier to follow.',
    '`Layout` and `Sidebar` only pass `staff` on and never use it. Remove it from both **without** a context: let them take `children`, and let `App` put `<Slip staff={staff} />` inside. The page must stay the same.',
    `function Slip({ staff }) {
  return <p id="slip">Served by {staff}</p>;
}

function Sidebar({ staff }) {
  return <aside><Slip staff={staff} /></aside>;
}

function Layout({ staff }) {
  return <main><h2>Kavi Tea Kadai</h2><Sidebar staff={staff} /></main>;
}

function App() {
  const [staff, setStaff] = useState("Mani");
  return (
    <div>
      <button id="change" onClick={() => setStaff("Devi")}>Change staff</button>
      <Layout staff={staff} />
    </div>
  );
}
`,
    `function Slip({ staff }) {
  return <p id="slip">Served by {staff}</p>;
}

function Sidebar({ children }) {
  return <aside>{children}</aside>;
}

function Layout({ children }) {
  return <main><h2>Kavi Tea Kadai</h2><Sidebar>{children}</Sidebar></main>;
}

function App() {
  const [staff, setStaff] = useState("Mani");
  return (
    <div>
      <button id="change" onClick={() => setStaff("Devi")}>Change staff</button>
      <Layout><Slip staff={staff} /></Layout>
    </div>
  );
}
`,
    [T('The slip is still in the sidebar', txt('main > aside > #slip', 'Served by Mani'), txt('main > h2', 'Kavi Tea Kadai')), T('A change of staff arrives', click('#change'), txt('#slip', 'Served by Devi')),
      T('Layout and Sidebar don\'t know staff any more', uses('^(?![\\s\\S]*(<Layout|<Sidebar)[^>]*staff)', 'Don\'t pass staff to Layout or Sidebar.'), uses('^(?![\\s\\S]*function (Layout|Sidebar)\\([^)]*staff)', 'Layout and Sidebar should not take staff.')), T('No context is used', avoid('createContext'))],
    ['`function Sidebar({ children }) { return <aside>{children}</aside>; }`', '`Layout` gives its own children to `Sidebar`.', 'In `App`: `<Layout><Slip staff={staff} /></Layout>`'],
    '`App` owns `staff` and uses it directly in the `Slip`. The boxes between them only say where the content goes. Try this before you reach for a context.'),
  R('react-c13-usefetch', 'hard', ['custom hooks', 'useEffect', 'loading states'], 'Write useLoad',
    'Loading, error and data belong together in every screen. Written once as a hook, no screen can forget one of them.',
    'Write the hook `useLoad(loader)`. `loader` is a function that returns a promise. The hook calls it **once** and returns `{ status, data, error }`:\n- `status` is `"loading"` first, then `"done"` or `"error"`\n- `data` has the answer, `error` has the text of the message\n\n`Box` already uses it. Don\'t change `Box` and `App`.',
    `const loadMenu = () => new Promise(res => setTimeout(() => res(["Tea", "Vada"]), 60));
const loadOffers = () => new Promise((res, rej) => setTimeout(() => rej(new Error("Server is down")), 60));

function useLoad(loader) {
  // your code here
  return { status: "loading", data: null, error: null };
}

function Box({ id, loader }) {
  const { status, data, error } = useLoad(loader);
  if (status === "loading") return <p id={id}>Loading…</p>;
  if (status === "error") return <p id={id}>Sorry: {error}</p>;
  return <p id={id}>{data.join(", ")}</p>;
}

function App() {
  return (
    <div>
      <Box id="menu" loader={loadMenu} />
      <Box id="offers" loader={loadOffers} />
    </div>
  );
}
`,
    `const loadMenu = () => new Promise(res => setTimeout(() => res(["Tea", "Vada"]), 60));
const loadOffers = () => new Promise((res, rej) => setTimeout(() => rej(new Error("Server is down")), 60));

function useLoad(loader) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  useEffect(() => {
    let ignore = false;
    loader()
      .then(data => { if (!ignore) setState({ status: "done", data, error: null }); })
      .catch(err => { if (!ignore) setState({ status: "error", data: null, error: err.message }); });
    return () => { ignore = true; };
  }, [loader]);
  return state;
}

function Box({ id, loader }) {
  const { status, data, error } = useLoad(loader);
  if (status === "loading") return <p id={id}>Loading…</p>;
  if (status === "error") return <p id={id}>Sorry: {error}</p>;
  return <p id={id}>{data.join(", ")}</p>;
}

function App() {
  return (
    <div>
      <Box id="menu" loader={loadMenu} />
      <Box id="offers" loader={loadOffers} />
    </div>
  );
}
`,
    [T('The menu arrives', wait(250), txt('#menu', 'Tea, Vada')), T('The error is shown', txt('#offers', 'Sorry: Server is down')),
      T('The hook uses state and an effect', uses('function\\s+useLoad[\\s\\S]*useState\\([\\s\\S]*useEffect\\([\\s\\S]*function\\s+Box', 'Use useState and useEffect inside useLoad.')),
      T('The loader is not called in every render', uses('useEffect\\([\\s\\S]*\\},?\\s*\\[[^\\]]*\\]\\s*\\)', 'Give the effect a list of dependencies.'))],
    ['One state with an object is enough: `useState({ status: "loading", data: null, error: null })`.', 'Call `loader()` in an effect with `[loader]`, then use `.then` and `.catch`.', 'When the component goes away, ignore the answer: `return () => { ignore = true; };`'],
    'Both boxes use the same hook, and each has its own state. With `[loader]` the effect runs again only when another loader comes in. This is a small `useQuery`, without the cache.'),
  M('react-c14-count', 'medium', ['re-rendering', 'props'], 'Predict: How Often Does the Header Render?',
    'Before you make anything faster, you must know what really happens.',
    'The page has loaded, and then the user clicks the button **twice**. How often did the function `Header` run in total?',
    'function Header() {\n  return <h1>Kavi Tea Kadai</h1>;\n}\n\nfunction App() {\n  const [teas, setTeas] = useState(0);\n  return (\n    <div>\n      <Header />\n      <button onClick={() => setTeas(teas + 1)}>Teas: {teas}</button>\n    </div>\n  );\n}',
    ['3 times: at the start and for each click', 'Once: it has no props, so nothing about it can change', 'Twice, once for each click', 'Never: React draws the <h1> by itself'],
    ['Whose state changes? What happens to the children of that component?', 'Don\'t forget the first render.'],
    'When `App` renders again, its children run too, with or without props: once at the start and once per click. The DOM of the header is not touched, and running such a small function costs almost nothing. Only `memo` would skip it.'),
  R('react-c14-first50', 'medium', ['long lists', 'performance'], 'Show 50, Not 3,000',
    'Three thousand rows make every key press slow. Nobody reads them all, so don\'t draw them all.',
    'The page draws all 3,000 customers and gets slow. Make it fast:\n- show only the **first 50** that match the search\n- `#info` says how many match in total, for example `50 of 3000 shown`, or `20 of 20 shown` when only 20 match\n- the search must still look through **all** customers',
    `const CUSTOMERS = Array.from({ length: 3000 }, (_, i) => "Customer " + (i + 1));

function App() {
  const [q, setQ] = useState("");
  const matches = CUSTOMERS.filter(name => name.includes(q));

  return (
    <div>
      <label>Search <input id="q" value={q} onChange={e => setQ(e.target.value)} /></label>
      <p id="info">{matches.length} shown</p>
      <ul>{matches.map(name => <li key={name}>{name}</li>)}</ul>
    </div>
  );
}
`,
    `const CUSTOMERS = Array.from({ length: 3000 }, (_, i) => "Customer " + (i + 1));

function App() {
  const [q, setQ] = useState("");
  const matches = CUSTOMERS.filter(name => name.includes(q));
  const shown = matches.slice(0, 50);

  return (
    <div>
      <label>Search <input id="q" value={q} onChange={e => setQ(e.target.value)} /></label>
      <p id="info">{shown.length} of {matches.length} shown</p>
      <ul>{shown.map(name => <li key={name}>{name}</li>)}</ul>
    </div>
  );
}
`,
    [T('Only 50 rows are drawn', count('li', 50), txt('#info', '50 of 3000 shown')), T('A search looks through all customers', type('#q', '2999'), count('li', 1), txt('li', 'Customer 2999'), txt('#info', '1 of 1 shown')),
      T('A search with more than 50 results', type('#q', '29'), count('li', 50), txt('#info', '50 of 159 shown')), T('No results', type('#q', 'xyz'), count('li', 0), txt('#info', '0 of 0 shown'))],
    ['Filter first, cut after that. What goes wrong the other way round?', '`matches.slice(0, 50)`', 'You need both numbers: `shown.length` and `matches.length`.'],
    'Filtering 3,000 texts takes less than a millisecond; making 3,000 DOM elements is the slow part. When users must scroll through everything, use a virtual list such as `react-window`, which draws only the visible rows.'),
  R('react-c15-table', 'medium', ['routing', 'lookup table', 'navigation'], 'A Table of Pages',
    'Every router has a table like this inside. New pages become one new line, and the menu can never forget one.',
    'Replace the growing `if` chain by a table:\n- `ROUTES` maps the paths `/`, `/cart` and `/about` to `Menu`, `Cart` and `About`\n- the `nav` has one button for each path **from the table**, with the path as its text\n- the button of the current page is `disabled`\n- a path that isn\'t in the table shows `<p id="page">Page not found</p>`',
    `function Menu() { return <p id="page">Tea, coffee, vada</p>; }
function Cart() { return <p id="page">Your cart is empty</p>; }
function About() { return <p id="page">Since 1998 in Mylapore</p>; }

function App() {
  const [path, setPath] = useState("/");

  let page;
  if (path === "/") page = <Menu />;
  else if (path === "/cart") page = <Cart />;

  return (
    <div>
      <nav>
        <button onClick={() => setPath("/")}>/</button>
        <button onClick={() => setPath("/cart")}>/cart</button>
      </nav>
      <button id="old" onClick={() => setPath("/old-link")}>An old link</button>
      {page}
    </div>
  );
}
`,
    `function Menu() { return <p id="page">Tea, coffee, vada</p>; }
function Cart() { return <p id="page">Your cart is empty</p>; }
function About() { return <p id="page">Since 1998 in Mylapore</p>; }
function NotFound() { return <p id="page">Page not found</p>; }

const ROUTES = { "/": Menu, "/cart": Cart, "/about": About };

function App() {
  const [path, setPath] = useState("/");
  const Page = ROUTES[path] ?? NotFound;

  return (
    <div>
      <nav>
        {Object.keys(ROUTES).map(p => (
          <button key={p} disabled={p === path} onClick={() => setPath(p)}>{p}</button>
        ))}
      </nav>
      <button id="old" onClick={() => setPath("/old-link")}>An old link</button>
      <Page />
    </div>
  );
}
`,
    [T('Three buttons, and the current one is disabled', count('nav button', 3), has('nav button:first-child:disabled'), count('nav button:disabled', 1), txt('#page', 'Tea, coffee, vada')),
      T('The cart', click('nav button:nth-child(2)'), txt('#page', 'Your cart is empty'), has('nav button:nth-child(2):disabled'), count('nav button:disabled', 1)),
      T('The new page About', txt('nav button:nth-child(3)', '/about'), click('nav button:nth-child(3)'), txt('#page', 'Since 1998')),
      T('An unknown path', click('#old'), txt('#page', 'Page not found'), none('nav button:disabled')), T('The buttons come from the table', uses('ROUTES\\s*=\\s*[\\{\\[]', 'Write the table ROUTES.'), uses('ROUTES\\)?\\s*\\.?[\\s\\S]*\\.map\\(', 'Make the buttons with map.'))],
    ['`const ROUTES = { "/": Menu, … }` holds the components, not `<Menu />`.', 'A variable for a component needs a capital letter: `const Page = ROUTES[path] ?? NotFound;`', '`Object.keys(ROUTES)` gives the paths.'],
    'A component is a value, so it can stand in an object. The path picks it, and `??` catches everything that is not in the table.'),
  R('react-c15-staff', 'medium', ['protected routes', 'login', 'redirect'], 'Only for Staff',
    'Almost every app has pages that need a login. People should land where they wanted to go, not on the start page.',
    'Protect the page `/report`:\n- without a login it shows `<p id="page">Please log in</p>` and the button `#login`, never the sales\n- a click on `#login` logs in, and the report is shown **at once**, without another click\n- `Log out` hides the report again. The menu is open for everybody',
    `function App() {
  const [path, setPath] = useState("/");
  const [loggedIn, setLoggedIn] = useState(false);

  let page = <p id="page">Tea ₹12</p>;
  if (path === "/report") page = <p id="page">Sales today: ₹4250</p>;

  return (
    <div>
      <button id="menu" onClick={() => setPath("/")}>Menu</button>
      <button id="report" onClick={() => setPath("/report")}>Report</button>
      {loggedIn && <button id="logout" onClick={() => setLoggedIn(false)}>Log out</button>}
      {page}
    </div>
  );
}
`,
    `function App() {
  const [path, setPath] = useState("/");
  const [loggedIn, setLoggedIn] = useState(false);

  let page = <p id="page">Tea ₹12</p>;
  if (path === "/report") {
    page = loggedIn
      ? <p id="page">Sales today: ₹4250</p>
      : (
        <div>
          <p id="page">Please log in</p>
          <button id="login" onClick={() => setLoggedIn(true)}>Log in</button>
        </div>
      );
  }

  return (
    <div>
      <button id="menu" onClick={() => setPath("/")}>Menu</button>
      <button id="report" onClick={() => setPath("/report")}>Report</button>
      {loggedIn && <button id="logout" onClick={() => setLoggedIn(false)}>Log out</button>}
      {page}
    </div>
  );
}
`,
    [T('The menu is open for everybody', txt('#page', 'Tea ₹12'), none('#login')), T('The report asks for a login first', click('#report'), txt('#page', 'Please log in'), notTxt('#root', '4250'), has('#login')),
      T('After the login the report is there at once', click('#login'), txt('#page', '₹4250'), none('#login')), T('Log out hides it again', click('#logout'), txt('#page', 'Please log in'), notTxt('#root', '4250')),
      T('The menu still works', click('#menu'), txt('#page', 'Tea ₹12'))],
    ['The path stays `/report`, also without a login. Only what you **show** depends on `loggedIn`.', '`page = loggedIn ? … : …`', 'The login button only sets `loggedIn`. The rest follows by itself.'],
    'Because the path did not change, the login brings the person straight to the page they asked for. This only hides the page: anybody can read the code in the browser. The server must check the login too, before it sends the sales.'),
  X('react-c16-guard', 'medium', ['context', 'null', 'generics'], 'The Hook That Throws',
    'A forgotten provider gives a strange error far away. One small function turns it into a sentence that says what to do.',
    'A context without a default value has the type `Value | null`. Write the function that every `useTheme` and `useCart` needs: `must(value, name)` returns the value **without** `null` in its type. When it is `null`, it throws `Error("useTheme must be used inside <ThemeProvider>")`, where `Theme` is the `name`.\n\nIt must work for every type of value.',
    'function must<T>(value: T | null, name: string): T',
    'function must(value: unknown, name: string) {\n  return value;\n}\n',
    'function must<T>(value: T | null, name: string): T {\n  if (value === null) throw new Error(`use${name} must be used inside <${name}Provider>`);\n  return value;\n}\n',
    [run('return must({ theme: "dark" }, "Theme");', { theme: 'dark' }, 'returns the value'), run('try { must(null, "Theme"); } catch (e) { return e.message; }', 'useTheme must be used inside <ThemeProvider>', 'throws a helpful error'),
      run('try { must(null, "Cart"); } catch (e) { return e.message; }', 'useCart must be used inside <CartProvider>', 'the name is used'), run('return [must(0, "Count"), must("", "Name"), must(false, "Open")];', [0, '', false], '0, "" and false are real values'),
      ok('type Theme = { theme: "light" | "dark"; toggle: () => void }; const ctx = null as Theme | null; const t: Theme = must(ctx, "Theme"); t.toggle();', 'null is gone from the type'),
      ok('const n: number = must(5 as number | null, "Count"); const s: string = must("a" as string | null, "Name");', 'Works for every type'),
      no('const s: string = must(5 as number | null, "Count");', 'A number stays a number'), lacks('\\bany\\b|\\bas\\b|return value!', 'No any, as or !', 'Let the check remove the null.')],
    ['One type parameter: `function must<T>(value: T | null, name: string): T`', '`if (value === null) throw …`: after that line TypeScript knows that it isn\'t null.', '`if (!value)` would refuse 0 and the empty text too.'],
    'In a component it looks like this: `const useTheme = () => must(useContext(ThemeContext), "Theme");`. Everybody who uses the hook gets the real type and never has to check for `null`.')
];
