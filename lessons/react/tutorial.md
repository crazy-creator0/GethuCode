# React: Build UIs From Data

## Chapter 1 — Why React?

> [!story]
> Kavi's order page from the JavaScript track works, but every click has five jobs: update the array, rebuild the list, recount the total, enable the button, change the badge. Forget one and the screen lies. Divya says: "In React you only change the **data**. React redraws the screen to match." People say React is hard. It isn't. It's one idea, used again and again: **the screen is a function of the data.**

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Screen Is a Function of the Data | 1.1 |
| Components Are Just Functions | 1.2 |
| How React Updates the Page | 1.3 |
| Where React Code Lives in a Real Project | 1.4 |
| How React Exercises Work | 1.5 |

### Lab 1.1 — The Screen Is a Function of the Data

In plain JavaScript you tell the page **how** to change (`textContent = …`). In React you describe **what** the page should look like for the current data, and React does the changes.

```jsx
function App() {
  const [teas, setTeas] = useState(0);        // the data (state)

  return (                                     // what the screen looks like for that data
    <div>
      <h2>Teas sold: {teas}</h2>
      <button onClick={() => setTeas(teas + 1)}>+1 tea</button>
      {teas >= 5 && <p>🎉 Bonus: free biscuit!</p>}
    </div>
  );
}
```

Click the button. You never touched the `<h2>` or the bonus line; React re-ran `App` with the new `teas` and updated only what changed.

| Plain JS (imperative) | React (declarative) |
|---|---|
| "find #count, set its text, then show #bonus if…" | "the heading shows `teas`; the bonus shows when `teas >= 5`" |
| you keep the page and the data in sync | React keeps them in sync |
| easy to forget one update | impossible to forget: everything comes from the data |

> [!ivlothaan]
> `UI = f(state)`. Change the state, React calls your function again, and the screen follows. That's React.

**→ Challenge: Imperative or Declarative?**

### Lab 1.2 — Components Are Just Functions

A **component** is a function that returns what to show. Its name starts with a **capital letter**, and you use it like an HTML tag.

```jsx
function Header() {
  return <h1>Kavi Tea Kadai</h1>;
}

function OpenHours() {
  return <p>Open 6 AM – 10 PM</p>;
}

function App() {
  return (
    <div>
      <Header />
      <OpenHours />
      <OpenHours />
    </div>
  );
}
```

| Rule | Why |
|---|---|
| Capital first letter: `Header` | lowercase `<header>` means the HTML tag |
| returns JSX (or `null` for nothing) | that's what React draws |
| use it as `<Header />` | like a custom HTML tag |
| reuse as many times as you like | each use is independent |

> [!mistake]
> **`function header()` + `<header />`** renders an empty HTML `<header>`, not your component. Capitalise component names.

**→ Challenge: One Stamp, Three Cards**

### Lab 1.3 — How React Updates the Page

```jsx
function App() {
  const [price, setPrice] = useState(12);
  console.log("App ran with price", price);      // watch the console
  return (
    <div>
      <p>Tea: ₹{price}</p>
      <p>This line never changes</p>
      <button onClick={() => setPrice(price + 1)}>Raise price</button>
    </div>
  );
}
```

Each click: **1. render** (React calls `App` again and gets the new description), **2. compare** (React compares it with the last one), **3. commit** (React changes only the real DOM nodes that differ: here one text node).

| Step | Who | What happens |
|---|---|---|
| trigger | you | `setPrice(…)` |
| render | React calls your component | builds a new description (cheap objects) |
| reconcile | React | finds the differences |
| commit | React | updates the real DOM, only where needed |

> [!tip]
> "Re-render" doesn't mean "redraw the whole page". It means "call the function again". Only the differences touch the DOM.

**→ Challenge: What Does React Re-run?**

### Lab 1.4 — Where React Code Lives in a Real Project

```text
npm create vite@latest kadai-app -- --template react      # or react-ts
cd kadai-app && npm install && npm run dev

kadai-app/
├── index.html          <div id="root"></div>  + <script type="module" src="/src/main.jsx">
├── src/
│   ├── main.jsx        createRoot(document.getElementById("root")).render(<App />)
│   ├── App.jsx         export default function App() { … }
│   └── components/     MenuCard.jsx, Cart.jsx, …
└── package.json        react, react-dom, vite
```

```jsx
// main.jsx does exactly this (the lessons here do it for you when you write App):
function App() {
  return <p>Mounted into #root by createRoot</p>;
}
const root = createRoot(document.getElementById("root"));
root.render(<App />);
```

| File | Job |
|---|---|
| `index.html` | one empty `<div id="root">` |
| `main.jsx` | mounts `<App />` into it, once |
| `App.jsx` | your top component |
| `components/*.jsx` | one component per file (usually) |

> [!tip]
> In these lessons and exercises, `useState`, `useEffect` and the other hooks are already available, and `App` is mounted for you. `import { useState } from "react";` lines are allowed (and you'll write them in real projects).

**→ Challenge: Mount It Yourself**

### Lab 1.5 — How React Exercises Work

React exercises render your `App` in a hidden page, then act like a user: **click** buttons, **type** in inputs, **wait**, and check what's on screen. So test with your own clicks in the preview first.

```jsx
// An exercise might say: "Clicking +1 shows the new count in #count".
function App() {
  const [count, setCount] = useState(0);
  return (
    <>
      <span id="count">{count}</span>
      <button onClick={() => setCount(count + 1)}>+1</button>
    </>
  );
}
```

| The grader can | Example check |
|---|---|
| read text | `#count` shows "2" |
| count elements | 3 `li` items |
| click / type / submit | click "+1" twice |
| wait | for a fake server to answer |

> [!try]
> Change `count + 1` to `count + 2` and click. Notice how the whole screen is still correct. Nothing else needed changing.

**→ Challenge: Hello, React**

**→ Challenge: Two Components**

**→ Challenge: Capital Letters Matter**

---

## Chapter 2 — JSX

> [!story]
> Divya opens `App.jsx` and frowns: "HTML inside JavaScript?" It looks like HTML, but it's **JSX**: a short way to write JavaScript function calls. Once she knows the five small differences from HTML, she writes it as fast as plain HTML.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| JSX Is JavaScript | 2.1 |
| Curly Braces: JavaScript Inside JSX | 2.2 |
| Attributes: the Five Differences From HTML | 2.3 |
| One Parent, and Fragments | 2.4 |
| Comments, Whitespace and What Renders Nothing | 2.5 |

### Lab 2.1 — JSX Is JavaScript

Every JSX tag becomes a `React.createElement(...)` call. That's why JSX can live inside functions, variables and arrays.

```jsx
const a = <h2 className="title">Menu</h2>;
const b = React.createElement("h2", { className: "title" }, "Menu");   // exactly the same thing

console.log(a.type, a.props);            // h2 { className: "title", children: "Menu" }

function App() {
  const heading = <h2>Today's special</h2>;   // JSX in a variable
  const items = [<li key="t">Tea</li>, <li key="v">Vada</li>];   // JSX in an array
  return (
    <div>
      {heading}
      <ul>{items}</ul>
      {b}
    </div>
  );
}
```

| JSX | Becomes |
|---|---|
| `<p>Hi</p>` | `createElement("p", null, "Hi")` |
| `<Card title="Tea" />` | `createElement(Card, { title: "Tea" })` |
| `<a href={url}>Go</a>` | `createElement("a", { href: url }, "Go")` |

**→ Challenge: The Same Page Without JSX**

### Lab 2.2 — Curly Braces: JavaScript Inside JSX

`{ }` holds any JavaScript **expression** (something that gives a value).

```jsx
function App() {
  const shop = "Kavi Tea Kadai";
  const price = 12;
  const qty = 3;
  const open = new Date().getHours() < 22;
  const fmt = (n) => "₹" + n.toFixed(2);

  return (
    <div>
      <h2>{shop.toUpperCase()}</h2>
      <p>{qty} × Tea = {fmt(price * qty)}</p>
      <p>Status: {open ? "Open" : "Closed"}</p>
      <p>Items: {["Tea", "Vada", "Bun"].join(", ")}</p>
      <p title={`Price is ${price}`}>Hover me</p>
    </div>
  );
}
```

| Allowed in `{ }` | Not allowed |
|---|---|
| variables, maths, function calls | `if`, `for`, `switch` statements |
| ternary `a ? b : c` | declarations (`const x = …`) |
| `&&`, template strings | plain objects `{ {a: 1} }` as children |
| `.map(...)` returning JSX | |

> [!mistake]
> **Rendering an object:** `{order}` crashes ("Objects are not valid as a React child"). Render its fields: `{order.item}`.

**→ Challenge: Show the Bill**

### Lab 2.3 — Attributes: the Five Differences From HTML

```jsx
function App() {
  return (
    <form>
      <label htmlFor="qty" className="label">Quantity</label>
      <input id="qty" type="number" defaultValue={1} maxLength={3} />
      <p style={{ color: "white", backgroundColor: "#0a7", padding: 8 }}>Style is an object</p>
      <img src="lessons/img/tea.svg" alt="A glass of tea" width={60} />
      <button type="button" onClick={() => console.log("clicked")} disabled={false}>Order</button>
    </form>
  );
}
```

| HTML | JSX | Why |
|---|---|---|
| `class` | `className` | `class` is a JS keyword |
| `for` | `htmlFor` | `for` is a JS keyword |
| `style="color: red"` | `style={{ color: "red" }}` | an object, camelCase keys |
| `onclick="…"` | `onClick={fn}` | camelCase, a function (not a string) |
| `<img>`, `<br>` | `<img />`, `<br />` | every tag must close |

> [!tip]
> Numbers in `style` mean pixels: `padding: 8` is `8px`. Use strings for other units: `width: "50%"`.

**→ Challenge: Fix the HTML Habits**

**→ Challenge: Spot the Broken JSX**

### Lab 2.4 — One Parent, and Fragments

A component returns **one** thing. Wrap siblings in a parent, or in a **Fragment** `<>…</>` that adds nothing to the page.

```jsx
function Price() {
  return (
    <>
      <dt>Tea</dt>
      <dd>₹12</dd>
    </>
  );
}

function App() {
  return (
    <dl>
      <Price />
      <Price />
    </dl>
  );
}
```

| Option | Adds an element? | Use |
|---|---|---|
| `<div>…</div>` | yes | when you need a box for layout/styling |
| `<>…</>` | no | table rows, list items, `dt`/`dd` pairs |
| `<Fragment key={id}>` | no | fragments in a list (need a key) |

> [!mistake]
> **Two roots:** `return <h2/> <p/>` is a syntax error ("Adjacent JSX elements must be wrapped"). Wrap them.

**→ Challenge: Return One Parent**

### Lab 2.5 — Comments, Whitespace and What Renders Nothing

```jsx
function App() {
  const note = null;
  return (
    <div>
      {/* a JSX comment */}
      <p>Tea {"  "} Vada</p>
      <p>{true}{false}{null}{undefined}</p>
      <p>{0}</p>
      <p>{note ?? "No note"}</p>
    </div>
  );
}
```

| Value in `{ }` | Shows |
|---|---|
| string, number | the text (yes, `0` shows "0") |
| `true`, `false`, `null`, `undefined` | nothing |
| JSX element / array of elements | the elements |
| object | error |

> [!try]
> Change `{0}` to `{[1, 2, 3]}`. Arrays of strings/numbers render side by side.

**→ Challenge: Objects Are Not Valid Children**

---

## Chapter 3 — Components and Props

> [!story]
> The menu board has 12 items, and Divya copy-pasted the same card markup 12 times. When Kavi wants a "veg" badge on each, she has to edit 12 places. A component with **props** is one card recipe; each use passes its own name, price and badge.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Props: Inputs to a Component | 3.1 |
| Destructuring and Default Props | 3.2 |
| children: Components That Wrap Content | 3.3 |
| Composition: Small Pieces, Big Screens | 3.4 |
| Props Are Read-Only | 3.5 |

### Lab 3.1 — Props: Inputs to a Component

Props are to components what arguments are to functions.

```jsx
function MenuCard(props) {
  return (
    <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 8, margin: 4 }}>
      <b>{props.name}</b> — ₹{props.price}
    </div>
  );
}

function App() {
  return (
    <div>
      <MenuCard name="Masala tea" price={12} />
      <MenuCard name="Filter coffee" price={15} />
      <MenuCard name="Medu vada" price={10} />
    </div>
  );
}
```

| Pass | Write |
|---|---|
| a string | `name="Tea"` |
| a number / boolean / variable | `price={12}`, `veg={true}`, `item={tea}` |
| `true` shorthand | `<Badge veg />` means `veg={true}` |
| an object / array | `item={{ name: "Tea" }}`, `tags={["hot"]}` |
| a function | `onAdd={addToCart}` |

**→ Challenge: A Reusable Menu Card**

### Lab 3.2 — Destructuring and Default Props

```jsx
function MenuCard({ name, price, veg = true, tag = "" }) {   // destructure + defaults
  return (
    <p>
      {veg ? "🟢" : "🔴"} {name} ₹{price} {tag && <small>({tag})</small>}
    </p>
  );
}

function App() {
  const special = { name: "Egg puff", price: 20, veg: false, tag: "new" };
  return (
    <div>
      <MenuCard name="Tea" price={12} />
      <MenuCard {...special} />          {/* spread an object as props */}
    </div>
  );
}
```

| Pattern | Use |
|---|---|
| `({ name, price })` | read props by name (the usual style) |
| `({ veg = true })` | default when the prop isn't passed |
| `<Card {...item} />` | pass every field of an object |
| `({ name, ...rest })` | pass the rest on: `<div {...rest}>` |

**→ Challenge: Default Badge**

### Lab 3.3 — children: Components That Wrap Content

Whatever you put **between** the tags arrives as the `children` prop.

```jsx
function Card({ title, children }) {
  return (
    <section style={{ border: "2px solid #0a7", borderRadius: 10, padding: 10, margin: 6 }}>
      <h3 style={{ margin: 0 }}>{title}</h3>
      {children}
    </section>
  );
}

function App() {
  return (
    <div>
      <Card title="Morning specials">
        <p>Masala tea + vada combo ₹20</p>
      </Card>
      <Card title="Notice">
        <p>Closed on Tuesday</p>
        <button>OK</button>
      </Card>
    </div>
  );
}
```

| Use `children` for | Example |
|---|---|
| layout wrappers | `<Page>`, `<Card>`, `<Modal>` |
| styled boxes | `<Alert type="error">Text</Alert>` |
| providers | `<ThemeProvider>…</ThemeProvider>` (Chapter 12) |

**→ Challenge: A Card With Children**

### Lab 3.4 — Composition: Small Pieces, Big Screens

```jsx
function Price({ amount }) {
  return <span style={{ color: "#0a7", fontWeight: 700 }}>₹{amount}</span>;
}
function Item({ name, price }) {
  return <li>{name} <Price amount={price} /></li>;
}
function Menu({ title, items }) {
  return (
    <div>
      <h3>{title}</h3>
      <ul>{items.map(i => <Item key={i.name} name={i.name} price={i.price} />)}</ul>
    </div>
  );
}
function App() {
  return (
    <>
      <Menu title="Drinks" items={[{ name: "Tea", price: 12 }, { name: "Coffee", price: 15 }]} />
      <Menu title="Snacks" items={[{ name: "Vada", price: 10 }]} />
    </>
  );
}
```

| Make a new component when | Example |
|---|---|
| the same markup repeats | `Item`, `Price` |
| a part has its own job | `Cart`, `SearchBox` |
| a file passes ~150 lines | split by section |

**→ Challenge: Take the Price Out**

### Lab 3.5 — Props Are Read-Only

A component must **never change its props**. Data flows down; to change it, the parent passes a function (Chapter 7).

```jsx
function Bill({ order }) {
  // order.qty = order.qty + 1;     ❌ never change props (the parent's data!)
  const total = order.price * order.qty;   // ✅ compute new values instead
  return <p>{order.qty} × {order.item} = ₹{total}</p>;
}

function App() {
  const order = Object.freeze({ item: "Tea", price: 12, qty: 2 });
  return <Bill order={order} />;
}
```

| Do | Don't |
|---|---|
| read props, compute values from them | assign to `props.x` or mutate `props.list.push()` |
| ask the parent to change data (callback prop) | keep a copy in state "to edit it" (Chapter 7) |

> [!mistake]
> Mutating props seems to work sometimes, then the screen goes out of sync, because React didn't know anything changed.

**→ Challenge: Can a Component Change Its Props?**

**→ Challenge: Spot the Prop Mutation**

---

## Chapter 4 — Lists and Conditional Rendering

> [!story]
> The menu now comes as an array of 20 items. Some are veg, some are sold out, some are "new". Divya needs to show each item once, hide sold-out ones, show a badge for new ones and a friendly message when nothing matches. In React that's just `.map()`, `.filter()` and `&&`: the same JavaScript from the JS track, now returning JSX.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Rendering a List With map | 4.1 |
| Keys: Which Item Is Which? | 4.2 |
| Conditional Rendering: &&, ?: and Early Return | 4.3 |
| The 0 && Bug | 4.4 |
| Filter and Sort Before You Render | 4.5 |

### Lab 4.1 — Rendering a List With map

```jsx
const MENU = [
  { id: 1, name: "Masala tea", price: 12 },
  { id: 2, name: "Filter coffee", price: 15 },
  { id: 3, name: "Medu vada", price: 10 },
];

function App() {
  return (
    <ul>
      {MENU.map(item => (
        <li key={item.id}>
          {item.name} — ₹{item.price}
        </li>
      ))}
    </ul>
  );
}
```

| Part | Why |
|---|---|
| `{MENU.map(...)}` | turns each item into JSX |
| `key={item.id}` | tells React which item is which (next lab) |
| `( … )` after `=>` | returns the JSX (no `return` needed) |

> [!mistake]
> **Curly braces without return:** `items.map(i => { <li>{i}</li> })` renders nothing. Use `( )` or write `return`.

**→ Challenge: Spot the Bug: The Empty List**

### Lab 4.2 — Keys: Which Item Is Which?

Keys let React match items between renders. Use a **stable, unique id** from your data.

```jsx
function App() {
  const [items, setItems] = useState([
    { id: "t", name: "Tea" },
    { id: "c", name: "Coffee" },
    { id: "v", name: "Vada" },
  ]);
  const removeFirst = () => setItems(items.slice(1));
  return (
    <div>
      <button onClick={removeFirst}>Remove first</button>
      <h4>Key = id (correct)</h4>
      {items.map(i => <p key={i.id}>{i.name} <input placeholder="note" /></p>)}
      <h4>Key = index (buggy)</h4>
      {items.map((i, index) => <p key={index}>{i.name} <input placeholder="note" /></p>)}
    </div>
  );
}
```

> [!try]
> Type a note next to "Tea" in **both** lists, then press "Remove first". With index keys, your note jumps to "Coffee": React thought item 0 was still the same item.

| Key | OK? |
|---|---|
| database id, slug, unique name | ✅ |
| index | only for static lists that never reorder/insert/delete |
| `Math.random()` | ❌ new key every render: everything remounts |
| missing | ⚠️ React warns in the console, and uses the index |

**→ Challenge: Key/reconciliation bug**

**→ Challenge: React key reconciliation bug**

**→ Challenge: Render the Menu**

**→ Challenge: Why Not Index Keys?**

### Lab 4.3 — Conditional Rendering: &&, ?: and Early Return

```jsx
function Item({ name, price, isNew, soldOut }) {
  if (soldOut) return <li style={{ color: "#999" }}><s>{name}</s> (sold out)</li>;   // early return
  return (
    <li>
      {name} ₹{price}
      {isNew && <b style={{ color: "#c50" }}> NEW</b>}                  {/* show or nothing */}
      {price > 12 ? <small> (premium)</small> : <small> (value)</small>} {/* one or the other */}
    </li>
  );
}

function App() {
  return (
    <ul>
      <Item name="Tea" price={12} />
      <Item name="Rose milk" price={25} isNew />
      <Item name="Bajji" price={15} soldOut />
    </ul>
  );
}
```

| Pattern | Use |
|---|---|
| `cond && <X/>` | show X or nothing |
| `cond ? <A/> : <B/>` | one of two |
| `if (…) return …` | a whole different output (loading, error, empty) |
| `return null` | render nothing at all |

**→ Challenge: Veg Badge and Sold Out**

**→ Challenge: Empty Cart Message**

### Lab 4.4 — The 0 && Bug

`&&` returns its left side when it's falsy. `0` is falsy **but renders as "0"**.

```jsx
function App() {
  const cart = [];
  return (
    <div>
      <p>Buggy: {cart.length && <b>{cart.length} items</b>}</p>
      <p>Fixed: {cart.length > 0 && <b>{cart.length} items</b>}</p>
      <p>Also fine: {cart.length ? <b>{cart.length} items</b> : "Cart is empty"}</p>
    </div>
  );
}
```

| Left side | `left && <X/>` shows |
|---|---|
| `false`, `null`, `undefined`, `""` | nothing |
| `0` | **0** (the bug) |
| `NaN` | **NaN** |

> [!tip]
> Make the left side a real boolean: `count > 0 &&`, `!!count &&`, or use a ternary.

**→ Challenge: Spot the 0 Bug**

### Lab 4.5 — Filter and Sort Before You Render

```jsx
const MENU = [
  { id: 1, name: "Tea", price: 12, veg: true },
  { id: 2, name: "Egg puff", price: 20, veg: false },
  { id: 3, name: "Vada", price: 10, veg: true },
  { id: 4, name: "Coffee", price: 15, veg: true },
];

function App() {
  const [vegOnly, setVegOnly] = useState(false);
  const shown = MENU
    .filter(i => !vegOnly || i.veg)
    .toSorted((a, b) => a.price - b.price);

  return (
    <div>
      <label><input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      {shown.length === 0
        ? <p>No items match.</p>
        : <ul>{shown.map(i => <li key={i.id}>{i.name} ₹{i.price}</li>)}</ul>}
      <p>{shown.length} of {MENU.length} items</p>
    </div>
  );
}
```

| Step | Where |
|---|---|
| filter, sort, group | plain JS **before** the `return` |
| empty state | `length === 0 ? message : list` |
| counts and totals | computed from the same array |

> [!mistake]
> **`.sort()` on props or state** mutates the original array. Use `.toSorted()` or `[...list].sort()`.

**→ Challenge: Cheapest First, and Back**

---

## Chapter 5 — State With useState

> [!story]
> The tea counter on the old page used a global `let count`. When Divya changed it, the screen didn't update until something else redrew. React needs to **know** when data changes. `useState` gives a component a memory that React watches: change it with the setter, and React re-renders.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| useState: A Component's Memory | 5.1 |
| State Is a Snapshot (and the Updater Function) | 5.2 |
| Objects and Arrays: Replace, Don't Mutate | 5.3 |
| Don't Store What You Can Calculate | 5.4 |
| When Does State Reset? | 5.5 |

### Lab 5.1 — useState: A Component's Memory

```jsx
function TeaCounter() {
  const [teas, setTeas] = useState(0);          // [current value, setter] = useState(initial)
  return (
    <p>
      Teas: <b>{teas}</b>{" "}
      <button onClick={() => setTeas(teas + 1)}>+1</button>
      <button onClick={() => setTeas(0)}>Reset</button>
    </p>
  );
}

function App() {
  return (
    <>
      <TeaCounter />
      <TeaCounter />   {/* each copy has its own state */}
    </>
  );
}
```

| Part | Means |
|---|---|
| `useState(0)` | create state, starting at 0 (first render only) |
| `teas` | the value **for this render** |
| `setTeas(x)` | "next render, teas is x" + ask React to re-render |
| two `<TeaCounter />` | two separate memories |

> [!mistake]
> **`let teas = 0; teas++`** inside a component: the variable is recreated every render and React never re-renders. Use state.

**→ Challenge: Tea Counter**

### Lab 5.2 — State Is a Snapshot (and the Updater Function)

`teas` doesn't change inside the current render. Setting state schedules the **next** render.

```jsx
function App() {
  const [teas, setTeas] = useState(0);

  function addThreeBuggy() {
    setTeas(teas + 1);      // teas is 0 in this render
    setTeas(teas + 1);      // still 0
    setTeas(teas + 1);      // still 0  → result: 1
    console.log("right after setting:", teas);   // 0 (snapshot)
  }
  function addThree() {
    setTeas(t => t + 1);    // updater: uses the latest value
    setTeas(t => t + 1);
    setTeas(t => t + 1);    // → +3
  }
  return (
    <div>
      <p>Teas: {teas}</p>
      <button onClick={addThreeBuggy}>+3 (buggy)</button>
      <button onClick={addThree}>+3 (updater)</button>
    </div>
  );
}
```

| Write | When |
|---|---|
| `setX(newValue)` | the new value doesn't depend on the old one |
| `setX(old => old + 1)` | it depends on the old value (counters, toggles, async code) |

**→ Challenge: Predict the Snapshot**

### Lab 5.3 — Objects and Arrays: Replace, Don't Mutate

React compares old and new state by **reference**. If you mutate and set the same object, React sees "no change".

```jsx
function App() {
  const [cart, setCart] = useState([]);
  const [order, setOrder] = useState({ table: 1, parcel: false });

  const addTea = () => setCart([...cart, { id: Date.now(), item: "Tea" }]);     // add
  const removeLast = () => setCart(cart.slice(0, -1));                         // remove
  const renameAll = () => setCart(cart.map(c => ({ ...c, item: c.item + "!" }))); // change each
  const toggleParcel = () => setOrder({ ...order, parcel: !order.parcel });     // change one field

  const buggyAdd = () => { cart.push({ id: Date.now(), item: "Vada" }); setCart(cart); }   // ❌ same array

  return (
    <div>
      <button onClick={addTea}>Add tea</button>
      <button onClick={removeLast}>Remove last</button>
      <button onClick={renameAll}>Rename</button>
      <button onClick={toggleParcel}>Parcel: {order.parcel ? "yes" : "no"}</button>
      <button onClick={buggyAdd}>Buggy add</button>
      <p>{cart.length} items: {cart.map(c => c.item).join(", ")}</p>
    </div>
  );
}
```

| Goal | Array | Object |
|---|---|---|
| add | `[...list, x]` | `{ ...obj, key: v }` |
| remove | `list.filter(x => x.id !== id)` | `const { key, ...rest } = obj` |
| change one | `list.map(x => x.id === id ? { ...x, qty: 2 } : x)` | `{ ...obj, key: v }` |
| sort | `list.toSorted(fn)` | — |

**→ Challenge: State mutation trap**

**→ Challenge: Add to Cart Without Mutating**

**→ Challenge: Spot the push**

### Lab 5.4 — Don't Store What You Can Calculate

```jsx
function App() {
  const [cart, setCart] = useState([{ item: "Tea", price: 12, qty: 2 }]);
  // ❌ const [total, setTotal] = useState(24);  → must remember to update it every time
  const total = cart.reduce((s, l) => s + l.price * l.qty, 0);   // ✅ derived: always right
  const count = cart.reduce((s, l) => s + l.qty, 0);

  const add = (item, price) => setCart([...cart, { item, price, qty: 1 }]);
  return (
    <div>
      <button onClick={() => add("Vada", 10)}>+ Vada</button>
      <button onClick={() => add("Coffee", 15)}>+ Coffee</button>
      <p>{count} items · ₹{total}</p>
    </div>
  );
}
```

| Keep in state | Calculate during render |
|---|---|
| what the user did (cart lines, typed text, selected tab) | totals, counts, filtered lists |
| data from the server | formatted strings, "is valid" flags |

> [!ivlothaan]
> Minimal state + everything else calculated = no "forgot to update" bugs.

**→ Challenge: Total From the Cart**

### Lab 5.5 — When Does State Reset?

State belongs to a component **at a position** in the tree. Remove it, or change its `key`, and the state starts fresh.

```jsx
function Notes() {
  const [text, setText] = useState("");
  return <input value={text} onChange={e => setText(e.target.value)} placeholder="Type a note" />;
}

function App() {
  const [show, setShow] = useState(true);
  const [table, setTable] = useState(1);
  return (
    <div>
      <button onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} notes</button>
      {show && <Notes />}
      <p>
        Table {table}: <button onClick={() => setTable(table === 1 ? 2 : 1)}>Switch table</button>
      </p>
      <Notes key={table} />   {/* new key = new, empty note for each table */}
    </div>
  );
}
```

| Action | State |
|---|---|
| re-render with same type at same place | kept |
| component removed then shown again | reset |
| `key` changes | reset (a deliberate "fresh start") |

**→ Challenge: A Fresh Note for Each Table**

---

## Chapter 6 — Events and Forms

> [!story]
> Customers now order on a tablet at the counter: name, item, size, quantity, parcel or not, and a note. Mani types "zero" in quantity and the old form sent it anyway. In React, every input is tied to state ("controlled"), so the form always knows its values, can validate them live, and can reset itself.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Event Handlers | 6.1 |
| Controlled Inputs | 6.2 |
| Checkbox, Radio, Select and Textarea | 6.3 |
| Submitting and Validating | 6.4 |
| Uncontrolled Inputs and FormData | 6.5 |

### Lab 6.1 — Event Handlers

```jsx
function App() {
  const [log, setLog] = useState([]);
  const add = (msg) => setLog(l => [...l, msg]);

  function handleClick(e) {
    add(`clicked ${e.currentTarget.textContent}`);
  }

  return (
    <div>
      <button onClick={handleClick}>Tea</button>
      <button onClick={() => add("vada clicked")}>Vada</button>
      <button onMouseEnter={() => add("hover")}>Hover me</button>
      <input onKeyDown={e => e.key === "Enter" && add("enter: " + e.currentTarget.value)} placeholder="press Enter" />
      <ul>{log.map((m, i) => <li key={i}>{m}</li>)}</ul>
    </div>
  );
}
```

| Write | Means |
|---|---|
| `onClick={handleClick}` | pass the function; React calls it on click |
| `onClick={() => add("x")}` | pass a small function that calls `add` with an argument |
| `onClick={add("x")}` | ❌ calls it **during render** (and every render) |
| `e.preventDefault()`, `e.stopPropagation()` | same as in plain JS |

**→ Challenge: Why Does It Run on Load?**

### Lab 6.2 — Controlled Inputs

A **controlled** input shows a state value and updates it on every change. State is the single source of truth.

```jsx
function App() {
  const [name, setName] = useState("");
  const [qty, setQty] = useState(1);
  return (
    <div>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Your name" />
      <input type="number" min={1} value={qty} onChange={e => setQty(Number(e.target.value))} />
      <p>Vanakkam {name || "friend"}, {qty} tea{qty === 1 ? "" : "s"} coming!</p>
      <button onClick={() => { setName(""); setQty(1); }}>Clear</button>
    </div>
  );
}
```

| Part | Why |
|---|---|
| `value={name}` | the input shows state |
| `onChange={e => setName(e.target.value)}` | typing updates state |
| `Number(e.target.value)` | input values are always strings |
| reset = set state | the form clears itself |

> [!mistake]
> **`value` without `onChange`** makes a read-only input (React warns). Use `defaultValue` for an uncontrolled input instead.

**→ Challenge: Greet as You Type**

### Lab 6.3 — Checkbox, Radio, Select and Textarea

```jsx
function App() {
  const [size, setSize] = useState("regular");
  const [parcel, setParcel] = useState(false);
  const [sugar, setSugar] = useState("normal");
  const [note, setNote] = useState("");
  return (
    <div>
      <select value={size} onChange={e => setSize(e.target.value)}>
        <option value="small">Small</option>
        <option value="regular">Regular</option>
        <option value="large">Large</option>
      </select>
      <label><input type="checkbox" checked={parcel} onChange={e => setParcel(e.target.checked)} /> Parcel</label>
      {["less", "normal", "extra"].map(s => (
        <label key={s}><input type="radio" name="sugar" value={s} checked={sugar === s} onChange={e => setSugar(e.target.value)} /> {s}</label>
      ))}
      <br />
      <textarea value={note} onChange={e => setNote(e.target.value)} placeholder="Note" />
      <p>{size} tea, {sugar} sugar{parcel ? ", parcel" : ""}{note && ` (${note})`}</p>
    </div>
  );
}
```

| Input | Value prop | Read from event |
|---|---|---|
| text, number, textarea | `value` | `e.target.value` |
| checkbox | `checked` | `e.target.checked` |
| radio | `checked={state === v}` | `e.target.value` |
| select | `value` | `e.target.value` |

**→ Challenge: Parcel Checkbox and Size**

### Lab 6.4 — Submitting and Validating

```jsx
function App() {
  const [form, setForm] = useState({ name: "", qty: "1" });
  const [orders, setOrders] = useState([]);
  const [touched, setTouched] = useState(false);

  const errors = {};                                       // derived, not state
  if (!form.name.trim()) errors.name = "Name is required";
  if (!(Number(form.qty) >= 1)) errors.qty = "At least 1";
  const valid = Object.keys(errors).length === 0;

  const update = (field) => (e) => setForm({ ...form, [field]: e.target.value });

  function handleSubmit(e) {
    e.preventDefault();                                    // stop the page reload
    setTouched(true);
    if (!valid) return;
    setOrders([...orders, { ...form, id: Date.now() }]);
    setForm({ name: "", qty: "1" });
    setTouched(false);
  }

  return (
    <form onSubmit={handleSubmit} noValidate>
      <input value={form.name} onChange={update("name")} placeholder="Name" />
      {touched && errors.name && <small style={{ color: "#b42318" }}> {errors.name}</small>}
      <br />
      <input type="number" value={form.qty} onChange={update("qty")} />
      {touched && errors.qty && <small style={{ color: "#b42318" }}> {errors.qty}</small>}
      <br />
      <button type="submit">Place order</button>
      <ul>{orders.map(o => <li key={o.id}>{o.name}: {o.qty} tea</li>)}</ul>
    </form>
  );
}
```

| Piece | Why |
|---|---|
| `onSubmit` on the `<form>` | Enter key and the button both submit |
| `e.preventDefault()` | no full page reload |
| errors calculated from state | always up to date |
| `touched` | don't shout errors before the first try |

**→ Challenge: Take the Order**

**→ Challenge: Spot the Missing preventDefault**

### Lab 6.5 — Uncontrolled Inputs and FormData

For simple forms you can let the DOM keep the values and read them once on submit.

```jsx
function App() {
  const [last, setLast] = useState(null);
  function handleSubmit(e) {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(e.currentTarget));
    setLast(data);
    e.currentTarget.reset();
  }
  return (
    <form onSubmit={handleSubmit}>
      <input name="item" defaultValue="Tea" />
      <input name="qty" type="number" defaultValue={1} />
      <button>Send</button>
      {last && <p>Sent: {last.qty} × {last.item}</p>}
    </form>
  );
}
```

| Controlled | Uncontrolled |
|---|---|
| live validation, dependent fields, reset from code | quick forms, file inputs |
| `value` + `onChange` | `defaultValue` + read on submit |
| more code, full control | less code |

> [!tip]
> React 19 also supports `<form action={fn}>`, where `fn` receives the FormData directly. Libraries like React Hook Form build on uncontrolled inputs for speed.

**→ Challenge: Read the Form Once**

---

## Chapter 7 — Thinking in React

> [!story]
> Divya builds a `Menu` and a `Cart` side by side. Clicking "Add" in the menu should update the cart, but each component has its own state and they can't see each other. Arun draws the screen as boxes on paper and asks one question per piece of data: "Who needs this?" The answer tells you where state lives. This chapter is that way of thinking, the part people skip and then call React "hard".

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Step 1: Break the Screen Into Components | 7.1 |
| Step 2: Find the Minimal State | 7.2 |
| Step 3: Lift State Up to the Closest Common Parent | 7.3 |
| Data Down, Events Up | 7.4 |
| Where Should State Live? A Cheat Sheet | 7.5 |

### Lab 7.1 — Step 1: Break the Screen Into Components

```text
┌ App ─────────────────────────────────────┐
│ ┌ SearchBar ───────────────────────────┐ │
│ │ [ search… ]  [x] Veg only             │ │
│ └───────────────────────────────────────┘ │
│ ┌ MenuList ──────────┐ ┌ Cart ──────────┐ │
│ │ MenuRow  Tea  [+]  │ │ CartLine Tea×2 │ │
│ │ MenuRow  Vada [+]  │ │ Total ₹34      │ │
│ └────────────────────┘ └────────────────┘ │
└──────────────────────────────────────────┘
```

| Rule of thumb | Example |
|---|---|
| one component = one job | `SearchBar` only handles the search inputs |
| repeated rows become a component | `MenuRow`, `CartLine` |
| name by what it **is**, not how it looks | `Cart`, not `RightBox` |

**→ Challenge: Cut the Screen Into Pieces**

### Lab 7.2 — Step 2: Find the Minimal State

List every piece of data, then ask three questions. If any answer is "yes", it is **not** state.

| Data | Changes over time? | Passed from a parent? | Can be calculated? | State? |
|---|---|---|---|---|
| the menu items | no (fixed list) | — | — | ❌ (a constant) |
| search text | yes | no | no | ✅ |
| veg only checkbox | yes | no | no | ✅ |
| filtered menu | — | — | yes (menu + search + veg) | ❌ |
| cart lines | yes | no | no | ✅ |
| cart total | — | — | yes (from lines) | ❌ |

```jsx
const MENU = [{ id: 1, name: "Tea", price: 12, veg: true }, { id: 2, name: "Egg puff", price: 20, veg: false }, { id: 3, name: "Vada", price: 10, veg: true }];

function App() {
  const [search, setSearch] = useState("");            // state
  const [vegOnly, setVegOnly] = useState(false);       // state
  const shown = MENU.filter(i => (!vegOnly || i.veg) && i.name.toLowerCase().includes(search.toLowerCase()));   // derived
  return (
    <div>
      <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search" />
      <label><input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      <ul>{shown.map(i => <li key={i.id}>{i.name}</li>)}</ul>
    </div>
  );
}
```

**→ Challenge: Search and Filter Together**

**→ Challenge: Spot the Duplicated State**

### Lab 7.3 — Step 3: Lift State Up to the Closest Common Parent

`MenuList` adds and `Cart` shows, so the cart state goes in their common parent, `App`. Children get **data** and **callbacks** as props.

```jsx
const MENU = [{ id: 1, name: "Tea", price: 12 }, { id: 2, name: "Vada", price: 10 }, { id: 3, name: "Coffee", price: 15 }];

function MenuList({ onAdd }) {
  return <ul>{MENU.map(i => <li key={i.id}>{i.name} ₹{i.price} <button onClick={() => onAdd(i)}>+</button></li>)}</ul>;
}

function Cart({ lines, onClear }) {
  const total = lines.reduce((s, l) => s + l.price, 0);
  return (
    <div style={{ background: "#f6f6f6", padding: 8, borderRadius: 8 }}>
      <b>Cart ({lines.length})</b> ₹{total} <button onClick={onClear}>Clear</button>
    </div>
  );
}

function App() {
  const [lines, setLines] = useState([]);                 // lifted: both children need it
  return (
    <div>
      <MenuList onAdd={item => setLines([...lines, item])} />
      <Cart lines={lines} onClear={() => setLines([])} />
    </div>
  );
}
```

| Who | Has |
|---|---|
| `App` (owner) | the state + functions that change it |
| `MenuList` | `onAdd` callback only |
| `Cart` | `lines` data + `onClear` callback |

**→ Challenge: Lift the Cart Up**

### Lab 7.4 — Data Down, Events Up

```text
            App  (state: lines)
           /    \
   lines ↓        ↓ lines
  onAdd ↓          ↓ onClear
   MenuList        Cart
      ↑ onAdd(item)   ↑ onClear()
      (events go up through callbacks)
```

```jsx
function Stepper({ value, onChange, min = 0 }) {          // a fully "controlled" child
  return (
    <span>
      <button onClick={() => onChange(Math.max(min, value - 1))}>−</button>
      <b style={{ margin: "0 8px" }}>{value}</b>
      <button onClick={() => onChange(value + 1)}>+</button>
    </span>
  );
}

function App() {
  const [teas, setTeas] = useState(1);
  const [vadas, setVadas] = useState(0);
  return (
    <div>
      <p>Tea <Stepper value={teas} onChange={setTeas} min={1} /></p>
      <p>Vada <Stepper value={vadas} onChange={setVadas} /></p>
      <p>Total ₹{teas * 12 + vadas * 10}</p>
    </div>
  );
}
```

| Pattern | Name |
|---|---|
| child shows `value`, reports `onChange` | controlled component |
| child keeps its own state | uncontrolled component |
| parent decides | "single source of truth" |

**→ Challenge: A Controlled Stepper**

### Lab 7.5 — Where Should State Live? A Cheat Sheet

| Who needs the data | Put state in |
|---|---|
| one component | that component |
| two siblings | their closest common parent |
| many components far apart | context (Chapter 12) or a store (State Management track) |
| the URL should remember it (search, page, tab) | the URL (Chapter 15) |
| it comes from a server | a data hook / TanStack Query (Chapter 9) |

> [!mistake]
> **Copying props into state:** `const [lines, setLines] = useState(props.lines)` makes a stale copy that never updates when the parent changes. Use the prop directly.

**→ Challenge: Where Does This State Live?**

---

## Chapter 8 — Effects: Talking to the World Outside React

> [!story]
> Kavi wants three things: a live clock on the order screen, the browser tab title to show the number of pending orders, and a keyboard shortcut (press "N" for a new order). None of these are "drawing JSX"; they are **side effects**: timers, the document title, window listeners. `useEffect` is React's place for them, with a cleanup so nothing leaks.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| useEffect: Run Something After Render | 8.1 |
| Cleanup: Timers and Listeners | 8.2 |
| The Dependency Array Must Be Honest | 8.3 |
| You Might Not Need an Effect | 8.4 |
| Stale Closures in Effects | 8.5 |

### Lab 8.1 — useEffect: Run Something After Render

```jsx
function App() {
  const [pending, setPending] = useState(2);

  useEffect(() => {
    document.title = `(${pending}) Kavi Tea Kadai`;      // sync React state → outside world
    console.log("effect ran, pending =", pending);
  }, [pending]);                                           // only when pending changes

  return (
    <div>
      <p>Pending orders: {pending}</p>
      <button onClick={() => setPending(pending + 1)}>New order</button>
      <button onClick={() => setPending(Math.max(0, pending - 1))}>Served</button>
    </div>
  );
}
```

| Part | Means |
|---|---|
| `useEffect(fn, deps)` | run `fn` after React updates the screen |
| `[pending]` | run again only when `pending` changed |
| `[]` | run once after the first render |
| no array | run after **every** render (rarely what you want) |

**→ Challenge: The Sign Outside React**

### Lab 8.2 — Cleanup: Timers and Listeners

If an effect starts something, return a function that stops it. React calls it before the next run and when the component disappears.

```jsx
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);                 // cleanup
  }, []);
  return <p>🕒 {now.toLocaleTimeString()}</p>;
}

function App() {
  const [show, setShow] = useState(true);
  const [key, setKey] = useState("");
  useEffect(() => {
    const onKey = (e) => setKey(e.key);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);   // cleanup
  }, []);
  return (
    <div>
      <button onClick={() => setShow(!show)}>{show ? "Hide" : "Show"} clock</button>
      {show && <Clock />}
      <p>Last key: {key || "(press a key)"}</p>
    </div>
  );
}
```

| Effect starts | Cleanup |
|---|---|
| `setInterval` / `setTimeout` | `clearInterval` / `clearTimeout` |
| `addEventListener` | `removeEventListener` |
| a subscription / socket | `unsubscribe()` / `close()` |
| a fetch | ignore the result or abort (Chapter 9) |

> [!tip]
> In development, React's StrictMode runs every effect **twice** (mount → cleanup → mount) on purpose. If that breaks your app, your cleanup is missing.

**→ Challenge: React effect cleanup gotcha**

**→ Challenge: A Clock That Cleans Up**

### Lab 8.3 — The Dependency Array Must Be Honest

List **every** value from the component that the effect uses. Missing ones cause stale data; extra objects created each render cause loops.

```jsx
function App() {
  const [item, setItem] = useState("Tea");
  const [qty, setQty] = useState(1);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const id = setTimeout(() => setMessage(`Saved draft: ${qty} × ${item}`), 300);
    return () => clearTimeout(id);
  }, [item, qty]);                                   // both are used → both are listed

  return (
    <div>
      <select value={item} onChange={e => setItem(e.target.value)}><option>Tea</option><option>Coffee</option></select>
      <input type="number" value={qty} onChange={e => setQty(Number(e.target.value))} />
      <p>{message}</p>
    </div>
  );
}
```

| Bug | Cause | Fix |
|---|---|---|
| effect shows old values | a used value is missing from deps | add it (the lint rule `react-hooks/exhaustive-deps` tells you) |
| effect runs forever | it sets state that is in its own deps, or deps has a new object each render | derive instead, or move the object inside the effect |
| effect runs every render | no deps array | add one |

**→ Challenge: Infinite re-render loop**

**→ Challenge: Pending Orders in the Title**

**→ Challenge: Spot the Infinite Loop**

### Lab 8.4 — You Might Not Need an Effect

Effects are for the **outside world**. Calculating from props/state, and reacting to a click, don't need one.

```jsx
function App() {
  const [items, setItems] = useState([12, 15, 10]);

  // ❌ effect + extra state for a derived value:
  // const [total, setTotal] = useState(0);
  // useEffect(() => setTotal(items.reduce((a, b) => a + b, 0)), [items]);

  const total = items.reduce((a, b) => a + b, 0);        // ✅ calculate during render

  function addVada() {
    setItems([...items, 10]);
    console.log("Added vada");                             // ✅ event logic goes in the handler
  }
  return <p>Total ₹{total} <button onClick={addVada}>+ Vada</button></p>;
}
```

| Situation | Use |
|---|---|
| value computed from state/props | a variable during render |
| something because the user clicked | the event handler |
| reset state when a prop changes | a `key` on the component |
| sync with a timer, DOM API, socket, storage | ✅ an effect |

**→ Challenge: Which Ones Need an Effect?**

### Lab 8.5 — Stale Closures in Effects

A function created in a render "remembers" that render's values. Timers that live longer see old state.

```jsx
function App() {
  const [count, setCount] = useState(0);
  const [auto, setAuto] = useState(false);

  useEffect(() => {
    if (!auto) return;
    const id = setInterval(() => {
      // setCount(count + 1);      ❌ count is frozen at the value from when the effect ran
      setCount(c => c + 1);        // ✅ updater always gets the latest value
    }, 500);
    return () => clearInterval(id);
  }, [auto]);

  return (
    <div>
      <p>Auto teas: {count}</p>
      <button onClick={() => setAuto(!auto)}>{auto ? "Stop" : "Start"}</button>
    </div>
  );
}
```

> [!mistake]
> **The classic interval bug:** `setInterval(() => setCount(count + 1), 1000)` with `[]` deps goes 0 → 1 → 1 → 1… Use the updater form.

**→ Challenge: Auto Counter Without the Stale Bug**

**→ Challenge: Stale closure in useEffect**

---

## Chapter 9 — Fetching Data

> [!story]
> The menu moves to a server. Sometimes it answers in 100 ms, sometimes in 3 seconds, sometimes not at all. Mani types "te" in the search box, then "tea", and the slow answer for "te" arrives **after** the answer for "tea", so the screen shows the wrong list. Real data fetching is three states (loading, error, data) plus one guard against old answers.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Loading, Error, Data | 9.1 |
| async/await Inside an Effect | 9.2 |
| Race Conditions: Ignore Old Answers | 9.3 |
| Real fetch, the Same Way | 9.4 |
| Why Teams Use a Data Library | 9.5 |

### Lab 9.1 — Loading, Error, Data

The examples use `fakeApi`, a pretend server (no network needed). It behaves like `fetch(...).then(r => r.json())`.

```jsx
// A pretend server: answers after `ms`, fails if fail is true.
const fakeApi = (data, ms = 600, fail = false) =>
  new Promise((resolve, reject) => setTimeout(() => (fail ? reject(new Error("Server is down")) : resolve(data)), ms));

function App() {
  const [menu, setMenu] = useState([]);
  const [status, setStatus] = useState("loading");     // "loading" | "error" | "done"
  const [error, setError] = useState("");

  useEffect(() => {
    fakeApi([{ id: 1, name: "Tea" }, { id: 2, name: "Vada" }])
      .then(data => { setMenu(data); setStatus("done"); })
      .catch(err => { setError(err.message); setStatus("error"); });
  }, []);

  if (status === "loading") return <p>Loading menu…</p>;
  if (status === "error") return <p style={{ color: "#b42318" }}>Could not load: {error}</p>;
  return <ul>{menu.map(i => <li key={i.id}>{i.name}</li>)}</ul>;
}
```

| State | Show |
|---|---|
| loading | spinner / skeleton / "Loading…" |
| error | a message + a Retry button |
| empty data | "No items yet" |
| data | the list |

**→ Challenge: Load the Menu**

### Lab 9.2 — async/await Inside an Effect

The effect function itself can't be `async` (it must return a cleanup or nothing). Define an async function inside and call it.

```jsx
const fakeApi = (data, ms = 500, fail = false) =>
  new Promise((res, rej) => setTimeout(() => (fail ? rej(new Error("Server is down")) : res(data)), ms));

function App() {
  const [state, setState] = useState({ status: "loading" });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    async function load() {
      setState({ status: "loading" });
      try {
        const data = await fakeApi(["Tea", "Coffee"], 500, attempt === 0);   // first try fails
        setState({ status: "done", data });
      } catch (e) {
        setState({ status: "error", message: e.message });
      }
    }
    load();
  }, [attempt]);

  if (state.status === "loading") return <p>Loading…</p>;
  if (state.status === "error")
    return <p>{state.message} <button onClick={() => setAttempt(a => a + 1)}>Retry</button></p>;
  return <p>Menu: {state.data.join(", ")}</p>;
}
```

| Pattern | Why |
|---|---|
| one `state` object with `status` | no impossible combos (TypeScript Lab 9.6) |
| `attempt` in deps | changing it re-runs the effect = Retry |
| `try/catch` | turn failures into UI |

**→ Challenge: Show the Error and Retry**

**→ Challenge: Why Can't the Effect Be async?**

### Lab 9.3 — Race Conditions: Ignore Old Answers

```jsx
const MENU = ["Tea", "Masala tea", "Coffee", "Filter coffee", "Vada"];
const search = (q) => new Promise(res => {
  const ms = q.length === 1 ? 1200 : 300;               // short queries are slow here
  setTimeout(() => res(MENU.filter(m => m.toLowerCase().includes(q.toLowerCase()))), ms);
});

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState(MENU);

  useEffect(() => {
    let ignore = false;                                  // this run's flag
    search(q).then(r => { if (!ignore) setResults(r); });
    return () => { ignore = true; };                     // a newer run makes old answers stale
  }, [q]);

  return (
    <div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Type c then co quickly" />
      <ul>{results.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
```

> [!try]
> Delete the `if (!ignore)` check, then type "c" and quickly "co". The slow answer for "c" arrives last and overwrites the right one.

| Tool | Does |
|---|---|
| `ignore` flag in cleanup | drops answers from old runs |
| `AbortController` | also cancels the real request: `fetch(url, { signal })` then `controller.abort()` in cleanup |

**→ Challenge: Effect cleanup + race condition**

**→ Challenge: Search Without Old Answers**

### Lab 9.4 — Real fetch, the Same Way

```text
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/menu?q=${encodeURIComponent(q)}`, { signal: controller.signal })
    .then(res => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch doesn't reject on 404/500
      return res.json();
    })
    .then(data => setState({ status: "done", data }))
    .catch(err => {
      if (err.name !== "AbortError") setState({ status: "error", message: err.message });
    });
  return () => controller.abort();
}, [q]);
```

| Gotcha | Fix |
|---|---|
| 404/500 still "succeed" | check `res.ok` |
| abort shows as an error | ignore `AbortError` |
| unknown JSON shape | validate it (TypeScript Chapter 9) |

**→ Challenge: Spot the Missing res.ok**

### Lab 9.5 — Why Teams Use a Data Library

Writing loading/error/race/retry/caching for every screen is repetitive. Libraries like **TanStack Query** (React Query) or **SWR** do it once.

```text
import { useQuery } from "@tanstack/react-query";

function Menu() {
  const { data, isPending, error, refetch } = useQuery({
    queryKey: ["menu"],
    queryFn: () => fetch("/api/menu").then(r => r.json()),
    staleTime: 60_000,          // cache for a minute
  });
  if (isPending) return <p>Loading…</p>;
  if (error) return <button onClick={() => refetch()}>Retry</button>;
  return <ul>{data.map(i => <li key={i.id}>{i.name}</li>)}</ul>;
}
```

| By hand (this chapter) | TanStack Query adds |
|---|---|
| loading/error/data | the same, built in |
| ignore old answers | automatic |
| — | caching, dedupe, background refresh, retries |

> [!tip]
> Learn the by-hand version first (it's what the library does), then use the library in real apps. Frameworks like Next.js also fetch on the server (Next.js track).

**→ Challenge: Predict: How Many Requests?**

---

## Chapter 10 — Refs: Remembering Without Re-rendering

> [!story]
> Two small wishes from Kavi: when the order form opens, the cursor should already be in the name box; and the "prep timer" for each order needs a Start/Stop that remembers its interval id. Neither should redraw the screen by itself. That's what a **ref** is for: a box React keeps for you that doesn't trigger renders.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| useRef for DOM Elements | 10.1 |
| Refs for Values: Timer Ids and "Previous" Values | 10.2 |
| ref vs state: Which One? | 10.3 |
| Passing a Ref to Your Own Component | 10.4 |

### Lab 10.1 — useRef for DOM Elements

```jsx
function App() {
  const nameRef = useRef(null);                     // { current: null } until React attaches it

  useEffect(() => {
    nameRef.current.focus();                        // after render, the real <input> is in .current
  }, []);

  return (
    <div>
      <input ref={nameRef} placeholder="Name (focused on load)" />
      <button onClick={() => nameRef.current.select()}>Select text</button>
      <button onClick={() => nameRef.current.scrollIntoView({ behavior: "smooth" })}>Scroll to it</button>
    </div>
  );
}
```

| Use a DOM ref to | Example |
|---|---|
| focus / select / blur | `ref.current.focus()` |
| measure size or position | `ref.current.getBoundingClientRect()` |
| scroll | `ref.current.scrollIntoView()` |
| hand the node to a non-React library | charts, maps, editors |

> [!mistake]
> **Reading `ref.current` during render** gives `null` on the first render. Use it in effects or event handlers.

**→ Challenge: Focus the Name Box**

### Lab 10.2 — Refs for Values: Timer Ids and "Previous" Values

```jsx
function Stopwatch() {
  const [ms, setMs] = useState(0);
  const timerRef = useRef(null);                    // survives re-renders, changing it doesn't re-render

  function start() {
    if (timerRef.current) return;                   // already running
    const startedAt = Date.now() - ms;
    timerRef.current = setInterval(() => setMs(Date.now() - startedAt), 100);
  }
  function stop() {
    clearInterval(timerRef.current);
    timerRef.current = null;
  }
  useEffect(() => stop, []);                        // stop on unmount

  return (
    <p>
      ⏱ {(ms / 1000).toFixed(1)} s{" "}
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
      <button onClick={() => { stop(); setMs(0); }}>Reset</button>
    </p>
  );
}

function App() { return <Stopwatch />; }
```

**→ Challenge: Start and Stop the Timer**

**→ Challenge: Count Renders With a Ref**

### Lab 10.3 — ref vs state: Which One?

```jsx
function App() {
  const [shown, setShown] = useState(0);
  const clicks = useRef(0);
  return (
    <div>
      <button onClick={() => { clicks.current += 1; }}>Click (ref +1)</button>
      <button onClick={() => setShown(clicks.current)}>Show ref value</button>
      <p>State shows: {shown} (the ref changed silently until you pressed Show)</p>
    </div>
  );
}
```

| | `useState` | `useRef` |
|---|---|---|
| change it | `setX(v)` | `ref.current = v` |
| re-renders? | yes | no |
| value during render | the snapshot | whatever is in `.current` now |
| use for | anything shown on screen | timer ids, DOM nodes, previous values, "is mounted" flags |

> [!mistake]
> **Showing a ref's value on screen** and expecting it to update. If it's on screen, it's state.

**→ Challenge: ref or state?**

**→ Challenge: Spot the Ref Shown on Screen**

### Lab 10.4 — Passing a Ref to Your Own Component

In React 19, `ref` is a normal prop for function components (older code used `forwardRef`).

```jsx
function SearchBox({ ref, ...props }) {
  return <input ref={ref} placeholder="Search menu" {...props} />;
}

function App() {
  const searchRef = useRef(null);
  return (
    <div>
      <SearchBox ref={searchRef} />
      <button onClick={() => searchRef.current.focus()}>Focus search ( / )</button>
    </div>
  );
}
```

| React version | How a component accepts a ref |
|---|---|
| 19+ | `function Box({ ref })` |
| 16.3–18 | `const Box = forwardRef((props, ref) => …)` (still works) |

**→ Challenge: Focus Your Own Component**

---

## Chapter 11 — useReducer: All the Changes in One Place

> [!story]
> The cart now has add, remove, change quantity, apply coupon, clear and pay. The `setCart` calls are scattered across six handlers in four components, and a bug in "remove" takes an hour to find. Arun moves every change into one **reducer** function: one place that lists everything that can happen to the cart. (If you did the TypeScript capstone, you already wrote one.)

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From useState to useReducer | 11.1 |
| A Real Cart Reducer | 11.2 |
| useState or useReducer? | 11.3 |
| Reducer Rules: Pure and Immutable | 11.4 |
| Undo: Why Immutable State Pays Off | 11.5 |

### Lab 11.1 — From useState to useReducer

```jsx
function reducer(state, action) {
  switch (action.type) {
    case "add": return { ...state, count: state.count + 1 };
    case "remove": return { ...state, count: Math.max(0, state.count - 1) };
    case "reset": return { ...state, count: 0 };
    default: throw new Error("Unknown action: " + action.type);
  }
}

function App() {
  const [state, dispatch] = useReducer(reducer, { count: 0 });
  return (
    <p>
      Teas: {state.count}{" "}
      <button onClick={() => dispatch({ type: "add" })}>+</button>
      <button onClick={() => dispatch({ type: "remove" })}>−</button>
      <button onClick={() => dispatch({ type: "reset" })}>Reset</button>
    </p>
  );
}
```

| Part | Job |
|---|---|
| `reducer(state, action)` | pure function: old state + what happened → new state |
| `action` | an object describing what happened: `{ type: "add", item }` |
| `dispatch(action)` | "this happened" (from any handler) |
| `useReducer(reducer, initial)` | gives `[state, dispatch]` |

**→ Challenge: Counter With a Reducer**

### Lab 11.2 — A Real Cart Reducer

```jsx
const initial = { lines: [], coupon: null };

function cartReducer(state, action) {
  switch (action.type) {
    case "add": {
      const exists = state.lines.some(l => l.id === action.item.id);
      const lines = exists
        ? state.lines.map(l => (l.id === action.item.id ? { ...l, qty: l.qty + 1 } : l))
        : [...state.lines, { ...action.item, qty: 1 }];
      return { ...state, lines };
    }
    case "remove": return { ...state, lines: state.lines.filter(l => l.id !== action.id) };
    case "coupon": return { ...state, coupon: action.code };
    case "clear": return initial;
    default: return state;
  }
}

const MENU = [{ id: 1, name: "Tea", price: 12 }, { id: 2, name: "Vada", price: 10 }];

function App() {
  const [cart, dispatch] = useReducer(cartReducer, initial);
  const subtotal = cart.lines.reduce((s, l) => s + l.price * l.qty, 0);
  const total = cart.coupon === "CHAI10" ? Math.round(subtotal * 0.9) : subtotal;
  return (
    <div>
      {MENU.map(m => <button key={m.id} onClick={() => dispatch({ type: "add", item: m })}>+ {m.name}</button>)}
      <ul>{cart.lines.map(l => <li key={l.id}>{l.qty} × {l.name} <button onClick={() => dispatch({ type: "remove", id: l.id })}>x</button></li>)}</ul>
      <button onClick={() => dispatch({ type: "coupon", code: "CHAI10" })}>Apply CHAI10</button>
      <button onClick={() => dispatch({ type: "clear" })}>Clear</button>
      <p>Total ₹{total}{cart.coupon && ` (coupon ${cart.coupon})`}</p>
    </div>
  );
}
```

**→ Challenge: The Cart Reducer**

### Lab 11.3 — useState or useReducer?

| Use `useState` when | Use `useReducer` when |
|---|---|
| a few independent values | many related values change together |
| updates are simple (`set(x)`) | updates have rules (limits, coupons, steps) |
| logic lives in one handler | the same changes happen from many places |
| | you want to test the logic without React |

> [!tip]
> A reducer is plain JavaScript: you can test it with `expect(cartReducer(s, a)).toEqual(…)` without rendering anything.

**→ Challenge: State or Reducer?**

### Lab 11.4 — Reducer Rules: Pure and Immutable

```jsx
function badReducer(state, action) {
  if (action.type === "add") {
    state.lines.push(action.item);   // ❌ mutation: React may not re-render, old state is changed too
    return state;
  }
  return state;
}

function goodReducer(state, action) {
  if (action.type === "add") return { ...state, lines: [...state.lines, action.item] };   // ✅ new objects
  return state;
}

function App() {
  const [bad, dispatchBad] = useReducer(badReducer, { lines: [] });
  const [good, dispatchGood] = useReducer(goodReducer, { lines: [] });
  return (
    <div>
      <button onClick={() => dispatchBad({ type: "add", item: "Tea" })}>Bad add ({bad.lines.length})</button>
      <button onClick={() => dispatchGood({ type: "add", item: "Tea" })}>Good add ({good.lines.length})</button>
    </div>
  );
}
```

| A reducer must not | Because |
|---|---|
| mutate `state` | React compares references; history/undo breaks |
| call APIs, timers, `Math.random()`, `Date.now()` | same input must give same output (put those in the handler and pass the result in the action) |
| read outside variables that change | pass them in the action |

**→ Challenge: Spot the Impure Reducer**

### Lab 11.5 — Undo: Why Immutable State Pays Off

```jsx
function withHistory(state, action) {
  if (action.type === "undo") return state.past.length ? { past: state.past.slice(0, -1), present: state.past.at(-1) } : state;
  if (action.type === "add") return { past: [...state.past, state.present], present: [...state.present, action.item] };
  return state;
}

function App() {
  const [s, dispatch] = useReducer(withHistory, { past: [], present: [] });
  return (
    <div>
      <button onClick={() => dispatch({ type: "add", item: "Tea" })}>+ Tea</button>
      <button onClick={() => dispatch({ type: "add", item: "Vada" })}>+ Vada</button>
      <button onClick={() => dispatch({ type: "undo" })} disabled={!s.past.length}>Undo</button>
      <p>{s.present.join(", ") || "(empty)"}</p>
    </div>
  );
}
```

Because every old state is a separate, untouched object, "undo" is just "go back to the previous one".

**→ Challenge: Add Undo**

---

## Chapter 12 — Context: Sharing Without Prop Drilling

> [!story]
> The logged-in staff name is needed in the header, the order slip and the daily report. Divya passes `staff` from `App` → `Layout` → `Page` → `OrderPanel` → `Slip`, and three of those components don't even use it. That's **prop drilling**. Context lets any component deep in the tree read a value directly.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Prop Drilling Problem | 12.1 |
| createContext, Provider, useContext | 12.2 |
| A Theme Switcher | 12.3 |
| Context + Reducer: a Small App Store | 12.4 |
| When Not to Use Context | 12.5 |

### Lab 12.1 — The Prop Drilling Problem

```jsx
function Slip({ staff }) { return <p>Served by {staff}</p>; }
function OrderPanel({ staff }) { return <div><h4>Order</h4><Slip staff={staff} /></div>; }   // just passing it on
function Page({ staff }) { return <OrderPanel staff={staff} />; }                           // just passing it on
function App() {
  const [staff, setStaff] = useState("Divya");
  return (
    <div>
      <button onClick={() => setStaff(staff === "Divya" ? "Arun" : "Divya")}>Change shift</button>
      <Page staff={staff} />
    </div>
  );
}
```

| Prop drilling is fine when | It hurts when |
|---|---|
| 1–2 levels | 3+ levels of "just passing it on" |
| the middle components use the prop | many unrelated components need it (theme, user, language) |

**→ Challenge: What Is Prop Drilling?**

### Lab 12.2 — createContext, Provider, useContext

```jsx
const StaffContext = createContext("Nobody");          // default if there's no provider above

function Slip() {
  const staff = useContext(StaffContext);              // read it directly, any depth
  return <p>Served by <b>{staff}</b></p>;
}
function OrderPanel() { return <div><h4>Order</h4><Slip /></div>; }
function Page() { return <OrderPanel />; }

function App() {
  const [staff, setStaff] = useState("Divya");
  return (
    <StaffContext value={staff}>                       {/* React 19: <Ctx value>; older: <Ctx.Provider value> */}
      <button onClick={() => setStaff(staff === "Divya" ? "Arun" : "Divya")}>Change shift</button>
      <Page />
    </StaffContext>
  );
}
```

| Step | Code |
|---|---|
| create | `const Ctx = createContext(defaultValue)` |
| provide | `<Ctx value={x}>…</Ctx>` (or `<Ctx.Provider value={x}>`) |
| read | `const x = useContext(Ctx)` |
| update | change the state that feeds `value`; every reader re-renders |

**→ Challenge: Share the Staff Name**

**→ Challenge: Spot the Missing Provider**

### Lab 12.3 — A Theme Switcher

```jsx
const ThemeContext = createContext({ theme: "light", toggle: () => {} });

function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return <ThemeContext value={{ theme, toggle }}>{children}</ThemeContext>;
}

function useTheme() { return useContext(ThemeContext); }          // a tiny custom hook (Chapter 13)

function Panel({ children }) {
  const { theme } = useTheme();
  const dark = theme === "dark";
  return <div style={{ background: dark ? "#1d2430" : "#fff", color: dark ? "#fff" : "#1d2430", padding: 12, borderRadius: 8 }}>{children}</div>;
}
function ToggleButton() {
  const { theme, toggle } = useTheme();
  return <button onClick={toggle}>Switch to {theme === "light" ? "dark" : "light"}</button>;
}

function App() {
  return (
    <ThemeProvider>
      <Panel>
        <p>Kavi Tea Kadai</p>
        <ToggleButton />
      </Panel>
    </ThemeProvider>
  );
}
```

**→ Challenge: Theme Toggle With Context**

### Lab 12.4 — Context + Reducer: a Small App Store

```jsx
const CartContext = createContext(null);

function cartReducer(state, action) {
  if (action.type === "add") return [...state, action.item];
  if (action.type === "clear") return [];
  return state;
}
function CartProvider({ children }) {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return <CartContext value={{ cart, dispatch }}>{children}</CartContext>;
}
function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}

function AddButton({ item }) {
  const { dispatch } = useCart();
  return <button onClick={() => dispatch({ type: "add", item })}>+ {item}</button>;
}
function CartBadge() {
  const { cart } = useCart();
  return <b>🛒 {cart.length}</b>;
}

function App() {
  return (
    <CartProvider>
      <p><CartBadge /></p>
      <AddButton item="Tea" /> <AddButton item="Vada" />
    </CartProvider>
  );
}
```

| Piece | Job |
|---|---|
| Provider component | owns the state, hides the details |
| custom hook (`useCart`) | one import for readers, plus a clear error if used outside |
| reducer | all the changes in one place |

**→ Challenge: A Cart Provider**

### Lab 12.5 — When Not to Use Context

| Instead of context, try | When |
|---|---|
| passing props | the data goes 1–2 levels |
| `children` composition | the middle components just wrap content: `<Layout><Slip staff={s}/></Layout>` |
| a store (Zustand, Redux) | lots of frequently changing global data (State Management track) |
| the URL | the data should survive reload/sharing |

> [!mistake]
> **One giant context for everything:** every reader re-renders when anything changes. Split by topic (theme, user, cart), and keep fast-changing values out of widely used contexts.

**→ Challenge: Skip the Middle Man**

---

## Chapter 13 — Custom Hooks: Reuse the Logic, Not the Screen

> [!story]
> Kavi's app now has three toggles (parcel, extra sugar, dark mode), two counters and four places that save things to `localStorage`. Each one is the same 6 lines of `useState` + `useEffect`, copied and pasted. One day Mani fixes a bug in one copy and forgets the other three. A **custom hook** puts those 6 lines in one function that every component can call.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Your First Custom Hook: useToggle | 13.1 |
| useCounter With Limits | 13.2 |
| useLocalStorage: State That Survives Reload | 13.3 |
| useFetch: Loading, Error, Data in One Line | 13.4 |
| The Rules of Hooks | 13.5 |

### Lab 13.1 — Your First Custom Hook: useToggle

A custom hook is just a function whose name starts with `use` and that calls other hooks. Each component that calls it gets its **own** state.

```jsx
function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = () => setOn(v => !v);
  return [on, toggle];                       // return whatever is handy: array, object, value
}

function App() {
  const [parcel, toggleParcel] = useToggle(false);
  const [sugar, toggleSugar] = useToggle(true);   // a separate, independent state
  return (
    <div>
      <button onClick={toggleParcel}>Parcel: {parcel ? "Yes" : "No"}</button>{" "}
      <button onClick={toggleSugar}>Sugar: {sugar ? "Yes" : "No"}</button>
    </div>
  );
}
```

| Custom hook | Normal helper function |
|---|---|
| name starts with `use` | any name |
| can call `useState`, `useEffect`, … | cannot call hooks |
| each caller gets its own state | no state at all |

> [!ivlothaan]
> A custom hook shares **logic**, not **state**. Two components calling `useToggle()` get two separate switches.

**→ Challenge: Write useToggle**

### Lab 13.2 — useCounter With Limits

Return an object when there are many things to give back; names are clearer than positions.

```jsx
function useCounter(start = 0, { min = 0, max = 10 } = {}) {
  const [count, setCount] = useState(start);
  const inc = () => setCount(c => Math.min(max, c + 1));
  const dec = () => setCount(c => Math.max(min, c - 1));
  const reset = () => setCount(start);
  return { count, inc, dec, reset };
}

function App() {
  const tea = useCounter(1, { min: 1, max: 5 });
  return (
    <div>
      <button onClick={tea.dec}>−</button> <b>{tea.count}</b> <button onClick={tea.inc}>+</button>{" "}
      <button onClick={tea.reset}>Reset</button>
      <p>{tea.count === 5 ? "Max 5 per order" : ""}</p>
    </div>
  );
}
```

| Return style | Good when |
|---|---|
| `[value, setter]` | 2 things, caller wants to rename them (like `useState`) |
| `{ count, inc, dec }` | 3+ things; caller picks what it needs |
| a single value | the hook only reads something (`useOnline()`) |

**→ Challenge: useCounter With Limits**

### Lab 13.3 — useLocalStorage: State That Survives Reload

```jsx
function useLocalStorage(key, initial) {
  const [value, setValue] = useState(() => {          // lazy initial value: read once
    const saved = localStorage.getItem(key);
    return saved !== null ? JSON.parse(saved) : initial;
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value)); // save on every change
  }, [key, value]);
  return [value, setValue];
}

function App() {
  const [name, setName] = useLocalStorage("staff", "");
  return (
    <div>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="Staff name" />
      <p>Saved: {name || "(nothing yet)"}</p>
    </div>
  );
}
```

> [!mistake]
> `useState(JSON.parse(localStorage.getItem(key)))` reads storage on **every** render. Pass a function (`useState(() => ...)`) so it runs only the first time.

**→ Challenge: Save the Name With useLocalStorage**

### Lab 13.4 — useFetch: Loading, Error, Data in One Line

Chapter 9's three states plus the "ignore old answers" guard, written once.

```jsx
const fakeApi = (q, ms = 400) => new Promise(res =>
  setTimeout(() => res(["Tea", "Coffee", "Vada", "Bajji"].filter(x => x.toLowerCase().includes(q))), ms));

function useFetch(loader, deps) {
  const [state, setState] = useState({ status: "loading", data: null, error: null });
  useEffect(() => {
    let ignore = false;
    setState(s => ({ ...s, status: "loading" }));
    loader()
      .then(data => { if (!ignore) setState({ status: "done", data, error: null }); })
      .catch(error => { if (!ignore) setState({ status: "error", data: null, error }); });
    return () => { ignore = true; };
  }, deps);
  return state;
}

function App() {
  const [q, setQ] = useState("");
  const { status, data } = useFetch(() => fakeApi(q.toLowerCase()), [q]);
  return (
    <div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search" />
      {status === "loading" ? <p>Loading…</p> : <ul>{data.map(x => <li key={x}>{x}</li>)}</ul>}
    </div>
  );
}
```

| Real-world hook | What it hides |
|---|---|
| `useFetch` / TanStack Query's `useQuery` | loading, error, caching, old answers |
| `useLocalStorage` | read once, save on change |
| `useDebounce(value, 300)` | wait until the user stops typing |
| `useOnline()` | `online`/`offline` events + cleanup |
| `useMediaQuery("(max-width: 600px)")` | `matchMedia` listener |

**→ Challenge: Write useLoad**

### Lab 13.5 — The Rules of Hooks

React remembers hooks **by their order**. The first `useState` call in a render is "slot 1", the second is "slot 2", and so on. If the order changes, the slots get mixed up.

```jsx
function useWindowWidth() {
  const [w, setW] = useState(window.innerWidth);
  useEffect(() => {
    const onResize = () => setW(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);   // custom hooks clean up too
  }, []);
  return w;
}

function App() {
  const width = useWindowWidth();          // ✅ top level, every render, same order
  const [showTip, setShowTip] = useState(false);
  // ❌ if (width < 600) { const [x] = useState(0); }   hook inside a condition: order changes
  return (
    <div>
      <p>Width: {width}px ({width < 600 ? "phone" : "wide"})</p>
      <button onClick={() => setShowTip(t => !t)}>Tip</button>
      {showTip && <p>Put conditions inside the hook or in the JSX, never around the hook.</p>}
    </div>
  );
}
```

| Rule | Why |
|---|---|
| Call hooks only at the top level of a component or custom hook | the order must be the same every render |
| Never inside `if`, loops, or after an early `return` | those change the order |
| Never inside normal functions or event handlers | React only tracks calls made during render |
| Name custom hooks `useSomething` | the linter (eslint-plugin-react-hooks) checks rules only for `use*` names |

> [!mistake]
> An early `return` **above** a hook is the sneaky version: `if (!user) return <Login/>; const [x] = useState()`. Move every hook above the first `return`.

> [!try]
> Write `useDebounce(value, ms)`: keep a `debounced` state, and in an effect start a `setTimeout` that copies `value` after `ms`; clear it in the cleanup.

**→ Challenge: Which Rule of Hooks Is Broken?**

**→ Challenge: Spot the Conditional Hook**

---

## Chapter 14 — Performance: Fast Enough, Without Guessing

> [!story]
> On festival day Kavi's menu has 2,000 items. Typing one letter in the search box makes the whole page stutter. Mani wraps everything in `useMemo` "to be safe", and it gets **no** faster. The real fix: find out **what** re-renders and **why**, then fix just that.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| When Does a Component Re-render? | 14.1 |
| memo: Skip a Child When Props Are the Same | 14.2 |
| useMemo and useCallback | 14.3 |
| Fix the Cause First: State Placement and Keys | 14.4 |
| Long Lists and Slow Typing | 14.5 |

### Lab 14.1 — When Does a Component Re-render?

A component re-renders when (1) its own state changes, (2) its parent re-renders, or (3) a context it reads changes. Re-rendering is usually cheap; React only touches the DOM where something actually changed.

```jsx
let renders = { Header: 0, Counter: 0 };

function Header() {
  renders.Header++;
  return <h4>Kavi's Tea Kadai (Header rendered {renders.Header}×)</h4>;
}
function App() {
  const [count, setCount] = useState(0);
  renders.Counter++;
  return (
    <div>
      <Header />          {/* re-renders too: its parent re-rendered */}
      <button onClick={() => setCount(count + 1)}>Teas: {count}</button>
      <p>App rendered {renders.Counter}×</p>
    </div>
  );
}
```

| Cause | Example |
|---|---|
| own state changed | `setCount(...)` |
| parent re-rendered | `Header` above re-renders on every click |
| context value changed | `ThemeContext` value is a new object |
| **not** a cause | a prop "might" have changed; a plain variable changed |

> [!ivlothaan]
> Re-render ≠ slow. Measure first (React DevTools → Profiler → "Highlight updates"). Only fix what is actually slow.

**→ Challenge: Predict: How Often Does the Header Render?**

### Lab 14.2 — memo: Skip a Child When Props Are the Same

```jsx
let slow = 0;
const MenuList = memo(function MenuList({ items }) {
  slow++;
  return <ul>{items.map(i => <li key={i}>{i}</li>)}<li><small>(list rendered {slow}×)</small></li></ul>;
});

const MENU = ["Tea", "Coffee", "Vada"];         // same array every render (defined outside)

function App() {
  const [note, setNote] = useState("");
  return (
    <div>
      <input value={note} onChange={e => setNote(e.target.value)} placeholder="Type a note" />
      <MenuList items={MENU} />                  {/* typing does NOT re-render the list */}
    </div>
  );
}
```

`memo` compares each prop with `Object.is`. A **new** object, array or function each render breaks it:

| Prop | Same each render? |
|---|---|
| `"Tea"`, `5`, `true` | ✅ yes |
| a const outside the component | ✅ yes |
| `{ a: 1 }` / `[1, 2]` written in JSX | ❌ new every render |
| `() => ...` written in JSX | ❌ new every render |

**→ Challenge: Stop the Extra Re-render With memo**

### Lab 14.3 — useMemo and useCallback

`useMemo` remembers a **value**; `useCallback` remembers a **function**. Both recompute only when a dependency changes.

```jsx
const ITEMS = Array.from({ length: 2000 }, (_, i) => ({ id: i, name: (i % 2 ? "Tea " : "Vada ") + i }));

const Row = memo(function Row({ item, onPick }) {
  return <li><button onClick={() => onPick(item.name)}>{item.name}</button></li>;
});

function App() {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState("");
  const [dark, setDark] = useState(false);

  const shown = useMemo(
    () => ITEMS.filter(i => i.name.toLowerCase().includes(q.toLowerCase())).slice(0, 5),
    [q]                                            // re-filter only when q changes, not when dark changes
  );
  const onPick = useCallback(name => setPicked(name), []);   // same function every render → memo works

  return (
    <div style={{ background: dark ? "#222" : "#fff", color: dark ? "#fff" : "#000", padding: 8 }}>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search 2000 items" />{" "}
      <button onClick={() => setDark(d => !d)}>Theme</button>
      <ul>{shown.map(i => <Row key={i.id} item={i} onPick={onPick} />)}</ul>
      <p>Picked: {picked || "none"}</p>
    </div>
  );
}
```

| Tool | Use it when | Don't bother when |
|---|---|---|
| `memo(Component)` | a big child re-renders with the same props | the child is tiny |
| `useMemo(() => calc, deps)` | the calculation is slow (big filter/sort) or the result is a prop of a memo child | `a + b` |
| `useCallback(fn, deps)` | the function goes to a `memo` child or into effect deps | a handler on a plain `<button>` |

> [!tip]
> The **React Compiler** (React 19 era) adds this memoization automatically at build time. With it on, most hand-written `useMemo`/`useCallback` can go. Learn the idea anyway: you'll read it in every existing codebase.

**→ Challenge: Filter Only When the Search Changes**

**→ Challenge: Does This Need useMemo?**

**→ Challenge: Spot the memo That Never Works**

### Lab 14.4 — Fix the Cause First: State Placement and Keys

Before reaching for `memo`, move state **down** so fewer components re-render, and give list items stable keys.

```jsx
let listRenders = 0;
function BigMenu() {
  listRenders++;
  return <p>Big menu (rendered {listRenders}×)</p>;
}
function NoteBox() {                                 // the typing state lives HERE now
  const [note, setNote] = useState("");
  return <input value={note} onChange={e => setNote(e.target.value)} placeholder="Note" />;
}
function App() {
  return (
    <div>
      <NoteBox />
      <BigMenu />                                    {/* typing no longer re-renders it */}
    </div>
  );
}
```

| Cheap fix (try first) | Effect |
|---|---|
| move state down into the component that uses it | siblings stop re-rendering |
| pass heavy parts as `children` | the parent's state change doesn't re-create them |
| stable `key` (id, not index) | React reuses rows instead of rebuilding |
| split a big context | fewer readers re-render |

**→ Challenge: Move the State Down**

### Lab 14.5 — Long Lists and Slow Typing

Two more tools: show only what fits on screen (**virtualization**), and let typing stay smooth while the slow part updates later (`useDeferredValue`).

```jsx
const ALL = Array.from({ length: 5000 }, (_, i) => "Item " + i);

function Results({ q }) {
  const list = ALL.filter(x => x.includes(q)).slice(0, 50);   // show at most 50 (cheap virtualization idea)
  return <ul>{list.map(x => <li key={x}>{x}</li>)}</ul>;
}

function App() {
  const [q, setQ] = useState("");
  const deferred = useDeferredValue(q);            // input updates now, list a moment later
  return (
    <div>
      <input value={q} onChange={e => setQ(e.target.value)} placeholder="Type 12" />
      <p>{q !== deferred ? "Updating…" : ""}</p>
      <Results q={deferred} />
    </div>
  );
}
```

| Problem | Tool |
|---|---|
| 10,000 rows in the DOM | virtualization: `react-window`, TanStack Virtual |
| typing lags behind a big list | `useDeferredValue` or `useTransition` |
| big bundle, slow first load | `lazy(() => import("./Page"))` + `<Suspense>` |
| "is it slow?" | React DevTools Profiler, Lighthouse, `console.time` |

> [!mistake]
> **Memo everything:** every `useMemo` costs memory and a dependency comparison, and wrong deps give stale values. Measure, fix the cause, then memo the few hot spots.

> [!try]
> In Lab 14.3, remove `useCallback` and type in the box with React DevTools "Highlight updates" on. Every row flashes. Put it back: only the list changes.

**→ Challenge: Show 50, Not 3,000**

---

## Chapter 15 — Routing: Many Pages, One App

> [!story]
> Kavi wants three pages: Menu, Cart and "About us". Mani makes three HTML files, and every click reloads the whole app and empties the cart. In a **single-page app** the URL changes, but the page doesn't reload: React just shows a different component. That's routing.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Idea: URL → Component | 15.1 |
| A Tiny Hash Router | 15.2 |
| Route Params: /item/3 | 15.3 |
| React Router in a Real Project | 15.4 |
| Navigation Rules That Matter | 15.5 |

### Lab 15.1 — The Idea: URL → Component

A router is a mapping from the URL to a component. Here the "URL" is a piece of state, so you can see the idea with nothing hidden.

```jsx
function Menu() { return <p>☕ Tea, Coffee, Vada</p>; }
function Cart() { return <p>🛒 Your cart is empty</p>; }
function About() { return <p>Since 1998, Mylapore.</p>; }

const ROUTES = { "/": Menu, "/cart": Cart, "/about": About };

function App() {
  const [path, setPath] = useState("/");
  const Page = ROUTES[path] ?? (() => <p>404: no page at {path}</p>);
  return (
    <div>
      <nav>
        {Object.keys(ROUTES).map(p => (
          <button key={p} onClick={() => setPath(p)} disabled={p === path}>{p}</button>
        ))}
        <button onClick={() => setPath("/oops")}>/oops</button>
      </nav>
      <Page />
    </div>
  );
}
```

| Multi-page site | Single-page app (SPA) |
|---|---|
| every link loads a new HTML file | one HTML file, JS swaps components |
| state (cart) is lost on each click | state survives navigation |
| works without JS | needs a router library |

**→ Challenge: A Table of Pages**

### Lab 15.2 — A Tiny Hash Router

Real routers read the browser URL. The simplest version uses the part after `#` (the **hash**), because changing it never reloads the page. `useSyncExternalStore` keeps React in sync with something outside React, like the URL.

```jsx
function subscribe(cb) {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
}
function useHashPath() {
  return useSyncExternalStore(subscribe, () => window.location.hash.slice(1) || "/");
}
function Link({ to, children }) {
  return <a href={"#" + to} style={{ marginRight: 8 }}>{children}</a>;
}

function App() {
  const path = useHashPath();
  return (
    <div>
      <nav><Link to="/">Menu</Link><Link to="/cart">Cart</Link><Link to="/about">About</Link></nav>
      <p>You are at: <b>{path}</b></p>
      {path === "/" && <p>☕ Menu page</p>}
      {path === "/cart" && <p>🛒 Cart page</p>}
      {path === "/about" && <p>ℹ️ About page</p>}
    </div>
  );
}
```

| URL style | Looks like | Needs server setup? |
|---|---|---|
| hash | `site.com/#/cart` | no (great for GitHub Pages) |
| history (pushState) | `site.com/cart` | yes: server must send `index.html` for every path |

**→ Challenge: Show the Right Page**

**→ Challenge: A 404 Page**

### Lab 15.3 — Route Params: /item/3

Part of the path can be a **parameter**: `/item/:id` matches `/item/1`, `/item/2`… Read the id, then find the data.

```jsx
const MENU = [{ id: 1, name: "Tea", price: 15 }, { id: 2, name: "Coffee", price: 20 }, { id: 3, name: "Vada", price: 12 }];

function match(pattern, path) {                       // "/item/:id" vs "/item/3" → { id: "3" }
  const a = pattern.split("/"), b = path.split("/");
  if (a.length !== b.length) return null;
  const params = {};
  for (let i = 0; i < a.length; i++) {
    if (a[i].startsWith(":")) params[a[i].slice(1)] = b[i];
    else if (a[i] !== b[i]) return null;
  }
  return params;
}

function Item({ id }) {
  const item = MENU.find(m => m.id === Number(id));   // params are strings!
  if (!item) return <p>No item {id}</p>;
  return <p><b>{item.name}</b> costs ₹{item.price}</p>;
}

function App() {
  const [path, setPath] = useState("/item/1");
  const params = match("/item/:id", path);
  return (
    <div>
      {MENU.map(m => <button key={m.id} onClick={() => setPath("/item/" + m.id)}>{m.name}</button>)}
      <button onClick={() => setPath("/item/9")}>Item 9</button>
      <p><code>{path}</code></p>
      {params ? <Item id={params.id} /> : <p>404</p>}
    </div>
  );
}
```

> [!mistake]
> `MENU.find(m => m.id === params.id)` never matches: params are **strings**, ids are numbers. Convert with `Number(id)`.

**→ Challenge: Read the Item Id From the Path**

**→ Challenge: Spot the String Id Bug**

### Lab 15.4 — React Router in a Real Project

In real apps you install **React Router** (or use a framework like Next.js, which routes by files). The ideas are the same as Labs 15.1–15.3. This is how it reads (shown as text; the lesson runner has no npm packages):

```text
import { BrowserRouter, Routes, Route, Link, NavLink, useParams, useNavigate } from "react-router";

function App() {
  return (
    <BrowserRouter>
      <nav>
        <NavLink to="/">Menu</NavLink>
        <NavLink to="/cart">Cart</NavLink>
      </nav>
      <Routes>
        <Route path="/" element={<Menu />} />
        <Route path="/item/:id" element={<Item />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

function Item() {
  const { id } = useParams();          // "3" (a string)
  const navigate = useNavigate();
  return <button onClick={() => navigate("/cart")}>Add and go to cart</button>;
}
```

| React Router piece | Our tiny version |
|---|---|
| `<BrowserRouter>` | the `path` state / `useHashPath` |
| `<Route path element>` | `ROUTES[path]` |
| `:id` + `useParams()` | `match()` |
| `<Link>` / `<NavLink>` | `<a href="#...">` / button that sets path |
| `useNavigate()` | `setPath(...)` |
| `path="*"` | the 404 fallback |

**→ Challenge: Link or a Tag?**

### Lab 15.5 — Navigation Rules That Matter

```jsx
function App() {
  const [path, setPath] = useState("/");
  const [loggedIn, setLoggedIn] = useState(false);

  let page;
  if (path === "/") page = <p>Menu (anyone)</p>;
  else if (path === "/report") page = loggedIn ? <p>📊 Today's sales: ₹4,250</p> : <p>Please log in to see reports.</p>;   // protected route
  else page = <p>404: page not found</p>;

  return (
    <div>
      <button onClick={() => setPath("/")}>Menu</button>{" "}
      <button onClick={() => setPath("/report")}>Report</button>{" "}
      <button onClick={() => setLoggedIn(l => !l)}>{loggedIn ? "Log out" : "Log in"}</button>
      {page}
    </div>
  );
}
```

| Real-world need | How |
|---|---|
| page only for logged-in staff | protected route: check, else show login / redirect |
| unknown URL | a `*` route with a friendly 404 |
| active menu link | `NavLink` gives an `active` class |
| filters that survive reload/share | put them in the URL: `?q=tea&veg=1` |
| GitHub Pages | use hash routing, or a 404.html redirect trick |

> [!mistake]
> Using `<a href="/cart">` inside a React Router app does a **full reload** (state lost). Use `<Link to="/cart">`.

> [!try]
> In Lab 15.3, add a "Next item" button that goes from `/item/1` to `/item/2` by reading the param and adding 1.

**→ Challenge: Only for Staff**

---

## Chapter 16 — React + TypeScript

> [!story]
> Mani renames the `price` prop to `amount` in `MenuCard`. Twelve other files still pass `price`. In JavaScript nothing complains: the cards just show "₹undefined" on the live site. In TypeScript, all twelve places turn red **before** the app even runs. Most React jobs today use `.tsx` files, and you already know both halves.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Typing Props | 16.1 |
| Typing State and Events | 16.2 |
| Typed Reducers With a Union of Actions | 16.3 |
| Typing children, Context and Custom Hooks | 16.4 |
| Status as a Discriminated Union | 16.5 |

### Lab 16.1 — Typing Props

A `.tsx` file is JSX + TypeScript. Props are just an object, so give them a `type`. (The lesson runner shows TSX as text; the exercises check the types with the real compiler.)

```text
type MenuCardProps = {
  name: string;
  price: number;
  veg?: boolean;                 // optional → may be undefined
  onAdd: (name: string) => void; // a function prop
};

function MenuCard({ name, price, veg = true, onAdd }: MenuCardProps) {
  return (
    <div>
      <b>{name}</b> ₹{price} {veg && "🟢"}
      <button onClick={() => onAdd(name)}>Add</button>
    </div>
  );
}

<MenuCard name="Tea" price={15} onAdd={n => console.log(n)} />   // ✅
<MenuCard name="Tea" price="15" onAdd={n => console.log(n)} />   // ❌ Type 'string' is not assignable to type 'number'
<MenuCard name="Tea" onAdd={n => console.log(n)} />              // ❌ Property 'price' is missing
```

The same check, without JSX, so you can see the compiler do it right here:

```ts
type MenuCardProps = { name: string; price: number; veg?: boolean; onAdd: (name: string) => void };

function describe(p: MenuCardProps): string {
  return `${p.name} ₹${p.price}${p.veg === false ? "" : " (veg)"}`;
}

console.log(describe({ name: "Tea", price: 15, onAdd: () => {} }));
const wrong = () => describe({ name: "Tea", price: "15", onAdd: () => {} });   // ❌ string is not number
```

| Prop kind | Type |
|---|---|
| text / number / flag | `string`, `number`, `boolean` |
| optional | `veg?: boolean` + a default in the destructuring |
| fixed choices | `size: "small" \| "large"` |
| click handler | `onAdd: (name: string) => void` |
| nested content | `children: React.ReactNode` |
| style | `style?: React.CSSProperties` |

**→ Challenge: Type the MenuCard Props**

### Lab 16.2 — Typing State and Events

`useState` infers the type from the starting value. Give it a type only when the start doesn't show the full shape.

```text
const [count, setCount] = useState(0);                     // number (inferred)
const [name, setName] = useState("");                      // string (inferred)
const [user, setUser] = useState<User | null>(null);       // must say: null alone says nothing
const [items, setItems] = useState<CartItem[]>([]);        // must say: [] would be never[]

function onChange(e: React.ChangeEvent<HTMLInputElement>) { setName(e.target.value); }
function onSubmit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); }
function onClick(e: React.MouseEvent<HTMLButtonElement>) { console.log(e.clientX); }

const inputRef = useRef<HTMLInputElement>(null);           // ref to a DOM element
inputRef.current?.focus();                                 // ?. because it may be null
```

| Situation | Write |
|---|---|
| start is `0`, `""`, `false` | nothing, inference works |
| start is `null` | `useState<User \| null>(null)` |
| start is `[]` | `useState<Item[]>([])` |
| input change | `React.ChangeEvent<HTMLInputElement>` |
| DOM ref | `useRef<HTMLInputElement>(null)` |

> [!tip]
> Don't know an event's type? Write the handler inline (`onChange={e => ...}`) and hover `e` in VS Code. Then copy the type.

**→ Challenge: Which useState Needs a Type?**

**→ Challenge: Spot the never[] State**

### Lab 16.3 — Typed Reducers With a Union of Actions

This is where TypeScript shines in React: every `action.type` gets its own payload, and a typo is an error.

```ts
type CartItem = { name: string; qty: number };
type Action =
  | { type: "add"; name: string }
  | { type: "remove"; name: string }
  | { type: "clear" };

function cartReducer(state: CartItem[], action: Action): CartItem[] {
  switch (action.type) {
    case "add": {
      const found = state.find(i => i.name === action.name);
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

let cart = cartReducer([], { type: "add", name: "Tea" });
cart = cartReducer(cart, { type: "add", name: "Tea" });
console.log(cart);                                   // [{ name: "Tea", qty: 2 }]
const typo = () => cartReducer(cart, { type: "ad", name: "Tea" });     // ❌ "ad" is not a valid type
const extra = () => cartReducer(cart, { type: "clear", name: "x" });  // ❌ 'clear' has no name
```

**→ Challenge: Type the Cart Actions**

### Lab 16.4 — Typing children, Context and Custom Hooks

```text
type PanelProps = { title: string; children: React.ReactNode };
function Panel({ title, children }: PanelProps) { return <section><h3>{title}</h3>{children}</section>; }

type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside <ThemeProvider>");   // narrows away null
  return ctx;                                                                  // { theme, toggle }
}

function useToggle(initial = false): [boolean, () => void] {   // tuple return type
  const [on, setOn] = useState(initial);
  return [on, () => setOn(v => !v)];
}
```

| Thing | Typical type |
|---|---|
| `children` | `React.ReactNode` |
| context with no sensible default | `createContext<Value \| null>(null)` + a hook that throws |
| hook returning a pair | a tuple `[boolean, () => void]` (else TS infers `(boolean \| (() => void))[]`) |
| generic list component | `function List<T>({ items, render }: { items: T[]; render: (x: T) => React.ReactNode })` |

**→ Challenge: The Hook That Throws**

### Lab 16.5 — Status as a Discriminated Union

Instead of three loose states (`loading`, `error`, `data`) that can contradict each other, use one union. Impossible combos can't be written.

```ts
type MenuState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | { status: "done"; items: string[] };

function view(s: MenuState): string {
  switch (s.status) {
    case "loading": return "Loading…";
    case "error":   return "Error: " + s.message;          // message exists only here
    case "done":    return s.items.length ? s.items.join(", ") : "No items";
  }
}

console.log(view({ status: "loading" }));
console.log(view({ status: "done", items: ["Tea", "Vada"] }));
const noItems = () => view({ status: "done" });                 // ❌ items is missing
const extraItems = () => view({ status: "loading", items: [] }); // ❌ loading has no items
```

| Real-world React + TS habit | Why |
|---|---|
| `type Props = {...}` next to each component | the component's "contract" |
| union types for status and actions | no impossible states |
| no `any` in props | `any` switches the checker off for everyone using it |
| `strict: true` in tsconfig | catches `null` bugs from refs and context |

> [!mistake]
> `useState([])` in TS gives `never[]`, so `setItems([{...}])` errors. Write `useState<Item[]>([])`.

> [!try]
> Add `{ type: "setQty"; name: string; qty: number }` to the `Action` union in Lab 16.3 and handle it. If you forget the `case`, the function's return type complains.

**→ Challenge: Type the Loading State**

---

## Chapter 17 — Debugging, Testing and Judging AI-Written React

> [!story]
> Mani asks an AI tool for "a cart component". It looks perfect and passes a quick click test. On Saturday, a customer adds Tea twice and the total shows ₹1515 instead of ₹30. The bug was in the code from day one: a string price. The AI wrote it in 5 seconds; finding it took Mani 2 hours. In the AI era, **reading, testing and fixing** React is the skill that keeps you valuable.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read the Error Like a Map | 17.1 |
| A Debugging Routine | 17.2 |
| Testing Like a User | 17.3 |
| Accessibility Is Part of "Works" | 17.4 |
| Judging AI-Written React | 17.5 |

### Lab 17.1 — Read the Error Like a Map

Most React bugs come with a message. Learn the top ones and what they really mean.

```jsx
function App() {
  const [items, setItems] = useState(["Tea", "Vada"]);
  // Bug fixed: each child has a key (without it, the console warns "Each child in a list should have a unique key")
  return (
    <div>
      <ul>{items.map(x => <li key={x}>{x}</li>)}</ul>
      <button onClick={() => setItems([...items, "Coffee"])}>Add Coffee</button>
    </div>
  );
}
```

| Message (short) | Real cause | Fix |
|---|---|---|
| Each child in a list should have a unique "key" | `.map()` without `key` | `key={item.id}` |
| Too many re-renders | `setX()` called during render, e.g. `onClick={setOpen(true)}` | `onClick={() => setOpen(true)}` |
| Objects are not valid as a React child | `{user}` where user is an object | `{user.name}` |
| Cannot read properties of undefined (reading 'map') | data not loaded yet | start with `[]` or check loading |
| Rendered fewer hooks than expected | hook inside `if` / after early return | move hooks to the top |
| A component is changing an uncontrolled input to be controlled | `value={undefined}` then a string | start with `""` |
| Maximum update depth exceeded | effect sets state that is in its own deps | fix the deps / compute instead |

**→ Challenge: Fix the Too Many Re-renders**

### Lab 17.2 — A Debugging Routine

Don't guess. Follow the same steps every time: **reproduce → look → narrow → fix → re-test**.

```jsx
function Bill() {
  const [cart, setCart] = useState([]);
  const add = (name, price) => setCart(c => [...c, { name, price }]);
  const total = cart.reduce((sum, i) => sum + Number(i.price), 0);   // fix: prices from inputs are strings
  console.log("render", { cart, total });                           // step 2: look
  return (
    <div>
      <button onClick={() => add("Tea", "15")}>Tea ₹15</button>{" "}
      <button onClick={() => add("Vada", "12")}>Vada ₹12</button>
      <p>Total: ₹{total}</p>
    </div>
  );
}
function App() { return <Bill />; }
```

| Step | Tool |
|---|---|
| reproduce | the exact clicks that show the bug, written down |
| look | `console.log` in render, React DevTools → Components (props/state live) |
| narrow | comment out half, or log before/after the suspect line |
| pause | `debugger;` statement or a breakpoint in the browser Sources tab |
| fix | the smallest change that removes the cause (not the symptom) |
| re-test | the same clicks, plus a test so it never comes back |

> [!ivlothaan]
> "₹1515" is not random: `"15" + "15"`. Odd output usually tells you the type that went wrong.

**→ Challenge: Fix the String Total**

### Lab 17.3 — Testing Like a User

React Testing Library (RTL) tests render a component, act like a user (click, type) and check what's **on screen**, not internal state. Here is a mini version you can run: render, click, check.

```jsx
function Counter() {
  const [n, setN] = useState(0);
  return <div><button onClick={() => setN(n + 1)}>Add tea</button><p>Teas: {n}</p></div>;
}
function App() { return <Counter />; }

// --- a tiny test (runs after the first render) ---
setTimeout(() => {
  const button = [...document.querySelectorAll("button")].find(b => b.textContent === "Add tea");
  button.click(); button.click();
  setTimeout(() => {
    const ok = document.body.textContent.includes("Teas: 2");
    console.log(ok ? "✅ PASS: shows Teas: 2 after two clicks" : "❌ FAIL");
  }, 50);
}, 100);
```

The same test with the real tools (Vitest + React Testing Library), shown as text:

```text
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

test("adds a tea on click", async () => {
  render(<Counter />);
  await userEvent.click(screen.getByRole("button", { name: "Add tea" }));
  await userEvent.click(screen.getByRole("button", { name: "Add tea" }));
  expect(screen.getByText("Teas: 2")).toBeInTheDocument();
});
```

| Query (best first) | Finds by |
|---|---|
| `getByRole("button", { name })` | what screen readers see: the best default |
| `getByLabelText("Name")` | form fields by their label |
| `getByText("Teas: 2")` | visible text |
| `getByTestId("x")` | last resort |

> [!tip]
> Test **behaviour** ("click Add → total shows ₹30"), not implementation ("state.count is 2"). Then refactoring never breaks tests.

**→ Challenge: Which Query Should a Test Use?**

### Lab 17.4 — Accessibility Is Part of "Works"

If a screen-reader or keyboard user can't use it, it's broken. React makes the common fixes easy.

```jsx
function App() {
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");
  return (
    <form onSubmit={e => { e.preventDefault(); setMsg(name ? "Order placed for " + name : "Please enter a name"); }}>
      <label htmlFor="cust">Customer name</label>{" "}
      <input id="cust" value={name} onChange={e => setName(e.target.value)} />{" "}
      <button type="submit">Place order</button>
      <p role="status" aria-live="polite">{msg}</p>
      <img src="lessons/img/tea.svg" alt="A glass of tea" width="40" />
    </form>
  );
}
```

| Do | Not |
|---|---|
| `<button onClick>` | `<div onClick>` (no keyboard, no role) |
| `<label htmlFor="id">` + `id` | placeholder as the only label |
| `alt="what it shows"` (or `alt=""` if decorative) | no `alt` |
| `aria-live` region for messages | a message only shown in colour |
| visible focus ring | `outline: none` with no replacement |

**→ Challenge: Fix the Missing Label**

### Lab 17.5 — Judging AI-Written React

AI tools write React fast. Your job is to **review** it like a senior. Here is an "AI" component with 3 problems already fixed; the comments say what was wrong.

```jsx
function Search({ items }) {
  const [q, setQ] = useState("");
  // AI had: const [shown, setShown] = useState(items) + an effect to filter → duplicated state
  const shown = items.filter(i => i.toLowerCase().includes(q.toLowerCase()));   // derived, no effect
  return (
    <div>
      {/* AI had: <input placeholder="Search"> with no label */}
      <label>Search <input value={q} onChange={e => setQ(e.target.value)} /></label>
      {/* AI had: key={index} */}
      <ul>{shown.map(i => <li key={i}>{i}</li>)}</ul>
      {shown.length === 0 && <p>No match for "{q}"</p>}
    </div>
  );
}
function App() { return <Search items={["Tea", "Coffee", "Vada", "Bajji"]} />; }
```

| Review checklist for AI React code | Look for |
|---|---|
| state | duplicated/derived state, mutation (`push`, `obj.x =`) |
| effects | effects that only compute values; missing cleanup; missing deps |
| lists | `key={index}` on lists that change |
| types | string numbers, `any`, missing null checks |
| a11y | `div` buttons, missing labels/alt |
| edge cases | empty list, loading, error, very long text |
| tests | does a test prove the bug is gone? |

> [!mistake]
> Accepting AI code because "it ran once". Click every button twice, try empty input, and read every `useEffect`.

> [!try]
> Ask any AI tool for "a React todo list with localStorage". Review it with the checklist above and count the problems.

**→ Challenge: Review the AI Component**

---

## Chapter 18 — Projects, Capstone and Final Check

> [!story]
> Kavi's shop opens a second branch. They need one app the staff can use on a phone: see the menu, filter it, build an order, and place it. You now know every piece: components, props, state, events, lists, effects, reducers and context. This chapter puts them together, the way real React work feels.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Project: Todo List With Filters | 18.1 |
| Project: Live Search With a Fake API | 18.2 |
| Project: A Multi-Step Order Form | 18.3 |
| Capstone: Kavi's Order App in React | 18.4 |
| The Final Check and What Comes Next | 18.5 |

### Lab 18.1 — Project: Todo List With Filters

Every React developer builds this once. It uses state arrays, controlled inputs, derived lists and keys.

```jsx
let nextId = 3;
function App() {
  const [todos, setTodos] = useState([{ id: 1, text: "Boil milk", done: true }, { id: 2, text: "Fry vada", done: false }]);
  const [text, setText] = useState("");
  const [filter, setFilter] = useState("all");                 // "all" | "active" | "done"

  const add = e => {
    e.preventDefault();
    if (!text.trim()) return;
    setTodos([...todos, { id: nextId++, text: text.trim(), done: false }]);
    setText("");
  };
  const toggle = id => setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
  const remove = id => setTodos(todos.filter(t => t.id !== id));
  const shown = todos.filter(t => filter === "all" || (filter === "done" ? t.done : !t.done));

  return (
    <div>
      <form onSubmit={add}>
        <input value={text} onChange={e => setText(e.target.value)} placeholder="New task" /> <button>Add</button>
      </form>
      {["all", "active", "done"].map(f => (
        <button key={f} onClick={() => setFilter(f)} disabled={filter === f}>{f}</button>
      ))}
      <ul>
        {shown.map(t => (
          <li key={t.id}>
            <label><input type="checkbox" checked={t.done} onChange={() => toggle(t.id)} /> {t.done ? <s>{t.text}</s> : t.text}</label>{" "}
            <button onClick={() => remove(t.id)} aria-label={"Delete " + t.text}>✕</button>
          </li>
        ))}
      </ul>
      <p>{todos.filter(t => !t.done).length} left</p>
    </div>
  );
}
```

| Skill used | Where |
|---|---|
| controlled input + submit | the form |
| add / update / remove without mutation | `[...]`, `map`, `filter` |
| derived data | `shown`, "left" count |
| stable keys | `t.id` |

**→ Challenge: Project: Todo With Filters**

### Lab 18.2 — Project: Live Search With a Fake API

Effects, loading state and the "ignore old answers" guard working together.

```jsx
const DB = ["Masala Tea", "Ginger Tea", "Filter Coffee", "Medu Vada", "Onion Bajji", "Rose Milk"];
const searchApi = q => new Promise(res => setTimeout(() => res(DB.filter(x => x.toLowerCase().includes(q.toLowerCase()))), 200 + Math.random() * 400));

function App() {
  const [q, setQ] = useState("");
  const [results, setResults] = useState(DB);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let ignore = false;
    setLoading(true);
    searchApi(q).then(r => { if (!ignore) { setResults(r); setLoading(false); } });
    return () => { ignore = true; };
  }, [q]);

  return (
    <div>
      <label>Search <input value={q} onChange={e => setQ(e.target.value)} /></label>
      <p>{loading ? "Searching…" : results.length + " found"}</p>
      <ul>{results.map(r => <li key={r}>{r}</li>)}</ul>
    </div>
  );
}
```

**→ Challenge: Project: Live Search**

### Lab 18.3 — Project: A Multi-Step Order Form

One state object for the whole form, a `step` number, and validation before "Next".

```jsx
function App() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", phone: "", item: "Tea", qty: 1 });
  const [error, setError] = useState("");
  const set = e => setForm({ ...form, [e.target.name]: e.target.value });

  const next = () => {
    if (step === 1 && (!form.name || !/^\d{10}$/.test(form.phone))) return setError("Enter a name and a 10-digit phone");
    setError(""); setStep(step + 1);
  };

  return (
    <div>
      <p>Step {step} of 3</p>
      {step === 1 && (<>
        <label>Name <input name="name" value={form.name} onChange={set} /></label><br />
        <label>Phone <input name="phone" value={form.phone} onChange={set} /></label>
      </>)}
      {step === 2 && (<>
        <label>Item <select name="item" value={form.item} onChange={set}><option>Tea</option><option>Coffee</option></select></label>{" "}
        <label>Qty <input name="qty" type="number" min="1" value={form.qty} onChange={set} /></label>
      </>)}
      {step === 3 && <p>✅ {form.name}, {form.qty} × {form.item}. We'll call {form.phone}.</p>}
      {error && <p role="alert" style={{ color: "#b42318" }}>{error}</p>}
      {step > 1 && step < 3 && <button onClick={() => setStep(step - 1)}>Back</button>}{" "}
      {step < 3 && <button onClick={next}>Next</button>}
    </div>
  );
}
```

| Form pattern | Why |
|---|---|
| one object + `[e.target.name]` | one handler for all fields |
| validate on "Next" | don't let bad data move forward |
| `role="alert"` on errors | screen readers announce it |
| keep data when going Back | state lives in the parent, not in each step |

**→ Challenge: Project: Multi-Step Form**

### Lab 18.4 — Capstone: Kavi's Order App in React

Menu from data, veg filter, a cart reducer in a context, totals, and "Place order". Read it top to bottom: every line is something from an earlier chapter.

```jsx
const MENU = [
  { id: 1, name: "Masala Tea", price: 15, veg: true },
  { id: 2, name: "Filter Coffee", price: 20, veg: true },
  { id: 3, name: "Egg Puff", price: 25, veg: false },
  { id: 4, name: "Medu Vada", price: 12, veg: true },
];

function cartReducer(cart, action) {                                  // Ch 11
  switch (action.type) {
    case "add": {
      const f = cart.find(i => i.id === action.item.id);
      return f ? cart.map(i => (i.id === f.id ? { ...i, qty: i.qty + 1 } : i)) : [...cart, { ...action.item, qty: 1 }];
    }
    case "dec": return cart.map(i => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter(i => i.qty > 0);
    case "clear": return [];
    default: return cart;
  }
}

const CartContext = createContext(null);                               // Ch 12
function useCart() { return useContext(CartContext); }                 // Ch 13

function MenuList() {
  const { dispatch } = useCart();
  const [vegOnly, setVegOnly] = useState(false);                       // Ch 5
  const shown = MENU.filter(m => !vegOnly || m.veg);                   // derived, Ch 7
  return (
    <section>
      <label><input type="checkbox" checked={vegOnly} onChange={e => setVegOnly(e.target.checked)} /> Veg only</label>
      <ul>{shown.map(m => (                                            /* Ch 4 */
        <li key={m.id}>{m.veg ? "🟢" : "🔴"} {m.name} ₹{m.price}{" "}
          <button onClick={() => dispatch({ type: "add", item: m })} aria-label={"Add " + m.name}>+</button></li>
      ))}</ul>
    </section>
  );
}

function Cart() {
  const { cart, dispatch } = useCart();
  const [placed, setPlaced] = useState("");
  const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
  useEffect(() => { document.title = cart.length ? `(${cart.length}) Kavi's` : "Kavi's"; }, [cart.length]);   // Ch 8
  if (placed) return <p>🎉 {placed} <button onClick={() => setPlaced("")}>New order</button></p>;
  if (!cart.length) return <p>Cart is empty</p>;
  return (
    <section>
      <ul>{cart.map(i => (
        <li key={i.id}>{i.name} × {i.qty} = ₹{i.price * i.qty} <button onClick={() => dispatch({ type: "dec", id: i.id })} aria-label={"Remove one " + i.name}>−</button></li>
      ))}</ul>
      <p><b>Total: ₹{total}</b></p>
      <button onClick={() => { setPlaced(`Order placed: ₹${total}`); dispatch({ type: "clear" }); }}>Place order</button>
    </section>
  );
}

function App() {
  const [cart, dispatch] = useReducer(cartReducer, []);
  return (
    <CartContext value={{ cart, dispatch }}>
      <h3>Kavi's Tea Kadai</h3>
      <MenuList />
      <Cart />
    </CartContext>
  );
}
```

| Chapter | Used for |
|---|---|
| 3 props, 4 lists | menu rows from data |
| 5 state, 6 events | veg filter checkbox |
| 7 thinking in React | `shown` and `total` are derived, not stored |
| 8 effects | tab title |
| 11 reducer, 12 context, 13 hooks | the cart |

**→ Challenge: Capstone: Kavi's Order App**

### Lab 18.5 — The Final Check and What Comes Next

The final assessment has **no hints and no solutions**: it checks that you can build React on your own, which is exactly what makes you better than someone who only copies AI output.

| You can now | Next track |
|---|---|
| build components from data | State management (Redux Toolkit, Zustand, TanStack Query) |
| manage state, effects, forms | Build tools (Vite, bundling, env vars) |
| debug and test React | Testing track (Vitest, RTL, Playwright) |
| review AI-written React | Next.js (routing, server components, deploy) |

> [!try]
> Extend the capstone: add a search box (Ch 7), save the cart with `useLocalStorage` (Ch 13), and a "Recent orders" list.

**→ Challenge: Final: When Does React Re-render?**

**→ Challenge: Final: Where Should This State Live?**

**→ Challenge: Final: A Like Button**

**→ Challenge: Final: Filtered Menu**

**→ Challenge: Final: A Reducer Counter**

**→ Challenge: Final: Load and Show**
