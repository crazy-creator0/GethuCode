/**
 * Lab stepper for lesson chapters.
 *
 * A chapter used to be one long page. Here it is split at each "### Lab ..." heading
 * into small steps: an intro card, then one lab at a time, with a row of step pills on
 * top and a big "Next" button at the bottom. The "What you will learn" table becomes a
 * grid of tiles that jump straight to a lab.
 */

const lastStep = new Map(); // chapter slug -> step index, so returning to a chapter resumes

function esc(s) {
  return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
}

/** Short pill label and full title for a lab heading. */
export function labLabel(text) {
  const t = String(text || '').replace(/\s+/g, ' ').trim();
  let m = /^Lab\s+([0-9]+[A-Z]?(?:\.[0-9A-Z]+)?)\s*[—–-]\s*(.*)$/i.exec(t);
  if (m) return { pill: m[1], title: m[2] || t };
  m = /^(Synthesis Project|Final Project|Project)\s*[—–-]\s*(.*)$/i.exec(t);
  if (m) return { pill: /final/i.test(m[1]) ? '🏁 Final' : '🛠 Project', title: m[2] };
  if (/^Spot the Bug/i.test(t)) return { pill: '🐞 Bug', title: 'Spot the Bug' };
  m = /^Capstone\s*[—–-]\s*(.*)$/i.exec(t);
  if (m) return { pill: '🏗 Capstone', title: m[1] };
  if (/^Animlab/i.test(t)) return { pill: '⚗️ Lab', title: t.replace(/^Animlab:?\s*/i, '') };
  return { pill: t.length > 14 ? t.slice(0, 12) + '…' : t, title: t };
}

/** Turns the "What you will learn" table (with a Lab column) into tiles. Returns the grid or null. */
function learnTiles(table, jump) {
  const head = Array.prototype.map.call(table.querySelectorAll('thead th, tr:first-child th'), function (th) { return th.textContent.trim().toLowerCase(); });
  const labCol = head.indexOf('lab');
  if (labCol === -1 || head.length < 3) return null;
  const grid = document.createElement('div');
  grid.className = 'learn-tiles';
  table.querySelectorAll('tbody tr').forEach(function (tr, i) {
    const cells = tr.querySelectorAll('td');
    if (cells.length < 3) return;
    const tile = document.createElement('button');
    tile.type = 'button';
    tile.className = 'learn-tile';
    tile.innerHTML = '<span class="lt-num">' + esc(cells[labCol].textContent.trim()) + '</span>' +
      '<span class="lt-life">' + cells[0].innerHTML + '</span>' +
      '<span class="lt-py">' + cells[1].innerHTML + '</span>';
    tile.onclick = function () { jump(cells[labCol].textContent.trim(), i); };
    grid.appendChild(tile);
  });
  return grid.children.length ? grid : null;
}

/**
 * "#### Go deeper ..." starts an optional deep dive at the end of a lab. Everything from that
 * heading to the next lab heading (or a --- line) folds into one closed <details> box, so
 * beginners keep the short path and curious learners open the full reference.
 */
export function foldDeeper(contentDiv) {
  Array.prototype.slice.call(contentDiv.querySelectorAll(':scope > h4.deep-heading')).forEach(function (h) {
    const box = document.createElement('details');
    box.className = 'go-deeper';
    const sum = document.createElement('summary');
    const ladder = /practice ladder/i.test(h.textContent);
    sum.innerHTML = '<span class="gd-icon">🔍</span><span class="gd-text"><b>' + h.innerHTML + '</b>' +
      '<small>' + (ladder ? 'Optional. New problems to solve from an empty editor, easy to hard.'
        : 'Optional. Every method, edge cases, speed, how it works inside, and extra practice.') + '</small></span><span class="gd-arrow">▾</span>';
    box.appendChild(sum);
    const body = document.createElement('div');
    body.className = 'gd-body';
    box.appendChild(body);
    let n = h.nextElementSibling;
    while (n && n.tagName !== 'HR' && !(n.classList && (n.classList.contains('section-heading') || n.classList.contains('deep-heading') || n.classList.contains('chapter-header-card')))) {
      const next = n.nextElementSibling;
      body.appendChild(n);
      n = next;
    }
    h.replaceWith(box);
  });
}

/** Splits contentDiv into steps. Does nothing for chapters with fewer than two labs. */
export function buildLabStepper(contentDiv, chapter) {
  const kids = Array.prototype.slice.call(contentDiv.children);
  const heads = kids.filter(function (n) { return n.classList && n.classList.contains('section-heading'); });
  if (heads.length < 2) return;

  const steps = [{ label: { pill: '👋 Start', title: 'Start here' }, nodes: [] }];
  kids.forEach(function (n) {
    if (n.tagName === 'HR') { n.remove(); return; }
    if (heads.indexOf(n) !== -1) steps.push({ label: labLabel(n.textContent), nodes: [] });
    steps[steps.length - 1].nodes.push(n);
  });
  if (!steps[0].nodes.length) steps.shift();

  const key = chapter && (chapter.slug || chapter.title) || '';
  let cur = Math.min(lastStep.get(key) || 0, steps.length - 1);
  const seen = new Set([cur]);

  const nav = document.createElement('nav');
  nav.className = 'lab-steps';
  nav.setAttribute('aria-label', 'Steps in this chapter');
  const panels = steps.map(function (st, i) {
    const panel = document.createElement('section');
    panel.className = 'lab-panel' + (i === 0 && steps[0].label.pill === '👋 Start' ? ' lab-intro' : '');
    st.nodes.forEach(function (n) { panel.appendChild(n); });
    const foot = document.createElement('div');
    foot.className = 'lab-foot';
    if (i > 0) {
      const back = document.createElement('button');
      back.type = 'button';
      back.className = 'lab-back';
      back.textContent = '← Back';
      back.onclick = function () { show(i - 1, true); };
      foot.appendChild(back);
    }
    if (i < steps.length - 1) {
      const next = document.createElement('button');
      next.type = 'button';
      next.className = 'lab-next';
      const nl = steps[i + 1].label;
      next.innerHTML = '<span class="ln-small">' + (i === 0 ? 'Start with' : 'Next') + '</span><span class="ln-title">' + esc(nl.pill) + ' · ' + esc(nl.title) + ' →</span>';
      next.onclick = function () { show(i + 1, true); };
      foot.appendChild(next);
    } else {
      const done = document.createElement('div');
      done.className = 'lab-done';
      done.textContent = '🎉 You reached the end of this chapter.';
      foot.appendChild(done);
    }
    panel.appendChild(foot);
    return panel;
  });

  const pills = steps.map(function (st, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lab-pill';
    b.textContent = st.label.pill;
    b.title = st.label.title;
    b.onclick = function () { show(i, true); };
    nav.appendChild(b);
    return b;
  });
  const count = document.createElement('div');
  count.className = 'lab-count';

  function show(i, scroll) {
    cur = i;
    seen.add(i);
    lastStep.set(key, i);
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    pills.forEach(function (b, k) {
      b.classList.toggle('active', k === i);
      b.classList.toggle('seen', seen.has(k) && k !== i);
      b.setAttribute('aria-current', k === i ? 'step' : 'false');
    });
    count.innerHTML = '<b>Step ' + (i + 1) + ' of ' + steps.length + '</b> · ' + esc(steps[i].label.title);
    // The pill bar sticks just under the lesson header, whatever its height.
    const hud = document.querySelector('.lesson-hud');
    const hudH = hud ? hud.offsetHeight : 0;
    nav.style.top = hudH + 'px';
    contentDiv.style.scrollMarginTop = (hudH + 8) + 'px';
    if (scroll) {
      contentDiv.scrollIntoView({ behavior: 'smooth', block: 'start' });
      nav.scrollLeft = Math.max(0, pills[i].offsetLeft - nav.clientWidth / 2 + pills[i].offsetWidth / 2);
    }
  }

  // The learn table becomes tiles that jump to their lab.
  const firstTable = panels[0] && panels[0].querySelector('table');
  if (firstTable) {
    const tiles = learnTiles(firstTable, function (num) {
      const k = steps.findIndex(function (st) { return st.label.pill === num; });
      show(k !== -1 ? k : steps.findIndex(function (st) { return /Project|Final/.test(st.label.pill); }), true);
    });
    if (tiles) {
      const wrapTable = firstTable.closest('.reader-table-wrap, .table-wrap') || firstTable;
      wrapTable.replaceWith(tiles);
    }
  }

  contentDiv.innerHTML = '';
  contentDiv.classList.add('has-lab-steps');
  contentDiv.appendChild(nav);
  contentDiv.appendChild(count);
  panels.forEach(function (p) { contentDiv.appendChild(p); });
  show(cur, false);
}
