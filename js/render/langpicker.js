import { e, txt } from '../utils/dom.js';
import { STATE } from '../engine/app-context.js';
import { VIEW } from '../engine/view-state.js';
import { LANGUAGES } from '../data/constants.js';
import { saveProgress } from '../engine/state.js';
import { showToast } from '../utils/toast.js';
import { renderApp } from './layout.js';

export function renderLangPicker(isFirstLaunch){
  var overlay = e('div');
  overlay.className = 'overlay';

  // Close button for non-first-launch
  if (!isFirstLaunch) {
    var closeBtn = e('button');
    closeBtn.className = 'overlay-close';
    closeBtn.textContent = '×';
    closeBtn.onclick = function(){ VIEW.showingLangSettings = false; renderApp(); };
    overlay.appendChild(closeBtn);
  }

  var card = e('div');
  card.className = 'boot-card';

  if (isFirstLaunch) {
    var l1 = e('div');
    l1.className = 'boot-line';
    l1.appendChild(txt('$ init gethucode '));
    var ok1 = e('span');
    ok1.className = 'ok';
    ok1.textContent = 'OK';
    l1.appendChild(ok1);
    card.appendChild(l1);
    var l2 = e('div');
    l2.className = 'boot-line';
    l2.appendChild(txt('$ loading challenge engine '));
    var ok2 = e('span');
    ok2.className = 'ok';
    ok2.textContent = 'OK';
    l2.appendChild(ok2);
    card.appendChild(l2);
  }

  var prompt = e('div');
  prompt.className = 'boot-prompt';
  prompt.textContent = 'Which language should lead your journey?';
  card.appendChild(prompt);

  var sub = e('div');
  sub.className = 'boot-sub';
  sub.textContent = 'Your pick surfaces its Polyglot Backends challenges first and gets its own progress ring in the sidebar. Nothing is locked — every language stays fully playable, and you can change this anytime.';
  card.appendChild(sub);

  var grid = e('div');
  grid.className = 'lang-grid';
  grid.id = 'langGrid';
  card.appendChild(grid);

  var footer = e('div');
  footer.className = 'boot-footer';

  var timer = e('span');
  timer.className = 'boot-timer';
  timer.textContent = isFirstLaunch ? 'JavaScript is selected by default if you don\'t choose' : '';
  footer.appendChild(timer);

  var confirmBtn = e('button');
  confirmBtn.className = 'btn primary';
  confirmBtn.id = 'langConfirmBtn';
  confirmBtn.textContent = isFirstLaunch ? 'Continue' : 'Save';
  footer.appendChild(confirmBtn);

  card.appendChild(footer);
  overlay.appendChild(card);

  var selected = STATE.langPref || 'js';

  setTimeout(function() {
    var gridEl = document.getElementById('langGrid');
    LANGUAGES.forEach(function(l) {
      var btn = e('button');
      btn.className = 'lang-opt' + (l.id === selected ? ' default-choice' : '');

      var dot = e('span');
      dot.className = 'lang-dot';
      dot.style.background = l.color;
      btn.appendChild(dot);

      btn.appendChild(txt(l.label));

      if (l.tag) {
        var tag = e('span');
        tag.className = 'tag';
        tag.textContent = l.tag;
        btn.appendChild(tag);
      }

      btn.onclick = function() {
        selected = l.id;
        Array.from(gridEl.children).forEach(function(c) { c.classList.remove('default-choice'); });
        btn.classList.add('default-choice');
      };
      gridEl.appendChild(btn);
    });

    document.getElementById('langConfirmBtn').onclick = function() {
      STATE.langPref = selected;
      STATE.langPickerSeen = true;
      saveProgress(STATE);
      VIEW.showingLangSettings = false;
      VIEW.mobileNavOpen = false;
      if (!isFirstLaunch) {
        var langName = (LANGUAGES.find(function(l){ return l.id === selected; }) || {}).label || selected;
        showToast('Language set to ' + langName + (selected === 'python' ? '. Press Continue to start.' : '. Open the ☰ menu to pick a track.'));
      }
      renderApp();
    };

    if (!isFirstLaunch) {
      overlay.addEventListener('click', function(e) {
        if (e.target === overlay) { VIEW.showingLangSettings = false; renderApp(); }
      });
    }
  }, 0);

  return overlay;
}
