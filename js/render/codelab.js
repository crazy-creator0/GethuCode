import { guardLoops, guardHtml } from '../engine/loopGuard.js';
import { STATE } from '../engine/app-context.js';
import { saveProgress } from '../engine/state.js';
import { showToast } from '../utils/toast.js';
import { escHtml as esc } from '../utils/dom.js';
import { trapFocus, releaseFocus } from '../utils/focus.js';

const CODELAB_PROJECTS = [
  {
    id:'hamburger-menu', track:'html', name:'Build a Hamburger Menu',
    desc:'Build a responsive hamburger menu with semantic HTML and ARIA attributes.',
    steps:[
      {
        label:'HTML structure',
        instruction:'Create a <nav> element containing a hamburger button (3 span lines) and a <ul> menu. The button needs aria-label="Toggle navigation" and aria-expanded="false". The menu needs id="nav-menu".',
        validation:function(html){
          if (html.indexOf('aria-label') === -1) return { pass:false, msg:'Missing aria-label on the button' };
          if (html.indexOf('aria-expanded') === -1) return { pass:false, msg:'Missing aria-expanded on the button' };
          if (html.indexOf('<nav') === -1) return { pass:false, msg:'Missing <nav> container' };
          if (html.indexOf('<ul') === -1) return { pass:false, msg:'Missing <ul> menu' };
          return { pass:true };
        },
        solution:'<nav><button class="hamburger" aria-label="Toggle navigation" aria-expanded="false" id="menuBtn"><span></span><span></span><span></span></button><ul id="nav-menu"><li><a href="#">Home</a></li><li><a href="#">About</a></li><li><a href="#">Contact</a></li></ul></nav>'
      },
      {
        label:'CSS: Base hamburger style',
        instruction:'Style the button as a 3-line hamburger icon (width:30px, height:3px lines with gaps). Hide the <ul> by default with display:none.',
        validation:function(css){
          if (css.indexOf('width') === -1) return { pass:false, msg:'Button needs width styling' };
          if (css.indexOf('display:none') === -1 && css.indexOf('display: none') === -1) return { pass:false, msg:'Menu should be hidden by default' };
          return { pass:true };
        },
        solution:'.hamburger{background:none;border:none;cursor:pointer;padding:4px;display:flex;flex-direction:column;gap:5px;}.hamburger span{display:block;width:30px;height:3px;background:#333;border-radius:2px;transition:transform .3s,opacity .3s;}#nav-menu{display:none;list-style:none;margin:0;padding:0;}'
      },
      {
        label:'CSS: Open state',
        instruction:'Add CSS so that when the menu is open (class "open" on nav), the top/bottom span rotate 45deg forming an X, the middle span fades out, and the <ul> becomes visible with display:block.',
        validation:function(css){
          if (css.indexOf('.open') === -1) return { pass:false, msg:'Missing .open state styling' };
          if (css.indexOf('rotate') === -1 && css.indexOf('rotate') === -1) return { pass:false, msg:'Missing rotation for X shape animation' };
          return { pass:true };
        },
        solution:'.open .hamburger span:nth-child(1){transform:translateY(8px) rotate(45deg);}.open .hamburger span:nth-child(2){opacity:0;}.open .hamburger span:nth-child(3){transform:translateY(-8px) rotate(-45deg);}.open #nav-menu{display:block;}'
      },
      {
        label:'JavaScript toggle',
        instruction:'Write JS that toggles the "open" class on <nav> when the button is clicked, and updates aria-expanded accordingly.',
        validation:function(js){
          if (js.indexOf('addEventListener') === -1 && js.indexOf('onclick') === -1) return { pass:false, msg:'Missing click handler' };
          if (js.indexOf('aria-expanded') === -1) return { pass:false, msg:'Missing aria-expanded update' };
          return { pass:true };
        },
        solution:'document.getElementById("menuBtn").addEventListener("click",function(){var nav=this.closest("nav");var isOpen=nav.classList.toggle("open");this.setAttribute("aria-expanded",isOpen);});'
      },
      {
        label:'Keyboard & focus',
        instruction:'Close the menu when the Escape key is pressed. Add `tabindex="0"` to menu items for keyboard navigation. Prevent focus from being trapped when menu closes.',
        validation:function(js){
          if (js.indexOf('keydown') === -1 && js.indexOf('Escape') === -1) return { pass:false, msg:'Missing Escape key handler' };
          return { pass:true };
        },
        solution:'document.addEventListener("keydown",function(e){if(e.key==="Escape"){var nav=document.querySelector("nav.open");if(nav){nav.classList.remove("open");nav.querySelector(".hamburger").setAttribute("aria-expanded","false");nav.querySelector(".hamburger").focus();}}});'
      }
    ]
  },
  {
    id:'loading-spinner', track:'css-anim', name:'Loading Spinner & Skeleton',
    desc:'Create a CSS-based loading spinner and skeleton screen system.',
    steps:[
      { label:'Spinner keyframes', instruction:'Create a @keyframes spin animation that rotates 360 degrees. Use border-top-color for the spinner effect.', validation:function(css){ return css.indexOf('@keyframes') !== -1 ? { pass:true } : { pass:false, msg:'Missing @keyframes' }; }, solution:'@keyframes spin{to{transform:rotate(360deg)}}.spinner{width:32px;height:32px;border:3px solid #e2e8f0;border-top-color:#3b82f6;border-radius:50%;animation:spin .8s linear infinite;}' },
      { label:'Skeleton shimmer', instruction:'Create a skeleton screen shimmer animation using background-position with a gradient.', validation:function(css){ return css.indexOf('shimmer') !== -1 ? { pass:true } : { pass:false, msg:'Missing shimmer keyframes' }; }, solution:'@keyframes shimmer{0%{background-position:-200% 0}100%{background-position:200% 0}}.skeleton{background:linear-gradient(90deg,#e2e8f0 25%,#f1f5f9 50%,#e2e8f0 75%);background-size:200% 100%;animation:shimmer 1.5s ease-in-out infinite;border-radius:4px;}' },
      { label:'Skeleton variants', instruction:'Create .skeleton-text (height:14px, width:100%), .skeleton-avatar (width:40px, height:40px, circle), .skeleton-button (height:36px, width:120px).', validation:function(css){ return css.indexOf('skeleton-text') !== -1 && css.indexOf('skeleton-avatar') !== -1 ? { pass:true } : { pass:false, msg:'Missing skeleton variants' }; }, solution:'.skeleton-text{height:14px;width:100%;margin-bottom:8px;}.skeleton-avatar{width:40px;height:40px;border-radius:50%;}.skeleton-button{height:36px;width:120px;border-radius:6px;}' },
      { label:'Accessibility', instruction:'Add prefers-reduced-motion support. Add aria-busy="true" and aria-label="Loading" to skeleton containers.', validation:function(css){ return css.indexOf('prefers-reduced-motion') !== -1 ? { pass:true } : { pass:false, msg:'Missing prefers-reduced-motion' }; }, solution:'@media(prefers-reduced-motion:reduce){.spinner,.skeleton{animation-duration:0.01ms!important;}}' }
    ]
  },
  {
    id:'custom-promise-all', track:'jscore', name:'Custom Promise.all()',
    desc:'Implement a Promise.all() equivalent from scratch to understand async coordination.',
    steps:[
      { label:'Function signature', instruction:'Create function promiseAll(promises) that returns a Promise. The input is an array of promises/values.', validation:function(js){ return js.indexOf('function promiseAll') !== -1 ? { pass:true } : { pass:false, msg:'Missing function declaration' }; }, solution:'function promiseAll(promises){return new Promise(function(resolve,reject){if(!promises||!promises.length){resolve([]);return;}var results=new Array(promises.length);var pending=promises.length;promises.forEach(function(p,i){Promise.resolve(p).then(function(v){results[i]=v;pending--;if(pending===0)resolve(results);}).catch(reject);});});}' },
      { label:'Empty input', instruction:'If promises is empty or not an array, resolve with empty array immediately.', validation:function(js){ return js.indexOf('.length') !== -1 ? { pass:true } : { pass:false, msg:'Missing length check' }; }, solution:'if(!promises||!promises.length){resolve([]);return;}' },
      { label:'Track results', instruction:'Use an array to store results by index. Track pending count. When all complete, resolve with results array.', validation:function(js){ return js.indexOf('pending') !== -1 ? { pass:true } : { pass:false, msg:'Missing pending counter' }; }, solution:'var results=new Array(promises.length);var pending=promises.length;' },
      { label:'Rejection handling', instruction:'If any promise rejects, reject the entire promiseAll with that error.', validation:function(js){ return js.indexOf('.catch') !== -1 ? { pass:true } : { pass:false, msg:'Missing .catch rejection handler' }; }, solution:'.catch(reject)' },
      { label:'Non-promise values', instruction:'Wrap non-promise values with Promise.resolve() so they work too.', validation:function(js){ return js.indexOf('Promise.resolve') !== -1 ? { pass:true } : { pass:false, msg:'Missing Promise.resolve wrapping' }; }, solution:'Promise.resolve(p)' },
      { label:'Return a promise', instruction:'Make sure the function returns a Promise (wrap in new Promise(...)).', validation:function(js){ return js.indexOf('new Promise') !== -1 ? { pass:true } : { pass:false, msg:'Must return a Promise' }; }, solution:'return new Promise(function(resolve,reject){...});' }
    ]
  }
];

function validateStep(projectId, stepIndex, html, css, js) {
  const project = CODELAB_PROJECTS.find(p => p.id === projectId);
  if (!project) return { pass: false, msg: 'Unknown project' };
  const step = project.steps[stepIndex];
  if (!step) return { pass: false, msg: 'Unknown step' };
  return step.validation(html + '\n' + css + '\n' + js);
}

let currentProjectId = null;
let currentCodeLabStep = 0;
let codelabHtml = '';
let codelabCss = '';
let codelabJs = '';

export function openCodeLab(projectId) {
  currentProjectId = projectId;
  currentCodeLabStep = 0;
  codelabHtml = '';
  codelabCss = '';
  codelabJs = '';
  renderCodeLab();
}

function renderCodeLab() {
  const project = CODELAB_PROJECTS.find(p => p.id === currentProjectId);
  if (!project) { showToast('Project not found'); return; }

  const existing = document.querySelector('.codelab-overlay');
  if (existing) existing.remove();

  const step = project.steps[currentCodeLabStep];
  const total = project.steps.length;
  const isLast = currentCodeLabStep === total - 1;

  const overlay = document.createElement('div');
  overlay.className = 'codelab-overlay';
  overlay.innerHTML =
    '<div class="codelab-modal">' +
      '<div class="codelab-header">' +
        '<span class="codelab-title">🔧 ' + esc(project.name) + '</span>' +
        '<span class="codelab-progress">Step ' + (currentCodeLabStep + 1) + ' of ' + total + '</span>' +
        '<button class="codelab-close" id="codelabCloseBtn">✕</button>' +
      '</div>' +
      '<div class="codelab-body">' +
        '<div class="codelab-sidebar">' +
          project.steps.map(function(s, i) {
            return '<div class="codelab-step' + (i === currentCodeLabStep ? ' active' : '') + (i < currentCodeLabStep ? ' done' : '') + '">' +
              '<span class="codelab-step-num">' + (i < currentCodeLabStep ? '✓' : (i + 1)) + '</span>' +
              '<span class="codelab-step-label">' + esc(s.label) + '</span>' +
            '</div>';
          }).join('') +
        '</div>' +
        '<div class="codelab-main">' +
          '<div class="codelab-instruction">' +
            '<div class="codelab-step-title">' + esc(step.label) + '</div>' +
            '<div class="codelab-step-desc">' + step.instruction + '</div>' +
          '</div>' +
          '<div class="codelab-editors">' +
            '<div class="codelab-editor-tabs">' +
              '<button class="codelab-tab active" data-tab="html">HTML</button>' +
              '<button class="codelab-tab" data-tab="css">CSS</button>' +
              '<button class="codelab-tab" data-tab="js">JS</button>' +
            '</div>' +
            '<div class="codelab-editor-panes">' +
              '<textarea class="codelab-textarea active" id="codelabHtml" placeholder="<!-- Write HTML here -->" spellcheck="false">' + esc(codelabHtml) + '</textarea>' +
              '<textarea class="codelab-textarea" id="codelabCss" placeholder="/* Write CSS here */" spellcheck="false">' + esc(codelabCss) + '</textarea>' +
              '<textarea class="codelab-textarea" id="codelabJs" placeholder="// Write JavaScript here" spellcheck="false">' + esc(codelabJs) + '</textarea>' +
            '</div>' +
          '</div>' +
          '<div class="codelab-preview" id="codelabPreview"><iframe class="codelab-iframe" id="codelabIframe" sandbox="allow-scripts"></iframe></div>' +
          '<div class="codelab-actions">' +
            '<div id="codelabResult"></div>' +
            '<div class="codelab-btns">' +
              (currentCodeLabStep > 0 ? '<button class="codelab-btn secondary" id="codelabPrevBtn">◀ Previous</button>' : '') +
              '<button class="codelab-btn" id="codelabRunBtn">▶ Run & Validate</button>' +
              (step.solution ? '<button class="codelab-btn secondary" id="codelabHintBtn">💡 Hint</button>' : '') +
              (isLast ? '<button class="codelab-btn primary" id="codelabFinishBtn">✓ Finish Project</button>' : '') +
            '</div>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
  document.body.appendChild(overlay);
  trapFocus(overlay);

  // Tab switching
  document.querySelectorAll('.codelab-tab').forEach(function(tab) {
    tab.onclick = function() {
      document.querySelectorAll('.codelab-tab').forEach(function(t) { t.classList.remove('active'); });
      document.querySelectorAll('.codelab-textarea').forEach(function(t) { t.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('codelab' + tab.dataset.tab.charAt(0).toUpperCase() + tab.dataset.tab.slice(1)).classList.add('active');
    };
  });

  // Live preview
  function updatePreview() {
    var html = document.getElementById('codelabHtml').value;
    var css = document.getElementById('codelabCss').value;
    var js = document.getElementById('codelabJs').value;
    codelabHtml = html; codelabCss = css; codelabJs = js;
    var iframe = document.getElementById('codelabIframe');
    iframe.srcdoc = '<!DOCTYPE html><html><head><style>' + css + '</style></head><body>' + guardHtml(html) + '<script>' + guardLoops(js) + '<\/script></body></html>';
  }

  // Auto-update preview on input
  let previewTimer = null;
  ['codelabHtml', 'codelabCss', 'codelabJs'].forEach(function(id) {
    document.getElementById(id).oninput = function() {
      codelabHtml = document.getElementById('codelabHtml').value;
      codelabCss = document.getElementById('codelabCss').value;
      codelabJs = document.getElementById('codelabJs').value;
      clearTimeout(previewTimer);
      previewTimer = setTimeout(updatePreview, 350);
    };
  });

  // Run validation
  document.getElementById('codelabRunBtn').onclick = function() {
    var html = document.getElementById('codelabHtml').value;
    var css = document.getElementById('codelabCss').value;
    var js = document.getElementById('codelabJs').value;
    var result = validateStep(currentProjectId, currentCodeLabStep, html, css, js);
    var el = document.getElementById('codelabResult');
    if (result.pass) {
      el.innerHTML = '<span style="color:#4ade80;font-size:13px;">✓ ' + esc(result.msg || 'Step passed!') + '</span>';
      // Auto-advance to next step if there is one
      if (!isLast) {
        setTimeout(function() {
          currentCodeLabStep++;
          renderCodeLab();
        }, 800);
      }
    } else {
      el.innerHTML = '<span style="color:#ef4444;font-size:13px;">✗ ' + esc(result.msg || 'Step failed') + '</span>';
    }
  };

  // Hint button
  var hintBtn = document.getElementById('codelabHintBtn');
  if (hintBtn) {
    hintBtn.onclick = function() {
      var result = document.getElementById('codelabResult');
      result.innerHTML = '<pre style="color:#fbbf24;font-size:11px;font-family:monospace;white-space:pre-wrap;">' + esc(step.solution || '') + '</pre>';
    };
  }

  // Previous step
  var prevBtn = document.getElementById('codelabPrevBtn');
  if (prevBtn) {
    prevBtn.onclick = function() {
      if (currentCodeLabStep > 0) { currentCodeLabStep--; renderCodeLab(); }
    };
  }

  // Finish
  var finishBtn = document.getElementById('codelabFinishBtn');
  if (finishBtn) {
    finishBtn.onclick = function() {
      var trackId = project.track;
      if (!STATE.codelabProjects) STATE.codelabProjects = {};
      STATE.codelabProjects[currentProjectId] = { completed: true, ts: Date.now() };
      saveProgress(STATE);
      showToast('✓ ' + esc(project.name) + ' complete!');
      releaseFocus();
      overlay.remove();
    };
  }

  document.getElementById('codelabCloseBtn').onclick = function() { releaseFocus(); overlay.remove(); };
  overlay.onclick = function(e) { if (e.target === overlay) { releaseFocus(); overlay.remove(); } };

  // Initial preview
  setTimeout(updatePreview, 50);
}

export function isCodeLabComplete(projectId) {
  return STATE.codelabProjects && STATE.codelabProjects[projectId] && STATE.codelabProjects[projectId].completed;
}
