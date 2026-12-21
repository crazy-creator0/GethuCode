/**
 * Lesson summary page: Frontend, Backend and Data sections, one folded card per chapter,
 * and a "how they connect" section. Content lives in js/data/lessonSummary.js.
 *
 * Ids (from summaryIds): ls-frontend / ls-backend / ls-data for parts, ls-track-<slug> for tracks,
 * ls-<slug>-ch<key> for chapters, ls-bridge for the connections. Classes all start with ls-.
 */
import { escHtml } from '../utils/dom.js';
import { VIEW } from '../engine/view-state.js';
import { SUMMARY_PARTS, SUMMARY_BRIDGE, findSummaryChapter, summaryIds } from '../data/lessonSummary.js';
import { itemStats } from '../data/roadmap.js';
import { STATE } from '../engine/app-context.js';
import { isUnlocked } from '../engine/core.js';
import { TRACKS } from '../data/constants.js';
import { renderApp } from './layout.js';

// Tracks whose exercise ids carry no chapter number (node, java, php, sql) show progress per track only.
function chapterStats(track, chapter) {
  if (track.chapterProgress === false) return null;
  return itemStats({ track: track.track, chapters: [String(chapter.key)] });
}

function trackStats(track) {
  if (track.chapterProgress === false) return itemStats({ track: track.track });
  let passed = 0, total = 0;
  track.chapters.forEach(function (c) { const s = chapterStats(track, c); passed += s.passed; total += s.total; });
  return { passed: passed, total: total };
}

function openChapter(lesson, idx) {
  VIEW.lessonId = lesson;
  VIEW.chapterIdx = idx;
  VIEW.trackId = null;
  VIEW.challengeId = null;
  VIEW.mobileNavOpen = false;
  renderApp();
  window.scrollTo(0, 0);
}

function openPractice(track) {
  VIEW.trackId = track;
  VIEW.lessonId = null;
  VIEW.challengeId = null;
  VIEW.mobileNavOpen = false;
  renderApp();
  window.scrollTo(0, 0);
}

function statusBadge(s) {
  if (!s) return '';
  if (!s.total) return '<span class="ls-badge ls-badge-none">No graded exercises yet</span>';
  if (s.passed >= s.total) return '<span class="ls-badge ls-badge-done">✓ ' + s.total + ' / ' + s.total + ' done</span>';
  return '<span class="ls-badge">' + s.passed + ' / ' + s.total + ' exercises</span>';
}

function chapterCard(track, c) {
  const s = chapterStats(track, c);
  return '<details class="ls-chapter" id="' + summaryIds.chapter(track, c) + '">' +
    '<summary class="ls-chapter-head"><span class="ls-chapter-num">Ch ' + escHtml(c.key) + '</span>' +
      '<span class="ls-chapter-title">' + escHtml(c.title) + '</span>' + statusBadge(s) + '</summary>' +
    '<div class="ls-chapter-body">' +
      '<p class="ls-note">' + escHtml(c.note) + '</p>' +
      (c.covers.length ? '<p class="ls-label">In this chapter</p>' +
      '<ul class="ls-covers">' + c.covers.map(x => '<li>' + escHtml(x) + '</li>').join('') + '</ul>' : '') +
      '<p class="ls-watch"><b>Watch out:</b> ' + escHtml(c.watch) + '</p>' +
      '<div class="ls-actions">' +
        '<button type="button" class="ls-btn ls-btn-main" data-ls-open="' + escHtml(track.lesson) + '|' + c.idx + '">📖 Open chapter</button>' +
        (s && s.total ? '<button type="button" class="ls-btn" data-ls-practice="' + escHtml(track.track) + '">🏋️ Practice</button>' : '') +
      '</div>' +
    '</div></details>';
}

function lockNames(trackId) {
  const t = TRACKS.find(x => x.id === trackId);
  return ((t && t.deps) || []).map(function (d) { const dt = TRACKS.find(x => x.id === d); return dt ? dt.name : d; }).join(', ');
}

function trackSection(track) {
  const ts = trackStats(track), passed = ts.passed, total = ts.total;
  const pct = total ? Math.round(100 * passed / total) : 0;
  const locked = total > 0 && !isUnlocked(STATE, track.track);
  return '<section class="ls-track" id="' + summaryIds.track(track) + '" data-lesson="' + escHtml(track.lesson) + '">' +
    '<header class="ls-track-head"><h3 class="ls-track-title">' + escHtml(track.title) + '</h3>' +
      '<span class="ls-track-meta">' + track.chapters.length + ' chapters' + (total ? ' · ' + passed + ' / ' + total + ' exercises done' : '') + '</span></header>' +
    '<p class="ls-track-why">' + escHtml(track.why) + '</p>' +
    (track.chapterProgress === false && total ? '<div class="ls-track-actions"><button type="button" class="ls-btn" data-ls-practice="' + escHtml(track.track) + '">🏋️ Practice (' + total + ' exercises)</button>' +
      (locked ? '<span class="ls-lock">🔒 Reading is open. Practice unlocks after: ' + escHtml(lockNames(track.track)) + '.</span>' : '') + '</div>' : '') +
    (total ? '<div class="ls-bar" role="img" aria-label="' + pct + '% of exercises done"><span style="width:' + pct + '%"></span></div>' : '') +
    '<div class="ls-chapters">' + track.chapters.map(c => chapterCard(track, c)).join('') + '</div>' +
  '</section>';
}

function langGroup(part, lang) {
  const tracks = part.tracks.filter(t => t.lang === lang.id);
  return '<div class="ls-lang" id="' + summaryIds.lang(lang) + '" data-lang="' + lang.id + '">' +
    (tracks.length > 1 ? '<header class="ls-lang-head"><h3 class="ls-lang-title">' + escHtml(lang.title) + '</h3><p class="ls-lang-note">' + escHtml(lang.note) + '</p>' +
      '<nav class="ls-track-nav" aria-label="' + escHtml(lang.title) + ' tracks">' + tracks.map(t => '<a href="#' + summaryIds.track(t) + '" class="ls-chip" data-ls-jump="' + summaryIds.track(t) + '">' + escHtml(t.title) + '</a>').join('') + '</nav></header>' : '') +
    tracks.map(trackSection).join('') + '</div>';
}

function partSection(part) {
  // A part with langs (Backend) lists languages in its nav and groups tracks under them.
  const nav = part.langs ?
    part.langs.map(l => '<a href="#' + summaryIds.lang(l) + '" class="ls-chip ls-chip-lang" data-ls-jump="' + summaryIds.lang(l) + '">' + escHtml(l.title) + '</a>').join('') :
    part.tracks.map(t => '<a href="#' + summaryIds.track(t) + '" class="ls-chip" data-ls-jump="' + summaryIds.track(t) + '">' + escHtml(t.title) + '</a>').join('');
  const body = part.langs ? part.langs.map(l => langGroup(part, l)).join('') : part.tracks.map(trackSection).join('');
  return '<section class="ls-part ls-part-' + part.id + '" id="' + summaryIds.part(part) + '" data-part="' + part.id + '">' +
    '<header class="ls-part-head"><h2 class="ls-part-title">' + escHtml(part.title) + '</h2>' +
      '<p class="ls-part-tagline">' + escHtml(part.tagline) + '</p>' +
      '<p class="ls-part-intro">' + escHtml(part.intro) + '</p>' +
      '<nav class="ls-track-nav" aria-label="' + escHtml(part.title) + (part.langs ? ' languages' : ' tracks') + '">' + nav + '</nav>' +
      (part.soon ? '<p class="ls-soon">' + escHtml(part.soon) + '</p>' : '') + '</header>' +
    body +
  '</section>';
}

function bridgeSide(side, label) {
  const hit = findSummaryChapter(side.lesson, side.key);
  if (!hit) return '';
  return '<button type="button" class="ls-bridge-side ls-bridge-' + label.toLowerCase() + '" data-ls-jump="' + summaryIds.chapter(hit.track, hit.chapter) + '">' +
    '<span class="ls-bridge-kind">' + label + '</span>' +
    '<span class="ls-bridge-ch">' + escHtml(hit.track.title) + ' · Ch ' + escHtml(side.key) + ' ' + escHtml(side.label) + '</span></button>';
}

function bridgeSection() {
  return '<section class="ls-part ls-part-bridge" id="ls-bridge" data-part="bridge">' +
    '<header class="ls-part-head"><h2 class="ls-part-title">How frontend and backend connect</h2>' +
      '<p class="ls-part-intro">Each row is one job split across both sides. Click a side to jump to that chapter\'s note.</p></header>' +
    '<div class="ls-bridge-list">' + SUMMARY_BRIDGE.map(function (b) {
      return '<div class="ls-bridge-row"><div class="ls-bridge-text"><b>' + escHtml(b.title) + '</b><span>' + escHtml(b.idea) + '</span></div>' +
        '<div class="ls-bridge-sides">' + bridgeSide(b.frontend, 'Frontend') + bridgeSide(b.backend, 'Backend') + '</div></div>';
    }).join('') + '</div></section>';
}

function jumpTo(root, id) {
  const el = root.querySelector('#' + id);
  if (!el) return;
  if (el.tagName === 'DETAILS') el.open = true;
  el.scrollIntoView({ block: 'start' });
}

export function renderLessonSummary() {
  const div = document.createElement('div');
  div.className = 'ls-page';
  div.innerHTML =
    '<header class="ls-hero"><h1 class="ls-h1">Lesson summary</h1>' +
      '<p class="ls-sub">A short note for every chapter: what it teaches, why it matters, and the one mistake people make most. Use it to revise, or to see what\'s ahead.</p>' +
      '<nav class="ls-part-nav" aria-label="Summary sections">' +
        SUMMARY_PARTS.map(p => '<a href="#' + summaryIds.part(p) + '" class="ls-part-link ls-part-link-' + p.id + '" data-ls-jump="' + summaryIds.part(p) + '">' + escHtml(p.title) + '</a>').join('') +
        '<a href="#ls-bridge" class="ls-part-link ls-part-link-bridge" data-ls-jump="ls-bridge">How they connect</a>' +
      '</nav></header>' +
    SUMMARY_PARTS.map(partSection).join('') + bridgeSection();

  div.addEventListener('click', function (e) {
    const t = e.target.closest('[data-ls-jump],[data-ls-open],[data-ls-practice]');
    if (!t || !div.contains(t)) return;
    e.preventDefault();
    if (t.dataset.lsJump) jumpTo(div, t.dataset.lsJump);
    else if (t.dataset.lsOpen) { const p = t.dataset.lsOpen.split('|'); openChapter(p[0], Number(p[1])); }
    else openPractice(t.dataset.lsPractice);
  });
  return div;
}
