/** The result of a PHP run as a page for the preview frame (js/engine/php/core.js gives the result). */
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const PROBLEM = /^((?:Warning|Notice|Deprecated|Fatal error|Parse error)(?::| on line).*)$/gm;
const text = s => esc(s.replace(/^\n+(?=(?:Warning|Notice|Deprecated|Fatal|Parse))/, '').replace(/\n{2,}(?=(?:Warning|Notice|Deprecated|Fatal error|Parse error): )/g, '\n').trimEnd()).replace(PROBLEM, '<span class="bad">$1</span>');

function answer({ request, status, headers, out, page }) {
  return '<div class="req">' + esc(request.method + ' ' + request.url) + (request.body ? ' <span class="note">' + esc(request.body) + '</span>' : '') + '</div>' +
    '<div class="' + (status < 400 ? 'ok' : 'bad') + '">' + status + '</div>' +
    headers.map(h => '<div class="note">' + esc(h) + '</div>').join('') +
    (out.trim() ? '<div>' + text(out) + '</div>' : '') +
    // The page as the browser shows it. No scripts and no access to this site.
    (page ? '<iframe sandbox="" title="The page in the browser" srcdoc="' + esc('<meta charset="utf-8"><style>body{font:15px/1.5 system-ui,sans-serif;margin:10px 14px}</style>' + out) + '"></iframe>' : '');
}

export function phpResultDoc(result) {
  const body = result.fail ? '<div class="bad">' + (result.fail === 'engine' ? '📡 PHP could not load. Check your internet and press Run again.' : '✗ ' + esc(result.msg)) + '</div>'
    : result.answers ? result.answers.map(answer).join('')
      : '<div>' + (text(result.out + (result.err ? '\n' + result.err : '')) || '<span class="note">Finished. Nothing was printed.</span>') + '</div>';
  return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>body{margin:0;padding:12px 14px;background:#14181f;color:#d5dbe4;font:13.5px/1.6 ui-monospace,Menlo,Consolas,monospace}' +
    'div{white-space:pre-wrap;overflow-wrap:anywhere}.bad{color:#ffb4ab}.req{color:#8ab4ff}.ok{color:#9ff0c9}*+.req{margin-top:10px}.note{color:#8a93a3}' +
    'iframe{display:block;width:100%;box-sizing:border-box;height:140px;border:0;border-radius:6px;background:#fff;margin:6px 0}</style></head><body>' + body +
    '<script>(function(){var h=function(){parent.postMessage({gcVizHeight:document.documentElement.scrollHeight},"*")};addEventListener("load",h);h()})()<\/script></body></html>';
}
