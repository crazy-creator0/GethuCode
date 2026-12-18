# React: From Zero to Confident

> **Before you start:** This tutorial assumes you've completed the JavaScript module. Specifically: arrow functions, array `.map()`, destructuring, promises, and `async/await`. If those feel shaky, review JavaScript first — React heavily relies on all of them.

---

## Chapter 1 — What Is React, and Why Does It Exist?

### The Problem React Solves

Before React (2013 and earlier), building interactive UIs meant manually updating the DOM for every tiny state change:

```html
<!-- Old way: manually track and update every element -->
<span id="count">0</span>
<button onclick="
  let n = parseInt(document.getElementById('count').textContent);
  document.getElementById('count').textContent = n + 1;
">Add</button>
```

This works for toy examples. But imagine a shopping cart with 50 items where price, quantity, subtotal, discount, and total all need to update together whenever one thing changes. You'd need to manually wire up every DOM update. One missed update = a bug.

### React's Solution: Declarative UI

React flips the model. Instead of saying *"when X happens, update element Y"*, you say *"given this data, here's what the UI should look like."* React figures out the DOM updates automatically.

```js
// Declarative: describe what the UI should look like for a given count
// React re-renders automatically when count changes
function Counter() {
  const [count, setCount] = useState(0);
  // "The UI is a button showing count. When clicked, count goes up."
  // React handles all DOM updates.
  return <button onClick={() => setCount(count + 1)}>Count: {count}</button>;
}
```

### The Component Mental Model

React UIs are built from **components** — reusable, self-contained UI pieces. Think of them like custom HTML tags you design yourself.

```text
Every website you use is components:

Netflix:            Twitter:
┌─────────────┐    ┌──────────────────┐
│  <Navbar>   │    │ <Sidebar>        │
├─────────────┤    ├──────────────────┤
│ <HeroCard>  │    │ <TweetComposer>  │
│ <HeroCard>  │    │ <Tweet>          │
│ <HeroCard>  │    │ <Tweet>          │
└─────────────┘    └──────────────────┘

The same <Tweet> component is reused hundreds of times.
Each gets different data (props), but the structure is identical.
```

### Why React Won

| Problem | React's Answer |
|---------|----------------|
| Manual DOM updates | React auto-updates when data changes |
| Repeating UI code | Components are reusable |
| Complex state sync | One source of truth in state |
| Slow DOM manipulation | Virtual DOM batches updates efficiently |

> **React is used by:** Facebook, Instagram, Netflix, Airbnb, Atlassian, Twitter/X, Discord, and thousands of other companies. It's the most hired frontend skill in the world.

---

## Chapter 2 — JSX: JavaScript + HTML

React uses **JSX** — a syntax extension that lets you write HTML-like code directly inside JavaScript.

### JSX Is Not Real HTML

JSX looks like HTML but has a few key differences:

```jsx
// HTML:                          // JSX:
<div class="box">                 <div className="box">
  <label for="name">              <label htmlFor="name">
  <img src="x.jpg">               <img src="x.jpg" />
  <!-- comment -->                {/* comment */}
</div>                            </div>
```

Key differences:
- `class` → `className` (because `class` is a JS keyword)
- `for` → `htmlFor` (same reason)
- All tags must be closed: `<img />` not `<img>`
- Comments use `{/* */}` not `<!-- -->`
- JSX must return **one root element** (or use `<>...</>` fragment)

### Dynamic Data in JSX

Use `{ }` curly braces to embed any JavaScript expression:

```jsx
function UserCard() {
  const name = "Sarah Chen";
  const score = 847;
  const isOnline = true;
  const joinDate = new Date("2023-01-15");

  return (
    <div className="card">
      {/* Variables */}
      <h2>{name}</h2>

      {/* Expressions */}
      <p>Score: {score.toLocaleString()}</p>

      {/* Ternary (conditional rendering) */}
      <span className={isOnline ? "dot-green" : "dot-gray"}>
        {isOnline ? "Online" : "Offline"}
      </span>

      {/* Method calls */}
      <small>Joined {joinDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}</small>

      {/* Logical AND (show only if true) */}
      {score > 500 && <span className="badge">⭐ Top Scorer</span>}
    </div>
  );
}
```

> **Rule:** You can put any JavaScript **expression** inside `{ }`. An expression is anything that returns a value. `if/else` statements do NOT work inside JSX — use ternary (`condition ? a : b`) or logical AND (`condition && element`) instead.

### Rendering Lists

```jsx
function ProductList() {
  const products = [
    { id: 1, name: "Laptop", price: 999, inStock: true },
    { id: 2, name: "Mouse", price: 29, inStock: false },
    { id: 3, name: "Keyboard", price: 149, inStock: true },
  ];

  return (
    <ul>
      {products
        .filter(p => p.inStock)           // only in-stock items
        .map(p => (
          <li key={p.id}>                 {/* key is REQUIRED on list items */}
            {p.name} — ${p.price}
          </li>
        ))
      }
    </ul>
  );
}
```

> **The `key` prop is mandatory on list items.** React uses it to track which items changed, added, or removed. Always use a stable unique identifier (like a database ID) — never use the array index as a key for items that can be reordered or deleted.

### Try It — JSX Playground

```js
// Simulating JSX concepts in plain JavaScript
// (Real JSX requires a build step — this shows the same logic)

const products = [
  { id: 1, name: "Laptop", price: 999, inStock: true },
  { id: 2, name: "Mouse", price: 29, inStock: false },
  { id: 3, name: "Keyboard", price: 149, inStock: true },
];

const list = document.getElementById("demo-box");
list.innerHTML = products
  .filter(p => p.inStock)
  .map(p => `<div style="padding:8px;border-bottom:1px solid #eee">
    ${p.name} — $${p.price}
    <span style="color:green;margin-left:8px">✓ In Stock</span>
  </div>`)
  .join("");

console.log("Rendered", products.filter(p => p.inStock).length, "in-stock products");
```

---

## Chapter 3 — Components & Props

### A Component Is Just a Function

```jsx
// A component is a function that:
// 1. Starts with a Capital Letter
// 2. Accepts a "props" object as its argument
// 3. Returns JSX

function Greeting({ name, role = "User" }) {  // destructure props directly
  return (
    <div>
      <h2>Hello, {name}!</h2>
      <p>Role: {role}</p>
    </div>
  );
}

// Using the component (like a custom HTML tag):
function App() {
  return (
    <div>
      <Greeting name="Alice" role="Admin" />
      <Greeting name="Bob" />          {/* role defaults to "User" */}
    </div>
  );
}
```

### Props Are Read-Only — Always

Props flow **one way**: parent → child. A child component must never modify its own props.

```jsx
// ❌ WRONG — never mutate props
function BadButton({ count }) {
  return <button onClick={() => count++}>Click</button>; // mutating prop!
}

// ✅ CORRECT — props are data in, events are data out
function GoodButton({ count, onIncrement }) {
  return <button onClick={onIncrement}>Count: {count}</button>;
}

// Parent owns the state and passes it down
function App() {
  const [count, setCount] = useState(0);
  return <GoodButton count={count} onIncrement={() => setCount(count + 1)} />;
}
```

### The Children Prop

```jsx
// Any JSX placed between opening and closing component tags
// is available as props.children
function Card({ title, children }) {
  return (
    <div className="card">
      <h3>{title}</h3>
      <div className="card-body">{children}</div>
    </div>
  );
}

// Usage:
function App() {
  return (
    <Card title="My Profile">
      <p>Name: Alice</p>
      <p>Role: Developer</p>
      <button>Edit Profile</button>
    </Card>
  );
}
```

---

## Chapter 4 — State (useState Hook)

State is data that, when changed, causes the component to re-render with new output.

### The Rules of useState

```jsx
import { useState } from 'react';

function Counter() {
  // useState returns [currentValue, setterFunction]
  // Initial value goes inside useState()
  const [count, setCount] = useState(0);

  // ✅ CORRECT: call the setter with the new value
  const increment = () => setCount(count + 1);

  // ✅ CORRECT: functional update (use when new value depends on old)
  // This is safer when state updates are batched
  const incrementSafe = () => setCount(prev => prev + 1);

  // ❌ WRONG: never mutate state directly
  const broken = () => { count = count + 1; }; // Does NOT trigger re-render!

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={increment}>+1</button>
      <button onClick={() => setCount(0)}>Reset</button>
    </div>
  );
}
```

### State with Objects and Arrays

```jsx
function UserForm() {
  const [user, setUser] = useState({ name: "", email: "", age: 0 });

  // ✅ CORRECT: spread to create a NEW object, override only the changed field
  const updateField = (field, value) => {
    setUser(prev => ({ ...prev, [field]: value }));
  };

  // ❌ WRONG: directly mutating the object — React won't see the change
  // user.name = "Alice"; setUser(user); // same reference!

  return (
    <form>
      <input
        value={user.name}
        onChange={e => updateField("name", e.target.value)}
        placeholder="Name"
      />
      <input
        value={user.email}
        onChange={e => updateField("email", e.target.value)}
        placeholder="Email"
      />
      <p>Preview: {user.name} ({user.email})</p>
    </form>
  );
}
```

```jsx
function TodoList() {
  const [items, setItems] = useState(["Buy milk", "Learn React"]);

  // ✅ CORRECT: create a NEW array
  const addItem = (text) => setItems(prev => [...prev, text]);
  const removeItem = (idx) => setItems(prev => prev.filter((_, i) => i !== idx));

  // ❌ WRONG: push() mutates the existing array — React won't re-render
  // items.push("New task"); setItems(items); // same reference!

  return (
    <ul>
      {items.map((item, idx) => (
        <li key={idx}>
          {item}
          <button onClick={() => removeItem(idx)}>×</button>
        </li>
      ))}
    </ul>
  );
}
```

> **Golden Rule of State:** Never directly mutate state. Always pass a brand-new value (or object/array) to the setter. React compares references — mutating in place and setting the same reference tells React "nothing changed."

### Try It — State Simulation

```js
// Simulating React's state model in plain JS
// This is exactly what React does under the hood
let state = { count: 0, name: "Guest" };

function setState(newState) {
  state = { ...state, ...newState }; // merge new values
  render(); // re-render with new state
}

function render() {
  const box = document.getElementById("demo-box");
  box.innerHTML = `
    <div style="padding:16px;background:#1a1a2e;border-radius:8px;color:#e7eaf0">
      <h3 style="margin:0 0 8px">Count: ${state.count}</h3>
      <p style="margin:0;color:#8a93a3">Name: ${state.name}</p>
    </div>
  `;
}

document.getElementById("demo-btn").onclick = () => {
  setState({ count: state.count + 1 });
};

document.getElementById("demo-input").oninput = (e) => {
  setState({ name: e.target.value || "Guest" });
};

document.getElementById("demo-title").textContent = "State Simulator";
document.getElementById("demo-text").textContent = "Click button or type in the input above";

render(); // initial render
```

---

## Chapter 5 — The Rules of Hooks

React Hooks (functions starting with `use`) have strict rules. Violating them causes subtle, hard-to-debug bugs.

### Rule 1: Only Call Hooks at the Top Level

```jsx
// ❌ WRONG: Hook inside a condition
function BadComponent({ isLoggedIn }) {
  if (isLoggedIn) {
    const [profile, setProfile] = useState(null); // Error! Conditional hook
  }
  return <div>...</div>;
}

// ✅ CORRECT: All hooks at the top, handle condition in logic
function GoodComponent({ isLoggedIn }) {
  const [profile, setProfile] = useState(null); // Always called

  if (!isLoggedIn) return <p>Please log in</p>;
  return <p>Welcome, {profile?.name}</p>;
}
```

**Why this rule?** React tracks hooks by their call order. If a hook is sometimes called and sometimes not, the order changes between renders and React can't match state to the right hook.

### Rule 2: Only Call Hooks in React Functions

```jsx
// ❌ WRONG: Hook in a plain JavaScript function
function fetchData() {
  const [data, setData] = useState(null); // Error! Not a React component
  return data;
}

// ✅ CORRECT: Hooks live in components or custom hooks (useXxx pattern)
function DataComponent() {
  const [data, setData] = useState(null); // Fine — inside a component
  return <div>{data}</div>;
}
```

---

## Chapter 6 — Side Effects (useEffect Hook)

A "side effect" is anything a component does besides returning JSX — fetching data, setting up timers, subscribing to events, or directly modifying the DOM.

### The Three Patterns of useEffect

```jsx
import { useState, useEffect } from 'react';

function Examples({ userId }) {
  const [data, setData] = useState(null);

  // Pattern 1: No dependency array — runs after EVERY render
  // ⚠️ Almost always wrong — causes performance issues
  useEffect(() => {
    console.log("Ran after every render");
  });

  // Pattern 2: Empty array — runs ONCE on mount (component appears)
  useEffect(() => {
    console.log("Ran once on mount");
    return () => console.log("Cleanup on unmount"); // optional cleanup
  }, []);

  // Pattern 3: With dependencies — runs on mount AND when userId changes
  useEffect(() => {
    fetch(`/api/users/${userId}`)
      .then(r => r.json())
      .then(setData);
  }, [userId]); // Re-runs whenever userId changes

  return <div>{data?.name}</div>;
}
```

### The Cleanup Function

The function returned from `useEffect` runs when:
- The component is **removed** from the page (unmounts)
- The effect is about to **run again** (dependencies changed)

```jsx
function Timer() {
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    // Start the timer
    const interval = setInterval(() => {
      setSeconds(s => s + 1); // functional update — avoids stale closure!
    }, 1000);

    // Cleanup: stop the timer when component unmounts
    // Without this, the interval keeps running after the component is gone
    // → memory leak + errors on unmounted components
    return () => clearInterval(interval);
  }, []);

  return <div>Seconds: {seconds}</div>;
}
```

---

## Chapter 7 — The #1 useEffect Bug: Stale Closures

This is **the most common React bug**, affecting developers at all experience levels. The React team lists it as bug #1 in their documentation.

### What Is a Stale Closure?

When a function "closes over" a variable, it captures the value at the time it was created. If the variable updates later, the function still sees the old value.

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    // This closure captures 'count' as it was on THIS render (0)
    const id = setInterval(() => {
      console.log("Count is:", count); // Always logs 0! Stale closure.
    }, 1000);

    return () => clearInterval(id);
  }, []); // Empty array = this effect never re-runs
  //  ^^^
  //  The problem: 'count' IS a dependency but is missing from the array.
  //  The interval always sees the count from the first render.

  return <button onClick={() => setCount(c => c + 1)}>Count: {count}</button>;
}
```

### Two Correct Fixes

```jsx
// Fix 1: Add count to the dependency array
// React recreates the interval each time count changes — stale closure gone
useEffect(() => {
  const id = setInterval(() => {
    console.log("Count is:", count); // Now sees the latest count
  }, 1000);
  return () => clearInterval(id);
}, [count]); // ← add count here

// Fix 2: Use functional state update (no closure needed)
// setCount(c => c + 1) gives you the LATEST value via callback
// — doesn't rely on the closed-over count at all
useEffect(() => {
  const id = setInterval(() => {
    setCount(c => {
      console.log("Incrementing from:", c); // latest value, always
      return c + 1;
    });
  }, 1000);
  return () => clearInterval(id);
}, []); // Empty array is now correct — no closed-over variables
```

> **Mental model:** Every render creates a fresh "snapshot" of your component — a new version of every variable and function. An effect's closure is frozen at the render it was created. If you use a variable inside an effect but don't list it in the dependencies, you're reading a stale snapshot.

---

## Chapter 8 — Data Fetching Pattern

```jsx
import { useState, useEffect } from 'react';

// The standard data-fetching pattern in React
function UserProfile({ userId }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Reset state when userId changes
    setLoading(true);
    setError(null);

    // Race condition fix: ignore stale responses
    let cancelled = false;

    async function fetchUser() {
      try {
        const response = await fetch(`https://api.github.com/users/${userId}`);
        if (!response.ok) throw new Error(`User not found (${response.status})`);
        const data = await response.json();

        if (!cancelled) {       // Only update state if this effect is still current
          setUser(data);
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
          setLoading(false);
        }
      }
    }

    fetchUser();

    // Cleanup: mark this effect as stale when userId changes
    // If a new effect fires before this response arrives, we ignore the result
    return () => { cancelled = true; };
  }, [userId]);

  if (loading) return <p>Loading...</p>;
  if (error)   return <p className="error">Error: {error}</p>;
  if (!user)   return null;

  return (
    <div className="profile">
      <img src={user.avatar_url} alt={user.name} width="80" />
      <h2>{user.name || user.login}</h2>
      <p>{user.bio}</p>
      <p>📦 {user.public_repos} repos · 👥 {user.followers} followers</p>
    </div>
  );
}
```

### Try It — Fetch Demo

```js
// Fetching real data from a public API
async function loadUser(username) {
  const box = document.getElementById("demo-box");
  box.innerHTML = "⏳ Loading...";

  try {
    const r = await fetch(`https://api.github.com/users/${username}`);
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    const user = await r.json();

    box.innerHTML = `
      <div style="display:flex;gap:12px;align-items:center;padding:12px;background:#141922;border-radius:8px">
        <img src="${user.avatar_url}" width="52" height="52" style="border-radius:50%">
        <div>
          <strong style="color:#e7eaf0">${user.name || user.login}</strong><br>
          <small style="color:#8a93a3">${user.bio || "No bio"}</small><br>
          <small style="color:#5fa8ff">${user.public_repos} repos</small>
        </div>
      </div>
    `;
  } catch (err) {
    box.innerHTML = `<span style="color:#ff6b6b">Error: ${err.message}</span>`;
  }
}

document.getElementById("demo-title").textContent = "GitHub User Lookup";
document.getElementById("demo-btn").textContent = "Load octocat";
document.getElementById("demo-btn").onclick = () => loadUser("octocat");

loadUser("octocat"); // load on start
```

---

## Chapter 9 — Key Reconciliation & the Index Key Bug

React uses the `key` prop to identify each item in a list. When a list changes, React matches old items to new items by key to decide what to update, move, or unmount.

### The Index Key Trap

```jsx
// ❌ WRONG: Using array index as key
function BadList({ items }) {
  return (
    <ul>
      {items.map((item, index) => (
        <li key={index}>             {/* key = position */}
          <input defaultValue={item.label} />
        </li>
      ))}
    </ul>
  );
}
// If you remove item at index 1:
// - Item at index 2 becomes index 1
// - React reuses the DOM node at position 1 (now showing item 2's data)
// - But the <input> still has the old typed-in value (defaultValue only sets on mount)
// Result: input values jump to wrong rows

// ✅ CORRECT: Use a stable, unique identifier
function GoodList({ items }) {
  return (
    <ul>
      {items.map((item) => (
        <li key={item.id}>           {/* key = item's actual identity */}
          <input defaultValue={item.label} />
        </li>
      ))}
    </ul>
  );
}
```

> **Use index as key ONLY when:** The list never reorders, never filters, and items are never added in the middle. For any dynamic list, always use a real ID.

---

## Chapter 10 — Infinite Re-render Loop (Common Mistake)

```jsx
// ❌ WRONG: Creates an infinite loop
function BrokenWidget({ data }) {
  const [processed, setProcessed] = useState(null);

  // config is a new object on EVERY render
  const config = { sortBy: "name" }; // ← recreated fresh each time

  useEffect(() => {
    setProcessed(process(data, config));
  }, [config]); // config changes every render → effect re-runs → setProcessed → re-render → repeat

  return <div>{processed}</div>;
}

// ✅ FIX 1: Move static config outside the component
const CONFIG = { sortBy: "name" }; // Created once, same reference forever

function FixedWidget({ data }) {
  const [processed, setProcessed] = useState(null);

  useEffect(() => {
    setProcessed(process(data, CONFIG));
  }, [data]); // Only re-run when data changes — correct!

  return <div>{processed}</div>;
}

// ✅ FIX 2: Memoize with useMemo if config depends on props
import { useMemo } from 'react';

function FixedWidget2({ data, sortField }) {
  const [processed, setProcessed] = useState(null);
  const config = useMemo(() => ({ sortBy: sortField }), [sortField]);
  // config object is only recreated when sortField changes

  useEffect(() => {
    setProcessed(process(data, config));
  }, [data, config]);

  return <div>{processed}</div>;
}
```

---

## Chapter 11 — Mini Project: Task Manager

Let's combine everything: components, props, state, and effects.

```js
// Task Manager — Vanilla JS version (same mental model as React)
// State = the source of truth. Render = DOM reflects state. Events = update state.

var STATE = {
  tasks: [
    { id: 1, text: "Learn React components", done: true },
    { id: 2, text: "Understand useState", done: true },
    { id: 3, text: "Master useEffect", done: false },
  ],
  nextId: 4
};

function addTask(text) {
  STATE.tasks = [...STATE.tasks, { id: STATE.nextId++, text, done: false }];
  render();
}

function toggleTask(id) {
  STATE.tasks = STATE.tasks.map(t =>
    t.id === id ? { ...t, done: !t.done } : t // new object — same as React immutability rule
  );
  render();
}

function deleteTask(id) {
  STATE.tasks = STATE.tasks.filter(t => t.id !== id);
  render();
}

function render() {
  var list = document.getElementById("demo-box");
  var done = STATE.tasks.filter(t => t.done).length;

  list.innerHTML = `
    <div style="font-family:system-ui;padding:16px;background:#141922;border-radius:8px;max-width:360px">
      <h3 style="margin:0 0 4px;color:#e7eaf0">Task Manager</h3>
      <small style="color:#8a93a3">${done}/${STATE.tasks.length} complete</small>
      <div style="height:4px;background:#1e2530;border-radius:2px;margin:8px 0">
        <div style="height:4px;background:#35d999;border-radius:2px;width:${STATE.tasks.length ? (done/STATE.tasks.length*100) : 0}%;transition:width 0.3s"></div>
      </div>
      <ul style="list-style:none;padding:0;margin:8px 0">
        ${STATE.tasks.map(t => `
          <li style="display:flex;align-items:center;gap:8px;padding:8px;background:${t.done?'#0d1a0d':'#1e2530'};border-radius:6px;margin-bottom:4px;cursor:pointer"
              onclick="toggleTask(${t.id})">
            <span style="font-size:16px">${t.done ? "✅" : "⬜"}</span>
            <span style="flex:1;color:${t.done?'#6a9a6a':'#e7eaf0'};text-decoration:${t.done?'line-through':'none'};font-size:14px">${t.text}</span>
            <span onclick="event.stopPropagation();deleteTask(${t.id})" style="color:#ff6b6b;cursor:pointer;padding:2px 6px;border-radius:4px;font-size:12px">✕</span>
          </li>
        `).join("")}
      </ul>
    </div>
  `;
}

document.getElementById("demo-title").textContent = "Task Manager";
document.getElementById("demo-text").textContent = "Click tasks to toggle. Click ✕ to delete.";
document.getElementById("demo-btn").textContent = "Add Task";
document.getElementById("demo-btn").onclick = () => {
  var input = document.getElementById("demo-input");
  if (input.value.trim()) {
    addTask(input.value.trim());
    input.value = "";
  }
};
document.getElementById("demo-input").placeholder = "New task name...";
document.getElementById("demo-input").onkeydown = e => {
  if (e.key === "Enter") document.getElementById("demo-btn").click();
};

render();
```

### Why This Architecture Mirrors React

| This Code | React Equivalent |
|-----------|-----------------|
| `STATE.tasks` | `useState(tasks)` |
| `STATE.tasks = [...]` | `setTasks([...])` |
| `render()` called after every update | React auto-calls render on state change |
| New array/object on every update | Immutability rule — same concept |
| `addTask`, `toggleTask`, `deleteTask` | Event handler functions in a component |

---

---

## Chapter 12 — useRef (DOM Access + Mutable Values)

`useRef` does two completely different things, and both are critical.

### 1. DOM References

```js
// Access a DOM element directly — like getElementById but the React way
import { useRef } from 'react';

function SearchBar() {
  const inputRef = useRef(null); // starts as null, React fills it on mount

  function focusInput() {
    inputRef.current.focus(); // direct DOM access — no querySelector needed
  }

  function clearInput() {
    inputRef.current.value = "";
    inputRef.current.focus();
  }

  return (
    <div>
      <input ref={inputRef} placeholder="Search..." />
      <button onClick={focusInput}>Focus</button>
      <button onClick={clearInput}>Clear</button>
    </div>
  );
}

// Common DOM ref uses:
// - Auto-focus an input on mount
// - Reading scroll position
// - Controlling video play/pause
// - Measuring element dimensions
```

### 2. Mutable Values (Without Re-render)

```js
// useRef stores a value that DOESN'T trigger a re-render when changed
// This is the key difference from useState

function Timer() {
  const [seconds, setSeconds] = useState(0);
  const intervalRef = useRef(null); // store the interval ID

  function start() {
    // Store interval ID in ref — changing it won't re-render
    intervalRef.current = setInterval(() => {
      setSeconds(s => s + 1);
    }, 1000);
  }

  function stop() {
    clearInterval(intervalRef.current); // always have access to latest ID
  }

  // If we used useState for the interval ID:
  // setIntervalId(id) would cause a re-render, potentially clearing the interval!
  // useRef avoids this — it's a stable container across renders.

  return (
    <div>
      <p>{seconds}s</p>
      <button onClick={start}>Start</button>
      <button onClick={stop}>Stop</button>
    </div>
  );
}
```

### The Mental Model

```
useState                    useRef
──────────────────────────────────────────────────────
Stores value                Stores value
Changing it CAUSES re-render  Changing it does NOT re-render
Read: state                 Read: ref.current
Write: setState()           Write: ref.current = newValue
Use for: UI-driving data    Use for: timers, DOM nodes, previous values
```

### Previous Value Pattern (Interview Favourite)

```js
// Track what the previous value of a prop or state was
function PriceDisplay({ price }) {
  const prevPriceRef = useRef(price);

  useEffect(() => {
    prevPriceRef.current = price; // update after render
  });

  const prevPrice = prevPriceRef.current;
  const increased = price > prevPrice;
  const decreased = price < prevPrice;

  return (
    <div>
      <span style={{ color: increased ? 'green' : decreased ? 'red' : 'white' }}>
        £{price.toFixed(2)}
        {increased && ' ▲'}
        {decreased && ' ▼'}
      </span>
      {prevPrice !== price && <span>  (was £{prevPrice.toFixed(2)})</span>}
    </div>
  );
}
```

---

## Chapter 13 — useContext (Global State Without Prop Drilling)

### The Prop Drilling Problem

```js
// Without context: passing props through every level
function App() {
  const [user, setUser] = useState({ name: "Alice", role: "admin" });
  return <Layout user={user} />; // pass to Layout
}
function Layout({ user }) {
  return <Sidebar user={user} />; // Layout doesn't use it — just passes it
}
function Sidebar({ user }) {
  return <UserCard user={user} />; // Sidebar doesn't use it either
}
function UserCard({ user }) {
  return <p>Welcome, {user.name}</p>; // finally uses it, 4 levels deep
}
// If you add a new thing App needs to share, you update EVERY level. Nightmare.
```

### Context: The Solution

```js
import { createContext, useContext, useState } from 'react';

// 1. Create the context (think of it as a broadcast channel)
const UserContext = createContext(null);

// 2. Provide it at the top (everything inside can read it)
function App() {
  const [user, setUser] = useState({ name: "Alice", role: "admin" });

  return (
    <UserContext.Provider value={{ user, setUser }}>
      <Layout />  {/* no props needed! */}
    </UserContext.Provider>
  );
}

// 3. Consume it anywhere — no prop drilling
function Layout()  { return <Sidebar />; }     // clean — no user prop
function Sidebar() { return <UserCard />; }    // clean — no user prop

function UserCard() {
  const { user, setUser } = useContext(UserContext); // reads directly!
  return (
    <div>
      <p>Welcome, {user.name} ({user.role})</p>
      <button onClick={() => setUser({ ...user, name: "Bob" })}>
        Change Name
      </button>
    </div>
  );
}
```

### Real Pattern: Theme Context

```js
// A complete, production-style theme system
const ThemeContext = createContext({ theme: "dark", toggleTheme: () => {} });

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(() => {
    // Read from localStorage on first render
    return localStorage.getItem("theme") || "dark";
  });

  const toggleTheme = () => {
    setTheme(t => {
      const next = t === "dark" ? "light" : "dark";
      localStorage.setItem("theme", next);
      return next;
    });
  };

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme }}>
      <div data-theme={theme}>{children}</div>
    </ThemeContext.Provider>
  );
}

// Custom hook for clean usage (see Chapter 15 for custom hooks)
export function useTheme() {
  return useContext(ThemeContext);
}

// Usage in any component:
function Header() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header>
      <span>Mode: {theme}</span>
      <button onClick={toggleTheme}>Toggle</button>
    </header>
  );
}
```

### When NOT to Use Context

```
✅ Use context for: theme, auth user, language/locale, shopping cart
❌ Don't use context for: data that's only needed by close neighbors
   (just pass props — context has overhead and makes components harder to reuse)
❌ Don't use context for: server data (use React Query instead — Chapter 20)
```

---

## Chapter 14 — useMemo & useCallback (Performance)

React re-renders a component every time its state or props change. Usually this is fast. But sometimes you have expensive calculations or child components that re-render unnecessarily. `useMemo` and `useCallback` let you cache results to prevent wasted work.

### useMemo — Cache an Expensive Calculation

```js
import { useMemo, useState } from 'react';

// Without useMemo:
function ProductList({ products, filterText }) {
  // This runs on EVERY re-render, even if products and filterText haven't changed
  const filtered = products
    .filter(p => p.name.toLowerCase().includes(filterText.toLowerCase()))
    .sort((a, b) => a.price - b.price);
  // If this component re-renders because a parent changed something unrelated,
  // you're doing all this filtering + sorting for nothing.

  return filtered.map(p => <Product key={p.id} product={p} />);
}

// With useMemo:
function ProductList({ products, filterText }) {
  // Only recalculates when products or filterText actually change
  const filtered = useMemo(() => {
    return products
      .filter(p => p.name.toLowerCase().includes(filterText.toLowerCase()))
      .sort((a, b) => a.price - b.price);
  }, [products, filterText]); // dependency array — same as useEffect

  return filtered.map(p => <Product key={p.id} product={p} />);
}
```

### useCallback — Cache a Function Reference

```js
// Without useCallback:
function Parent() {
  const [count, setCount] = useState(0);

  // This creates a NEW function object on every render
  const handleClick = () => { console.log("clicked"); };

  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>Re-render parent</button>
      <MemoizedChild onClick={handleClick} /> {/* Gets new function every render! */}
    </>
  );
}

// The child re-renders even if nothing about it changed,
// because the onClick function reference is different each time.

// With useCallback:
function Parent() {
  const [count, setCount] = useState(0);

  // Same function reference across renders (unless deps change)
  const handleClick = useCallback(() => {
    console.log("clicked");
  }, []); // empty deps = never recreated

  return (
    <>
      <button onClick={() => setCount(c => c + 1)}>Re-render parent</button>
      <MemoizedChild onClick={handleClick} /> {/* Stable reference — no re-render */}
    </>
  );
}

// Pair useCallback with React.memo to complete the optimization:
const MemoizedChild = React.memo(function Child({ onClick }) {
  console.log("Child rendered"); // only renders when onClick actually changes
  return <button onClick={onClick}>Click me</button>;
});
```

### The Golden Rule

```
Don't optimize prematurely. Add useMemo/useCallback when:
1. You can measure a real performance problem (use React DevTools Profiler)
2. The calculation is genuinely expensive (sorting 10,000 items)
3. A child component is re-rendering unnecessarily and it matters

For most components: don't bother. Plain functions and values are fast enough.
```

---

## Chapter 15 — Custom Hooks (The React Way of Thinking)

Custom hooks are the most powerful React pattern. They let you extract stateful logic into reusable functions — the same way you'd extract repetitive code into a regular function.

**Rule:** A custom hook is any function that starts with `use` and calls other hooks inside.

### Why Custom Hooks?

```js
// WITHOUT custom hook — same logic duplicated in 3 components:
function UserProfile() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetch("/api/user/1")
      .then(r => r.json())
      .then(data => { setUser(data); setLoading(false); })
      .catch(err => { setError(err); setLoading(false); });
  }, []);

  if (loading) return <p>Loading...</p>;
  if (error)   return <p>Error: {error.message}</p>;
  return <p>{user.name}</p>;
}

// Same pattern copy-pasted in ProductDetail, OrderHistory, etc.
```

### Extract Into a Custom Hook

```js
// WITH custom hook — write once, use everywhere
function useFetch(url) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    let cancelled = false; // prevent state updates on unmounted component

    setLoading(true);
    setError(null);

    fetch(url)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then(data => {
        if (!cancelled) { setData(data); setLoading(false); }
      })
      .catch(err => {
        if (!cancelled) { setError(err); setLoading(false); }
      });

    return () => { cancelled = true; }; // cleanup: cancel on unmount
  }, [url]);

  return { data, loading, error };
}

// Now every component gets the full pattern in one line:
function UserProfile() {
  const { data: user, loading, error } = useFetch("/api/user/1");
  if (loading) return <p>Loading...</p>;
  if (error)   return <p>Error: {error.message}</p>;
  return <p>{user.name}</p>;
}

function ProductDetail({ id }) {
  const { data: product, loading } = useFetch(`/api/products/${id}`);
  if (loading) return <Skeleton />;
  return <h1>{product.name}</h1>;
}
```

### More Essential Custom Hooks

```js
// useLocalStorage — persists state across page reloads
function useLocalStorage(key, initialValue) {
  const [value, setValue] = useState(() => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch { return initialValue; }
  });

  const setStoredValue = (newValue) => {
    setValue(newValue);
    localStorage.setItem(key, JSON.stringify(newValue));
  };

  return [value, setStoredValue];
}

// useDebounce — debounce any value (not just functions)
function useDebounce(value, delay) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedValue(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}

// useWindowSize — track window dimensions
function useWindowSize() {
  const [size, setSize] = useState({ width: window.innerWidth, height: window.innerHeight });

  useEffect(() => {
    const handler = () => setSize({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener("resize", handler);
    return () => window.removeEventListener("resize", handler); // cleanup!
  }, []);

  return size;
}

// Usage:
function SearchPage() {
  const [query, setQuery] = useLocalStorage("last-search", "");
  const debouncedQuery    = useDebounce(query, 300);
  const { width }         = useWindowSize();

  const { data } = useFetch(debouncedQuery ? `/api/search?q=${debouncedQuery}` : null);

  return (
    <div>
      <input value={query} onChange={e => setQuery(e.target.value)} />
      <p>Window: {width}px</p>
      {data?.results.map(r => <Result key={r.id} item={r} />)}
    </div>
  );
}
```

---

## Chapter 16 — useReducer (Complex State Management)

`useReducer` is `useState` for complex state. Instead of calling multiple setters, you dispatch actions — just like Redux, but built into React with no extra library.

### When to Use useReducer

```
useState   → single value, simple transitions (on/off, number++, string change)
useReducer → multiple related values that change together, or state with many different actions
```

### The Pattern

```js
import { useReducer } from 'react';

// 1. Define the initial state
const initialState = {
  items: [],
  total: 0,
  discount: 0,
  loading: false,
};

// 2. Define the reducer — pure function: (state, action) → newState
function cartReducer(state, action) {
  switch (action.type) {
    case "ADD_ITEM": {
      const items = [...state.items, action.payload];
      return { ...state, items, total: items.reduce((s, i) => s + i.price * i.qty, 0) };
    }
    case "REMOVE_ITEM": {
      const items = state.items.filter(i => i.id !== action.payload);
      return { ...state, items, total: items.reduce((s, i) => s + i.price * i.qty, 0) };
    }
    case "APPLY_DISCOUNT":
      return { ...state, discount: action.payload };
    case "SET_LOADING":
      return { ...state, loading: action.payload };
    case "CLEAR_CART":
      return initialState;
    default:
      throw new Error(`Unknown action: ${action.type}`);
  }
}

// 3. Use it in a component
function ShoppingCart() {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = (product) => dispatch({ type: "ADD_ITEM", payload: product });
  const removeItem = (id)   => dispatch({ type: "REMOVE_ITEM", payload: id });
  const applyCode = (pct)   => dispatch({ type: "APPLY_DISCOUNT", payload: pct });
  const clearCart = ()      => dispatch({ type: "CLEAR_CART" });

  const finalTotal = state.total * (1 - state.discount / 100);

  return (
    <div>
      {state.items.map(item => (
        <div key={item.id}>
          {item.name} × {item.qty} = £{(item.price * item.qty).toFixed(2)}
          <button onClick={() => removeItem(item.id)}>Remove</button>
        </div>
      ))}
      <p>Total: £{finalTotal.toFixed(2)}</p>
      <button onClick={() => applyCode(10)}>Apply 10% Discount</button>
      <button onClick={clearCart}>Clear Cart</button>
    </div>
  );
}
```

---

## Chapter 17 — React Router v6 (Client-Side Routing)

Every real application has multiple pages. React Router lets you change what's displayed based on the URL — without any page reload. This is called client-side routing.

### Installation & Setup

```js
// npm install react-router-dom
// Then wrap your app:
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';

function App() {
  return (
    <BrowserRouter>
      <Nav />
      <Routes>
        <Route path="/"            element={<Home />} />
        <Route path="/products"    element={<ProductList />} />
        <Route path="/products/:id" element={<ProductDetail />} /> {/* dynamic segment */}
        <Route path="/about"       element={<About />} />
        <Route path="*"            element={<NotFound />} />  {/* catch-all 404 */}
      </Routes>
    </BrowserRouter>
  );
}
```

### Navigation

```js
// Link — renders an <a> without full page reload
function Nav() {
  return (
    <nav>
      <Link to="/">Home</Link>
      <Link to="/products">Products</Link>
      <Link to="/about">About</Link>
    </nav>
  );
}

// NavLink — like Link but adds active class automatically
import { NavLink } from 'react-router-dom';
function Nav() {
  return (
    <nav>
      <NavLink to="/" className={({ isActive }) => isActive ? "nav-active" : ""}>
        Home
      </NavLink>
    </nav>
  );
}

// Programmatic navigation — redirect after form submit, login, etc.
function LoginForm() {
  const navigate = useNavigate();

  async function handleSubmit(e) {
    e.preventDefault();
    const success = await loginUser(formData);
    if (success) navigate("/dashboard");     // redirect on success
    else         navigate("/login?error=1"); // redirect with query param
  }
}
```

### Dynamic Routes (Products, Blog Posts, Profiles)

```js
// URL: /products/42 → id param = "42"
function ProductDetail() {
  const { id } = useParams();  // read :id from URL
  const { data: product, loading } = useFetch(`/api/products/${id}`);

  if (loading) return <p>Loading product {id}...</p>;

  return (
    <article>
      <h1>{product.name}</h1>
      <p>£{product.price}</p>
    </article>
  );
}
```

### Nested Routes (Layouts)

```js
// Dashboard with shared sidebar — nested routes share the layout
function App() {
  return (
    <Routes>
      <Route path="/dashboard" element={<DashboardLayout />}>
        <Route index          element={<DashboardHome />} />    {/* /dashboard */}
        <Route path="profile" element={<Profile />} />          {/* /dashboard/profile */}
        <Route path="settings" element={<Settings />} />        {/* /dashboard/settings */}
      </Route>
    </Routes>
  );
}

function DashboardLayout() {
  return (
    <div className="dashboard">
      <Sidebar />
      <main>
        <Outlet /> {/* child route renders here */}
      </main>
    </div>
  );
}
```

---

## Chapter 18 — Error Boundaries & React.lazy (Production Resilience)

### Error Boundaries

When a component throws an error during rendering, React's default is to unmount your entire app. An Error Boundary catches the error and shows a fallback instead — like a `try/catch` for the component tree.

```js
// Error Boundaries must be CLASS components (React's only class-required feature)
import { Component } from 'react';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so next render shows fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    // Log error to your monitoring service (Sentry, Datadog, etc.)
    console.error("Component crashed:", error, info.componentStack);
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback || (
        <div style={{ padding: 20, color: "salmon" }}>
          <h2>Something went wrong.</h2>
          <button onClick={() => this.setState({ hasError: false })}>Try Again</button>
        </div>
      );
    }
    return this.props.children;
  }
}

// Usage — wrap any subtree you want to protect
function App() {
  return (
    <div>
      <ErrorBoundary fallback={<p>Header failed to load</p>}>
        <Header />
      </ErrorBoundary>

      <ErrorBoundary fallback={<p>Products unavailable — try refreshing</p>}>
        <ProductList />
      </ErrorBoundary>
    </div>
  );
}
```

### React.lazy + Suspense (Code Splitting)

Your entire app doesn't have to download on first load. `React.lazy` lets you split your bundle — routes/components only load when the user actually navigates to them.

```js
import { lazy, Suspense } from 'react';

// Without code splitting: all pages downloaded upfront (slow initial load)
// With lazy: AdminDashboard only downloads when user visits /admin
const AdminDashboard = lazy(() => import('./AdminDashboard'));
const Analytics      = lazy(() => import('./Analytics'));
const UserSettings   = lazy(() => import('./UserSettings'));

function App() {
  return (
    <BrowserRouter>
      {/* Suspense shows fallback while the lazy component loads */}
      <Suspense fallback={<div className="page-loading">Loading...</div>}>
        <Routes>
          <Route path="/admin"    element={<AdminDashboard />} />
          <Route path="/analytics" element={<Analytics />} />
          <Route path="/settings" element={<UserSettings />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

// Real impact:
// Before: user downloads 800KB of JS to see the homepage
// After:  user downloads 150KB for homepage; admin JS loads only if they visit /admin
```

---

## Chapter 18B — React Query / TanStack Query (Server State)

Earlier in this course, we built a custom `useFetch` hook. While great for learning, production apps almost never do data fetching manually. They use **TanStack Query** (formerly React Query) because it handles caching, background updates, and race conditions automatically.

### The Problem with Manual Fetching
- If you leave the tab and come back, the data might be stale.
- If two components need the same user data, you either fetch it twice or prop-drill it.
- Pagination and infinite scrolling require complex local state.

### The React Query Solution

```js
// 1. Setup the provider at the top of your app
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
const queryClient = new QueryClient();

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Main />
    </QueryClientProvider>
  );
}

// 2. Fetch data anywhere with useQuery
import { useQuery } from '@tanstack/react-query';

function UserProfile({ userId }) {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['user', userId], // The cache key!
    queryFn: () => fetch(`/api/users/${userId}`).then(res => res.json())
  });

  if (isLoading) return <p>Loading...</p>;
  if (isError) return <p>Error loading user.</p>;

  return <h1>{data.name}</h1>;
}
```

> **The Magic:** If you use `<UserProfile userId={1} />` in five different places on the screen, React Query will only make **ONE** network request. It shares the cached result with all of them!

---

## Chapter 18C — Zustand (Global Client State)

When `useContext` isn't enough (because it causes too many re-renders) or you need state shared across completely unrelated parts of your app, you need a Global State Manager. 

Redux is the old standard, but **Zustand** is the modern favorite: it's tiny, requires zero boilerplate, and doesn't need context providers.

### Creating a Store

```js
import { create } from 'zustand';

// Create a hook containing your state and actions
const useBearStore = create((set) => ({
  bears: 0,
  increasePopulation: () => set((state) => ({ bears: state.bears + 1 })),
  removeAllBears: () => set({ bears: 0 }),
}));
```

### Using the Store

```js
// Component 1: Reads state
function BearCounter() {
  // Only re-renders when `bears` changes!
  const bears = useBearStore((state) => state.bears);
  return <h1>{bears} around here ...</h1>;
}

// Component 2: Updates state (completely unrelated in the component tree)
function Controls() {
  const increasePopulation = useBearStore((state) => state.increasePopulation);
  return <button onClick={increasePopulation}>Add Bear</button>;
}
```

---

## Chapter 18D — Portals (Breaking Out of the DOM Tree)

Sometimes you want a component to logically be a child of another component (sharing its state and context), but visually, it needs to render at the very top of the DOM (like a modal, tooltip, or dropdown menu).

If you put a modal inside a deeply nested `<div>` with `overflow: hidden`, the modal will get cut off. **Portals** solve this.

### Creating a Portal

```js
import { createPortal } from 'react-dom';

function Modal({ isOpen, onClose, children }) {
  if (!isOpen) return null;

  // Render this JSX into document.body, NOT where the component is declared
  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <button onClick={onClose}>Close</button>
        {children}
      </div>
    </div>,
    document.body // The target DOM node
  );
}

// Usage:
function App() {
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <div className="deeply-nested-container" style={{ overflow: 'hidden' }}>
      <button onClick={() => setModalOpen(true)}>Open Settings</button>
      
      {/* Logically here (accesses App state), physically in <body> */}
      <Modal isOpen={modalOpen} onClose={() => setModalOpen(false)}>
        <h2>Settings</h2>
      </Modal>
    </div>
  );
}
```

---

## Chapter 18E — Forms Deep Dive (Controlled vs Uncontrolled)

### 1. Controlled Inputs (The React Way)

React is the "single source of truth". Every keystroke updates React state, and the input value is strictly bound to that state.

```js
function ControlledForm() {
  const [email, setEmail] = useState("");

  return (
    <form>
      <input 
        value={email} // Driven by React
        onChange={e => setEmail(e.target.value)} // Updates React
      />
      <p>You typed: {email}</p>
    </form>
  );
}
// Pros: Easy validation, instant UI feedback.
// Cons: Re-renders on every keystroke. Bad for huge forms.
```

### 2. Uncontrolled Inputs (The Browser Way)

The DOM handles the state. You use a `ref` to pull the value out only when you need it (like on submit).

```js
function UncontrolledForm() {
  const emailRef = useRef(null);

  function handleSubmit(e) {
    e.preventDefault();
    console.log("Submitted:", emailRef.current.value); // Pull value on demand
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* defaultValue replaces value for uncontrolled inputs */}
      <input ref={emailRef} defaultValue="user@example.com" />
      <button type="submit">Send</button>
    </form>
  );
}
// Pros: Maximum performance (no re-renders).
// Cons: Harder to do instant validation (e.g. "Password too short" while typing).
```

> **Pro Tip:** For professional, complex forms with validation, the industry standard is the library **React Hook Form**. It uses uncontrolled inputs under the hood for performance, but gives you an easy API for validation.

---

## Chapter 18F — Testing Basics (React Testing Library)

Senior developers write tests. **React Testing Library (RTL)** is the standard. It encourages you to test your components exactly how a user interacts with them (finding buttons by text, not by class names).

```js
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Counter from './Counter';

test('Counter increments when button is clicked', async () => {
  // 1. Arrange: Render the component
  render(<Counter />);

  // 2. Assert initial state
  // "getByText" acts like a user scanning the screen for text
  const countDisplay = screen.getByText('Count: 0');
  expect(countDisplay).toBeInTheDocument();

  // 3. Act: Simulate user behavior
  const button = screen.getByRole('button', { name: 'Increment' });
  await userEvent.click(button);

  // 4. Assert updated state
  expect(screen.getByText('Count: 1')).toBeInTheDocument();
});
```

---

## Chapter 18G — Build Tools & Bundlers (Vite / Webpack)

When you write modern React, you use JSX, TypeScript, and modern ES6+ features. Browsers don't natively understand JSX or TypeScript. They need raw HTML, CSS, and JS. This is where **Build Tools** and **Bundlers** come in.

### Why do we need them?
1. **Transpilation:** Converting JSX/TypeScript into plain JavaScript.
2. **Bundling:** Combining hundreds of separate JS files and NPM packages into one or two optimized files (bundles) so the browser doesn't make 500 HTTP requests.
3. **Minification:** Stripping out whitespace, comments, and long variable names to make the file sizes as small as possible.
4. **Dev Server:** Providing Fast Refresh/Hot Module Replacement (HMR) so when you save a file, the browser updates instantly without a full page reload.

### The Standard Tool: Vite
For years, **Webpack** (often hidden inside Create React App) was the standard. Today, the industry standard is **Vite**. Vite leverages native ES modules in the browser during development, making server start and HMR practically instantaneous, regardless of app size.

---

## Chapter 18H — Web Performance & Core Web Vitals

A professional frontend developer doesn't just make apps work; they make them fast. Google measures page experience using **Core Web Vitals**. If you fail these, your SEO ranking drops, and users bounce.

### 1. Largest Contentful Paint (LCP)
*What it measures:* How quickly does the main content load? (Should be under 2.5s).
*How to fix it:* Optimize your hero images, use a CDN, and reduce server response times.

### 2. First Input Delay (FID) / Interaction to Next Paint (INP)
*What it measures:* When a user clicks a button, how long does the browser take to respond?
*How to fix it:* Don't block the main thread. Break up long JavaScript tasks. React 18's concurrent features (like `startTransition`) help immensely here.

### 3. Cumulative Layout Shift (CLS)
*What it measures:* Does the page jump around as it loads?
*How to fix it:* Always give your images explicit `width` and `height` attributes (or CSS aspect ratios) so the browser reserves the space before the image downloads.

### Performance Patterns in React:
- **Lazy Loading:** Using `React.lazy()` and `Suspense` so users only download the code for a route when they navigate to it.
- **Memoization:** Using `React.memo`, `useMemo`, and `useCallback` to prevent expensive components from re-rendering unnecessarily.

---

## Chapter 19 — What You've Mastered

You now know React at a **professional, production level**. You understand:

- ✅ **Why React exists** — declarative UI vs manual DOM updates
- ✅ **JSX** — HTML-like syntax with `{ }` for expressions
- ✅ **Components & Props** — reusable functions, read-only data flow
- ✅ **useState** — state that triggers re-renders
- ✅ **Immutability rule** — never mutate state directly
- ✅ **Rules of Hooks** — top-level only, React functions only
- ✅ **useEffect** — side effects, cleanup, dependency arrays
- ✅ **Stale closures** — the #1 React bug + fix
- ✅ **Key reconciliation** — why index keys break and how to fix them
- ✅ **useRef** — DOM access + mutable values without re-renders
- ✅ **useContext** — global state without prop drilling
- ✅ **useMemo & useCallback** — performance optimisation
- ✅ **Custom Hooks** — extract and reuse stateful logic
- ✅ **useReducer** — complex state with action dispatch
- ✅ **React Router** — client-side routing, dynamic routes, nested layouts
- ✅ **Error Boundaries** — production-grade crash protection
- ✅ **React.lazy + Suspense** — code splitting for fast initial loads

**What's Next?**

With this foundation you're ready for the ecosystem:
- **React Query / TanStack Query** — server state, caching, background refresh
- **Zustand / Redux Toolkit** — global client state at scale
- **React Hook Form** — performant, accessible forms
- **Vitest + React Testing Library** — testing your components

After React, the course moves to **Backend** — where you'll connect everything to a real server and database.
