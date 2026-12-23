const queue = [];
let container = null;

function getContainer() {
  if (!container) {
    container = document.createElement('div');
    container.className = 'toast-container';
    document.body.appendChild(container);
  }
  return container;
}

function processQueue() {
  while (queue.length > 0) {
    const first = queue[0];
    if (first.element && first.element.parentNode) return;
    queue.shift();
    renderToast(first);
  }
}

var MAX_VISIBLE = 3;

function announceLive(msg) {
  const el = document.getElementById('ariaLive');
  if (el) {
    el.textContent = '';
    requestAnimationFrame(function() {
      el.textContent = msg;
    });
  }
}

function renderToast(item) {
  const c = getContainer();
  announceLive(item.msg);
  var visible = c.querySelectorAll('.toast-show, .toast-enter');
  while (visible.length >= MAX_VISIBLE) {
    dismiss(visible[0]);
    visible = c.querySelectorAll('.toast-show, .toast-enter');
  }
  const el = document.createElement('div');
  el.className = 'toast toast-enter';
  el.textContent = item.msg;
  el.setAttribute('role', 'status');
  el.setAttribute('aria-live', 'polite');

  if (item.action) {
    const actionBtn = document.createElement('button');
    actionBtn.className = 'toast-action';
    actionBtn.textContent = item.action.label;
    actionBtn.onclick = function(e) {
      e.stopPropagation();
      item.action.onClick();
      dismiss(el);
    };
    el.appendChild(actionBtn);
  }

  c.appendChild(el);
  item.element = el;

  requestAnimationFrame(function() {
    if (el._dismissed) return;
    el.classList.remove('toast-enter');
    el.classList.add('toast-show');
  });

  const duration = item.duration || 3000;
  el._hideTimer = setTimeout(function() { dismiss(el); }, duration);
}

function dismiss(el) {
  if (el._dismissed) return;
  el._dismissed = true;
  clearTimeout(el._hideTimer);
  // Without toast-enter here, renderToast's while loop would count this one forever.
  el.classList.remove('toast-show', 'toast-enter');
  el.classList.add('toast-exit');
  setTimeout(function() {
    if (el.parentNode) el.parentNode.removeChild(el);
    processQueue();
  }, 300);
}

/** Show a toast notification. Accepts message string and optional duration (ms) or options object with duration/action. */
export function showToast(msg, durationOrOptions) {
  const item = {
    msg: String(msg),
    duration: 3000,
    action: null
  };

  if (typeof durationOrOptions === 'number') {
    item.duration = durationOrOptions;
  } else if (durationOrOptions && typeof durationOrOptions === 'object') {
    if (durationOrOptions.duration) item.duration = durationOrOptions.duration;
    if (durationOrOptions.action) item.action = durationOrOptions.action;
  }

  queue.push(item);
  processQueue();
}

/** Dismiss all visible toast notifications immediately. */
export function dismissAllToasts() {
  if (!container) return;
  const toasts = container.querySelectorAll('.toast');
  toasts.forEach(function(el) { dismiss(el); });
}
