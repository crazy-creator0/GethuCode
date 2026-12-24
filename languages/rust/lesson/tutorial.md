# Rust: From the First Line to a Server

Rust makes programs that are as fast as C and still don't crash in the night. The price: the compiler asks you many questions, right from the start. On this page the **real** Rust compiler runs inside of your browser. The first start downloads about 42 MB, after that a program needs one to two seconds.

## Chapter 1 — First Steps

> [!story]
> Annai Tools in Salem doesn't sell tools, it lends them. A drill costs a lot and is needed twice a year, so why should every house own one? Mani keeps the shop, and there is a single rule painted over the door: *Every tool is in exactly one hand.* On the hook, with a customer, or with somebody who is only looking at it for a moment. Whoever wants something at the counter must first answer: "Do you want to look, to use it, or to keep it?" After a week, everybody finds this normal. And nothing ever gets lost.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Rust Is Good At | 1.1 |
| Your First Program | 1.2 |
| let, mut and Types | 1.3 |
| Who Has It Now? | 1.4 |
| Read, Check, Print | 1.5 |
| Numbers and Money | 1.6 |

### Lab 1.1 — What Rust Is Good At

| | Python, JavaScript | Java, Go, C# | C, C++ | Rust |
|---|---|---|---|---|
| Speed | slow | fast | very fast | very fast |
| Who cleans up the memory? | a cleaner that runs along | a cleaner that runs along | you, by hand | the compiler knows when |
| Typical bad surprise | a wrong type at night | `null` | a hole for attackers | long talks with the compiler |

Rust is taken where speed and safety both count: parts of Windows, Linux, Android and Firefox, the servers of Cloudflare and Discord, tools like `ripgrep`, and programs in the browser.

On your PC, install it from [rustup.rs](https://rustup.rs). Then `cargo` does everything for you:

```bash
cargo new shop       # a new project
cd shop
cargo run            # build and start
cargo test           # run the tests
cargo clippy         # a strict teacher looks over your code
cargo add serde      # get a library ("crate") from crates.io
```

Take VS Code with the extension **rust-analyzer**. It shows types and errors while you type.

> [!tip]
> Rust has a hard first week. That's normal, and it has a reason: you learn at the start what others learn from crashes, over years. When the compiler says no, read the whole message. It is the best teacher that any language has.

### Lab 1.2 — Your First Program

```rust
fn main() {
    // Text after // is only for people
    println!("Vanakkam, Annai Tools!");
    print!("no line ");
    println!("end");
    let tools = 240;
    println!("{tools} tools, {} of them saws, {0} again", 12);
}
```

`fn main` is where the program starts. The `!` shows that `println!` is a **macro**: it writes code for you before the program is built. `{ }` is a place for a value. A name can stand in it directly, a calculation goes behind the text.

> [!tip]
> The short examples on this page leave `fn main() { … }` out. The page puts it around them.

Now a mistake:

```rust
// fails on purpose
let tools = 240;
println!("{} tools", tool);
```

Read the message from the top: what is wrong, where, and often a line with `help:` that has the answer in it. An error has a number like `E0425`. On your PC, `rustc --explain E0425` tells you a page about it.

And nothing was printed. A program with an error isn't even built.

### Lab 1.3 — let, mut and Types

```rust
let shop = "Annai Tools";
let mut lent = 18;
lent = lent + 2;
lent += 1;
println!("{shop} lent {lent} of 240, {} are here", 240 - lent);
```

| Word | Means |
|---|---|
| `let` | a name for a value. It never changes |
| `let mut` | this one may change |
| `const DAYS: u32 = 7;` | a fixed value for the whole program |

```rust
// fails on purpose
let lent = 18;
lent += 1;
println!("{lent}");
```

You can use a name again with a new `let`. That isn't a change, it is a new value, and it may have another type:

```rust
let days = "14";
let days: u32 = days.parse().unwrap();
println!("{}", days * 2);
```

The compiler finds out most types by itself. You write them for functions, and when you want to be sure:

| Type | For example | Is |
|---|---|---|
| `i32`, `i64` | `-5` | whole numbers with a sign, 32 or 64 bits |
| `u32`, `u64`, `usize` | `5` | whole numbers from 0 on. `usize` counts things in memory |
| `f64` | `2.5` | with a dot |
| `bool` | `true` | yes or no |
| `char` | `'அ'` | one sign, in `' '` |
| `&str` | `"saw"` | a look at a text |
| `String` | `String::from("saw")` | a text that belongs to you and can grow |

### Lab 1.4 — Who Has It Now?

This is the idea that makes Rust different, so you meet it on the first day. A `String` has **one** owner. Giving it to a new name **moves** it:

```rust
// fails on purpose
let hook = String::from("drill");
let customer = hook;
println!("{hook}");
```

The hook is empty. The message says it word for word: *value borrowed here after move*. Three ways out:

```rust
let hook = String::from("drill");

let look = &hook;              // only look: borrow it
println!("{look} {hook}");

let second = hook.clone();     // a second drill
println!("{second} {hook}");

let customer = hook;           // really give it away
println!("{customer}");
```

Small things like numbers, `bool` and `char` are simply copied, so there the question doesn't come up:

```rust
let a = 5;
let b = a;
println!("{a} {b}");
```

Chapter 3 is all about this. Until then, one rule is enough: **functions that only look get a `&`.**

**→ Challenge: Who Has the Drill?**

### Lab 1.5 — Read, Check, Print

```rust
// input:   Drill 
// input: 17
use std::io;

fn read() -> String {
    let mut line = String::new();
    io::stdin().read_line(&mut line).unwrap();
    line.trim().to_string()
}

let tool = read();
let days = read();
println!("[{tool}] [{days}]");
```

`read_line` writes into your text, so it needs `&mut line`: "here is my paper, you may write on it". It keeps the line break, and `trim()` cuts it off.

From text to number:

```rust
println!("{:?}", "17".parse::<u32>());
println!("{:?}", "seventeen".parse::<u32>());
println!("{:?}", "-3".parse::<u32>());
println!("{:?}", "2.5".parse::<f64>());
```

`parse` gives a `Result`: either `Ok(number)` or `Err(reason)`. You have to look inside before you can use it:

```rust
// input: many
let mut line = String::new();
std::io::stdin().read_line(&mut line).unwrap();
match line.trim().parse::<u32>() {
    Ok(days) if days > 0 => println!("{} weeks", days / 7),
    Ok(_) => println!("at least one day, please"),
    Err(_) => println!("please type a number"),
}
```

For nice columns:

```rust
println!("[{:<8}] [{:>8}] [{:^8}]", "left", "right", "mid");
println!("[{:5}] [{:05}] [{:.2}]", 42, 42, 2.0 / 3.0);
let width = 12;
println!("[{:<width$}] {:?}", "saw", "saw");
println!("{}", "=".repeat(20));
```

`{:?}` shows a value the way a programmer wants to see it: texts with quotes, lists with everything in them.

**→ Challenge: The Slip of Paper**

### Lab 1.6 — Numbers and Money

```rust
println!("{} {} {}", 7 / 2, 7 % 2, 7.0 / 2.0);
println!("{} {}", -7 / 2, -7 % 2);
println!("{}", 0.1 + 0.2);
```

A whole number divided by a whole number stays whole. And an `f64` can't hold 0.1 exactly, so money is counted in the smallest coin, as a whole number.

Rust never mixes types by itself:

```rust
// fails on purpose
let days: u32 = 3;
let price: u64 = 15050;
println!("{}", price * days);
```

Say what you want: `price * u64::from(days)`. `u64::from` works only if nothing can get lost. `as` works always and cuts without a word, so be careful with it. `u8::try_from` checks first and gives an error for a number that doesn't fit:

```rust
let (many, below) = (300, -1);
println!("{} {} {}", many as u8, below as u32, 3.99 as i32);
println!("{} {:?}", u8::try_from(300).is_err(), u8::try_from(200));
```

What if a number gets too large?

```rust
// fails on purpose
let mut tools: u8 = 250;
for _ in 0..10 {
    tools += 1;
}
println!("{tools}");
```

While you develop, Rust stops at once. In the fast version (`cargo run --release`) it starts again at 0, unless you switch the check on. If it can happen, decide yourself:

| Method | At the end |
|---|---|
| `a.checked_add(b)` | gives `None` |
| `a.saturating_add(b)` | stays at the largest number |
| `a.wrapping_add(b)` | starts again at 0 |

**→ Challenge: The Rent in Paise**

> [!try]
> Print a bill with three lines: tool, days, price in columns, with a line of `-` above the sum. Change one price from 20 to 20000 and see whether your columns still fit.

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> At seven in the evening, the tools come back. Mani takes each one, looks at the date on the slip, and says a number. In time: nothing. One day late: twenty. "How do you never get it wrong?" asks the new helper. Mani turns the slip around. On the back is a small table, and at the bottom of it stands: *everything else: ask me.* "The last line is the most important one," says Mani. "Without it, somebody would guess."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if and match | 2.1 |
| Loops and Ranges | 2.2 |
| Vec: a Row of Things | 2.3 |
| HashMap and Friends | 2.4 |
| Iterators | 2.5 |

### Lab 2.1 — if and match

`if` gives a value, so you often need no `mut`:

```rust
let free = 3;
let sign = if free == 0 { "all out" } else if free < 5 { "nearly all out" } else { "come in" };
println!("{sign}");
```

`match` compares a value with patterns, from top to bottom, and takes the first one that fits:

```rust
for hour in [7, 9, 13, 18, 30] {
    let text = match hour {
        0..8 | 20..24 => "closed",
        8..=12 => "open",
        13 => "lunch",
        h if h < 20 => "open again",
        _ => "no such hour",
    };
    println!("{hour}: {text}");
}
```

| Pattern | Fits |
|---|---|
| `13` | exactly this |
| `8..=12` | 8 to 12, both ends |
| `0..8` | 0 to 7 |
| `1 \| 2` | one of them |
| `h if h < 20` | everything where the question says yes, with the name `h` |
| `_` | everything else |

A `match` must handle **every** possible value. If one is missing, the program isn't built:

```rust
// fails on purpose
let days: u32 = 5;
let fee = match days {
    0 => 0,
    1..=3 => 20,
    4..=10 => 80,
};
println!("{fee}");
```

That is no annoyance, it is a free test.

**→ Challenge: Back Too Late**

### Lab 2.2 — Loops and Ranges

```rust
for day in 1..=3 { print!("{day} "); }
for day in (1..4).rev() { print!("{day} "); }
for minute in (0..60).step_by(15) { print!("{minute} "); }
println!();

let mut tools = 100;
let mut years = 0;
while tools < 240 {
    tools += tools / 4;
    years += 1;
}
println!("{years} years");
```

`loop` goes on until a `break`, and the `break` can bring a value along:

```rust
let mut n = 1;
let power = loop {
    n *= 2;
    if n > 1000 { break n; }
};
println!("{power}");

'shelves: for shelf in ["A", "B", "C"] {
    for place in 1..=10 {
        if shelf == "B" && place == 4 {
            println!("found {shelf}{place}");
            break 'shelves;
        }
    }
}
```

> [!mistake]
> **`0..list.len() - 1`.** `len()` is a `usize`, and a `usize` can't go below 0. With an empty list, `0 - 1` stops the program. It works for months, until one evening a list is empty. Nearly always, there is a way without the numbers.

**→ Challenge: The Shelf Without Tools**

### Lab 2.3 — Vec: a Row of Things

```rust
let mut shelf = vec!["saw", "axe", "bit"];
shelf.push("nut");
shelf.insert(0, "drill");
println!("{shelf:?} {}", shelf.len());
println!("{} {:?} {:?}", shelf[1], shelf.first(), shelf.get(99));
let gone = shelf.remove(0);
println!("{gone} {:?} {}", shelf.pop(), shelf.contains(&"axe"));
println!("{:?} {:?}", &shelf[0..2], shelf.iter().position(|t| *t == "bit"));
```

`shelf[99]` stops the program. `shelf.get(99)` says `None`. Take `get` when the number comes from outside.

Three ways through a list, and you will need all of them:

```rust
let mut prices = vec![20, 35, 10];
for p in &prices { print!("{p} "); }          // look
for p in &mut prices { *p += 5; }             // change
println!("{prices:?}");
for p in prices { print!("{p} "); }           // take: afterwards the list is gone
println!();
```

If you need the place as well, or two lists at once:

```rust
let tools = ["saw", "axe"];
for (i, tool) in tools.iter().enumerate() { println!("{} {tool}", i + 1); }
for (tool, price) in tools.iter().zip([20, 35]) { println!("{tool} costs {price}"); }
for pair in [3, 8, 12].windows(2) { print!("{} ", pair[1] - pair[0]); }
println!();
```

**→ Challenge: Fix It: Minus One Place**

### Lab 2.4 — HashMap and Friends

```rust
use std::collections::{BTreeMap, HashMap, HashSet};

let mut prices = HashMap::from([("saw", 20), ("axe", 35)]);
prices.insert("bit", 5);
prices.remove("axe");
println!("{:?} {:?} {}", prices.get("saw"), prices.get("boat"), prices.len());

let mut counts: BTreeMap<&str, u32> = BTreeMap::new();
for tool in ["saw", "axe", "saw"] {
    *counts.entry(tool).or_insert(0) += 1;
}
println!("{counts:?}");

let mut seen = HashSet::new();
println!("{} {}", seen.insert("saw"), seen.insert("saw"));
```

`entry(key).or_insert(0)` goes to the place of the key and puts a 0 there if it is new. The `*` in front means: change what lies there, not the pointer to it.

| Type | Order | Take it |
|---|---|---|
| `HashMap`, `HashSet` | none, another one at each start | when you only ask by key |
| `BTreeMap`, `BTreeSet` | sorted by key | when you also show it, or need "all from b on" |

### Lab 2.5 — Iterators

```rust
let loans = [("saw", 12), ("axe", 0), ("bit", 30)];
let used: Vec<&str> = loans.iter().filter(|(_, n)| *n > 0).map(|(tool, _)| *tool).collect();
println!("{used:?}");
println!("{}", loans.iter().map(|(_, n)| n).sum::<i32>());
println!("{:?}", loans.iter().max_by_key(|(_, n)| *n));
println!("{} {}", loans.iter().any(|l| l.1 == 0), loans.iter().all(|l| l.1 < 100));
```

`|x| …` is a **closure**, a small function without a name. `iter()` alone does nothing: the steps are only a plan. The last one (`collect`, `sum`, `for`) starts the work.

| Step | Gives |
|---|---|
| `filter(f)`, `map(f)` | those that fit; something new for each one |
| `filter_map(f)` | both in one: `None` is left out |
| `take(n)`, `skip(n)`, `rev()` | a part, or backwards |
| `flat_map(f)` | many for each one, all in one row |
| `collect()` | a `Vec`, a `HashMap`, a `String` … whatever type you write |
| `fold(start, f)` | one value out of all |

```rust
let lines = ["saw;12", "rubbish", "bit;30"];
let numbers: Vec<u32> = lines.iter().filter_map(|l| l.split_once(';')?.1.parse().ok()).collect();
println!("{numbers:?}");

let all: Result<Vec<u32>, _> = "4 5 x".split(' ').map(|t| t.parse::<u32>()).collect();
println!("{}", all.is_err());
```

The last trick is worth gold: `collect` into a `Result` gives you the whole list, or the first error.

Sorting changes the list itself. For two rules, ask `then_with`:

```rust
let mut loans = vec![("saw", 3), ("bit", 5), ("axe", 3)];
loans.sort_by(|a, b| b.1.cmp(&a.1).then_with(|| a.0.cmp(b.0)));
println!("{loans:?}");
```

> [!tip]
> These chains are as fast as a loop written by hand. The compiler melts them together.

**→ Challenge: Which Tool Is Never at Home?**

> [!try]
> Take the last example and say aloud where `("nut", 5)` will stand. Then add it. After that, write the whole thing with `sort_by_key` and a tuple. (`std::cmp::Reverse` turns one part around.)

## Chapter 3 — Ownership

> [!story]
> A customer wants to see how the big plane is adjusted. "Look as long as you like," says Mani, "ten people can look at it at the same time." Then somebody comes to sharpen the blade. "Now everybody hands off, please. While the blade is out, only one person is at the bench." And to a third one, who wants to take it home: "Fine. But then it's gone from here, and I can't show it to anybody." Three wishes, three rules. That is the whole chapter.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Moving | 3.1 |
| Borrowing With & | 3.2 |
| Changing With &mut | 3.3 |
| Pieces: Slices and &str | 3.4 |
| What Do I Write in My Functions? | 3.5 |
| Lifetimes | 3.6 |

### Lab 3.1 — Moving

Each value has one owner. When the owner goes, the value is thrown away, at once. You can watch it:

```rust
struct Tool(&'static str);
impl Drop for Tool {
    fn drop(&mut self) { println!("({} is cleaned up)", self.0); }
}

fn repair(tool: Tool) { println!("repairing {}", tool.0); }

let saw = Tool("saw");
{
    let _axe = Tool("axe");
    println!("end of the block");
}
repair(saw);
println!("end of the program");
```

The saw went into `repair` and never came back, so it was cleaned up there. That is how Rust works without a cleaner: the place where a value dies is written in the code. Files are closed and locks are opened the same way.

What moves?

```rust
let list = vec![1, 2, 3];
let other = list;                    // moved: list is empty-handed now
for n in other { print!("{n} "); }   // moved: the loop used it up
println!();
let text = Some(String::from("saw"));
if let Some(t) = &text { println!("{t}"); }   // & : only looked
println!("{text:?}");
```

**→ Challenge: The Line That Gives It Away**

### Lab 3.2 — Borrowing With &

`&` lends something for looking. The owner stays the owner:

```rust
fn count(tools: &[String]) -> usize { tools.len() }

let tools = vec![String::from("saw"), String::from("axe")];
println!("{} {}", count(&tools), count(&tools));
println!("{tools:?}");
```

As many as you like may look at the same time. But nobody may take the thing away while somebody looks:

```rust
// fails on purpose
let tools = vec![String::from("saw")];
let first = &tools[0];
drop(tools);
println!("{first}");
```

You can give back a borrow, as long as it points into something that lives on:

```rust
fn best<'a>(tools: &'a [(&str, u32)]) -> &'a (&'a str, u32) {
    tools.iter().max_by_key(|t| t.1).expect("the list is never empty here")
}
println!("{:?}", best(&[("saw", 3), ("axe", 9)]));
```

**→ Challenge: The Longest Name, Without a Copy**

### Lab 3.3 — Changing With &mut

`&mut` lends something for changing. Then there is only **one** borrow, no second one to change, and none to look:

```rust
fn add(shelf: &mut Vec<String>, name: &str) { shelf.push(name.to_string()); }

let mut shelf = Vec::new();
add(&mut shelf, "saw");
add(&mut shelf, "axe");
let last = shelf.last_mut().unwrap();
last.push_str(" (new)");
println!("{shelf:?}");
```

| At the same time | Allowed? |
|---|---|
| many `&` | yes |
| one `&mut` and nothing else | yes |
| one `&mut` and any other borrow | no |

A borrow ends at its last use, not at the closing brace. So the order of the lines often solves it:

```rust
let mut tools = vec!["saw", "axe"];
let first = &tools[0];
println!("{first}");       // last use of first
tools.push("drill");       // fine now
println!("{tools:?}");
```

**→ Challenge: Two at the Same Shelf**

> [!mistake]
> **Writing `.clone()` until the compiler is quiet.** It works, and it is no crime for the first try. But every `clone` is a question that you didn't answer: who should have it? Come back later and try each one without.

### Lab 3.4 — Pieces: Slices and &str

A slice is a look at a **part** of a list, and `&str` is the same for texts. Nothing is copied:

```rust
let label = String::from("SAW-12 hand saw");
let (code, text) = label.split_once(' ').unwrap();
println!("{code}|{text}|{}", &label[0..3]);

let days = [3, 8, 12, 20];
let (early, late) = days.split_at(2);
println!("{early:?} {late:?} {:?}", &days[1..]);
if let [first, .., last] = &days[1..] { println!("{first} to {last}"); }
```

| Type | Is |
|---|---|
| `String` | a text that you own |
| `&str` | a look at a text, or at a part of it |
| `Vec<T>` | a list that you own |
| `&[T]` | a look at a list, or at a part of it |

`&label[0..3]` counts **bytes**. It is fine for letters like A to Z and dangerous for all others (Chapter 7).

With `?`, a function that gives an `Option` leaves at the first `None`:

```rust
fn number(label: &str) -> Option<u32> {
    let (code, _) = label.split_once(' ')?;
    let (_, number) = code.split_once('-')?;
    number.parse().ok()
}
println!("{:?} {:?}", number("SAW-12 hand saw"), number("rubbish"));
```

**→ Challenge: Read the Label**

### Lab 3.5 — What Do I Write in My Functions?

| The function wants to | Parameter | Example |
|---|---|---|
| look at a text or a list | `&str`, `&[T]` | `fn count(names: &[String])` |
| change something of the caller | `&mut T` | `fn sort(list: &mut Vec<Tool>)` |
| keep it, or take it apart | `T` | `fn add(&mut self, tool: Tool)` |
| look at a number | `T` | `fn fee(days: u32)` |

Results are nearly always owned: `String`, `Vec<T>`. Give back a borrow only if it points into a parameter.

Taking a value out of a list makes it yours:

```rust
#[derive(Debug)]
struct Tool { name: String, uses: u32 }

let mut shelf = vec![Tool { name: "saw".into(), uses: 1 }, Tool { name: "axe".into(), uses: 7 }];
let mut mine = shelf.remove(1);
mine.uses += 1;
println!("{mine:?}, on the shelf: {}", shelf.len());
shelf.push(mine);
println!("{:?}", shelf.iter().map(|t| &t.name).collect::<Vec<_>>());
```

**→ Challenge: Lend It and Get It Back**

**→ Challenge: Sort Out Without Copying**

### Lab 3.6 — Lifetimes

Sometimes the compiler wants to know **where a borrow comes from**:

```rust
// fails on purpose
fn longer(a: &str, b: &str) -> &str {
    if a.len() > b.len() { a } else { b }
}
println!("{}", longer("saw", "ladder"));
```

The result points into `a` or into `b`. How long may the caller use it? You have to say it. `'a` is a name for "as long as":

```rust
fn longer<'a>(a: &'a str, b: &'a str) -> &'a str {
    if a.len() > b.len() { a } else { b }
}
println!("{}", longer("saw", "ladder"));
```

Read it like this: *the result lives only as long as both parameters live.* A lifetime changes nothing in the running program. It is a promise that the compiler checks.

With only one borrowed parameter, or with `&self`, you needn't write it. That covers nine of ten functions.

> [!tip]
> If you get lost in lifetimes in a `struct`, store a `String` in place of a `&str`. Fast enough in nearly all programs, and the problem is gone.

`'static` means: lives until the end of the program. All texts between `" "` in your code do.

> [!try]
> Write `fn first_word(text: &str) -> &str` and use it on a `String`. Then try to call `text.clear()` between the call and the `println!`. Read the message slowly. Which bug would this have been in C?
## Chapter 4 — Types That Tell the Truth

> [!story]
> The first notebook of the shop had four columns: *lent*, *back on*, *lost*, *reserved for*. One day, a drill was lent, lost and reserved at the same time, and nobody knew what to do with that line. Mani bought a new notebook. For each tool there is one line, and it begins with exactly one word: *free*, *reserved*, *lent* or *lost*. Behind it stands only what belongs to this word. "Now I can't write nonsense any more," says Mani, "even if I'm tired."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| struct and impl | 4.1 |
| enum and match | 4.2 |
| Option: Maybe Nothing | 4.3 |
| Traits | 4.4 |
| Generics | 4.5 |

### Lab 4.1 — struct and impl

```rust
#[derive(Debug, Clone, PartialEq)]
struct Tool {
    name: String,
    price: u32,
}

impl Tool {
    fn new(name: &str, price: u32) -> Tool {
        Tool { name: name.to_string(), price }
    }
    fn week(&self) -> u32 { self.price * 7 }
    fn raise(&mut self, by: u32) { self.price += by; }
    fn into_name(self) -> String { self.name }
}

let mut saw = Tool::new("saw", 20);
saw.raise(5);
let old = Tool { price: 15, ..saw.clone() };
println!("{saw:?} {} {}", saw.week(), saw == old);
println!("{}", saw.into_name());
```

The first parameter of a method says what it does with the thing: `&self` looks, `&mut self` changes, `self` uses it up. Without `self`, it belongs to the type and is called with `::`.

`#[derive(…)]` lets the compiler write the usual code for you:

| Word | You get |
|---|---|
| `Debug` | `{:?}` |
| `Clone`, `Copy` | `clone()`, and with `Copy` it is copied like a number |
| `PartialEq`, `Eq` | `==` |
| `PartialOrd`, `Ord` | `<`, `sort()`, field by field from top to bottom |
| `Hash` | can be a key in a `HashMap` |
| `Default` | `Tool::default()`, with 0 and empty texts |

Fields are private outside of their module, unless you write `pub`. So rules can be kept: if only the methods change `count`, only they can make it wrong.

**→ Challenge: A Box That Can't Go Below Zero**

### Lab 4.2 — enum and match

An `enum` is **one** of several things, and each one can bring its own data:

```rust
enum Event {
    Opened,
    Lent { tool: String, days: u32 },
    Paid(u32),
}

fn text(e: &Event) -> String {
    match e {
        Event::Opened => "good morning".into(),
        Event::Lent { tool, days: 1 } => format!("{tool} for one day"),
        Event::Lent { tool, days } => format!("{tool} for {days} days"),
        Event::Paid(r) if *r > 1000 => format!("{r}, oh!"),
        Event::Paid(r) => format!("{r}"),
    }
}

for e in [Event::Opened, Event::Lent { tool: "saw".into(), days: 1 }, Event::Lent { tool: "axe".into(), days: 3 }, Event::Paid(5000)] {
    println!("{}", text(&e));
}
```

An event can't be `Opened` and have a tool. With four fields and some `bool`, all the nonsense would be possible, and one day it would be there.

**→ Challenge: A Loan Has Four Faces**

If only one variant is interesting, `if let` is shorter. And `matches!` gives you a `bool`:

```rust
enum Event { Paid(u32), Closed }
let events = [Event::Paid(50), Event::Closed, Event::Paid(20)];
let mut sum = 0;
for e in &events {
    if let Event::Paid(r) = e { sum += r; }
}
println!("{sum} {}", events.iter().filter(|e| matches!(e, Event::Closed)).count());
```

**→ Challenge: Somebody Adds a Variant**

### Lab 4.3 — Option: Maybe Nothing

There is no `null` in Rust. "Maybe nothing" is an enum: `Some(value)` or `None`. An `Option<u32>` isn't a `u32`, so you can't forget to look:

```rust
// fails on purpose
let price: Option<u32> = Some(20);
println!("{}", price + 5);
```

The tools for it:

```rust
let some: Option<u32> = Some(20);
let none: Option<u32> = None;
println!("{} {}", some.unwrap_or(0), none.unwrap_or(0));
println!("{:?} {:?}", some.map(|p| p * 7), none.map(|p| p * 7));
println!("{:?} {:?}", some.filter(|p| *p > 50), none.or(Some(1)));
println!("{} {}", some.is_some_and(|p| p > 5), none.is_none());
if let Some(p) = some && p > 10 { println!("expensive: {p}"); }
```

`let … else` throws out the bad case first, and the rest goes on without a tower of braces:

```rust
fn week(price: Option<u32>) -> String {
    let Some(p) = price else { return "no price yet".to_string() };
    format!("{} for a week", p * 7)
}
println!("{} / {}", week(Some(20)), week(None));
```

`unwrap()` says "I am sure". If you are wrong, the program stops. `expect("why I am sure")` does the same and tells the reader your reason.

### Lab 4.4 — Traits

A trait says what a type can do. It is the interface of other languages, and more:

```rust
trait Price {
    fn per_day(&self) -> u32;
    fn week(&self) -> u32 { self.per_day() * 6 }   // one day for free
}
struct Saw;
struct Hall { seats: u32 }
impl Price for Saw { fn per_day(&self) -> u32 { 20 } }
impl Price for Hall {
    fn per_day(&self) -> u32 { self.seats * 5 }
    fn week(&self) -> u32 { self.per_day() * 7 }
}

fn show(thing: &impl Price) { println!("{} {}", thing.per_day(), thing.week()); }
show(&Saw);
show(&Hall { seats: 40 });
```

If different types shall lie in **one** list, they need boxes of the same size: `Box<dyn Price>`. `dyn` means that the right method is looked up while the program runs.

```rust
trait Price { fn per_day(&self) -> u32; }
struct Saw;
struct Axe(u32);
impl Price for Saw { fn per_day(&self) -> u32 { 20 } }
impl Price for Axe { fn per_day(&self) -> u32 { self.0 } }

let things: Vec<Box<dyn Price>> = vec![Box::new(Saw), Box::new(Axe(35))];
println!("{}", things.iter().map(|t| t.per_day()).sum::<u32>());
```

You can give your own trait to foreign types, and foreign traits to your own types. The most useful foreign one is `Display`, it is your text for people:

```rust
use std::fmt;

struct Money(u64);
impl fmt::Display for Money {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        write!(f, "Rs {}.{:02}", self.0 / 100, self.0 % 100)
    }
}
trait Shout { fn shout(&self) -> String; }
impl Shout for str { fn shout(&self) -> String { self.to_uppercase() + "!" } }

println!("{} {}", Money(12005), "closed".shout());
println!("{}", Money(5).to_string().len());
```

**→ Challenge: Everything That Can Be Rented**

### Lab 4.5 — Generics

One piece of code for many types. `T` is a place for a type, and behind the `:` stands what it must be able to do:

```rust
fn largest<T: PartialOrd + Copy>(list: &[T]) -> Option<T> {
    let mut best = *list.first()?;
    for x in list {
        if *x > best { best = *x; }
    }
    Some(best)
}
println!("{:?} {:?} {:?}", largest(&[3, 9, 2]), largest(&["b", "c", "a"]), largest::<f64>(&[]));

struct Stack<T> { items: Vec<T> }
impl<T> Stack<T> {
    fn new() -> Self { Stack { items: Vec::new() } }
    fn push(&mut self, x: T) { self.items.push(x); }
    fn pop(&mut self) -> Option<T> { self.items.pop() }
}
let mut s = Stack::new();
s.push("saw");
s.push("axe");
println!("{:?} {:?} {:?}", s.pop(), s.pop(), s.pop());
```

`Vec<T>`, `Option<T>` and `HashMap<K, V>` are nothing else. The compiler builds a version of its own for each type that you use, so generics cost no speed.

Sometimes you need to take a value out of a field and put another one in. You can't leave a hole, so there are two helpers:

```rust
let mut now = String::from("saw");
let before = std::mem::replace(&mut now, String::from("axe"));
let last = std::mem::take(&mut now);
println!("{before} {last} [{now}]");
```

**→ Challenge: Undo and Redo for Anything**

> [!try]
> Give `Stack` a method `top(&self) -> Option<&T>`. Why does it return `&T` and not `T`? Try the other one and read what the compiler says.

## Chapter 5 — Data Structures and Algorithms

> [!story]
> "Where is the 8 mm drill bit?" There are 900 bits in the drawer. The helper starts on the left. Mani opens the drawer in the middle, looks at one number, closes one half with the hand, looks in the middle of the rest. Ten looks later, the bit lies on the counter. "Did you learn that by heart?" – "No. I sorted them once, on a quiet Tuesday. Since then I only have to look where they aren't."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How Much Work Is It? | 5.1 |
| Remember What You Saw | 5.2 |
| A Window That Slides | 5.3 |
| Half, Half, Half | 5.4 |
| Sort First, Then Walk | 5.5 |
| Stack, Queue, Heap | 5.6 |
| Graphs | 5.7 |
| Dynamic Programming | 5.8 |

### Lab 5.1 — How Much Work Is It?

Don't count seconds, count steps. And ask: what happens with ten times as much data?

```rust
fn pairs(n: u64) -> u64 { let mut steps = 0; for i in 0..n { for _ in 0..i { steps += 1; } } steps }
fn halves(n: u64) -> u64 { let (mut steps, mut rest) = (0, n); while rest > 1 { rest /= 2; steps += 1; } steps }

for n in [10, 100, 1000] {
    println!("{n}: one loop {n}, pairs {}, halving {}", pairs(n), halves(n));
}
```

| Name | Ten times more data means | Typical |
|---|---|---|
| O(1) | the same work | `map.get(key)`, `list[5]` |
| O(log n) | a few steps more | binary search |
| O(n) | 10 times | one loop |
| O(n log n) | a bit more than 10 times | sorting |
| O(n²) | **100** times | a loop in a loop |

Some short lines are hidden loops: `list.contains(&x)`, `list.remove(0)`, `list.insert(0, x)`, `text.chars().count()`. Inside of another loop, they make O(n²) out of O(n). Rust is fast, but no language is fast enough for O(n²) with a million things.

### Lab 5.2 — Remember What You Saw

Which tool comes twice first? Don't compare all with all. Walk once and remember:

```rust
use std::collections::HashSet;

fn first_double<'a>(tools: &[&'a str]) -> Option<&'a str> {
    let mut seen = HashSet::new();
    tools.iter().copied().find(|t| !seen.insert(*t))
}
println!("{:?}", first_double(&["saw", "bit", "axe", "bit", "saw"]));
println!("{:?}", first_double(&["saw"]));
```

If you need to know *where* you saw it, take a `HashMap` from the value to its place. Then "did I see the missing part, and where?" is one step.

> [!mistake]
> **First putting in, then asking.** Then each one finds itself. Ask first, put in afterwards.

**→ Challenge: Two Tools for One Voucher**

### Lab 5.3 — A Window That Slides

Which three days in a row were the best? One comes in, one goes out:

```rust
let guests = [4, 9, 2, 7, 8, 1];
let mut sum: i32 = guests[..3].iter().sum();
let mut best = sum;
for end in 3..guests.len() {
    sum += guests[end] - guests[end - 3];
    best = best.max(sum);
    println!("days {} to {end}: {sum}", end - 2);
}
println!("best: {best}");
```

A window can also grow and shrink. The end goes forward one step at a time. The start follows only when a rule is broken:

```rust
fn longest(prices: &[u32], limit: u32) -> usize {
    let (mut start, mut sum, mut best) = (0, 0, 0);
    for (end, price) in prices.iter().enumerate() {
        sum += price;
        while sum > limit {
            sum -= prices[start];
            start += 1;
        }
        best = best.max(end + 1 - start);
    }
    best
}
println!("{}", longest(&[3, 1, 2, 5, 1, 1, 1], 7));
```

A loop in a loop, and still O(n): `start` only goes forward, so in total it can't make more steps than there are prices. And note `end + 1 - start`: with `end - start + 1`, a `usize` could go below 0 in between.

**→ Challenge: The Longest Row of Different Tools**

### Lab 5.4 — Half, Half, Half

In a sorted list, look in the middle and throw one half away. A million elements need 20 looks.

Most people get this wrong the first time. The help is one sentence that stays true in every round. Here: *everything before `low` is too small, everything from `high` on is big enough*.

```rust
fn first_big(sorted: &[u32], limit: u32) -> usize {
    let (mut low, mut high) = (0, sorted.len());
    while low < high {
        let middle = (low + high) / 2;
        println!("  {low} to {high}, looking at {middle}");
        if sorted[middle] < limit { low = middle + 1; } else { high = middle; }
    }
    low
}
println!("{}", first_big(&[3, 6, 6, 9, 12, 15], 7));
println!("{}", first_big(&[], 7));
```

At the end `low` and `high` meet, and that is the answer. If nothing is big enough, it is `len()`, one place behind the end.

**→ Challenge: Fix It: The Search That Skips One**

### Lab 5.5 — Sort First, Then Walk

Problems with times get easy when they are in order. How many people were in the shop at most?

```rust
let visits = [(10, 40), (20, 30), (30, 60), (35, 50)];
let mut events: Vec<(u32, i32)> = visits.iter().flat_map(|(from, to)| [(*from, 1), (*to, -1)]).collect();
events.sort();
let (mut inside, mut most) = (0, 0);
for (time, change) in events {
    inside += change;
    most = most.max(inside);
    println!("{time}: {inside}");
}
println!("at most {most}");
```

At minute 30, one goes and one comes. Tuples are sorted by the first value, then by the second, and -1 comes before 1. So the two are never counted together. Such a small decision is where most bugs in time code live.

**→ Challenge: When Is the Workbench Free?**

### Lab 5.6 — Stack, Queue, Heap

A **stack** gives you the last one first. A `Vec` is a perfect stack: `push` and `pop`.

```rust
fn balanced(text: &str) -> bool {
    let mut open = Vec::new();
    for c in text.chars() {
        match c {
            '(' => open.push(')'),
            '[' => open.push(']'),
            ')' | ']' if open.pop() != Some(c) => return false,
            _ => {}
        }
    }
    open.is_empty()
}
println!("{:?}", ["(a[1])", "(a[1)]", "(("].map(balanced));
```

A **queue** gives you the first one first. `VecDeque` is quick at both ends, while `vec.remove(0)` moves everything:

```rust
use std::collections::VecDeque;

let mut queue = VecDeque::from(["Anu", "Bala"]);
queue.push_back("Cem");
println!("{:?} {:?} {:?}", queue.pop_front(), queue.pop_back(), queue);
```

A **heap** always gives you the most urgent one, while new ones keep coming. In Rust, `BinaryHeap` gives the **largest**. `Reverse` turns it around:

```rust
use std::cmp::Reverse;
use std::collections::BinaryHeap;

let mut jobs = BinaryHeap::from([Reverse((3, "wash the saw")), Reverse((1, "brakes"))]);
jobs.push(Reverse((2, "lamp")));
while let Some(Reverse((day, job))) = jobs.pop() {
    println!("{day} {job}");
}
```

**→ Challenge: Which Repair Bench Is Free First?**

### Lab 5.7 — Graphs

Places and ways between them are a graph. Walk in rings: first all that are one step away, then all that are two steps away. The first time you reach a place, you came the shortest way.

```rust
use std::collections::{BTreeMap, VecDeque};

let ways = BTreeMap::from([("Door", vec!["Shop", "Yard"]), ("Shop", vec!["Store"]), ("Yard", vec!["Store", "Shed"]), ("Store", vec!["Cellar"])]);
let mut distance = BTreeMap::from([("Door", 0)]);
let mut queue = VecDeque::from(["Door"]);
while let Some(place) = queue.pop_front() {
    let steps = distance[place];
    for next in ways.get(place).into_iter().flatten() {
        if !distance.contains_key(next) {
            distance.insert(next, steps + 1);
            queue.push_back(next);
        }
    }
}
println!("{distance:?}");
```

This is called **breadth-first search**. A map made of squares is a graph as well: the neighbours are up, down, left and right.

In Rust, keep graphs as **numbers or names in lists and maps**, as above. Objects that point to each other are the hard way here, because then nobody clearly owns anything.

> [!mistake]
> **Marking a place when you take it out, not when you put it in.** Until then, it comes into the queue many times. With no mark at all, a circle in the map means a loop without an end.

**→ Challenge: The Way Through the Store**

### Lab 5.8 — Dynamic Programming

Some questions fall apart into smaller ones of the same kind. How many ways are there up a stair of n steps, one or two at a time? The last move came from n-1 or from n-2:

```rust
fn slow(n: u32, calls: &mut u32) -> u64 {
    *calls += 1;
    if n <= 1 { 1 } else { slow(n - 1, calls) + slow(n - 2, calls) }
}
fn quick(n: usize) -> u64 {
    let mut ways = vec![1; n.max(1) + 1];
    for i in 2..=n { ways[i] = ways[i - 1] + ways[i - 2]; }
    ways[n]
}
let mut calls = 0;
println!("{} with {calls} calls", slow(25, &mut calls));
println!("{calls} calls, {} {}", quick(25), quick(80));
```

(Look at the first line of the output: the number was read before `slow` ran. The order inside of one line matters.)

The slow one answers the same questions again and again. The quick one writes each answer down. Three questions lead you to the table:

1. What does one place in the table mean? Say it in a sentence.
2. Which smaller places does it need?
3. What do I know from the start?

Here is one with a choice in it. You can't take two neighbours, and want the largest sum:

```rust
fn largest(rooms: &[u32]) -> u32 {
    let (mut before, mut best) = (0, 0);
    for room in rooms {
        (before, best) = (best, best.max(before + room));
    }
    best
}
println!("{}", largest(&[5, 9, 5, 1, 8]));
```

For each room there are two ways: leave it out (the best stays), or take it (then the neighbour is out). Only two numbers are needed, not the whole table.

**→ Challenge: What Fits Into the Toolbox?**

> [!try]
> Take `largest` with a pencil: write `before` and `best` for each room. Which rooms were taken? Then change the function so that it also gives back the rooms.

## Chapter 6 — Errors and Tests

> [!story]
> A new electric key hangs at the store room. On the first cold morning it said: `E7`. Mani stood outside for an hour with a queue of angry carpenters. The man on the phone looked it up: "E7 means that the battery is low." Since then, Mani asks every seller the same question: "What does it say when it breaks? And does it tell me, or does it tell only you?"

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Result and ? | 6.1 |
| Your Own Errors | 6.2 |
| panic: the Emergency Stop | 6.3 |
| Tests | 6.4 |
| Code That Can Be Tested | 6.5 |

### Lab 6.1 — Result and ?

There are no exceptions in Rust. A function that can fail says so in its type: `Result<T, E>` is `Ok(value)` or `Err(reason)`.

```rust
use std::num::ParseIntError;

fn total(line: &str) -> Result<u32, ParseIntError> {
    let mut sum = 0;
    for part in line.split(',') {
        let n: u32 = part.trim().parse()?;
        sum += n;
    }
    Ok(sum)
}
println!("{:?}", total("4, 5, 6"));
println!("{:?}", total("4, five"));
```

The `?` is the most useful sign in this language. It means: *if this is `Ok`, give me the value. If it is an `Err`, return it from the function right now.* You see every place where the way can end, and the code still reads from top to bottom.

If you do nothing with a `Result`, the compiler warns you:

```rust
// warns on purpose
std::fs::remove_file("old.txt");
println!("go on");
```

`let _ = …` in front says: I know, and I don't care.

| You have | You want | Write |
|---|---|---|
| `Option` | `Result` | `x.ok_or("no name")?` |
| `Result` | `Option` | `x.ok()` |
| an error of another type | your own | `x.map_err(\|e\| …)?` |
| any of them | a value in any case | `x.unwrap_or(0)`, `x.unwrap_or_else(\|e\| …)` |

### Lab 6.2 — Your Own Errors

An `enum` for all that can go wrong. The caller can answer each case in its own way:

```rust
use std::fmt;
use std::num::ParseIntError;

#[derive(Debug)]
enum OrderError {
    Empty,
    BadNumber(ParseIntError),
    TooMany { limit: u32 },
}
impl fmt::Display for OrderError {
    fn fmt(&self, f: &mut fmt::Formatter) -> fmt::Result {
        match self {
            OrderError::Empty => write!(f, "please type something"),
            OrderError::BadNumber(e) => write!(f, "no number: {e}"),
            OrderError::TooMany { limit } => write!(f, "at most {limit}"),
        }
    }
}
impl std::error::Error for OrderError {}
impl From<ParseIntError> for OrderError {
    fn from(e: ParseIntError) -> Self { OrderError::BadNumber(e) }
}

fn order(text: &str) -> Result<u32, OrderError> {
    if text.is_empty() { return Err(OrderError::Empty); }
    let n: u32 = text.parse()?;          // From turns the error into ours
    if n > 10 { return Err(OrderError::TooMany { limit: 10 }); }
    Ok(n)
}
for text in ["5", "", "x", "50"] {
    match order(text) {
        Ok(n) => println!("{n} tools"),
        Err(e) => println!("{e}"),
    }
}
```

`Display` is for people, `Debug` for programmers, and `From` lets `?` change the type on the way.

In a small program, it is enough to collect all errors in one box:

```rust
use std::error::Error;

fn size(text: &str) -> Result<f64, Box<dyn Error>> {
    let (a, b) = text.split_once('x').ok_or("write it like 3x4")?;
    Ok(a.trim().parse::<f64>()? * b.trim().parse::<f64>()?)
}
for t in ["3x4", "3", "3xy"] {
    match size(t) { Ok(s) => println!("{s}"), Err(e) => println!("error: {e}") }
}
```

> [!tip]
> On your PC, two crates save a lot of typing: `thiserror` writes `Display` and `From` for your enums, `anyhow` is the comfortable box for programs.

**→ Challenge: Say What Went Wrong**

### Lab 6.3 — panic: the Emergency Stop

`panic!` ends the program (or the thread). It is for mistakes of the **programmer**, not for wrong input:

```rust
// fails on purpose
fn cut(length: u32, parts: u32) -> u32 {
    assert!(parts > 0, "cut() needs at least one part");
    length / parts
}
println!("{}", cut(100, 4));
println!("{}", cut(100, 0));
```

| Panics when | Doesn't panic |
|---|---|
| `x.unwrap()`, `x.expect("…")` on `None` or `Err` | `?`, `match`, `let … else` |
| `list[i]` with a wrong place | `list.get(i)` |
| `a / 0`, `a - b` below 0 for a `usize` | `checked_div`, `saturating_sub` |
| `&text[0..2]` in the middle of a sign | `text.get(0..2)`, `chars()` |

When is `unwrap` fine? In tests, in a sketch, and where you can prove that it can't fail. Then write the proof: `expect("the list was filled two lines above")`.

**→ Challenge: The Night When the Shop Stood Still**

### Lab 6.4 — Tests

A test is a function with `#[test]`. It belongs in the same file, in a module at the end:

```rust
fn fee(days_late: u32) -> u32 {
    match days_late { 0 => 0, 1..=3 => 20, _ => 80 }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn in_time_is_free() {
        assert_eq!(fee(0), 0);
    }

    #[test]
    fn the_step_after_three_days() {
        assert_eq!(fee(3), 20);
        assert_eq!(fee(4), 80);
    }
}
```

`cargo test` runs them all. `#[cfg(test)]` leaves the module out of the real program.

What does it look like when one fails?

```rust
// fails on purpose
fn half(n: u32) -> u32 { n / 2 }

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn an_odd_number() {
        assert_eq!(half(100), 50);
        assert_eq!(half(75), 38, "75 should round up");
    }
}
```

`left` is what came out, `right` is what you wanted. Now decide who is wrong: the code or the test. Read the rule again, not the code.

A test can also give a `Result`, so `?` works in it. And `#[should_panic(expected = "…")]` checks that something stops:

```rust
fn cut(length: u32, parts: u32) -> u32 {
    assert!(parts > 0, "at least one part");
    length / parts
}

#[test]
#[should_panic(expected = "one part")]
fn zero_parts() {
    cut(10, 0);
}

#[test]
fn errors_are_values() {
    assert!("x".parse::<u32>().is_err());
    assert!(matches!("7".parse::<u32>(), Ok(7)));
}
```

Where are the bugs? At the **borders**. For "1 to 3 days", test 0, 1, 3 and 4. Then the empty list, the odd number, the largest number. A test in the middle finds nearly nothing.

**→ Challenge: Write Tests That Find Something**

### Lab 6.5 — Code That Can Be Tested

A function that looks at the clock itself gives another result every hour. Hand the time in from outside:

```rust
fn greeting(hour: u32) -> &'static str { if hour < 12 { "Good morning" } else { "Good evening" } }
println!("{} / {}", greeting(11), greeting(12));
```

If the code needs the time again and again, hand in the **clock**: something that you can ask. That can be a closure or a trait:

```rust
use std::cell::Cell;

struct Timer<F: Fn() -> u64> { start: u64, now: F }
impl<F: Fn() -> u64> Timer<F> {
    fn new(now: F) -> Self { Timer { start: now(), now } }
    fn seconds(&self) -> u64 { (self.now)() - self.start }
}

let time = Cell::new(1000);
let timer = Timer::new(|| time.get());
time.set(1090);
println!("{}", timer.seconds());
```

`Cell` is a small box whose content may be changed although it is only borrowed. Here it is the clock that you turn by hand. In the real program, you hand in `|| SystemTime::now()…`.

The same goes for the network, for files and for chance: don't let the code fetch them, give them in.

**→ Challenge: A Clock You Can Turn**

> [!try]
> Take one of your solutions from Chapter 5 and write four tests for it: an empty list, one element, both sides of a border. Then build a small bug into the solution. Do your tests see it?
## Chapter 7 — Text, Files, Data

> [!story]
> The label machine prints twelve signs on a strip. For years nobody had a problem with it. Then a carpenter called தமிழரசி rented a plane, and the machine stopped in the middle of the name with a red light. "It cut a letter into pieces," said the repair man. "It thought that every letter is as wide as an A." Mani wrote the name by hand, beautifully, and ordered another machine.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Bytes, Signs, Letters | 7.1 |
| Cut, Search, Build | 7.2 |
| Files | 7.3 |
| Reading Sign by Sign | 7.4 |
| JSON With serde | 7.5 |
| Never Trust Input | 7.6 |

### Lab 7.1 — Bytes, Signs, Letters

A `String` is always correct UTF-8. A sign takes 1 to 4 bytes in it:

```rust
for text in ["Raja", "Café", "தமிழ்", "🔨"] {
    println!("{text}: {} bytes, {} chars", text.len(), text.chars().count());
}
```

| Question | Answer |
|---|---|
| `text.len()` | bytes. Right for memory and HTTP |
| `text.chars()` | signs of Unicode. Right for most rules |
| letters as a person sees them | the crate `unicode-segmentation` |

That's why there is no `text[3]`. And a cut in the middle of a sign stops the program:

```rust
// fails on purpose
let name = "மணி";
println!("{}", &name[0..3]);
println!("{}", &name[0..4]);
```

Safe ways:

```rust
let name = "மணி saw";
println!("{:?} {:?}", name.get(0..4), name.chars().next());
println!("{}", name.chars().take(3).collect::<String>());
println!("{:?}", name.char_indices().nth(4));
```

**→ Challenge: How Long Is a Name?**

### Lab 7.2 — Cut, Search, Build

```rust
let line = "18:05; SAW;;LATE";
println!("{:?}", line.split(';').collect::<Vec<_>>());
println!("{:?}", line.split(';').map(str::trim).filter(|p| !p.is_empty()).collect::<Vec<_>>());
println!("{:?} {:?}", line.split_once(':'), line.find("SAW"));
println!("{:?}", "  a  b c ".split_whitespace().collect::<Vec<_>>());
println!("{:?} {:?}", "/tools/7".strip_prefix("/tools/"), "x".strip_prefix("/"));
println!("{} {}", line.replace(';', "|"), line.to_lowercase().contains("late"));
```

`split(';')` keeps the empty parts, `split_whitespace` doesn't.

To build a text, take one `String` and let it grow:

```rust
use std::fmt::Write;

let mut out = String::new();
for (i, tool) in ["saw", "axe"].iter().enumerate() {
    if i > 0 { out.push_str(", "); }
    write!(out, "{}. {tool}", i + 1).unwrap();
}
out.push('!');
println!("{out}");
println!("{}", ["a", "b", "c"].join("-"));
println!("{}", "saw".chars().rev().collect::<String>());
```

A `char` knows a lot about itself:

```rust
println!("{} {} {}", 'அ'.is_alphabetic(), '7'.is_ascii_digit(), ' '.is_whitespace());
println!("{:?} {:?} {}", '7'.to_digit(10), 'x'.to_digit(10), ('a' as u8 + 2) as char);
```

**→ Challenge: A Short Name for the Label**

### Lab 7.3 — Files

```rust
use std::fs;

fs::write("day.txt", "18:05;SAW;LATE;12\n19:00;AXE;OUT;0\n").unwrap();
let text = fs::read_to_string("day.txt").unwrap();
for (i, line) in text.lines().enumerate() {
    println!("{} {line}", i + 1);
}
match fs::read_to_string("week.txt") {
    Ok(t) => println!("{t}"),
    Err(e) if e.kind() == std::io::ErrorKind::NotFound => println!("there is no such file"),
    Err(e) => println!("something else: {e}"),
}
```

For huge files, don't read everything at once. Go line by line, with a buffer in between:

```rust
use std::fs::File;
use std::io::{BufRead, BufReader, BufWriter, Write};

fn main() -> std::io::Result<()> {
    let mut out = BufWriter::new(File::create("numbers.txt")?);
    for n in 1..=1000 { writeln!(out, "{n}")?; }
    out.flush()?;

    let mut sum = 0;
    for line in BufReader::new(File::open("numbers.txt")?).lines() {
        sum += line?.parse::<u32>().unwrap_or(0);
    }
    println!("{sum}");
    Ok(())
}
```

`main` may give a `Result` too. Then `?` works in it, and an error ends the program with the exit code 1. The file is closed when its owner goes, so there is no `close`.

A slice pattern opens a line with a fixed number of parts:

```rust
for line in ["18:05;SAW;LATE;12", "rain"] {
    let parts: Vec<&str> = line.split(';').collect();
    let [time, tool, .., minutes] = parts[..] else { println!("broken: {line}"); continue };
    println!("{time} {tool} {minutes}");
}
```

**→ Challenge: The Log of the Day**

### Lab 7.4 — Reading Sign by Sign

When `split` isn't enough, walk over the signs yourself. `peekable()` lets you look at the next one without taking it:

```rust
fn tokens(text: &str) -> Vec<String> {
    let mut all = Vec::new();
    let mut signs = text.chars().peekable();
    while let Some(c) = signs.next() {
        if c.is_ascii_digit() {
            let mut number = String::from(c);
            while let Some(d) = signs.next_if(|d| d.is_ascii_digit()) {
                number.push(d);
            }
            all.push(number);
        } else if !c.is_whitespace() {
            all.push(c.to_string());
        }
    }
    all
}
println!("{:?}", tokens("12 + (340*5)"));
```

Before you write such a loop, write down its **states** on paper: outside, in a number, in quotes. For each state: what does each sign do? Every compiler, every JSON reader and every search field starts like this.

**→ Challenge: A Comma Inside of Quotes**

### Lab 7.5 — JSON With serde

JSON isn't in the standard library. Nearly every Rust project takes the crates `serde` and `serde_json` for it. This page has only the standard library, so run this on your PC (`cargo add serde --features derive`, `cargo add serde_json`):

```rust local
use serde::{Deserialize, Serialize};

#[derive(Debug, Serialize, Deserialize)]
struct Tool {
    name: String,
    #[serde(rename = "pricePerDay")]
    price: u32,
    #[serde(default)]
    tags: Vec<String>,
    note: Option<String>,
}

fn main() -> Result<(), serde_json::Error> {
    let tools: Vec<Tool> = serde_json::from_str(r#"[{"name": "saw", "pricePerDay": 20}]"#)?;
    println!("{tools:?}");
    println!("{}", serde_json::to_string_pretty(&tools)?);
    Ok(())
}
```

The type is the rule: a missing `name` or a text in `price` is an error with line and column. `default` fills in what may be missing. The same `struct` can be read from TOML, YAML or CSV with another crate.

> [!mistake]
> **Building JSON with `format!`.** It works until the first name with a `"` in it. Then the file is broken, or somebody has smuggled a field into it.

### Lab 7.6 — Never Trust Input

Everything from outside is a text that somebody typed. Turn it into a good type **once**, at the door. The usual way is the trait `FromStr`, then `parse()` works for your type too:

```rust
use std::str::FromStr;

#[derive(Debug, PartialEq)]
struct Place { shelf: char, number: u8 }

impl FromStr for Place {
    type Err = String;
    fn from_str(text: &str) -> Result<Self, String> {
        let mut signs = text.trim().chars();
        let shelf = signs.next().filter(|c| c.is_ascii_uppercase()).ok_or("begin with a letter A to Z")?;
        let number = signs.as_str().parse().map_err(|_| format!("no number: {:?}", signs.as_str()))?;
        Ok(Place { shelf, number })
    }
}
for text in ["B12", "12", "Bx"] {
    println!("{:?}", text.parse::<Place>());
}
```

A type with a single field that only a check can make is called a **newtype**:

```rust
mod mail {
    #[derive(Debug)]
    pub struct Email(String);
    impl Email {
        pub fn new(raw: &str) -> Option<Email> {
            let clean = raw.trim().to_lowercase();
            (clean.split('@').count() == 2 && !clean.starts_with('@') && !clean.ends_with('@')).then_some(Email(clean))
        }
        pub fn text(&self) -> &str { &self.0 }
    }
}
fn welcome(to: &mail::Email) -> String { format!("Welcome, {}", to.text()) }

for raw in [" Anu@Example.com ", "nobody"] {
    match mail::Email::new(raw) { Some(e) => println!("{}", welcome(&e)), None => println!("no address: {raw}") }
}
```

The field is private, so outside of the module nobody can make a wrong one. `welcome` can't be called with rubbish. The compiler sees to that, for ever.

**→ Challenge: A Booking From Outside**

> [!try]
> Write down five names that could break a form: very long, with an apostrophe, with an emoji, from another script, empty. Run your `short` with each of them.

## Chapter 8 — Boxes, Closures, Iterators

> [!story]
> In the store stands a crate. In it is a box, in the box a tin, in the tin a bag with screws. "How heavy is the crate?" asks the driver. The helper starts to unpack everything. Mani says: "Ask the crate. It weighs itself and asks the box. The box asks the tin." – "And who starts?" – "The screws. They know their weight without asking anybody."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Box: Something on the Heap | 8.1 |
| Rc: Several Owners | 8.2 |
| RefCell: the Rule at Run Time | 8.3 |
| Closures Up Close | 8.4 |
| Your Own Iterators | 8.5 |

### Lab 8.1 — Box: Something on the Heap

The compiler must know how much room a value needs. A type that contains itself would be endless:

```rust
// fails on purpose
enum Formula { Number(i64), Sum(Formula, Formula) }
let f = Formula::Number(1);
```

A `Box` is only a pointer to something on the heap, always of the same size:

```rust
enum Formula {
    Number(i64),
    Sum(Box<Formula>, Box<Formula>),
    Times(Box<Formula>, Box<Formula>),
}
use Formula::*;

fn value(f: &Formula) -> i64 {
    match f {
        Number(n) => *n,
        Sum(a, b) => value(a) + value(b),
        Times(a, b) => value(a) * value(b),
    }
}
let f = Times(Box::new(Number(6)), Box::new(Sum(Box::new(Number(3)), Box::new(Number(4)))));
println!("{}", value(&f));
```

A `Box` has one owner, like everything else. A `Vec<Formula>` in a variant works without a `Box`, because a `Vec` keeps its content on the heap already.

The function has the same form as the data. That's all there is to recursion: one arm that knows the answer, and arms that ask smaller parts.

**→ Challenge: A Box in a Box in a Box**

### Lab 8.2 — Rc: Several Owners

Sometimes a thing really belongs to several. `Rc` counts them:

```rust
use std::rc::Rc;

let plan = Rc::new(String::from("plan of the store"));
let anu = Rc::clone(&plan);
let bala = Rc::clone(&plan);
println!("{} {}", Rc::strong_count(&plan), anu.len());
drop(bala);
println!("{} {}", Rc::strong_count(&plan), Rc::ptr_eq(&plan, &anu));
```

The text exists only once. Write `Rc::clone(&x)` and not `x.clone()`, then everybody sees that nothing large is copied.

Two that hold each other never get to 0. For the way back, there is `Weak`, which doesn't count:

```rust
use std::cell::RefCell;
use std::rc::{Rc, Weak};

struct Shelf { name: String, tools: RefCell<Vec<Rc<Tool>>> }
struct Tool { name: String, home: Weak<Shelf> }

let shelf = Rc::new(Shelf { name: "B".into(), tools: RefCell::new(vec![]) });
let saw = Rc::new(Tool { name: "saw".into(), home: Rc::downgrade(&shelf) });
shelf.tools.borrow_mut().push(Rc::clone(&saw));
println!("{} hangs on {}", saw.name, saw.home.upgrade().map_or("nothing".into(), |s| s.name.clone()));
drop(shelf);
println!("still there: {}", saw.home.upgrade().is_some());
```

**→ Challenge: How Many Hold the Key?**

### Lab 8.3 — RefCell: the Rule at Run Time

"Many look or one changes" is normally checked by the compiler. A `RefCell` checks it while the program runs. So you can change something that you only borrowed:

```rust
use std::cell::RefCell;

struct Door { visits: RefCell<Vec<String>> }
impl Door {
    fn enter(&self, name: &str) { self.visits.borrow_mut().push(name.to_string()); }
}
let door = Door { visits: RefCell::new(vec![]) };
door.enter("Anu");
door.enter("Bala");
println!("{:?}", door.visits.borrow());
```

If you break the rule, it panics:

```rust
// fails on purpose
use std::cell::RefCell;

let till = RefCell::new(5);
let look = till.borrow();
*till.borrow_mut() += 1;
println!("{look}");
```

> [!mistake]
> **Holding a `borrow_mut()` while you call another function.** That one may want to borrow too. Take it, change, let it go, all in one line if possible.

| Type | Several owners? | Changeable through `&`? | Several threads? |
|---|---|---|---|
| `Box<T>` | no | no | yes |
| `Rc<T>` | yes | no | no |
| `Cell<T>`, `RefCell<T>` | no | yes | no |
| `Rc<RefCell<T>>` | yes | yes | no |
| `Arc<Mutex<T>>` | yes | yes | yes (Chapter 9) |

Ask first whether one owner is enough. Mostly it is.

**→ Challenge: Fix It: Already Borrowed**

### Lab 8.4 — Closures Up Close

A closure may use what stands around it. **How** it does so decides its type:

```rust
let price = 20;
let week = |days| days * price;                 // looks: Fn
println!("{} {}", week(7), week(1));

let mut sold = 0;
let mut sell = |n| { sold += n; sold };          // changes: FnMut
sell(3);
println!("{}", sell(4));
println!("{sold}");

let slip = String::from("slip");
let give = move || slip;                         // gives away: FnOnce
println!("{}", give());
```

`move` puts everything that is used into the closure. You need it when the closure lives longer than the place where it was made: in a thread, or when a function returns it:

```rust
fn discount(percent: u32) -> impl Fn(u32) -> u32 {
    move |price| price - price * percent / 100
}
let ten = discount(10);
let half = discount(50);
println!("{} {}", ten(200), half(200));

let rules: Vec<Box<dyn Fn(u32) -> u32>> = vec![Box::new(ten), Box::new(half), Box::new(|p| p.saturating_sub(30))];
println!("{:?}", rules.iter().map(|r| r(200)).min());
```

Each closure has its own secret type. `impl Fn` is one of them, `Box<dyn Fn>` is a box for any of them.

**→ Challenge: Ask Only Once**

### Lab 8.5 — Your Own Iterators

Write `next`, and all the others are a present:

```rust
struct Countdown(u32);
impl Iterator for Countdown {
    type Item = u32;
    fn next(&mut self) -> Option<u32> {
        if self.0 == 0 { return None; }
        self.0 -= 1;
        Some(self.0 + 1)
    }
}
println!("{:?}", Countdown(5).collect::<Vec<_>>());
println!("{:?}", Countdown(9).filter(|n| n % 2 == 1).map(|n| n * n).take(2).collect::<Vec<_>>());
println!("{}", Countdown(4).zip(Countdown(9)).map(|(a, b)| a * b).sum::<u32>());
```

Nothing is calculated before somebody asks. So an iterator may be endless:

```rust
let mut asked = 0;
let found = (1..).inspect(|_| asked += 1).find(|n| n * n > 200);
println!("{found:?} after {asked} looks");
println!("{:?}", std::iter::successors(Some(1u32), |n| n.checked_mul(10)).last());
```

> [!mistake]
> **`list.iter().map(|x| println!("{x}"));`** prints nothing. The compiler warns: *iterators are lazy and do nothing unless consumed.* For doing something with each one, take a `for` loop.

**→ Challenge: An Iterator of Your Own**

> [!try]
> Write a function `fn evens() -> impl Iterator<Item = u32>` without a struct of your own. How short can it get?
## Chapter 9 — Many Things at Once

> [!story]
> Saturday, four counters, one ledger. In the first hour, two helpers read the same line, both wrote "one drill left", and both gave it away. In the second hour, Mani hung a red wooden token on a nail. "Only the one with the token writes in the ledger." It worked well, until one helper went to lunch with the token in the pocket. Now there is a third sentence on the wall: *Take the token. Write. Hang it back at once.*

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Threads and move | 9.1 |
| Borrowing in Threads: scope | 9.2 |
| Channels | 9.3 |
| Arc and Mutex | 9.4 |
| async and await | 9.5 |

> [!tip]
> On this page, threads run **one after the other**, each one when it is started. All results are the same, only the speed isn't. A thread that waits for one that starts later can't work here. On your PC, they really run at the same time.

### Lab 9.1 — Threads and move

```rust
use std::thread;

let shelf = vec![3, 8, 12];
let worker = thread::spawn(move || {
    let sum: i32 = shelf.iter().sum();
    sum * 10
});
println!("{}", worker.join().unwrap());
```

`spawn` starts a thread, `join` waits for its result. Without `join`, `main` may end first, and the thread is simply cut off.

Why `move`? The thread could live longer than the function that started it. A borrow would then point to nothing. So the thread must own what it uses:

```rust
// fails on purpose
use std::thread;

let shelf = vec![3, 8, 12];
let worker = thread::spawn(|| println!("{shelf:?}"));
worker.join().unwrap();
```

And an `Rc` may not go into a thread at all, because its counter isn't safe. The compiler knows that from the type: only what is `Send` may move into another thread. The bugs that others hunt for weeks are not even built here.

**→ Challenge: The Key That Can't Leave the Room**

### Lab 9.2 — Borrowing in Threads: scope

`thread::scope` promises that all threads are done at its end. So they may borrow:

```rust
use std::thread;

let prices = vec![4, 8, 15, 16, 23, 42];
let total: i32 = thread::scope(|s| {
    let workers: Vec<_> = prices.chunks(2).map(|part| s.spawn(move || part.iter().sum::<i32>())).collect();
    workers.into_iter().map(|w| w.join().unwrap()).sum()
});
println!("{total} of {}", prices.len());
```

First `collect` all workers, then `join`. In one chain without `collect`, each would be started and waited for before the next one starts, and nothing would be faster. (Remember: iterators do nothing before they are asked.)

Starting a thread costs some time too. For three additions it isn't worth it. For whole files or pictures it is. The crate `rayon` does this with one word: `par_iter()`.

**→ Challenge: Count the Store With Four Hands**

### Lab 9.3 — Channels

Don't share, send. A channel is a pipe: many may put something in, one takes it out.

```rust
use std::sync::mpsc;
use std::thread;

let (tx, rx) = mpsc::channel();
for counter in 1..=3 {
    let tx = tx.clone();
    thread::spawn(move || {
        tx.send((counter, counter * 100)).unwrap();
    });
}
drop(tx);
let mut all: Vec<(u32, u32)> = rx.iter().collect();
all.sort();
println!("{all:?}");
```

`rx.iter()` ends when **all** senders are gone. That's why the first `tx` is thrown away. If you forget it, the program waits for ever.

The order in which things arrive is chance. If you need one, sort, or send the number along.

**→ Challenge: Both Wait for Ever**

### Lab 9.4 — Arc and Mutex

If several threads must change one thing, it belongs **into** a `Mutex`. `Arc` is the `Rc` for threads:

```rust
use std::sync::{Arc, Mutex};
use std::thread;

let left = Arc::new(Mutex::new(10));
let mut counters = vec![];
for _ in 0..4 {
    let left = Arc::clone(&left);
    counters.push(thread::spawn(move || {
        let mut lent = 0;
        for _ in 0..5 {
            let mut n = left.lock().unwrap();
            if *n > 0 { *n -= 1; lent += 1; }
        }
        lent
    }));
}
let lent: i32 = counters.into_iter().map(|c| c.join().unwrap()).sum();
println!("{lent} lent, {} left", left.lock().unwrap());
```

In other languages, the lock lies beside the data, and one day somebody forgets it. Here, the data is **in** the lock. Without `lock()` you can't even see it. It opens by itself when the guard `n` goes.

> [!mistake]
> **Asking and doing in two locks.** `if *left.lock().unwrap() > 0 { *left.lock().unwrap() -= 1; }` has a hole in the middle: between the two, another one takes the last drill. (In an `if let` or a `match`, it can even wait for itself.) Lock once, ask and change, let go.

Two locks at once can wait for each other for ever, when one thread takes A then B, and the other B then A. Always the same order, or better: only one lock.

| You need | Take |
|---|---|
| one number | `AtomicU32`, `AtomicUsize` with `fetch_add` |
| many read, few write | `RwLock` |
| something made only once | `OnceLock`, `LazyLock` |

**→ Challenge: One Ledger for All Counters**

**→ Challenge: The Repairs Come Back**

### Lab 9.5 — async and await

A thread that waits for the network costs memory and does nothing. A server with 50 000 guests can't have 50 000 threads. With `async`, thousands of tasks share a few threads: when one waits, another one goes on.

An `async fn` gives back a **future**, a plan. It does nothing before somebody asks it:

```rust
use std::pin::pin;
use std::task::{Context, Poll, Waker};

async fn price(tool: &str) -> usize {
    println!("  looking up {tool}");
    tool.len() * 10
}
async fn both() -> usize { price("saw").await + price("drill").await }

let plan = both();
println!("nothing has happened yet");
let mut plan = pin!(plan);
match plan.as_mut().poll(&mut Context::from_waker(Waker::noop())) {
    Poll::Ready(sum) => println!("ready: {sum}"),
    Poll::Pending => println!("not yet, ask me later"),
}
```

You'll never write the lower half yourself. A **runtime** does that, nearly always the crate `tokio`. For your PC:

```rust local
use std::time::Duration;
use tokio::time::{sleep, timeout};

async fn ask(supplier: &str, ms: u64) -> String {
    sleep(Duration::from_millis(ms)).await;
    format!("{supplier} has one")
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(ask("Salem", 300), ask("Erode", 200));   // 300 ms, not 500
    println!("{a}, {b}");

    match timeout(Duration::from_millis(100), ask("Karur", 5000)).await {
        Ok(text) => println!("{text}"),
        Err(_) => println!("Karur doesn't answer"),
    }

    let task = tokio::spawn(async { ask("Namakkal", 50).await });
    println!("{}", task.await.unwrap());
}
```

| Mistake | What happens |
|---|---|
| `.await` forgotten | nothing at all. The compiler warns |
| two `.await` in a row, although both could run at once | twice the time. Take `join!` |
| `std::thread::sleep` or long calculations in a task | it blocks all the others. Take `tokio::time::sleep` or `spawn_blocking` |
| a `MutexGuard` of std held over an `.await` | the compiler refuses it, or the program hangs |
| no `timeout` on a call to the outside | one dead server, and your tasks pile up |

> [!try]
> In Lab 9.4, put `println!` with the number of the counter into the loop. What is the order here on the page? Copy it to your PC and start it five times.

## Chapter 10 — Finding Bugs

> [!story]
> The till is wrong by a few rupees, every evening. The helper checks everything at once: the coins, the drawer, the ledger, the lamp. Mani takes one sheet, folds it in the middle and adds up only the upper half. It's right. Then the upper half of the lower half. Right. After five folds, three lines are left, and one of them says 30, where the slip says 03. "I didn't search for the mistake," says Mani. "I searched for the places where it isn't."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read What Rust Tells You | 10.1 |
| Look Inside With dbg! | 10.2 |
| The Six Steps | 10.3 |
| Bugs the Compiler Doesn't See | 10.4 |

### Lab 10.1 — Read What Rust Tells You

Errors from the **compiler** come first. Start with the topmost one, the others are often only its children. These are the ones that you'll meet most:

| Number | Means | Usual way out |
|---|---|---|
| E0382 | used after it was moved | borrow with `&`, or `clone` |
| E0502, E0499 | changing while somebody looks | change the order, make the borrow shorter |
| E0505 | gave it away while somebody looks | the same |
| E0308 | wrong type | read "expected … found …" slowly |
| E0277 | this type can't do that | a trait is missing: `derive`, or `T: …` |
| E0106 | where does this borrow come from? | `'a`, or an owned type |
| E0373 | a closure lives longer than its borrow | `move` |

A **panic** happens in the running program. It tells you the reason, the file and the line:

```rust
// fails on purpose
fn third(list: &[u32]) -> u32 { list[2] }

let shelf = vec![4, 8];
println!("the shelf has {} tools", shelf.len());
println!("{}", third(&shelf));
```

The line where it stops is where the mistake was **noticed**. It was often made somewhere else: who called `third` with a list that is too short? On your PC, `RUST_BACKTRACE=1 cargo run` shows the whole way of the calls. Read it from the top and look for the first line that is from **you**.

**→ Challenge: Read the Crash**

### Lab 10.2 — Look Inside With dbg!

`dbg!` prints a value with its line and its own text, and gives the value back. So you can put it in the middle of a calculation:

```rust
fn fee(days: i32, price: i32) -> i32 {
    dbg!(days - 3).max(0) * dbg!(price / 2)
}
println!("{}", fee(5, 35));
```

One look, and you see that 35 / 2 became 17. In a chain, `inspect` does the same:

```rust
let sum: u32 = ["4", "x", "6"].iter()
    .inspect(|t| println!("in: {t}"))
    .filter_map(|t| t.parse::<u32>().ok())
    .inspect(|n| println!("  number: {n}"))
    .sum();
println!("{sum}");
```

Write into your output *what* you see: `println!("after sorting: {list:?}")`. Ten naked numbers don't help anybody. `{:#?}` prints large things over several lines.

On your PC, you can set a **breakpoint** in VS Code (extension CodeLLDB): the program stops there, and you see all values.

### Lab 10.3 — The Six Steps

1. **See it.** Make the bug happen again. Without that, you'll never know whether it is gone.
2. **Make it small.** Fewer data, fewer lines. A list with two elements in place of 2000.
3. **Say what you expect.** "Here `low` should be 3." Only then can you be wrong.
4. **Halve.** Look in the middle. Is it right there? Then the bug is behind it.
5. **Change one thing,** and only one. Then look again.
6. **Write a test** that would have found it. Then look for the same mistake in other places.

An example. The bill for 3 days should be 60, and it is 40:

```rust
fn bill(from: u32, to: u32, price: u32) -> u32 {
    let days = to - from;
    days * price
}
println!("{}", bill(10, 12, 20));
```

From the 10th to the 12th, a customer has the saw on three days: 10, 11, 12. The bug isn't in the calculation, it is in the sentence "how many days are that?". Count it with your fingers for a small case, then write `to - from + 1`.

**→ Challenge: Fix It: The Shelf in the Wrong Order**

### Lab 10.4 — Bugs the Compiler Doesn't See

Rust takes many bugs away. Not these:

```rust
println!("{:?}", { let mut v = vec!["10", "9", "2"]; v.sort(); v });   // texts, not numbers
println!("{}", (0.1 + 0.2) * 10.0 == 3.0);                              // f64
println!("{}", 70_000u32 as u16);                                       // `as` cuts
println!("{}", 5 / 2 * 2);                                              // divided too early
println!("{:?}", [3, 1, 2].iter().rev().collect::<Vec<_>>());           // rev isn't sorting
```

| Smell | Look for |
|---|---|
| one too many, one missing | `..` or `..=`, `<` or `<=` |
| works with small numbers only | `as`, the type is too small |
| a wrong sum, only sometimes | rounding, dividing first |
| every second one is missed | a list that is changed while a loop counts through it |
| a panic with an empty list | `len() - 1`, `[0]`, `max().unwrap()` |
| stands still | a lock taken twice, a sender that is still alive, a loop whose counter stands |
| an error that nobody sees | `let _ =`, `.ok()`, `unwrap_or_default()` in the wrong place |

The best place to look is always the one of which you say: "it can't be there".

**→ Challenge: Fix It: Every Second One Survives**

**→ Challenge: Fix It: The Till Is Never Right**

> [!try]
> Build a bug into one of your old programs: only one sign. Go away, drink a tea, come back and find it with the six steps. Or let a friend hide it.

## Chapter 11 — A Server

> [!story]
> On the phone, everybody asks the same three things. *What do you have? Is the drill free? Please keep it for me.* Mani makes a slip for each kind of question. On top stands what the caller wants to do, below it to what, and at the bottom the details. The answer goes on a slip too, with a number first: 200, here it is. 404, we don't have such a thing. 409, somebody was faster. "Now it doesn't matter who picks up the phone," says Mani. "Not even whether it's a person."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Unsafe Numbers From Outside | 11.1 |
| HTTP Is Only Text | 11.2 |
| Routes and Handlers | 11.3 |
| An API With Rules | 11.4 |
| A Real Server With axum | 11.5 |
| Store, Protect, Put Online | 11.6 |

### Lab 11.1 — Unsafe Numbers From Outside

The number in a request was typed by anybody. Say with the type what may come in, and convert only with a question:

```rust
fn amount(text: &str) -> Result<u16, String> {
    let n: i64 = text.trim().parse().map_err(|_| "not a number".to_string())?;
    let n = u16::try_from(n).map_err(|_| format!("{n} is out of range"))?;
    if n == 0 { return Err("at least 1".into()); }
    Ok(n)
}
for t in ["3", "0", "-1", "70000", "three"] {
    println!("{t}: {:?}", amount(t));
}
```

With `n as u16`, the 70000 would have become 4464, and nobody would have noticed.

**→ Challenge: Which Number Fits?**

### Lab 11.2 — HTTP Is Only Text

A browser sends this, with `\r\n` at the end of each line, and an empty line before the content:

```rust
let raw = "POST /tools?shelf=B HTTP/1.1\r\nHost: annai.example\r\nContent-Length: 14\r\n\r\n{\"name\":\"saw\"}";

let (head, body) = raw.split_once("\r\n\r\n").unwrap();
let mut lines = head.lines();
let first: Vec<&str> = lines.next().unwrap().split(' ').collect();
println!("{first:?}");
for line in lines {
    let (name, value) = line.split_once(": ").unwrap();
    println!("{} = {value}", name.to_lowercase());
}
println!("{body} ({} bytes)", body.len());
```

| Part | Is for |
|---|---|
| method | what to do: `GET` reads, `POST` makes new, `PUT` replaces, `PATCH` changes a part, `DELETE` deletes |
| path | to what: `/tools/7` |
| query | how: `?shelf=B&page=2` |
| headers | about the request: who, what kind of content. Upper and lower case don't matter |
| body | the content |

The whole thing over a real network, only with the standard library. That needs your PC:

```rust local
use std::io::{BufRead, BufReader, Write};
use std::net::TcpListener;

fn main() -> std::io::Result<()> {
    let listener = TcpListener::bind("127.0.0.1:3000")?;
    println!("http://127.0.0.1:3000");
    for stream in listener.incoming() {
        let mut stream = stream?;
        let mut first = String::new();
        BufReader::new(&stream).read_line(&mut first)?;
        let body = format!("You asked: {}", first.trim());
        write!(stream, "HTTP/1.1 200 OK\r\nContent-Length: {}\r\n\r\n{body}", body.len())?;
    }
    Ok(())
}
```

**→ Challenge: Read a Request**

### Lab 11.3 — Routes and Handlers

A **handler** is a function: request in, answer out. A **router** finds the right one. With slice patterns, the simplest router is a `match`:

```rust
fn route(method: &str, path: &str) -> (u16, String) {
    let parts: Vec<&str> = path.split('/').filter(|p| !p.is_empty()).collect();
    match (method, parts.as_slice()) {
        ("GET", []) => (200, "welcome".into()),
        ("GET", ["tools"]) => (200, "all tools".into()),
        ("GET", ["tools", id]) => match id.parse::<u32>() {
            Ok(n) => (200, format!("tool number {n}")),
            Err(_) => (400, format!("{id} is no number")),
        },
        (_, [] | ["tools"] | ["tools", _]) => (405, "not with this method".into()),
        _ => (404, "nothing here".into()),
    }
}
for (m, p) in [("GET", "/"), ("GET", "/tools/7"), ("GET", "/tools/x"), ("PUT", "/tools"), ("GET", "/boats")] {
    println!("{m} {p}: {:?}", route(m, p));
}
```

| Number | Says |
|---|---|
| 200, 201, 204 | here it is; made; done, nothing to say |
| 400, 422 | your request is broken; readable, but against the rules |
| 401, 403 | who are you?; I know you, but no |
| 404, 405, 409 | not there; not with this method; doesn't fit with what is there |
| 429 | too fast |
| 500 | my mistake |

**→ Challenge: Your Own Little Router**

### Lab 11.4 — An API With Rules

Keep the rules apart from HTTP. A `Shop` knows nothing about numbers like 409. It says what went wrong, and one single place turns that into an answer:

```rust
#[derive(Debug)]
enum ShopError { Unknown, AlreadyLent { to: String } }

struct Shop { tools: Vec<(String, Option<String>)> }
impl Shop {
    fn lend(&mut self, id: usize, to: &str) -> Result<&str, ShopError> {
        let (name, holder) = self.tools.get_mut(id).ok_or(ShopError::Unknown)?;
        if let Some(h) = holder { return Err(ShopError::AlreadyLent { to: h.clone() }); }
        *holder = Some(to.to_string());
        Ok(name)
    }
}
fn answer(result: Result<&str, ShopError>) -> (u16, String) {
    match result {
        Ok(name) => (200, name.to_string()),
        Err(ShopError::Unknown) => (404, "no such tool".into()),
        Err(ShopError::AlreadyLent { .. }) => (409, "already lent".into()),
    }
}
let mut shop = Shop { tools: vec![("saw".into(), None)] };
println!("{:?}", answer(shop.lend(0, "Anu")));
println!("{:?}", answer(shop.lend(0, "Bala")));
println!("{:?}", answer(shop.lend(9, "Bala")));
```

Two good things come from that. You can test the rules without a server. And the name of the customer (`to`) stays inside: what goes out is decided in one place.

**→ Challenge: The Tool API**

### Lab 11.5 — A Real Server With axum

`axum` is the usual choice. `cargo add axum tokio --features tokio/full`, `cargo add serde --features derive`. You know all the parts already:

```rust local
use axum::extract::{Path, State};
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use std::collections::BTreeMap;
use std::sync::{Arc, Mutex};

#[derive(Clone, Serialize)]
struct Tool { id: u32, name: String, lent_to: Option<String> }

#[derive(Deserialize)]
struct Loan { name: String }

type Shop = Arc<Mutex<BTreeMap<u32, Tool>>>;

enum ApiError { Unknown, AlreadyLent }

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        match self {
            ApiError::Unknown => (StatusCode::NOT_FOUND, "no such tool"),
            ApiError::AlreadyLent => (StatusCode::CONFLICT, "already lent"),
        }
        .into_response()
    }
}

async fn all(State(shop): State<Shop>) -> Json<Vec<Tool>> {
    Json(shop.lock().unwrap().values().cloned().collect())
}

async fn lend(State(shop): State<Shop>, Path(id): Path<u32>, Json(loan): Json<Loan>) -> Result<Json<Tool>, ApiError> {
    let mut shop = shop.lock().unwrap();
    let tool = shop.get_mut(&id).ok_or(ApiError::Unknown)?;
    if tool.lent_to.is_some() { return Err(ApiError::AlreadyLent); }
    tool.lent_to = Some(loan.name);
    Ok(Json(tool.clone()))
}

#[tokio::main]
async fn main() {
    let saw = Tool { id: 1, name: "saw".into(), lent_to: None };
    let shop: Shop = Arc::new(Mutex::new(BTreeMap::from([(1, saw)])));
    let app = Router::new()
        .route("/tools", get(all))
        .route("/tools/{id}/loan", post(lend))
        .with_state(shop);
    let listener = tokio::net::TcpListener::bind("127.0.0.1:3000").await.unwrap();
    axum::serve(listener, app).await.unwrap();
}
```

Try it from a second window:

```bash
curl localhost:3000/tools
curl -X POST localhost:3000/tools/1/loan -H 'Content-Type: application/json' -d '{"name":"Anu"}'
```

What the handler wants stands in its parameters. If the JSON is broken or the id is no number, axum answers with 4xx before your code runs.

| Part of axum | You built it yourself in |
|---|---|
| `Router`, `Path` | Lab 11.3 |
| `Json<Loan>` | Labs 7.5 and 7.6 |
| `State<Arc<Mutex<…>>>` | Lab 9.4 |
| `IntoResponse` for your error | Lab 11.4 |

### Lab 11.6 — Store, Protect, Put Online

**Store.** With `sqlx` and PostgreSQL or SQLite. The values never go into the text of the SQL, they go in with `bind`:

```rust local
let tool: Option<(i64, String)> = sqlx::query_as("SELECT id, name FROM tools WHERE name = $1")
    .bind(&name)
    .fetch_optional(&pool)
    .await?;
```

**Protect.** Before a server is open to the world:

| Danger | Answer |
|---|---|
| SQL put together from texts | `bind`, always |
| passwords as text | the crate `argon2` |
| one user reads the data of another | ask in **each** handler: is it theirs? |
| a thousand tries in a second | a limit for each client |
| secrets in the code | environment variables: `std::env::var("DATABASE_URL")` |
| a known hole in a crate | `cargo audit` |

A limit needs only a map from the client to its last times:

```rust
use std::collections::{HashMap, VecDeque};

struct Doorman { max: usize, visits: HashMap<String, VecDeque<u64>> }
impl Doorman {
    fn may_enter(&mut self, who: &str, now: u64) -> bool {
        let times = self.visits.entry(who.to_string()).or_default();
        while times.front().is_some_and(|t| now - t >= 60) { times.pop_front(); }
        if times.len() >= self.max { return false; }
        times.push_back(now);
        true
    }
}
let mut door = Doorman { max: 2, visits: HashMap::new() };
println!("{:?}", [0, 10, 20, 61].map(|t| door.may_enter("Anu", t)));
```

**→ Challenge: Not a Thousand Times a Second**

**Put online.** A Rust server is one single file without anything around it. That makes the container small:

```dockerfile
FROM rust:1 AS build
WORKDIR /app
COPY . .
RUN cargo build --release

FROM debian:stable-slim
COPY --from=build /app/target/release/shop /usr/local/bin/shop
USER nobody
CMD ["shop"]
```

In a container, listen on `0.0.0.0` and not on `127.0.0.1`, otherwise nobody from outside gets in. And before each release: `cargo fmt --check`, `cargo clippy -- -D warnings`, `cargo test`.

> [!try]
> Add `DELETE /tools/{id}/loan` to the axum server: the tool comes back. What do you answer if it wasn't lent at all? Decide, write the test first, then the code.

## Chapter 12 — Build It Alone

> [!story]
> One morning a note lies on the counter. *I'm visiting my sister for a week. You know everything. Mani.* On the first day, the helper picks up the phone five times to ask, and puts it down again each time. On the second day, twice. On Friday a customer says: "The one from the shop told me that the blade has to go this way round." It takes a moment until the helper understands who is meant.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From an Empty File | 12.1 |
| Three Projects | 12.2 |
| Read Foreign Code | 12.3 |
| Where to Go From Here | 12.4 |

### Lab 12.1 — From an Empty File

You know all the parts now. What is hard is the first line. This order helps, and it works without any help from a machine:

1. **Say it.** One sentence: what goes in, what comes out?
2. **Two examples by hand.** One normal, one strange (empty, broken, a tie).
3. **The types.** Which `struct`, which `enum`? Who **owns** the data? In Rust, this is half of the work.
4. **Empty functions.** Only names, parameters and results, with `todo!()` in them. If that compiles, your plan holds.
5. **Fill one,** the smallest. Run it. Then the next.
6. **Break it.** Empty, huge, negative, twice the same.

```rust
struct Loan { tool: String, days: u32 }

fn read(line: &str) -> Option<Loan> {
    let (tool, days) = line.split_once(';')?;
    Some(Loan { tool: tool.trim().to_string(), days: days.trim().parse().ok()? })
}
fn report(loans: &[Loan]) -> String {
    let Some(longest) = loans.iter().max_by_key(|l| l.days) else { return "nothing lent".into() };
    format!("{} loans, longest: {} ({} days)", loans.len(), longest.tool, longest.days)
}

let loans: Vec<Loan> = ["saw; 3", "rubbish", "axe;9"].iter().filter_map(|l| read(l)).collect();
println!("{}", report(&loans));
println!("{}", report(&[]));
```

> [!tip]
> Stuck for 20 minutes? Say aloud what the program does, line by line, to a chair. Then write the smallest program that shows only the problem. In most cases you'll find it while doing that.

### Lab 12.2 — Three Projects

There are no steps here any more, only what has to come out. Take a sheet of paper first.

**→ Challenge: Project: The Report of the Week**

**→ Challenge: Project: The Calculator at the Counter**

**→ Challenge: Project: The Lending Shop**

### Lab 12.3 — Read Foreign Code

At work you read ten times more than you write. Read in this order: the tests, the types, the names of the functions, and only then the lines. In Rust, ask on top of that:

| See | Ask |
|---|---|
| `unwrap()`, `expect`, `[i]` | can that come from outside? |
| `as` | can it get cut off? |
| `clone()` | why? Who should own it? |
| `let _ =`, `.ok()` | who gets to know about the error? |
| `lock()` | how long is it held? Is asked and changed in the same lock? |
| `format!` with SQL or a path | what if there is a `'` or a `..` in it? |
| `unsafe` | where is the comment that proves why it is right? |

`unsafe { … }` switches on a few things that the compiler can't check, like raw pointers. Libraries need it. You will write years of good Rust without it.

**→ Challenge: Final Check: Review This Code**

### Lab 12.4 — Where to Go From Here

**→ Challenge: Final Check: An Empty File**

If you did this one without looking anything up, you can program in Rust.

Ideas for a project of your own, from small to large:

- a command line tool that finds doubled files (`clap` for the arguments)
- a tiny `grep` that searches a folder with several threads
- a server that shortens links, with axum and SQLite
- a small game with `macroquad` or `bevy`
- a part of a website in Rust, with `wasm-bindgen`

And to go deeper: [The Rust Book](https://doc.rust-lang.org/book/) for everything in peace, [Rustlings](https://rustlings.rust-lang.org/) for many small repairs, [Rust by Example](https://doc.rust-lang.org/rust-by-example/) for looking up.

> [!try]
> Take a program that you once wrote in another language, and write it again in Rust. Don't translate line by line. Begin with the question from Chapter 3: who owns what?
