import { TRACKS, LANGUAGES } from '../data/constants.js';
import { CHALLENGES } from '../data/challenges.js';
import { getAllChallenges } from '../data/challengeLoader.js';
import { escHtml } from '../utils/dom.js';
import { showToast } from '../utils/toast.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';
import { VIEW } from '../engine/view-state.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { isTrackComplete, isChallengePassed } from '../engine/core.js';
import { renderApp } from './layout.js';

export function renderVictoryPathScreen(){
  const overlay = document.createElement('div');
  overlay.className = 'victory-overlay';

  const totalTracks = ['html','css','jscore','css-anim','ts','react','vue','angular'].filter(function(t){
    return !!TRACKS.find(function(tr){ return tr.id === t; });
  }).length;
  const frontendTracks = ['html','css','jscore','css-anim','ts'];
  const completedAll = frontendTracks.every(function(t){ return isTrackComplete(STATE, t); }) &&
    (isTrackComplete(STATE, 'react') || isTrackComplete(STATE, 'vue') || isTrackComplete(STATE, 'angular'));
  const totalSolved = CHALLENGES.concat(getAllChallenges()).filter(function(c){ return isChallengePassed(STATE, c.id); }).length;
  const totalChs = CHALLENGES.concat(getAllChallenges()).length;

  let langCards = '';
  LANGUAGES.forEach(function(l){
    const backendTrack = l.id === 'js' ? 'Node.js' : l.label;
    const backendDesc = l.id === 'js' ? 'Build APIs with Node.js & Express' :
                         l.id === 'python' ? 'Build backends with Python & Django' :
                         l.id === 'java' ? 'Build enterprise backends with Java & Spring' :
                         l.id === 'go' ? 'Build performant backends with Go' :
                         l.id === 'rust' ? 'Build fast and safe programs with Rust' :
                         l.id === 'php' ? 'Build backends with PHP & Laravel' :
                         l.id === 'ruby' ? 'Build backends with Ruby & Rails' :
                         l.id === 'csharp' ? 'Build enterprise backends with C# & .NET' :
                         l.id === 'kotlin' ? 'Build modern backends with Kotlin & Ktor' :
                         'Build iPhone apps and servers with Swift';
    langCards += '<button class="victory-path-btn" data-lang="' + l.id + '">' +
      '<span class="victory-path-dot" style="background:' + l.color + '"></span>' +
      '<div><div class="victory-path-name">' + escHtml(l.label) + '</div><div class="victory-path-desc">' + escHtml(backendDesc) + '</div></div>' +
      (l.tag ? '<span class="victory-path-tag">' + l.tag + '</span>' : '') +
    '</button>';
  });

  overlay.innerHTML =
    '<div class="victory-card">' +
      '<div class="victory-emoji">🎉</div>' +
      '<div class="victory-title">Frontend Foundation Complete</div>' +
      '<div class="victory-sub">You mastered HTML, CSS, JavaScript, TypeScript, and a modern framework.<br>Now choose your fullstack path.</div>' +
      '<div class="victory-stats">' +
        '<div class="victory-stat"><div class="victory-stat-num">' + totalSolved + '/' + totalChs + '</div><div class="victory-stat-label">Challenges Solved</div></div>' +
        '<div class="victory-stat"><div class="victory-stat-num">' + (completedAll ? '7' : '—') + '/7</div><div class="victory-stat-label">Frontend Tracks</div></div>' +
      '</div>' +
      '<div class="victory-divider"></div>' +
      '<div class="victory-path-question">🌍 Choose your fullstack journey</div>' +
      '<div class="victory-path-grid">' + langCards + '</div>' +
      '<div class="victory-skip"><button id="victoryLaterBtn">Decide later — go to tracks</button></div>' +
    '</div>';

  trapFocus(overlay);

  overlay.querySelectorAll('.victory-path-btn').forEach(function(btn){
    btn.onclick = function(){
      releaseFocus();
      const langId = btn.dataset.lang;
      STATE.langPref = langId;
      STATE.langPickerSeen = true;
      saveProgress(STATE);
      VIEW.showingPathSelection = false;
      VIEW.showingLangSettings = false;
      const advTracks = TRACKS.filter(function(t){ return t.branch === 'advanced'; });
      if (advTracks.length > 0){
        VIEW.trackId = advTracks[0].id;
        VIEW.challengeId = null;
        VIEW.lessonId = null;
      }
      showToast('🎯 Fullstack journey: ' + escHtml(btn.querySelector('.victory-path-name').textContent));
      renderApp();
    };
  });
  const laterBtn = overlay.querySelector('#victoryLaterBtn');
  if (laterBtn) laterBtn.onclick = function(){
    releaseFocus();
    VIEW.showingPathSelection = false;
    renderApp();
  };
  overlay.addEventListener('click', function(e){
    if (e.target === overlay){
      releaseFocus();
      VIEW.showingPathSelection = false;
      renderApp();
    }
  });

  return overlay;
}
