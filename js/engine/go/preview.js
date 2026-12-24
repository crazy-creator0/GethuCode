/** The result of a Go run as a page for the preview frame (js/engine/go/client.js gives the result). */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
/** Red for a crash and a failed test, green for a passed one. */
const text = s => esc(s.trimEnd()).replace(/^((?:panic|fatal error): .*| *--- FAIL.*|FAIL)$/gm, '<span class="bad">$1</span>').replace(/^( *--- PASS.*|PASS)$/gm, '<span class="ok">$1</span>');

const HIDDEN = /^(?:Content-Length|Date|X-Content-Type-Options)$/i;
function answer({ request, status, headers, out }) {
  const page = /text\/html/.test(headers['Content-Type'] || '');
  return '<div class="req">' + esc(request.method + ' ' + request.url) + (request.body ? ' <span class="note">' + esc(request.body) + '</span>' : '') + '</div>' +
    (status ? '<div class="' + (status < 400 ? 'ok' : 'bad') + '">' + status + '</div>' : '') +
    Object.entries(headers).filter(([k, v]) => !HIDDEN.test(k) && !(k === 'Content-Type' && /text\/(?:plain|html)/.test(v))).sort().map(([k, v]) => '<div class="note">' + esc(k + ': ' + v) + '</div>').join('') +
    (out.trim() ? '<div>' + text(out) + '</div>' : '') +
    // The page as the browser shows it. No scripts and no access to this site.
    (page ? '<iframe sandbox="" title="The page in the browser" srcdoc="' + esc('<meta charset="utf-8"><style>body{font:15px/1.5 system-ui,sans-serif;margin:10px 14px}</style>' + out) + '"></iframe>' : '');
}

function problem({ line, text: message, help, more }) {
  return '<div class="bad">' + (line ? 'main.go, line ' + line + ': ' : '') + esc(message) + '</div>' + (help ? '<div class="help">💡 ' + help + '</div>' : '') +
    (more ? '<div class="note">' + (more > 1 ? more + ' more errors' : '1 more error') + '. Fix this one first.</div>' : '');
}

export function goResultDoc(r) {
  const body = r.fail === 'engine' ? '<div class="bad">📡 Go could not load. Check your internet and press Run again.</div>'
    : r.fail ? (r.text ? '<div>' + text(r.text.slice(0, 3000)) + '</div>' : '') + '<div class="bad">✗ ' + esc(r.msg) + '</div>'
      : r.problem ? problem(r.problem)
        : (r.out ? '<div>' + text(r.tooMuch ? r.out.slice(0, 3000) : r.out) + '</div>' : '') +
          (r.answers || []).map(answer).join('') +
          (r.err ? '<div class="' + (r.answers ? 'note' : 'err') + '">' + text(r.err) + '</div>' : '') +
          (r.tooMuch ? '<div class="bad">✗ It printed without an end, so it was stopped.</div>' : '') +
          (r.code && !r.tooMuch ? '<div class="note">exit status ' + r.code + '</div>' : '') || '<div class="note">Finished. Nothing was printed.</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:12px 14px;background:#14181f;color:#d5dbe4;font:13.5px/1.6 ui-monospace,Menlo,Consolas,monospace}' +
    'div{white-space:pre-wrap;overflow-wrap:anywhere;tab-size:4}.bad{color:#ffb4ab}.req{color:#8ab4ff}.ok{color:#9ff0c9}.err{color:#f3d3a2}.help{font-family:system-ui,sans-serif;margin-top:6px}code{color:#9ff0c9}*+.req{margin-top:10px}.note{color:#8a93a3}' +
    'iframe{display:block;width:100%;box-sizing:border-box;height:140px;border:0;border-radius:6px;background:#fff;margin:6px 0}</style></head><body>' + body +
    '<script>(function(){var h=function(){parent.postMessage({gcVizHeight:document.documentElement.scrollHeight},"*")};addEventListener("load",h);h()})()<\/script></body></html>';
}
