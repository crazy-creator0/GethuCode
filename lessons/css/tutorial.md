# CSS Fundamentals & Layout

> **HTML is the skeleton. CSS is everything else.** Colors, fonts, layouts, animations, responsiveness — all CSS. In 60 minutes, you'll go from plain text to stunning, professional-grade layouts.

---

## Chapter 1 — How CSS Works

CSS (Cascading Style Sheets) tells browsers *how to present* HTML. CSS lives in three places:

### Where to Write CSS

```html
<!-- 1. External stylesheet (BEST — separate concerns) -->
<link rel="stylesheet" href="style.css">

<!-- 2. Internal style block (OK for single-page demos) -->
<style>
  body { background: #0a0c10; }
</style>

<!-- 3. Inline styles (AVOID — no separation, hard to maintain) -->
<p style="color: red; font-size: 18px;">Only as last resort</p>
```

> **Golden Rule:** Always use external stylesheets in real projects. Mixing HTML and CSS is a maintenance nightmare. Every developer who sees inline styles weeps a little.

### The Anatomy of a CSS Rule

```css
/* selector  { property: value; } */
   h1        { color:    #5FA8FF; }
/*                               ^--- semicolons are required! */

p {
  color: #8A93A3;       /* text color */
  font-size: 16px;      /* size */
  line-height: 1.6;     /* space between lines — no units = multiplier */
  margin-bottom: 12px;  /* space after paragraph */
}
```

### The Cascade — Why CSS is "Cascading"

When multiple rules target the same element, CSS resolves conflicts using three factors **in order**:

| Priority | Factor | Example |
|----------|--------|---------|
| 1st | **Origin** | Author styles beat browser defaults |
| 2nd | **Specificity** | `#id` beats `.class` beats `tag` |
| 3rd | **Source order** | Later rules beat earlier rules |

---

## Chapter 2 — Selectors (The Most Important Skill)

Selecting the right element is half the battle. Master these and you can style anything.

### Basic Selectors

```css
/* Type — targets all elements of that type */
p { color: gray; }
h1 { font-size: 2rem; }

/* Class — reusable, the #1 selector in real projects */
.card { background: white; border-radius: 8px; }
.btn-primary { background: blue; color: white; }

/* ID — unique per page, high specificity (use sparingly!) */
#hero { min-height: 100vh; }

/* Universal — targets EVERYTHING (use carefully!) */
* { box-sizing: border-box; }
```

### Combinators

```css
/* Descendant: .parent .child — any depth inside parent */
.nav a { text-decoration: none; }

/* Child: .parent > .child — DIRECT children only */
.menu > li { display: inline-block; }

/* Adjacent sibling: a + b — b immediately after a */
h2 + p { margin-top: 0; }

/* General sibling: a ~ b — all b's after a */
h2 ~ p { color: gray; }
```

### Pseudo-classes (Powerful!)

```css
/* State-based */
a:hover   { color: blue; }
a:visited { color: purple; }
button:focus { outline: 2px solid blue; }  /* accessibility! */
input:disabled { opacity: 0.5; }

/* Structural */
li:first-child    { font-weight: bold; }
li:last-child     { margin-bottom: 0; }
li:nth-child(2)   { color: red; }
li:nth-child(odd) { background: #f5f5f5; }

/* Negation */
button:not(.secondary) { background: blue; }

/* Form states */
input:valid   { border-color: green; }
input:invalid { border-color: red; }
input:focus   { box-shadow: 0 0 0 3px rgba(0,120,255,0.3); }
```

### Pseudo-elements

```css
/* ::before and ::after insert content — no HTML changes needed! */
.card::before {
  content: "🔥";
  position: absolute;
  top: 10px; right: 10px;
}

/* Styling first line / first letter */
p::first-line   { font-variant: small-caps; }
p::first-letter { font-size: 2em; float: left; }

```

---

## Chapter 3 — Specificity & The Box Model

### Specificity — The Points System

| Selector | Points |
|----------|--------|
| `!important` | 🚨 Overrides everything (avoid!) |
| `style=""` inline | 1000 |
| `#id` | 100 |
| `.class`, `:pseudo-class`, `[attr]` | 10 |
| `tag`, `::pseudo-element` | 1 |

```css
/* Specificity: 0-0-1 (1 tag) */
p { color: gray; }

/* Specificity: 0-1-0 (1 class) — WINS over tag */
.highlight { color: yellow; }

/* Specificity: 0-1-1 (1 class + 1 tag) — WINS over class alone */
p.highlight { color: orange; }

/* Specificity: 1-0-0 (1 ID) — WINS over everything below */
#main { color: red; }
```

> **Best Practice:** Keep specificity low. Using only classes (`.btn`, `.card`) makes styles predictable and easy to override. Fighting specificity wars with IDs is a sign of architectural problems.

### The Box Model — Every Element is a Rectangle

```css
.box {
  /* Content area */
  width: 300px;
  height: 200px;
  
  /* Padding: space INSIDE the border */
  padding: 20px;            /* all sides */
  padding: 10px 20px;       /* top/bottom  left/right */
  padding: 5px 10px 15px 20px; /* top right bottom left (clockwise) */
  
  /* Border */
  border: 2px solid #333;
  border-radius: 8px;       /* rounded corners */
  
  /* Margin: space OUTSIDE the border */
  margin: 20px auto;        /* top/bottom auto centers horizontally */
}
```

### `box-sizing: border-box` — The Fix Everyone Needs

```css
/* The default (content-box) adds padding + border ON TOP of width */
/* So a 300px box with 20px padding renders as 340px wide! */

/* Fix: make width INCLUDE padding and border */
*, *::before, *::after {
  box-sizing: border-box;  /* Put this in EVERY project */
}

/* Now a 300px box is always 300px total width, period. */
```

---

## Chapter 4 — Colors, Typography, and Values

### Color Systems

```css
/* Named colors (limited, avoid except for quick demos) */
color: red;
background: transparent;

/* Hexadecimal (most common) */
color: #FF6B6B;      /* RGB shorthand */
color: #F00;         /* Short hex = #FF0000 */
color: #FF6B6B80;    /* With alpha (last 2 digits = 50% opacity) */

/* RGB and RGBA */
color: rgb(255, 107, 107);
color: rgba(255, 107, 107, 0.5);  /* 50% transparent */

/* HSL — most intuitive for design! */
color: hsl(0, 100%, 71%);         /* hue deg, saturation%, lightness% */
color: hsla(0, 100%, 71%, 0.8);   /* with alpha */

/* Modern: color() and oklch() for wider gamuts */

/* CSS Variables (custom properties) — use these! */
:root {
  --primary: #5FA8FF;
  --danger:  #FF6B6B;
  --bg:      #0A0C10;
}
.btn { background: var(--primary); }
.error { color: var(--danger); }
```

### Typography

```css
/* Font stack — fall back gracefully if first font unavailable */
body {
  font-family: 'Inter', -apple-system, BlinkMacSystemFont, 
               'Segoe UI', Roboto, sans-serif;
}

/* Sizing — prefer rem (relative to root) for accessibility */
body      { font-size: 16px; }  /* 1rem = 16px */
h1        { font-size: 2.5rem; }   /* 40px */
small     { font-size: 0.875rem; } /* 14px */
.caption  { font-size: clamp(12px, 1.5vw, 14px); } /* responsive! */

/* Font properties */
p {
  font-weight: 400;       /* 100 thin → 900 black */
  font-style: italic;
  line-height: 1.6;       /* 1.5-1.8 for body text — no units! */
  letter-spacing: 0.02em;
  text-transform: uppercase;
  text-align: center;     /* left | right | center | justify */
  text-decoration: none;
  word-spacing: 2px;
}

/* Truncate overflow text */
.truncate {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Multi-line clamp (max 3 lines then ...) */
.excerpt {
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

/* Google Fonts */
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap');
```

---

## Chapter 5 — Flexbox (The Layout Revolution)

Flexbox is a one-dimensional layout system. It controls either rows OR columns at a time.

```css
/* Container */
.flex-container {
  display: flex;
  
  /* Direction */
  flex-direction: row;            /* row | row-reverse | column | column-reverse */
  
  /* Wrapping */
  flex-wrap: wrap;                /* nowrap | wrap | wrap-reverse */
  
  /* Alignment on MAIN axis (horizontal if row) */
  justify-content: space-between; /* flex-start | flex-end | center | space-around | space-evenly */
  
  /* Alignment on CROSS axis (vertical if row) */
  align-items: center;            /* flex-start | flex-end | center | stretch | baseline */
  
  /* When wrapped: alignment of multiple lines */
  align-content: flex-start;
  
  /* Shorthand for direction + wrap */
  flex-flow: row wrap;
  
  /* Gap between items (modern, replaces margin hacks) */
  gap: 16px;
  gap: 12px 20px; /* row-gap column-gap */
}

/* Children */
.flex-item {
  /* Grow: how much to expand relative to siblings */
  flex-grow: 1;    /* 0 = don't grow (default), 1 = grow equally */
  
  /* Shrink: how much to compress */
  flex-shrink: 0;  /* 0 = don't shrink */
  
  /* Basis: initial size before growing/shrinking */
  flex-basis: 200px;
  
  /* Shorthand: grow shrink basis */
  flex: 1 1 200px;
  flex: 1;         /* shorthand for flex: 1 1 0 (equal sizing) */
  flex: none;      /* shorthand for flex: 0 0 auto (natural size) */
  
  /* Override container alignment for THIS item */
  align-self: flex-end;
  
  /* Ordering (visual, not DOM) */
  order: -1; /* negative = move before others */
}
```

### Flexbox Patterns You'll Use Daily

```css
/* CENTER ANYTHING */
.center {
  display: flex;
  justify-content: center;
  align-items: center;
}

/* NAVIGATION BAR */
.navbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  height: 60px;
}

/* CARD GRID (equal-width cards) */
.card-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}
.card { flex: 1 1 280px; } /* min 280px, grow equally */

/* SIDEBAR LAYOUT */
.page {
  display: flex;
  min-height: 100vh;
}
.sidebar { flex: 0 0 280px; } /* fixed 280px */
.content { flex: 1; }          /* takes remaining space */

/* PUSH TO EDGE (common pattern) */
.toolbar {
  display: flex;
  align-items: center;
}
.toolbar-title { flex: 1; }    /* push everything after to the right */
.toolbar-btn   { /* stays right */ }
```

---

## Chapter 6 — Checkpoint Quiz

Before we tackle CSS Grid, let's test your Flexbox knowledge.

1. **What is the default `flex-direction`?**
   - column
   - row
   - inline
   - block

2. **Which property aligns items along the MAIN axis?**
   - align-items
   - align-content
   - justify-content
   - flex-align

3. **What does `flex: 1` do?**
   - Gives the item a width of 1px
   - Allows the item to grow and shrink equally to fill space
   - Forces the item to the first position
   - Makes the item flex-direction: column

4. **How do you make flex items wrap to a new line?**
   - flex-wrap: wrap
   - overflow: wrap
   - white-space: normal
   - flex-flow: column

*(Answers: 1: row, 2: justify-content, 3: Allows the item to grow and shrink equally, 4: flex-wrap: wrap)*

---

## Chapter 7 — CSS Grid (The Most Powerful Layout)

Grid is two-dimensional: rows AND columns simultaneously.

```css
/* Container */
.grid {
  display: grid;
  
  /* Define columns */
  grid-template-columns: 200px 1fr 2fr;     /* fixed, flexible, double-flexible */
  grid-template-columns: repeat(3, 1fr);    /* 3 equal columns */
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr)); /* responsive! */
  
  /* Define rows */
  grid-template-rows: auto 1fr auto;         /* header | content | footer */
  
  /* Gap */
  gap: 20px;
  column-gap: 24px;
  row-gap: 16px;
  
  /* Named areas (CSS magic!) */
  grid-template-areas:
    "header header header"
    "sidebar main main"
    "footer footer footer";
}

/* Place items by name */
header  { grid-area: header; }
.sidebar { grid-area: sidebar; }
main    { grid-area: main; }
footer  { grid-area: footer; }

/* Place items by line number */
.item {
  grid-column: 1 / 3;   /* start at line 1, end at line 3 (spans 2 columns) */
  grid-row:    2 / 4;   /* start at line 2, end at line 4 */
}
.span-all {
  grid-column: 1 / -1;  /* span from first to last line */
}
```

### Grid Alignment

```css
/* Align ALL items in their cells */
.grid {
  justify-items: center;  /* horizontal within cell */
  align-items: center;    /* vertical within cell */
}

/* Align the GRID ITSELF in its container */
.grid {
  justify-content: center;  /* if grid is smaller than container */
  align-content: start;
}

/* Align ONE item within its cell */
.item {
  justify-self: end;
  align-self: start;
}
```

---

## Chapter 8 — Positioning and Z-Index

```css
.box {
  /* Static: normal flow (default) */
  position: static;

  /* Relative: offset from normal position, still in flow */
  position: relative;
  top: 10px;   /* move down 10px */
  left: -5px;  /* move left 5px */
  
  /* Absolute: taken OUT of flow, positioned relative to nearest non-static ancestor */
  position: absolute;
  top: 0; right: 0;      /* top-right corner of parent */
  
  /* Fixed: taken out of flow, positioned relative to VIEWPORT */
  position: fixed;
  bottom: 20px; right: 20px;  /* sticky bottom-right button */
  
  /* Sticky: relative UNTIL it hits a threshold, then fixed */
  position: sticky;
  top: 0;   /* sticks to top when scrolled past */
}

/* Z-index: stacking order (higher = in front) */
/* ONLY works on positioned elements! (not static) */
.modal    { position: fixed; z-index: 1000; }
.dropdown { position: absolute; z-index: 100; }
.content  { position: relative; z-index: 1; }
```

### The Stacking Context — Why z-index Sometimes Breaks

Imagine you have a table with sheets of paper on it. You can stack them and use z-index to say which paper goes on top. Easy.

Now imagine you put some sheets **inside a folder**. The folder creates its own private stack. No matter how high a z-index a sheet inside the folder has, it can never appear *above* a sheet that's outside the folder on the table. The folder is a **stacking context** — a self-contained z-index bubble.

```css
/* These CSS properties create a NEW stacking context (a new "folder"): */
/* transform (any value except none) */
/* opacity < 1 */
/* filter (any value except none) */
/* will-change */
/* position: fixed or sticky */

/* THE BUG — modal trapped inside a transformed parent: */
.site-header {
  position: fixed;
  top: 0;
  transform: translateZ(0); /* ← creates a stacking context! */
  z-index: 10;
}

.modal {
  position: fixed;
  z-index: 9999; /* ← this is compared INSIDE .site-header's context */
  /* The modal is a CHILD of .site-header, so its z-index is irrelevant */
  /* Result: modal appears BEHIND the header even with z-index: 9999! */
}

/* THE FIX: move the modal OUT of the transformed parent */
/* In HTML: put <div class="modal"> directly inside <body>, not inside <header> */
/* OR remove the transform from .site-header if it isn't needed */
```

> **Real-world:** This is one of the most Googled CSS bugs. You'll definitely hit it. Now you know exactly why it happens and how to fix it.

---

## Chapter 9 — Responsive Design & Media Queries

### Mobile-First Approach

```css
/* MOBILE styles (base — no media query) */
.container {
  width: 100%;
  padding: 0 16px;
}

.nav-links { display: none; } /* hidden on mobile */

/* TABLET — screens ≥ 768px */
@media (min-width: 768px) {
  .container { max-width: 768px; margin: 0 auto; }
  .card-grid { grid-template-columns: repeat(2, 1fr); }
}

/* DESKTOP — screens ≥ 1024px */
@media (min-width: 1024px) {
  .container { max-width: 1280px; }
  .nav-links { display: flex; }         /* show on desktop */
  .card-grid { grid-template-columns: repeat(3, 1fr); }
}

/* WIDE — screens ≥ 1440px */
@media (min-width: 1440px) {
  .hero-title { font-size: 4rem; }
}
```

### Modern Responsive Techniques

```css
/* Fluid typography — no breakpoints needed! */
h1 { font-size: clamp(1.5rem, 4vw, 3rem); }
/*
  clamp(minimum, preferred, maximum)
  │         │           └─ Never bigger than 3rem (48px on 16px base)
  │         └──────── Usually this — scales with viewport width
  └─────────────── Never smaller than 1.5rem (24px)

  Practical example:
  Your heading needs 24px on a 375px phone and 48px on a 1200px desktop.
  Without clamp: write 3 media queries.
  With clamp: font-size: clamp(1.5rem, 4vw, 3rem) — one line, done.
*/

/* Fluid spacing */
.section { padding: clamp(40px, 8vw, 120px) 0; }

/* Fluid container */
.container {
  width: min(100% - 32px, 1280px);  /* max 1280px, shrinks with padding */
  margin-inline: auto;               /* center horizontally */
}

```

---


### User Preferences (Media Queries)

```css
/* Respect user preferences for reduced motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.001ms !important;
    transition-duration: 0.001ms !important;
  }
}
```

---

## Chapter 10 — Animations and Transitions

### Transitions (Smooth State Changes)

```css
/* Property | Duration | Timing | Delay */
.btn {
  background: blue;
  transform: scale(1);
  transition: background 0.3s ease, transform 0.15s ease;
}
.btn:hover {
  background: darkblue;
  transform: scale(1.05);
}

/* Transition everything (can be expensive for performance) */
.card { transition: all 0.3s ease; }

/* Timing functions */
.smooth  { transition-timing-function: ease; }
.linear  { transition-timing-function: linear; }
.snappy  { transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1); }
.bounce  { transition-timing-function: cubic-bezier(0.34, 1.56, 0.64, 1); }
```

### Keyframe Animations

```css
@keyframes fadeIn {
  from { opacity: 0; transform: translateY(16px); }
  to   { opacity: 1; transform: translateY(0); }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); }
  50%       { transform: scale(1.05); }
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Apply animations */
.modal {
  animation: fadeIn 0.3s ease forwards;
}
.loading {
  animation: spin 0.8s linear infinite;
}
.badge {
  animation: pulse 2s ease-in-out infinite;
}

/* Animation properties */
.el {
  animation-name: fadeIn;
  animation-duration: 0.5s;
  animation-timing-function: ease;
  animation-delay: 0.1s;
  animation-iteration-count: 1;  /* or infinite */
  animation-direction: normal;   /* or reverse | alternate */
  animation-fill-mode: forwards; /* hold final state */
  animation-play-state: paused;  /* or running */
  
  /* Shorthand */
  animation: fadeIn 0.5s ease 0.1s 1 normal forwards;
}

```

---

## Chapter 11 — Variables, Functions, and Modern CSS

### CSS Custom Properties (Variables)

```css
:root {
  /* Colors */
  --color-primary:  hsl(210, 100%, 68%);
  --color-success:  hsl(160, 60%, 52%);
  --color-danger:   hsl(0,   75%, 65%);
  --color-bg:       hsl(220, 15%, 7%);
  --color-surface:  hsl(220, 15%, 12%);
  --color-text:     hsl(220, 20%, 90%);
  --color-muted:    hsl(220, 10%, 55%);

  /* Spacing scale */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 40px;

  /* Typography */
  --font-sans: 'Inter', system-ui, sans-serif;
  --font-mono: 'JetBrains Mono', Consolas, monospace;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;

  /* Borders & Shadows */
  --radius-sm: 4px;
  --radius:    8px;
  --radius-lg: 12px;
  --shadow:    0 4px 20px rgba(0,0,0,0.3);
  --shadow-lg: 0 12px 40px rgba(0,0,0,0.5);
}

/* Theme switching */
[data-theme="light"] {
  --color-bg:      hsl(0, 0%, 98%);
  --color-surface: hsl(0, 0%, 100%);
  --color-text:    hsl(220, 15%, 10%);
}
```

### Useful CSS Functions

```css
/* Math */
.element {
  width: calc(100% - 40px);
  font-size: min(5vw, 48px);
  padding: max(20px, 4vw);
  height: clamp(200px, 50vh, 600px);
}

/* Logical properties (for RTL languages) */
.card {
  margin-inline: auto;    /* margin-left + margin-right */
  padding-block: 24px;    /* padding-top + padding-bottom */
  border-inline-start: 3px solid blue; /* left in LTR, right in RTL */
}

/* Nesting (native, no preprocessor!) */
/*
  ⚠️ Browser support: Chrome 112+, Firefox 117+, Safari 16.5+ (2023 onwards)
  Check caniuse.com/css-nesting before using in production.
  For older browser support, use Sass or PostCSS instead.
*/
.card {
  background: white;
  
  & h2 { color: var(--color-primary); }      /* .card h2 */
  &:hover { box-shadow: var(--shadow); }     /* .card:hover */
  
  @media (min-width: 768px) {                /* responsive */
    flex-direction: row;
  }
}
```

---

## Chapter 12 — Dark Mode (`prefers-color-scheme`)

Dark mode is no longer optional — it's expected. CSS makes it incredibly easy by tying into the user's operating system preferences.

### The Media Query

```css
/* Default (Light Mode) */
:root {
  --bg-color: #ffffff;
  --text-color: #111111;
  --border-color: #dddddd;
}

/* Override for users who prefer Dark Mode */
@media (prefers-color-scheme: dark) {
  :root {
    --bg-color: #111111;
    --text-color: #eeeeee;
    --border-color: #333333;
  }
}

body {
  background-color: var(--bg-color);
  color: var(--text-color);
}
```

### The Toggle Pattern (Real World)

Users often want to override the OS preference. The standard pattern is to use a `data-theme` attribute on the `<html>` or `<body>` tag, toggled via JavaScript.

```css
/* 1. Base variables */
:root {
  --bg-color: #ffffff;
  --text-color: #111111;
}

/* 2. OS preference */
@media (prefers-color-scheme: dark) {
  :root {
    --bg-color: #111111;
    --text-color: #eeeeee;
  }
}

/* 3. Explicit overrides (win over OS) */
[data-theme="light"] {
  --bg-color: #ffffff !important;
  --text-color: #111111 !important;
}

[data-theme="dark"] {
  --bg-color: #111111 !important;
  --text-color: #eeeeee !important;
}
```

---

## Chapter 13 — Container Queries (`@container`)

This is the biggest revolution in CSS since Flexbox. Media queries (`@media`) look at the **browser window size**. Container queries (`@container`) look at the **parent container's size**.

This allows components to be truly reusable — a card can style itself differently depending on whether it's in a wide main content area or a narrow sidebar.

### 1. Define the Container

First, you must declare that an element is a "container" whose width should be tracked.

```css
.sidebar, .main-content {
  container-type: inline-size;
  /* Optional: give it a name */
  container-name: layout-zone;
}
```

### 2. Query the Container

```css
/* Base style for the card (mobile/narrow first) */
.product-card {
  display: flex;
  flex-direction: column;
}

/* If the card is inside a container wider than 400px... */
@container (min-width: 400px) {
  .product-card {
    flex-direction: row; /* go side-by-side! */
  }
}

/* You can even query specific containers by name */
@container layout-zone (min-width: 600px) { ... }
```

> **Why this matters:** You can drag and drop `.product-card` anywhere in your app, and it will adapt its layout based on the space it's given, completely ignoring the overall viewport size.

---

## Chapter 14 — The `:has()` Selector (Parent Selector)

For 20 years, CSS could only select downwards (children). If you hovered a child, you couldn't change the parent. Now, with `:has()`, you can!

### Basic Usage

```css
/* Select an <a> tag ONLY IF it contains an <img> */
a:has(img) {
  border: none;
  display: block;
}

/* Select a <figure> ONLY IF it has a <figcaption> inside */
figure:has(figcaption) {
  background: #f4f4f4;
}
```

### State-Based Parent Styling (No JS Required!)

```css
/* 1. Style the form based on a checkbox */
/* If the 'terms' checkbox is NOT checked, dim the submit button */
form:has(#terms:not(:checked)) .submit-btn {
  opacity: 0.5;
  pointer-events: none;
}

/* 2. Highlight sibling cards */
/* When hovering any card, blur the OTHER cards in the grid */
.card-grid:has(.card:hover) .card:not(:hover) {
  filter: blur(2px);
  opacity: 0.7;
}

/* 3. Empty state handling */
/* If a list has no <li> items, show a different background */
ul:not(:has(li)) {
  display: none;
}
```

---

## Chapter 15 — CSS Architecture (BEM Methodology)

When you work on a team, naming CSS classes becomes a nightmare. "What does `.active` apply to? Is `.title` used anywhere else?"

BEM (**B**lock, **E**lement, **M**odifier) is the industry-standard naming convention that solves this.

### The Rules

1. **Block**: A standalone component (`.card`, `.btn`, `.nav`)
2. **Element**: A child of the block (`__` double underscore)
3. **Modifier**: A different version/state (`--` double dash)

### Example: A Button

```html
<!-- Regular Button -->
<button class="btn">
  <span class="btn__icon"></span>
  <span class="btn__text">Click me</span>
</button>

<!-- Primary, Large Button (Modifiers) -->
<button class="btn btn--primary btn--large">
  ...
</button>
```

```css
.btn { /* Block */ }
.btn__icon { /* Element */ }
.btn__text { /* Element */ }
.btn--primary { /* Modifier */ }
.btn--large { /* Modifier */ }
```

### Why BEM is Powerful

It creates a flat CSS structure with minimal specificity wars. You never do `.card .title`. You do `.card__title`.

```css
/* ❌ BAD: High specificity, easily broken */
.sidebar ul li a.active { color: red; }

/* ✅ GOOD (BEM): Flat, predictable, reusable */
.sidebar__link--active { color: red; }
```

---

## Chapter 16 — Mini Project Part 1: Simple Profile Card

Before doing the complex dark card, let's style a simple profile card.

```css
/* Basic CSS applied to an HTML card */
.simple-card {
  border: 1px solid #ddd;
  padding: 16px;
  border-radius: 8px;
  text-align: center;
  max-width: 250px;
  margin: 20px auto;
}
.simple-card img {
  width: 80px;
  border-radius: 50%;
}
.simple-card h2 {
  margin: 10px 0 5px;
}
```

---

## Chapter 17 — Mini Project Part 2: Premium Dark Mode Card

Now, let's build a premium card component using everything you've learned:

```html
<!DOCTYPE html>
<html lang="en" data-theme="dark">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Premium Dark Card</title>
  <style>
    :root {
      --bg: #0A0C10;
      --surface: #141922;
      --border: #1E2530;
      --text: #E7EAF0;
      --muted: #8A93A3;
      --accent: #5FA8FF;
      --pass: #35D999;
      --radius: 12px;
      --shadow: 0 12px 40px rgba(0,0,0,0.5);
    }
    *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      background: var(--bg);
      color: var(--text);
      font-family: 'Inter', system-ui, sans-serif;
      display: grid;
      place-items: center;
      min-height: 100vh;
      padding: 20px;
    }

    /* ===== CARD ===== */
    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      padding: 28px;
      max-width: 380px;
      width: 100%;
      box-shadow: var(--shadow);
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }
    .card:hover {
      transform: translateY(-4px);
      box-shadow: 0 20px 60px rgba(0,0,0,0.6), 0 0 0 1px var(--accent) / 20%;
    }

    /* ===== CARD HEADER ===== */
    .card-header {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 20px;
      padding-bottom: 16px;
      border-bottom: 1px solid var(--border);
    }
    .avatar {
      width: 52px; height: 52px;
      border-radius: 50%;
      background: linear-gradient(135deg, var(--accent), var(--pass));
      display: grid; place-items: center;
      font-size: 22px;
      flex-shrink: 0;
    }
    .card-header-info h2 { font-size: 16px; font-weight: 600; }
    .card-header-info p  { font-size: 13px; color: var(--muted); margin-top: 2px; }

    /* ===== STATS GRID ===== */
    .stats { 
      display: grid; 
      grid-template-columns: repeat(3, 1fr); 
      gap: 1px;
      background: var(--border);
      border: 1px solid var(--border);
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 20px;
    }
    .stat {
      background: var(--surface);
      padding: 14px 10px;
      text-align: center;
    }
    .stat-value { font-size: 20px; font-weight: 700; color: var(--accent); }
    .stat-label { font-size: 11px; color: var(--muted); margin-top: 2px; }

    /* ===== TAGS ===== */
    .tags { display: flex; flex-wrap: wrap; gap: 6px; margin-bottom: 20px; }
    .tag {
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 11px;
      border: 1px solid var(--border);
      color: var(--muted);
      transition: border-color 0.15s, color 0.15s;
    }
    .tag:hover { border-color: var(--accent); color: var(--accent); cursor: pointer; }

    /* ===== BUTTON ===== */
    .btn-primary {
      width: 100%;
      padding: 12px;
      background: var(--accent);
      color: #08111C;
      border: none;
      border-radius: 8px;
      font-size: 14px;
      font-weight: 700;
      cursor: pointer;
      letter-spacing: 0.03em;
      transition: filter 0.15s, transform 0.1s;
    }
    .btn-primary:hover  { filter: brightness(1.1); }
    .btn-primary:active { transform: scale(0.98); }
  </style>
</head>
<body>
  <article class="card">
    <div class="card-header">
      <div class="avatar" aria-hidden="true">👩‍💻</div>
      <div class="card-header-info">
        <h2>Sarah Chen</h2>
        <p>Senior Frontend Engineer</p>
      </div>
    </div>
    <div class="stats" role="list" aria-label="GitHub stats">
      <div class="stat" role="listitem">
        <div class="stat-value">847</div>
        <div class="stat-label">Commits</div>
      </div>
      <div class="stat" role="listitem">
        <div class="stat-value">124</div>
        <div class="stat-label">Repos</div>
      </div>
      <div class="stat" role="listitem">
        <div class="stat-value">2.4k</div>
        <div class="stat-label">Stars</div>
      </div>
    </div>
    <div class="tags" aria-label="Skills">
      <span class="tag">React</span>
      <span class="tag">TypeScript</span>
      <span class="tag">CSS</span>
      <span class="tag">Node.js</span>
      <span class="tag">GraphQL</span>
    </div>
    <button class="btn-primary">View Profile</button>
  </article>
</body>
</html>
```

---

## Chapter 18 — Cascade Layers (`@layer`)

One of the hardest parts of CSS is managing **specificity** — making sure your utility classes override your component classes, and your component classes override your reset styles.

`@layer` solves this permanently by letting you explicitly define the priority order of your CSS, regardless of specificity or file load order!

### The Old Problem
```css
/* In library.css */
.card .title.is-active { color: blue; } /* Specificity: 0,3,0 */

/* In your style.css */
.card-title { color: red; } /* Specificity: 0,1,0 */

/* You want your style to win, but the library has higher specificity.
   You are forced to use !important or write ugly selectors to beat it. */
```

### The `@layer` Solution

```css
/* 1. Define the layer order (lowest priority to highest) */
@layer reset, framework, components, utilities;

/* 2. Put styles into layers */
@layer framework {
  /* Even with crazy specificity, this is in a lower-priority layer */
  #main .card .title.is-active { color: blue; }
}

@layer components {
  /* This ALWAYS wins over the framework layer, even with lower specificity! */
  .card-title { color: red; }
}

@layer utilities {
  /* This ALWAYS wins over components */
  .text-green { color: green; }
}
```

---

## Chapter 19 — Scroll Snap

Want to build a carousel, a TikTok-style feed, or a presentation deck? You don't need JavaScript for the scrolling logic. CSS `scroll-snap` handles it beautifully.

### The Container
```css
.carousel {
  display: flex;
  overflow-x: auto;
  
  /* Enable snapping on the X axis, making it mandatory to snap */
  scroll-snap-type: x mandatory;
  
  /* Smooth scrolling when clicking anchor links */
  scroll-behavior: smooth;
}
```

### The Children
```css
.carousel-slide {
  flex: 0 0 100%; /* Each slide takes 100% of container width */
  
  /* Snap to the center of the container */
  scroll-snap-align: center;
  
  /* Prevent the user from stopping halfway between slides */
  scroll-snap-stop: always;
}
```

---

## Chapter 20 — CSS Performance (Expert Optimizations)

For massive pages (like a feed with thousands of DOM nodes) or complex animations, poor CSS can cause your site to lag. Senior developers know how to give the browser hints to optimize rendering.

### 1. `content-visibility: auto`
This is a magic bullet for long pages. It tells the browser: "Don't bother rendering this element or its children until the user scrolls near it."

```css
.long-list-item, .footer {
  /* Skips rendering work when off-screen */
  content-visibility: auto;
  
  /* Provide an estimated height so the scrollbar doesn't jump around */
  contain-intrinsic-size: 500px;
}
```

### 2. `will-change` (Use Sparingly!)
If you know an element is going to animate soon (e.g., when the user hovers), you can tell the browser to prepare the GPU in advance.

```css
.sidebar {
  transition: transform 0.3s;
}

/* Prepare the GPU when the user hovers NEAR the sidebar, 
   so the actual animation is buttery smooth */
.sidebar-container:hover .sidebar {
  will-change: transform;
}

.sidebar.is-open {
  transform: translateX(0);
}
```
> ⚠️ **Warning:** Never apply `will-change` to everything (`* { will-change: all; }`). It consumes massive amounts of RAM and will crash the browser. Only apply it to specific elements right before they change, and ideally remove it after.

---

## Chapter 21 — Transforms, Gradients & Visual Effects

You've already seen `transform` and gradients used in earlier chapters without a full explanation. Here's the reference you actually need.

### Transform Functions

`transform` moves, rotates, resizes, or skews an element without affecting the layout of anything around it — which is exactly why it's the backbone of smooth animations.

```css
.box {
  transform: translateX(20px);        /* move right 20px */
  transform: translateY(-10px);       /* move up 10px */
  transform: translate(20px, -10px);  /* both at once */

  transform: scale(1.1);              /* 110% size, uniform */
  transform: scaleX(1.2);             /* stretch horizontally only */

  transform: rotate(45deg);           /* rotate clockwise */
  transform: skew(10deg, 0deg);       /* slant the shape */

  /* Combine multiple functions — applied left to right */
  transform: translateX(20px) rotate(10deg) scale(1.05);

  /* Always set the pivot point for rotate/scale (default is center) */
  transform-origin: top left;
}

/* 3D transforms need a perspective on the parent */
.scene { perspective: 800px; }
.card-3d {
  transform: rotateY(15deg);
  transform-style: preserve-3d;
}
```

> **Why `transform` over `top`/`left`/`width`:** Transform and `opacity` are the only properties the browser can animate on the GPU. Animating `width`, `top`, or `margin` forces the browser to recalculate layout on every frame — much slower and often janky.

### Gradients

```css
/* Linear — direction, then color stops */
.hero {
  background: linear-gradient(135deg, #5FA8FF, #35D999);
  background: linear-gradient(to right, red, orange, yellow); /* multi-stop */
  background: linear-gradient(180deg, transparent, rgba(0,0,0,0.6)); /* fade overlay */
}

/* Radial — spreads from a center point outward */
.spotlight {
  background: radial-gradient(circle at center, #fff, #000);
}

/* Conic — sweeps around a point like a pie chart (great for loaders) */
.progress-ring {
  background: conic-gradient(#5FA8FF 75%, #1E2530 0);
  border-radius: 50%;
}
```

### Filters and `backdrop-filter`

`filter` changes how an element itself renders. `backdrop-filter` changes how the content *behind* a transparent element renders — the effect behind frosted-glass UI.

```css
.dimmed   { filter: brightness(0.6); }
.grayscale { filter: grayscale(100%); }
.soft-blur { filter: blur(4px); }

/* Frosted glass card — the signature "glassmorphism" look */
.glass-panel {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px); /* Safari still needs the prefix */
  border: 1px solid rgba(255, 255, 255, 0.2);
}
```

### `clip-path` — Cutting Custom Shapes

Clips an element to a shape, hiding everything outside it — no images or extra markup needed:

```css
.circle-avatar { clip-path: circle(50%); }

.ribbon {
  clip-path: polygon(0 0, 100% 0, 100% 75%, 50% 100%, 0 75%);
}
```

---

## Chapter 22 — Selectors, Global Values & Details You'll Need Later

A last batch of tools that don't fit neatly elsewhere but come up constantly in real projects.

### Attribute Selectors

Target elements based on an HTML attribute instead of a class:

```css
/* Exact match */
input[type="email"] { border-color: blue; }

/* Attribute exists at all, any value */
[disabled] { opacity: 0.5; }

/* Starts with / ends with / contains */
a[href^="https://"]  { color: green; }   /* starts with */
a[href$=".pdf"]      { color: red; }     /* ends with */
a[href*="example"]   { text-decoration: underline; } /* contains anywhere */
```

### Global Values: `inherit`, `initial`, `unset`, `revert`

Any CSS property accepts these four special keywords instead of a normal value:

```css
.child {
  color: inherit;   /* copy the computed value from the parent */
  color: initial;   /* reset to the property's default browser value */
  color: unset;     /* acts like inherit if the property normally inherits, else like initial */
  color: revert;    /* roll back to the browser's built-in stylesheet, ignoring your CSS */
}
```

### `aspect-ratio` — Locking Proportions

Keeps an element's width-to-height ratio fixed as it resizes, without the old padding-percentage hack:

```css
.video-embed {
  aspect-ratio: 16 / 9;
  width: 100%;
}
.square-thumbnail {
  aspect-ratio: 1 / 1;
  object-fit: cover; /* crop the image to fill the box without distorting it */
}
```

### `@font-face` — Loading Your Own Fonts

For fonts not on Google Fonts, or for full control/performance, host the font files yourself:

```css
@font-face {
  font-family: 'Inter';
  src: url('/fonts/Inter-Regular.woff2') format('woff2');
  font-weight: 400;
  font-display: swap; /* show fallback text immediately, swap in once loaded */
}

body { font-family: 'Inter', sans-serif; }
```

### `@media print` — Styling for Printed Pages

```css
@media print {
  nav, .sidebar, .btn { display: none; }  /* hide UI chrome */
  body { color: #000; background: #fff; }
  a::after { content: " (" attr(href) ")"; } /* show link URLs on paper */
}
```

---

## Chapter 23 — What's Next?

You've mastered the visual layer of the web. You now know:

- ✅ How the cascade and specificity work
- ✅ Every selector type including pseudo-classes and pseudo-elements
- ✅ The box model and `box-sizing: border-box`
- ✅ Flexbox for one-dimensional layouts
- ✅ CSS Grid for two-dimensional layouts
- ✅ Positioning and stacking contexts
- ✅ Responsive design with media queries and `clamp()`
- ✅ Transitions and keyframe animations
- ✅ CSS custom properties and design tokens
- ✅ Transforms, gradients, filters, and clip-path
- ✅ Attribute selectors, global values, and @font-face

**What's Still Missing?**

Your pages look beautiful but are static. There's no interactivity, no dynamic data, no logic. That's exactly what **JavaScript** fixes. Move to the JS tutorial to make your pages *come alive*.