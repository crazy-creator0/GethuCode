export const e = tag => document.createElement(tag);
export const txt = text => document.createTextNode(text);

/** HTML-escape a string (replace &, <, >, ", '). */
export function escHtml(s) {
  return String(s).replace(/[&<>"']/g, function(c) {
    return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c];
  });
}


