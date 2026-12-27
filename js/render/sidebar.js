import { currentGoal, goalStats, stageStates } from '../data/roadmap.js';
import { trackIdOf } from '../data/challengeLoader.js';
import { TRACKS, BRANCH_LABELS, PYTHON_SUB_TRACKS, ADVANCED_COMMON_TRACKS } from '../data/constants.js';
import { escHtml } from '../utils/dom.js';
import { BYPASS } from '../engine/bypass.js';
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { saveSoon, saveNow } from '../engine/autosave.js';
import {
  overallStats, trackStats, isTrackComplete,
  getBookmarkedChallenges, getEarnedAchievements,
  trackChallenges, languageStats, checkTierUnlocks
} from '../engine/core.js';
import { labCounts } from '../engine/labs.js';
import { LESSONS } from '../data/lessons.js';
import { renderApp, langMeta } from './layout.js';

let SCROLL_POSITIONS = {};

/** "3/56 labs" once the lesson was opened, else "read". */
function readLabel(lessonId) {
  const n = labCounts(STATE, lessonId);
  return n ? n.done + '/' + n.total + ' labs' : 'read';
}

function renderBypassBar() {
  if (!BYPASS) return null;
  const bar = document.createElement('div');
  bar.className = 'bypass-bar';
  bar.innerHTML = '<span style="color:#ff0;font-weight:700;font-size:11px;margin-right:12px;">⏏ BYPASS</span>' +
    '<button class="bypass-btn" id="bypassFoundationBtn" aria-label="Complete all foundation challenges">🔰 Foundation</button>' +
    '<button class="bypass-btn" id="bypassAdvancedBtn" aria-label="Complete all advanced challenges">🚀 Advanced</button>' +
    '<button class="bypass-btn" id="bypassAllBtn" aria-label="Complete all challenges">✔ Complete All</button>' +
    '<button class="bypass-btn" id="bypassUnlockBtn" aria-label="Unlock all tiers">🔓 Unlock All Tiers</button>' +
    '<button class="bypass-btn" id="bypassToggleBtn" aria-label="' + (BYPASS ? 'Disable' : 'Enable') + ' bypass mode">' + (BYPASS ? '🛑 Disable' : '✅ Enable') + '</button>' +
    '<button class="bypass-btn" id="bypassResetBtn" style="margin-left:8px;background:#a00;color:#fff;" aria-label="Reset all progress">🔄 Reset Progress</button>';
  return bar;
}

function renderSidebar() {
  const sb = document.createElement('div');
  sb.className = 'sidebar' + (VIEW.mobileNavOpen ? ' open' : '');
  sb.id = 'sidebarNav';
  sb.setAttribute('role', 'navigation');
  sb.setAttribute('aria-label', 'Track navigation');

  // Summary
  const summary = document.createElement('div');
  summary.className = 'sidebar-summary';
  summary.setAttribute('aria-live', 'polite');
  summary.setAttribute('aria-label', 'Progress summary');
  const rmGoal = currentGoal();
  const main = rmGoal ? goalStats(rmGoal) : overallStats(STATE);
  const yourLang = langMeta(STATE.langPref);
  const langStat = languageStats(STATE, STATE.langPref || 'js');
  // A new learner sees the next step, not a big number that starts at 0.
  summary.innerHTML = !main.passed && !langStat.passed ? '<div class="sidebar-summary-label">📊 Progress</div><p class="sidebar-new">Your progress appears here after your first exercise.</p>' :
    '<div class="sidebar-summary-label">📊 Progress</div>' +
    '<div class="ring-row"><div class="ring-label">' + (rmGoal ? 'Your roadmap' : 'All exercises') + '</div><div class="ring-frac">' + main.passed + '/' + main.total + '</div></div>' +
    '<div class="track-bar" style="margin-top:6px;"><div class="track-bar-fill" style="width:' + main.pct + '%; background:var(--accent);"></div></div>' +
    (rmGoal && !langStat.passed ? '' : '<div class="ring-row" style="margin-top:10px;"><div class="ring-label" style="display:flex;align-items:center;gap:6px;"><span class="lang-dot" style="background:' + yourLang.color + ';width:7px;height:7px;"></span>' + escHtml(yourLang.label) + ' track</div><div class="ring-frac">' + langStat.passed + '/' + (langStat.total || '—') + '</div></div>');
  sb.appendChild(summary);

  // My roadmap: the chosen goal's stages, in order, right under the progress summary.
  const rmBox = document.createElement('div');
  rmBox.className = 'sidebar-roadmap';
  let rmHtml = '<button type="button" class="sb-rm-open">🗺 ' + (rmGoal ? 'My roadmap · ' + escHtml(rmGoal.name) + (rmGoal.lang ? ' (' + escHtml(rmGoal.lang) + ')' : '') : 'Pick your roadmap') + ' →</button>';
  if (rmGoal) {
    const rmStates = stageStates(rmGoal);
    rmHtml += '<ol class="sb-rm-stages">' + rmGoal.stages.map(function (st, i) {
      const s = rmStates[i];
      const icon = s.state === 'done' ? '✓' : s.state === 'now' ? '📍' : String(i + 1);
      const first = st.items.findIndex(function (it) { return !it.optional; });
      return '<li><button type="button" class="sb-rm-stage ' + s.state + '"' + (first !== -1 ? ' data-rm="' + i + ':' + first + '"' : ' disabled') + '>' +
        '<span class="sb-rm-icon">' + icon + '</span><span class="sb-rm-name">' + escHtml(st.title) + '</span>' +
        (s.total ? '<span class="sb-rm-count">' + s.passed + '/' + s.total + '</span>' : '') + '</button></li>';
    }).join('') + '</ol>';
  }
  rmBox.innerHTML = rmHtml;
  rmBox.querySelector('.sb-rm-open').onclick = function () {
    Object.assign(VIEW, { trackId: null, lessonId: null, chapterIdx: null, challengeId: null, showingPlayground: false, mobileNavOpen: false });
    renderApp();
  };
  rmBox.querySelectorAll('[data-rm]').forEach(function (el) {
    el.onclick = function () {
      const p = el.dataset.rm.split(':').map(Number);
      const it = rmGoal.stages[p[0]].items[p[1]];
      Object.assign(VIEW, { lessonId: it.lesson, chapterIdx: typeof it.chapterIdx === 'number' ? it.chapterIdx : null, trackId: null, challengeId: null, mobileNavOpen: false });
      renderApp();
    };
  });
  sb.appendChild(rmBox);

  // Achievements mini
  const earned = getEarnedAchievements(STATE);
  if (earned.length > 0) {
    const achWrap = document.createElement('div');
    achWrap.style.cssText = 'padding:8px 10px; margin:0 2px 4px; background:var(--surface); border-radius:var(--radius); display:flex; flex-wrap:wrap; gap:4px;';
    earned.forEach(function (a) {
      const el = document.createElement('span');
      el.className = 'achieve-badge earned';
      el.innerHTML = '<span class="icon">' + a.icon + '</span>' + a.name;
      el.title = a.desc;
      achWrap.appendChild(el);
    });
    sb.appendChild(achWrap);
  }

  // Notebook section
  const noteSection = document.createElement('div');
  noteSection.className = 'sidebar-section';
  noteSection.innerHTML = '<div class="sidebar-section-title" id="noteToggle" role="button" tabindex="0" aria-expanded="true" aria-controls="noteContent"><span class="arrow" id="noteArrow">▼</span> 📓 Notes <span class="section-count">scratchpad</span></div>';
  const noteContent = document.createElement('div');
  noteContent.className = 'section-content';
  noteContent.id = 'noteContent';
  noteContent.innerHTML =
    '<div class="notebook-wrap">' +
    '<div class="note-label"><span>Quick notes / code snippets</span><span class="note-saved" id="noteSaved">saved</span></div>' +
    '<textarea id="notebookTextarea" placeholder="Paste code, write thoughts, draft solutions..."></textarea>' +
    '</div>';
  noteSection.appendChild(noteContent);
  sb.appendChild(noteSection);

  // Bookmarks section
  const bmSection = document.createElement('div');
  bmSection.className = 'sidebar-section';
  const bmCount = (STATE.bookmarks || []).length;
  bmSection.innerHTML = '<div class="sidebar-section-title" id="bmToggle" role="button" tabindex="0" aria-expanded="true" aria-controls="bmContent"><span class="arrow" id="bmArrow">▼</span> ⭐ Bookmarks <span class="section-count">' + bmCount + '</span></div>';
  const bmContent = document.createElement('div');
  bmContent.className = 'section-content';
  bmContent.id = 'bmContent';
  const bmChs = getBookmarkedChallenges(STATE);
  if (bmChs.length === 0) {
    bmContent.innerHTML = '<div style="padding:8px 12px;font-size:11px;color:var(--text-dim);">Star a challenge to save it here</div>';
  } else {
    bmChs.forEach(function (c) {
      const row = document.createElement('div');
      row.className = 'tree-track';
      row.innerHTML = '<div class="track-name-wrap"><span class="track-name">⭐ ' + escHtml(c.title) + '</span></div><span class="track-count">' + escHtml((TRACKS.find(t => t.id === trackIdOf(c)) || {}).name || c.track) + '</span>';
      (function (cid) {
        row.onclick = function () {
          VIEW.trackId = trackIdOf(c);
          VIEW.challengeId = cid;
          VIEW.lessonId = null;
          VIEW.mobileNavOpen = false;
          renderApp();
        };
      })(c.id);
      bmContent.appendChild(row);
    });
  }
  bmSection.appendChild(bmContent);
  sb.appendChild(bmSection);

  // Branch blocks (foundation → advanced)
  ['foundation', 'advanced'].forEach(function (branchId) {
    let branchTracks = TRACKS.filter(function (t) { return t.branch === branchId; });
    if (branchTracks.length === 0) return;

    // Advanced branch: show language track + Python group + universal tracks
    if (branchId === 'advanced') {
      const langId = STATE.langPref || 'js';
      const langTrack = langId === 'js' ? 'node' : langId;
      const langTrackObj = TRACKS.find(function (t) { return t.id === langTrack; });
      const subsumed = (langTrackObj && langTrackObj.subsumes) || [];

      // Determine which tracks to show: selected language + python group header + common tracks
      branchTracks = branchTracks.filter(function (t) {
        // Show the selected language track (but not Python sub-tracks directly at top level)
        if (t.parent === 'python') return false;
        // Show python group header
        if (t.id === 'python') return langTrack === 'python' || langId === 'python';
        // Show language track
        if (t.id === langTrack) return true;
        // Show universal tracks that aren't subsumed
        if (ADVANCED_COMMON_TRACKS.indexOf(t.id) !== -1 && subsumed.indexOf(t.id) === -1) return true;
        return false;
      });

      // Sort: language track first, then python group, then common tracks
      branchTracks.sort(function (a, b) {
        const aIsLang = a.id === langTrack;
        const bIsLang = b.id === langTrack;
        if (aIsLang && !bIsLang) return -1;
        if (bIsLang && !aIsLang) return 1;
        if (a.id === 'python' && b.id !== 'python') return -1;
        if (b.id === 'python' && a.id !== 'python') return 1;
        return ADVANCED_COMMON_TRACKS.indexOf(a.id) - ADVANCED_COMMON_TRACKS.indexOf(b.id);
      });
    }

    var hasLangPref = !!STATE.langPref;
    var collapsed = branchId === 'foundation' && hasLangPref;
    const branchLabel = BRANCH_LABELS[branchId] || branchId;
    const heading = document.createElement('div');
    heading.className = 'sidebar-section-title';
    heading.setAttribute('role', 'button');
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    heading.setAttribute('aria-controls', 'branchContent_' + branchId);
    heading.innerHTML = '<span class="arrow' + (collapsed ? ' collapsed' : '') + '" id="branchArrow_' + branchId + '">▼</span> ' + branchLabel + ' <span class="section-count">' + branchTracks.length + '</span>';
    sb.appendChild(heading);

    const section = document.createElement('div');
    section.className = 'section-content' + (collapsed ? ' collapsed' : '');
    section.id = 'branchContent_' + branchId;

    branchTracks.forEach(function (track) {
      const st = trackStats(STATE, track.id);
      const row = document.createElement('div');
      row.className = 'tree-track' + (VIEW.trackId === track.id ? ' active' : '');
      row.innerHTML =
        '<div class="track-name-wrap"><span class="track-name">' + escHtml(track.name) + '</span><div class="track-bar"><div class="track-bar-fill" style="width:' + st.pct + '%"></div></div></div>' +
        '<span class="track-count">' + (track.isGroup ? 'Tracks' : st.total ? st.passed + '/' + st.total : 'Lesson') + '</span>';

      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');

      (function (tid, r) {
        function openTrack() { VIEW.trackId = tid; VIEW.challengeId = null; VIEW.lessonId = null; VIEW.chapterIdx = null; VIEW.mobileNavOpen = false; renderApp(); }
        r.onclick = openTrack;
        r.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openTrack(); } };
      })(track.id, row);

      section.appendChild(row);

      // ── Python group: render sub-tracks as nested accordion ──
      if (track.id === 'python' && track.isGroup) {
        const pyGroupKey = '_py_group_open';
        var pyOpen = STATE[pyGroupKey] !== false; // default open
        var pyGroupWrap = document.createElement('div');
        pyGroupWrap.className = 'py-group-wrap' + (pyOpen ? '' : ' collapsed');
        pyGroupWrap.id = 'py_group_wrap';

        // Get Python sub-tracks
        PYTHON_SUB_TRACKS.concat('python-reasoning').forEach(function (subId) {
          var subTrack = TRACKS.find(function (t) { return t.id === subId; });
          var subSt = subTrack ? trackStats(STATE, subId) : { total: 0 };
          if (subSt.total) {
            var subRow = document.createElement('div');
            subRow.className = 'tree-track py-sub-track' + (VIEW.trackId === subId ? ' active' : '');
            subRow.innerHTML =
              '<div class="track-name-wrap"><span class="track-name py-sub-name">' + escHtml(subTrack.name.replace('Python: ', '')) + '</span>' +
              '<div class="track-bar"><div class="track-bar-fill" style="width:' + subSt.pct + '%"></div></div></div>' +
              '<span class="track-count">' + subSt.passed + '/' + subSt.total + '</span>';
            subRow.setAttribute('role', 'button');
            subRow.setAttribute('tabindex', '0');
            (function (sid, sr) {
              function openSub() { VIEW.trackId = sid; VIEW.challengeId = null; VIEW.lessonId = null; VIEW.chapterIdx = null; VIEW.mobileNavOpen = false; renderApp(); }
              sr.onclick = openSub;
              sr.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSub(); } };
            })(subId, subRow);
            pyGroupWrap.appendChild(subRow);
          }

          // Lesson read row for this sub-track
          var subLesson = LESSONS.find(function (l) { return l.id === subId; });
          if (subLesson) {
            var subLRow = document.createElement('div');
            subLRow.className = 'tree-track lesson-row py-sub-lesson' + (VIEW.lessonId === subId ? ' active' : '');
            subLRow.innerHTML = '<div class="track-name-wrap"><span class="track-name lesson-name">' + escHtml(subLesson.desc) + '</span></div><span class="track-count read-label">' + readLabel(subId) + '</span>';
            subLRow.setAttribute('role', 'button');
            subLRow.setAttribute('tabindex', '0');
            (function (sl) {
              function openSubLesson() { VIEW.lessonId = sl.id; VIEW.chapterIdx = null; VIEW.trackId = null; VIEW.challengeId = null; VIEW.mobileNavOpen = false; renderApp(); }
              subLRow.onclick = openSubLesson;
              subLRow.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openSubLesson(); } };
            })(subLesson);
            pyGroupWrap.appendChild(subLRow);
            // Chapter sub-items placeholder
            var subChBox = document.createElement('div');
            subChBox.className = 'sidebar-chapters';
            subChBox.id = 'chapters_' + subId;
            subChBox.setAttribute('aria-live', 'polite');
            if (VIEW.lessonId === subId) subChBox.classList.add('visible');
            pyGroupWrap.appendChild(subChBox);
          }
        });

        section.appendChild(pyGroupWrap);

        // Toggle open/collapse on click of parent Python row
        setTimeout(function () {
          var pyRow = row;
          if (pyRow) {
            pyRow.onclick = function (e) {
              var wrap = document.getElementById('py_group_wrap');
              if (wrap) {
                wrap.classList.toggle('collapsed');
                STATE[pyGroupKey] = !wrap.classList.contains('collapsed');
              }
            };
            pyRow.onkeydown = function (e) {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                pyRow.onclick(e);
              }
            };
          }
        }, 0);
        return; // skip the normal lesson row below for the group parent
      }
      // ── End Python group ──

      // Lesson read row for this track
      const lesson = LESSONS.find(function (l) { return l.id === track.id; });
      if (lesson) {
        const lRow = document.createElement('div');
        lRow.className = 'tree-track lesson-row' + (VIEW.lessonId === lesson.id ? ' active' : '');
        lRow.innerHTML = '<div class="track-name-wrap"><span class="track-name lesson-name">' + escHtml(lesson.name) + '</span>' + (lesson.overview ? '<span class="overview-tag">Overview</span>' : '') + '</div><span class="track-count read-label">' + readLabel(lesson.id) + '</span>';
        lRow.setAttribute('role', 'button');
        lRow.setAttribute('tabindex', '0');
        (function (lr) {
          function openLesson() { VIEW.lessonId = lr.id; VIEW.trackId = null; VIEW.challengeId = null; VIEW.mobileNavOpen = false; renderApp(); }
          lRow.onclick = openLesson;
          lRow.onkeydown = function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLesson(); } };
        })(lesson);
        section.appendChild(lRow);
        // Chapter sub-items container (populated after lesson loads)
        var chBox = document.createElement('div');
        chBox.className = 'sidebar-chapters';
        chBox.id = 'chapters_' + lesson.id;
        chBox.setAttribute('aria-live', 'polite');
        if (VIEW.lessonId === lesson.id) chBox.classList.add('visible');
        section.appendChild(chBox);
      }
    });
    sb.appendChild(section);
  });

  // Language selector
  const lang = langMeta(STATE.langPref);
  const langSection = document.createElement('div');
  langSection.className = 'sidebar-section';
  langSection.style.cssText = 'margin:4px 2px 0;padding:8px 10px;border-top:1px solid var(--border-soft);cursor:pointer;';
  langSection.innerHTML =
    '<div style="display:flex;align-items:center;gap:8px;">' +
    '<span style="font-size:10px;text-transform:uppercase;letter-spacing:.06em;color:var(--text-dim);font-family:var(--mono);">Language</span>' +
    '<span style="margin-left:auto;display:flex;align-items:center;gap:5px;font-size:12px;">' +
    '<span class="lang-dot" style="background:' + lang.color + '"></span>' +
    '<span>' + escHtml(lang.label) + '</span>' +
    '<span style="font-size:9px;color:var(--text-dim);">▸</span>' +
    '</span>' +
    '</div>';
  langSection.onclick = function () { VIEW.showingLangSettings = true; renderApp(); };
  sb.appendChild(langSection);

  // Capstone
  const capHeading = document.createElement('div');
  capHeading.className = 'sidebar-section-title';
  capHeading.textContent = '🎯 Capstone';
  sb.appendChild(capHeading);

  const capRow = document.createElement('div');
  capRow.className = 'tree-track' + (VIEW.trackId === '__capstone__' ? ' active' : '');
  const capDone = STATE.capstone && STATE.capstone.submitted;
  capRow.innerHTML =
    '<div class="track-name-wrap"><span class="track-name">Final Audit</span><div class="track-bar"><div class="track-bar-fill" style="width:' + (capDone ? 100 : 0) + '%; background:' + (capDone ? 'var(--pass)' : 'var(--accent)') + ';"></div></div></div>' +
    '<span class="track-count">' + (capDone ? 'done' : '8 bugs') + '</span>';

  capRow.onclick = function () { VIEW.trackId = '__capstone__'; VIEW.challengeId = null; VIEW.lessonId = null; VIEW.mobileNavOpen = false; renderApp(); };

  sb.appendChild(capRow);

  // Export/Import progress
  const dataSection = document.createElement('div');
  dataSection.className = 'sidebar-section';
  dataSection.style.cssText = 'margin-top:auto;border-top:1px solid var(--border-soft);padding:8px 0;';
  dataSection.innerHTML =
    '<div class="sidebar-section-title" style="font-size:11px;text-transform:uppercase;letter-spacing:0.5px;color:var(--text-dim);padding:6px 12px;">💾 Data</div>' +
    '<div style="display:flex;gap:4px;padding:0 8px;">' +
    '<button class="btn" id="exportProgressBtn" style="flex:1;font-size:11px;padding:5px 8px;">⬇ Export</button>' +
    '<button class="btn" id="importProgressBtn" style="flex:1;font-size:11px;padding:5px 8px;">⬆ Import</button>' +
    '</div>' +
    '<button class="btn" id="reportBtn" style="display:block;width:calc(100% - 16px);margin:6px 8px 0;font-size:11px;padding:5px 8px;">🛟 Report a problem</button>' +
    '<input type="file" id="importFileInput" accept=".json" style="display:none">';
  sb.appendChild(dataSection);

  // Bind collapse toggles
  setTimeout(function () {
    ['noteToggle', 'bmToggle'].forEach(function (id) {
      const el = document.getElementById(id);
      if (el) el.onclick = function () {
        const content = el.nextElementSibling;
        const arrow = el.querySelector('.arrow');
        if (content) {
          content.classList.toggle('collapsed');
          if (arrow) arrow.classList.toggle('collapsed');
          el.setAttribute('aria-expanded', content.classList.contains('collapsed') ? 'false' : 'true');
        }
      };
    });
    ['foundation', 'advanced'].forEach(function (b) {
      const el = document.getElementById('branchArrow_' + b);
      if (el && el.parentElement) {
        el.parentElement.onclick = function () {
          const content = document.getElementById('branchContent_' + b);
          if (content) {
            content.classList.toggle('collapsed');
            el.classList.toggle('collapsed');
            el.parentElement.setAttribute('aria-expanded', content.classList.contains('collapsed') ? 'false' : 'true');
          }
        };
      }
    });
    const ta = document.getElementById('notebookTextarea');
    if (ta) {
      ta.value = STATE.notes && STATE.notes['_global'] ? STATE.notes['_global'] : '';
      ta.oninput = function () {
        if (!STATE.notes) STATE.notes = {};
        STATE.notes['_global'] = ta.value;
        saveSoon(noteSaved);
      };
      ta.onchange = saveNow;
    }
  }, 0);

  return sb;
}

/** Shows "saved" for a moment, after the note really is in the storage. */
function noteSaved(ok) {
  const label = document.getElementById('noteSaved');
  if (!label || !ok) return;
  label.classList.add('show');
  clearTimeout(label._hideTimer);
  label._hideTimer = setTimeout(function () { label.classList.remove('show'); }, 1500);
}

/** The ✓ or "3/9" shown next to a chapter title. */
export function chapterMark(n) {
  if (!n || !n.done) return '';
  return n.done === n.total ? '<span class="ch-mark done" aria-label="done">✓</span>' : '<span class="ch-mark">' + n.done + '/' + n.total + '</span>';
}

/** `counts(chapter)` returns { done, total } labs, or null. */
export function updateSidebarChapters(chapters, lessonId, counts) {
  var container = document.getElementById('chapters_' + lessonId);
  if (!container) return;
  container.innerHTML = '';
  chapters.forEach(function (ch) {
    var item = document.createElement('div');
    item.className = 'sidebar-chapter' + (ch.hasAnimlab ? ' animlab' : '');
    item.innerHTML = (ch.hasAnimlab ? '<span class="animlab-icon">⚗️</span>' : '') + '<span class="ch-title">' + escHtml(ch.title) + '</span>' + chapterMark(counts && counts(ch));
    (function (idx) {
      item.onclick = function () {
        VIEW.lessonId = lessonId;
        VIEW.chapterIdx = idx;
        VIEW.trackId = null;
        VIEW.challengeId = null;
        VIEW.mobileNavOpen = false;
        renderApp();
      };
    })(ch.index);
    container.appendChild(item);
  });
  container.classList.add('visible');
}

export { renderBypassBar, renderSidebar, SCROLL_POSITIONS };
