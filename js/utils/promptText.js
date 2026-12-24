const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

/** Prompt text with `code`, ```blocks``` and line breaks shown properly (everything escaped first). */
export function formatInline(text) {
  return esc(String(text || '')).replace(/`([^`]+)`/g, '<code>$1</code>');
}

export function formatPrompt(text) {
  var parts = String(text || '').split('```');
  return parts.map(function (part, i) {
    if (i % 2 === 1) return '<pre class="prompt-pre">' + esc(part.replace(/^[a-z]*\n/, '').replace(/\n$/, '')) + '</pre>';
    if (parts.length > 1) part = part.replace(i > 0 ? /^\n+/ : /$^/, '').replace(i < parts.length - 1 ? /\n+$/ : /$^/, '');
    var html = esc(part).replace(/`([^`]+)`/g, '<code>$1</code>').replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    // Lists and tables become real ones; a run of lines is taken together with the line breaks around it.
    // Tables wait in `tables` while the lists are made, otherwise a list below a table would land in its last cell.
    var tables = [];
    html = html.replace(/(?:^|\n)\|.+(?:\n\|.+)+/g, function (rows) {
      var cells = rows.trim().split('\n').filter(function (r) { return !/^\|[-| ]+\|$/.test(r); }).map(function (r) { return r.replace(/^\||\|$/g, '').split('|'); });
      tables.push('<table class="prompt-table">' + cells.map(function (row, k) { return '<tr>' + row.map(function (c) { return (k ? '<td>' : '<th>') + c.trim() + (k ? '</td>' : '</th>'); }).join('') + '</tr>'; }).join('') + '</table>');
      return '\n[[table ' + (tables.length - 1) + ']]';
    });
    html = html.replace(/\n*((?:^|\n)- .+(?:\n- .+)*)\n*/g, function (all, list) { return promptList('ul', list, /^- /); })
      .replace(/\n*((?:^|\n)1\. .+(?:\n\d+\. .+)*)\n*/g, function (all, list) { return promptList('ol', list, /^\d+\. /); })
      .replace(/\n*\[\[table (\d+)\]\]\n*/g, function (all, k) { return tables[k]; });
    return html.replace(/\n/g, '<br>');
  }).join('');
}

function promptList(tag, list, mark) {
  return '<' + tag + ' class="prompt-list">' + list.trim().split('\n').map(function (l) { return '<li>' + l.replace(mark, '') + '</li>'; }).join('') + '</' + tag + '>';
}
