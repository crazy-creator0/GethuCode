# CSS Fundamentals & Layout

## Chapter 1 — CSS Fundamentals: What CSS Does

> [!story] "It looks like a government notice"
> Kavi's homepage works. Everything is there: the menu, the prices, the order form. But Kavi's niece Divya opens it on her phone and laughs: "Chithappa, it looks like a government notice. Black text, white paper, nothing else."
> HTML decided **what** is on the page. Now CSS decides **how it looks**: colours, fonts, spacing, and where each box sits.

> [!analogy] Paint and furniture
> HTML is the shop building: walls, counter, shelves. CSS is the paint, the signboard colours and where the furniture goes. You can repaint the whole shop without moving a single wall.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Your First Rule | 1.1 |
| Where CSS Lives | 1.2 |
| Inheritance: Children Get Some Things Free | 1.3 |
| Browser Defaults, Comments, and DevTools | 1.4 |

### Lab 1.1 — Your First Rule

A CSS rule says **who** to style and **how**:

```text
h1 { color: brown; }
│     │      │
│     │      └─ value: what to set it to
│     └─ property: what to change
└─ selector: who to style

property: value;   ← together this is one "declaration"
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

One rule can hold many declarations, each ending with `;`. One selector list can style many things at once:

```html
<style>
  h1 {
    color: white;
    background: saddlebrown;
    padding: 12px;
    text-align: center;
  }
  h2, h3 { color: saddlebrown; }   /* comma = "and": both get it */
</style>
<h1>Kavi Tea Kadai</h1>
<h2>Menu</h2>
<h3>Hot drinks</h3>
```

| You write | It means |
|---|---|
| `p { ... }` | every `<p>` |
| `h2, h3 { ... }` | every `<h2>` **and** every `<h3>` |
| `color: brown;` | one declaration |
| `/* note */` | a comment: the browser ignores it |

> [!mistake]
> Forgetting the `;` between declarations. `color: white background: brown;` is read as one broken value, so **both** are ignored. A misspelled property (`colour: red`) is also silently ignored. CSS never shows an error on the page: the style just doesn't happen.

> [!ivlothaan]
> `selector { property: value; }`. That's the whole grammar of CSS. Everything else is learning which selectors and properties exist.

**→ Challenge: Paint the Signboard**

**→ Challenge: Spot the Bug: The Signboard Won't Change**

**→ Challenge: Group the Headings**

---

### Lab 1.2 — Where CSS Lives

There are three places to write CSS:

| Where | Looks like | Use it? |
|---|---|---|
| A separate file | `<link rel="stylesheet" href="style.css">` in the `<head>` | ✓ Real websites: one file styles every page, and the browser caches it |
| A `<style>` block in the page | `<style> h1 { color: brown; } </style>` | Good for one page, demos and learning |
| Inline on one tag | `<h1 style="color: brown">` | Avoid: hard to find, hard to override, can't do `:hover` or media queries |

A real project looks like this:

```text
kavi-kadai/
├── index.html      <link rel="stylesheet" href="css/style.css">
├── menu.html       <link rel="stylesheet" href="css/style.css">
└── css/
    └── style.css   h1 { color: saddlebrown; } ...
```

> [!analogy]
> A separate `style.css` file is like Kavi's paint plan pinned on the wall: every branch of the shop follows the same plan. Inline styles are like writing "paint this brown" on one single brick.

In these lessons you write CSS in a `<style>` block, so you can see the HTML and the CSS together.

> [!tip]
> The `<link>` goes in the `<head>`, so the styles load before the page is drawn. Put it at the bottom and the page flashes unstyled first.

**→ Challenge: Predict: Inline or <style>?**

---

### Lab 1.3 — Inheritance: Children Get Some Things Free

Some properties pass down from a parent to everything inside it. Set them once on `body`:

```html
<style>
  body { color: #3b2a1a; font-family: Georgia, serif; line-height: 1.6; }
  .box { border: 2px solid saddlebrown; padding: 8px; }
</style>
<div class="box">
  <h2>Menu</h2>
  <p>Every line here is brown and in Georgia, but <strong>only the box</strong> has a border.</p>
</div>
```

| Inherited (text stuff) | Not inherited (box stuff) |
|---|---|
| `color`, `font-family`, `font-size`, `font-weight` | `margin`, `padding`, `border` |
| `line-height`, `text-align`, `letter-spacing` | `background`, `width`, `height` |
| `list-style`, `cursor`, `visibility` | `display`, `position` |

Rule of thumb: **text** properties inherit, **box** properties don't. Imagine if `border` inherited: every word inside the box would get its own border.

You can force it either way with these keywords:

```html
<style>
  .card { color: darkgreen; border: 2px solid darkgreen; padding: 8px; }
  .card p { border: inherit; }      /* take the parent's border */
  .card em { color: initial; }      /* the property's initial value from the CSS spec (black for color) */
  .card strong { color: unset; }    /* inherited property → acts like inherit; others → like initial */
  .card a { color: revert; }        /* back to what the browser's own stylesheet says (blue link) */
</style>
<div class="card"><p>I copied the border. <em>initial</em>, <strong>unset</strong>, <a href="#">revert</a>.</p></div>
```

| Keyword | Sets the property to... |
|---|---|
| `inherit` | the parent's value |
| `initial` | the **spec's** initial value. Not the browser default! `display: initial` is `inline`, even on a `<div>` |
| `unset` | `inherit` for inherited properties, `initial` for the rest |
| `revert` | what the browser's (or user's) stylesheet would give: usually what people *mean* by "reset" |

> [!mistake]
> Buttons and inputs **don't** inherit the page font by default in most browsers. That's why forms look different. Fix it once: `button, input, select, textarea { font: inherit; }`.

**→ Challenge: The Button That Ignores the Font**

---

### Lab 1.4 — Browser Defaults, Comments, and DevTools

Even with no CSS, `<h1>` is big and bold, `<a>` is blue and underlined, `<ul>` has bullets and padding. That's the **browser's own stylesheet** (the "user agent stylesheet"). Your CSS sits on top of it.

```html
<style>
  /* Remove the default list look for a menu */
  ul { list-style: none; padding: 0; margin: 0; }
  /* Keep the default underline (so links look like links), just change colour and make it thicker */
  a { color: saddlebrown; text-decoration-thickness: 2px; }
  /* Removing it is a different property: only do this where context makes the link obvious, like a nav bar */
  nav a { text-decoration: none; }
</style>
<ul><li>Masala tea</li><li>Filter coffee</li></ul>
<p><a href="#menu">See the full menu</a> (thicker underline)</p>
<nav><a href="#order">Order</a> (no underline, inside a nav)</nav>
```

**DevTools** is how professionals see what CSS is doing. Right-click anything → **Inspect**:

| Panel | Shows you |
|---|---|
| Elements | the live HTML; click a tag to select it |
| Styles | every rule that matches; losing rules are ~~crossed out~~; tick boxes turn rules off |
| Computed | the final value of every property, and which rule set it |
| Box model diagram | content, padding, border, margin with real numbers |

> [!tip]
> You can type new CSS straight into the Styles panel and see it at once. Nothing is saved, so experiment freely, then copy what works into your file.

> [!ivlothaan]
> Rules go in a `.css` file (or `<style>` while learning). Text styles flow down to children. The browser has its own defaults under yours. Inspect shows you everything.

**→ Challenge: Predict: Who Gets the Border?**

**→ Challenge: Remove the Browser Defaults**

---

## Chapter 2 — Cascade and Specificity: When Styles Fight

> [!story]
> Divya writes `.price { color: red; }`. The price stays black. She writes it again, lower down. Still black. Somewhere, another rule is winning the fight. CSS has clear, predictable rules for who wins: it's called the **cascade**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Cascade, Step by Step | 2.1 |
| Specificity: Count the Columns | 2.2 |
| `!important`, Inline Styles and `:where()` | 2.3 |
| Debugging "My CSS Isn't Working" | 2.4 |
| Cascade Layers: `@layer` | 2.5 |
| From Your Code to the Screen: Values and Errors | 2.6 |

> [!tip] Selectors you need for this chapter
> This chapter uses three kinds of selector: `p` (every `<p>`), `.price` (every element with `class="price"`) and `#today` (the element with `id="today"`). Chapter 3 covers every selector in depth. You learn **who wins** first, because it explains most "my CSS isn't working" moments.

### Lab 2.1 — The Cascade, Step by Step

When two declarations set the **same property** on the **same element**, the browser asks these questions in order and stops at the first one that decides:

```text
1. Origin + importance   Where does it come from, and is it !important?   (table below)
2. Context              Shadow DOM / web components (advanced)
3. Style attribute      style="..." beats selector rules of the same origin and importance
4. Layer                @layer order (normal: later layer wins; !important: EARLIER layer wins)
5. Specificity          Which selector is more specific?
6. Order                Still equal? The one written LATER wins
```

Origins, weakest to strongest, and how `!important` flips them:

| Rank | Who wrote it |
|---|---|
| 1 (weakest) | browser default (user-agent) normal |
| 2 | user stylesheet normal (settings / extensions a reader adds) |
| 3 | **author** (you, the website) normal |
| 4 | CSS animations (`@keyframes` running) |
| 5 | author `!important` |
| 6 | user `!important`: a reader who needs big text can beat yours |
| 7 | browser `!important` |
| 8 (strongest) | CSS transitions while they run |

So "your CSS always wins" is not true: a reader's `!important` user style, and the browser's own important rules, beat yours. That's on purpose: it protects people who need a different look to read at all.

```html
<style>
  p { color: blue; }
  p { color: green; }      /* same specificity, later: this wins */
  .note { color: purple; } /* more specific than p: wins, wherever it is written */
</style>
<p>What colour am I? (green)</p>
<p class="note">And me? (purple)</p>
```

> [!tip]
> Only the **property** fights, not the whole rule. If one rule sets `color` and another sets `background`, both apply. The losing rule still gives every property that nobody else set.

**→ Challenge: Predict: A Tie on Specificity**

### Lab 2.2 — Specificity: Count the Columns

Every selector gets a score of three columns: **(ids, classes, tags)**. Compare left to right, like comparing cricket scores by wickets first:

| Selector | ids | classes / attributes / pseudo-classes | tags / pseudo-elements |
|---|---|---|---|
| `li` | 0 | 0 | 1 |
| `ul li` | 0 | 0 | 2 |
| `.price` | 0 | 1 | 0 |
| `li.price:hover` | 0 | 2 | 1 |
| `[type="email"]` | 0 | 1 | 0 |
| `#today .price` | 1 | 1 | 0 |
| `*`, `>`, `+`, `~` | 0 | 0 | 0 |

```playground cascade
```

**One id beats any number of classes**: `#a` (1,0,0) beats `.b.c.d.e.f.g` (0,6,0). It's not "points added up", it's columns.

```html
<style>
  #today .price { color: black; }      /* (1,1,0) */
  .price { color: red; }               /* (0,1,0): loses */
  #today .price.sale { color: red; }   /* (1,2,0): wins */
</style>
<div id="today">
  <p class="price">₹12 (stays black)</p>
  <p class="price sale">₹10 (red, because it is more specific)</p>
</div>
```

> [!analogy]
> Think of army ranks: one general (id) outranks any number of captains (classes), and one captain outranks any number of soldiers (tags). Only when the ranks are equal does "who spoke last" decide.

**→ Challenge: Predict: Which Rule Wins?**

**→ Challenge: Specificity showdown**

### Lab 2.3 — `!important`, Inline Styles and `:where()`

For your own CSS (the author origin), from weak to strong:

| Source | Strength |
|---|---|
| your normal rules | by layer, then specificity, then order |
| `style="..."` on the tag | beats every normal selector rule |
| your `!important` rules | beat your normal rules and inline styles |
| `style="... !important"` | beats your `!important` selector rules |

Above your `!important` there are still the user's and browser's important rules and running transitions (Lab 2.1). `!important` is strong, not all-powerful.

```html
<style>
  .btn { background: saddlebrown; color: white; padding: 8px 12px; border: 0; }
  .btn { background: darkgreen !important; }   /* the nuclear option */
  :where(.menu) a { color: steelblue; }        /* :where() counts as ZERO */
  a { color: crimson; }                         /* same (0,0,1), written later: wins */
</style>
<button class="btn" style="background: purple">I'm still green: !important beat inline</button>
<p class="menu"><a href="#">I'm crimson: :where() added nothing</a></p>
```

| Tool | Use it for |
|---|---|
| `!important` | almost never; utility classes like `.hidden { display: none !important; }` are the classic exception |
| inline `style` | values set by JavaScript (a progress bar width) |
| `:where(...)` | library/base styles that should be **easy to override** |
| `:is(...)` | same as `:where` but takes the highest specificity inside |

> [!mistake]
> Using `!important` to "win". The next person needs another `!important` to beat yours, and soon the whole file is shouting. Fix the selector instead, and keep selectors short (mostly one class) so ranks stay low and simple.

**→ Challenge: Win Without !important**

### Lab 2.4 — Debugging "My CSS Isn't Working"

```text
1. Is the CSS loaded at all?     DevTools → Network / is the <link> path right?
2. Does the selector match?      Inspect the element: is your rule in the Styles panel?
   └─ not there → typo in the selector, wrong class name, or the element isn't what you think
3. Is it crossed out?            Another rule won → look for the winner above it
4. Is the value valid?           A yellow ⚠ icon = invalid property or value
5. Does the property apply here? width on an inline span, z-index on a static box... (greyed out)
```

> [!tip]
> The **Computed** tab answers "what is the final value, and which rule set it?" Click the arrow next to a property to jump to the winning rule.

> [!ivlothaan]
> Importance, then specificity (ids, classes, tags in columns), then order. Keep selectors simple (mostly classes) and you rarely fight at all. When you do, Inspect shows the winner and the losers crossed out.

**→ Challenge: Spot the Bug: Why Is It Still Black?**

**→ Challenge: Review: The !important Pile**

---

### Lab 2.5 — Cascade Layers: `@layer`

Layers let you decide the order of **whole groups** of CSS, before specificity is even looked at:

```html
<style>
  @layer reset, base, components, utilities;   /* order: later layer wins (for normal declarations) */

  @layer base       { a { color: steelblue; } }
  @layer components { #menu a { color: crimson; } }      /* high specificity... */
  @layer utilities  { .text-brown { color: saddlebrown; } }  /* ...still loses to a later layer */
  p a { text-decoration-thickness: 2px; }                 /* unlayered: beats every layer */
</style>
<nav id="menu"><a href="#" class="text-brown">Brown: the utilities layer beats an id in an earlier layer</a></nav>
```

| Rule | For normal declarations | For `!important` declarations |
|---|---|---|
| Two layers | the **later** layer wins | the **earlier** layer wins (reversed!) |
| Layered vs unlayered | **unlayered** CSS wins | **layered** `!important` wins |
| Inside one layer | specificity, then order | specificity, then order |

`revert-layer` rolls a property back to what the **previous layer** set, like an undo for one layer.

> [!mistake]
> "My utilities are in the last layer, so they always win." Not against unlayered CSS, and not when someone writes `!important` in an earlier layer. Layers are powerful because the rules are strict: learn the table, don't guess.

**→ Challenge: Predict: Layer or Specificity?**

**→ Challenge: Put the Layers in Order**

### Lab 2.6 — From Your Code to the Screen: Values and Errors

| Value | What it is | Example for `width: 50%` |
|---|---|---|
| specified | what the cascade picked (or inherited / initial) | `50%` |
| computed | made absolute where possible, before layout | `50%` (still relative) |
| used | after layout, in real pixels | `400px` |
| actual | after rounding to device pixels | `400px` |

DevTools **Computed** shows mostly the used/resolved values.

**Error handling.** CSS is forgiving by design: one bad piece is dropped, the rest keeps working.

| Mistake | What the browser drops |
|---|---|
| unknown property `colr: red` | that one declaration |
| bad value `width: big` | that declaration (the earlier valid one stays) |
| unknown selector in a list `a, b:fake-thing { }` | the **whole rule** (wrap it in `:is()` to make it forgiving) |
| missing `}` | everything until the parser recovers: often the rest of the file |
| `color: var(--missing)` | valid at parse time, so it can't fall back to the line above: it becomes `unset` at computed time |

> [!tip]
> **Scoping proximity:** with `@scope` (Chapter 13), when two scoped rules tie on specificity, the one whose scope root is *closer* to the element wins. Without `@scope`, DOM closeness never matters in CSS, only the cascade steps above.

> [!ivlothaan]
> Predicting the winner: origin and importance, then layers, then specificity (`:is()` takes its biggest argument, `:where()` is zero), then order. Bad CSS is silently dropped, so if a style "does nothing", look for a ⚠ in DevTools.

**→ Challenge: Predict: color: initial**

---

## Chapter 3 — Selectors and Pseudo-classes

> [!story]
> Divya wants **today's special** to stand out in yellow. But there are five menu items, and `li { ... }` paints all of them. How do you point at just one? Selectors are the "pointing finger" of CSS.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Tag, Class, Id and Combos | 3.1 |
| Family Selectors (Combinators) | 3.2 |
| States: `:hover`, `:focus-visible` and Friends | 3.3 |
| Position and Logic: `:nth-child`, `:not`, `:has` | 3.4 |
| Attributes and Pseudo-Elements | 3.5 |
| Nesting, `:focus-within` and Filtered `:nth-child` | 3.6 |
| Specificity of `:is()`, `:not()`, `:has()`, `:where()`, and Shorthand Resets | 3.7 |

### Lab 3.1 — Tag, Class, Id and Combos

```html
<style>
  li { color: #444; }                  /* every li */
  .special { background: gold; }       /* anything with class="special" */
  #title { color: saddlebrown; }       /* only id="title" */
  li.hot { color: crimson; }           /* li that ALSO has class hot (no space!) */
  .special.hot { font-weight: bold; }  /* has BOTH classes */
</style>
<h2 id="title">Menu</h2>
<ul>
  <li>Masala tea</li>
  <li class="special hot">Ginger tea (today's special!)</li>
  <li class="hot">Filter coffee</li>
  <li>Rose milk</li>
</ul>
```

| Selector | Picks | Real-world use |
|---|---|---|
| `p` | every `<p>` | base text styles |
| `.btn` | every element with `class="btn"` | buttons, cards, badges: **most styling** |
| `#menu` | the one element with `id="menu"` | rarely in CSS; ids are for links and JS |
| `*` | everything | resets like `* { box-sizing: border-box; }` |
| `a.btn` | `<a>` that has class `btn` | a link that looks like a button |
| `.btn.big` | has both classes | variants: a big button |

> [!analogy]
> - Tag `li` = "everyone wearing the shop uniform".
> - Class `.special` = "everyone with a gold badge". Many people can wear it, and one person can wear many badges: `class="special hot"`.
> - Id `#title` = "the person named Kavi". Only one per page.

> [!tip]
> Use **classes** for almost all styling. Ids win fights too easily (Chapter 2), which makes them hard to override later.

**→ Challenge: Today's Special**

### Lab 3.2 — Family Selectors (Combinators)

The symbol **between** two selectors says how they are related:

```html
<style>
  .menu li { color: saddlebrown; }        /* space: any li INSIDE .menu (any depth) */
  .menu > li { font-weight: bold; }       /* >: only DIRECT children */
  h2 + p { font-style: italic; }          /* +: the p RIGHT AFTER an h2 */
  h2 ~ p { color: #555; }                 /* ~: every p AFTER an h2, same parent */
</style>
<h2>Menu</h2>
<p>Hot and fresh. (right after h2: italic)</p>
<p>Prices include GST. (later sibling: grey)</p>
<ul class="menu">
  <li>Tea
    <ul><li>Masala (inside, but not a direct child)</li></ul>
  </li>
  <li>Coffee</li>
</ul>
```

| Combinator | Name | Means |
|---|---|---|
| `A B` (space) | descendant | B anywhere inside A |
| `A > B` | child | B directly inside A |
| `A + B` | next sibling | B immediately after A |
| `A ~ B` | later siblings | any B after A, same parent |

> [!mistake]
> A space changes everything. `li.special` = an li with the class. `li .special` (space) = something with the class **inside** an li. Read selectors right to left: "a `.special`... that is inside an `li`".

**→ Challenge: Predict: Which Items Turn Red?**

### Lab 3.3 — States: `:hover`, `:focus-visible` and Friends

A **pseudo-class** (one colon) matches an element only in a certain state. Hover, then press Tab to move through the controls:

```html
<style>
  a, button { color: saddlebrown; }
  a:hover { background: cornsilk; }
  button:hover { background: saddlebrown; color: white; }
  a:focus-visible, button:focus-visible { outline: 3px solid darkorange; outline-offset: 2px; }
  input:checked + label { font-weight: bold; color: darkgreen; }
  button:disabled { opacity: .5; cursor: not-allowed; }
  input:invalid { border-color: crimson; }
</style>
<p><a href="#menu">Menu</a> · <button>Order</button> · <button disabled>Sold out</button></p>
<p><input type="checkbox" id="g"><label for="g">Extra ginger</label></p>
<p><input type="email" value="not-an-email"></p>
```

| Pseudo-class | Matches when | Real-world use |
|---|---|---|
| `:hover` | the mouse is over it | link and button feedback (phones have no hover!) |
| `:focus-visible` | focused **by keyboard** | the focus ring keyboard users need |
| `:focus` | focused any way (click, tap, Tab) | form fields being typed in |
| `:active` | being pressed | a "pushed" button look |
| `:checked` | a checkbox/radio is ticked | custom toggles, highlight choice |
| `:disabled` | a control is disabled | greyed-out buttons |
| `:invalid` / `:valid` | the field fails/passes HTML rules | red border on a wrong email |
| `:visited` | a link already visited | (only colour can change, for privacy) |

> [!mistake]
> `outline: none` on focus "because it looks ugly". Keyboard users then can't see where they are. Never remove it without giving a clear `:focus-visible` style instead.

**→ Challenge: Hover the Links**

**→ Challenge: Predict: :focus or :focus-visible?**

### Lab 3.4 — Position and Logic: `:nth-child`, `:not`, `:has`

```html
<style>
  li { padding: 6px; }
  li:first-child { font-weight: bold; }
  li:last-child { border-bottom: 2px solid saddlebrown; }
  li:nth-child(even) { background: cornsilk; }   /* zebra stripes */
  li:not(.sold) { color: #222; }
  li.sold { color: #999; text-decoration: line-through; }
  ul:has(.sold) { outline: 1px dashed crimson; }  /* a list that CONTAINS a sold-out item */
</style>
<ul>
  <li>Masala tea ₹12</li><li>Ginger tea ₹15</li>
  <li class="sold">Rose milk ₹20</li><li>Filter coffee ₹15</li>
</ul>
```

| Selector | Picks | Example use |
|---|---|---|
| `:first-child`, `:last-child` | first / last inside the parent | remove the last divider line |
| `:nth-child(2)` | the 2nd | highlight one item |
| `:nth-child(odd)` / `(even)` | every other one | zebra table rows |
| `:nth-child(3n)` | every 3rd | every 3rd card |
| `:not(.x)` | everything except `.x` | style all but the active tab |
| `:has(img)` | a parent that **contains** a match | a card with a photo gets a different layout |
| `:is(h1, h2, h3)` | any of these (short list) | `:is(h2, h3) a { ... }` |

> [!tip]
> `:nth-child` counts **all** siblings, whatever the tag. To count only `<p>`s among mixed tags, use `p:nth-of-type(2)`.

**→ Challenge: Zebra Price List**

**→ Challenge: Highlight Cards That Have a Sale**

### Lab 3.5 — Attributes and Pseudo-Elements

**Attribute selectors** pick by attributes. **Pseudo-elements** (two colons) style a *part* of an element, or add decoration that isn't in the HTML:

```html
<style>
  a[href^="https"]::after { content: " ↗"; }          /* external links get an arrow */
  a[href$=".pdf"]::after { content: " (PDF)"; }
  input[type="email"] { border: 2px solid steelblue; }
  li::marker { color: saddlebrown; }                    /* the bullet itself */
  p::first-line { font-weight: bold; }
  .price::before { content: "₹"; color: #888; }
  input::placeholder { color: #999; }
</style>
<p>Fresh masala tea every morning. Our tea leaves come from the Nilgiris and we boil them slowly with ginger and cardamom.</p>
<ul><li>Tea <span class="price">12</span></li><li>Coffee <span class="price">15</span></li></ul>
<p><a href="https://maps.google.com">Find us</a> · <a href="menu.pdf">Menu</a></p>
<input type="email" placeholder="you@example.com">
```

| Selector | Means |
|---|---|
| `[disabled]` | has the attribute |
| `[type="email"]` | attribute equals |
| `[href^="https"]` | starts with |
| `[href$=".pdf"]` | ends with |
| `[class*="btn"]` | contains |
| `::before` / `::after` | add content before/after (needs `content`) |
| `::marker`, `::placeholder`, `::selection`, `::first-line` | style a part |

> [!mistake]
> Putting important text in `::before` / `::after`. It can't be selected or copied, and screen readers may skip it. Use it for **decoration** (icons, arrows, quotes), never for real content like prices.

> [!ivlothaan]
> Classes for most things. A space means "inside", `>` means "directly inside". One colon = a state (`:hover`), two colons = a part (`::before`). Read selectors right to left.

**→ Challenge: Arrows and Rupees**

---

### Lab 3.6 — Nesting, `:focus-within` and Filtered `:nth-child`

**Native nesting** lets you write a component's rules in one block. `&` means "the selector I'm inside":

```html
<style>
  .card {
    background: cornsilk; padding: 12px; border-radius: 10px; max-width: 280px;
    & h3 { margin: 0 0 6px; color: saddlebrown; }   /* .card h3 */
    &:hover { outline: 2px solid peru; }            /* .card:hover */
    &.sold { opacity: .6; }                         /* .card.sold */
    @media (min-width: 600px) { padding: 20px; }    /* a media query inside a rule */
  }
  form:focus-within { outline: 3px solid darkorange; outline-offset: 4px; }  /* any field inside is focused */
  li:nth-child(odd of .veg) { background: honeydew; }                       /* count only .veg items */
</style>
<div class="card"><h3>Masala tea</h3>₹12</div>
<form style="margin:16px 4px"><label>Name <input></label> <label>Phone <input></label></form>
<ul><li class="veg">Vada</li><li>Egg puff</li><li class="veg">Samosa</li><li class="veg">Bajji</li></ul>
```

| Feature | Means | Support |
|---|---|---|
| `& child` / `&:hover` / `&.variant` | nested rules | all modern browsers since 2023 (Baseline) |
| `:focus-within` | the element **or anything inside it** has focus | long supported |
| `:nth-child(odd of .veg)` | count only the siblings that match `.veg` | Baseline 2023 |

> [!mistake]
> Nesting four or five levels deep because it's easy. `.page { & .menu { & ul { & li { & a {} } } } }` produces `.page .menu ul li a`: high specificity and tied to the exact HTML. Keep nesting to one or two levels; most rules should still be one class.

> [!tip]
> Selectors are read **right to left** by the browser and by your teammates. `.menu-link` is clearer and faster to override than `nav > ul > li:not(.x) > a`. A good selector names *what the thing is*, not *where it happens to sit*.

**→ Challenge: Stripes for the Right Rows**

### Lab 3.7 — Specificity of `:is()`, `:not()`, `:has()`, `:where()`, and Shorthand Resets

| Selector | Specificity |
|---|---|
| `:is(#a, .b) p` | takes its **most specific** argument: `#a` → (1,0,1) |
| `:not(.sold)` | like its argument: (0,1,0) |
| `.card:has(img)` | `.card` + `img` → (0,1,1) |
| `:where(#a, .b) p` | arguments count **zero** → (0,0,1) |

```html
<style>
  :is(#today, .menu) li { color: crimson; }  /* (1,0,1) even when it matched by .menu! */
  .menu .item { color: darkgreen; }           /* (0,2,0): loses */
</style>
<ul class="menu"><li class="item">Crimson: :is() counted the #today it didn't even use</li></ul>
```

**Shorthands reset everything they cover.** `background` sets *all* the background longhands, so a later shorthand wipes earlier details:

```html
<style>
  .hero { background-image: linear-gradient(peru, saddlebrown); height: 60px; color: white; padding: 8px; }
  .hero { background: saddlebrown; }   /* resets background-image to none! */
</style>
<div class="hero">The gradient is gone: the shorthand reset it</div>
```

Same trap with `font` (resets `line-height`), `margin`, `border`, `transition`, `animation`.

**→ Challenge: Predict: The Specificity of :is()**

---

## Chapter 4 — Colours, Typography and Units

> [!story]
> Mani, a regular customer, is 70. He says the text is too small, the grey is too faint and the lines are squashed together. Divya fixes it, and learns that "pretty" and "readable" must go together.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Colours | 4.1 |
| Fonts | 4.2 |
| Text Styling | 4.3 |
| Units | 4.4 |
| Modern Colour: `oklch()` and `color-mix()` | 4.5 |
| Wrapping, Variable Fonts and Font Loading | 4.6 |

### Lab 4.1 — Colours

```html
<style>
  .a { background: saddlebrown; }             /* a name (about 140 exist) */
  .b { background: #8b4513; }                 /* hex: red, green, blue as 00-ff */
  .c { background: rgb(139 69 19); }          /* rgb: 0-255 each */
  .d { background: hsl(25 76% 31%); }         /* hue (0-360), saturation, lightness */
  .e { background: rgb(139 69 19 / 50%); }    /* half see-through */
  div { color: white; padding: 8px; margin: 4px 0; border-radius: 6px; }
</style>
<div class="a">name</div>
<div class="b">hex #8b4513</div>
<div class="c">rgb(139 69 19)</div>
<div class="d">hsl(25 76% 31%)</div>
<div class="e">rgb with 50% opacity</div>
```

| Format | Good for |
|---|---|
| names (`saddlebrown`) | quick tests and learning |
| hex (`#8b4513`, short `#fff`) | what designers hand you |
| `hsl()` | making shades: keep the hue, change lightness (`31%` → `90%` = a pale tint) |
| `/ 50%` alpha | overlays, soft shadows |
| `currentColor` | "use my text colour" for borders and icons |
| `transparent` | invisible borders and backgrounds |

**Contrast** is not decoration, it's whether people can read you. Text needs a contrast ratio of at least **4.5 : 1** with its background (3 : 1 for large text). DevTools shows the ratio when you click a colour in the Styles panel.

```html
<style>
  p { padding: 8px; }
  .bad { color: #bbb; background: white; }   /* about 1.9 : 1: fails */
  .good { color: #555; background: white; }  /* about 7.5 : 1: passes */
</style>
<p class="bad">Light grey looks "clean" but Mani can't read it.</p>
<p class="good">Dark grey on white: easy for everyone.</p>
```

> [!mistake]
> Using colour alone to show meaning ("items in red are sold out"). People with colour blindness can't see it. Add a word or icon too: "Sold out".

**→ Challenge: Colours That Work for You**

### Lab 4.2 — Fonts

```html
<style>
  body { font-family: system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
  h1 { font-family: Georgia, "Times New Roman", serif; font-weight: 700; }
  .light { font-weight: 300; }
  .italic { font-style: italic; }
  .mono { font-family: ui-monospace, Consolas, monospace; }
</style>
<h1>Kavi Tea Kadai</h1>
<p>Body text in the phone's own font: fast and familiar.</p>
<p class="light">Light weight 300</p>
<p class="italic">Italic for a quote</p>
<p class="mono">Bill no: 00451</p>
```

`font-family` is a **fallback list**: the first font the device has wins. Always end with a generic family: `serif`, `sans-serif`, `monospace` or `system-ui`. Names with spaces need quotes.

| Property | Values | Use |
|---|---|---|
| `font-family` | a list ending in a generic | brand and body fonts |
| `font-size` | `1rem`, `1.25rem`... | size |
| `font-weight` | `400` normal, `700` bold, `100`–`900` | headings, emphasis |
| `font-style` | `italic`, `normal` | quotes |
| `font` | shorthand: `italic 700 1.2rem/1.4 Georgia, serif` | everything at once |

Web fonts (like Google Fonts) are downloaded files:

```css
@font-face {
  font-family: "Kavi Sans";
  src: url("fonts/kavi-sans.woff2") format("woff2");
  font-display: swap;   /* show fallback text first, swap when loaded */
}
body { font-family: "Kavi Sans", system-ui, sans-serif; }
```

> [!tip]
> Every web font is a download. Two families (one for headings, one for body) is plenty. `font-display: swap` stops invisible text while it loads.

**→ Challenge: A Safe Font Stack**

### Lab 4.3 — Text Styling

```html
<style>
  body { font-size: 1.125rem; line-height: 1.6; color: #222; }
  h2 { text-align: center; text-transform: uppercase; letter-spacing: 0.1em; }
  .lead { max-width: 60ch; }                         /* comfortable line length */
  .old { text-decoration: line-through; color: #888; }
  a { text-decoration-thickness: 2px; text-underline-offset: 3px; }
  .url { overflow-wrap: anywhere; }                  /* long words break instead of overflowing */
  .one-line { white-space: nowrap; overflow: hidden; text-overflow: ellipsis; width: 200px; border: 1px dashed #ccc; }
</style>
<h2>Today's menu</h2>
<p class="lead">Fresh masala tea from 6 AM. Ginger, cardamom and a little love in every glass. Ask for extra strong if you need to wake up!</p>
<p>Ginger tea <span class="old">₹15</span> ₹12 · <a href="#order">Order now</a></p>
<p class="url">https://kavi-tea-kadai.example.com/menu/special/ginger-tea-with-extra-cardamom</p>
<p class="one-line">This long title is cut with three dots at the end</p>
```

| Property | Does | Real-world use |
|---|---|---|
| `line-height` | space per line (use a number like `1.5`, no unit) | readable paragraphs |
| `text-align` | `left`, `center`, `right`, `justify` | centred headings |
| `text-transform` | `uppercase`, `capitalize` | buttons, labels (HTML text stays normal for screen readers) |
| `letter-spacing` | space between letters | uppercase headings look better spaced |
| `text-decoration` | `underline`, `line-through`, `none` | old prices, links |
| `max-width: 60ch` | about 60 characters per line | articles: long lines are tiring |
| `overflow-wrap: anywhere` | break long words/URLs | stops phones scrolling sideways |
| `text-overflow: ellipsis` | `...` on cut text (needs `nowrap` + `overflow: hidden`) | card titles |

> [!mistake]
> `text-align: justify` on narrow phone columns creates big ugly gaps between words. Keep body text left-aligned.

**→ Challenge: Comfortable Reading**

### Lab 4.4 — Units

| Unit | Means | Good for |
|---|---|---|
| `px` | fixed screen pixels | borders, shadows, tiny details |
| `rem` | × the **root** (`<html>`) font size, usually 16px | font sizes, spacing: respects the reader's settings |
| `em` | × the **element's own** font size | padding on buttons that should grow with their text |
| `%` | share of the parent | widths |
| `vw` / `vh` | 1% of the viewport width / height | full-screen sections (`100dvh` on phones) |
| `ch` | width of the "0" character | line length (`max-width: 65ch`) |
| `fr` | share of free space in a grid | grid columns (Chapter 7) |

```html
<style>
  h1 { font-size: 2.5rem; }                         /* 2.5 × 16 = 40px */
  p  { font-size: 1.125rem; }                       /* 18px */
  .btn { font-size: 1.25rem; padding: 0.5em 1em; }  /* padding grows with this button's text */
  .bar { width: 60%; background: gold; padding: 0.5rem; }
  .fluid { font-size: clamp(1.5rem, 4vw, 3rem); }   /* min, preferred, max */
</style>
<h1>Kavi Tea Kadai</h1>
<p>Text in rem respects the reader's settings.</p>
<button class="btn">Order</button>
<div class="bar">60% of the width</div>
<p class="fluid">I grow with the window, but never below 1.5rem or above 3rem.</p>
```

`clamp(min, preferred, max)` gives **fluid** sizes: a heading that is smaller on phones and bigger on laptops, with no media query.

> [!mistake]
> Font sizes in `px` everywhere. If Mani sets his phone to "large text", `rem` sizes grow and `px` sizes mostly don't. Use `rem` for text.

> [!mistake]
> `em` compounds: a list with `font-size: 1.2em` inside another such list is 1.2 × 1.2 = 1.44 times bigger. That's why `rem` is usually safer for font sizes.

> [!ivlothaan]
> Colours: hex or hsl, with strong contrast. Fonts: a list that ends in a generic family. Text: `line-height: 1.5`ish, `max-width: 60ch`. Sizes: `rem` for text, `clamp()` for fluid headings.

**→ Challenge: Readable for Mani**

**→ Challenge: A Title That Grows**

**→ Challenge: Predict: How Big Is 1.5rem?**

**→ Challenge: Calculate: em Inside em**

---

### Lab 4.5 — Modern Colour: `oklch()` and `color-mix()`

```html
<style>
  .row { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 10px; }
  .row div { width: 70px; height: 50px; border-radius: 8px; color: white; font: 12px system-ui; display: grid; place-items: center; }
  /* hsl: same "lightness" number, very different real brightness */
  .h1 { background: hsl(60 100% 40%); }  .h2 { background: hsl(240 100% 40%); }
  /* oklch: lightness matches what eyes see, so these look equally bright */
  .o1 { background: oklch(55% 0.15 100); } .o2 { background: oklch(55% 0.15 265); }
  /* color-mix: tints and shades from one brand colour */
  :root { --brand: saddlebrown; }
  .m1 { background: color-mix(in oklch, var(--brand), white 30%); }
  .m2 { background: var(--brand); }
  .m3 { background: color-mix(in oklch, var(--brand), black 30%); }
</style>
<div class="row"><div class="h1">hsl 40%</div><div class="h2">hsl 40%</div></div>
<div class="row"><div class="o1">oklch 55%</div><div class="o2">oklch 55%</div></div>
<div class="row"><div class="m1">tint</div><div class="m2">brand</div><div class="m3">shade</div></div>
```

| Function | Why use it | Support |
|---|---|---|
| `oklch(L C H)` | Lightness, Chroma (colourfulness), Hue that match human perception: building palettes with even contrast is easier | Baseline 2023 |
| `color-mix(in oklch, a, b 30%)` | hover shades and tints from one token, no extra hex codes | Baseline 2023 |
| `hsl()` | familiar, fine for quick work | everywhere |

> [!tip]
> Keep a plain fallback for very old browsers: write `background: #a0522d;` on the line **before** `background: color-mix(...)`. A browser that doesn't understand the second line ignores it and keeps the first.

**→ Challenge: Shades From One Colour**

### Lab 4.6 — Wrapping, Variable Fonts and Font Loading

```html
<style>
  h2 { text-wrap: balance; max-width: 22ch; }     /* even lines in headings */
  .pre { white-space: pre-line; }                  /* keep line breaks from the HTML */
  .code { overflow-wrap: anywhere; }               /* break long URLs anywhere */
  .tamil { word-break: keep-all; }                  /* don't split words mid-way (CJK rules) */
  .var { font-family: system-ui; font-weight: 350; }
</style>
<h2>Kavi's famous ginger tea is back at the counter this week</h2>
<p class="pre">Kavi Tea Kadai
Near the bus stand
Open 6 AM to 10 PM</p>
<p class="code">https://kavi-tea-kadai.example.com/menu?item=ginger-tea&amp;size=large&amp;sugar=less</p>
<p class="var">A variable font can use any weight, like 350, from one file.</p>
```

| Property | Values | Use |
|---|---|---|
| `white-space` | `normal`, `nowrap`, `pre`, `pre-line`, `pre-wrap` | addresses, poems, code |
| `overflow-wrap` | `normal`, `break-word`, `anywhere` | long URLs and IDs |
| `word-break` | `normal`, `break-all`, `keep-all` | language-specific breaking |
| `text-wrap` | `wrap`, `balance` (headings), `pretty` (paragraphs, newer) | nicer line breaks; `balance` is Baseline 2024, treat `pretty` as optional |
| `hyphens: auto` | needs `lang` on `<html>` | justified narrow text |

**Font loading.** A web font is a download. Until it arrives, the browser either hides the text (FOIT) or shows a fallback (FOUT):

```css
@font-face {
  font-family: "Kavi Sans";
  src: url("/fonts/kavi-sans-var.woff2") format("woff2");
  font-weight: 100 900;          /* one variable file covers every weight */
  font-display: swap;            /* show fallback text now, swap when loaded */
}
```

> [!tip]
> **Font metrics:** fonts have different heights and widths, so when the web font swaps in, text can jump. Pick a fallback that's close in size, and keep `line-height` unitless (`1.5`) so it scales with any font.

**→ Challenge: The Address and the Long Link**

---

## Chapter 5 — Box Model and Normal Flow

> [!story]
> Divya makes a menu card. She sets `width: 100%`, adds some padding, and the card sticks out past the edge of the phone. "But I said 100%!" Every element is a box, and boxes have layers.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Four Layers | 5.1 |
| The `border-box` Fix | 5.2 |
| `display`: How a Box Behaves | 5.3 |
| Sizes, Overflow and Centring | 5.4 |
| Margin Collapse and Outline | 5.5 |
| Formatting Contexts and `display: flow-root` | 5.6 |
| Intrinsic Sizing: `min-content`, `max-content`, `fit-content` | 5.7 |

### Lab 5.1 — Four Layers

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
> The photo is the **content**. The white mount around it is **padding**. The wooden frame is the **border**. The gap between this frame and the next one on the wall is the **margin**. The background colour fills content + padding, never the margin.

```html
<style>
  .card {
    background: cornsilk;
    padding: 20px;                 /* inside the frame */
    border: 4px solid saddlebrown; /* width, style, colour */
    margin: 16px;                  /* outside the frame */
    border-radius: 12px;           /* rounded corners */
  }
  .dashed { border: 3px dashed darkgreen; border-left-width: 10px; }
</style>
<div class="card">Masala tea · ₹12</div>
<div class="card dashed">Filter coffee · ₹15</div>
```

The shorthand values go **clockwise from the top**, like a clock from 12:

| You write | Top | Right | Bottom | Left |
|---|---|---|---|---|
| `padding: 10px` | 10 | 10 | 10 | 10 |
| `padding: 10px 20px` | 10 | 20 | 10 | 20 |
| `padding: 5px 10px 15px` | 5 | 10 | 15 | 10 |
| `padding: 5px 10px 15px 20px` | 5 | 10 | 15 | 20 |

One side only: `padding-top`, `margin-left`, `border-bottom: 2px solid`. Border styles: `solid`, `dashed`, `dotted`, `double`, `none`.

> [!tip]
> Logical sides work for every language direction: `margin-inline` = left + right, `margin-block` = top + bottom, `padding-inline-start` = the side where text starts. Modern CSS uses them more and more.

**→ Challenge: The Tea Ticket**

### Lab 5.2 — The `border-box` Fix

By default, `width` is the width of the **content only**. Padding and border are added on top. So `width: 100%` + `padding: 20px` = wider than 100%:

```html
<style>
  div { width: 100%; padding: 20px; border: 4px solid saddlebrown; margin-bottom: 8px; }
  .fixed { box-sizing: border-box; background: honeydew; }
  .broken { background: mistyrose; }
</style>
<div class="broken">content-box (default): 100% + 40px padding + 8px border. Sticks out.</div>
<div class="fixed">border-box: exactly 100%, padding goes inside.</div>
```

```playground box
```

Almost every real website starts with this rule, so `width` means the whole box:

```css
*, *::before, *::after { box-sizing: border-box; }
```

**→ Challenge: The Menu Card**

**→ Challenge: Spot the Bug: Too Wide**

**→ Challenge: Calculate: How Wide Is the Box?**

**→ Challenge: Box model overflow bug**

### Lab 5.3 — `display`: How a Box Behaves

```html
<style>
  .block { display: block; background: cornsilk; margin: 4px 0; }
  .inline { display: inline; background: gold; padding: 8px; margin: 20px; }  /* vertical margin ignored! */
  .tag { display: inline-block; background: darkgreen; color: white; padding: 4px 10px; border-radius: 99px; margin: 4px; }
  .gone { display: none; }
</style>
<div class="block">block: full width, starts a new line</div>
<div class="block">block: stacks under the one above</div>
<p>Text with an <span class="inline">inline span</span> sits in the line.</p>
<p><span class="tag">Hot</span><span class="tag">Vegan</span><span class="tag">New</span></p>
<p>Hidden: <span class="gone">you can't see me</span>(nothing here)</p>
```

| `display` | Behaves like | Width/height? | Example tags |
|---|---|---|---|
| `block` | a shelf: full width, new line | ✓ | `div`, `p`, `h1`, `section` |
| `inline` | a word in a sentence | ✗ ignored; vertical margin ignored | `span`, `a`, `strong` |
| `inline-block` | a word you can size | ✓ | badges, tags, small buttons |
| `none` | not there at all (no space, hidden from screen readers) | | closed menus |
| `flex` / `grid` | a layout container | ✓ | Chapters 6 and 7 |

| Hiding method | Takes space? | Screen readers? | Use |
|---|---|---|---|
| `display: none` | no | hidden | closed menus, tabs |
| `visibility: hidden` | yes | hidden | keep the layout steady |
| `opacity: 0` | yes | **still read** | fade animations |
| `.visually-hidden` class | no | **read** | labels only screen readers need |

**→ Challenge: Badges in a Line**

### Lab 5.4 — Sizes, Overflow and Centring

```html
<style>
  * { box-sizing: border-box; }
  .card {
    max-width: 320px;    /* never wider than this... */
    margin: 0 auto;      /* ...and equal space left and right = centred */
    padding: 16px;
    background: cornsilk;
    border-radius: 12px;
  }
  .note { height: 60px; overflow: auto; border: 1px solid #ccc; margin-top: 12px; padding: 6px; }
  .hero { min-height: 120px; background: saddlebrown; color: white; margin-top: 12px; padding: 12px; }
</style>
<div class="card">I stay in the middle and shrink on small phones.</div>
<div class="note">A box with a fixed height. When the text is longer than the box, overflow: auto adds a scrollbar instead of spilling out over the next thing on the page.</div>
<div class="hero">min-height: at least 120px, but grows if the content needs more.</div>
```

| Property | Means | Use |
|---|---|---|
| `width` / `height` | exact size | images, icons |
| `max-width` | never wider than | cards, page content: `max-width: 1100px` |
| `min-height` | at least this tall, can grow | hero sections (prefer it over `height`) |
| `overflow: hidden` | cut off what spills | rounded image corners |
| `overflow: auto` | scrollbar only if needed | code boxes, wide tables |
| `margin: 0 auto` | centre a **block** with a width | page containers |
| `text-align: center` | centre the **inline content** inside | headings, buttons' text |

> [!mistake]
> Setting a fixed `height` on boxes with text. When the text grows (a translation, a bigger font for Mani), it spills out. Use `min-height` or no height at all; let content decide.

**→ Challenge: The Card That Stays in the Middle**

### Lab 5.5 — Margin Collapse and Outline

When two block margins touch **vertically**, they don't add up: the bigger one wins.

```html
<style>
  .a { margin-bottom: 30px; background: cornsilk; }
  .b { margin-top: 20px; background: honeydew; }
</style>
<div class="a">margin-bottom: 30px</div>
<div class="b">margin-top: 20px. The gap is 30px, not 50px.</div>
```

| Margins collapse... | They don't collapse... |
|---|---|
| between stacked block siblings (top/bottom) | left/right margins |
| between a parent and its first/last child (no border/padding between) | inside flex and grid containers |

> [!tip]
> Many teams only use `margin-bottom` (or flex/grid `gap`) for spacing, so they never have to think about collapsing.

`outline` draws a line **outside** the border that takes no space. That's why browsers use it for focus rings, and why it's perfect for debugging:

```css
/* temporary: see every box on the page */
* { outline: 1px solid red; }
```

> [!ivlothaan]
> Every element is a box: content, padding, border, margin. `box-sizing: border-box` everywhere. Block = shelf, inline = word, inline-block = word with a size. Centre with `max-width` + `margin: 0 auto`. Let height grow.

**→ Challenge: Predict: The Gap Between Two Boxes**

---

### Lab 5.6 — Formatting Contexts and `display: flow-root`

A **block formatting context** (BFC) is a mini-layout that keeps its insides to itself: floats inside it are contained, and its children's margins don't collapse through it.

```html
<style>
  .card { background: cornsilk; border: 2px solid peru; margin-bottom: 16px; }
  .pic { float: left; width: 90px; height: 110px; background: peru; margin: 6px; }
  .fixed { display: flow-root; }  /* new BFC: the card now wraps the float */
</style>
<div class="card"><div class="pic"></div>Without a BFC the photo hangs out below the card.</div>
<div class="card fixed"><div class="pic"></div>With display: flow-root the card grows to contain it.</div>
```

| Creates a new BFC | Typical use |
|---|---|
| `display: flow-root` | ✓ the clean, intention-revealing way |
| `overflow: hidden / auto` | works, but clips shadows and focus rings |
| `display: flex` / `grid` (for their items) | items are their own contexts |
| `position: absolute / fixed`, `float` | side effect |

**Inline formatting context:** text, `<span>`s and `inline-block`s sit on **line boxes**. That's why an `<img>` (inline) has a small gap under it: it sits on the text baseline, leaving room for letters like "g". Fix it with `img { display: block; }` or `vertical-align: middle`.

**Containing block:** percentages and positioned offsets are measured against it. For normal boxes it's the parent's content box; for `absolute` it's the nearest positioned ancestor's padding box; for `fixed` it's usually the viewport (Lab 8.4 shows the exceptions).

**→ Challenge: Contain the Floating Photo**

### Lab 5.7 — Intrinsic Sizing: `min-content`, `max-content`, `fit-content`

**Extrinsic** sizes come from outside (`width: 300px`, `50%`). **Intrinsic** sizes come from the content:

```html
<style>
  p { background: honeydew; border: 1px solid #9c9; padding: 4px; margin: 6px 0; }
  .min { width: min-content; }          /* as narrow as the longest word */
  .max { width: max-content; }          /* one line, however long */
  .fit { width: fit-content; }          /* max-content, but never wider than the space */
</style>
<p class="min">min-content: Masala tea with ginger</p>
<p class="max">max-content: Masala tea with ginger</p>
<p class="fit">fit-content: Masala tea with ginger</p>
```

| Keyword | Size | Use |
|---|---|---|
| `min-content` | the smallest it can be without overflowing (longest word or image) | tight labels, grid tracks |
| `max-content` | the size if nothing ever wrapped | tags, buttons that must stay one line (careful on phones) |
| `fit-content` | `max-content`, capped by available space | headings with a background that hugs the text |
| `fit-content(200px)` | in a grid track: fit the content, but never more than 200px | `grid-template-columns: fit-content(200px) 1fr` |
| `auto` (block) | fill the container | default for blocks |

**Replaced elements** (`img`, `video`, `iframe`, `input`) have their own natural size from the file or the browser. That's why `img` needs `max-width: 100%` and why `aspect-ratio` matters (Lab 10.3).

> [!ivlothaan]
> Why is a box this size? Ask: is the size extrinsic (I set it) or intrinsic (content decides)? What is its containing block? Is it in a block, inline, flex or grid context? DevTools → Computed → width shows the final answer.

**→ Challenge: A Background That Hugs the Text**

---

## Chapter 6 — Flexbox: Things in a Row

> [!story]
> The nav links sit stacked on top of each other. Divya wants them in one neat row at the top, with even gaps, and a search box that fills the rest of the row. One line starts it all: `display: flex`.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| One Line: `display: flex` | 6.1 |
| Spread and Centre | 6.2 |
| Grow and Shrink: `flex` | 6.3 |
| Wrap, Order and Align One Item | 6.4 |
| The Flex Maths: Basis, Grow, Shrink | 6.5 |
| Real Flex Layouts | 6.6 |

### Lab 6.1 — One Line: `display: flex`

`display: flex` goes on the **parent** (the flex container). Its direct children (flex items) line up along the **main axis**:

```html
<style>
  ul { display: flex; gap: 16px; list-style: none; padding: 0; }
  li { background: cornsilk; padding: 8px 12px; border-radius: 8px; }
  .col { flex-direction: column; }
</style>
<ul>
  <li>Menu</li><li>Prices</li><li>Order</li>
</ul>
<ul class="col">
  <li>Menu</li><li>Prices</li><li>Order</li>
</ul>
```

```text
flex-direction: row (default)        flex-direction: column
main axis  →→→→→→→→                  main axis ↓
┌────┐ ┌────┐ ┌────┐                 ┌────┐
│ A  │ │ B  │ │ C  │                 │ A  │
└────┘ └────┘ └────┘                 ├────┤
cross axis ↓                         │ B  │
```

> [!analogy]
> The parent is the counter. The children are the tea glasses. `display: flex` says "line them up". `gap` is the space between glasses. `flex-direction: column` stacks them like a tower instead.

**→ Challenge: Glasses on the Counter**

### Lab 6.2 — Spread and Centre

```html
<style>
  header {
    display: flex;
    justify-content: space-between;   /* main axis */
    align-items: center;              /* cross axis */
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

| Property (on the parent) | Moves items... | Values |
|---|---|---|
| `justify-content` | along the main axis | `flex-start`, `center`, `flex-end`, `space-between`, `space-around`, `space-evenly` |
| `align-items` | across the main axis | `stretch` (default), `flex-start`, `center`, `flex-end`, `baseline` |
| `gap` | space between items | `12px`, `1rem` |

The famous "centre anything" trick:

```html
<style>
  .offer { display: flex; justify-content: center; align-items: center; min-height: 160px; background: gold; }
</style>
<div class="offer"><strong>Buy 2 teas, get a vada free!</strong></div>
```

> [!mistake]
> With `flex-direction: column`, the axes swap: `justify-content` now moves things **up and down**, and `align-items` moves them **left and right**. If centring "does nothing", check the direction.

**→ Challenge: Nav Bar in One Row**

**→ Challenge: Centre the Offer**

### Lab 6.3 — Grow and Shrink: `flex`

The `flex` property goes on a **child** and says how it shares leftover space:

```html
<style>
  .bar { display: flex; gap: 8px; padding: 8px; background: #eee; }
  .bar input { flex: 1; padding: 8px; min-width: 0; }   /* take all the free space */
  .bar button { padding: 8px 14px; }
  .cols { display: flex; gap: 8px; margin-top: 12px; }
  .cols div { background: cornsilk; padding: 10px; }
  .main { flex: 2; }   /* twice the share of... */
  .side { flex: 1; }   /* ...this one */
</style>
<div class="bar"><input aria-label="Search the menu" placeholder="Search the menu"><button>Go</button></div>
<div class="cols"><div class="main">main (flex: 2)</div><div class="side">side (flex: 1)</div></div>
```

| You write | Means | Use |
|---|---|---|
| `flex: 1` | grow to share free space equally | search box, equal columns |
| `flex: 2` | take twice the share of a `flex: 1` sibling | main + sidebar |
| `flex: none` | stay your natural size, don't grow or shrink | icons, buttons |
| `flex: 1 1 200px` | start at 200px, grow, shrink | cards that wrap |
| `flex-shrink: 0` | never get squeezed | an avatar image |

> [!tip]
> A flex item won't shrink below its content's width by default. If a long word or an input overflows, add `min-width: 0` to the item.

**→ Challenge: Search Bar That Fills the Row**

### Lab 6.4 — Wrap, Order and Align One Item

```html
<style>
  .menu { display: flex; flex-wrap: wrap; gap: 12px; }
  .item { flex: 1 1 140px; background: cornsilk; padding: 12px; border-radius: 8px; }
  .row { display: flex; gap: 8px; align-items: flex-start; height: 90px; background: #f3f3f3; margin-top: 12px; }
  .row div { background: honeydew; padding: 8px; }
  .row .last { align-self: flex-end; margin-left: auto; }   /* this one goes bottom-right */
</style>
<div class="menu">
  <div class="item">Masala tea</div><div class="item">Ginger tea</div>
  <div class="item">Filter coffee</div><div class="item">Medu vada</div>
</div>
<div class="row"><div>Logo</div><div>Menu</div><div class="last">Cart</div></div>
```

| Property | On | Does |
|---|---|---|
| `flex-wrap: wrap` | parent | items move to a new line when there's no room |
| `align-self` | child | override `align-items` for one item |
| `margin-left: auto` | child | eats all free space: pushes this item (and the ones after it) to the end |
| `order: -1` | child | moves it visually first |

> [!mistake]
> Using `order` (or `flex-direction: row-reverse`) to rearrange important content. Screen readers and the Tab key still follow the **HTML** order, so keyboard users jump around confusingly. Change the HTML order instead.

> [!ivlothaan]
> Row of things? `display: flex` + `gap` on the parent. Push apart: `justify-content: space-between`. Centre: `justify-content: center; align-items: center`. Fill the space: `flex: 1` on the child. Too many? `flex-wrap: wrap`.

**→ Challenge: Predict: Column Direction**

---

### Lab 6.5 — The Flex Maths: Basis, Grow, Shrink

Flexbox sizes items in three steps. Knowing them turns "why is it that wide?" into arithmetic:

```text
1. Base size   flex-basis (if auto → width → else the content size)
2. Free space  container width − sum of base sizes − gaps
3. Share it    free > 0 → split by flex-grow ratios
               free < 0 → take it away by flex-shrink × base size
```

```html
<style>
  .row { display: flex; width: 600px; max-width: 100%; background: #eee; margin-bottom: 8px; }
  .row div { padding: 8px 0; color: white; text-align: center; font: 13px system-ui; }
  .a { flex: 1 1 100px; background: peru; }
  .b { flex: 2 1 200px; background: saddlebrown; }
</style>
<div class="row"><div class="a">a: 100 + 100</div><div class="b">b: 200 + 200</div></div>
```

| Step | a | b |
|---|---|---|
| base size (`flex-basis`) | 100px | 200px |
| free space: 600 − 300 | 300px to share | |
| grow 1 : 2 | +100 | +200 |
| final | **200px** | **400px** |

```playground flex
```

When there is **too little** space, shrinking is weighted by `flex-shrink × base size`, so big items give up more.

`flex-basis` vs `width`: in a row, `flex-basis` wins over `width` for the starting size; `min-width`/`max-width` still clamp the result.

**The automatic minimum size.** Flex items have `min-width: auto`, which means "never smaller than my content". A long URL or a wide `<pre>` then refuses to shrink and pushes the row off the screen:

```html
<style>
  .bar { display: flex; gap: 8px; width: 300px; border: 2px dashed crimson; padding: 4px; }
  .bar .text { flex: 1; }
  .ok .text { min-width: 0; overflow-wrap: anywhere; }
</style>
<div class="bar"><span>🔗</span><span class="text">https://kavi-tea-kadai.example.com/very/long/order/link/123456789</span></div>
<br>
<div class="bar ok"><span>🔗</span><span class="text">https://kavi-tea-kadai.example.com/very/long/order/link/123456789</span></div>
```

> [!mistake]
> Fighting overflow with `overflow: hidden` on the parent. It hides the symptom and also cuts off focus rings. Fix the cause: `min-width: 0` on the flex item (plus `overflow-wrap` for the text).

**→ Challenge: Calculate: How Wide After flex-grow?**

**→ Challenge: Fix the Overflowing Link Bar**

### Lab 6.6 — Real Flex Layouts

```html
<style>
  body { margin: 0; }
  .page { display: flex; flex-direction: column; min-height: 260px; border: 1px solid #ccc; } /* use min-height: 100dvh for a real page */
  .page main { flex: 1; padding: 8px; }                     /* takes the spare height: footer stays at the bottom */
  .page footer, .page header { background: saddlebrown; color: white; padding: 8px; }
  .cards { display: flex; gap: 8px; flex-wrap: wrap; }
  .card { flex: 1 1 140px; display: flex; flex-direction: column; background: cornsilk; padding: 8px; border-radius: 8px; }
  .card button { margin-top: auto; }                        /* pushes the button to the bottom: equal-height cards line up */
  .toolbar { display: flex; gap: 6px; align-items: center; flex-wrap: wrap; }
  .toolbar .spacer { margin-left: auto; }
</style>
<div class="page">
  <header class="toolbar"><strong>Kavi POS</strong><button>New bill</button><button class="spacer">Settings</button></header>
  <main>
    <div class="cards">
      <div class="card"><b>Tea</b><p>Short text</p><button>Add</button></div>
      <div class="card"><b>Coffee</b><p>A much longer description that takes three or four lines on small screens.</p><button>Add</button></div>
    </div>
  </main>
  <footer>Sticky footer: at the bottom even with little content</footer>
</div>
```

| Pattern | Recipe |
|---|---|
| sticky footer | `body` (or wrapper) `display: flex; flex-direction: column; min-height: 100dvh` + `main { flex: 1 }` |
| equal-height cards | flex items stretch by default (`align-items: stretch`); inside, a column flex + `margin-top: auto` on the button |
| toolbar with right-side actions | `margin-left: auto` on the first right item |
| nav that wraps on phones | `flex-wrap: wrap; gap` |
| nested flex | a flex item can itself be a flex container: header row → nav row inside |

> [!tip]
> Flexbox accessibility: the visual order must match the HTML order. `order` and `row-reverse` don't change the Tab order or what screen readers read (Lab 6.4).

**→ Challenge: Sticky Footer**

---

## Chapter 7 — Grid: Rows and Columns

> [!story]
> The menu has 9 items. Divya wants a neat 3 × 3 board, like the photo frames on the kadai wall, with every box the same size, and a whole page layout with a header, sidebar and footer. Flexbox is for one direction. **Grid** is for rows *and* columns.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Columns with `fr` | 7.1 |
| As Many Columns as Fit | 7.2 |
| Spanning Cells | 7.3 |
| Page Layout with Areas | 7.4 |
| The Implicit Grid and Auto-Placement | 7.5 |
| Named Lines, Alignment and Subgrid | 7.6 |

### Lab 7.1 — Columns with `fr`

`fr` = a fraction of the free space. `1fr 1fr 1fr` = three equal columns:

```html
<style>
  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .board div { background: cornsilk; padding: 14px; border-radius: 8px; text-align: center; }
</style>
<div class="board">
  <div>Masala tea</div><div>Ginger tea</div><div>Lemon tea</div>
  <div>Filter coffee</div><div>Badam milk</div><div>Rose milk</div>
  <div>Medu vada</div><div>Samosa</div><div>Biscuit</div>
</div>
```

| `grid-template-columns` | Gives |
|---|---|
| `1fr 1fr 1fr` or `repeat(3, 1fr)` | 3 equal columns |
| `2fr 1fr` | first column twice as wide |
| `200px 1fr` | fixed sidebar + flexible main |
| `repeat(4, 100px)` | 4 fixed columns |

Rows are made automatically as items flow in. Set them with `grid-template-rows` (or `grid-auto-rows: 120px` for every new row) only when you need fixed heights.

**→ Challenge: Sidebar and Three Columns**

### Lab 7.2 — As Many Columns as Fit

This one line makes a grid that adjusts to any screen, **without media queries**:

```html
<style>
  .board { display: grid; grid-template-columns: repeat(auto-fit, minmax(120px, 1fr)); gap: 10px; }
  .board div { background: honeydew; padding: 14px; border-radius: 8px; }
</style>
<div class="board">
  <div>Tea</div><div>Coffee</div><div>Milk</div><div>Vada</div><div>Samosa</div>
</div>
```

```playground grid
```

Read it as: "make as many columns as fit, each at least 120px, then share the leftover space equally". Narrow the window and watch columns drop.

> [!tip]
> `auto-fit` stretches the items to fill the row. `auto-fill` keeps empty "ghost" columns, so a few items stay small. For product cards you usually want `auto-fit`.

**→ Challenge: The Menu Board Grid**

**→ Challenge: Cards That Are Never Too Thin**

**→ Challenge: Flexbox vs Grid**

### Lab 7.3 — Spanning Cells

```html
<style>
  .board { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }
  .board .special { grid-column: span 2; background: gold; }    /* 2 columns wide */
  .board .tall { grid-row: span 2; background: honeydew; }      /* 2 rows tall */
  .board .full { grid-column: 1 / -1; background: saddlebrown; color: white; }  /* first line to last line */
</style>
<div class="board">
  <div class="special">Today's special: Ginger tea</div><div class="tall">Snacks</div>
  <div>Tea</div><div>Coffee</div>
  <div class="full">Open 6 AM to 10 PM</div>
</div>
```

```text
grid lines:  1     2     3     4      (-1 = the last line)
             │ Tea │ Cof │ Mlk │
grid-column: 1 / -1  → from line 1 to the last line = full width
grid-column: span 2  → 2 columns wide, wherever it lands
```

**→ Challenge: The Big Special**

### Lab 7.4 — Page Layout with Areas

Name the areas, then draw the layout as text. Each string is a row:

```html
<style>
  .page {
    display: grid;
    grid-template-columns: 160px 1fr;
    grid-template-areas:
      "head head"
      "side main"
      "foot foot";
    gap: 8px;
  }
  header { grid-area: head; } aside { grid-area: side; } main { grid-area: main; } footer { grid-area: foot; }
  .page > * { background: cornsilk; padding: 12px; border-radius: 6px; }
</style>
<div class="page">
  <header>Kavi Tea Kadai</header>
  <aside>Categories</aside>
  <main>Today's menu</main>
  <footer>© Kavi</footer>
</div>
```

| Tool | Use |
|---|---|
| `grid-template-areas` | whole-page layouts you can read at a glance |
| `place-items: center` | centre every item in its cell (one line!) |
| `justify-items` / `align-items` | align items inside their cells |
| `gap: 16px 8px` | row gap, then column gap |

> [!tip]
> Flexbox or grid? **One direction** (a nav bar, a row of buttons, a tag list) → flexbox. **Two directions** (a card board, a page layout) → grid. Real pages use both: a grid page with flex nav bars inside.

> [!mistake]
> Every row in `grid-template-areas` must have the same number of names, and an area must be a rectangle. One typo and the whole layout is silently ignored. DevTools has a **grid** badge on the element that draws the lines and names for you.

> [!ivlothaan]
> `display: grid` + `grid-template-columns: repeat(3, 1fr)` + `gap`. Responsive without media queries: `repeat(auto-fit, minmax(150px, 1fr))`. Big items: `grid-column: span 2`. Page layouts: name the areas.

**→ Challenge: Page Layout with Areas**

---

### Lab 7.5 — The Implicit Grid and Auto-Placement

You define some tracks (the **explicit** grid). When items don't fit, the grid adds **implicit** tracks:

```html
<style>
  .g { display: grid; grid-template-columns: repeat(3, 1fr); grid-template-rows: 60px; gap: 6px; }
  .g { grid-auto-rows: 40px; }                 /* size of rows the grid adds by itself */
  .g div { background: cornsilk; padding: 6px; border-radius: 6px; }
  .g .wide { grid-column: span 2; background: gold; }
  .dense { grid-auto-flow: row dense; }        /* back-fill holes left by big items */
</style>
<div class="g"><div>1</div><div class="wide">2 (wide)</div><div class="wide">3 (wide)</div><div>4</div><div>5</div><div>6</div><div>7</div></div>
<p>With <code>grid-auto-flow: dense</code>:</p>
<div class="g dense"><div>1</div><div class="wide">2 (wide)</div><div class="wide">3 (wide)</div><div>4</div><div>5</div><div>6</div><div>7</div></div>
```

| Property | Controls |
|---|---|
| `grid-template-columns/rows` | explicit tracks |
| `grid-auto-rows` / `grid-auto-columns` | size of implicit tracks |
| `grid-auto-flow: row / column / dense` | the auto-placement direction, and whether to back-fill gaps |
| `minmax(150px, 1fr)` | track never below 150px, shares free space above that |
| `minmax(0, 1fr)` | a `1fr` column that may shrink below its content (fixes grid blowouts from long words) |

> [!mistake]
> `dense` changes the **visual** order, not the HTML order. Fine for a photo gallery; confusing for a menu people tab through.

**→ Challenge: Predict: Where Does Item 7 Go?**

### Lab 7.6 — Named Lines, Alignment and Subgrid

```html
<style>
  .page { display: grid; grid-template-columns: [full-start] 1fr [content-start] minmax(0, 500px) [content-end] 1fr [full-end]; }
  .page > * { grid-column: content; background: cornsilk; margin: 4px 0; padding: 6px; }
  .page > .banner { grid-column: full; background: saddlebrown; color: white; }

  .cards { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; margin-top: 12px; }
  .card { display: grid; grid-row: span 3; grid-template-rows: subgrid; gap: 4px; background: honeydew; padding: 8px; border-radius: 8px; }
  .card h3 { margin: 0; font-size: 1rem; }
</style>
<div class="page"><p>Content column</p><div class="banner">Full-width banner using named lines</div><p>Back in the content column</p></div>
<div class="cards">
  <div class="card"><h3>Tea</h3><p>Short.</p><button>Add</button></div>
  <div class="card"><h3>Filter coffee with jaggery</h3><p>Longer text that wraps over several lines here.</p><button>Add</button></div>
  <div class="card"><h3>Vada</h3><p>Crispy.</p><button>Add</button></div>
</div>
```

| Feature | Does | Support |
|---|---|---|
| `[name-start] ... [name-end]` | name grid lines; `grid-column: name` uses the pair | everywhere |
| `justify-items` / `align-items` | align items inside their cells | everywhere |
| `justify-content` / `align-content` | align the whole grid inside the container | everywhere |
| `grid-template-rows: subgrid` | a nested grid reuses the parent's tracks: titles, text and buttons line up **across cards** | Baseline 2023 |

> [!tip]
> **Grid or flex?** Content decides the size (tags, nav links, a toolbar) → flex. You decide the tracks and things must line up in two directions (cards, dashboards, page shells) → grid. Most pages: grid for the frame, flex inside the pieces.

**→ Challenge: Line Up the Card Buttons**

---

## Chapter 8 — Positioning and Stacking

> [!story]
> Divya wants a red **NEW** badge in the corner of the samosa card, a header that stays at the top while you scroll the long menu, and an "Order on WhatsApp" button that floats in the corner. None of these sit in the normal flow of the page. That's what `position` is for.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Relative Parent, Absolute Child | 8.1 |
| Fixed and Sticky | 8.2 |
| `z-index`: Who's on Top | 8.3 |
| Containing Blocks, Painting Order and the Top Layer | 8.4 |

### Lab 8.1 — Relative Parent, Absolute Child

```html
<style>
  .card { position: relative; background: cornsilk; padding: 20px; border-radius: 10px; max-width: 260px; }
  .badge {
    position: absolute;   /* taken out of the flow... */
    top: -10px;           /* ...and placed against the nearest positioned parent */
    right: -10px;
    background: crimson; color: white; padding: 4px 8px; border-radius: 99px; font-size: .8rem;
  }
</style>
<div class="card">
  <span class="badge">NEW</span>
  <h3>Samosa</h3>
  <p>₹10 · crispy, with mint chutney</p>
</div>
```

| `position` | In the normal flow? | `top/left/right/bottom` are measured from | Use |
|---|---|---|---|
| `static` (default) | yes | (ignored) | everything |
| `relative` | yes, space kept | its own normal spot | nudge a little; **make a parent the anchor** |
| `absolute` | no, others close the gap | the nearest **positioned** ancestor (not static) | badges, close buttons, overlays |
| `fixed` | no | the screen (viewport) | chat buttons, cookie bars |
| `sticky` | yes, until it sticks | its scroll container | sticky headers, table headings |

> [!mistake]
> Forgetting `position: relative` on the parent. The absolute badge then flies off to the corner of the **whole page**, because the nearest positioned ancestor is the page itself.

Fill a parent completely (a dark overlay on a photo):

```html
<style>
  .photo { position: relative; height: 140px; background: linear-gradient(135deg, peru, saddlebrown); border-radius: 10px; }
  .overlay { position: absolute; inset: 0; background: rgb(0 0 0 / 45%); color: white; display: grid; place-items: center; border-radius: 10px; }
</style>
<div class="photo"><div class="overlay">Fresh from the kitchen</div></div>
```

`inset: 0` is short for `top: 0; right: 0; bottom: 0; left: 0`.

**→ Challenge: The NEW Badge**

**→ Challenge: Predict: Where Does the Badge Go?**

### Lab 8.2 — Fixed and Sticky

Scroll inside this box:

```html
<style>
  .scroller { height: 200px; overflow: auto; border: 1px solid #ccc; position: relative; }
  .top { position: sticky; top: 0; background: saddlebrown; color: white; padding: 8px; }
  .scroller p { padding: 0 8px; }
</style>
<div class="scroller">
  <div class="top">Kavi Tea Kadai · sticky header</div>
  <p>Masala tea ₹12</p><p>Ginger tea ₹15</p><p>Lemon tea ₹12</p><p>Filter coffee ₹15</p>
  <p>Badam milk ₹25</p><p>Rose milk ₹20</p><p>Medu vada ₹10</p><p>Samosa ₹10</p>
</div>
```

```css
/* A floating button that stays in the corner of the screen */
.whatsapp { position: fixed; right: 16px; bottom: 16px; }
```

| | `fixed` | `sticky` |
|---|---|---|
| Space in the page | none (others slide under it) | keeps its space |
| Sticks to | the screen, always | the top of its scroll area, once you scroll past it |
| Needs | a side (`bottom: 16px`) | a side (`top: 0`), and no `overflow: hidden` parent |

> [!mistake]
> A `fixed` header covers the top of your content, because it takes no space. Add matching `padding-top` to the body, or use `sticky` which keeps its space. Also: don't let fixed bars cover half a phone screen.

**→ Challenge: Sticky Header**

**→ Challenge: A Full-Screen Overlay**

### Lab 8.3 — `z-index`: Who's on Top

When boxes overlap, later ones are drawn on top. `z-index` changes that. It works on **positioned** elements (anything but `static`) and on **flex and grid items**, even if they aren't positioned. On a plain static block it does nothing:

```html
<style>
  .box { position: absolute; width: 120px; height: 80px; padding: 8px; color: white; border-radius: 8px; }
  .wrap { position: relative; height: 140px; }
  .a { background: saddlebrown; top: 0; left: 0; z-index: 2; }
  .b { background: darkgreen; top: 30px; left: 60px; z-index: 1; }
</style>
<div class="wrap">
  <div class="box a">A: z-index 2 (on top)</div>
  <div class="box b">B: z-index 1</div>
</div>
```

> [!mistake]
> "I set `z-index: 9999` and it's still behind!" `z-index` only competes **inside the same stacking context**. A parent with `position` + `z-index`, `opacity` below 1, or `transform` creates a new context, and its children can never rise above things outside it. Fix the parent's z-index instead of adding nines.

> [!tip]
> Keep a small scale for the whole site: dropdowns `10`, sticky header `20`, modal `100`, toast `200`. Put them in variables (Chapter 11).

> [!ivlothaan]
> Badge in a corner: parent `relative`, child `absolute` + `top/right`. Stays on screen: `fixed`. Sticks while scrolling: `sticky; top: 0`. Overlaps: `z-index` on positioned elements or flex/grid items, and watch out for stacking contexts.

**→ Challenge: Predict: The Trapped z-index**

---

### Lab 8.4 — Containing Blocks, Painting Order and the Top Layer

**Who is my containing block?**

| `position` | Containing block |
|---|---|
| static / relative / sticky | the nearest block ancestor's content box |
| absolute | the nearest ancestor with `position` ≠ static, **or** with `transform`, `filter`, `contain: paint`, `will-change: transform` (padding box) |
| fixed | the viewport, **unless** an ancestor has `transform`, `filter`, `perspective`, `contain: paint` or `will-change: transform`: then that ancestor |

```html
<style>
  .card { transform: translateZ(0); height: 90px; border: 2px dashed peru; padding: 6px; }  /* a "harmless" transform */
  .fab { position: fixed; bottom: 6px; right: 6px; background: darkgreen; color: white; padding: 6px 10px; border-radius: 99px; }
</style>
<div class="card">Card with a transform
  <span class="fab">Chat</span>
</div>
<p>The "fixed" Chat button is stuck inside the card, not the screen.</p>
```

**Painting order** inside one stacking context, back to front:

```text
1. the context's own background and borders
2. children with negative z-index
3. normal block boxes
4. floats
5. inline content (text)
6. positioned children with z-index auto / 0 (in HTML order)
7. positioned children with positive z-index
```

**New stacking context** is created by: `position` + `z-index` (not auto), `opacity` < 1, `transform`, `filter`, `isolation: isolate`, `mix-blend-mode`, flex/grid items with `z-index`, `will-change` of those, `contain: paint`. Inside it, `z-index: 9999` can never climb above a sibling of the parent.

```html
<style>
  .wrap { position: relative; height: 110px; }
  .modal-parent { position: relative; z-index: 1; }
  .modal { position: absolute; top: 10px; left: 10px; z-index: 9999; background: darkgreen; color: white; padding: 10px; width: 160px; }
  .header { position: absolute; top: 30px; left: 60px; z-index: 2; background: saddlebrown; color: white; padding: 10px; width: 180px; }
</style>
<div class="wrap">
  <div class="modal-parent"><div class="modal">z-index 9999, still behind</div></div>
  <div class="header">z-index 2 wins: compared with the parent's 1</div>
</div>
```

```playground stacking
```

**The top layer.** `<dialog>` opened with `showModal()`, `popover`, and fullscreen elements are drawn **above everything**, outside every stacking context. For modals and menus, use them instead of z-index wars (HTML track, Chapter 11).

| Also useful | Does |
|---|---|
| `isolation: isolate` | creates a stacking context on purpose, without side effects |
| `overflow: clip` | clips like hidden, but doesn't create a scroll container (so `sticky` inside still works) |
| `pointer-events: none` | clicks pass through (decoration overlays). Never on real controls: keyboard users can still reach them |

**→ Challenge: Predict: The Fixed Button That Scrolls Away**

**→ Challenge: Stacking context trap**

**→ Challenge: CSS stacking context gotcha**

---

## Chapter 9 — Responsive Design: Phones First

> [!story]
> Most of Kavi's customers open the site on their phone, standing at the bus stop. A 3-column board on a 360px phone means tiny squashed boxes, and the photo of the kadai sticks out the side. The page must **change shape** with the screen.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Two Things Every Page Needs | 9.1 |
| Media Queries, Mobile First | 9.2 |
| Fluid Without Breakpoints | 9.3 |
| Container Queries and User Preferences | 9.4 |
| Viewport and Container Units | 9.5 |
| Print, Input, and Right-to-Left | 9.6 |

### Lab 9.1 — Two Things Every Page Needs

Without this tag, phones pretend to be a 980px desktop and zoom out until everything is tiny:

```html
<!-- goes in the <head> -->
<meta name="viewport" content="width=device-width, initial-scale=1">
```

```html
<style>
  img, video { max-width: 100%; height: auto; display: block; }   /* never wider than their box */
  .box { width: 200px; border: 2px dashed #999; padding: 4px; }
</style>
<div class="box">
  <img src="lessons/img/kadai.svg" alt="Kavi's tea kadai" width="600" height="400">
</div>
```

The image file is 600px wide but fits a 200px box. `height: auto` keeps its shape.

> [!mistake]
> `user-scalable=no` or `maximum-scale=1` in the viewport tag stops people from pinch-zooming. Mani needs zoom. Never add them.

**→ Challenge: Pictures That Fit**

### Lab 9.2 — Media Queries, Mobile First

Write the **phone** style first. Then add rules that apply only on wider screens:

```html
<style>
  .board { display: grid; grid-template-columns: 1fr; gap: 10px; }   /* phones: 1 column */
  .board div { background: cornsilk; padding: 14px; border-radius: 8px; }

  @media (min-width: 600px) {          /* 600px and wider: tablets */
    .board { grid-template-columns: repeat(2, 1fr); }
  }
  @media (min-width: 900px) {          /* 900px and wider: laptops */
    .board { grid-template-columns: repeat(3, 1fr); }
  }
</style>
<div class="board">
  <div>Masala tea</div><div>Filter coffee</div><div>Medu vada</div>
</div>
```

Make your browser window narrow (or open it on your phone) and watch it change.

| Breakpoint (common) | Roughly |
|---|---|
| default (no query) | phones |
| `min-width: 600px` | big phones sideways, small tablets |
| `min-width: 900px` | tablets sideways, laptops |
| `min-width: 1200px` | big screens |

```playground responsive
```

Pick breakpoints where **your content** starts to look bad, not for particular phone models.

| Query | Matches |
|---|---|
| `(min-width: 600px)` | 600px **and wider** (mobile first ✓) |
| `(max-width: 599px)` | 599px and narrower (desktop first) |
| `(orientation: landscape)` | wider than tall |
| `(hover: hover)` | a real mouse: only add hover effects there |
| `print` | printing: hide nav, show URLs |

> [!analogy]
> Mobile first is like packing a small bag first: only the essentials. A bigger screen is a bigger bag, so you **add** things. Packing a suitcase and then squeezing it into a small bag is much harder.

> [!mistake]
> Forgetting the viewport `<meta>` tag. Your media queries look right, but the phone still reports 980px and shows a tiny zoomed-out desktop page.

**→ Challenge: Phone First**

**→ Challenge: Predict: Mobile First at 500px**

**→ Challenge: CSS Layout & Responsiveness Review**

### Lab 9.3 — Fluid Without Breakpoints

```html
<style>
  h1 { font-size: clamp(1.75rem, 5vw, 3rem); }            /* fluid heading */
  .wrap { width: min(100% - 2rem, 700px); margin-inline: auto; background: cornsilk; padding: 1rem; }
  .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(160px, 100%), 1fr)); gap: 10px; }
  .cards div { background: honeydew; padding: 12px; border-radius: 8px; }
</style>
<div class="wrap">
  <h1>Kavi Tea Kadai</h1>
  <div class="cards"><div>Tea</div><div>Coffee</div><div>Snacks</div></div>
</div>
```

| Tool | Means | Use |
|---|---|---|
| `clamp(min, ideal, max)` | ideal, but kept between min and max | fluid font sizes and spacing |
| `min(a, b)` | the smaller | `width: min(100%, 700px)` = a container in one line |
| `max(a, b)` | the bigger | `padding: max(1rem, 3vw)` |
| `auto-fit` + `minmax()` | columns that drop by themselves | card grids |
| `100dvh` | the real phone screen height (with browser bars) | full-screen sections |

**→ Challenge: One Layout for All Screens**

### Lab 9.4 — Container Queries and User Preferences

A media query asks "how wide is the **screen**?". A **container query** asks "how wide is **my box**?" So the same card can be stacked in a narrow sidebar and side-by-side in the wide main area:

```html
<style>
  .slot { container-type: inline-size; border: 1px dashed #aaa; padding: 6px; margin-bottom: 8px; }
  .card { display: grid; gap: 8px; background: cornsilk; padding: 10px; border-radius: 8px; }
  .card .pic { background: peru; min-height: 50px; border-radius: 6px; }
  @container (min-width: 360px) {
    .card { grid-template-columns: 100px 1fr; }
  }
</style>
<div class="slot" style="max-width: 250px"><div class="card"><div class="pic"></div><div>Narrow slot: stacked</div></div></div>
<div class="slot"><div class="card"><div class="pic"></div><div>Wide slot: side by side</div></div></div>
```

Users also tell the browser what they need. Respect it:

| Media feature | The user... | You... |
|---|---|---|
| `prefers-reduced-motion: reduce` | gets dizzy from motion | turn off big animations (Chapter 12) |
| `prefers-color-scheme: dark` | uses dark mode | offer dark colours |
| `prefers-contrast: more` | needs stronger contrast | thicker borders, darker text |

> [!ivlothaan]
> Viewport tag in the head. Images `max-width: 100%`. Phone styles first, then `@media (min-width: ...)` adds. `clamp()` and `auto-fit` make many breakpoints unnecessary. Container queries for reusable components.

**→ Challenge: Predict: The Tiny Desktop Page**

**→ Challenge: A Card That Fits Its Box**

---

### Lab 9.5 — Viewport and Container Units

```html
<style>
  .slot { container-type: inline-size; border: 1px dashed #999; padding: 6px; margin-bottom: 8px; }
  .title { font-size: clamp(1rem, 6cqi, 2rem); margin: 0; }  /* grows with the CONTAINER */
  .pad { padding: 2cqi; background: cornsilk; }
</style>
<div class="slot" style="max-width: 240px"><p class="title">Narrow card title</p><div class="pad">cqi = 1% of the container's inline size</div></div>
<div class="slot"><p class="title">Wide card title</p><div class="pad">Same CSS, bigger container</div></div>
```

| Unit | 1 unit = | Use |
|---|---|---|
| `vw` / `vh` | 1% of the viewport | rarely `vh` on phones: browser bars change it |
| `svh` | 1% of the **small** viewport (bars shown) | a hero that must always fit |
| `lvh` | 1% of the **large** viewport (bars hidden) | backgrounds |
| `dvh` | 1% of the **current** viewport (changes as bars move) | full-height app layouts |
| `cqi` / `cqw` | 1% of the container's inline size / width | component typography and spacing |
| `vi` / `vb` | logical versions (inline / block direction) | writing-mode-aware layouts |

**Content-driven breakpoints:** don't start from "iPhone = 390px". Make the window narrower until the design looks bad, and put the breakpoint **there**, in `rem` so it follows the user's font size: `@media (min-width: 40rem)`.

**→ Challenge: The Title Follows Its Box**

### Lab 9.6 — Print, Input, and Right-to-Left

```css
/* Print the bill without the website around it */
@media print {
  nav, .ads, button { display: none; }
  body { color: black; background: white; font-size: 12pt; }
  a[href^="http"]::after { content: " (" attr(href) ")"; }   /* show URLs on paper */
  .bill { break-inside: avoid; }
}

/* Hover effects only for real mice; bigger targets for fingers */
@media (hover: hover) and (pointer: fine) { .card:hover { box-shadow: 0 8px 20px rgb(0 0 0 / 15%); } }
@media (pointer: coarse) { button { min-height: 44px; } }
```

**Logical properties** make one stylesheet work for left-to-right (Tamil, English) and right-to-left (Arabic, Urdu) text:

```html
<style>
  .note { border-inline-start: 6px solid saddlebrown; padding-inline: 12px; margin-block: 8px; background: cornsilk; }
</style>
<p class="note" dir="ltr">Border on the start side: left in English.</p>
<p class="note" dir="rtl">ملاحظة: the border moves to the right, automatically.</p>
```

| Physical | Logical |
|---|---|
| `margin-left` / `right` | `margin-inline-start` / `end` |
| `padding-top` / `bottom` | `padding-block-start` / `end` |
| `width` / `height` | `inline-size` / `block-size` |
| `left: 0` | `inset-inline-start: 0` |
| `text-align: left` | `text-align: start` |

**Responsive images** are an HTML + CSS team: HTML `srcset`/`sizes` picks the right file (HTML track, Lab 4.2); CSS `max-width: 100%`, `aspect-ratio` and `object-fit` control the box.

**→ Challenge: Print the Bill**

---

## Chapter 10 — Backgrounds, Borders and Media

> [!story]
> The page works on every phone now, but it's flat. Kavi wants the hero section to look like warm tea, cards that lift off the page, and menu photos that are all the same neat square, even though every photo was taken differently.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Backgrounds and Gradients | 10.1 |
| Corners and Shadows | 10.2 |
| Images That Fit | 10.3 |

### Lab 10.1 — Backgrounds and Gradients

```html
<style>
  div { padding: 18px; border-radius: 10px; margin-bottom: 8px; color: white; }
  .linear { background: linear-gradient(135deg, saddlebrown, peru); }
  .three { background: linear-gradient(to right, darkgreen, goldenrod, crimson); }
  .radial { background: radial-gradient(circle at top left, gold, darkorange); color: #222; }
  .photo {
    background: linear-gradient(rgb(0 0 0 / 50%), rgb(0 0 0 / 50%)), url("lessons/img/kadai.svg") center / cover no-repeat;
    min-height: 120px;
  }
</style>
<div class="linear">linear-gradient(135deg, ...)</div>
<div class="three">three colours, left to right</div>
<div class="radial">radial-gradient</div>
<div class="photo">An image with a dark layer on top, so white text stays readable</div>
```

| Property | Values | Use |
|---|---|---|
| `background-color` | a colour | plain fills |
| `background-image` | `url(...)`, `linear-gradient(...)` | photos, gradients (layers: first = on top) |
| `background-size` | `cover` (fill, may crop), `contain` (fit, may leave gaps) | hero photos |
| `background-position` | `center`, `top right`, `50% 20%` | which part of a photo stays visible |
| `background-repeat` | `no-repeat`, `repeat-x` | patterns vs one photo |
| `background` | shorthand: `url(a.jpg) center / cover no-repeat` | all at once |

> [!mistake]
> White text straight on a busy photo: unreadable in some spots. Put a dark gradient layer on top (above), and always set a `background-color` fallback in case the image doesn't load.

> [!tip]
> A photo that is real **content** (a dish on the menu) belongs in an `<img>` with alt text. `background-image` is for **decoration**: screen readers don't see it.

**→ Challenge: A Gradient Hero**

### Lab 10.2 — Corners and Shadows

```html
<style>
  .row { display: flex; gap: 16px; flex-wrap: wrap; padding: 12px; background: #f6f6f6; }
  .row div { background: white; padding: 14px; width: 130px; }
  .r1 { border-radius: 8px; }
  .row .r2 { border-radius: 50%; width: 80px; height: 80px; display: grid; place-items: center; }
  .r3 { border-radius: 99px; }
  .s1 { box-shadow: 0 1px 3px rgb(0 0 0 / 20%); }
  .s2 { box-shadow: 0 10px 25px rgb(0 0 0 / 15%); }
  .s3 { box-shadow: inset 0 0 0 3px saddlebrown; }
  h3 { text-shadow: 1px 1px 0 gold; }
</style>
<h3>Shadows give depth</h3>
<div class="row">
  <div class="r1 s1">8px corners, small shadow</div>
  <div class="r2 s2">circle</div>
  <div class="r3 s3">pill + inset ring</div>
</div>
```

```text
box-shadow: 0   10px   25px   0      rgb(0 0 0 / 15%)
            │   │      │      │      └─ colour (soft = see-through black)
            │   │      │      └─ spread (grow the shadow)
            │   │      └─ blur
            │   └─ y offset (down)
            └─ x offset (right)
```

| Want | Write |
|---|---|
| soft card | `box-shadow: 0 4px 12px rgb(0 0 0 / 10%)` |
| lifted on hover | a bigger blur and y offset in `:hover` |
| a border that takes no space | `box-shadow: inset 0 0 0 2px colour` |
| a circle | equal width and height + `border-radius: 50%` |
| a pill button | `border-radius: 999px` |

> [!mistake]
> Hard, dark shadows like `5px 5px 0 black` look dated. Real shadows are soft and see-through: low opacity, bigger blur.

**→ Challenge: Lift the Card**

**→ Challenge: Read the Shadow**

**→ Challenge: A Dashed Coupon**

### Lab 10.3 — Images That Fit

Menu photos come in all shapes. Make them the same neat square **without squashing**:

```html
<style>
  .grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 8px; max-width: 420px; }
  .grid img { width: 100%; aspect-ratio: 1; border-radius: 8px; background: #eee; }
  .cover img { object-fit: cover; }
  .contain img { object-fit: contain; }
</style>
<p>Default (object-fit: fill): a real photo is stretched to the box. These drawings resize themselves, but your photos won't.</p>
<div class="grid"><img src="lessons/img/kadai.svg" alt="Kadai"><img src="lessons/img/tea.svg" alt="Tea"><img src="lessons/img/kadai.svg" alt="Kadai"></div>
<p>object-fit: cover (fills, crops the edges)</p>
<div class="grid cover"><img src="lessons/img/kadai.svg" alt="Kadai"><img src="lessons/img/tea.svg" alt="Tea"><img src="lessons/img/kadai.svg" alt="Kadai"></div>
<p>object-fit: contain (whole image, maybe with gaps)</p>
<div class="grid contain"><img src="lessons/img/kadai.svg" alt="Kadai"><img src="lessons/img/tea.svg" alt="Tea"><img src="lessons/img/kadai.svg" alt="Kadai"></div>
```

| Property | Does | Use |
|---|---|---|
| `aspect-ratio: 1` (or `16 / 9`) | keeps the box shape as width changes | squares, video frames, cards |
| `object-fit: cover` | fill the box, crop the overflow | thumbnails, avatars, hero photos |
| `object-fit: contain` | show all of it, letterbox | logos, product photos |
| `object-position: top` | which part to keep when cropping | faces near the top |
| `filter: grayscale(1)` | grayscale, blur, brightness... | "sold out" items |

> [!ivlothaan]
> Gradients and images are just backgrounds, in layers. Soft shadows + rounded corners = cards. Same-size photos: `aspect-ratio` + `object-fit: cover`.

**→ Challenge: Square Menu Photos**

**→ Challenge: Round Profile Photos**

---

## Chapter 11 — Custom Properties and Design Tokens

> [!story]
> Kavi decides the brand colour should be dark green, not brown. Divya has written `saddlebrown` in 14 places, and two of them were a slightly different brown. With **custom properties** (CSS variables) it would be one change. With **design tokens**, a named set of decisions, the whole shop's look lives in one short list.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Variables | 11.1 |
| Design Tokens: Three Layers of Names | 11.2 |
| Themes: Dark Mode and Brand Variants | 11.3 |
| How Variables Really Work: Fallbacks, Scope and Gotchas | 11.4 |

### Lab 11.1 — Variables

Define once on `:root` (the whole page), use anywhere with `var()`:

```html
<style>
  :root { --brand: saddlebrown; --soft: cornsilk; --radius: 10px; --space: 12px; }
  h1 { color: var(--brand); }
  button { background: var(--brand); color: white; border: 0; padding: var(--space) calc(var(--space) * 2); border-radius: var(--radius); }
  .card { background: var(--soft); border-left: 6px solid var(--brand); padding: var(--space); margin: var(--space) 0; border-radius: var(--radius); }
  .festival { --brand: darkgreen; }   /* inside .festival, the brand is green */
</style>
<h1>Kavi Tea Kadai</h1>
<div class="card">Today: ginger tea</div>
<button>Order now</button>
<div class="festival"><div class="card">Pongal special (green, same CSS)</div><button>Order Pongal box</button></div>
```

Change `--brand` to `darkgreen` on `:root`. One edit, the whole page follows.

| Feature | Example | Use |
|---|---|---|
| define | `--brand: #8b4513;` | design tokens: colours, spacing, radius |
| use | `color: var(--brand);` | everywhere |
| fallback | `var(--accent, orange)` | if `--accent` isn't set |
| maths | `calc(var(--space) * 2)` | consistent spacing scales |
| override in a section | `.festival { --brand: green; }` | themes, variants |
| dark mode | `@media (prefers-color-scheme: dark) { :root { --bg: #111; --text: #eee; } }` | one switch for the whole site |

> [!tip]
> Variables **inherit**, like `color`. That's why overriding `--brand` on `.festival` changes everything inside it.

**→ Challenge: One Brand Colour**

### Lab 11.2 — Design Tokens: Three Layers of Names

A **design token** is a named design decision: a colour, a space size, a radius, a font. Good systems name tokens in three layers, so a change happens in exactly one place.

```html
<style>
  :root {
    /* 1. Primitives: the raw palette. Named by WHAT they are. */
    --green-700: #166534;
    --green-50: #f0fdf4;
    --gray-900: #111827;
    --space-2: 8px;
    --space-4: 16px;
    --radius-2: 10px;

    /* 2. Semantic: named by WHAT THEY ARE FOR. Components use these. */
    --color-action: var(--green-700);
    --color-surface: var(--green-50);
    --color-text: var(--gray-900);
  }
  /* 3. Component tokens: optional, for one component's knobs */
  .btn { --btn-bg: var(--color-action); --btn-pad: var(--space-2) var(--space-4); }

  body { color: var(--color-text); font-family: system-ui, sans-serif; }
  .card { background: var(--color-surface); padding: var(--space-4); border-radius: var(--radius-2); }
  .btn { background: var(--btn-bg); color: white; border: 0; padding: var(--btn-pad); border-radius: var(--radius-2); }
</style>
<div class="card">
  <h3>Masala tea</h3>
  <p>Ginger and cardamom. ₹12</p>
  <button class="btn">Order</button>
</div>
```

Change `--color-action` to `var(--gray-900)` and every action on the site changes. The palette stays the same.

| Layer | Example | Who changes it | Real-world use |
|---|---|---|---|
| Primitive | `--green-700: #166534` | designer, rarely | brand palette, spacing scale |
| Semantic | `--color-action`, `--color-danger`, `--space-section` | design system team | themes, dark mode, rebrands |
| Component | `--btn-bg`, `--card-pad` | component author | variants (`.btn--ghost`) without new selectors |

> [!mistake]
> **Naming by value:** `--red: #dc2626` used for error text. Next year errors become orange, and now `--red` is orange. Name what it is **for**: `--color-error`.
> **Using primitives in components:** `.btn { background: var(--green-700) }` skips the semantic layer, so a theme can't change it.
> **Too many tokens:** a token used once is just a hard-coded value with extra steps.

> [!try]
> Add `--color-action-hover` and use it in `.btn:hover`. Then build a second theme by changing only semantic tokens.

**→ Challenge: Three Layers of Tokens**

### Lab 11.3 — Themes: Dark Mode and Brand Variants

A theme is just **new values for the same semantic tokens**. Components never change.

```html
<style>
  :root { --bg: #ffffff; --text: #1f2937; --accent: #166534; color-scheme: light dark; }
  [data-theme="dark"] { --bg: #111827; --text: #f3f4f6; --accent: #4ade80; }
  @media (prefers-color-scheme: dark) {
    :root:not([data-theme="light"]) { --bg: #111827; --text: #f3f4f6; --accent: #4ade80; }
  }
  .page { background: var(--bg); color: var(--text); padding: 16px; border-radius: 10px; margin: 8px 0; }
  .page a { color: var(--accent); }
</style>
<div class="page"><p>Light by default. <a href="#">Menu</a></p></div>
<div class="page" data-theme="dark"><p>Same CSS, dark tokens. <a href="#">Menu</a></p></div>
```

| Way | Code | Use |
|---|---|---|
| follow the system | `@media (prefers-color-scheme: dark) { :root { … } }` | default for most sites |
| user's choice | `[data-theme="dark"] { … }` set by a toggle (JavaScript, Chapter 9 of JS) | a "🌙" button that remembers |
| one property, two values | `color: light-dark(#1f2937, #f3f4f6);` with `color-scheme: light dark` | newer browsers (Baseline 2024); keep a fallback |
| native parts | `color-scheme: light dark;` | scrollbars and form controls follow the theme |
| brand variant | `.festival { --accent: #b45309; }` | seasonal sections, sub-brands |

> [!mistake]
> **Inverting colours with `filter: invert(1)`:** photos turn into negatives. Change tokens instead.
> **Forgetting contrast in the dark theme:** check text and links in **both** themes. Pure white on pure black can glare; `#f3f4f6` on `#111827` is easier.
> **Only `prefers-color-scheme`:** some people want a dark site on a light system. Offer a toggle too.

> [!try]
> Add a third theme, `[data-theme="festival"]`, by setting only the three tokens.

**→ Challenge: Add a Dark Theme**

**→ Challenge: Custom properties & cascade**

### Lab 11.4 — How Variables Really Work: Fallbacks, Scope and Gotchas

Custom properties are **inherited** and **resolved late**, when the browser computes each element's style. That gives them three behaviours that surprise people.

```html
<style>
  :root { --size: red; }              /* not a size! */
  .a { font-size: 30px; font-size: var(--size); }   /* invalid when computed: NOT 30px */
  .b { color: var(--accent, darkorange); }          /* --accent isn't set: fallback used */
  .c { --gap: 12; margin-top: calc(var(--gap) * 1px); }  /* a number becomes a length */
  .card { --pad: 24px; }
  .card p { padding: var(--pad); background: #eef; } /* inherits --pad from .card */
</style>
<p class="a">.a: the 30px line was thrown away at parse time; var(--size) fails later, so it inherits the default size.</p>
<p class="b">.b uses the fallback colour.</p>
<p class="c">.c has a 12px top margin from a unitless number.</p>
<div class="card"><p>Padding comes from the parent's token.</p></div>
```

| Rule | What it means | Real-world use |
|---|---|---|
| fallback | `var(--x, 8px)`, even nested: `var(--x, var(--y, 8px))` | components that work without a theme |
| inherited | set on a parent, every child sees it | theming a section (`.festival`) |
| scoped | set on `.card`, only `.card` and its children see it | component knobs |
| invalid at computed-value time | a bad value makes the property behave like `unset`, it does **not** fall back to the line above | why `@supports` and typed `@property` matter (Chapter 13) |
| no units magic | `--n: 12` then `calc(var(--n) * 1px)` | spacing scales, progress bars |
| not in media queries | `@media (min-width: var(--bp))` does **not** work | breakpoints stay as plain numbers |

> [!mistake]
> **`--gap: 12; margin: var(--gap)px`** doesn't make `12px`. Use `calc(var(--gap) * 1px)`.
> **Spaces in the name:** `var( --brand )` is fine, but `--brand color` is not a name. Names are case-sensitive: `--Brand` ≠ `--brand`.

> [!ivlothaan]
> Tokens = named decisions. Primitives → semantic → component. Themes swap semantic values. Variables inherit, have fallbacks, and a bad value makes the property fall back to `unset`, not to your earlier line.

**→ Challenge: Safe Fallback Colour**

**→ Challenge: Predict: The Invalid Variable**

**→ Challenge: Predict: Who Sees the Variable?**

---

## Chapter 12 — Animations and Transitions

> [!story]
> The tokens are ready. Now Kavi asks for the "Order" button to feel alive when you touch it, and the offer banner to gently pulse. Divya knows motion must be smooth, cheap for the phone, and polite: some customers get dizzy from movement.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Transitions | 12.1 |
| Transforms | 12.2 |
| Keyframe Animations (and Reduced Motion) | 12.3 |
| More Animation Control | 12.4 |

### Lab 12.1 — Transitions

A transition animates the change between two styles, for example normal → hover:

```html
<style>
  button {
    background: saddlebrown; color: white; border: 0; padding: 12px 20px; border-radius: 8px;
    transition: background-color 0.2s ease, transform 0.2s ease;
  }
  button:hover { background-color: darkgreen; transform: translateY(-2px); }
  button:active { transform: translateY(0); }
</style>
<button>Order now</button>
```

```text
transition: background-color   0.2s    ease
            │                  │       └─ timing: ease, linear, ease-in-out
            │                  └─ duration
            └─ which property (avoid "all")
```

> [!mistake]
> Putting `transition` only on `:hover`. Then it animates going **in** but snaps going **out**. Put it on the normal state.

> [!tip]
> Keep UI transitions short (0.15–0.3s). Animating `width`, `height` or `top` makes the browser redo **layout** every frame. `transform` and `opacity` can often skip layout and paint and be handled by the compositor, so they are *usually* cheaper, but not always (huge layers, many elements, some browsers). Don't trust rules of thumb: record it in DevTools → Performance and look for long frames.

**→ Challenge: Smooth Button Hover**

### Lab 12.2 — Transforms

```html
<style>
  .row { display: flex; gap: 24px; padding: 24px; }
  .row div { width: 70px; height: 70px; background: peru; color: white; display: grid; place-items: center; border-radius: 8px; font-size: .8rem; }
  .t1 { transform: translateX(10px) translateY(-10px); }
  .t2 { transform: scale(1.2); }
  .t3 { transform: rotate(15deg); }
  .t4 { transform: skewX(-10deg); }
</style>
<div class="row"><div>none</div><div class="t1">move</div><div class="t2">scale</div><div class="t3">rotate</div><div class="t4">skew</div></div>
```

Transforms change how a box **looks**, not where the layout thinks it is: neighbours don't move.

**→ Challenge: Lift the Card on Hover**

### Lab 12.3 — Keyframe Animations (and Reduced Motion)

```html
<style>
  @keyframes pulse {
    from { transform: scale(1); }
    50%  { transform: scale(1.05); }
    to   { transform: scale(1); }
  }
  .offer { display: inline-block; background: gold; padding: 10px 16px; border-radius: 8px; animation: pulse 1.5s ease-in-out infinite; }

  @media (prefers-reduced-motion: reduce) {
    .offer { animation: none; }
  }
</style>
<p class="offer">Buy 2 teas, get a vada free!</p>
```

```text
animation: pulse   1.5s   ease-in-out   infinite
           │       │      │             └─ how many times (or 3)
           │       │      └─ timing
           │       └─ duration
           └─ @keyframes name
```

| Use | Tool |
|---|---|
| change on hover/focus/class | `transition` |
| runs by itself, loops, many steps | `@keyframes` + `animation` |
| loading spinners | `rotate` keyframes, `linear infinite` |
| attention once | `animation-iteration-count: 2` |

> [!mistake]
> Endless motion everywhere. For people with vestibular disorders, moving things cause dizziness and nausea. Always add the `prefers-reduced-motion` query, and never animate long text.

> [!ivlothaan]
> `--name: value` on `:root`, `var(--name)` everywhere. `transition` on the normal state makes hovers smooth. `transform` + `opacity` are usually the cheapest to animate (measure to be sure). `@keyframes` for loops, and turn them off for reduced motion.

**→ Challenge: Pulse the Offer**

**→ Challenge: Predict: The Snapping Button**

**→ Challenge: Predict: Reduced Motion Done Right**

---

### Lab 12.4 — More Animation Control

```html
<style>
  .box { width: 60px; height: 60px; background: peru; border-radius: 8px; margin: 18px; display: inline-block; }
  @keyframes slide { from { transform: translateX(0); } to { transform: translateX(120px); } }
  .a { animation: slide 1.2s ease-in-out 0.3s 3 alternate both; }   /* name duration easing delay count direction fill */
  .spin { transform-origin: bottom left; animation: turn 2s linear infinite; }
  @keyframes turn { to { rotate: 360deg; } }
  .stage { perspective: 400px; display: inline-block; }
  .flip { transform: rotateY(40deg); background: saddlebrown; }
  @media (prefers-reduced-motion: reduce) { .a, .spin { animation: none; } }
</style>
<div class="box a"></div><br>
<div class="box spin"></div>
<div class="stage"><div class="box flip"></div></div>
```

| Property | Values | Means |
|---|---|---|
| `animation-delay` | `0.3s`, negative starts part-way | wait before starting |
| `animation-iteration-count` | `3`, `infinite` | how many times |
| `animation-direction` | `normal`, `reverse`, `alternate` | back and forth |
| `animation-fill-mode` | `none`, `forwards`, `backwards`, `both` | keep the first/last frame's styles before/after |
| `animation-play-state` | `paused`, `running` | pause on hover |
| `transform-origin` | `center` (default), `top left`, `50% 100%` | the pivot point |
| `translate` / `rotate` / `scale` | separate properties | combine without overwriting `transform` |
| `perspective` + `rotateY()` | 3D depth | card flips |

```playground animation
```

**Multiple transforms run right to left:** `transform: translateX(100px) rotate(45deg)` rotates first, then moves along the original axis. Swap them and the result changes.

**Layout → Paint → Composite.** Each frame, the browser may have to:

```text
Style      which rules apply?
Layout     where and how big is every box?      ← width, height, top, margin, font-size
Paint      fill in the pixels                   ← color, background, box-shadow
Composite  stack the painted layers             ← often transform, opacity
```

Changing a later-stage property *can* skip earlier stages. But it depends on the browser and the page: a huge element, many animated items, or a `filter` can still be slow. **Measure:** DevTools → Performance → record, interact, and look for red long frames and purple (layout) / green (paint) bars. DevTools → Rendering → "Paint flashing" shows what repaints.

> [!tip]
> Debug animations in DevTools → **Animations** panel: slow them to 10%, scrub through, and replay.

**→ Challenge: Predict: What Does the Browser Redo?**

---

## Chapter 13 — Modern CSS Features and Browser Support

> [!story]
> Divya reads about a shiny new CSS feature on social media and uses it everywhere. On Kavi's old Android phone, half the page breaks. Modern CSS is wonderful, but a professional asks two questions first: **does it work for my users**, and **what happens if it doesn't**?

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How to Check Support | 13.1 |
| Fallbacks and `@supports` | 13.2 |
| `@property`, `@scope` and Custom Property Inheritance | 13.3 |
| Optional Previews (Check Support Before Using) | 13.4 |

### Lab 13.1 — How to Check Support

| Where | What it tells you |
|---|---|
| MDN page → **Baseline** badge | "Widely available" (safe), "Newly available" (works in all current major browsers, maybe not older ones), "Limited" (not in every engine yet) |
| caniuse.com | % of real users whose browser supports it, plus known bugs |
| your own analytics | which browsers *your* visitors use (Kavi's customers use older Android phones) |

There are three main browser **engines**: Chromium (Chrome, Edge, Samsung Internet, Opera), WebKit (Safari, and every browser on iPhone), and Gecko (Firefox). Test in at least one of each.

| Strategy | Means | Example |
|---|---|---|
| **Progressive enhancement** | build a solid basic version, add extras for browsers that can | plain colour, then `color-mix()` tint on top |
| **Graceful degradation** | build the full version, make sure it fails politely | a grid that becomes a stacked list |
| **Vendor prefixes** (`-webkit-`) | old experimental names | leave them to a build tool (Autoprefixer); don't write new code that depends on them |

> [!mistake]
> "It works on my laptop" is not testing. Your laptop has the newest Chrome; many users don't. Check Baseline, and try your page in Safari or Firefox too.

**→ Challenge: Tidy It With Nesting**

**→ Challenge: Shorten With :is()**

**→ Challenge: Predict: What "Baseline Widely Available" Means**

### Lab 13.2 — Fallbacks and `@supports`

The simplest fallback is the cascade itself: a browser drops declarations it doesn't understand and keeps the previous one.

```html
<style>
  .btn {
    background: #a0522d;                                         /* everyone */
    background: color-mix(in oklch, saddlebrown, white 15%);    /* newer browsers override it */
    color: white; border: 0; padding: 10px 16px; border-radius: 8px;
  }
  .cards { display: flex; flex-wrap: wrap; gap: 8px; }          /* fallback layout */
  @supports (grid-template-rows: subgrid) {
    .cards { display: grid; grid-template-columns: repeat(3, 1fr); }  /* only if subgrid exists */
  }
  @supports not (text-wrap: balance) {
    h2 { max-width: 20ch; }                                       /* rough substitute */
  }
  .cards div { background: cornsilk; padding: 8px; flex: 1 1 120px; }
</style>
<button class="btn">Order</button>
<h2>Kavi's new filter coffee is here</h2>
<div class="cards"><div>Tea</div><div>Coffee</div><div>Vada</div></div>
```

| Syntax | Means |
|---|---|
| `@supports (prop: value)` | apply if the browser understands that declaration |
| `@supports not (...)` | apply if it doesn't |
| `@supports selector(:has(a))` | test a selector |
| `(a) and (b)`, `(a) or (b)` | combine |

**→ Challenge: Predict: The Fallback Line**

**→ Challenge: Safe Upgrade with @supports**

**→ Challenge: Predict: @supports not**

### Lab 13.3 — `@property`, `@scope` and Custom Property Inheritance

Custom properties **inherit** by default and are just text to the browser, so it can't animate them. `@property` registers a type:

```html
<style>
  @property --angle { syntax: "<angle>"; inherits: false; initial-value: 0deg; }
  .ring { width: 90px; height: 90px; border-radius: 50%;
    background: conic-gradient(saddlebrown var(--angle), cornsilk 0);
    transition: --angle 1s; }
  .ring:hover { --angle: 270deg; }      /* now it animates smoothly */
  @media (prefers-reduced-motion: reduce) { .ring { transition: none; } }

  @scope (.card) to (.card-body) {      /* style inside .card, but stop at .card-body */
    p { color: saddlebrown; font-weight: bold; }
  }
</style>
<div class="ring" title="Hover me"></div>
<div class="card"><p>Inside the card: styled</p><div class="card-body"><p>Inside the body: left alone</p></div></div>
<p>Outside the card: left alone</p>
```

| Feature | Use | Support |
|---|---|---|
| `@property` | typed, animatable custom properties; `inherits: false` stops leaking into children | Baseline 2024 |
| `@scope (root) to (limit)` | styles that only apply inside a component, with a lower boundary | newer: check Baseline; keep a class-based fallback |
| `inherits: false` / scoped tokens | stop a parent's `--color` changing every nested component | |

**→ Challenge: The Colour That Leaks**

### Lab 13.4 — Optional Previews (Check Support Before Using)

> [!tip]
> These are newer features. At the time of writing, not every engine supports all of them, so treat this lab as **optional** and always pair them with a fallback.

```css
/* Anchor positioning: a tooltip tied to its button, no JavaScript */
.btn  { anchor-name: --order; }
.tip  { position: absolute; position-anchor: --order; top: anchor(bottom); left: anchor(center); }

/* Scroll-driven animation: a reading progress bar */
@keyframes grow { from { scale: 0 1; } to { scale: 1 1; } }
.progress { transform-origin: left; animation: grow linear both; animation-timeline: scroll(); }

/* View transitions: smooth change between two states or pages */
@view-transition { navigation: auto; }
::view-transition-old(root), ::view-transition-new(root) { animation-duration: .25s; }
```

| Feature | What it replaces | Fallback |
|---|---|---|
| anchor positioning | JS tooltip libraries | plain `position: absolute` under the button |
| scroll-driven animations | scroll event listeners | no animation (wrap in `@supports (animation-timeline: scroll())`) |
| view transitions | page-change animation libraries | instant change (browsers without it just skip the animation) |

> [!ivlothaan]
> Check Baseline. Write the safe version first and let the cascade or `@supports` add the new one. Mark experimental features as optional and never let core content depend on them.

**→ Challenge: What Does an Old Browser Do?**

---

## Chapter 14 — CSS Accessibility

> [!story]
> Mani can't use a mouse well, so he uses the Tab key. Kavi's cousin in Madurai uses Windows high-contrast mode. A school student reads the site zoomed to 200% on a cheap phone. The page *looked* finished. It wasn't. CSS can make or break all three.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Focus Indicators and Touch Targets | 14.1 |
| Zoom, Text Size and Reflow | 14.2 |
| Forced Colours, Dark Mode and Contrast | 14.3 |
| Hidden Content, Generated Content and Order | 14.4 |

### Lab 14.1 — Focus Indicators and Touch Targets

```html
<style>
  a, button { font: inherit; }
  :focus-visible { outline: 3px solid darkorange; outline-offset: 3px; }
  .chip { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 12px; border: 1px solid #ccc; border-radius: 99px; background: white; }
  .tiny { font-size: 11px; padding: 0 2px; }
</style>
<p>Press Tab: <button class="chip">Tea</button> <button class="chip">Coffee</button> <button class="tiny">x</button></p>
```

| Requirement | Guideline |
|---|---|
| focus is visible | WCAG 2.4.7; a good ring has ≥ 3:1 contrast and isn't hidden under other boxes |
| focus isn't covered | WCAG 2.4.11: sticky headers must not hide the focused element (add `scroll-padding-top`) |
| target size | WCAG 2.2: at least **24 × 24 px** (AA); **44 × 44 px** is the comfortable target (AAA, and platform guidelines) |

> [!mistake]
> Focus styles made only with `box-shadow`. In Windows high-contrast (forced colours) mode, shadows are removed and the focus disappears. Use `outline` (it's kept), or add `outline: 2px solid transparent` next to the shadow: invisible normally, visible in forced colours.

**→ Challenge: Bigger Tap Targets**

**→ Challenge: Focus Ring for Custom Chips**

### Lab 14.2 — Zoom, Text Size and Reflow

| Test | Must still work | WCAG |
|---|---|---|
| zoom to 200% | everything readable, nothing cut off | 1.4.4 Resize text |
| 320 CSS px wide (= 1280px at 400% zoom) | no sideways scroll for normal text pages | 1.4.10 Reflow |
| bigger letter/line/word spacing | text doesn't overlap or get clipped | 1.4.12 Text spacing |

What breaks these: fixed `height` on text boxes, `overflow: hidden` on text, font sizes in `px` only, `max-width` in `px` too small, and `user-scalable=no`.

```html
<style>
  .bad  { height: 40px; overflow: hidden; width: 200px; background: mistyrose; }
  .good { min-height: 40px; max-width: 100%; background: honeydew; }
  .bad, .good { padding: 6px; margin: 6px 0; line-height: 1.5; letter-spacing: 0.12em; word-spacing: 0.16em; }
</style>
<div class="bad">With extra text spacing, the end of this text is cut off and lost.</div>
<div class="good">With min-height, the box grows and nothing is lost.</div>
```

**→ Challenge: Nothing Gets Cut Off**

### Lab 14.3 — Forced Colours, Dark Mode and Contrast

```html
<style>
  :root { --bg: #fffaf0; --text: #2b1d10; --brand: saddlebrown; color-scheme: light dark; }
  @media (prefers-color-scheme: dark) {
    :root { --bg: #1d1712; --text: #f3e9dc; --brand: #e0a46b; }   /* re-check contrast for BOTH themes */
  }
  body { background: var(--bg); color: var(--text); }
  .btn { background: var(--brand); color: var(--bg); border: 2px solid transparent; padding: 8px 14px; border-radius: 8px; }
  @media (forced-colors: active) {
    .btn { border-color: ButtonText; }   /* system colour keywords */
  }
</style>
<p>Switch your system to dark mode to see the second theme.</p>
<button class="btn">Order</button>
```

| Situation | What happens | What you do |
|---|---|---|
| `forced-colors: active` (Windows contrast themes) | the user's colours replace yours; backgrounds, shadows, gradients removed | use real borders/outlines (even transparent ones), system colours like `CanvasText`, `ButtonText` |
| `prefers-color-scheme: dark` | user prefers dark | tokens per theme; test contrast in both |
| `prefers-contrast: more` | wants stronger contrast | thicker borders, no faint greys |
| `color-scheme: light dark` | tells the browser both themes exist | form controls and scrollbars follow |

**→ Challenge: Fix the Faded Text**

**→ Challenge: Respect Reduced Motion**

### Lab 14.4 — Hidden Content, Generated Content and Order

```html
<style>
  .visually-hidden { position: absolute !important; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; border: 0; }
  .new::after { content: " ★" / ""; color: goldenrod; }   /* decorative star: empty alt text after the slash */
</style>
<button><span aria-hidden="true">🛒</span><span class="visually-hidden">Cart, 2 items</span></button>
<p class="new">Ginger tea (new) ₹15</p>
```

| Need | Use |
|---|---|
| hide from everyone | `display: none` or `hidden` |
| hide visually, keep for screen readers | `.visually-hidden` utility (the one place `!important` is reasonable: a utility must always win) |
| visible decoration screen readers should skip | `aria-hidden="true"` in HTML, or `content: "★" / ""` |
| real information | real HTML text, never only `::before` |

**Visual order vs DOM order:** `order`, `row-reverse`, `grid-area` placement and `dense` move boxes on screen, not in the Tab sequence or reading order. If the visual order must change, change the HTML.

**Accessible form styling:** keep labels visible (placeholders vanish when you type), show errors with text and an icon, not only red borders, and make `:focus-visible` obvious on every field.

> [!ivlothaan]
> Visible focus (outline, not just shadow), targets 24px+ (44px better), nothing breaks at 200% zoom or 320px, both themes pass contrast, forced colours keeps borders, and the screen order matches the HTML order. Then **test** with Tab, zoom and DevTools emulation: looking right is not proof.

**→ Challenge: Accessibility Rescue: Kavi's Old Page**

**→ Challenge: Predict: Hidden From Whom?**

---

## Chapter 15 — CSS Architecture

> [!story]
> Kavi's site now has 900 lines of CSS written by three people over two years. Every change breaks something else, and every fix adds another `!important`. Divya's new rule: before writing a new line, decide **where** it belongs.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Layers of a Stylesheet | 15.1 |
| Naming: BEM | 15.2 |
| Layers, Specificity Budget and Files | 15.3 |
| Refactoring Legacy CSS | 15.4 |

### Lab 15.1 — The Layers of a Stylesheet

| Layer | Holds | Example |
|---|---|---|
| tokens | design decisions as variables | `--color-brand`, `--space-2`, `--radius-m` |
| reset / base | browser differences, element defaults | `* { box-sizing }`, `body { font }`, `img { max-width }` |
| layout | page structure | `.container`, `.page-grid`, `.stack` |
| components | reusable pieces | `.card`, `.btn`, `.menu` |
| utilities | one-job helpers | `.visually-hidden`, `.text-center`, `.mt-2` |

**Reset vs normalise:** a *reset* removes browser defaults (then you rebuild them); a *normalise* keeps useful defaults and only fixes inconsistencies. Most modern projects use a small "modern reset": `box-sizing`, `margin: 0` on body, `img { display: block; max-width: 100% }`, `font: inherit` on form controls.

```css
:root {
  --color-brand: saddlebrown;  --color-surface: cornsilk;
  --space-1: .25rem; --space-2: .5rem; --space-3: 1rem; --space-4: 2rem;   /* a spacing scale */
  --radius-m: 10px;
}
```

> [!tip]
> A spacing **scale** (4, 8, 16, 32...) instead of random values (13px, 17px, 22px) makes pages look consistent and makes reviews faster: anything off-scale stands out.

**→ Challenge: Predict: The Stylesheet Order**

### Lab 15.2 — Naming: BEM

**BEM** = Block, Element, Modifier: `.block__element--modifier`.

```html
<style>
  .card { background: var(--surface, cornsilk); padding: 12px; border-radius: 10px; max-width: 260px; margin-bottom: 8px; }
  .card__title { margin: 0; color: saddlebrown; }
  .card__price { font-weight: bold; }
  .card--featured { outline: 3px solid gold; }
</style>
<article class="card"><h3 class="card__title">Masala tea</h3><p class="card__price">₹12</p></article>
<article class="card card--featured"><h3 class="card__title">Ginger tea</h3><p class="card__price">₹15</p></article>
```

| Approach | Looks like | Good for |
|---|---|---|
| BEM | `.card__title--big` | flat specificity (one class), clear ownership |
| utility classes | `class="p-3 rounded bg-cream"` | fast building, tiny CSS; HTML gets busy |
| component-scoped CSS | CSS Modules, `@scope`, framework styles | apps with many components |

There's no single right methodology. The goals are the same: **one class per rule, predictable specificity, names that say what a thing is**.

**→ Challenge: Name It With BEM**

### Lab 15.3 — Layers, Specificity Budget and Files

```css
/* main.css */
@layer reset, tokens, base, layout, components, utilities;
@import url("base/reset.css") layer(reset);
@import url("tokens/colors.css") layer(tokens);
@import url("components/card.css") layer(components);
@import url("utilities/a11y.css") layer(utilities);
```

```text
styles/
├── base/        reset.css, typography.css
├── tokens/      colors.css, spacing.css
├── layouts/     container.css, grid.css
├── components/  button.css, card.css, form.css
├── utilities/   spacing.css, accessibility.css
└── main.css     the layer order + imports
```

This is one reasonable structure, not a law. The reasoning matters: **find things fast, change one thing safely**.

| Specificity budget | Rule |
|---|---|
| ids in CSS | none |
| nesting depth | 1–2 levels |
| `!important` | only in utilities that must always win |
| element selectors | only in base |

> [!tip]
> Note *why* in a comment when a rule is surprising: `/* z-index 20: above the sticky header (10), below modals (100) */`. Future you is a teammate too.

**→ Challenge: Flatten the Selector**

### Lab 15.4 — Refactoring Legacy CSS

A safe order for cleaning up a messy stylesheet:

```text
1. Screenshot every page (before)        so you can compare after
2. Extract tokens                         repeated colours/spacing → variables
3. Remove duplicates                      the same declarations in 4 places → one class
4. Lower specificity                      #ids and deep chains → one class each
5. Delete the !important flags            one at a time, checking the page each time
6. Wrap old code in a layer               @layer legacy { ... }: new code wins without a fight
7. Compare screenshots (after)            visual regression: nothing should change by accident
```

> [!ivlothaan]
> Tokens for decisions, base for elements, layout for structure, components for pieces, utilities for one-off jobs. One class per rule. Layers decide order. Refactor in small steps and compare screenshots.

**→ Challenge: Refactor: Remove the !important Flags**

**→ Challenge: Review: Which Class Name Fits BEM?**

**→ Challenge: Review: Find the Dead Line**

---

## Chapter 16 — Browser Rendering and Performance

> [!story]
> On Kavi's old phone, the homepage takes four seconds before anything shows, and the menu jumps down when the photos load. Divya wants to fix it, but she has learned the hard way: **measure first, then change**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How CSS Becomes Pixels | 16.1 |
| Render-Blocking CSS and Layout Shifts | 16.2 |
| Containment, `content-visibility`, `will-change` | 16.3 |
| Measure Before You Optimise | 16.4 |

### Lab 16.1 — How CSS Becomes Pixels

```text
HTML ──parse──▶ DOM ─┐
                     ├─▶ Style (match rules) ─▶ Render tree ─▶ Layout ─▶ Paint ─▶ Composite ─▶ screen
CSS  ──parse──▶ CSSOM┘          (display:none boxes are left out of the render tree)
```

| Stage | Triggered again by changing... |
|---|---|
| style recalculation | classes, attributes, `:hover`, almost anything |
| layout (reflow) | sizes, positions, fonts, content, window width |
| paint | colours, shadows, backgrounds, visibility |
| composite | often `transform`, `opacity` (if the element has its own layer) |

> [!mistake]
> "Transforms are always free." Promoting many elements to layers costs memory, big layers take time to upload, and some combinations still repaint. These are tendencies, not laws: measure in DevTools on a slow device profile.

**→ Challenge: Animate the Cheap Way**

### Lab 16.2 — Render-Blocking CSS and Layout Shifts

The browser won't paint the page until the CSS in `<head>` has loaded (otherwise you'd see an unstyled flash). So CSS size and requests matter.

| Problem | Fix |
|---|---|
| one huge CSS file for every page | split per page/feature; remove unused rules (DevTools → **Coverage**) |
| `@import` chains inside CSS | they load one after another: use `<link>`s or a build step |
| print CSS blocking the screen | `<link rel="stylesheet" href="print.css" media="print">` doesn't block rendering |
| web fonts delaying text | `font-display: swap`, preload the one or two critical fonts |
| images pushing content down (layout shift, CLS) | `width`/`height` attributes or `aspect-ratio` reserve the space |

```html
<style>
  .slot { max-width: 260px; background: #eee; }
  .slot img { width: 100%; height: auto; aspect-ratio: 4 / 3; display: block; }
</style>
<div class="slot"><img src="lessons/img/kadai.svg" alt="The kadai" width="400" height="300"></div>
<p>This text never jumps: the image space was reserved before it loaded.</p>
```

**→ Challenge: Stop the Jumping Menu**

### Lab 16.3 — Containment, `content-visibility`, `will-change`

```css
.menu-card  { contain: layout paint; }             /* changes inside can't affect outside layout */
.long-list  { content-visibility: auto; contain-intrinsic-size: auto 600px; }  /* skip rendering off-screen sections */
.drawer     { will-change: transform; }            /* only while it's about to animate, then remove */
```

| Tool | Helps when | Careful |
|---|---|---|
| `contain` | big pages with independent widgets | `paint` clips overflow; it creates a containing block |
| `content-visibility: auto` | very long pages (menus, feeds, docs) | needs `contain-intrinsic-size` or the scrollbar jumps; Baseline 2024 |
| `will-change` | a known, upcoming animation | permanent `will-change` on many elements wastes memory |

**Measure:** DevTools → **Performance** (record, look for long tasks and layout/paint bars), **Lighthouse** (LCP, CLS), **Rendering** (paint flashing, layout shift regions), **Coverage** (unused CSS).

**→ Challenge: Predict: Which Change Is Cheapest?**

**→ Challenge: Skip Rendering Off-Screen Days**

### Lab 16.4 — Measure Before You Optimise

Guessing wastes time. Measure, change one thing, measure again.

| Tool (Chrome DevTools) | What it shows | Use it when |
|---|---|---|
| **Lighthouse** | a performance score and a list of what to fix | first look at any page |
| **Performance** panel (record, reload) | every frame: style, layout, paint, composite | the page feels slow or janky |
| **Performance insights / Layout shifts** | which element moved, and why | content jumps while loading |
| **Coverage** (Ctrl+Shift+P → "Coverage") | how much of your CSS is unused on this page | a huge stylesheet |
| **Rendering** → Paint flashing | green flashes where the page repaints | animations feel heavy |
| **Network** → throttling "Slow 4G" | how a cheap phone on mobile data sees it | always, before you ship |

The three **Core Web Vitals** Google uses (good values):

| Metric | Measures | Good | CSS's part |
|---|---|---|---|
| **LCP** Largest Contentful Paint | when the main content appears | ≤ 2.5 s | lean, early CSS; no render-blocking extras |
| **CLS** Cumulative Layout Shift | how much things jump | ≤ 0.1 | reserve space: `aspect-ratio`, `width`/`height` on images, font fallbacks |
| **INP** Interaction to Next Paint | how fast the page reacts to a tap | ≤ 200 ms | cheap animations (`transform`, `opacity`) |

```html
<style>
  /* Reserve the space before the photo arrives: no jump (CLS) */
  .photo { width: 100%; aspect-ratio: 4 / 3; background: #eee; display: block; }
  /* Animate cheap properties: no layout per frame */
  .toast { transition: transform .2s, opacity .2s; }
  .toast:hover { transform: translateY(-4px); }
</style>
<div class="photo" role="img" aria-label="Masala tea (photo loading)"></div>
<p class="toast">Hover me: transform, not top.</p>
```

> [!mistake]
> **Optimising without a number:** "I added `will-change` everywhere, it must be faster" usually makes it slower.
> **Testing only on your fast laptop:** throttle the CPU (4× slowdown) and network in DevTools.

> [!ivlothaan]
> DOM + CSSOM → style → layout → paint → composite. CSS in the head blocks the first paint, so keep it lean. Reserve space so nothing jumps. Animate `transform` and `opacity`. And always: **measure, change one thing, measure again**.

**→ Challenge: Predict: Which Web Vital Is It?**

**→ Challenge: Predict: Why CSS Blocks the Page**

---

## Chapter 17 — Debugging and Compatibility

> [!story]
> "Works on my laptop," says Divya. Then Kavi's cousin in Madurai opens the site on an iPhone: the menu scrolls sideways and the big photo is cut off at the bottom. The bug only shows on one browser and one width. Debugging is a skill with steps, not luck.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Debugging Any Layout Bug | 17.1 |
| DevTools Superpowers | 17.2 |
| Cross-Browser Compatibility | 17.3 |
| The Bug Catalogue | 17.4 |

### Lab 17.1 — Debugging Any Layout Bug

Find the **root cause** before you type a fix:

```text
1. Reproduce    which width? which browser? which content?
2. Isolate      Inspect the broken box; turn rules off one by one (tick boxes)
3. Read         Computed: final size/position, and which rule won (Styles: crossed-out losers)
4. Visualise    box model diagram, flex/grid overlay badges, "Show layout shift regions"
5. Explain      say in one sentence WHY it happens ("the span's min-width: auto stops it shrinking")
6. Fix + test   the smallest change; check other widths and the keyboard again
```

| Symptom | Usual suspect | Tool |
|---|---|---|
| sideways scroll on phones | fixed width, long word, `100vw` with a scrollbar | device toolbar + `* { outline: 1px solid red }` |
| style "does nothing" | selector doesn't match, lost the cascade, invalid value | Styles panel ⚠ and crossed-out rules |
| element behind another | stacking context | 3D View / Layers panel |
| flex item won't shrink | `min-width: auto` | Computed min-width |
| gap you can't explain | margin collapse, inline whitespace, image baseline gap | box model diagram |

**Testing beyond your eyes:** visual regression tools (screenshot before/after with a small tolerance), Lighthouse and axe for accessibility, and a real device or two.

**→ Challenge: Bold, but Not Red**

### Lab 17.2 — DevTools Superpowers

Every browser has DevTools (F12, or right-click → Inspect). These features find most CSS bugs in under a minute:

| Feature | Where | Finds |
|---|---|---|
| Styles panel, crossed-out rules | Elements → Styles | a rule that lost the cascade |
| ⚠ warning icon next to a property | Elements → Styles | invalid value or misspelt property |
| Computed tab | Elements → Computed | the final value, and which rule set it |
| Box model diagram | Elements → Computed (top) | surprise margin, padding or border |
| `flex` / `grid` badges | next to the element in the Elements tree | turn on overlays: lines, gaps, areas |
| Force state `:hov` | Elements → Styles → `:hov` | `:hover`, `:focus-visible` styles without the mouse |
| Device toolbar | Ctrl+Shift+M | phone widths, touch |
| Rendering tab | ⋮ → More tools → Rendering | emulate dark mode, reduced motion, forced colours, vision deficiencies |

A debug stylesheet you can paste in for a minute:

```html
<style>
  /* Paste while debugging, delete before you ship */
  * { outline: 1px solid rgb(255 0 0 / .4); }
  .row { display: flex; gap: 8px; }
  .row > * { min-width: 0; }
</style>
<div class="row"><span>Tea</span><span>Coffee</span><span>Averyveryverylongunbrokenwordthatcausestrouble</span></div>
```

`outline` doesn't take space, so it shows every box without moving anything (a `border` would change the layout you're debugging).

> [!mistake]
> **Editing in DevTools and forgetting to copy the fix** into your file. DevTools changes vanish on reload.
> **Debugging the wrong element:** the scrolling element is often a child. Hover elements in the tree until the highlight matches the problem.

> [!try]
> Open any site, turn on the grid overlay on a layout, then emulate `prefers-reduced-motion: reduce` in the Rendering tab.

**→ Challenge: Predict: The Right DevTools Tool**

### Lab 17.3 — Cross-Browser Compatibility

The big engines: **Blink** (Chrome, Edge, Samsung Internet, Opera), **WebKit** (Safari; on iPhone most browsers use WebKit too) and **Gecko** (Firefox). Test in at least one of each.

| Check | Where | Meaning |
|---|---|---|
| **Baseline** badge | MDN pages, web.dev | *Newly available*: works in all major browsers now. *Widely available*: has worked for 30+ months: safe for everyone |
| support table | caniuse.com, MDN "Browser compatibility" | which versions, partial support notes |
| `@supports` | your CSS | ship the new thing only where it works (Lab 13.2) |
| Autoprefixer | your build tool | adds `-webkit-` prefixes you still need, from a browser list |

Common real-world gaps and their safe pattern:

```html
<style>
  .hero {
    height: 100vh;   /* fallback for old browsers */
    height: 100dvh;  /* the visible height on phones, even with the address bar */
    background: linear-gradient(#166534, #14532d);
    color: white; display: grid; place-items: center;
  }
  .glass {
    background: rgb(255 255 255 / .85);           /* fallback: readable without blur */
  }
  @supports (backdrop-filter: blur(4px)) {
    .glass { background: rgb(255 255 255 / .4); backdrop-filter: blur(4px); }
  }
</style>
<div class="hero"><p class="glass">Kavi Tea Kadai</p></div>
```

| Gap | Symptom | Fix |
|---|---|---|
| `100vh` on phones | bottom cut off under the address bar | `100dvh` after a `100vh` fallback |
| `backdrop-filter` | flat or unreadable on older browsers | solid fallback + `@supports` |
| form controls | look different everywhere | `appearance: none` then style; keep focus rings |
| fonts | layout shifts or different widths | `font-display: swap`, a close fallback font |
| new selectors (`:has()`) | whole rule ignored in old browsers | don't put old and new selectors in one list |

> [!mistake]
> **`a:has(img), .old-browser-safe { … }`**: if a browser doesn't understand one selector in a list, it drops the whole rule. Write them as two rules.
> **Testing only Chrome:** iPhones are a big share of users in many countries, and they run WebKit.

**→ Challenge: The Phone Height Bug**

**→ Challenge: Predict: What Autoprefixer Does**

### Lab 17.4 — The Bug Catalogue

Most CSS bugs are the same few, again and again. Learn the pattern; the fix follows.

| Symptom | Real cause | Fix |
|---|---|---|
| page scrolls sideways on phones | `width: 100vw` (includes the scrollbar), fixed widths, long words/URLs | `width: 100%`, `max-width`, `overflow-wrap: anywhere` |
| flex item won't shrink, text spills | `min-width: auto` on flex items | `min-width: 0` on the item |
| small gap under images | images are inline and sit on the text baseline | `img { display: block }` |
| margin "leaks" out of a box | margin collapse | `padding`, `display: flow-root`, or `gap` |
| `z-index: 9999` does nothing | the element is in a lower stacking context | fix the parent's `z-index`/`opacity`/`transform` |
| `position: sticky` doesn't stick | an ancestor has `overflow: hidden`, or no `top` | remove the overflow, add `top: 0` |
| `height: 100%` does nothing | the parent has no definite height | use flex/grid, or `min-height` on the parent |
| style "does nothing" | typo, invalid value, wrong selector, lost the cascade | Styles panel ⚠ and crossed-out rules |
| `:hover` sticks on phones | touch devices emulate hover | `@media (hover: hover) { … }` |
| text unreadable in dark mode | hard-coded colours | tokens for both themes |

```html
<style>
  .card { display: flex; gap: 8px; border: 1px solid #ccc; padding: 8px; max-width: 300px; }
  .card img { display: block; width: 60px; height: 60px; background: peru; }
  .card .body { min-width: 0; }                    /* lets it shrink */
  .card .url { overflow-wrap: anywhere; }          /* breaks long links */
</style>
<div class="card">
  <img alt="">
  <div class="body"><b>Order online</b><p class="url">https://kavi-tea-kadai.example/order/masala-tea-with-extra-ginger</p></div>
</div>
```

> [!ivlothaan]
> Reproduce → isolate → read Computed → explain the cause in one sentence → smallest fix → test other widths and browsers. Check Baseline before using new features, and always ship a fallback.

> [!try]
> Delete `min-width: 0` and `overflow-wrap` above, then shrink the width. Watch which bug from the table appears.

**→ Challenge: Find the Sideways Scroll**

**→ Challenge: The Flex Item That Won't Shrink**

**→ Challenge: Review: Find the Root Cause**

---

## Chapter 18 — Testing and Validation

> [!story]
> Divya changes the button padding for the home page. It looks great. Two days later Kavi calls: the checkout button on the order page is now cut in half. She never looked at that page. Eyes check one page; **tests check all of them, every time**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Validate Your CSS | 18.1 |
| Lint with Stylelint | 18.2 |
| Visual Regression Testing | 18.3 |
| Automated Accessibility and Responsive Checks | 18.4 |

### Lab 18.1 — Validate Your CSS

Browsers **silently skip** CSS they don't understand. A validator tells you what was skipped.

```html
<style>
  p { colour: crimson; }        /* misspelt property: ignored */
  p { padding: 10 px; }         /* space before the unit: ignored */
  p { margin: 12px; color: darkgreen; }   /* valid */
</style>
<p>Only the last rule works. The validator would flag the first two.</p>
```

| Tool | Catches | Doesn't catch |
|---|---|---|
| W3C CSS Validator (jigsaw.w3.org/css-validator) | misspelt properties, invalid values, missing braces | a selector that matches nothing, bad design, contrast |
| W3C HTML Validator (validator.w3.org) | broken nesting, duplicate ids, missing `alt` | anything about looks |
| DevTools Styles ⚠ | invalid values, live, on the real page | rules you never looked at |
| Your editor (VS Code) | typos as you type | cascade problems |

> [!mistake]
> **"It passed the validator, so it's correct."** Valid CSS can still be unreadable, inaccessible or broken on phones. Validation is the first check, not the last.
> **Fearing vendor-prefix warnings:** `-webkit-` lines show as warnings; they are fine when you need them.

**→ Challenge: Make the Stylesheet Valid**

**→ Challenge: Predict: What the Validator Misses**

### Lab 18.2 — Lint with Stylelint

A **linter** checks your team's rules automatically: no `!important`, no id selectors, no duplicate properties. Teams run it in the editor and in CI, so bad CSS can't be merged.

```bash
npm install --save-dev stylelint stylelint-config-standard
npx stylelint "**/*.css"
```

```json
{
  "extends": ["stylelint-config-standard"],
  "rules": {
    "declaration-no-important": true,
    "selector-max-id": 0,
    "selector-max-specificity": "0,3,0",
    "color-named": "never",
    "declaration-block-no-duplicate-properties": true
  }
}
```

| Rule | Stops | Why it matters |
|---|---|---|
| `declaration-no-important` | `!important` | keeps the cascade predictable (Chapter 2) |
| `selector-max-id: 0` | `#header .nav a` | ids are too heavy to override |
| `selector-max-specificity` | long chains | a specificity budget (Lab 15.3) |
| `color-named: never` | `color: red` | forces tokens or a palette |
| `no-descending-specificity` | a weaker rule after a stronger one for the same element | rules that "do nothing" |

> [!tip]
> Save the config as `.stylelintrc.json` in the project root. Add `"lint:css": "stylelint \"**/*.css\""` to `package.json` scripts, and run it in your GitHub Actions workflow.

**→ Challenge: Predict: What This Lint Rule Stops**

### Lab 18.3 — Visual Regression Testing

A **visual regression test** takes a screenshot of each page, compares it with an approved one (the **baseline**), and fails when pixels change. It catches the "I broke a page I didn't look at" bug.

```text
// tests/visual.spec.js  (Playwright)
import { test, expect } from '@playwright/test';

for (const width of [360, 768, 1280]) {
  test(`order page at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/order.html');
    await expect(page).toHaveScreenshot(`order-${width}.png`, {
      animations: 'disabled',     // freeze motion: no flaky diffs
      maxDiffPixelRatio: 0.01     // allow tiny anti-aliasing differences
    });
  });
}
```

```bash
npx playwright test                       # compare with the baselines
npx playwright test --update-snapshots    # ONLY after you checked the change is intended
```

| Step | What happens |
|---|---|
| first run | saves baselines (`order-360.png` …) to commit |
| later runs | a new screenshot vs baseline; a diff image shows changed pixels in red |
| intended change | review the diff, then update the baselines |
| unintended change | that's the bug: fix the CSS |

> [!mistake]
> **Flaky tests:** animations, dates, random content and late web fonts change pixels on every run. Disable animations, use fixed test data, wait for fonts.
> **Updating baselines without looking:** then the test approves your bug.

**→ Challenge: Predict: The Failing Screenshot Test**

**→ Challenge: Predict: The Flaky Screenshot**

### Lab 18.4 — Automated Accessibility and Responsive Checks

Automate what machines are good at, and do the rest by hand.

| Check | Tool | Automated? |
|---|---|---|
| contrast, missing labels, `alt` | axe DevTools, Lighthouse, `@axe-core/playwright` | ✅ |
| no sideways scroll at 320/360/768/1280px | Playwright: compare `scrollWidth` with the width | ✅ |
| focus visible on every control | Playwright: press Tab, screenshot | partly |
| 200% zoom and 400% reflow | browser zoom, by hand | ❌ by hand |
| keyboard-only use of the whole page | you, with Tab / Shift+Tab / Enter | ❌ by hand |
| screen reader reads it sensibly | NVDA (Windows), VoiceOver (Mac/iPhone), TalkBack (Android) | ❌ by hand |
| does it look right and feel right | a person | ❌ by hand |

```text
// tests/a11y.spec.js
import AxeBuilder from '@axe-core/playwright';
test('home has no detectable a11y issues', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});
```

> [!ivlothaan]
> Validator for syntax, linter for team rules, screenshots for "did anything move", axe for the machine-checkable accessibility, and your own keyboard and eyes for the rest. Tests run on every push, so you stop breaking pages you didn't look at.

**→ Challenge: Predict: Automated Checks Passed. Done?**

---

## Chapter 19 — Independent Projects: Style From a Brief

> [!story] The makeover
> Time to give the plain homepage its makeover, and then to style real pages from a client's brief. No new properties: everything from Chapters 1–18, put together, plus the checks a professional runs before saying "done".

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Divya's Style Plan | 19.1 |
| The Pro Checklist | 19.2 |
| Guided Project: Kavi's Homepage Makeover | 19.3 |
| Review AI-Written CSS | 19.4 |
| Build From a Brief | 19.5 |

### Lab 19.1 — Divya's Style Plan

Real stylesheets are ordered from general to specific, so the cascade works **for** you:

```text
1. Tokens      :root { --brand; --soft; --radius; --space }     one place for design decisions
2. Base        *, *::before, *::after { box-sizing: border-box }
               body { font; line-height; color }  img { max-width: 100% }
3. Layout      .container, header (flex), .menu (grid), footer
4. Components  .card, .btn, .badge   (one class each, low specificity)
5. States      :hover, :focus-visible, .is-active
6. Responsive  @media (min-width: ...) at the end, or next to each component
```

> [!tip]
> Name classes by **what they are**, not how they look: `.btn-primary`, not `.green-button`. When Kavi changes the brand to blue, `.green-button` becomes a lie.

**→ Challenge: One Place for Every Decision**

### Lab 19.2 — The Pro Checklist

Looking right is not the same as being accessible. A page can look perfect and still trap keyboard users, break at 200% zoom, or read in the wrong order. Before you call a page done, **test** it:

| Area | Check | Quick test |
|---|---|---|
| Responsive | no sideways scrolling at 360px | DevTools device toolbar, iPhone SE size |
| Responsive | images and long words fit | `max-width: 100%`, `overflow-wrap` |
| Readable | text at least 16px (`1rem`), line height ~1.5 | read it on a phone |
| Contrast | 4.5 : 1 for text | DevTools colour picker shows the ratio |
| Focus | every link, button and input shows a visible focus | press Tab through the page |
| Zoom | still works at 200% zoom | Ctrl + |
| Order | Tab order and reading order match what you see (no `order` / `row-reverse` surprises) | Tab through; read it with a screen reader |
| Forced colours | borders/outlines still show in Windows high contrast | DevTools → Rendering → emulate forced-colors |
| Motion | animations stop with reduced motion | DevTools → Rendering → emulate |
| Clean | no `!important`, no ids in selectors, no inline styles | search the file |
| Dark spots | text over images has a dark layer | look at the hero |

```html
<style>
  a, button { color: saddlebrown; }
  :focus-visible { outline: 3px solid darkorange; outline-offset: 3px; }   /* one rule for the whole site */
  .visually-hidden { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
</style>
<p><a href="#menu">Menu</a> <button>Order</button> <button aria-label="Search"><span aria-hidden="true">🔍</span><span class="visually-hidden">Search</span></button></p>
<p>Click here, then press Tab: the orange ring shows where you are.</p>
```

**→ Challenge: Bring Back the Focus Ring**

### Lab 19.3 — Guided Project: Kavi's Homepage Makeover

```html
<style>
  /* 1. tokens  2. base  3. header (flex)  4. menu (grid)  5. cards  6. button + hover  7. focus */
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

**→ Challenge: Kavi's Homepage Makeover**

### Lab 19.4 — Review AI-Written CSS

AI tools write CSS fast, and it often *looks* fine on the screen it was tested on. Your value is knowing what to check. Common problems in generated CSS:

| Red flag | Why it hurts | Better |
|---|---|---|
| `!important` everywhere | nothing can be overridden later | fix the selector |
| `width: 1200px` on the page | sideways scrolling on phones | `max-width` + `margin: auto` |
| `outline: none` on everything | keyboard users are lost | a clear `:focus-visible` style |
| font sizes in `px`, `#aaa` text | hard to read, ignores user settings | `rem`, strong contrast |
| `height: 300px` on text boxes | text spills out when it grows | `min-height` |
| `position: absolute` for the whole layout | breaks at every other screen size | flex and grid |
| endless animations | dizziness, battery drain | `prefers-reduced-motion` |

> [!ivlothaan]
> Plan first (tokens, base, layout, components), build, then run the checklist. Knowing **why** each line exists is what lets you judge AI output instead of just accepting it.

**→ Challenge: Review: The AI-Written Stylesheet**

---

### Lab 19.5 — Build From a Brief

These projects give you a **brief**, not steps. Plan first (Lab 19.1), build, then run the pro checklist (Lab 19.2). The checker tests what the browser shows, at laptop and phone widths, so any sound technique passes.

| Project | You practise | Checked |
|---|---|---|
| Personal Portfolio | HTML + CSS from scratch, flex header, readable column | structure, nav row, contrast, focus, 360px |
| Product Catalogue | auto-fit grid, `object-fit`, aligned buttons | columns at both widths, photos, alignment, focus |
| Sales Dashboard | tokens, KPI grid, scrollable data table | tokens, wrapping, page reflow, contrast |
| Registration Form | form layout, focus, error states, targets | stacking, 44px targets, `:invalid`, contrast |
| Responsive News Article | content-driven layout, line length, fluid type | sidebar at both widths, `ch`, `clamp()`, images |
| Themeable Component Library | tokens, BEM components, dark theme | token-only theme, contrast in both themes |
| Broken Website Rescue | debugging someone else's HTML + CSS | reviewer check, reflow, cascade, duplicates |
| Design to Code | turning a design into structure and layout | layout at both widths, focus, reflow |

> [!tip]
> The checker can't judge everything: taste, naming, and whether your choices are easy for a teammate to change. Ask someone to review your code, or review it yourself a day later, and write one sentence per decision ("grid for the cards because they must align in two directions").

**→ Challenge: Project: Personal Portfolio**

**→ Challenge: Project: Product Catalogue**

**→ Challenge: Project: Sales Dashboard**

**→ Challenge: Project: Registration Form**

**→ Challenge: Project: Responsive News Article**

**→ Challenge: Project: Themeable Component Library**

**→ Challenge: Project: Broken Website Rescue**

**→ Challenge: Project: Design to Code**

**→ Challenge: Project: Café Price Card**

---

## Chapter 20 — Final Capstone and Assessment

> [!story]
> Kavi is opening a second kadai near the bus stand and wants the website ready for the opening day. This time Divya works alone: no step list, no hints. If she can build it, debug it and explain every choice, she is a real CSS developer, not someone who memorised properties.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Capstone Brief | 20.1 |
| The Final Assessment | 20.2 |
| After CSS: Working 2× With AI | 20.3 |

### Lab 20.1 — The Capstone Brief

Build Kavi's full responsive menu page from the brief in the challenge. Plan with Lab 19.1, run the pro checklist (Lab 19.2), and test at 360px and 1024px before you press Run.

| You show | How it's checked |
|---|---|
| layout that adapts | grid/flex at laptop and phone widths |
| tokens and clean cascade | variables, no `!important` |
| accessibility | contrast, visible focus, reduced motion |
| no breakage | no sideways scroll at 360px |

**→ Challenge: Capstone: Kavi's Responsive Menu Page**

### Lab 20.2 — The Final Assessment

Six tasks across the whole course: predict the cascade, calculate flex and grid, explain a stacking bug, rescue a broken page, and build a component from a brief. **There are no hints and no step-by-step help here**. That is the point: it shows what you can do alone.

| Task | Skill |
|---|---|
| Predict the Cascade | cascade, layers, specificity |
| Calculate flex-shrink | flex maths |
| Count the Grid Columns | grid track sizing |
| The Hidden Dropdown | stacking contexts |
| Rescue the Page | debugging, accessibility, responsive |
| Pricing Plans From a Brief | independent implementation |

> [!tip]
> Stuck? Go back to the chapter, re-read its "ivlothaan" box and try the chapter's exercises again. Then come back. Mastery means **85% or more** on your score, plus every project, the capstone and these six tasks.

**→ Challenge: Final: Predict the Cascade**

**→ Challenge: Final: Calculate flex-shrink**

**→ Challenge: Final: Count the Grid Columns**

**→ Challenge: Final: The Hidden Dropdown**

**→ Challenge: Final: Rescue the Page**

**→ Challenge: Final: Pricing Plans From a Brief**

### Lab 20.3 — After CSS: Working 2× With AI

You can now **judge** CSS, not just write it. That is the skill AI can't replace. Use AI to draft, and use what you learned to check:

| AI gives you | You check (chapter) |
|---|---|
| a layout | does it work at 360px and with long text? (9, 17) |
| a colour scheme | contrast in both themes (4, 11, 14) |
| `!important` and long selectors | cascade, layers, tokens (2, 15) |
| animations | `transform`/`opacity`, reduced motion (12, 16) |
| "works in all browsers" | Baseline + a fallback (13, 17) |

> [!ivlothaan]
> Syntax → behaviour → building → solving alone → debugging and refactoring → professional CSS. Finishing a course is not mastery. Building, debugging and explaining real pages is. Next stop: **JavaScript**, to make these pages do things.

**→ Challenge: Which Test Finds It?**
