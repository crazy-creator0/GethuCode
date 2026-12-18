const FOCUSABLE_SELECTOR = 'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

let trappedContainer = null;

export function announce(message) {
  var el = document.getElementById('ariaLive');
  if (el) {
    el.textContent = '';
    setTimeout(function() { el.textContent = message; }, 50);
  }
}
let lastFocusedBeforeTrap = null;
let keydownHandler = null;

/** Trap keyboard focus within a container element (for modals/dialogs). */
export function trapFocus(container) {
  if (trappedContainer) releaseFocus();
  trappedContainer = container;
  lastFocusedBeforeTrap = document.activeElement;
  const first = container.querySelector(FOCUSABLE_SELECTOR);
  if (first) first.focus();
  keydownHandler = (e) => {
    if (e.key !== 'Tab') return;
    const focusable = Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR));
    if (focusable.length === 0) {
      e.preventDefault();
      return;
    }
    const firstEl = focusable[0];
    const lastEl = focusable[focusable.length - 1];
    if (e.shiftKey) {
      if (document.activeElement === firstEl) {
        e.preventDefault();
        lastEl.focus();
      }
    } else {
      if (document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    }
  };
  document.addEventListener('keydown', keydownHandler);
}

/** Release a previously trapped focus and restore focus to the element that had it before trapping. */
export function releaseFocus() {
  if (keydownHandler) {
    document.removeEventListener('keydown', keydownHandler);
    keydownHandler = null;
  }
  if (lastFocusedBeforeTrap && typeof lastFocusedBeforeTrap.focus === 'function') {
    lastFocusedBeforeTrap.focus();
  }
  trappedContainer = null;
  lastFocusedBeforeTrap = null;
}
