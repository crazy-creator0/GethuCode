/** The Code Lab: a free place to try HTML, CSS, JavaScript and Python. */
import { guardLoops, guardHtml } from '../engine/loopGuard.js';
import { memoryStorage } from '../engine/previewStorage.js';
import { tracePython } from '../engine/executor.js';
import { assistEditor } from './editorAssist.js';
import { pyVizDoc, pyVizLoadingDoc } from './pyviz.js';

export function renderPlayground() {
  const wrap = document.createElement('div');
  wrap.className = 'playground-wrap';

  wrap.innerHTML =
    '<div class="playground-header">' +
      '<h1 class="playground-title">🔬 Code Lab</h1>' +
      '<p class="playground-subtitle">Experiment with HTML, CSS and JavaScript, and see the result while you type. Python runs step by step.</p>' +
    '</div>' +
    '<div class="playground-mode-toggle" style="margin-bottom:16px; display:flex; gap:12px;">' +
      '<button id="pgModeWeb" class="playground-tab active" style="flex:1">Frontend Web</button>' +
      '<button id="pgModePy" class="playground-tab" style="flex:1">Python (step by step)</button>' +
    '</div>' +
    '<div class="playground-layout">' +
      '<div class="playground-editor-pane">' +
        '<div class="playground-tabs" id="pgWebTabs">' +
          '<button class="playground-tab active" data-tab="html">HTML</button>' +
          '<button class="playground-tab" data-tab="css">CSS</button>' +
          '<button class="playground-tab" data-tab="js">JavaScript</button>' +
        '</div>' +
        '<div class="playground-tabs" id="pgPyTabs" style="display:none; justify-content:flex-end;">' +
          '<button id="pgRunPyBtn" style="background:#a6e3a1; color:#11111b; border:none; border-radius:6px; padding:6px 16px; cursor:pointer; font-weight:bold; font-family:sans-serif;">▶ Run Code</button>' +
        '</div>' +
        '<div class="playground-editor-area">' +
          '<textarea id="playgroundHtml" aria-label="Your HTML" class="playground-textarea" spellcheck="false"><div class="card">\n  <h2>Hello from the Lab</h2>\n  <p>Edit this HTML, CSS, or JS to experiment.</p>\n  <button id="labBtn">Click me</button>\n</div></textarea>' +
          '<textarea id="playgroundCss" aria-label="Your CSS" class="playground-textarea" spellcheck="false" style="display:none">.card {\n  padding: 24px;\n  border-radius: 12px;\n  background: linear-gradient(135deg, #667eea, #764ba2);\n  color: white;\n  font-family: sans-serif;\n  max-width: 400px;\n}\nh2 { margin-top: 0; }\nbutton {\n  padding: 8px 20px;\n  border: none;\n  border-radius: 6px;\n  background: rgba(255,255,255,0.2);\n  color: white;\n  cursor: pointer;\n}</textarea>' +
          '<textarea id="playgroundJs" aria-label="Your JavaScript" class="playground-textarea" spellcheck="false" style="display:none">document.getElementById("labBtn").addEventListener("click", function() {\n  alert("You clicked the lab button!");\n});</textarea>' +
          '<textarea id="playgroundPy" aria-label="Your Python" class="playground-textarea" spellcheck="false" style="display:none; "># Real Python. Press Run, then walk through it step by step.\n\njar = ["🍬", "🍭"]\nprint("Jar has items:", len(jar))\n\njar.append("🍫")\n\nmy_set = set(["🍎", "🍎", "🍌"])\n</textarea>' +
        '</div>' +
      '</div>' +
      '<div class="playground-preview-pane">' +
        '<div class="playground-preview-header">Live Preview</div>' +
        '<iframe class="playground-iframe" id="playgroundIframe" title="Live preview" sandbox="allow-scripts allow-modals allow-forms"></iframe>' +
      '</div>' +
    '</div>';

  setTimeout(function() {
    const htmlTa = document.getElementById('playgroundHtml');
    const cssTa = document.getElementById('playgroundCss');
    const jsTa = document.getElementById('playgroundJs');
    const pyTa = document.getElementById('playgroundPy');
    const iframe = document.getElementById('playgroundIframe');
    const btnWeb = document.getElementById('pgModeWeb');
    const btnPy = document.getElementById('pgModePy');
    const webTabs = document.getElementById('pgWebTabs');
    const pyTabs = document.getElementById('pgPyTabs');
    const runPyBtn = document.getElementById('pgRunPyBtn');
    assistEditor(pyTa, 'python', pyTabs);
    for (const editor of [htmlTa, cssTa, jsTa]) assistEditor(editor, 'web');
    
    let previewTimer = null;
    let mode = 'web'; // 'web' or 'py'

    /** Real Python, step by step, as in the lessons. Lines like "# input: 5" answer input(). */
    function runPython() {
      const code = pyTa.value;
      const inputs = [...code.matchAll(/^# input: ?(.*)$/gm)].map(function (m) { return m[1]; });
      iframe.dataset.vizFill = '1';
      iframe.srcdoc = pyVizLoadingDoc({ page: true });
      iframe.gcRetry = runPython;
      runPyBtn.disabled = true;
      tracePython(code, inputs, 15000, []).then(function (result) {
        runPyBtn.disabled = false;
        if (iframe.isConnected && mode === 'py') iframe.srcdoc = pyVizDoc(code, result, { page: true });
      });
    }

    function renderPlaygroundPreview() {
      if (mode === 'web') {
        delete iframe.dataset.vizFill;
        const html = htmlTa ? htmlTa.value : '';
        const css = cssTa ? cssTa.value : '';
        const js = jsTa ? jsTa.value : '';
        iframe.srcdoc = '<!DOCTYPE html><html><head>' + memoryStorage + '<style>' + css + '</style></head><body>' + guardHtml(html) + '<script>' + guardLoops(js) + '<\/script></body></html>';
      } else if (mode === 'py') {
        runPython();
      }
    }

    const inputs = [htmlTa, cssTa, jsTa];
    inputs.forEach(function(ta) {
      if (ta) ta.addEventListener('input', function() { clearTimeout(previewTimer); previewTimer = setTimeout(renderPlaygroundPreview, 350); });
    });

    if (runPyBtn) {
        runPyBtn.addEventListener('click', function() {
            if (mode === 'py') renderPlaygroundPreview();
        });
    }

    // Mode switching
    btnWeb.onclick = function() {
      mode = 'web';
      btnWeb.classList.add('active');
      btnPy.classList.remove('active');
      webTabs.style.display = 'flex';
      pyTabs.style.display = 'none';
      
      // show active web tab
      const activeTab = webTabs.querySelector('.active').dataset.tab;
      document.getElementById('playgroundHtml').style.display = activeTab==='html'?'':'none';
      document.getElementById('playgroundCss').style.display = activeTab==='css'?'':'none';
      document.getElementById('playgroundJs').style.display = activeTab==='js'?'':'none';
      
      pyTa.style.display = 'none';
      renderPlaygroundPreview();
    };

    btnPy.onclick = function() {
      mode = 'py';
      btnPy.classList.add('active');
      btnWeb.classList.remove('active');
      webTabs.style.display = 'none';
      pyTabs.style.display = 'flex';
      
      htmlTa.style.display = 'none';
      cssTa.style.display = 'none';
      jsTa.style.display = 'none';
      pyTa.style.display = '';
      renderPlaygroundPreview();
    };

    // Tab switching within Web mode
    webTabs.querySelectorAll('.playground-tab').forEach(function(tab) {
      tab.onclick = function() {
        if (mode !== 'web') return;
        webTabs.querySelectorAll('.playground-tab').forEach(function(t) { t.classList.remove('active'); });
        tab.classList.add('active');
        const tabName = tab.dataset.tab;
        wrap.querySelectorAll('.playground-textarea').forEach(function(ta) {
          if (ta.id !== 'playgroundPy') {
             ta.style.display = ta.id === 'playground' + tabName.charAt(0).toUpperCase() + tabName.slice(1) ? '' : 'none';
          }
        });
      };
    });

    renderPlaygroundPreview();
  }, 0);

  return wrap;
}
