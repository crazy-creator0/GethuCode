export const e = document.createElement.bind(document);
export const txt = document.createTextNode.bind(document);

/** HTML-escape a string (replace &, <, >, ", '). */
export function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
  });
}


