# HTML Fundamentals

## Chapter 1 — What Is HTML?

> [!story] Kavi's kadai goes online
> Kavi's tea kadai near Chennai Central is famous now. Customers keep asking: "Do you have a website? What's on the menu? Where exactly are you?"
> In this track you build that website, one piece at a time. HTML is the first piece: it decides **what is on the page**. CSS will make it pretty, and JavaScript will make it work.

> [!analogy] A labelled parcel
> When Kavi sends tea powder to a friend, the parcel has labels: "FROM", "TO", "FRAGILE". The labels don't change what's inside. They tell people **what each part is**. HTML does the same: you wrap each piece of text in a label called a **tag**, and the browser knows what it is.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| Tags, elements and attributes | read and write any HTML element | 1.1 |
| Nesting rules and empty elements | put elements inside each other correctly | 1.2 |
| The page skeleton | start every page the right way | 1.3 |
| Comments, whitespace and entities | leave notes, know why Enter "does nothing" | 1.4 |
| Source vs DOM | see what the browser really built from your code | 1.5 |

### Lab 1.1 — Tags, Elements and Attributes

Three words people mix up:

```text
 <p class="note">Open at 6 AM</p>
 └──────┬───────┘             └┬┘
   opening tag            closing tag
 └──────────────── element ─────────┘     the tags + everything inside
    class="note"  → attribute   (name = class, value = note)
```

A **tag** is the label in angle brackets. An **element** is the whole thing: opening tag, content, closing tag. Whatever sits between the tags gets that label:

```html
<h1>Kavi Tea Kadai</h1>
<p>Fresh masala tea, every morning from 6 AM.</p>
```

Extra details go **inside the opening tag** as **attributes**, written `name="value"`. A tag can have many:

```html
<p title="We open at 6 AM">Hover over me to see the title.</p>
<p lang="ta">வணக்கம்!</p>
<p id="hours" class="note highlight">Open 6 AM to 10 PM</p>
<a href="https://example.com" target="_blank" rel="noopener">A link with three attributes</a>
```

| Attribute | Works on | Used for |
|---|---|---|
| `id="hours"` | any tag | a unique name: for links (`#hours`), CSS and JavaScript. One per page. |
| `class="note"` | any tag | a group name for CSS and JavaScript. Many tags can share it, one tag can have several. |
| `title="..."` | any tag | a small tooltip on hover |
| `lang="ta"` | any tag | the language of that part |
| `hidden` | any tag | hides it |
| `tabindex="0"` | any tag | lets keyboard users Tab to it (Chapter 7) |
| `data-price="12"` | any tag | your own data for JavaScript |
| `href`, `src`, `alt`, `type` | specific tags | you'll meet them in Chapters 3 and 6 |

Attributes that work on **every** element (`id`, `class`, `title`, `lang`, `hidden`, `tabindex`, `data-*`, `style`) are called **global attributes**.

**Boolean attributes** are on or off. Writing them at all means "on", whatever the value:

```html
<input value="Mani" disabled>
<input value="Divya" disabled="false">   <!-- still disabled! -->
<input value="Kavi">
```

| Boolean attribute | Means |
|---|---|
| `disabled` | can't be used or sent |
| `required` | must be filled in |
| `checked` / `selected` | chosen by default |
| `hidden`, `open`, `autoplay`, `controls` | on |

> [!mistake]
> Writing `disabled="false"` to turn it off. The attribute is present, so it's **on**. To turn a boolean attribute off, remove it completely.

> [!mistake]
> Forgetting the closing tag. `<h1>Kavi Tea Kadai` with no `</h1>` makes **everything after it** part of the heading. Browsers try to guess the fix, and they guess badly.

> [!try]
> Add `hidden` to the first paragraph. It disappears. Remove it and it's back.

**→ Challenge: Predict: disabled="false"**

---

### Lab 1.2 — Tags Inside Tags, and Tags with No Inside

Tags go **inside** other tags, like boxes in boxes. The inner one must close **before** the outer one:

```html
<p>Our tea uses <strong>fresh <em>organic</em> ginger</strong>.</p>
```

```text
✓ <p> ... <strong> ... <em> ... </em> ... </strong> ... </p>     inner closes first
✗ <p> ... <strong> ... </p> ... </strong>                         crossed: broken
```

Some tags have **nothing inside**, so they have no closing tag. They are called **void** (empty) elements:

| Empty tag | What it does |
|---|---|
| `<br>` | line break |
| `<hr>` | a dividing line |
| `<img>` | an image |
| `<input>` | a form box |
| `<meta>`, `<link>` | settings in the head |

```html
<p>Kavi Tea Kadai<br>Chennai Central</p>
<hr>
<p>Open every day</p>
```

> [!tip]
> You may see `<br />` with a slash in older code. In HTML both work. Just pick one style.

**Nesting rules (content models).** Not every element may go inside every other. The ones that catch beginners:

| Rule | ✗ Wrong | ✓ Right |
|---|---|---|
| `<p>` holds only text-level content | `<p><div>Menu</div></p>` | `<div><p>Menu</p></div>` |
| lists hold only `<li>` directly | `<ul><p>Tea</p></ul>` | `<ul><li><p>Tea</p></li></ul>` |
| no interactive inside interactive | `<a href="/"><button>Go</button></a>` | `<a href="/">Go</a>` or a `<button>` |
| `<li>` only inside `<ul>`/`<ol>` | a lonely `<li>` | wrap it in a list |
| table cells only inside rows | `<table><td>…</td></table>` | `<table><tr><td>…</td></tr></table>` |

**Block vs inline.** Block elements (`div`, `p`, `h1`, `ul`, `section`) start on a new line and take the full width. Inline elements (`span`, `a`, `strong`, `img`) sit inside a line of text. That's only the default look; CSS can change it. What matters for nesting is the rule table above.

**→ Challenge: Spot the Bug: The Giant Heading**

**→ Challenge: Review: The Broken Paragraph**

---

### Lab 1.3 — The Page Skeleton

Every real page starts with this skeleton. Change the `<title>` and look at what you'd see on the browser tab:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Kavi Tea Kadai</title>
</head>
<body>
  <h1>Kavi Tea Kadai</h1>
  <p>Open every day, 6 AM to 10 PM.</p>
</body>
</html>
```

| Line | What it does | If you forget it |
|---|---|---|
| `<!DOCTYPE html>` | "This is a modern HTML page." | the browser switches to an old, buggy mode |
| `<html lang="en">` | the whole box, and its language | screen readers may use the wrong voice |
| `<head>` | information **about** the page, not shown | |
| `<meta charset="UTF-8">` | Tamil letters, ₹ and emojis show correctly | you see `à®µ` instead of வ |
| `<meta name="viewport">` | the page fits a phone screen | phones show a tiny zoomed-out page |
| `<title>` | browser tab text, Google result title, bookmark name | the tab shows the file name |
| `<body>` | everything the visitor **sees** | |

> [!tip]
> In VS Code, type `!` and press Tab: it writes this whole skeleton for you. Now you know what each line means.

**→ Challenge: Hello, Kadai**

---

### Lab 1.4 — Comments and Whitespace

```html
<!-- This is a comment. The browser ignores it. Use it for notes to yourself. -->
<p>Masala     tea


   is ready.</p>
<p>Spaces and new lines inside HTML text become one single space.</p>
```

| You type | The page shows |
|---|---|
| many spaces | one space |
| Enter (new line) | one space |
| `<br>` | a new line |
| a new `<p>` | a new paragraph with space around it |
| `&nbsp;` | a space that never breaks or collapses |

Some characters have special meaning in HTML, so you write them as **entities**:

| To show | Write |
|---|---|
| `<` and `>` | `&lt;` and `&gt;` |
| `&` | `&amp;` |
| © | `&copy;` |

**→ Challenge: The Text That Disappeared**

### Lab 1.5 — Your Code vs What the Browser Built

The browser never shows an error for bad HTML. It **quietly repairs** it, and the repair is often not what you meant. Look at what this becomes:

```html
<p>Today's menu:
  <div>Masala tea</div>
</p>
<ul>
  <p>Not a list item</p>
</ul>
```

You wrote one paragraph containing a div. The browser built **two empty-ish paragraphs and a div between them**, because a `<p>` can't hold a `<div>`, so it closed the `<p>` early.

| Tool | Shows |
|---|---|
| **View Source** (Ctrl+U) | the HTML file **you wrote**, exactly |
| **Inspect → Elements** (F12) | the **DOM**: the tree the browser actually built after repairs and JavaScript |
| **validator.w3.org/nu** | a list of every rule you broke, with line numbers |

> [!try]
> In your own browser, open any page, press **Ctrl+U** for the source, then **F12** for the DOM. Find one place where they differ.

> [!ivlothaan]
> HTML = text wrapped in labels: `<tag attribute="value">text</tag>`. Elements nest by rules, some are empty, booleans are on just by being there, and every page uses the same skeleton. When something looks wrong, compare your source with the DOM. That's the whole language. The rest is learning which elements exist.

**→ Challenge: Predict: Count the Paragraphs**

---

## Chapter 2 — Text: Headings, Paragraphs, Lists

> [!story] The menu board
> Kavi's menu board has a big title, smaller section titles ("Hot drinks", "Snacks"), lists of items, the address, and a few notes with important words in bold. Every text tag you need is on that board.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `<h1>`–`<h6>` | give a page a clear outline | 2.1 |
| `<p>`, `<strong>`, `<em>` and friends | mark up sentences with meaning | 2.2 |
| `<ul>`, `<ol>`, `<dl>` and nested lists | build menus, steps and FAQs | 2.3 |
| quotes, code, dates, addresses | use the special text tags real sites use | 2.4 |

### Lab 2.1 — Headings: The Page's Outline

There are six levels. `<h1>` is the most important, `<h6>` the least:

```html
<h1>Kavi Tea Kadai</h1>
<h2>Hot drinks</h2>
<h3>Tea</h3>
<h4>Masala tea</h4>
<h3>Coffee</h3>
<h2>Snacks</h2>
<h3>Medu vada</h3>
```

That page's outline, the way Google and screen readers see it:

```text
Kavi Tea Kadai
├── Hot drinks
│   ├── Tea
│   │   └── Masala tea
│   └── Coffee
└── Snacks
    └── Medu vada
```

| Rule | Why |
|---|---|
| one `<h1>` per page | it's the page's title |
| don't skip levels (`h2` → `h4`) | the outline breaks |
| pick by **meaning**, not size | size is CSS's job |

> [!mistake]
> Using a heading to make text big ("Sale today!" as an `<h1>`), or bold text instead of a heading. Screen reader users jump from heading to heading. Fake headings are invisible to them; real ones are their table of contents.

**→ Challenge: Review: The Skipped Heading**

---

### Lab 2.2 — Sentences with Meaning

```html
<p>Our masala tea uses <strong>fresh ginger</strong> and cardamom.</p>
<p>Best enjoyed <em>hot</em>, with a vada on the side.</p>
<p>Today's special is <mark>ginger tea</mark>.</p>
<p>Price: <del>₹15</del> <ins>₹12</ins> <small>(offer ends Sunday)</small></p>
<p>Water is H<sub>2</sub>O. Area: 20 m<sup>2</sup>.</p>
```

| Tag | Meaning | Shown as | Real-world use |
|---|---|---|---|
| `<p>` | a paragraph | a block with space around it | all body text |
| `<strong>` | important | bold | warnings, key words |
| `<em>` | stressed | italic | "I said *hot*" |
| `<mark>` | highlighted | yellow background | search matches |
| `<del>` / `<ins>` | removed / added | struck out / underlined | old price → new price |
| `<small>` | fine print | smaller | "terms apply", copyright |
| `<sub>` / `<sup>` | below / above the line | small and low / high | formulas, m², 1st |
| `<b>` / `<i>` | bold / italic with **no** extra meaning | bold / italic | product names, foreign words |

> [!tip]
> `<strong>` vs `<b>`: both look bold. `<strong>` tells screen readers and Google "this matters". Use `<strong>` when it's important, `<b>` when it's just a style.

**→ Challenge: The Offer Board**

---

### Lab 2.3 — Lists

Three kinds, and they can go inside each other:

```html
<h3>Menu (order doesn't matter)</h3>
<ul>
  <li>Hot drinks
    <ul>
      <li>Masala tea</li>
      <li>Filter coffee</li>
    </ul>
  </li>
  <li>Snacks
    <ul>
      <li>Medu vada</li>
    </ul>
  </li>
</ul>

<h3>Recipe (order matters)</h3>
<ol>
  <li>Boil water with ginger</li>
  <li>Add tea powder</li>
  <li>Add milk and sugar</li>
</ol>

<h3>FAQ (a term and its answer)</h3>
<dl>
  <dt>Do you deliver?</dt>
  <dd>Yes, within 1 km.</dd>
  <dt>Sugar-free?</dt>
  <dd>Yes, just ask.</dd>
</dl>
```

| List | Use it for | Real-world examples |
|---|---|---|
| `<ul>` + `<li>` | items in no special order | nav menus, product lists, tags, search results |
| `<ol>` + `<li>` | steps or rankings | recipes, instructions, top-10 lists |
| `<dl>` + `<dt>` + `<dd>` | a term and its description | FAQs, glossaries, product specs |
| a list inside an `<li>` | sub-items | dropdown menus, categories |

`<ol>` has handy attributes: `start="5"` starts at 5, `reversed` counts down, `type="a"` uses a, b, c.

> [!mistake]
> Putting the inner list **after** `</li>`. The nested `<ul>` must sit **inside** the parent `<li>`, before it closes. And `<li>` can only live directly inside a `<ul>` or `<ol>`.

**→ Challenge: The Menu Board**

**→ Challenge: Tea Recipe Steps**

**→ Challenge: Menu with Sections**

---

### Lab 2.4 — Special Text Tags

```html
<blockquote cite="https://example.com/review">
  <p>"The best ginger tea in Chennai."</p>
</blockquote>
<p>— a review in <cite>The Food Diary</cite></p>

<p>Open since <time datetime="2015-06-01">June 2015</time>.</p>
<p>Press <kbd>Ctrl</kbd> + <kbd>S</kbd> to save. Run <code>npm start</code>.</p>

<pre>
  Tea    ₹12
  Coffee ₹15
</pre>

<address>
  Kavi Tea Kadai<br>
  12, Wall Tax Road, Chennai 600003<br>
  <a href="tel:+919800000000">+91 98000 00000</a>
</address>

<p><abbr title="Goods and Services Tax">GST</abbr> included.</p>
```

| Tag | Use it for |
|---|---|
| `<blockquote>` / `<q>` | a long quote / a short quote inside a sentence |
| `<cite>` | the title of a book, article or film |
| `<time datetime="...">` | dates and times machines can read (Google shows them in results) |
| `<code>`, `<kbd>` | code, and keys to press |
| `<pre>` | text shown **exactly** as typed, spaces and lines kept |
| `<address>` | contact details for the page or business |
| `<abbr title>` | an abbreviation with its full form on hover |
| `<hr>` | a change of topic |

> [!ivlothaan]
> Headings for the outline, `<p>` for sentences, `<strong>`/`<em>` for meaning, `<ul>`/`<ol>`/`<dl>` for lists, and a special tag for quotes, dates, code and addresses. That's every piece of text on the web.

**→ Challenge: Predict: Three Lines of Address**

---

## Chapter 3 — Links, Images and Media

> [!story] "Where are you?"
> Customers want directions, a phone number to tap, a photo of the kadai, and maybe a video of Kavi pulling tea from a height. Links take people somewhere. Images and media show them something.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `<a href>` in all its forms | link to sites, pages, sections, phone, email, downloads | 3.1 |
| `<img>`, `<figure>`, `<picture>` | show images that are fast, accessible and sharp | 3.2 |
| `<video>`, `<audio>`, `<iframe>` | add video, sound, maps and YouTube | 3.3 |

### Lab 3.1 — Links: Every Kind

```html
<p><a href="https://www.google.com/maps/search/Chennai+Central">Find us on the map</a></p>
<p><a href="about.html">About Kavi</a> · <a href="../index.html">Home</a></p>
<p><a href="#menu">Jump to the menu</a></p>
<p><a href="tel:+919800000000">Call Kavi</a> · <a href="mailto:kavi@example.com?subject=Order">Email an order</a></p>
<p><a href="https://wa.me/919800000000">Chat on WhatsApp</a></p>
<p><a href="menu.pdf" download>Download the menu (PDF)</a></p>
<p><a href="https://www.instagram.com" target="_blank" rel="noopener">Instagram (new tab)</a></p>
<h2 id="menu">Menu</h2>
```

| `href=` | Goes to | Real-world use |
|---|---|---|
| `https://...` | another website (an **absolute** URL) | partners, social media |
| `about.html`, `../index.html` | a page on **your** site (a **relative** path; `..` = one folder up) | site navigation |
| `#menu` | the element with `id="menu"` on this page | "back to top", table of contents |
| `about.html#team` | a part of another page | deep links |
| `tel:` / `mailto:` | phone dialler / email app | contact buttons |
| `https://wa.me/91...` | a WhatsApp chat | Indian small businesses everywhere |

| Extra attribute | Does |
|---|---|
| `target="_blank"` | opens a new tab |
| `rel="noopener"` | with `_blank`: keeps your page safe from the other site |
| `download` | downloads the file instead of opening it |
| `title` | a tooltip |

> [!mistake]
> Link text like "click here" or "read more". Screen reader users often list all links on a page, and hear "click here, click here, read more". Write what the link **does**: "Download the menu (PDF)".

**→ Challenge: Find Us**

**→ Challenge: Jump Links**

**→ Challenge: Predict: Where Does the Link Go?**

---

### Lab 3.2 — Images

`src` is the file. `alt` describes it for people who can't see it, and is shown if the file fails:

```html
<img src="lessons/img/tea.svg" alt="A glass of masala tea" width="160" height="120">
<img src="missing-photo.jpg" alt="Kavi pouring tea at the kadai counter">

<figure>
  <img src="lessons/img/kadai.svg" alt="The kadai counter with a green board and striped awning" width="280" loading="lazy">
  <figcaption>Our kadai near Chennai Central.</figcaption>
</figure>
```

| Attribute | Why |
|---|---|
| `alt` | **always**. Describe what matters. Decorative image? `alt=""` so screen readers skip it. |
| `width` + `height` | the browser saves the space, so the page doesn't jump while loading |
| `loading="lazy"` | only loads when you scroll near it: faster pages |
| `srcset` + `sizes` | different file sizes for phone and laptop |

Serving the right image for each screen:

```html
<picture>
  <source srcset="kadai.avif" type="image/avif">
  <source srcset="kadai.webp" type="image/webp">
  <img src="lessons/img/kadai.svg" alt="The kadai counter" width="240">
</picture>
```

The browser picks the first format it supports (AVIF and WebP are much smaller than JPG), and falls back to `<img>`.

**`srcset` + `sizes`: the same picture, different file sizes.** A phone shouldn't download a 2000px photo:

```html
<img src="tea-800.jpg"
     srcset="tea-400.jpg 400w, tea-800.jpg 800w, tea-1600.jpg 1600w"
     sizes="(max-width: 600px) 100vw, 50vw"
     alt="Masala tea in a glass" width="800" height="600">
```

| Part | Means |
|---|---|
| `tea-400.jpg 400w` | "this file is 400 pixels wide" |
| `sizes="(max-width: 600px) 100vw, 50vw"` | "on screens up to 600px the image fills the width, otherwise half" |
| result | the browser picks the smallest file that still looks sharp on that screen |

Use `srcset`/`sizes` for the **same** picture at different sizes; use `<picture>` when you want different **formats** or a different **crop** on phones.

| Format | Best for |
|---|---|
| `.jpg` | photos |
| `.png` | screenshots, images that need transparency |
| `.svg` | logos, icons, drawings: sharp at any size |
| `.webp` / `.avif` | modern smaller versions of photos |

> [!mistake]
> `alt="image"`, `alt="photo.jpg"` or `alt="picture of tea"`. Screen readers already say "image". Just describe it: `alt="Masala tea in a glass"`.

**→ Challenge: Shop Photo**

---

### Lab 3.3 — Video, Audio and Embeds

```html
<video controls width="320" poster="lessons/img/kadai.svg">
  <source src="tea-pull.mp4" type="video/mp4">
  Your browser can't play this video.
</video>

<audio controls src="kadai-song.mp3"></audio>

<iframe
  src="https://www.openstreetmap.org/export/embed.html?bbox=80.27%2C13.08%2C80.28%2C13.09"
  width="320" height="200" title="Map to Kavi Tea Kadai" loading="lazy"></iframe>
```

| Tag / attribute | Use it for |
|---|---|
| `<video controls>` | your own video, with play and pause buttons |
| `autoplay muted loop playsinline` | a silent background video (browsers only autoplay **muted** video) |
| `poster="..."` | the picture shown before the video plays |
| `<audio controls>` | sound and podcasts |
| `<iframe src title>` | another page inside yours: YouTube, Google Maps, forms |
| `<track kind="captions">` | subtitles for a video (needed for deaf viewers and noisy places) |

Subtitles come from a small `.vtt` text file:

```html
<video controls width="320">
  <source src="tea-pull.mp4" type="video/mp4">
  <track kind="captions" src="tea-pull.en.vtt" srclang="en" label="English" default>
  <track kind="subtitles" src="tea-pull.ta.vtt" srclang="ta" label="தமிழ்">
</video>
```

**Iframe safety.** An iframe runs another website **inside** yours. Limit what it may do:

```html
<iframe src="https://example.com/order-widget" title="Order widget"
        sandbox="allow-forms allow-scripts" loading="lazy"
        referrerpolicy="no-referrer"></iframe>
```

| Attribute | Does |
|---|---|
| `sandbox` | blocks scripts, forms, pop-ups and navigation… |
| `sandbox="allow-forms allow-scripts"` | …then allow back only what it needs |
| `title` | names the frame for screen readers (required for accessibility) |
| `referrerpolicy` | controls what the other site learns about your page |

> [!mistake]
> Embedding pages from sites you don't trust, with no `sandbox`. The framed page can run scripts and try to trick your visitors. Only embed trusted sources, and sandbox the rest.

> [!tip]
> YouTube and Google Maps give you a ready `<iframe>` code under **Share → Embed**. Always add a `title` so screen readers can say what the frame is.

> [!ivlothaan]
> `<a href>` for going somewhere (sites, pages, sections, phone, WhatsApp, downloads). `<img alt>` for pictures, with width, height and lazy loading. `<video>`, `<audio>` and `<iframe>` for everything that moves or plays.

**→ Challenge: Review: The Unsafe Embed**

---

## Chapter 4 — Tables

> [!story] The price list
> Kavi's price list is a grid: items down the side, sizes across the top, a total at the bottom, and one row where a combo spans two columns. That's a table.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `<table>`, `<tr>`, `<th>`, `<td>` | build any data grid | 4.1 |
| `<thead>`, `<tbody>`, `<tfoot>`, `<caption>`, `scope` | make tables clear for everyone | 4.2 |
| `colspan`, `rowspan` | merge cells | 4.3 |

### Lab 4.1 — Rows and Cells

> [!tip]
> The borders you see in these previews come from **CSS**. Old tutorials write `<table border="1">`, but that attribute is obsolete: HTML says *what* the data is, CSS decides how it looks. You'll style tables in the CSS track: `th, td { border: 1px solid #999; }`.

```html
<table>
  <tr>
    <th>Item</th>
    <th>Small</th>
    <th>Large</th>
  </tr>
  <tr>
    <td>Masala tea</td>
    <td>₹12</td>
    <td>₹20</td>
  </tr>
  <tr>
    <td>Filter coffee</td>
    <td>₹15</td>
    <td>₹25</td>
  </tr>
</table>
```

| Tag | Means |
|---|---|
| `<table>` | the whole grid |
| `<tr>` | one **t**able **r**ow |
| `<th>` | a **h**eader cell (bold and centred by default) |
| `<td>` | a normal **d**ata cell |

A table is built **row by row**: each `<tr>` holds its cells from left to right.

**→ Challenge: Review: Table for Layout**

---

### Lab 4.2 — A Clear, Accessible Table

```html
<table>
  <caption>Kavi's price list</caption>
  <thead>
    <tr><th scope="col">Item</th><th scope="col">Small</th><th scope="col">Large</th></tr>
  </thead>
  <tbody>
    <tr><th scope="row">Masala tea</th><td>₹12</td><td>₹20</td></tr>
    <tr><th scope="row">Filter coffee</th><td>₹15</td><td>₹25</td></tr>
  </tbody>
  <tfoot>
    <tr><th scope="row">Cheapest</th><td>₹12</td><td>₹20</td></tr>
  </tfoot>
</table>
```

| Part | Why |
|---|---|
| `<caption>` | the table's title, read first by screen readers |
| `<thead>` / `<tbody>` / `<tfoot>` | header, body and summary rows. Long tables can repeat the header on every printed page. |
| `scope="col"` / `scope="row"` | says whether a header labels a column or a row. Mani's screen reader then reads "Large, Filter coffee, ₹25". |

**→ Challenge: Document structure gotcha**

**→ Challenge: Price Table**

**→ Challenge: Spot the Bug: Fake Headers**

---

### Lab 4.3 — Merging Cells

```html
<table>
  <tr><th>Item</th><th>Small</th><th>Large</th></tr>
  <tr><td>Masala tea</td><td>₹12</td><td>₹20</td></tr>
  <tr><td>Tea + vada combo</td><td colspan="2">₹25 (one size)</td></tr>
  <tr><td rowspan="2">Coffee</td><td>₹15</td><td>₹25</td></tr>
  <tr><td colspan="2">Iced: ₹30</td></tr>
</table>
```

| Attribute | Does | Real-world use |
|---|---|---|
| `colspan="2"` | one cell as wide as 2 columns | "one price for all sizes", totals |
| `rowspan="2"` | one cell as tall as 2 rows | a group name next to several rows, timetables |

> [!mistake]
> Using tables for page layout (sidebar on the left, content on the right). That was 2005. Tables are only for **data in a grid**: prices, timetables, marks, comparisons. Layout is CSS's job (flexbox and grid).

> [!ivlothaan]
> Table → rows (`tr`) → cells (`th` for headers, `td` for data). Add `caption`, `thead`/`tbody` and `scope` so everyone understands it. Merge with `colspan` and `rowspan`.

**→ Challenge: Predict: How Wide Is the Row?**

---

## Chapter 5 — Page Layout With Meaning

> [!story] Shelves with labels
> Kavi's shop has zones: the signboard on top, the menu wall, the counter, a notice board on the side, and the address painted at the bottom. A web page has the same zones, and HTML has a tag for each one.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `header`, `nav`, `main`, `footer` | mark the big zones of any page | 5.1 |
| `section`, `article`, `aside` | split the content into meaningful parts | 5.2 |
| `div`, `span` | add plain boxes for styling | 5.3 |

### Lab 5.1 — The Big Zones

```html
<header>
  <h1>Kavi Tea Kadai</h1>
  <nav>
    <ul>
      <li><a href="#menu">Menu</a></li>
      <li><a href="#visit">Visit us</a></li>
    </ul>
  </nav>
</header>

<main>
  <h2 id="menu">Menu</h2>
  <p>Masala tea, filter coffee, vada.</p>
</main>

<footer>
  <p id="visit">12, Wall Tax Road, Chennai. Open 6 AM to 10 PM.</p>
  <p><small>&copy; 2026 Kavi Tea Kadai</small></p>
</footer>
```

```text
┌────────────── header ──────────────┐
│  h1 title          nav: links       │
├─────────────── main ───────────────┤
│  the content of THIS page           │
├────────────── footer ──────────────┤
│  address, copyright, small links    │
└────────────────────────────────────┘
```

| Tag | Use it for | Rule |
|---|---|---|
| `<header>` | logo, title, maybe the nav | can also be the top of an article |
| `<nav>` | the main group of navigation links | not every link group, just the main ones |
| `<main>` | the content unique to this page | **only one** per page |
| `<footer>` | address, copyright, extra links | can also be the bottom of an article |

**→ Challenge: Page Zones**

**→ Challenge: Review: Two Mains**

---

### Lab 5.2 — Sections, Articles and Asides

```html
<main>
  <section>
    <h2>Menu</h2>
    <p>Tea, coffee, vada.</p>
  </section>

  <article>
    <header>
      <h2>Why our ginger tea is famous</h2>
      <p>By Kavi · <time datetime="2026-12-01">1 Dec 2026</time></p>
    </header>
    <p>Kavi crushes fresh ginger for every pot...</p>
  </article>

  <aside>
    <h3>Did you know?</h3>
    <p>Chennai drinks more filter coffee than tea!</p>
  </aside>
</main>
```

| Tag | Ask yourself | Real-world examples |
|---|---|---|
| `<section>` | "Is this one topic of the page, with its own heading?" | menu, reviews, contact |
| `<article>` | "Would it still make sense copied to another site?" | blog posts, news, product cards, comments |
| `<aside>` | "Is it extra, related, but not the main story?" | tips, ads, "related posts" |

> [!analogy]
> On screen, these tags look exactly like plain boxes. The difference is for **readers who can't see the layout**: screen readers ("jump to main"), Google (which part is the article), and AI tools that read your page.

**Which tag? A decision guide:**

```text
Is it the main menu of links? ─────────────── yes → <nav>
Is it the top / bottom zone of the page? ──── yes → <header> / <footer>
Is it THE content of this page? ───────────── yes → <main> (only one)
Would it make sense alone, on another site? ─ yes → <article>
Is it extra, related info on the side? ────── yes → <aside>
Is it one topic of the page, with a heading?  yes → <section>
None of these, I just need a box for CSS? ─── yes → <div> (or <span> inside a line)
```

| When NOT to use it | Why |
|---|---|
| `<section>` without a heading | it's just a box: use `<div>` |
| `<nav>` around every group of links | only the main navigation blocks |
| `<article>` for a page part that can't stand alone | use `<section>` |
| `<aside>` for the main content | asides are extra, not essential |

> [!mistake]
> Thinking semantic tags make a page accessible **automatically**. They help a lot, but a `<nav>` full of "click here" links, images without `alt`, or a form without labels is still unusable. Semantics is the start of accessibility, not the whole of it (Chapter 7).

**→ Challenge: Semantic sectioning**

**→ Challenge: Blog Post Card**

**→ Challenge: Pick the Tag: Customer Review**

---

### Lab 5.3 — `<div>` and `<span>`: Plain Boxes

When **no** meaningful tag fits and you need a box only for styling, use `<div>` (a block) or `<span>` (a few words inside a line):

```html
<div class="offer">
  <p>Today only: <span class="price">₹10</span> masala tea!</p>
</div>
```

| Block elements (start on a new line, full width) | Inline elements (stay inside the line) |
|---|---|
| `div`, `p`, `h1`–`h6`, `ul`, `li`, `section`, `table`, `form` | `span`, `a`, `strong`, `em`, `img`, `code`, `input` |

> [!mistake]
> "Div soup": a page made only of `<div>`s. It works, but nobody and no tool can tell the header from the menu. Use a meaningful tag when one exists, `<div>` when none fits.

> [!ivlothaan]
> `header`, `nav`, `main`, `footer` for the big zones. `section`, `article`, `aside` for the parts. `div` and `span` only for styling. Meaning first, boxes second.

**→ Challenge: Refactor the Div Soup**

---

## Chapter 6 — Forms: Taking Orders

> [!story] The order slip
> Kavi wants customers to order online: name, phone, which drink, size, extras, a note, a pickup time, and a "Place order" button. Every login, signup, search box and checkout on the internet is built from the same pieces.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `<input>` types and `<label>` | collect any kind of value | 6.1 |
| `select`, radios, checkboxes, `textarea` | offer choices and long text | 6.2 |
| `required`, `pattern`, `min`/`max` | let the browser check answers | 6.3 |
| `form`, `name`, `fieldset`, buttons | group the form and send it | 6.4 |

### Lab 6.1 — Inputs and Labels

Every input needs a `<label>`. The label's `for` matches the input's `id`. Click a label: the cursor jumps into its box.

```html
<label for="name">Your name</label>
<input id="name" type="text" placeholder="Mani">

<label for="email">Email</label>
<input id="email" type="email">

<label for="phone">Phone</label>
<input id="phone" type="tel">

<label for="cups">Cups</label>
<input id="cups" type="number" min="1" max="20" value="1">

<label for="when">Pickup time</label>
<input id="when" type="time">

<label for="day">Date</label>
<input id="day" type="date">

<label for="pw">Password</label>
<input id="pw" type="password">

<label for="q">Search menu</label>
<input id="q" type="search">

<label for="sugar">Sugar level</label>
<input id="sugar" type="range" min="0" max="3">

<label for="fav">Favourite colour</label>
<input id="fav" type="color">
```

| `type=` | Gives you | Real-world use |
|---|---|---|
| `text` | a normal box | names, addresses |
| `email` | checks for an @; email keyboard on phones | signups |
| `tel` | number pad on phones | phone numbers, OTP |
| `number` | arrows, `min`, `max`, `step` | quantities |
| `password` | hides what you type | logins |
| `search` | a box with a clear (×) button | search bars |
| `date`, `time`, `datetime-local` | a picker | bookings |
| `range` | a slider | sugar level, volume, price filter |
| `color`, `file`, `url` | colour picker, file upload, web address | profile settings, uploads |

**Phone keyboards and autofill.** Two attributes make forms much faster on phones:

```html
<label for="otp">OTP</label>
<input id="otp" inputmode="numeric" autocomplete="one-time-code" maxlength="6">

<label for="pin">Pincode</label>
<input id="pin" inputmode="numeric" autocomplete="postal-code">

<label for="mob">Mobile</label>
<input id="mob" type="tel" autocomplete="tel">

<label for="full">Full name</label>
<input id="full" autocomplete="name">
```

| Attribute | Does | Common values |
|---|---|---|
| `inputmode` | which keyboard the phone shows, without changing the type | `numeric`, `decimal`, `tel`, `email`, `search` |
| `autocomplete` | lets the browser fill in saved details | `name`, `email`, `tel`, `street-address`, `postal-code`, `one-time-code`, `current-password`, `new-password`, `off` |

> [!tip]
> Use `type="number"` only for real quantities (cups, age). For OTPs, pincodes and card numbers use `inputmode="numeric"`: they're digits, not numbers you'd add up, and `type="number"` drops leading zeros.

**Fields you can see but not change:**

```html
<label for="shop">Shop</label>
<input id="shop" value="Chennai Central" readonly>

<label for="coupon">Coupon</label>
<input id="coupon" value="TEA10" disabled>
```

| | Can edit? | Can focus / copy? | Sent with the form? |
|---|---|---|---|
| `readonly` | no | yes | **yes** |
| `disabled` | no | no | **no** |

Two ways to connect a label:

```html
<label for="name2">Name</label> <input id="name2">   <!-- for + id -->
<label>Name <input></label>                       <!-- input inside the label -->
```

> [!mistake]
> Using `placeholder` instead of a label. The hint disappears as soon as you type, so people forget what the box was for, and many screen readers don't read it. A placeholder is an **example**, not a label.

**→ Challenge: Broken label association**

---

### Lab 6.2 — Choices and Long Text

```html
<label for="drink">Drink</label>
<select id="drink" name="drink">
  <optgroup label="Hot">
    <option value="tea">Masala tea</option>
    <option value="coffee" selected>Filter coffee</option>
  </optgroup>
  <optgroup label="Cold">
    <option value="rose">Rose milk</option>
  </optgroup>
</select>

<fieldset>
  <legend>Size</legend>
  <label><input type="radio" name="size" value="small" checked> Small</label>
  <label><input type="radio" name="size" value="large"> Large</label>
</fieldset>

<fieldset>
  <legend>Extras</legend>
  <label><input type="checkbox" name="extra" value="ginger"> Extra ginger</label>
  <label><input type="checkbox" name="extra" value="nosugar"> No sugar</label>
</fieldset>

<label for="note">Note for Kavi</label>
<textarea id="note" name="note" rows="3" placeholder="Less milk please"></textarea>

<label for="snack">Snack</label>
<input id="snack" list="snacks">
<datalist id="snacks"><option value="Medu vada"><option value="Samosa"><option value="Biscuit"></datalist>
```

| Control | Use when | Example |
|---|---|---|
| radio buttons (same `name`) | pick **exactly one**, few options | size, delivery or pickup |
| checkboxes | pick **any number** | extras, "I agree", filters |
| `<select>` | pick one from **many** options | state, drink |
| `<select multiple>` | pick many from a long list (rarely friendly) | |
| `<textarea>` | long text over several lines | notes, reviews, messages |
| `<datalist>` | a text box with suggestions | city, snack search |
| `<fieldset>` + `<legend>` | a group of related controls with a title | "Size", "Delivery address" |
| `<output>` | a result calculated from other fields | a live total, a slider's value |

```html
<form oninput="total.value = cups.valueAsNumber * 12">
  <label for="cups2">Cups</label>
  <input id="cups2" name="cups" type="number" min="1" value="1">
  <p>Total: ₹<output name="total" for="cups2">12</output></p>
</form>
```

(The tiny `oninput` script is JavaScript; you'll learn it properly in the JS track.)

> [!tip]
> `checked` (radio, checkbox) and `selected` (option) set the default choice.

**→ Challenge: Let the Customer Choose**

---

### Lab 6.3 — Let the Browser Check Answers

Press **Place order** with empty or wrong values: the browser stops you and explains why.

```html
<form>
  <label for="n">Name</label>
  <input id="n" name="name" required minlength="2">

  <label for="p">Phone (10 digits)</label>
  <input id="p" name="phone" type="tel" required pattern="[0-9]{10}" title="10 digits, no spaces">

  <label for="c">Cups (1–20)</label>
  <input id="c" name="cups" type="number" min="1" max="20" required>

  <button>Place order</button>
</form>
```

| Attribute | Means |
|---|---|
| `required` | can't be empty |
| `minlength` / `maxlength` | text length limits |
| `min` / `max` / `step` | number and date limits |
| `pattern="[0-9]{10}"` | must match this pattern (a regular expression) |
| `type="email"` / `"url"` | must look like an email / web address |
| `title` | the hint shown when the pattern fails |
| `autocomplete="tel"` | the phone offers to fill it in |

**Accessible error messages.** When you show your own error, connect it to the field so screen readers read it:

```html
<label for="ph2">Phone</label>
<input id="ph2" type="tel" aria-invalid="true" aria-describedby="ph2-err">
<p id="ph2-err">Enter 10 digits, like 9800000000.</p>
```

A good error message says **what's wrong and how to fix it**: "Enter 10 digits, like 9800000000", not "Invalid input".

> [!mistake]
> Thinking browser checks are security. Anyone can turn them off or send a request without your form at all. Client-side validation is for **convenience**; the **server** must check everything again (you'll do that in the backend tracks).

**→ Challenge: Order Form**

**→ Challenge: Phone Number Rules**

---

### Lab 6.4 — Sending the Form

```html
<form action="/order" method="post">
  <label for="cname">Name</label>
  <input id="cname" name="name" required>
  <input type="hidden" name="shop" value="central">

  <button type="submit">Place order</button>
  <button type="reset">Clear</button>
  <button type="button">Just a button (JavaScript uses it)</button>
</form>
```

| Part | Does |
|---|---|
| `action="/order"` | where the data is sent |
| `method="get"` | data goes in the URL (`?q=tea`): good for **search** and filters, can be bookmarked |
| `method="post"` | data goes hidden in the request: for **orders, logins, signups** |
| `name="..."` | the key that is sent. **No `name`, not sent!** |
| `type="hidden"` | a value the visitor doesn't see |
| `button type="submit"` | sends (the default for a button in a form) |
| `type="reset"` / `type="button"` | clears the form / does nothing until JavaScript says so |

**Uploading files** needs two extra things: `method="post"` and `enctype="multipart/form-data"`:

```html
<form action="/upload" method="post" enctype="multipart/form-data">
  <label for="photo">Photo of your order</label>
  <input id="photo" name="photo" type="file" accept="image/*" capture="environment">
  <button>Upload</button>
</form>
```

| `accept=` | allows |
|---|---|
| `image/*` | any image |
| `.pdf` | only PDFs |
| `image/png, image/jpeg` | only PNG and JPG |

**What happens when you press submit:**

```text
1. click "Place order"
2. browser checks required / pattern / min / max   ── fails? stop, show message
3. "submit" event (JavaScript can step in here)
4. browser collects every field that has a name (not disabled ones)
5. GET  → /order?name=Mani&cups=2      (in the URL)
   POST → body: name=Mani&cups=2        (inside the request)
6. server checks everything AGAIN, saves, and replies with a new page
```

> [!mistake]
> Thinking `method="post"` hides or protects the data. POST only moves it out of the URL. Anyone on the same Wi-Fi can still read it unless the site uses **HTTPS**, which encrypts everything in transit. Real forms need HTTPS **and** server-side checks. Never put passwords in a GET form: they'd end up in the URL, history and server logs.

> [!ivlothaan]
> `<form>` holds the fields. Each field gets a `<label>`, a `name` and the right `type`. Add `required`, `pattern`, `min`/`max` to help people. `method="post"` for orders, `get` for search. That's every form on the internet.

**→ Challenge: Predict: What Gets Sent?**

**→ Challenge: Review: The Leaky Login**

---

## Chapter 7 — Good Habits: Pages Everyone Can Use

> [!story] Kavi's regular customer, Mani
> Mani is blind and orders tea every day with a screen reader that reads pages aloud. When the website was badly built, Mani couldn't order. Good HTML makes sure **everyone** can use your page, and it also helps Google, link previews and AI tools understand it.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| accessibility basics | make pages work for blind and keyboard users | 7.1 |
| ARIA, only when needed | label things HTML can't | 7.2 |
| `details`, `dialog`, `data-*` | use built-in widgets | 7.3 |

### Lab 7.1 — Mani's Checklist

The world standard for accessibility is **WCAG** (Web Content Accessibility Guidelines). Its four principles spell **POUR**:

| Principle | Means | Example |
|---|---|---|
| **P**erceivable | everyone can see or hear the content | `alt` text, captions, enough colour contrast |
| **O**perable | everyone can use it | works with the keyboard alone, no time traps |
| **U**nderstandable | it's clear | labels, clear errors, `lang` set |
| **R**obust | it works with assistive tech | valid HTML, native elements |

Most laws and company rules ask for **WCAG 2.2 level AA**.

| Check | Why | How |
|---|---|---|
| page language | the right voice | `<html lang="en">` |
| image descriptions | Mani hears what the photo shows | `alt="..."` |
| labels on every input | Mani knows what to type | `<label for>` |
| headings in order | Mani jumps through the page by headings | `h1` → `h2` → `h3` |
| real buttons and links | they work with Tab and Enter | `<button>`, `<a href>` |
| link text that makes sense alone | no "click here" | "Download the menu" |
| keyboard works everywhere | some people can't use a mouse | press Tab through your page |

```html
<!-- ✗ Looks fine, but Mani and keyboard users can't use it -->
<div onclick="order()">Order now</div>

<!-- ✓ Works with mouse, keyboard and screen reader -->
<button type="button">Order now</button>
```

| Use `<a href>` when | Use `<button>` when |
|---|---|
| it **goes** somewhere (another page, a section) | it **does** something (add to cart, open menu, submit) |

> [!try]
> Click in the preview below and press **Tab** a few times: the focus moves between the real link and button, and skips the fake `<div>` button.

```html
<a href="#menu">Menu</a>
<div onclick="alert('hi')">Fake button</div>
<button type="button">Real button</button>
```

---

**Accessible names.** Every link, button and field needs a **name** a screen reader can say. Where the name comes from:

| Element | Its name comes from |
|---|---|
| `<button>Order</button>`, `<a>Menu</a>` | the text inside |
| `<input>` | its `<label>` |
| `<img>` | its `alt` |
| an icon-only button | `aria-label` (Lab 7.2) |

**Focus: where the keyboard is.** Keyboard users move with **Tab** (forward), **Shift+Tab** (back), **Enter**/**Space** (activate).

| Rule | Why |
|---|---|
| never remove the focus outline without a replacement | people lose track of where they are |
| Tab order follows the HTML order | write the HTML in a logical order |
| `tabindex="0"` | makes a custom element reachable (prefer a real `<button>`) |
| `tabindex="-1"` | can be focused by JavaScript, not by Tab |
| avoid `tabindex="1"` and higher | it scrambles the natural order |

**Test it yourself in 5 minutes:**
1. Unplug the mouse: can you reach and use everything with Tab and Enter?
2. Zoom to 200%: does anything get cut off?
3. Run **Lighthouse → Accessibility** in Chrome DevTools, or the **axe DevTools** extension.
4. Try a screen reader: **NVDA** (Windows, free), **VoiceOver** (Mac/iPhone), **TalkBack** (Android).

> [!mistake]
> Trusting an automatic score alone. Tools find about a third of the problems. "Is this alt text actually useful?" needs a human.

**→ Challenge: Invalid nested interactive content**

---

### Lab 7.2 — ARIA: Only When HTML Isn't Enough

ARIA attributes add information for screen readers. **The first rule of ARIA: don't use it if a normal tag does the job.** It's for the cases HTML can't express:

```html
<button type="button" aria-label="Close">✕</button>
<button type="button" aria-expanded="false" aria-controls="menu-list">☰ Menu</button>
<p id="err" role="alert">Phone number must have 10 digits.</p>
<input id="ph" aria-describedby="err">
<span aria-hidden="true">☕</span> Fresh tea
```

| Attribute | Use it for |
|---|---|
| `aria-label="Close"` | a button with only an icon (✕, ☰, 🔍) |
| `aria-expanded` | says if a menu or accordion is open |
| `aria-describedby="id"` | links an input to its help or error text |
| `role="alert"` | reads a message aloud as soon as it appears |
| `aria-hidden="true"` | hides decoration (emojis, icons) from screen readers |

| ARIA kind | Examples | Says |
|---|---|---|
| **roles** | `role="alert"`, `role="dialog"`, `role="tab"` | what something **is** |
| **states** | `aria-expanded`, `aria-checked`, `aria-invalid` | how it is **now** (changes) |
| **properties** | `aria-label`, `aria-describedby`, `aria-controls` | extra facts about it |

> [!mistake]
> `<div role="button">` instead of `<button>`. The role only changes what the screen reader **says**: you'd still have to add keyboard support, focus and Enter/Space handling yourself. A real `<button>` gives you all of that free. "No ARIA is better than bad ARIA."

**→ Challenge: ARIA landmark roles**

**→ Challenge: Fix the Page for Mani**

**→ Challenge: Predict: What Does Mani Hear?**

**→ Challenge: Review: Bad ARIA**

---

### Lab 7.3 — Built-in Widgets

```html
<details>
  <summary>Do you have sugar-free tea?</summary>
  <p>Yes! Ask for "no sugar" or tick the box when you order online.</p>
</details>
<details open>
  <summary>Do you deliver?</summary>
  <p>Within 1 km of Chennai Central, 7 AM to 9 PM.</p>
</details>

<p>Order progress: <progress value="2" max="4">2 of 4</progress></p>
<p>Shop busy level: <meter value="0.7">70%</meter></p>

<button type="button" data-item="tea" data-price="12">Add masala tea</button>

<button type="button" popovertarget="offer">Today's offer</button>
<div id="offer" popover>Buy 2 teas, get a vada free! (Press Esc or click outside to close.)</div>
```

| Tag / attribute | Use it for |
|---|---|
| `<details>` + `<summary>` | FAQ items and "show more" boxes, no JavaScript |
| `<dialog>` | pop-up boxes (opened with a little JavaScript) |
| `popover` | a pop-up opened by a button, **no JavaScript** |
| `<progress>` | progress of a task (upload, steps) |
| `<meter>` | a level within a range (battery, rating) |
| `data-*` | your own extra info for JavaScript (`data-price="12"`) |

---

> [!ivlothaan]
> Right tag for the job, `alt` on images, labels on inputs, headings in order, real buttons. ARIA only when HTML can't do it. Test with the keyboard and a screen reader. That's a page everyone can use.

**→ Challenge: Accordion interaction model bug**

---

## Chapter 8 — SEO and Metadata: Being Found

> [!story] "Tea near Chennai Central"
> A tourist steps out of the station and searches "tea near Chennai Central". Kavi's kadai is 50 metres away, but his page doesn't show up. Search engines, WhatsApp and maps read the **head** of your page and its structure. This chapter makes sure they understand it.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| title, description, viewport | control how you appear in Google | 8.1 |
| Open Graph, favicon, manifest | look good when shared and when installed | 8.2 |
| canonical and robots | tell search engines which pages count | 8.3 |
| JSON-LD structured data | give Google facts: hours, address, rating | 8.4 |

### Lab 8.1 — The Search Result

A Google result is built from your `<head>`:

```text
Kavi Tea Kadai – Masala Tea at Chennai Central        ← <title>
https://kavi.in                                         ← the URL
Fresh ginger tea and vada, 50 m from Chennai Central    ← <meta name="description">
station. Open 6 AM–10 PM, every day.
```

```html
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Kavi Tea Kadai – Masala Tea at Chennai Central</title>
  <meta name="description" content="Fresh ginger tea and vada, 50 m from Chennai Central station. Open 6 AM–10 PM, every day.">
</head>
```

| Tag | Good practice |
|---|---|
| `<title>` | unique per page, about 50–60 characters, most important words first |
| `meta description` | about 150 characters, a real sentence that makes people click |
| `meta viewport` | always: Google ranks mobile-friendly pages higher |
| `<html lang>` | helps search engines show the page to the right language users |

> [!mistake]
> The same `<title>` on every page ("Home"). Google can't tell your pages apart, and bookmarks all say "Home". Every page gets its own title.

**→ Challenge: Every Page Is Called Home**

---

### Lab 8.2 — Sharing and Installing

```html
<head>
  <meta property="og:title" content="Kavi Tea Kadai">
  <meta property="og:description" content="The best ginger tea at Chennai Central.">
  <meta property="og:image" content="https://kavi.in/share.jpg">
  <meta property="og:url" content="https://kavi.in/">
  <meta property="og:type" content="website">
  <meta name="twitter:card" content="summary_large_image">

  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/icon-180.png">
  <link rel="manifest" href="/site.webmanifest">
  <meta name="theme-color" content="#0b6e4f">
</head>
```

| Tag | Shows up as |
|---|---|
| `og:title`, `og:description`, `og:image` | the preview card on WhatsApp, LinkedIn, Facebook |
| `og:image` | use a full `https://` URL, about 1200×630 pixels |
| `link rel="icon"` | the small icon on the browser tab |
| `apple-touch-icon` | the icon when saved to an iPhone home screen |
| `link rel="manifest"` | a small JSON file with the app name and icons, so the site can be installed |
| `theme-color` | colours the phone's browser bar |

**→ Challenge: Share Card**

---

### Lab 8.3 — Canonical and Robots

The same page often has several URLs (`kavi.in/menu`, `kavi.in/menu?ref=whatsapp`, `www.kavi.in/menu`). Tell search engines which one is the real one:

```html
<link rel="canonical" href="https://kavi.in/menu">
```

Keep pages **out** of search results (a thank-you page, a test page):

```html
<meta name="robots" content="noindex, nofollow">
```

| `robots` value | Means |
|---|---|
| `index, follow` | the default: list this page, follow its links |
| `noindex` | don't show this page in search results |
| `nofollow` | don't follow the links on it |

> [!mistake]
> Copying a test page's `noindex` into the live site. The whole site quietly disappears from Google. Check the `robots` tag before every launch.

**→ Challenge: Predict: The Vanishing Site**

---

### Lab 8.4 — Structured Data (JSON-LD)

Structured data gives Google **facts** in a format it can't misread. It's a `<script>` block with JSON (no JavaScript runs):

```html
<script type="application/ld+json">
{
  "@context": "https://schema.org",
  "@type": "CafeOrCoffeeShop",
  "name": "Kavi Tea Kadai",
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "12, Wall Tax Road",
    "addressLocality": "Chennai",
    "postalCode": "600003"
  },
  "telephone": "+91-98000-00000",
  "openingHours": "Mo-Su 06:00-22:00",
  "priceRange": "₹"
}
</script>
```

| `@type` (from schema.org) | Use it for | Google can show |
|---|---|---|
| `LocalBusiness`, `Restaurant`, `CafeOrCoffeeShop` | shops | hours, address, map pin |
| `Product` | things you sell | price, stock, star ratings |
| `Article` / `NewsArticle` | posts | headline, date, author |
| `FAQPage` | FAQs | questions expanding in results |
| `Event` | events | date and venue |

> [!tip]
> Test it with Google's **Rich Results Test**. And remember: the facts in JSON-LD must match what's visible on the page.

**Semantic structure is SEO too.** One clear `<h1>`, headings in order, `<main>`, `<article>`, `<time>`, real link text and `alt` text all help search engines understand the page. Good HTML is the cheapest SEO there is.

> [!ivlothaan]
> A unique title and description, a viewport, Open Graph for sharing, a canonical URL, careful `robots`, and JSON-LD facts. Plus clean semantic HTML. That's what gets a small kadai found.

**→ Challenge: Search-Ready Head**

---

## Chapter 9 — Loading Fast: HTML Performance

> [!story] The slow bus-stop page
> At the bus stop, on slow 4G, Kavi's page shows a white screen for 4 seconds. Half the customers give up. Most of that delay is decided by the order and attributes of tags in your HTML.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| render-blocking resources | know what makes the white screen | 9.1 |
| `defer`, `async`, `type="module"` | load scripts without blocking | 9.2 |
| `preconnect`, `preload`, `prefetch` | give the browser a head start | 9.3 |
| images and lean markup | cut the biggest downloads | 9.4 |

### Lab 9.1 — What Blocks the Page

The browser reads your HTML top to bottom. Some tags make it **stop and wait**:

```text
<head>
  <link rel="stylesheet" href="style.css">   ⏸ waits: no paint until the CSS arrives
  <script src="app.js"></script>              ⏸ waits: download + run before reading further
</head>
<body> ... </body>                            ← nothing shows until both are done
```

| Resource | Blocks? | Why |
|---|---|---|
| CSS in the head | blocks **painting** | the browser doesn't want to show an unstyled page |
| a plain `<script>` | blocks **reading** the HTML | the script might change the page |
| images | no | they fill in as they arrive |

**→ Challenge: Predict: When Does the Heading Appear?**

### Lab 9.2 — Scripts That Don't Block

```html
<script src="analytics.js" async></script>
<script src="app.js" defer></script>
<script src="main.js" type="module"></script>
```

```text
plain    HTML ██░░░░░░██████       ░ = waiting for the script
         JS     ↓↓↓▶▶                (download ↓ then run ▶)
async    HTML ████████░░████       runs as soon as it arrives, may interrupt
         JS     ↓↓↓▶▶
defer    HTML ██████████████       runs after the HTML is fully read, in order
         JS     ↓↓↓          ▶▶
```

| Attribute | Runs | Order kept? | Use it for |
|---|---|---|---|
| (none) | immediately, blocking | yes | almost never in the head |
| `defer` | after the HTML is parsed | **yes** | your app's scripts |
| `async` | as soon as downloaded | **no** | independent scripts: analytics, ads |
| `type="module"` | like `defer` by default | yes | modern JavaScript with `import` |

> [!tip]
> Default choice: put scripts in the `<head>` with `defer`. They download early but never block.

**→ Challenge: Predict: Which Script Runs First?**

### Lab 9.3 — Give the Browser a Head Start

```html
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/hero.webp" as="image">
<link rel="prefetch" href="/order.html">
```

| Hint | Means | Use for |
|---|---|---|
| `preconnect` | "open a connection to this server now" | font and API servers you'll need soon |
| `preload` | "download this now, it's needed on **this** page" | the main font, the big top image |
| `prefetch` | "download this when idle, for the **next** page" | the page people usually visit next |

> [!mistake]
> Preloading everything. Each preload competes with the rest, so the important things get **slower**. Preload one or two critical files only.

**→ Challenge: Too Many Head Starts**

### Lab 9.4 — Images and Lean Markup

| Technique | HTML | Saves |
|---|---|---|
| lazy loading below the fold | `loading="lazy"` | images nobody scrolled to |
| **not** lazy for the top image | (leave it off) + `fetchpriority="high"` | the first impression loads first |
| reserve space | `width` + `height` | the page jumping (layout shift) |
| smaller formats and sizes | `<picture>`, `srcset` | most of the page weight |
| async image decoding | `decoding="async"` | a smoother first paint |
| fewer elements | no `div` inside `div` inside `div` | memory and render time |

```html
<img src="hero.webp" alt="Kavi pouring tea" width="1200" height="600" fetchpriority="high">
<img src="vada.webp" alt="Crispy medu vada" width="400" height="300" loading="lazy" decoding="async">
```

> [!tip]
> Measure it: Chrome DevTools → **Lighthouse** → Performance. It names the exact tags slowing you down.

> [!ivlothaan]
> CSS in the head, scripts with `defer` (or `async` for independent ones), a preconnect or preload for what's critical, lazy images below the fold with width and height. That's most of HTML performance.

**→ Challenge: Make It Load Fast**

---

## Chapter 10 — How Browsers Read HTML, and Debugging

> [!story] "But my code is correct!"
> Divya's menu looks broken, and her code "looks right". The browser didn't complain; it silently repaired her HTML into something else. Professionals don't guess: they look at what the browser built.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| parsing and the DOM tree | picture what the browser builds | 10.1 |
| error recovery | predict how broken HTML gets "fixed" | 10.2 |
| DevTools and the validator | find any HTML problem | 10.3 |
| cross-browser and progressive enhancement | build pages that work everywhere | 10.4 |

### Lab 10.1 — From Text to a Tree

```html
<body>
  <h1>Kavi Tea Kadai</h1>
  <ul>
    <li>Tea</li>
    <li>Vada</li>
  </ul>
</body>
```

The browser turns that text into a **tree** of objects, the **DOM** (Document Object Model):

```text
document
└── html
    ├── head
    └── body
        ├── h1  "Kavi Tea Kadai"
        └── ul
            ├── li  "Tea"
            └── li  "Vada"
```

```text
HTML text → tokens → DOM tree ─┐
CSS text  →           CSSOM  ──┴→ render tree → layout → paint → pixels
```

CSS styles the tree, and JavaScript reads and changes the tree, never your text file.

**→ Challenge: From the Tree Back to HTML**

### Lab 10.2 — How Browsers "Fix" Your Mistakes

HTML never shows an error. It follows fixed repair rules, the same in every modern browser:

| You wrote | The browser builds |
|---|---|
| no `<html>`, `<head>`, `<body>` | adds them for you |
| `<p>One<p>Two` | two separate paragraphs (closes the first) |
| `<p><div>x</div></p>` | `<p></p>` + `<div>` + another empty `<p></p>` |
| `<b><i>text</b></i>` | re-nests them so tags don't cross |
| `<table><div>x</div><tr>…</tr></table>` | moves the `<div>` **above** the table |
| an unclosed `<h1>` | everything after it becomes part of the heading |

```html
<table>
  <div>I was written inside the table</div>
  <tr><td>Tea</td><td>₹12</td></tr>
</table>
```

The text appears **above** the table, because a `<div>` isn't allowed there.

**→ Challenge: Predict: Where Does the Div Go?**

### Lab 10.3 — Your Debugging Tools

| Tool | How | Shows |
|---|---|---|
| **View Source** | Ctrl+U | the file as written |
| **Inspect / Elements** | F12, or right-click → Inspect | the live DOM, after repairs and JavaScript |
| **Console** | F12 → Console | errors, like a missing image file (404) |
| **Accessibility tree** | Elements → Accessibility pane | the names and roles screen readers get |
| **Lighthouse** | F12 → Lighthouse | accessibility, SEO and performance problems |
| **W3C validator** | validator.w3.org/nu | every broken rule, with line numbers |

A debugging routine that works for any "my HTML looks wrong":

```text
1. Inspect the element: is it where you expected in the tree?
2. Compare with View Source: did the browser move or close something?
3. Run the validator on the page: fix the FIRST error, re-check (one mistake causes many errors)
4. Check the Console for 404s (wrong file paths)
```

**→ Challenge: Fix the Validator Errors**

**→ Challenge: Review: View Source vs Inspect**

### Lab 10.4 — Works Everywhere

**Progressive enhancement**: build the basic version in plain HTML so it works everywhere, then add CSS and JavaScript as improvements on top.

```html
<!-- Works with no JavaScript at all: a real form and a real link -->
<form action="/search" method="get">
  <label for="s">Search the menu</label>
  <input id="s" name="q" type="search">
  <button>Search</button>
</form>
<a href="menu.pdf">Download the menu</a>
```

| Situation | What still works with good HTML |
|---|---|
| JavaScript fails to load (slow network, blocker) | links, forms, `details`, `dialog` without JS |
| an old browser | unknown input types fall back to text boxes |
| a new feature | check support on **caniuse.com** before relying on it |

> [!ivlothaan]
> The browser turns your text into a DOM tree and silently repairs mistakes. When the page looks wrong, inspect the tree, compare with the source, run the validator, read the console. Build the plain HTML version first, then enhance it.

**→ Challenge: It Works Without JavaScript**

---

## Chapter 11 — Modern HTML: Dialogs, Templates and Components

> [!story] Reusable pieces
> Kavi's site now has 30 menu cards that all look the same, a "Confirm order?" pop-up, and an "Offers" pop-over. Modern HTML has built-in elements for all three. Some need a little JavaScript, which you'll write properly in the JS track. Here you learn what they are and when to use them.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| `<dialog>` and `popover` | build pop-ups with almost no code | 11.1 |
| `<template>` | keep reusable HTML ready for JavaScript | 11.2 |
| custom elements, shadow DOM, `<slot>` | understand Web Components | 11.3 |

### Lab 11.1 — Dialog and Popover

```html
<button type="button" popovertarget="offers">Offers</button>
<div id="offers" popover>
  <p>Buy 2 teas, get a vada free!</p>
</div>

<button type="button" onclick="document.getElementById('confirm').showModal()">Place order</button>
<dialog id="confirm">
  <form method="dialog">
    <p>Confirm 2 masala teas for ₹24?</p>
    <button value="no">Cancel</button>
    <button value="yes">Confirm</button>
  </form>
</dialog>
```

| | `popover` | `<dialog>` with `showModal()` |
|---|---|---|
| needs JavaScript | **no** (`popovertarget`) | one line to open |
| blocks the rest of the page | no | **yes** (modal) |
| closes with Esc | yes | yes |
| focus handled for you | yes | yes, and it's trapped inside |
| use for | menus, tips, small offers | confirmations, forms that need an answer |

`<form method="dialog">` closes the dialog when a button is pressed, no script needed.

**→ Challenge: Two Little Windows, No Script**

### Lab 11.2 — `<template>`: HTML Waiting to Be Used

Content inside `<template>` is **not shown** and doesn't load images or run. JavaScript copies it when needed:

```html
<template id="card">
  <article class="card">
    <h3></h3>
    <p class="price"></p>
  </article>
</template>
<div id="menu"></div>

<script>
  const items = [["Masala tea", "₹12"], ["Filter coffee", "₹15"]];
  for (const [name, price] of items) {
    const copy = document.getElementById("card").content.cloneNode(true);
    copy.querySelector("h3").textContent = name;
    copy.querySelector(".price").textContent = price;
    document.getElementById("menu").append(copy);
  }
</script>
```

**→ Challenge: Confirm Order Dialog**

### Lab 11.3 — Web Components (Introduction)

You can create **your own HTML elements**. A custom element name **must contain a hyphen**:

```html
<tea-card name="Masala tea" price="12"></tea-card>
<tea-card name="Filter coffee" price="15"></tea-card>

<script>
  customElements.define("tea-card", class extends HTMLElement {
    connectedCallback() {
      const root = this.attachShadow({ mode: "open" });
      root.innerHTML = `
        <style>div { border: 1px solid #ccc; border-radius: 8px; padding: 8px; margin: 6px 0; }</style>
        <div><strong>${this.getAttribute("name")}</strong> ₹${this.getAttribute("price")} <slot></slot></div>`;
    }
  });
</script>
```

| Piece | What it is |
|---|---|
| custom element | your own tag, like `<tea-card>` (hyphen required) |
| shadow DOM | a private inside: its CSS can't leak out, page CSS can't leak in |
| `<slot>` | a hole where the element's children appear |
| `data-*` attributes | the simpler option when you only need to store data on normal elements |

> [!tip]
> You'll build components properly in the JavaScript and React tracks. React components are the same idea, done differently.

> [!ivlothaan]
> `popover` for simple pop-ups with no JS, `<dialog>` for modal questions, `<template>` for HTML that JavaScript stamps out, and custom elements (with a hyphen) for your own reusable tags.

**→ Challenge: Review: The Custom Element Name**

---

## Chapter 12 — Projects: Build From a Brief

> [!story] Opening day
> Time to build the real homepage, and then pages for other people. No new tags: everything from Chapters 1–11, put together. The first project is guided; the others are briefs, like real work.

**What you will learn in this chapter:**

| HTML idea | You'll be able to | Lab |
|---|---|---|
| plan before you type | turn an idea into a page structure | 12.1 |
| check your own page | find mistakes like a reviewer | 12.2 |
| the guided homepage | build Kavi's page from the plan | 12.3 |
| build from briefs | portfolio, signup form, news page, report, rescue, capstone | 12.4 |

### Lab 12.1 — Plan Before You Type

Professionals sketch the page as boxes before writing a single tag:

```text
┌─────────────── header ───────────────┐
│ h1 Kavi Tea Kadai   nav: Menu | Order │
├──────────────── main ────────────────┤
│ img with alt                          │
│ section#menu   h2 + ul of items       │
│                table of prices        │
│ section#order  h2 + form              │
├─────────────── footer ───────────────┤
│ address, phone link                   │
└───────────────────────────────────────┘
```

> [!tip]
> This plan is also exactly what you'd give an AI tool. If you can plan it, you can check what the AI gives back, and fix it when it's wrong.

**→ Challenge: From the Plan to the Boxes**

### Lab 12.2 — Check Your Own Page

Before you call a page done, go through this list. It's the same list a senior developer uses in a code review:

| Check | Quick test |
|---|---|
| skeleton | `DOCTYPE`, `lang`, `charset`, `viewport`, `title` |
| one `h1`, headings in order | read only the headings: do they make an outline? |
| every image has a real `alt` | |
| every input has a label and a `name` | click each label |
| links say where they go | read only the links |
| the right zone tags | header, nav, main, footer |
| it validates | paste it into validator.w3.org |
| head is complete | description, Open Graph, canonical (Chapter 8) |
| it loads fast | `defer` scripts, lazy images with width and height (Chapter 9) |

**→ Challenge: HTML & CSS Structure Review**

### Lab 12.3 — Guided Project: Kavi's Kadai Homepage

Build the page from the plan:
- a `<header>` with the `<h1>` and a `<nav>` that links to `#menu` and `#order`
- `<main>` with a `section` with `id="menu"` (a list of at least 3 items) and a `section` with `id="order"` (a form with a labelled name input and a submit button)
- a price `<table>` with header cells
- an image with real `alt` text
- a `<footer>` with a `tel:` link

```html
<header>
  <h1>Kavi Tea Kadai</h1>
  <nav><a href="#menu">Menu</a> | <a href="#order">Order</a></nav>
</header>
<main>
  <section id="menu">
    <h2>Menu</h2>
    <!-- your list here -->
  </section>
  <!-- price table, image, order form... -->
</main>
<footer>
  <!-- address and phone link -->
</footer>
```

**→ Challenge: Kavi's Kadai Homepage**

### Lab 12.4 — Build From a Brief

Real work arrives as a **brief**, not as steps. From here the projects only say **what** the page needs; you choose every tag. The reviewer check is your senior developer.

| Project | Level | Focus |
|---|---|---|
| Personal Portfolio | 3 | semantic structure and navigation |
| Registration Form | 3 | forms, validation, accessibility |
| News Article Page | 3 | semantics, metadata and SEO |
| Sales Report Table | 3 | accessible data tables |
| Accessibility Rescue | 4 | fixing a deliberately broken page |
| Capstone: Mani's Library | 4 | a full page from a client's words, no guidance |

> [!tip]
> Work like a professional: plan the boxes (12.1), build zone by zone, run the tests, read the reviewer's feedback, fix one thing at a time, and use MDN (developer.mozilla.org) whenever you're unsure. Looking things up is part of the job, not cheating.

> [!ivlothaan]
> If you can turn a client's brief into a valid, accessible, findable, fast page, and explain why you chose each tag, you know HTML. Next stop: CSS, to make it beautiful.

**→ Challenge: Project: Personal Portfolio**

**→ Challenge: Project: Registration Form**

**→ Challenge: Project: News Article Page**

**→ Challenge: Project: Sales Report Table**

**→ Challenge: Project: Accessibility Rescue**

**→ Challenge: Capstone: Mani's Library Website**

**→ Challenge: Review: The AI-Written Page**
