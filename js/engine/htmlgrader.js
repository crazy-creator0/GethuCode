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
 *   style                 selector, prop, value  (computed style contains value)
 *   notStyle              selector, prop, value  (computed style is NOT exactly value)
 *   gridCols              selector, min  (the grid has at least min columns at 1024px wide)
 *   rule                  selector (text inside a CSS selector, e.g. 'a:hover'), prop?, value?,
 *                         media? (the rule must sit in an @media whose condition contains it)
 *   source / notSource    value (the raw code contains / does not contain it, case-insensitive)
 */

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
      const got = String(win.getComputedStyle(el).getPropertyValue(ck.prop)).toLowerCase();
      return got.indexOf(v) !== -1 || ck.selector + ' should have ' + ck.prop + ': ' + ck.value + ' (it is ' + (got || 'not set') + ').';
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
      return cols >= (ck.min || 1) || ck.selector + ' should be a grid with at least ' + ck.min + ' columns on a wide screen (found ' + cols + ').';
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
    case 'source':
      return src.toLowerCase().indexOf(v) !== -1 || 'Your code should use ' + ck.value + '.';
    case 'notSource':
      return src.toLowerCase().indexOf(v) === -1 || 'Try it without ' + ck.value + '.';
    default:
      return 'Unknown check ' + ck.type;
  }
}

/** Runs the checks on a page. Resolves to { ok, results, error }, like the other graders. */
export function executeHTML(userCode, testCases, timeoutMs) {
  return new Promise(function (resolve) {
    const frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-same-origin');
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;left:-10000px;top:0;width:1024px;height:768px;border:0;visibility:hidden';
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
        const results = testCases.map(function (tc, i) {
          const msgs = (tc.checks || []).map(function (ck) { return checkOne(doc, win, userCode, ck); }).filter(function (r) { return r !== true; });
          return { index: i, pass: msgs.length === 0, hint: msgs[0] || '', actual: msgs[0] || 'ok', expected: tc.description };
        });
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
