/**
 * PHP track. `php-code` runs in real PHP (js/engine/php/core.js explains the test cases: run, stdout, web).
 * `demo` is added to the learner's file when they press ▶ Run my code.
 * Order here = order of the links in languages/php/lesson/tutorial.md. scripts/check_php.mjs repeats every solution in native PHP.
 */
const P = String.raw; // PHP code keeps its backslashes
const ex = (id, type, difficulty, concepts, title, whyMatters, prompt) => ({ id: 'php-' + id, track: 'php', type, difficulty, concepts, title, whyMatters, prompt });
const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation, o = {}) => Object.assign(ex(id, 'mcq', 'medium', concepts, title, whyMatters, prompt),
  { code: code.split('\n'), options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation }, o.assessment ? { assessment: true } : {});
const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'spot', 'medium', concepts, title, whyMatters, prompt), { code: code.split('\n'), answerLine, hints, explanation }, o.assessment ? { assessment: true } : {});
/** o: { difficulty, assessment, demo, demoInput, demoFiles } */
const C = (id, concepts, title, whyMatters, prompt, starter, solution, testCases, hints, explanation, o = {}) =>
  Object.assign(ex(id, 'php-code', o.difficulty || 'medium', concepts, title, whyMatters, prompt), { starterCode: '<?php\n' + starter, solutionCode: '<?php\n' + solution, testCases, hints, explanation },
    o.assessment ? { assessment: true } : {}, o.demo ? { demo: o.demo } : {}, o.demoInput ? { demoInput: o.demoInput } : {}, o.demoFiles ? { demoFiles: o.demoFiles } : {});
const T = (description, run, expected, more) => ({ description, run, expected, ...more });
const E = (description, run, expected) => ({ description, run, expected, error: true });
const O = (description, stdin, stdout) => ({ description, stdin, stdout });
const W = (description, web, expected, more) => ({ description, web, expected, ...more });

export const PHP_EXERCISES = [
  // ---------- 1 First Steps ----------
  M('kc-c1-quotes', ['strings', 'quotes'], 'Two Kinds of Quotes', 'One wrong pair of quotes and your customer reads `$name` instead of their name.',
    'What does this print?', `$name = 'Thara';\necho 'Hello $name';\necho " / ";\necho "Hello $name";`,
    ['Hello $name / Hello Thara', 'Hello Thara / Hello Thara', 'Hello Thara / Hello $name', 'An error, because of the single quotes'],
    ['Only one kind of quotes looks inside for variables.', 'Try it in the lab above.'],
    'Double quotes put the value of a variable into the text. Single quotes print exactly what is written.'),
  C('c1-card', ['STDIN', 'strings', 'mb_strtoupper'], 'A Visiting Card', 'Reading, cleaning and printing text is the first half of every program.',
    'Two lines come in: a name and a phone number. Both can have spaces at the start or the end.\n\nPrint a card like this. The line of dashes is as long as the name:\n\n```\nRAVI KUMAR\n----------\nPhone: 98400 12345\n```\n\nNames can hold letters like `é`, so count letters, not bytes.',
    `$name = fgets(STDIN);\n$phone = fgets(STDIN);\n\n// Your code here\n`,
    P`$name = trim(fgets(STDIN));
$phone = trim(fgets(STDIN));

echo mb_strtoupper($name), "\n";
echo str_repeat('-', mb_strlen($name)), "\n";
echo "Phone: $phone\n";
`,
    [O('a plain name', 'Ravi Kumar\n98400 12345\n', 'RAVI KUMAR\n----------\nPhone: 98400 12345'),
      O('spaces around both', '  Mani  \n  44 123 \n', 'MANI\n----\nPhone: 44 123'),
      O('letters with an accent', 'Renée\n1\n', 'RENÉE\n-----\nPhone: 1')],
    ['`fgets` keeps the line break at the end. `trim` removes it.', '`strlen(\'é\')` is 2. There is a function that starts with `mb_` for this.', '`str_repeat(\'-\', 5)` gives five dashes.'],
    'Input from outside always gets cleaned first. The `mb_` functions count letters. The old ones count bytes, and that breaks as soon as a name isn\'t plain English.', { difficulty: 'easy', demoInput: 'Renée Joseph\n98400 12345\n' }),
  C('c1-bill', ['integers', 'number_format', 'money'], 'Money Without Surprises', 'Amounts that are one paisa wrong cost trust. Shops count in the smallest coin, as a whole number.',
    'Write `billText(int $pricePaise, int $count, int $taxPercent): string`.\n\n- The price is in **paise** (100 paise = 1 rupee).\n- The tax is rounded to whole paise, half goes up.\n- Return the total like this: `Rs 1,234.50`',
    `function billText(int $pricePaise, int $count, int $taxPercent): string\n{\n    // Your code here\n}\n`,
    P`function billText(int $pricePaise, int $count, int $taxPercent): string
{
    $sum = $pricePaise * $count;
    $tax = (int) round($sum * $taxPercent / 100);
    return 'Rs ' . number_format(($sum + $tax) / 100, 2);
}
`,
    [T('100 cards for Rs 2.50 each, 18 % tax', 'return billText(250, 100, 18);', 'Rs 295.00'),
      T('no tax', 'return billText(1999, 1, 0);', 'Rs 19.99'),
      T('a big order has a comma', 'return billText(123450, 10, 0);', 'Rs 12,345.00'),
      T('the tax is rounded: 5 % of 1.10 is 5.5 paise', 'return billText(110, 1, 5);', 'Rs 1.16'),
      T('only the tax is rounded: 5 % of 0.29 is 1.45 paise', 'return billText(29, 1, 5);', 'Rs 0.30')],
    ['First the sum in paise, then the tax in paise, then the total.', '`round` gives a float. Put `(int)` in front.', '`number_format($rupees, 2)` writes the comma and two digits.'],
    'As long as you calculate, stay with whole paise. Only the text for the customer is in rupees.', { difficulty: 'easy', demo: 'echo billText(250, 100, 18);' }),

  // ---------- 2 Decisions and Loops ----------
  M('kc-c2-falsy', ['truthiness'], 'What Counts as Nothing?', 'A field with "0" in it was filled in. Many forms forget that.',
    'Somebody types `0` into the field "How many colours?". What is printed?', `$colours = '0'; // text, as from a form\nif ($colours) {\n    echo 'filled in';\n} else {\n    echo 'empty';\n}`,
    ['empty, because the text "0" counts as false', 'filled in, because it is a text with one letter', 'filled in, because only null counts as false', 'An error, because a text is not a bool'],
    ['PHP turns the value into true or false first.', 'The table in the lab lists all values that count as false.'],
    '`"0"` is the only text besides the empty text that counts as false. Ask exactly what you mean: `if ($colours !== \'\')`.'),
  C('c2-price', ['match', 'conditions'], 'The Price Goes Down', 'Price lists with steps are in every shop, and mistakes sit exactly at the borders.',
    'The price for one visiting card depends on how many somebody orders:\n\n| Cards | Paise for one card |\n|---|---|\n| 1 to 99 | 300 |\n| 100 to 499 | 250 |\n| 500 and more | 180 |\n\nWrite `cardPrice(int $count): int`. It returns the price for **all** cards together in paise. For 0 or less throw an `InvalidArgumentException` with the message `Count must be at least 1`.\n\nAnd one rule from Thara: nobody pays more for fewer cards. If the next step costs less in total, take that total. (99 cards would cost 29700, but 100 cost 25000. So 99 cards cost 25000.)',
    `function cardPrice(int $count): int\n{\n    // Your code here\n}\n`,
    P`function cardPrice(int $count): int
{
    if ($count < 1) {
        throw new InvalidArgumentException('Count must be at least 1');
    }
    return match (true) {
        $count >= 500 => $count * 180,
        $count >= 100 => min($count * 250, 500 * 180),
        default => min($count * 300, 100 * 250),
    };
}
`,
    [T('10 cards', 'return cardPrice(10);', 3000), T('exactly 100 and exactly 500', 'return [cardPrice(100), cardPrice(500)];', [25000, 90000]),
      T('99 cards cost as much as 100', 'return cardPrice(99);', 25000), T('83 is still cheaper alone, 84 is not', 'return [cardPrice(83), cardPrice(84)];', [24900, 25000]),
      T('499 cards cost as much as 500, 1000 are normal', 'return [cardPrice(499), cardPrice(1000)];', [90000, 180000]),
      E('refuses 0', 'return cardPrice(0);', 'InvalidArgumentException: Count must be at least 1')],
    ['`match (true) { $count >= 500 => ..., ... }` takes the first line that is true.', '`min($a, $b)` gives the smaller of two amounts.', 'Compare with the cheapest order of the next step: 100 cards or 500 cards.'],
    'Test price lists at the borders: 99, 100, 499, 500. This is where mistakes live.', { demo: 'foreach ([10, 99, 100, 499, 500] as $n) echo $n, " cards: ", cardPrice($n), "\\n";' }),
  C('c2-bug', ['strpos', 'comparison'], 'Fix the Search That Misses the First Word', 'This bug is as old as PHP and still in a lot of code.',
    'The function should say if an order text contains a word, without caring about big and small letters. Customers report: "It never finds the word when it is the **first** one."\n\nFind the bug and fix it.',
    `function mentions(string $text, string $word): bool\n{\n    if (stripos($text, $word)) {\n        return true;\n    }\n    return false;\n}\n`,
    P`function mentions(string $text, string $word): bool
{
    return stripos($text, $word) !== false;
}
`,
    [T('in the middle', "return mentions('100 posters, urgent', 'URGENT');", true), T('at the start', "return mentions('Urgent: 100 posters', 'urgent');", true), T('not there', "return mentions('100 posters', 'urgent');", false)],
    ['What does `stripos` return if the word is at the very beginning?', '`0` counts as false. So 0 and false have to be told apart.', 'Compare with `!== false`.'],
    '`stripos` answers with a position, and the first position is 0. Since PHP 8 there is also `str_contains`, which answers with true or false.', { difficulty: 'easy', demo: "var_dump(mentions('Urgent: 100 posters', 'urgent'));" }),
  C('c2-packs', ['loops', 'intdiv', 'greedy'], 'Pack the Boxes', 'Giving change, packing parcels, splitting work: the same loop does all of it.',
    'Cards are packed in boxes of 500, 100 and 25. Write `packs(int $cards): array`. It uses as few boxes as possible and big boxes first. The last box may be half empty.\n\nReturn only the sizes that are used: `packs(630)` is `[500 => 1, 100 => 1, 25 => 2]`. For 0 it is `[]`.\n\nThink about 80: it needs 4 boxes of 25, but **one** box of 100 is less work. So `packs(80)` is `[100 => 1]`. In the same way `packs(480)` is `[500 => 1]`.',
    `function packs(int $cards): array\n{\n    $sizes = [500, 100, 25];\n    // Your code here\n}\n`,
    P`function packs(int $cards): array
{
    $sizes = [500, 100, 25];
    // First fill the smallest boxes, then change 4 small ones into a big one.
    $small = intdiv($cards + 24, 25);
    $packs = [];
    foreach ($sizes as $size) {
        $count = intdiv($small * 25, $size);
        if ($count > 0) {
            $packs[$size] = $count;
            $small -= $count * intdiv($size, 25);
        }
    }
    return $packs;
}
`,
    [T('630 cards', 'return packs(630);', { 500: 1, 100: 1, 25: 2 }), T('80 cards: one box of 100', 'return packs(80);', { 100: 1 }), T('480 cards: one box of 500', 'return packs(480);', { 500: 1 }),
      T('1 card needs a box, too', 'return packs(1);', { 25: 1 }), T('1000 cards', 'return packs(1000);', { 500: 2 }), T('nothing to pack', 'return packs(0);', [])],
    ['How many small boxes of 25 would be needed? Round up.', '`intdiv(630, 500)` is 1. The rest goes to the next size.', 'With 20 small boxes = 500 cards you can go through the sizes from big to small.'],
    'Rounding up with whole numbers is `intdiv($n + 24, 25)`. After rounding up first, the simple loop "big ones first" gives the best answer.', { demo: 'print_r(packs(630));' }),

  // ---------- 3 Arrays ----------
  C('c3-count', ['arrays', 'associative arrays', '??'], 'Count the Orders', 'Counting by key is the most used trick with arrays. You will need it every week.',
    'Write `countWords(string $text): array`. It counts how often each word appears.\n\n- Big and small letters are the same: `Poster` and `poster` are one word.\n- Only letters and digits belong to a word.\n- The most frequent word comes first. With the same count, sort by the alphabet.',
    `function countWords(string $text): array\n{\n    // Your code here\n}\n`,
    P`function countWords(string $text): array
{
    $counts = [];
    foreach (preg_split('/[^a-z0-9]+/', strtolower($text), -1, PREG_SPLIT_NO_EMPTY) as $word) {
        $counts[$word] = ($counts[$word] ?? 0) + 1;
    }
    ksort($counts, SORT_STRING);
    arsort($counts);
    return $counts;
}
`,
    [T('counts and ignores big letters', "return countWords('Poster, card, poster!');", { poster: 2, card: 1 }),
      T('the order of the keys', "return implode(' ', array_keys(countWords('poster banner card poster card')));", 'card poster banner'),
      T('numbers are words, too', "return countWords('A4 a4 10');", { a4: 2, 10: 1 }), T('no words', "return countWords(' ... ');", [])],
    ['`preg_split(\'/[^a-z0-9]+/\', ...)` cuts at everything that isn\'t a letter or digit. The flag `PREG_SPLIT_NO_EMPTY` leaves out empty parts.', '`$counts[$word] ?? 0` is 0 for a new word.', 'Sorting in PHP keeps the old order when two values are equal. So first `ksort`, then `arsort`.'],
    'Since PHP 8.0 sorting is stable: equal entries keep their order. So you can sort twice, the less important rule first.', { demo: "print_r(countWords('Poster, card, poster! Banner'));" }),
  C('c3-group', ['nested arrays', 'grouping'], 'One Bill for Each Customer', 'Rows from a database come one by one. People want them in groups.',
    'Write `billsByCustomer(array $jobs): array`. A job looks like `[\'customer\' => \'Mani\', \'item\' => \'poster\', \'paise\' => 5000]`.\n\nReturn one entry per customer, in the order in which they first appear:\n\n`[\'Mani\' => [\'items\' => [\'poster\', \'card\'], \'total\' => 7500], ...]`\n\nAn item that a customer ordered twice is listed only once, but both prices count.',
    `function billsByCustomer(array $jobs): array\n{\n    // Your code here\n}\n`,
    P`function billsByCustomer(array $jobs): array
{
    $bills = [];
    foreach ($jobs as ['customer' => $customer, 'item' => $item, 'paise' => $paise]) {
        $bills[$customer] ??= ['items' => [], 'total' => 0];
        if (!in_array($item, $bills[$customer]['items'], true)) {
            $bills[$customer]['items'][] = $item;
        }
        $bills[$customer]['total'] += $paise;
    }
    return $bills;
}
`,
    [T('two customers', "$j = fn($c, $i, $p) => ['customer' => $c, 'item' => $i, 'paise' => $p]; return billsByCustomer([$j('Mani', 'poster', 5000), $j('Divya', 'card', 100), $j('Mani', 'card', 2500)]);",
      { Mani: { items: ['poster', 'card'], total: 7500 }, Divya: { items: ['card'], total: 100 } }),
      T('the same item twice', "$j = ['customer' => 'Mani', 'item' => 'card', 'paise' => 100]; return billsByCustomer([$j, $j]);", { Mani: { items: ['card'], total: 200 } }),
      T('no jobs', 'return billsByCustomer([]);', [])],
    ['Make the empty bill when a customer appears for the first time.', '`$bills[$name] ??= [...]` only sets it if nothing is there yet.', '`$list[] = $x` adds to the end, also deep inside: `$bills[$name][\'items\'][] = $item`.'],
    '`??=` and `[]` do the whole job. In SQL the same idea is called `GROUP BY`.', { demo: "print_r(billsByCustomer([['customer' => 'Mani', 'item' => 'poster', 'paise' => 5000], ['customer' => 'Mani', 'item' => 'card', 'paise' => 2500]]));" }),
  C('c3-top', ['usort', 'spaceship'], 'What Is Printed Next?', 'Almost every list on a screen is sorted by more than one rule.',
    'Write `nextJobs(array $jobs, int $limit): array`. A job looks like `[\'id\' => 7, \'urgent\' => false, \'due\' => \'2026-12-24\', \'sheets\' => 300]`.\n\nSort like this and return only the **ids** of the first `$limit` jobs:\n\n1. urgent jobs first\n2. then the earlier date\n3. then the job with fewer sheets',
    `function nextJobs(array $jobs, int $limit): array\n{\n    // Your code here\n}\n`,
    P`function nextJobs(array $jobs, int $limit): array
{
    usort($jobs, fn($a, $b) => [$b['urgent'], $a['due'], $a['sheets']] <=> [$a['urgent'], $b['due'], $b['sheets']]);
    return array_column(array_slice($jobs, 0, $limit), 'id');
}
`,
    [T('urgent before early', "$j = fn($id, $u, $d, $s) => ['id' => $id, 'urgent' => $u, 'due' => $d, 'sheets' => $s]; return nextJobs([$j(1, false, '2026-12-01', 5), $j(2, true, '2026-12-30', 5)], 5);", [2, 1]),
      T('date, then sheets', "$j = fn($id, $u, $d, $s) => ['id' => $id, 'urgent' => $u, 'due' => $d, 'sheets' => $s]; return nextJobs([$j(1, false, '2026-12-05', 10), $j(2, false, '2026-12-05', 9), $j(3, false, '2026-11-30', 90)], 5);", [3, 2, 1]),
      T('only as many as asked', "$j = fn($id) => ['id' => $id, 'urgent' => false, 'due' => '2026-12-05', 'sheets' => $id]; return nextJobs([$j(3), $j(1), $j(2)], 2);", [1, 2]),
      T('no jobs', 'return nextJobs([], 3);', [])],
    ['`$a <=> $b` is -1, 0 or 1. `usort` needs exactly that.', 'Two arrays of the same length can be compared with `<=>`, too: first entry, then second.', 'For "true first", swap `$a` and `$b` in that one place.'],
    'Comparing two lists with `<=>` writes all rules in one line, in their order. Dates like 2026-12-05 sort correctly as text.', { demo: "print_r(nextJobs([['id' => 1, 'urgent' => false, 'due' => '2026-12-01', 'sheets' => 5], ['id' => 2, 'urgent' => true, 'due' => '2026-12-30', 'sheets' => 5]], 2));" }),
  M('kc-c3-filter', ['array_filter', 'json'], 'The List That Became an Object', 'This one has broken many mobile apps after a small change on the server.',
    'An app expects a JSON **list**. After this change it crashes. What does the server send now?', `$jobs = [10, 0, 30];\n$jobs = array_filter($jobs, fn($n) => $n > 0);\necho json_encode($jobs);`,
    ['{"0":10,"2":30}, because array_filter keeps the old keys', '[10,30], the app must have another problem', '[10,null,30]', '[10,0,30], because array_filter does not change the array'],
    ['Which keys do 10 and 30 have after the filter?', 'JSON lists have no gaps. What can `json_encode` do then?'],
    'The key 1 is missing, so it isn\'t a list any more. `array_values(...)` gives new keys 0, 1, 2.'),
  S('c3-ref', ['references', 'foreach'], 'The Last Price Is Wrong', 'References that stay alive change values far away from their place.',
    'Prices go up by 10. After the second loop the last price is wrong: 110, 210, **210**. Which line should be followed by `unset($price);`?',
    `$prices = [100, 200, 300];\nforeach ($prices as &$price) {\n    $price += 10;\n}\nforeach ($prices as $price) {\n    echo $price, "\\n";\n}\nprint_r($prices);`, 3,
    ['What is `$price` after the first loop? Look at the `&`.', 'The second loop writes into `$price` each time. Where does it write to?'],
    'After the first loop `$price` still points to the last entry. The second loop writes every value into it. End the reference right after the loop with `unset($price)`, or don\'t use `&` at all: `array_map(fn($p) => $p + 10, $prices)`.'),

  // ---------- 4 Functions ----------
  C('c4-label', ['default values', 'named arguments', 'variadics'], 'Labels in Every Shape', 'Good function parameters save the reader a trip to the manual.',
    'Write this function:\n\n`function label(array $lines, int $width = 20, string $border = \'*\', bool $center = false): string`\n\nIt returns a frame around the lines:\n\n```\n********\n* Mani *\n* 12   *\n********\n```\n\n- `$width` is the width of the **whole** frame. Each line is filled with spaces.\n- Text that is too long is cut.\n- With `$center` the text stands in the middle. If the space can\'t be shared equally, the bigger part is on the right.\n- Lines are joined with `"\\n"`, without one at the end.',
    `function label(array $lines, int $width = 20, string $border = '*', bool $center = false): string\n{\n    // Your code here\n}\n`,
    P`function label(array $lines, int $width = 20, string $border = '*', bool $center = false): string
{
    $room = $width - 4;
    $edge = str_repeat($border, $width);
    $rows = array_map(
        fn($line) => $border . ' ' . str_pad(substr($line, 0, $room), $room, ' ', $center ? STR_PAD_BOTH : STR_PAD_RIGHT) . ' ' . $border,
        $lines
    );
    return implode("\n", [$edge, ...$rows, $edge]);
}
`,
    [T('two lines', "return explode(\"\\n\", label(['Mani', '12'], width: 8));", ['********', '* Mani *', '* 12   *', '********']),
      T('width 20 without saying it', "return array_map('strlen', explode(\"\\n\", label(['A'])));", [20, 20, 20]),
      T('another border, in the middle', "return explode(\"\\n\", label(['abc'], 10, center: true, border: '#'));", ['##########', '#  abc   #', '##########']),
      T('too long', "return explode(\"\\n\", label(['Visiting cards'], 9))[1];", '* Visit *'),
      T('no lines', "return label([], 4, '=');", '====\n====')],
    ['How much room is left for text when the border and one space on each side are gone?', '`str_pad` fills up, `substr` cuts.', '`str_pad(..., STR_PAD_BOTH)` puts the text in the middle.'],
    'With named arguments a call explains itself: `label($lines, center: true)`. Everybody sees what `true` means.', { difficulty: 'easy', demo: "echo label(['Thara Print Shop', 'Sivakasi'], 24, center: true);" }),
  C('c4-pipe', ['closures', 'callable', 'array_reduce'], 'A Chain of Small Steps', 'Middleware, filters, text cleaning: all of them are functions in a row.',
    'Write `pipe(callable ...$steps): Closure`. It returns a new function. This function gives its value to the first step, the result to the second step and so on.\n\n`$slug = pipe(\'trim\', \'strtolower\', fn($s) => str_replace(\' \', \'-\', $s));`\n\n`$slug(\' Wedding Card \')` is `wedding-card`. Without steps the value comes back unchanged.',
    `function pipe(callable ...$steps): Closure\n{\n    // Your code here\n}\n`,
    P`function pipe(callable ...$steps): Closure
{
    return function (mixed $value) use ($steps): mixed {
        foreach ($steps as $step) {
            $value = $step($value);
        }
        return $value;
    };
}
`,
    [T('three steps', "return pipe('trim', 'strtolower', fn($s) => str_replace(' ', '-', $s))(' Wedding Card ');", 'wedding-card'),
      T('the order matters', 'return [pipe(fn($x) => $x + 1, fn($x) => $x * 10)(1), pipe(fn($x) => $x * 10, fn($x) => $x + 1)(1)];', [20, 11]),
      T('no steps', 'return pipe()(5);', 5), T('can be used twice', "$up = pipe('strtoupper', 'strrev'); return [$up('ab'), $up('cd')];", ['BA', 'DC'])],
    ['`...$steps` gives you an array of functions.', 'Return a `function ($value) use ($steps) { ... }`.', 'Inside: a loop that writes the result back into `$value`.'],
    'Small functions that take one value and return one value fit together like pipes. Since PHP 8.5 there is an operator for it: `$x |> trim(...) |> strtolower(...)`.', { demo: "echo pipe('trim', 'strtolower', fn($s) => str_replace(' ', '-', $s))(' Wedding Card ');" }),
  C('c4-once', ['closures', 'memoization', 'static'], 'Remember the Answer', 'The fastest work is the work you don\'t do a second time.',
    'Write `remember(callable $fn): Closure`. The new function calls `$fn` only when it sees the arguments for the first time. After that it returns the saved answer.\n\nBe careful: `null` and `false` are answers, too. And `f(1)` isn\'t the same as `f(\'1\')`.',
    `function remember(callable $fn): Closure\n{\n    // Your code here\n}\n`,
    P`function remember(callable $fn): Closure
{
    $saved = [];
    return function (mixed ...$args) use ($fn, &$saved): mixed {
        $key = serialize($args);
        if (!array_key_exists($key, $saved)) {
            $saved[$key] = $fn(...$args);
        }
        return $saved[$key];
    };
}
`,
    [T('calls the function once', '$n = 0; $f = remember(function ($x) use (&$n) { $n++; return $x * 2; }); return [$f(4), $f(4), $n];', [8, 8, 1]),
      T('other arguments, other answer', 'return (function () { $f = remember(fn($a, $b) => $a - $b); return [$f(5, 3), $f(3, 5)]; })();', [2, -2]),
      T('null is remembered, too', '$n = 0; $f = remember(function () use (&$n) { $n++; return null; }); $f(); $f(); return $n;', 1),
      T('1 and "1" are different', "$f = remember(fn($x) => gettype($x)); return [$f(1), $f('1')];", ['integer', 'string']),
      T('two functions do not share', '$a = remember(fn($x) => $x + 1); $b = remember(fn($x) => $x + 2); return [$a(1), $b(1)];', [2, 3])],
    ['The saved answers live outside of the inner function: `use (&$saved)`.', 'You need one text as a key for all arguments. `serialize` also writes the type.', '`isset` says no to a saved `null`. `array_key_exists` doesn\'t.'],
    'A closure with `use (&$saved)` has its own small memory. Only do this with functions that always give the same answer for the same arguments.', { demo: '$f = remember(function ($x) { echo "calculating...\\n"; return $x * 2; });\necho $f(4), "\\n", $f(4);' }),
  C('c4-batches', ['generators', 'yield'], 'A Million Rows, a Few at a Time', 'Without generators a big export needs all the memory of the server.',
    'Write the generator `batches(iterable $rows, int $size): Generator`. It gives arrays with `$size` rows each. The last one may be smaller. It must never read more rows than it needs for the next batch.',
    `function batches(iterable $rows, int $size): Generator\n{\n    // Your code here\n    yield from [];\n}\n`,
    P`function batches(iterable $rows, int $size): Generator
{
    $batch = [];
    foreach ($rows as $row) {
        $batch[] = $row;
        if (count($batch) === $size) {
            yield $batch;
            $batch = [];
        }
    }
    if ($batch) {
        yield $batch;
    }
}
`,
    [T('five rows in twos', 'return iterator_to_array(batches([1, 2, 3, 4, 5], 2));', [[1, 2], [3, 4], [5]]), T('no empty batch at the end', 'return iterator_to_array(batches([1, 2, 3, 4], 2));', [[1, 2], [3, 4]]),
      T('no rows, no batch', 'return iterator_to_array(batches([], 2));', []),
      T('reads only what it needs', '$read = 0; $rows = (function () use (&$read) { while (true) { $read++; yield $read; } })(); foreach (batches($rows, 3) as $batch) return [$batch, $read];', [[1, 2, 3], 3])],
    ['Collect rows in `$batch`. When it is full: `yield $batch` and start a new one.', 'What about the rows that are left at the end?', 'Don\'t turn `$rows` into an array. It could be endless.'],
    'A generator stops at each `yield` and goes on when somebody asks for more. Only one batch is in memory.', { demo: 'foreach (batches(range(1, 7), 3) as $batch) echo implode(" ", $batch), "\\n";' }),
  C('c4-boxes', ['recursion'], 'Boxes in Boxes', 'Menus, folders, comments, categories: all of them are trees, and trees need recursion.',
    'A parcel is an array. It holds numbers (weight in grams) and other parcels. Each parcel itself (the paper around it) weighs 50 grams, the outer one, too.\n\nWrite `weight(array $parcel): int`, and `depth(array $parcel): int`, which says how many boxes are inside each other. A box without a box inside has depth 1.',
    `function weight(array $parcel): int\n{\n    // Your code here\n}\n\nfunction depth(array $parcel): int\n{\n    // Your code here\n}\n`,
    P`function weight(array $parcel): int
{
    $sum = 50;
    foreach ($parcel as $thing) {
        $sum += is_array($thing) ? weight($thing) : $thing;
    }
    return $sum;
}

function depth(array $parcel): int
{
    $deepest = 0;
    foreach ($parcel as $thing) {
        if (is_array($thing)) {
            $deepest = max($deepest, depth($thing));
        }
    }
    return $deepest + 1;
}
`,
    [T('one box', 'return [weight([100, 200]), depth([100, 200])];', [350, 1]), T('an empty box', 'return [weight([]), depth([])];', [50, 1]),
      T('boxes in boxes', 'return [weight([100, [10, [5]], [1]]), depth([100, [10, [5]], [1]])];', [316, 3]), T('the deep box comes first', 'return depth([[[[]]], []]);', 4)],
    ['What is the answer for a box without other boxes? This is where the recursion ends.', 'For each thing: a number, or a box? A box can answer for itself.', '`max` keeps the deepest box that you have seen.'],
    'The function trusts itself: "give me the weight of the inner box, I add the rest". It ends because every inner box is smaller.', { demo: 'echo weight([100, [10, [5]], [1]]), " g, depth ", depth([100, [10, [5]], [1]]);' }),

  // ---------- 5 DSA ----------
  M('kc-c5-steps', ['Big-O'], 'Which One Is Still Fast Tomorrow?', 'With 50 customers every code is fast. With 50,000 you see who has counted the steps.',
    '`$orders` and `$blocked` have 10,000 entries each. Roughly how many steps does this need, and what helps?', `foreach ($orders as $order) {\n    if (in_array($order['customer'], $blocked)) {\n        $stopped[] = $order;\n    }\n}`,
    ['Up to 100,000,000. Make the names the keys once with array_flip and ask isset', '20,000. It is already as fast as possible', '10,000. in_array is one step', 'Up to 100,000,000. Sorting $orders first makes it fast, because in_array stops at the right place'],
    ['`in_array` looks at one entry after another.', 'How does an array find a **key**?'],
    '`in_array` walks through the list, for every order again. `isset($blocked[$name])` goes straight to the key. That is about 20,000 steps in total.'),
  C('c5-pair', ['hash map'], 'Two Rolls, One Job', 'The best known interview question. The trick behind it is in half of all other questions.',
    'A job needs exactly `$need` metres of paper, taken from **two** rolls. Write `twoRolls(array $rolls, int $need): ?array`. It returns the two positions, the smaller one first, or `null`.\n\n- One roll can\'t be used twice, but two rolls can have the same length.\n- If there are several pairs, take the one whose second position comes first.\n- One test has 60,000 rolls. Two loops inside each other are too slow for it.',
    `function twoRolls(array $rolls, int $need): ?array\n{\n    // Your code here\n}\n`,
    P`function twoRolls(array $rolls, int $need): ?array
{
    $seen = [];
    foreach ($rolls as $i => $length) {
        $partner = $need - $length;
        if (isset($seen[$partner])) {
            return [$seen[$partner], $i];
        }
        $seen[$length] ??= $i;
    }
    return null;
}
`,
    [T('two rolls fit', 'return twoRolls([30, 50, 20, 70], 90);', [2, 3]), T('nothing fits', 'return twoRolls([30, 50], 100);', null),
      T('not the same roll twice', 'return twoRolls([40, 10], 80);', null), T('two equal rolls', 'return twoRolls([40, 10, 40], 80);', [0, 2]),
      T('position 0 counts, too', 'return twoRolls([5, 6], 11);', [0, 1]), T('60,000 rolls', '$r = range(1, 60000); return twoRolls($r, 119999);', [59998, 59999])],
    ['Go through the rolls once. For each roll you know which partner it needs.', 'Remember every length that you have seen: `$seen[$length] = $position`.', 'First look for the partner, then remember this roll.'],
    'One loop and a memory instead of two loops. You pay with memory and get speed: 60,000 steps instead of 1,800,000,000.', { demo: 'print_r(twoRolls([30, 50, 20, 70], 90));' }),
  C('c5-window', ['sliding window'], 'The Longest Row Without a Repeat', 'Sessions, limits per minute, the best week of the year: a window that moves over the data.',
    'Thara prints posters for a wall. The longest possible stretch without the same picture twice looks best. Write `longestRow(string $pictures): string`. Each letter is one picture. It returns the longest part without a repeated letter. If two are equally long, the first one.\n\nGo over the text only once.',
    `function longestRow(string $pictures): string\n{\n    // Your code here\n}\n`,
    P`function longestRow(string $pictures): string
{
    $lastSeen = [];
    $start = 0;
    $best = '';
    for ($end = 0; $end < strlen($pictures); $end++) {
        $picture = $pictures[$end];
        $start = max($start, ($lastSeen[$picture] ?? -1) + 1);
        $lastSeen[$picture] = $end;
        if ($end - $start + 1 > strlen($best)) {
            $best = substr($pictures, $start, $end - $start + 1);
        }
    }
    return $best;
}
`,
    [T('abcabcbb', "return longestRow('abcabcbb');", 'abc'), T('always the same', "return longestRow('aaa');", 'a'), T('the window never goes back', "return longestRow('abba');", 'ab'),
      T('in the middle', "return longestRow('pwwkew');", 'wke'), T('the whole text', "return longestRow('xyz');", 'xyz'), T('nothing', "return longestRow('');", ''),
      T('digits', "return longestRow('0102');", '102')],
    ['A window has a start and an end. The end moves one step each time.', 'Remember for each letter where you saw it last. Then the start can jump right behind it.', 'The start never moves back. `max` takes care of that (`abba` tests it).'],
    'Start and end only move forward, so every letter is touched a fixed number of times. This is O(n).', { demo: "echo longestRow('pwwkew');" }),
  C('c5-brackets', ['stack'], 'Is the Template Complete?', 'Editors, compilers and HTML checkers use a stack for exactly this.',
    'An invitation template contains blocks: `{{#if guest}} ... {{/if}}` and `{{#each day}} ... {{/each}}`. Blocks can be inside each other, but they must close in the right order.\n\nWrite `checkTemplate(string $text): string`. It returns\n\n- `ok`, or\n- `unexpected /each` for the first closing tag that doesn\'t fit, or\n- `missing /if` if a block is still open at the end (name the innermost one).\n\nSimple values like `{{name}}` don\'t matter.',
    `function checkTemplate(string $text): string\n{\n    preg_match_all('/\\{\\{([#\\/])(\\w+)/', $text, $tags, PREG_SET_ORDER);\n    // $tags: [['{{#if', '#', 'if'], ['{{/if', '/', 'if'], ...]\n    // Your code here\n}\n`,
    P`function checkTemplate(string $text): string
{
    preg_match_all('/\{\{([#\/])(\w+)/', $text, $tags, PREG_SET_ORDER);
    $open = [];
    foreach ($tags as [, $sign, $name]) {
        if ($sign === '#') {
            $open[] = $name;
        } elseif (array_pop($open) !== $name) {
            return "unexpected /$name";
        }
    }
    return $open ? 'missing /' . array_pop($open) : 'ok';
}
`,
    [T('blocks inside each other', "return checkTemplate('{{#if a}}{{#each b}}{{name}}{{/each}}{{/if}}');", 'ok'), T('wrong order', "return checkTemplate('{{#if a}}{{#each b}}{{/if}}{{/each}}');", 'unexpected /if'),
      T('closed without opening', "return checkTemplate('Hi {{/each}}');", 'unexpected /each'), T('never closed: the innermost', "return checkTemplate('{{#if a}}{{#each b}}');", 'missing /each'),
      T('one after the other', "return checkTemplate('{{#if a}}{{/if}}{{#if b}}{{/if}}');", 'ok'), T('only text', "return checkTemplate('Dear {{name}}');", 'ok')],
    ['What was opened last must be closed first. Which data structure does that?', '`$open[] = $name` puts it on top, `array_pop($open)` takes it away.', '`array_pop` of an empty array gives `null`. That fits nothing.'],
    'Last in, first out: a stack. In PHP an array with `[]` and `array_pop` is a good stack.', { demo: "echo checkTemplate('{{#if a}}{{#each b}}{{/if}}');" }),
  C('c5-search', ['binary search'], 'The First Free Number', 'A database index finds one row among millions in about 20 steps with this idea.',
    'The price list is sorted by weight: `[[100, 40], [500, 90], [1000, 150]]` means "up to 100 g costs 40, up to 500 g costs 90, ...".\n\nWrite `postage(array $list, int $grams): ?int`. It returns the price of the **first** step that is heavy enough, or `null` if the letter is too heavy.\n\nUse binary search. The test hands in a list that counts how often you look at an entry. For 1,000 entries you have 12 looks.',
    `function postage(iterable $list, int $grams): ?int\n{\n    // count($list) and $list[$i] work as usual\n    // Your code here\n}\n`,
    P`function postage(iterable $list, int $grams): ?int
{
    $low = 0;
    $high = count($list);
    while ($low < $high) {
        $middle = intdiv($low + $high, 2);
        if ($list[$middle][0] >= $grams) {
            $high = $middle;
        } else {
            $low = $middle + 1;
        }
    }
    return $low < count($list) ? $list[$low][1] : null;
}
`,
    [T('in between', 'return postage([[100, 40], [500, 90], [1000, 150]], 101);', 90), T('exactly on the border', 'return [postage([[100, 40], [500, 90], [1000, 150]], 100), postage([[100, 40], [500, 90], [1000, 150]], 1000)];', [40, 150]),
      T('too heavy', 'return postage([[100, 40]], 101);', null), T('an empty list', 'return postage([], 1);', null),
      T('at most 12 looks at 1,000 entries', "$list = new class(array_map(fn($i) => [$i * 10, $i], range(1, 1000))) extends ArrayObject { public int $looks = 0; public function offsetGet(mixed $k): mixed { $this->looks++; return parent::offsetGet($k); } }; $a = postage($list, 7771); return [$a, $list->looks <= 12];", [778, true])],
    ['Look at the middle. Is it heavy enough? Then the answer is there or on the left.', 'Not heavy enough? Then the answer is on the right, `$middle + 1`.', 'At the end `$low` is the first position that is enough. It can be behind the last entry.'],
    'Each look throws away half of the list: 1000, 500, 250 ... After 10 looks one entry is left.', { demo: 'echo postage([[100, 40], [500, 90], [1000, 150]], 101);' }),
  C('c5-merge', ['intervals', 'sorting'], 'When Is the Machine Busy?', 'Calendars, bookings, opening hours: overlapping times are everywhere.',
    'Jobs on the big machine have a start and an end in minutes: `[[60, 90], [0, 30], [20, 40]]`. Write `busyTimes(array $jobs): array`. It returns the times when the machine is busy, sorted, with overlapping jobs put together: `[[0, 40], [60, 90]]`.\n\nJobs that only touch (`[0, 30]` and `[30, 50]`) become one, too.',
    `function busyTimes(array $jobs): array\n{\n    // Your code here\n}\n`,
    P`function busyTimes(array $jobs): array
{
    sort($jobs);
    $busy = [];
    foreach ($jobs as [$start, $end]) {
        $last = array_key_last($busy);
        if ($last !== null && $start <= $busy[$last][1]) {
            $busy[$last][1] = max($busy[$last][1], $end);
        } else {
            $busy[] = [$start, $end];
        }
    }
    return $busy;
}
`,
    [T('overlap and a gap', 'return busyTimes([[60, 90], [0, 30], [20, 40]]);', [[0, 40], [60, 90]]), T('touching', 'return busyTimes([[30, 50], [0, 30]]);', [[0, 50]]),
      T('a small job inside a big one', 'return busyTimes([[0, 100], [10, 20], [50, 60]]);', [[0, 100]]), T('nothing to do', 'return busyTimes([]);', [])],
    ['After sorting by start you only have to look at the last busy time.', 'Does the new job start before the last one ends? Then make the last one longer.', 'The new job can end earlier than the last one. `max` helps.'],
    'Sorting first is often the whole trick. It costs O(n log n), and after it one loop is enough.', { demo: 'echo json_encode(busyTimes([[60, 90], [0, 30], [20, 40]]));' }),
  C('c5-heap', ['heap', 'SplPriorityQueue'], 'Three Machines, Many Jobs', 'Servers share their work like this: whoever is free first takes the next job.',
    'Jobs (their minutes) wait in a fixed order. Each job goes to the machine that is **free first**. If several are free at the same time, the one with the smallest number takes it (numbers start at 0).\n\nWrite `plan(array $minutes, int $machines): array`. Return for each job which machine it gets, and when everything is finished: `[\'machines\' => [0, 1, 0], \'end\' => 50]`.\n\nUse a heap (`SplMinHeap` or `SplPriorityQueue`), so that it stays fast with many machines.',
    `function plan(array $minutes, int $machines): array\n{\n    // Your code here\n}\n`,
    P`function plan(array $minutes, int $machines): array
{
    $free = new SplMinHeap();
    for ($i = 0; $i < $machines; $i++) {
        $free->insert([0, $i]);
    }
    $chosen = [];
    $end = 0;
    foreach ($minutes as $time) {
        [$when, $machine] = $free->extract();
        $chosen[] = $machine;
        $end = max($end, $when + $time);
        $free->insert([$when + $time, $machine]);
    }
    return ['machines' => $chosen, 'end' => $end];
}
`,
    [T('two machines', 'return plan([30, 10, 20], 2);', { machines: [0, 1, 1], end: 30 }), T('at the same time: the smaller number', 'return plan([10, 10, 5, 5], 2);', { machines: [0, 1, 0, 1], end: 15 }),
      T('the last job is not always the end', 'return plan([30, 10], 2)["end"];', 30), T('one machine', 'return plan([5, 6, 7], 1);', { machines: [0, 0, 0], end: 18 }), T('no jobs', 'return plan([], 3);', { machines: [], end: 0 }),
      T('20,000 jobs on 5,000 machines', 'return plan(array_fill(0, 20000, 7), 5000)["end"];', 28)],
    ['The heap holds `[when it is free, number]` for every machine.', '`extract()` takes the smallest one. Lists are compared entry by entry, so the number decides if the time is equal.', 'After the job: put the machine back with its new time.'],
    'A heap always knows its smallest entry. Taking it and putting it back costs only log(n) steps.', { demo: 'echo json_encode(plan([30, 10, 20], 2));' }),
  C('c5-route', ['graph', 'breadth first search', 'SplQueue'], 'The Shortest Way Through the City', 'Maps, friends of friends, who depends on whom: all of them are graphs.',
    '`$streets` says which places are connected: `[[\'Shop\', \'Temple\'], [\'Temple\', \'Station\'], ...]`. Every street goes both ways.\n\nWrite `route(array $streets, string $from, string $to): ?array`. It returns the places on the way with the **fewest** streets, with start and end. `null` if there is no way. From a place to itself: only this place.',
    `function route(array $streets, string $from, string $to): ?array\n{\n    // Your code here\n}\n`,
    P`function route(array $streets, string $from, string $to): ?array
{
    $next = [];
    foreach ($streets as [$a, $b]) {
        $next[$a][] = $b;
        $next[$b][] = $a;
    }
    $cameFrom = [$from => null];
    $queue = new SplQueue();
    $queue->enqueue($from);
    while (!$queue->isEmpty()) {
        $place = $queue->dequeue();
        if ($place === $to) {
            $way = [];
            for ($step = $to; $step !== null; $step = $cameFrom[$step]) {
                $way[] = $step;
            }
            return array_reverse($way);
        }
        foreach ($next[$place] ?? [] as $neighbour) {
            if (!array_key_exists($neighbour, $cameFrom)) {
                $cameFrom[$neighbour] = $place;
                $queue->enqueue($neighbour);
            }
        }
    }
    return null;
}
`,
    [T('two streets are better than three', "return route([['Shop', 'Temple'], ['Temple', 'Station'], ['Shop', 'A'], ['A', 'B'], ['B', 'Station']], 'Shop', 'Station');", ['Shop', 'Temple', 'Station']),
      T('streets go both ways', "return route([['A', 'B'], ['C', 'B']], 'A', 'C');", ['A', 'B', 'C']), T('no way', "return route([['A', 'B'], ['C', 'D']], 'A', 'D');", null),
      T('a circle does not catch you', "return route([['A', 'B'], ['B', 'C'], ['C', 'A']], 'A', 'X');", null), T('already there', "return route([], 'A', 'A');", ['A'])],
    ['First make a list of neighbours for each place.', 'A queue: first the start, then everything one street away, then two streets away.', 'Remember for each place where you came from. This list also tells you what you have visited.'],
    'Breadth first search reaches near places before far ones. So the first time you reach the goal, the way is the shortest.', { difficulty: 'hard', demo: "echo implode(' > ', route([['Shop', 'Temple'], ['Temple', 'Station']], 'Shop', 'Station'));" }),
  C('c5-cut', ['dynamic programming'], 'Fewest Sheets of Paper', 'The greedy way is sometimes wrong. Then you build the answer from smaller answers.',
    'A poster needs exactly `$length` cm of paper. The paper comes in fixed sizes, for example 1, 40 and 50 cm. Write `fewestSheets(array $sizes, int $length): ?int`. Each size can be used as often as you like. `null` if it isn\'t possible.\n\nTaking the biggest size first is wrong: for 80 cm that would be 50 + 30 × 1 = 31 sheets, but 40 + 40 are only 2.',
    `function fewestSheets(array $sizes, int $length): ?int\n{\n    // Your code here\n}\n`,
    P`function fewestSheets(array $sizes, int $length): ?int
{
    $best = [0 => 0];
    for ($cm = 1; $cm <= $length; $cm++) {
        foreach ($sizes as $size) {
            if (isset($best[$cm - $size])) {
                $count = $best[$cm - $size] + 1;
                $best[$cm] = min($best[$cm] ?? $count, $count);
            }
        }
    }
    return $best[$length] ?? null;
}
`,
    [T('80 = 40 + 40', 'return fewestSheets([1, 40, 50], 80);', 2), T('not possible', 'return fewestSheets([4, 6], 9);', null), T('nothing to print', 'return fewestSheets([5], 0);', 0),
      T('three sizes', 'return fewestSheets([5, 7, 11], 24);', 4), T('a long banner', 'return fewestSheets([7, 30, 45], 3000);', 67)],
    ['Suppose you know the best answer for every shorter length. How do you get the one for `$length`?', 'The last sheet is one of the sizes. Before it there is a shorter length.', 'Start with `$best[0] = 0` and fill `$best[1]`, `$best[2]`, ...'],
    'Each length is solved once and looked up later. Recursion without a memory would solve the same small lengths millions of times.', { difficulty: 'hard', demo: 'var_dump(fewestSheets([1, 40, 50], 80));' }),
  C('c5-order', ['graph', 'topological sort'], 'What Must Be Printed First?', 'Composer, build tools and task planners sort their work exactly like this.',
    'Some steps need other steps first: `[\'bind\' => [\'print\', \'cut\'], \'cut\' => [\'print\'], \'print\' => []]`.\n\nWrite `stepOrder(array $needs): array`. It returns all steps, so that everything a step needs comes before it. If several steps are possible, take the first by the alphabet. A step can be mentioned only on the right side, then it needs nothing.\n\nIf the steps wait for each other in a circle, throw a `LogicException` with the message `Circle`.',
    `function stepOrder(array $needs): array\n{\n    // Your code here\n}\n`,
    P`function stepOrder(array $needs): array
{
    foreach ($needs as $list) {
        foreach ($list as $name) {
            $needs[$name] ??= [];
        }
    }
    ksort($needs);
    $order = [];
    while ($needs) {
        $ready = null;
        foreach ($needs as $name => $list) {
            if (!array_intersect_key(array_flip($list), $needs)) {
                $ready = $name;
                break;
            }
        }
        if ($ready === null) {
            throw new LogicException('Circle');
        }
        $order[] = $ready;
        unset($needs[$ready]);
    }
    return $order;
}
`,
    [T('three steps', "return stepOrder(['bind' => ['print', 'cut'], 'cut' => ['print'], 'print' => []]);", ['print', 'cut', 'bind']), T('the alphabet decides', "return stepOrder(['c' => [], 'a' => [], 'b' => ['c']]);", ['a', 'c', 'b']),
      T('only on the right side', "return stepOrder(['print' => ['ink']]);", ['ink', 'print']), T('a new step can be ready earlier in the alphabet', "return stepOrder(['a' => ['z'], 'm' => [], 'z' => []]);", ['m', 'z', 'a']),
      E('a circle', "return stepOrder(['a' => ['b'], 'b' => ['a']]);", 'LogicException: Circle'), T('nothing', 'return stepOrder([]);', [])],
    ['Which steps can start right now? Those that need nothing that is still open.', 'Take the first one by the alphabet, put it into the result, remove it, look again.', 'Steps are left, but none can start? That is the circle.'],
    'This is a topological sort. With a heap for the steps that are ready it is also fast for thousands of steps.', { difficulty: 'hard', demo: "echo implode(' > ', stepOrder(['bind' => ['print', 'cut'], 'cut' => ['print'], 'print' => []]));" }),

  // ---------- 6 Classes ----------
  C('c6-money', ['readonly', 'value object'], 'Money That Can\'t Go Wrong', 'A plain number doesn\'t say if it is rupees, paise or grams. A small class does.',
    'Write the class `Money`:\n\n- `new Money(int $paise)`; the value can be read as `$m->paise`, but never changed. A negative amount throws an `InvalidArgumentException` with `Money cannot be negative`.\n- `plus(Money $other): Money` and `times(int $n): Money` return a **new** object.\n- `split(int $parts): array` shares the money. Nothing gets lost: the first ones get one paisa more. `100` paise in 3 parts is 34, 33, 33.\n- `(string) $money` is `Rs 1,234.50`.',
    `final class Money\n{\n    // Your code here\n}\n`,
    P`final class Money
{
    public function __construct(public readonly int $paise)
    {
        if ($paise < 0) {
            throw new InvalidArgumentException('Money cannot be negative');
        }
    }

    public function plus(Money $other): Money
    {
        return new Money($this->paise + $other->paise);
    }

    public function times(int $n): Money
    {
        return new Money($this->paise * $n);
    }

    /** @return list<Money> */
    public function split(int $parts): array
    {
        $each = intdiv($this->paise, $parts);
        $rest = $this->paise % $parts;
        return array_map(fn($i) => new Money($each + ($i < $rest ? 1 : 0)), range(0, $parts - 1));
    }

    public function __toString(): string
    {
        return 'Rs ' . number_format($this->paise / 100, 2);
    }
}
`,
    [T('adds and multiplies', 'return (new Money(150))->plus(new Money(50))->times(3)->paise;', 600), T('the old object stays the same', '$a = new Money(100); $a->plus(new Money(5)); return $a->paise;', 100),
      T('split loses nothing', 'return array_map(fn($m) => $m->paise, (new Money(100))->split(3));', [34, 33, 33]), T('as text', 'return "Total: " . new Money(123450);', 'Total: Rs 1,234.50'),
      E('cannot be changed', '$m = new Money(1); $m->paise = 5;', 'Error: Cannot modify readonly property Money::$paise'), E('not negative', 'new Money(-1);', 'InvalidArgumentException: Money cannot be negative'),
      T('one part', 'return count((new Money(7))->split(1));', 1)],
    ['`public function __construct(public readonly int $paise)` declares and fills the property.', '`intdiv` gives the equal part, `%` gives the rest. How many people get one more?', '`__toString()` is called when the object is used as text.'],
    'An object with a fixed value can be passed around without fear. Nobody can change it behind your back.', { demo: 'echo new Money(123450), "\\n"; foreach ((new Money(100))->split(3) as $m) echo $m, "\\n";' }),
  C('c6-status', ['enum'], 'An Order Can\'t Go Backwards', 'Half of all strange orders come from a status that should not have been possible.',
    'Write the enum `Status: string` with the cases `New`, `Printing`, `Ready`, `Delivered`, `Cancelled`. The values are the names in small letters.\n\nAllowed steps: New → Printing or Cancelled. Printing → Ready or Cancelled. Ready → Delivered. Nothing else.\n\n- `canBecome(Status $next): bool`\n- `isFinal(): bool` is true if no step is left\n- `static open(): array` returns the **values** of all that are not final',
    `enum Status: string\n{\n    case New = 'new';\n    // Your code here\n}\n`,
    P`enum Status: string
{
    case New = 'new';
    case Printing = 'printing';
    case Ready = 'ready';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';

    /** @return list<Status> */
    private function next(): array
    {
        return match ($this) {
            self::New => [self::Printing, self::Cancelled],
            self::Printing => [self::Ready, self::Cancelled],
            self::Ready => [self::Delivered],
            self::Delivered, self::Cancelled => [],
        };
    }

    public function canBecome(Status $next): bool
    {
        return in_array($next, $this->next(), true);
    }

    public function isFinal(): bool
    {
        return $this->next() === [];
    }

    public static function open(): array
    {
        return array_values(array_map(fn($s) => $s->value, array_filter(self::cases(), fn($s) => !$s->isFinal())));
    }
}
`,
    [T('allowed steps', 'return [Status::New->canBecome(Status::Printing), Status::Printing->canBecome(Status::Cancelled), Status::Ready->canBecome(Status::Delivered)];', [true, true, true]),
      T('not backwards, not twice', 'return [Status::Ready->canBecome(Status::Printing), Status::New->canBecome(Status::New), Status::Cancelled->canBecome(Status::New), Status::Ready->canBecome(Status::Cancelled)];', [false, false, false, false]),
      T('final', 'return array_map(fn($s) => $s->isFinal(), Status::cases());', [false, false, false, true, true]), T('open', 'return Status::open();', ['new', 'printing', 'ready']),
      T('from the database', "return [Status::from('ready')->name, Status::tryFrom('lost')];", ['Ready', null])],
    ['One private method can hold the whole table: `match ($this) { self::New => [...], ... }`.', 'Then the other methods are one line each.', '`self::cases()` lists all cases. After `array_filter` the keys have gaps.'],
    'All rules stand in one place. If somebody adds a case and forgets it in `match`, PHP complains at once.', { demo: "var_dump(Status::New->canBecome(Status::Delivered)); print_r(Status::open());" }),
  C('c6-delivery', ['interface', 'polymorphism'], 'Three Ways to Deliver', 'New delivery partner, new class. The rest of the shop doesn\'t change.',
    'There is an interface `Delivery` with `cost(int $grams): ?int`. `null` means: this partner can\'t take the parcel.\n\nWrite three classes:\n\n- `Pickup`: always 0\n- `Bike`: 3000, but only up to 5000 g\n- `Courier(int $base, int $perKilo)`: base price plus the price for every kilo that has **begun** (1 g to 1000 g is one kilo)\n\nAnd `cheapest(int $grams, Delivery ...$ways): ?Delivery`. It returns the cheapest one that can take the parcel. If two cost the same, the first. `null` if nobody can.',
    `interface Delivery\n{\n    public function cost(int $grams): ?int;\n}\n\n// Your code here\n`,
    P`interface Delivery
{
    public function cost(int $grams): ?int;
}

final class Pickup implements Delivery
{
    public function cost(int $grams): ?int
    {
        return 0;
    }
}

final class Bike implements Delivery
{
    public function cost(int $grams): ?int
    {
        return $grams <= 5000 ? 3000 : null;
    }
}

final class Courier implements Delivery
{
    public function __construct(private int $base, private int $perKilo)
    {
    }

    public function cost(int $grams): ?int
    {
        return $this->base + $this->perKilo * intdiv($grams + 999, 1000);
    }
}

function cheapest(int $grams, Delivery ...$ways): ?Delivery
{
    $best = null;
    foreach ($ways as $way) {
        $cost = $way->cost($grams);
        if ($cost !== null && ($best === null || $cost < $best->cost($grams))) {
            $best = $way;
        }
    }
    return $best;
}
`,
    [T('the bike has a limit', 'return [(new Bike)->cost(5000), (new Bike)->cost(5001)];', [3000, null]), T('every begun kilo', '$c = new Courier(2000, 500); return [$c->cost(1), $c->cost(1000), $c->cost(1001)];', [2500, 2500, 3000]),
      T('a small and a big parcel', '$ways = [new Bike, new Courier(2900, 500)]; return [cheapest(900, ...$ways)::class, cheapest(9000, ...$ways)::class];', ['Bike', 'Courier']),
      T('0 is a price, not "nothing"', 'return cheapest(100, new Bike, new Pickup)::class;', 'Pickup'), T('nobody can', 'return cheapest(9000, new Bike);', null),
      T('a partner that you do not know yet', "$drone = new class implements Delivery { public function cost(int $grams): ?int { return 1; } }; return cheapest(10, new Bike, $drone) === $drone;", true)],
    ['A class says `implements Delivery` and must then have `cost`.', '`cheapest` only calls `cost`. It must not ask which class it is.', '`null` and `0` are different. Compare with `=== null`.'],
    '`cheapest` works with a drone that is written years later. This is what interfaces are for.', { demo: 'echo cheapest(900, new Bike, new Courier(2900, 500))::class;' }),
  S('c6-static', ['static', 'shared state'], 'All Customers Share One Cart', 'Values that belong to the class instead of the object leak between customers.',
    'Mani puts posters into the cart. Then Divya\'s new cart already has posters in it. Which line is wrong?',
    `final class Cart\n{\n    private static array $items = [];\n\n    public function add(string $item): void\n    {\n        self::$items[] = $item;\n    }\n}`, 2,
    ['How often does a `static` property exist? Once per object, or once for the class?', 'Look where `$items` is declared.'],
    '`static` belongs to the class, so all carts write into the same list. Without `static` each cart gets its own list, and you write `$this->items`. On servers that keep PHP running (FrankenPHP, queue workers) this mistake even mixes different visitors.'),

  // ---------- 7 Types ----------
  M('kc-c7-strict', ['strict_types'], 'Who Turned "12 cards" Into 12?', 'Silent conversions hide mistakes until the bill is wrong.',
    'What happens in the last line?', `declare(strict_types=1);\n\nfunction total(int $count): int\n{\n    return $count * 250;\n}\n\necho total('12');`,
    ['A TypeError: with strict_types a text is not an int', '3000, because PHP converts the text to a number', '0, because a text has no value', '3000 and a warning'],
    ['What does the first line change?', 'Without `strict_types`, PHP would convert `\'12\'` and even accept it silently.'],
    'With `strict_types=1` this file may only pass real ints. Convert texts from forms yourself, in one place, and check them there.'),
  C('c7-parse', ['validation', 'typed objects', 'named constructor'], 'From an Array to an Order', 'After this point no other code has to ask "is this field there?" again.',
    'Data from outside is an array where everything can be missing or wrong. Finish the class `Order`:\n\n`Order::fromArray(array $data): Order` checks everything and collects **all** problems, not only the first:\n\n| Field | Rule | Message |\n|---|---|---|\n| `customer` | text, not empty after `trim` | `customer: is missing` |\n| `count` | an int, or a text with only digits, from 1 to 10000 | `count: must be 1 to 10000` |\n| `email` | optional, `null` if missing; otherwise a valid address | `email: is not valid` |\n\nWith problems: throw `InvalidOrder` (given) with the list. The order of the messages is as in the table. The object keeps the trimmed name and a real int.',
    `final class InvalidOrder extends Exception\n{\n    public function __construct(public readonly array $problems)\n    {\n        parent::__construct(implode(', ', $problems));\n    }\n}\n\nfinal readonly class Order\n{\n    private function __construct(\n        public string $customer,\n        public int $count,\n        public ?string $email,\n    ) {\n    }\n\n    public static function fromArray(array $data): self\n    {\n        // Your code here\n    }\n}\n`,
    P`final class InvalidOrder extends Exception
{
    public function __construct(public readonly array $problems)
    {
        parent::__construct(implode(', ', $problems));
    }
}

final readonly class Order
{
    private function __construct(
        public string $customer,
        public int $count,
        public ?string $email,
    ) {
    }

    public static function fromArray(array $data): self
    {
        $problems = [];

        $customer = is_string($data['customer'] ?? null) ? trim($data['customer']) : '';
        if ($customer === '') {
            $problems[] = 'customer: is missing';
        }

        $count = $data['count'] ?? null;
        if (is_string($count) && ctype_digit($count)) {
            $count = (int) $count;
        }
        if (!is_int($count) || $count < 1 || $count > 10000) {
            $problems[] = 'count: must be 1 to 10000';
        }

        $email = $data['email'] ?? null;
        if ($email !== null && !filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $problems[] = 'email: is not valid';
        }

        if ($problems) {
            throw new InvalidOrder($problems);
        }
        return new self($customer, $count, $email);
    }
}
`,
    [T('a good order', "return Order::fromArray(['customer' => ' Mani ', 'count' => '100', 'email' => 'mani@example.com']);", { customer: 'Mani', count: 100, email: 'mani@example.com' }),
      T('the email may be missing', "return Order::fromArray(['customer' => 'Mani', 'count' => 5])->email;", null),
      E('all problems at once', "return Order::fromArray(['email' => 'mani']);", 'InvalidOrder: customer: is missing, count: must be 1 to 10000, email: is not valid'),
      T('strange counts', "return array_map(function ($c) { try { return Order::fromArray(['customer' => 'M', 'count' => $c])->count; } catch (InvalidOrder $e) { return 'no'; } }, [0, 10001, '12 cards', '-5', 1.5, true, [], '10000']);", ['no', 'no', 'no', 'no', 'no', 'no', 'no', 10000]),
      T('a name must be a text', "return array_map(function ($c) { try { return Order::fromArray(['customer' => $c, 'count' => 1])->customer; } catch (InvalidOrder $e) { return 'no'; } }, ['   ', 5, ['a']]);", ['no', 'no', 'no'])],
    ['`$data[\'count\'] ?? null` never gives a warning.', '`ctype_digit(\'100\')` is true only for texts made of digits.', 'Collect messages in `$problems`. Throw at the end if the list isn\'t empty.'],
    'Parse, don\'t just check: the result is an object that can\'t be wrong. The constructor is private, so there is no way around the checks.', { demo: "try { Order::fromArray(['email' => 'mani']); } catch (InvalidOrder $e) { print_r($e->problems); }" }),
  C('c7-list', ['collections', 'IteratorAggregate', 'Countable'], 'A List That Only Takes Jobs', 'PHP arrays take everything. A small class makes sure of what is inside.',
    'Write `JobList`. It implements `IteratorAggregate` and `Countable`:\n\n- `new JobList(Job ...$jobs)`\n- `foreach` and `count()` work\n- `filter(callable $keep): JobList` returns a new list\n- `sum(callable $value): int` adds up `$value($job)` for all jobs\n- `first(): ?Job`',
    `final readonly class Job\n{\n    public function __construct(public string $name, public int $sheets)\n    {\n    }\n}\n\n// Your code here\n`,
    P`final readonly class Job
{
    public function __construct(public string $name, public int $sheets)
    {
    }
}

final class JobList implements IteratorAggregate, Countable
{
    /** @var list<Job> */
    private array $jobs;

    public function __construct(Job ...$jobs)
    {
        $this->jobs = array_values($jobs);
    }

    public function getIterator(): Iterator
    {
        return new ArrayIterator($this->jobs);
    }

    public function count(): int
    {
        return count($this->jobs);
    }

    public function filter(callable $keep): JobList
    {
        return new JobList(...array_values(array_filter($this->jobs, $keep)));
    }

    public function sum(callable $value): int
    {
        return array_sum(array_map($value, $this->jobs));
    }

    public function first(): ?Job
    {
        return $this->jobs[0] ?? null;
    }
}
`,
    [T('foreach and count', "$l = new JobList(new Job('a', 1), new Job('b', 2)); $n = []; foreach ($l as $j) $n[] = $j->name; return [$n, count($l)];", [['a', 'b'], 2]),
      T('filter gives a new list', "$l = new JobList(new Job('a', 1), new Job('b', 20)); $big = $l->filter(fn(Job $j) => $j->sheets > 5); return [count($l), count($big), $big->first()->name];", [2, 1, 'b']),
      T('sum', "return (new JobList(new Job('a', 1), new Job('b', 20)))->sum(fn($j) => $j->sheets);", 21), T('empty', 'return [count(new JobList), (new JobList)->first(), (new JobList)->sum(fn($j) => 1)];', [0, null, 0]),
      T('only jobs get in', "try { new JobList('poster'); return 'got in'; } catch (TypeError) { return 'refused'; }", 'refused')],
    ['`Job ...$jobs` lets PHP check the type of every entry.', '`IteratorAggregate` needs `getIterator()`. `new ArrayIterator($array)` is ready to use.', 'After `array_filter` use `array_values`, so that `first()` finds position 0.'],
    'Tools like PHPStan understand `@var list<Job>` for arrays. A class like this checks it while the program runs, too.', { demo: "foreach (new JobList(new Job('cards', 100), new Job('poster', 2)) as $job) echo $job->name, \"\\n\";" }),

  // ---------- 8 Errors ----------
  S('c8-empty', ['exceptions'], 'The Error Nobody Hears', 'The most expensive bugs are the ones that make no noise.',
    'Customers get "Payment saved", but some payments are nowhere in the database. Which line hides the reason?',
    `function savePayment(PDO $db, array $payment): string\n{\n    try {\n        insertPayment($db, $payment);\n    } catch (Throwable) {\n        // will not happen\n    }\n    return 'Payment saved';\n}`, 4,
    ['What does the function return if `insertPayment` throws?', 'Which line catches **everything** and does nothing with it?'],
    'An empty `catch (Throwable)` swallows every error. Only catch what you can handle here. Let everything else go up to the one place that writes the log and shows an error page.'),
  C('c8-retry', ['exceptions', 'retry'], 'Try Again, but Not Forever', 'Networks fail for a moment all the time. A good program tries again, politely.',
    'Write `retry(callable $work, int $times, callable $sleep): mixed`.\n\n- It calls `$work($attempt)`, where `$attempt` starts at 1, and returns its result.\n- Only after a `TemporaryProblem` (given) it tries again, at most `$times` attempts in total. Every other exception goes up at once.\n- Between two attempts it calls `$sleep` with the seconds 1, 2, 4, 8 ... Not after the last attempt.\n- If all attempts fail, throw a `RuntimeException` with the message `Gave up after 3 attempts` and the last problem as `previous`.',
    `final class TemporaryProblem extends RuntimeException {}\n\nfunction retry(callable $work, int $times, callable $sleep): mixed\n{\n    // Your code here\n}\n`,
    P`final class TemporaryProblem extends RuntimeException {}

function retry(callable $work, int $times, callable $sleep): mixed
{
    for ($attempt = 1; ; $attempt++) {
        try {
            return $work($attempt);
        } catch (TemporaryProblem $problem) {
            if ($attempt >= $times) {
                throw new RuntimeException("Gave up after $times attempts", previous: $problem);
            }
            $sleep(2 ** ($attempt - 1));
        }
    }
}
`,
    [T('works the third time', "$waits = []; $r = retry(fn($n) => $n < 3 ? throw new TemporaryProblem : \"ok $n\", 5, function ($s) use (&$waits) { $waits[] = $s; }); return [$r, $waits];", ['ok 3', [1, 2]]),
      T('gives up, and does not wait after the last attempt', "$waits = []; try { retry(fn() => throw new TemporaryProblem('busy'), 3, function ($s) use (&$waits) { $waits[] = $s; }); } catch (RuntimeException $e) { return [$e->getMessage(), $e->getPrevious()?->getMessage(), $waits]; }", ['Gave up after 3 attempts', 'busy', [1, 2]]),
      T('another error goes up at once', "$n = 0; try { retry(function () use (&$n) { $n++; throw new LogicException('bug'); }, 3, fn() => 0); } catch (LogicException $e) { return [$e->getMessage(), $n]; }", ['bug', 1]),
      T('null is a result', '$n = 0; retry(function () use (&$n) { $n++; return null; }, 3, fn() => 0); return $n;', 1)],
    ['A loop with `try` inside. `return` ends the loop when it works.', 'Catch only `TemporaryProblem`. Then all others go up by themselves.', '`2 ** ($attempt - 1)` is 1, 2, 4, 8.'],
    'Waiting longer each time gives a busy server a chance. The function gets `$sleep` from outside, so a test doesn\'t have to wait.', { demo: 'echo retry(fn($n) => $n < 3 ? throw new TemporaryProblem : "worked at attempt $n", 5, function ($s) { echo "waiting $s s\\n"; });' }),
  C('c8-report', ['exceptions', 'match', 'error handling'], 'One Place for All Errors', 'Visitors get a kind sentence. The team gets the details. Never the other way round.',
    'Write `report(Throwable $e, callable $log): array`. It returns `[status, message]` for the visitor:\n\n| Exception | Status | Message for the visitor |\n|---|---|---|\n| `NotFound` | 404 | its own message |\n| `NotAllowed` | 403 | `You are not allowed to do this` |\n| `InvalidInput` | 422 | its own message |\n| everything else | 500 | `Something went wrong` |\n\nAll three belong to `ShopException` (given). Only the unexpected ones (500) are logged: `$log("TypeError: message in FILE:LINE")`, with only the file name, not the path. If the exception has a `previous`, add ` (because of PDOException: its message)`.',
    `class ShopException extends Exception {}\nfinal class NotFound extends ShopException {}\nfinal class NotAllowed extends ShopException {}\nfinal class InvalidInput extends ShopException {}\n\nfunction report(Throwable $e, callable $log): array\n{\n    // Your code here\n}\n`,
    P`class ShopException extends Exception {}
final class NotFound extends ShopException {}
final class NotAllowed extends ShopException {}
final class InvalidInput extends ShopException {}

function report(Throwable $e, callable $log): array
{
    $known = match (true) {
        $e instanceof NotFound => [404, $e->getMessage()],
        $e instanceof NotAllowed => [403, 'You are not allowed to do this'],
        $e instanceof InvalidInput => [422, $e->getMessage()],
        default => null,
    };
    if ($known) {
        return $known;
    }
    $line = $e::class . ': ' . $e->getMessage() . ' in ' . basename($e->getFile()) . ':' . $e->getLine();
    if ($cause = $e->getPrevious()) {
        $line .= ' (because of ' . $cause::class . ': ' . $cause->getMessage() . ')';
    }
    $log($line);
    return [500, 'Something went wrong'];
}
`,
    [T('known problems', "$l = []; $log = function ($t) use (&$l) { $l[] = $t; }; return [report(new NotFound('No order 7'), $log), report(new InvalidInput('count: is missing'), $log), $l];", [[404, 'No order 7'], [422, 'count: is missing'], []]),
      T('the reason for "not allowed" stays inside', "return report(new NotAllowed('user 5 is not the owner'), fn() => 0);", [403, 'You are not allowed to do this']),
      T('a bug: kind outside, exact inside', "$l = []; $r = report(new TypeError('count is null'), function ($t) use (&$l) { $l[] = preg_replace('/ in [\\w.() \\'-]+:\\d+/', ' in F:1', $t); }); return [$r, $l];", [[500, 'Something went wrong'], ['TypeError: count is null in F:1']]),
      T('no path in the log', "$l = ''; $e = new TypeError('x'); (new ReflectionProperty(Error::class, 'file'))->setValue($e, '/srv/shop/src/Cart.php'); report($e, function ($t) use (&$l) { $l = $t; }); return preg_replace('/\\d+$/', '1', $l);", 'TypeError: x in Cart.php:1'),
      T('with the reason behind it', "$l = ''; report(new RuntimeException('cannot save', previous: new PDOException('disk full')), function ($t) use (&$l) { $l = $t; }); return str_ends_with($l, ' (because of PDOException: disk full)');", true)],
    ['`match (true)` with `instanceof` reads like the table.', '`$e::class` is the class name, `$e->getFile()` the whole path. `basename` cuts the path.', 'Log only in the last case.'],
    'The visitor never sees SQL, paths or class names: they help attackers and confuse everybody else. The log has all of it.', { demo: "print_r(report(new RuntimeException('cannot save', previous: new PDOException('disk full')), fn($t) => print(\"LOG $t\\n\")));" }),

  // ---------- 9 Files, JSON, dates ----------
  C('c9-csv', ['fgetcsv', 'files'], 'Read the Customer List', 'Everybody has their data in Excel. CSV is how it gets into your program.',
    'Write `readCustomers(string $file): array`. The CSV file has a first line with the column names. Return `[\'rows\' => [...], \'bad\' => [...]]`.\n\n- Each row is an array with the column names as keys: `[\'name\' => \'Mani\', \'city\' => \'Madurai\']`.\n- Excel likes to put three hidden bytes at the start of the file (`"\\xEF\\xBB\\xBF"`). Remove them.\n- Empty lines are skipped.\n- A line with the wrong number of fields goes into `bad` with its **line number** in the file. The first line of the file is 1.\n- Fields can contain commas and quotes. So don\'t use `explode`.\n\nIn the tests no field contains a line break.',
    `function readCustomers(string $file): array\n{\n    // Your code here\n}\n`,
    P`function readCustomers(string $file): array
{
    $handle = fopen($file, 'r');
    $names = null;
    $rows = $bad = [];
    for ($number = 1; ($line = fgets($handle)) !== false; $number++) {
        if ($number === 1 && str_starts_with($line, "\xEF\xBB\xBF")) {
            $line = substr($line, 3);
        }
        if (trim($line) === '') {
            continue;
        }
        $fields = str_getcsv(rtrim($line, "\r\n"), ',', '"', '');
        if ($names === null) {
            $names = $fields;
        } elseif (count($fields) === count($names)) {
            $rows[] = array_combine($names, $fields);
        } else {
            $bad[] = $number;
        }
    }
    fclose($handle);
    return ['rows' => $rows, 'bad' => $bad];
}
`,
    [T('two customers', "return readCustomers('a.csv');", { rows: [{ name: 'Mani', city: 'Madurai' }, { name: 'Divya', city: 'Salem' }], bad: [] }, { files: { 'a.csv': 'name,city\nMani,Madurai\nDivya,Salem\n' } }),
      T('a comma and quotes inside a field', "return readCustomers('a.csv')['rows'][0];", { name: 'Mani "M" Kumar', city: '5, Car Street' }, { files: { 'a.csv': 'name,city\n"Mani ""M"" Kumar","5, Car Street"\n' } }),
      T('hidden bytes and Windows line ends', "return readCustomers('a.csv')['rows'][0]['name'] ?? 'no name';", 'Mani', { files: { 'a.csv': '\uFEFFname,city\r\nMani,Madurai\r\n' } }),
      T('empty and broken lines', "$r = readCustomers('a.csv'); return [count($r['rows']), $r['bad']];", [2, [4, 6]], { files: { 'a.csv': 'name,city\nMani,Madurai\n\nDivya\nRavi,Salem\na,b,c\n' } })],
    ['Read line by line with `fgets`, then `str_getcsv($line, \',\', \'"\', \'\')`.', 'Count the lines yourself, the empty ones, too.', '`array_combine($names, $fields)` makes the array with keys. Both need the same length.'],
    'Files from people are never clean. A good import takes the good rows and says exactly which lines are bad.', { demo: "print_r(readCustomers('people.csv'));", demoFiles: { 'people.csv': 'name,city\nMani,Madurai\nDivya\n"Ravi","5, Car Street"\n' } }),
  C('c9-settings', ['json', 'files', 'exceptions'], 'Settings That Survive', 'A half-written file is worse than no file.',
    'Write a class `Settings` for a JSON file:\n\n- `new Settings(string $file, array $defaults)`. A missing file is fine, then only the defaults count. A broken file throws a `RuntimeException` with `Cannot read settings.json` (the name of the file without folders).\n- `get(string $key): mixed` returns the saved value or the default. An unknown key throws an `OutOfBoundsException` with `Unknown setting: colour`.\n- `set(string $key, mixed $value): void` changes a known key and saves at once. Only values that differ from the default stand in the file.\n- Saving: write to `$file . \'.tmp\'` first, then `rename` it.',
    `final class Settings\n{\n    // Your code here\n}\n`,
    P`final class Settings
{
    private array $changed = [];

    public function __construct(private string $file, private array $defaults)
    {
        if (is_file($file)) {
            try {
                $this->changed = json_decode(file_get_contents($file), true, flags: JSON_THROW_ON_ERROR);
            } catch (JsonException $e) {
                throw new RuntimeException('Cannot read ' . basename($file), previous: $e);
            }
        }
    }

    public function get(string $key): mixed
    {
        $this->mustKnow($key);
        return array_key_exists($key, $this->changed) ? $this->changed[$key] : $this->defaults[$key];
    }

    public function set(string $key, mixed $value): void
    {
        $this->mustKnow($key);
        $this->changed[$key] = $value;
        if ($value === $this->defaults[$key]) {
            unset($this->changed[$key]);
        }
        file_put_contents($this->file . '.tmp', json_encode((object) $this->changed, JSON_THROW_ON_ERROR | JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
        rename($this->file . '.tmp', $this->file);
    }

    private function mustKnow(string $key): void
    {
        if (!array_key_exists($key, $this->defaults)) {
            throw new OutOfBoundsException("Unknown setting: $key");
        }
    }
}
`,
    [T('defaults without a file', "return (new Settings('none.json', ['paper' => 'A4']))->get('paper');", 'A4'),
      T('saved for the next time', "(new Settings('s1.json', ['paper' => 'A4', 'copies' => 1]))->set('copies', 3); $s = new Settings('s1.json', ['paper' => 'A4', 'copies' => 1]); return [$s->get('copies'), $s->get('paper')];", [3, 'A4']),
      T('only changes are in the file', "$s = new Settings('s2.json', ['paper' => 'A4', 'copies' => 1]); $s->set('copies', 3); $s->set('paper', 'A3'); $s->set('copies', 1); return json_decode(file_get_contents('s2.json'), true);", { paper: 'A3' }),
      T('null and false can be saved', "$s = new Settings('s3.json', ['logo' => 'x', 'tax' => true]); $s->set('logo', null); $s->set('tax', false); $t = new Settings('s3.json', ['logo' => 'x', 'tax' => true]); return [$t->get('logo'), $t->get('tax')];", [null, false]),
      E('a broken file', "file_put_contents('b.json', '{\"a\": 1'); new Settings('./b.json', []);", 'RuntimeException: Cannot read b.json'),
      E('an unknown setting', "(new Settings('n.json', ['paper' => 1]))->set('colour', 'red');", 'OutOfBoundsException: Unknown setting: colour'),
      T('no .tmp file is left', "(new Settings('s4.json', ['a' => 1]))->set('a', 2); return [is_file('s4.json'), is_file('s4.json.tmp')];", [true, false])],
    ['Use `JSON_THROW_ON_ERROR`. Without it, broken JSON is silently `null`.', '`isset` says no to `null`. `array_key_exists` knows better.', 'Keep the changes apart from the defaults.'],
    '`rename` is one step for the operating system. Everybody sees either the old file or the new one, never a half.', { demo: "$s = new Settings('settings.json', ['paper' => 'A4', 'copies' => 1]);\n$s->set('copies', 3);\necho file_get_contents('settings.json');" }),
  C('c9-due', ['DateTimeImmutable', 'dates'], 'Ready in Three Working Days', 'Delivery dates, invoices, reminders: date rules are in every business program.',
    'Write `readyOn(string $start, int $days, array $holidays): string`. `$start` is a date like `2026-12-24`. The shop needs `$days` working days. The start day itself doesn\'t count. Sundays and the dates in `$holidays` don\'t count.\n\nReturn the date like `Tue, 29 Dec 2026`.\n\nWith 0 days it is ready on the start day, or, if that is a day off, on the next working day.',
    `function readyOn(string $start, int $days, array $holidays): string\n{\n    // Your code here\n}\n`,
    P`function readyOn(string $start, int $days, array $holidays): string
{
    $day = new DateTimeImmutable($start);
    $isOff = fn(DateTimeImmutable $d) => $d->format('N') === '7' || in_array($d->format('Y-m-d'), $holidays, true);
    while ($days > 0 || $isOff($day)) {
        $day = $day->modify('+1 day');
        if (!$isOff($day)) {
            $days--;
        }
    }
    return $day->format('D, j M Y');
}
`,
    [T('over a Sunday and a holiday', "return readyOn('2026-12-24', 3, ['2026-12-25']);", 'Tue, 29 Dec 2026'), T('over the end of the year', "return readyOn('2026-12-31', 1, ['2027-01-01']);", 'Sat, 2 Jan 2027'),
      T('0 days on a working day', "return readyOn('2026-12-24', 0, []);", 'Thu, 24 Dec 2026'), T('0 days on a Sunday', "return readyOn('2026-12-27', 0, ['2026-12-28']);", 'Tue, 29 Dec 2026'),
      T('29 February', "return readyOn('2028-02-28', 1, []);", 'Tue, 29 Feb 2028')],
    ['`$day->modify(\'+1 day\')` gives a **new** object. Use the result.', '`format(\'N\')` is 1 for Monday to 7 for Sunday.', 'Go one day further and count down only on working days.'],
    'Never calculate with 86400 seconds. In many countries some days have 23 or 25 hours. `modify` knows the calendar.', { demo: "echo readyOn('2026-12-24', 3, ['2026-12-25']);" }),
  C('c9-order', ['preg_match', 'regex'], 'Find the Orders in a Message', 'Customers write as they like. A pattern finds the parts that you need.',
    'Orders arrive as messages: `Hi! 100x A4 poster please, and 25 x a3 banner. Call 98400`.\n\nWrite `findOrders(string $message): array`. It finds every "number x size word" and returns `[[\'count\' => 100, \'size\' => \'A4\', \'item\' => \'poster\'], ...]`.\n\n- There may be spaces around the `x`, and it can be `x` or `X`.\n- Sizes are `A` or `a` and one digit from 0 to 6. In the result always a big `A`.\n- The item is one word of letters, in small letters in the result.',
    `function findOrders(string $message): array\n{\n    // Your code here\n}\n`,
    P`function findOrders(string $message): array
{
    preg_match_all('/\b(?<count>\d+)\s*x\s*(?<size>a[0-6])\s+(?<item>[a-z]+)/i', $message, $found, PREG_SET_ORDER);
    return array_map(fn($m) => [
        'count' => (int) $m['count'],
        'size' => strtoupper($m['size']),
        'item' => strtolower($m['item']),
    ], $found);
}
`,
    [T('two orders in one message', "return findOrders('Hi! 100x A4 poster please, and 25 X a3 Banner. Call 98400');", [{ count: 100, size: 'A4', item: 'poster' }, { count: 25, size: 'A3', item: 'banner' }]),
      T('a size that does not exist', "return findOrders('10x A9 poster, 10x B4 card');", []), T('A45 is not a size', "return findOrders('10x A45 poster');", []), T('no order', "return findOrders('Hello?');", [])],
    ['Build it piece by piece: `(\\d+)`, then `\\s*x\\s*`, then `(a[0-6])` ...', 'The `i` behind the pattern ignores big and small letters.', '`(?<count>\\d+)` gives a part a name. `PREG_SET_ORDER` puts one match into one array.'],
    'Name the parts of a pattern. `$m[\'size\']` is easier to read than `$m[2]`, and it still works when the pattern changes.', { demo: "print_r(findOrders('100x A4 poster and 25 x a3 banner'));" }),

  // ---------- 10 PDO ----------
  C('c10-find', ['PDO', 'prepared statements', 'SQL injection'], 'Search Without a Hole', 'SQL injection is still one of the most common ways to lose a whole database.',
    'This search works, but `Mani\' OR \'1\'=\'1` shows **all** customers.\n\nRewrite `findCustomers(PDO $db, string $name, ?string $city = null): array`:\n\n- `$name` finds every customer whose name **contains** the text.\n- `%` and `_` in `$name` are normal letters, not wildcards.\n- With `$city` only customers from this city.\n- The result is a list of names, sorted by name.',
    `function findCustomers(PDO $db, string $name, ?string $city = null): array\n{\n    return $db->query("SELECT name FROM customers WHERE name LIKE '%$name%' ORDER BY name")->fetchAll(PDO::FETCH_COLUMN);\n}\n`,
    P`function findCustomers(PDO $db, string $name, ?string $city = null): array
{
    $sql = "SELECT name FROM customers WHERE name LIKE ? ESCAPE '!'";
    $values = ['%' . str_replace(['!', '%', '_'], ['!!', '!%', '!_'], $name) . '%'];
    if ($city !== null) {
        $sql .= ' AND city = ?';
        $values[] = $city;
    }
    $query = $db->prepare($sql . ' ORDER BY name');
    $query->execute($values);
    return $query->fetchAll(PDO::FETCH_COLUMN);
}
`,
    [['part of a name', "'an'", ['Divan', 'Mani']], ['nobody gets in with quotes', '"Mani\' OR \'1\'=\'1"', []], ['a name with a quote', '"O\'B"', ["O'Brien"]], ['only from one city', "'an', 'Salem'", ['Divan']],
      ['quotes in the city', "'', \"x' OR '1'='1\"", []], ['% is a normal letter', "'%'", ['100% Prints']], ['_ and ! are normal letters', "'_'", []]].map(([d, args, out]) =>
      T(d, `$db = new PDO('sqlite::memory:'); $db->exec("CREATE TABLE customers (name TEXT, city TEXT); INSERT INTO customers VALUES ('Mani','Madurai'),('Divan','Salem'),('O''Brien','Salem'),('100% Prints','Salem')"); return findCustomers($db, ${args});`, out)),
    ['Write `?` in the SQL text and give the value to `execute([...])`.', 'The `%` signs belong to the value, not to the SQL: `\'%\' . $name . \'%\'`.', '`LIKE ? ESCAPE \'!\'` says: after a `!`, the signs `%` and `_` are normal letters.'],
    'With `?` the value travels separately. The database never reads it as SQL, whatever is in it.', { demo: `$db = new PDO('sqlite::memory:'); $db->exec("CREATE TABLE customers (name TEXT, city TEXT); INSERT INTO customers VALUES ('Mani','Madurai'),('Divya','Salem')");\nprint_r(findCustomers($db, "Mani' OR '1'='1")); print_r(findCustomers($db, 'i'));` }),
  C('c10-pay', ['transactions', 'PDO'], 'All or Nothing', 'Paper gone from the stock, but no order: this happens when a program stops in the middle.',
    'Tables: `stock (item, sheets)`, `orders (id, customer)` and `order_items (order_id, item, sheets)`.\n\nWrite `placeOrder(PDO $db, string $customer, array $items): int`. `$items` is `[\'A4\' => 100, \'A3\' => 20]`.\n\n- It saves the order, one row per item, and takes the sheets from the stock. It returns the id of the order.\n- If there isn\'t enough of one item, or it doesn\'t exist, throw a `RuntimeException` with `Not enough A3`. Then **nothing** may be changed.\n- Every other error must also leave nothing behind and go up.\n- Take the sheets with **one** `UPDATE` that also checks the amount. First looking and then writing goes wrong when two people order at the same time.',
    `function placeOrder(PDO $db, string $customer, array $items): int\n{\n    // Your code here\n}\n`,
    P`function placeOrder(PDO $db, string $customer, array $items): int
{
    $db->beginTransaction();
    try {
        $db->prepare('INSERT INTO orders (customer) VALUES (?)')->execute([$customer]);
        $id = (int) $db->lastInsertId();
        $take = $db->prepare('UPDATE stock SET sheets = sheets - ? WHERE item = ? AND sheets >= ?');
        $save = $db->prepare('INSERT INTO order_items (order_id, item, sheets) VALUES (?, ?, ?)');
        foreach ($items as $item => $sheets) {
            $take->execute([$sheets, $item, $sheets]);
            if ($take->rowCount() !== 1) {
                throw new RuntimeException("Not enough $item");
            }
            $save->execute([$id, $item, $sheets]);
        }
        $db->commit();
        return $id;
    } catch (Throwable $e) {
        $db->rollBack();
        throw $e;
    }
}
`,
    [T('a good order', "DB $id = placeOrder($db, 'Mani', ['A4' => 100, 'A3' => 20]); return [$id, $state()];", [1, [{ A3: 0, A4: 400 }, 1, 2]]),
      T('not enough of the second item: nothing changes', "DB try { placeOrder($db, 'Mani', ['A4' => 100, 'A3' => 21]); } catch (RuntimeException $e) { return [$e->getMessage(), $state()]; }", ['Not enough A3', [{ A3: 20, A4: 500 }, 0, 0]]),
      T('an item that does not exist', "DB try { placeOrder($db, 'Mani', ['A9' => 1]); } catch (RuntimeException $e) { return [$e->getMessage(), $state()[1]]; }", ['Not enough A9', 0]),
      T('another error: nothing changes, and it goes up', "DB $db->exec(\"CREATE TRIGGER t BEFORE INSERT ON order_items WHEN NEW.item = 'A3' BEGIN SELECT RAISE(ABORT, 'disk full'); END\"); try { placeOrder($db, 'Mani', ['A4' => 1, 'A3' => 1]); } catch (PDOException) { return [$db->inTransaction(), $state()]; }", [false, [{ A3: 20, A4: 500 }, 0, 0]]),
      T('the next order works after a failed one', "DB try { placeOrder($db, 'Mani', ['A9' => 1]); } catch (RuntimeException) {} placeOrder($db, 'Divya', ['A4' => 1]); return $state();", [{ A3: 20, A4: 499 }, 1, 1])]
      .map(t => ({ ...t, run: t.run.replace('DB ', `$db = new PDO('sqlite::memory:'); $db->exec("CREATE TABLE stock (item TEXT, sheets INT); CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT); CREATE TABLE order_items (order_id INT, item TEXT, sheets INT); INSERT INTO stock VALUES ('A4', 500), ('A3', 20)"); $state = fn() => [$db->query('SELECT item, sheets FROM stock ORDER BY item')->fetchAll(PDO::FETCH_KEY_PAIR), $db->query('SELECT COUNT(*) FROM orders')->fetchColumn(), $db->query('SELECT COUNT(*) FROM order_items')->fetchColumn()];\n`) })),
    ['`beginTransaction`, then `try`, at the end `commit`. In `catch (Throwable $e)`: `rollBack` and `throw $e`.', '`UPDATE stock SET sheets = sheets - ? WHERE item = ? AND sheets >= ?`', '`rowCount()` says how many rows the UPDATE changed. 0 means: not enough.'],
    'A transaction is a promise: either everything is saved or nothing. The condition inside the UPDATE makes sure that the stock never goes below zero.', { demo: `$db = new PDO('sqlite::memory:'); $db->exec("CREATE TABLE stock (item TEXT, sheets INT); CREATE TABLE orders (id INTEGER PRIMARY KEY, customer TEXT); CREATE TABLE order_items (order_id INT, item TEXT, sheets INT); INSERT INTO stock VALUES ('A4', 500), ('A3', 20)");\necho 'Order ', placeOrder($db, 'Mani', ['A4' => 100]), "\\n"; print_r($db->query('SELECT * FROM stock')->fetchAll(PDO::FETCH_KEY_PAIR));` }),
  C('c10-repo', ['repository', 'PDO', 'objects'], 'One Home for the SQL', 'If SQL is spread over 40 files, nobody dares to rename a column.',
    'Write the class `JobRepository`. The table is `jobs (id INTEGER PRIMARY KEY, name TEXT NOT NULL, sheets INT NOT NULL, done INT NOT NULL DEFAULT 0)`. `Job` is given.\n\n- `new JobRepository(PDO $db)`\n- `save(Job $job): Job`: with `id` null it inserts and returns a **new** `Job` with the id. Otherwise it updates. If there is no row with this id, throw an `OutOfBoundsException` with `No job 7`.\n- `find(int $id): ?Job`\n- `open(): array`: all jobs that aren\'t done, the biggest first, then by id. All are `Job` objects.',
    `final readonly class Job\n{\n    public function __construct(public ?int $id, public string $name, public int $sheets, public bool $done = false)\n    {\n    }\n}\n\n// Your code here\n`,
    P`final readonly class Job
{
    public function __construct(public ?int $id, public string $name, public int $sheets, public bool $done = false)
    {
    }
}

final class JobRepository
{
    public function __construct(private PDO $db)
    {
    }

    public function save(Job $job): Job
    {
        if ($job->id === null) {
            $this->db->prepare('INSERT INTO jobs (name, sheets, done) VALUES (?, ?, ?)')->execute([$job->name, $job->sheets, (int) $job->done]);
            return new Job((int) $this->db->lastInsertId(), $job->name, $job->sheets, $job->done);
        }
        $update = $this->db->prepare('UPDATE jobs SET name = ?, sheets = ?, done = ? WHERE id = ?');
        $update->execute([$job->name, $job->sheets, (int) $job->done, $job->id]);
        if ($update->rowCount() === 0) {
            throw new OutOfBoundsException("No job $job->id");
        }
        return $job;
    }

    public function find(int $id): ?Job
    {
        $query = $this->db->prepare('SELECT * FROM jobs WHERE id = ?');
        $query->execute([$id]);
        $row = $query->fetch(PDO::FETCH_ASSOC);
        return $row ? $this->toJob($row) : null;
    }

    /** @return list<Job> */
    public function open(): array
    {
        return array_map($this->toJob(...), $this->db->query('SELECT * FROM jobs WHERE done = 0 ORDER BY sheets DESC, id')->fetchAll(PDO::FETCH_ASSOC));
    }

    private function toJob(array $row): Job
    {
        return new Job((int) $row['id'], $row['name'], (int) $row['sheets'], (bool) $row['done']);
    }
}
`,
    [T('a new job gets an id', "DB $j = $r->save(new Job(null, 'poster', 5)); return [$j, $r->find($j->id)];", [{ id: 1, name: 'poster', sheets: 5, done: false }, { id: 1, name: 'poster', sheets: 5, done: false }]),
      T('update', "DB $j = $r->save(new Job(null, 'poster', 5)); $r->save(new Job($j->id, 'banner', 6, true)); return [$r->find(1), $db->query('SELECT COUNT(*) FROM jobs')->fetchColumn()];", [{ id: 1, name: 'banner', sheets: 6, done: true }, 1]),
      T('not there', 'DB return $r->find(9);', null), T('open jobs, the biggest first', "DB foreach ([['a', 5], ['b', 9], ['c', 5], ['d', 99, true]] as $j) $r->save(new Job(null, ...$j)); return array_map(fn(Job $j) => $j->name, $r->open());", ['b', 'a', 'c']),
      E('update of a job that is gone', "DB $r->save(new Job(7, 'x', 1));", 'OutOfBoundsException: No job 7')]
      .map(t => ({ ...t, run: t.run.replace('DB ', "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE jobs (id INTEGER PRIMARY KEY, name TEXT NOT NULL, sheets INT NOT NULL, done INT NOT NULL DEFAULT 0)'); $r = new JobRepository($db); ") })),
    ['One private method makes a `Job` from a row. `find` and `open` both use it.', '`$this->toJob(...)` with three dots makes a function out of a method, ready for `array_map`.', 'SQLite has no bool. Save `(int) $done`, read `(bool) $row[\'done\']`.'],
    'The rest of the program only knows `Job` objects. If a column gets a new name, only this class changes.', { demo: "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE jobs (id INTEGER PRIMARY KEY, name TEXT NOT NULL, sheets INT NOT NULL, done INT NOT NULL DEFAULT 0)');\n$r = new JobRepository($db); $r->save(new Job(null, 'poster', 5)); $r->save(new Job(null, 'cards', 50)); print_r($r->open());" }),
  S('c10-n1', ['N+1', 'performance'], '101 Questions to the Database', 'The page is fast on your PC and takes 8 seconds with real data. This is the most common reason.',
    'The page shows 100 orders with the names of the customers. Which line makes it slow?',
    `$orders = $db->query('SELECT * FROM orders ORDER BY id DESC LIMIT 100')->fetchAll();\n$find = $db->prepare('SELECT name FROM customers WHERE id = ?');\nforeach ($orders as &$order) {\n    $find->execute([$order['customer_id']]);\n    $order['customer'] = $find->fetchColumn();\n}`, 3,
    ['Count how often the database is asked.', 'One question inside of a loop is 100 questions.'],
    'This is the N+1 problem: one query for the list and one for every row. One `JOIN customers ON customers.id = orders.customer_id` gets everything at once.'),

  // ---------- 11 Composer and tests ----------
  C('c11-autoload', ['namespaces', 'PSR-4', 'autoload'], 'Where Does This Class Live?', 'Composer finds 5,000 classes without one `require`. This is how.',
    'PSR-4 connects namespaces with folders: `[\'Shop\\\\\' => \'src/\', \'Shop\\\\Tests\\\\\' => \'tests/\']`.\n\nWrite `classFile(string $class, array $map): ?string`:\n\n- `Shop\\Order\\Cart` is `src/Order/Cart.php`\n- `Shop\\Tests\\CartTest` is `tests/CartTest.php`, because the **longest** fitting prefix counts\n- `null` if nothing fits. `Shopping\\Cart` doesn\'t belong to `Shop\\`.',
    `function classFile(string $class, array $map): ?string\n{\n    // Your code here\n}\n`,
    P`function classFile(string $class, array $map): ?string
{
    uksort($map, fn($a, $b) => strlen($b) <=> strlen($a));
    foreach ($map as $prefix => $folder) {
        if (str_starts_with($class, $prefix)) {
            return $folder . str_replace('\\', '/', substr($class, strlen($prefix))) . '.php';
        }
    }
    return null;
}
`,
    [T('a class in a folder', P`return classFile('Shop\Order\Cart', ['Shop\\' => 'src/']);`, 'src/Order/Cart.php'), T('the longest prefix', P`return classFile('Shop\Tests\CartTest', ['Shop\\' => 'src/', 'Shop\\Tests\\' => 'tests/']);`, 'tests/CartTest.php'),
      T('nothing fits', P`return [classFile('Shopping\Cart', ['Shop\\' => 'src/']), classFile('PDO', ['Shop\\' => 'src/'])];`, [null, null]),
      T('the name of the shop appears again', P`return classFile('Shop\Shop\Shop', ['Shop\\' => 'src/']);`, 'src/Shop/Shop.php')],
    ['In quotes a backslash at the end must be doubled: `\'\\\\\'`.', '`str_starts_with($class, $prefix)` checks, `substr` cuts the prefix off.', 'Sort the prefixes by length first, the longest one in front.'],
    'With `spl_autoload_register` PHP asks a function like this whenever it meets an unknown class. That is all the magic of Composer\'s autoload.', { demo: P`echo classFile('Shop\Order\Cart', ['Shop\\' => 'src/']);` }),
  M('kc-c11-lock', ['composer.lock'], 'Install or Update?', 'The wrong one of these two commands on a server has caused many bad evenings.',
    'You deploy to the server. Which command do you run there, and why?', `composer install --no-dev --optimize-autoloader\ncomposer update`,
    ['composer install: it takes exactly the versions from composer.lock that you have tested', 'composer update: the server should always have the newest versions', 'Both, first update and then install', 'None: copy the vendor folder through git'],
    ['One of them reads `composer.lock`, the other one writes it.', 'Which versions did your tests run with?'],
    '`update` looks for new versions and writes `composer.lock`. Do that on your PC, test, and commit the lock file. The server only installs.'),
  C('c11-tests', ['testing', 'edge cases'], 'Write the Tests, We Bring the Bugs', 'A test that can\'t fail is decoration. Good tests catch the wrong versions.',
    'This time you write the **tests**. The function under test is `discount(int $paise): int`:\n\n- below 100000 paise there is no discount\n- from 100000 on it is 5 %, from 500000 on 10 %\n- the discount is rounded **down** to whole paise\n- the discount is never more than 200000 paise\n- a negative amount throws an `InvalidArgumentException`\n\nWrite `check(callable $discount): bool`. It returns `true` for the right version and `false` for a wrong one. We call it with one right and eight wrong versions.',
    `function check(callable $discount): bool\n{\n    return $discount(0) === 0;\n    // This is not enough yet\n}\n`,
    P`function check(callable $discount): bool
{
    $cases = [
        [0, 0], [99999, 0], [100000, 5000], [100019, 5000], [499999, 24999],
        [500000, 50000], [2000000, 200000], [2000010, 200000], [9000000, 200000],
    ];
    foreach ($cases as [$paise, $expected]) {
        if ($discount($paise) !== $expected) {
            return false;
        }
    }
    try {
        $discount(-1);
        return false;
    } catch (InvalidArgumentException) {
        return true;
    }
}
`,
    [['accepts the right version', '>= 500000', '>= 500000', true], ['finds: 100000 gets nothing', '>= 100000', '> 100000'], ['finds: 500000 gets only 5 %', '>= 500000', '> 500000'], ['finds: rounds up', 'floor(', 'ceil('], ['finds: rounds to the nearest', 'floor(', 'round('],
      ['finds: no limit', 'min(200000, ', '('], ['finds: returns a float', '(int) ', ''], ['finds: takes negative amounts', "if ($p < 0) throw new InvalidArgumentException('negative');", ''], ['finds: 0 is an error', '$p < 0', '$p <= 0']].map(([d, a, b, ok]) =>
      T(d, `try { return check(${"function ($p) { if ($p < 0) throw new InvalidArgumentException('negative'); $rate = $p >= 500000 ? 10 : ($p >= 100000 ? 5 : 0); return (int) min(200000, floor($p * $rate / 100)); }".replace(a, () => b)}); } catch (Throwable) { return false; }`, !!ok)),
    ['Test exactly at the border and one step before it: 99999 and 100000.', 'For rounding you need an amount where 5 % isn\'t a whole number. Try one where the rest is small, and one where it is big.', 'For the exception: `try { $discount(-1); return false; } catch (InvalidArgumentException) {}`.'],
    'Borders, rounding, limits and errors: ask for these four in every test. In PHPUnit the list of cases becomes a data provider.', { demo: "var_dump(check(fn($p) => $p >= 100000 ? intdiv($p, 20) : 0));" }),
  C('c11-clock', ['test doubles', 'dependency injection'], 'A Clock You Can Turn', 'Code that asks for the time itself can only be tested at the right moment.',
    'Coupons are valid until a certain time. The interface `Clock` is given.\n\nWrite two classes:\n\n- `Coupons(Clock $clock)` with `create(string $code, int $days): void` and `isValid(string $code): bool`. A coupon is valid for `$days` × 24 hours. At exactly this moment it is over. An unknown code isn\'t valid.\n- `TestClock` implements `Clock`. `new TestClock(\'2026-12-24 10:00\')` stands still. `forward(string $by): void` moves it, for example by `\'2 days\'`.\n\nTimes are in the time zone UTC.',
    `date_default_timezone_set('UTC');\n\ninterface Clock\n{\n    public function now(): DateTimeImmutable;\n}\n\n// Your code here\n`,
    P`date_default_timezone_set('UTC');

interface Clock
{
    public function now(): DateTimeImmutable;
}

final class TestClock implements Clock
{
    private DateTimeImmutable $now;

    public function __construct(string $start)
    {
        $this->now = new DateTimeImmutable($start);
    }

    public function now(): DateTimeImmutable
    {
        return $this->now;
    }

    public function forward(string $by): void
    {
        $this->now = $this->now->modify('+' . $by);
    }
}

final class Coupons
{
    /** @var array<string, DateTimeImmutable> */
    private array $until = [];

    public function __construct(private Clock $clock)
    {
    }

    public function create(string $code, int $days): void
    {
        $this->until[$code] = $this->clock->now()->modify("+$days days");
    }

    public function isValid(string $code): bool
    {
        return isset($this->until[$code]) && $this->clock->now() < $this->until[$code];
    }
}
`,
    [T('valid until the last second', "$c = new TestClock('2026-12-24 10:00'); $k = new Coupons($c); $k->create('DIWALI', 2); $c->forward('1 day'); $a = $k->isValid('DIWALI'); $c->forward('86399 seconds'); $b = $k->isValid('DIWALI'); $c->forward('1 second'); return [$a, $b, $k->isValid('DIWALI')];", [true, true, false]),
      T('unknown code', "return (new Coupons(new TestClock('2026-01-01')))->isValid('X');", false), T('the test clock stands still', "$c = new TestClock('2026-12-24 10:00'); return [$c->now()->format('Y-m-d H:i:s'), $c->now() == $c->now()];", ['2026-12-24 10:00:00', true]),
      T('works with every clock', "$k = new Coupons(new class implements Clock { public function now(): DateTimeImmutable { return new DateTimeImmutable; } }); $k->create('A', 1); $k->create('B', 0); return [$k->isValid('A'), $k->isValid('B')];", [true, false])],
    ['`Coupons` never calls `new DateTimeImmutable()` or `time()`. It asks `$this->clock->now()`.', '`DateTimeImmutable` objects can be compared with `<`.', '`$this->now = $this->now->modify(\'+2 days\')`: the result is a new object.'],
    'What a class needs from outside (time, mail, payment) comes in through the constructor. In the test you hand in a simple stand-in.', { demo: "$c = new TestClock('2026-12-24 10:00'); $k = new Coupons($c); $k->create('DIWALI', 2);\nvar_dump($k->isValid('DIWALI')); $c->forward('3 days'); var_dump($k->isValid('DIWALI'));" }),

  // ---------- 12 The web ----------
  C('c12-search', ['$_GET', 'htmlspecialchars', 'http_response_code'], 'A Search Page', 'This small page has everything: input, output, an empty state, and one chance to get hacked.',
    'The visitor calls `/?q=card`. Print HTML:\n\n- always a field with the old search text: `<input name="q" value="card">`\n- without `q`, or if it is only spaces: `<p>What are you looking for?</p>`\n- otherwise a list with every item that contains the text (big and small letters are the same): `<ul><li>Wedding card</li><li>Visiting card</li></ul>`\n- nothing found: status **404** and `<p>Nothing for card</p>`\n\nThe text comes from a stranger. It must never become HTML. And somebody can call `/?q[]=x`: then `q` is an array. Treat that like no search.',
    `$items = ['Wedding card', 'Visiting card', 'Poster A3', 'Calendar "Sivakasi"'];\n\n// Your code here\n`,
    P`$items = ['Wedding card', 'Visiting card', 'Poster A3', 'Calendar "Sivakasi"'];

$q = is_string($_GET['q'] ?? null) ? trim($_GET['q']) : '';
$found = array_filter($items, fn($item) => stripos($item, $q) !== false);
if ($q !== '' && !$found) {
    http_response_code(404);
}
$e = fn(string $text) => htmlspecialchars($text);
?>
<input name="q" value="<?= $e($q) ?>">
<?php if ($q === ''): ?>
<p>What are you looking for?</p>
<?php elseif ($found): ?>
<ul><?php foreach ($found as $item): ?><li><?= $e($item) ?></li><?php endforeach ?></ul>
<?php else: ?>
<p>Nothing for <?= $e($q) ?></p>
<?php endif ?>
`,
    [W('no search yet', [['GET', '/']], [[200, '<input name="q" value=""> <p>What are you looking for?</p>']]), W('two hits', [['GET', '/?q=CARD']], [[200, '<input name="q" value="CARD"> <ul><li>Wedding card</li><li>Visiting card</li></ul>']]),
      W('nothing found: 404', [['GET', '/?q=mug']], [[404, '<input name="q" value="mug"> <p>Nothing for mug</p>']]),
      W('a stranger sends HTML', [['GET', '/?q=%22%3E%3Cb%3E']], [[404, '<input name="q" value="&quot;&gt;&lt;b&gt;"> <p>Nothing for &quot;&gt;&lt;b&gt;</p>']]),
      W('an item with quotes', [['GET', '/?q=calendar']], [[200, '<input name="q" value="calendar"> <ul><li>Calendar &quot;Sivakasi&quot;</li></ul>']]),
      W('q as an array', [['GET', '/?q[]=x']], [[200, '<input name="q" value=""> <p>What are you looking for?</p>']])],
    ['Set the status **before** the first HTML is printed.', '`htmlspecialchars` for everything that isn\'t your own HTML, also for the names of the items.', '`is_string($_GET[\'q\'] ?? null)` is false for a missing value and for an array.'],
    'First think (read, check, search), then print. And everything that goes into HTML goes through `htmlspecialchars`.', { demo: '// try: GET /\n// try: GET /?q=card\n// try: GET /?q=%3Cb%3E' }),
  C('c12-form', ['$_POST', 'redirect', 'validation'], 'The Order Form', 'Reload the page and the order goes in twice. This pattern stops that.',
    'Build the page `/` with an order form. Orders are saved in the file `orders.txt`, one name per line.\n\n- `GET /`: status 200 and `<p>Orders: 0</p>` with the number of orders\n- `POST /` with a `name` that isn\'t empty (after `trim`) and not longer than 40 letters: save it, then answer with **303** and `Location: /`, without text\n- otherwise **422** and `<p>Please enter your name</p>`\n- any other method: **405** with the header `Allow: GET, POST`, without text\n\nA name can contain line breaks if somebody is nasty. Make sure that one form gives exactly one line: replace every kind of whitespace in a row with one space.',
    `// Your code here\n`,
    P`switch ($_SERVER['REQUEST_METHOD']) {
    case 'GET':
        $lines = is_file('orders.txt') ? file('orders.txt') : [];
        echo '<p>Orders: ' . count($lines) . '</p>';
        break;

    case 'POST':
        $name = $_POST['name'] ?? '';
        $name = is_string($name) ? trim(preg_replace('/\s+/', ' ', $name)) : '';
        if ($name === '' || mb_strlen($name) > 40) {
            http_response_code(422);
            echo '<p>Please enter your name</p>';
            break;
        }
        file_put_contents('orders.txt', $name . "\n", FILE_APPEND | LOCK_EX);
        header('Location: /', true, 303);
        break;

    default:
        http_response_code(405);
        header('Allow: GET, POST');
}
`,
    [W('order and look again', [['GET', '/'], ['POST', '/', 'name=Mani'], ['GET', '/']], [[200, '<p>Orders: 0</p>'], [303, '', { Location: '/' }], [200, '<p>Orders: 1</p>']]),
      W('no name', [['POST', '/', 'name=++'], ['POST', '/', ''], ['GET', '/']], [[422, '<p>Please enter your name</p>'], [422, '<p>Please enter your name</p>'], [200, '<p>Orders: 0</p>']]),
      W('40 letters are fine, 41 are not', [['POST', '/', 'name=' + '%C3%A9'.repeat(40)], ['POST', '/', 'name=' + 'a'.repeat(41)]], [[303, ''], [422, '<p>Please enter your name</p>']]),
      W('one form, one line', [['POST', '/', 'name=Mani%0AFake%0D%0AFake2'], ['GET', '/']], [[303, ''], [200, '<p>Orders: 1</p>']]),
      W('another method', [['DELETE', '/']], [[405, '', { Allow: 'GET, POST' }]])],
    ['`$_SERVER[\'REQUEST_METHOD\']` says GET or POST.', '`header(\'Location: /\', true, 303)` sends the browser to a new page with GET.', '`file_put_contents($file, $text, FILE_APPEND | LOCK_EX)` adds a line safely.'],
    'POST, redirect, GET: after the redirect a reload only repeats the harmless GET.', { demo: '// try: POST / name=Mani\n// try: POST / name=\n// try: GET /' }),
  C('c12-router', ['routing', 'regex'], 'A Small Router', 'Every framework has one. After this exercise there is no magic left in it.',
    'Write the class `Router`:\n\n- `add(string $method, string $path, callable $handler): void`. A path can have parts in braces: `/orders/{id}`.\n- `handle(string $method, string $url): array` returns `[status, body]`.\n\n| | Answer |\n|---|---|\n| found | `[200, $handler($params)]`, for example `$params = [\'id\' => \'7\']` |\n| no path fits | `[404, \'Not found\']` |\n| the path fits, but not the method | `[405, \'Use GET, POST\']` with the allowed methods in the order of `add` |\n\nA part in braces takes everything except `/`. What comes after `?` in the URL doesn\'t matter. Values like `%20` are decoded. A dot in a path is just a dot.',
    `final class Router\n{\n    // Your code here\n}\n`,
    P`final class Router
{
    private array $routes = [];

    public function add(string $method, string $path, callable $handler): void
    {
        $pattern = preg_replace('/\\\\\{(\w+)\\\\\}/', '(?<$1>[^/]+)', preg_quote($path, '#'));
        $this->routes[] = [$method, "#^$pattern$#D", $handler];
    }

    public function handle(string $method, string $url): array
    {
        $path = explode('?', $url, 2)[0];
        $allowed = [];
        foreach ($this->routes as [$wanted, $pattern, $handler]) {
            if (!preg_match($pattern, $path, $match)) {
                continue;
            }
            if ($wanted === $method) {
                $params = array_filter($match, is_string(...), ARRAY_FILTER_USE_KEY);
                return [200, $handler(array_map(rawurldecode(...), $params))];
            }
            $allowed[] = $wanted;
        }
        return $allowed ? [405, 'Use ' . implode(', ', $allowed)] : [404, 'Not found'];
    }
}
`,
    [T('a fixed path', "R return $r->handle('GET', '/orders?page=2');", [200, 'list']), T('a part in braces', "R return $r->handle('GET', '/orders/7');", [200, { id: '7' }]),
      T('two parts, decoded', "R return $r->handle('GET', '/orders/7/files/my%20card.pdf');", [200, { id: '7', name: 'my card.pdf' }]), T('nothing fits', "R return [$r->handle('GET', '/orders/7/x')[0], $r->handle('GET', '/orders/')[0], $r->handle('GET', '/order')[0]];", [404, 404, 404]),
      T('wrong method', "R return $r->handle('DELETE', '/orders');", [405, 'Use GET, POST']), T('a dot is a dot', "R return [$r->handle('GET', '/robots.txt')[0], $r->handle('GET', '/robotsxtxt')[0]];", [200, 404])]
      .map(t => ({ ...t, run: t.run.replace('R ', "$r = new Router; $r->add('GET', '/orders', fn() => 'list'); $r->add('POST', '/orders', fn() => 'new'); $r->add('GET', '/orders/{id}', fn($p) => $p); $r->add('GET', '/orders/{id}/files/{name}', fn($p) => $p); $r->add('GET', '/robots.txt', fn() => 'robots'); ") })),
    ['Turn `/orders/{id}` into a pattern: `#^/orders/(?<id>[^/]+)$#`.', '`preg_quote` protects dots. It also puts a backslash in front of `{` and `}`.', 'Go through all routes. Collect the methods where only the path fits. Decide between 404 and 405 at the end.'],
    'Laravel and Symfony do the same, only faster (they join all patterns into one) and with more comfort.', { difficulty: 'hard', demo: "$r = new Router; $r->add('GET', '/orders/{id}', fn($p) => \"Order {$p['id']}\");\nprint_r($r->handle('GET', '/orders/7')); print_r($r->handle('POST', '/orders/7'));" }),
  C('c12-api', ['REST', 'JSON', 'status codes', 'SQLite'], 'An API for Orders', 'This is the daily bread of a backend developer: read JSON, check, save, answer.',
    'Build a JSON API. The database is a file and stays between the requests. The table is ready.\n\n| Request | Answer |\n|---|---|\n| `GET /orders` | 200 and all orders: `[{"id": 1, "item": "card", "count": 100}]` |\n| `POST /orders` with `{"item": "card", "count": 100}` | 201, the new order, and the header `Location: /orders/1` |\n| `GET /orders/1` | 200 and the order, or 404 |\n| `DELETE /orders/1` | 204 without text, or 404 |\n| broken JSON | 400 `{"error": "Invalid JSON"}` |\n| `item` isn\'t `card`, `poster` or `banner`, or `count` isn\'t an int from 1 to 10000 | 422 `{"error": "Invalid order"}` |\n| everything else | 404 `{"error": "Not found"}` |\n\nEvery answer with text has `Content-Type: application/json`. Numbers in JSON are numbers, not text.',
    `$db = new PDO('sqlite:shop.db');\n$db->exec('CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, item TEXT, count INT)');\n\n$method = $_SERVER['REQUEST_METHOD'];\n$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);\n$body = file_get_contents('php://input');\n\n// Your code here\n`,
    P`$db = new PDO('sqlite:shop.db');
$db->exec('CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, item TEXT, count INT)');

$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);
$body = file_get_contents('php://input');

function answer(int $status, mixed $data = null): never
{
    http_response_code($status);
    if ($status !== 204) {
        header('Content-Type: application/json');
        echo json_encode($data, JSON_UNESCAPED_UNICODE);
    }
    exit;
}

if ($path === '/orders' && $method === 'GET') {
    answer(200, $db->query('SELECT id, item, count FROM orders ORDER BY id')->fetchAll(PDO::FETCH_ASSOC));
}

if ($path === '/orders' && $method === 'POST') {
    if (!json_validate($body)) {
        answer(400, ['error' => 'Invalid JSON']);
    }
    $data = json_decode($body, true);
    $item = $data['item'] ?? null;
    $count = $data['count'] ?? null;
    if (!in_array($item, ['card', 'poster', 'banner'], true) || !is_int($count) || $count < 1 || $count > 10000) {
        answer(422, ['error' => 'Invalid order']);
    }
    $db->prepare('INSERT INTO orders (item, count) VALUES (?, ?)')->execute([$item, $count]);
    $id = (int) $db->lastInsertId();
    header("Location: /orders/$id");
    answer(201, ['id' => $id, 'item' => $item, 'count' => $count]);
}

if (preg_match('#^/orders/(\d+)$#', $path, $match)) {
    if ($method === 'GET') {
        $query = $db->prepare('SELECT id, item, count FROM orders WHERE id = ?');
        $query->execute([$match[1]]);
        if ($order = $query->fetch(PDO::FETCH_ASSOC)) {
            answer(200, $order);
        }
    }
    if ($method === 'DELETE') {
        $delete = $db->prepare('DELETE FROM orders WHERE id = ?');
        $delete->execute([$match[1]]);
        if ($delete->rowCount() === 1) {
            answer(204);
        }
    }
}

answer(404, ['error' => 'Not found']);
`,
    [W('create, read, list', [['POST', '/orders', { item: 'card', count: 100 }], ['GET', '/orders/1'], ['GET', '/orders']],
      [[201, { id: 1, item: 'card', count: 100 }, { Location: '/orders/1', 'Content-Type': 'application/json' }], [200, { id: 1, item: 'card', count: 100 }], [200, [{ id: 1, item: 'card', count: 100 }], { 'Content-Type': 'application/json' }]]),
    W('empty at the start', [['GET', '/orders']], [[200, []]]), W('delete works once', [['POST', '/orders', { item: 'card', count: 1 }], ['DELETE', '/orders/1'], ['DELETE', '/orders/1'], ['GET', '/orders/1']], [[201, null], [204, ''], [404, { error: 'Not found' }], [404, { error: 'Not found' }]]),
    W('broken JSON', [['POST', '/orders', '{"item": ']], [[400, { error: 'Invalid JSON' }]]),
    W('wrong orders are not saved', [['POST', '/orders', { item: 'gold', count: 1 }], ['POST', '/orders', { item: 'card', count: '5' }], ['POST', '/orders', { item: 'card', count: 10001 }], ['POST', '/orders', '[]'], ['POST', '/orders', '5'], ['GET', '/orders']], [[422, { error: 'Invalid order' }], [422, null], [422, null], [422, null], [422, null], [200, []]]),
    W('unknown paths', [['GET', '/'], ['GET', '/orders/abc'], ['PUT', '/orders']], [[404, { error: 'Not found' }], [404, null], [404, null]])],
    ['Write one function `answer($status, $data)` that sends everything and stops with `exit`.', '`json_validate($body)` says if it is JSON at all. Then check the fields with `is_int` and `in_array(..., true)`.', '`rowCount()` after DELETE tells you if there was something to delete.'],
    'First 400 (I can\'t read this), then 422 (I can read it, but it makes no sense). With a prepared statement for every value.', { difficulty: 'hard', demo: '// try: POST /orders {"item": "card", "count": 100}\n// try: GET /orders\n// try: POST /orders {"item": "gold"}' }),

  // ---------- 13 Login and safety ----------
  C('c13-login', ['password_hash', 'password_verify', 'sessions'], 'A Safe Login', 'A stolen database should not mean stolen passwords.',
    'Write the class `Accounts`. It keeps everything in the given array-like store `$users` (name => hash).\n\n- `register(string $name, string $password): void`. The password needs at least 10 letters, otherwise an `InvalidArgumentException` with `Password is too short`. If the name exists already (big and small letters are the same): `InvalidArgumentException` with `Name is taken`. Names are stored in small letters.\n- `login(string $name, string $password): bool`\n- If the saved hash is old (`password_needs_rehash` for `PASSWORD_BCRYPT` with the cost of the class), save a new one after a **successful** login.\n- For an unknown name, also check a password against a dummy hash. Otherwise the answer comes faster, and strangers can find out who is a customer.',
    `final class Accounts\n{\n    /** A low cost, so that the tests are quick. In real life leave it out. */\n    private const COST = ['cost' => 5];\n    private const DUMMY = '$2y$05$GgiNVtBgFVseDH5LFDzfn.656fba5CSzSGQNX2L6WR7BQmBWDEf1.';\n\n    public function __construct(public array $users = [])\n    {\n    }\n\n    // Your code here\n}\n`,
    P`final class Accounts
{
    /** A low cost, so that the tests are quick. In real life leave it out. */
    private const COST = ['cost' => 5];
    private const DUMMY = '$2y$05$GgiNVtBgFVseDH5LFDzfn.656fba5CSzSGQNX2L6WR7BQmBWDEf1.';

    public function __construct(public array $users = [])
    {
    }

    public function register(string $name, string $password): void
    {
        $name = mb_strtolower($name);
        if (mb_strlen($password) < 10) {
            throw new InvalidArgumentException('Password is too short');
        }
        if (isset($this->users[$name])) {
            throw new InvalidArgumentException('Name is taken');
        }
        $this->users[$name] = password_hash($password, PASSWORD_BCRYPT, self::COST);
    }

    public function login(string $name, string $password): bool
    {
        $name = mb_strtolower($name);
        $known = isset($this->users[$name]);
        if (!password_verify($password, $this->users[$name] ?? self::DUMMY) || !$known) {
            return false;
        }
        if (password_needs_rehash($this->users[$name], PASSWORD_BCRYPT, self::COST)) {
            $this->users[$name] = password_hash($password, PASSWORD_BCRYPT, self::COST);
        }
        return true;
    }
}
`,
    [T('register and log in', "$a = new Accounts; $a->register('Mani', 'tea-and-paper'); return [$a->login('mani', 'tea-and-paper'), $a->login('mani', 'tea-and-Paper'), $a->login('divya', 'tea-and-paper')];", [true, false, false]),
      T('the password itself is nowhere', "$a = new Accounts; $a->register('Mani', 'tea-and-paper'); $a->register('Divya', 'tea-and-paper'); return [str_contains(json_encode($a->users), 'tea-and'), $a->users['mani'] === $a->users['divya'], array_keys($a->users)];", [false, false, ['mani', 'divya']]),
      E('too short', "(new Accounts)->register('Mani', 'tea-paper');", 'InvalidArgumentException: Password is too short'), E('the name is taken', "$a = new Accounts; $a->register('Mani', 'tea-and-paper'); $a->register('MANI', 'other-password');", 'InvalidArgumentException: Name is taken'),
      T('an old hash becomes a new one, but only after a correct login', "$old = password_hash('tea-and-paper', PASSWORD_BCRYPT, ['cost' => 4]); $a = new Accounts(['mani' => $old]); $a->login('mani', 'wrong-password'); $x = $a->users['mani'] === $old; $a->login('mani', 'tea-and-paper'); return [$x, str_starts_with($a->users['mani'], '$2y$05$'), $a->login('mani', 'tea-and-paper')];", [true, true, true]),
      T('the password of the dummy opens nothing', "return (new Accounts)->login('nobody', 'dummy-password');", false)],
    ['`password_hash` makes a new salt every time. You don\'t have to save it separately.', '`password_verify($password, $hash)` compares. Never compare hashes with `===`.', '`$this->users[$name] ?? self::DUMMY` gives you a hash to check in every case.'],
    'The cost makes each guess slow for an attacker. `password_needs_rehash` lets you raise it later without asking anybody for a new password.', { demo: "$a = new Accounts; $a->register('Mani', 'tea-and-paper'); print_r($a->users); var_dump($a->login('MANI', 'tea-and-paper'));" }),
  C('c13-csrf', ['CSRF', 'sessions', 'hash_equals'], 'A Form Nobody Else Can Send', 'Another website can send a form to your shop, with your customer\'s cookie. Unless you stop it.',
    'The page `/` shows and changes the address of the visitor. The address is in the session.\n\n- `GET /` prints `<p>Address: none</p>` (or the saved one, safe for HTML) and `<input name="token" value="...">`. The token is random (32 bytes as hex), and it stays the same during the session.\n- `POST /` with `address` and the right `token` saves it and answers **303** to `/`.\n- A wrong or missing token: **403** and the text `Please reload the page`. Nothing is saved.\n\nCompare the tokens with `hash_equals`.',
    `session_start();\n\n// Your code here\n`,
    P`session_start();
$_SESSION['token'] ??= bin2hex(random_bytes(32));

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $token = $_POST['token'] ?? '';
    if (!is_string($token) || !hash_equals($_SESSION['token'], $token)) {
        http_response_code(403);
        exit('Please reload the page');
    }
    $_SESSION['address'] = (string) ($_POST['address'] ?? '');
    header('Location: /', true, 303);
    exit;
}

$address = htmlspecialchars($_SESSION['address'] ?? 'none');
echo "<p>Address: $address</p>";
echo '<input name="token" value="' . $_SESSION['token'] . '">';
`,
    [W('a first visit', [['GET', '/']], [[200, '<p>Address: none</p><input name="token" value="TOKEN">']]),
      W('with the right token', [['GET', '/'], ['POST', '/', 'token=TOKEN&address=5+Car+Street'], ['GET', '/']], [[200, null], [303, '', { Location: '/' }], [200, '<p>Address: 5 Car Street</p><input name="token" value="TOKEN">']]),
      W('no token, a wrong token, an array', [['GET', '/'], ['POST', '/', 'address=x'], ['POST', '/', 'address=x&token=abc'], ['POST', '/', 'address=x&token[]=abc'], ['GET', '/']], [[200, null], [403, 'Please reload the page'], [403, 'Please reload the page'], [403, 'Please reload the page'], [200, '<p>Address: none</p><input name="token" value="TOKEN">']]),
      W('somebody without a session', [['POST', '/', 'address=x&token=']], [[403, 'Please reload the page']]),
      W('the address is a stranger, too', [['GET', '/'], ['POST', '/', 'token=TOKEN&address=%3Cb%3E'], ['GET', '/']], [[200, null], [303, ''], [200, '<p>Address: &lt;b&gt;</p><input name="token" value="TOKEN">']])],
    ['`$_SESSION[\'token\'] ??= bin2hex(random_bytes(32));` makes the token once.', '`hash_equals($known, $given)` needs two texts. Check `is_string` first.', 'After `header(\'Location: ...\')` stop with `exit`.'],
    'The other website can send the form, but it can\'t read your page. So it doesn\'t know the token. Laravel does the same with `@csrf`.', { demo: '// try: GET /\n// try: POST / address=x&token=wrong' }),
  C('c13-token', ['hash_hmac', 'signed tokens'], 'A Ticket Nobody Can Forge', 'Password reset links, API tokens, download links: all of them are signed texts.',
    'Write two functions for links that work for a limited time:\n\n- `sign(array $data, int $expires, string $secret): string` returns `BODY.SIGNATURE`. `BODY` is the JSON of `[\'data\' => $data, \'exp\' => $expires]` in base64url. `SIGNATURE` is the HMAC-SHA256 of `BODY` as hex.\n- `verify(string $token, int $now, string $secret): ?array` returns the data. It returns `null` if anything is wrong: the shape, the signature, or the time (at `$now === $expires` it is over).\n\nbase64url is base64 with `-` for `+`, `_` for `/`, and without `=`.',
    `function sign(array $data, int $expires, string $secret): string\n{\n    // Your code here\n}\n\nfunction verify(string $token, int $now, string $secret): ?array\n{\n    // Your code here\n}\n`,
    P`function sign(array $data, int $expires, string $secret): string
{
    $json = json_encode(['data' => $data, 'exp' => $expires], JSON_THROW_ON_ERROR);
    $body = rtrim(strtr(base64_encode($json), '+/', '-_'), '=');
    return $body . '.' . hash_hmac('sha256', $body, $secret);
}

function verify(string $token, int $now, string $secret): ?array
{
    $parts = explode('.', $token);
    if (count($parts) !== 2) {
        return null;
    }
    [$body, $signature] = $parts;
    if (!hash_equals(hash_hmac('sha256', $body, $secret), $signature)) {
        return null;
    }
    $content = json_decode(base64_decode(strtr($body, '-_', '+/')), true);
    return $now < $content['exp'] ? $content['data'] : null;
}
`,
    [T('there and back', "return verify(sign(['order' => 7], 1000, 'key'), 999, 'key');", { order: 7 }), T('time is over', "return verify(sign(['order' => 7], 1000, 'key'), 1000, 'key');", null),
      T('another secret', "return verify(sign(['order' => 7], 1000, 'key'), 1, 'other');", null),
      T('somebody changes the order', "[$body, $sig] = explode('.', sign(['order' => 7], 1000, 'key')); $new = rtrim(strtr(base64_encode('{\"data\":{\"order\":8},\"exp\":1000}'), '+/', '-_'), '='); return verify(\"$new.$sig\", 1, 'key');", null),
      T('nonsense', "return [verify('', 1, 'key'), verify('abc', 1, 'key'), verify('a.b.c', 1, 'key')];", [null, null, null]),
      T('exactly this shape', "return sign(['a' => '?>?>'], 5, 'key');", 'eyJkYXRhIjp7ImEiOiI_Pj8-In0sImV4cCI6NX0.131067c3f6c8ed96a9194affbb6b6b5660439cd8db963cbc6d61ed62186d0a8d'),
      T('safe for a URL', "return preg_match('/^[\\w-]+\\.[0-9a-f]{64}$/', sign(['a' => '???>>>'], 5, 'key'));", 1)],
    ['`hash_hmac(\'sha256\', $body, $secret)` gives 64 hex letters.', 'Check the signature **before** you look into the body.', '`strtr($text, \'+/\', \'-_\')` swaps single letters.'],
    'Everybody can read the body, so put no secrets in it. But nobody can change it without the secret. JWT works the same way.', { demo: "echo $t = sign(['order' => 7], time() + 60, 'key'), \"\\n\"; print_r(verify($t, time(), 'key'));" }),
  S('c13-idor', ['authorization', 'IDOR'], 'The Bill of a Stranger', 'Logged in doesn\'t mean allowed. This hole is number one in the OWASP list.',
    'Mani is logged in and changes the number in the address bar from `/bill?id=7` to `/bill?id=8`. The page shows the bill of Divya. Which line must also check the owner?',
    `session_start();\nif (!isset($_SESSION['user_id'])) {\n    exit('Please log in');\n}\n$query = $db->prepare('SELECT * FROM bills WHERE id = ?');\n$query->execute([$_GET['id']]);\n$bill = $query->fetch();\nshowBill($bill);`, 4,
    ['The page checks that somebody is logged in. What does it not check?', 'Which line decides what can be found?'],
    'Write `WHERE id = ? AND user_id = ?` and give the id from the **session**. Then a strange bill simply doesn\'t exist: answer with 404.'),
  C('c13-files', ['paths', 'uploads', 'finfo'], 'A Name for the Upload', 'Uploads are the shortest way into a badly built server.',
    'A customer uploads a picture for a card. Write `storedName(string $original, string $bytes): string`. It returns the name under which you save it, and never trusts the customer:\n\n- The type is decided by the **first bytes**, not by the name: PNG starts with `"\\x89PNG"`, JPEG with `"\\xFF\\xD8\\xFF"`, PDF with `"%PDF-"`. Everything else throws an `InvalidArgumentException` with `Only PNG, JPEG and PDF`.\n- More than 2,000,000 bytes: `InvalidArgumentException` with `File is too big`. Check this first.\n- The result is a readable part, a dash, 16 random hex letters and the right ending: `wedding-photo-1a2b3c4d5e6f7a8b.png`.\n- The readable part comes from the name without ending, in small letters. Everything except `a-z` and `0-9` becomes one dash, no dash at start or end, at most 30 letters. If nothing is left: `file`.',
    `function storedName(string $original, string $bytes): string\n{\n    // Your code here\n}\n`,
    P`function storedName(string $original, string $bytes): string
{
    if (strlen($bytes) > 2_000_000) {
        throw new InvalidArgumentException('File is too big');
    }
    $ending = match (true) {
        str_starts_with($bytes, "\x89PNG") => 'png',
        str_starts_with($bytes, "\xFF\xD8\xFF") => 'jpg',
        str_starts_with($bytes, '%PDF-') => 'pdf',
        default => throw new InvalidArgumentException('Only PNG, JPEG and PDF'),
    };
    $name = preg_replace('/[^a-z0-9]+/', '-', strtolower(pathinfo($original, PATHINFO_FILENAME)));
    $name = trim(substr(trim($name, '-'), 0, 30), '-');
    return ($name === '' ? 'file' : $name) . '-' . bin2hex(random_bytes(8)) . '.' . $ending;
}
`,
    [T('a normal picture', "return preg_replace('/[0-9a-f]{16}/', 'R', storedName('Wedding Photo (1).PNG', \"\\x89PNG....\"));", 'wedding-photo-1-R.png'), T('the bytes decide, not the name', "return preg_replace('/[0-9a-f]{16}/', 'R', storedName('evil.php', \"\\xFF\\xD8\\xFF..\"));", 'evil-R.jpg'),
      E('PHP code with the name of a picture', "storedName('cat.png', '<?php echo 1;');", 'InvalidArgumentException: Only PNG, JPEG and PDF'), T('no way into other folders', "return preg_replace('/[0-9a-f]{16}/', 'R', storedName('../../index.pdf', '%PDF-1.7'));", 'index-R.pdf'),
      T('nothing readable left', "return preg_replace('/[0-9a-f]{16}/', 'R', storedName('???.pdf', '%PDF-1.7'));", 'file-R.pdf'), T('two uploads never meet', "return storedName('a.pdf', '%PDF-') === storedName('a.pdf', '%PDF-');", false),
      E('too big', "storedName('a.pdf', '%PDF-' . str_repeat('x', 2_000_000));", 'InvalidArgumentException: File is too big'), T('a very long name', "return strlen(storedName(str_repeat('ab ', 50) . '.pdf', '%PDF-'));", 50)],
    ['`pathinfo($original, PATHINFO_FILENAME)` is the name without folders and without ending.', '`match (true)` with `str_starts_with`. In `default` you can `throw`.', 'After cutting to 30 letters a dash can be at the end again.'],
    'Save uploads **outside** of the public folder, or let the web server never run PHP there. The random part keeps names unique and impossible to guess.', { demo: "echo storedName('Wedding Photo (1).PNG', \"\\x89PNG....\");" }),

  // ---------- 14 Laravel and production ----------
  C('c14-container', ['dependency injection', 'reflection'], 'The Heart of Laravel', 'You write a type into a constructor and Laravel hands you the object. Here is the trick.',
    'Write a class `Container`:\n\n- `get(string $class): object` builds an object. It looks at the constructor and builds everything that is needed there first. It works for classes without a constructor, too.\n- Parameters with a default value that aren\'t classes use the default.\n- `bind(string $name, callable $make): void`: from now on `get($name)` returns `$make($container)`. This is also how you say which class to take for an interface.\n- `get` returns the **same** object the next time.\n- If something can\'t be built (an interface without `bind`, an unknown class, or a parameter like `string $key` without default), throw a `LogicException` with `Cannot build NAME`, where NAME is the class that was being built.',
    `final class Container\n{\n    // Your code here\n}\n`,
    P`final class Container
{
    private array $makers = [];
    private array $objects = [];

    public function bind(string $name, callable $make): void
    {
        $this->makers[$name] = $make;
    }

    public function get(string $class): object
    {
        return $this->objects[$class] ??= isset($this->makers[$class]) ? $this->makers[$class]($this) : $this->build($class);
    }

    private function build(string $class): object
    {
        if (!class_exists($class) || !(new ReflectionClass($class))->isInstantiable()) {
            throw new LogicException("Cannot build $class");
        }
        $arguments = [];
        foreach ((new ReflectionClass($class))->getConstructor()?->getParameters() ?? [] as $parameter) {
            $type = $parameter->getType();
            $arguments[] = match (true) {
                $type instanceof ReflectionNamedType && !$type->isBuiltin() => $this->get($type->getName()),
                $parameter->isDefaultValueAvailable() => $parameter->getDefaultValue(),
                default => throw new LogicException("Cannot build $class"),
            };
        }
        return new $class(...$arguments);
    }
}
`,
    [T('builds everything that is needed', 'DEF $s = (new Container)->get(Shop::class); return [$s->mailer::class, $s->mailer->log::class, $s->name];', ['Mailer', 'Log', 'Thara']), T('the same object again', 'DEF $c = new Container; return [$c->get(Log::class) === $c->get(Log::class), $c->get(Shop::class)->mailer->log === $c->get(Log::class)];', [true, true]),
      T('an interface with bind', 'DEF $c = new Container; $c->bind(Pays::class, fn($c) => new Cash($c->get(Log::class))); return $c->get(Till::class)->pays::class;', 'Cash'), T('bind runs once', 'DEF $n = 0; $c = new Container; $c->bind("x", function () use (&$n) { $n++; return new stdClass; }); $c->get("x"); $c->get("x"); return $n;', 1),
      E('an interface without bind', 'DEF (new Container)->get(Till::class);', 'LogicException: Cannot build Pays'), E('a text without default', 'DEF (new Container)->get(NeedsKey::class);', 'LogicException: Cannot build NeedsKey'), E('no such class', '(new Container)->get("Nothing");', 'LogicException: Cannot build Nothing')]
      .map(t => ({ ...t, run: t.run.replace('DEF ', "if (!class_exists('Log')) { eval('class Log {} class Mailer { public function __construct(public Log $log) {} } class Shop { public function __construct(public Mailer $mailer, public string $name = \"Thara\") {} } interface Pays {} class Cash implements Pays { public function __construct(public Log $log) {} } class Till { public function __construct(public Pays $pays) {} } class NeedsKey { public function __construct(public string $key) {} }'); } ") })),
    ['`(new ReflectionClass($class))->getConstructor()?->getParameters() ?? []` lists what is needed.', '`$parameter->getType()->getName()` is the class name. `isBuiltin()` is true for `string`, `int` and so on.', '`isInstantiable()` is false for interfaces and abstract classes.'],
    'This is "autowiring". In Laravel the container is called `app()`, and `bind` is written in a service provider.', { difficulty: 'hard', demo: 'class Log {} class Mailer { public function __construct(public Log $log) {} }\nprint_r((new Container)->get(Mailer::class));' }),
  M('kc-c14-eager', ['Eloquent', 'N+1'], 'Why Is the Laravel Page Slow?', 'Eloquent hides the SQL. That is comfortable, until you have 200 orders.',
    'The page shows 200 orders. The log shows 201 SQL queries. What do you change?', `$orders = Order::latest()->take(200)->get();\n\nforeach ($orders as $order) {\n    echo $order->customer->name;\n}`,
    ['Order::with(\'customer\')->latest()->take(200)->get(), then it is 2 queries', 'Order::all(), because all orders at once are faster', 'Put the loop into a queue', 'Nothing. 201 queries are normal for 200 orders, and the database can do thousands per second'],
    ['When does Laravel load the customer of an order?', 'How can you tell Laravel in advance that you need the customers?'],
    '`with(\'customer\')` loads all customers with one more query. In development `Model::preventLazyLoading()` throws an error when you forget it.'),
  C('c14-cache', ['caching', 'TTL'], 'Calculate Once an Hour', 'The front page of a big shop is calculated once and served a thousand times.',
    'Write the class `Cache`. Like PHP itself it keeps nothing between two requests, so it saves files in a folder.\n\n- `new Cache(string $folder, callable $now)`; `$now()` returns the time in seconds. The folder may not exist yet.\n- `remember(string $key, int $seconds, callable $make): mixed` returns the saved value, or calls `$make()`, saves the result for `$seconds` and returns it. After exactly `$seconds` it is too old.\n- `forget(string $key): void`\n- Keys can hold everything, also `/` and `..`. `null` can be a saved value.\n- If `$make` throws, nothing is saved and the exception goes up.',
    `final class Cache\n{\n    // Your code here\n}\n`,
    P`final class Cache
{
    public function __construct(private string $folder, private $now)
    {
    }

    public function remember(string $key, int $seconds, callable $make): mixed
    {
        $file = $this->file($key);
        if (is_file($file)) {
            [$until, $value] = unserialize(file_get_contents($file), ['allowed_classes' => false]);
            if (($this->now)() < $until) {
                return $value;
            }
        }
        $value = $make();
        if (!is_dir($this->folder)) {
            mkdir($this->folder, recursive: true);
        }
        file_put_contents($file, serialize([($this->now)() + $seconds, $value]), LOCK_EX);
        return $value;
    }

    public function forget(string $key): void
    {
        if (is_file($this->file($key))) {
            unlink($this->file($key));
        }
    }

    private function file(string $key): string
    {
        return $this->folder . '/' . hash('sha256', $key) . '.cache';
    }
}
`,
    [T('calculates once, also for the next request', "$n = 0; $make = function () use (&$n) { return ++$n; }; $a = (new Cache('c1', fn() => 100))->remember('top', 60, $make); $b = (new Cache('c1', fn() => 159))->remember('top', 60, $make); return [$a, $b];", [1, 1]),
      T('too old after exactly 60 seconds', "$t = 100; $c = new Cache('c2', function () use (&$t) { return $t; }); $c->remember('top', 60, fn() => 'old'); $t = 160; return $c->remember('top', 60, fn() => 'new');", 'new'),
      T('null is a value', "$n = 0; $c = new Cache('c3', fn() => 1); $make = function () use (&$n) { $n++; return null; }; $c->remember('x', 9, $make); $c->remember('x', 9, $make); return $n;", 1),
      T('strange keys', "$c = new Cache('c4/deep', fn() => 1); $c->remember('../../a/b', 9, fn() => 1); $c->remember('..-..-a-b', 9, fn() => 2); return [$c->remember('../../a/b', 9, fn() => 3), count(glob('c4/deep/*'))];", [1, 2]),
      T('forget', "$c = new Cache('c5', fn() => 1); $c->remember('x', 9, fn() => 1); $c->forget('x'); $c->forget('never seen'); return $c->remember('x', 9, fn() => 2);", 2),
      T('an error is not saved', "$c = new Cache('c6', fn() => 1); try { $c->remember('x', 9, fn() => throw new RuntimeException('no net')); } catch (RuntimeException) {} return $c->remember('x', 9, fn() => 'fine');", 'fine')],
    ['Make the file name from `hash(\'sha256\', $key)`. Then no key can break out of the folder.', 'Save the time and the value together: `serialize([$until, $value])`.', 'A property with a function is called like this: `($this->now)()`.'],
    'Laravel has the same method: `Cache::remember(\'top\', 60, fn() => ...)`. On real servers Redis takes the place of the folder.', { demo: "$c = new Cache('cache', fn() => time());\necho $c->remember('top', 60, function () { echo \"calculating...\\n\"; return 'posters'; }), \"\\n\";\necho $c->remember('top', 60, fn() => 'never called');" }),
  C('c14-queue', ['queue', 'workers', 'retries'], 'The Worker in the Back Room', 'Sending 500 mails takes a minute. Nobody should wait for that in front of a white page.',
    'Jobs wait in a table: `jobs (id INTEGER PRIMARY KEY, kind TEXT, data TEXT, tries INT DEFAULT 0, run_at INT DEFAULT 0, failed INT DEFAULT 0)`. `data` is JSON.\n\nWrite `workOnce(PDO $db, array $handlers, int $now): ?string`. It does **one** job:\n\n- Take the job with the smallest id that hasn\'t failed and whose `run_at` isn\'t in the future. No job: return `null`.\n- Call `$handlers[$kind]($data)` with the decoded data. It worked: delete the job, return `done 5` (its id).\n- It threw something, or there is no handler: add 1 to `tries`. After the 3rd try set `failed = 1` and return `failed 5`. Before that set `run_at` to `$now` plus 10 seconds times the number of tries, and return `later 5`.',
    `function workOnce(PDO $db, array $handlers, int $now): ?string\n{\n    // Your code here\n}\n`,
    P`function workOnce(PDO $db, array $handlers, int $now): ?string
{
    $query = $db->prepare('SELECT * FROM jobs WHERE failed = 0 AND run_at <= ? ORDER BY id LIMIT 1');
    $query->execute([$now]);
    $job = $query->fetch(PDO::FETCH_ASSOC);
    $query->closeCursor();
    if (!$job) {
        return null;
    }
    $id = $job['id'];
    try {
        $handler = $handlers[$job['kind']] ?? throw new LogicException('No handler for ' . $job['kind']);
        $handler(json_decode($job['data'], true, flags: JSON_THROW_ON_ERROR));
        $db->prepare('DELETE FROM jobs WHERE id = ?')->execute([$id]);
        return "done $id";
    } catch (Throwable) {
        $tries = $job['tries'] + 1;
        $failed = $tries >= 3;
        $db->prepare('UPDATE jobs SET tries = ?, run_at = ?, failed = ? WHERE id = ?')->execute([$tries, $now + 10 * $tries, (int) $failed, $id]);
        return $failed ? "failed $id" : "later $id";
    }
}
`,
    [T('two jobs, then nothing', "DB $db->exec(\"INSERT INTO jobs (kind, data) VALUES ('mail', '{\\\"to\\\": \\\"Mani\\\"}'), ('mail', '{\\\"to\\\": \\\"Divya\\\"}')\"); $sent = []; $h = ['mail' => function ($d) use (&$sent) { $sent[] = $d['to']; }]; return [workOnce($db, $h, 0), workOnce($db, $h, 0), workOnce($db, $h, 0), $sent];", ['done 1', 'done 2', null, ['Mani', 'Divya']]),
      T('waits longer each time and gives up after three', "DB $db->exec(\"INSERT INTO jobs (kind, data) VALUES ('mail', '{}')\"); $h = ['mail' => fn() => throw new RuntimeException('no net')]; return array_map(fn($t) => workOnce($db, $h, $t), [100, 109, 110, 129, 130, 999]);", ['later 1', null, 'later 1', null, 'failed 1', null]),
      T('a waiting job does not stop the others', "DB $db->exec(\"INSERT INTO jobs (kind, data) VALUES ('bad', '{}'), ('good', '{}')\"); $h = ['bad' => fn() => throw new Error('bug'), 'good' => fn() => null]; return [workOnce($db, $h, 0), workOnce($db, $h, 0)];", ['later 1', 'done 2']),
      T('no handler', "DB $db->exec(\"INSERT INTO jobs (kind, data) VALUES ('new', '{}')\"); return workOnce($db, [], 0);", 'later 1'), T('a failed job stays in the table', "DB $db->exec(\"INSERT INTO jobs (kind, data, tries) VALUES ('mail', '{}', 2)\"); workOnce($db, [], 0); return $db->query('SELECT tries, failed FROM jobs')->fetchAll(PDO::FETCH_NUM);", [[3, 1]])]
      .map(t => ({ ...t, run: t.run.replace('DB ', "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE jobs (id INTEGER PRIMARY KEY, kind TEXT, data TEXT, tries INT DEFAULT 0, run_at INT DEFAULT 0, failed INT DEFAULT 0)'); ") })),
    ['First the SELECT with all conditions, `ORDER BY id LIMIT 1`.', 'Catch `Throwable`: a bug in one job must not stop the worker.', 'Count: 1st error 10 seconds, 2nd error 20 seconds, 3rd error the end.'],
    'A job can run twice, for example if the server stops right after sending the mail. So write jobs that do no harm the second time.', { demo: "$db = new PDO('sqlite::memory:'); $db->exec('CREATE TABLE jobs (id INTEGER PRIMARY KEY, kind TEXT, data TEXT, tries INT DEFAULT 0, run_at INT DEFAULT 0, failed INT DEFAULT 0)');\n$db->exec(\"INSERT INTO jobs (kind, data) VALUES ('mail', '{}'), ('unknown', '{}')\");\n$h = ['mail' => function () { echo \"mail sent\\n\"; }]; echo workOnce($db, $h, 0), \"\\n\", workOnce($db, $h, 0);" }),

  // ---------- 15 Projects and final check ----------
  C('c15-invoice', ['project', 'STDIN', 'formatting'], 'Project: The Invoice Printer', 'A complete small program: read, check, calculate, print.',
    'Lines come in from the terminal. The first line is the customer. Each other line is `item;count;price in paise`. Print the invoice, 40 letters wide. The item takes 20 letters (longer names are cut), the count 6 (right), the sum 14 (right). The lines are made of 40 dashes:\n\n```\nINVOICE FOR Mani\n----------------------------------------\nWedding card           200     Rs 700.00\nVery long name of an     1       Rs 5.00\n----------------------------------------\nTotal                          Rs 705.00\n```\n\n- Empty lines are skipped.\n- A line that isn\'t complete, or where count or price isn\'t a whole number: `Line 3 is wrong` on its own line at **the end** of the output, after the total. The customer is line 1. The line doesn\'t count.\n- Without any good line: only `Nothing to bill`.',
    `// Your code here\n`,
    P`$customer = trim(fgets(STDIN));
$rows = [];
$wrong = [];
$total = 0;

for ($number = 2; ($line = fgets(STDIN)) !== false; $number++) {
    $line = trim($line);
    if ($line === '') {
        continue;
    }
    $parts = array_map(trim(...), explode(';', $line));
    if (count($parts) !== 3 || $parts[0] === '' || !ctype_digit($parts[1]) || !ctype_digit($parts[2])) {
        $wrong[] = $number;
        continue;
    }
    [$item, $count, $price] = $parts;
    $sum = (int) $count * (int) $price;
    $total += $sum;
    $rows[] = sprintf('%-20s%6d%14s', substr($item, 0, 20), $count, rupees($sum));
}

function rupees(int $paise): string
{
    return 'Rs ' . number_format($paise / 100, 2);
}

if (!$rows) {
    exit("Nothing to bill\n");
}
$dashes = str_repeat('-', 40);
echo "INVOICE FOR $customer\n$dashes\n", implode("\n", $rows), "\n$dashes\n";
echo sprintf('%-20s%20s', 'Total', rupees($total)), "\n";
foreach ($wrong as $number) {
    echo "Line $number is wrong\n";
}
`,
    [O('two items', 'Mani\nWedding card;200;350\nVery long name of an item;1;500\n', 'INVOICE FOR Mani\n----------------------------------------\nWedding card           200     Rs 700.00\nVery long name of an     1       Rs 5.00\n----------------------------------------\nTotal                          Rs 705.00'),
      O('wrong lines at the end, with their numbers', 'Divya\nCard;10\n\nPoster; 2 ; 100000\nMug;two;5\n;1;1\n', 'INVOICE FOR Divya\n----------------------------------------\nPoster                   2   Rs 2,000.00\n----------------------------------------\nTotal                        Rs 2,000.00\nLine 2 is wrong\nLine 5 is wrong\nLine 6 is wrong'),
      O('nothing', 'Mani\n', 'Nothing to bill'), O('only wrong lines', 'Mani\nx\n', 'Nothing to bill'), O('negative numbers are wrong', 'Mani\nCard;-1;100\nCard;1;100\n', 'INVOICE FOR Mani\n----------------------------------------\nCard                     1       Rs 1.00\n----------------------------------------\nTotal                            Rs 1.00\nLine 2 is wrong')],
    [], 'Read, check, calculate, print: four clear parts. If you mixed them, try to pull them apart now.', { assessment: true, demoInput: 'Mani\nWedding card;200;350\nPoster;two;100\n' }),
  C('c15-booking', ['project', 'transactions', 'intervals'], 'Project: Book the Big Machine', 'Hotels, doctors, cinemas: a booking system in 60 lines.',
    'Write the class `Bookings` with a table of your own (`new Bookings(PDO $db)` creates it if it is missing).\n\n- `book(string $who, string $from, string $to): int` with times like `2026-12-24 10:00`. It returns the id. Two bookings must not overlap, but one can start exactly when the other one ends. Otherwise: `DomainException` with `Already booked by Mani` (if there are several, the earliest).\n- The end must be after the start, and both must be real times in exactly this format: `InvalidArgumentException` with `Wrong time`. `2026-02-30 10:00` isn\'t real.\n- `cancel(int $id, string $who): bool`: only the person who booked can cancel. `false` if it isn\'t possible.\n- `free(string $day, int $minutes): array`: all free times on this day between 09:00 and 17:00 that are at least `$minutes` long, as `[\'09:00-10:00\', \'12:30-17:00\']`.',
    `final class Bookings\n{\n    // Your code here\n}\n`,
    P`final class Bookings
{
    public function __construct(private PDO $db)
    {
        $db->exec('CREATE TABLE IF NOT EXISTS bookings (id INTEGER PRIMARY KEY, who TEXT NOT NULL, starts TEXT NOT NULL, ends TEXT NOT NULL)');
    }

    public function book(string $who, string $from, string $to): int
    {
        if (!$this->isTime($from) || !$this->isTime($to) || $from >= $to) {
            throw new InvalidArgumentException('Wrong time');
        }
        $save = $this->db->prepare('INSERT INTO bookings (who, starts, ends) SELECT ?, ?, ? WHERE NOT EXISTS (SELECT 1 FROM bookings WHERE starts < ? AND ends > ?)');
        $save->execute([$who, $from, $to, $to, $from]);
        if ($save->rowCount() === 1) {
            return (int) $this->db->lastInsertId();
        }
        throw new DomainException('Already booked by ' . $this->between($from, $to)[0]['who']);
    }

    public function cancel(int $id, string $who): bool
    {
        $delete = $this->db->prepare('DELETE FROM bookings WHERE id = ? AND who = ?');
        $delete->execute([$id, $who]);
        return $delete->rowCount() === 1;
    }

    public function free(string $day, int $minutes): array
    {
        $free = [];
        $from = "$day 09:00";
        $close = "$day 17:00";
        foreach ([...$this->between($from, $close), ['starts' => $close, 'ends' => $close]] as $booking) {
            if ((strtotime($booking['starts']) - strtotime($from)) / 60 >= max(1, $minutes)) {
                $free[] = substr($from, 11) . '-' . substr($booking['starts'], 11);
            }
            $from = max($from, $booking['ends']);
        }
        return $free;
    }

    private function between(string $from, string $to): array
    {
        $query = $this->db->prepare('SELECT * FROM bookings WHERE starts < ? AND ends > ? ORDER BY starts');
        $query->execute([$to, $from]);
        return $query->fetchAll(PDO::FETCH_ASSOC);
    }

    private function isTime(string $time): bool
    {
        return DateTimeImmutable::createFromFormat('!Y-m-d H:i', $time)?->format('Y-m-d H:i') === $time;
    }
}
`.replace("createFromFormat('!Y-m-d H:i', $time)?->format('Y-m-d H:i') === $time", "createFromFormat('!Y-m-d H:i', $time) !== false\n            && DateTimeImmutable::createFromFormat('!Y-m-d H:i', $time)->format('Y-m-d H:i') === $time"),
    [T('one after the other is fine', "B return [$b->book('Mani', '2026-12-24 10:00', '2026-12-24 11:00'), $b->book('Divya', '2026-12-24 11:00', '2026-12-24 12:00')];", [1, 2]),
      T('all kinds of overlap', "B $b->book('Mani', '2026-12-24 10:00', '2026-12-24 12:00'); return array_map(function ($t) use ($b) { try { return $b->book('Divya', \"2026-12-24 $t[0]\", \"2026-12-24 $t[1]\"); } catch (DomainException $e) { return $e->getMessage(); } }, [['09:00', '10:01'], ['11:59', '13:00'], ['10:30', '11:00'], ['09:00', '13:00'], ['10:00', '12:00']]);", Array(5).fill('Already booked by Mani')),
      T('names the earliest', "B $b->book('Late', '2026-12-24 15:00', '2026-12-24 16:00'); $b->book('Early', '2026-12-24 10:00', '2026-12-24 11:00'); try { $b->book('X', '2026-12-24 09:00', '2026-12-24 17:00'); } catch (DomainException $e) { return $e->getMessage(); }", 'Already booked by Early'),
      T('wrong times', "B return array_map(function ($t) use ($b) { try { return $b->book('X', ...$t); } catch (InvalidArgumentException $e) { return $e->getMessage(); } }, [['2026-02-30 10:00', '2026-03-05 10:00'], ['2026-12-24 11:00', '2026-12-24 11:00'], ['2026-12-24 12:00', '2026-12-24 11:00'], ['tomorrow', '2026-12-24 11:00'], ['2026-12-24 9:00', '2026-12-24 11:00']]);", Array(5).fill('Wrong time')),
      T('only your own booking', "B $id = $b->book('Mani', '2026-12-24 10:00', '2026-12-24 11:00'); return [$b->cancel($id, 'Divya'), $b->cancel($id, 'Mani'), $b->cancel($id, 'Mani')];", [false, true, false]),
      T('free times', "B $b->book('A', '2026-12-24 10:00', '2026-12-24 12:00'); $b->book('B', '2026-12-24 12:20', '2026-12-24 12:30'); return [$b->free('2026-12-24', 30), $b->free('2026-12-24', 20), $b->free('2026-12-25', 1)];", [['09:00-10:00', '12:30-17:00'], ['09:00-10:00', '12:00-12:20', '12:30-17:00'], ['09:00-17:00']]),
      T('a booking that starts early, a full day', "B $b->book('A', '2026-12-24 08:00', '2026-12-24 09:30'); $b->book('B', '2026-12-25 08:00', '2026-12-25 18:00'); return [$b->free('2026-12-24', 1), $b->free('2026-12-25', 1)];", [['09:30-17:00'], []]),
      T('the data stays', "B $b->book('A', '2026-12-24 10:00', '2026-12-24 11:00'); try { (new Bookings($db))->book('B', '2026-12-24 10:00', '2026-12-24 11:00'); } catch (DomainException $e) { return $e->getMessage(); }", 'Already booked by A')]
      .map(t => ({ ...t, run: t.run.replace('B ', "$db = new PDO('sqlite::memory:'); $b = new Bookings($db); ") })),
    [], 'Two times overlap when each one starts before the other one ends. The check and the INSERT in one statement also hold when two people book at the same moment.', { assessment: true, difficulty: 'hard', demo: "$b = new Bookings(new PDO('sqlite::memory:')); $b->book('Mani', '2026-12-24 10:00', '2026-12-24 12:00');\nprint_r($b->free('2026-12-24', 30)); try { $b->book('Divya', '2026-12-24 11:00', '2026-12-24 13:00'); } catch (DomainException $e) { echo $e->getMessage(); }" }),
  C('c15-webhook', ['project', 'webhooks', 'HMAC', 'idempotency'], 'Project: The Payment Message', 'Money arrives as a message from the bank. A false one, or the same one twice, costs real money.',
    'The payment partner calls `POST /webhook`. The header `X-Signature` holds the HMAC-SHA256 (hex) of the exact body with the secret `shop-secret`. The body: `{"event": "e1", "order": 1, "paise": 5000}`.\n\nThe database and three orders are ready. Answer:\n\n| | Answer |\n|---|---|\n| wrong or missing signature | 401 `{"error": "Invalid signature"}` |\n| `order` doesn\'t exist | 404 `{"error": "Unknown order"}` |\n| the amount isn\'t the total of the order | 409 `{"error": "Wrong amount"}` |\n| everything is fine | the order becomes `paid`, 200 `{"ok": true}` |\n| the same `event` again | 200 `{"ok": true}`, but nothing happens a second time |\n\nEach payment that counts adds one row to `payments`. `GET /orders` is written already.',
    `$db = new PDO('sqlite:pay.db');
$db->exec("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, paise INT, status TEXT);
  CREATE TABLE IF NOT EXISTS payments (event TEXT PRIMARY KEY, order_id INT);
  INSERT OR IGNORE INTO orders VALUES (1, 5000, 'new'), (2, 900, 'new')");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([$db->query('SELECT id, status FROM orders')->fetchAll(PDO::FETCH_KEY_PAIR), $db->query('SELECT COUNT(*) FROM payments')->fetchColumn()]);
    exit;
}

$body = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_SIGNATURE'] ?? '';

// Your code here
`,
    P`$db = new PDO('sqlite:pay.db');
$db->exec("CREATE TABLE IF NOT EXISTS orders (id INTEGER PRIMARY KEY, paise INT, status TEXT);
  CREATE TABLE IF NOT EXISTS payments (event TEXT PRIMARY KEY, order_id INT);
  INSERT OR IGNORE INTO orders VALUES (1, 5000, 'new'), (2, 900, 'new')");
header('Content-Type: application/json');

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    echo json_encode([$db->query('SELECT id, status FROM orders')->fetchAll(PDO::FETCH_KEY_PAIR), $db->query('SELECT COUNT(*) FROM payments')->fetchColumn()]);
    exit;
}

$body = file_get_contents('php://input');
$signature = $_SERVER['HTTP_X_SIGNATURE'] ?? '';

function stop(int $status, array $answer): never
{
    http_response_code($status);
    exit(json_encode($answer));
}

if (!hash_equals(hash_hmac('sha256', $body, 'shop-secret'), $signature)) {
    stop(401, ['error' => 'Invalid signature']);
}
$message = json_decode($body, true);

$query = $db->prepare('SELECT paise FROM orders WHERE id = ?');
$query->execute([$message['order']]);
$paise = $query->fetchColumn();
if ($paise === false) {
    stop(404, ['error' => 'Unknown order']);
}
if ((int) $paise !== $message['paise']) {
    stop(409, ['error' => 'Wrong amount']);
}

$db->beginTransaction();
$save = $db->prepare('INSERT OR IGNORE INTO payments (event, order_id) VALUES (?, ?)');
$save->execute([$message['event'], $message['order']]);
if ($save->rowCount() === 1) {
    $db->prepare("UPDATE orders SET status = 'paid' WHERE id = ?")->execute([$message['order']]);
}
$db->commit();
stop(200, ['ok' => true]);
`,
    [W('a good payment, sent twice', [['POST', '/webhook', '{"event": "e1", "order": 1, "paise": 5000}', { 'X-Signature': 'fd242964296b87d4f25890403ed5a9f1f93c1621db2ced191c17c7365e1fee5b' }], ['POST', '/webhook', '{"event": "e1", "order": 1, "paise": 5000}', { 'X-Signature': 'fd242964296b87d4f25890403ed5a9f1f93c1621db2ced191c17c7365e1fee5b' }], ['GET', '/orders']], [[200, { ok: true }], [200, { ok: true }], [200, [{ 1: 'paid', 2: 'new' }, 1]]]),
      W('a false signature', [['POST', '/webhook', '{"event": "e1", "order": 1, "paise": 5000}', { 'X-Signature': 'abc' }], ['POST', '/webhook', '{"event": "e1", "order": 1, "paise": 5000}'], ['GET', '/orders']], [[401, { error: 'Invalid signature' }], [401, { error: 'Invalid signature' }], [200, [{ 1: 'new', 2: 'new' }, 0]]]),
      W('a signature for another body', [['POST', '/webhook', '{"event": "e1", "order": 1, "paise": 1}', { 'X-Signature': 'fd242964296b87d4f25890403ed5a9f1f93c1621db2ced191c17c7365e1fee5b' }]], [[401, { error: 'Invalid signature' }]]),
      W('unknown order, wrong amount', [['POST', '/webhook', '{"event": "e2", "order": 9, "paise": 5000}', { 'X-Signature': 'cf6dcffb4a950e6ae18e7230d5030ee8593ba74a9d5d74ff7ebb83edec79c0bf' }], ['POST', '/webhook', '{"event": "e3", "order": 2, "paise": 100}', { 'X-Signature': '59f6bc6983111f5b9b85b219d7b50cb2c93c6423cde68c7147900d70bda67409' }], ['GET', '/orders']], [[404, { error: 'Unknown order' }], [409, { error: 'Wrong amount' }], [200, [{ 1: 'new', 2: 'new' }, 0]]]),
      W('after a wrong amount the right one still counts', [['POST', '/webhook', '{"event": "e3", "order": 2, "paise": 100}', { 'X-Signature': '59f6bc6983111f5b9b85b219d7b50cb2c93c6423cde68c7147900d70bda67409' }], ['POST', '/webhook', '{"event": "e3", "order": 2, "paise": 900}', { 'X-Signature': '60951dbad86a4a340310035b98a6d07e49902d3f13fb24173e66bce34355b97a' }], ['GET', '/orders']], [[409, null], [200, null], [200, [{ 1: 'new', 2: 'paid' }, 1]]])],
    [], 'Signature first, then the content. The primary key on `event` makes sure that a message counts once, even if two copies arrive at the same moment.', { assessment: true, difficulty: 'hard', demo: '// try: POST /webhook {"event": "e1", "order": 1, "paise": 5000} with X-Signature: wrong\n// try: GET /orders' }),
  S('kc-c15-review', ['review', 'SQL', 'XSS'], 'Final Check: Read Like a Reviewer', 'In a team you read more code than you write.',
    'A colleague asks you to look at this. Three lines are fine, one line lets a stranger run their own JavaScript in the browsers of your customers. Which one?',
    `$query = $db->prepare('SELECT * FROM reviews WHERE product_id = ?');\n$query->execute([$_GET['product'] ?? 0]);\nforeach ($query as $review) {\n    echo '<h3>' . htmlspecialchars($review['title']) . '</h3>';\n    echo '<p>' . nl2br($review['text']) . '</p>';\n}`, 4,
    [], '`nl2br` only adds line breaks. It protects nothing. Right is `nl2br(htmlspecialchars($review[\'text\']))`: first make it safe, then add your own tags.', { assessment: true }),
  M('kc-c15-shared', ['request lifecycle'], 'Final Check: Where Did the Number Go?', 'Whoever understands this has understood PHP.',
    'The file `count.php` is opened ten times in the browser. What does the tenth visitor see?', `$visits = 0;\n$visits++;\necho $visits;`,
    ['1, because every request starts from zero', '10, because the variable counts on', '0, because echo comes before the counting', 'An error, because the variable exists already'],
    [], 'After each answer PHP throws everything away. What must stay goes into a database, a file, a cache or the session.', { assessment: true }),
];
