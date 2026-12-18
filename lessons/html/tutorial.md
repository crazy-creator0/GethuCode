# HTML Fundamentals

> **Your journey to Senior starts here.** Every website you've ever visited — Netflix, YouTube, Instagram — started with an HTML file. In 60 minutes, you'll master the advanced semantics and accessibility patterns of the modern web.

---

## Chapter 1 — What IS HTML?

HTML is **not** a programming language. It's a *markup language* — a set of instructions that tells your browser how to *structure* and *display* content.

Think of it this way:
- **HTML** = The skeleton (structure)
- **CSS** = The skin & clothes (style)
- **JavaScript** = The muscles & brain (behavior)

Without HTML, there is no webpage. Period.

### The Tag System

Everything in HTML is built from **tags** — labels wrapped in angle brackets:

```html
<p>Hello, World!</p>
```

- `<p>` → Opening tag (start of a paragraph)
- `Hello, World!` → Content
- `</p>` → Closing tag (end of paragraph — notice the `/`)

Most elements follow this pattern: `<tagname>content</tagname>`

Some elements are **self-closing** — they don't wrap content, they just insert something:

```html
<img src="photo.jpg" alt="My photo">
<br>
<hr>
<input type="text">
```

> **Key Insight:** Browsers are *forgiving*. They will try to render even broken HTML. This is both a blessing and a curse — bad code often "works" but causes invisible bugs later.

---

## Chapter 2 — Your First HTML Document

Every HTML file follows a sacred structure. This is the *boilerplate* — copy it every single time you start a project:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Awesome Page</title>
</head>
<body>

    <h1>Hello, World!</h1>
    <p>This is my first webpage. The internet will never be the same.</p>

</body>
</html>
```

### Why Each Line Exists

| Line | What it does |
|------|-------------|
| `<!DOCTYPE html>` | Tells the browser: "This is modern HTML5, not some ancient 1990s version" |
| `<html lang="en">` | The root container for *everything*. `lang` helps screen readers and search engines |
| `<head>` | Invisible metadata — title, SEO info, CSS links |
| `<meta charset="UTF-8">` | Allows accented chars, emoji 🚀, every language |
| `<meta name="viewport"...>` | Makes your site not look terrible on mobile |
| `<title>` | The browser tab text |
| `<body>` | Everything the user actually SEES goes here |

### The Document Tree

Every HTML document is a **tree** of nested elements. The browser reads this tree (called the DOM — Document Object Model) to decide how to render your page.

```
DOCTYPE html
└── <html lang="en">
    ├── <head>
    │   ├── <meta charset="UTF-8">
    │   ├── <meta name="viewport" ...>
    │   └── <title>My Awesome Page</title>
    └── <body>
        ├── <header>
        │   ├── <h1>Site Title</h1>
        │   └── <nav>...</nav>
        ├── <main>
        │   ├── <article>
        │   │   ├── <h2>Post Title</h2>
        │   │   └── <p>Content...</p>
        │   └── <aside>...</aside>
        └── <footer>...</footer>
```

Each element is a **node**. Parent nodes contain child nodes. The browser walks this tree top-to-bottom to paint your page. CSS and JavaScript both use this exact same tree to find and modify elements.

> **Pro tip:** Never put visible content in the `<head>`. It's like putting your face inside your brain — it goes in the body!

### Try It Live

Edit this code and watch the preview update in real-time:

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <title>My Page</title>
</head>
<body>
  <h1>🚀 My First Page</h1>
  <p>Change this text and watch the preview update!</p>
  <p style="color: coral; font-size: 1.2em;">HTML is powerful!</p>
</body>
</html>
```

---

## Chapter 3 — Text Elements (The Building Blocks)

HTML gives you a rich vocabulary for text. Learn these cold — you'll use them on every page you ever build.

### Headings

HTML has 6 heading levels. Think of them like an outline:

```html
<h1>Page Title (only ONE per page!)</h1>
<h2>Major Section</h2>
<h3>Sub-section</h3>
<h4>Sub-sub-section</h4>
<h5>Rarely used</h5>
<h6>Almost never used</h6>
```

> **SEO Critical:** Search engines like Google use headings to understand your page structure. `<h1>` is the most important signal. One `<h1>` per page. This is not optional.

### Paragraphs and Formatting

```html
<p>This is a paragraph. The browser ignores extra     spaces
and
line breaks in HTML source code.</p>

<p>To force a line break, use: <br> like this.</p>

<p>You can make text <strong>bold</strong>, <em>italic</em>, 
or <u>underlined</u>.</p>

<p>Or even <strong><em>bold AND italic</em></strong> together.</p>

<p>Use <mark>mark</mark> to highlight text.</p>

<p>The price is <del>$100</del> now $49!</p>

<p>H<sub>2</sub>O and E=mc<sup>2</sup></p>
```

### Lists — The Most Underrated Elements

```html
<!-- Unordered List (bullet points) -->
<ul>
  <li>HTML</li>
  <li>CSS</li>
  <li>JavaScript</li>
</ul>

<!-- Ordered List (numbered) -->
<ol>
  <li>Learn HTML</li>
  <li>Learn CSS</li>
  <li>Build something amazing</li>
</ol>

<!-- Nested Lists -->
<ul>
  <li>Frontend
    <ul>
      <li>HTML</li>
      <li>CSS</li>
    </ul>
  </li>
  <li>Backend</li>
</ul>
```

### Blockquotes and Code

```html
<blockquote cite="https://source.com">
  "Any fool can write code that a computer can understand. 
  Good programmers write code that humans can understand."
  — Martin Fowler
</blockquote>

<!-- Inline code -->
<p>Use the <code>console.log()</code> function to debug.</p>

<!-- Block of code -->
<pre><code>
function greet(name) {
  return `Hello, ${name}!`;
}
</code></pre>
```

---

## Chapter 4 — Links and Navigation

The "HyperText" in HTML — hyperlinks are what make the web a *web*.

### The `<a>` Tag

```html
<!-- External link -->
<a href="https://google.com">Visit Google</a>

<!-- Open in a new tab (recommended for external links) -->
<a href="https://google.com" target="_blank" rel="noopener">Visit Google</a>

<!-- Link to another page in your site -->
<a href="/about.html">About Us</a>

<!-- Jump to a section on the SAME page -->
<a href="#chapter-2">Jump to Chapter 2</a>

<!-- Email link -->
<a href="mailto:hello@example.com">Email Me</a>

<!-- Phone link (mobile) -->
<a href="tel:+1234567890">Call Us</a>
```

> **Security Note:** Always add `rel="noopener"` when using `target="_blank"`. This is a best practice to ensure the new tab opens safely and securely.

### Navigation Pattern

Real websites wrap their navigation in a `<nav>` element:

```html
<nav>
  <ul>
    <li><a href="/">Home</a></li>
    <li><a href="/about">About</a></li>
    <li><a href="/work">Work</a></li>
    <li><a href="/contact">Contact</a></li>
  </ul>
</nav>
```

---

## Chapter 5 — Images, Video, and Audio

### Images

```html
<!-- Basic image -->
<img src="photo.jpg" alt="Description of image">

<!-- Image with dimensions -->
<img src="logo.png" alt="Company Logo" width="200" height="100">

<!-- Image with a link -->
<a href="https://example.com">
  <img src="banner.jpg" alt="Click me">
</a>

<!-- Responsive image (different sizes for different screens) -->
<picture>
  <source media="(min-width: 800px)" srcset="large.jpg">
  <source media="(min-width: 400px)" srcset="medium.jpg">
  <img src="small.jpg" alt="Responsive image">
</picture>
```

> **The `alt` attribute is NOT optional.** It's what screen readers announce to blind users. It's what displays when the image fails. It's what search engines read. Always write a meaningful description.

### Video

```html
<video controls width="640" height="360">
  <source src="movie.mp4" type="video/mp4">
  <source src="movie.webm" type="video/webm">
  <p>Your browser doesn't support HTML video. 
     <a href="movie.mp4">Download it here.</a></p>
</video>
```

| Attribute | Effect |
|-----------|--------|
| `controls` | Show play/pause/volume controls |
| `autoplay` | Start playing automatically (often blocked by browsers) |
| `muted` | Start muted (required for autoplay to work) |
| `loop` | Repeat forever |
| `poster="image.jpg"` | Show this image before video plays |

### Audio

Same pattern as `<video>`, minus the visual frame — used for podcasts, music players, sound effects:

```html
<audio controls>
  <source src="podcast-episode.mp3" type="audio/mpeg">
  <source src="podcast-episode.ogg" type="audio/ogg">
  Your browser doesn't support HTML audio.
  <a href="podcast-episode.mp3">Download it here.</a>
</audio>
```

| Attribute | Effect |
|-----------|--------|
| `controls` | Show play/pause/volume/seek controls |
| `autoplay` | Start playing automatically (usually blocked unless `muted`) |
| `muted` | Start muted |
| `loop` | Repeat forever |
| `preload="none"` | Don't download the file until the user hits play (saves bandwidth) |

> **Same rule as video:** always provide multiple `<source>` formats (`.mp3` + `.ogg`) since browser codec support varies, and always give a fallback link/message for browsers that can't play HTML audio at all.

---

## Chapter 6 — HTML Tables

Tables are for *tabular data* — not for layout (that's CSS's job). Use them for spreadsheet-like information:

```html
<table>
  <thead>
    <tr>
      <th>Name</th>
      <th>Role</th>
      <th>Salary</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Alice</td>
      <td>Engineer</td>
      <td>$120,000</td>
    </tr>
    <tr>
      <td>Bob</td>
      <td>Designer</td>
      <td>$95,000</td>
    </tr>
  </tbody>
  <tfoot>
    <tr>
      <td colspan="2">Total</td>
      <td>$215,000</td>
    </tr>
  </tfoot>
</table>
```

### Merging Cells

```html
<!-- Span across columns -->
<td colspan="2">This spans 2 columns</td>

<!-- Span across rows -->
<td rowspan="3">This spans 3 rows</td>
```

---

## Chapter 7 — Checkpoint Quiz

Before we move on to the most important elements, let's make sure the basics are rock solid.

1. **Which tag is used for the largest heading on a page, and how many times should it be used?**
   - `<heading>`, as many times as you want
   - `<h1>`, only once per page
   - `<h6>`, once per section
   - `<header>`, once per page

2. **What does the `alt` attribute on an `<img>` tag do?**
   - It makes the image load faster
   - It provides alternative text for screen readers and search engines
   - It adds a tooltip when you hover over the image
   - It is optional and only used for styling

3. **How do you force a line break in HTML?**
   - `<break>`
   - `<newline>`
   - `<br>`
   - `\n`

4. **Why do we use `<!DOCTYPE html>` at the top of an HTML document?**
   - It links the CSS file
   - It tells the browser we are using modern HTML5
   - It starts the body of the page
   - It imports JavaScript

5. **Which HTML element is used to create a hyperlink?**
   - `<link>`
   - `<a>`
   - `<href>`
   - `<hyper>`

*(Answers: 1: `<h1>`, 2: Alternative text, 3: `<br>`, 4: HTML5, 5: `<a>`)*

---

## Chapter 8 — Semantic HTML5 (Think Like Google)

This is where junior developers stay juniors, and professionals emerge.

### The Problem with `<div>` Soup

Every developer starts here:

```html
<!-- BAD: div soup (meaningless to browsers/search engines) -->
<div id="header">
  <div id="nav">...</div>
</div>
<div id="content">
  <div class="post">
    <div class="post-title">...</div>
  </div>
</div>
<div id="footer">...</div>
```

### The Solution: Semantic Elements

```html
<!-- GOOD: Meaningful to browsers, search engines, and screen readers -->
<header>
  <nav>
    <ul>
      <li><a href="/">Home</a></li>
      <li><a href="/blog">Blog</a></li>
    </ul>
  </nav>
</header>

<main>
  <article>
    <header>
      <h1>My Blog Post Title</h1>
      <time datetime="2024-01-15">January 15, 2024</time>
    </header>
    
    <section>
      <h2>Introduction</h2>
      <p>Content here...</p>
    </section>
    
    <aside>
      <h3>Related Posts</h3>
      <!-- Related content -->
    </aside>
    
    <footer>
      <p>Written by Alice</p>
    </footer>
  </article>
</main>

<footer>
  <p>&copy; 2024 My Website</p>
</footer>
```

### Why This Matters (Real Impact)

| Without Semantic HTML | With Semantic HTML |
|----------------------|-------------------|
| Screen readers are lost | Screen readers navigate perfectly |
| Google ranks you lower | Google understands your content |
| Developers hate your code | Code is self-documenting |
| Accessibility fails | Passes WCAG AA accessibility |

### The Semantic Element Dictionary

| Element | Use it for |
|---------|-----------|
| `<header>` | Page header OR article header |
| `<nav>` | Site navigation menus |
| `<main>` | The primary content (one per page!) |
| `<article>` | Self-contained, independently distributable content |
| `<section>` | Thematic grouping of content |
| `<aside>` | Content tangentially related to main (sidebar, callouts) |
| `<footer>` | Footer information |
| `<figure>` | Self-contained content (images, diagrams, code) |
| `<figcaption>` | Caption for a `<figure>` |
| `<time datetime="">` | Dates and times (machine-readable) |
| `<address>` | Contact information |
| `<mark>` | Highlighted/relevant text |
| `<details>` + `<summary>` | Expandable/collapsible content |

---

## Chapter 9 — Forms (The Most Important Element)

Forms are how users interact with websites. Login, signup, checkout, search — all forms. Because they are so important, we're going to break them down step by step.

### 9.1 Form Basics and Text Inputs

Every form starts with the `<form>` tag. Inside, we use `<label>` and `<input>` elements. Always pair a label with an input using the `for` and `id` attributes.

```html
<form action="/submit" method="POST">
  
  <!-- Standard Text input -->
  <label for="name">Full Name *</label>
  <input type="text" id="name" name="name" 
         placeholder="John Doe" required 
         minlength="2" maxlength="50">
  
  <!-- Email input (validates format automatically!) -->
  <label for="email">Email *</label>
  <input type="email" id="email" name="email" required>
  
  <!-- Password (masks the text as you type) -->
  <label for="password">Password *</label>
  <input type="password" id="password" name="password" 
         minlength="8" required>
         
  <!-- Number input (prevents letters, provides up/down arrows) -->
  <label for="age">Age</label>
  <input type="number" id="age" name="age" min="18" max="120">
```

### 9.2 Selection and Dropdowns

Sometimes you want users to pick from a list instead of typing.

```html
  <!-- Dropdown (Select) -->
  <label for="role">Your Role</label>
  <select id="role" name="role">
    <!-- optgroup groups related options together -->
    <optgroup label="Frontend">
      <option value="html">HTML Developer</option>
      <option value="css">CSS Developer</option>
    </optgroup>
    <optgroup label="Backend">
      <option value="node">Node.js Developer</option>
    </optgroup>
  </select>
  
  <!-- Multi-line text (Textarea) -->
  <label for="bio">Bio</label>
  <textarea id="bio" name="bio" rows="4" 
            placeholder="Tell us about yourself..."></textarea>
```

### 9.3 Checkboxes and Radio Buttons

When you have a few options and want the user to see all of them at once.

```html
  <!-- Radio buttons (pick EXACTLY ONE) -->
  <fieldset>
    <legend>Experience Level</legend>
    <!-- Notice they all share the same name="level" -->
    <label><input type="radio" name="level" value="beginner"> Beginner</label>
    <label><input type="radio" name="level" value="mid"> Mid-level</label>
    <label><input type="radio" name="level" value="senior"> Senior</label>
  </fieldset>
  
  <!-- Checkboxes (pick ZERO OR MORE) -->
  <fieldset>
    <legend>Skills</legend>
    <label><input type="checkbox" name="skills" value="html"> HTML</label>
    <label><input type="checkbox" name="skills" value="css"> CSS</label>
    <label><input type="checkbox" name="skills" value="js"> JavaScript</label>
  </fieldset>
  
  <!-- File upload -->
  <label for="resume">Upload Resume</label>
  <input type="file" id="resume" name="resume" accept=".pdf,.doc">
```

### 9.4 Submitting and Validation

Finally, you need a way to send the data.

```html
  <!-- Submit button triggers the form action -->
  <button type="submit">Create Account</button>
  
  <!-- Reset clears all fields (use rarely, as it can frustrate users) -->
  <button type="reset">Clear Form</button>
  
</form>
```

#### HTML5 Validation Attributes

| Attribute | What it does |
|-----------|-------------|
| `required` | Field cannot be empty |
| `minlength` / `maxlength` | Character count limits |
| `min` / `max` | Numeric range limits |
| `pattern="[0-9]{10}"` | Regex pattern validation |
| `type="email"` | Validates email format |
| `type="url"` | Validates URL format |
| `autocomplete="off"` | Disables browser autofill |

> **Browser Validation is Free UX:** Using proper input types and validation attributes gives you validation for free — no JavaScript needed! Users get native error messages that match their OS language.

---

## Chapter 10 — Accessibility (ARIA)

### What Is a Screen Reader?

A **screen reader** is software used by people who are blind or have low vision. It reads the page aloud, one element at a time. The user navigates with the keyboard — they never see the screen.

In the UK alone, an estimated 2 million people are living with sight loss. Worldwide, that's roughly 250 million. When your HTML has poor semantics, their screen reader announces gibberish: "button button button" with no context, or skips form fields entirely.

ARIA attributes tell screen readers things visual styling cannot: what an element does, its current state, and how elements relate to each other.

ARIA stands for **Accessible Rich Internet Applications**. These attributes add semantic meaning when HTML alone isn't enough.


```html
<!-- Describe a button's action when the label is an icon -->
<button aria-label="Close dialog">✕</button>

<!-- Mark something as a landmark region -->
<div role="alert">Your form has errors!</div>

<!-- Indicate expanded/collapsed state -->
<button aria-expanded="false" aria-controls="menu">Menu</button>
<ul id="menu" hidden>...</ul>

<!-- Live region (announces updates to screen readers) -->
<div aria-live="polite" id="status">Loading...</div>

<!-- Describe inputs beyond labels -->
<input type="text" aria-describedby="name-hint">
<p id="name-hint">Enter your full legal name as it appears on your ID</p>

<!-- Mark decorative images as ignored by screen readers -->
<img src="decoration.png" alt="" role="presentation">
```

> **The ARIA First Rule:** If you can use a native HTML element (`<button>`, `<nav>`, `<input>`), use it instead of ARIA. Native HTML has built-in semantics and keyboard behavior. ARIA only adds what's missing.

---

## Chapter 11 — HTML Best Practices (Professional Level)

These are the habits that separate junior devs from seniors:

### Always Validate
Run your HTML through the [W3C Validator](https://validator.w3.org). Invalid HTML renders differently across browsers.

### Character Encoding
Always declare `<meta charset="UTF-8">` in `<head>`. Without it, special characters (`é`, `ñ`, `中文`, `emoji 🚀`) may display as gibberish.

### Meaningful `alt` Text
```html
<!-- BAD -->
<img alt="image">
<img alt="photo123.jpg">

<!-- GOOD -->
<img alt="Three engineers collaborating at a whiteboard">

<!-- Decorative image: use empty alt to skip screen reader -->
<img alt="">
```

### Escape Special Characters
```html
<!-- In content, these break HTML: -->
&amp;  → &
&lt;   → <
&gt;   → >
&quot; → "
&nbsp; → non-breaking space
```

### Performance Tips
```html
<!-- Load CSS in <head> (blocks rendering, must come first) -->
<link rel="stylesheet" href="style.css">

<!-- Load scripts at end of <body> (don't block parsing) -->
<script src="app.js"></script>

<!-- Or use defer (downloads in background, executes after parse) -->
<script src="app.js" defer></script>

<!-- Async (downloads in background, executes immediately when ready) -->
<script src="analytics.js" async></script>

<!-- Preload critical resources -->
<link rel="preload" href="hero.jpg" as="image">
```

---

## Chapter 12 — Open Graph & Social Cards (Professional Level)

When you paste a link into WhatsApp, iMessage, Twitter, or Slack, a rich preview card appears with an image, title, and description. This isn't magic — it's driven by **Open Graph (OG)** meta tags.

Every production website must have these. Without them, your shared links look like spam.

### The Essential Tags

Place these inside the `<head>` of your document.

```html
<head>
  <!-- 1. Standard HTML Meta (Fallback) -->
  <title>The Future of Web Development</title>
  <meta name="description" content="A deep dive into how HTML, CSS, and JavaScript are evolving in 2026.">

  <!-- 2. Open Graph (Facebook, LinkedIn, Slack, iMessage) -->
  <meta property="og:title" content="The Future of Web Development">
  <meta property="og:description" content="A deep dive into how HTML, CSS, and JS are evolving.">
  <meta property="og:image" content="https://yourwebsite.com/images/social-card.jpg">
  <meta property="og:url" content="https://yourwebsite.com/article/web-future">
  <meta property="og:type" content="article"> <!-- Use 'website' for homepage -->

  <!-- 3. Twitter Cards (Twitter/X specifically) -->
  <meta name="twitter:card" content="summary_large_image"> <!-- Makes the image big -->
  <meta name="twitter:title" content="The Future of Web Development">
  <meta name="twitter:description" content="A deep dive into how HTML, CSS, and JS are evolving.">
  <meta name="twitter:image" content="https://yourwebsite.com/images/social-card.jpg">
</head>
```

### The Rules of Social Cards

1. **Images MUST have absolute URLs:** `<meta property="og:image" content="/images/card.jpg">` **will fail**. It must be the full URL starting with `https://`.
2. **Image Size:** Always use images that are `1200px` by `630px` (a 1.91:1 ratio). This ensures they look perfect on every platform.
3. **Always use both:** Some platforms prefer `twitter:` tags, others prefer `og:` tags. Providing both guarantees your link looks great everywhere.

> 🛠️ **Pro Tip:** Before launching a site, always paste your URL into [metatags.io](https://metatags.io/) or the [LinkedIn Post Inspector](https://www.linkedin.com/post-inspector/) to preview exactly how it will look when shared!

---

## Chapter 13 — Embedded Content & Modern Elements (Professional Level)

You've covered the core of HTML, but a handful of elements show up in almost every real production page and are easy to miss. Master these and your page toolkit is genuinely complete.

### Favicon and Page Icons

Every production site needs an icon shown in browser tabs, bookmarks, and mobile home screens. Place these in `<head>`:

```html
<link rel="icon" type="image/png" href="/favicon.png">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
```

### `<base>` — Setting a Default URL

`<base>` sets the default destination for every relative link and image on the page. Use it at most once, and only inside `<head>`:

```html
<base href="https://example.com/blog/">
```

### `<meta name="robots">` — Search Engine Instructions

Controls whether search engines index and follow links on this page:

```html
<meta name="robots" content="index, follow">
<meta name="robots" content="noindex, nofollow"> <!-- Keep this page out of search results -->
```

### `<iframe>` — Embedding Another Page

Used to embed external content like maps, videos, or payment widgets inside your page:

```html
<iframe 
  src="https://www.youtube.com/embed/dQw4w9WgXcQ" 
  title="Video player"
  width="560" height="315" 
  allowfullscreen
  loading="lazy">
</iframe>
```

> **Security Note:** Only embed iframes from sources you trust. Add a `sandbox` attribute to restrict what an embedded page can do.

### `<canvas>` and Inline `<svg>` — Graphics

`<canvas>` is a blank rectangle that JavaScript draws into pixel-by-pixel (charts, games, image editors). `<svg>` is markup-based, scalable vector graphics that can be styled with CSS and stay sharp at any size:

```html
<!-- Canvas: needs JavaScript to draw anything -->
<canvas id="chart" width="400" height="200"></canvas>

<!-- SVG: describes shapes directly in HTML, no JS required -->
<svg viewBox="0 0 100 100" width="100" height="100">
  <circle cx="50" cy="50" r="40" fill="coral" />
</svg>
```

### `<details>` and `<summary>` — Native Collapsible Content

A built-in accordion/expander that needs zero JavaScript:

```html
<details>
  <summary>Click to see the answer</summary>
  <p>The answer was inside HTML the whole time.</p>
</details>
```

### `<dialog>` — Native Modal/Popup

A built-in, accessible modal box. Opened and closed with a tiny bit of JavaScript (`dialog.showModal()` / `dialog.close()`), but the markup and focus-trapping are handled natively:

```html
<dialog id="confirmModal">
  <p>Are you sure you want to delete this?</p>
  <button onclick="document.getElementById('confirmModal').close()">Cancel</button>
</dialog>
```

### `<datalist>` — Autocomplete Suggestions for Inputs

Pairs with a text input to offer a native suggestion dropdown, while still letting the user type anything:

```html
<label for="browser">Choose a browser:</label>
<input list="browsers" id="browser" name="browser">
<datalist id="browsers">
  <option value="Chrome">
  <option value="Firefox">
  <option value="Safari">
  <option value="Edge">
</datalist>
```

### `<template>` — Reusable, Inert Markup

Content inside `<template>` is parsed but never rendered until JavaScript clones it. This is how most JS frameworks and vanilla-JS component patterns stamp out repeated UI (cards, list rows, table rows) without string-building HTML:

```html
<template id="card-template">
  <div class="card">
    <h3 class="card-title"></h3>
    <p class="card-body"></p>
  </div>
</template>
```

### Custom `data-*` Attributes

Store extra information directly on an element for JavaScript to read later, without inventing new HTML attributes:

```html
<button data-user-id="482" data-role="admin">Ban User</button>
```

```js
// Read it back in JavaScript
button.dataset.userId; // "482"
button.dataset.role;   // "admin"
```

### `<noscript>` — Fallback for Disabled JavaScript

Shown only when the visitor's browser has JavaScript turned off:

```html
<noscript>
  <p>This site works best with JavaScript enabled. Please enable it to continue.</p>
</noscript>
```

### Void Elements — The Full List

These elements never have a closing tag or children. You've already met most of them:

`<area>` `<base>` `<br>` `<col>` `<embed>` `<hr>` `<img>` `<input>` `<link>` `<meta>` `<source>` `<track>` `<wbr>`

---

## Chapter 14 — Mini Project: Build a Tech Blog Page

Let's put everything together. Instead of a CSS-heavy layout, we are going to build a pure, semantic HTML page. This is exactly how you should structure content before touching a single line of CSS.

```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>The Future of Web Development</title>
</head>
<body>

  <!-- Site Header -->
  <header>
    <h2>DevBlog</h2>
    <nav aria-label="Main Navigation">
      <ul>
        <li><a href="/">Home</a></li>
        <li><a href="/articles">Articles</a></li>
        <li><a href="/contact">Contact</a></li>
      </ul>
    </nav>
  </header>

  <hr>

  <!-- Main Content Area -->
  <main>
    <article>
      <header>
        <h1>The Future of Web Development</h1>
        <p>Published on <time datetime="2024-05-12">May 12, 2024</time> by Jane Doe</p>
      </header>
      
      <section>
        <h2>Introduction</h2>
        <p>Web development is changing rapidly. Let's look at the core languages that power the web.</p>
        
        <figure>
          <img src="https://via.placeholder.com/600x300" alt="Abstract code representation">
          <figcaption>Figure 1: The architecture of the web.</figcaption>
        </figure>
      </section>
      
      <section>
        <h2>Core Technologies</h2>
        <!-- Tabular Data -->
        <table border="1">
          <thead>
            <tr>
              <th>Language</th>
              <th>Purpose</th>
              <th>Difficulty</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><strong>HTML</strong></td>
              <td>Structure and Semantics</td>
              <td>Easy</td>
            </tr>
            <tr>
              <td><strong>CSS</strong></td>
              <td>Styling and Layout</td>
              <td>Medium</td>
            </tr>
            <tr>
              <td><strong>JavaScript</strong></td>
              <td>Logic and Interactivity</td>
              <td>Hard</td>
            </tr>
          </tbody>
        </table>
      </section>

      <section>
        <h2>Leave a Comment</h2>
        <!-- Form Integration -->
        <form action="/comment" method="POST">
          <label for="name">Name:</label><br>
          <input type="text" id="name" name="name" required><br><br>
          
          <label for="comment">Comment:</label><br>
          <textarea id="comment" name="comment" rows="4" required></textarea><br><br>
          
          <button type="submit">Post Comment</button>
        </form>
      </section>
    </article>
  </main>

  <hr>

  <!-- Site Footer -->
  <footer>
    <p>&copy; 2024 DevBlog. All rights reserved.</p>
    <address>
      Reach out at <a href="mailto:hello@devblog.com">hello@devblog.com</a>
    </address>
  </footer>

</body>
</html>
```

### What You Just Applied
- ✅ Semantic `<header>`, `<main>`, `<article>`, and `<footer>`
- ✅ Proper heading hierarchy (`<h1>`, `<h2>`)
- ✅ Navigation list with `<nav>` and `<ul>`
- ✅ Tabular data using `<table>`
- ✅ Interactive user input using `<form>`, `<input>`, and `<textarea>`
- ✅ Accessibility improvements using `aria-label`, `<time>`, and `alt` text

---

## Chapter 15 — Working With JSON (Reading Data Like a Dictionary)

HTML gives you the page. But real pages are full of *data* — a list of products, a user profile, a blog post's content — and that data almost always arrives as **JSON**. This chapter shows you how to unpack it and pull out exactly what you need.

### What JSON Actually Is

JSON (JavaScript Object Notation) is just a dictionary: a set of `"key": value` pairs wrapped in `{ }`, or a list of items wrapped in `[ ]`. If you can look something up in a real dictionary by its word, you can look something up in JSON by its key.

```json
{
  "name": "Jane Doe",
  "age": 29,
  "isAdmin": false,
  "skills": ["HTML", "CSS", "JavaScript"],
  "address": {
    "city": "Austin",
    "zip": "78701"
  }
}
```

### Embedding JSON in an HTML Page

You'll often see raw JSON sitting right inside HTML — either as a data island or as the response from a server:

```html
<script id="user-data" type="application/json">
  { "name": "Jane Doe", "age": 29 }
</script>
```

```js
// Pull the text out of the tag, then unpack it into a real object
const raw = document.getElementById("user-data").textContent;
const user = JSON.parse(raw);

console.log(user.name); // "Jane Doe"
```

`JSON.parse()` is the key step — it turns a JSON *string* into a real JavaScript object you can dig into. Its opposite, `JSON.stringify()`, turns an object back into a string (useful for saving data or debugging).

### Getting a Value Out (Two Ways)

Once you have an object, there are two ways to grab a value — both work like a dictionary lookup:

```js
// Dot notation — use when you know the exact key name
user.name;        // "Jane Doe"
user.address.city; // "Austin" (nested — just chain the dots)

// Bracket notation — use when the key is dynamic or has weird characters
user["name"];           // "Jane Doe"
const key = "age";
user[key];               // 29
```

### Unpacking a List of Objects

Most real JSON isn't one dictionary — it's an *array* of them (a list of products, users, comments). Loop through it to get each one:

```js
const products = [
  { "id": 1, "title": "Wireless Mouse", "price": 25 },
  { "id": 2, "title": "Mechanical Keyboard", "price": 80 }
];

products.forEach(product => {
  console.log(`${product.title} — $${product.price}`);
});
```

### Fetching JSON from a Server

In real apps, JSON usually comes from an API call, not a hardcoded variable:

```js
fetch("https://api.example.com/products")
  .then(response => response.json()) // auto-parses the JSON for you
  .then(data => {
    data.forEach(item => console.log(item.title));
  });

// Or with async/await (same thing, easier to read)
async function loadProducts() {
  const response = await fetch("https://api.example.com/products");
  const data = await response.json();
  console.log(data);
}
```

### Inspecting an Object You've Never Seen Before

Sometimes you get JSON and don't know its shape yet. These three methods let you explore it like flipping through a dictionary's pages:

```js
Object.keys(user);    // ["name", "age", "isAdmin", "skills", "address"]
Object.values(user);  // ["Jane Doe", 29, false, [...], {...}]
Object.entries(user); // [["name","Jane Doe"], ["age",29], ...] — key+value pairs together
```

### Safe Access: Avoiding Crashes on Missing Keys

If a key might not exist (common with real-world API data), use optional chaining so your page doesn't break:

```js
user?.address?.zip;      // "78701" — works even if "address" were missing (returns undefined instead of crashing)
user?.company?.name;     // undefined — no error, just nothing
```

### Rendering JSON Data Into HTML

This is the step that ties it all together — taking unpacked JSON and injecting it into the DOM:

```html
<ul id="product-list"></ul>

<script>
  const products = [
    { title: "Wireless Mouse", price: 25 },
    { title: "Mechanical Keyboard", price: 80 }
  ];

  const list = document.getElementById("product-list");
  products.forEach(product => {
    const li = document.createElement("li");
    li.textContent = `${product.title} — $${product.price}`;
    list.appendChild(li);
  });
</script>
```

> **Quick Reference**
> | Task | Method |
> |------|--------|
> | String → Object | `JSON.parse(str)` |
> | Object → String | `JSON.stringify(obj)` |
> | Get one value | `obj.key` or `obj["key"]` |
> | Get nested value | `obj.a.b.c` |
> | Loop a list | `array.forEach(item => ...)` |
> | List all keys | `Object.keys(obj)` |
> | Fetch from a server | `await fetch(url).then(r => r.json())` |
> | Avoid crash on missing key | `obj?.maybe?.missing` |

---

## Chapter 16 — What's Next?

Congratulations. You've just learned what most self-taught developers take months to piece together.

**You now know:**
- ✅ How the browser renders HTML documents
- ✅ Text, lists, links, images, video, and audio
- ✅ Forms and native browser validation
- ✅ Semantic HTML5 (the professional approach)
- ✅ ARIA accessibility basics
- ✅ Performance best practices
- ✅ Open Graph and social share cards
- ✅ Embedded content: iframe, canvas, SVG, template, dialog, datalist
- ✅ Reading and unpacking JSON data like a dictionary
- ✅ How to build a complete, professional HTML structure

**What's Still Missing?**

This page looks... functional. But not beautiful. That's exactly what **CSS** fixes. Every pixel of color, every layout, every animation — all CSS.

Pass the HTML challenges, then move to **CSS Fundamentals** where your pages will go from skeleton to work of art.