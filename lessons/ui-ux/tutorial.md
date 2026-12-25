# UI/UX Design Principles

> **A technically perfect app that nobody wants to use is just a failed project.** UI/UX is the difference between software people *have to* use and software people *want to* use. This track covers typography, color theory, accessibility, and design systems.

---

## Chapter 1 — Typography

Typography is 95% of web design. Text is the primary interface users interact with.

### Type Scale

A defined scale creates visual rhythm:

```css
:root {
  --text-xs: 0.75rem;    /* 12px */
  --text-sm: 0.875rem;   /* 14px */
  --text-base: 1rem;     /* 16px */
  --text-lg: 1.125rem;   /* 18px */
  --text-xl: 1.25rem;    /* 20px */
  --text-2xl: 1.5rem;    /* 24px */
  --text-3xl: 1.875rem;  /* 30px */
  --text-4xl: 2.25rem;   /* 36px */
}
```

> **Golden Ratio Scale:** Each step is ~1.25× the previous (major third). Common alternatives: 1.333× (perfect fourth) for more dramatic hierarchy.

**→ Challenge: Sizes That Belong Together**

### Line Height

```css
body {
  font-size: 16px;
  line-height: 1.6;       /* Body text: 1.5-1.8 */
}
h1 {
  line-height: 1.2;       /* Headings: 1.1-1.3 */
}
```

### Measure (Line Length)

The optimal line length for readability is **45-75 characters**.

```css
article {
  max-width: 65ch;        /* 'ch' = width of '0' character */
}
```

> **Gotcha:** `ch` is based on the font's zero character width, which varies per font. 65ch is an approximation. Test with your actual font.

**→ Challenge: Paragraph measure gotcha**

### Font Pairing

- **Serif + Sans-Serif** — Traditional, high contrast (e.g., Merriweather + Inter)
- **Two sans-serif** — Modern, subtle contrast (e.g., Inter + Roboto)
- Never use more than 2 font families on one page

---

## Chapter 2 — Color Theory

### The 60-30-10 Rule

| Role | Usage | Example |
|------|-------|---------|
| 60% — Neutral | Backgrounds, large areas | `#1a1a2e` (dark) |
| 30% — Primary | UI elements, buttons, links | `#e94560` (accent) |
| 10% — Accent | Highlights, CTAs, badges | `#0f3460` (contrast) |

### Color Contrast and WCAG

```
WCAG AA (minimum):
  Normal text:   4.5:1
  Large text:    3:1     (18px+ bold or 24px+ regular)
  UI components: 3:1

WCAG AAA (enhanced):
  Normal text:   7:1
  Large text:    4.5:1
```

### Checking Contrast

```css
/* Example: dark theme button */
.button {
  background: #2563eb;  /* Blue 600 */
  color: #ffffff;        /* Ratio with #2563eb = 10.1:1 ✓ */
}

/* FAIL: Light gray text on light background */
.muted-text {
  color: #9ca3af;       /* Gray 400 */
  background: #ffffff;  /* Ratio = 3.2:1 — FAILS AA for normal text */
}
```

**→ Challenge: Calculate the Contrast**

**→ Challenge: Color contrast ratio FAIL**

### Accessible Color Palettes

- Never rely on color alone to convey information (add icons, text, or patterns)
- Test all palettes with a color blindness simulator (CVD: Protanopia, Deuteranopia, Tritanopia)
- Provide both light and dark theme variants
- Use `oklch()` or `hsl()` over `hex` for systematic color generation

```css
:root {
  --primary-h: 217;           /* Hue — same throughout */
  --primary-s: 91%;           /* Saturation */
  --primary-l-base: 54%;      /* Base lightness */
  --primary-l-hover: 47%;     /* Darker for hover */
  --primary-l-active: 40%;    /* Darkest for active */
}
```

Colour never carries a message alone. Add a word or a sign, and the colour only makes it quicker to find.

**→ Challenge: Spot: Only Red and Green**

---

## Chapter 3 — Accessibility Heuristics

Accessibility is not a feature — it's a property of good design.

### The POUR Principles

| Principle | Meaning | Example |
|-----------|---------|---------|
| **P**erceivable | Users must perceive content exists | Alt text, captions, transcripts |
| **O**perable | Users must be able to use the UI | Keyboard nav, focus indicators |
| **U**nderstandable | Content and UI must make sense | Clear labels, consistent patterns |
| **R**obust | Works across assistive technologies | Semantic HTML, ARIA where needed |

### Keyboard Design Patterns

Every interactive element must be reachable and operable by keyboard:

```js local
// Correct: button with keyboard handler
<button onKeyDown={handleEnter}>Click me</button>

// Wrong: div pretending to be a button
<div onClick={handleClick}>I'm not focusable!</div>
```

> **Rule:** If a component uses `onClick`, it needs `role`, `tabindex`, and `onKeyDown` handlers (Space/Enter).

**→ Challenge: Missing keyboard accessibility**

### Focus Indicators

```css
/* Custom focus ring — accessible and on-brand */
:focus-visible {
  outline: 2px solid var(--primary-color);
  outline-offset: 2px;
  border-radius: 4px;
}

/* NEVER do this */
:focus { outline: none; }  /* Removes focus indicator entirely */
```

### ARIA When and When Not

**Use ARIA when semantic HTML isn't enough:**
- Dynamic content updates → `aria-live="polite"`
- Custom widgets → `role="tablist"`, `aria-selected`
- Loading states → `aria-busy="true"`
- Error summaries → `role="alert"`

**Don't use ARIA when semantic HTML works:**
- `<button>` over `<div role="button">`
- `<nav>` over `<div role="navigation">`
- `<h1>` over `<div role="heading" aria-level="1">`

> **First Rule of ARIA:** If you can use a semantic HTML element, do that instead. ARIA adds complexity and is only correct if every attribute is managed perfectly.

**→ Challenge: Dynamic content announcement gotcha**

### Errors in Forms

A good error message says what is wrong **and** what to do, stands next to the field, and stays there until it is repaired. Connect it with `aria-describedby`, so that a screen reader reads it together with the field. Keep what the person has typed.

**→ Challenge: An Error Message That Everybody Gets**

---

## Chapter 4 — Design Systems

A design system is a single source of truth for your product's UI.

### Design Tokens

Atomic values that define the visual foundation:

```css
:root {
  /* Spacing scale (4px grid) */
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 24px;
  --space-6: 32px;
  --space-8: 48px;
  --space-10: 64px;

  /* Border radius */
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --radius-full: 9999px;

  /* Shadows */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.1);
  --shadow-md: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.15);
}
```

### Component Library Structure

```
components/
├── Button/
│   ├── Button.tsx
│   ├── Button.css
│   └── Button.test.tsx
├── Card/
│   ├── Card.tsx
│   ├── Card.css
│   └── Card.test.tsx
└── Modal/
    ├── Modal.tsx
    ├── Modal.css
    └── Modal.test.tsx
```

### Dark Mode as a Token Swap

```css
:root {
  --bg-primary: #ffffff;
  --text-primary: #111827;
  --border-color: #e5e7eb;
}
[data-theme="dark"] {
  --bg-primary: #0f172a;
  --text-primary: #f1f5f9;
  --border-color: #334155;
}
```

**→ Challenge: Broken design token swap**

---

## Chapter 5 — Layout & Spacing

### The 8px Grid

```
Apply spacing in multiples of 8px (or 4px for fine adjustments):
  margin: 8px, 16px, 24px, 32px, 64px...
  padding: 8px, 12px (exception for dense UI), 16px, 24px...
  gap: 8px, 16px, 24px...
```

> **Why 8px?** Most screen heights are divisible by 8 (1080, 1440, 2160). 8px scales evenly across common resolutions and feels consistently spaced to the eye.

### White Space as a Design Tool

```css
/* Crowded — hard to scan */
.compact { padding: 4px; gap: 4px; }

/* Comfortable — easy to read */
.comfortable { padding: 16px; gap: 12px; }

/* Luxurious — feels premium */
.luxury { padding: 24px; gap: 24px; }
```

---

## Chapter 6 — Human Interface Guidelines

### Fitts's Law

The time to acquire a target is a function of its **size** and **distance**. Make important targets large and close.

```css
/* Mobile: CTA button spans full width — easy to tap */
.cta-mobile {
  width: 100%;
  min-height: 48px;  /* Minimum touch target: 44×44px */
}
```

### Hick's Law

The time to make a decision increases with the number of choices. Limit options per screen.

- Navigation: 3-6 items max
- Cards per row: 2-4
- Form fields per step: 3-6

**→ Challenge: Eleven Buttons**

### Jakob's Law

Users spend most of their time on OTHER websites. Be consistent with web conventions.

- Logo top-left = home link
- Cart icon = shopping
- Hamburger = menu
- Skip this convention at your peril

---

## Summary

| Principle | Key Takeaway |
|-----------|-------------|
| Typography | Use a defined type scale, optimal line length (45-75ch), and max 2 font families |
| Color | 60-30-10 rule, WCAG AA minimum 4.5:1 contrast, never color-only indicators |
| Accessibility | POUR principles, keyboard nav for all interactive elements, ARIA as last resort |
| Design systems | Single source of truth via design tokens, component isolation, dark mode as token swap |
| Layout | 8px grid, intentional white space (comfortable > compact), minimum 44×44px touch targets |
| Human guidelines | Fitts's Law (large targets), Hick's Law (fewer choices), Jakob's Law (web conventions) |
