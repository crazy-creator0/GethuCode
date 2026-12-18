/**
 * CSS playgrounds: interactive visual experiments embedded in lessons with a
 * ```playground <kind>``` fence. Each kind has controls, a live preview (sandboxed, no
 * scripts) and an explanation line computed here, so learners see WHY, not just WHAT.
 * Kinds: box, flex, grid, cascade, stacking, responsive, animation.
 */

function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

const range = (key, label, min, max, value, unit, step) => ({ key, label, type: 'range', min, max, value, unit: unit === undefined ? 'px' : unit, step: step || 1 });
const select = (key, label, options, value) => ({ key, label, type: 'select', options, value: value || options[0] });
const check = (key, label, value) => ({ key, label, type: 'check', value: !!value });

/** Specificity of a simple selector as [ids, classes, tags]. Good enough for the playground's list. */
export function specificity(sel) {
  const s = String(sel).replace(/:where\([^)]*\)/g, '');
  const isArgs = [];
  const base = s.replace(/:(is|not|has)\(([^)]*)\)/g, function (m, fn, args) { isArgs.push(args); return ''; });
  const ids = (base.match(/#[\w-]+/g) || []).length;
  const classes = (base.match(/\.[\w-]+|\[[^\]]+\]|:(?!:)[\w-]+/g) || []).length;
  const tags = (base.replace(/#[\w-]+|\.[\w-]+|\[[^\]]+\]|::?[\w-]+/g, ' ').match(/(^|[\s>+~])[a-z][\w-]*/gi) || []).length + (base.match(/::[\w-]+/g) || []).length;
  let out = [ids, classes, tags];
  isArgs.forEach(function (args) {
    const best = args.split(',').map(specificity).sort(cmpSpec).pop();
    out = [out[0] + best[0], out[1] + best[1], out[2] + best[2]];
  });
  return out;
}
function cmpSpec(a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; }

const KINDS = {
  box: {
    title: 'Box model playground',
    controls: [range('w', 'width', 80, 300, 200), range('p', 'padding', 0, 40, 20), range('b', 'border', 0, 20, 4), range('m', 'margin', 0, 40, 16), select('bs', 'box-sizing', ['content-box', 'border-box'])],
    render(s) {
      const css = '.box {\n  width: ' + s.w + 'px;\n  padding: ' + s.p + 'px;\n  border: ' + s.b + 'px solid saddlebrown;\n  margin: ' + s.m + 'px;\n  box-sizing: ' + s.bs + ';\n}';
      const outer = s.bs === 'border-box' ? s.w : s.w + 2 * s.p + 2 * s.b;
      const content = s.bs === 'border-box' ? Math.max(0, s.w - 2 * s.p - 2 * s.b) : s.w;
      return {
        css: css + '\nbody{margin:0;background:repeating-linear-gradient(90deg,#f4f4f4 0 9px,#e8e8e8 9px 10px)}.box{background:cornsilk;font:13px system-ui;outline:1px dashed #b55 ;outline-offset:' + s.m + 'px}',
        html: '<div class="box">content ' + content + 'px</div>',
        info: 'Content: <b>' + content + 'px</b> · Visible box (content + padding + border): <b>' + outer + 'px</b> · Space taken with margins: <b>' + (outer + 2 * s.m) + 'px</b>' + (s.bs === 'content-box' ? ' · With content-box, padding and border are ADDED to width.' : ' · With border-box, padding and border fit INSIDE width.')
      };
    }
  },
  flex: {
    title: 'Flexbox playground',
    controls: [range('W', 'container width', 200, 600, 500), select('dir', 'flex-direction', ['row', 'column']), select('wrap', 'flex-wrap', ['nowrap', 'wrap']), select('jc', 'justify-content', ['flex-start', 'center', 'flex-end', 'space-between', 'space-evenly']), select('ai', 'align-items', ['stretch', 'flex-start', 'center', 'flex-end']), range('basis', 'flex-basis (each)', 40, 250, 100), range('g1', 'flex-grow: A', 0, 4, 1, ''), range('g2', 'flex-grow: B', 0, 4, 2, ''), range('g3', 'flex-grow: C', 0, 4, 0, '')],
    render(s) {
      const css = '.row {\n  display: flex;\n  width: ' + s.W + 'px;\n  flex-direction: ' + s.dir + ';\n  flex-wrap: ' + s.wrap + ';\n  justify-content: ' + s.jc + ';\n  align-items: ' + s.ai + ';\n}\n.row > div { flex-basis: ' + s.basis + 'px; flex-shrink: 1; }\n.a { flex-grow: ' + s.g1 + '; } .b { flex-grow: ' + s.g2 + '; } .c { flex-grow: ' + s.g3 + '; }';
      let info = '';
      if (s.dir === 'row') {
        const free = s.W - 3 * s.basis;
        const g = [s.g1, s.g2, s.g3].map(Number); const gs = g[0] + g[1] + g[2];
        if (free >= 0) {
          const w = g.map(function (x) { return s.basis + (gs ? free * x / gs : 0); });
          info = 'Free space: ' + s.W + ' − 3 × ' + s.basis + ' = <b>' + free + 'px</b>. ' + (gs ? 'Shared ' + g.join(' : ') + ' → A ' + Math.round(w[0]) + 'px, B ' + Math.round(w[1]) + 'px, C ' + Math.round(w[2]) + 'px.' : 'All grow values are 0, so the space stays empty and justify-content places the items.');
        } else {
          info = 'Not enough room: items need ' + (3 * s.basis) + 'px but there are ' + s.W + 'px. ' + (s.wrap === 'wrap' ? 'They wrap to new lines.' : 'They shrink (weighted by flex-shrink × basis), down to their content size.');
        }
      } else {
        info = 'Column: the main axis is now vertical, so justify-content moves items up and down, align-items moves them left and right.';
      }
      return {
        css: css + '\nbody{margin:8px;font:13px system-ui}.row{background:#eee;min-height:150px;gap:0;outline:1px solid #ccc}.row>div{color:#fff;padding:8px 0;text-align:center;min-width:0}.a{background:peru}.b{background:saddlebrown}.c{background:darkgreen}',
        html: '<div class="row"><div class="a">A</div><div class="b">B</div><div class="c">C</div></div>',
        info: info
      };
    }
  },
  grid: {
    title: 'Grid playground',
    controls: [range('W', 'container width', 200, 700, 520), select('fit', 'repeat mode', ['auto-fit', 'auto-fill']), range('min', 'minmax min', 60, 220, 120), range('gap', 'gap', 0, 30, 10), range('n', 'items', 1, 10, 4, ''), range('span', 'item 1 spans', 1, 3, 1, '')],
    render(s) {
      const cols = Math.max(1, Math.floor((s.W + s.gap) / (s.min + s.gap)));
      const css = '.grid {\n  display: grid;\n  width: ' + s.W + 'px;\n  grid-template-columns: repeat(' + s.fit + ', minmax(' + s.min + 'px, 1fr));\n  gap: ' + s.gap + 'px;\n}\n.grid > :first-child { grid-column: span ' + s.span + '; }';
      let items = '';
      for (let i = 1; i <= s.n; i++) items += '<div>' + i + '</div>';
      const used = Math.min(cols, s.n);
      return {
        css: css + '\nbody{margin:8px;font:13px system-ui}.grid{background:#f3f3f3;outline:1px solid #ccc}.grid>div{background:honeydew;border:1px solid #9c9;padding:10px;text-align:center}.grid>:first-child{background:gold}',
        html: '<div class="grid">' + items + '</div>',
        info: 'Columns that fit: (' + s.W + ' + ' + s.gap + ') ÷ (' + s.min + ' + ' + s.gap + ') → <b>' + cols + '</b>. ' + (s.n < cols ? (s.fit === 'auto-fit' ? 'auto-fit collapses the ' + (cols - used) + ' empty column(s), so the ' + s.n + ' items stretch.' : 'auto-fill keeps ' + (cols - used) + ' empty column(s), so items stay narrow.') : 'Items flow into new rows (the implicit grid).')
      };
    }
  },
  cascade: {
    title: 'Cascade and specificity playground',
    controls: [select('s1', 'Rule 1 selector', ['p', '.price', 'li .price', '#today p', ':where(#today) p', ':is(#today, .menu) p', 'p.price.sale']), select('s2', 'Rule 2 selector', ['.price', 'p', '#today .price', 'p.price', ':where(.price)'], '.price'), check('i1', 'Rule 1 !important'), check('i2', 'Rule 2 !important'), check('inl', 'inline style="color: purple"'), select('order', 'which is written later', ['Rule 2', 'Rule 1'])],
    render(s) {
      const sp1 = specificity(s.s1), sp2 = specificity(s.s2);
      const r1 = s.s1 + ' { color: crimson' + (s.i1 ? ' !important' : '') + '; }';
      const r2 = s.s2 + ' { color: darkgreen' + (s.i2 ? ' !important' : '') + '; }';
      const css = s.order === 'Rule 2' ? r1 + '\n' + r2 : r2 + '\n' + r1;
      let winner, why;
      if (s.i1 !== s.i2) { winner = s.i1 ? 1 : 2; why = 'only Rule ' + winner + ' is !important, so it wins before specificity is even checked'; }
      else if (s.inl && !s.i1) { winner = 0; why = 'the inline style beats normal selector rules'; }
      else {
        const c = cmpSpec(sp1, sp2);
        if (c !== 0) { winner = c > 0 ? 1 : 2; why = '(' + (c > 0 ? sp1 : sp2).join(',') + ') beats (' + (c > 0 ? sp2 : sp1).join(',') + '), compared column by column'; }
        else { winner = s.order === 'Rule 2' ? 2 : 1; why = 'equal specificity (' + sp1.join(',') + '), so the one written later wins'; }
      }
      return {
        css: css + '\nbody{font:18px system-ui;margin:12px}',
        html: '<div id="today"><ul class="menu" style="list-style:none;padding:0"><li><p class="price sale"' + (s.inl ? ' style="color: purple"' : '') + '>Ginger tea ₹10</p></li></ul></div>',
        info: 'Rule 1 <code>' + esc(s.s1) + '</code> = (' + sp1.join(',') + ') · Rule 2 <code>' + esc(s.s2) + '</code> = (' + sp2.join(',') + '). Winner: <b>' + (winner === 0 ? 'inline style (purple)' : 'Rule ' + winner + (winner === 1 ? ' (crimson)' : ' (green)')) + '</b>, because ' + why + '.'
      };
    }
  },
  stacking: {
    title: 'Stacking context playground',
    controls: [select('pz', 'parent z-index', ['auto', '1', '3']), check('op', 'parent opacity: 0.95'), check('tf', 'parent transform'), range('cz', 'child z-index', 0, 9999, 9999, ''), range('hz', 'header z-index', 0, 10, 2, '')],
    render(s) {
      const parentCtx = s.pz !== 'auto' || s.op || s.tf;
      const css = '.parent {\n  position: relative;\n  z-index: ' + s.pz + ';' + (s.op ? '\n  opacity: 0.95;' : '') + (s.tf ? '\n  transform: translateZ(0);' : '') + '\n}\n.child  { position: absolute; z-index: ' + s.cz + '; }\n.header { position: absolute; z-index: ' + s.hz + '; }';
      const parentLevel = s.pz === 'auto' ? 0 : Number(s.pz);
      const childWins = parentCtx ? parentLevel > s.hz : s.cz > s.hz;
      return {
        css: css + '\nbody{margin:0;font:13px system-ui}.wrap{position:relative;height:150px}.child{top:16px;left:16px;width:170px;height:80px;background:darkgreen;color:#fff;padding:8px}.header{top:46px;left:110px;width:190px;height:80px;background:saddlebrown;color:#fff;padding:8px}',
        html: '<div class="wrap"><div class="parent"><div class="child">child z ' + s.cz + '</div></div><div class="header">header z ' + s.hz + '</div></div>',
        info: parentCtx
          ? 'The parent creates a <b>stacking context</b> (' + [s.pz !== 'auto' ? 'z-index ' + s.pz : '', s.op ? 'opacity' : '', s.tf ? 'transform' : ''].filter(Boolean).join(', ') + '). The child\'s ' + s.cz + ' only counts inside it; the header is compared with the parent (' + parentLevel + ' vs ' + s.hz + '): <b>' + (childWins ? 'child on top' : 'header on top') + '</b>.'
          : 'No stacking context on the parent, so the child (' + s.cz + ') and header (' + s.hz + ') compete directly: <b>' + (childWins ? 'child on top' : 'header on top') + '</b>.'
      };
    }
  },
  responsive: {
    title: 'Responsive playground',
    controls: [range('W', 'preview width', 280, 1000, 360), check('fixed', 'add a .promo with width: 500px'), check('cq', 'card uses a container query')],
    render(s) {
      const css = '.board { display: grid; grid-template-columns: 1fr; gap: 8px; }\n@media (min-width: 600px) { .board { grid-template-columns: repeat(2, 1fr); } }\n@media (min-width: 900px) { .board { grid-template-columns: repeat(3, 1fr); } }' +
        (s.cq ? '\n.slot { container-type: inline-size; }\n@container (min-width: 260px) { .card { display: flex; gap: 8px; } }' : '') + (s.fixed ? '\n.promo { width: 500px; }' : '');
      const active = ['(default) 1 column'];
      if (s.W >= 600) active.push('@media (min-width: 600px)');
      if (s.W >= 900) active.push('@media (min-width: 900px)');
      const cols = s.W >= 900 ? 3 : s.W >= 600 ? 2 : 1;
      const slotW = Math.floor((s.W - 16 - 8 * (cols - 1)) / cols);
      if (s.cq) active.push(slotW >= 260 ? '@container (min-width: 260px) ✓ (card is ' + slotW + 'px)' : '@container not active (card is ' + slotW + 'px)');
      const over = s.fixed && s.W < 516;
      let cards = '';
      for (let i = 1; i <= 3; i++) cards += '<div class="slot"><div class="card"><div class="pic"></div><div>Item ' + i + '</div></div></div>';
      return {
        width: s.W,
        css: css + '\nbody{margin:8px;font:13px system-ui}.card{background:cornsilk;padding:8px;border-radius:8px}.pic{background:peru;min-width:60px;height:40px;border-radius:6px}.promo{background:gold;padding:6px;margin-top:8px}',
        html: '<div class="board">' + cards + '</div>' + (s.fixed ? '<div class="promo">Promo: width 500px</div>' : ''),
        info: 'Active: ' + active.map(esc).join(' · ') + (over ? ' · <b style="color:#b00">⚠ Overflow: the page scrolls sideways by ' + (516 - s.W) + 'px</b>' : '')
      };
    }
  },
  animation: {
    title: 'Animation playground',
    controls: [select('kf', 'keyframes', ['spin', 'pulse', 'slide']), range('dur', 'duration', 0.2, 4, 1.5, 's', 0.1), range('delay', 'delay', 0, 2, 0, 's', 0.1), select('ease', 'easing', ['ease', 'linear', 'ease-in', 'ease-out', 'ease-in-out', 'steps(4)']), select('origin', 'transform-origin', ['center', 'top left', 'bottom right', '50% 100%']), select('dir', 'direction', ['normal', 'alternate', 'reverse']), check('rm', 'simulate prefers-reduced-motion: reduce')],
    render(s) {
      const kfs = { spin: '@keyframes spin { to { transform: rotate(360deg); } }', pulse: '@keyframes pulse { 50% { transform: scale(1.3); } }', slide: '@keyframes slide { to { transform: translateX(160px); } }' };
      const css = kfs[s.kf] + '\n.box {\n  transform-origin: ' + s.origin + ';\n  animation: ' + s.kf + ' ' + s.dur + 's ' + s.ease + ' ' + s.delay + 's infinite ' + s.dir + ';\n}' + (s.rm ? '\n/* reduced motion */\n.box { animation: none; }' : '');
      return {
        css: css + '\nbody{margin:30px 40px;font:13px system-ui}.box{width:70px;height:70px;background:peru;border-radius:8px;color:#fff;display:grid;place-items:center}',
        html: '<div class="box">tea</div>',
        info: s.rm ? 'Reduced motion is on: the animation is switched off. Real sites do this inside @media (prefers-reduced-motion: reduce).' : 'transform-origin is the pivot point: try spin with "top left". ' + (s.ease.indexOf('steps') === 0 ? 'steps() jumps instead of sliding.' : '') + ' Animating transform usually avoids layout; check in DevTools → Performance.'
      };
    }
  }
};

function build(el, kind) {
  const def = KINDS[kind];
  if (!def) { el.textContent = 'Unknown playground: ' + kind; return; }
  const state = {};
  def.controls.forEach(function (c) { state[c.key] = c.value; });
  el.innerHTML = '<div class="pg-head">🧪 ' + esc(def.title) + '</div><div class="pg-body"><div class="pg-controls"></div><div class="pg-stage"><iframe class="pg-frame" sandbox="" title="' + esc(def.title) + ' preview"></iframe></div></div><pre class="pg-code"></pre><p class="pg-info" aria-live="polite"></p>';
  const ctl = el.querySelector('.pg-controls');
  const frame = el.querySelector('.pg-frame');
  const update = function () {
    const out = def.render(state);
    frame.srcdoc = '<!DOCTYPE html><style>' + out.css + '</style>' + out.html;
    frame.style.width = out.width ? out.width + 'px' : '100%';
    el.querySelector('.pg-code').textContent = out.css.split('\nbody{')[0];
    el.querySelector('.pg-info').innerHTML = out.info;
  };
  def.controls.forEach(function (c) {
    const id = 'pg_' + Math.random().toString(36).slice(2, 8);
    const row = document.createElement('label');
    row.className = 'pg-row';
    row.htmlFor = id;
    if (c.type === 'range') {
      row.innerHTML = '<span>' + esc(c.label) + ' <output>' + c.value + c.unit + '</output></span><input id="' + id + '" type="range" min="' + c.min + '" max="' + c.max + '" step="' + c.step + '" value="' + c.value + '">';
      const input = row.querySelector('input');
      input.oninput = function () { state[c.key] = Number(input.value); row.querySelector('output').textContent = input.value + c.unit; update(); };
    } else if (c.type === 'select') {
      row.innerHTML = '<span>' + esc(c.label) + '</span><select id="' + id + '">' + c.options.map(function (o) { return '<option' + (o === c.value ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select>';
      const sel = row.querySelector('select');
      sel.onchange = function () { state[c.key] = sel.value; update(); };
    } else {
      row.classList.add('pg-check');
      row.innerHTML = '<input id="' + id + '" type="checkbox"' + (c.value ? ' checked' : '') + '><span>' + esc(c.label) + '</span>';
      const cb = row.querySelector('input');
      cb.onchange = function () { state[c.key] = cb.checked; update(); };
    }
    ctl.appendChild(row);
  });
  update();
}

/** Turn every .css-pg placeholder inside root into a live playground. */
export function mountPlaygrounds(root) {
  Array.prototype.forEach.call((root || document).querySelectorAll('.css-pg:not(.is-ready)'), function (el) {
    el.classList.add('is-ready');
    build(el, el.getAttribute('data-kind'));
  });
}

export const PLAYGROUND_KINDS = Object.keys(KINDS);
