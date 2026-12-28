/**
 * Grader for "html-code" exercises: the learner writes a real HTML page (with an optional
 * <style> block) and each test checks the page they built.
 *
 * The page is rendered in a hidden iframe with sandbox="allow-same-origin" and NO
 * allow-scripts, so nothing the learner types can run, but the grader can still read the
 * DOM and the computed styles.
 *
 * A test case looks like:
 *   { description: 'Has a main heading', checks: [ { type: 'exists', selector: 'h1' } ] }
 * Check types:
 *   exists / missing      selector
 *   count                 selector, min, max
 *   text / notText        selector, value  (text contains / does not contain, case-insensitive)
 *   attr                  selector, attr, value? (value contained in the attribute)
 *   style                 selector, prop, value, pseudo?  (computed style contains value; pseudo: '::before')
 *   size                  selector, side width|height, min, max  (the real size on the page in px)
 *   notStyle              selector, prop, value  (computed style is NOT exactly value)
 *   gridCols              selector, min, max?  (number of grid columns at the test width)
 *   centered              selector, axis x|y|both  (centred in its parent, by ANY technique)
 *   fits                  no horizontal page scroll (use with width: 360 for phones)
 *   noOverflow            selector  (content does not spill out sideways)
 *   focusVisible          selector  (shows an outline or box-shadow ring when focused)
 *   sameRow               selector, other  (the two boxes overlap vertically: side by side)
 *   corner                selector, other, corner?, tolerance?  (centre near that corner of other)
 *   contains              selector, other  (other's box is inside selector's box)
 *   touchesBottom         selector  (its bottom edge is at the bottom of the viewport)
 *   sameTop               selector  (every match starts at the same height)
 *   minSize               selector, min  (every match is at least min × min px)
 *   contrast              selector, min?  (WCAG text contrast, default 4.5)
 * Any check can take width: N to run at an N px wide viewport (default 1024).
 *   rule                  selector (text inside a CSS selector, e.g. 'a:hover'), prop?, value?,
 *                         media? (the rule must sit in an @media whose condition contains it)
 *   value                 selector, value  (a form field's current value, exactly)
 *   source / notSource    value (the raw code contains / does not contain it, case-insensitive)
 */
import { guardLoops } from './loopGuard.js';

/** Every style rule on the page, with the @media condition it sits in ('' at the top level). */
function allRules(doc) {
  const out = [];
  const walk = function (list, media) {
    Array.prototype.forEach.call(list || [], function (r) {
      if (r.selectorText) out.push({ sel: r.selectorText.toLowerCase(), style: r.style, media: media });
      else if (r.cssRules) walk(r.cssRules, r.media ? (media + ' ' + r.media.mediaText).toLowerCase() : media);
    });
  };
  Array.prototype.forEach.call(doc.styleSheets, function (sh) { try { walk(sh.cssRules, ''); } catch (e) { /* cross-origin sheet */ } });
  return out;
}

/** sRGB channels of a computed colour string, or null. */
function rgbOf(str) {
  const m = String(str).match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const p = m[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
  return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
}
function luminance(c) {
  const f = function (v) { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}
/** WCAG contrast of an element's text against the first solid background behind it (null if unknown, e.g. images). */
function contrastRatio(win, el) {
  const fg = rgbOf(win.getComputedStyle(el).color);
  let node = el, bg = null;
  while (node && node.nodeType === 1) {
    const cs = win.getComputedStyle(node);
    if (cs.backgroundImage && cs.backgroundImage !== 'none') return null;
    const c = rgbOf(cs.backgroundColor);
    if (c && c.a > 0.99) { bg = c; break; }
    node = node.parentElement;
  }
  if (!fg) return null;
  bg = bg || { r: 255, g: 255, b: 255, a: 1 };
  const l1 = luminance(fg), l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

function checkOne(doc, win, src, ck) {
  const all = ck.selector ? Array.prototype.slice.call(doc.querySelectorAll(ck.selector)) : [];
  const el = all[0];
  const v = String(ck.value == null ? '' : ck.value).toLowerCase();
  switch (ck.type) {
    case 'exists': return all.length > 0 || 'Could not find ' + ck.selector + ' on your page.';
    case 'missing': return all.length === 0 || 'Your page should not have ' + ck.selector + '.';
    case 'count': {
      const n = all.length;
      if (ck.min != null && n < ck.min) return 'Expected at least ' + ck.min + ' × ' + ck.selector + ', found ' + n + '.';
      if (ck.max != null && n > ck.max) return 'Expected at most ' + ck.max + ' × ' + ck.selector + ', found ' + n + '.';
      return true;
    }
    case 'text':
      if (!el) return 'Could not find ' + ck.selector + '.';
      return all.some(function (e) { return (e.textContent || '').toLowerCase().indexOf(v) !== -1; }) || ck.selector + ' should contain "' + ck.value + '".';
    case 'notText':
      return !all.some(function (e) { return (e.textContent || '').toLowerCase().indexOf(v) !== -1; }) || ck.selector + ' should not say "' + ck.value + '".';
    case 'attr': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const ok = all.some(function (e) {
        if (!e.hasAttribute(ck.attr)) return false;
        return !v || String(e.getAttribute(ck.attr)).toLowerCase().indexOf(v) !== -1;
      });
      return ok || ck.selector + ' needs the attribute ' + ck.attr + (v ? '="' + ck.value + '"' : '') + '.';
    }
    case 'style': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const got = String(win.getComputedStyle(el, ck.pseudo).getPropertyValue(ck.prop)).toLowerCase();
      return got.indexOf(v) !== -1 || ck.selector + (ck.pseudo || '') + ' should have ' + ck.prop + ': ' + ck.value + ' (it is ' + (got || 'not set') + ').';
    }
    case 'size': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const px = el.getBoundingClientRect()[ck.side];
      if (px >= ck.min && px <= ck.max) return true;
      const wide = ck.side === 'width';
      return 'With a window of ' + win.innerWidth + 'px, ' + ck.selector + ' is ' + Math.round(px) + 'px ' + (wide ? 'wide' : 'high') + '. That is too ' + (px < ck.min ? (wide ? 'narrow' : 'low') : (wide ? 'wide' : 'high')) + '. Investigate: DevTools → Computed → ' + ck.side + '; which rule sets it, and does padding come on top?';
    }
    case 'notStyle': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const got = String(win.getComputedStyle(el).getPropertyValue(ck.prop)).trim().toLowerCase();
      return got !== v || ck.selector + ' still has the default ' + ck.prop + ' (' + got + '). Change it.';
    }
    case 'gridCols': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const cs = win.getComputedStyle(el);
      const cols = cs.display.indexOf('grid') === -1 ? 0 : String(cs.getPropertyValue('grid-template-columns')).trim().split(/\s+/).filter(Boolean).length;
      if (ck.max && cols > ck.max) return 'At ' + win.innerWidth + 'px wide, ' + ck.selector + ' has ' + cols + ' columns; it should have at most ' + ck.max + '. Investigate: which rule sets the columns at this width?';
      return cols >= (ck.min || 1) || ck.selector + ' should be a grid with at least ' + ck.min + ' columns at ' + win.innerWidth + 'px wide (found ' + cols + ').';
    }
    case 'rule': {
      const want = String(ck.selector || '').toLowerCase();
      const media = String(ck.media || '').toLowerCase();
      const ok = allRules(doc).some(function (r) {
        if (r.sel.indexOf(want) === -1) return false;
        if (media && r.media.indexOf(media) === -1) return false;
        if (!ck.prop) return true;
        // "background" also accepts background-color, the longhand most people type.
        const props = ck.prop === 'background' ? ['background', 'background-color'] : [ck.prop];
        return props.some(function (p) {
          const got = String(r.style.getPropertyValue(p)).toLowerCase();
          return got !== '' && (!v || got.indexOf(v) !== -1);
        });
      });
      return ok || 'Add a CSS rule for ' + ck.selector + (media ? ' inside @media (' + ck.media + ')' : '') + (ck.prop ? ' that sets ' + ck.prop + (v ? ': ' + ck.value : '') : '') + '.';
    }
    case 'focused':
      if (!el) return 'Could not find ' + ck.selector + '.';
      return doc.activeElement === el || ck.selector + ' should have the keyboard focus.';
    case 'value':
      if (!el) return 'Could not find ' + ck.selector + '.';
      return String(el.value).toLowerCase() === v || ck.selector + ' should hold "' + ck.value + '" (it holds "' + el.value + '").';
    case 'match':
      try { return new RegExp(ck.value, 'i').test(src) || (ck.message || 'Your code does not have the required pattern yet.'); } catch (e) { return 'Bad pattern in this exercise.'; }
    case 'source':
      return src.toLowerCase().indexOf(v) !== -1 || 'Your code should use ' + ck.value + '.';
    case 'notSource':
      return src.toLowerCase().indexOf(v) === -1 || 'Try it without ' + ck.value + '.';
    case 'centered': {
      // Behaviour, not technique: flex, grid, margin auto... all pass.
      if (!el) return 'Could not find ' + ck.selector + '.';
      const box = el.parentElement.getBoundingClientRect();
      const pcs = win.getComputedStyle(el.parentElement);
      const px = function (p) { return parseFloat(pcs.getPropertyValue(p)) || 0; };
      const inner = { left: box.left + px('border-left-width') + px('padding-left'), right: box.right - px('border-right-width') - px('padding-right'),
        top: box.top + px('border-top-width') + px('padding-top'), bottom: box.bottom - px('border-bottom-width') - px('padding-bottom') };
      const r = el.getBoundingClientRect();
      const dx = Math.abs((r.left + r.right) / 2 - (inner.left + inner.right) / 2);
      const dy = Math.abs((r.top + r.bottom) / 2 - (inner.top + inner.bottom) / 2);
      const axis = ck.axis || 'x';
      if ((axis === 'x' || axis === 'both') && dx > 2) return ck.selector + ' is ' + Math.round(dx) + 'px off centre left-right. Investigate: in DevTools, hover it and its parent; is the box narrower than its parent? (Any method works: flex, grid or margin: 0 auto.)';
      if ((axis === 'y' || axis === 'both') && dy > 2) return ck.selector + ' is ' + Math.round(dy) + 'px off centre top-bottom. Investigate: is the parent taller than its content? Then centre it with flex or grid.';
      return true;
    }
    case 'fits': {
      const extra = doc.documentElement.scrollWidth - win.innerWidth;
      return extra <= 1 || 'At ' + win.innerWidth + 'px wide (a phone), the page scrolls sideways by ' + extra + 'px. Investigate: DevTools device toolbar at that width; look for fixed widths, wide images or long words.';
    }
    case 'noOverflow': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      return el.scrollWidth <= el.clientWidth + 1 || 'Content spills out of ' + ck.selector + ' (' + (el.scrollWidth - el.clientWidth) + 'px too wide). Investigate: which child is wider than the box? Check min-width and long words.';
    }
    case 'focusVisible': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      el.focus();
      const fcs = win.getComputedStyle(el);
      const ring = (fcs.outlineStyle !== 'none' && parseFloat(fcs.outlineWidth) > 0) || (fcs.boxShadow && fcs.boxShadow !== 'none');
      el.blur();
      return ring || ck.selector + ' shows no focus indicator when reached by keyboard. Investigate: press Tab in the preview; is there a rule that removes the outline?';
    }
    case 'sameRow': {
      const o = doc.querySelector(ck.other);
      if (!el || !o) return 'Could not find ' + (el ? ck.other : ck.selector) + '.';
      const a = el.getBoundingClientRect(), b = o.getBoundingClientRect();
      return (a.top < b.bottom && b.top < a.bottom) || ck.selector + ' and ' + ck.other + ' should sit side by side, but one is below the other. Investigate: is their parent a flex or grid container?';
    }
    case 'corner': {
      const o = doc.querySelector(ck.other);
      if (!el || !o) return 'Could not find ' + (el ? ck.other : ck.selector) + '.';
      const a = el.getBoundingClientRect(), b = o.getBoundingClientRect();
      const cx = (a.left + a.right) / 2, cy = (a.top + a.bottom) / 2;
      const tx = /right/.test(ck.corner || 'top-right') ? b.right : b.left, ty = /bottom/.test(ck.corner || 'top-right') ? b.bottom : b.top;
      const d = Math.max(Math.abs(cx - tx), Math.abs(cy - ty));
      return d <= (ck.tolerance || 40) || ck.selector + ' is not at the ' + (ck.corner || 'top-right') + ' corner of ' + ck.other + ' (' + Math.round(d) + 'px away). Investigate: which box is it positioned against? Look for the nearest ancestor with a position.';
    }
    case 'contains': {
      const o = doc.querySelector(ck.other);
      if (!el || !o) return 'Could not find ' + (el ? ck.other : ck.selector) + '.';
      const a = el.getBoundingClientRect(), b = o.getBoundingClientRect();
      return (b.top >= a.top - 1 && b.bottom <= a.bottom + 1 && b.left >= a.left - 1 && b.right <= a.right + 1) || ck.other + ' sticks out of ' + ck.selector + '. Investigate: hover the parent in DevTools; does its box wrap the child? Floats and absolute children are not counted unless the parent contains them.';
    }
    case 'touchesBottom': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const r = el.getBoundingClientRect();
      return Math.abs(r.bottom - win.innerHeight) <= 2 || ck.selector + ' ends ' + Math.round(win.innerHeight - r.bottom) + 'px above the bottom of the screen. Investigate: is the page at least as tall as the screen, and does something take the free space?';
    }
    case 'sameTop': {
      if (all.length < 2) return 'Need at least two ' + ck.selector + '.';
      const tops = all.map(function (e) { return e.getBoundingClientRect().top; });
      const spread = Math.max.apply(null, tops) - Math.min.apply(null, tops);
      return spread <= 2 || 'The ' + ck.selector + ' elements are not lined up: their tops differ by ' + Math.round(spread) + 'px. Investigate: turn on the grid overlay in DevTools; do the cards share row lines?';
    }
    case 'minSize': {
      if (!all.length) return 'Could not find ' + ck.selector + '.';
      const small = all.find(function (e) { const r = e.getBoundingClientRect(); return r.width < ck.min - 0.5 || r.height < ck.min - 0.5; });
      if (!small) return true;
      const r = small.getBoundingClientRect();
      return 'A ' + ck.selector + ' is only ' + Math.round(r.width) + ' × ' + Math.round(r.height) + 'px; tap targets should be at least ' + ck.min + ' × ' + ck.min + 'px. Investigate: Computed tab → width/height; add padding or min-height.';
    }
    case 'contrast': {
      if (!el) return 'Could not find ' + ck.selector + '.';
      const ratio = contrastRatio(win, el);
      const need = ck.min || 4.5;
      return ratio === null || ratio >= need - 0.01 || ck.selector + ' text has a contrast ratio of ' + ratio.toFixed(2) + ':1; it needs at least ' + need + ':1. Investigate: click the colour in DevTools Styles; the picker shows the ratio and the line where it passes.';
    }
    default:
      return 'Unknown check ' + ck.type;
  }
}

/*
 * Quality checks that run on EVERY html-code page, like a reviewer would. Each problem says
 * what is wrong, why it matters, and which lab explains it, without giving the answer.
 */
const OBSOLETE_TAGS = ['center', 'font', 'marquee', 'big', 'tt', 'strike', 'frame', 'frameset', 'blink'];
const OBSOLETE_ATTRS = [['table', 'border'], ['table', 'cellpadding'], ['table', 'cellspacing'], ['*', 'bgcolor'], ['*', 'align'], ['body', 'background']];

function accessibleName(doc, el) {
  if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby') || el.getAttribute('title')) return true;
  if (el.id && doc.querySelector('label[for="' + el.id.replace(/"/g, '') + '"]')) return true;
  return !!el.closest('label');
}

/** Reviewer checks for the CSS on the page (labs refer to the CSS track). */
function cssIssues(doc, src) {
  const out = [];
  const add = function (what, why, lab) { out.push({ what: what, why: why, lab: 'CSS ' + lab }); };
  const css = Array.prototype.map.call(doc.querySelectorAll('style'), function (st) { return st.textContent; }).join('\n') +
    Array.prototype.map.call(doc.querySelectorAll('[style]'), function (el) { return el.getAttribute('style'); }).join(';');
  if (/!\s*important/i.test(css)) add('The CSS uses !important.', 'It wins every fight, so the next change needs another !important. Fix the selector instead.', 'Lab 2.3');
  const rules = allRules(doc);
  const killsOutline = rules.some(function (r) {
    const o = String(r.style.getPropertyValue('outline-style') || r.style.getPropertyValue('outline')).toLowerCase();
    return /focus|^\*$|(^|[\s,])(a|button|input)($|[\s,:])/.test(r.sel) && /none|^0/.test(o.trim()) && !/focus-visible/.test(r.sel);
  });
  const hasRing = rules.some(function (r) { return /focus/.test(r.sel) && (r.style.getPropertyValue('outline-style') || r.style.getPropertyValue('outline') || r.style.getPropertyValue('box-shadow')) && !/none|^0/.test(String(r.style.getPropertyValue('outline-style') || r.style.getPropertyValue('outline')).trim()); });
  if (killsOutline && !hasRing) add('Focus outlines are removed (outline: none) with no :focus-visible style.', 'Keyboard users can no longer see where they are on the page.', 'Lab 3.3');
  const vp = doc.querySelector('meta[name="viewport"]');
  if (vp && /user-scalable\s*=\s*(no|0)|maximum-scale\s*=\s*1(\.0)?\b/i.test(vp.getAttribute('content') || '')) add('The viewport tag blocks zooming.', 'People with low vision need to pinch-zoom. Remove user-scalable=no and maximum-scale=1.', 'Lab 9.1');
  if (/@keyframes/i.test(css) && !/prefers-reduced-motion/i.test(css)) add('There is an animation but no prefers-reduced-motion query.', 'Motion makes some people dizzy or sick. Turn big animations off for reduced motion.', 'Lab 12.3');
  return out;
}

export function qualityIssues(doc, src) {
  const issues = [];
  const add = function (what, why, lab) { issues.push({ what: what, why: why, lab: lab }); };
  const seen = {};
  Array.prototype.forEach.call(doc.querySelectorAll('[id]'), function (el) {
    if (seen[el.id]) add('The id "' + el.id + '" is used more than once.', 'An id must be unique: links, labels and JavaScript only find the first one.', 'Lab 1.1');
    seen[el.id] = true;
  });
  Array.prototype.forEach.call(doc.querySelectorAll('img:not([alt])'), function (el) {
    add('An <img> (' + (el.getAttribute('src') || 'no src') + ') has no alt attribute.', 'Screen readers announce the file name instead. Describe it, or use alt="" if it is decoration.', 'Lab 3.2');
  });
  Array.prototype.forEach.call(doc.querySelectorAll('input:not([type=hidden]):not([type=submit]):not([type=button]):not([type=reset]):not([type=image]), select, textarea'), function (el) {
    if (!accessibleName(doc, el)) add('A form field (' + (el.id ? '#' + el.id : el.tagName.toLowerCase()) + ') has no label.', 'Without a connected <label>, screen reader users hear "edit text" and don\'t know what to type.', 'Lab 6.1');
  });
  let last = 0;
  Array.prototype.forEach.call(doc.querySelectorAll('h1, h2, h3, h4, h5, h6'), function (h) {
    const n = Number(h.tagName[1]);
    if (last && n > last + 1) add('The heading <' + h.tagName.toLowerCase() + '> "' + h.textContent.trim().slice(0, 30) + '" skips a level (after <h' + last + '>).', 'Headings are the page outline. Skipping levels breaks it for screen readers and Google.', 'Lab 2.1');
    last = n;
  });
  if (doc.querySelectorAll('h1').length > 1) add('There is more than one <h1>.', 'One <h1> per page: it is the page title.', 'Lab 2.1');
  OBSOLETE_TAGS.forEach(function (t) {
    if (doc.querySelector(t)) add('<' + t + '> is obsolete HTML.', 'Old presentational tags are not part of modern HTML. Looks belong in CSS.', 'Lab 1.1');
  });
  OBSOLETE_ATTRS.forEach(function (pair) {
    const el = doc.querySelector(pair[0] + '[' + pair[1] + ']');
    if (el) add('The ' + pair[1] + '="..." attribute on <' + el.tagName.toLowerCase() + '> is obsolete.', 'Presentational attributes were replaced by CSS (for example border: 1px solid).', 'Lab 4.1');
  });
  if (doc.querySelector('a a, a button, button a, button button')) add('An interactive element is nested inside another (a link in a link, or a button in a link).', 'Browsers break this apart and keyboard users can\'t tell which one they are on.', 'Lab 1.2');
  Array.prototype.forEach.call(doc.querySelectorAll('ul, ol'), function (list) {
    const bad = Array.prototype.find.call(list.children, function (c) { return ['LI', 'SCRIPT', 'TEMPLATE'].indexOf(c.tagName) === -1; });
    if (bad) add('A <' + list.tagName.toLowerCase() + '> contains a <' + bad.tagName.toLowerCase() + '> directly.', 'Only <li> can sit directly inside a list. Put the content inside an <li>.', 'Lab 2.3');
  });
  Array.prototype.forEach.call(doc.querySelectorAll('li'), function (li) {
    if (['UL', 'OL', 'MENU'].indexOf(li.parentElement.tagName) === -1) add('An <li> is outside a list.', 'Every <li> must be inside a <ul> or <ol>.', 'Lab 2.3');
  });
  if (/<p>[^]*?<(div|ul|ol|table|h[1-6]|section)[\s>]/i.test(src) && doc.querySelector('p:empty')) add('A block element was put inside a <p>.', 'A paragraph can only hold text-level content. The browser closes the <p> early, so your page is not what you wrote. Compare View Source with Inspect.', 'Lab 1.2');
  if (doc.querySelector('[onclick]:not(button):not(a):not(input)')) add('A <' + doc.querySelector('[onclick]:not(button):not(a):not(input)').tagName.toLowerCase() + '> is used as a button.', 'It can\'t be reached with the keyboard or understood by screen readers. Use <button>.', 'Lab 7.1');
  cssIssues(doc, src).forEach(function (i) { issues.push(i); });
  // Unique problems only.
  const keys = {};
  return issues.filter(function (i) { return keys[i.what] ? false : (keys[i.what] = true); });
}

function qualityResult(doc, src, index, track) {
  const issues = qualityIssues(doc, src).map(function (i) { return track && track !== 'html' && /^Lab/.test(i.lab) ? Object.assign({}, i, { lab: 'HTML ' + i.lab }) : i; });
  const hint = issues.length ? issues.slice(0, 3).map(function (i) { return '✗ ' + i.what + ' Why: ' + i.why + ' (see ' + i.lab + ')'; }).join('\n') : '';
  return { index: index, pass: issues.length === 0, hint: hint, actual: issues.length ? issues.length + ' problem(s)' : 'ok', expected: /<style|style=/i.test(src) ? 'Clean code: valid HTML (ids, alt, labels, headings, nesting) and CSS (no !important, visible focus, zoom allowed, reduced motion)' : 'Clean HTML: unique ids, alt text, labels, heading order, valid nesting, no obsolete tags', quality: true };
}

/** Runs the checks on a page. Resolves to { ok, results, error }, like the other graders. */
export function executeHTML(userCode, testCases, timeoutMs, opts) {
  return new Promise(function (resolve) {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0;visibility:hidden';
    // Reading a size makes the browser lay out the frame now. Without it, 100dvh can still be 0.
    const setWidth = function (w) { frame.style.width = w + 'px'; void frame.offsetWidth; void frame.contentWindow.innerWidth; };
    let done = false;
    const finish = function (out) {
      if (done) return;
      done = true;
      frame.remove();
      resolve(out);
    };
    const timer = setTimeout(function () { finish({ ok: false, results: [], error: 'The page took too long to load.' }); }, timeoutMs || 5000);
    frame.onload = function () {
      if (!frame.contentDocument || frame.contentDocument.URL === 'about:blank') return;
      clearTimeout(timer);
      try {
        const doc = frame.contentDocument;
        const win = frame.contentWindow;
        setWidth(1024);
        const results = testCases.map(function (tc, i) {
          const msgs = (tc.checks || []).map(function (ck) {
            if (ck.not) {
              // Inverted check, e.g. "NOT side by side on a phone"
              const inner = Object.assign({}, ck, { not: false });
              if (ck.width) setWidth(ck.width);
              try { return checkOne(doc, win, userCode, inner) === true ? (ck.message || 'This should not be true at ' + win.innerWidth + 'px.') : true; } finally { setWidth(1024); }
            }
            if (!ck.width) return checkOne(doc, win, userCode, ck);
            setWidth(ck.width);
            try { return checkOne(doc, win, userCode, ck); } finally { setWidth(1024); }
          }).filter(function (r) { return r !== true; });
          return { index: i, pass: msgs.length === 0, hint: msgs[0] || '', actual: msgs[0] || 'ok', expected: tc.description };
        });
        // Every page also gets a reviewer's quality check, unless the exercise opts out.
        if (!opts || opts.quality !== false) results.push(qualityResult(doc, userCode, results.length, opts && opts.track));
        finish({ ok: results.every(function (r) { return r.pass; }), results: results });
      } catch (e) {
        finish({ ok: false, results: [], error: 'Could not check your page: ' + e.message });
      }
    };
    // srcdoc is set before the frame joins the page, so the only load event is the learner's page.
    frame.srcdoc = userCode;
    document.body.appendChild(frame);
  });
}

/*
 * "dom-code" exercises: a fixed page (challenge.html) plus the learner's JavaScript.
 * The frame gets sandbox="allow-scripts" only (no same-origin), so the learner's code
 * cannot reach the app. The checks run INSIDE the frame and post their results back.
 * Besides the checks above, a test can act on the page first, in order:
 *   click     selector              (dispatches a real click)
 *   focus     selector
 *   type      selector, value       (sets the value and fires an input event)
 *   key       selector, value       (presses a key there, e.g. 'Escape'; it bubbles like a real one)
 *   submit    selector              (submits the form, so submit listeners run)
 *   wait      ms
 * Actions are shared across tests: test 2 sees the page as test 1 left it.
 */
function domCheckerMain(testCases) {
  var errors = window.__gcErrors || [];
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function act(ck) {
    var el = ck.selector ? document.querySelector(ck.selector) : null;
    if (ck.type === 'wait') return sleep(ck.ms || 50).then(function () { return true; });
    if (!el) return Promise.resolve('Could not find ' + ck.selector + ' to ' + ck.type + '.');
    if (ck.type === 'click') el.click();
    if (ck.type === 'focus') el.focus();
    if (ck.type === 'type') {
      // Use the native value setter so React's controlled inputs see the change too.
      var proto = el.tagName === 'SELECT' ? HTMLSelectElement.prototype : el.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
      var desc = Object.getOwnPropertyDescriptor(proto, 'value');
      if (desc && desc.set) desc.set.call(el, ck.value); else el.value = ck.value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }
    if (ck.type === 'key') el.dispatchEvent(new KeyboardEvent('keydown', { key: ck.value, bubbles: true, cancelable: true }));
    if (ck.type === 'submit') { if (el.requestSubmit) el.requestSubmit(); else el.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); }
    return sleep(30).then(function () { return true; });
  }
  var results = [];
  var chain = sleep(60);
  testCases.forEach(function (tc, i) {
    chain = chain.then(function () {
      var msgs = [];
      var steps = Promise.resolve();
      (tc.checks || []).forEach(function (ck) {
        steps = steps.then(function () {
          if (['click', 'focus', 'type', 'key', 'submit', 'wait'].indexOf(ck.type) !== -1) return act(ck).then(function (r) { if (r !== true) msgs.push(r); });
          var r = checkOne(document, window, window.__gcSrc || '', ck);
          if (r !== true) msgs.push(r);
        });
      });
      return steps.then(function () {
        if (window.__loopStopped) msgs.unshift('A loop ran too long. Does it ever end?');
        else if (msgs.length && errors.length) msgs.unshift('Your code has an error: ' + errors[0]);
        results.push({ index: i, pass: msgs.length === 0, hint: msgs[0] || '', actual: msgs[0] || 'ok', expected: tc.description });
      });
    });
  });
  chain.then(function () {
    parent.postMessage({ gcDomGrade: true, ok: results.every(function (r) { return r.pass; }), results: results }, '*');
  });
}

function scriptSafe(code) { return String(code).replace(/<\/(script)/gi, '<\\/$1'); }

/** The page with the learner's script, used by the grader and by the live preview. */
export function domPageDoc(html, userCode, extraHead) {
  return '<!DOCTYPE html><html><head><meta charset="utf-8">' +
    '<style>body{font:16px/1.5 system-ui,sans-serif;color:#1d2430;background:#fff;margin:16px}button{font:inherit;margin:4px 6px 4px 0}</style>' +
    '<script>window.__gcErrors=[];addEventListener("error",function(e){__gcErrors.push(e.message)});<\/script>' + (extraHead || '') +
    '</head><body>' + html + '<script>' + scriptSafe(guardLoops(userCode, { limitMs: 1500 })) + '\n<\/script></body></html>';
}

/** Runs a dom-code exercise. Resolves to { ok, results, error }. */
export function executeDOM(html, userCode, testCases, timeoutMs, opts) {
  opts = opts || {};
  return new Promise(function (resolve) {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts allow-forms');
    frame.setAttribute('allow', 'focus-without-user-activation');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0;visibility:hidden';
    let done = false;
    const finish = function (out) {
      if (done) return;
      done = true;
      window.removeEventListener('message', onMsg);
      clearTimeout(timer);
      frame.remove();
      resolve(out);
    };
    const onMsg = function (e) {
      if (e.source !== frame.contentWindow || !e.data || !e.data.gcDomGrade) return;
      finish({ ok: e.data.ok, results: e.data.results });
    };
    window.addEventListener('message', onMsg);
    const timer = setTimeout(function () { finish({ ok: false, results: [], error: 'Your code took too long (an endless loop?).' }); }, timeoutMs || 6000);
    const checker = (opts.head || '') + '<script>window.__gcSrc=' + JSON.stringify(opts.src != null ? opts.src : userCode).replace(/</g, '\\u003c') + ';' +
      allRules.toString() + checkOne.toString() + domCheckerMain.toString() +
      'addEventListener("load",function(){domCheckerMain(' + JSON.stringify(testCases).replace(/</g, '\\u003c') + ')});<\/script>';
    // The checker goes in the head, so it is defined before the learner's code runs.
    frame.srcdoc = domPageDoc(html, userCode, checker);
    document.body.appendChild(frame);
  });
}
