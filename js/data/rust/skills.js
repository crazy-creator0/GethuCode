/** Rust track, chapters 5 to 8. */
import { rs, M, S, C, T, I } from './kit.js';

export const RUST_SKILLS = [
  // ---------- 5 Data Structures and Algorithms ----------
  C('c5-pair', ['HashMap', 'O(n)'], 'Two Tools for One Voucher', 'Remembering what you saw turns a loop in a loop into one walk.',
    'A voucher has to be used up exactly, with **two** tools.\n\nWrite `pair(prices: &[i64], sum: i64) -> Option<(usize, usize)>`. It returns the **places** of two different tools whose prices together are exactly `sum`.\n\n- The smaller place comes first.\n- If there are several pairs, take the one whose second place is the smallest. If two are still equal, take the smallest first place.\n- No pair: `None`\n\nOne check has 200,000 prices. Two loops inside of each other are too slow for it.',
    rs`
fn pair(prices: &[i64], sum: i64) -> Option<(usize, usize)> {
    // Your code here
    None
}

fn main() {
    println!("{:?}", pair(&[40, 10, 60, 30], 70));
}
`, rs`
use std::collections::HashMap;

fn pair(prices: &[i64], sum: i64) -> Option<(usize, usize)> {
    let mut seen: HashMap<i64, usize> = HashMap::new();
    for (i, price) in prices.iter().enumerate() {
        if let Some(&first) = seen.get(&(sum - price)) {
            return Some((first, i));
        }
        seen.entry(*price).or_insert(i);
    }
    None
}

fn main() {
    println!("{:?}", pair(&[40, 10, 60, 30], 70));
}
`,
    [T('one pair', 'pair(&[40, 10, 60, 30], 70)', 'Some((1, 2))'), T('not the same tool twice', 'pair(&[35, 1], 70)', 'None'), T('two equal prices', 'pair(&[5, 35, 35], 70)', 'Some((1, 2))'), T('the smallest first place', 'pair(&[20, 20, 50], 70)', 'Some((0, 2))'), T('below zero', 'pair(&[-5, 8, 5], 0)', 'Some((0, 2))'), T('nothing', 'pair(&[], 0)', 'None'), T('200,000 prices', 'pair(&(0..200_000).collect::<Vec<i64>>(), 399_997)', 'Some((199998, 199999))')],
    ['Go through the list once. For each price ask: did I already see `sum - price`?', 'A `HashMap` from the price to its place answers that in one step.', 'First ask, then put the own price in. `entry(price).or_insert(i)` keeps the first place.'],
    'One walk, one question for each price. The order of the two steps matters: whoever writes down first and asks afterwards finds the tool itself.', { difficulty: 'easy' }),
  C('c5-window', ['sliding window', 'HashMap'], 'The Longest Row of Different Tools', 'A window that never goes back answers many "longest" questions in one walk.',
    'On a long rail hang tools. Write `longest_row(rail: &[&str]) -> usize`: how many tools next to each other are all **different**, at most?\n\n`["a", "b", "a", "c", "b", "b"]` gives 3 (`b a c` or `a c b`).\n\nOne check has 300,000 tools.',
    rs`
fn longest_row(rail: &[&str]) -> usize {
    // Your code here
    0
}

fn main() {
    println!("{}", longest_row(&["a", "b", "a", "c", "b", "b"]));
}
`, rs`
use std::collections::HashMap;

fn longest_row(rail: &[&str]) -> usize {
    let mut last_seen: HashMap<&str, usize> = HashMap::new();
    let mut start = 0;
    let mut best = 0;
    for (i, tool) in rail.iter().enumerate() {
        if let Some(before) = last_seen.insert(tool, i) {
            start = start.max(before + 1);
        }
        best = best.max(i + 1 - start);
    }
    best
}

fn main() {
    println!("{}", longest_row(&["a", "b", "a", "c", "b", "b"]));
}
`,
    [T('three', 'longest_row(&["a", "b", "a", "c", "b", "b"])', '3'), T('always the same', 'longest_row(&["a", "a", "a"])', '1'), T('all different', 'longest_row(&["a", "b", "c", "d"])', '4'), T('nothing', 'longest_row(&[])', '0'), T('the row goes on right behind the old one', 'longest_row(&["a", "b", "c", "a", "d"])', '4'), T('an old one from before the window', 'longest_row(&["a", "b", "b", "a", "c"])', '3'), T('300,000 tools', '{ let names: Vec<String> = (0..50_000).map(|i| i.to_string()).collect(); let rail: Vec<&str> = (0..300_000).map(|i| names[i % 50_000].as_str()).collect(); longest_row(&rail) }', '50000')],
    ['Keep the start of the window. The end moves one tool further in each step.', '`map.insert(tool, i)` gives you back the old place, if there was one.', 'The old place may lie **before** the window. So the start is `start.max(before + 1)`: it never goes back.'],
    'Both ends only go forward, so 300,000 tools need 300,000 steps. The `max` is the point where most first tries fail: without it, the window jumps back to an old place.'),
  C('c5-first', ['binary search', 'debugging'], 'Fix It: The Search That Skips One', 'Nearly everybody writes binary search wrong at the first try, also in famous libraries.',
    '`first_free(days: &[u32], from: u32) -> Option<usize>` gets sorted days and returns the **place** of the first one that is `from` or later. In each step it throws away half of the list.\n\nIt is wrong for some lists, panics for others, and for one kind it never ends (the page stops it). Repair it, and keep the halves.',
    rs`
fn first_free(days: &[u32], from: u32) -> Option<usize> {
    let mut low = 0;
    let mut high = days.len() - 1;
    while low < high {
        let middle = (low + high) / 2;
        if days[middle] < from {
            low = middle;
        } else {
            high = middle - 1;
        }
    }
    Some(low)
}

fn main() {
    println!("{:?}", first_free(&[3, 8, 12], 8));
}
`, rs`
fn first_free(days: &[u32], from: u32) -> Option<usize> {
    let mut low = 0;
    let mut high = days.len();
    while low < high {
        let middle = (low + high) / 2;
        if days[middle] < from {
            low = middle + 1;
        } else {
            high = middle;
        }
    }
    if low < days.len() { Some(low) } else { None }
}

fn main() {
    println!("{:?}", first_free(&[3, 8, 12], 8));
}
`,
    [T('exactly this day', 'first_free(&[3, 8, 12], 8)', 'Some(1)'), T('all places', '(0..10).map(|d| first_free(&[1, 3, 5, 7], d)).collect::<Vec<_>>()', '[Some(0), Some(0), Some(1), Some(1), Some(2), Some(2), Some(3), Some(3), None, None]'), T('several equal days', 'first_free(&[2, 5, 5, 5, 9], 5)', 'Some(1)'), T('no days at all', 'first_free(&[], 5)', 'None'), T('one day', '[first_free(&[5], 5), first_free(&[5], 6)]', '[Some(0), None]'), T('a million days', '{ let days: Vec<u32> = (0..1_000_000).map(|i| i * 2).collect(); (0..200_000).filter(|q| first_free(&days, q * 9) == Some((q * 9 + 1) as usize / 2)).count() }', '200000')],
    ['Say what `low` and `high` mean: everything before `low` is too early, everything from `high` on fits.', '`days[middle] < from` means: `middle` itself is too early as well. Where does `low` go then?', 'If all days are too early, the answer lies behind the end. So `high` must start there.'],
    'One sentence that is true before and after every round is worth more than ten tries. The library has it as `days.partition_point(|d| *d < from)`. Now you know what happens inside.'),
  C('c5-gaps', ['sorting', 'intervals'], 'When Is the Workbench Free?', 'Calendars, bookings, machines: the same sweep solves them all.',
    'A booking is `(from, to)` in minutes after midnight. Several may overlap, because two people can share the bench, and they come in any order.\n\nWrite `gaps(bookings: &[(u32, u32)], open: u32, close: u32, least: u32) -> Vec<(u32, u32)>`: all free times between `open` and `close` that are at least `least` minutes long, the earliest first.\n\nBookings can start before `open` or end after `close`. One that ends at 600 and one that starts at 600 leave no gap (`least` is at least 1).',
    rs`
fn gaps(bookings: &[(u32, u32)], open: u32, close: u32, least: u32) -> Vec<(u32, u32)> {
    // Your code here
    Vec::new()
}

fn main() {
    println!("{:?}", gaps(&[(700, 760), (540, 600)], 540, 900, 30));
}
`, rs`
fn gaps(bookings: &[(u32, u32)], open: u32, close: u32, least: u32) -> Vec<(u32, u32)> {
    let mut sorted = bookings.to_vec();
    sorted.sort();
    let mut free = Vec::new();
    let mut taken_until = open;
    for (from, to) in sorted.into_iter().chain([(close, close)]) {
        let from = from.min(close);
        if from >= taken_until + least {
            free.push((taken_until, from));
        }
        taken_until = taken_until.max(to);
    }
    free
}

fn main() {
    println!("{:?}", gaps(&[(700, 760), (540, 600)], 540, 900, 30));
}
`,
    [T('two gaps', 'gaps(&[(700, 760), (540, 600)], 540, 900, 30)', '[(600, 700), (760, 900)]'), T('a long one covers a short one', 'gaps(&[(540, 800), (600, 620)], 540, 900, 30)', '[(800, 900)]'), T('no gap between neighbours', 'gaps(&[(540, 600), (600, 700)], 540, 700, 1)', '[]'), T('exactly long enough', 'gaps(&[(540, 600), (630, 700), (729, 800)], 540, 800, 30)', '[(600, 630)]'), T('nobody', 'gaps(&[], 540, 900, 30)', '[(540, 900)]'), T('before and after', 'gaps(&[(0, 560), (880, 2000), (950, 990)], 540, 900, 10)', '[(560, 880)]'), T('a booking after the end', 'gaps(&[(1000, 1100)], 540, 900, 10)', '[(540, 900)]')],
    ['Sort by the start first. Then one walk from left to right is enough.', 'Remember up to when the bench is taken. For each booking: is there time between that and its start?', 'A long booking can end after the next one. So take `taken_until.max(to)`, not just `to`.'],
    'After sorting, only one number has to be remembered. The trick with one more booking at the end (`close, close`) saves the extra code for the last gap. And `from >= taken_until + least` never goes below zero, `from - taken_until` would.'),
  C('c5-repair', ['BinaryHeap', 'Reverse'], 'Which Repair Bench Is Free First?', 'Whenever you need "the smallest one" again and again, a heap is the answer.',
    'Repairs come in a fixed order, each with its length in minutes. There are `benches` benches. Each repair goes to the bench that is free first. If several are free at the same time, it takes the one with the smallest number (0, 1, 2 …).\n\nWrite `plan(jobs: &[u64], benches: usize) -> (Vec<usize>, u64)`: the bench of each repair, and the minute in which everything is done. Without benches, the result is `(vec![], 0)`.\n\nOne check has 200,000 repairs and 20,000 benches.',
    rs`
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn plan(jobs: &[u64], benches: usize) -> (Vec<usize>, u64) {
    // Your code here
    (Vec::new(), 0)
}

fn main() {
    println!("{:?}", plan(&[30, 10, 10, 20], 2));
}
`, rs`
use std::cmp::Reverse;
use std::collections::BinaryHeap;

fn plan(jobs: &[u64], benches: usize) -> (Vec<usize>, u64) {
    if benches == 0 {
        return (Vec::new(), 0);
    }
    let mut free: BinaryHeap<Reverse<(u64, usize)>> = (0..benches).map(|b| Reverse((0, b))).collect();
    let mut places = Vec::new();
    let mut end = 0;
    for job in jobs {
        let Reverse((time, bench)) = free.pop().unwrap();
        places.push(bench);
        end = end.max(time + job);
        free.push(Reverse((time + job, bench)));
    }
    (places, end)
}

fn main() {
    println!("{:?}", plan(&[30, 10, 10, 20], 2));
}
`,
    [T('two benches', 'plan(&[30, 10, 10, 20], 2)', '([0, 1, 1, 1], 40)'), T('the smallest number', 'plan(&[10, 10, 10, 10], 2)', '([0, 1, 0, 1], 20)'), T('more benches than repairs', 'plan(&[5, 9], 9)', '([0, 1], 9)'), T('a long one is last', 'plan(&[1, 1, 50, 1], 2)', '([0, 1, 0, 1], 51)'), T('no repairs', 'plan(&[], 3)', '([], 0)'), T('no benches', 'plan(&[5], 0)', '([], 0)'), T('200,000 repairs', 'plan(&(0..200_000).map(|i| i % 97 + 1).collect::<Vec<u64>>(), 20_000).1', '554')],
    ['`BinaryHeap` gives the **largest** one. `Reverse(x)` turns the order around.', 'Put pairs into it: `(free from, bench)`. Pairs are compared by the first value, then by the second.', 'The end is the largest finishing time, not the last one.'],
    '`Reverse((time, bench))` answers both questions at once: who is free first, and who has the smaller number. Searching all 20,000 benches for each repair would need four billion looks.'),
  C('c5-way', ['graphs', 'breadth-first search'], 'The Way Through the Store', 'Maps, games and networks: the shortest way is found in rings.',
    'The plan of the store is a list of lines. `S` is the start, `T` a tool (there can be several), `#` is blocked, `.` is free.\n\nWrite `steps(plan: &[&str]) -> Option<usize>`: the fewest steps to the nearest tool. A step goes up, down, left or right. `None` if there is no way, or no `S`.\n\nLines can have different lengths. One check has a plan with 400 x 400 places.',
    rs`
fn steps(plan: &[&str]) -> Option<usize> {
    // Your code here
    None
}

fn main() {
    println!("{:?}", steps(&["S.#", "..T"]));
}
`, rs`
use std::collections::VecDeque;

fn steps(plan: &[&str]) -> Option<usize> {
    let plan: Vec<&[u8]> = plan.iter().map(|line| line.as_bytes()).collect();
    let mut seen: Vec<Vec<bool>> = plan.iter().map(|line| vec![false; line.len()]).collect();
    let row = plan.iter().position(|line| line.contains(&b'S'))?;
    let column = plan[row].iter().position(|c| *c == b'S')?;
    let mut queue = VecDeque::from([(row, column, 0)]);
    seen[row][column] = true;
    while let Some((r, c, distance)) = queue.pop_front() {
        if plan[r][c] == b'T' {
            return Some(distance);
        }
        for (nr, nc) in [(r.wrapping_sub(1), c), (r + 1, c), (r, c.wrapping_sub(1)), (r, c + 1)] {
            let Some(&place) = plan.get(nr).and_then(|line| line.get(nc)) else { continue };
            if place != b'#' && !seen[nr][nc] {
                seen[nr][nc] = true;
                queue.push_back((nr, nc, distance + 1));
            }
        }
    }
    None
}

fn main() {
    println!("{:?}", steps(&["S.#", "..T"]));
}
`,
    [T('around the corner', 'steps(&["S.#", "..T"])', 'Some(3)'), T('the nearest of two', 'steps(&["T...S.T"])', 'Some(2)'), T('a long way round', 'steps(&["S#T", ".#.", "..."])', 'Some(6)'), T('no way', 'steps(&["S#T"])', 'None'), T('no start', 'steps(&["..T"])', 'None'), T('nothing', 'steps(&[])', 'None'), T('lines of different length', 'steps(&["S", "...", "", "T"])', 'None'), T('400 x 400', '{ let line = ".".repeat(400); let mut p = vec![line.clone(); 400]; p[0].replace_range(0..1, "S"); p[399].replace_range(399..400, "T"); steps(&p.iter().map(|s| s.as_str()).collect::<Vec<_>>()) }', 'Some(798)')],
    ['Go in rings with a `VecDeque`: take out in front, put in at the back.', 'Mark a place as seen **when you put it into the queue**, not later.', '`0 - 1` panics for a `usize`. `0usize.wrapping_sub(1)` is a huge number, and `get` then says `None`.'],
    'Breadth-first search reaches the near places first, so the first tool is the nearest. `wrapping_sub` with `get` is a common trick: the border of the map needs no extra code.', { difficulty: 'hard' }),
  C('c5-bag', ['dynamic programming'], 'What Fits Into the Toolbox?', 'The greedy choice looks clever and is wrong. A table of small answers is right.',
    'A toolbox carries `limit` kilograms. Each tool has a weight and a value. Write `best_value(tools: &[(usize, u64)], limit: usize) -> u64`: the largest sum of values for tools that can be carried together. Each tool exists once.\n\nTrying all combinations is too slow: one check has 80 tools.',
    rs`
fn best_value(tools: &[(usize, u64)], limit: usize) -> u64 {
    // Your code here
    0
}

fn main() {
    println!("{}", best_value(&[(5, 60), (4, 40), (4, 41)], 8));
}
`, rs`
fn best_value(tools: &[(usize, u64)], limit: usize) -> u64 {
    let mut best = vec![0; limit + 1];
    for &(weight, value) in tools {
        for w in (weight..=limit).rev() {
            best[w] = best[w].max(best[w - weight] + value);
        }
    }
    best[limit]
}

fn main() {
    println!("{}", best_value(&[(5, 60), (4, 40), (4, 41)], 8));
}
`,
    [T('two light ones beat a heavy one', 'best_value(&[(5, 60), (4, 40), (4, 41)], 8)', '81'), T('each tool only once', 'best_value(&[(2, 10)], 9)', '10'), T('too heavy', 'best_value(&[(9, 100), (3, 5)], 8)', '5'), T('exactly full', 'best_value(&[(3, 5), (5, 9), (8, 13)], 8)', '14'), T('no weight', 'best_value(&[(0, 7), (4, 1)], 0)', '7'), T('nothing', 'best_value(&[], 10)', '0'), T('80 tools', 'best_value(&(1..=80).map(|i| (i % 13 + 3, (i * 37 % 50 + 1) as u64)).collect::<Vec<_>>(), 200)', '1155')],
    ['Ask smaller questions: what is the best value for 0, 1, 2 … `limit` kilograms?', 'With a new tool, each weight `w` has two ways: leave it out (`best[w]`), or take it (`best[w - weight] + value`).', 'Go through the weights from large to small. The other way round, the same tool would be taken twice.'],
    '`best[w]` means: the best value that fits into `w` kilograms with the tools seen so far. `.rev()` makes sure that `best[w - weight]` still comes from the time before this tool.'),

  // ---------- 6 Errors and Tests ----------
  C('c6-lend', ['Result', 'Display', 'From', '?'], 'Say What Went Wrong', 'Errors with a type tell the caller what happened. A text can only be shown.',
    'Write `lend(text: &str, free: u32) -> Result<u32, LendError>`. `text` is what a person typed as the number of days.\n\n1. No whole number: `LendError::NotANumber(e)` with the `std::num::ParseIntError`\n2. 0: `LendError::TooShort`\n3. More than 30: `LendError::TooLong { most: 30 }`\n4. No tool is free (`free` is 0): `LendError::NoneLeft`\n5. Otherwise the number.\n\nThe rules are checked in this order. Spaces around the number are fine.\n\nMake the enum `LendError`, with `From<ParseIntError>`, so that `?` works, and with `Display`: `at most 30 days` (with its number), `all tools are out`, `please type a number` for the first one, `at least one day` for `TooShort`.',
    rs`
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum LendError {
    // Your code here
}

fn lend(text: &str, free: u32) -> Result<u32, LendError> {
    Ok(1)
}

fn main() {
    println!("{:?}", lend("5", 2));
}
`, rs`
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug, PartialEq)]
enum LendError {
    NotANumber(ParseIntError),
    TooShort,
    TooLong { most: u32 },
    NoneLeft,
}

impl From<ParseIntError> for LendError {
    fn from(e: ParseIntError) -> Self {
        LendError::NotANumber(e)
    }
}

impl fmt::Display for LendError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            LendError::NotANumber(_) => write!(f, "please type a number"),
            LendError::TooShort => write!(f, "at least one day"),
            LendError::TooLong { most } => write!(f, "at most {most} days"),
            LendError::NoneLeft => write!(f, "all tools are out"),
        }
    }
}

impl std::error::Error for LendError {}

fn lend(text: &str, free: u32) -> Result<u32, LendError> {
    let days: u32 = text.trim().parse()?;
    if days == 0 {
        return Err(LendError::TooShort);
    }
    if days > 30 {
        return Err(LendError::TooLong { most: 30 });
    }
    if free == 0 {
        return Err(LendError::NoneLeft);
    }
    Ok(days)
}

fn main() {
    for text in ["5", "x", "99"] {
        match lend(text, 2) {
            Ok(days) => println!("{days} days"),
            Err(e) => println!("{e}"),
        }
    }
}
`,
    [T('fine', '[lend("5", 2), lend(" 30 ", 1), lend("1", 1)]', '[Ok(5), Ok(30), Ok(1)]'), T('no number', '[lend("x", 2), lend("", 2)].map(|r| matches!(r, Err(LendError::NotANumber(_))))', '[true, true]'), T('0 and 31', '[lend("0", 2), lend("31", 2)]', '[Err(TooShort), Err(TooLong { most: 30 })]'), T('none left', 'lend("5", 0)', 'Err(NoneLeft)'), T('the order of the rules', '[lend("0", 0), lend("50", 0)]', '[Err(TooShort), Err(TooLong { most: 30 })]'), T('the texts', '[lend("x", 1), lend("0", 1), lend("5", 0)].map(|r| r.unwrap_err().to_string())', '["please type a number", "at least one day", "all tools are out"]'), T('the number in the text', 'LendError::TooLong { most: 7 }.to_string()', '"at most 7 days"'), T('? works', '{ fn f() -> Result<u32, LendError> { let n: u32 = "x".parse()?; Ok(n) } matches!(f(), Err(LendError::NotANumber(_))) }', 'true')],
    ['`impl From<ParseIntError> for LendError` has one function: `fn from(e: ParseIntError) -> Self`.', 'With it, `text.trim().parse()?` turns the error into yours by itself.', '`impl fmt::Display` needs `fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result`, with a `match` and `write!(f, "…")`.'],
    'The function says exactly what can go wrong, and the caller can answer each case in its own way. `?` hands errors up and changes their type on the way with `From`. The text for people is written in one place only.'),
  S('rs-c6-unwrap', ['unwrap', 'error handling'], 'The Night When the Shop Stood Still', 'One short word has brought down large parts of the internet before.',
    'Each night, this function reads the list of the partner shops. One night, a partner sent an empty line, and the **whole program** ended. Which line is the reason?', rs`
fn load(text: &str) -> Vec<(String, u32)> {
    let mut shops = Vec::new();
    for line in text.lines() {
        let Some((name, number)) = line.split_once(';') else {
            eprintln!("skipped: {line}");
            continue;
        };
        let count: u32 = number.trim().parse().unwrap();
        shops.push((name.to_string(), count));
    }
    shops
}

fn main() {
    println!("{:?}", load("Salem;12\nErode;"));
}
`, 7, ['An empty line has no `;`. What happens to it in the loop?', 'The partner sent `Erode;` as well. Which line meets the empty number?'],
    'The empty line is skipped, that part was thought about. But behind `Erode;` there is nothing, and `"".parse::<u32>()` is an `Err`. `unwrap` turns every `Err` into a panic. Data from outside needs a `match`, a `?` or `let … else`, like in line 4.'),
  C('c6-tests', ['testing', 'borders'], 'Write Tests That Find Something', 'A test that can\'t fail is worth nothing. These ones have to prove themselves.',
    'Somebody else writes this function. You write the tests:\n\n```\nfn deposit(price: u32, member: bool) -> u32\n```\n\n| Price of the tool | Deposit |\n|---|---|\n| below 1000 | 0 |\n| 1000 to 9999 | a tenth, cut down to whole rupees |\n| 10000 and more | 1500 |\n\nMembers pay half of it, cut down.\n\nWrite functions with `#[test]` and `assert_eq!`. We run them against one correct function and against **seven** wrong ones. The correct one must pass, and each wrong one must be caught.',
    rs`
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cheap_tools_need_no_deposit() {
        assert_eq!(deposit(500, false), 0);
    }

    // Your tests here
}
`, rs`
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn cheap_tools_need_no_deposit() {
        assert_eq!(deposit(0, false), 0);
        assert_eq!(deposit(999, false), 0);
        assert_eq!(deposit(999, true), 0);
    }

    #[test]
    fn a_tenth_is_cut_down() {
        assert_eq!(deposit(1000, false), 100);
        assert_eq!(deposit(1239, false), 123);
        assert_eq!(deposit(9999, false), 999);
    }

    #[test]
    fn expensive_tools_have_a_fixed_deposit() {
        assert_eq!(deposit(10_000, false), 1500);
        assert_eq!(deposit(90_000, false), 1500);
    }

    #[test]
    fn members_pay_half_cut_down() {
        assert_eq!(deposit(1239, true), 61);
        assert_eq!(deposit(10_000, true), 750);
    }
}
`,
    [I('the correct function', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..1000 => 0, 1000..10_000 => price / 10, _ => 1500 }; if member { d / 2 } else { d } }'),
      I('wrong: 1000 is still free', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..=1000 => 0, 1001..10_000 => price / 10, _ => 1500 }; if member { d / 2 } else { d } }', true),
      I('wrong: 999 already pays', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..999 => 0, 999..10_000 => price / 10, _ => 1500 }; if member { d / 2 } else { d } }', true),
      I('wrong: 10000 pays a tenth', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..1000 => 0, 1000..=10_000 => price / 10, _ => 1500 }; if member { d / 2 } else { d } }', true),
      I('wrong: a tenth of everything', 'fn deposit(price: u32, member: bool) -> u32 { let d = if price < 1000 { 0 } else if price == 10_000 { 1500 } else { price / 10 }; if member { d / 2 } else { d } }', true),
      I('wrong: rounds up', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..1000 => 0, 1000..10_000 => price.div_ceil(10), _ => 1500 }; if member { d / 2 } else { d } }', true),
      I('wrong: half of the price for members', 'fn deposit(price: u32, member: bool) -> u32 { let p = if member { price / 2 } else { price }; match p { 0..1000 => 0, 1000..10_000 => p / 10, _ => 1500 } }', true),
      I('wrong: members round up', 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..1000 => 0, 1000..10_000 => price / 10, _ => 1500 }; if member { d.div_ceil(2) } else { d } }', true)],
    ['Test both sides of each border: 999 and 1000, 9999 and 10000.', 'Which price shows whether the tenth is cut or rounded?', 'For the members, take a price whose deposit is an odd number, and one of 10000.'],
    'Bugs live on the borders and in the odd numbers. A test in the middle of a range finds almost nothing. In a real project you break your own code for a moment and look whether a test turns red.', { demo: 'fn deposit(price: u32, member: bool) -> u32 { let d = match price { 0..1000 => 0, 1000..10_000 => price / 10, _ => 1500 }; if member { d / 2 } else { d } }' }),
  C('c6-clock', ['closures', 'generics', 'testable code'], 'A Clock You Can Turn', 'Code that asks for the time itself can\'t be tested. Code that gets the clock from outside can.',
    'A reservation holds a tool for some time. Write `struct Holds<F: Fn() -> u64>` with\n\n- `new(seconds: u64, now: F) -> Self`. `now()` gives the time in seconds.\n- `hold(&mut self, tool: &str, name: &str) -> bool` holds a tool. `false` if somebody **else** holds it now. If the same person holds it already, the time starts again.\n- `owner(&self, tool: &str) -> Option<&str>` is `None` when nobody holds it or the time is over. A hold of 60 seconds from second 100 is over at second 160.\n- `clean_up(&mut self) -> usize` removes everything that is over and says how many that were.',
    rs`
use std::collections::HashMap;

struct Holds<F: Fn() -> u64> {
    seconds: u64,
    now: F,
    // Your code here
}

impl<F: Fn() -> u64> Holds<F> {
    fn new(seconds: u64, now: F) -> Self {
        Holds { seconds, now }
    }
    // hold(...) and owner(...)
}

fn main() {
    let mut holds = Holds::new(60, || 100);
    // println!("{}", holds.hold("saw", "Anu"));
    // println!("{:?}", holds.owner("saw"));
}
`, rs`
use std::collections::HashMap;

struct Holds<F: Fn() -> u64> {
    seconds: u64,
    now: F,
    held: HashMap<String, (String, u64)>,
}

impl<F: Fn() -> u64> Holds<F> {
    fn new(seconds: u64, now: F) -> Self {
        Holds { seconds, now, held: HashMap::new() }
    }

    fn hold(&mut self, tool: &str, name: &str) -> bool {
        if self.owner(tool).is_some_and(|owner| owner != name) {
            return false;
        }
        let end = (self.now)() + self.seconds;
        self.held.insert(tool.to_string(), (name.to_string(), end));
        true
    }

    fn owner(&self, tool: &str) -> Option<&str> {
        let (name, end) = self.held.get(tool)?;
        if (self.now)() < *end { Some(name) } else { None }
    }

    fn clean_up(&mut self) -> usize {
        let before = self.held.len();
        let now = (self.now)();
        self.held.retain(|_, (_, end)| now < *end);
        before - self.held.len()
    }
}

fn main() {
    let mut holds = Holds::new(60, || 100);
    println!("{}", holds.hold("saw", "Anu"));
    println!("{:?}", holds.owner("saw"));
}
`,
    [T('one person', '{ let t = Cell::new(100); let mut h = Holds::new(60, || t.get()); (h.hold("saw", "Anu"), h.owner("saw") == Some("Anu"), h.owner("axe").is_none()) }', '(true, true, true)', { more: 'use std::cell::Cell;' }), T('somebody else', '{ let t = Cell::new(100); let mut h = Holds::new(60, || t.get()); h.hold("saw", "Anu"); let a = h.hold("saw", "Bala"); let b = h.hold("axe", "Bala"); (a, b, h.owner("saw") == Some("Anu")) }', '(false, true, true)'), T('the last second', '{ let t = Cell::new(100); let mut h = Holds::new(60, || t.get()); h.hold("saw", "Anu"); t.set(159); let a = h.owner("saw").is_some(); t.set(160); (a, h.owner("saw").is_some(), h.hold("saw", "Bala")) }', '(true, false, true)'), T('the time starts again', '{ let t = Cell::new(100); let mut h = Holds::new(60, || t.get()); h.hold("saw", "Anu"); t.set(150); h.hold("saw", "Anu"); t.set(200); h.owner("saw").is_some() }', 'true'), T('clean up', '{ let t = Cell::new(0); let mut h = Holds::new(60, || t.get()); h.hold("a", "x"); h.hold("b", "x"); t.set(30); h.hold("c", "x"); t.set(60); (h.clean_up(), h.clean_up(), h.owner("c").is_some()) }', '(2, 0, true)')],
    ['Save the time when it ends, not the time when it started.', 'A closure in a field is called with brackets around it: `(self.now)()`.', 'Let `hold` use `owner`. Then the rule "is it over?" exists only once. `map.retain(|_, (_, end)| …)` keeps what is still valid.'],
    'In the real shop `now` asks the system clock. In the test it reads a `Cell` that you turn by hand, and a minute takes no time at all. The same trick works for chance, the network and the mail.', { difficulty: 'hard' }),

  // ---------- 7 Text, Files, Data ----------
  M('rs-c7-len', ['String', 'UTF-8', 'chars'], 'How Long Is a Name?', 'Whoever cuts a text at the wrong place crashes the program, but only for some people.',
    'What is printed?', rs`
fn main() {
    let name = "மணி";
    println!("{} {}", name.len(), name.chars().count());
}
`,
    ['`9 3`', '`3 3`', '`2 2`', '`9 2`'],
    ['`len()` counts bytes. In UTF-8, a Tamil sign takes 3 of them.', '`chars()` goes through the signs of Unicode. `ணி` is made of two: `ண` and `ி`.'],
    '`len()` counts bytes (9), `chars()` counts signs of Unicode (3), and a person sees two letters. So `&name[0..2]` would cut inside of a sign and panic. For real letters there is the crate `unicode-segmentation`.'),
  C('c7-short', ['chars', 'String', 'collect'], 'A Short Name for the Label', 'Texts of people have spaces, accents and every script of the world in them.',
    'Write `short(text: &str, width: usize) -> String`:\n\n- Spaces at the ends are cut, and several spaces in a row become one.\n- If the text has at most `width` signs (`char`), it stays as it is.\n- Otherwise cut it, so that it has at most `width` signs **with** the `…` at the end. No space before the `…`.\n- A `width` of 0 gives an empty text.',
    rs`
fn short(text: &str, width: usize) -> String {
    // Your code here
    text.to_string()
}

fn main() {
    println!("[{}]", short("  Big   hammer ", 8));
}
`, rs`
fn short(text: &str, width: usize) -> String {
    let clean = text.split_whitespace().collect::<Vec<_>>().join(" ");
    if clean.chars().count() <= width {
        return clean;
    }
    if width == 0 {
        return String::new();
    }
    let cut: String = clean.chars().take(width - 1).collect();
    format!("{}…", cut.trim_end())
}

fn main() {
    println!("[{}]", short("  Big   hammer ", 8));
}
`,
    [T('spaces', 'short("  Big   hammer ", 20)', '"Big hammer"'), T('cut', 'short("Big hammer", 8)', '"Big ham…"'), T('exactly as wide', 'short("hammer", 6)', '"hammer"'), T('no space before the dots', 'short("Big hammer", 5)', '"Big…"'), T('Tamil that fits', 'short("மணி", 3) == "மணி"', 'true'), T('Tamil', 'short("சுத்தியல்", 4)', '"சுத…"'), T('very narrow', '[short("hammer", 1), short("hammer", 0), short("", 0)]', '["…", "", ""]')],
    ['`split_whitespace()` leaves out empty parts. `collect::<Vec<_>>().join(" ")` puts the rest together again.', '`chars().take(n).collect::<String>()` are the first `n` signs.', 'After cutting, a space can stand at the end: `trim_end()`.'],
    'Never cut with `&text[..8]`: those are bytes, and the cut may go right through a sign. Then the program panics, but only for people whose name isn\'t written in English letters.'),
  C('c7-log', ['files', 'parsing', 'Result'], 'The Log of the Day', 'Reading a file with broken lines in it, without falling over, is daily work.',
    'A log has lines like `18:05;SAW;LATE;12` (time; tool; event; minutes). Write `report(path: &str) -> String` that reads the file and returns:\n\n```\nSAW: 2 late, 17 min\nAXE: 1 late, 5 min\nbroken lines: 1\n```\n\n- Only `LATE` counts, other events with four parts are fine and are ignored.\n- Tools with the most minutes first, then by name.\n- A line is broken when it hasn\'t exactly four parts, or a `LATE` has no whole number of 0 or more. Empty lines are ignored.\n- The last line is only there if something was broken. If there is no `LATE` at all, the report starts with `nothing was late`.\n- If the file can\'t be read, return `no log: day.txt` with the path.',
    rs`
use std::fs;

fn report(path: &str) -> String {
    // Your code here
    String::new()
}

fn main() {
    println!("{}", report("day.txt"));
}
`, rs`
use std::collections::HashMap;
use std::fs;

fn report(path: &str) -> String {
    let Ok(text) = fs::read_to_string(path) else {
        return format!("no log: {path}");
    };
    let mut late: HashMap<&str, (u32, u32)> = HashMap::new();
    let mut broken = 0;
    for line in text.lines().filter(|l| !l.trim().is_empty()) {
        let parts: Vec<&str> = line.split(';').collect();
        let [_, tool, event, minutes] = parts[..] else {
            broken += 1;
            continue;
        };
        if event != "LATE" {
            continue;
        }
        let Ok(minutes) = minutes.trim().parse::<u32>() else {
            broken += 1;
            continue;
        };
        let entry = late.entry(tool).or_default();
        entry.0 += 1;
        entry.1 += minutes;
    }
    let mut all: Vec<_> = late.into_iter().collect();
    all.sort_by(|a, b| b.1.1.cmp(&a.1.1).then(a.0.cmp(b.0)));
    let mut lines: Vec<String> = all.iter().map(|(tool, (count, minutes))| format!("{tool}: {count} late, {minutes} min")).collect();
    if lines.is_empty() {
        lines.push("nothing was late".to_string());
    }
    if broken > 0 {
        lines.push(format!("broken lines: {broken}"));
    }
    lines.join("\n")
}

fn main() {
    println!("{}", report("day.txt"));
}
`,
    [T('a normal day', 'log("18:05;SAW;LATE;12\\n18:10;AXE;LATE;5\\n19:00;SAW;LATE;5\\n19:30;SAW;OUT;0\\nrain\\n")', '"SAW: 2 late, 17 min\\nAXE: 1 late, 5 min\\nbroken lines: 1"', { more: 'fn log(text: &str) -> String { std::fs::write("t.txt", text).unwrap(); report("t.txt") }' }), T('the same minutes', 'log(&"BDFHACEG".chars().map(|c| format!("1;{c};LATE;5\\n")).collect::<String>()).chars().filter(|c| "ABCDEFGH".contains(*c)).collect::<String>()', '"ABCDEFGH"'), T('wrong minutes', 'log("1;A;LATE;x\\n1;A;LATE;-5\\n1;A;LATE;\\n1;A;OUT;x")', '"nothing was late\\nbroken lines: 3"'), T('0 minutes and too many parts', 'log("1;A;LATE;0\\n1;A;LATE;5;6\\n1;A;LATE")', '"A: 1 late, 0 min\\nbroken lines: 2"'), T('empty lines and Windows', 'log("1;A;LATE;5\\r\\n\\r\\n  \\n")', '"A: 1 late, 5 min"'), T('an empty file', 'log("")', '"nothing was late"'), T('no file', 'report("gone.txt")', '"no log: gone.txt"')],
    ['`let Ok(text) = fs::read_to_string(path) else { return … };` handles the missing file at once.', '`text.lines()` also knows the line ends of Windows. `let [a, b, c, d] = parts[..] else { … }` opens a list of exactly four.', 'Collect in a `HashMap` from the tool to `(count, minutes)`: `late.entry(tool).or_default()`.'],
    'Every rule of the task has a line of its own in the code, so you can check them one by one. The map holds pieces of `text`, nothing is copied while counting.', { demoFiles: { 'day.txt': '18:05;SAW;LATE;12\n18:10;AXE;LATE;5\n19:00;SAW;LATE;5\nrain\n' } }),
  C('c7-csv', ['parsing', 'state', 'chars'], 'A Comma Inside of Quotes', '`split(\',\')` works until somebody writes `"Saw, large"`.',
    'Write `fields(line: &str) -> Result<Vec<String>, String>`. It cuts one line of a CSV file:\n\n- Fields are separated by `,`. An empty field is an empty text.\n- A field that starts with `"` ends at the next `"`. In between, a `,` is a normal sign, and `""` means one `"`.\n- Behind the closing `"` there must be a `,` or the end of the line. Otherwise: `Err("text after quote")`\n- No closing `"`: `Err("open quote")`\n- A `"` in the middle of a field without quotes is a normal sign.\n\n`1,"Saw, 12"" long",` gives three fields: `1`, `Saw, 12" long` and an empty one.',
    rs`
fn fields(line: &str) -> Result<Vec<String>, String> {
    // Your code here
    Ok(line.split(',').map(str::to_string).collect())
}

fn main() {
    println!("{:?}", fields(r#"1,"Saw, 12"" long","#));
}
`, rs`
fn fields(line: &str) -> Result<Vec<String>, String> {
    let mut all = Vec::new();
    let mut signs = line.chars().peekable();
    loop {
        let mut field = String::new();
        if signs.next_if_eq(&'"').is_some() {
            loop {
                match signs.next() {
                    None => return Err("open quote".to_string()),
                    Some('"') if signs.next_if_eq(&'"').is_none() => break,
                    Some(c) => field.push(c),
                }
            }
            if signs.peek().is_some_and(|c| *c != ',') {
                return Err("text after quote".to_string());
            }
        } else {
            while let Some(c) = signs.next_if(|c| *c != ',') {
                field.push(c);
            }
        }
        all.push(field);
        if signs.next().is_none() {
            return Ok(all);
        }
    }
}

fn main() {
    println!("{:?}", fields(r#"1,"Saw, 12"" long","#));
}
`,
    [T('the example', 'fields(r#"1,"Saw, 12"" long","#)', 'Ok(["1", "Saw, 12\\" long", ""])'), T('without quotes', 'fields("a, b,c")', 'Ok(["a", " b", "c"])'), T('empty fields', '[fields(""), fields(","), fields("\\"\\",x")]', '[Ok([""]), Ok(["", ""]), Ok(["", "x"])]'), T('a quote in the middle', 'fields("12\\" saw,x")', 'Ok(["12\\" saw", "x"])'), T('only a quote in quotes', 'fields(r#""""",x"#)', 'Ok(["\\"", "x"])'), T('it stays open', '[fields("\\"abc"), fields("a,\\"")]', '[Err("open quote"), Err("open quote")]'), T('text behind it', 'fields("\\"a\\"b,c")', 'Err("text after quote")'), T('Tamil', 'fields("\\"கை, மணி\\",மணி")', 'Ok(["கை, மணி", "மணி"])')],
    ['Go through the signs with `line.chars().peekable()`. `peek()` shows the next one without taking it.', 'Write down the two states on paper: inside of quotes, and outside. What does each sign do in each state?', 'Inside, after a `"`: if another `"` comes, it is a normal sign. If not, the field is over. `next_if_eq(&\'"\')` takes the next sign only if it is this one.'],
    'A little machine with two states reads every sign exactly once. Most parsers, also the one of Rust itself, are built like this. In a real project you take the crate `csv`, and now you know what it does.', { difficulty: 'hard' }),
  C('c7-form', ['newtype', 'validation', 'TryFrom'], 'A Booking From Outside', 'Check data at the door, once. Behind the door, the type is the proof.',
    'Write `struct Booking { name: String, email: String, days: u8 }` (with `Debug` and `PartialEq`) and `check(form: &HashMap<&str, &str>) -> Result<Booking, Vec<&\'static str>>`.\n\nThe error is a list of **all** wrong fields, in the order `name`, `email`, `days`.\n\n- `name`: 1 to 40 signs after cutting the spaces at the ends\n- `email`: cut the spaces, small letters. Exactly one `@`, something before it, no spaces inside, and after the `@` a dot that is neither the first nor the last sign there\n- `days`: a whole number from 1 to 30\n\nA missing field is wrong.',
    rs`
use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct Booking {
    name: String,
    email: String,
    days: u8,
}

fn check(form: &HashMap<&str, &str>) -> Result<Booking, Vec<&'static str>> {
    // Your code here
    Err(vec![])
}

fn main() {
    println!("{:?}", check(&HashMap::from([("name", "Anu"), ("email", "Anu@x.in"), ("days", "3")])));
}
`, rs`
use std::collections::HashMap;

#[derive(Debug, PartialEq)]
struct Booking {
    name: String,
    email: String,
    days: u8,
}

fn name(text: &str) -> Option<String> {
    (1..=40).contains(&text.chars().count()).then(|| text.to_string())
}

fn email(text: &str) -> Option<String> {
    let (user, host) = text.split_once('@')?;
    let dot = host.trim_matches('.').contains('.') && !host.starts_with('.') && !host.ends_with('.');
    let good = !user.is_empty() && !host.contains('@') && dot && !text.contains(char::is_whitespace);
    good.then(|| text.to_lowercase())
}

fn days(text: &str) -> Option<u8> {
    text.parse().ok().filter(|d| (1..=30).contains(d))
}

fn check(form: &HashMap<&str, &str>) -> Result<Booking, Vec<&'static str>> {
    let get = |key: &str| form.get(key).map_or("", |v| v.trim());
    let (name, email, days) = (name(get("name")), email(get("email")), days(get("days")));
    let mut wrong = Vec::new();
    if name.is_none() {
        wrong.push("name");
    }
    if email.is_none() {
        wrong.push("email");
    }
    if days.is_none() {
        wrong.push("days");
    }
    match (name, email, days) {
        (Some(name), Some(email), Some(days)) => Ok(Booking { name, email, days }),
        _ => Err(wrong),
    }
}

fn main() {
    println!("{:?}", check(&HashMap::from([("name", "Anu"), ("email", "Anu@x.in"), ("days", "3")])));
}
`,
    [T('a good one', 'form("  Anu ", " Anu@X.in ", "3")', 'Ok(Booking { name: "Anu", email: "anu@x.in", days: 3 })', { more: 'fn form(n: &str, e: &str, d: &str) -> Result<Booking, Vec<&\'static str>> { check(&HashMap::from([("name", n), ("email", e), ("days", d)])) } fn mail(e: &str) -> bool { form("A", e, "1").is_ok() }' }), T('all wrong', 'form(" ", "x", "0")', 'Err(["name", "email", "days"])'), T('nothing at all', 'check(&HashMap::new())', 'Err(["name", "email", "days"])'), T('the days', '["1", "30", "31", "-1", "x", "300"].map(|d| form("A", "a@b.c", d).is_ok())', '[true, true, false, false, false, false]'), T('good addresses', '["a@b.c", "a.b@c.d.in"].map(mail)', '[true, true]'), T('bad addresses', '["a@b", "@b.c", "a@@b.c", "a@b@c.d", "a b@c.d", "a@.c", "a@b.", "a@b .c"].map(mail)', '[false, false, false, false, false, false, false, false]'), T('40 signs, not bytes', '[form(&"ம".repeat(40), "a@b.c", "1").is_ok(), form(&"m".repeat(41), "a@b.c", "1").is_err()]', '[true, true]')],
    ['One small function for each field: it gets the text and gives an `Option`.', 'Check all three first, collect the names, and decide at the end.', '`text.split_once(\'@\')?` cuts at the first `@`. Then look for a second one in the rest.'],
    'After `check`, every function that gets a `Booking` can rely on it. The three small functions can be tested alone. And the visitor sees all mistakes at once, not one after the other.'),

  // ---------- 8 Smart Pointers, Closures, Iterators ----------
  C('c8-tree', ['Box', 'recursion', 'enum'], 'A Box in a Box in a Box', 'Folders, menus, formulas: data that contains itself needs a `Box` or a `Vec`.',
    'Things in the store are\n\n```\nenum Item {\n    Tool { name: String, grams: u32 },\n    Box { label: String, items: Vec<Item> },\n}\n```\n\nThe enum is there. An empty box itself weighs 100 grams. Write\n\n- `grams(item: &Item) -> u32`: the weight with everything in it\n- `find(item: &Item, name: &str) -> Option<Vec<String>>`: the labels of the boxes that you have to open to get to the tool, from the outside to the inside. A tool that lies in no box gives an empty list. Take the first one that you meet when you look from front to back and open each box at once. `None` if it isn\'t there.',
    rs`
enum Item {
    Tool { name: String, grams: u32 },
    Box { label: String, items: Vec<Item> },
}

fn grams(item: &Item) -> u32 {
    // Your code here
    0
}

fn find(item: &Item, name: &str) -> Option<Vec<String>> {
    // Your code here
    None
}

fn main() {
    let saw = Item::Tool { name: "saw".into(), grams: 700 };
    let kit = Item::Box { label: "kit".into(), items: vec![saw] };
    println!("{} {:?}", grams(&kit), find(&kit, "saw"));
}
`, rs`
enum Item {
    Tool { name: String, grams: u32 },
    Box { label: String, items: Vec<Item> },
}

fn grams(item: &Item) -> u32 {
    match item {
        Item::Tool { grams, .. } => *grams,
        Item::Box { items, .. } => 100 + items.iter().map(grams).sum::<u32>(),
    }
}

fn find(item: &Item, name: &str) -> Option<Vec<String>> {
    match item {
        Item::Tool { name: own, .. } => (own == name).then(Vec::new),
        Item::Box { label, items } => {
            let mut way = items.iter().find_map(|i| find(i, name))?;
            way.insert(0, label.clone());
            Some(way)
        }
    }
}

fn main() {
    let saw = Item::Tool { name: "saw".into(), grams: 700 };
    let kit = Item::Box { label: "kit".into(), items: vec![saw] };
    println!("{} {:?}", grams(&kit), find(&kit, "saw"));
}
`,
    [T('one tool', '(grams(&tool("saw", 700)), find(&tool("saw", 700), "saw"), find(&tool("saw", 700), "axe"))', '(700, Some([]), None)', { more: 'fn tool(n: &str, g: u32) -> Item { Item::Tool { name: n.into(), grams: g } } fn case(l: &str, items: Vec<Item>) -> Item { Item::Box { label: l.into(), items } } fn store() -> Item { case("store", vec![tool("axe", 900), case("empty", vec![]), case("kit", vec![tool("nut", 5), case("small", vec![tool("bit", 10), tool("saw", 700)])]), tool("bit", 11)]) }' }), T('the weight of everything', 'grams(&store())', '2026'), T('deep inside', 'find(&store(), "saw")', 'Some(["store", "kit", "small"])'), T('the first one from the front', 'find(&store(), "bit")', 'Some(["store", "kit", "small"])'), T('the name of a box is no tool', 'find(&store(), "kit")', 'None'), T('an empty box', '(grams(&case("a", vec![])), find(&case("a", vec![]), "x"))', '(100, None)')],
    ['Two cases, two answers: a tool knows its weight. A box asks everything in it, and that may be boxes again.', '`items.iter().map(grams).sum::<u32>()` calls the function for each thing.', 'For `find`: ask each thing. The first one that answers `Some(way)` wins, then put your own label in front. `iter().find_map(…)` does the first half.'],
    'The function has the same form as the data: one arm for each variant, and where the data contains itself, the function calls itself. That is all there is to recursion.'),
  M('rs-c8-rc', ['Rc', 'reference counting'], 'How Many Hold the Key?', '`Rc` is ownership for several people. The last one locks the door.',
    'What is printed?', rs`
use std::rc::Rc;

fn main() {
    let key = Rc::new(String::from("store"));
    let anu = Rc::clone(&key);
    {
        let bala = Rc::clone(&key);
        print!("{} ", Rc::strong_count(&bala));
    }
    drop(anu);
    println!("{}", Rc::strong_count(&key));
}
`,
    ['`3 1`', '`1 1`', '`3 2`', '`2 1`'],
    ['`Rc::clone` copies no text. It writes one more person on the list.', 'What happens to `bala` at the closing brace, and to `anu` at `drop`?'],
    'Three hold it inside of the braces. At the end of the block `bala` goes, `drop` takes `anu`, and one is left. When the count gets to 0, the text itself is thrown away.'),
  C('c8-shared', ['Rc', 'RefCell', 'debugging'], 'Fix It: Already Borrowed', '`RefCell` moves the check of the borrows to the running program. Then you have to keep the rule yourself.',
    'Two counters share one till: `Rc<RefCell<Till>>`. `sell` books money and writes a line into the log of the till. `move_all(from, to)` puts all money of one till into another.\n\nThe program panics with `already borrowed`, and it does so even when `from` and `to` are the **same** till, where nothing should change. Repair both.',
    rs`
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
struct Till {
    money: u32,
    log: Vec<String>,
}

fn write(till: &Rc<RefCell<Till>>, text: String) {
    till.borrow_mut().log.push(text);
}

fn sell(till: &Rc<RefCell<Till>>, rupees: u32) {
    let mut open = till.borrow_mut();
    open.money += rupees;
    write(till, format!("+{rupees} = {}", open.money));
}

fn move_all(from: &Rc<RefCell<Till>>, to: &Rc<RefCell<Till>>) {
    let mut a = from.borrow_mut();
    let mut b = to.borrow_mut();
    b.money += a.money;
    a.money = 0;
}

fn main() {
    let till = Rc::new(RefCell::new(Till::default()));
    sell(&till, 50);
    println!("{} {:?}", till.borrow().money, till.borrow().log);
}
`, rs`
use std::cell::RefCell;
use std::rc::Rc;

#[derive(Default)]
struct Till {
    money: u32,
    log: Vec<String>,
}

fn write(till: &Rc<RefCell<Till>>, text: String) {
    till.borrow_mut().log.push(text);
}

fn sell(till: &Rc<RefCell<Till>>, rupees: u32) {
    let money = {
        let mut open = till.borrow_mut();
        open.money += rupees;
        open.money
    };
    write(till, format!("+{rupees} = {money}"));
}

fn move_all(from: &Rc<RefCell<Till>>, to: &Rc<RefCell<Till>>) {
    let money = std::mem::take(&mut from.borrow_mut().money);
    to.borrow_mut().money += money;
}

fn main() {
    let till = Rc::new(RefCell::new(Till::default()));
    sell(&till, 50);
    println!("{} {:?}", till.borrow().money, till.borrow().log);
}
`,
    [T('two sales', '{ let t = till(0); let same = Rc::clone(&t); sell(&t, 50); sell(&same, 30); let t = t.borrow(); (t.money, t.log.clone()) }', '(80, ["+50 = 50", "+30 = 80"])', { more: 'fn till(money: u32) -> Rc<RefCell<Till>> { Rc::new(RefCell::new(Till { money, log: vec![] })) }' }), T('from one to the other', '{ let (a, b) = (till(70), till(5)); move_all(&a, &b); (a.borrow().money, b.borrow().money) }', '(0, 75)'), T('the same till', '{ let a = till(70); move_all(&a, &Rc::clone(&a)); a.borrow().money }', '70'), T('nobody holds it afterwards', '{ let (a, b) = (till(1), till(2)); sell(&a, 1); move_all(&a, &b); (a.try_borrow_mut().is_ok(), b.try_borrow_mut().is_ok()) }', '(true, true)')],
    ['How long does `open` live? Until the end of the function, also while `write` is running.', 'Put the borrow into a block `{ … }`, or finish with it before you call somebody else.', '`std::mem::take(&mut x)` gives you the value and leaves a 0. Then the first till is closed again before you open the second one.'],
    'Hold a `borrow_mut()` as short as possible, and never call foreign code while you hold it. The same rule prevents deadlocks with a `Mutex` in the next chapter.'),
  C('c8-memo', ['closures', 'FnMut', 'generics'], 'Ask Only Once', 'A cache in twelve lines, for every slow question that exists.',
    'Write `struct Memo<F: FnMut(&str) -> u64>` with\n\n- `new(ask: F) -> Self`\n- `get(&mut self, key: &str) -> u64` returns `ask(key)`, but asks only **once** for each key.\n- `forget(&mut self, key: &str) -> bool` throws one answer away, so that the next `get` asks again. `false` if there was none.',
    rs`
use std::collections::HashMap;

struct Memo<F: FnMut(&str) -> u64> {
    ask: F,
    // Your code here
}

impl<F: FnMut(&str) -> u64> Memo<F> {
    fn new(ask: F) -> Self {
        Memo { ask }
    }
    fn get(&mut self, key: &str) -> u64 {
        (self.ask)(key)
    }
}

fn main() {
    let mut memo = Memo::new(|key| { println!("asking for {key}"); key.len() as u64 });
    println!("{} {}", memo.get("saw"), memo.get("saw"));
}
`, rs`
use std::collections::HashMap;

struct Memo<F: FnMut(&str) -> u64> {
    ask: F,
    known: HashMap<String, u64>,
}

impl<F: FnMut(&str) -> u64> Memo<F> {
    fn new(ask: F) -> Self {
        Memo { ask, known: HashMap::new() }
    }
    fn get(&mut self, key: &str) -> u64 {
        if let Some(value) = self.known.get(key) {
            return *value;
        }
        let value = (self.ask)(key);
        self.known.insert(key.to_string(), value);
        value
    }
    fn forget(&mut self, key: &str) -> bool {
        self.known.remove(key).is_some()
    }
}

fn main() {
    let mut memo = Memo::new(|key| { println!("asking for {key}"); key.len() as u64 });
    println!("{} {}", memo.get("saw"), memo.get("saw"));
}
`,
    [T('only once for each key', '{ let mut asked = vec![]; let mut m = Memo::new(|k| { asked.push(k.to_string()); k.len() as u64 }); let r = [m.get("saw"), m.get("ladder"), m.get("saw"), m.get("saw")]; drop(m); (r, asked) }', '([3, 6, 3, 3], ["saw", "ladder"])'), T('forget', '{ let mut n = 0; let mut m = Memo::new(|_| { n += 1; n }); let a = m.get("x"); let f = m.forget("x"); (a, f, m.get("x"), m.get("x"), m.forget("y")) }', '(1, true, 2, 2, false)'), T('0 is an answer too', '{ let mut n = 0; let mut m = Memo::new(|_| { n += 1; 0 }); m.get("x"); m.get("x"); drop(m); n }', '1')],
    ['Keep the answers in a `HashMap<String, u64>`.', 'Look first. If there is an answer, return it right there.', 'The closure may change its own variables (`FnMut`), so calling it needs `&mut self`: `(self.ask)(key)`.'],
    'The type `F` is a hole for any closure, and the compiler builds an own fast version for each one. The question "is it there?" is asked of the map, not of the value: a 0 is a perfectly good answer.'),
  C('c8-iter', ['Iterator', 'associated types'], 'An Iterator of Your Own', 'Write one method, and you get seventy others for free.',
    'Tools need a check every few days, but never on the closed day. Write `struct Checks` with `Checks::new(first: u32, every: u32, closed: u32) -> Checks` and make it an `Iterator` over `u32` (days, counted from 0).\n\n- The first check is on day `first`, then one every `every` days (`every` is at least 1).\n- `closed` is a day of the week: 0 to 6, and a day `d` is closed when `d % 7 == closed`. Then the check moves to the **next** day. The rhythm stays: the one after it is still counted from the planned day.\n- If two checks land on the same day, it comes only **once**.\n- It never ends.',
    rs`
struct Checks {
    // Your code here
}

impl Checks {
    fn new(first: u32, every: u32, closed: u32) -> Checks {
        Checks {}
    }
}

impl Iterator for Checks {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        todo!()
    }
}

fn main() {
    println!("{:?}", Checks::new(0, 3, 6).take(5).collect::<Vec<_>>());
}
`, rs`
struct Checks {
    planned: u32,
    every: u32,
    closed: u32,
    last: Option<u32>,
}

impl Checks {
    fn new(first: u32, every: u32, closed: u32) -> Checks {
        Checks { planned: first, every, closed, last: None }
    }
}

impl Iterator for Checks {
    type Item = u32;

    fn next(&mut self) -> Option<u32> {
        loop {
            let day = if self.planned % 7 == self.closed { self.planned + 1 } else { self.planned };
            self.planned += self.every;
            if self.last != Some(day) {
                self.last = Some(day);
                return Some(day);
            }
        }
    }
}

fn main() {
    println!("{:?}", Checks::new(0, 3, 6).take(5).collect::<Vec<_>>());
}
`,
    [T('every third day', 'Checks::new(0, 3, 6).take(6).collect::<Vec<_>>()', '[0, 3, 7, 9, 12, 15]'), T('the first day is closed', 'Checks::new(6, 10, 6).take(3).collect::<Vec<_>>()', '[7, 16, 26]'), T('each day, one is closed', 'Checks::new(0, 1, 2).take(8).collect::<Vec<_>>()', '[0, 1, 3, 4, 5, 6, 7, 8]'), T('always the closed day', 'Checks::new(5, 7, 5).take(3).collect::<Vec<_>>()', '[6, 13, 20]'), T('the free methods', 'Checks::new(1, 2, 0).take_while(|d| *d < 20).filter(|d| d % 2 == 0).sum::<u32>()', '8')],
    ['The struct must remember what comes next: the **planned** day, not the moved one.', '`impl Iterator for Checks` needs `type Item = u32;` and `fn next(&mut self) -> Option<u32>`.', 'For the double days: remember the last day that you gave out, and go on in a `loop` if it is the same.'],
    'An iterator is a small machine that remembers where it is. `take`, `filter`, `sum` and all others come from the trait. Because nothing is calculated before somebody asks, it may go on for ever.')
];
