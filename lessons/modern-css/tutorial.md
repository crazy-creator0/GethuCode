# Modern CSS: Large Sites That Stay Easy

You can write CSS. This track shows how a stylesheet stays easy to change when it has 3,000 lines and six people work on it. Finish the CSS track first.

## Chapter 1 — Colours With a Job

> [!story]
> Farida paints the buses of a company with 80 buses. The first list said "bus 12, door: dark green, number 4471". When the company chose a new colour, somebody read 80 lists. The new list says "door: **company colour**", and one small card on the wall says which colour that is today. Farida now changes the card.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Name the Job, Not the Colour | 1.1 |
| Three Levels Are Enough | 1.2 |
| Light, Dark and the Choice of the Person | 1.3 |

### Lab 1.1 — Name the Job, Not the Colour

A **design token** is a variable that has a job:

```html
<style>
  :root { --surface: #ffffff; --ink: #1c1917; --action: #0f766e; }
  .dark { --surface: #1c1917; --ink: #fafaf9; --action: #5eead4; }
  .card { background: var(--surface); color: var(--ink); padding: 16px; border-radius: 12px; }
  .card a { color: var(--action); }
</style>
<div class="card">Day <a href="#">Order</a></div>
<div class="dark"><div class="card">Night <a href="#">Order</a></div></div>
```

`.card` is written once. The dark theme changes three values and no component.

> [!mistake]
> **`--dark-grey` as the name for text.** In the dark theme it would have to be white, and the name lies. `--ink` is right in both.

### Lab 1.2 — Three Levels Are Enough

| Level | Example | Who uses it |
|---|---|---|
| The paint box | `--teal-700: #0f766e` | only the next level |
| The job | `--action: var(--teal-700)` | all components |
| One component | `--card-space: 16px` | only this component |

Start with level two. Add the others when you really have two brands or a component with many looks.

Not only colours are tokens: distances, font sizes, corners, shadows. If distances are always 4, 8, 12, 16, 24 or 32, pages look calm without anybody knowing why.

**→ Challenge: Two Themes, One Set of Rules**

### Lab 1.3 — Light, Dark and the Choice of the Person

```html
<style>
  :root {
    color-scheme: light dark;
    --surface: light-dark(#ffffff, #1c1917);
    --ink: light-dark(#1c1917, #fafaf9);
  }
  body { background: var(--surface); color: var(--ink); font-family: sans-serif; }
</style>
<p>I follow your system.</p>
<input value="Form fields too">
```

`color-scheme` tells the browser that your page knows both, so form fields and scroll bars follow. `light-dark(a, b)` picks one of two colours. If your page has its own switch, set `color-scheme: light` or `dark` on the `html` element, and everything follows.

Check the contrast in **both** themes: at least 4.5 to 1 for normal text. DevTools shows it when you click the colour.

---

## Chapter 2 — Ask the Box, Not the Screen

> [!story]
> A tailor who asks "how big is the city?" before cutting a shirt won't get far. The question is how big **you** are. For ten years our components asked the city: "how wide is the screen?" A card in a narrow sidebar of a wide screen then wore a shirt for a giant.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Container Queries | 2.1 |
| Why a Box Cannot Ask Itself | 2.2 |
| Sizes That Flow | 2.3 |

### Lab 2.1 — Container Queries

```html
<style>
  .slot { container-type: inline-size; border: 1px dashed #a8a29e; margin: 8px; }
  .wide { width: 420px; } .narrow { width: 180px; }
  .card { display: grid; gap: 8px; padding: 12px; background: #ecfdf5; }
  @container (min-width: 300px) {
    .card { grid-template-columns: 80px 1fr; }
  }
  .pic { height: 60px; background: #14b8a6; border-radius: 8px; }
</style>
<div class="slot wide"><div class="card"><div class="pic"></div><p>Room for two columns</p></div></div>
<div class="slot narrow"><div class="card"><div class="pic"></div><p>Only one column</p></div></div>
```

Two steps: the outer box says "you may ask for my width" (`container-type: inline-size`), and the inner part asks (`@container`).

Use media queries for the **page** (how many columns does the layout have?) and container queries for **components**.

**→ Challenge: A Card That Looks at Its Own Box**

### Lab 2.2 — Why a Box Cannot Ask Itself

Imagine "if I am wider than 300px, become 200px wide". Now it is 200px wide, so the rule ends, so it is wide again, so the rule starts. This would never end. That is why a query always looks at a box **further out**.

If nothing happens, check in this order:

1. Does a box **around** the element have `container-type`?
2. Is that box really as wide as you think? DevTools shows a small "container" label in the Elements tab.
3. Do you have several containers? Give one a name: `container: card / inline-size` and ask `@container card (min-width: 300px)`.

**→ Challenge: Why Does Nothing Happen?**

### Lab 2.3 — Sizes That Flow

Often you need no query at all:

```html
<style>
  h2 { font-size: clamp(1.25rem, 1rem + 2vw, 2.25rem); }
  .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 160px), 1fr)); }
  .grid > * { background: #fef3c7; padding: 16px; }
</style>
<h2>I grow slowly</h2>
<div class="grid"><div>1</div><div>2</div><div>3</div><div>4</div></div>
```

`clamp(smallest, wish, largest)` flows between two limits. Keep a `rem` part inside the wish, so that the text also grows when somebody zooms.

---

## Chapter 3 — Parents That Notice

> [!story]
> In a good classroom nobody has to raise a hand and shout "I'm finished!". Jaya, the teacher, walks past the tables and sees it. For a long time CSS could only look **down**: from the parent to the child. JavaScript had to carry messages up. Now the table notices by itself what lies on it.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Selector :has() | 3.1 |
| Nesting Without a Tool | 3.2 |
| May I Use It? | 3.3 |

### Lab 3.1 — The Selector :has()

`A:has(B)` means "an A that has a B inside":

```html
<style>
  .field { padding: 8px; border-left: 4px solid #d6d3d1; margin-bottom: 8px; }
  .field:has(input:focus-visible) { border-color: #0f766e; }
  .field:has(input:user-invalid) { border-color: #b91c1c; background: #fef2f2; }
  form:has(#gift:checked) .note { display: block; }
  .note { display: none; }
</style>
<form>
  <div class="field"><label>Email <input type="email" required></label></div>
  <label><input type="checkbox" id="gift"> It is a gift</label>
  <p class="note">We'll add a small card.</p>
</form>
```

Type "abc" as email and leave the field. `:user-invalid` waits until the person has typed something, so an empty form doesn't greet you in red. (`:invalid` alone would.)

> [!tip]
> Colour alone is not enough for people who can't see it. Add a text or a sign when there is an error.

**→ Challenge: The Parent That Notices**

### Lab 3.2 — Nesting Without a Tool

The browser understands nested rules. You don't need Sass for that any more:

```html
<style>
  .menu {
    display: flex; gap: 8px; list-style: none; padding: 0;

    a { padding: 8px 12px; color: #0f766e; text-decoration: none; }
    a:hover { background: #ccfbf1; }
    .active & { background: #1c1917; }

    @media (max-width: 400px) { flex-direction: column; }
  }
</style>
<ul class="menu"><li><a href="#">Tea</a></li><li><a href="#">Coffee</a></li></ul>
```

| You write inside `.menu` | It means |
|---|---|
| `a { … }` | `.menu a` |
| `&.open { … }` | `.menu.open` |
| `&:hover { … }` | `.menu:hover` |
| `.active & { … }` | `.active .menu` |

Forgetting the `&` in front of `.open` is the usual mistake: `.menu .open` looks for something **inside** the menu.

**→ Challenge: Read a Nested Rule**

### Lab 3.3 — May I Use It?

Look at **Baseline** on MDN or caniuse.com: "widely available" is safe, "newly available" needs a plan for older browsers.

```text
.price { color: #b45309; }

@supports (animation-timeline: view()) {
  .price { animation: show linear both; animation-timeline: view(); }
}
```

First a version that works everywhere, then more for those who can. An unknown property is simply ignored. But one unknown selector in a list makes the **whole** rule fall away. So write new selectors as a rule of their own.

---

## Chapter 4 — Peace Between Rules

> [!story]
> Two neighbours in Pondicherry shared a wall, and each wanted the last word about its colour. One painted it at night, the other painted over it, thicker each time. In the end the wall was four centimetres of paint. In CSS this paint is called `!important`. The solution was a sentence that both signed: **who decides, and in which order**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Who Wins? | 4.1 |
| Layers | 4.2 |
| Weak on Purpose | 4.3 |

### Lab 4.1 — Who Wins?

If two rules fight, the browser asks in this order and stops at the first answer:

1. Is one of them `!important`?
2. Which **layer** is later in the list? (CSS without a layer is strongest.)
3. Which selector is stronger? Count: ids, then classes, then element names.
4. Which rule comes later?

Many people know only 3 and 4, and then they make selectors longer and longer. In DevTools, the rule that lost is crossed out. The one above it is the winner, and there you see **why** it won.

### Lab 4.2 — Layers

```html
<style>
  @layer reset, library, ours;

  @layer library {
    #app .btn.btn { background: grey; color: white; padding: 10px; border: 0; }
  }
  @layer ours {
    .buy { background: teal; }
  }
</style>
<div id="app"><button class="btn buy">Teal wins</button></div>
```

The selector of the library is far stronger, and it still loses, because `ours` is later in the list. With `@import url("library.css") layer(library);` you put a bought file into a layer without touching it.

> [!mistake]
> **Forgetting some CSS outside of the layers.** Rules without a layer beat all layers. When you begin with layers, put everything into one.

`!important` turns the order around: an important rule in an **earlier** layer wins. So a reset can protect something important, such as "less motion for people who asked for it".

**→ Challenge: End the !important War**

### Lab 4.3 — Weak on Purpose

`:where(…)` counts as nothing, so everybody can override it easily:

```html
<style>
  :where(.article a) { color: teal; }
  a { color: crimson; }
</style>
<p class="article"><a href="#">Which colour am I?</a></p>
```

`:where(.article a)` has the strength 0, so even a plain `a` wins. This is good for basic styles that others should change. `:is(…)` looks the same, but it takes the strength of its strongest part.

---

## Chapter 5 — Start and End

> [!story]
> Yusuf prints menus for a hotel in three languages. For English and Tamil the prices stand on the right. For Arabic everything turns around: people start reading on the right, and the prices belong on the left. The first menu that Yusuf printed had the Arabic words and the English places. Guests thought it was a puzzle.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Not Left, but Start | 5.1 |
| What Turns and What Does Not | 5.2 |
| Long Words and Other Letters | 5.3 |

### Lab 5.1 — Not Left, but Start

| Old | New | Meaning |
|---|---|---|
| `margin-left` | `margin-inline-start` | where the line begins |
| `padding-left` and `-right` | `padding-inline` | both ends of the line |
| `text-align: left` | `text-align: start` | |
| `width` | `inline-size` | along the line |
| `left: 0` | `inset-inline-start: 0` | |
| `border-top-left-radius` | `border-start-start-radius` | |

```html
<style>
  .note { border-inline-start: 5px solid teal; padding-inline-start: 12px; background: #f0fdfa; }
</style>
<p class="note">Open from six</p>
<p class="note" dir="rtl" lang="ar">مفتوح من السادسة</p>
```

Flexbox and grid think in start and end anyway. They turn around by themselves.

**→ Challenge: A Page for Tamil and Arabic**

### Lab 5.2 — What Turns and What Does Not

| Turns around | Stays |
|---|---|
| layout, lists, the back arrow | phone numbers and prices |
| progress bars | a play button, clocks |
| the order of steps | logos and photos |

For arrows: `[dir="rtl"] .arrow { scale: -1 1; }`. Put names that people typed into `<bdi>`, so that an Arabic name doesn't mix up an English line.

### Lab 5.3 — Long Words and Other Letters

A German or Tamil button is often much longer than the English one. Buttons with a fixed width break first.

- Never give a text box a fixed `height`. Use `min-height`.
- `overflow-wrap: anywhere` for names and addresses that people type.
- `text-wrap: balance` for headings, `text-wrap: pretty` for paragraphs.
- Tamil letters are taller. Give them a `line-height` of about 1.6 and look at the signs above and below.

> [!try]
> Open your last project and set `dir="rtl"` on the `html` element in DevTools. Everything that stands on the wrong side now is a "left" that should be a "start".

---

## Chapter 6 — Tailwind

> [!story]
> Chandran's kitchen has 40 small jars, each with one spice, all in the same size. Chandran doesn't mix a "powder for Tuesday" and give it a name that nobody understands in March. The jars go straight into the pot. Visitors laugh about the long row of jars. Then they see that nobody in this kitchen ever asks "what is in this one?"

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Class, One Job | 6.1 |
| The Theme Lives in CSS | 6.2 |
| It Only Reads Text | 6.3 |

### Lab 6.1 — One Class, One Job

```js local
function Card({ title, children }) {
  return (
    <article className="rounded-xl bg-white p-4 shadow-sm md:flex md:gap-4 dark:bg-stone-900">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </article>
  );
}
```

| Class | CSS |
|---|---|
| `p-4` | `padding: 1rem` |
| `md:flex` | from 48rem screen width on: `display: flex` |
| `hover:bg-teal-800` | when the pointer is over it |
| `dark:bg-stone-900` | in the dark theme |
| `@container` and `@md:flex` | container query from Chapter 2 |
| `w-[37ch]` | your own value. If you need many of them, something is missing in your theme |

You repeat long rows of classes? Then make a **component**, not a new class. That is how you should repeat things in React anyway.

> [!tip]
> Tailwind doesn't replace CSS knowledge. `min-w-0`, `grid`, `sticky`: each class is one line of CSS, and if the layout is wrong, you have to know why.

### Lab 6.2 — The Theme Lives in CSS

Since version 4 there is no JavaScript file with settings any more:

```text
npm install tailwindcss @tailwindcss/vite
```

```js local
// vite.config.js
import { defineConfig } from "vite";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({ plugins: [tailwindcss()] });
```

```text
/* app.css */
@import "tailwindcss";

@theme {
  --color-tea: #b45309;       /* makes bg-tea, text-tea, border-tea … */
  --font-display: "Mukta Malar", sans-serif;
}
```

The tokens are normal CSS variables, so your own CSS can use `var(--color-tea)` too.

You will see many texts about version 3. These are the differences that cost the most time:

| Version 3 | Version 4 |
|---|---|
| `@tailwind base; @tailwind components; …` | `@import "tailwindcss";` |
| `tailwind.config.js` | `@theme { … }` in the CSS |
| `shadow-sm`, `rounded-sm`, `blur-sm` | `shadow-xs`, `rounded-xs`, `blur-xs` |
| `shadow`, `rounded`, `blur` | `shadow-sm`, `rounded-sm`, `blur-sm` |
| `outline-none` | `outline-hidden` |
| `ring` | `ring-3` |
| `!flex` | `flex!` |
| `bg-[--brand]` | `bg-(--brand)` |

`npx @tailwindcss/upgrade` changes an old project for you. Read the diff afterwards. Version 4 needs Safari 16.4, Chrome 111 or Firefox 128 at least.

### Lab 6.3 — It Only Reads Text

Tailwind doesn't run your program. It searches your files for words that could be classes:

```js
const source = 'const look = `px-3 bg-${color}-100`;';
console.log(source.match(/[a-z0-9-]+/g));
```

You find `px-3`, but no `bg-red-100`. So this class doesn't get any CSS. Write complete names:

```js
const LOOK = {
  "sold out": "bg-red-100 text-red-900",
  fresh: "bg-green-100 text-green-900"
};
console.log(LOOK["sold out"]);
```

**→ Challenge: Build a Tiny Tailwind**

**→ Challenge: Spot: The Badge Without Colour**

---

## Chapter 7 — Choose Your Way

> [!story]
> A carpenter, a boat builder and a maker of violins all work with wood, and they own different saws. If you ask "which saw is the best?", all three ask you back: "What do you want to build?"

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| CSS Modules | 7.1 |
| CSS in JavaScript | 7.2 |
| Compare and Decide | 7.3 |

### Lab 7.1 — CSS Modules

```js local
// card.module.css:  .title { color: teal; }
import styles from "./card.module.css";

export function Card({ title }) {
  return <h2 className={styles.title}>{title}</h2>;   // class="card_title__x7Kq2"
}
```

You write normal CSS. The build tool gives every class a name that nobody else has. Vite and Next.js can do it without any setting.

**→ Challenge: Build CSS Modules**

### Lab 7.2 — CSS in JavaScript

Libraries such as styled-components let you write CSS inside the component and use props in it. Many projects have them, so you should be able to read it:

```js local
const Button = styled.button`
  background: ${props => (props.$big ? "teal" : "grey")};
`;
```

The styles are made **while the page runs**. That costs time on the phone, and it needs client components. For new projects most teams choose tools that finish the CSS at build time. For values that change, a CSS variable is often enough: `style={{ "--size": size }}`.

### Lab 7.3 — Compare and Decide

| Way | Good | Not so good |
|---|---|---|
| Plain CSS with tokens, layers and nesting | no tool, lasts for years | names need agreements |
| CSS Modules | no clashes, normal CSS | two files for each component |
| Tailwind | fast, one scale, small CSS file | long rows of classes, one more thing to learn |
| CSS in JavaScript at run time | styles follow props | slower, client components only |

For names in plain CSS many teams use **BEM**: `.card`, `.card__title` (a part of it), `.card--large` (a variant). One class, one strength, and you see what belongs together.

> [!ivlothaan]
> Use what the project already has. Two ways in one project are worse than either of them alone.

**→ Challenge: What Fits This Team?**

> [!try]
> **Your project, without help:** build one product card for a page, a sidebar and an Arabic page, in light and dark. Use tokens, one container query, logical properties and `:has()`, and no `!important`. Then build the same card with Tailwind and write down three sentences: what was faster, what was harder, what would you choose for a team?
