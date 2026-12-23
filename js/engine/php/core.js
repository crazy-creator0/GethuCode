/**
 * Runs PHP 8.4 (WebAssembly) for the lesson examples and the exercises. No DOM here: js/engine/php/worker.js uses it
 * in the browser, scripts/php_engine.mjs in Node.
 *
 * Every run gets a fresh PHP, as every request on a real server does. `make` returns { php, output } for one of them.
 * The learner's file is /app/main.php. Files that a request writes to /app are there for the next request.
 */

/** Loaded before the learner's file. exit() would end this PHP before we can ask for the status, so it becomes a throw. */
const BOOT = `
final class __Stop extends Error {}
function __stop($status = 0): never { if (is_string($status)) echo $status; throw new __Stop; }
function __ready(string $file): void {
  $tokens = token_get_all(file_get_contents($file));
  $new = '';
  foreach ($tokens as $i => $token) {
    $text = is_array($token) ? $token[1] : $token;
    if (is_array($token) && $token[0] === T_EXIT) {
      $next = $tokens[$i + 1] ?? '';
      if (is_array($next) && $next[0] === T_WHITESPACE) $next = $tokens[$i + 2] ?? '';
      $text = $next === '(' ? '\\\\__stop' : '\\\\__stop()';
    }
    $new .= $text;
  }
  file_put_contents($file, $new);
}
function __meta(): string {
  $error = error_get_last();
  $fatal = $error && ($error['type'] & (E_ERROR | E_PARSE | E_CORE_ERROR | E_COMPILE_ERROR));
  return json_encode(['status' => $fatal ? 500 : (http_response_code() ?: 200), 'headers' => headers_list(), 'fatal' => (bool) $fatal]);
}
/** What a call prints. For test cases. */
function printed(callable $work): string { ob_start(); try { $work(); } finally { $text = ob_get_clean(); } return trim($text); }
chdir('/app');
ini_set('html_errors', '0');
ini_set('session.save_path', '/app');
define('STDIN', fopen('/app/.stdin', 'r'));
define('STDERR', fopen('php://stderr', 'w'));
define('STDOUT', fopen('php://output', 'w'));
if (is_file('/app/main.php')) __ready('/app/main.php');
`;

const q = text => "'" + String(text).replace(/[\\']/g, '\\$&') + "'";
const phpArray = o => '[' + Object.entries(o).map(([k, v]) => q(k) + ' => ' + q(v)).join(', ') + ']';

/** Makes the messages of PHP short: no stack of our own files, and "line 3" instead of a path. */
export function cleanOutput(text) {
  return text
    .replace(/\n?Stack trace:\n(?:#\d+ .*\n)+(?: {2}thrown in .*\n?)?/g, '\n')
    .replace(/ in \/app\/main\.php:(\d+)/g, ' on line $1')
    .replace(/ in \/app\/main\.php on line/g, ' on line')
    .replace(/, called on line \d+ and defined/g, '')
    .replace(/, called in \/app\/main\.php on line (\d+) and defined on line \d+/g, ', called on line $1')
    .replace(/: PHP Request Startup: /g, ': ')
    .replace(/\/app\//g, '')
    .replace(/__stop\(\)/g, 'exit');
}

/** `// try: POST /orders {"tea": 2} with Cookie: a=1 and X-Key: b` lines of a web example. */
export function tryLines(source) {
  return [...source.matchAll(/^\/\/ try: ([A-Z]+) (\S+)(?: (?!with )(.*?))?(?: with (.+))?$/gm)].map(([, method, url, body, headers]) => ({
    method, url, ...(body ? { body } : {}),
    headers: Object.fromEntries((headers || '').split(' and ').filter(Boolean).map(h => { const i = h.indexOf(':'); return [h.slice(0, i).trim(), h.slice(i + 1).trim()]; }))
  }));
}

/** A body gets its Content-Type, as a browser or a client would send it. */
export function withType(headers, body) {
  const known = body === undefined || Object.keys(headers).some(h => h.toLowerCase() === 'content-type');
  return known ? headers : { ...headers, 'Content-Type': /^[[{"]/.test(body) ? 'application/json' : 'application/x-www-form-urlencoded' };
}

/** The superglobals of one request. */
function requestCode({ method = 'GET', url = '/', headers = {}, body }) {
  const [path, query = ''] = url.split('?');
  const all = withType(headers, body);
  const server = { REQUEST_METHOD: method, REQUEST_URI: url, QUERY_STRING: query, PATH_INFO: path, SCRIPT_NAME: '/main.php', REMOTE_ADDR: '127.0.0.1', HTTP_HOST: 'localhost' };
  for (const [name, value] of Object.entries(all)) {
    const key = name.toUpperCase().replace(/-/g, '_');
    server[key.startsWith('CONTENT_') ? key : 'HTTP_' + key] = value;
  }
  const form = body !== undefined && (server.CONTENT_TYPE || '').startsWith('application/x-www-form-urlencoded');
  return `$_SERVER = ${phpArray(server)} + $_SERVER; parse_str(${q(query)}, $_GET); $_POST = []; $_COOKIE = [];
${form && method === 'POST' ? `parse_str(${q(body)}, $_POST);` : ''}
foreach (array_filter(explode('; ', $_SERVER['HTTP_COOKIE'] ?? '')) as $__c) { [$__n, $__v] = explode('=', $__c, 2) + [1 => '']; $_COOKIE[$__n] = urldecode($__v); }
$_REQUEST = $_GET + $_POST; unset($__c, $__n, $__v);`;
}

/** Files of /app, so that the next request finds what this one has saved. */
function readFiles(fs, dir = '/app', found = {}) {
  for (const name of fs.readdir(dir)) {
    if (name === '.' || name === '..' || (dir === '/app' && (name === 'main.php' || name === '.stdin' || name === '.body'))) continue;
    const path = dir + '/' + name;
    if (fs.isDir(fs.stat(path).mode)) readFiles(fs, path, found);
    else found[path.slice(5)] = fs.readFile(path);
  }
  return found;
}
function writeFiles(fs, files) {
  for (const [name, content] of Object.entries(files)) {
    const parts = ('/app/' + name).split('/').slice(1, -1);
    let path = '';
    for (const part of parts) { path += '/' + part; if (!fs.analyzePath(path).exists) fs.mkdir(path); }
    fs.writeFile('/app/' + name, content);
  }
}

/** One PHP, one run of the learner's file. Resolves { out, err, code, status, headers, fatal, files, more }. */
async function once(make, source, { files = {}, stdin = '', request, after } = {}) {
  const { php, output } = await make(request);
  const fs = (await php.binary).FS;
  // The body of a request is read from php://input. This PHP has no web server in front, so it is a file.
  if (!/<\?(?:php|=)/.test(source)) source = '<?php ' + source;
  const main = request ? source.replace(/(['"])php:\/\/input\1/g, "'/app/.body'") : source;
  writeFiles(fs, { ...files, 'main.php': main, '.stdin': stdin, '.body': request?.body ?? '' });
  const code = await php.run('<?php ' + BOOT + (request ? requestCode(request) : '') + `
ob_start(null, 1 << 20);
try { require '/app/main.php'; } catch (__Stop) {} catch (Throwable $__e) {
  // This PHP does not call the learner's exception handler by itself.
  $__h = set_exception_handler(null);
  if (!$__h) throw $__e;
  try { $__h($__e); } catch (__Stop) {}
}
while (ob_get_level()) ob_end_flush();
if (session_status() === PHP_SESSION_ACTIVE) session_write_close();`);
  const out = output.take(), err = output.takeErrors();
  let meta = {}, more;
  try {
    await php.run('<?php echo __meta();');
    meta = JSON.parse(output.take() || '{}');
  } catch { /* PHP is gone after a crash */ }
  if (after) more = await after(php, output, code, meta);
  return { out: cleanOutput(out), err, code, status: meta.status, headers: meta.headers || [], fatal: !!meta.fatal, files: readFiles(fs), more };
}

/** Runs an example: its try lines when it has some, otherwise the file alone. */
export async function runPhp(make, source, stdin = '', files = {}) {
  const tries = tryLines(source);
  if (!tries.length) { const r = await once(make, source, { stdin, files }); return { out: r.out, err: r.err, fatal: r.fatal }; }
  let cookies = {};
  const answers = [];
  source = source.replace(/^\/\/ try: .*$/gm, ''); // the file can end in HTML, where a comment would be text
  for (const request of tries) {
    const jar = Object.entries(cookies).map(([k, v]) => k + '=' + v).join('; ');
    const headers = jar && !request.headers.Cookie ? { ...request.headers, Cookie: jar } : request.headers;
    const r = await once(make, source, { files, request: { ...request, headers } });
    files = r.files;
    cookies = newCookies(cookies, r.headers);
    const html = !r.headers.some(h => /^Content-Type:(?! text\/html)/i.test(h));
    answers.push({ request, status: r.status, headers: shown(r.headers), out: r.out, page: html && !r.fatal && /<[a-z]/i.test(r.out) });
  }
  return { answers };
}
const newCookies = (jar, headers) => {
  const next = { ...jar };
  for (const h of headers) {
    const m = /^Set-Cookie: ([^=]+)=([^;]*)(.*)$/i.exec(h);
    if (!m) continue;
    if (!m[2] || /Max-Age=0\b/i.test(m[3]) || m[2] === 'deleted') delete next[m[1]]; else next[m[1]] = m[2];
  }
  return next;
};
/** Headers worth showing: not the ones that every answer has. */
const shown = headers => headers.filter(h => !/^(X-Powered-By|Expires|Cache-Control: no-store, no-cache|Pragma|Content-Type: text\/html)/i.test(h));

function same(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b)) return false;
  const [x, y] = [Object.keys(a), Object.keys(b)];
  return x.length === y.length && x.every((k, i) => (Array.isArray(a) || k === y[i] || k in b) && same(a[k], b[k]));
}
const parsed = text => { try { return JSON.parse(text); } catch { return tidyHtml(text); } };
/** Line breaks and spaces between tags don't matter. */
const tidyHtml = text => typeof text === 'string' ? text.trim().replace(/>\s+</g, '><').replace(/\s+/g, ' ') : text;

/**
 * Grades an exercise. A test case has one of these:
 *   run       PHP code that returns a value. `expected` is that value, or with `error: true` the text "Class: message"
 *   stdout    what the file prints, with `stdin` as input
 *   web       a list of [method, url, body?, headers?]; `expected` is a list of [status, body, headers?] (JSON is read)
 *             TOKEN stands for the value of the hidden field `token` that the page has sent
 * `files` are there before the file runs. `hint` explains a failed test.
 */
export async function gradePhp(make, source, cases) {
  const results = [];
  const code = cases.filter(tc => tc.run !== undefined);
  // The cases with code share one PHP for the same start files: the learner's file is loaded once.
  const groups = new Map();
  for (const tc of code) { const key = JSON.stringify([tc.files, tc.stdin]); groups.set(key, [...(groups.get(key) || []), tc]); }
  for (const group of groups.values()) {
    const r = await once(make, source, { files: group[0].files, stdin: group[0].stdin, after: async (php, output, exit, meta) => {
      if (exit !== 0 || meta.fatal) return null;
      const found = [];
      for (const tc of group) {
        await php.run(`<?php echo "\\x01", (function () { ob_start(); try { $value = ['value' => (function () { ${tc.run} })()]; } catch (Throwable $e) { $value = ['threw' => $e::class . ': ' . $e->getMessage()]; } ob_end_clean(); return json_encode($value, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES | JSON_PARTIAL_OUTPUT_ON_ERROR); })();`);
        found.push(output.take());
      }
      return found;
    } });
    group.forEach((tc, i) => {
      const at = cases.indexOf(tc);
      if (!r.more) { results[at] = { pass: false, actual: r.out.trim() || r.err || 'The file did not finish.', expected: tc.expected, broken: true }; return; }
      const [notes, json] = (r.more[i] || '').split('\x01');
      if (json === undefined) { results[at] = { pass: false, actual: cleanOutput(r.more[i] || 'PHP stopped.').trim(), expected: tc.expected }; return; }
      const got = JSON.parse(json);
      const actual = tc.error || 'threw' in got ? got.threw ?? got.value : got.value;
      const pass = tc.error ? got.threw === tc.expected : 'value' in got && same(got.value, tc.expected);
      results[at] = { pass, actual: 'threw' in got && !tc.error ? 'Error: ' + got.threw : actual, expected: tc.expected, notes: cleanOutput(notes).trim() };
    });
  }
  for (const [at, tc] of cases.entries()) {
    if (tc.stdout !== undefined) {
      const r = await once(make, source, { files: tc.files, stdin: tc.stdin });
      const tidy = s => s.trim().split('\n').map(l => l.trimEnd()).join('\n');
      results[at] = { pass: tidy(r.out) === tidy(tc.stdout), actual: tidy(r.out), expected: tidy(tc.stdout) };
    } else if (tc.web) {
      let files = tc.files || {}, cookies = {};
      const got = [];
      let token = '';
      for (const [method, url, given, headers = {}] of tc.web) {
        const body = typeof given === 'string' ? given.replace('TOKEN', token) : given;
        const jar = Object.entries(cookies).map(([k, v]) => k + '=' + v).join('; ');
        const r = await once(make, source, { files, request: { method, url, body: typeof body === 'object' && body ? JSON.stringify(body) : body ?? undefined, headers: { ...(jar && { Cookie: jar }), ...headers } } });
        files = r.files;
        cookies = newCookies(cookies, r.headers);
        token = /name="token" value="([0-9a-f]{64})"/.exec(r.out)?.[1] || token;
        got.push([r.status, parsed(token ? r.out.replaceAll(token, 'TOKEN') : r.out), r.headers]);
      }
      const actual = got.map(([status, body, all], i) => {
        const want = tc.expected[i];
        return want.length > 2 ? [status, body, Object.keys(want[2]).reduce((o, k) => ({ ...o, [k]: all.filter(h => h.toLowerCase().startsWith(k.toLowerCase() + ':')).map(h => h.slice(k.length + 1).trim()).join(' | ') }), {})] : [status, body];
      });
      // null as the body: only the status counts, so any body is the expected one.
      const expected = tc.expected.map((want, i) => (want[1] === null ? [want[0], actual[i][1], ...want.slice(2)] : want));
      results[at] = { pass: actual.every((a, i) => a.every((v, n) => same(v, n === 1 ? tidyHtml(expected[i][n]) : expected[i][n]))), actual, expected };
    }
  }
  return { ok: results.every(r => r.pass), results: results.map((r, index) => ({ index, ...r })) };
}
