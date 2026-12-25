/** Rust track, chapters 1 to 4. */
import { rs, M, S, C, T, O } from './kit.js';

export const RUST_BASICS = [
  // ---------- 1 First Steps ----------
  M('rs-c1-own', ['ownership', 'let'], 'Who Has the Drill?', 'This is the one idea that no other big language has. When you know it, the rest of Rust follows.',
    'What does this program do?', rs`
fn main() {
    let shop = String::from("drill");
    let customer = shop;
    println!("{shop} {customer}");
}
`,
    ['It does not compile: after line 3, `shop` has nothing any more', 'It prints `drill drill`', 'It prints an empty name and `drill`', 'It stops with a panic in line 4, because `shop` is empty'],
    ['There is one drill. Line 3 hands it over. Who has it then?', 'Rust looks at this **before** the program runs.'],
    'A `String` has exactly one owner. `let customer = shop;` moves it, and the old name is empty. The compiler refuses line 4, so nobody can use something that is already gone. A small number like an `i32` would simply be copied.'),
  C('c1-slip', ['read_line', 'parse', 'formatting'], 'The Slip of Paper', 'Reading lines, cleaning them and printing them nicely is what every small tool does.',
    'Two lines come in: the name of a tool and the number of days. Both can have spaces at the start or the end.\n\nPrint three lines. The line of `=` is as long as the name:\n\n```\nDRILL\n=====\n2 weeks 03 days\n```\n\nThe days always have two digits.\n\nIf the second line isn\'t a whole number of 1 or more, print only `bad days: abc` with the text that came in, without the spaces around it.',
    rs`
use std::io;

fn main() {
    let mut tool = String::new();
    io::stdin().read_line(&mut tool).unwrap();
    // Your code here
    println!("{tool}");
}
`, rs`
use std::io;

fn read() -> String {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    line.trim().to_string()
}

fn main() {
    let tool = read();
    let text = read();
    match text.parse::<u32>() {
        Ok(days) if days > 0 => {
            println!("{}", tool.to_uppercase());
            println!("{}", "=".repeat(tool.chars().count()));
            println!("{} weeks {:02} days", days / 7, days % 7);
        }
        _ => println!("bad days: {text}"),
    }
}
`,
    [O('two weeks', 'Drill\n17\n', 'DRILL\n=====\n2 weeks 03 days'), O('spaces around both', '  Long ladder \n 7 \n', 'LONG LADDER\n===========\n1 weeks 00 days'), O('one day', 'Saw\n1\n', 'SAW\n===\n0 weeks 01 days'), O('not a number', 'Saw\n two weeks \n', 'bad days: two weeks'), O('no days', 'Saw\n0\n', 'bad days: 0'), O('less than nothing', 'Saw\n-3\n', 'bad days: -3')],
    ['`read_line` keeps the line break at the end. `line.trim()` cuts it off, with the spaces.', '`text.parse::<u32>()` gives `Ok(number)` or `Err(reason)`. A `match` looks at both.', '`"=".repeat(n)` repeats a text. `{:02}` fills up with zeros to two digits.'],
    'Input from outside always gets cleaned and checked first. `parse` can\'t crash, it gives a `Result`, and `match` makes you handle both cases. `Ok(days) if days > 0` asks a second question on the way.', { difficulty: 'easy', demoInput: 'Drill\n17\n' }),
  C('c1-rent', ['integers', 'money', 'rounding'], 'The Rent in Paise', '0.1 + 0.2 is not 0.3 in an `f64`. Money is counted in whole paise.',
    'Write `rent_text(paise: u64, days: u64, tax_percent: u64) -> String`.\n\n- `paise` is the price of one day (100 paise = 1 rupee).\n- The tax is taken from the sum and rounded to whole paise, half goes up.\n- Return the total like this: `Rs 1234.05`\n\nNo `f64` anywhere.',
    rs`
fn rent_text(paise: u64, days: u64, tax_percent: u64) -> String {
    // Your code here
    String::new()
}

fn main() {
    println!("{}", rent_text(15050, 3, 18));
}
`, rs`
fn rent_text(paise: u64, days: u64, tax_percent: u64) -> String {
    let sum = paise * days;
    let tax = (sum * tax_percent + 50) / 100;
    let total = sum + tax;
    format!("Rs {}.{:02}", total / 100, total % 100)
}

fn main() {
    println!("{}", rent_text(15050, 3, 18));
}
`,
    [T('without tax', 'rent_text(12050, 2, 0)', '"Rs 241.00"'), T('one digit of paise', 'rent_text(105, 1, 0)', '"Rs 1.05"'), T('half a paisa goes up', 'rent_text(10, 1, 5)', '"Rs 0.11"'), T('less than half goes down', 'rent_text(49, 1, 5)', '"Rs 0.51"'), T('the tax of the sum, not of one day', 'rent_text(9, 10, 5)', '"Rs 0.95"'), T('no days', 'rent_text(15000, 0, 18)', '"Rs 0.00"')],
    ['Dividing whole numbers cuts off the rest: `199 / 100` is `1`.', 'To round, add half of the divisor before you divide.', '`format!` works like `println!`, but gives you the text. `{:02}` fills up with a zero.'],
    '`/` with whole numbers cuts, `%` gives the rest. The tax belongs to the sum: rounding for each day and adding up later gives another total.'),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-fee', ['match', 'ranges'], 'Back Too Late', 'Price steps are in every shop system, and the bugs always sit exactly on the borders.',
    'Write `late_fee(days: i32, member: bool) -> i32`. `days` says how many days too late the tool came back:\n\n| Days | Fee |\n|---|---|\n| 0 and less | 0 |\n| 1 to 3 | 20 |\n| 4 to 10 | 80 |\n| 11 and more | 80, and 15 for each day after the 10th |\n\nMembers pay **10 less**, but never less than 0.',
    rs`
fn late_fee(days: i32, member: bool) -> i32 {
    // Your code here
    0
}

fn main() {
    for days in [0, 1, 3, 4, 10, 11] {
        println!("{days} days: {}", late_fee(days, false));
    }
}
`, rs`
fn late_fee(days: i32, member: bool) -> i32 {
    let fee = match days {
        ..=0 => 0,
        1..=3 => 20,
        4..=10 => 80,
        _ => 80 + (days - 10) * 15,
    };
    if member { (fee - 10).max(0) } else { fee }
}

fn main() {
    for days in [0, 1, 3, 4, 10, 11] {
        println!("{days} days: {}", late_fee(days, false));
    }
}
`,
    [T('all borders', '[0, 1, 3, 4, 10, 11].map(|d| late_fee(d, false))', '[0, 20, 20, 80, 80, 95]'), T('long gone', 'late_fee(30, false)', '380'), T('too early', 'late_fee(-5, false)', '0'), T('members', '[1, 4, 12].map(|d| late_fee(d, true))', '[10, 70, 100]'), T('a member in time gets no money', '[0, -2].map(|d| late_fee(d, true))', '[0, 0]')],
    ['`match` gives a value, so you can write `let fee = match days { … };`.', 'A range with its end: `1..=3`. Everything up to 0: `..=0`.', '`a.max(0)` is the larger one of `a` and 0.'],
    '`match` must handle every number, so no value falls between two steps. Put the borders themselves into your examples: 0, 1, 3, 4, 10 and 11.', { difficulty: 'easy' }),
  M('rs-c2-zero', ['usize', 'overflow'], 'The Shelf Without Tools', 'It works on every day, until one shelf is empty.',
    'What happens here?', rs`
fn main() {
    let shelf: Vec<&str> = vec![];
    for i in 0..shelf.len() - 1 {
        println!("{} is next to {}", shelf[i], shelf[i + 1]);
    }
    println!("done");
}
`,
    ['It panics: `attempt to subtract with overflow`', 'It prints only `done`', 'It panics: `index out of bounds`', 'It does not compile'],
    ['What type does `len()` have? Can this type hold -1?', 'The range is calculated before the first round.'],
    '`len()` is a `usize`, and a `usize` has no numbers below 0. So `0 - 1` stops the program. Write `0..shelf.len().saturating_sub(1)`, or better `for pair in shelf.windows(2)`, which needs no numbers at all.'),
  C('c2-rows', ['usize', 'debugging'], 'Fix It: Minus One Place', 'Whole numbers without a sign are the most common reason for a crash in Rust programs of beginners.',
    '`next_free` says how many tools still fit on each shelf. `sizes` has the places of each shelf, `used` how many tools lie there. A shelf can be overfull, then 0 fit. If a shelf is missing in `used`, nothing lies there.\n\nThe code panics in some cases. Find them, then repair it.',
    rs`
fn next_free(sizes: &[usize], used: &[usize]) -> Vec<usize> {
    let mut free = Vec::new();
    for i in 0..sizes.len() {
        free.push(sizes[i] - used[i]);
    }
    free
}

fn main() {
    println!("{:?}", next_free(&[10, 5], &[4, 5]));
}
`, rs`
fn next_free(sizes: &[usize], used: &[usize]) -> Vec<usize> {
    let mut free = Vec::new();
    for (i, size) in sizes.iter().enumerate() {
        let lying = used.get(i).copied().unwrap_or(0);
        free.push(size.saturating_sub(lying));
    }
    free
}

fn main() {
    println!("{:?}", next_free(&[10, 5], &[4, 5]));
}
`,
    [T('normal shelves', 'next_free(&[10, 5], &[4, 5])', '[6, 0]'), T('an overfull shelf', 'next_free(&[3, 8], &[5, 1])', '[0, 7]'), T('a new shelf', 'next_free(&[3, 8, 2], &[1])', '[2, 8, 2]'), T('more numbers than shelves', 'next_free(&[3], &[1, 9, 9])', '[2]'), T('nothing', 'next_free(&[], &[])', '[]')],
    ['What is `3 - 5` for a `usize`?', '`a.saturating_sub(b)` stops at 0.', '`used.get(i)` gives an `Option` in place of a crash. `.copied().unwrap_or(0)` takes the number out of it.'],
    'Two guesses were in this line: that `used` is as long as `sizes`, and that nobody puts too much on a shelf. `get` and `saturating_sub` turn both into a decision.'),
  C('c2-top', ['HashMap', 'entry', 'sorting'], 'Which Tool Is Never at Home?', 'Count, then sort: half of all reports are made of these two steps.',
    'Write `top(loans: &[&str], n: usize) -> Vec<(String, u32)>`. `loans` has the name of a tool for each time it was lent.\n\nReturn the `n` tools that were lent most often, with their count. The most often lent one comes first. With the same count, sort by name. Big and small letters don\'t matter, the names in the result are small.',
    rs`
use std::collections::HashMap;

fn top(loans: &[&str], n: usize) -> Vec<(String, u32)> {
    // Your code here
    Vec::new()
}

fn main() {
    println!("{:?}", top(&["saw", "Drill", "drill", "axe"], 2));
}
`, rs`
use std::collections::HashMap;

fn top(loans: &[&str], n: usize) -> Vec<(String, u32)> {
    let mut counts: HashMap<String, u32> = HashMap::new();
    for name in loans {
        *counts.entry(name.to_lowercase()).or_insert(0) += 1;
    }
    let mut all: Vec<(String, u32)> = counts.into_iter().collect();
    all.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(&b.0)));
    all.truncate(n);
    all
}

fn main() {
    println!("{:?}", top(&["saw", "Drill", "drill", "axe"], 2));
}
`,
    [T('big and small letters', 'top(&["saw", "Drill", "drill", "axe"], 2)', '[("drill", 2), ("axe", 1)]'), T('the same count', 'top(&["d", "b", "c", "a", "c", "b"], 3)', '[("b", 2), ("c", 2), ("a", 1)]'), T('many with the same count', 'top(&["g", "c", "h", "a", "f", "b", "e", "d"], 8).into_iter().map(|t| t.0).collect::<String>()', '"abcdefgh"'), T('fewer tools than n', 'top(&["saw"], 5)', '[("saw", 1)]'), T('nothing', 'top(&[], 3)', '[]'), T('n is 0', 'top(&["saw"], 0)', '[]')],
    ['`*counts.entry(key).or_insert(0) += 1` counts, also for a new key.', 'A `HashMap` has no order. Make a `Vec` of it with `into_iter().collect()` and sort that.', 'In `sort_by`, `b.1.cmp(&a.1)` puts large numbers first. `.then_with(|| a.0.cmp(&b.0))` decides when they are equal.'],
    'The order in a `HashMap` is another one at each start. Without the second rule in the sorting, two tools with the same count would change places from run to run.'),

  // ---------- 3 Ownership ----------
  S('rs-c3-moves', ['ownership', 'moves'], 'The Line That Gives It Away', 'The compiler tells you where a value is used after it left. You should see where it left.',
    'This program doesn\'t compile. Line 9 is right as it is. Which line gave the list away?', rs`
fn count(tools: Vec<String>) -> usize {
    tools.len()
}

fn main() {
    let tools = vec![String::from("saw"), String::from("axe")];
    let first = tools[0].clone();
    let n = count(tools);
    println!("{n} tools, first {first}, all {tools:?}");
}
`, 7, ['Look at the type of the parameter of `count`. Does it want to look, or to have?', 'What does `clone` do with the original?'],
    '`count(tools)` hands the whole list over, and it is thrown away at the end of `count`. The function only wants to look, so it should borrow: `fn count(tools: &[String])` and `count(&tools)`. Line 7 clones one text and leaves the list alone.'),
  C('c3-longest', ['borrowing', 'lifetimes', 'Option'], 'The Longest Name, Without a Copy', 'A good function looks at your data and points at the answer. It copies nothing and keeps nothing.',
    'Write `longest(names: &[String]) -> Option<&str>`. It returns the longest name, counted in **letters** (not bytes). If two are equally long, the first one counts. An empty list gives `None`.\n\nThe result must point into the list. (`clone` isn\'t needed anywhere.)',
    rs`
fn longest(names: &[String]) -> Option<&str> {
    // Your code here
    None
}

fn main() {
    let names = vec![String::from("saw"), String::from("ladder")];
    println!("{:?}", longest(&names));
}
`, rs`
fn longest(names: &[String]) -> Option<&str> {
    let mut best: Option<&str> = None;
    for name in names {
        if best.is_none_or(|b| name.chars().count() > b.chars().count()) {
            best = Some(name);
        }
    }
    best
}

fn main() {
    let names = vec![String::from("saw"), String::from("ladder")];
    println!("{:?}", longest(&names));
}
`,
    [T('two names', 'best(&["saw", "ladder"])', 'Some("ladder")', { more: 'fn all(names: &[&str]) -> Vec<String> { names.iter().map(|n| n.to_string()).collect() } fn best(names: &[&str]) -> Option<String> { longest(&all(names)).map(String::from) }' }), T('the first one of two', 'best(&["saw", "axe", "nut"])', 'Some("saw")'), T('letters, not bytes', 'best(&["கோடரி", "hammers"])', 'Some("hammers")'), T('empty', 'longest(&[])', 'None'), T('one empty name', 'best(&[""])', 'Some("")'), T('it points into the list', '{ let l = all(&["saw", "ladder"]); std::ptr::eq(longest(&l).unwrap(), l[1].as_str()) }', 'true')],
    ['Go through the list and remember the best one so far as an `Option<&str>`.', '`"கோடரி".len()` counts bytes. `chars().count()` counts the signs.', '`max_by_key` would give the **last** one of several equal ones. A loop with `>` keeps the first.'],
    'The result `&str` lives as long as the list, and the compiler checks it: you can\'t throw the list away while somebody still holds the name. In C, exactly this mistake has been a door for attackers for fifty years.'),
  M('rs-c3-push', ['borrowing', 'compile errors'], 'Two at the Same Shelf', 'In other languages, this is a bug that shows up now and then. Here it is a sentence of the compiler.',
    'Why does Rust refuse this program?', rs`
fn main() {
    let mut tools = vec!["saw", "axe"];
    let first = &tools[0];
    tools.push("drill");
    println!("{first}");
}
`,
    ['`push` may move the whole list to another place, and `first` would point to the old one', 'A `Vec` can\'t get more than its first elements', '`first` must be `mut` as well', '`"drill"` has another type than `"saw"`, so it doesn\'t fit into a list that was made for the text `"saw"`'],
    ['`first` is used in the last line. So its borrow is alive during the `push`.', 'What does a list do when it has no room for one more?'],
    'Either many may look, or one may change. While `first` looks into the list, `push` isn\'t allowed. In C++, the same code compiles and reads memory that belongs to somebody else. Way out: use `first` before the `push`, or copy the value (`let first = tools[0];`).'),

  C('c3-label', ['string slices', 'split'], 'Read the Label', 'Most data in this world is a text that somebody has glued together.',
    'Each tool has a label like `SAW-12 hand saw`: the kind, a `-`, the number, a space, the description.\n\nWrite `read_label(label: &str) -> Option<(&str, u32, &str)>`. The parts are pieces of `label`, nothing is copied.\n\n- The kind has at least one letter, and only big letters A to Z.\n- The number is a whole number without a sign.\n- The description may have more spaces and `-` in it. Spaces at its ends are cut. It must not be empty.\n- Everything else gives `None`.',
    rs`
fn read_label(label: &str) -> Option<(&str, u32, &str)> {
    // Your code here
    None
}

fn main() {
    println!("{:?}", read_label("SAW-12 hand saw"));
}
`, rs`
fn read_label(label: &str) -> Option<(&str, u32, &str)> {
    let (code, text) = label.split_once(' ')?;
    let (kind, number) = code.split_once('-')?;
    let text = text.trim();
    if kind.is_empty() || !kind.chars().all(|c| c.is_ascii_uppercase()) || text.is_empty() || !number.chars().all(|c| c.is_ascii_digit()) {
        return None;
    }
    Some((kind, number.parse().ok()?, text))
}

fn main() {
    println!("{:?}", read_label("SAW-12 hand saw"));
}
`,
    [T('a normal label', 'read_label("SAW-12 hand saw")', 'Some(("SAW", 12, "hand saw"))'), T('more signs in the text', 'read_label("X-7  T-square - 30 cm ")', 'Some(("X", 7, "T-square - 30 cm"))'), T('no description', '[read_label("SAW-12"), read_label("SAW-12  ")]', '[None, None]'), T('wrong kinds', '[read_label("saw-1 a"), read_label("-1 a"), read_label("S4-1 a")]', '[None, None, None]'), T('wrong numbers', '[read_label("SAW- a"), read_label("SAW-x a"), read_label("SAW-+1 a"), read_label("SAW-99999999999 a")]', '[None, None, None, None]'), T('nothing', 'read_label("")', 'None')],
    ['`text.split_once(\' \')` gives `Some((before, after))` at the first space, or `None`.', '`?` behind an `Option` means: go on with the value, or return `None` right here.', '`parse` accepts `+1` as a number. The task doesn\'t.'],
    'With `?` the good way reads from top to bottom, and each wrong label leaves early. The pieces are borrowed: reading a million labels needs no new text at all.'),
  C('c3-lend', ['&mut', 'Vec', 'Option'], 'Lend It and Get It Back', 'Taking something out of a list, so that it belongs to you afterwards, is a daily step in Rust.',
    'A tool is a `struct Tool { name: String, uses: u32 }`. It can\'t be cloned. Write two functions:\n\n- `lend(shelf: &mut Vec<Tool>, name: &str) -> Option<Tool>` takes the tool with this name and the **fewest** uses off the shelf and gives it out. With the same number, take the first one. The others keep their order.\n- `give_back(shelf: &mut Vec<Tool>, tool: Tool)` counts one more use and puts it at the end.',
    rs`
#[derive(Debug, PartialEq)]
struct Tool {
    name: String,
    uses: u32,
}

fn lend(shelf: &mut Vec<Tool>, name: &str) -> Option<Tool> {
    // Your code here
    None
}

fn give_back(shelf: &mut Vec<Tool>, tool: Tool) {
    // Your code here
}

fn main() {
    let mut shelf = vec![Tool { name: "saw".into(), uses: 4 }];
    if let Some(saw) = lend(&mut shelf, "saw") {
        give_back(&mut shelf, saw);
    }
    println!("{shelf:?}");
}
`, rs`
#[derive(Debug, PartialEq)]
struct Tool {
    name: String,
    uses: u32,
}

fn lend(shelf: &mut Vec<Tool>, name: &str) -> Option<Tool> {
    let (place, _) = shelf.iter().enumerate().filter(|(_, t)| t.name == name).min_by_key(|(_, t)| t.uses)?;
    Some(shelf.remove(place))
}

fn give_back(shelf: &mut Vec<Tool>, mut tool: Tool) {
    tool.uses += 1;
    shelf.push(tool);
}

fn main() {
    let mut shelf = vec![Tool { name: "saw".into(), uses: 4 }];
    if let Some(saw) = lend(&mut shelf, "saw") {
        give_back(&mut shelf, saw);
    }
    println!("{shelf:?}");
}
`,
    [T('the one with the fewest uses', '{ let mut s = shelf(&[("saw", 5), ("axe", 0), ("saw", 2), ("saw", 2)]); let t = lend(&mut s, "saw").map(|t| t.uses); (t, show(&s)) }', '(Some(2), ["saw 5", "axe 0", "saw 2"])', { more: 'fn shelf(all: &[(&str, u32)]) -> Vec<Tool> { all.iter().map(|(n, u)| Tool { name: n.to_string(), uses: *u }).collect() } fn show(s: &[Tool]) -> Vec<String> { s.iter().map(|t| format!("{} {}", t.name, t.uses)).collect() }' }), T('the first one of two', '{ let mut s = shelf(&[("a", 1), ("saw", 2), ("b", 1), ("saw", 2), ("c", 1)]); lend(&mut s, "saw"); show(&s) }', '["a 1", "b 1", "saw 2", "c 1"]'), T('not there', '{ let mut s = shelf(&[("saw", 5)]); (lend(&mut s, "axe"), s.len()) }', '(None, 1)'), T('back again', '{ let mut s = shelf(&[("saw", 5), ("axe", 1)]); let t = lend(&mut s, "saw").unwrap(); give_back(&mut s, t); show(&s) }', '["axe 1", "saw 6"]')],
    ['First find the place, then take it out: `shelf.remove(place)` gives you the tool itself.', '`iter().enumerate()` brings the place along. `filter` and `min_by_key` find the right one.', 'A parameter can be changeable inside of the function: `mut tool: Tool`.'],
    'While `iter()` looks at the shelf, nobody may change it. So the search ends first and leaves only a number behind, then `remove` changes the list. That order is what the borrow checker wants, and it is also the clearer one.'),
  C('c3-sort', ['ownership', 'into_iter'], 'Sort Out Without Copying', 'Many beginners fight the compiler with `clone`. This time there is no clone.',
    'On Saturday, all tools are checked. Write `sort_out(tools: Vec<Tool>, limit: u32) -> (Vec<Tool>, Vec<String>)`.\n\n- The first list has the tools with a `wear` of at most `limit`, in the old order.\n- The second one has the **names** of all others, in the old order, for the repair shop.\n\n`Tool` can\'t be cloned, and the names must be moved out, not copied: a check looks whether it is still the same text.',
    rs`
#[derive(Debug)]
struct Tool {
    name: String,
    wear: u32,
}

fn sort_out(tools: Vec<Tool>, limit: u32) -> (Vec<Tool>, Vec<String>) {
    // Your code here
    (tools, Vec::new())
}

fn main() {
    let tools = vec![Tool { name: "saw".into(), wear: 80 }, Tool { name: "axe".into(), wear: 10 }];
    println!("{:?}", sort_out(tools, 50));
}
`, rs`
#[derive(Debug)]
struct Tool {
    name: String,
    wear: u32,
}

fn sort_out(tools: Vec<Tool>, limit: u32) -> (Vec<Tool>, Vec<String>) {
    let mut good = Vec::new();
    let mut repair = Vec::new();
    for tool in tools {
        if tool.wear <= limit {
            good.push(tool);
        } else {
            repair.push(tool.name);
        }
    }
    (good, repair)
}

fn main() {
    let tools = vec![Tool { name: "saw".into(), wear: 80 }, Tool { name: "axe".into(), wear: 10 }];
    println!("{:?}", sort_out(tools, 50));
}
`,
    [T('both lists', '{ let (g, r) = sort_out(tools(&[("saw", 80), ("axe", 10), ("nut", 51), ("bit", 50)]), 50); (g.iter().map(|t| t.name.as_str()).collect::<Vec<_>>().join(" "), r) }', '("axe bit", ["saw", "nut"])', { more: 'fn tools(all: &[(&str, u32)]) -> Vec<Tool> { all.iter().map(|(n, w)| Tool { name: n.to_string(), wear: *w }).collect() }' }), T('the same text, not a copy', '{ let t = tools(&[("a long name for a saw", 9), ("a long name for an axe", 1)]); let p = [t[0].name.as_ptr(), t[1].name.as_ptr()]; let (g, r) = sort_out(t, 5); (r[0].as_ptr() == p[0], g[0].name.as_ptr() == p[1]) }', '(true, true)'), T('nothing', '{ let (g, r) = sort_out(vec![], 5); (g.len(), r.len()) }', '(0, 0)')],
    ['`for tool in tools` (without `&`) gives you each tool itself. Then it is yours.', 'What is yours you may take apart: `repair.push(tool.name)` moves the name out.', 'No index, no `clone`, no `&`. If the compiler complains, look at the `for` line.'],
    'Three ways through a list: `for t in &tools` looks, `for t in &mut tools` changes, `for t in tools` takes. The third one uses the list up, and each piece can go to a new place without a copy.'),
  // ---------- 4 Types ----------
  C('c4-stock', ['struct', 'impl', 'Result'], 'A Box That Can\'t Go Below Zero', 'A type that guards its own numbers can\'t be used in a wrong way, by nobody.',
    'Write `struct Stock` with `Stock::new(size: u32) -> Stock` (an empty box with room for `size` screws) and\n\n- `add(&mut self, n: u32) -> u32` puts in as many as fit and returns how many did **not** fit.\n- `take(&mut self, n: u32) -> Result<(), String>` takes out exactly `n`, or nothing. The error is `only 3 left`.\n- `count(&self) -> u32` and `is_full(&self) -> bool`',
    rs`
struct Stock {
    // Your code here
}

impl Stock {
    fn new(size: u32) -> Stock {
        todo!()
    }
    fn add(&mut self, n: u32) -> u32 {
        todo!()
    }
    fn take(&mut self, n: u32) -> Result<(), String> {
        todo!()
    }
    // and two more
}

fn main() {
    let mut stock = Stock::new(10);
    println!("{} too many", stock.add(12));
    println!("{:?}", stock.take(11));
}
`, rs`
struct Stock {
    size: u32,
    count: u32,
}

impl Stock {
    fn new(size: u32) -> Stock {
        Stock { size, count: 0 }
    }
    fn add(&mut self, n: u32) -> u32 {
        let fits = n.min(self.size - self.count);
        self.count += fits;
        n - fits
    }
    fn take(&mut self, n: u32) -> Result<(), String> {
        if n > self.count {
            return Err(format!("only {} left", self.count));
        }
        self.count -= n;
        Ok(())
    }
    fn count(&self) -> u32 {
        self.count
    }
    fn is_full(&self) -> bool {
        self.count == self.size
    }
}

fn main() {
    let mut stock = Stock::new(10);
    println!("{} too many", stock.add(12));
    println!("{:?}", stock.take(11));
}
`,
    [T('more than fit', '{ let mut s = Stock::new(10); let a = s.add(4); let b = s.add(8); (a, b, s.count(), s.is_full()) }', '(0, 2, 10, true)'), T('take some', '{ let mut s = Stock::new(10); s.add(5); let r = s.take(2); (r, s.count(), s.is_full()) }', '(Ok(()), 3, false)'), T('all or nothing', '{ let mut s = Stock::new(10); s.add(3); let r = s.take(4); (r, s.count()) }', '(Err("only 3 left"), 3)'), T('exactly the rest', '{ let mut s = Stock::new(10); s.add(3); let r = s.take(3); (r, s.count()) }', '(Ok(()), 0)'), T('a very large number', '{ let mut s = Stock::new(10); s.add(1); let r = s.add(u32::MAX); (r, s.count()) }', '(4294967286, 10)')],
    ['Two fields are enough: the size and the count. Everything else can be calculated.', 'In `add`, first ask how much room there is: `self.size - self.count`. This can\'t go below 0, because the type guards it.', '`self.count + n > self.size` would overflow for a very large `n`.'],
    'The rule "count is never above size" is written in one place, and all methods keep it. With `count + n` a huge number would have crashed the box. The question "how much fits?" can\'t overflow.'),
  C('c4-loan', ['enum', 'match'], 'A Loan Has Four Faces', 'An enum with values makes nonsense impossible: a tool can\'t be lost and on the shelf.',
    'Write an enum `Loan` with these variants:\n\n- `Free`\n- `Reserved(String)` with the name of the person\n- `Lent { to: String, due: u32 }` with the day when it must be back\n- `Lost { by: String, price: u32 }`\n\nand `fn text(loan: &Loan, today: u32) -> String`:\n\n| Loan | Text |\n|---|---|\n| `Free` | `free` |\n| `Reserved` | `reserved for Anu` |\n| `Lent`, due today or later | `Anu has it until day 12` |\n| `Lent`, too late | `Anu is 3 days late`, for one day `Anu is 1 day late` |\n| `Lost` | `Anu pays 500` |',
    rs`
enum Loan {
    Free,
    // Your code here
}

fn text(loan: &Loan, today: u32) -> String {
    String::new()
}

fn main() {
    println!("{}", text(&Loan::Free, 5));
}
`, rs`
enum Loan {
    Free,
    Reserved(String),
    Lent { to: String, due: u32 },
    Lost { by: String, price: u32 },
}

fn text(loan: &Loan, today: u32) -> String {
    match loan {
        Loan::Free => "free".to_string(),
        Loan::Reserved(name) => format!("reserved for {name}"),
        Loan::Lent { to, due } if *due >= today => format!("{to} has it until day {due}"),
        Loan::Lent { to, due } => {
            let late = today - due;
            format!("{to} is {late} day{} late", if late == 1 { "" } else { "s" })
        }
        Loan::Lost { by, price } => format!("{by} pays {price}"),
    }
}

fn main() {
    println!("{}", text(&Loan::Free, 5));
    println!("{}", text(&Loan::Lent { to: "Anu".into(), due: 3 }, 5));
}
`,
    [T('free and reserved', '[text(&Loan::Free, 1), text(&Loan::Reserved("Anu".into()), 1)]', '["free", "reserved for Anu"]'), T('in time', '[text(&lent(12), 3), text(&lent(12), 12)]', '["Anu has it until day 12", "Anu has it until day 12"]', { more: 'fn lent(due: u32) -> Loan { Loan::Lent { to: "Anu".into(), due } }' }), T('late', '[text(&lent(12), 13), text(&lent(12), 15)]', '["Anu is 1 day late", "Anu is 3 days late"]'), T('lost', 'text(&Loan::Lost { by: "Bala".into(), price: 500 }, 1)', '"Bala pays 500"')],
    ['In `match`, a variant opens and gives you its values: `Loan::Reserved(name) => …`', 'An `if` behind the pattern asks one more question: `Loan::Lent { to, due } if *due >= today`.', '`loan` is borrowed, so `due` is a `&u32`. `*due` is the number.'],
    'With five fields and some `bool`, you could build a tool that is reserved, lost and free at the same time, and one day somebody would. Here only sensible loans exist, and `match` reminds you of every new variant.'),
  M('rs-c4-new', ['match', 'exhaustive'], 'Somebody Adds a Variant', 'This is what the strict compiler is for: it finds all places for you.',
    'A year later, a colleague adds `Broken` to this enum. What happens with the code below?', rs`
enum State { Free, Lent, Lost }

fn can_lend(state: &State) -> bool {
    match state {
        State::Free => true,
        State::Lent => false,
        State::Lost => false,
    }
}
`,
    ['It doesn\'t compile until somebody decides what `Broken` means here', '`can_lend` gives `false` for `Broken`', '`can_lend` panics as soon as somebody asks for a tool that is `Broken`', 'Only a warning is shown'],
    ['Must a `match` handle all cases?', 'What would be different with `_ => false` at the end?'],
    'A `match` must be complete. So the compiler lists every place where the new variant is forgotten. With `_ => false` it would be quiet, and a wrong guess could hide for years. Use `_` only when "everything else" is really what you mean.'),
  C('c4-price', ['traits', 'dyn', 'default methods'], 'Everything That Can Be Rented', 'A trait lets you write the bill once, for things that nobody has invented yet.',
    'Write a trait `Rentable` with\n\n- `fn name(&self) -> String`\n- `fn per_day(&self) -> u32`\n- `fn price(&self, days: u32) -> u32` with a body in the trait: `days` times the price of a day, but from 7 days on, every **7th** day is free.\n\nThen\n\n- `struct Tool { name: String, per_day: u32 }`\n- `struct Hall { seats: u32 }`: its name is `hall for 40`, a day costs 5 for each seat, and it has **no** free days.\n- `fn bill(items: &[Box<dyn Rentable>], days: u32) -> (Vec<String>, u32)`: the names, and the sum of all prices.',
    rs`
trait Rentable {
    fn name(&self) -> String;
    // Your code here
}

fn bill(items: &[Box<dyn Rentable>], days: u32) -> (Vec<String>, u32) {
    (Vec::new(), 0)
}

fn main() {
    println!("{:?}", bill(&[], 3));
}
`, rs`
trait Rentable {
    fn name(&self) -> String;
    fn per_day(&self) -> u32;
    fn price(&self, days: u32) -> u32 {
        (days - days / 7) * self.per_day()
    }
}

struct Tool {
    name: String,
    per_day: u32,
}

impl Rentable for Tool {
    fn name(&self) -> String {
        self.name.clone()
    }
    fn per_day(&self) -> u32 {
        self.per_day
    }
}

struct Hall {
    seats: u32,
}

impl Rentable for Hall {
    fn name(&self) -> String {
        format!("hall for {}", self.seats)
    }
    fn per_day(&self) -> u32 {
        self.seats * 5
    }
    fn price(&self, days: u32) -> u32 {
        days * self.per_day()
    }
}

fn bill(items: &[Box<dyn Rentable>], days: u32) -> (Vec<String>, u32) {
    (items.iter().map(|i| i.name()).collect(), items.iter().map(|i| i.price(days)).sum())
}

fn main() {
    let items: Vec<Box<dyn Rentable>> = vec![Box::new(Tool { name: "saw".into(), per_day: 20 }), Box::new(Hall { seats: 40 })];
    println!("{:?}", bill(&items, 7));
}
`,
    [T('three days', 'bill(&both(), 3)', '(["saw", "hall for 40"], 660)', { more: 'fn both() -> Vec<Box<dyn Rentable>> { vec![Box::new(Tool { name: "saw".into(), per_day: 20 }), Box::new(Hall { seats: 40 })] }' }), T('every 7th day is free', '{ let t = Tool { name: "saw".into(), per_day: 20 }; [6, 7, 13, 14].map(|d| t.price(d)) }', '[120, 120, 240, 240]'), T('no free days for a hall', 'Hall { seats: 10 }.price(14)', '700'), T('something new', 'bill(&[Box::new(Boat)], 8)', '(["boat"], 700)', { more: 'struct Boat; impl Rentable for Boat { fn name(&self) -> String { "boat".into() } fn per_day(&self) -> u32 { 100 } }' }), T('nothing', 'bill(&[], 3)', '([], 0)')],
    ['A method with a body in the trait is the default. A type can write its own.', 'How many 7th days are in 15 days? `15 / 7`.', '`items.iter().map(|i| i.price(days)).sum()` adds up. Each item answers in its own way.'],
    '`bill` knows neither `Tool` nor `Hall`. The checks gave it a `Boat` that you have never seen, and it worked. `Box<dyn Rentable>` means: something on the heap that can do all this.'),
  C('c4-undo', ['generics', 'Vec', 'Option'], 'Undo and Redo for Anything', 'Every editor has it. With generics, you write it once and for all types.',
    'Write `struct History<T>` with\n\n- `new(start: T) -> Self`\n- `now(&self) -> &T` is the value of this moment\n- `set(&mut self, value: T)` sets a new value. What was undone before is lost then.\n- `undo(&mut self) -> bool` and `redo(&mut self) -> bool` go one step back or forward. `false` if there is none.\n\n`T` can be anything, also a type that can\'t be cloned.',
    rs`
struct History<T> {
    // Your code here
    now: T,
}

impl<T> History<T> {
    fn new(start: T) -> Self {
        History { now: start }
    }
    fn now(&self) -> &T {
        &self.now
    }
    fn set(&mut self, value: T) {
        todo!()
    }
    fn undo(&mut self) -> bool {
        todo!()
    }
    // and redo
}

fn main() {
    let mut h = History::new(1);
    h.set(2);
    println!("{} {}", h.undo(), h.now());
}
`, rs`
struct History<T> {
    past: Vec<T>,
    now: T,
    future: Vec<T>,
}

impl<T> History<T> {
    fn new(start: T) -> Self {
        History { past: Vec::new(), now: start, future: Vec::new() }
    }
    fn now(&self) -> &T {
        &self.now
    }
    fn set(&mut self, value: T) {
        self.past.push(std::mem::replace(&mut self.now, value));
        self.future.clear();
    }
    fn undo(&mut self) -> bool {
        let Some(old) = self.past.pop() else { return false };
        self.future.push(std::mem::replace(&mut self.now, old));
        true
    }
    fn redo(&mut self) -> bool {
        let Some(next) = self.future.pop() else { return false };
        self.past.push(std::mem::replace(&mut self.now, next));
        true
    }
}

fn main() {
    let mut h = History::new(1);
    h.set(2);
    println!("{} {}", h.undo(), h.now());
}
`,
    [T('back and forward', '{ let mut h = History::new(1); h.set(2); h.set(3); let mut l = vec![]; h.undo(); l.push(*h.now()); h.undo(); l.push(*h.now()); h.redo(); l.push(*h.now()); h.redo(); l.push(*h.now()); l }', '[2, 1, 2, 3]'), T('nothing to undo', '{ let mut h = History::new(1); (h.undo(), h.redo(), *h.now()) }', '(false, false, 1)'), T('a new value ends the redo', '{ let mut h = History::new(1); h.set(2); h.undo(); h.set(5); (h.redo(), *h.now(), h.undo(), *h.now()) }', '(false, 5, true, 1)'), T('without clone', '{ let mut h = History::new(Paper("a")); h.set(Paper("b")); h.undo(); h.now().0 }', '"a"', { more: 'struct Paper(&\'static str);' })],
    ['Two lists: what was before, and what was undone.', 'You can\'t simply take `self.now` away, it would leave a hole. `std::mem::replace(&mut self.now, value)` puts in the new one and hands you the old one.', '`let Some(old) = self.past.pop() else { return false };` handles the empty case.'],
    'Every value has exactly one place: in the past, now, or in the future. `mem::replace` moves them around without a copy and without a hole. An index into one long list would work as well.', { difficulty: 'hard' })
];
