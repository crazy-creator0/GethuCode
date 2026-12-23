# Frontend at Work

## Chapter 1 — Where Should State Live?

> [!story]
> Kavi's order app works. Then the shop grows: three phones, a kitchen screen, a page for customers. Suddenly the kitchen shows 4 orders and the counter shows 5. The basket forgets a tea. "Every screen is right," says Mani, "but each one is right about something else." The code is not broken. Nobody ever decided **where the truth lives**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Four Kinds of State | 1.1 |
| Don't Save What You Can Calculate | 1.2 |
| Filters Belong Into the Address | 1.3 |
| As Close as Possible, as High as Needed | 1.4 |

### Lab 1.1 — Four Kinds of State

Before you choose a library, ask one question: **who owns this data?**

| Kind | Example | Who owns it | Where it lives |
|---|---|---|---|
| local | is this menu open? | one component | `useState` |
| shared | the basket, the language | your app | a store, or context |
| server | orders, products, prices | the server | a cache with a time |
| address | search text, page 3, open tab | the URL | the URL |

Most trouble comes from the third line. Server data in your app is only a copy, and copies get old.

```js
let server = [{ id: 1, drink: "Tea" }];

let myCopy = [...server];                      // the page loads
server.push({ id: 2, drink: "Coffee" });       // another phone adds an order

console.log("on the server:", server.length);
console.log("on my page:", myCopy.length);     // old, and nobody told me
```

> [!ivlothaan]
> Find the owner first. Then there are only three questions left: who may read it, who may change it, and when is it old?

**→ Challenge: Predict: Whose Data Is It?**

### Lab 1.2 — Don't Save What You Can Calculate

Two states that must always fit together will not fit together one day. Save one, calculate the other.

```jsx
function App() {
  const [items, setItems] = useState([{ id: 1, name: "Tea", price: 12 }, { id: 2, name: "Vada", price: 15 }]);

  const total = items.reduce((sum, i) => sum + i.price, 0);   // no state, so it is never old

  return (
    <div>
      {items.map(i => (
        <p key={i.id}>{i.name} ₹{i.price} <button onClick={() => setItems(items.filter(x => x !== i))}>Remove</button></p>
      ))}
      <b>Total ₹{total}</b>
    </div>
  );
}
```

| Do not save | Calculate it from |
|---|---|
| the total | the items |
| the filtered list | the list and the filter |
| "is the form valid?" | the values of the fields |
| the selected order | the list and the selected **ID** |

> [!mistake]
> `useEffect(() => setTotal(...), [items])` looks tidy. But the page is drawn twice, and the first time with the old total.

**→ Challenge: Spot: The Total That Lies**

### Lab 1.3 — Filters Belong Into the Address

Try this on any shop page: filter something, copy the address, and open it in a new tab. Is the filter still there? If yes, somebody has put this state into the URL.

```js
const search = "?q=ginger+tea&page=2";

const params = new URLSearchParams(search);
console.log(params.get("q"));                  // the + became a space
console.log(typeof params.get("page"));        // always text
console.log(params.get("sort"));               // null: not there

params.set("page", 3);
params.set("q", "tea & milk");
console.log("?" + params);                     // special letters are written safely
```

| You get for free | Because |
|---|---|
| the Back button | each address is a step |
| sharing with a friend | the link holds everything |
| reload | nothing is lost |

`history.pushState(null, "", "?page=3")` changes the address without loading the page. Routers do this for you: in React Router it is `useSearchParams`.

**→ Challenge: Read the Filters From the Address**

**→ Challenge: Write the Filters Into the Address**

### Lab 1.4 — As Close as Possible, as High as Needed

```text
App
├── Header          needs: number of items in the basket
├── Menu
│   ├── Search      needs: its text  →  local state is enough
│   └── Product     changes the basket
└── Basket          needs: the items
```

1. Start local, in the component that needs it.
2. A brother or sister needs it too? Move it up to the common parent.
3. You hand it through three components that don't care? Now use a context or a store.

Never start with step 3 "to be safe". State that everybody can change is state that everybody can break.

> [!try]
> Take your last React project. Write each `useState` into the table of Lab 1.1. How many of them are server data? How many could be calculated?

---

## Chapter 2 — One Store for the App

> [!story]
> The basket is needed in the header, in the menu, on the basket page and in the pay window. Divya hands it down through nine components. Seven of them never look at it, they are only postmen. "Why don't we hang it on the wall," asks Kavi, "where everybody who needs it can look?" This wall is called a **store**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Store in 15 Lines | 2.1 |
| React Listens | 2.2 |
| Pick Only What You Need | 2.3 |
| Save It, and Open Old Saves | 2.4 |
| Zustand and Redux Toolkit | 2.5 |

### Lab 2.1 — A Store in 15 Lines

A store is a value outside of React, plus a list of everybody who wants to hear about changes.

```js
let state = { cups: 1 };
const listeners = new Set();

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);     // the way to stop
}
function set(part) {
  state = { ...state, ...part };               // a NEW object
  listeners.forEach(listener => listener());
}

const stop = subscribe(() => console.log("now there are", state.cups));
set({ cups: 2 });
stop();
set({ cups: 3 });                              // nobody listens any more
console.log("but it is saved:", state.cups);
```

> [!mistake]
> `state.cups = 2` changes the old object. Everybody who compares "old and new" sees the same object and thinks that nothing has happened.

**→ Challenge: Write Your Own Store**

### Lab 2.2 — React Listens

`useSyncExternalStore` connects React with anything that lives outside: a store, the size of the window, or the question "am I online?".

```jsx
function subscribe(listener) {
  addEventListener("online", listener);
  addEventListener("offline", listener);
  return () => {
    removeEventListener("online", listener);
    removeEventListener("offline", listener);
  };
}

function App() {
  const online = useSyncExternalStore(subscribe, () => navigator.onLine);
  return <p>{online ? "🟢 online" : "🔴 no network, orders are kept"}</p>;
}
```

| Argument | Meaning |
|---|---|
| `subscribe` | how do I hear about a change? It returns the way to stop |
| `getSnapshot` | what is the value now? |

Write `subscribe` **outside** of the component. A new function in each render means: stop and start listening again, each time.

**→ Challenge: Connect React to the Store**

### Lab 2.3 — Pick Only What You Need

With a context, every component that reads it is rendered again when anything in it changes. A store with a **selector** asks more exactly.

```jsx
const Shop = createContext(null);
const renders = { cups: 0, name: 0 };

function Cups() {
  renders.cups++;
  return <p>Cups: {useContext(Shop).cups} (rendered {renders.cups}×)</p>;
}
const Name = memo(function Name() {
  renders.name++;
  return <p>Name: {useContext(Shop).name} (rendered {renders.name}×, for nothing)</p>;
});

function App() {
  const [shop, setShop] = useState({ cups: 1, name: "Ravi" });
  return (
    <Shop value={shop}>
      <button onClick={() => setShop({ ...shop, cups: shop.cups + 1 })}>One more</button>
      <Cups /><Name />
    </Shop>
  );
}
```

| Data | Good place |
|---|---|
| changes rarely: language, colours, who is logged in | context |
| changes often, read in many places: basket, editor | store with selectors |

**→ Challenge: Predict: The Selector That Never Rests**

### Lab 2.4 — Save It, and Open Old Saves

`localStorage` keeps text, also after the browser was closed. That means: your new code will meet data from your old code.

```js
const oldSave = '{"items":["tea","tea"]}';               // from last year
const today = '{"v":2,"lines":{"tea":2}}';

for (const text of [today, oldSave, null, '{"v":2,"li']) {
  try {
    const saved = JSON.parse(text);
    console.log("version", saved?.v ?? "none", JSON.stringify(saved));
  } catch {
    console.log("broken text, start with an empty basket");
  }
}
```

> [!mistake]
> Never save passwords, card numbers or prices there. Everything on this page can read it, and the customer can change it. The server calculates the price again.

**→ Challenge: Open an Old Saved Cart**

### Lab 2.5 — Zustand and Redux Toolkit

You have built the engine yourself. In a project, take one that many people have tested. This is Zustand:

```js local
// src/basket.js
import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useBasket = create(persist(set => ({
  lines: {},
  add: id => set(s => ({ lines: { ...s.lines, [id]: (s.lines[id] ?? 0) + 1 } })),
  clear: () => set({ lines: {} })
}), {
  name: 'basket',                                // the name in localStorage
  version: 2,
  migrate: (old, version) => (version < 2 ? { lines: {} } : old)
}));

export const useCount = () => useBasket(s => Object.values(s.lines).reduce((a, b) => a + b, 0));
```

And this is the same basket in Redux Toolkit:

```js local
// src/basketSlice.js
import { createSlice, configureStore } from '@reduxjs/toolkit';

const basket = createSlice({
  name: 'basket',
  initialState: { lines: {} },
  reducers: {
    added(state, action) {                       // looks like a change, but Immer makes a new object
      const id = action.payload;
      state.lines[id] = (state.lines[id] ?? 0) + 1;
    },
    cleared(state) {
      state.lines = {};
    }
  }
});

export const { added, cleared } = basket.actions;
export const store = configureStore({ reducer: { basket: basket.reducer } });
```

| | Zustand | Redux Toolkit |
|---|---|---|
| Code | very little | more, but always the same shape |
| Good for | small and middle apps | big teams, many rules |
| See each change | with an extension | built in: a list of actions, step back in time |
| You meet it | in new projects | in many existing companies |

> [!try]
> Add an action `remove(id)` to your store from the first exercise. Which component do you have to change for it? (None. That is the point.)

---

## Chapter 3 — Data From the Server

> [!story]
> Each time somebody opens the menu, the app shows a turning circle for a second. The menu changes once a week. "It is as if I run to the market before each cup of tea, to ask if tea still exists," says Kavi. Divya laughs: "And the orders, which change every minute, we load only once in the morning." Exactly the wrong way round.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Photo With a Date | 3.1 |
| Show the Old One First | 3.2 |
| Act First, Repair Later | 3.3 |
| TanStack Query | 3.4 |

### Lab 3.1 — A Photo With a Date

A cache remembers an answer **and when it came**. Then you decide how old is still good enough.

```js
const photos = new Map();
let clock = 0;

function look(key, maxAge) {
  const photo = photos.get(key);
  if (photo && clock - photo.time < maxAge) return photo.answer + " (saved)";
  const answer = key + " #" + Math.floor(clock / 10);      // pretend that we ask the server
  photos.set(key, { answer, time: clock });
  return answer + " (asked)";
}

for (clock of [0, 5, 40, 65]) console.log(clock + "s:", look("menu", 60));
```

| Data | How old may it be? |
|---|---|
| the menu | an hour |
| the stock | 30 seconds |
| orders in the kitchen | 0, and better a live connection |
| "is it paid?" | never from a cache |

What if two parts of the page ask at the same moment? The first question is still on its way. If you save the **promise** and not the answer, the second one simply waits for the same promise.

**→ Challenge: One Request for Everybody**

### Lab 3.2 — Show the Old One First

An old list at once is better than a circle for a second. Show it, ask for the new one in the background, and exchange it.

```jsx
const server = { n: 24 };
const load = () => new Promise(r => setTimeout(() => r(++server.n + " products"), 900));
let saved = null;

function Menu() {
  const [data, setData] = useState(saved);
  const [fresh, setFresh] = useState(false);
  useEffect(() => {
    let gone = false;
    load().then(answer => {
      saved = answer;
      if (!gone) { setData(answer); setFresh(true); }
    });
    return () => { gone = true; };
  }, []);
  return <p>{data ?? "Loading…"} {data && !fresh && <small>(looking for news…)</small>}</p>;
}

function App() {
  const [open, setOpen] = useState(true);
  return <div><button onClick={() => setOpen(!open)}>{open ? "Close" : "Open"} the menu</button>{open && <Menu />}</div>;
}
```

Close and open the menu. The first time you wait, after that you don't.

**→ Challenge: Old First, Then Fresh**

### Lab 3.3 — Act First, Repair Later

For small actions that nearly always work, don't wait for the server at all: a star, a tick, a new name.

1. **Remember** the old value.
2. **Change** the page at once.
3. **Repair** it if the server says no, and tell the customer.

| Act first | Better wait |
|---|---|
| star, like, "done" | payment |
| change the order of a list | delete an account |
| send a chat message | book the last seat |

**→ Challenge: Change It Now, Repair It Later**

### Lab 3.4 — TanStack Query

Everything from this chapter in one library. The key is the label on the box.

```js local
// src/orders.jsx
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

const getJson = async (url, options) => {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error('HTTP ' + response.status);   // fetch itself does not throw for 404 or 500
  return response.json();
};

export function Orders({ status }) {
  const { data, isPending, error, isFetching } = useQuery({
    queryKey: ['orders', status],                // another status is another box
    queryFn: () => getJson('/orders?status=' + status),
    staleTime: 30_000                            // good enough for 30 seconds
  });
  const client = useQueryClient();
  const ship = useMutation({
    mutationFn: id => getJson(`/orders/${id}/ship`, { method: 'POST' }),
    onSuccess: () => client.invalidateQueries({ queryKey: ['orders'] })   // all boxes that start with "orders" are old now
  });

  if (isPending) return <p>Loading…</p>;
  if (error) return <p role="alert">{error.message}</p>;
  return (
    <ul aria-busy={isFetching}>
      {data.items.map(o => <li key={o.id}>#{o.id} <button onClick={() => ship.mutate(o.id)}>Ship</button></li>)}
    </ul>
  );
}
```

| Word | Meaning |
|---|---|
| `staleTime` | so long nobody asks again. The default is 0 |
| `gcTime` | so long an unused answer stays in memory. The default is 5 minutes |
| `isPending` | there is no answer yet |
| `isFetching` | it is asking right now, perhaps in the background |
| `invalidateQueries` | "these answers are old", ask again |

**→ Challenge: Predict: The Page That Never Changes**

> [!try]
> Open your favourite shop, then the network tab of the browser (F12). Go to a product and back. Which requests are repeated? Which come from a cache?

---

## Chapter 4 — Flows Without Impossible States

> [!story]
> A customer sends a photo of the screen: "Thank you for your payment!" and below it "Your payment has failed." Both at the same time. "Which one is true?" asks the customer. Nobody knows. In the code there are three switches, and each part of the page looks at another one.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Three Switches, Eight Worlds | 4.1 |
| Draw It, Then Write the Table | 4.2 |
| The Machine in React | 4.3 |

### Lab 4.1 — Three Switches, Eight Worlds

```js
const worlds = [];
for (const loading of [false, true])
  for (const error of [false, true])
    for (const paid of [false, true])
      worlds.push({ loading, error, paid });

console.log(worlds.length, "worlds are possible");
const strange = worlds.filter(w => w.loading + w.error + w.paid > 1);
console.log(strange.length, "of them make no sense:");
strange.forEach(w => console.log(Object.keys(w).filter(k => w[k]).join(" + ")));
```

One state with a name has only the worlds that you have written down: `"cart"`, `"paying"`, `"failed"`, `"paid"`.

**→ Challenge: Predict: How Many Combinations?**

### Lab 4.2 — Draw It, Then Write the Table

Take a sheet of paper. A circle for each state, an arrow for each event.

```text
            PAY              DONE
  ( cart ) ─────▶ ( paying ) ─────▶ ( paid )
      ▲              │   ▲
      │         FAIL │   │ PAY
      │ BACK         ▼   │
      └────────── ( failed )
```

Now ask for each circle: what happens here with each **other** event? In most cases: nothing. And that "nothing" is what saves you. A second click while paying has no arrow, so it does nothing.

**→ Challenge: A Machine Is a Table**

### Lab 4.3 — The Machine in React

A state that carries data is an object with a name in it:

```jsx
function step(state, event) {
  if (event.type === "ASK") return { name: "loading" };
  if (state.name === "loading" && event.type === "ANSWER") return { name: "ready", text: event.text };
  if (state.name === "loading" && event.type === "ERROR") return { name: "error", why: event.why };
  return state;
}

function App() {
  const [state, send] = useReducer(step, { name: "empty" });
  function ask(good) {
    send({ type: "ASK" });
    setTimeout(() => send(good ? { type: "ANSWER", text: "24 products" } : { type: "ERROR", why: "no network" }), 600);
  }
  return (
    <div>
      <button onClick={() => ask(true)}>Good network</button>
      <button onClick={() => ask(false)}>Bad network</button>
      {state.name === "loading" && <p>Loading…</p>}
      {state.name === "ready" && <p>✅ {state.text}</p>}
      {state.name === "error" && <p>❌ {state.why}</p>}
    </div>
  );
}
```

`text` exists only in `ready`, and `why` only in `error`. With TypeScript, the compiler watches over that.

| Flow | Worth a table? |
|---|---|
| a menu that opens and closes | no, one boolean |
| loading data | yes, or TanStack Query does it |
| payment, booking, upload, video call | yes, always |

For big flows with waiting times and states inside of states, there is a library: XState. It also draws the picture for you.

**→ Challenge: The Pay Button**

> [!try]
> Draw the machine of a traffic light with a button for people who walk. What happens when somebody presses the button twice?

---

## Chapter 5 — From Your Files to the Browser

> [!story]
> Divya's folder has 214 files. The browser gets four. "Who has eaten the other 210?" asks Mani. Nobody. Between your folder and the customer there is a kitchen: it cuts, cooks and packs. When you know what happens there, you also know why a page is slow, why an old version hangs around, and how a secret ends up on the internet.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What a Build Does | 5.1 |
| Follow the Imports | 5.2 |
| Throw Away What Nobody Uses | 5.3 |
| Names That Change With the Content | 5.4 |
| Settings Are Public | 5.5 |

### Lab 5.1 — What a Build Does

| Step | From | To |
|---|---|---|
| translate | TypeScript, JSX | JavaScript |
| follow the imports | 214 files | one graph |
| throw away | functions that nobody uses | nothing |
| pack and cut | the graph | a few files |
| shorten | `const totalPrice = …` | `const t=…` |
| name | `main.js` | `main-Bx81kq2.js` |

You start it with two commands. Vite is the usual tool for new projects:

```bash
npm create vite@latest kavi-app -- --template react-ts
cd kavi-app
npm install
npm run dev        # for you: quick, file by file, changes appear at once
npm run build      # for customers: everything in the table, into the folder dist
npm run preview    # look at dist before you put it online
```

> [!mistake]
> "It works with `npm run dev`" is not enough. The build is another program. Look at `npm run preview` before each release.

### Lab 5.2 — Follow the Imports

Every build tool begins with one file and asks: what does it import? And what do those import?

```js
const files = {
  "main.js": ["cart.js", "money.js"],
  "cart.js": ["money.js"],
  "money.js": [],
  "old.js": []                                   // nobody imports it
};

function show(name, depth = 0) {
  console.log("· ".repeat(depth) + name);
  files[name].forEach(child => show(child, depth + 1));
}
show("main.js");
```

`money.js` appears twice in this picture, but it must be loaded only once. And two files that import each other would make this function run forever.

**→ Challenge: Follow the Imports**

And how do many files become one? Each file gets its own function, so that its names stay inside:

```js
const boxes = {
  "money.js"(need, exports) { exports.rupees = n => "₹" + n; },
  "main.js"(need, exports) { exports.text = need("money.js").rupees(60); }
};
const done = {};
function need(name) {
  if (!done[name]) { done[name] = {}; boxes[name](need, done[name]); }
  return done[name];
}
console.log(need("main.js").text);
```

**→ Challenge: Write a Tiny Bundler**

### Lab 5.3 — Throw Away What Nobody Uses

It is called **tree shaking**: shake the tree, and dead leaves fall off. It works only when the tool can see what is used without running the program.

| Code | Can the tool throw away the rest? |
|---|---|
| `import { format } from './date.js'` | yes |
| `import * as date from './date.js'; date.format()` | yes, in most cases |
| `const date = require('./date.js')` | often not |
| `import './setup.js'` | no, it is there for its effect |

```text
npx vite build

dist/index.html                   0.46 kB │ gzip:  0.30 kB
dist/assets/index-Bx81kq2.css     4.21 kB │ gzip:  1.40 kB
dist/assets/index-C9d2kqLm.js   512.08 kB │ gzip: 164.90 kB     ← who is so fat here?
```

Look at this list after each build. `npx vite-bundle-visualizer` draws it as a picture, and the biggest box is often something you use once.

**→ Challenge: What Can Be Thrown Away?**

### Lab 5.4 — Names That Change With the Content

The letters in `index-C9d2kqLm.js` are calculated from the content. Other content, other name. So the browser may keep this file for a year.

```js
function shortHash(text) {
  let h = 7;
  for (const letter of text) h = (h * 31 + letter.codePointAt(0)) % 2 ** 32;
  return h.toString(36);
}
console.log("cart-" + shortHash("add(1)") + ".js");
console.log("cart-" + shortHash("add(1)") + ".js");     // same content, same name
console.log("cart-" + shortHash("add(2)") + ".js");     // one letter changed
```

| File | `Cache-Control` | Because |
|---|---|---|
| `index.html` | `no-cache` (ask each time) | its name never changes |
| `assets/*-hash.*` | `max-age=31536000, immutable` | new content has a new name |

**→ Challenge: Predict: The Old Page After the Update**

### Lab 5.5 — Settings Are Public

```js local
// src/config.js
export const API = import.meta.env.VITE_API_URL ?? '/api';
export const isDev = import.meta.env.DEV;
```

During the build, Vite replaces `import.meta.env.VITE_API_URL` with the text from your `.env` file. The text is then a part of the JavaScript that everybody downloads.

> [!mistake]
> "But nobody knows where to look." Everybody can open the network tab, and robots do it all day. Everything in the browser is public: the code, the settings, the source.

When you need a secret (payment, mail, an AI model), your own small server holds it, and the page asks your server.

**→ Challenge: Spot: The Secret in the Page**

> [!try]
> Open a big website, press F12, and look at the "Network" tab. Which file is the biggest? Does its name have a hash? What does `cache-control` say?

---

## Chapter 6 — Keep the Project Healthy

> [!story]
> Mani comes back after three weeks of holiday, types `npm install`, and nothing works. "I have changed nothing!" That is true. But 14 other people have: the ones who write the packages. Since that day, the project has a rule: no change comes in without passing the door, not from strangers and not from friends.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read a package.json | 6.1 |
| The Little ^ | 6.2 |
| A Guard at the Door | 6.3 |
| Errors From Real Customers | 6.4 |

### Lab 6.1 — Read a package.json

It is the first file to read in every new job. It tells you what this project is, and how you start it.

```json
{
  "name": "kavi-app",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "test": "vitest run",
    "check": "npm run lint && npm run test && npm run build"
  },
  "dependencies": { "react": "^19.3.1", "zustand": "^5.1.1" },
  "devDependencies": { "vite": "^8.4.5", "vitest": "^5.1.2" }
}
```

| Part | Question that it answers |
|---|---|
| `scripts` | how do I start, test and build it? |
| `dependencies` | what does the customer need? |
| `devDependencies` | what do only we need? |
| `package-lock.json` | which exact versions do we all have? |

Before you add a package, ask: could I write it in 20 lines? How many other packages come with it? When was the last update?

### Lab 6.2 — The Little ^

A version has three numbers: `MAJOR.MINOR.PATCH`.

| Number goes up | Promise of the authors |
|---|---|
| `2.4.1` → `2.4.2` | a bug is repaired |
| `2.4.2` → `2.5.0` | something new, your code still works |
| `2.5.0` → `3.0.0` | your code may break, read the notes |

```js
const versions = ["2.10.0", "2.4.1", "2.9.3"];
console.log([...versions].sort());               // as text: 2.10 comes before 2.4
const parts = v => v.split(".").map(Number);
console.log([...versions].sort((a, b) => {
  const [x, y] = [parts(a), parts(b)];
  return x[0] - y[0] || x[1] - y[1] || x[2] - y[2];
}));
```

**→ Challenge: What Does the ^ Allow?**

### Lab 6.3 — A Guard at the Door

Four checks, cheapest first. Together they take a minute, and they never forget.

| Check | Finds | Tool |
|---|---|---|
| format | nothing, but it ends discussions | Prettier, Biome |
| lint | forgotten `await`, wrong hook rules | ESLint, Oxlint |
| types | `price` is sometimes `undefined` | `tsc --noEmit` |
| tests | the total is wrong | Vitest, Playwright |

And this makes GitHub do it for each change:

```yaml
# .github/workflows/check.yml
name: check
on: [push, pull_request]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 24, cache: npm }
      - run: npm ci
      - run: npm run check
```

> [!tip]
> A new project gets this file on its first day. In an old project, begin with one check that is green today, and add the next one each week.

**→ Challenge: Spot: Green Today, Red Tomorrow**

### Lab 6.4 — Errors From Real Customers

Your PC never has the error. The phone of a customer in Salem has it, with an old browser and one bar of network. So the page must tell you.

```js
const reports = [];
const report = (error, more) => reports.push({ message: error.message, ...more });   // really: send it to your server

addEventListener("error", e => report(e.error ?? e, { from: "a script" }));
addEventListener("unhandledrejection", e => report(e.reason, { from: "a promise" }));

setTimeout(() => { JSON.parse("{"); }, 0);
Promise.reject(new Error("offline"));
setTimeout(() => console.log(JSON.stringify(reports, null, 1)), 50);
```

| Send with each report | Never send |
|---|---|
| version of the app, page, browser | passwords, tokens |
| what the customer clicked last | what they typed |

In a real project, a service like Sentry collects them, and counts how many customers have the same error.

**→ Challenge: Predict: Error in Line 1, Column 48213**

> [!try]
> Add the script `check` to one of your projects, and run it. How many problems did it find that you did not know?

---

## Chapter 7 — Tests That Find Real Bugs

> [!story]
> The shop has 140 tests, all green. On Diwali the delivery is free from ₹300, only not for exactly ₹300. Forty angry calls. "But we have a test for it!" says Mani. The test asks for ₹500. It has never stood where the bug lives: at the **border**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What to Test First | 7.1 |
| Test the Borders | 7.2 |
| Play With the Clock | 7.3 |
| Test Like a Customer | 7.4 |
| One Way Through Everything | 7.5 |

### Lab 7.1 — What to Test First

Not everything is worth a test. Multiply two numbers: how bad is it when it breaks, and how easily does it break?

| Part | How bad? | How easily? | Test it? |
|---|---|---|---|
| basket and payment | 5 | 3 | yes, first |
| delivery price | 4 | 4 | yes, every border |
| search filter | 2 | 3 | a few |
| the colour of a button | 1 | 1 | no |
| React itself | 5 | 0 | no, others do that |

**→ Challenge: Predict: The First Test**

### Lab 7.2 — Test the Borders

A good test turns red when the code is wrong. So break the code on purpose and look at your tests.

```js
const right = n => (n >= 300 ? 0 : 15);
const wrong = n => (n > 300 ? 0 : 15);           // one sign is missing

const tests = {
  "far away": fee => fee(500) === 0 && fee(50) === 15,
  "at the border": fee => fee(299) === 15 && fee(300) === 0
};
for (const [name, test] of Object.entries(tests)) {
  console.log(name, "| right code:", test(right) ? "green" : "red", "| wrong code:", test(wrong) ? "green 😱" : "red ✅");
}
```

In a project, the same test looks like this:

```js local
// src/fee.test.js
import { describe, it, expect } from 'vitest';
import { fee } from './fee.js';

describe('delivery', () => {
  it.each([
    [0, 0], [1, 30], [99, 30], [100, 15], [299, 15], [300, 0]
  ])('an order of ₹%i costs ₹%i', (amount, wanted) => {
    expect(fee(amount)).toBe(wanted);
  });
});
```

**→ Challenge: Write the Tests That Catch It**

### Lab 7.3 — Play With the Clock

A test must not wait, and it must give the same answer tonight. So hand in everything that comes from outside.

```js
const greet = now => (now().getHours() < 12 ? "Good morning" : "Good evening");

console.log(greet(() => new Date("2026-04-01T08:00")));   // the test chooses the time
console.log(greet(() => new Date("2026-04-01T19:00")));
console.log(greet(() => new Date()));                     // the real clock
```

| From outside | In the test |
|---|---|
| `Date.now()`, `setTimeout` | `vi.useFakeTimers()`, then `vi.advanceTimersByTime(300)` |
| `Math.random()` | hand in a function that returns 0.5 |
| the network | MSW answers instead of the server |

**→ Challenge: A Search That You Can Test**

### Lab 7.4 — Test Like a Customer

A customer doesn't know class names. Customers see a button called "Add tea". Your test should look for the same thing.

```js local
// src/App.test.jsx
// @vitest-environment jsdom
import { it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from './App.jsx';

it('puts a tea into the basket', async () => {
  const user = userEvent.setup();
  render(<App />);
  await user.click(screen.getByRole('button', { name: 'Add tea' }));
  expect(screen.getByRole('status').textContent).toBe('1 cup in the basket');
});
```

| Find it by | Why |
|---|---|
| `getByRole('button', { name })` | first choice: works only if a screen reader finds it too |
| `getByLabelText('Name')` | for fields in a form |
| `getByText('Thank you')` | for text |
| `getByTestId('x')` | last choice, when nothing else fits |

> [!ivlothaan]
> A test through the eyes of a customer stays green when you rebuild the inside, and turns red when a customer would notice something.

### Lab 7.5 — One Way Through Everything

A few tests use a real browser and the real server. They are slow, so test only the ways that earn money.

```js local
// e2e/order.spec.js
import { test, expect } from '@playwright/test';

test('a customer orders a tea', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Add tea' }).click();
  await page.getByRole('button', { name: 'Place order' }).click();
  await expect(page.getByRole('status')).toHaveText('Thank you!');   // looks again until it is true
});
```

`npx playwright test --ui` shows each step with a picture. When a test fails sometimes, don't repeat it until it is green. Look for what it did not wait for.

**→ Challenge: Spot: The Test That Fails on Mondays**

> [!try]
> Take a function of your own that has tests. Change one `<` to `<=`. Does a test turn red? If not, you know which test is missing.

---

## Chapter 8 — Measure Before You Repair

> [!story]
> "The page is slow," says Kavi. Mani spends two days on making the calculation of the basket twice as fast. The page is still slow. Then Divya measures: the calculation took 3 milliseconds. The picture at the top took 4 **seconds**. Two days of work for a thousandth.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Three Numbers | 8.1 |
| Why Pages Jump | 8.2 |
| Your PC Is Not Their Phone | 8.3 |
| Read a Waterfall | 8.4 |

### Lab 8.1 — Three Numbers

Google calls them **Core Web Vitals**. Each answers a question of your customer.

| Name | The customer asks | Good | Poor |
|---|---|---|---|
| **LCP** (largest contentful paint) | do I see the important thing? | up to 2.5 s | above 4 s |
| **INP** (interaction to next paint) | does it answer when I tap? | up to 200 ms | above 500 ms |
| **CLS** (cumulative layout shift) | does it stand still? | up to 0.1 | above 0.25 |

And which visit counts? Not the average. The **75th percentile**: three of four visits are at least this good.

```js
const seconds = [0.9, 0.9, 1.0, 1.1, 1.0, 4.5, 4.6, 4.4];
const average = seconds.reduce((a, b) => a + b) / seconds.length;
const sorted = [...seconds].sort((a, b) => a - b);
console.log("average:", average.toFixed(1), "s, sounds fine");
console.log("75th percentile:", sorted[Math.ceil(0.75 * sorted.length) - 1], "s, one of four leaves");
```

**→ Challenge: Good, or Only Good for You?**

### Lab 8.2 — Why Pages Jump

Press the button and watch the text below.

```html
<button onclick="document.querySelectorAll('.pic').forEach(p => p.classList.toggle('loaded'))">Pictures arrive</button>
<p>Without a size:</p>
<div class="pic a"></div>
<p>With a size:</p>
<div class="pic b"></div>
<p>⬅ I stand still, my upper friend does not.</p>
<style>
  .pic { width: 160px; background: #cde; }
  .b { height: 60px; }
  .loaded { height: 60px; background: #fa8; }
</style>
```

| Reason | Repair |
|---|---|
| picture without size | `width` and `height` on every `<img>` |
| an advert or a banner comes late | keep the space free with `min-height` |
| the font changes the width of the text | `font-display: optional`, or a similar font meanwhile |
| you push something in at the top | show it over the page, or below |

**→ Challenge: Spot: The Jumping Page**

**→ Challenge: Calculate the Jumping Yourself**

### Lab 8.3 — Your PC Is Not Their Phone

| | Measured by you | Measured by customers |
|---|---|---|
| Tool | Lighthouse, the Performance tab | the library `web-vitals`, Chrome's report |
| Good for | finding the reason | knowing if there is a problem |
| Problem | a fast PC, nobody clicks | shows no reason |

In the Performance tab, set the CPU to "4× slowdown" and the network to "Slow 4G". Then you feel what they feel. And this sends the real numbers to your server:

```js local
// src/vitals.js
import { onLCP, onINP, onCLS } from 'web-vitals';

const send = ({ name, value }) => navigator.sendBeacon('/vitals', JSON.stringify({ name, value, page: location.pathname }));
onLCP(send);
onINP(send);
onCLS(send);
```

### Lab 8.4 — Read a Waterfall

The network tab draws one bar for each file. Two questions are enough:

1. Which bar is **long**? Make it smaller.
2. Which bar **starts late**, and for what does it wait? Let it start earlier.

The second one wins more often. A chain like HTML → JavaScript → data → picture costs four journeys, one after the other.

```js
const sleep = ms => new Promise(r => setTimeout(r, ms));
const clock = async (name, work) => { const t = Date.now(); await work(); console.log(name, Math.round((Date.now() - t) / 50) * 50, "ms"); };

(async () => {
  await clock("one after the other:", async () => { await sleep(100); await sleep(100); await sleep(100); });
  await clock("at the same time:   ", () => Promise.all([sleep(100), sleep(100), sleep(100)]));
})();
```

**→ Challenge: Predict: What Helps Most?**

> [!try]
> Go to [pagespeed.web.dev](https://pagespeed.web.dev) and type the address of your school, your bank or your shop. Which of the three numbers is the worst?

---

## Chapter 9 — Make It Fast

> [!story]
> Now everybody knows what is slow: a picture for a cinema on a small phone, a list with 10,000 old orders, and a chart library that loads for people who only want a tea. "We don't have to make the kitchen faster," says Kavi. "We have to stop cooking what nobody has ordered."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Pictures First | 9.1 |
| Give the Browser a Break | 9.2 |
| Show 20 of 10,000 | 9.3 |
| Load Later | 9.4 |

### Lab 9.1 — Pictures First

On most pages, pictures weigh more than everything else together.

```text
<img src="tea-800.avif"
     srcset="tea-400.avif 400w, tea-800.avif 800w, tea-1600.avif 1600w"
     sizes="(max-width: 600px) 100vw, 400px"
     width="800" height="400" alt="Tea in the rain"
     fetchpriority="high">
```

| Part | It tells the browser |
|---|---|
| `srcset` | these widths exist |
| `sizes` | this wide it will be on the page |
| `width`, `height` | this is its shape, keep the space free |
| `fetchpriority="high"` | this is the big one at the top, hurry |
| `loading="lazy"` | far down, wait until somebody comes near |

AVIF and WebP are much smaller than JPEG and PNG. A service or your build tool can make all versions.

**→ Challenge: Spot: Too Lazy**

**→ Challenge: The Right Picture for This Screen**

### Lab 9.2 — Give the Browser a Break

The browser has one worker for your JavaScript **and** for the clicks. A job of more than 50 ms is a "long task": in this time, nobody answers.

```html
<p>Type into the field, then start one of the jobs and go on typing.</p>
<input placeholder="type here">
<button onclick="hard()">In one piece</button>
<button onclick="pieces()">In small pieces</button>
<b id="out"></b>
<script>
  const busy = ms => { const t = performance.now(); while (performance.now() - t < ms); };
  const out = document.getElementById('out');
  function hard() { busy(2000); out.textContent = ' done, in one piece'; }
  async function pieces() {
    for (let i = 1; i <= 80; i++) {
      busy(25);
      out.textContent = ' ' + Math.round(i / 0.8) + ' %';
      await new Promise(r => setTimeout(r));     // the browser may answer clicks now
    }
  }
</script>
```

| Tool | When |
|---|---|
| a pause between pieces (`scheduler.yield()`) | the job can be cut |
| `startTransition` in React | the page may show the new list a bit later |
| a Web Worker | long calculations: another worker, no access to the page |

**→ Challenge: Let the Customer Click**

### Lab 9.3 — Show 20 of 10,000

The screen shows 12 rows. So put 12 rows on the page, and an empty box that is as high as all 10,000.

```text
scrollTop = 410, rowHeight = 40, height of the box = 200

rows above the box:   410 / 40 = 10.25   →  row 10 is cut, but visible
lower edge:           610 / 40 = 15.25   →  row 15 is cut, but visible
on the page:          rows 10 to 15, and a few more on each side
```

**→ Challenge: Which Rows Are Visible?**

**→ Challenge: Ten Thousand Rows**

> [!mistake]
> With such a list, the search of the browser (`Ctrl` + `F`) finds only the visible rows. Up to a few hundred rows, a normal list is better. Pages with 50 rows each are often the best answer.

### Lab 9.4 — Load Later

```jsx
const later = new Promise(r => setTimeout(() => r({ default: () => <p>📊 The big report</p> }), 1200));
const Report = lazy(() => later);                // really: lazy(() => import('./Report.jsx'))

function App() {
  const [open, setOpen] = useState(false);
  return (
    <div>
      <button onClick={() => setOpen(true)}>Open the report</button>
      {open && <Suspense fallback={<p>Loading the report…</p>}><Report /></Suspense>}
    </div>
  );
}
```

| Load at once | Load later |
|---|---|
| what is on the first screen | other pages |
| what 9 of 10 people need | charts, maps, editors, windows that open on a click |

One file per page is a good start. A hundred tiny files are slow again.

**→ Challenge: Predict: Which Import Waits?**

> [!try]
> Take the page from Lab 8.4 that you have measured. Which **one** change would help most? Do only this one, and measure again.

---

## Chapter 10 — Ready for Real People

> [!story]
> The first real evening. One product has no price, and the whole shop turns white. Lakshmi is blind and presses "Add tea", but the phone stays silent. A bus drives into a tunnel in the middle of an order. And somebody has written a very strange link into a profile. None of that was in the plan. All of it is a normal Tuesday.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Broken Part, Not a White Page | 10.1 |
| The Way Without a Mouse | 10.2 |
| Say It Aloud | 10.3 |
| When the Network Is Gone | 10.4 |
| Text From Strangers | 10.5 |

### Lab 10.1 — One Broken Part, Not a White Page

When a component throws an error while it is drawn, React takes the **whole** page away. An **error boundary** is a wall: only the part behind it disappears.

| An error in | Does the boundary catch it? |
|---|---|
| drawing a component | yes |
| an effect | yes |
| a click handler | no, use `try` / `catch` |
| a promise that nobody waits for | no |

Two walls are a good start: one around each page, and one around each part that may be missing (adverts, comments, charts). The library `react-error-boundary` has a ready one with a "Try again" button.

**→ Challenge: One Broken Part, Not a White Page**

### Lab 10.2 — The Way Without a Mouse

Put the mouse away and use only `Tab`, `Shift` + `Tab`, `Enter`, `Space` and `Escape`.

```html
<style>:focus-visible { outline: 3px solid #0a7d4b; outline-offset: 2px; }</style>
<button onclick="win.showModal()">Change the name</button>
<dialog id="win">
  <form method="dialog">
    <label>Name <input name="name" autofocus></label>
    <button>Save</button> <button value="cancel">Cancel</button>
  </form>
</dialog>
<p>Open the window with Enter. Where is the focus? Press Escape. And now?</p>
```

| Question | Usual mistake |
|---|---|
| Can I reach everything? | a `<div onClick>` instead of a `<button>` |
| Do I see where I am? | `outline: none` |
| Where am I after the window closes? | at the top of the page |

**→ Challenge: Where Is the Focus?**

### Lab 10.3 — Say It Aloud

You see that the basket has changed. A person who listens to the page doesn't, unless you say it.

| Element | How it is read |
|---|---|
| `role="status"` | when the voice has finished its sentence: "Added", "3 orders found" |
| `role="alert"` | at once, it interrupts: "Not saved" |

The element must be on the page **before** the text comes. The voice listens to places that it already knows.

> [!tip]
> Listen to your own page once. Windows has Narrator (`Ctrl` + `Win` + `Enter`), Mac has VoiceOver (`Cmd` + `F5`), Android has TalkBack.

**→ Challenge: Spot: The Message That Nobody Hears**

### Lab 10.4 — When the Network Is Gone

"No answer" has two reasons, and you can't tell them apart: the question got lost, or the **answer** got lost.

```js
const kitchen = [];
let tunnel = true;
async function sendOrder(drink) {
  kitchen.push(drink);                           // the order has arrived
  if (tunnel) { tunnel = false; throw new Error("no answer"); }   // but the answer got lost
  return "ok";
}

(async () => {
  try { await sendOrder("tea"); } catch { await sendOrder("tea"); }   // "just try again"
  console.log("the kitchen makes:", kitchen.join(", "));
})();
```

| Request | Repeat it? |
|---|---|
| `GET` | yes, after a short break, then a longer one |
| `PUT`, `DELETE` | yes, the end is the same |
| `POST` | only with an `Idempotency-Key` |
| any request with the answer 400 to 499 | no, it will be wrong again (429: wait first) |

**→ Challenge: Predict: Which One May You Repeat?**

### Lab 10.5 — Text From Strangers

React writes text safely. There are only a few holes, and you make them yourself:

| Code | Danger |
|---|---|
| `<p>{comment}</p>` | none, it stays text |
| `dangerouslySetInnerHTML` | runs foreign code: clean it with DOMPurify, or don't use it |
| `<a href={link}>` | `javascript:` in the link |
| a token in `localStorage` | every foreign script can read it, a cookie with `HttpOnly` is safer |

```js
for (const text of ["https://kavi.example", "JavaScript:steal()", "kavi.example"]) {
  try {
    console.log(text, "→", new URL(text).protocol);
  } catch {
    console.log(text, "→ not a full address");
  }
}
```

**→ Challenge: A Link From a Stranger**

> [!try]
> Order something in your favourite shop without a mouse, up to the pay button. Where did you get stuck?

---

## Chapter 11 — Project: The Order Desk

> [!story]
> "One screen," says Kavi. "I want to find an order, take a new one on the phone, and send it. With one hand, because the other one holds the tea." This time there is no example above the exercise. You have the plan, and everything you need is in your head already.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Plan Before You Type | 11.1 |
| Build the Three Parts | 11.2 |
| Build It for Real | 11.3 |

### Lab 11.1 — Plan Before You Type

Take five minutes and a sheet of paper for these questions. They save an hour.

| Question | For the order desk |
|---|---|
| What is state? | the search text, the status, the basket, the step of sending |
| What is calculated? | the visible orders, the sums, "is the button off?" |
| Which steps can it be in? | open, sending, failed, done |
| What can go wrong? | nothing found, stock is empty, the answer gets lost, a double click |
| What does somebody hear who can't see it? | the messages |

### Lab 11.2 — Build the Three Parts

One part after the other. First only the good way, then the borders, then the errors.

**→ Challenge: Order Desk 1: Find an Order**

**→ Challenge: Order Desk 2: A New Order by Phone**

**→ Challenge: Order Desk 3: Send the Order**

### Lab 11.3 — Build It for Real

Now make one app from the three parts, on your own PC. Nobody gives you the code. You are finished when you can tick every line:

| Step | It is done when |
|---|---|
| 1. `npm create vite@latest order-desk -- --template react-ts` | the page opens, and the first commit exists |
| 2. Put the three parts together | the types are correct, without `any` |
| 3. The filters live in the address | reload and Back work |
| 4. The orders come from a server | your shop from the backend path, or a JSON file in `public` with TanStack Query |
| 5. 10 tests | they turn red when you break the total, the stock limit or the key |
| 6. One Playwright test | it orders from the search to "Order 1 for Ravi" |
| 7. The check on GitHub | a wrong commit gets a red cross |
| 8. Lighthouse on a slow phone | 90 or more for performance and accessibility |
| 9. Online | GitHub Pages, Netlify or Cloudflare Pages, and the link is in your README |

> [!ivlothaan]
> In an interview, one finished project with tests beats ten that are half done. And you can explain every line, because you have written it.

> [!try]
> Give the link to somebody who has never seen it. Say nothing and watch. Where do they stop? This is your next task.

---

## Chapter 12 — Final Check

> [!story]
> A new café in Madurai looks for a frontend developer. Six tasks, no help, and at the end a question: "Why did you do it this way?" Kavi hands you a tea before you go. "You have already built all of it once," says Kavi. "Today you only have to remember."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Before You Start | 12.1 |
| Logic | 12.2 |
| On the Page | 12.3 |

### Lab 12.1 — Before You Start

No hints and no solutions here. Read the whole task first, and look at the list of tests: it tells you which borders count. Stuck for 20 minutes? Go back to the lab, then come back.

| Task | Look back at |
|---|---|
| undo and redo | Chapter 2 |
| only the newest answer | Chapter 3 |
| the review | Chapter 3, and React Chapter 8 |
| the first visit | Chapters 5 and 9 |
| tabs | Chapter 10 |
| the kitchen list | Chapters 1 and 3 |

### Lab 12.2 — Logic

**→ Challenge: Final: A Store With Undo**

**→ Challenge: Final: Only the Newest Answer**

**→ Challenge: Final: Review This Component**

**→ Challenge: Final: The Weight of the First Visit**

### Lab 12.3 — On the Page

**→ Challenge: Final: Tabs for Everybody**

**→ Challenge: Final: The Kitchen List**

> [!ivlothaan]
> State has an owner. Flows have names. Tests stand at the borders. Speed is measured. And the page is for people, also for those who don't see it, don't have a mouse, or sit in a tunnel. That is frontend at work.

> [!try]
> Explain one of the six solutions aloud, as in an interview: what did you decide, what else was possible, and what would you change if a million people used it?
