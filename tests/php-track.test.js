// @vitest-environment node
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { URL as RealURL } from 'node:url';
import { PHP_EXERCISES } from '../js/data/phpExercises.js';
import { gradePhp, runPhp, tryLines, cleanOutput } from '../js/engine/php/core.js';
import { phpResultDoc } from '../js/engine/php/preview.js';
import { highlightPhp } from '../js/utils/phpHighlight.js';

globalThis.URL = RealURL; // tests/setup.js replaces it for the page tests
const { makePhp } = await import('../scripts/php_engine.mjs');

const md = fs.readFileSync('languages/php/lesson/tutorial.md', 'utf8').replace(/\r\n/g, '\n');
const chapters = md.split(/^## Chapter /m).slice(1);
const code = PHP_EXERCISES.filter(c => c.type === 'php-code');
const grade = (c, source) => gradePhp(makePhp, source, c.testCases);
/** PHP needs about 100 ms per start. Four at a time keep the test quick. */
async function all(list, work) {
  const queue = [...list], found = [];
  await Promise.all([1, 2, 3, 4].map(async () => { while (queue.length) { const r = await work(queue.shift()); if (r) found.push(r); } }));
  return found;
}

// [exercise, text in the solution, what a learner writes instead]: each one must be caught.
const WRONG = [
  ['c1-card', "mb_strlen($name)", "strlen($name)"],
  ['c1-card', "mb_strtoupper", "strtoupper"],
  ['c1-bill', "(int) round($sum * $taxPercent / 100)", "intdiv($sum * $taxPercent, 100)"],
  ['c2-price', 'min($count * 300, 100 * 250)', '$count * 300'],
  ['c2-price', 'min($count * 250, 500 * 180)', '$count * 250'],
  ['c2-bug', '!== false', '> 0'],
  ['c2-packs', '$cards + 24', '$cards'],
  ['c3-count', '    ksort($counts, SORT_STRING);\n', ''],
  ['c3-count', 'strtolower($text)', '$text'],
  ['c3-group', "if (!in_array($item, $bills[$customer]['items'], true)) {", 'if (true) {'],
  ['c3-top', "[$b['urgent'], ", "[$a['urgent'], "],
  ['c3-top', ", $a['sheets']]", ", 0]"],
  ['c4-label', 'substr($line, 0, $room)', '$line'],
  ['c4-pipe', '$value = $step($value);', '$value = $steps[0]($value);'],
  ['c4-once', '!array_key_exists($key, $saved)', '!isset($saved[$key])'],
  ['c4-once', 'serialize($args)', "implode(',', $args)"],
  ['c4-batches', "    if ($batch) {\n        yield $batch;\n    }\n", ''],
  ['c4-batches', "    if ($batch) {\n", '    if (true) {\n'],
  ['c4-batches', 'foreach ($rows as $row)', 'foreach (is_array($rows) ? $rows : iterator_to_array(new LimitIterator($rows, 0, 99)) as $row)'],
  ['c4-boxes', 'max($deepest, depth($thing))', 'depth($thing)'],
  ['c5-pair', "        if (isset($seen[$partner])) {\n            return [$seen[$partner], $i];\n        }\n        $seen[$length] ??= $i;", "        $seen[$length] ??= $i;\n        if (isset($seen[$partner])) {\n            return [$seen[$partner], $i];\n        }"],
  ['c5-window', 'max($start, ($lastSeen[$picture] ?? -1) + 1)', '($lastSeen[$picture] ?? $start - 1) + 1'],
  ['c5-brackets', "$open ? 'missing /' . array_pop($open) : 'ok'", "'ok'"],
  ['c5-brackets', "array_pop($open)) : 'ok'", "$open[0]) : 'ok'", 'skip'],
  ['c5-search', '>= $grams', '> $grams'],
  ['c5-merge', 'max($busy[$last][1], $end)', '$end'],
  ['c5-merge', '$start <= $busy[$last][1]', '$start < $busy[$last][1]'],
  ['c5-merge', '    sort($jobs);\n', ''],
  ['c5-heap', 'max($end, $when + $time)', '$when + $time'],
  ['c5-route', '        $next[$b][] = $a;\n', ''],
  ['c5-route', '$queue->dequeue()', '$queue->pop()'],
  ['c5-order', "            $needs[$name] ??= [];\n", ''],
  ['c5-order', '    ksort($needs);\n', ''],
  ['c6-money', '($i < $rest ? 1 : 0)', '0'],
  ['c6-money', 'public readonly int', 'public int'],
  ['c6-status', 'self::Ready => [self::Delivered]', 'self::Ready => [self::Delivered, self::Cancelled]'],
  ['c6-delivery', '$cost !== null &&', '$cost &&'],
  ['c6-delivery', '$grams + 999', '$grams'],
  ['c7-parse', 'is_string($count) && ctype_digit($count)', 'is_numeric($count)'],
  ['c7-parse', "is_string($data['customer'] ?? null) ? trim($data['customer']) : ''", "$data['customer'] ?? ''"],
  ['c7-list', 'array_values(array_filter($this->jobs, $keep))', 'array_filter($this->jobs, $keep)', 'same'],
  ['c8-retry', '$attempt >= $times', '$attempt > $times'],
  ['c8-retry', 'catch (TemporaryProblem $problem)', 'catch (Throwable $problem)'],
  ['c8-retry', ', previous: $problem', ''],
  ['c8-report', "'You are not allowed to do this'", '$e->getMessage()'],
  ['c8-report', "[500, 'Something went wrong']", '[500, $e->getMessage()]'],
  ['c8-report', 'basename($e->getFile())', '$e->getFile()'],
  ['c9-csv', `str_getcsv(rtrim($line, "\\r\\n"), ',', '"', '')`, `explode(',', rtrim($line, "\\r\\n"))`],
  ['c9-csv', '$line = substr($line, 3);', ''],
  ['c9-settings', '? $this->changed[$key] : $this->defaults[$key]', '? ($this->changed[$key] ?? $this->defaults[$key]) : $this->defaults[$key]'],
  ['c9-settings', '            unset($this->changed[$key]);\n', ''],
  ['c9-due', '$days > 0 || $isOff($day)', '$days > 0'],
  ['c9-order', '(?<size>a[0-6])\\s+', '(?<size>a[0-6]).*?'],
  ['c10-find', "str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $name)", '$name'],
  ['c10-find', "' AND city = ?';\n        $values[] = $city;", "\" AND city = '$city'\";"],
  ['c10-pay', '        $db->rollBack();\n', ''],
  ['c10-pay', ' AND sheets >= ?', ' AND ? >= 0'],
  ['c10-repo', 'sheets DESC, id', 'id'],
  ['c10-repo', "if ($update->rowCount() === 0) {", 'if (false) {'],
  ['c11-autoload', '    uksort($map, fn($a, $b) => strlen($b) <=> strlen($a));\n', ''],
  ['c11-tests', '[100000, 5000], ', ''],
  ['c11-tests', '[2000010, 200000], [9000000, 200000],', ''],
  ['c11-clock', '$this->clock->now() < $this->until[$code]', '$this->clock->now() <= $this->until[$code]'],
  ['c12-search', 'htmlspecialchars($text)', '$text'],
  ['c12-search', "is_string($_GET['q'] ?? null) ? trim($_GET['q']) : ''", "trim($_GET['q'] ?? '')"],
  ['c12-form', "true, 303", 'true, 302'],
  ['c12-form', "preg_replace('/\\s+/', ' ', $name)", '$name'],
  ['c12-form', 'mb_strlen($name) > 40', 'strlen($name) > 40'],
  ['c12-router', "preg_quote($path, '#')", "strtr($path, ['{' => '\\{', '}' => '\\}'])"],
  ['c12-router', 'array_map(rawurldecode(...), $params)', '$params'],
  ['c12-api', '!is_int($count)', '!is_numeric($count)'],
  ['c12-api', '$delete->rowCount() === 1', 'true'],
  ['c13-login', '$name = mb_strtolower($name);\n        if (mb_strlen', 'if (mb_strlen'],
  ['c13-login', '|| !$known', ''],
  ['c13-csrf', "!is_string($token) || !hash_equals($_SESSION['token'], $token)", "$token !== '' && !hash_equals($_SESSION['token'], (string) $token)"],
  ['c13-csrf', "htmlspecialchars($_SESSION['address'] ?? 'none')", "$_SESSION['address'] ?? 'none'"],
  ['c13-token', "$now < $content['exp']", "$now <= $content['exp']"],
  ['c13-token', "!hash_equals(hash_hmac('sha256', $body, $secret), $signature)", 'strlen($signature) !== 64'],
  ['c13-files', 'bin2hex(random_bytes(8))', "'0123456789abcdef'"],
  ['c14-container', '$this->objects[$class] ??= ', ''],
  ['c14-cache', "hash('sha256', $key)", "preg_replace('/\\W/', '-', $key)"],
  ['c14-cache', '($this->now)() < $until', '($this->now)() <= $until'],
  ['c14-queue', 'AND run_at <= ?', 'AND ? >= 0'],
  ['c14-queue', '$tries >= 3', '$tries > 3'],
  ['c15-invoice', '|| !ctype_digit($parts[1])', '|| !is_numeric($parts[1])'],
  ['c15-booking', 'starts < ? AND ends > ?)', 'starts <= ? AND ends >= ?)'],
  ['c15-booking', 'WHERE id = ? AND who = ?', "WHERE id = ? AND who <> ? || '!'"],
  ['c15-booking', '$from = max($from, $booking[\'ends\']);', "$from = $booking['ends'];", 'same'],
  ['c15-webhook', "if ($save->rowCount() === 1) {", 'if (true) {', 'same'],
  ['c15-webhook', "INSERT OR IGNORE INTO payments", 'INSERT INTO payments'],
  ['c15-webhook', "if ((int) $paise !== $message['paise']) {", 'if (false) {'],
  // The exercises of js/data/phpLabs.js
  ['c3-next', 'if ($job !== $urgent) {', 'if (true) {'],
  ['c3-next', ', 0, 3)', ', 0, 4)'],
  ['c3-next', '[$urgent, ...$others]', '[...$others, $urgent]'],
  ['c6-roll', 'private int $metres', 'public int $metres'],
  ['c6-roll', '$metres > $this->metres', '$metres >= $this->metres'],
  ['c6-roll', '$metres < 1', '$metres < 0'],
  ['c7-find', '    if (is_int($key)) {\n        return $customers[$key] ?? null;\n    }\n', '    if (isset($customers[$key])) {\n        return $customers[$key];\n    }\n'],
  ['c7-find', '=== $key', '== $key'],
  ['c7-find', '): ?array', '): array|false|null'],
  ['c8-machine', 'catch (RuntimeException $e)', 'catch (Throwable $e)'],
  ['c8-machine', "    } finally {\n        $machine->off();\n    }", "    }\n    $machine->off();"],
  ['c9-lines', '!== false', '!= false'],
  ['c9-lines', "if (trim($line) !== '') {", 'if (!empty(trim($line))) {'],
  ['c9-lines', "if (trim($line) !== '') {", "if ($line !== \"\\n\") {"],
  ['c10-ask', "'sheets' => (int) ", "'sheets' => "],
  ['c10-ask', ' ORDER BY item', ' ORDER BY SUM(sheets)'],
  ['c10-steps', '                $db->rollBack();\n', ''],
  ['c10-steps', '                throw $problem;\n', '                return $count;\n'],
  ['c10-steps', '            $count++;\n', ''],
  ['c12-visits', "parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH)", "$_SERVER['REQUEST_URI']"],
  ['c12-visits', "is_file('visits.json') ? json_decode(file_get_contents('visits.json'), true) : []", "json_decode(file_get_contents('visits.json'), true) ?? []"],
  ['c13-last', "htmlspecialchars($_GET['name'] ?? 'guest')", "$_GET['name'] ?? 'guest'"],
  ['c13-last', "    http_response_code(500);\n", ''],
  ['c13-last', "    echo 'Something went wrong';", '    echo $e->getMessage();'],
  ['c15-line', '%-10.10s', '%-10s'],
  ['c15-line', 'count($parts) !== 3', 'count($parts) < 3'],
  ['c15-line', '!ctype_digit($parts[2])', '!is_numeric($parts[2])'],
  ['c15-line', 'array_map(trim(...), explode(\';\', $line))', "explode(';', $line)"]
].filter(w => !w[3]);

describe('PHP track', () => {
  it('links every exercise once, from its own chapter, in order', () => {
    const links = [...md.matchAll(/\*\*→ Challenge: (.+?)\*\*/g)].map(m => m[1]);
    expect(links).toEqual(PHP_EXERCISES.map(c => c.title));
    for (const c of PHP_EXERCISES) expect(chapters[/c(\d+)-/.exec(c.id)[1] - 1], c.id).toContain('Challenge: ' + c.title + '**');
    expect(new Set(PHP_EXERCISES.map(c => c.id)).size).toBe(PHP_EXERCISES.length);
  });

  it('has one story, a lab plan and no empty table cells in each chapter', () => {
    expect(chapters).toHaveLength(15);
    chapters.forEach((ch, i) => {
      expect(ch.match(/> \[!story\]/g), 'story ' + (i + 1)).toHaveLength(1);
      const labs = [...ch.matchAll(/^### Lab ([\d.]+) — (.+)$/gm)].map(m => `| ${m[2]} | ${m[1]} |`);
      expect(labs.length).toBeGreaterThan(2);
      labs.forEach(row => expect(ch).toContain(row));
    });
  });

  it('gives hints and an explanation, except in the final check', () => {
    for (const c of PHP_EXERCISES) {
      if (c.assessment) expect(c.hints).toEqual([]);
      else expect(c.hints.length, c.id).toBeGreaterThan(1);
      expect(c.explanation && c.whyMatters, c.id).toBeTruthy();
      if (c.type === 'php-code') expect(c.demo || c.demoInput, c.id).toBeTruthy();
    }
  });

  // scripts/check_php.mjs (its own CI job) runs every solution and every starter, here and in native PHP.
  it('catches typical mistakes', async () => {
    expect(await all(WRONG, async ([id, find, instead]) => {
      const c = code.find(x => x.id === 'php-' + id);
      if (!c.solutionCode.includes(find)) return id + ': text not found: ' + find;
      return (await grade(c, c.solutionCode.replace(find, () => instead))).ok ? id + ': ' + find : null;
    })).toEqual([]);
  }, 120000);
});

describe('PHP engine', () => {
  it('ends a program with exit, reads STDIN and keeps the line numbers', async () => {
    expect((await runPhp(makePhp, '<?php\necho trim(fgets(STDIN));\nif (true) exit;\necho 2;', 'Mani\n')).out).toBe('Mani');
    expect((await runPhp(makePhp, '<?php\nexit("bye");')).out).toBe('bye');
    expect((await runPhp(makePhp, '<?php\n\necho $x;')).out).toContain('Undefined variable $x on line 3');
    expect((await runPhp(makePhp, 'echo 5;')).out).toBe('5');
  });

  it('sends requests, keeps files, cookies and the session, and cleans the rest', async () => {
    const { answers } = await runPhp(makePhp, `<?php
session_start();
$_SESSION['n'] = ($_SESSION['n'] ?? 0) + 1;
http_response_code(201);
echo $_SESSION['n'], $_POST['a'] ?? '-', $_GET['b'] ?? '-', file_get_contents('php://input'), $x ?? 'clean';
$x = 1;
// try: POST /?b=2 a=1
// try: GET /`);
    expect(answers.map(a => [a.status, a.out])).toEqual([[201, '112a=1clean'], [201, '2--clean']]);
  });

  it('calls the exception handler of the learner', async () => {
    expect((await runPhp(makePhp, '<?php\nset_exception_handler(fn($e) => print("caught " . $e->getMessage()));\nthrow new Exception("x");')).out).toBe('caught x');
  });

  it('reads the try lines and shortens messages', () => {
    expect(tryLines('// try: POST /a?b=1 {"c": 2} with X-Key: chai and Cookie: sid=1\n// try: GET /')).toEqual([
      { method: 'POST', url: '/a?b=1', body: '{"c": 2}', headers: { 'X-Key': 'chai', Cookie: 'sid=1' } }, { method: 'GET', url: '/', headers: {} }]);
    expect(cleanOutput('Uncaught Exception: x in /app/main.php:3\nStack trace:\n#0 {main}\n  thrown in /app/main.php on line 3\n')).toBe('Uncaught Exception: x on line 3\n');
  });

  it('shows output as text, and a page without scripts', () => {
    expect(phpResultDoc({ out: '<script>x</script>', err: '' })).toContain('&lt;script&gt;x');
    const page = phpResultDoc({ answers: [{ request: { method: 'GET', url: '/' }, status: 200, headers: [], out: '<b>"hi"</b>', page: true }] });
    expect(page).toContain('sandbox=""');
    expect(page.match(/<\/script>/g)).toHaveLength(1);
  });

  it('colours PHP without losing a letter', () => {
    const source = '<?php\n$a = "x // no comment"; // yes\n#[Attr]\necho <<<T\n  $a\n  T;\n';
    const html = highlightPhp(source, s => s);
    expect(html.replace(/<\/?span[^>]*>/g, '')).toBe(source);
    expect(html).toContain('<span class="hl-comment">// yes</span>');
    expect(html).toContain('<span class="hl-string">"x // no comment"</span>');
  });
});
