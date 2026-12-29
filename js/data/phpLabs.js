/**
 * PHP track: one exercise for each lab that had none.
 * PHP_LABS: [id of the exercise that comes next in the lesson, the new exercise]. phpExercises.js puts them in place.
 */
import { P, M, C, T, E, W } from './phpKit.js';

export const PHP_LABS = [
  // ---------- 1 First Steps ----------
  ['kc-c1-quotes', M('kc-c1-where', ['server and browser'], 'What Does the Browser Get?', 'Many beginners hide their PHP code or are afraid that a password in it can be read. It helps to know exactly what leaves the server.',
    'A customer opens this page and clicks on "View page source". What do they see?', '<h1>Print Shop</h1>\n<?php\n$cost = 40; // what we pay ourselves\n$price = $cost * 2;\necho "<p>$price rupees</p>";',
    ['Only the heading and `<p>80 rupees</p>`', 'The heading and all of the PHP code, with the 40', 'The PHP code, but without the comment', 'Nothing, because PHP pages have no source'].map(t => t.replaceAll('`', '')),
    ['Where does PHP run?', 'The server sends what the program has **printed**.'],
    'PHP has done its work when the page leaves the server. The browser gets plain HTML and never learns about `$cost`. But if you print a secret with `echo`, everybody can read it.')],
  ['kc-c1-quotes', M('kc-c1-missing', ['extensions', 'php.ini'], 'It Worked on the Other Computer', 'On your PC it works, on the new one it doesn\'t. In most cases a single line in one file is missing.',
    'On your new computer, a program of yours stops with this message. The same file works on the old one, with the same version of PHP. What do you do?', 'PHP Fatal error:  Uncaught Error: Call to undefined function mb_strlen()',
    ['Switch on extension=mbstring in php.ini', 'Write a function mb_strlen yourself', 'Install PHP again with a newer version', 'Replace mb_strlen by strlen everywhere'],
    ['The name of the function is right, because the program works on the old computer.', 'Functions that begin with `mb_` come from an extension.'],
    'Many functions come from extensions that you can switch on and off. `php --ini` shows you where the file is, and `php -m` lists what is switched on. With `strlen` the message would be gone, but names with `é` or Tamil letters would be counted wrong.')],

  // ---------- 3 Arrays ----------
  ['c3-count', C('c3-next', ['lists', 'in_array', 'array_slice'], 'The Next Three Jobs', 'Move one to the front, don\'t lose anything, don\'t show anything twice: every "to do" list needs this.',
    'Write `nextJobs(array $jobs, string $urgent): array`.\n\n- The urgent job comes first, and then the others in their old order.\n- If the urgent job is in the list already, it moves to the front. It must not stand there twice.\n- Return at most **three** jobs, as a normal list with the keys 0, 1, 2.\n\nExample: `nextJobs([\'card\', \'poster\', \'banner\'], \'banner\')` gives `[\'banner\', \'card\', \'poster\']`.',
    `function nextJobs(array $jobs, string $urgent): array\n{\n    // Your code here\n    return $jobs;\n}\n`,
    P`function nextJobs(array $jobs, string $urgent): array
{
    $others = [];
    foreach ($jobs as $job) {
        if ($job !== $urgent) {
            $others[] = $job;
        }
    }
    return array_slice([$urgent, ...$others], 0, 3);
}
`,
    [T('a new job', "return nextJobs(['card', 'poster'], 'stamp');", ['stamp', 'card', 'poster']), T('it is in the list already', "return nextJobs(['card', 'poster', 'banner'], 'banner');", ['banner', 'card', 'poster']),
      T('in a short list, too', "return nextJobs(['card', 'poster'], 'poster');", ['poster', 'card']), T('never more than three', "return nextJobs(['a', 'b', 'c', 'd'], 'c');", ['c', 'a', 'b']), T('an empty list', "return nextJobs([], 'card');", ['card']), T('the keys are 0, 1, 2', "return array_keys(nextJobs(['card', 'poster', 'banner'], 'card'));", [0, 1, 2])],
    ['Build a new list: first the urgent one, then all that are different from it.', '`$others[] = $job;` adds at the end. `[$urgent, ...$others]` puts two lists together.', '`array_slice($list, 0, 3)` also works when there are only two.'],
    'With a new list you don\'t have to move anything. `array_filter` would work, too, but it keeps the old keys. Then you need `array_values` behind it, or your list has holes.', { difficulty: 'easy', demo: "print_r(nextJobs(['card', 'poster', 'banner'], 'banner'));" })],

  // ---------- 6 Classes ----------
  ['c6-money', C('c6-roll', ['classes', 'private', 'constructor'], 'A Roll of Paper', 'An object that protects its own numbers can\'t get into a wrong state. That is what classes are for.',
    'Write the class `Roll`. It is a roll of paper.\n\n- `new Roll(50)` is a roll with 50 metres. The number is in a **private** property `$metres`.\n- `cut(int $metres): void` cuts something off.\n- `left(): int` says how much is left.\n- For less than 1 metre, `cut` throws an `InvalidArgumentException` with the message `Cut at least 1 m`.\n- If there isn\'t enough, it throws a `RuntimeException`, for example `Only 3 m left`. The roll then stays as it was.',
    `final class Roll\n{\n    // Your code here\n}\n`,
    P`final class Roll
{
    public function __construct(private int $metres)
    {
    }

    public function cut(int $metres): void
    {
        if ($metres < 1) {
            throw new InvalidArgumentException('Cut at least 1 m');
        }
        if ($metres > $this->metres) {
            throw new RuntimeException("Only $this->metres m left");
        }
        $this->metres -= $metres;
    }

    public function left(): int
    {
        return $this->metres;
    }
}
`,
    [T('cut twice', '$r = new Roll(50); $r->cut(20); $r->cut(5); return $r->left();', 25), T('cut everything', '$r = new Roll(3); $r->cut(3); return $r->left();', 0), T('two rolls don\'t know each other', '$a = new Roll(10); $b = new Roll(10); $a->cut(4); return [$a->left(), $b->left()];', [6, 10]),
      E('not enough paper', '$r = new Roll(10); $r->cut(7); $r->cut(4);', 'RuntimeException: Only 3 m left'), T('after an error nothing is missing', '$r = new Roll(5); try { $r->cut(6); } catch (RuntimeException) { } return $r->left();', 5),
      E('0 metres', '(new Roll(5))->cut(0);', 'InvalidArgumentException: Cut at least 1 m'), T('nobody can reach the number from outside', "return (new ReflectionProperty('Roll', 'metres'))->isPrivate();", true)],
    ['`public function __construct(private int $metres) {}` declares the property and fills it.', '`$this->metres` is the property, `$metres` is the value that comes in.', 'Check first, change afterwards.'],
    'Because the property is private, the only way to the paper goes through `cut`, and `cut` checks everything. So a roll with -3 metres can\'t exist, wherever in the program somebody uses it.', { difficulty: 'easy', demo: '$roll = new Roll(10);\n$roll->cut(7);\necho $roll->left(), " m left\\n";' })],

  // ---------- 7 Types ----------
  ['c7-parse', C('c7-find', ['union types', 'nullable types'], 'Say What Can Come Back', 'With honest types, the editor and PHPStan warn you before a customer finds the mistake.',
    'Customers are stored like this: `[7 => [\'name\' => \'Mani\', \'phone\' => \'98400\'], ...]`. The key is the number of the customer.\n\nWrite `findCustomer(array $customers, int|string $key)` and give it the right **return type**.\n\n- An `int` is the number of the customer.\n- A `string` is the phone number.\n- Return the customer as an array, or `null` if there is none.\n\nA phone number such as `\'7\'` is never a customer number.',
    `function findCustomer(array $customers, int|string $key)\n{\n    // Your code here, and the return type in the line above\n    return $customers[$key];\n}\n`,
    P`function findCustomer(array $customers, int|string $key): ?array
{
    if (is_int($key)) {
        return $customers[$key] ?? null;
    }
    foreach ($customers as $customer) {
        if ($customer['phone'] === $key) {
            return $customer;
        }
    }
    return null;
}
`,
    [['by number', '7', { name: 'Mani', phone: '98400' }], ['by phone', "'44123'", { name: 'Divya', phone: '44123' }], ['nobody has this number', '99', null], ['nobody has this phone', "'000'", null], ['the text 7 is a phone number', "'7'", null], ['a phone number is compared exactly', "'098400'", null]]
      .map(([d, key, want]) => T(d, `return findCustomer([7 => ['name' => 'Mani', 'phone' => '98400'], 9 => ['name' => 'Divya', 'phone' => '44123']], ${key});`, want))
      .concat(T('the return type says: an array or null', "return (string) (new ReflectionFunction('findCustomer'))->getReturnType();", '?array')),
    ['`is_int($key)` tells you which of the two came.', 'As a key of an array, `\'7\'` and `7` are the same. So don\'t look into the array with a text.', '`?array` means: an array or `null`.'],
    '`int|string` says what may go in, `?array` says what comes out. Whoever calls the function sees the question mark and knows that they have to ask for `null`. And `===` compares phone numbers as text, so a zero at the front counts.', { demo: "print_r(findCustomer([7 => ['name' => 'Mani', 'phone' => '98400']], '98400'));" })],

  // ---------- 8 Errors ----------
  ['c8-empty', C('c8-machine', ['try', 'catch', 'finally'], 'The Machine Goes Off in Every Case', 'Close the file, free the lock, switch off the machine: some things must happen even when everything goes wrong.',
    'The class `Machine` is ready. Write `runJob(Machine $machine, callable $job): string`.\n\n- Switch the machine on, call `$job()` and return its text.\n- If the job throws a `RuntimeException`, return `stopped: ` and the message.\n- Every other error is a mistake in the program. Don\'t catch it, let it go on to the caller.\n- In **every** case the machine is switched off at the end, exactly once.',
    P`final class Machine
{
    public array $log = [];
    public function on(): void { $this->log[] = 'on'; }
    public function off(): void { $this->log[] = 'off'; }
}

function runJob(Machine $machine, callable $job): string
{
    // Your code here
    $machine->on();
    $text = $job();
    $machine->off();
    return $text;
}
`,
    P`final class Machine
{
    public array $log = [];
    public function on(): void { $this->log[] = 'on'; }
    public function off(): void { $this->log[] = 'off'; }
}

function runJob(Machine $machine, callable $job): string
{
    $machine->on();
    try {
        return $job();
    } catch (RuntimeException $e) {
        return 'stopped: ' . $e->getMessage();
    } finally {
        $machine->off();
    }
}
`,
    [T('everything is fine', "$m = new Machine; return [runJob($m, fn() => '100 cards'), $m->log];", ['100 cards', ['on', 'off']]), T('out of ink', "$m = new Machine; return [runJob($m, fn() => throw new RuntimeException('no ink')), $m->log];", ['stopped: no ink', ['on', 'off']]),
      E('a mistake in the program goes on', "runJob(new Machine, fn() => throw new LogicException('wrong plan'));", 'LogicException: wrong plan'), T('and the machine is off anyway', "$m = new Machine; try { runJob($m, fn() => throw new LogicException('x')); } catch (LogicException) { } return $m->log;", ['on', 'off'])],
    ['`finally` runs after a `return`, too.', 'Catch only `RuntimeException`, not `Throwable`.', 'Write `$machine->off()` only once, in `finally`.'],
    '`finally` is the promise "whatever happens". Without it, you would need `off()` in three places, and the third one is the one that everybody forgets. An unknown error isn\'t swallowed, so you will hear about it.', { demo: "$m = new Machine;\necho runJob($m, fn() => throw new RuntimeException('no ink')), \"\\n\", implode(', ', $m->log);" })],

  // ---------- 9 Files ----------
  ['c9-csv', C('c9-lines', ['fopen', 'fgets', 'false'], 'Line by Line', 'A log file can be bigger than the memory of your server. Whoever reads it line by line doesn\'t care.',
    'Write `countJobs(string $file): int`. It counts the lines in which something stands.\n\n- Empty lines, and lines with only spaces, don\'t count.\n- A line with only a `0` **does** count.\n- The last line may have no line break at the end.\n- If the file doesn\'t exist, throw a `RuntimeException` with the message `No file: jobs.txt` (with the name that came in).\n\nRead with `fopen` and `fgets`, so that it also works with files of many gigabytes.',
    P`function countJobs(string $file): int
{
    $count = 0;
    $handle = fopen($file, 'r');
    while ($line = fgets($handle)) {
        $count++;
    }
    fclose($handle);
    return $count;
}
`,
    P`function countJobs(string $file): int
{
    if (!is_file($file)) {
        throw new RuntimeException("No file: $file");
    }
    $count = 0;
    $handle = fopen($file, 'r');
    while (($line = fgets($handle)) !== false) {
        if (trim($line) !== '') {
            $count++;
        }
    }
    fclose($handle);
    return $count;
}
`,
    [T('three jobs', "return countJobs('jobs.txt');", 3, { files: { 'jobs.txt': 'card\nposter\nbanner\n' } }), T('empty lines in between', "return countJobs('jobs.txt');", 2, { files: { 'jobs.txt': '\ncard\n\n   \nposter\n\n' } }), T('a 0 counts, also as the last line', "return countJobs('jobs.txt');", 3, { files: { 'jobs.txt': '0\ncard\n0' } }),
      T('an empty file', "return countJobs('jobs.txt');", 0, { files: { 'jobs.txt': '' } }), E('no such file', "return countJobs('old.txt');", 'RuntimeException: No file: old.txt')],
    ['`fgets` gives `false` at the end of the file. Compare with `!== false`.', '`trim($line)` removes spaces and the line break.', '`empty(\'0\')` is true. Compare with `\'\'`.'],
    'The text `"0"` counts as false in PHP. That is why this bug sleeps for months, until one line holds only a 0. `fgets` keeps one line in memory, `file()` would load all of them at once.', { difficulty: 'easy', demo: "file_put_contents('jobs.txt', \"card\\n\\n0\");\necho countJobs('jobs.txt');" })],

  // ---------- 10 Databases ----------
  ['c10-find', C('c10-ask', ['PDO', 'fetchColumn', 'FETCH_KEY_PAIR'], 'Three Questions to the Database', 'One number, one sum, one small table: this is what every start page of a shop asks.',
    'The table `orders` has the columns `id`, `item` and `sheets`. Write `overview(PDO $db): array`. It returns:\n\n- `orders`: how many orders there are, as an `int`\n- `sheets`: all sheets together, as an `int`. Without orders it is `0`\n- `items`: the sheets for each item, sorted by the name of the item, for example `[\'card\' => 150, \'poster\' => 5]`\n\nLet the **database** count and sum up. Don\'t fetch all rows into PHP.',
    P`function overview(PDO $db): array
{
    // Your code here
    return ['orders' => 0, 'sheets' => 0, 'items' => []];
}
`,
    P`function overview(PDO $db): array
{
    return [
        'orders' => (int) $db->query('SELECT COUNT(*) FROM orders')->fetchColumn(),
        'sheets' => (int) $db->query('SELECT SUM(sheets) FROM orders')->fetchColumn(),
        'items' => $db->query('SELECT item, SUM(sheets) FROM orders GROUP BY item ORDER BY item')->fetchAll(PDO::FETCH_KEY_PAIR),
    ];
}
`,
    [['three orders', "('poster', 5), ('card', 100), ('card', 50)", { orders: 3, sheets: 155, items: { card: 150, poster: 5 } }], ['one order', "('banner', 2)", { orders: 1, sheets: 2, items: { banner: 2 } }]]
      .map(([d, rows, want]) => T(d, `$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT NOT NULL, sheets INT NOT NULL)'); $db->exec("INSERT INTO orders (item, sheets) VALUES ${rows}"); return overview($db);`, want))
      .concat(T('no orders yet: 0 and not null', "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT NOT NULL, sheets INT NOT NULL)'); return json_encode(overview($db));", '{"orders":0,"sheets":0,"items":[]}'),
        T('sorted by name', "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT NOT NULL, sheets INT NOT NULL)'); $db->exec(\"INSERT INTO orders (item, sheets) VALUES ('poster', 1), ('banner', 9), ('card', 5)\"); return array_keys(overview($db)['items']);", ['banner', 'card', 'poster'])),
    ['`fetchColumn()` gives one single value.', '`SUM` over nothing is `NULL` in SQL. `(int) null` is `0`.', '`SELECT item, SUM(sheets) FROM orders GROUP BY item ORDER BY item`, and then `fetchAll(PDO::FETCH_KEY_PAIR)`.'],
    'With a million orders, the database sends three small answers instead of a million rows. `FETCH_KEY_PAIR` makes the first column the key and the second one the value, exactly the form that you need.', { difficulty: 'easy', demo: "$db = new PDO('sqlite::memory:');\n$db->exec('CREATE TABLE orders (id INTEGER PRIMARY KEY, item TEXT, sheets INT)');\n$db->exec(\"INSERT INTO orders (item, sheets) VALUES ('card', 100), ('poster', 5)\");\nprint_r(overview($db));" })],
  ['c11-autoload', C('c10-steps', ['migrations', 'transactions'], 'A Step That Fails Halfway', 'The deploy stops in the middle, and the database is half old, half new. With a transaction this can\'t happen.',
    'Now one step can have **several** SQL lines: `[1 => [\'CREATE ...\', \'CREATE ...\'], 2 => [\'ALTER ...\']]`. The function below runs them, but when a line fails, the lines before it stay in the database.\n\nRepair `migrate(PDO $db, array $steps): int`.\n\n- Each step is all or nothing. If one of its lines fails, the whole step is undone, and the exception goes on to the caller.\n- Steps that were finished before stay.\n- `PRAGMA user_version` holds the number of the last finished step.\n- It returns how many steps it has done **this time**.',
    P`function migrate(PDO $db, array $steps): int
{
    $done = (int) $db->query('PRAGMA user_version')->fetchColumn();
    $count = 0;
    foreach ($steps as $number => $lines) {
        if ($number > $done) {
            $db->exec("PRAGMA user_version = $number");
            foreach ($lines as $sql) {
                $db->exec($sql);
            }
            $count++;
        }
    }
    return $count;
}
`,
    P`function migrate(PDO $db, array $steps): int
{
    $done = (int) $db->query('PRAGMA user_version')->fetchColumn();
    $count = 0;
    foreach ($steps as $number => $lines) {
        if ($number > $done) {
            $db->beginTransaction();
            try {
                foreach ($lines as $sql) {
                    $db->exec($sql);
                }
                $db->exec("PRAGMA user_version = $number");
                $db->commit();
            } catch (Throwable $problem) {
                $db->rollBack();
                throw $problem;
            }
            $count++;
        }
    }
    return $count;
}
`,
    [T('two steps, and then nothing more to do', "$db = new PDO('sqlite::memory:'); $steps = [1 => ['CREATE TABLE a (x)', 'CREATE TABLE b (x)'], 2 => ['CREATE TABLE c (x)']]; return [migrate($db, $steps), migrate($db, $steps)];", [2, 0]),
      T('only the new step runs', "$db = new PDO('sqlite::memory:'); migrate($db, [1 => ['CREATE TABLE a (x)']]); return migrate($db, [1 => ['CREATE TABLE a (x)'], 2 => ['CREATE TABLE b (x)']]);", 1),
      T('a failed step leaves nothing behind', "$db = new PDO('sqlite::memory:'); try { migrate($db, [1 => ['CREATE TABLE a (x)'], 2 => ['CREATE TABLE b (x)', 'CREATE NONSENSE']]); $e = 'no exception'; } catch (PDOException) { $e = 'exception'; } return [$e, $db->query('SELECT name FROM sqlite_master ORDER BY name')->fetchAll(PDO::FETCH_COLUMN), (int) $db->query('PRAGMA user_version')->fetchColumn(), $db->inTransaction()];", ['exception', ['a'], 1, false]),
      T('after the repair it goes on', "$db = new PDO('sqlite::memory:'); try { migrate($db, [1 => ['CREATE TABLE a (x)', 'CREATE NONSENSE']]); } catch (PDOException) { } return [migrate($db, [1 => ['CREATE TABLE a (x)', 'CREATE TABLE b (x)']]), (int) $db->query('PRAGMA user_version')->fetchColumn()];", [1, 1])],
    ['`$db->beginTransaction()` before the first line of a step, `$db->commit()` after the last one.', 'In `catch` first `rollBack()`, and then throw the same exception again.', 'The number of the step belongs into the same transaction, behind the lines.'],
    'Each step gets its own transaction, so what is finished stays, and what is broken leaves no trace. This works with SQLite and PostgreSQL. MySQL can\'t undo a `CREATE TABLE`, so there you put only **one** change into each step.', { demo: "$db = new PDO('sqlite::memory:');\necho migrate($db, [1 => ['CREATE TABLE a (x)'], 2 => ['CREATE TABLE b (x)']]), ' steps';" })],

  // ---------- 11 Tools ----------
  ['c12-search', M('kc-c11-green', ['PHPStan', 'tools'], 'Green Tests, Hidden Bug', 'Tests check the cases that you have thought of. Other tools find what you have forgotten.',
    'All tests are green, but nobody has written a test for an order without a customer. Which tool warns you about this function anyway?', '/** Orders from the counter have no customer: then it is null. */\nfunction greeting(?Customer $customer): string\n{\n    return \'Hello \' . $customer->name;\n}',
    ['PHPStan', 'PHPUnit', 'Pint', 'composer audit'],
    ['The question mark in `?Customer` says something that the last line forgets.', 'Which tool reads the types without running the program?'],
    'PHPStan reads the code and sees: `$customer` can be `null`, and `null` has no name. PHPUnit only knows the cases that somebody has written. Pint takes care of spaces, and `composer audit` looks for known holes in packages.')],

  // ---------- 12 Web ----------
  ['c12-search', C('c12-visits', ['requests', 'files', 'REQUEST_URI'], 'How Often Was This Page Opened?', 'PHP forgets everything after each request. Here you build the smallest memory there is.',
    'Write a page that counts how often each path was opened. It prints the path and the number:\n\n```\n/menu: 2\n```\n\n- `/menu` and `/menu?page=2` are the same page.\n- `/` and `/menu` have their own numbers.\n- Save the numbers as JSON in the file `visits.json`. At the first visit there is no file yet, and there must be no warning.',
    P`$visits = [];
$path = $_SERVER['REQUEST_URI'];
$visits[$path] = ($visits[$path] ?? 0) + 1;
echo $path, ': ', $visits[$path];
`,
    P`$visits = is_file('visits.json') ? json_decode(file_get_contents('visits.json'), true) : [];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$visits[$path] = ($visits[$path] ?? 0) + 1;
file_put_contents('visits.json', json_encode($visits), LOCK_EX);
echo $path, ': ', $visits[$path];
`,
    [W('the first visit', [['GET', '/']], [[200, '/: 1']]), W('it goes on counting', [['GET', '/menu'], ['GET', '/menu'], ['GET', '/menu']], [[200, '/menu: 1'], [200, '/menu: 2'], [200, '/menu: 3']]), W('every path has its own number', [['GET', '/'], ['GET', '/menu'], ['GET', '/']], [[200, '/: 1'], [200, '/menu: 1'], [200, '/: 2']]),
      W('what stands behind the ? doesn\'t count', [['GET', '/menu?page=2'], ['GET', '/menu']], [[200, '/menu: 1'], [200, '/menu: 2']])],
    ['`json_decode($text, true)` gives an array.', '`is_file(\'visits.json\')` tells you if there is a file already.', '`parse_url($address, PHP_URL_PATH)` cuts off what stands behind the `?`.'],
    'The variable dies with the request, the file stays. For two visitors at the very same moment a file isn\'t enough: both read 5, and both write 6. A database with `visits = visits + 1` does that right.', { demo: '// try: GET /\n// try: GET /menu?page=2\n// try: GET /menu' })],

  // ---------- 13 Security ----------
  ['c14-container', C('c13-last', ['security', 'headers', 'XSS'], 'The Last Look', 'Ten minutes before you go live, you read your page with the eyes of an attacker. Here is a page with three open doors.',
    'The page works, but it isn\'t ready for the internet. Close the three doors:\n\n1. The name from the address is printed as it comes. Somebody can send HTML in it.\n2. When something goes wrong, visitors read the message of the exception. They should get the status **500** and only `Something went wrong`.\n3. Every answer, also the one with the error, needs the header `X-Content-Type-Options: nosniff`.\n\nWithout a name the page says `Hello guest`. The function `openToday` stays as it is.',
    P`function openToday(string $day): string
{
    if ($day === 'holiday') {
        throw new RuntimeException('SQLSTATE[HY000]: user shop, password tea123');
    }
    return 'open';
}

try {
    $state = openToday($_GET['day'] ?? 'monday');
    $name = $_GET['name'] ?? 'guest';
    echo "<p>Hello $name, we are $state</p>";
} catch (RuntimeException $e) {
    echo $e->getMessage();
}
`,
    P`function openToday(string $day): string
{
    if ($day === 'holiday') {
        throw new RuntimeException('SQLSTATE[HY000]: user shop, password tea123');
    }
    return 'open';
}

header('X-Content-Type-Options: nosniff');
try {
    $state = openToday($_GET['day'] ?? 'monday');
    $name = htmlspecialchars($_GET['name'] ?? 'guest');
    echo "<p>Hello $name, we are $state</p>";
} catch (RuntimeException $e) {
    error_log($e->getMessage());
    http_response_code(500);
    echo 'Something went wrong';
}
`,
    [W('a normal visit', [['GET', '/?name=Mani'], ['GET', '/']], [[200, '<p>Hello Mani, we are open</p>', { 'X-Content-Type-Options': 'nosniff' }], [200, '<p>Hello guest, we are open</p>']]), W('HTML in the name does nothing', [['GET', '/?name=%3Cscript%3Ealert(1)%3C/script%3E']], [[200, '<p>Hello &lt;script&gt;alert(1)&lt;/script&gt;, we are open</p>']]),
      W('no secrets in the error', [['GET', '/?day=holiday']], [[500, 'Something went wrong', { 'X-Content-Type-Options': 'nosniff' }]])],
    ['`htmlspecialchars` belongs around everything that comes from outside.', '`http_response_code(500)` sets the status.', 'A header must be sent before the first `echo`. Put it above the `try`.'],
    'The message of an exception is for you. It belongs into the log (`error_log`), because it can tell a stranger the names of users, tables and folders. The header stands above the `try`, so that it is there in every case.', { demo: '// try: GET /?name=Mani\n// try: GET /?name=<b>x</b>\n// try: GET /?day=holiday' })],

  // ---------- 14 Laravel ----------
  ['kc-c14-eager', M('kc-c14-validate', ['Laravel', 'validation'], 'An Order for a Mug', 'Validation is the doorman of your program. You have to know what happens behind it, and what doesn\'t.',
    'An app sends `{"item": "mug", "count": 5}` to `POST /orders` and asks for JSON. What happens?', "public function store(Request $request)\n{\n    $data = $request->validate([\n        'item' => ['required', 'in:card,poster,banner'],\n        'count' => ['required', 'integer', 'min:1'],\n    ]);\n    $order = Order::create($data);\n    return response()->json($order, 201);\n}",
    ['The app gets 422 with a message for item, and nothing is saved', 'The app gets 201, and the order is saved with an empty item', 'The app gets 500, because validate throws an exception', 'The app gets 201, but only the count is saved in the database'],
    ['Is a mug in the list of the first rule?', '`validate` never comes back when a check fails.'],
    '`validate` throws an exception, and Laravel turns it into the right answer: 422 with the messages for an API, or back to the form for a browser. The line with `Order::create` never runs. So everything behind `validate` can trust `$data`.')],
  ['c15-invoice', M('kc-c14-workers', ['PHP-FPM', 'capacity'], 'How Many Visitors at Once?', '"The site is slow on Sundays" is often a simple calculation that nobody has made.',
    'PHP-FPM runs 20 processes. One request takes 100 ms, and one process needs 50 MB. How many requests can the server answer in a second, and how much memory do the processes need?', '; pool.d/www.conf\npm = static\npm.max_children = 20',
    ['200 requests, 1 GB', '20 requests, 1 GB', '200 requests, 50 MB', '2000 requests, 100 MB'],
    ['How many requests of 100 ms does **one** process manage in a second?', 'Every process needs its own memory.'],
    'One process does 10 requests per second, 20 of them do 200. The memory is 20 × 50 MB = 1 GB. For more visitors you can take more processes, if there is memory, or make the request faster. With 50 ms instead of 100 ms it is 400 at once, and it costs nothing.')],

  // ---------- 15 Alone ----------
  ['c15-invoice', C('c15-line', ['small steps', 'printf', 'borders'], 'One Line of the Invoice', 'Nobody writes an invoice printer in one go. You write one line, and then you ask what could go wrong with it.',
    'Go on from the example of the lab. Write `invoiceLine(string $line): string`. The text `poster;3;1250` means: 3 posters for 1250 paise each. Do it step by step, and run after each step:\n\n1. The normal case: the item in 10 places on the left, the count in 4 places on the right, the sum in rupees in 11 places on the right.\n2. Spaces around the parts don\'t matter.\n3. An item with more than 10 letters is cut after 10.\n4. If there aren\'t exactly three parts, or if count or price isn\'t a whole number of 0 or more, throw an `InvalidArgumentException` with the message `Bad line: ` and the text that came in.\n\nThis comes out for `poster;3;1250`:\n\n```\nposter       3      37.50\n```',
    P`function invoiceLine(string $line): string
{
    [$item, $count, $paise] = explode(';', $line);
    // Your code here
    return $item;
}
`,
    P`function invoiceLine(string $line): string
{
    $parts = array_map(trim(...), explode(';', $line));
    if (count($parts) !== 3 || !ctype_digit($parts[1]) || !ctype_digit($parts[2])) {
        throw new InvalidArgumentException("Bad line: $line");
    }
    [$item, $count, $paise] = $parts;
    return sprintf('%-10.10s%4d%11s', $item, $count, number_format($count * $paise / 100, 2));
}
`,
    [T('the normal case', "return invoiceLine('poster;3;1250');", 'poster       3      37.50'), T('spaces around the parts', "return invoiceLine(' card ; 100;250 ');", 'card       100     250.00'), T('a long name', "return invoiceLine('wedding invitation;1;99');", 'wedding in   1       0.99'),
      T('a big sum', "return invoiceLine('banner;20;150000');", 'banner      20  30,000.00'), T('nothing ordered', "return invoiceLine('card;0;250');", 'card         0       0.00'),
      E('a part is missing', "return invoiceLine('card;3');", 'InvalidArgumentException: Bad line: card;3'), E('one part too many', "return invoiceLine('card;3;250;x');", 'InvalidArgumentException: Bad line: card;3;250;x'), E('a count below zero', "return invoiceLine('card;-3;250');", 'InvalidArgumentException: Bad line: card;-3;250'), E('a price with a dot', "return invoiceLine('card;3;2.50');", 'InvalidArgumentException: Bad line: card;3;2.50')],
    ['`sprintf` gives you the text, `printf` prints it at once. `%-10s` fills with spaces on the right, `%4d` on the left.', '`%-10.10s` means: 10 places, and at most 10 letters.', '`ctype_digit(\'-3\')` and `ctype_digit(\'2.50\')` are both false.'],
    'You began with one line that works. Every rule after it was small, and you always knew which step had broken something. The project in the next lab is the same work, only with more lines.', { demo: "echo invoiceLine('poster;3;1250'), \"\\n\", invoiceLine('card;100;250');" })],
  ['', M('kc-c15-way', ['request lifecycle', 'overview'], 'From the Address to the Page', 'This is a favourite question in job interviews. Whoever can answer it knows where to look when something is broken.',
    'Somebody types the address of your shop and presses Enter. Which order is right?', '1  PHP asks the database and prints HTML\n2  the browser asks for the IP address of the name (DNS)\n3  nginx gives the request to a PHP-FPM process\n4  the browser draws the page and fetches CSS and pictures\n5  the browser opens a connection and sends the request',
    ['2, 5, 3, 1, 4', '5, 2, 3, 1, 4', '2, 5, 1, 3, 4', '2, 3, 5, 4, 1'],
    ['What does the browser need before it can call anybody?', 'PHP can\'t begin before somebody has given it the request.'],
    'Name, connection, web server, PHP, browser. When a page doesn\'t work, go through this chain: does the name lead to the right server? Does nginx answer? What does the PHP log say? Does the browser show an error in the network tab? So you find the broken link step by step.')]
];
