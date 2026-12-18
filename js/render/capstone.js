import { e, txt } from '../utils/dom.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { CAPSTONE } from '../data/capstone.js';
import { renderApp } from './layout.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';

function capKey(snippetId, lineIndex){ return snippetId + ':' + lineIndex; }

export function renderCapstone(){
  var wrap = e('div');
  var submitted = STATE.capstone.submitted;
  var selectedSet = new Set(STATE.capstone.selected || []);

  var crumb = e('div');
  crumb.className = 'crumb';
  crumb.textContent = 'Capstone / Final Audit';
  wrap.appendChild(crumb);

  var head = e('div');
  head.className = 'challenge-head';
  var headTitle = e('div');
  headTitle.className = 'challenge-title';
  headTitle.textContent = 'Final Audit — 4 files, 8 planted vulnerabilities';
  head.appendChild(headTitle);
  var headMeta = e('div');
  headMeta.className = 'challenge-meta';
  var badge = e('span');
  badge.className = 'badge difficulty-hard';
  badge.textContent = 'capstone';
  headMeta.appendChild(badge);
  head.appendChild(headMeta);
  wrap.appendChild(head);

  var prompt = e('div');
  prompt.className = 'prompt-text';
  prompt.textContent = CAPSTONE.intro;
  wrap.appendChild(prompt);

  CAPSTONE.snippets.forEach(function(snippet) {
    var label = e('div');
    label.className = 'crumb';
    label.style.marginTop = '18px';
    label.textContent = snippet.label;
    wrap.appendChild(label);

    var block = e('div');
    block.className = 'code-block' + (!submitted ? ' spottable' : '');
    snippet.lines.forEach(function(line, i) {
      var ln = e('div');
      ln.className = 'code-line';
      var key = capKey(snippet.id, i);
      var isVuln = CAPSTONE.vulns.some(function(v) { return v.snippet === snippet.id && v.line === i; });
      var wasSelected = selectedSet.has(key);
      if (submitted){
        if (isVuln && wasSelected) ln.className += ' reveal-answer';
        else if (isVuln && !wasSelected) ln.className += ' chosen-wrong';
        else if (!isVuln && wasSelected) ln.className += ' chosen-wrong';
      } else if (wasSelected){
        ln.className += ' chosen-wrong';
        ln.style.background = 'var(--accent-dim)';
      }
      var lineNum = e('span');
      lineNum.className = 'ln';
      lineNum.textContent = String(i + 1);
      ln.appendChild(lineNum);
      ln.appendChild(txt(line));
      if (!submitted){
        ln.onclick = function() {
          if (selectedSet.has(key)) selectedSet.delete(key); else selectedSet.add(key);
          STATE.capstone.selected = Array.from(selectedSet);
          renderApp();
        };
      }
      block.appendChild(ln);
    });
    wrap.appendChild(block);
  });

  if (!submitted){
    var actions = e('div');
    actions.className = 'action-row';
    var count = e('span');
    count.className = 'badge';
    count.textContent = selectedSet.size + ' line' + (selectedSet.size === 1 ? '' : 's') + ' selected';
    actions.appendChild(count);
    var submitBtn = e('button');
    submitBtn.className = 'btn primary';
    submitBtn.textContent = 'Submit audit (one attempt)';
    submitBtn.onclick = function() {
      var confirmOverlay = e('div');
      confirmOverlay.className = 'overlay';
      confirmOverlay.style.cssText = 'position:fixed;top:0;left:0;width:100%;height:100%;background:rgba(0,0,0,0.7);display:flex;align-items:center;justify-content:center;z-index:10000;';
      var confirmCard = e('div');
      confirmCard.style.cssText = 'background:var(--surface);border:1px solid var(--border);border-radius:var(--radius);padding:24px;max-width:420px;text-align:center;';

      var warningIcon = e('div');
      warningIcon.style.cssText = 'font-size:32px;margin-bottom:12px;';
      warningIcon.textContent = '\u26A0\uFE0F';
      confirmCard.appendChild(warningIcon);

      var confirmTitle = e('div');
      confirmTitle.style.cssText = 'font-size:18px;font-weight:600;margin-bottom:8px;';
      confirmTitle.textContent = 'Submit audit?';
      confirmCard.appendChild(confirmTitle);

      var confirmMsg = e('div');
      confirmMsg.style.cssText = 'color:var(--text-dim);font-size:14px;margin-bottom:20px;';
      confirmMsg.appendChild(txt('You only get '));
      var strongOne = e('strong');
      strongOne.textContent = 'ONE';
      confirmMsg.appendChild(strongOne);
      confirmMsg.appendChild(txt(' submission. This action cannot be undone. Are you sure?'));
      confirmCard.appendChild(confirmMsg);

      var btnRow = e('div');
      btnRow.style.cssText = 'display:flex;gap:12px;justify-content:center;';

      var cancelBtn = e('button');
      cancelBtn.className = 'btn';
      cancelBtn.id = 'cancelSubmitBtn';
      cancelBtn.textContent = 'Cancel';
      btnRow.appendChild(cancelBtn);

      var confirmBtn = e('button');
      confirmBtn.className = 'btn primary';
      confirmBtn.id = 'confirmSubmitBtn';
      confirmBtn.textContent = 'Submit permanently';
      btnRow.appendChild(confirmBtn);

      confirmCard.appendChild(btnRow);
      confirmOverlay.appendChild(confirmCard);
      document.body.appendChild(confirmOverlay);
      trapFocus(confirmOverlay);

      document.getElementById('cancelSubmitBtn').onclick = function() { releaseFocus(); confirmOverlay.remove(); };
      document.getElementById('confirmSubmitBtn').onclick = function() {
        releaseFocus();
        confirmOverlay.remove();
        STATE.capstone.submitted = true;
        saveProgress(STATE);
        renderApp();
      };
      confirmOverlay.addEventListener('click', function(e) { if (e.target === confirmOverlay) { releaseFocus(); confirmOverlay.remove(); } });
    };
    actions.appendChild(submitBtn);
    wrap.appendChild(actions);
  } else {
    var correct = CAPSTONE.vulns.filter(function(v) { return selectedSet.has(capKey(v.snippet, v.line)); }).length;
    var falsePositives = Array.from(selectedSet).filter(function(key) { return !CAPSTONE.vulns.some(function(v) { return capKey(v.snippet,v.line) === key; }); }).length;
    var summary = e('div');
    summary.className = 'feedback-box ' + (correct === CAPSTONE.vulns.length && falsePositives === 0 ? 'correct' : 'incorrect');
    var fbTitle = e('div');
    fbTitle.className = 'fb-title';
    fbTitle.textContent = 'Audit complete — ' + correct + '/' + CAPSTONE.vulns.length + ' found' + (falsePositives ? ', ' + falsePositives + ' false positive' + (falsePositives===1?'':'s') : '');
    summary.appendChild(fbTitle);
    summary.appendChild(txt('Full annotated breakdown below.'));
    wrap.appendChild(summary);

    CAPSTONE.vulns.forEach(function(v) {
      var item = e('div');
      item.className = 'feedback-box ' + (selectedSet.has(capKey(v.snippet,v.line)) ? 'correct' : 'incorrect');
      item.style.marginTop = '10px';
      var itemTitle = e('div');
      itemTitle.className = 'fb-title';
      itemTitle.textContent = v.snippet + '.js:' + (v.line+1) + ' — ' + v.title;
      item.appendChild(itemTitle);
      item.appendChild(txt(v.explanation));
      wrap.appendChild(item);
    });
  }

  return wrap;
}
