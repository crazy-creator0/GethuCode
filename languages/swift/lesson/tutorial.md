# Swift: From the First Line to an App and a Server

Swift is the language of iPhone, iPad and Mac apps, and it runs on servers as well. It is strict where mistakes are expensive, and friendly everywhere else. Everything on this page is built by the **real** Swift compiler, inside of your browser. The first start downloads about 70 MB, after that a program needs about a second.

## Chapter 1 — First Steps

> [!story]
> Raja Talkies in Madurai has one screen, 240 seats and a ticket counter that is older than the city's first traffic light. When Kavi took over the counter, the old owner gave a single piece of advice: "Never guess. If a guest asks for seat C12, look. If you don't know the price, say it. Most trouble in this house started with somebody who was sure." Swift is built on the same idea. It lets you write quickly, but it doesn't let you guess.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Swift Is Good At | 1.1 |
| Your First Program | 1.2 |
| let, var and Types | 1.3 |
| Read, Check, Print | 1.4 |
| Numbers and Money | 1.5 |

### Lab 1.1 — What Swift Is Good At

| | JavaScript | Kotlin | Swift |
|---|---|---|---|
| Typical use | web pages | Android apps, servers | iPhone and Mac apps, servers |
| Checked before it runs | no | yes | yes |
| "Nothing" | `undefined` and `null`, everywhere | only in types with `?` | only in types with `?` |
| A list with a second name | the same list | the same list | a **copy** |

The last line is the special thing about Swift. Most of your data are values, and nobody can change them behind your back. You will meet this idea in every chapter.

On a Mac, take [Xcode](https://developer.apple.com/xcode/) from the App Store. It is the only way to build iPhone apps yourself. On Windows and Linux, you get the language without the Apple parts from [swift.org](https://www.swift.org/install/), together with an extension for VS Code. In the terminal:

```bash
swiftc hello.swift && ./hello    # one file
swift package init --type executable
swift run                        # a project
swift test
```

> [!tip]
> You need no Mac for this course. The language, the tests, the async code and the server part run on this page. What needs an iPhone is in Chapter 10, and the logic behind it you can try here as well.

### Lab 1.2 — Your First Program

```swift
// Text after // is only for people
print("Vanakkam, Raja Talkies!")
print("no line ", terminator: "")
print("end")
print("seats:", 240, "screens:", 1)
```

No `main`, no semicolons. A file called `main.swift` starts at the top and runs down to the end.

Now a mistake:

```swift
// fails on purpose
print("Seats: " + 240)
prnt("ready")
```

> [!mistake]
> **Reading only "error".** The compiler gives the file, the line, the column, and a small arrow under the place. `cannot find 'prnt' in scope` means: I don't know this name. Nine of ten times it is a typo. And note that *nothing* was printed. A program with an error isn't even built.

Python and JavaScript find such mistakes while the program runs, maybe on a Sunday evening with a full house. Swift finds them **before**. That feels strict at first, and later you will miss it everywhere else.

### Lab 1.3 — let, var and Types

```swift
let house = "Raja Talkies"
var sold = 180
sold = sold + 12
sold += 3
print("\(house) sold \(sold) of 240 seats, \(240 - sold) are free")
```

| Word | Means | Take it |
|---|---|---|
| `let` | gets its value once | nearly always |
| `var` | can get a new value | only when it really changes |

`\( … )` puts a value into a text. Any calculation can stand in it.

You didn't write a type, but there is one. The compiler finds it out from the value, and it never changes:

```swift
// fails on purpose
var sold = 180
sold = "many"
print(sold)
```

You can write the type yourself:

```swift
let film: String = "Malar"
let seats: Int = 240
let hours: Double = 2.5
let full: Bool = false
let row: Character = "C"
print(film, seats, hours, full, row)
print(type(of: seats), type(of: "text"), type(of: [1, 2]))
```

And now the special thing. What is a second name for a list?

```swift
let morning = ["Malar", "Night Bus"]
var evening = morning
evening.append("Monsoon")
print(morning)
print(evening)
```

`evening` is a **copy**. In Java, Python or JavaScript, both names would show three films. Swift does it with lists, dictionaries, sets, texts and all your own `struct` types. (It is still fast: the real copying happens only when somebody changes something.)

**→ Challenge: Two Names, How Many Lists?**

### Lab 1.4 — Read, Check, Print

`readLine()` gives the next line of the input, or `nil` when there is no more. `nil` is the word for "nothing".

```swift
// input:   Malar ; 14 
import Foundation

let line = readLine() ?? ""
let parts = line.components(separatedBy: ";").map { $0.trimmingCharacters(in: .whitespaces) }
print(parts)
print(parts[0].uppercased())
```

`??` means "or, if there is nothing". `components` cuts a text into a list, `trimmingCharacters` takes away the spaces at both ends. Both come from **Foundation**, a large library that belongs to Swift. Without the `import` in the first line, they don't exist.

From text to number:

```swift
print(Int("14") ?? -1)
print(Int("fourteen") ?? -1)
print(Double("12.5") ?? -1)
print(Int(" 14") ?? -1)
```

`Int("fourteen")` is no crash. It is `nil`, and Swift makes you decide what then happens. The usual way:

```swift
// input: many
let text = readLine() ?? ""
if let people = Int(text), people > 0 {
    print("Free seats: \(240 - people)")
} else {
    print("Please type a number.")
}
```

`if let people = Int(text)` goes in only when there is a value, and inside, `people` is a normal number. After the comma you can ask more. Chapter 3 is all about this.

For columns, fill up the texts:

```swift
import Foundation

print("[" + "A1".padding(toLength: 6, withPad: " ", startingAt: 0) + "]")
print(String(format: "%5d|%-5d|%03d", 42, 42, 7))
print(String(format: "%.2f rupees, %d %%", 12.5, 18))
print(String(repeating: "=", count: 20))
```

| Sign in `format` | Meaning |
|---|---|
| `%d` | a whole number, `%5d` with 5 places, `%03d` with zeros in front |
| `%.2f` | a `Double` with 2 digits after the dot |
| `%@` | a text |
| `%%` | the percent sign itself |

**→ Challenge: The Sign at the Door**

### Lab 1.5 — Numbers and Money

```swift
print(7 / 2)
print(7 % 2)
print(7.0 / 2)
print(-7 / 2, -7 % 2)
```

An `Int` divided by an `Int` stays an `Int`, and what comes after the dot is cut off.

Swift never mixes types by itself. This is the first wall for many:

```swift
// fails on purpose
let seats = 240
let price = 1.5
print(seats * price)
```

Say what you want:

```swift
import Foundation

let seats = 240
let price = 1.5
print(Double(seats) * price)
print(Int(2.9), Int(-2.9), (2.5).rounded())
```

And don't take a `Double` for money:

```swift
print(0.1 + 0.2)
print(0.1 + 0.2 == 0.3)
let paise = 10 + 20
print(paise == 30)
```

A `Double` can't hold 0.1 exactly, just as you can't write 1/3 with digits. Count the smallest coin in an `Int`, and put the dot in only when you print.

An `Int` has an end. Other languages start again below zero, without a word. Swift stops:

```swift
// fails on purpose
let seats = Int8("120") ?? 0
let more = Int8("10") ?? 0
print(seats, more)
print(seats + more)
```

A stop is unpleasant. A till that shows minus two billion rupees is worse.

> [!tip]
> On a Mac, an iPhone or a server, an `Int` goes up to about 9 quintillion (64 bits). The compiler on this page makes programs for the browser, and there it ends at 2,147,483,647 (32 bits). For larger numbers write `Int64`, which is the same everywhere.

**→ Challenge: Money in the Smallest Coin**

> [!try]
> Print a small ticket: the film, the seat and the price in columns, with a line of `-` above and below. Then change the price from 150 to 1500 and see if your columns still fit.

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> On Friday at six, the queue goes around the corner. Kavi looks at each face for half a second: child, student, grandmother, and the right price is on the ticket. "How do you do it?" asks the new helper. "I don't think," says Kavi. "I have a small list in my head, from top to bottom, and I take the first line that fits." The hard part, Kavi adds, was to make the list so that nobody falls between two lines.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if and switch | 2.1 |
| Loops and Ranges | 2.2 |
| Arrays | 2.3 |
| Dictionaries and Sets | 2.4 |
| filter, map, reduce | 2.5 |

### Lab 2.1 — if and switch

```swift
// input: 236
let sold = Int(readLine() ?? "") ?? 0
if sold == 240 {
    print("sold out")
} else if sold >= 230 {
    print("only \(240 - sold) left")
} else {
    print("come in")
}
let sign = sold == 240 ? "closed" : "open"
print(sign)
```

No brackets around the question, but the braces are a must. The question must be a `Bool`: `if sold` doesn't exist in Swift.

`switch` is much stronger than in other languages:

```swift
for hour in [9, 12, 17, 23, 30] {
    switch hour {
    case 0..<12: print(hour, "morning show")
    case 12, 13: print(hour, "lunch, closed")
    case 14...23: print(hour, "evening show")
    default: print(hour, "no such hour")
    }
}
```

It takes the **first** line that fits, and then it is done. No `break` is needed. And it must handle every value, otherwise the program isn't built.

`if` and `switch` can also give a value:

```swift
let age = 7
let group = switch age {
case ..<3: "free"
case 3...12: "child"
default: "adult"
}
print(group)
```

| Range | Has in it |
|---|---|
| `3...12` | 3 to 12, both ends |
| `3..<12` | 3 to 11 |
| `..<3` | everything below 3 |
| `60...` | 60 and more |

**→ Challenge: Who Pays What?**

### Lab 2.2 — Loops and Ranges

```swift
for row in ["A", "B", "C"] { print(row, terminator: " ") }
for number in 1...3 { print(number, terminator: " ") }
for number in (1...3).reversed() { print(number, terminator: " ") }
for minute in stride(from: 0, to: 60, by: 15) { print(minute, terminator: " ") }
print()

var people = 100
var weeks = 0
while people < 240 {
    people += people / 4
    weeks += 1
}
print("full after \(weeks) weeks")
```

`continue` goes to the next round, `break` leaves the loop. When there are two loops, give the outer one a name:

```swift
search: for row in ["A", "B", "C"] {
    for seat in 1...10 {
        if row == "B" && seat == 4 {
            print("found \(row)\(seat)")
            break search
        }
    }
}
```

> [!mistake]
> **A range that runs backwards.** `1...count` crashes when `count` is 0, because a range can't end before it starts. `0..<count` is fine: from 0 to 0 it is empty. This crash comes only on the day when the list is empty, so it often comes late.

**→ Challenge: The Day With No Shows**

### Lab 2.3 — Arrays

```swift
var queue = ["Ana", "Bo", "Cy"]
queue.append("Di")
queue.insert("Eve", at: 0)
print(queue, queue.count)
print(queue[1], queue.first ?? "-", queue.last ?? "-")
let gone = queue.removeFirst()
print(gone, queue)
print(queue.contains("Bo"), queue.firstIndex(of: "Cy") ?? -1)
print(queue[0..<2], queue.prefix(10).count, queue.suffix(1))
```

The first place is 0. A place that isn't there stops the program:

```swift
// fails on purpose
let queue = ["Ana", "Bo"]
print(queue.first ?? "nobody")
print(queue[2])
```

`first` and `last` give `nil` for an empty list, and `prefix(10)` takes at most 10. Prefer them to numbers.

If you need the place as well:

```swift
let films = ["Malar", "Night Bus"]
for (i, film) in films.enumerated() { print(i + 1, film) }
for (film, hour) in zip(films, [18, 21]) { print(film, "at", hour) }
print(["b", "c", "a"].sorted(), [3, 1, 2].sorted(by: >), [3, 1, 2].max() ?? 0)
```

`sorted()` gives a **new** list. `sort()` changes the one you have, so that one must be a `var`.

**→ Challenge: Fix It: Where Is the Last Row?**

### Lab 2.4 — Dictionaries and Sets

A dictionary finds a value by its key:

```swift
var prices = ["Malar": 150, "Night Bus": 120]
prices["Monsoon"] = 180
prices["Night Bus"] = nil
print(prices["Malar"] ?? 0, prices["Titanic"] ?? 0, prices.count)
for (film, price) in prices.sorted(by: { $0.key < $1.key }) { print(film, price) }
```

`prices["Titanic"]` is `nil`, not a crash. Setting `nil` removes the entry. And a dictionary has **no order**, it can be another one at each start. So sort when you print.

Counting is one line:

```swift
var votes: [String: Int] = [:]
for film in ["Malar", "Monsoon", "Malar"] { votes[film, default: 0] += 1 }
print(votes["Malar"]!, votes["Monsoon"]!)
```

A `Set` has each value only once and answers "is it in there?" at once, no matter how large it is:

```swift
var taken: Set = ["A1", "A2"]
print(taken.insert("A2").inserted, taken.insert("B1").inserted)
print(taken.contains("A1"), taken.count)
print(taken.intersection(["A1", "C9"]), taken.subtracting(["A1", "A2"]))
```

### Lab 2.5 — filter, map, reduce

```swift
let sales = [("Malar", 12), ("Night Bus", 0), ("Monsoon", 30)]
print(sales.filter { $0.1 > 0 }.map { $0.0 })
print(sales.map { $0.1 }.reduce(0, +))
print(sales.contains { $0.1 == 0 }, sales.allSatisfy { $0.1 < 100 })
print(sales.first { $0.1 > 10 }!.0)
```

The part in braces is a small function without a name, a **closure**. `$0` is its first value, `$1` the second one. When it gets longer, give the value a name:

```swift
let words = ["Malar;12", "rubbish", "Monsoon;30"]
let numbers = words.compactMap { word in
    word.split(separator: ";").count == 2 ? Int(word.split(separator: ";")[1]) : nil
}
print(numbers)
```

| Function | Gives |
|---|---|
| `filter` | those that fit |
| `map` | something new for each one |
| `compactMap` | like `map`, without the `nil` ones |
| `reduce(0, +)` | one value out of all |
| `sorted { $0 < $1 }` | an order: `true` when the first one comes before |
| `Dictionary(grouping: list) { … }` | groups by a key |

```swift
let shows = ["18 Malar", "18 Monsoon", "21 Malar"]
let byHour = Dictionary(grouping: shows) { $0.prefix(2) }
for hour in byHour.keys.sorted() { print(hour, byHour[hour]!.count) }
```

Sort by two things: first ask if the first one differs.

```swift
let votes = [("Monsoon", 3), ("Malar", 5), ("Ghost", 3)]
let best = votes.sorted { $0.1 != $1.1 ? $0.1 > $1.1 : $0.0 < $1.0 }
print(best.map { $0.0 })
```

**→ Challenge: Which Film Fills the House?**

> [!try]
> Take the last example and add a film with 5 votes. Say aloud where it will stand, then run it.

## Chapter 3 — Functions and Optionals

> [!story]
> A man phones: "Is there a seat for the late show?" The helper looks at the empty field on the plan and says "Yes, I think so." Kavi takes the phone: "One moment. The field is empty, that can mean free, or nobody wrote it down." They check, and it was the second one. Later Kavi draws a small question mark into every field that isn't sure. "An empty field lies. A question mark doesn't."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Functions With Labels | 3.1 |
| The Question Mark in the Type | 3.2 |
| if let, guard let | 3.3 |
| The Exclamation Mark | 3.4 |
| Functions as Values | 3.5 |
| Closures Remember | 3.6 |

### Lab 3.1 — Functions With Labels

```swift
func price(of film: String, tickets: Int = 1) -> Int {
    let one = film == "Malar" ? 150 : 120
    return one * tickets
}
print(price(of: "Malar", tickets: 3))
print(price(of: "Night Bus"))
```

A parameter has a name for the caller (`of`) and one for the inside (`film`). So a call reads like a sentence. `_` means: no name in the call.

```swift
func double(_ n: Int) -> Int { n * 2 }
func ends(_ numbers: [Int]) -> (low: Int, high: Int) { (numbers.min() ?? 0, numbers.max() ?? 0) }
func total(_ prices: Int...) -> Int { prices.reduce(0, +) }

print(double(21))
let result = ends([4, 9, 2])
print(result.low, result.high)
print(total(150, 150, 80))
```

If the body is one expression, `return` can be left out. Several values come back as a **tuple**.

Parameters are `let`. If a function shall change the variable of its caller, both sides must say so:

```swift
func sell(_ count: Int, from free: inout Int) -> Bool {
    if count > free { return false }
    free -= count
    return true
}
var free = 5
print(sell(3, from: &free), free)
print(sell(3, from: &free), free)
```

### Lab 3.2 — The Question Mark in the Type

`Int` always has a number in it. `Int?` has a number **or** `nil`. These are two different types:

```swift
// fails on purpose
let price: Int? = Int("150")
print(price + 10)
```

The compiler won't let you use it before you have looked inside. The tools:

```swift
let phones = ["Anu": "98400", "Bala": ""]
let anu: String? = phones["Anu"]
let cem: String? = phones["Cem"]

print(anu ?? "no phone")
print(cem ?? "no phone")
print(anu?.count ?? 0, cem?.count ?? 0)
print(anu == nil, cem == nil)
```

| Sign | Means |
|---|---|
| `x ?? y` | the value of `x`, or `y` if it is `nil` |
| `x?.count` | go on if there is something, otherwise the whole chain is `nil` |
| `x!` | "I am sure." Crashes if you are wrong |

If you print an optional directly, you see `Optional("98400")`. That is a hint: here, you haven't opened it yet.

**→ Challenge: What Comes Out of the Chain?**

### Lab 3.3 — if let, guard let

```swift
let phones = ["Anu": "98400"]
for name in ["Anu", "Cem"] {
    if let phone = phones[name] {
        print("call \(phone)")
    } else {
        print("\(name) has no phone")
    }
}
```

Inside of the braces, `phone` is a `String` without a question mark. You can open several at once, and add conditions:

```swift
let row: Int? = 3, seat: Int? = 12
if let row, let seat, seat <= 20 {
    print("row \(row), seat \(seat)")
}
```

`guard let` is the same, turned around: throw out what doesn't fit, and go on with the rest. The value stays there until the end of the function.

```swift
func ticket(_ text: String) -> String {
    let parts = text.split(separator: " ")
    guard parts.count == 2 else { return "two words, please" }
    guard let count = Int(parts[1]), count > 0 else { return "how many?" }
    return "\(count) x \(parts[0])"
}
print(ticket("Malar 3"))
print(ticket("Malar"))
print(ticket("Malar three"))
```

After `else`, the function **must** end: `return`, `throw`, or in a loop `continue` or `break`. The normal way stays on the left side, without a tower of braces. Most Swift functions start with one or two guards.

**→ Challenge: Whom Do We Call?**

**→ Challenge: Read a Seat Number**

### Lab 3.4 — The Exclamation Mark

```swift
// fails on purpose
let prices = ["Malar": 150]
print(prices["Malar"]!)
print(prices["Titanic"]!)
```

`!` opens the optional without asking. If it is `nil`, the program is over. Not an error that somebody could catch, the whole app is gone.

> [!mistake]
> **Writing `!` because the compiler complains.** The compiler asked: "What if it is `nil`?" and the `!` answers: "Then crash." Xcode even offers it as a quick repair. Ask yourself what should really happen, and write that: a replacement with `??`, or a `guard`.

When is `!` right? When `nil` would mean that the program itself is broken, for example `URL(string: "https://example.com")!` with a fixed text. Never with data from outside.

**→ Challenge: One Sign That Can Stop Everything**

### Lab 3.5 — Functions as Values

A function can be stored, given to others and returned. Its type is what goes in and what comes out:

```swift
func half(_ price: Int) -> Int { price / 2 }
let rule: (Int) -> Int = half
let minusTen: (Int) -> Int = { price in price - 10 }

print(rule(300), minusTen(300))
let rules = [half, minusTen, { $0 }]
print(rules.map { $0(300) })
```

If the last parameter is a function, it can stand behind the brackets. That is how `filter { … }` works, and you can build the same:

```swift
func measure(_ name: String, _ work: () -> Int) -> Int {
    print("start \(name)")
    let result = work()
    print("end \(name)")
    return result
}
let sum = measure("adding") {
    (1...100).reduce(0, +)
}
print(sum)
```

**→ Challenge: The Best Discount Wins**

### Lab 3.6 — Closures Remember

```swift
func counter() -> () -> Int {
    var count = 0
    return {
        count += 1
        return count
    }
}
let door = counter()
let bar = counter()
print(door(), door(), door())
print(bar())
```

`counter` has ended long ago, but its `count` is still alive, because the closure needs it. Each call of `counter()` makes a new one.

Closures are the exception to the rule from Chapter 1: a second name for a closure is the **same** closure.

If a function keeps the closure for later, for example in a list, the parameter needs the word `@escaping`. It tells the caller: this lives longer than my call.

```swift
var later: [() -> Void] = []
func remember(_ work: @escaping () -> Void, in list: inout [() -> Void]) { list.append(work) }

remember({ print("sweep the hall") }, in: &later)
remember({ print("lights off") }, in: &later)
print("the film runs")
for work in later { work() }
```

**→ Challenge: A Machine That Numbers Tickets**

> [!try]
> Write a function `twice(_ work: () -> Void)` that calls `work` two times, and use it with braces behind the call. Then change it to `times(_ n: Int, _ work: (Int) -> Void)`.

## Chapter 4 — Types That Hold Together

> [!story]
> There are two ways to tell the projectionist about a change. You can write a new sheet: then each of you has a paper, and both can be different. Or you write on the board in the hall: there is only one, and everybody sees the change at once, also the ones who shouldn't. "Paper for facts," says Kavi, "the board for things that have a life of their own." In Swift, the paper is called `struct`, and the board is called `class`.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| struct | 4.1 |
| class, and When to Take It | 4.2 |
| enum With Values | 4.3 |
| Protocols and Extensions | 4.4 |
| Generics | 4.5 |
| Memory: Who Holds Whom | 4.6 |

### Lab 4.1 — struct

```swift
struct Ticket {
    let film: String
    var seat: String
    var price = 150

    var label: String { "\(film) \(seat)" }

    func isMoreExpensive(than other: Ticket) -> Bool { price > other.price }

    mutating func move(to seat: String) {
        self.seat = seat
    }
}

var ticket = Ticket(film: "Malar", seat: "A1")
let old = ticket
ticket.move(to: "C12")
print(ticket.label, old.label)
print(ticket)
```

You get `Ticket(film:seat:price:)` for free. `label` is **computed**: it isn't stored but calculated at each question, so it can never be out of date. A method that changes something needs `mutating`, and works only with a `var`.

Rules belong into the type:

```swift
struct Seat {
    let row: Int
    let number: Int

    init?(row: Int, number: Int) {
        guard (1...10).contains(row), (1...20).contains(number) else { return nil }
        self.row = row
        self.number = number
    }
}
print(Seat(row: 3, number: 12) != nil, Seat(row: 99, number: 1) != nil)
```

`init?` may say `nil`. So there is no `Seat` with a wrong number anywhere in the program.

What others shouldn't touch is `private`. `private(set) var` can be read from outside, but only the type itself changes it.

### Lab 4.2 — class, and When to Take It

```swift
class Screen {
    var film: String
    init(film: String) { self.film = film }
}
let hall = Screen(film: "Malar")
let sameHall = hall
sameHall.film = "Monsoon"
print(hall.film)
print(hall === sameHall, hall === Screen(film: "Monsoon"))
```

A class is a **reference**: both names mean the one object. `===` asks exactly that. Note that `hall` is a `let` and still changes. The name is locked, not the object.

| Take | When |
|---|---|
| `struct` | nearly always: data, results, settings, the state of a screen |
| `class` | there is really only one, and all must see the same: a connection, a cache |
| `actor` | like a class, but used by several tasks at once (Chapter 8) |

A class can inherit from another one. In Swift this is rare, because protocols do it better. Write `final class` when nobody should inherit.

**→ Challenge: Copy or the Same Thing?**

**→ Challenge: A Hall That Can't Be Oversold**

### Lab 4.3 — enum With Values

```swift
enum Day: String, CaseIterable {
    case friday, saturday, sunday
}
print(Day.allCases.map { $0.rawValue })
print(Day(rawValue: "sunday") == .sunday, Day(rawValue: "monday") == nil)
```

That is nice. This is strong: each case can bring its own data.

```swift
enum Show {
    case planned(hour: Int)
    case running(minutesLeft: Int)
    case cancelled(reason: String)
}

func board(_ show: Show) -> String {
    switch show {
    case .planned(let hour): "starts at \(hour)"
    case .running(let left) where left < 10: "nearly over"
    case .running(let left): "\(left) minutes left"
    case .cancelled(let reason): "cancelled: \(reason)"
    }
}
for show in [Show.planned(hour: 18), .running(minutesLeft: 5), .running(minutesLeft: 60), .cancelled(reason: "no power")] {
    print(board(show))
}
```

A show can't be planned *and* cancelled, and a planned one has no reason. With four variables (`hour?`, `minutesLeft?`, `reason?`, `isCancelled`) all these nonsense states would be possible, and somebody would build them.

There is no `default` here, on purpose. When a new case is added, the compiler shows every `switch` that doesn't know it yet.

By the way: `Int?` is an enum too, with the cases `.none` and `.some(5)`.

If only one case is interesting:

```swift
enum Show { case planned(hour: Int), cancelled }
let show = Show.planned(hour: 18)
if case .planned(let hour) = show { print("at", hour) }
```

**→ Challenge: Three Ways to Pay**

### Lab 4.4 — Protocols and Extensions

A protocol says what something must be able to do:

```swift
protocol Bookable {
    var name: String { get }
    func book(_ count: Int) -> String
}
struct Cinema: Bookable {
    let name = "Raja"
    func book(_ count: Int) -> String { "\(count) seats at \(name)" }
}
struct Boat: Bookable {
    let name = "Vaigai"
    func book(_ count: Int) -> String { "\(count) places on \(name)" }
}
let all: [any Bookable] = [Cinema(), Boat()]
for one in all { print(one.book(2)) }
```

An **extension** adds something to a type, even to one that isn't yours:

```swift
extension Int {
    var rupees: String { "Rs \(self / 100).\(self % 100 < 10 ? "0" : "")\(self % 100)" }
}
extension Array where Element == Int {
    var average: Double { isEmpty ? 0 : Double(reduce(0, +)) / Double(count) }
}
print(12005.rupees, [4, 5].average)
```

Both together are the Swift way: put the shared work into an extension of the protocol, and every type that fits gets it.

Some protocols you will use every day. Often one word is enough, and Swift writes the code:

```swift
struct Seat: Hashable, Comparable, CustomStringConvertible {
    var row: Int
    var number: Int
    var description: String { "R\(row)S\(number)" }
    static func < (a: Seat, b: Seat) -> Bool { (a.row, a.number) < (b.row, b.number) }
}
let seats = [Seat(row: 2, number: 1), Seat(row: 1, number: 9), Seat(row: 1, number: 9)]
print(seats.sorted(), Set(seats).count, seats[1] == seats[2])
```

| Protocol | You get |
|---|---|
| `Equatable` | `==` |
| `Hashable` | can be in a `Set` or be a key |
| `Comparable` | `<`, `sorted()`, `max()` |
| `CustomStringConvertible` | your own text in `print` |
| `Codable` | to JSON and back (Chapter 7) |
| `Identifiable` | an `id`, for lists in SwiftUI |

**→ Challenge: Everything That Has a Price**

### Lab 4.5 — Generics

One type for all kinds of content. The name in `< >` is a place for a type:

```swift
struct Stack<Element> {
    private var items: [Element] = []
    var top: Element? { items.last }
    mutating func push(_ x: Element) { items.append(x) }
    mutating func pop() -> Element? { items.popLast() }
}
var films = Stack<String>()
films.push("Malar")
films.push("Monsoon")
print(films.pop() ?? "-", films.top ?? "-")

func largest<T: Comparable>(_ list: [T]) -> T? {
    var best = list.first
    for x in list { if let b = best, x > b { best = x } }
    return best
}
print(largest([3, 9, 2]) ?? 0, largest(["a", "c", "b"]) ?? "-")
```

`T: Comparable` says: any type, as long as it can be compared. Without it, `x > b` wouldn't compile.

You will also read `some` and `any`: `some Bookable` is one certain type that fits (the compiler knows which), `any Bookable` is a box where anything that fits can lie. Take `some` when it works.

**→ Challenge: Undo and Redo for Anything**

### Lab 4.6 — Memory: Who Holds Whom

An object of a class lives as long as a name points to it. Swift counts. At zero, the object is thrown away at once:

```swift
class Projector {
    let name: String
    init(_ name: String) { self.name = name; print(name, "on") }
    deinit { print(name, "off") }
}
var first: Projector? = Projector("old one")
let second = first
first = nil
print("still there:", second?.name ?? "-")
do {
    let short = Projector("small one")
    print("using", short.name)
}
print("end")
```

There is only one way to break it: two objects that hold each other. Then both counts never get to zero. The way out is `weak`:

```swift
class Hall {
    var watcher: Watcher?
    deinit { print("hall gone") }
}
class Watcher {
    weak var hall: Hall?
    deinit { print("watcher gone") }
}
func evening() {
    let hall = Hall()
    let watcher = Watcher()
    hall.watcher = watcher
    watcher.hall = hall
}
evening()
```

Closures hold what they use, too. If an object keeps a closure that uses the object itself, write `[weak self]`:

```swift
class Bar {
    var orders = 0
    var onOrder: (() -> Void)?
    init() {
        onOrder = { [weak self] in self?.orders += 1 }
    }
    deinit { print("bar closed after \(orders) orders") }
}
func evening() {
    let bar = Bar()
    bar.onOrder?()
    bar.onOrder?()
}
evening()
```

> [!tip]
> With `struct` and `enum` you never have to think about this. One more reason to take them first.

**→ Challenge: Who Says Goodbye?**

> [!try]
> Take the word `weak` out of the second example and run it. Nothing is printed: that is what a memory leak looks like. Quiet.

## Chapter 5 — Data Structures and Algorithms

> [!story]
> A family has lost a toy elephant somewhere in 240 seats. The helper wants to look under every chair, twice, to be sure. Kavi asks three questions: "Which row? Did you change seats? Was it still there after the break?" After that, six chairs are left. "Searching is mostly the art of not looking," says Kavi, and hands over the elephant.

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

```swift
func pairs(_ n: Int) -> Int { var steps = 0; for i in 0..<n { for _ in 0..<i { steps += 1 } }; return steps }
func halves(_ n: Int) -> Int { var steps = 0, rest = n; while rest > 1 { rest /= 2; steps += 1 }; return steps }

for n in [10, 100, 1000] {
    print("\(n): one loop \(n), pairs \(pairs(n)), halving \(halves(n))")
}
```

| Name | Ten times more data means | Typical |
|---|---|---|
| O(1) | the same work | `dictionary[key]`, `list[5]` |
| O(log n) | a few steps more | binary search |
| O(n) | 10 times | one loop |
| O(n log n) | a bit more than 10 times | sorting |
| O(n²) | **100** times | a loop in a loop |

Some short lines are hidden loops: `list.contains(x)`, `list.firstIndex(of: x)`, `list.removeFirst()`, `list.insert(x, at: 0)`, and `text.count` too. Inside of another loop, they make O(n²) out of O(n).

### Lab 5.2 — Remember What You Saw

Which film comes twice first? Don't compare all with all. Walk once and remember:

```swift
func firstDouble(_ films: [String]) -> String? {
    var seen: Set<String> = []
    for film in films {
        if !seen.insert(film).inserted { return film }
    }
    return nil
}
print(firstDouble(["Malar", "Ghost", "Monsoon", "Ghost", "Malar"]) ?? "none")
print(firstDouble(["Malar"]) ?? "none")
```

If you need to know *where* you saw it, take a dictionary: the value is the key, its place is the value. Then "did I see the missing part, and where?" is one step.

> [!mistake]
> **First putting in, then asking.** Then each element finds itself. Ask first, put in afterwards.

**→ Challenge: Two Things for One Voucher**

### Lab 5.3 — A Window That Slides

Which three days in a row were the best? Don't add up three numbers each time. One comes in, one goes out:

```swift
let guests = [4, 9, 2, 7, 8, 1]
var sum = guests.prefix(3).reduce(0, +)
var best = sum
for end in 3..<guests.count {
    sum += guests[end] - guests[end - 3]
    best = max(best, sum)
    print("days \(end - 2) to \(end): \(sum)")
}
print("best:", best)
```

A window can also grow and shrink. The end goes forward one step at a time. The start follows only when a rule is broken:

```swift
func longest(_ prices: [Int], atMost limit: Int) -> Int {
    var start = 0, sum = 0, best = 0
    for end in prices.indices {
        sum += prices[end]
        while sum > limit {
            sum -= prices[start]
            start += 1
        }
        best = max(best, end - start + 1)
    }
    return best
}
print(longest([3, 1, 2, 5, 1, 1, 1], atMost: 7))
```

A loop in a loop, and still O(n)! `start` only goes forward, so in total it can't make more steps than there are prices.

**→ Challenge: The Longest Run of Different Films**

### Lab 5.4 — Half, Half, Half

In a sorted list, look in the middle and throw one half away. A million elements need 20 looks.

Most people get this wrong the first time. The help is one sentence that stays true in every round. Here: *everything before `low` is too small, everything from `high` on is big enough*.

```swift
func firstBig(_ sorted: [Int], _ limit: Int) -> Int {
    var low = 0
    var high = sorted.count
    while low < high {
        let middle = (low + high) / 2
        print("  \(low) to \(high), looking at \(middle)")
        if sorted[middle] < limit { low = middle + 1 } else { high = middle }
    }
    return low
}
print(firstBig([3, 6, 6, 9, 12, 15], 7))
print(firstBig([], 7))
```

At the end `low` and `high` meet, and that is the answer. If nothing is big enough, it is `count`, one place behind the end.

**→ Challenge: Fix It: The Search That Skips One**

### Lab 5.5 — Sort First, Then Walk

Problems with times get easy when they are in order. How many people are in the house at most?

```swift
let visits = [(10, 40), (20, 30), (30, 60), (35, 50)]
var events: [(time: Int, change: Int)] = []
for (from, to) in visits {
    events.append((from, 1))
    events.append((to, -1))
}
events.sort { ($0.time, $0.change) < ($1.time, $1.change) }
var inside = 0, most = 0
for event in events {
    inside += event.change
    most = max(most, inside)
    print(event.time, inside)
}
print("at most", most)
```

At second 30, one goes and one comes. The order `(time, change)` puts the `-1` first, so they are never counted together. Such a small decision is where most bugs in time code live.

**→ Challenge: When Can We Clean the Hall?**

### Lab 5.6 — Stack, Queue, Heap

A **stack** gives you the last one first. An array is a perfect stack: `append` and `popLast`.

```swift
func balanced(_ text: String) -> Bool {
    let partner: [Character: Character] = [")": "(", "]": "[", "}": "{"]
    var open: [Character] = []
    for c in text {
        if partner.values.contains(c) { open.append(c) }
        else if let p = partner[c], open.popLast() != p { return false }
    }
    return open.isEmpty
}
print(["(a[1])", "(a[1)]", "(("].map(balanced))
```

A **queue** gives you the first one first. Careful: `removeFirst()` moves all the others one place forward. For a large queue, leave them and move a number instead:

```swift
struct Queue<Element> {
    private var items: [Element] = []
    private var head = 0
    var isEmpty: Bool { head == items.count }
    mutating func add(_ x: Element) { items.append(x) }
    mutating func next() -> Element? {
        guard head < items.count else { return nil }
        head += 1
        return items[head - 1]
    }
}
var queue = Queue<String>()
queue.add("Ana")
queue.add("Bo")
print(queue.next() ?? "-", queue.next() ?? "-", queue.next() ?? "-", queue.isEmpty)
```

A **heap** always gives you the most urgent one, while new ones keep coming. Swift has none built in. (Apple has one in the package `swift-collections`.) You will build it yourself, and then it is no secret any more:

```text
place:   0  1  2  3  4
         2  5  3  9  6          2
                              5   3
                             9 6
children of i: 2i+1 and 2i+2,  parent of i: (i-1)/2
```

There is only one rule: a parent comes before its children. Two brothers can stand in any order. That is less than sorted, and so it is cheaper to keep: a new one climbs up, at most one step per floor. A million elements have 20 floors.

**→ Challenge: Build Your Own Heap**

### Lab 5.7 — Graphs

Places and ways between them are a graph. Walk in rings: first all that are one step away, then all that are two steps away. The first time you reach a place, you came the shortest way.

```swift
let ways = ["Door": ["Hall", "Bar"], "Bar": ["Kitchen"], "Hall": ["Kitchen", "Stage"], "Kitchen": ["Yard"], "Stage": [], "Yard": []]

func steps(from start: String) -> [String: Int] {
    var distance = [start: 0]
    var ring = [start]
    while !ring.isEmpty {
        var next: [String] = []
        for place in ring {
            for neighbour in ways[place] ?? [] where distance[neighbour] == nil {
                distance[neighbour] = distance[place]! + 1
                next.append(neighbour)
            }
        }
        ring = next
    }
    return distance
}
let all = steps(from: "Door")
for place in all.keys.sorted() { print(place, all[place]!) }
```

This is called **breadth-first search**. A map made of squares is a graph as well: the neighbours are up, down, left and right.

> [!mistake]
> **Marking a place when you take it out, not when you put it in.** Until then, it comes into the list many times. With no mark at all, a circle in the map means a loop without an end.

**→ Challenge: The Shortest Way to the Exit**

### Lab 5.8 — Dynamic Programming

Some questions fall apart into smaller ones of the same kind. How many ways are there up a stair of n steps, one or two at a time? The last move came from n-1 or from n-2:

```swift
func slow(_ n: Int, _ calls: inout Int) -> Int {
    calls += 1
    return n <= 1 ? 1 : slow(n - 1, &calls) + slow(n - 2, &calls)
}

func quick(_ n: Int) -> Int {
    var ways = [1, 1]
    for i in stride(from: 2, through: n, by: 1) { ways.append(ways[i - 1] + ways[i - 2]) }
    return ways[n]
}
var calls = 0
let ways = slow(22, &calls)
print(ways, "with \(calls) calls")
print(quick(22), quick(40))
```

The first one answers the same questions again and again. The second one writes each answer down. Three questions lead you to the table:

1. What does one place in the table mean? Say it in a sentence.
2. Which smaller places does it need?
3. What do I know from the start?

Here is one with a choice in it. You can't take two neighbours, and want the largest sum:

```swift
func largest(_ rooms: [Int]) -> Int {
    var before = 0, best = 0
    for room in rooms {
        (before, best) = (best, max(best, before + room))
    }
    return best
}
print(largest([5, 9, 5, 1, 8]))
```

For each room there are two ways: leave it out (the best stays), or take it (then the neighbour is out). Only two numbers are needed, not the whole table.

**→ Challenge: Films for a Rented Evening**

> [!try]
> Take `largest` with a pencil: write `before` and `best` for each room. Which rooms were taken in the example? Then change the function so that it also gives back the rooms.

## Chapter 6 — Errors and Tests

> [!story]
> "The machine doesn't work," says a guest. "What does it say?" asks Kavi. "Something with an error." Kavi walks over. The display says: *Paper is empty.* It was a repair of ten seconds, but the queue had been waiting for ten minutes. Since then there is a sign on the wall of the office: "Say what is wrong, say it at once, and say it to somebody who can do something."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| throw, try, catch | 6.1 |
| Who Should Catch It? | 6.2 |
| defer: What Must Happen | 6.3 |
| Tests | 6.4 |
| Code That Can Be Tested | 6.5 |

### Lab 6.1 — throw, try, catch

```swift
enum MachineError: Error {
    case noPaper
    case badCoin(value: Int)
}

func printTicket(coin: Int, paper: Int) throws -> String {
    guard paper > 0 else { throw MachineError.noPaper }
    guard [5, 10].contains(coin) else { throw MachineError.badCoin(value: coin) }
    return "ticket for \(coin)"
}

for (coin, paper) in [(10, 5), (3, 5), (10, 0)] {
    do {
        let ticket = try printTicket(coin: coin, paper: paper)
        print(ticket)
    } catch MachineError.badCoin(let value) {
        print("no coins of \(value), please")
    } catch {
        print("stopped: \(error)")
    }
}
```

`throws` stands in the head of the function: everybody can see that it can fail. `try` stands at the call: here, the way can end. You can't forget it, the compiler asks for it.

| You write | If it fails |
|---|---|
| `try f()` in a `do` | the `catch` is next |
| `try f()` in a function with `throws` | the error goes on to the caller |
| `try? f()` | you get `nil`, and the reason is gone |
| `try! f()` | the program crashes |

`nil` or an error? If there is only one reason and it is normal ("no such film"), return an optional. If the caller needs the reason, throw.

**→ Challenge: Say What Went Wrong**

### Lab 6.2 — Who Should Catch It?

Not the function that finds the problem. It doesn't know if there is a person, a web page or a report behind it. The one that can **do** something catches it:

```swift
enum LoadError: Error { case missing(String), broken(line: Int) }

func read(_ name: String) throws -> [String] {
    guard name == "today" else { throw LoadError.missing(name) }
    return ["18;Malar", "21"]
}
func parse(_ lines: [String]) throws -> [String] {
    try lines.enumerated().map { i, line in
        let parts = line.split(separator: ";")
        guard parts.count == 2 else { throw LoadError.broken(line: i + 1) }
        return String(parts[1])
    }
}
func show(_ name: String) {
    do {
        print(try parse(read(name)))
    } catch LoadError.missing(let name) {
        print("There is no programme for \(name).")
    } catch LoadError.broken(let line) {
        print("Line \(line) is broken, please call the office.")
    } catch {
        print("Something went wrong: \(error)")
    }
}
show("today")
show("monday")
```

`read` and `parse` know nothing of `print`. The errors walk through them by themselves.

You can also say *which* errors are possible. Then the `catch` knows all of them:

```swift
enum DoorError: Error { case locked, tooEarly(minutes: Int) }

func open(at hour: Int) throws(DoorError) -> String {
    if hour < 17 { throw .tooEarly(minutes: (17 - hour) * 60) }
    return "open"
}
do {
    print(try open(at: 18))
    print(try open(at: 15))
} catch {
    switch error {
    case .locked: print("locked")
    case .tooEarly(let minutes): print("\(minutes) minutes to go")
    }
}
```

And when an error shall be stored or handed on like a value, put it into a `Result`:

```swift
enum FormError: Error { case empty }
func name(_ text: String) -> Result<String, FormError> {
    text.isEmpty ? .failure(.empty) : .success(text.capitalized)
}
import Foundation
for text in ["anu", ""] {
    switch name(text) {
    case .success(let name): print("hello \(name)")
    case .failure(let error): print("error: \(error)")
    }
}
```

> [!mistake]
> **`try?` and an empty `catch { }`.** Both throw the reason away. Weeks later somebody asks why the report is empty, and there is no trace. If you really want to go on, write the error down at least.

**→ Challenge: The Error Nobody Hears**

### Lab 6.3 — defer: What Must Happen

`defer` runs when the block is left, no matter on which way:

```swift
enum FilmError: Error { case torn }

func play(_ film: String) throws {
    print("lights off")
    defer { print("lights on") }
    if film == "old" { throw FilmError.torn }
    print("playing \(film)")
}
try? play("Malar")
try? play("old")
```

Write it directly behind the line that opened something. Then nobody forgets it when a new `return` is added later. Several `defer` run in the opposite order: the last one first.

For things that must be true if the program is right, there are other words:

| Word | Use |
|---|---|
| `throw` | can happen in a good program: no network, wrong input |
| `precondition(x > 0, "why")` | a mistake of the programmer. Stops the program |
| `assert(…)` | the same, but only in the version for developers |
| `fatalError("why")` | we should never be here |

### Lab 6.4 — Tests

A test is a small function that calls your code and says what must come out. Swift brings the library **Swift Testing** with it:

```swift
import Testing

func price(age: Int, day: String) -> Int {
    if age < 3 { return 0 }
    return day == "Tuesday" ? 100 : 150
}

@Test func babiesAreFree() {
    #expect(price(age: 2, day: "Friday") == 0)
    #expect(price(age: 3, day: "Friday") == 150)
}

@Test("Tuesday is cheap", arguments: [3, 30, 90])
func tuesday(age: Int) {
    #expect(price(age: age, day: "Tuesday") == 100)
}
```

On your PC, the tests are in the folder `Tests`, and `swift test` runs them all. On this page they run when the code has `import Testing`.

What does it look like when one fails?

```swift
// fails on purpose
import Testing

func half(_ price: Int) -> Int { price / 2 }

@Test func halfOfAnOddPrice() {
    #expect(half(100) == 50)
    #expect(half(75) == 38)
}
```

It shows the expression **and** the values in it. Now you have to decide who is wrong, the code or the test. Read the rule again, not the code.

More tools: `try #require(x)` opens an optional and stops this test if it is `nil`. `#expect(throws: MyError.self) { try f() }` checks that an error comes.

```swift
import Testing

enum SeatError: Error, Equatable { case none }
func seat(_ text: String) throws -> Int {
    guard let n = Int(text) else { throw SeatError.none }
    return n
}

@Test func readsNumbers() throws {
    let first = try #require(["7", "8"].first)
    #expect(try seat(first) == 7)
    #expect(throws: SeatError.none) { try seat("x") }
}
```

Where are the bugs? At the **borders**. For the rule "from 3 years on", test 2 and 3. Then the empty list, the zero, the negative number, the odd number, the last one. A test in the middle finds nearly nothing.

**→ Challenge: Write Tests That Find Something**

### Lab 6.5 — Code That Can Be Tested

This function can't be tested, because it gives something else every hour:

```swift
import Foundation

func greeting() -> String {
    Calendar.current.component(.hour, from: Date()) < 12 ? "Good morning" : "Good evening"
}
print(["Good morning", "Good evening"].contains(greeting()))
```

The clock is inside. Take it out, and give it in from outside:

```swift
func greeting(hour: Int) -> String { hour < 12 ? "Good morning" : "Good evening" }
print(greeting(hour: 11), "/", greeting(hour: 12))
```

The same goes for the network, the file, chance. Don't let the code fetch them. **Give them in**, as a value, a closure or a protocol:

```swift
protocol Mail { func send(_ text: String, to: String) }

struct Reminder {
    let mail: any Mail
    let now: () -> Int
    func run(_ shows: [(name: String, start: Int)]) {
        for show in shows where show.start - now() == 60 { mail.send("Starts in an hour", to: show.name) }
    }
}

final class FakeMail: Mail {
    var sent: [String] = []
    func send(_ text: String, to: String) { sent.append(to) }
}
let mail = FakeMail()
Reminder(mail: mail, now: { 1000 }).run([("Anu", 1060), ("Bala", 1061)])
print(mail.sent)
```

In the real program, `mail` sends letters, and `now` is the real clock. In the test, you turn the clock with your hand, and nobody gets a letter.

**→ Challenge: A Clock You Can Turn**

> [!try]
> Take one of your solutions from Chapter 5 and write four tests for it: an empty list, a list with one element, both sides of a border. Then build a small bug into the solution. Do your tests see it?

## Chapter 7 — Text, Files, JSON

> [!story]
> The old display above the door has room for eleven letters. "RAJA TALKIE" it said for thirty years, because somebody had counted wrong. When the new one came, a guest called தமிழரசி won the first prize, and the display cut the name in the middle of a letter. Nobody could read it. "A name isn't a row of boxes," said Kavi, and called the company.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Is a Letter? | 7.1 |
| Cut and Search | 7.2 |
| Patterns With Regex | 7.3 |
| Files | 7.4 |
| JSON With Codable | 7.5 |
| Dates and Times | 7.6 |
| Never Trust Input | 7.7 |

### Lab 7.1 — What Is a Letter?

```swift
for text in ["Raja", "Café", "தமிழ்", "👨‍👩‍👧"] {
    print(text, text.count, text.unicodeScalars.count, text.utf8.count)
}
```

| View | Counts | Use |
|---|---|---|
| `text.count` | letters as a person sees them | display, limits in a form |
| `text.unicodeScalars` | the signs of Unicode | rarely |
| `text.utf8` | bytes | files, network |

In many languages, the family is 8 or 5 "letters" long, and cutting tears it apart. Swift does the right thing. The price: letters have different sizes, so there is no `text[3]`:

```swift
// fails on purpose
let name = "Malar"
print(name[3])
```

Nearly always, you don't need it. Take `first`, `last`, `prefix(3)`, `suffix(2)`, `dropFirst()`, or a loop. If you really need places, make an array: `let letters = Array(name)`.

```swift
let name = "Malar"
print(name.prefix(3), name.suffix(2), name.dropFirst(), Array(name)[3])
print(String(name.reversed()), name.contains("ala"), name.hasPrefix("Ma"))
```

**→ Challenge: How Long Is a Name?**

### Lab 7.2 — Cut and Search

```swift
let line = "18:05;A;;LATE;12"
print(line.split(separator: ";"))
print(line.split(separator: ";", omittingEmptySubsequences: false).count)
print(line.split(separator: ";", maxSplits: 1))
print("a  b c".split(separator: " ").joined(separator: "-"))
```

`split` leaves out empty parts. For a sentence this is nice, for a table it is a bug: a column is missing, and all others move to the left.

What you get are `Substring`s, windows into the old text. To keep one, make a real text of it: `String(part)`.

```swift
import Foundation

let text = "Malar starts at 18:05"
print(text.replacingOccurrences(of: "18:05", with: "18:15"))
if let place = text.range(of: "at ") { print(text[place.upperBound...]) }
print("  Anu \n".trimmingCharacters(in: .whitespacesAndNewlines) + "|")
print("MALAR".lowercased() == "malar", "malar kodi".capitalized)
print(["b", "A", "c"].sorted { $0.lowercased() < $1.lowercased() })
```

**→ Challenge: Shorten a Name for the Display**

### Lab 7.3 — Patterns With Regex

Between two `/` stands a pattern. The compiler checks it, and the parts in brackets come out with names and types:

```swift
let line = "18:05 Malar, hall 2"
let pattern = /(?<hour>\d{1,2}):(?<minute>\d{2})\s+(?<film>[^,]+), hall (\d+)/
if let m = line.wholeMatch(of: pattern) {
    print(m.hour, m.minute, m.film, m.4)
}
print("a1b22c333".matches(of: /\d+/).map { $0.output })
print("too   many    spaces".replacing(/\s+/, with: " "))
```

| Sign | Fits |
|---|---|
| `\d`, `\s`, `.` | a digit, a space, any sign |
| `[a-z]`, `[^,]` | one of these, none of these |
| `+`, `*`, `?`, `{2,4}` | how often |
| `( )`, `(?<name> )` | a part that you want to have |
| `\.` | a real dot |

`firstMatch` finds the pattern somewhere in the text, `wholeMatch` wants the whole text. For checking input you nearly always want the second one:

```swift
print("abc 42".firstMatch(of: /\d+/) != nil, "abc 42".wholeMatch(of: /\d+/) != nil)
```

### Lab 7.4 — Files

```swift
import Foundation

try "18:05;A;LATE;12\n19:00;B;OK\n".write(toFile: "day.txt", atomically: true, encoding: .utf8)
let text = try String(contentsOfFile: "day.txt", encoding: .utf8)
for (i, line) in text.split(whereSeparator: \.isNewline).enumerated() {
    print(i + 1, line)
}
print(FileManager.default.fileExists(atPath: "week.txt"))
do {
    _ = try String(contentsOfFile: "week.txt", encoding: .utf8)
} catch {
    print("can't read it")
}
```

`atomically: true` first writes another file and then changes the names. If the power goes off in the middle, you still have the old file and not half a new one.

> [!mistake]
> **Splitting at `"\n"` only.** Files from Windows end their lines with `\r\n`. For Swift that is **one** letter, and it isn't equal to `"\n"`. Then the whole file is one line! `\.isNewline` knows them all.

**→ Challenge: The Log of the Day**

### Lab 7.5 — JSON With Codable

Write a type that looks like the data and add `Codable`. Swift writes the rest:

```swift
import Foundation

struct Show: Codable, Equatable {
    var film: String
    var hour: Int
    var note: String?
}
let json = #"[{"film": "Malar", "hour": 18}, {"film": "Ghost", "hour": 21, "note": "3D"}]"#
let shows = try JSONDecoder().decode([Show].self, from: Data(json.utf8))
print(shows[1].note ?? "-", shows[0].note ?? "-")

let encoder = JSONEncoder()
encoder.outputFormatting = [.sortedKeys]
print(String(decoding: try encoder.encode(shows[1]), as: UTF8.self))
```

An optional may be missing. Everything else must be there, with the right type. If not, you get an exact error, not a half filled object:

```swift
import Foundation

struct Show: Codable { var film: String; var hour: Int }
for json in [#"{"film": "Malar"}"#, #"{"film": "Malar", "hour": "18"}"#, "oops"] {
    do {
        print(try JSONDecoder().decode(Show.self, from: Data(json.utf8)))
    } catch DecodingError.keyNotFound(let key, _) {
        print("missing: \(key.stringValue)")
    } catch DecodingError.typeMismatch(_, let context) {
        print("wrong type: \(context.codingPath.map { $0.stringValue })")
    } catch {
        print("no JSON")
    }
}
```

If the names are different, list them in `CodingKeys`:

```swift
import Foundation

struct Guest: Codable {
    var name: String
    var isMember: Bool
    enum CodingKeys: String, CodingKey {
        case name = "full_name"
        case isMember = "member"
    }
}
let guest = try JSONDecoder().decode(Guest.self, from: Data(#"{"full_name": "Anu", "member": true}"#.utf8))
print(guest.name, guest.isMember)
```

**→ Challenge: Read the Programme From JSON**

### Lab 7.6 — Dates and Times

A `Date` is a moment, the same all over the world. A day, an hour or a month exist only together with a **calendar** and a **time zone**:

```swift
import Foundation

let moment = Date(timeIntervalSince1970: 1_798_137_000)
let formatter = DateFormatter()
formatter.locale = Locale(identifier: "en_US_POSIX")
formatter.dateFormat = "yyyy-MM-dd HH:mm"
for zone in ["Asia/Kolkata", "Europe/London"] {
    formatter.timeZone = TimeZone(identifier: zone)
    print(zone, formatter.string(from: moment))
}
```

The same moment is another **day** in another place. So save the moment, and think about zones only when you show it.

Calculate with the calendar, not with seconds:

```swift
import Foundation

var calendar = Calendar(identifier: .gregorian)
calendar.timeZone = TimeZone(identifier: "Asia/Kolkata")!
let start = calendar.date(from: DateComponents(year: 2027, month: 1, day: 31, hour: 18))!
let next = calendar.date(byAdding: .month, value: 1, to: start)!
let parts = calendar.dateComponents([.year, .month, .day, .hour], from: next)
print(parts.year!, parts.month!, parts.day!, parts.hour!)
print(calendar.dateComponents([.day], from: start, to: next).day!)
```

> [!mistake]
> **`YYYY` in a date format.** It means the year of the *week*. It is right nearly all the time, and wrong around New Year, when nobody is in the office. Take `yyyy`. And "one day later" isn't always 86,400 seconds: in many countries, one day in spring has 23 hours.

### Lab 7.7 — Never Trust Input

Everything from outside is a text that somebody typed: a form, a file, an address, a header. Turn it into a good type **once**, at the door. Behind the door, nobody has to check again:

```swift
struct Email {
    let text: String
    init?(_ raw: String) {
        let clean = raw.lowercased().filter { !$0.isWhitespace }
        guard clean.wholeMatch(of: /[^@]+@[^@]+/) != nil else { return nil }
        text = clean
    }
}
func welcome(_ email: Email) -> String { "Welcome, \(email.text)" }

for raw in ["Anu@Example.com ", "nobody"] {
    if let email = Email(raw) { print(welcome(email)) } else { print("no address: \(raw)") }
}
```

`welcome` can't be called with rubbish, the compiler sees to that.

If a form has several mistakes, say all of them at once. Nobody likes to press "Send" five times.

**→ Challenge: A Booking From Outside**

> [!try]
> Write down five names that could break a form: very long, with an apostrophe, with an emoji, from another script, empty. Run `short` from the challenge with each of them.

## Chapter 8 — Many Things at Once

> [!story]
> Before the big premiere there are forty things to do. The helper does them one by one: calls the bakery, waits, calls the florist, waits. Kavi makes all the calls first and then sweeps the hall, until the phone rings. "You are quicker than me," says the helper. "No," says Kavi, "I only don't stand next to the phone while I wait." Only one thing must not happen: two people selling the last seat.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| async and await | 8.1 |
| async let and Groups | 8.2 |
| Cancel | 8.3 |
| Who May Touch It? Sendable | 8.4 |
| Actors | 8.5 |
| The Hole in the Actor | 8.6 |
| Streams | 8.7 |

### Lab 8.1 — async and await

```swift
func ask(_ shop: String) async -> String {
    try? await Task.sleep(for: .milliseconds(200))
    return "\(shop) says yes"
}
print("calling")
let answer = await ask("Bakery")
print(answer)
print("done")
```

`async` in the head of a function says: this one may have to wait. `await` at the call says: here, others may go on while I wait. While it waits, no thread is blocked, so ten thousand can wait at the same time.

You can call an `async` function only from an `async` function, or from the top of the file. To start it from normal code, there is `Task { … }`:

```swift
func press() {
    Task {
        try? await Task.sleep(for: .milliseconds(100))
        print("work in the background is done")
    }
    print("button is free again")
}
press()
try await Task.sleep(for: .milliseconds(1000))
```

`press()` starts the task and goes on at once, so the button is free while the work still waits.

> [!mistake]
> Without the 100 milliseconds, the order of the two lines is not certain. Your PC has several processor cores, so the task can print before `press()` does. If one step must come after another, use `await`. Never trust the order that you saw once.

Two awaits, one after the other, need the time of both:

```swift
let clock = ContinuousClock()
func ask(_ ms: Int) async -> Int { try? await Task.sleep(for: .milliseconds(ms)); return ms }

let time = await clock.measure {
    _ = await ask(200)
    _ = await ask(300)
}
print(time >= .milliseconds(500))
```

> [!tip]
> On this page, the clock of the waiting tasks is turned forward, so you never really sit there for seconds. The order and the measured times are the same as on your PC.

### Lab 8.2 — async let and Groups

If two things don't need each other, start both:

```swift
func ask(_ shop: String, _ ms: Int) async -> String {
    try? await Task.sleep(for: .milliseconds(ms))
    print("  \(shop) is ready")
    return shop
}
let clock = ContinuousClock()
let time = await clock.measure {
    async let bread = ask("Bakery", 300)
    async let flowers = ask("Florist", 200)
    print("both are called")
    print(await bread, await flowers)
}
print(time < .milliseconds(450))
```

`async let` starts at once and doesn't wait. The `await` is where you need the result.

**→ Challenge: Who Speaks First?**

For a list, take a group:

```swift
func price(_ film: String) async -> Int {
    try? await Task.sleep(for: .milliseconds(film.count * 20))
    return film.count * 10
}
let total = await withTaskGroup(of: (String, Int).self) { group in
    for film in ["Monsoon", "Malar", "Up"] {
        group.addTask { (film, await price(film)) }
    }
    var sum = 0
    for await (film, price) in group {
        print(film, price)
        sum += price
    }
    return sum
}
print(total)
```

They come out in the order in which they **finish**. If you need the old order, let each one bring its place.

The group ends only when all its tasks have ended. Nothing runs on in secret. This is called **structured concurrency**. If a task may throw, take `withThrowingTaskGroup`. When one of its tasks fails and the error leaves the group, the others are cancelled.

**→ Challenge: Ask All Screens at Once**

Not everything at once: start some, and for each finished one start the next. `await group.next()` is the next finished one.

**→ Challenge: Only a Few at the Same Time**

### Lab 8.3 — Cancel

Cancelling is a wish, not a power cut. The task must listen:

```swift
let search = Task {
    for row in 1...100 {
        if Task.isCancelled { print("stopped at row \(row)"); return 0 }
        print("looking at row \(row)")
        try? await Task.sleep(for: .milliseconds(100))
    }
    return 100
}
try await Task.sleep(for: .milliseconds(250))
search.cancel()
print(await search.value)
```

| Way | What it does |
|---|---|
| `Task.isCancelled` | asks |
| `try Task.checkCancellation()` | throws a `CancellationError` |
| `try await Task.sleep(…)` | wakes up at once and throws it too |

In the example, `try?` swallowed that error, so the loop had to ask itself. With `try` it would have ended there.

A time limit is a race: the work against a task that only sleeps. The first one counts, and the other one must be cancelled.

**→ Challenge: Not Longer Than Two Seconds**

### Lab 8.4 — Who May Touch It? Sendable

Two tasks change the same variable at the same moment. In most languages, this is one of the worst bugs there are: it happens once in a thousand runs. In Swift 6, it isn't even built:

```swift
// fails on purpose
func sell() async {
    var sold = 0
    await withTaskGroup(of: Void.self) { group in
        for _ in 1...100 { group.addTask { sold += 1 } }
    }
    print(sold)
}
await sell()
```

What goes from one task to another must be `Sendable`: values that are copied, or things that protect themselves.

| Type | Sendable? |
|---|---|
| numbers, texts, `struct` and `enum` made of them | yes |
| an `actor` | yes, it lets in one at a time |
| a `final class` with only `let` | yes, if you write it |
| a normal class with `var` | no |

The simplest repair needs no lock at all: each task **returns** its part, and one place adds them up.

```swift
let sold = await withTaskGroup(of: Int.self) { group in
    for _ in 1...100 { group.addTask { 1 } }
    var sum = 0
    for await one in group { sum += one }
    return sum
}
print(sold)
```

### Lab 8.5 — Actors

If something must really be shared, put it into an `actor`. It looks like a class, but only one task at a time is inside:

```swift
actor Till {
    private(set) var total = 0
    private var log: [String] = []

    func add(_ rupees: Int, from who: String) {
        total += rupees
        log.append(who)
    }
    var count: Int { log.count }
}
let till = Till()
await withTaskGroup(of: Void.self) { group in
    for i in 1...100 { group.addTask { await till.add(10, from: "counter \(i)") } }
}
print(await till.total, await till.count)
```

From outside, you need `await`, because you may have to wait for your turn. Inside, everything is normal.

One actor is special: `@MainActor` stands for the main thread, where the screen is drawn. In an app, everything that belongs to the screen carries this sign:

```swift
@MainActor final class Display {
    private(set) var text = ""
    func show(_ text: String) { self.text = text }
}
let display = Display()
let film = await Task.detached { "Malar" }.value
display.show(film)
print(display.text)
```

### Lab 8.6 — The Hole in the Actor

An actor protects you from two at the same moment. It doesn't protect you from what happens **while it waits**:

```swift
actor Hall {
    var free = 1
    func book(_ name: String) async -> Bool {
        guard free > 0 else { return false }
        try? await Task.sleep(for: .milliseconds(10))
        free -= 1
        return true
    }
}
let hall = Hall()
async let a = hall.book("Anu")
async let b = hall.book("Bala")
print(await a, await b, "free:", await hall.free)
```

Both got the last seat. At `await`, the first one steps outside, and the second one comes in and still sees `free == 1`.

> [!mistake]
> **Believing an answer that was given before an `await`.** Everything can be different afterwards. Change the state first and wait then, or check again after waiting.

```swift
actor Hall {
    var free = 1
    func book(_ name: String) async -> Bool {
        guard free > 0 else { return false }
        free -= 1
        try? await Task.sleep(for: .milliseconds(10))
        return true
    }
}
let hall = Hall()
async let a = hall.book("Anu")
async let b = hall.book("Bala")
let results = [await a, await b]
print(results.filter { $0 }.count, "sold, free:", await hall.free)
```

If the work after the `await` can fail, you have to give the seat back in the `catch`.

**→ Challenge: Fix It: The Poster Is Loaded Five Times**

**→ Challenge: Sold Although Sold Out**

### Lab 8.7 — Streams

Values that come one after another over time are an `AsyncStream`. You read them with a loop that waits:

```swift
let (doors, continuation) = AsyncStream.makeStream(of: Int.self)
Task {
    for guest in 1...3 {
        try? await Task.sleep(for: .milliseconds(100))
        continuation.yield(guest)
    }
    continuation.finish()
}
for await guest in doors { print("guest \(guest)") }
print("doors closed")
```

That is how you turn messages, positions or clicks into a simple loop. Don't forget `finish()`, otherwise the loop waits for ever.

> [!try]
> In Lab 8.2, change the price function so that "Malar" throws an error, and take `withThrowingTaskGroup`. Which lines are still printed? Guess first.

## Chapter 9 — Finding Bugs

> [!story]
> In the third row, the sound crackled every evening at nine. One mechanic changed the cable, the next one the loudspeaker, a third one the amplifier. Kavi bought a ticket for the third row and stayed for the whole film. At nine, the baker next door switched on the large mixer. They now put the two machines on different lines, and the crackling was gone. "Three new parts," said Kavi, "and nobody had sat down and listened."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read the Message | 9.1 |
| Five Steps to Any Bug | 9.2 |
| Look Inside | 9.3 |
| Typical Swift Traps | 9.4 |
| Bugs That Come and Go | 9.5 |

### Lab 9.1 — Read the Message

There are two kinds. **Compiler errors** come before the program runs. Always begin with the *first* one, the others are often only its echo. **Crashes** come while it runs:

```text
Swift/ContiguousArrayBuffer.swift:691: Fatal error: Index out of range

Thread 0 crashed:
0 _assertionFailure(...) in libswiftCore.so
1 Array.subscript.getter in libswiftCore.so
2 lastRow(of:) in hall at Sources/hall/Plan.swift:14:12
3 load(_:) in hall at Sources/hall/Plan.swift:8:9
4 main in hall at Sources/hall/main.swift:5:1
```

1. **The first line**: what happened? A place that isn't there.
2. **The first line with your own file**: `Plan.swift:14`. What stands above it is the inside of Swift, and that isn't broken.
3. **The lines below**: who called it, and where does the value come from?

| Message | Mostly means |
|---|---|
| `Unexpectedly found nil while unwrapping an Optional value` | a `!` that wasn't sure |
| `Index out of range` | one too far, or an empty list |
| `Range requires lowerBound <= upperBound` | `1...n` with n = 0 |
| `Not enough bits to represent the passed value` | a number too large for its type |
| `EXC_BAD_INSTRUCTION`, `SIGTRAP` in Xcode | Swift stopped on purpose: read the text next to it |
| a very deep list of the same function | it calls itself for ever |

One compiler message sounds strange and comes often: `the compiler is unable to type-check this expression in reasonable time`. The line is too long for it. Cut it into two or three `let` with a type.

**→ Challenge: Read the Crash**

### Lab 9.2 — Five Steps to Any Bug

1. **See it yourself.** Find an input that shows the bug each time. "Sometimes" is no start.
2. **Make it small.** Take away half of the input. Still wrong? Take away half again.
3. **Say what you expect**, and what comes instead. Write it down as a test.
4. **Cut the way in half.** Look at a value in the middle. Is it right there? Then the bug is behind it, otherwise before it.
5. **Change one thing**, and only after you can say *why* it will help.

Let's do it. This function should give the average of the last three evenings:

```swift
func lastThree(_ guests: [Int]) -> Double {
    let last = guests.sorted().suffix(3)
    return Double(last.reduce(0, +) / 3)
}
print(lastThree([10, 20, 30, 40]))
print(lastThree([40, 10, 20, 30]))
print(lastThree([10, 10, 12]))
print(lastThree([6]))
```

The first line is right. The second one should be 20.0, but it is 30.0 too. So the order matters. Print `last`, and you see 20, 30, 40: the `sorted()` is one bug. The third one should be 10.67, and here the numbers are the same in every order, so it must be a **second** bug: the division happens before `Double` sees it. And the last line shows a third one: with a single evening, it still divides by 3.

> [!mistake]
> **Stopping at the first bug.** You found one, the example works, everybody is happy. Try your other examples again. Bugs like company.

### Lab 9.3 — Look Inside

The quickest look is a `print`. Always print the name with it, and put signs around texts, so that you can see spaces:

```swift
let parts = "70; 9 :05".split(separator: ";")
print("parts=\(parts) count=\(parts.count)")
print("second=[\(parts[1])]")
debugPrint("tab\there", Int("3") as Any)
dump(["Malar": [18, 21]])
```

`debugPrint` shows a value as it would stand in the code. `dump` shows what is inside of an object, all the way down.

To know from where a message came:

```swift
func log(_ text: String, line: Int = #line, function: String = #function) {
    print("line \(line) in \(function): \(text)")
}
func sell(_ n: Int) { log("n=\(n)") }
sell(3)
```

In Xcode and VS Code, the **debugger** does more:

| Tool | Does |
|---|---|
| Click on the line number | a breakpoint: the program stops there |
| Step Over / Step Into | the next line / into the function |
| Edit Breakpoint | a condition: stop only if `row == 7` |
| `po film` in the console | show a value at this moment |
| `bt` in the console | who called me |
| Debug View Hierarchy (Xcode) | the screen of your app, taken apart in layers |
| Memory Graph (Xcode) | which objects are still alive, and who holds them |

### Lab 9.4 — Typical Swift Traps

You wanted to change the list, but you changed a copy:

```swift
struct Show { var name: String; var free: Int }
var shows = [Show(name: "Malar", free: 5), Show(name: "Ghost", free: 2)]

for var show in shows { show.free = 0 }
print(shows.map(\.free))

for i in shows.indices { shows[i].free -= 1 }
print(shows.map(\.free))
```

Lazy steps run later, and maybe twice:

```swift
let doubled = [1, 2, 3].lazy.map { n in print("work on \(n)"); return n * 2 }
print("nothing has happened yet")
print(doubled.first ?? 0)
print(doubled.reduce(0, +))
```

And some more that everybody meets once:

```swift
let lines = ["9", "70", "12"]
print(lines.sorted())
print(lines.sorted { Int($0)! < Int($1)! })
print(Double(7 / 2), Double(7) / 2)
print(10.0 / 0, (0.0 / 0) == (0.0 / 0))

let text = "Malar"
var i = text.startIndex
i = text.index(after: i)
print(text[i])

let part = ["a", "b", "c", "d"].dropFirst(2)
print(part.startIndex, part.first ?? "-")
```

| Trap | Better |
|---|---|
| Texts with numbers sort as texts: 12, 70, 9 | turn them into numbers first |
| `Double(7 / 2)` is 3.0 | `Double(7) / 2` |
| A `Double` divided by 0 is `inf`, no crash. An `Int` crashes | ask before you divide |
| A part of an array keeps the **old** places: `part[0]` crashes | `Array(part)`, or `first` |
| `a.x < b.x \|\| a.y < b.y` as an order | `(a.x, a.y) < (b.x, b.y)` |
| Two variables that say the same thing | keep one, calculate the other |

**→ Challenge: Fix It: The Board Is in the Wrong Order**

**→ Challenge: Fix It: Every Second One Survives**

### Lab 9.5 — Bugs That Come and Go

"It happens only sometimes" has nearly always one of these reasons:

| Reason | How to catch it |
|---|---|
| Time: midnight, end of the month, another time zone | give in the clock from outside, set it to 23:59 |
| Order: a `Dictionary` or `Set` is mixed anew at each start | sort before you show or compare |
| Order: which task is first? | put a `sleep` in different places on purpose |
| Something is left over from the time before | start each test with new objects |
| Data of one certain person | get the exact input, don't guess |

The second line is a Swift specialty. Your test is green ten times and red the eleventh time, because `keys` came in another order.

```swift
let a = Dictionary(uniqueKeysWithValues: (1...20).map { ($0, $0) })
print(a.keys.sorted() == Array(1...20))
print(a.count)
```

When somebody tells you about a bug, ask three things: what did you do, what did you expect, what happened instead? Then write the test **before** you repair it. It is red. Repair it. It is green, and it stays in the project as a guard.

**→ Challenge: Fix It: The Till Is Never Right**

> [!try]
> Take one of your old programs and break it in one place. Wait until tomorrow, then find it with the five steps, and write down how many minutes you needed. Do it once a week.

## Chapter 10 — The State of an App

> [!story]
> There used to be three signs in the house: one at the street, one at the counter, one at the door of the hall. When a show was sold out, somebody had to run and turn all three. On busy days they said three different things. Now there is one switch in the office, and the signs only show how it stands. "Signs don't know anything," says Kavi. "They show. If a sign is wrong, I never repair the sign."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Screen Is a Function | 10.1 |
| One State, One Function | 10.2 |
| Loading, Content, Error | 10.3 |
| Old Answers | 10.4 |
| SwiftUI for Real | 10.5 |
| Your First iPhone App | 10.6 |

### Lab 10.1 — The Screen Is a Function

In **SwiftUI**, you don't say "now change the third line". You write what the screen looks like **for** a state. If the state changes, the function runs again. The idea works with plain texts too:

```swift
struct SeatScreen {
    var chosen: Set<Int> = []

    var body: String {
        let row = (1...6).map { chosen.contains($0) ? "[x]" : "[ ]" }.joined()
        return "\(row)  \(chosen.isEmpty ? "please choose" : "\(chosen.count) chosen")"
    }
}
var screen = SeatScreen()
print(screen.body)
screen.chosen.insert(2)
screen.chosen.insert(5)
print(screen.body)
screen.chosen.remove(2)
print(screen.body)
```

The number of chosen seats is stored nowhere. It is calculated. So it can't be wrong.

> [!tip]
> Look for the smallest state from which everything else can be calculated. `count`, `isEmpty`, `total`, "is the button active?" are nearly never state.

**→ Challenge: The Button That Does Nothing**

### Lab 10.2 — One State, One Function

When a screen can do a lot, write down everything that can happen as an `enum`, and let **one** function change the state:

```swift
struct Player {
    enum Action { case play, pause, skip(Int), changeFilm(String) }

    private(set) var film = "Malar"
    private(set) var second = 0
    private(set) var isPlaying = false

    mutating func apply(_ action: Action) {
        switch action {
        case .play: isPlaying = true
        case .pause: isPlaying = false
        case .skip(let seconds): second = max(0, second + seconds)
        case .changeFilm(let name):
            film = name
            second = 0
        }
    }
}
var player = Player()
for action in [Player.Action.play, .skip(30), .skip(-90), .changeFilm("Ghost")] {
    player.apply(action)
    print(action, "->", player.film, player.second, player.isPlaying)
}
```

That is a present for debugging: print each action with the state after it. The bug is the first line that looks wrong. And tests need no screen and no phone.

**→ Challenge: One Function Decides Everything**

### Lab 10.3 — Loading, Content, Error

Nearly every screen gets its data from somewhere. So it has at least three faces, and an `enum` shows exactly one of them:

```swift
enum Screen: Equatable {
    case loading
    case ready([String])
    case failed(String)
}

@MainActor final class ProgrammeModel {
    private(set) var state = Screen.loading { didSet { print(state) } }
    private let fetch: @Sendable () async throws -> [String]

    init(fetch: @escaping @Sendable () async throws -> [String]) { self.fetch = fetch }

    func load() async {
        state = .loading
        do {
            state = .ready(try await fetch())
        } catch {
            state = .failed("\(error)")
        }
    }
}

enum NetError: Error { case offline }
await ProgrammeModel { ["Malar", "Ghost"] }.load()
await ProgrammeModel { throw NetError.offline }.load()
```

With `isLoading`, `items` and `errorText` as three variables, you can show a wheel *and* an error at the same time, and one day you will.

Beginners build only the second face and test it with quick internet at home. In a train without a signal, the other two are all that a person sees.

`@MainActor` is on the class because the screen reads it. `fetch` comes from outside, so in a test you give in an answer of your own.

### Lab 10.4 — Old Answers

Somebody types "ma", then "mal". Two searches are on the way. The first one is slow, and its answer comes **after** the second one:

```swift
@MainActor final class Search {
    private(set) var shown = ""
    func type(_ text: String, takes ms: Int) {
        Task {
            try? await Task.sleep(for: .milliseconds(ms))
            shown = "results for \(text)"
        }
    }
}
let search = Search()
search.type("ma", takes: 300)
search.type("mal", takes: 100)
try await Task.sleep(for: .milliseconds(500))
print(search.shown)
```

"mal" stands in the field, the results are those for "ma". This bug is in many real apps, and with quick internet you never see it.

The way out: keep the running task, cancel it when a new one starts, and ask after **each** `await` if you still count:

```swift
@MainActor final class Search {
    private(set) var shown = ""
    private var running: Task<Void, Never>?
    func type(_ text: String, takes ms: Int) {
        running?.cancel()
        running = Task {
            try? await Task.sleep(for: .milliseconds(ms))
            if Task.isCancelled { return }
            shown = "results for \(text)"
        }
    }
}
let search = Search()
search.type("ma", takes: 300)
search.type("mal", takes: 100)
try await Task.sleep(for: .milliseconds(500))
print(search.shown)
```

**→ Challenge: Search While You Type**

**→ Challenge: The Seat Picker**

### Lab 10.5 — SwiftUI for Real

This needs a Mac with Xcode. The model is the one from the challenge, with one word in front of it, `@Observable`. Then SwiftUI notices each change:

```swift local
import SwiftUI

@MainActor @Observable final class SeatPicker { /* your solution */ }

struct SeatScreen: View {
    @State private var model = SeatPicker(api: RealApi())

    var body: some View {
        NavigationStack {
            Group {
                switch model.state {
                case .loading:
                    ProgressView()
                case .failed(let text):
                    ContentUnavailableView("No seats", systemImage: "wifi.slash", description: Text(text))
                    Button("Try again") { Task { await model.load() } }
                case .ready(let free, let chosen):
                    List(free, id: \.self) { seat in
                        Button { model.toggle(seat) } label: {
                            HStack {
                                Text("Seat \(seat)")
                                Spacer()
                                if chosen.contains(seat) { Image(systemName: "checkmark") }
                            }
                        }
                    }
                    Button("Book \(chosen.count)") { Task { await model.book() } }
                        .disabled(chosen.isEmpty)
                }
            }
            .navigationTitle("Raja Talkies")
        }
        .task { await model.load() }
    }
}
```

| Word | Means |
|---|---|
| `VStack`, `HStack`, `ZStack` | below each other, beside each other, on top of each other |
| `.padding()`, `.font()` | modifiers. The order counts |
| `@State` | this view owns the value, and it survives a new drawing |
| `@Binding`, `$name` | may change the value of somebody else, like a text field |
| `@Observable` | a class whose changes the screen notices |
| `@Environment` | something that everybody below can use |
| `.task { }` | starts when the view appears, is cancelled when it goes |

> [!mistake]
> **Doing work in `body`.** It can run at any time, many times a second. Nothing is loaded, stored or counted there. That belongs into the model, into `.task`, or into the action of a button.

> [!mistake]
> **`id: \.self` for things that can be equal**, or an `id` that is new at each drawing. SwiftUI recognises the lines of a list by it. With a wrong one, texts jump, and ticks stand beside the wrong line. Give your data a real `id` that stays.

### Lab 10.6 — Your First iPhone App

1. Xcode, then **File → New → Project → iOS → App**. Press the play button. The app starts in the simulator.
2. Put your `SeatPicker` into a file of its own, `import Observation` and add `@Observable`. For the start, `RealApi` can return fixed seats after a `Task.sleep`.
3. Put in `SeatScreen` and show it in the `App` file.
4. Let `RealApi` throw an error. Do you see the text and the button?
5. In the settings of the simulator: large text, dark mode, and VoiceOver, which reads the screen aloud. Can you still use it?

| Next step | Tool |
|---|---|
| Ask a server | `URLSession` with `Codable`: `let (data, _) = try await URLSession.shared.data(from: url)` |
| Keep data on the phone | SwiftData, or `UserDefaults` for small settings |
| Passwords and tokens | the Keychain, never `UserDefaults` |
| Several screens | `NavigationStack` with `NavigationLink` |

To run it on your own iPhone, a free Apple account is enough. For the App Store you need the paid developer program.

> [!try]
> Pulling down reloads the list. While it loads, the old seats shall stay visible. How do you put this into `Screen` without a flag that can be wrong?

## Chapter 11 — A Server

> [!story]
> Since the house sells tickets online, there is a second counter that nobody sees. No face, no voice, only slips of paper through a slot, a hundred at once. Some are orders. Some are nonsense. Some say: "I'm the owner, open the till." Kavi wrote a list for this counter: read the slip, check it, do exactly one thing, write an answer. "And never," it says at the bottom, "close the whole counter because of one strange slip."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Request and Response | 11.1 |
| Routes | 11.2 |
| Good Answers | 11.3 |
| One Server, Many Guests | 11.4 |
| Vapor | 11.5 |
| Login, Limits, Going Live | 11.6 |

### Lab 11.1 — Request and Response

HTTP is text: a question and an answer.

```text
POST /films HTTP/1.1            HTTP/1.1 201 Created
Content-Type: application/json  Content-Type: application/json

{"title": "Malar"}              {"id":1,"title":"Malar"}
```

So a server is, at its heart, a function from one to the other. And functions you can write and test, without any network:

```swift
struct Request { var method: String; var path: String; var body = "" }
struct Response { var status: Int; var body: String }

func handle(_ request: Request) -> Response {
    switch (request.method, request.path) {
    case ("GET", "/"): Response(status: 200, body: "Raja Talkies")
    case ("GET", "/films"): Response(status: 200, body: "Malar, Ghost")
    default: Response(status: 404, body: "not found")
    }
}
for path in ["/", "/films", "/bar"] {
    let answer = handle(Request(method: "GET", path: path))
    print(path, answer.status, answer.body)
}
```

| Status | Says |
|---|---|
| 200, 201, 204 | fine; fine and something new; fine and nothing to say |
| 400, 422 | I can't read this; I can read it, but the values are wrong |
| 401, 403 | who are you?; I know you, and you may not |
| 404, 405, 409 | not here; not with this method; doesn't fit the state (seat is taken) |
| 429 | too many requests |
| 500 | **my** mistake, not yours |

**→ Challenge: Which Number Fits?**

### Lab 11.2 — Routes

Paths have parts that change: `/films/7`. Cut the path, and let `switch` compare the pieces:

```swift
func answer(_ method: String, _ path: String) -> String {
    let parts = path.split(separator: "/").map(String.init)
    switch (method, parts.count, parts.first) {
    case ("GET", 1, "films"):
        return "all films"
    case ("GET", 2, "films"):
        guard let id = Int(parts[1]) else { return "404" }
        return "film \(id)"
    default:
        return "404"
    }
}
print(answer("GET", "/films"), "|", answer("GET", "/films/7"), "|", answer("GET", "/films/abc"), "|", answer("PUT", "/bar"))
```

With forty routes, this gets long. So all frameworks have a table of patterns like `/films/:id`, and the program only adds lines to it. You will build this table yourself now.

**→ Challenge: Your Own Little Router**

### Lab 11.3 — Good Answers

A good handler always goes the same way: read, check, do, answer. Each step has its own number if it fails.

```swift
import Foundation

struct NewBooking: Decodable { var name: String; var seats: Int }
struct Answer: Encodable { var id: Int; var name: String }

func json(_ value: some Encodable) -> String {
    let encoder = JSONEncoder()
    encoder.outputFormatting = .sortedKeys
    return (try? encoder.encode(value)).map { String(decoding: $0, as: UTF8.self) } ?? "{}"
}

final class Desk {
    private var bookings: [Int: NewBooking] = [:]
    private var free = 5

    func book(_ body: String) -> (Int, String) {
        guard let new = try? JSONDecoder().decode(NewBooking.self, from: Data(body.utf8)) else {
            return (400, json(["error": "bad json"]))
        }
        guard !new.name.isEmpty, (1...8).contains(new.seats) else { return (422, json(["error": "name or seats"])) }
        guard new.seats <= free else { return (409, json(["error": "only \(free) left"])) }
        free -= new.seats
        let id = bookings.count + 1
        bookings[id] = new
        return (201, json(Answer(id: id, name: new.name)))
    }
}

let desk = Desk()
for body in ["{", #"{"name": "Anu", "seats": 99}"#, #"{"name": "Anu", "seats": 4}"#, #"{"name": "Bala", "seats": 2}"#] {
    print(desk.book(body))
}
```

> [!mistake]
> **Sending your inner type out.** If you encode the whole `User`, the password hash goes with it one day, because somebody added a field. Write an own type for the answer, with only what may be seen.

### Lab 11.4 — One Server, Many Guests

A server is **one** program for everybody. That has two results.

First: a crash isn't the problem of one guest. One `!` on data from outside, and all are thrown out. On a server, treat `!`, `try!` and `list[i]` with foreign values as bugs.

Second: many requests run at the same time. What they share belongs into an actor or into the data base:

```swift
actor Visits {
    private var counts: [String: Int] = [:]
    func add(_ path: String) -> Int {
        counts[path, default: 0] += 1
        return counts[path]!
    }
}
let visits = Visits()
await withTaskGroup(of: Void.self) { group in
    for i in 1...300 { group.addTask { _ = await visits.add(i % 3 == 0 ? "/films" : "/") } }
}
print(await visits.add("/films"), await visits.add("/"))
```

And be careful with memory that only grows: a dictionary per guest, a list of all requests. It works for a week, and then the server is dead at three in the morning.

**→ Challenge: The Request That Takes Everybody Down**

**→ Challenge: The Film API**

### Lab 11.5 — Vapor

[Vapor](https://docs.vapor.codes) is the best known web framework for Swift. It runs on Linux too, so you need no Mac for it. Your knowledge from the last labs is all in there, only with other names:

```swift local
import Vapor

struct NewFilm: Content, Validatable {
    var title: String
    var minutes: Int
    static func validations(_ v: inout Validations) {
        v.add("title", as: String.self, is: !.empty)
        v.add("minutes", as: Int.self, is: .range(1...600))
    }
}
struct FilmAnswer: Content { var id: Int; var title: String; var minutes: Int }

actor FilmStore {
    private var films: [Int: FilmAnswer] = [:]
    private var last = 0
    func add(_ new: NewFilm) -> FilmAnswer {
        last += 1
        let film = FilmAnswer(id: last, title: new.title, minutes: new.minutes)
        films[last] = film
        return film
    }
    func find(_ id: Int) -> FilmAnswer? { films[id] }
}

func routes(_ app: Application) throws {
    let store = FilmStore()

    app.post("films") { req async throws -> Response in
        try NewFilm.validate(content: req)
        let film = await store.add(try req.content.decode(NewFilm.self))
        return try await film.encodeResponse(status: .created, for: req)
    }
    app.get("films", ":id") { req async throws -> FilmAnswer in
        guard let id = req.parameters.get("id", as: Int.self), let film = await store.find(id) else {
            throw Abort(.notFound)
        }
        return film
    }
}
```

`Content` is `Codable` for requests and answers. `throw Abort(.notFound)` becomes a 404. Every other error becomes a 500, and its text isn't shown to the guest.

For a data base there is **Fluent**: a class for each table, and `Film.query(on: req.db).filter(\.$title == "Malar").all()`. The values never land in the SQL text, so nobody can smuggle in a command. If you write SQL yourself, bind the values, and never put them in with `\( )`.

### Lab 11.6 — Login, Limits, Going Live

```swift
let secret = "s3cr3t-token"
func sameText(_ a: String, _ b: String) -> Bool {
    let a = Array(a.utf8), b = Array(b.utf8)
    guard a.count == b.count else { return false }
    return zip(a, b).reduce(UInt8(0)) { $0 | ($1.0 ^ $1.1) } == 0
}
print(sameText(secret, "s3cr3t-token"), sameText(secret, "s3cr3t-tokem"))
```

A normal `==` may stop at the first different letter. Somebody very patient can measure this and guess the token letter by letter. This function always looks at all of them.

| Rule | Why |
|---|---|
| Store passwords only with a slow hash (Bcrypt is in Vapor) | a stolen table must be useless |
| Take the user from the session, never from the request | otherwise `?user=7` is a key for every door |
| Ask at each request: does this belong to **you**? | the most common hole of all |
| Limit the number of requests, and the size of the body | one guest can't stop all others |
| Secrets come from the environment, not from the code | the code is copied, printed, published |
| Errors for the guest are short, the details go into the log | don't draw a map for burglars |

**→ Challenge: Not a Thousand Times a Second**

And out into the world it goes, in a container:

```dockerfile
FROM swift:6.4 AS build
WORKDIR /app
COPY . .
RUN swift build -c release

FROM swift:6.4-slim
COPY --from=build /app/.build/release/App /app
USER nobody
CMD ["/app", "serve", "--hostname", "0.0.0.0", "--port", "8080"]
```

> [!try]
> Take your `FilmApi` and write down what is missing for a real server: who may delete? What happens when the program starts again? What if the list has 100,000 films? Order the answers by importance.

## Chapter 12 — Build It Alone

> [!story]
> On a Thursday morning, a key lies on the counter, with a note: "I'm in Rameswaram until Sunday. The projector pulls a little to the left, but you know that. K." The helper turns the key in the hand for a while. Then the lights go on, first the ones at the street. At six, the first guest asks for a seat at the side, not too far in front. The helper looks at the plan and knows the answer.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From an Empty File | 12.1 |
| Three Projects | 12.2 |
| Read the Code of Others | 12.3 |
| Where to Go From Here | 12.4 |

### Lab 12.1 — From an Empty File

The hardest line is the first one. This order helps, with every program:

1. **Say it in one sentence.** "It reads sales and prints how much each film earned."
2. **Write three examples**, input and result: a normal one, an empty one, a strange one.
3. **Which things are there?** Those are your structs and enums.
4. **Which small questions?** Each is a function with a name: `parse(line)`, `total(sales)`, `table(rows)`.
5. **Build the smallest thing that runs**, with a fixed input. Then the next one.

It could begin like this. The functions aren't clever yet, but it already runs:

```swift
struct Sale { var film: String; var tickets: Int }

func parse(_ line: String) -> Sale? {
    let parts = line.split(separator: ";")
    guard parts.count == 2, let tickets = Int(parts[1]) else { return nil }
    return Sale(film: String(parts[0]), tickets: tickets)
}
func report(_ sales: [Sale]) -> String {
    sales.map { "\($0.film): \($0.tickets)" }.joined(separator: "\n")
}
print(report(["Malar;12", "rain", "Ghost;7"].compactMap(parse)))
```

A program for the terminal gets its settings as arguments and says with its exit code how it went:

```swift
// args: --top 3
let args = Array(CommandLine.arguments.dropFirst())
print(args)
if args.count == 2, args[0] == "--top", let n = Int(args[1]) {
    print("the best \(n)")
} else {
    print("usage: report --top N")
}
```

If you don't know a function, look it up in the [documentation](https://developer.apple.com/documentation/swift), read its example, and try it alone in three lines. That is what people do at work every day. Nobody knows everything by heart.

> [!tip]
> **Do these projects without AI.** Not because it is forbidden. You want to find out what you can do when only you are there. If you are stuck for 15 minutes, take one hint, not the solution.

### Lab 12.2 — Three Projects

Each starts with nearly nothing. Plan about an hour for each one. Sleep over it if you need to.

| Project | Trains |
|---|---|
| The Report of the Evening | arguments, reading, checking, sorting, columns, exit codes |
| The Print Shop Never Sleeps | tasks, a limit, tries with a growing pause |
| The Ticket Office | rules that touch each other, time, a clean state |

**→ Challenge: Project: The Report of the Evening**

**→ Challenge: Project: The Print Shop Never Sleeps**

**→ Challenge: Project: The Ticket Office**

### Lab 12.3 — Read the Code of Others

At work you read ten lines for each one that you write. Ask these questions, in this order:

| Question | Typical find |
|---|---|
| Does it do what it should? | the border: `<` or `<=`, the empty list |
| What if something is missing? | `!`, `list[0]`, `1...n` |
| What if two do it at once? | a check **before** an `await`, a change after it |
| Who learns about an error? | `try?`, an empty `catch` |
| Who holds whom? | a closure without `[weak self]` in a class |
| Can I trust the input? | SQL in a text, a missing check for the owner |
| Will I understand it in a year? | names, functions with five tasks |

Be kind in what you write: "What happens here with an empty list?" is better than "this is wrong". And when somebody finds something in **your** code, say thank you. They have just saved you a night.

**→ Challenge: Final Check: Review This Code**

### Lab 12.4 — Where to Go From Here

You can read a crash, find a bug with a plan, write tests that find something, and build a program from an empty file. That is what the job is about. The libraries change every few years, these things stay.

| You want | Next |
|---|---|
| iPhone apps | finish Lab 10.6, then an app with a list, a detail screen and SwiftData |
| Servers | Chapter 11 with real Vapor, PostgreSQL and Docker |
| Tools for the terminal | the package `swift-argument-parser` |
| To stay sharp | **Code Without Help** on this site, and the drill of the day |

**→ Challenge: Final Check: An Empty File**

> [!try]
> Look for something in your own life that is done on paper or in your head: a list, a calculation, a plan. Write a small program for it this week. One that is really used teaches you more than ten that are only finished.
