# CSS Fundamentals & Layout

## Chapter 1 — What CSS Does

> [!story] "It looks like a government notice"
> Kavi's homepage works. Everything is there: the menu, the prices, the order form. But Kavi's niece Divya opens it on her phone and laughs: "Chithappa, it looks like a government notice. Black text, white paper, nothing else."
> HTML decided **what** is on the page. Now CSS decides **how it looks**: colours, fonts, spacing, and where each box sits.

> [!analogy] Paint and furniture
> HTML is the shop building: walls, counter, shelves. CSS is the paint, the signboard colours and where the furniture goes. You can repaint the whole shop without moving a single wall.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| "Paint the signboard brown" | a CSS rule | 1.1 |
| Where the paint instructions live | `<style>` and `.css` files | 1.2 |

### Lab 1.1 — Your First Rule

A CSS rule says **who** to style and **how**:

```text
h1 { color: brown; }
│     │      │
│     │      └─ value: what to set it to
│     └─ property: what to change
└─ selector: who to style
```

Change `brown` to `green` or `darkblue` and watch the page:

```html
<style>
  h1 { color: brown; }
  body { background: cornsilk; }
</style>
<h1>Kavi Tea Kadai</h1>
<p>Fresh masala tea from 6 AM.</p>
```

One rule can set many properties. Each one ends with a `;`:

```html
<style>
  h1 {
    color: white;
    background: saddlebrown;
    padding: 12px;
    text-align: center;
  }
</style>
<h1>Kavi Tea Kadai</h1>
```

> [!mistake]
> Forgetting the `;` between properties. `color: white background: brown;` is read as one broken line, so **both** are ignored. If a style "does nothing", check the semicolons first.

> [!ivlothaan]
> `selector { property: value; }`. That's the whole grammar of CSS. Everything else is learning which properties exist.

---

### Lab 1.2 — Where CSS Lives

There are three places to write CSS:

| Where | Looks like | Use it? |
|---|---|---|
| A `<style>` block in the page | `<style> h1 { color: brown; } </style>` | Good for one page and for learning |
| A separate file | `<link rel="stylesheet" href="style.css">` in the `<head>` | ✓ Real websites: one file styles every page |
| Inline on one tag | `<h1 style="color: brown">` | Avoid: hard to find, hard to change |

> [!analogy]
> A separate `style.css` file is like Kavi's paint plan pinned on the wall: every branch of the shop follows the same plan. Inline styles are like writing "paint this brown" on one single brick.

In these lessons you write CSS in a `<style>` block, so you can see the HTML and the CSS together.

**→ Challenge: Paint the Signboard**

---

## Chapter 2 — Selectors: Picking What to Style

> [!story]
> Divya wants **today's special** to stand out in yellow. But there are five menu items, and `li { ... }` paints all of them. How do you point at just one?

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| "All items" vs "this item" | tag, `.class`, `#id` | 2.1 |
| "Only the items in the menu" | descendant selectors | 2.2 |
| "Change colour when touched" | `:hover` | 2.3 |

### Lab 2.1 — Tag, Class and Id

```html
<style>
  li { color: #444; }                 /* every li */
  .special { background: gold; }      /* anything with class="special" */
  #title { color: saddlebrown; }      /* only id="title" */
</style>
<h2 id="title">Menu</h2>
<ul>
  <li>Masala tea</li>
  <li class="special">Ginger tea (today's special!)</li>
  <li>Filter coffee</li>
</ul>
```

> [!analogy]
> - Tag selector `li` = "everyone wearing the shop uniform".
> - Class `.special` = "everyone with a gold badge". Many people can wear the same badge.
> - Id `#title` = "the person named Kavi". Only one per page.

> [!tip]
> Use **classes** for almost all styling. Ids are for links (`href="#menu"`) and JavaScript. One element can have many classes: `class="special hot"`.

### Lab 2.2 — Inside Something: Descendant Selectors

A space between two selectors means "inside". `nav a` = links **inside** the nav only:

```html
<style>
  nav a { color: white; background: saddlebrown; padding: 4px 8px; }
  h1, h2 { font-family: Georgia, serif; }   /* both */
</style>
<h1>Kavi Tea Kadai</h1>
<nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>
<h2>Menu</h2>
<p>Links outside the nav stay normal: <a href="#menu">see menu</a></p>
```

### Lab 2.3 — `:hover` and Friends

A **pseudo-class** styles an element only in a certain state. Move your mouse over the links:

```html
<style>
  a { color: saddlebrown; }
  a:hover { color: white; background: saddlebrown; }
  li:first-child { font-weight: bold; }
</style>
<ul>
  <li><a href="#menu">Menu</a></li>
  <li><a href="#order">Order</a></li>
</ul>
```

| Pseudo-class | When it applies |
|---|---|
| `:hover` | the mouse is over it |
| `:focus` | it's selected with the keyboard or tapped |
| `:first-child` / `:last-child` | it's the first / last inside its parent |
| `:nth-child(2)` | it's the 2nd inside its parent |

> [!mistake]
> A space changes everything. `a:hover` = a link being hovered. `a :hover` (with a space) = anything hovered **inside** a link. Write it with no space.

> [!ivlothaan]
> `li` = all of them. `.special` = the ones with that badge. `nav a` = the ones inside nav. `a:hover` = when the mouse is on it. Four patterns cover 90% of real CSS.

**→ Challenge: Today's Special**

**→ Challenge: Hover the Links**

---

## Chapter 3 — Colours, Fonts and Sizes

> [!story]
> Mani, a regular customer, is 70. He says the text is too small and the lines are squashed together. Divya fixes it in three lines.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| The exact brown of the signboard | colour names, hex, rgb | 3.1 |
| Text Mani can read | font, size, line height | 3.2 |
| Sizes that grow with the reader | `px`, `rem`, `%` | 3.3 |

### Lab 3.1 — Colours

```html
<style>
  .a { background: saddlebrown; }        /* a name */
  .b { background: #8b4513; }            /* hex */
  .c { background: rgb(139, 69, 19); }   /* rgb */
  .d { background: rgb(139 69 19 / 50%); } /* half see-through */
  div { color: white; padding: 8px; margin: 4px 0; }
</style>
<div class="a">name</div>
<div class="b">hex</div>
<div class="c">rgb</div>
<div class="d">rgb with 50% opacity</div>
```

All four are the same brown. Designers usually give you **hex** codes like `#8b4513`.

> [!mistake]
> Light grey text on white looks "clean" but many people can't read it. Keep strong contrast: dark text on light, or light text on dark.

### Lab 3.2 — Readable Text

```html
<style>
  body {
    font-family: system-ui, Arial, sans-serif;
    font-size: 18px;
    line-height: 1.6;
    color: #222;
  }
  h1 { font-weight: 800; letter-spacing: 1px; }
</style>
<h1>Kavi Tea Kadai</h1>
<p>Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass. Ask for extra strong if you need to wake up!</p>
```

`font-family` lists fonts in order: the first one the device has wins. `line-height: 1.6` = the space for each line is 1.6 × the font size.

> [!tip]
> Set the font once on `body`. Children **inherit** text styles (font, colour, line height) from their parent, so every `p`, `li` and `a` gets it for free.

### Lab 3.3 — Units: `px`, `rem`, `%`

| Unit | Means | Good for |
|---|---|---|
| `px` | fixed screen pixels | borders, small details |
| `rem` | × the reader's base font size (usually 16px) | font sizes, spacing |
| `%` | a share of the parent | widths |

```html
<style>
  h1 { font-size: 2.5rem; }   /* 2.5 × 16px = 40px */
  p  { font-size: 1.125rem; }
  .bar { width: 60%; background: gold; padding: 0.5rem; }
</style>
<h1>Kavi Tea Kadai</h1>
<p>Text in rem respects the reader's settings.</p>
<div class="bar">60% of the width</div>
```

> [!ivlothaan]
> Colour = a name or hex code. Readable text = good font, 16–18px, line height about 1.5, strong contrast. Sizes in `rem` so Mani can zoom. Done.

**→ Challenge: Readable for Mani**

---

## Chapter 4 — The Box Model

> [!story]
> Divya makes a menu card. She sets `width: 100%`, adds some padding, and the card sticks out past the edge of the phone. "But I said 100%!" Every element is a box, and boxes have layers.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| A framed photo on the wall | content, padding, border, margin | 4.1 |
| Why the card got too wide | `box-sizing: border-box` | 4.2 |
| Putting the card in the middle | `max-width` + `margin: auto` | 4.3 |

### Lab 4.1 — Four Layers

```text
┌──────────── margin (space outside) ────────────┐
│  ┌────────── border (the frame) ───────────┐   │
│  │  ┌────── padding (space inside) ─────┐  │   │
│  │  │        content (the text)         │  │   │
│  │  └───────────────────────────────────┘  │   │
│  └─────────────────────────────────────────┘   │
└────────────────────────────────────────────────┘
```

> [!analogy] A framed photo
> The photo is the **content**. The white mount around it is **padding**. The wooden frame is the **border**. The gap between this frame and the next one on the wall is the **margin**.

Change the numbers and watch each layer:

```html
<style>
  .card {
    background: cornsilk;
    padding: 20px;                 /* inside the frame */
    border: 4px solid saddlebrown; /* the frame: width, style, colour */
    margin: 16px;                  /* outside the frame */
    border-radius: 12px;           /* rounded corners */
  }
</style>
<div class="card">Masala tea · ₹12</div>
<div class="card">Filter coffee · ₹15</div>
```

> [!tip]
> `padding: 10px 20px` = 10px top and bottom, 20px left and right. `padding: 5px 10px 15px 20px` = top, right, bottom, left (clockwise, like a clock from 12).

### Lab 4.2 — The `border-box` Fix

By default, `width` is the width of the **content only**. Padding and border are added on top. So `width: 100%` + `padding: 20px` = wider than 100%:

```html
<style>
  div { width: 100%; padding: 20px; border: 4px solid saddlebrown; margin-bottom: 8px; }
  .fixed { box-sizing: border-box; background: honeydew; }
  .broken { background: mistyrose; }
</style>
<div class="broken">content-box (default): sticks out on the right</div>
<div class="fixed">border-box: exactly 100%</div>
```

Almost every real website starts with this line, so `width` means the whole box:

```css
*, *::before, *::after { box-sizing: border-box; }
```

### Lab 4.3 — Centre a Box

```html
<style>
  * { box-sizing: border-box; }
  .card {
    max-width: 320px;   /* never wider than this... */
    margin: 0 auto;     /* ...and equal space left and right = centred */
    padding: 16px;
    background: cornsilk;
    border-radius: 12px;
  }
</style>
<div class="card">I stay in the middle and shrink on small phones.</div>
```

> [!ivlothaan]
> Every element is a box: content, padding, border, margin. Add `box-sizing: border-box` everywhere so widths behave. Centre a box with `max-width` + `margin: 0 auto`.

**→ Challenge: The Menu Card**

**→ Challenge: Spot the Bug: Too Wide**

---

## Chapter 5 — When Styles Fight

> [!story]
> Divya writes `.price { color: red; }`. The price stays black. She writes it again, lower down. Still black. Somewhere, another rule is winning the fight. CSS has clear rules for who wins.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| Two people give different orders | the cascade: later wins | 5.1 |
| The manager outranks the helper | specificity | 5.2 |

### Lab 5.1 — Later Wins (When Equal)

If two rules are equally specific, the one written **later** wins:

```html
<style>
  p { color: blue; }
  p { color: green; }   /* later: this wins */
</style>
<p>What colour am I?</p>
```

### Lab 5.2 — Specificity: Who Outranks Whom

A more specific selector wins, **no matter where it is written**:

| Selector | Rank |
|---|---|
| `p`, `li` (tag) | 1 point: helper |
| `.price` (class), `:hover` | 10 points: supervisor |
| `#total` (id) | 100 points: manager |
| `style="..."` on the tag | 1000 points: the owner |

```html
<style>
  #today .price { color: black; }  /* id + class = 110 points */
  .price { color: red; }           /* 10 points: loses */
  #today .price.sale { color: red; } /* 120 points: wins */
</style>
<div id="today">
  <p class="price">₹12 (stays black)</p>
  <p class="price sale">₹10 (red, because it is more specific)</p>
</div>
```

> [!mistake]
> Using `!important` to "win". `color: red !important;` beats everything, so the next person needs another `!important` to beat yours, and soon the whole file is shouting. Fix the selector instead, or avoid ids in CSS so ranks stay low and simple.

> [!tip]
> In the browser, right-click → **Inspect**. The Styles panel shows every rule for that element, and the losing ones are crossed out. That's how professionals solve "why isn't my CSS working?".

> [!ivlothaan]
> Higher rank wins (id > class > tag). Same rank? Later wins. Keep selectors simple (mostly classes), and you rarely fight at all.

**→ Challenge: Spot the Bug: Why Is It Still Black?**

---

## Chapter 6 — Flexbox: Things in a Row

> [!story]
> The nav links sit stacked on top of each other. Divya wants them in one neat row at the top, with even gaps. One line does it: `display: flex`.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| Glasses in a row on the counter | `display: flex`, `gap` | 6.1 |
| Spread out or bunched in the middle | `justify-content`, `align-items` | 6.2 |
| Too many glasses: start a new row | `flex-wrap` | 6.3 |

### Lab 6.1 — One Line: `display: flex`

`display: flex` goes on the **parent**. Its children line up in a row:

```html
<style>
  ul { display: flex; gap: 16px; list-style: none; padding: 0; }
  li { background: cornsilk; padding: 8px 12px; border-radius: 8px; }
</style>
<ul>
  <li>Menu</li>
  <li>Prices</li>
  <li>Order</li>
</ul>
```

> [!analogy]
> The parent is the counter. The children are the tea glasses. `display: flex` says "line them up". `gap` is the space between glasses.

### Lab 6.2 — Spread and Centre

```html
<style>
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: saddlebrown;
    color: white;
    padding: 12px 16px;
  }
  nav { display: flex; gap: 12px; }
  nav a { color: white; }
</style>
<header>
  <strong>Kavi Tea Kadai</strong>
  <nav><a href="#menu">Menu</a><a href="#order">Order</a></nav>
</header>
```

| Property | Moves items... | Try |
|---|---|---|
| `justify-content` | along the row (left ↔ right) | `start`, `center`, `end`, `space-between` |
| `align-items` | across the row (top ↕ bottom) | `start`, `center`, `end` |

The famous "centre anything" trick:

```html
<style>
  .offer { display: flex; justify-content: center; align-items: center; height: 160px; background: gold; }
</style>
<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>
```

### Lab 6.3 — Wrap to the Next Line

```html
<style>
  .menu { display: flex; flex-wrap: wrap; gap: 12px; }
  .item { flex: 1 1 140px; background: cornsilk; padding: 12px; border-radius: 8px; }
</style>
<div class="menu">
  <div class="item">Masala tea</div><div class="item">Ginger tea</div>
  <div class="item">Filter coffee</div><div class="item">Medu vada</div>
</div>
```

`flex: 1 1 140px` = "start at 140px, grow to fill space, shrink if needed". Narrow the window: items wrap onto new rows.

> [!ivlothaan]
> Row of things? `display: flex` on the parent + `gap`. Push apart: `justify-content: space-between`. Centre: `justify-content: center; align-items: center`. That's 80% of all layouts.

**→ Challenge: Nav Bar in One Row**

**→ Challenge: Centre the Offer**

---

## Chapter 7 — Grid: Rows and Columns

> [!story]
> The menu has 9 items. Divya wants a neat 3 × 3 board, like the photo frames on the kadai wall, with every box the same size. Flexbox is for one row. **Grid** is for rows *and* columns.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| A 3-column menu board | `grid-template-columns`, `fr` | 7.1 |
| As many columns as fit | `repeat(auto-fit, minmax())` | 7.2 |

### Lab 7.1 — Columns with `fr`

`fr` = a fraction of the free space. `1fr 1fr 1fr` = three equal columns:

```html
<style>
  .board { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 10px; }
  .board div { background: cornsilk; padding: 14px; border-radius: 8px; text-align: center; }
</style>
<div class="board">
  <div>Masala tea</div><div>Ginger tea</div><div>Lemon tea</div>
  <div>Filter coffee</div><div>Badam milk</div><div>Rose milk</div>
  <div>Medu vada</div><div>Samosa</div><div>Biscuit</div>
</div>
```

`repeat(3, 1fr)` is the short way to write `1fr 1fr 1fr`. Try `2fr 1fr 1fr` and see the first column grow.

### Lab 7.2 — As Many Columns as Fit

This one line makes a grid that adjusts to any screen, without media queries:

```html
<style>
  .board { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
  .board div { background: honeydew; padding: 14px; border-radius: 8px; }
</style>
<div class="board">
  <div>Tea</div><div>Coffee</div><div>Milk</div><div>Vada</div><div>Samosa</div>
</div>
```

> [!tip]
> Flexbox or grid? **One direction** (a nav bar, a row of buttons) → flexbox. **Rows and columns** (a card board, a page layout) → grid.

> [!ivlothaan]
> `display: grid` + `grid-template-columns: repeat(3, 1fr)` + `gap`. A perfect board in three lines.

**→ Challenge: The Menu Board Grid**

---

## Chapter 8 — Responsive: Phones First

> [!story]
> Most of Kavi's customers open the site on their phone, standing at the bus stop. A 3-column board on a 360px phone means tiny squashed boxes. The page must **change shape** with the screen.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| Tell the phone the real width | the viewport tag, fluid images | 8.1 |
| 1 column on phones, 3 on laptops | `@media (min-width: ...)` | 8.2 |

### Lab 8.1 — Two Lines Every Page Needs

Without this tag, phones pretend to be a 980px desktop and zoom out:

```html
<!-- goes in the <head> -->
<meta name="viewport" content="width=device-width, initial-scale=1">
```

```css
/* pictures never stick out of their box */
img { max-width: 100%; height: auto; }
```

### Lab 8.2 — Media Queries, Mobile First

Write the **phone** style first. Then add rules that apply only on wider screens:

```html
<style>
  .board { display: grid; grid-template-columns: 1fr; gap: 10px; }   /* phones: 1 column */
  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }

  @media (min-width: 600px) {          /* 600px and wider */
    .board { grid-template-columns: repeat(3, 1fr); }
  }
</style>
<div class="board">
  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>
</div>
```

This preview is wider than 600px, so you see 3 columns. Make your browser window narrow (or open it on your phone) and it becomes 1 column.

> [!analogy]
> Mobile first is like packing a small bag first: only the essentials. A bigger screen is a bigger bag, so you **add** things. Packing a suitcase and then squeezing it into a small bag is much harder.

> [!mistake]
> Forgetting the viewport `<meta>` tag. Your media queries look right but the phone still shows a tiny zoomed-out desktop page.

> [!ivlothaan]
> Viewport tag in the head. Phone styles first. `@media (min-width: 600px) { ... }` for bigger screens. That's responsive design.

**→ Challenge: Phone First**

---

## Chapter 9 — Polish: Variables and Smooth Changes

> [!story]
> Kavi decides the brand colour should be dark green, not brown. Divya has written `saddlebrown` in 14 places. With a CSS **variable**, it would be one change.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| One paint tin for the whole shop | custom properties `--brand` | 9.1 |
| Buttons that respond smoothly | `transition` | 9.2 |

### Lab 9.1 — Variables

Define once on `:root` (the whole page), use anywhere with `var()`:

```html
<style>
  :root { --brand: saddlebrown; --soft: cornsilk; }
  h1 { color: var(--brand); }
  button { background: var(--brand); color: white; border: 0; padding: 10px 16px; border-radius: 8px; }
  .card { background: var(--soft); border-left: 6px solid var(--brand); padding: 12px; margin: 12px 0; }
</style>
<h1>Kavi Tea Kadai</h1>
<div class="card">Today: ginger tea</div>
<button>Order now</button>
```

Change `--brand` to `darkgreen`. One edit, the whole page follows.

### Lab 9.2 — Transitions

A transition animates the change between two styles, for example normal → hover:

```html
<style>
  button {
    background: saddlebrown; color: white; border: 0; padding: 12px 20px; border-radius: 8px;
    transition: background 0.3s, transform 0.3s;
  }
  button:hover { background: darkgreen; transform: scale(1.05); }
</style>
<button>Order now</button>
```

`transition: background 0.3s` = "when the background changes, take 0.3 seconds".

> [!tip]
> Keep transitions short (0.15–0.3s). Slow animations feel broken. For bigger animations, see the **CSS Animations & Effects** track.

> [!ivlothaan]
> `--name: value` on `:root`, then `var(--name)` everywhere. `transition: property time` on the normal state, and the hover change becomes smooth.

**→ Challenge: One Brand Colour**

---

## Chapter 10 — Project: Style Kavi's Homepage

> [!story] The makeover
> Time to give the plain homepage its makeover. No new properties: everything from Chapters 1–9, put together. Divya's checklist is below.

**What you will learn in this chapter:**

| Kavi's kadai | CSS idea | Lab |
|---|---|---|
| Plan the look before you type | a style checklist | 10.1 |
| Do the makeover | everything from Chapters 1–9 | Project |

### Lab 10.1 — Divya's Style Checklist

```text
1. Variables   :root { --brand; --soft }       one place for colours
2. Base        * { box-sizing } body { font, line-height }
3. Header      flex: title left, nav right
4. Menu        grid: 1 column on phones, 3 on wide screens
5. Cards       padding, border-radius, background
6. Buttons     brand colour + hover transition
```

> [!tip]
> This checklist is also a great prompt for an AI tool. And because you know each line, you can check what it gives back: is there a viewport tag? Does it use `!important` everywhere? Is the text readable?

### Final Project — Style Kavi's Homepage

```html
<style>
  /* 1. variables  2. base  3. header  4. menu grid  5. cards  6. button */
</style>
<header>
  <h1>Kavi Tea Kadai</h1>
  <nav><a href="#menu">Menu</a> <a href="#order">Order</a></nav>
</header>
<main>
  <section id="menu" class="menu">
    <div class="card">Masala tea · ₹12</div>
    <div class="card">Filter coffee · ₹15</div>
    <div class="card">Medu vada · ₹10</div>
  </section>
  <button>Order now</button>
</main>
```

> [!ivlothaan]
> Variables, box sizing, readable text, a flex header, a responsive grid, cards and a smooth button. That's how real sites are styled, and you know every line. Next stop: JavaScript, to make it move.

**→ Challenge: Kavi's Homepage Makeover**
