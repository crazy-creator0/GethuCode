/** Rust track, chapters 9 to 12. */
import { rs, M, S, C, T, O } from './kit.js';

export const RUST_SERVER = [
  // ---------- 9 Many Things at Once ----------
  M('rs-c9-send', ['threads', 'Send', 'Rc', 'Arc'], 'The Key That Can\'t Leave the Room', 'In other languages this bug costs you a week. Here it costs you one minute.',
    'What happens with this program?', rs`
use std::rc::Rc;
use std::thread;

fn main() {
    let list = Rc::new(vec!["saw", "axe"]);
    let copy = Rc::clone(&list);
    let helper = thread::spawn(move || println!("{}", copy.len()));
    helper.join().unwrap();
    println!("{}", list.len());
}
`,
    ['It does not compile: an `Rc` can\'t be sent to another thread', 'It prints `2` two times', 'It prints `2`, then it panics', 'Sometimes it works and sometimes it doesn\'t'],
    ['`Rc` counts its owners with a normal number. What happens when two threads count at the same moment?', 'There is a second type with a safe counter.'],
    'The counter of `Rc` isn\'t safe for several threads, so the type isn\'t `Send`, and the compiler stops you. Take `Arc` (atomic reference counting). In C++ or Java, a wrong counter or an unsafe list would compile, and fail once in a thousand runs.'),
  C('c9-sum', ['threads', 'scope', 'chunks'], 'Count the Store With Four Hands', 'Cut the work, let everybody do a part, put the results together: the oldest pattern there is.',
    'Write `weigh(grams: &[u32], hands: usize) -> (u64, u32)`: the sum of all weights and the largest one (0 for an empty list).\n\n- Cut the list into at most `hands` parts that are as equal as possible, and let a thread of its own calculate each part (`std::thread::scope`).\n- Each thread **returns** its result. No `Mutex` is needed.\n- `hands` can be 0 (then 1 is meant) or larger than the list.',
    rs`
use std::thread;

fn weigh(grams: &[u32], hands: usize) -> (u64, u32) {
    // Your code here
    (0, 0)
}

fn main() {
    println!("{:?}", weigh(&[700, 300, 900, 100], 2));
}
`, rs`
use std::thread;

fn weigh(grams: &[u32], hands: usize) -> (u64, u32) {
    let size = grams.len().div_ceil(hands.max(1)).max(1);
    thread::scope(|s| {
        let helpers: Vec<_> = grams
            .chunks(size)
            .map(|part| s.spawn(move || (part.iter().map(|g| u64::from(*g)).sum::<u64>(), part.iter().copied().max().unwrap_or(0))))
            .collect();
        let mut total = (0, 0);
        for helper in helpers {
            let (sum, most) = helper.join().unwrap();
            total = (total.0 + sum, total.1.max(most));
        }
        total
    })
}

fn main() {
    println!("{:?}", weigh(&[700, 300, 900, 100], 2));
}
`,
    [T('two hands', 'weigh(&[700, 300, 900, 100], 2)', '(2000, 900)'), T('it doesn\'t divide evenly', 'weigh(&[1, 2, 3, 4, 5, 6, 7], 3)', '(28, 7)'), T('more hands than things', 'weigh(&[5, 6], 100)', '(11, 6)'), T('no hands', 'weigh(&[5, 6], 0)', '(11, 6)'), T('nothing', '[weigh(&[], 4), weigh(&[], 0)]', '[(0, 0), (0, 0)]'), T('more than a u32 can hold', 'weigh(&[u32::MAX, u32::MAX, 1], 2)', '(8589934591, 4294967295)'), T('a million things', 'weigh(&vec![3; 1_000_000], 4)', '(3000000, 3)')],
    ['`grams.chunks(size)` cuts the list into parts. `size` is the length divided by the hands, rounded up: `a.div_ceil(b)`. A `size` of 0 panics.', 'In `thread::scope(|s| …)` the threads may borrow `grams`, because the scope waits for all of them.', 'First start **all** (`collect` the handles into a `Vec`), then `join` them. Otherwise each one waits for the one before.'],
    'Nobody shares anything that changes, so nothing can go wrong. `scope` promises that all threads have ended before the list can go, and that is why a simple borrow is enough.'),
  S('rs-c9-dead', ['Mutex', 'deadlock'], 'Both Wait for Ever', 'Rust protects you from data races, not from two people who wait for each other.',
    'Two threads call this function, one with `(saw, axe)`, one with `(axe, saw)`. Now and then the program stands still, without an error. Which line is each of them stuck in?', rs`
fn swap_places(a: &Mutex<Tool>, b: &Mutex<Tool>) {
    let mut first = a.lock().unwrap();
    check(&first);
    let mut second = b.lock().unwrap();
    std::mem::swap(&mut first.place, &mut second.place);
}
`, 3, ['Both threads have got their first lock. What does each one want now?', 'Who would have to let go, and when does that happen?'],
    'The first thread holds the saw and wants the axe, the second holds the axe and wants the saw. Nobody lets go. The way out: everybody takes the locks in the **same order**, for example the one with the smaller number first. Or one lock for the whole shelf.'),
  C('c9-ledger', ['Arc', 'Mutex', 'lock'], 'One Ledger for All Counters', 'Shared data needs a lock, and the rule must be checked **inside** of the lock.',
    'Several counters rent out the same tools at the same time. Write `struct Ledger` that can be used from many threads (`Arc<Ledger>`), so all methods take `&self`:\n\n- `Ledger::new(stock: &[(&str, u32)]) -> Ledger`\n- `rent(&self, tool: &str, who: &str) -> bool` takes one tool if there is one. `false` if there is none, the tool is unknown, or `who` has one of this kind already.\n- `give_back(&self, tool: &str, who: &str) -> bool` is `false` if `who` hasn\'t got one.\n- `free(&self, tool: &str) -> u32` (0 for an unknown tool)\n\nCheck and change belong together: two threads must never get the last one both.',
    rs`
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex};
use std::thread;

struct Ledger {
    // Your code here
}

impl Ledger {
    fn new(stock: &[(&str, u32)]) -> Ledger {
        Ledger {}
    }
    fn rent(&self, tool: &str, who: &str) -> bool {
        todo!()
    }
}

fn main() {
    let ledger = Arc::new(Ledger::new(&[("saw", 1)]));
    let helpers: Vec<_> = ["Anu", "Bala"].map(|who| {
        let ledger = Arc::clone(&ledger);
        thread::spawn(move || ledger.rent("saw", who))
    }).into();
    println!("{}", helpers.into_iter().filter(|_| true).map(|h| h.join().unwrap()).filter(|ok| *ok).count());
}
`, rs`
use std::collections::{HashMap, HashSet};
use std::sync::{Arc, Mutex};
use std::thread;

#[derive(Default)]
struct Books {
    free: HashMap<String, u32>,
    out: HashSet<(String, String)>,
}

struct Ledger {
    books: Mutex<Books>,
}

impl Ledger {
    fn new(stock: &[(&str, u32)]) -> Ledger {
        let free = stock.iter().map(|(tool, n)| (tool.to_string(), *n)).collect();
        Ledger { books: Mutex::new(Books { free, out: HashSet::new() }) }
    }

    fn rent(&self, tool: &str, who: &str) -> bool {
        let mut books = self.books.lock().unwrap();
        let loan = (tool.to_string(), who.to_string());
        if books.out.contains(&loan) {
            return false;
        }
        match books.free.get_mut(tool) {
            Some(n) if *n > 0 => *n -= 1,
            _ => return false,
        }
        books.out.insert(loan)
    }

    fn give_back(&self, tool: &str, who: &str) -> bool {
        let mut books = self.books.lock().unwrap();
        if !books.out.remove(&(tool.to_string(), who.to_string())) {
            return false;
        }
        *books.free.entry(tool.to_string()).or_insert(0) += 1;
        true
    }

    fn free(&self, tool: &str) -> u32 {
        self.books.lock().unwrap().free.get(tool).copied().unwrap_or(0)
    }
}

fn main() {
    let ledger = Arc::new(Ledger::new(&[("saw", 1)]));
    let helpers: Vec<_> = ["Anu", "Bala"].map(|who| {
        let ledger = Arc::clone(&ledger);
        thread::spawn(move || ledger.rent("saw", who))
    }).into();
    println!("{}", helpers.into_iter().map(|h| h.join().unwrap()).filter(|ok| *ok).count());
}
`,
    [T('the last one', '{ let l = Ledger::new(&[("saw", 1)]); (l.rent("saw", "Anu"), l.rent("saw", "Bala"), l.free("saw")) }', '(true, false, 0)'), T('not two for one person', '{ let l = Ledger::new(&[("saw", 5), ("axe", 1)]); (l.rent("saw", "Anu"), l.rent("saw", "Anu"), l.rent("axe", "Anu"), l.free("saw")) }', '(true, false, true, 4)'), T('and back', '{ let l = Ledger::new(&[("saw", 1)]); l.rent("saw", "Anu"); (l.give_back("saw", "Bala"), l.give_back("saw", "Anu"), l.give_back("saw", "Anu"), l.free("saw"), l.rent("saw", "Anu")) }', '(false, true, false, 1, true)'), T('unknown', '{ let l = Ledger::new(&[]); (l.rent("boat", "Anu"), l.give_back("boat", "Anu"), l.free("boat")) }', '(false, false, 0)'), T('many threads', '{ let l = std::sync::Arc::new(Ledger::new(&[("saw", 7)])); let h: Vec<_> = (0..50).map(|i| { let l = l.clone(); std::thread::spawn(move || l.rent("saw", &format!("guest {i}"))) }).collect(); let n = h.into_iter().filter(|_| true).map(|h| h.join().unwrap()).filter(|x| *x).count(); (n, l.free("saw")) }', '(7, 0)')],
    ['All data that belong together go into **one** struct behind **one** `Mutex`.', 'Take the lock once at the start of the method and keep it to the end. Two locks for check and change leave a gap.', '`match books.free.get_mut(tool) { Some(n) if *n > 0 => *n -= 1, _ => return false }` checks and changes in one go.'],
    'With a `Mutex` inside, `&self` is enough, and `Arc<Ledger>` can go to every thread. The guard from `lock()` opens the lock by itself when it goes away, also at an early `return`.'),
  C('c9-jobs', ['mpsc', 'threads', 'order'], 'The Repairs Come Back', 'A channel moves work and results between threads, without any shared data.',
    'Write `repair_all(jobs: Vec<String>, workers: usize, repair: fn(&str) -> Result<u32, String>) -> (u32, Vec<String>)`.\n\n- `workers` threads (at least 1) take jobs from one shared queue until it is empty. A slow job must not hold up the others, so don\'t divide the list beforehand.\n- Each result goes through an `mpsc` channel to the calling thread.\n- The result: the sum of all prices, and the errors as `name: error`, in the order of `jobs`.',
    rs`
use std::collections::VecDeque;
use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn repair_all(jobs: Vec<String>, workers: usize, repair: fn(&str) -> Result<u32, String>) -> (u32, Vec<String>) {
    // Your code here
    (0, Vec::new())
}

fn main() {
    let jobs = ["saw", "axe", "drill"].map(String::from).to_vec();
    println!("{:?}", repair_all(jobs, 2, |name| if name == "axe" { Err("no wood".into()) } else { Ok(50) }));
}
`, rs`
use std::collections::VecDeque;
use std::sync::{mpsc, Arc, Mutex};
use std::thread;

fn repair_all(jobs: Vec<String>, workers: usize, repair: fn(&str) -> Result<u32, String>) -> (u32, Vec<String>) {
    let queue: VecDeque<(usize, String)> = jobs.into_iter().enumerate().collect();
    let queue = Arc::new(Mutex::new(queue));
    let (send, receive) = mpsc::channel();
    for _ in 0..workers.max(1) {
        let queue = Arc::clone(&queue);
        let send = send.clone();
        thread::spawn(move || loop {
            let next = queue.lock().unwrap().pop_front();
            let Some((place, name)) = next else { break };
            let result = repair(&name);
            send.send((place, name, result)).unwrap();
        });
    }
    drop(send);

    let mut sum = 0;
    let mut errors = Vec::new();
    for (place, name, result) in receive {
        match result {
            Ok(price) => sum += price,
            Err(e) => errors.push((place, format!("{name}: {e}"))),
        }
    }
    errors.sort();
    (sum, errors.into_iter().map(|(_, text)| text).collect())
}

fn main() {
    let jobs = ["saw", "axe", "drill"].map(String::from).to_vec();
    println!("{:?}", repair_all(jobs, 2, |name| if name == "axe" { Err("no wood".into()) } else { Ok(50) }));
}
`,
    [T('three jobs', 'repair_all(jobs("saw axe drill"), 2, work)', '(8, ["axe: no wood"])', { more: 'fn jobs(t: &str) -> Vec<String> { t.split_whitespace().map(String::from).collect() } fn work(n: &str) -> Result<u32, String> { std::thread::sleep(std::time::Duration::from_millis(if n.len() == 5 { 20 } else { 1 })); if n.starts_with("a") { Err("no wood".into()) } else { Ok(n.len() as u32) } }' }), T('errors in the order of the jobs', 'repair_all(jobs("alarm b ant ash c"), 3, work)', '(2, ["alarm: no wood", "ant: no wood", "ash: no wood"])'), T('one worker, no worker', '[repair_all(jobs("a bb ccc"), 1, work), repair_all(jobs("bb"), 0, work)]', '[(5, ["a: no wood"]), (2, [])]'), T('more workers than jobs', 'repair_all(jobs("bb ccc"), 20, work)', '(5, [])'), T('nothing to do', 'repair_all(vec![], 3, work)', '(0, [])')],
    ['Put the jobs with their place into an `Arc<Mutex<VecDeque<(usize, String)>>>`. Each worker loops: take one out, repair it, send the result.', 'The lock must be open again **before** the repair starts. `let next = queue.lock().unwrap().pop_front();` in a line of its own does that.', 'The `for` loop over the receiver ends only when **all** senders are gone. So `drop(send)` the first one after starting the workers.'],
    'A queue for the work, a channel for the results: that is how most servers and build tools are made inside. The two classic mistakes are holding the lock during the work (then only one works), and forgetting the last sender (then the loop waits for ever).', { difficulty: 'hard' }),

  // ---------- 10 Finding Bugs ----------
  M('rs-c10-read', ['panics', 'reading errors'], 'Read the Crash', 'The answer is nearly always on the screen. Most people don\'t read it.',
    'A program ends with this text:\n\n```\nthread \'main\' panicked at main.rs:4:23:\nindex out of bounds: the len is 3 but the index is 3\n```\n\nWhich line 4 fits?', '',
    ['`let last = tools[tools.len()];`', '`let last = tools[tools.len() - 1];`', '`let last = tools.last().unwrap();`', '`let last = &tools[3..];`'],
    ['The list has three elements. What are the numbers of their places?', 'A slice like `[3..]` of a list with three elements is empty, and allowed.'],
    'Three elements have the places 0, 1 and 2. `tools[tools.len()]` is always one too far. `tools.last()` gives an `Option` and needs no number.'),
  C('c10-board', ['sorting', 'cmp', 'debugging'], 'Fix It: The Shelf in the Wrong Order', 'A wrong order rule doesn\'t crash. It only looks right in the small example.',
    '`order` must give the labels by kind, then by number (`SAW-2` before `SAW-10`). Labels without a number (`SAW-new`) come after the others of the same kind, by the alphabet. Labels without a `-` come at the very end, by the alphabet.\n\nThere are **two** bugs. First make an example that shows each one, then repair it.',
    rs`
fn key(label: &str) -> (&str, u32, &str) {
    let (kind, number) = label.split_once('-').unwrap_or((label, ""));
    (kind, number.parse().unwrap_or(0), number)
}

fn order(labels: &[&str]) -> Vec<String> {
    let mut all: Vec<String> = labels.iter().map(|l| l.to_string()).collect();
    all.sort_by(|a, b| key(a).cmp(&key(b)));
    all
}

fn main() {
    println!("{:?}", order(&["SAW-10", "SAW-2", "AXE-7"]));
}
`, rs`
fn key(label: &str) -> (bool, &str, u32, &str) {
    match label.split_once('-') {
        Some((kind, number)) => (false, kind, number.parse().unwrap_or(u32::MAX), number),
        None => (true, label, 0, ""),
    }
}

fn order(labels: &[&str]) -> Vec<String> {
    let mut all: Vec<String> = labels.iter().map(|l| l.to_string()).collect();
    all.sort_by(|a, b| key(a).cmp(&key(b)));
    all
}

fn main() {
    println!("{:?}", order(&["SAW-10", "SAW-2", "AXE-7"]));
}
`,
    [T('2 before 10', 'order(&["SAW-10", "SAW-2", "AXE-7"])', '["AXE-7", "SAW-2", "SAW-10"]'), T('without a number', 'order(&["SAW-new", "SAW-3", "SAW-big", "TAP-1"])', '["SAW-3", "SAW-big", "SAW-new", "TAP-1"]'), T('without a kind', 'order(&["BOX", "SAW-1", "AIR"])', '["SAW-1", "AIR", "BOX"]'), T('all together', 'order(&["OLD", "B-x", "B-0", "A-12", "A-3", "NEW"])', '["A-3", "A-12", "B-0", "B-x", "NEW", "OLD"]')],
    ['What does `key("SAW-new")` give? Where does it land with that?', 'Tuples are compared from left to right. What must be asked **first**?', '`false` is smaller than `true`. So a `bool` in front separates two groups.'],
    'With a key made of a tuple, the whole order stands in one line, and you can print the key of a single label to see why it lands there. `unwrap_or(0)` had quietly turned "no number" into "the smallest number".'),
  C('c10-remove', ['Vec', 'retain', 'debugging'], 'Fix It: Every Second One Survives', 'Changing a list while you walk over it goes wrong in every language.',
    '`clean` must take all broken tools (`wear` of 100 or more) out of the list and return their names. All others stay in the same order.\n\nThe code panics for some lists, and for others it leaves something behind. Find an example for both, then repair it.',
    rs`
#[derive(Debug)]
struct Tool {
    name: String,
    wear: u32,
}

fn clean(tools: &mut Vec<Tool>) -> Vec<String> {
    let mut gone = Vec::new();
    for i in 0..tools.len() {
        if tools[i].wear > 100 {
            gone.push(tools.swap_remove(i).name);
        }
    }
    gone
}

fn main() {
    let mut tools = vec![Tool { name: "saw".into(), wear: 120 }, Tool { name: "axe".into(), wear: 5 }];
    tools.push(Tool { name: "bit".into(), wear: 7 });
    println!("{:?}", tools);
}
`, rs`
#[derive(Debug)]
struct Tool {
    name: String,
    wear: u32,
}

fn clean(tools: &mut Vec<Tool>) -> Vec<String> {
    let mut gone = Vec::new();
    let mut i = 0;
    while i < tools.len() {
        if tools[i].wear >= 100 {
            gone.push(tools.remove(i).name);
        } else {
            i += 1;
        }
    }
    gone
}

fn main() {
    let mut tools = vec![Tool { name: "saw".into(), wear: 120 }, Tool { name: "axe".into(), wear: 5 }];
    println!("{:?} {:?}", clean(&mut tools), tools);
}
`,
    [T('the first one', 'test(&[("saw", 120), ("axe", 5)])', '(["saw"], ["axe"])', { more: 'fn test(all: &[(&str, u32)]) -> (Vec<String>, Vec<String>) { let mut t: Vec<Tool> = all.iter().map(|(n, w)| Tool { name: n.to_string(), wear: *w }).collect(); let gone = clean(&mut t); (gone, t.into_iter().map(|t| t.name).collect()) }' }), T('two in a row', 'test(&[("a", 1), ("b", 100), ("c", 200), ("d", 2)])', '(["b", "c"], ["a", "d"])'), T('the last one', 'test(&[("a", 1), ("b", 150)])', '(["b"], ["a"])'), T('all', 'test(&[("a", 100), ("b", 150), ("c", 101)])', '(["a", "b", "c"], [])'), T('the order stays', 'test(&[("a", 999), ("b", 1), ("c", 99), ("d", 3), ("e", 4)])', '(["a"], ["b", "c", "d", "e"])'), T('nothing', 'test(&[])', '([], [])')],
    ['`0..tools.len()` is calculated **once**, at the start. The list gets shorter.', 'What does `swap_remove` put into the hole? Is the order still right?', 'There is a third bug: read the task again and look at the border.'],
    'After `remove(i)`, the next tool stands at place `i`, so `i` must not go on. New Rust versions have `tools.extract_if(.., |t| t.wear >= 100)`, which does all of this. If you don\'t need the names, `retain` is the shortest way.'),
  C('c10-till', ['debugging', 'state'], 'Fix It: The Till Is Never Right', 'Several bugs at once hide each other. Only patience with small examples helps.',
    'A till for the counter. It has **four** bugs:\n\n- `take(&mut self, rupees: i64, what: &str) -> bool` books money. Amounts below 1 return `false`, and nothing is changed.\n- `total(&self)` is the sum of all bookings.\n- `count(&self, what: &str)` says how often this was booked, big or small letters don\'t matter.\n- `average(&self) -> f64` is the average booking, 0 without bookings.\n- `undo(&mut self) -> Option<i64>` takes the last booking back and returns its amount, or `None`.\n\nFind them all.',
    rs`
#[derive(Default)]
struct Till {
    bookings: Vec<(i64, String)>,
    total: i64,
}

impl Till {
    fn take(&mut self, rupees: i64, what: &str) -> bool {
        self.total += rupees;
        if rupees < 1 {
            return false;
        }
        self.bookings.push((rupees, what.to_string()));
        true
    }

    fn total(&self) -> i64 {
        self.total
    }

    fn count(&self, what: &str) -> usize {
        self.bookings.iter().filter(|(_, w)| *w == what.to_lowercase()).count()
    }

    fn average(&self) -> f64 {
        (self.total / self.bookings.len().max(1) as i64) as f64
    }

    fn undo(&mut self) -> Option<i64> {
        let (rupees, _) = self.bookings.pop()?;
        Some(rupees)
    }
}

fn main() {
    let mut till = Till::default();
    till.take(100, "Saw");
    println!("{} {}", till.total(), till.count("saw"));
}
`, rs`
#[derive(Default)]
struct Till {
    bookings: Vec<(i64, String)>,
}

impl Till {
    fn take(&mut self, rupees: i64, what: &str) -> bool {
        if rupees < 1 {
            return false;
        }
        self.bookings.push((rupees, what.to_string()));
        true
    }

    fn total(&self) -> i64 {
        self.bookings.iter().map(|(rupees, _)| rupees).sum()
    }

    fn count(&self, what: &str) -> usize {
        self.bookings.iter().filter(|(_, w)| w.to_lowercase() == what.to_lowercase()).count()
    }

    fn average(&self) -> f64 {
        self.total() as f64 / self.bookings.len().max(1) as f64
    }

    fn undo(&mut self) -> Option<i64> {
        let (rupees, _) = self.bookings.pop()?;
        Some(rupees)
    }
}

fn main() {
    let mut till = Till::default();
    till.take(100, "Saw");
    println!("{} {}", till.total(), till.count("saw"));
}
`,
    [T('two bookings', '{ let t = till(&[(100, "saw"), (50, "axe")]); (t.total(), t.average(), t.count("saw")) }', '(150, 75.0, 1)', { more: 'fn till(all: &[(i64, &str)]) -> Till { let mut t = Till::default(); for (r, w) in all { t.take(*r, w); } t }' }), T('wrong amounts change nothing', '{ let mut t = till(&[(100, "saw")]); (t.take(-5, "x"), t.take(0, "x"), t.total(), t.average(), t.count("x")) }', '(false, false, 100, 100.0, 0)'), T('big and small letters', '{ let t = till(&[(1, "Saw"), (1, "saw"), (1, "SAW"), (1, "axe")]); [t.count("saw"), t.count("SaW"), t.count("sa")] }', '[3, 3, 0]'), T('an average with a comma', 'till(&[(100, "a"), (95, "b")]).average()', '97.5'), T('undo', '{ let mut t = till(&[(100, "a"), (95, "b")]); (t.undo(), t.total(), t.average(), t.undo(), t.undo(), t.total()) }', '(Some(95), 100, 100.0, Some(100), None, 0)'), T('an empty till', '{ let t = till(&[]); (t.total(), t.average(), t.count("a")) }', '(0, 0.0, 0)')],
    ['Test each sentence of the description alone, with the smallest example you can think of.', 'Follow a booking of 0 or -5 rupees through `take`. When is it refused, and what has already happened?', '`(195 / 2) as f64`: which part is calculated first?', '`total` and `bookings` say the same thing twice. Which method forgets one of them?'],
    'Two of the four bugs came from one decision: the sum was stored next to the list, so both had to be changed together, always. Without the field, those bugs aren\'t repaired, they are impossible.'),

  // ---------- 11 A Server ----------
  M('rs-c11-codes', ['HTTP', 'status codes'], 'Which Number Fits?', 'The status code tells other programs what to do next. A wrong one sends them the wrong way.',
    'Two people click "Rent" for the last saw at the same moment. For the second one, everything in the request is right, but the saw is gone. What is the best answer?', '',
    ['`409 Conflict`', '`400 Bad Request`', '`404 Not Found`', '`500 Internal Server Error`'],
    ['Is something wrong with the request itself?', 'Did the server break?'],
    '`409` says: the request is fine, but it doesn\'t fit the state of now. The app can then show "just rented to somebody else" and load the list again. `400` would tell the client that it sent rubbish, and `500` wakes up a colleague at night for nothing.'),
  C('c11-parse', ['HTTP', 'parsing', 'Result'], 'Read a Request', 'Under every web framework, somebody reads these lines. Today it is you.',
    'Write `parse(raw: &str) -> Result<Request, u16>`. The struct is there. The lines end with `\\r\\n`:\n\n```\nPOST /tools?sort=name HTTP/1.1\nHost: shop\nContent-Length: 5\n\nhello\n```\n\n- `method`, `path` (without `?…`), `query` (the text behind the `?`, or empty)\n- `headers`: the names in **small letters**, the values without spaces at the ends\n- `body`: everything after the first empty line\n\nErrors:\n\n- no empty line at all, or the first line hasn\'t exactly three parts, or the path doesn\'t start with `/`: `Err(400)`\n- a version that isn\'t `HTTP/1.1`: `Err(505)`\n- a header without `:` or with an empty name: `Err(400)`\n- a `content-length` that isn\'t exactly the number of **bytes** in the body: `Err(400)`. Without this header, the body must be empty.',
    rs`
use std::collections::HashMap;

#[derive(Debug)]
struct Request<'a> {
    method: &'a str,
    path: &'a str,
    query: &'a str,
    headers: HashMap<String, &'a str>,
    body: &'a str,
}

fn parse(raw: &str) -> Result<Request<'_>, u16> {
    // Your code here
    Err(400)
}

fn main() {
    println!("{:?}", parse("GET /tools?sort=name HTTP/1.1\r\nHost: shop\r\n\r\n"));
}
`, rs`
use std::collections::HashMap;

#[derive(Debug)]
struct Request<'a> {
    method: &'a str,
    path: &'a str,
    query: &'a str,
    headers: HashMap<String, &'a str>,
    body: &'a str,
}

fn parse(raw: &str) -> Result<Request<'_>, u16> {
    let (head, body) = raw.split_once("\r\n\r\n").ok_or(400u16)?;
    let mut lines = head.split("\r\n");
    let first: Vec<&str> = lines.next().unwrap_or("").split(' ').collect();
    let [method, target, version] = first[..] else { return Err(400) };
    if !target.starts_with('/') || method.is_empty() {
        return Err(400);
    }
    if version != "HTTP/1.1" {
        return Err(505);
    }
    let (path, query) = target.split_once('?').unwrap_or((target, ""));
    let mut headers = HashMap::new();
    for line in lines {
        let (name, value) = line.split_once(':').ok_or(400u16)?;
        if name.trim().is_empty() {
            return Err(400);
        }
        headers.insert(name.trim().to_lowercase(), value.trim());
    }
    let length: usize = match headers.get("content-length") {
        Some(text) => text.parse().map_err(|_| 400u16)?,
        None => 0,
    };
    if length != body.len() {
        return Err(400);
    }
    Ok(Request { method, path, query, headers, body })
}

fn main() {
    println!("{:?}", parse("GET /tools?sort=name HTTP/1.1\r\nHost: shop\r\n\r\n"));
}
`,
    [T('a GET', '{ let r = parse("GET /tools?sort=name HTTP/1.1\\r\\nHost: shop\\r\\n\\r\\n").unwrap(); (r.method, r.path, r.query, r.headers["host"], r.body) }', '("GET", "/tools", "sort=name", "shop", "")'), T('a POST with a body', '{ let r = parse("POST /t HTTP/1.1\\r\\nContent-LENGTH:  11 \\r\\nX:a:b\\r\\n\\r\\nhello\\r\\n\\r\\nyo").unwrap(); (r.query, r.headers["x"], r.body) }', '("", "a:b", "hello\\r\\n\\r\\nyo")'), T('no headers', 'parse("GET / HTTP/1.1\\r\\n\\r\\n").map(|r| r.headers.len()).map_err(|e| e)', 'Ok(0)'), T('a broken first line', '["GET / HTTP/1.1", "GET /\\r\\n\\r\\n", "GET  / HTTP/1.1\\r\\n\\r\\n", "GET tools HTTP/1.1\\r\\n\\r\\n", "\\r\\n\\r\\n"].map(code)', '[400, 400, 400, 400, 400]', { more: 'fn code(raw: &str) -> u16 { match parse(raw) { Ok(_) => 200, Err(e) => e } }' }), T('an old version', 'code("GET / HTTP/1.0\\r\\n\\r\\n")', '505'), T('broken headers', '["GET / HTTP/1.1\\r\\nHost\\r\\n\\r\\n", "GET / HTTP/1.1\\r\\n: x\\r\\n\\r\\n"].map(code)', '[400, 400]'), T('the length of the body', '["\\r\\n\\r\\nabc", "\\r\\nContent-Length: 4\\r\\n\\r\\nabc", "\\r\\nContent-Length: 2\\r\\n\\r\\nabc", "\\r\\nContent-Length: x\\r\\n\\r\\nabc", "\\r\\nContent-Length: 3\\r\\n\\r\\nabc", "\\r\\nContent-Length: 3\\r\\n\\r\\nக"].map(|s| code(&format!("PUT / HTTP/1.1{s}")))', '[400, 400, 400, 400, 200, 200]')],
    ['`raw.split_once("\\r\\n\\r\\n")` separates head and body at the first empty line.', '`x.ok_or(400u16)?` turns an `Option` into your error and leaves at once.', '`let [method, target, version] = first[..] else { return Err(400) };` opens a list of exactly three.', '`body.len()` counts bytes, and that is what HTTP wants.'],
    'Everything in the request points into `raw`, only the names of the headers are new texts. A parser that says no early protects all code behind it: attackers love requests whose length lies.', { difficulty: 'hard' }),
  C('c11-router', ['closures', 'dyn Fn', 'routing'], 'Your Own Little Router', 'Every web framework has this table inside. After this it is no secret any more.',
    'Write `struct Router` with\n\n- `Router::new()`\n- `on(&mut self, method: &str, pattern: &str, handler: impl Fn(&HashMap<String, String>) -> String + \'static)`\n- `handle(&self, method: &str, path: &str) -> (u16, String)`\n\nIn a pattern like `/tools/:id/loans/:day`, a part with `:` fits any text, and the handler gets the map with `id` and `day`.\n\n- The routes are tried in the order in which they were added. The answer is `(200, text of the handler)`.\n- If the path fits a route, but only with another method: `405` with an empty text. If nothing fits: `404` with an empty text.\n- A `/` at the end of the path doesn\'t matter: `/tools/` is `/tools`. The part for a `:` can\'t be empty.',
    rs`
use std::collections::HashMap;

struct Router {
    // Your code here
}

impl Router {
    fn new() -> Router {
        Router {}
    }
}

fn main() {
    let router = Router::new();
}
`, rs`
use std::collections::HashMap;

type Params = HashMap<String, String>;

struct Route {
    method: String,
    pattern: Vec<String>,
    handler: Box<dyn Fn(&Params) -> String>,
}

struct Router {
    routes: Vec<Route>,
}

fn parts(path: &str) -> Vec<String> {
    path.strip_suffix('/').unwrap_or(path).split('/').map(str::to_string).collect()
}

fn fits(pattern: &[String], path: &[String]) -> Option<Params> {
    if pattern.len() != path.len() {
        return None;
    }
    let mut params = Params::new();
    for (wanted, part) in pattern.iter().zip(path) {
        match wanted.strip_prefix(':') {
            Some(name) if !part.is_empty() => {
                params.insert(name.to_string(), part.clone());
            }
            None if wanted == part => {}
            _ => return None,
        }
    }
    Some(params)
}

impl Router {
    fn new() -> Router {
        Router { routes: Vec::new() }
    }

    fn on(&mut self, method: &str, pattern: &str, handler: impl Fn(&HashMap<String, String>) -> String + 'static) {
        self.routes.push(Route { method: method.to_string(), pattern: parts(pattern), handler: Box::new(handler) });
    }

    fn handle(&self, method: &str, path: &str) -> (u16, String) {
        let path = parts(path);
        let mut status = 404;
        for route in &self.routes {
            let Some(params) = fits(&route.pattern, &path) else { continue };
            if route.method == method {
                return (200, (route.handler)(&params));
            }
            status = 405;
        }
        (status, String::new())
    }
}

fn main() {
    let mut router = Router::new();
    router.on("GET", "/tools/:id", |p| format!("tool {}", p["id"]));
    println!("{:?}", router.handle("GET", "/tools/7"));
}
`,
    [T('simple routes', '{ let r = shop(); [r.handle("GET", "/"), r.handle("GET", "/tools"), r.handle("GET", "/tools/")] }', '[(200, "home"), (200, "list"), (200, "list")]', { more: 'fn shop() -> Router { let mut r = Router::new(); r.on("GET", "/", |_| "home".into()); r.on("GET", "/tools", |_| "list".into()); r.on("GET", "/tools/new", |_| "form".into()); r.on("GET", "/tools/:id", |p| format!("tool {}", p["id"])); r.on("DELETE", "/tools/:id", |p| format!("gone {}", p["id"])); r.on("GET", "/tools/:id/loans/:day", |p| format!("{} on {}", p["id"], p["day"])); r }' }), T('parts of the path', '{ let r = shop(); [r.handle("GET", "/tools/7"), r.handle("GET", "/tools/7/loans/2"), r.handle("DELETE", "/tools/x")] }', '[(200, "tool 7"), (200, "7 on 2"), (200, "gone x")]'), T('the first one wins', 'shop().handle("GET", "/tools/new")', '(200, "form")'), T('404', '{ let r = shop(); ["/boats", "/tools/7/loans", "/tools//loans/2", "/tools/7/loans/2/x", "tools"].map(|p| r.handle("GET", p).0) }', '[404, 404, 404, 404, 404]'), T('405', '{ let r = shop(); [r.handle("PUT", "/tools/7"), r.handle("DELETE", "/tools"), r.handle("DELETE", "/tools/new")] }', '[(405, ""), (405, ""), (200, "gone new")]'), T('a handler with its own data', '{ let n = std::cell::Cell::new(0); let mut r = Router::new(); r.on("GET", "/n", move |_| { n.set(n.get() + 1); n.get().to_string() }); r.handle("GET", "/n"); r.handle("GET", "/n") }', '(200, "2")')],
    ['Each closure has a type of its own. To keep many in one list, put them into a `Box<dyn Fn(&HashMap<String, String>) -> String>`.', 'Split pattern and path at `/` and compare them part by part with `zip`. First compare the lengths.', 'Remember that a route fitted with the wrong method, but go on searching: a later one may fit completely.'],
    '`impl Fn` in the parameter takes any closure, `Box<dyn Fn>` stores it. The `\'static` says: the closure may not borrow something that dies before the router. With `move` it takes its data along.', { difficulty: 'hard' }),
  C('c11-api', ['web API', 'state', 'status codes'], 'The Tool API', 'This is the daily work of a backend developer, in one task. No hints this time.',
    'Write `struct Api` with `Api::new()` and `handle(&mut self, method: &str, path: &str, body: &str) -> (u16, String)`. A body is a form: `name=Saw&price=20`.\n\n| Request | Answer |\n|---|---|\n| `POST /tools` with `name=Saw&price=20` | 201 and the new tool |\n| `GET /tools` | 200 and all tools, by number, one in each line |\n| `GET /tools/1` | 200 and the tool |\n| `PUT /tools/1` with `price=25` | 200 and the changed tool |\n| `DELETE /tools/1` | 204 and an empty text |\n\n- A tool is shown as `1 Saw 20`. Numbers start at 1 and are never used again.\n- In the body, `+` means a space. The order of the fields doesn\'t matter. Unknown fields are ignored.\n- `name` is cut at the ends and must not be empty, `price` is a whole number from 1 to 9999. Wrong or missing: 422 and the names of the wrong fields: `name`, `price` or `name price`. In a `PUT` each field may be missing, but not both (`name price`), and nothing changes if one of them is wrong.\n- An unknown tool or path: 404 and `not found`. A known path with another method: 405 and `not allowed`',
    rs`
struct Api {
    // Your code here
}

impl Api {
    fn new() -> Api {
        Api {}
    }
    fn handle(&mut self, method: &str, path: &str, body: &str) -> (u16, String) {
        (404, "not found".to_string())
    }
}

fn main() {
    let mut api = Api::new();
    println!("{:?}", api.handle("POST", "/tools", "name=Saw&price=20"));
}
`, rs`
use std::collections::BTreeMap;

struct Tool {
    name: String,
    price: u32,
}

struct Api {
    tools: BTreeMap<u32, Tool>,
    last: u32,
}

type Answer = (u16, String);

/** Each field: None when it is missing, Some(None) when it is wrong. */
struct Form {
    name: Option<Option<String>>,
    price: Option<Option<u32>>,
}

fn read(body: &str) -> Form {
    let mut form = Form { name: None, price: None };
    for (key, value) in body.split('&').filter_map(|p| p.split_once('=')) {
        let value = value.replace('+', " ").trim().to_string();
        match key {
            "name" => form.name = Some((!value.is_empty()).then_some(value)),
            "price" => form.price = Some(value.parse().ok().filter(|p| (1..=9999).contains(p))),
            _ => {}
        }
    }
    form
}

fn show(id: u32, tool: &Tool) -> String {
    format!("{id} {} {}", tool.name, tool.price)
}

fn wrong(name: bool, price: bool) -> Answer {
    let fields: Vec<&str> = [("name", name), ("price", price)].iter().filter(|f| f.1).map(|f| f.0).collect();
    (422, fields.join(" "))
}

impl Api {
    fn new() -> Api {
        Api { tools: BTreeMap::new(), last: 0 }
    }

    fn handle(&mut self, method: &str, path: &str, body: &str) -> Answer {
        let missing = (404, "not found".to_string());
        if path == "/tools" {
            return match method {
                "GET" => (200, self.tools.iter().map(|(id, t)| show(*id, t)).collect::<Vec<_>>().join("\n")),
                "POST" => self.add(read(body)),
                _ => (405, "not allowed".to_string()),
            };
        }
        let Some(id) = path.strip_prefix("/tools/").and_then(|id| id.parse::<u32>().ok()) else { return missing };
        let Some(tool) = self.tools.get_mut(&id) else { return missing };
        match method {
            "GET" => (200, show(id, tool)),
            "PUT" => change(id, tool, read(body)),
            "DELETE" => {
                self.tools.remove(&id);
                (204, String::new())
            }
            _ => (405, "not allowed".to_string()),
        }
    }

    fn add(&mut self, form: Form) -> Answer {
        match (form.name.flatten(), form.price.flatten()) {
            (Some(name), Some(price)) => {
                self.last += 1;
                let tool = Tool { name, price };
                let text = show(self.last, &tool);
                self.tools.insert(self.last, tool);
                (201, text)
            }
            (name, price) => wrong(name.is_none(), price.is_none()),
        }
    }
}

fn change(id: u32, tool: &mut Tool, form: Form) -> Answer {
    if form.name.is_none() && form.price.is_none() {
        return wrong(true, true);
    }
    if form.name == Some(None) || form.price == Some(None) {
        return wrong(form.name == Some(None), form.price == Some(None));
    }
    if let Some(Some(name)) = form.name {
        tool.name = name;
    }
    if let Some(Some(price)) = form.price {
        tool.price = price;
    }
    (200, show(id, tool))
}

fn main() {
    let mut api = Api::new();
    println!("{:?}", api.handle("POST", "/tools", "name=Saw&price=20"));
}
`,
    [T('add and read', '{ let mut a = Api::new(); [a.handle("POST", "/tools", "name=Saw&price=20"), a.handle("POST", "/tools", "x=1&price=5&name=+Long+axe+"), a.handle("GET", "/tools", ""), a.handle("GET", "/tools/2", "")] }', '[(201, "1 Saw 20"), (201, "2 Long axe 5"), (200, "1 Saw 20\\n2 Long axe 5"), (200, "2 Long axe 5")]'), T('an empty shop', 'Api::new().handle("GET", "/tools", "")', '(200, "")'), T('wrong fields', '{ let mut a = Api::new(); ["", "name=+&price=5", "name=A&price=0", "name=A&price=10000", "name=A&price=x", "price=5", "name=A"].map(|b| a.handle("POST", "/tools", b)).map(|(c, t)| if c == 422 { t } else { c.to_string() }) }', '["name price", "name", "price", "price", "price", "name", "price"]'), T('change one field', '{ let mut a = saw(); [a.handle("PUT", "/tools/1", "price=25"), a.handle("PUT", "/tools/1", "name=Big+saw"), a.handle("GET", "/tools/1", "")] }', '[(200, "1 Saw 25"), (200, "1 Big saw 25"), (200, "1 Big saw 25")]', { more: 'fn saw() -> Api { let mut a = Api::new(); a.handle("POST", "/tools", "name=Saw&price=20"); a }' }), T('a wrong change changes nothing', '{ let mut a = saw(); [a.handle("PUT", "/tools/1", "name=Axe&price=0"), a.handle("PUT", "/tools/1", "name=&price=9"), a.handle("PUT", "/tools/1", ""), a.handle("GET", "/tools/1", "")] }', '[(422, "price"), (422, "name"), (422, "name price"), (200, "1 Saw 20")]'), T('numbers are never used again', '{ let mut a = saw(); [a.handle("DELETE", "/tools/1", ""), a.handle("DELETE", "/tools/1", ""), a.handle("POST", "/tools", "name=Axe&price=9")] }', '[(204, ""), (404, "not found"), (201, "2 Axe 9")]'), T('404 and 405', '{ let mut a = saw(); [("GET", "/"), ("GET", "/tools/9"), ("GET", "/tools/x"), ("PUT", "/tools/9"), ("DELETE", "/tools"), ("POST", "/tools/1")].map(|(m, p)| a.handle(m, p, "price=5")).map(|x| x.0) }', '[404, 404, 404, 404, 405, 405]')],
    [], 'Reading the form is separate from the rules, and the rules from the storage. For a field there are three cases: missing, wrong, good. `Option<Option<T>>` says exactly that. Everything is checked before the first change, so a half changed tool can\'t exist.', { difficulty: 'hard', assessment: true }),
  C('c11-limit', ['rate limit', 'VecDeque', 'HashMap'], 'Not a Thousand Times a Second', 'Without a limit, one guest with a script can use up the server for all others.',
    'Write `struct Limiter` with `Limiter::new(most: usize, seconds: u64)` and `allow(&mut self, guest: &str, time: u64) -> bool`.\n\n- In **any** `seconds` seconds, each guest may do at most `most` things. With `Limiter::new(3, 10)` and requests at 0, 1 and 2, the next one is allowed at 10, because the one at 0 is then 10 seconds old.\n- A refused request doesn\'t count.\n- `forget(&mut self, time: u64)` removes everything that isn\'t needed any more at this time, and `guests(&self) -> usize` is the number of guests that are still remembered.\n\nThe times never go backwards.',
    rs`
struct Limiter {
    // Your code here
}

impl Limiter {
    fn new(most: usize, seconds: u64) -> Limiter {
        Limiter {}
    }
    fn allow(&mut self, who: &str, now: u64) -> bool {
        todo!()
    }
}

fn main() {
    let mut limiter = Limiter::new(3, 10);
    println!("{:?}", [0, 1, 2, 3, 10].map(|t| limiter.allow("Anu", t)));
}
`, rs`
use std::collections::{HashMap, VecDeque};

struct Limiter {
    most: usize,
    seconds: u64,
    times: HashMap<String, VecDeque<u64>>,
}

impl Limiter {
    fn new(most: usize, seconds: u64) -> Limiter {
        Limiter { most, seconds, times: HashMap::new() }
    }

    fn allow(&mut self, guest: &str, time: u64) -> bool {
        let times = self.times.entry(guest.to_string()).or_default();
        while times.front().is_some_and(|t| t + self.seconds <= time) {
            times.pop_front();
        }
        if times.len() >= self.most {
            return false;
        }
        times.push_back(time);
        true
    }

    fn forget(&mut self, time: u64) {
        let seconds = self.seconds;
        self.times.retain(|_, times| times.back().is_some_and(|t| t + seconds > time));
    }

    fn guests(&self) -> usize {
        self.times.len()
    }
}

fn main() {
    let mut limiter = Limiter::new(3, 10);
    println!("{:?}", [0, 1, 2, 3, 10].map(|t| limiter.allow("Anu", t)));
}
`,
    [T('three in ten seconds', '{ let mut l = Limiter::new(3, 10); [0, 1, 2, 3, 9, 10].map(|t| l.allow("a", t)) }', '[true, true, true, false, false, true]'), T('any ten seconds, not each block of ten', '{ let mut l = Limiter::new(2, 10); [8, 9, 11, 17, 18, 19, 20].map(|t| l.allow("a", t)) }', '[true, true, false, false, true, true, false]'), T('a refused one doesn\'t count', '{ let mut l = Limiter::new(1, 5); [0, 4, 5, 9, 10].map(|t| l.allow("a", t)) }', '[true, false, true, false, true]'), T('everybody has an own limit', '{ let mut l = Limiter::new(1, 5); [l.allow("a", 0), l.allow("b", 0), l.allow("a", 1)] }', '[true, true, false]'), T('forget', '{ let mut l = Limiter::new(2, 10); l.allow("a", 0); l.allow("b", 5); l.allow("a", 6); l.allow("c", 0); l.forget(10); let n = l.guests(); l.forget(15); let m = l.guests(); l.forget(16); (n, m, l.guests()) }', '(2, 1, 0)'), T('forgetting changes no answer', '{ let mut l = Limiter::new(2, 10); l.allow("a", 0); l.allow("a", 5); l.forget(9); let x = l.allow("a", 9); l.forget(10); (x, l.allow("a", 10), l.allow("a", 11)) }', '(false, true, false)'), T('nothing is allowed', 'Limiter::new(0, 5).allow("a", 3)', 'false')],
    ['Keep the times of the allowed requests for each guest, the oldest in front.', 'Before you count, take out what is too old. `t + seconds <= time` never goes below zero, `time - seconds` would.', 'Without `forget`, the map grows for ever. A guest can go when the **newest** time is too old.'],
    'This is called a sliding window, and it needs memory for each request. Large systems count less exactly with two numbers. And what grows with every visitor needs a broom, otherwise the server stands still after a week.'),

  // ---------- 12 Build It Alone ----------
  C('c12-report', ['command line', 'exit code', 'from scratch'], 'Project: The Report of the Week', 'A complete tool: arguments, input, checks, a table, exit codes. Nothing is given.',
    'The program reads loans from the input, one in each line: `tool;days;rupees` (rupees for one day). It prints a table:\n\n```\nhammer      17   2550\nlong saw     9    900\nTOTAL       26   3450\n```\n\n- One line for each tool: the name, the days, the money. The most money first, then by name.\n- The first column is as wide as the longest name (or `TOTAL`), then a space, then the days in 5 places, a space, and the money in 6 places, both filled with spaces on the left.\n- With the arguments `--top 1` only the first line is shown. `TOTAL` always counts **all** tools.\n- Empty lines are ignored. A line that hasn\'t three parts, or whose numbers aren\'t whole numbers of 0 or more: print `line 3: bad data` (the number counts all lines, from 1) and end with the exit code 1. Then no table is printed.\n- `--top` without a whole number of 1 or more, or any other argument: `usage: report [--top N]` and the exit code 2, before anything is read.\n\nThe messages go to the normal output, so that you see them here.',
    rs`
fn main() {
    // Your program
}
`, rs`
use std::collections::HashMap;
use std::io;
use std::process::ExitCode;

type Rows = Vec<(String, u64, u64)>;

fn read_top(args: &[String]) -> Option<usize> {
    match args {
        [] => Some(usize::MAX),
        [flag, n] if flag == "--top" => n.parse().ok().filter(|n| *n > 0),
        _ => None,
    }
}

fn read_line(line: &str) -> Option<(&str, u64, u64)> {
    let parts: Vec<&str> = line.split(';').map(str::trim).collect();
    let [tool, days, rupees] = parts[..] else { return None };
    Some((tool, days.parse().ok()?, rupees.parse().ok()?))
}

fn read_rows(text: &str) -> Result<Rows, usize> {
    let mut sums: HashMap<&str, (u64, u64)> = HashMap::new();
    for (i, line) in text.lines().enumerate() {
        if line.trim().is_empty() {
            continue;
        }
        let (tool, days, rupees) = read_line(line).ok_or(i + 1)?;
        let sum = sums.entry(tool).or_default();
        sum.0 += days;
        sum.1 += days * rupees;
    }
    let mut rows: Rows = sums.into_iter().map(|(t, (d, r))| (t.to_string(), d, r)).collect();
    rows.sort_by(|a, b| b.2.cmp(&a.2).then_with(|| a.0.cmp(&b.0)));
    Ok(rows)
}

fn main() -> ExitCode {
    let args: Vec<String> = std::env::args().skip(1).collect();
    let Some(top) = read_top(&args) else {
        println!("usage: report [--top N]");
        return ExitCode::from(2);
    };
    let text = io::read_to_string(io::stdin()).unwrap_or_default();
    let mut rows = match read_rows(&text) {
        Ok(rows) => rows,
        Err(line) => {
            println!("line {line}: bad data");
            return ExitCode::from(1);
        }
    };
    let width = rows.iter().map(|r| r.0.chars().count()).max().unwrap_or(0).max(5);
    let total = ("TOTAL".to_string(), rows.iter().map(|r| r.1).sum(), rows.iter().map(|r| r.2).sum());
    rows.truncate(top);
    rows.push(total);
    for (tool, days, rupees) in rows {
        println!("{tool:<width$} {days:>5} {rupees:>6}");
    }
    ExitCode::SUCCESS
}
`,
    [O('a normal week', 'hammer;10;150\nlong saw;9;100\nhammer;7;150\n', 'hammer      17   2550\nlong saw     9    900\nTOTAL       26   3450'), O('only the best one', 'a;1;5\nb;2;5\n', 'b         2     10\nTOTAL     3     15', { args: ['--top', '1'] }), O('the same money', 'b;1;5\na;5;1\n\n', 'a         5      5\nb         1      5\nTOTAL     6     10'), O('seven tools with the same money', 'g;1;5\nb;1;5\ne;1;5\na;1;5\nf;1;5\nc;1;5\nd;1;5\n', 'a         1      5\nb         1      5\nc         1      5\nd         1      5\ne         1      5\nf         1      5\ng         1      5\nTOTAL     7     35'), O('a broken line', 'a;1;5\n\nb;x;5\n', 'line 3: bad data', { code: 1 }), O('less than zero, too many parts', 'a;1;-5\n', 'line 1: bad data', { code: 1 }), O('two parts', 'a;1\n', 'line 1: bad data', { code: 1 }), O('no input', '', 'TOTAL     0      0'), O('wrong arguments', 'a;1;5\n', 'usage: report [--top N]', { args: ['--top'], code: 2 }), O('top 0', 'x\n', 'usage: report [--top N]', { args: ['--top', '0'], code: 2 }), O('another argument', '', 'usage: report [--top N]', { args: ['--all'], code: 2 }), O('Tamil', 'சுத்தியல்;1;5\n', 'சுத்தியல்     1      5\nTOTAL         1      5')],
    ['Make a plan first: read the arguments, read the lines, calculate, print. One function for each step.', '`std::env::args().skip(1)` are the arguments. `fn main() -> ExitCode` can end with `ExitCode::from(1)`.', '`io::read_to_string(io::stdin())` reads everything at once. `lines().enumerate()` counts the lines, the empty ones too.', 'The width can be a variable: `{name:<width$}` fills up on the right, `{n:>5}` on the left.'],
    'Each function answers one question and can be tested alone. `main` only connects them and decides about the exit code. Other programs read that number, so 0 must mean "all is well", and nothing else.', { difficulty: 'hard', demoInput: 'hammer;10;150\nlong saw;9;100\nhammer;7;150\n' }),
  C('c12-calc', ['parsing', 'enum', 'recursion', 'from scratch'], 'Project: The Calculator at the Counter', 'After this one you know how a programming language works inside.',
    'Write `calc(text: &str) -> Result<i64, String>`. It calculates a formula like `2 * (3 + 4) - -5`.\n\n- Whole numbers, `+`, `-`, `*`, `/` (cuts towards zero) and brackets. Spaces don\'t matter, but `1 2` isn\'t a number.\n- `*` and `/` come before `+` and `-`, equal ones go from left to right.\n- A `-` in front of a number or a bracket turns the sign, also several: `--5` is 5. `-` in front binds tighter than `*`.\n\nErrors, always the first one from the left:\n\n- Something that doesn\'t belong there: `Err("unexpected x")` with the sign\n- The text ends too early (`2 +`, `(1`, or an empty text): `Err("unexpected end")`\n- Division by zero: `Err("division by zero")`. It is found when the right side of the `/` is calculated.\n- A number or a result that doesn\'t fit into an `i64`: `Err("too large")`',
    rs`
fn calc(text: &str) -> Result<i64, String> {
    // Your code here
    Err("unexpected end".to_string())
}

fn main() {
    println!("{:?}", calc("2 * (3 + 4) - -5"));
}
`, rs`
use std::iter::Peekable;
use std::str::Chars;

struct Parser<'a> {
    signs: Peekable<Chars<'a>>,
}

type Answer = Result<i64, String>;

fn large() -> String {
    "too large".to_string()
}

impl Parser<'_> {
    fn peek(&mut self) -> Option<char> {
        while self.signs.next_if(|c| c.is_whitespace()).is_some() {}
        self.signs.peek().copied()
    }

    fn eat(&mut self, wanted: &str) -> Option<char> {
        let c = self.peek().filter(|c| wanted.contains(*c))?;
        self.signs.next();
        Some(c)
    }

    fn unexpected<T>(&mut self) -> Result<T, String> {
        Err(self.peek().map_or("unexpected end".to_string(), |c| format!("unexpected {c}")))
    }

    fn sum(&mut self) -> Answer {
        let mut left = self.product()?;
        while let Some(op) = self.eat("+-") {
            let right = self.product()?;
            left = if op == '+' { left.checked_add(right) } else { left.checked_sub(right) }.ok_or_else(large)?;
        }
        Ok(left)
    }

    fn product(&mut self) -> Answer {
        let mut left = self.single()?;
        while let Some(op) = self.eat("*/") {
            let right = self.single()?;
            if op == '/' && right == 0 {
                return Err("division by zero".to_string());
            }
            left = if op == '*' { left.checked_mul(right) } else { left.checked_div(right) }.ok_or_else(large)?;
        }
        Ok(left)
    }

    fn single(&mut self) -> Answer {
        if self.eat("-").is_some() {
            return self.single()?.checked_neg().ok_or_else(large);
        }
        if self.eat("(").is_some() {
            let value = self.sum()?;
            return if self.eat(")").is_some() { Ok(value) } else { self.unexpected() };
        }
        self.number()
    }

    fn number(&mut self) -> Answer {
        if !self.peek().is_some_and(|c| c.is_ascii_digit()) {
            return self.unexpected();
        }
        let mut digits = String::new();
        while let Some(c) = self.signs.next_if(|c| c.is_ascii_digit()) {
            digits.push(c);
        }
        digits.parse().map_err(|_| large())
    }
}

fn calc(text: &str) -> Result<i64, String> {
    let mut parser = Parser { signs: text.chars().peekable() };
    let value = parser.sum()?;
    if parser.peek().is_some() { parser.unexpected() } else { Ok(value) }
}

fn main() {
    println!("{:?}", calc("2 * (3 + 4) - -5"));
}
`,
    [T('the example', 'calc("2 * (3 + 4) - -5")', 'Ok(19)'), T('what comes first', '["2+3*4", "2*3+4", "20/2*5", "10-3-2", "100/7/2"].map(ok)', '[14, 10, 50, 5, 7]', { more: 'fn ok(t: &str) -> i64 { calc(t).unwrap_or(-999) } fn no(t: &str) -> String { calc(t).unwrap_err() }' }), T('signs', '["--5", "-(2+3)", "2--3", "-7/2", "2*-3", "- - -1"].map(ok)', '[5, -5, 5, -3, -6, -1]'), T('brackets', '["((7))", "(1+2)*(3+4)", "2*(3+(4-1)*2)"].map(ok)', '[7, 21, 18]'), T('the text ends', '["", "2+", "(1", "-", "2*(3+4"].map(no)', '["unexpected end", "unexpected end", "unexpected end", "unexpected end", "unexpected end"]'), T('wrong signs', '["1 2", "a", "2+*3", "(1))", "()", "3 $ 4", "+1"].map(no)', '["unexpected 2", "unexpected a", "unexpected *", "unexpected )", "unexpected )", "unexpected $", "unexpected +"]'), T('division by zero', '[no("1/0"), no("5/(3-3) a")]', '["division by zero", "division by zero"]'), T('too large', '[no("9223372036854775807 + 1"), no("9999999999 * 9999999999"), no("99999999999999999999"), calc("9223372036854775807").unwrap().to_string()]', '["too large", "too large", "too large", "9223372036854775807"]')],
    ['Write one function for each level: `sum` for `+` and `-`, `product` for `*` and `/`, `single` for a sign, a bracket or a number. Each one calls the next.', 'For a bracket, `single` calls `sum` again. That is the whole trick.', 'Keep the text as `text.chars().peekable()` in a struct. A little `eat("+-")` that takes the next sign only if it fits makes everything short.', '`checked_add` and its friends give `None` when the result doesn\'t fit.'],
    'This is called recursive descent, and many real compilers read their language like this. The grammar is in the calls: a sum is made of products, a product of single parts, and a single part can be a whole sum in brackets.', { difficulty: 'hard' }),
  C('c12-shop', ['state', 'time', 'from scratch'], 'Project: The Lending Shop', 'Rules that touch each other, time, and money. This is what real software is made of.',
    'Write `struct Shop` with `Shop::new(per_day: u32, late_per_day: u32)`. Days are whole numbers and never go backwards. Tools have the names that you add.\n\n- `add(&mut self, tool: &str) -> bool` is `false` if the name exists already.\n- `rent(&mut self, tool: &str, who: &str, day: u32, days: u32) -> Result<(), RentError>`. In this order: `RentError::Unknown` (no such tool), `RentError::Out { until: u32 }` with the day when it should be back, `RentError::Late(String)` if this person has another tool that is late on `day` (the name of the tool that is late the longest, for equal ones the first by the alphabet), `RentError::Waiting(String)` if somebody **else** is first in the waiting list (that name). If the person who rents was in the waiting list, they leave it.\n- `wait(&mut self, tool: &str, who: &str) -> usize` puts somebody at the end of the waiting list of a tool and returns the place, from 1. Who is in it already keeps the place. 0 for an unknown tool.\n- `give_back(&mut self, tool: &str, day: u32) -> Option<u32>` returns the price: `per_day` for each rented day (also if it comes back early), and `late_per_day` more for each day too late. `None` if it isn\'t out.\n\nRented on day 5 for 3 days: due on day 8. On day 8 it is in time, on day 9 one day late.',
    rs`
// Your program

fn main() {
}
`, rs`
use std::collections::{BTreeMap, VecDeque};

#[derive(Debug, PartialEq)]
enum RentError {
    Unknown,
    Out { until: u32 },
    Late(String),
    Waiting(String),
}

struct Loan {
    who: String,
    days: u32,
    due: u32,
}

#[derive(Default)]
struct Tool {
    loan: Option<Loan>,
    waiting: VecDeque<String>,
}

struct Shop {
    per_day: u32,
    late_per_day: u32,
    tools: BTreeMap<String, Tool>,
}

impl Shop {
    fn new(per_day: u32, late_per_day: u32) -> Shop {
        Shop { per_day, late_per_day, tools: BTreeMap::new() }
    }

    fn add(&mut self, tool: &str) -> bool {
        if self.tools.contains_key(tool) {
            return false;
        }
        self.tools.insert(tool.to_string(), Tool::default());
        true
    }

    /** The tool that this person should have brought back first. The map is sorted by name, and min_by_key takes the first of equal ones. */
    fn late(&self, who: &str, day: u32) -> Option<&str> {
        self.tools
            .iter()
            .filter_map(|(name, tool)| tool.loan.as_ref().map(|loan| (name, loan)))
            .filter(|(_, loan)| loan.who == who && loan.due < day)
            .min_by_key(|(_, loan)| loan.due)
            .map(|(name, _)| name.as_str())
    }

    fn rent(&mut self, tool: &str, who: &str, day: u32, days: u32) -> Result<(), RentError> {
        let late = self.late(who, day).map(str::to_string);
        let tool = self.tools.get_mut(tool).ok_or(RentError::Unknown)?;
        if let Some(loan) = &tool.loan {
            return Err(RentError::Out { until: loan.due });
        }
        if let Some(name) = late {
            return Err(RentError::Late(name));
        }
        if let Some(first) = tool.waiting.front().filter(|first| *first != who) {
            return Err(RentError::Waiting(first.clone()));
        }
        tool.waiting.retain(|name| name != who);
        tool.loan = Some(Loan { who: who.to_string(), days, due: day + days });
        Ok(())
    }

    fn wait(&mut self, tool: &str, who: &str) -> usize {
        let Some(tool) = self.tools.get_mut(tool) else { return 0 };
        if let Some(place) = tool.waiting.iter().position(|name| name == who) {
            return place + 1;
        }
        tool.waiting.push_back(who.to_string());
        tool.waiting.len()
    }

    fn give_back(&mut self, tool: &str, day: u32) -> Option<u32> {
        let loan = self.tools.get_mut(tool)?.loan.take()?;
        Some(loan.days * self.per_day + day.saturating_sub(loan.due) * self.late_per_day)
    }
}

fn main() {
    let mut shop = Shop::new(20, 5);
    shop.add("saw");
    println!("{:?}", shop.rent("saw", "Anu", 5, 3));
    println!("{:?}", shop.rent("saw", "Bala", 6, 1));
    println!("{:?}", shop.give_back("saw", 10));
}
`,
    [T('rent and give back', '{ let mut s = shop(); (s.rent("saw", "Anu", 5, 3), s.give_back("saw", 8), s.give_back("saw", 8)) }', '(Ok(()), Some(60), None)', { more: 'fn shop() -> Shop { let mut s = Shop::new(20, 5); for t in ["saw", "axe", "drill", "bit"] { s.add(t); } s }' }), T('early and late', '{ let mut s = shop(); s.rent("saw", "Anu", 5, 3); s.rent("axe", "Anu", 5, 3); (s.give_back("saw", 6), s.give_back("axe", 10)) }', '(Some(60), Some(70))'), T('unknown and double', '{ let mut s = shop(); (s.rent("boat", "Anu", 1, 1), s.wait("boat", "Anu"), s.give_back("boat", 1), s.give_back("saw", 1), s.add("saw"), s.add("boat")) }', '(Err(Unknown), 0, None, None, false, true)'), T('it is out', '{ let mut s = shop(); s.rent("saw", "Anu", 5, 3); (s.rent("saw", "Bala", 6, 1), s.rent("saw", "Anu", 20, 1)) }', '(Err(Out { until: 8 }), Err(Out { until: 8 }))'), T('late with something else', '{ let mut s = shop(); s.rent("saw", "Anu", 5, 3); let a = s.rent("axe", "Anu", 8, 1); let b = s.rent("drill", "Anu", 9, 1); s.give_back("saw", 9); (a, b, s.rent("drill", "Anu", 9, 1)) }', '(Ok(()), Err(Late("saw")), Ok(()))'), T('the longest late', '{ let mut s = shop(); s.rent("saw", "Anu", 1, 5); s.rent("drill", "Anu", 1, 4); s.rent("axe", "Anu", 1, 4); (s.rent("bit", "Anu", 9, 1), s.rent("bit", "Bala", 9, 1)) }', '(Err(Late("axe")), Ok(()))'), T('the longest late is not the first name', '{ let mut s = shop(); s.rent("axe", "Anu", 1, 5); s.rent("saw", "Anu", 1, 2); s.rent("bit", "Anu", 9, 1) }', 'Err(Late("saw"))'), T('the waiting list', '{ let mut s = shop(); s.rent("saw", "Anu", 1, 5); let w = [s.wait("saw", "Bala"), s.wait("saw", "Cem"), s.wait("saw", "Bala")]; s.give_back("saw", 2); let r = [s.rent("saw", "Cem", 2, 1), s.rent("saw", "Bala", 2, 1)]; s.give_back("saw", 3); (w, r, s.rent("saw", "Bala", 3, 1), s.rent("saw", "Cem", 3, 1), s.wait("saw", "Cem")) }', '([1, 2, 1], [Err(Waiting("Bala")), Ok(())], Err(Waiting("Cem")), Ok(()), 1)')],
    [], 'The order of the questions is a rule of its own, so it stands in the code from top to bottom, exactly as in the task. `Option<Loan>` says whether a tool is out, and `take()` ends the loan and hands you its data in one step.', { difficulty: 'hard', assessment: true }),
  S('rs-c12-review', ['code review', 'locks'], 'Final Check: Review This Code', 'Reading the code of others is half of the job. Here is a change from a colleague.',
    'The tests are green. When two guests rent the last tool at the same moment, both get it, and `free` shows 4294967295 in the live version (which runs without the checks for overflow). Which line lets the second guest in?', rs`
fn rent(shop: &Mutex<Shop>, guest: &str) -> Result<(), Refused> {
    if shop.lock().unwrap().free == 0 {
        return Err(Refused::NoneLeft);
    }
    charge(guest)?;
    let mut open = shop.lock().unwrap();
    open.free -= 1;
    open.guests.push(guest.to_string());
    Ok(())
}
`, 1, [], 'The lock in line 2 is opened again at the end of the question. Between the answer and `free -= 1`, the money is charged, and that takes time: a second guest gets the same answer. Check and change must be under **one** lock: reserve the tool first, then charge, and give it back if `charge` fails.', { assessment: true }),
  C('c12-start', ['from scratch', 'text'], 'Final Check: An Empty File', 'No starter code, no hints. If you can do this one, you can start any program alone.',
    'Write `labels(text: &str, width: usize, lines: usize) -> Vec<Vec<String>>`. It breaks a text into labels for the shelves.\n\n- Each line has at most `width` signs (`char`). A line takes as many whole words as fit, with one space between them.\n- A word that is longer than `width` starts on a new line and is cut into pieces of `width` signs. The next word may stand behind the last piece if it fits.\n- Each label has at most `lines` lines.\n- Several spaces and line breaks in the text count as one space.\n- With a `width` or `lines` of 0, or a text without words, the result is empty.\n\nExample: `labels("The saw is out again", 7, 2)` gives `[["The saw", "is out"], ["again"]]`.',
    rs`
// Your program

fn main() {
}
`, rs`
fn labels(text: &str, width: usize, lines: usize) -> Vec<Vec<String>> {
    if width == 0 || lines == 0 {
        return Vec::new();
    }
    let mut all: Vec<String> = Vec::new();
    let mut line: Vec<char> = Vec::new();
    for word in text.split_whitespace() {
        let word: Vec<char> = word.chars().collect();
        if !line.is_empty() && line.len() + 1 + word.len() <= width {
            line.push(' ');
            line.extend(word);
            continue;
        }
        if !line.is_empty() {
            all.push(line.iter().collect());
        }
        let mut pieces: Vec<&[char]> = word.chunks(width).collect();
        let last = pieces.pop().unwrap_or(&[]);
        all.extend(pieces.iter().map(|piece| piece.iter().collect::<String>()));
        line = last.to_vec();
    }
    if !line.is_empty() {
        all.push(line.iter().collect());
    }
    all.chunks(lines).map(|label| label.to_vec()).collect()
}

fn main() {
    println!("{:?}", labels("The saw is out again", 7, 2));
}
`,
    [T('the example', 'labels("The saw is out again", 7, 2)', '[["The saw", "is out"], ["again"]]'), T('exactly one sign too much', 'labels("The saw is", 6, 9)', '[["The", "saw is"]]'), T('spaces and breaks', 'labels("  a   b\\nc ", 9, 1)', '[["a b c"]]'), T('a long word', 'labels("oh Thiruvananthapuram is far", 8, 3)', '[["oh", "Thiruvan", "anthapur"], ["am is", "far"]]'), T('a word that is cut exactly', 'labels("abcdef gh", 3, 5)', '[["abc", "def", "gh"]]'), T('one line on each label', 'labels("a b c", 1, 1)', '[["a"], ["b"], ["c"]]'), T('nothing', '[labels("", 5, 2).len(), labels("  \\n", 5, 2).len(), labels("a", 0, 2).len(), labels("a", 5, 0).len()]', '[0, 0, 0, 0]'), T('signs, not bytes', 'labels("மணி கை", 3, 1)', '[["மணி"], ["கை"]]')],
    [], 'Two steps are easier than one: first all lines, then the labels. Words, lines and labels each have one place in the code. If you got here without help, you don\'t need a course any more, you need a project of your own.', { difficulty: 'hard', assessment: true })
];
