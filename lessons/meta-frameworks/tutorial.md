# Next.js: React With a Server

You know React. This track adds the half that React leaves out: a server, addresses, saved data and fast first pages. The examples use **Next.js 16** with the App Router. Before you start, finish the React track.

## Chapter 1 — Where Is the Page Made?

> [!story]
> Three stalls sell idli at the bus stand. The first gives you flour, a pot and a recipe, and you cook it yourself. The second cooks your plate when you order. The third cooked 200 plates at six in the morning and hands you one at once. All three sell the same idli. The difference is **who cooks, and when**. Web pages have the same three stalls.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Three Kitchens | 1.1 |
| A Server Page in Ten Lines | 1.2 |
| Hydration: the Page Wakes Up | 1.3 |
| Start a Project | 1.4 |

### Lab 1.1 — Three Kitchens

| Who cooks | When | The first answer holds | Good for |
|---|---|---|---|
| The browser | after the JavaScript has loaded | an empty page | tools behind a login |
| The server, for each visit | when somebody asks | the finished words | a cart, "my orders" |
| The server, in advance | at build time, or once an hour | the finished words, at once | a blog, a menu, help pages |

You will also read the short names: CSR, SSR and SSG. One page can **mix** them: a menu from the morning and a cart made for you. This mix is what Next.js is good at.

How do you find out which one a page uses? Open **View source**. It shows the first answer of the server, before any JavaScript ran.

**→ Challenge: What Does the Visitor Get First?**

### Lab 1.2 — A Server Page in Ten Lines

"Server rendering" sounds large. Here is the heart of it: data goes in, a text with HTML comes out.

```js
function page(menu) {
  const rows = menu.map(item => `<li>${item.name}: Rs ${item.price}</li>`);
  return `<h1>Menu</h1><ul>${rows.join("")}</ul>`;
}

const html = page([{ name: "Idli", price: 30 }, { name: "Dosa", price: 60 }]);
console.log(html);
```

Now somebody saves a dish with the name `<img src=x onerror=alert(1)>`. Your page would run it. So the server has to turn the dangerous signs into harmless ones:

```js
const safe = text => String(text)
  .replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;");

console.log(safe('<img src=x onerror=alert(1)>'));
```

React does this for every `{value}`. It doesn't do it for `dangerouslySetInnerHTML`, and that is why it has this name.

**→ Challenge: Render a Page on the Server**

### Lab 1.3 — Hydration: the Page Wakes Up

The server sends finished HTML. You can read it, but the buttons do nothing yet. Then React loads, builds the same page in memory and connects the clicks. This is called **hydration**.

React expects that both versions are **the same**. If they differ, you see this error:

```text
Hydration failed because the server rendered text didn't match the client.
```

| Cause | Repair |
|---|---|
| `new Date()` or `Math.random()` while rendering | make the value on the server and pass it down, or set it in `useEffect` |
| `typeof window !== "undefined" ? a : b` | render the same first, change it in `useEffect` |
| a `<div>` inside a `<p>` | write correct HTML, because the browser repairs it in its own way |
| a browser extension changes the page | try it in a private window first |

> [!tip]
> Debug it like every other bug: open View source, find the text of the server, and compare it with the text on the screen. The difference tells you which line it is.

### Lab 1.4 — Start a Project

```text
npx create-next-app@latest tea-shop
cd tea-shop
npm run dev
```

Open `http://localhost:3000`, then open `app/page.js` (or `page.tsx`) and change a word.

| Command | What it does |
|---|---|
| `npm run dev` | builds each page when you open it, and shows errors on the page |
| `npm run build` | makes the real version and lists how each address is made |
| `npm start` | runs the real version |

> [!mistake]
> **Judging the speed in `npm run dev`.** It builds while you wait. Measure only after `npm run build` and `npm start`.

---

## Chapter 2 — Folders Are Addresses

> [!story]
> In the post office of Karaikudi nobody keeps a list of addresses. The shelves **are** the list. District, street, house: you walk to the shelf and the letter is there. If the shelf doesn't exist, the letter goes back. Next.js works like this. A folder is a street, and a file with the name `page.js` is a house where somebody lives.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Files With Special Names | 2.1 |
| Square and Round Brackets | 2.2 |
| Read the Address | 2.3 |

### Lab 2.1 — Files With Special Names

```text
app/
  layout.js            the frame around all pages
  page.js              /
  menu/
    page.js            /menu
    [slug]/
      page.js          /menu/dosa, /menu/idli …
      loading.js       shown while the page waits
      not-found.js     shown after notFound()
      error.js         shown after an error ("use client")
  (office)/
    staff/page.js      /staff
  api/orders/route.js  an address for data, not a page
```

A folder without `page.js` or `route.js` has no address. So you can keep helper files next to the page, and nobody can open them.

```js local
// app/layout.js
import Link from "next/link";

export default function Layout({ children }) {
  return (
    <html lang="en">
      <body>
        <nav><Link href="/">Home</Link> <Link href="/menu">Menu</Link></nav>
        {children}
      </body>
    </html>
  );
}
```

`<Link>` changes only the inner part, and the layout stays as it is. A plain `<a>` would load everything again, and a text that you typed in the layout would be lost.

### Lab 2.2 — Square and Round Brackets

| Folder | Meaning | Example |
|---|---|---|
| `menu` | exactly this word | `/menu` |
| `[slug]` | one part, any word | `/menu/dosa` gives `slug = "dosa"` |
| `[...path]` | one or more parts | `/docs/a/b` gives `path = ["a", "b"]` |
| `(office)` | only for order, not in the address | `(office)/staff` is `/staff` |

If two folders fit, the fixed word wins: `/menu/new` opens `menu/new/page.js` and not `[slug]`.

**→ Challenge: Find the File for an Address**

### Lab 2.3 — Read the Address

```js local
// app/menu/[slug]/page.js
import { notFound } from "next/navigation";
import { getDish } from "@/lib/menu";

export default async function DishPage({ params, searchParams }) {
  const { slug } = await params;            // a promise!
  const { size = "normal" } = await searchParams;
  const dish = await getDish(slug);
  if (!dish) notFound();
  return <h1>{dish.name} ({size})</h1>;
}
```

`params` and `searchParams` are **promises** since Next.js 15. Why? The page can then send the parts that don't need the address before the request is read.

> [!mistake]
> **Believing the address.** `slug` and `size` are typed by strangers. Look the dish up, and check the size against a list.

> [!ivlothaan]
> A folder is a part of the address, `page.js` makes it public, and `await params` gives you the words in the square brackets.

**→ Challenge: Spot: The Post That Is Undefined**

---

## Chapter 3 — Server Parts and Client Parts

> [!story]
> In a restaurant the kitchen has knives, gas and the box with the money. Guests never enter it. At the table there is a small bell. The guest can press it, because the bell belongs to the table. A good restaurant keeps the kitchen closed and puts **only the bell** on the table, not the stove.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Kitchen Is the Default | 3.1 |
| Put Only the Bell on the Table | 3.2 |
| What Crosses the Door | 3.3 |

### Lab 3.1 — The Kitchen Is the Default

In the `app` folder every component is a **server component**, unless you say something else. It can wait for data directly. No `useEffect`, no loading switch:

```js local
// app/menu/page.js: runs only on the server
import { db } from "@/lib/db";

export default async function MenuPage() {
  const dishes = await db.dish.findMany();
  return <ul>{dishes.map(dish => <li key={dish.id}>{dish.name}</li>)}</ul>;
}
```

| | Server component | Client component |
|---|---|---|
| Database, files, secret keys | yes | no |
| `useState`, `useEffect`, `onClick` | no | yes |
| `window`, `localStorage` | no | yes, in effects and clicks |
| Its code is sent to the phone | no | yes |

"Client component" doesn't mean "only in the browser". It is also rendered on the server for the first HTML, and then it wakes up in the browser.

### Lab 3.2 — Put Only the Bell on the Table

```js local
// app/menu/like-button.js
"use client";
import { useState } from "react";

export function LikeButton({ start }) {
  const [likes, setLikes] = useState(start);
  return <button onClick={() => setLikes(likes + 1)}>{likes} likes</button>;
}
```

The page stays on the server and uses `<LikeButton start={dish.likes} />`.

`"use client"` is a **door**. Everything that this file imports goes through the door too. If you write it into the page, the whole page and all its libraries go to the phone.

> [!tip]
> You need a server part inside a client part, such as a long text inside a fold-out box? Pass it as `children`: `<FoldBox><LongText /></FoldBox>`. Then the text stays on the server.

**→ Challenge: Where Does "use client" Go?**

### Lab 3.3 — What Crosses the Door

Props for a client component travel over the internet, inside the page. Two rules follow:

1. They must be data: texts, numbers, lists, plain objects, dates. **Not** functions (except Server Actions, Chapter 5) and not objects of your own classes.
2. Everybody can read them, also the fields that you never show.

```js
const user = { name: "Meena", photo: "/m.avif", passwordHash: "$2b$12$Kx…", salary: 42000 };

const sentToTheBrowser = JSON.stringify({ user });
console.log("everything:", sentToTheBrowser);

const { name, photo } = user;
console.log("only what is needed:", JSON.stringify({ user: { name, photo } }));
```

Import the package `server-only` in files with secrets. If a client component imports such a file by accident, the build stops with an error.

**→ Challenge: Spot: The Secret in the Browser**

---

## Chapter 4 — Keep It or Load It Again

> [!story]
> Raghu paints the price board of a juice stall. Nobody asks the market for the price of each glass. Raghu writes the board in the morning, and it is right for the day. If the price of mangoes jumps at noon, somebody shouts "board!" and Raghu paints it again. A cache is this board. The two questions are always: **how long is it right**, and **who shouts**?

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Nothing Is Kept Unless You Say So | 4.1 |
| Build the Board Yourself | 4.2 |
| Who Shouts "Board!"? | 4.3 |

### Lab 4.1 — Nothing Is Kept Unless You Say So

New projects use **Cache Components** (`cacheComponents: true` in `next.config.js`). The rule is simple: data is loaded fresh, unless you write `"use cache"`.

```js local
// lib/menu.js
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export async function getMenu() {
  "use cache";
  cacheLife("hours");      // how long is it right?
  cacheTag("menu");        // the name for the shout
  return db.dish.findMany();
}
```

What is **not** cached belongs inside `<Suspense>`, because the rest of the page shouldn't wait for it (Chapter 6). If you forget it, the build tells you.

| Data | Keep it? |
|---|---|
| The menu | yes, for hours, with a tag |
| "My orders" | no, it is different for each person |
| A blog post | yes, for days |
| The number of free tables | no, or only for seconds |

> [!mistake]
> **Reading `cookies()` inside a cached function.** The first person's data would be kept for everybody. Next.js stops you with an error. Read the cookie outside, and pass in only what is needed.

You will also meet older projects. There you see `export const revalidate = 60` or `fetch(url, { next: { revalidate: 60 } })`. It is the same board with other words.

### Lab 4.2 — Build the Board Yourself

A cache is a `Map` with a time next to each value:

```js
let clock = 0;
const board = new Map();

function price(key, life, load) {
  const entry = board.get(key);
  if (entry && clock - entry.time < life) return `${entry.value} (from the board)`;
  const value = load();
  board.set(key, { value, time: clock });
  return `${value} (asked the market)`;
}

console.log(price("mango", 60, () => 40));
clock = 30;
console.log(price("mango", 60, () => 55));
clock = 70;
console.log(price("mango", 60, () => 55));
```

At second 30 the real price was already 55, and the board still said 40. **That is no bug. It is the deal that you made** when you wrote 60.

**→ Challenge: Build a Cache With Tags**

### Lab 4.3 — Who Shouts "Board!"?

| Function | What the next visitor sees | Use it when |
|---|---|---|
| `updateTag("menu")` | waits for the new value | the person who changed something must see it. Only in Server Actions |
| `revalidateTag("menu", "max")` | once more the old value, the new one is loaded behind the scenes | a blog post was edited, a webhook arrived |
| `refresh()` | the uncached parts of this page again | a counter next to the cached list |

When a page shows old data, ask in this order: Which cache keeps it: my function, the browser or a CDN? What is its life? Does anybody shout the **same** tag? A typing mistake in the tag gives no error.

**→ Challenge: The Price Stays Old**

---

## Chapter 5 — Change Data Safely

> [!story]
> The bank in Tirunelveli has a paper form. You write "take 500 from account 77". The clerk doesn't say "it is written on our form, so it must be right". The clerk looks at your passport, at the number, and at the question if account 77 is **yours**. Paper can be filled in by anybody. So can a request.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Form Without an API | 5.1 |
| Three Questions | 5.2 |
| The Door Is Not the Safe | 5.3 |

### Lab 5.1 — A Form Without an API

A **Server Action** is a function on the server that a form can call. Next.js makes the address and the request for you.

```js local
// app/orders/actions.js
"use server";
import { updateTag } from "next/cache";

export async function changeOrder(before, formData) {
  const count = Number(formData.get("count"));
  if (!Number.isInteger(count) || count < 1) return { error: "Please type a whole number from 1." };
  // … login, owner, save: Lab 5.2
  updateTag("orders");
  return { ok: true };
}
```

```js local
// app/orders/order-form.js
"use client";
import { useActionState } from "react";
import { changeOrder } from "./actions";

export function OrderForm({ id }) {
  const [state, action, pending] = useActionState(changeOrder, {});
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <label>How many? <input name="count" type="number" min="1" required /></label>
      <button disabled={pending}>{pending ? "Saving…" : "Save"}</button>
      {state.error && <p role="alert">{state.error}</p>}
    </form>
  );
}
```

Mistakes that people make are **answers** (`return { error }`). Broken things, such as a dead database, are thrown and land in `error.js`.

### Lab 5.2 — Three Questions

`min="1"` and the hidden field protect nothing. Open DevTools, change the hidden id, press Save: the server gets what you typed. So **each** action asks:

1. **Who are you?** Read the session on the server. Never take a user id from the form.
2. **Is the data right?** Type, limits, allowed words. Texts from a form stay texts until you change them.
3. **Is it yours?** Look for the order **and** its owner: `where id = ? and user_id = ?`.

```js
const form = new Map([["id", "7"], ["count", "3"]]);

console.log(form.get("count") + 1);          // a text!
console.log(Number(form.get("count")) + 1);
console.log(Number(""), Number("  "));       // an empty field is 0
console.log(Number.isInteger(Number("2.5")));
```

**→ Challenge: An Action That Trusts Nobody**

### Lab 5.3 — The Door Is Not the Safe

`proxy.js` runs before a request reaches a page. (Before Next.js 16 it was called `middleware.js`.)

```js local
// proxy.js
import { NextResponse } from "next/server";

export function proxy(request) {
  if (!request.cookies.has("session")) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
}

export const config = { matcher: ["/admin/:path*"] };
```

This is friendly: people without a login land on the right page quickly. But it only looks **if there is** a cookie. The real check stands next to the data:

```js local
// lib/orders.js
import "server-only";
import { getUser } from "@/lib/session";
import { db } from "@/lib/db";

export async function getAllOrders() {
  const user = await getUser();
  if (!user?.admin) throw new Error("Not allowed");
  return db.order.findMany();
}
```

> [!ivlothaan]
> If each function that touches data checks the person itself, you can forget a check in a page and nothing bad happens.

**→ Challenge: Is the Proxy Enough?**

---

## Chapter 6 — Slow Parts and the Right Tool

> [!story]
> At a wedding lunch in Thanjavur the rice is ready, the sambar is ready, and the payasam needs ten more minutes. Nobody lets 300 guests look at empty leaves. Rice first, sambar next, and a small free place on the leaf says: something sweet is coming.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Send the Rice First | 6.1 |
| Do Not Wait in a Row | 6.2 |
| Be Found | 6.3 |
| Next.js, React Router or Astro? | 6.4 |

### Lab 6.1 — Send the Rice First

```js local
import { Suspense } from "react";

export default function ProductPage({ params }) {
  return (
    <>
      <Product params={params} />
      <Suspense fallback={<p className="reviews-box">Reviews are coming…</p>}>
        <Reviews params={params} />
      </Suspense>
    </>
  );
}
```

The server sends the page at once, with the text "Reviews are coming…". The connection stays open. When the reviews are ready, they are sent after it and take their place. This is called **streaming**.

Give the placeholder the same height as the real content. Otherwise the page jumps (see CLS in the performance track).

**→ Challenge: When Does Each Part Appear?**

### Lab 6.2 — Do Not Wait in a Row

Streaming hides slow work. Often you can also remove it:

```js
const wait = (ms, value) => new Promise(done => setTimeout(done, ms, value));

let start = Date.now();
await wait(100, "dish");
await wait(100, "photos");
console.log("one after the other:", Math.round((Date.now() - start) / 100) * 100, "ms");

start = Date.now();
await Promise.all([wait(100, "dish"), wait(100, "photos")]);
console.log("together:", Math.round((Date.now() - start) / 100) * 100, "ms");
```

Ask for each `await`: does this question need the answer of the one before? If not, start both together.

### Lab 6.3 — Be Found

```js local
// app/menu/[slug]/page.js
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const dish = await getDish(slug);
  return {
    title: dish ? `${dish.name} | Kavi's Kitchen` : "Not found",
    description: dish?.text,
    openGraph: { images: dish ? [dish.photo] : [] }
  };
}
```

The title and the description are what people see in a search result, and the picture is what they see when somebody shares the link. `app/sitemap.js` and `app/robots.js` do the rest.

> [!try]
> Paste a link of your own page into a chat with yourself. No picture? Open View source and search for `og:image`. The address must begin with `https://`.

### Lab 6.4 — Next.js, React Router or Astro?

| Tool | Its idea | Take it for |
|---|---|---|
| Next.js | React on the server and in the browser, everything included | shops, products with logins, large teams |
| React Router (framework mode) | loaders and actions for each address, close to the web standards. The follower of Remix | apps with many forms |
| Astro | finished HTML, JavaScript only for marked islands | blogs, docs, websites of schools and shops |
| Vite and React | everything in the browser | tools behind a login, no search engine |
| Nuxt, SvelteKit | the same ideas for Vue and Svelte | teams that use Vue or Svelte |

Ask three questions: Must strangers find it? Is it different for each person? How much of it must react to clicks? The names of the tools change, these questions stay.

**→ Challenge: Which Tool for Which Site?**

> [!try]
> **Your project, without help:** a menu with a start page, a page for each dish, a form for a new dish behind a login, a cached list with a tag, and reviews that arrive later. Write on paper first: which parts are server parts, which are client parts, what is kept and for how long? Then build it from an empty folder.
