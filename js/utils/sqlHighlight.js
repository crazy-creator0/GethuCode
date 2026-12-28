// SQL syntax colours. One pass over the raw code, like javaHighlight.js.
const word = list => '\\b(?:' + list + ')\\b';
const TOKEN = new RegExp([
  "(--.*|/\\*[\\s\\S]*?(?:\\*/|$))",
  "('(?:''|[^'])*')",
  '(?<=\\b(?:FROM|JOIN|UPDATE|INTO|TABLE|REFERENCES)\\s+)(?!SELECT\\b|IF\\b|SET\\b)([A-Z_]\\w*)',
  '(' + word('DELETE|DROP|TRUNCATE|ALTER|REMOVE') + ')',
  '(' + word('JOIN|LEFT|RIGHT|INNER|OUTER|CROSS|ON|NATURAL') + ')',
  '(' + word('COUNT|SUM|AVG|MAX|MIN|COALESCE|IFNULL|NOW|DATE|LENGTH|UPPER|LOWER|TRIM|ROUND|ABS|GROUP_CONCAT|CONCAT|SUBSTR|REPLACE|CAST|DATEDIFF|EXTRACT') + ')',
  '(' + word('AND|OR|NOT|IN|BETWEEN|LIKE|IS|NULL|EXISTS|HAVING|UNION|ALL|ANY|SOME|ASC|DESC|CASE|WHEN|THEN|ELSE|END') + ')',
  '(' + word('SELECT|FROM|WHERE|ORDER BY|GROUP BY|LIMIT|OFFSET|AS|DISTINCT|INSERT INTO|INTO|VALUES|UPDATE|SET|CREATE TABLE|PRIMARY KEY|FOREIGN KEY|REFERENCES|INDEX|TABLE|WITH|RECURSIVE|EXPLAIN|DESCRIBE|SHOW|USE') + ')',
  '(\\b\\d+(?:\\.\\d+)?\\b)'
].join('|'), 'gi');
// The groups of the pattern, in the same order
const CLASSES = ['hl-comment', 'hl-sql-string', 'hl-sql-table', 'hl-sql-delete', 'hl-sql-join', 'hl-sql-func', 'hl-sql-ops', 'hl-sql-select', 'hl-sql-number'];

export function highlightSql(code, escape) {
  let html = '';
  let last = 0;
  for (const m of code.matchAll(TOKEN)) {
    const kind = m.slice(1).findIndex(g => g !== undefined);
    html += escape(code.slice(last, m.index)) + `<span class="${CLASSES[kind]}">${escape(m[0])}</span>`;
    last = m.index + m[0].length;
  }
  return html + escape(code.slice(last));
}
