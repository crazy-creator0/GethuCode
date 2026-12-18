# HTML Fundamentals

## Chapter 1 — What Is HTML?

> [!story] Kavi's kadai goes online
> Kavi's tea kadai near Chennai Central is famous now. Customers keep asking: "Do you have a website? What's on the menu? Where exactly are you?"
> In this track you build that website, one piece at a time. HTML is the first piece: it decides **what is on the page**. CSS will make it pretty, and JavaScript will make it move. That's later.

> [!analogy] A labelled parcel
> When Kavi sends tea powder to a friend, the parcel has labels: "FROM", "TO", "FRAGILE". The labels don't change what's inside. They tell people **what each part is**.
> HTML does the same for a web page. You wrap each piece of text in a label called a **tag**, and the browser knows what it is.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| Labels on a parcel | tags like `<h1>` and `<p>` | 1.1 |
| The parcel box itself | the page skeleton | 1.2 |

### Lab 1.1 — Tags: Labels Around Text

A tag has an **opening** part `<h1>` and a **closing** part `</h1>`. Whatever sits between them gets that label. Change the text and watch the preview update:

```html
<h1>Kavi Tea Kadai</h1>
<p>Fresh masala tea, every morning from 6 AM.</p>
```

> [!analogy]
> - `<h1>` = the big shop signboard (heading level 1).
> - `<p>` = a normal sentence on a notice (paragraph).
> - The `/` in `</p>` means "the label ends here".

Some tags also carry extra information inside the opening tag. These are **attributes**, written as `name="value"`:

```html
<p title="We open at 6 AM">Hover over me to see the title.</p>
<p lang="ta">வணக்கம்!</p>
```

> [!mistake]
> Forgetting the closing tag. `<h1>Kavi Tea Kadai` with no `</h1>` makes **everything after it** a giant heading. Browsers try to guess, but they guess badly.

> [!ivlothaan]
> HTML = text wrapped in labels. `<tag>text</tag>`. Extra details go in attributes: `<tag name="value">`. That's the whole language. The rest is just learning which labels exist.

---

### Lab 1.2 — The Page Skeleton

> [!story]
> A parcel needs a box before you put anything in it. Every web page needs the same box.

Every real page starts with this skeleton. Read the comments, then try changing the `<title>`:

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

| Line | What it does |
|---|---|
| `<!DOCTYPE html>` | "This is a modern HTML page." |
| `<html lang="en">` | The whole box. `lang` tells screen readers and Google the language. |
| `<head>` | The label on the outside: page title, settings. **Not shown** on the page. |
| `<meta charset="UTF-8">` | So Tamil letters, ₹ and emojis show correctly. |
| `<meta name="viewport" ...>` | So the page fits a phone screen. |
| `<title>` | The text on the browser tab and in Google results. |
| `<body>` | Everything the visitor **sees** goes here. |

> [!tip]
> Tags sit **inside** other tags, like boxes in boxes. Indent the inner ones by 2 spaces so you can see the nesting at a glance.

> [!ivlothaan]
> `head` = information **about** the page. `body` = the page itself. You will copy this skeleton for every page you ever make.

**→ Challenge: Hello, Kadai**

---

## Chapter 2 — Text: Headings, Paragraphs, Lists

> [!story] The menu board
> Kavi's menu board has a big title, smaller section titles ("Hot drinks", "Snacks"), lists of items, and a few lines of notes. A web page is built exactly like that.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| Big title, smaller titles | `<h1>` to `<h6>` | 2.1 |
| Notes, with some words in bold | `<p>`, `<strong>`, `<em>`, `<br>` | 2.2 |
| The list of items | `<ul>`, `<ol>`, `<li>` | 2.3 |

### Lab 2.1 — Headings: Big Title, Smaller Titles

There are six heading levels. `<h1>` is the most important, `<h6>` the least:

```html
<h1>Kavi Tea Kadai</h1>
<h2>Hot drinks</h2>
<h3>Tea</h3>
<h3>Coffee</h3>
<h2>Snacks</h2>
```

> [!analogy]
> Headings are like the chapters of a book. One `<h1>` for the book title, `<h2>` for each chapter, `<h3>` for sections inside a chapter.

> [!mistake]
> Choosing a heading because of its **size**. Use `<h3>` because it is a sub-section, not because it looks smaller. Size is CSS's job. Google and screen readers use the heading levels as the page's table of contents.

> [!ivlothaan]
> One `<h1>` per page, then `<h2>`, `<h3>` in order, without skipping levels. That's headings.

---

### Lab 2.2 — Paragraphs and Important Words

```html
<p>Our masala tea uses <strong>fresh ginger</strong> and cardamom.</p>
<p>Best enjoyed <em>hot</em>, with a vada on the side.</p>
<p>Kavi Tea Kadai<br>12, Wall Tax Road<br>Chennai 600003</p>
```

| Tag | Meaning |
|---|---|
| `<p>` | a paragraph |
| `<strong>` | important (shown bold) |
| `<em>` | stressed, as when you say it louder (shown italic) |
| `<br>` | line break, like pressing Enter in an address. It has no closing tag. |

> [!mistake]
> Pressing Enter many times in your code does **nothing** on the page. HTML squashes all spaces and new lines into one space. Use a new `<p>` for a new paragraph, and `<br>` only for lines like an address.

---

### Lab 2.3 — Lists: The Menu

> [!story]
> A menu has items in no special order. A recipe has steps that **must** go in order. HTML has a list for each.

```html
<h2>Today's menu</h2>
<ul>
  <li>Masala tea</li>
  <li>Filter coffee</li>
  <li>Medu vada</li>
</ul>

<h2>How Kavi makes tea</h2>
<ol>
  <li>Boil water with ginger</li>
  <li>Add tea powder</li>
  <li>Add milk and sugar</li>
  <li>Strain and serve</li>
</ol>
```

> [!analogy]
> - `<ul>` = **u**nordered list: bullet points.
> - `<ol>` = **o**rdered list: numbers 1, 2, 3.
> - `<li>` = one **l**ist **i**tem. It always lives inside a `<ul>` or `<ol>`.

> [!ivlothaan]
> Order doesn't matter? `<ul>`. Order matters? `<ol>`. Each item is an `<li>`. Website menus, shopping carts and search results are all lists.

**→ Challenge: The Menu Board**

**→ Challenge: Tea Recipe Steps**

---

## Chapter 3 — Links and Images

> [!story] "Where are you?"
> Customers want directions, a phone number to call, and a photo of the kadai. Links take people somewhere. Images show them something.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| "Go here" signs | `<a href>` links | 3.1 |
| A photo of the shop | `<img src alt>` | 3.2 |

### Lab 3.1 — Links: `<a href>`

`href` says **where** the link goes. The text between the tags is what people click:

```html
<p><a href="https://www.google.com/maps/search/Chennai+Central">Find us on the map</a></p>
<p><a href="tel:+919800000000">Call Kavi</a></p>
<p><a href="mailto:kavi@example.com">Email us</a></p>
<p><a href="#menu">Jump to the menu</a></p>
<h2 id="menu">Menu</h2>
```

| `href` starts with | It goes to |
|---|---|
| `https://` | another website |
| `/about.html` | another page on **your** site |
| `#menu` | the part of this page with `id="menu"` |
| `tel:` / `mailto:` | phone call / email app |

To open a link in a new tab, add `target="_blank"` **and** `rel="noopener"` (that second one keeps your page safe from the other site):

```html
<a href="https://www.google.com/maps" target="_blank" rel="noopener">Open the map in a new tab</a>
```

> [!mistake]
> Link text like "click here" tells nobody anything. Screen reader users often jump from link to link, so they hear "click here, click here, click here". Write what the link **does**: "Find us on the map".

> [!ivlothaan]
> `<a href="where">what to click</a>`. That's a link, and links are the "web" in World Wide Web.

**→ Challenge: Find Us**

---

### Lab 3.2 — Images: `<img>`

`src` is the image file. `alt` is a text description, read aloud to blind visitors and shown if the image fails to load:

```html
<img src="lessons/img/tea.svg" alt="A glass of masala tea" width="160" height="120">
<img src="missing-photo.jpg" alt="Kavi pouring tea at the kadai counter">
```

The second image file does not exist, so the browser shows its `alt` text instead. That is exactly what a blind visitor "sees".

Wrap an image in `<figure>` to give it a caption:

```html
<figure>
  <img src="lessons/img/kadai.svg" alt="The kadai counter with its green board and striped awning" width="320">
  <figcaption>Our kadai near Chennai Central.</figcaption>
</figure>
```

> [!mistake]
> `alt="image"` or `alt="photo.jpg"` is useless. Describe what matters: `alt="Kavi pouring tea at the counter"`. For a purely decorative image, use an empty `alt=""` so screen readers skip it.

> [!ivlothaan]
> `<img src="file" alt="what it shows">`. No closing tag. Always write `alt`. Add `width` and `height` so the page does not jump while the image loads.

**→ Challenge: Shop Photo**

---

## Chapter 4 — Tables

> [!story] The price list
> Some information is a grid: items down the side, sizes across the top. That's a table.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| The price grid | `<table>`, `<tr>`, `<th>`, `<td>` | 4.1 |

### Lab 4.1 — Rows and Cells

```html
<table>
  <caption>Kavi's price list</caption>
  <thead>
    <tr>
      <th>Item</th>
      <th>Small</th>
      <th>Large</th>
    </tr>
  </thead>
  <tbody>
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
  </tbody>
</table>
```

> [!analogy]
> - `<tr>` = a **t**able **r**ow, one line of the grid.
> - `<th>` = a **h**eader cell ("Item", "Small").
> - `<td>` = a normal **d**ata cell.
> - `<thead>` / `<tbody>` = the top part and the main part.
> - `<caption>` = the table's title.

> [!mistake]
> Using tables to arrange a page layout (sidebar on the left, content on the right). That was common in 2005. Today tables are only for **data in a grid**. Layout is CSS's job.

> [!ivlothaan]
> Table → rows (`<tr>`) → cells (`<th>` for headings, `<td>` for data). That's every table on the internet.

**→ Challenge: Price Table**

---

## Chapter 5 — Page Layout With Meaning

> [!story] Shelves with labels
> Kavi's shop has zones: the signboard on top, the menu wall, the counter in the middle, the address painted at the bottom. A good web page has the same zones, and HTML has a tag for each one.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| The signboard and menu bar | `<header>`, `<nav>` | 5.1 |
| The counter: the main thing | `<main>`, `<section>`, `<article>` | 5.1 |
| The address painted below | `<footer>` | 5.1 |
| Boxes with no meaning | `<div>`, `<span>` | 5.2 |

### Lab 5.1 — The Zones of a Page

```html
<header>
  <h1>Kavi Tea Kadai</h1>
  <nav>
    <a href="#menu">Menu</a> |
    <a href="#visit">Visit us</a>
  </nav>
</header>

<main>
  <section id="menu">
    <h2>Menu</h2>
    <p>Masala tea, filter coffee, vada.</p>
  </section>
  <article>
    <h2>Why our ginger tea is famous</h2>
    <p>Kavi crushes fresh ginger for every pot...</p>
  </article>
</main>

<footer>
  <p id="visit">12, Wall Tax Road, Chennai. Open 6 AM to 10 PM.</p>
</footer>
```

| Tag | Use it for |
|---|---|
| `<header>` | the top of the page: logo, title |
| `<nav>` | the main menu of links |
| `<main>` | the main content. **Only one** per page. |
| `<section>` | a group of related content with its own heading |
| `<article>` | something that makes sense on its own: a blog post, a review |
| `<footer>` | the bottom: address, copyright |

> [!analogy]
> These tags look exactly like `<div>` on screen. The difference is for **readers who can't see**: Google, screen readers, AI tools. A screen reader user can say "jump to main" and skip the menu.

---

### Lab 5.2 — `<div>` and `<span>`: Plain Boxes

Sometimes you need a box only so CSS can style it. Use `<div>` for a block and `<span>` for a few words inside a line:

```html
<div class="offer">
  <p>Today only: <span class="price">₹10</span> masala tea!</p>
</div>
```

> [!mistake]
> "Div soup": a page made only of `<div>`s. It works, but nobody (and no tool) can tell the header from the menu. Use a meaningful tag when one exists. Use `<div>` when none fits.

> [!ivlothaan]
> `header`, `nav`, `main`, `section`, `article`, `footer` describe **what** a zone is. `div` and `span` are plain boxes for styling. Meaning first, boxes second.

**→ Challenge: Page Zones**

---

## Chapter 6 — Forms: Taking Orders

> [!story] The order slip
> Kavi wants customers to order online: name, phone, which drink, how many, and a "Place order" button. That's a form.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| Boxes to write in | `<input>`, `<label>` | 6.1 |
| Pick one drink | `<select>`, radio buttons | 6.2 |
| Extras: sugar? ginger? | checkboxes | 6.2 |
| "Place order" | `<button>`, `required` | 6.3 |

### Lab 6.1 — Inputs and Labels

Every input needs a `<label>`. The label's `for` must match the input's `id`. Then clicking the label puts the cursor in the box, and screen readers read the label aloud:

```html
<form>
  <label for="name">Your name</label>
  <input id="name" name="name" type="text">

  <label for="phone">Phone</label>
  <input id="phone" name="phone" type="tel">

  <label for="cups">How many cups?</label>
  <input id="cups" name="cups" type="number" min="1" max="20" value="1">
</form>
```

| `type=` | Gives you |
|---|---|
| `text` | normal text box |
| `email` | checks there's an @, email keyboard on phones |
| `tel` | number keypad on phones |
| `number` | up/down arrows, `min` and `max` |
| `date` | a date picker |

> [!mistake]
> A `<p>Name</p>` above an input looks the same, but it is **not connected**. Blind users hear "edit text, blank" and don't know what to type. Always use `<label for="...">`.

---

### Lab 6.2 — Choices: Dropdowns, Radios, Checkboxes

```html
<label for="drink">Drink</label>
<select id="drink" name="drink">
  <option value="tea">Masala tea</option>
  <option value="coffee">Filter coffee</option>
</select>

<p>Size:</p>
<label><input type="radio" name="size" value="small" checked> Small</label>
<label><input type="radio" name="size" value="large"> Large</label>

<p>Extras:</p>
<label><input type="checkbox" name="extra" value="ginger"> Extra ginger</label>
<label><input type="checkbox" name="extra" value="nosugar"> No sugar</label>
```

> [!analogy]
> - **Radio buttons** = pick **one** (like a radio: one station at a time). They belong together because they share the same `name`.
> - **Checkboxes** = pick **any number**.
> - **Select** = a dropdown when there are many options.

---

### Lab 6.3 — Sending the Order

```html
<form action="/order" method="post">
  <label for="cname">Name</label>
  <input id="cname" name="name" required>

  <label for="cphone">Phone</label>
  <input id="cphone" name="phone" type="tel" required pattern="[0-9]{10}">

  <button type="submit">Place order</button>
</form>
```

Press the button with the boxes empty: the browser stops you. `required` means "can't be empty", and `pattern` means "must look like this" (here: 10 digits).

> [!tip]
> Browser checks help the visitor, but they are **not security**. Anyone can skip them. The server must check everything again. You will see that in the backend tracks.

> [!ivlothaan]
> `<form>` holds the inputs. Each input gets a `<label>`, a `name` (the key that is sent) and a `type`. `<button type="submit">` sends it. That's every login, signup and checkout page.

**→ Challenge: Order Form**

---

## Chapter 7 — Good Habits: Pages Everyone Can Use

> [!story] Kavi's regular customer, Mani
> Mani is blind and orders tea every day using a screen reader that reads pages aloud. When the website was badly built, Mani couldn't order. Good HTML is how you make sure **everyone** can use your page, and it also makes Google and AI tools understand it better.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| Mani's checklist | `alt`, labels, `lang`, headings, real buttons | 7.1 |
| Built-in handy tags | `<details>`, `<dialog>`, `data-*` | 7.2 |
| How the page looks when shared on WhatsApp | `<meta>` and Open Graph | 7.3 |

### Lab 7.1 — Mani's Checklist

| Check | Why |
|---|---|
| `<html lang="en">` | the screen reader uses the right voice |
| every `<img>` has `alt` | Mani hears what the photo shows |
| every input has a `<label>` | Mani knows what to type |
| headings in order | Mani jumps through the page by headings |
| `<button>` for actions, `<a>` for links | keyboards and screen readers know how to use them |
| link text says where it goes | no "click here" |

```html
<!-- ✗ Looks fine, but Mani can't use it -->
<div onclick="order()">Order now</div>

<!-- ✓ Works with mouse, keyboard and screen reader -->
<button type="button">Order now</button>
```

> [!ivlothaan]
> Use the right tag and it works for everyone, for free. Most accessibility is just **not using a `<div>` where a real tag exists**.

**→ Challenge: Fix the Page for Mani**

---

### Lab 7.2 — Handy Built-in Tags

A question-and-answer box that opens and closes, with no JavaScript:

```html
<details>
  <summary>Do you have sugar-free tea?</summary>
  <p>Yes! Ask for "no sugar" or tick the box when you order online.</p>
</details>
<details>
  <summary>Do you deliver?</summary>
  <p>Within 1 km of Chennai Central, 7 AM to 9 PM.</p>
</details>
```

Extra information for your own scripts goes in `data-*` attributes. You will use them in JavaScript later:

```html
<button type="button" data-item="tea" data-price="12">Add masala tea</button>
```

---

### Lab 7.3 — How Your Page Looks When Shared

When someone shares your link on WhatsApp, the preview card (title, description, picture) comes from `<meta>` tags in the `<head>`:

```html
<head>
  <title>Kavi Tea Kadai, Chennai</title>
  <meta name="description" content="Fresh masala tea and vada near Chennai Central. Open 6 AM to 10 PM.">
  <meta property="og:title" content="Kavi Tea Kadai">
  <meta property="og:description" content="The best ginger tea at Chennai Central.">
  <meta property="og:image" content="https://example.com/kadai.jpg">
</head>
```

> [!ivlothaan]
> `description` = the grey text under your link in Google. `og:` tags = the preview card on WhatsApp, LinkedIn and others. Five lines in the `<head>`, and your link looks professional everywhere.

---

## Chapter 8 — Project: Kavi's Kadai Homepage

> [!story] Opening day
> Time to build the real homepage. No new tags: only what you already know, put together.

**What you will learn in this chapter:**

| Kavi's kadai | HTML idea | Lab |
|---|---|---|
| Plan the page on paper first | structure before style | 8.1 |
| Build it | everything from Chapters 1–7 | Project |

### Lab 8.1 — Plan Before You Type

Professionals sketch the page as boxes before writing a single tag:

```text
┌─────────────── header ───────────────┐
│ h1 Kavi Tea Kadai   nav: Menu | Visit │
├──────────────── main ────────────────┤
│ section#menu   h2 + ul of items       │
│ section#prices h2 + table             │
│ section#order  h2 + form              │
├─────────────── footer ───────────────┤
│ address, phone link                   │
└───────────────────────────────────────┘
```

> [!tip]
> This plan is also exactly what you would tell an AI tool to build. If you can plan it, you can check what the AI gives you, and fix it when it's wrong.

### Final Project — Kavi's Kadai Homepage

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

> [!ivlothaan]
> Header, nav, main, sections, a list, a table, an image, a form, a footer. That is a complete, real, accessible web page, and you wrote every line. Next stop: CSS, to make it beautiful.

**→ Challenge: Kavi's Kadai Homepage**
