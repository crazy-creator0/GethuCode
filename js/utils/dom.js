export const e = document.createElement.bind(document);
export const txt = document.createTextNode.bind(document);

/** HTML-escape a string (replace &, <, >, ", '). */
export function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
  });
}

/** Strip HTML tags from a string for safe plain-text display. */
export function sanitizeHtml(str) {
  var el = e('div');
  el.textContent = str;
  return el.innerHTML;
}


