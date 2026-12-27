/**
 * Lab stepper for lesson chapters.
 *
 * A chapter used to be one long page. Here it is split at each "### Lab ..." heading
 * into small steps: an intro card, then one lab at a time, with a row of step pills on
 * top and a big "Next" button at the bottom. The "What you will learn" table becomes a
 * grid of tiles that jump straight to a lab.
 *
 * A step gets its ✓ only when the lab is done (see js/engine/labs.js), never for being opened.
 */
import { chapterKey, makeLab } from '../engine/labs.js';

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
 * "#### Hint 1 — ..." folds the same way, so a learner only sees the hints they ask for.
 */
export function foldDeeper(contentDiv) {
  Array.prototype.slice.call(contentDiv.querySelectorAll(':scope > h4.deep-heading')).forEach(function (h) {
    const box = document.createElement('details');
    box.className = 'go-deeper';
    const sum = document.createElement('summary');
    const ladder = /practice ladder/i.test(h.textContent), hint = /^\W*Hint\b/i.test(h.textContent);
    sum.innerHTML = '<span class="gd-icon">' + (hint ? '💡' : '🔍') + '</span><span class="gd-text"><b>' + h.innerHTML + '</b>' +
      '<small>' + (hint ? 'Try it alone first. Open this when you are stuck.' : ladder ? 'Optional. New problems to solve from an empty editor, easy to hard.'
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

/**
 * The labs of a chapter, read from its content before the stepper moves things around.
 * `find(title)` returns the exercises a challenge link points to (one, or all versions of a task). Exercises inside a
 * "Go deeper" box are extra practice, so the lab does not wait for them.
 */
export function chapterLabs(root, chapter, find) {
  const kids = Array.prototype.slice.call(root.children);
  const isHead = function (n) { return n.classList.contains('section-heading'); };
  if (kids.filter(isHead).length < 2) {
    const all = { key: 'all', title: chapter.title, links: [], extra: [] };
    collect(kids, [all], function () { return false; });
    return [toLab(all)];
  }
  const labs = [];
  collect(kids, labs, isHead);
  return labs.map(toLab);

  function collect(nodes, list, startsLab) {
    let deeper = false;
    nodes.forEach(function (n) {
      if (startsLab(n)) {
        const l = labLabel(n.textContent);
        let key = /^\d/.test(l.pill) ? l.pill : slug(n.textContent);
        while (list.some(function (x) { return x.key === key; })) key += '-2';
        list.push({ key: key, title: l.title, links: [], extra: [] });
        deeper = false;
      } else if (n.tagName === 'HR' || n.classList.contains('chapter-header-card')) deeper = false;
      else if (n.classList.contains('deep-heading')) deeper = true;
      if (!list.length) return;
      const links = Array.prototype.slice.call(n.querySelectorAll('.challenge-link:not(.animlab-link)'));
      if (n.matches('.challenge-link:not(.animlab-link)')) links.push(n);
      links.forEach(function (a) {
        const got = list[list.length - 1][deeper ? 'extra' : 'links'];
        find(a.getAttribute('data-title') || '').forEach(function (c) { if (got.indexOf(c) === -1) got.push(c); });
      });
    });
  }
  function toLab(l) { return makeLab(chapter, l.key, l.title, l.links, l.extra); }
}

function slug(text) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'lab';
}

/**
 * What is left to do in a lab, or that it is done. `onMark(done)` handles the button of labs without exercises.
 * `unit` is 'Day' for a project that is built outside the app.
 */
function labStatusBox(box, lab, st, onMark, unit) {
  const name = unit || 'Lab';
  const n = st.total;
  box.className = 'lab-status' + (st.done ? ' done' : '');
  box.innerHTML = '<span class="ls-text">' + (st.done
    ? '✓ <b>' + name + ' done</b>' + (n && st.solved < n ? ' · ' + (n - st.solved) + (n - st.solved === 1 ? ' exercise' : ' exercises') + ' here to practise' : n ? ' · ' + (n === 1 ? 'exercise solved' : 'all ' + n + ' exercises solved') : '')
    : n ? '<b>' + st.solved + ' of ' + n + (n === 1 ? ' exercise' : ' exercises') + ' solved.</b> ' + (lab.optional ? 'This lab is optional.' : 'Solve ' + (n === 1 ? 'it' : 'all ' + n) + ' to finish this lab.')
      : unit ? 'Does <code>python check.py ' + esc(lab.chapter) + '</code> say PASS on every line?' : 'Read it and tried the code?') + '</span>';
  if (!st.manual) return;
  const b = document.createElement('button');
  b.type = 'button';
  b.className = st.done ? 'lab-undo' : 'lab-mark';
  b.textContent = st.done ? 'Undo' : '✓ Mark ' + name.toLowerCase() + ' as done';
  b.onclick = function () { onMark(!st.done); };
  box.appendChild(b);
}

/**
 * Splits contentDiv into steps, one per lab in `labs` (from chapterLabs). A chapter with fewer
 * than two labs stays one page and only gets the status box.
 * `progress`: { start: labId to open, status(lab), mark(lab, done), open(labId), unit }
 * Returns a function that draws the progress again, for an exercise that was solved inside the lab.
 */
export function buildLabStepper(contentDiv, chapter, labs, progress) {
  const kids = Array.prototype.slice.call(contentDiv.children);
  const heads = kids.filter(function (n) { return n.classList && n.classList.contains('section-heading'); });
  if (!labs.length) return function () {};
  if (heads.length < 2) {
    const box = document.createElement('div');
    const draw = function () {
      labStatusBox(box, labs[0], progress.status(labs[0]), function (done) { progress.mark(labs[0], done); draw(); }, progress.unit);
    };
    draw();
    contentDiv.appendChild(box);
    progress.open(labs[0].id);
    return draw;
  }

  const steps = [{ label: { pill: '👋 Start', title: 'Start here' }, nodes: [] }];
  kids.forEach(function (n) {
    if (n.tagName === 'HR') { n.remove(); return; }
    if (heads.indexOf(n) !== -1) steps.push({ label: labLabel(n.textContent), nodes: [] });
    steps[steps.length - 1].nodes.push(n);
  });
  if (!steps[0].nodes.length) steps.shift();
  // Every step but "Start" is a lab.
  const offset = steps.length - labs.length;
  const labAt = function (i) { return labs[i - offset] || null; };

  const key = chapter && (chapter.slug || chapter.title) || '';
  const startAt = labs.findIndex(function (l) { return l.id === progress.start; });
  let cur = startAt !== -1 ? startAt + offset : Math.min(lastStep.get(key) || 0, steps.length - 1);

  const nav = document.createElement('nav');
  nav.className = 'lab-steps';
  nav.setAttribute('aria-label', 'Steps in this chapter');
  const boxes = [];
  const end = document.createElement('div');
  const panels = steps.map(function (st, i) {
    const panel = document.createElement('section');
    panel.className = 'lab-panel' + (i === 0 && steps[0].label.pill === '👋 Start' ? ' lab-intro' : '');
    st.nodes.forEach(function (n) { panel.appendChild(n); });
    // The chapter title is on another step, so here the lab title is the next level after the lesson's name.
    if (labAt(i) && st.nodes[0].tagName === 'H3') st.nodes[0].setAttribute('aria-level', '2');
    boxes.push(labAt(i) ? panel.appendChild(document.createElement('div')) : null);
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
      foot.appendChild(end);
    }
    panel.appendChild(foot);
    return panel;
  });

  const pills = steps.map(function (st, i) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'lab-pill';
    b.onclick = function () { show(i, true); };
    nav.appendChild(b);
    return b;
  });
  const count = document.createElement('div');
  count.className = 'lab-count';

  /** Redraws everything that depends on which labs are done. */
  function drawProgress() {
    const left = [];
    steps.forEach(function (st, i) {
      const lab = labAt(i);
      const s = lab && progress.status(lab);
      const done = !!(s && s.done);
      if (lab && !done && !lab.optional) left.push(i);
      pills[i].classList.toggle('done', done);
      pills[i].textContent = (done ? '✓ ' : '') + st.label.pill;
      pills[i].title = st.label.title + (done ? ' (done)' : '');
      if (lab) labStatusBox(boxes[i], lab, s, function (d) { progress.mark(lab, d); drawProgress(); });
    });
    end.className = 'lab-done' + (left.length ? ' open' : '');
    end.textContent = left.length ? 'Still open in this chapter: ' : '🎉 Chapter complete. Every lab is done.';
    left.forEach(function (i) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = steps[i].label.pill;
      b.title = steps[i].label.title;
      b.onclick = function () { show(i, true); };
      end.appendChild(b);
    });
  }

  function show(i, scroll) {
    cur = i;
    lastStep.set(key, i);
    progress.open(labAt(i) ? labAt(i).id : chapterKey(chapter) + '/start');
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    pills.forEach(function (b, k) {
      b.classList.toggle('active', k === i);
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
  drawProgress();
  show(cur, false);
  return drawProgress;
}
