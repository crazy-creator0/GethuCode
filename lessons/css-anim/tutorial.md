# CSS Animations & Effects

> **A static page is a document. An animated page is an experience.** CSS transitions, transforms, and keyframes give your UI life — loading spinners, hovering cards, sliding panels, and micro-interactions that separate amateur from polished.

---

## Chapter 1 — CSS Transitions

Transitions animate property changes smoothly instead of jumping instantly.

```css
.button {
  background: #1a73e8;
  transition: background 0.3s ease;
}
.button:hover {
  background: #1557b0;
}
```

### Transition Properties

| Property | What It Does | Example |
|----------|-------------|---------|
| `transition-property` | Which property to animate | `background` |
| `transition-duration` | How long it takes | `0.3s` or `300ms` |
| `transition-timing-function` | The acceleration curve | `ease`, `linear`, `ease-in-out` |
| `transition-delay` | Wait before starting | `0.1s` |

### Timing Functions Deep Dive

```css
/* Default — slow start, fast middle, slow end */
transition: all 0.3s ease;

/* Constant speed — no acceleration */
transition: all 0.3s linear;

/* Start slow, end fast */
transition: all 0.3s ease-in;

/* Start fast, end slow */
transition: all 0.3s ease-out;

/* Custom curve — total control */
transition: all 0.3s cubic-bezier(0.68, -0.55, 0.27, 1.55);
```

> **Gotcha:** `cubic-bezier(0.68, -0.55, 0.27, 1.55)` creates a bounce effect because the Y value goes below 0 (overshoots). Use this for playful UI, never for critical navigation.

### Animatable Properties

Not every CSS property can be transitioned. Only properties with **intermediate numeric values** work:

| Animatable | Not Animatable |
|-----------|---------------|
| `opacity`, `transform`, `color`, `background` | `display` (no intermediate state) |
| `width`, `height`, `margin`, `padding` | `font-family` (no numeric progression) |
| `border-radius`, `box-shadow`, `filter` | `position` (absolute/relative aren't numeric) |

> **Performance Rule:** Prefer `transform` and `opacity` for animations. They don't trigger layout or paint — only compositing. Animating `width` or `height` forces the browser to recalculate layout on every frame.

**→ Challenge: Sliding Side Panel**

---

## Chapter 2 — CSS Transforms

`transform` modifies an element's shape and position without affecting document flow.

```css
/* 2D Transforms */
transform: translateX(50px);     /* Move right 50px */
transform: translateY(-20px);    /* Move up 20px */
transform: scale(1.5);          /* 150% size */
transform: rotate(45deg);       /* Rotate 45 degrees */
transform: skewX(10deg);        /* Skew horizontally */
```

### Transform Origin

The default transform origin is `center` (50% 50%). Change it:

```css
.card {
  transform-origin: top left;
  transform: scale(0.5);
}
```

### 3D Transforms

```css
.card {
  perspective: 1000px;       /* Parent: creates 3D space */
  transform: rotateY(15deg); /* Child: tilts in 3D */
  transform-style: preserve-3d; /* Keep 3D for children */
  backface-visibility: hidden;  /* Hide when flipped away */
}
```

> **Real-world gotcha:** Without `perspective` on the parent, `rotateY` looks like a flat horizontal squeeze — not 3D at all. The `perspective` value controls how dramatic the depth appears (smaller = more dramatic).

**→ Challenge: Hamburger to X Menu**

---

## Chapter 3 — Keyframe Animations

When you need more than just A → B transitions, use `@keyframes` for multi-step sequences.

```css
@keyframes slideIn {
  from {
    opacity: 0;
    transform: translateX(-100px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
}

.element {
  animation: slideIn 0.5s ease-out forwards;
}
```

### Multi-Step Keyframes

```css
@keyframes bounce {
  0%   { transform: translateY(0); }
  50%  { transform: translateY(-30px); }
  75%  { transform: translateY(-10px); }
  100% { transform: translateY(0); }
}
```

### Animation Properties

| Property | Values | Purpose |
|----------|--------|---------|
| `animation-name` | `slideIn`, `bounce`, etc. | Which keyframes to use |
| `animation-duration` | `0.5s`, `2s` | How long one cycle takes |
| `animation-timing-function` | `ease`, `linear`, `steps()` | Acceleration per cycle |
| `animation-delay` | `0.5s`, `-2s` | Delay before start (negative = start mid-way) |
| `animation-iteration-count` | `1`, `3`, `infinite` | How many times to repeat |
| `animation-direction` | `normal`, `reverse`, `alternate` | Direction each cycle |
| `animation-fill-mode` | `none`, `forwards`, `backwards`, `both` | State before/after animation |
| `animation-play-state` | `running`, `paused` | Control with JS |

### Fill Mode Explained

```css
/* Element stays at the END state after animation completes */
animation: slideIn 0.5s ease-out forwards;

/* Element immediately jumps to the START state before delay */
animation: slideIn 1s ease-out backwards;

/* BOTH: start state immediately, end state persists */
animation: slideIn 1s ease-out both;
```

### Using `steps()` for Sprite Animations

```css
@keyframes walk {
  from { background-position: 0 0; }
  to   { background-position: -512px 0; }
}
.sprite {
  width: 64px;
  height: 64px;
  background: url('walk-sprite.png');
  animation: walk 0.5s steps(8) infinite;
}
```

> `steps(8)` breaks the animation into exactly 8 discrete jumps — one per sprite frame. Without `steps()`, the browser would smoothly interpolate, showing blurry in-between frames instead of crisp sprites.

**→ Challenge: Spinning Loader**

**→ Challenge: Pulsing Glow Button**

**→ Challenge: Typing Text Effect**

---

## Chapter 4 — Animation Performance

### The Composite-Only Rule

The browser's rendering pipeline:
1. **JavaScript** → triggers style changes
2. **Style** → calculates which CSS rules apply
3. **Layout** → calculates geometry (position, size)
4. **Paint** → fills in pixels
5. **Composite** → layers are drawn on screen

**Only `transform` and `opacity` skip steps 3-4.** Everything else triggers layout + paint.

```css
/* BAD — triggers layout on every frame */
.box { left: 100px; transition: left 0.3s; }
.box.active { left: 200px; }

/* GOOD — only compositing */
.box { transform: translateX(100px); transition: transform 0.3s; }
.box.active { transform: translateX(200px); }
```

### `will-change` — The Performance Hint

```css
.element {
  will-change: transform, opacity;
}
```

Tells the browser "this element will animate these properties" so it creates a separate compositor layer in advance. Use sparingly — too many `will-change` elements exhaust GPU memory.

> **Golden Rule:** Only add `will-change` for actively animating elements. Never on everything just in case. That causes the browser to create a layer per element, consuming memory for nothing.

### Forcing GPU Acceleration

```css
.animated {
  transform: translateZ(0);
  /* or */
  will-change: transform;
}
```

`translateZ(0)` is a legacy hack that forces GPU compositing. Modern browsers handle this better with `will-change`.

**→ Challenge: CSS animation performance gotcha**

---

## Chapter 5 — Accessible Animation

Many users experience motion sickness, dizziness, or migraines from animations. Always respect user preferences.

### `prefers-reduced-motion`

```css
/* User wants minimal motion */
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

> **Gotcha:** Setting duration to `0` can still trigger `animationstart` events. Use `0.01ms` as a practical zero that effectively disables the animation visually.

### Essential Motion vs. Decorative Motion

```css
/* Parallax background — purely decorative, safe to disable */
@keyframes slowPan { from { transform: translateY(0); } to { transform: translateY(-200px); } }
.hero-bg { animation: slowPan 30s linear infinite; }

/* Loading spinner — functional, communicates state */
@keyframes spin { to { transform: rotate(360deg); } }
.spinner { animation: spin 1s linear infinite; }
```

For users with reduced motion:
- Keep functional animations (spinners, progress bars) but reduce speed
- Remove decorative animations (parallax, confetti, floating elements)
- Replace sliding/fading transitions with instant reveals

---

## Chapter 6 — Real-World Animation Patterns

### Pattern 1: Hamburger Menu Animation

```css
.hamburger-line {
  transition: transform 0.3s ease, opacity 0.3s ease;
}
.hamburger.active .line1 { transform: translateY(8px) rotate(45deg); }
.hamburger.active .line2 { opacity: 0; }
.hamburger.active .line3 { transform: translateY(-8px) rotate(-45deg); }
```

### Pattern 2: Skeleton Screen

```css
@keyframes shimmer {
  0%   { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
.skeleton {
  background: linear-gradient(90deg, #222 25%, #333 50%, #222 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s ease-in-out infinite;
}
```

### Pattern 3: Staggered Entrance

```css
.item { opacity: 0; transform: translateY(20px); }
.item:nth-child(1) { animation: fadeInUp 0.3s forwards; }
.item:nth-child(2) { animation: fadeInUp 0.3s 0.1s forwards; }
.item:nth-child(3) { animation: fadeInUp 0.3s 0.2s forwards; }

@keyframes fadeInUp {
  to { opacity: 1; transform: translateY(0); }
}
```

**→ Challenge: Fade-In Card Grid**

---

## Chapter 7 — More Real-World Animation Patterns

### Pattern 4: Button Ripple Effect

```css
.ripple-btn {
  position: relative;
  overflow: hidden;
}
.ripple {
  position: absolute;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.6);
  transform: scale(0);
  animation: rippleEffect 0.6s ease-out;
  pointer-events: none;
}
@keyframes rippleEffect {
  to {
    transform: scale(4);
    opacity: 0;
  }
}
```

> **Gotcha:** The ripple's starting position must be set inline via JS (`left`/`top` based on click coordinates), since CSS alone doesn't know where the pointer landed. Only the scale/opacity animation belongs in CSS.

### Pattern 5: Flip Card

```css
.flip-card {
  perspective: 1000px;
}
.flip-card-inner {
  position: relative;
  transform-style: preserve-3d;
  transition: transform 0.6s;
}
.flip-card:hover .flip-card-inner {
  transform: rotateY(180deg);
}
.flip-card-front, .flip-card-back {
  position: absolute;
  backface-visibility: hidden;
}
.flip-card-back {
  transform: rotateY(180deg);
}
```

### Pattern 6: Animated Progress Bar

```css
.progress-track {
  width: 100%;
  height: 8px;
  background: #2a2a2a;
  border-radius: 4px;
  overflow: hidden;
}
.progress-fill {
  height: 100%;
  background: #34c759;
  width: 0%;
  transition: width 0.4s ease-out;
}
```

> **Performance note:** Animating `width` here is acceptable because progress bars update infrequently (on discrete events), not every frame like a scroll-linked animation. For continuous or high-frequency updates, use `transform: scaleX()` with `transform-origin: left` instead.

### Pattern 7: Toast Notification Slide-In

```css
@keyframes toastIn {
  from { opacity: 0; transform: translateY(100%); }
  to   { opacity: 1; transform: translateY(0); }
}
@keyframes toastOut {
  from { opacity: 1; transform: translateY(0); }
  to   { opacity: 0; transform: translateY(100%); }
}
.toast {
  animation: toastIn 0.3s ease-out forwards;
}
.toast.dismissing {
  animation: toastOut 0.3s ease-in forwards;
}
```

### Pattern 8: Morphing Button (Loading State)

```css
.submit-btn {
  border-radius: 6px;
  width: 160px;
  transition: width 0.3s ease, border-radius 0.3s ease;
}
.submit-btn.loading {
  width: 44px;
  border-radius: 50%;
}
.submit-btn .spinner {
  opacity: 0;
  transition: opacity 0.2s ease 0.2s;
}
.submit-btn.loading .spinner {
  opacity: 1;
}
```

> **Gotcha:** The spinner's fade-in delay (`0.2s`) is intentional — it waits for the width/border-radius morph to finish before revealing the spinner, avoiding a squished icon mid-transition.

### Pattern 9: Bouncing Loading Dots

```css
.dot {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: currentColor;
  animation: dotBounce 1.4s ease-in-out infinite both;
}
.dot:nth-child(2) { animation-delay: 0.16s; }
.dot:nth-child(3) { animation-delay: 0.32s; }

@keyframes dotBounce {
  0%, 80%, 100% { transform: scale(0); }
  40% { transform: scale(1); }
}
```

**→ Challenge: Bouncing Ball**

---

## Chapter 8 — Modern CSS Animation Features

### Scroll-Driven Animations

```css
@keyframes fadeInOnScroll {
  from { opacity: 0; transform: translateY(40px); }
  to   { opacity: 1; transform: translateY(0); }
}
.reveal {
  animation: fadeInOnScroll linear both;
  animation-timeline: view();
  animation-range: entry 0% cover 30%;
}
```

> **Gotcha:** `animation-timeline: view()` ties progress to scroll position instead of time, so `animation-duration` is ignored — the browser derives duration from `animation-range` and scroll distance instead.

### Animating Custom Properties with `@property`

```css
@property --gradient-angle {
  syntax: '<angle>';
  inherits: false;
  initial-value: 0deg;
}
.spin-gradient {
  background: conic-gradient(from var(--gradient-angle), #1a73e8, #34c759, #1a73e8);
  animation: spinGradient 3s linear infinite;
}
@keyframes spinGradient {
  to { --gradient-angle: 360deg; }
}
```

> Without `@property`, browsers treat custom properties as opaque strings and can't interpolate between values — the gradient would jump instead of smoothly rotating.

### View Transitions API

```css
::view-transition-old(root),
::view-transition-new(root) {
  animation-duration: 0.4s;
}
.card {
  view-transition-name: product-card;
}
```

> Pairs with `document.startViewTransition(() => updateDOM())` in JS to automatically crossfade/morph between DOM states — useful for SPA page transitions without hand-rolled keyframes.

### Container Queries + Animation

```css
@container (min-width: 400px) {
  .card {
    animation: expandCard 0.3s ease-out;
  }
}
@keyframes expandCard {
  from { transform: scale(0.95); }
  to   { transform: scale(1); }
}
```

---

## Summary

| Concept | Key Takeaway |
|---------|-------------|
| Transitions | Animate property changes A → B with smooth timing |
| Transforms | Modify element shape/position without layout recalc |
| Keyframes | Multi-step animations with % control points |
| Performance | Only `transform` and `opacity` are compositor-only |
| Accessibility | Always provide `prefers-reduced-motion` support |
| Real patterns | Hamburger menus, skeleton screens, staggered entrances, ripples, flip cards, progress bars, toasts, morphing buttons, and loading dots all use these techniques |
| Modern features | Scroll-driven animations, `@property`, and the View Transitions API extend CSS animation beyond fixed-duration keyframes |

## AnimLab — Animation Explorer

Open the Animation Lab to see these concepts in action:
- Bounce: `translateY` with `cubic-bezier` overshoot
- Pulse: scale + opacity combined transition
- Typing: `steps()` for character reveal effect
- Skeleton: shimmer animation with gradient background-position
- Ripple: click-triggered scale + fade from pointer coordinates
- Flip: 3D `rotateY` card flip with `preserve-3d`
- Progress: width/scaleX transition driven by discrete events
- Toast: slide-in/slide-out with enter/exit keyframe pairs
- Morph: width/border-radius shape morph with delayed spinner reveal
- Dots: staggered `scale` bounce loop for loading indicators