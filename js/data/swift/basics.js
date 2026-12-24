/** Swift track, chapters 1 to 4. */
import { sw, M, S, C, T, O } from './kit.js';

export const SWIFT_BASICS = [
  // ---------- 1 First Steps ----------
  M('sw-c1-copy', ['let', 'var', 'values'], 'Two Names, How Many Lists?', 'In most languages a second name means the same list. In Swift it means a copy, and that removes a whole family of bugs.',
    'What does this program print?', sw`
let seats = ["A1", "A2"]
var more = seats
more.append("A3")
print(seats.count, more.count)
`,
    ['`2 3`', '`3 3`', 'It does not compile, because `seats` is a `let`', '`2 2`'],
    ['Which of the two names is changed here?', 'An array in Swift is a **value**, like a number. What happens with a number when you write `var b = a`?'],
    '`var more = seats` makes a copy. Changing `more` leaves `seats` alone, so nobody can change your list behind your back. That holds for arrays, dictionaries, sets, texts and every `struct`.'),
  C('c1-sign', ['readLine', 'String', 'format'], 'The Sign at the Door', 'Reading lines, cleaning them and printing them nicely is what every small tool does.',
    'Two lines come in: the name of a film and its length in minutes. Both can have spaces at the start or the end.\n\nPrint three lines. The line of `=` is as long as the name:\n\n```\nMALAR\n=====\n2 h 05 min\n```\n\nThe minutes always have two digits.\n\nIf the second line isn\'t a whole number of 1 or more, print only `bad length: abc` with the text that came in, without the spaces around it.',
    sw`
import Foundation

let film = readLine() ?? ""
// Your code here
print(film)
`, sw`
import Foundation

let film = (readLine() ?? "").trimmingCharacters(in: .whitespaces)
let text = (readLine() ?? "").trimmingCharacters(in: .whitespaces)
if let minutes = Int(text), minutes > 0 {
    print(film.uppercased())
    print(String(repeating: "=", count: film.count))
    print(String(format: "%d h %02d min", minutes / 60, minutes % 60))
} else {
    print("bad length: \(text)")
}
`,
    [O('a normal film', 'Malar\n125\n', 'MALAR\n=====\n2 h 05 min'), O('spaces around both', '  Night Bus \n 90 \n', 'NIGHT BUS\n=========\n1 h 30 min'), O('a short one', 'Ad\n7\n', 'AD\n==\n0 h 07 min'), O('not a number', 'Malar\n two hours \n', 'bad length: two hours'), O('no film is that short', 'Malar\n0\n', 'bad length: 0')],
    ['`text.trimmingCharacters(in: .whitespaces)` cuts the spaces at both ends.', '`Int(text)` gives `nil` when the text is no number. `if let minutes = Int(text), minutes > 0` asks both questions at once.', '`minutes / 60` are the full hours, `minutes % 60` is the rest. `%02d` fills up with zeros.'],
    'Input from outside always gets cleaned and checked first. `Int(text)` can never crash, it says `nil`, and `if let` makes you handle that case.', { difficulty: 'easy', demoInput: 'Malar\n125\n' }),
  C('c1-price', ['Int', 'money', 'division'], 'Money in the Smallest Coin', '0.1 + 0.2 is not 0.3 in a `Double`. Money is counted in whole paise.',
    'Write `priceText(paise: Int, count: Int, taxPercent: Int) -> String`.\n\n- `paise` is the price of one ticket (100 paise = 1 rupee), `count` the number of tickets.\n- The tax is taken from the sum and rounded to whole paise, half goes up.\n- Return the total like this: `Rs 1234.05`\n\nNo `Double` anywhere. All values are 0 or more.',
    sw`
func priceText(paise: Int, count: Int, taxPercent: Int) -> String {
    // Your code here
    return ""
}

print(priceText(paise: 15050, count: 3, taxPercent: 18))
`, sw`
func priceText(paise: Int, count: Int, taxPercent: Int) -> String {
    let sum = paise * count
    let tax = (sum * taxPercent + 50) / 100
    let total = sum + tax
    let rest = total % 100
    return "Rs \(total / 100)." + (rest < 10 ? "0" : "") + "\(rest)"
}

print(priceText(paise: 15050, count: 3, taxPercent: 18))
`,
    [T('without tax', 'priceText(paise: 12050, count: 2, taxPercent: 0)', '"Rs 241.00"'), T('one digit of paise', 'priceText(paise: 105, count: 1, taxPercent: 0)', '"Rs 1.05"'), T('half a paisa goes up', 'priceText(paise: 10, count: 1, taxPercent: 5)', '"Rs 0.11"'), T('less than half goes down', 'priceText(paise: 49, count: 1, taxPercent: 5)', '"Rs 0.51"'), T('the tax of the sum, not of one ticket', 'priceText(paise: 9, count: 10, taxPercent: 5)', '"Rs 0.95"'), T('nobody', 'priceText(paise: 15000, count: 0, taxPercent: 18)', '"Rs 0.00"')],
    ['Dividing whole numbers cuts off the rest: `199 / 100` is `1`.', 'To round, add half of the divisor before you divide.', 'A rest below 10 needs a zero in front of it.'],
    '`/` with whole numbers cuts, `%` gives the rest. The tax belongs to the sum: rounding for each ticket and adding up later gives another total.'),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-price', ['switch', 'ranges'], 'Who Pays What?', 'Price steps are in every shop system, and the bugs always sit exactly on the borders.',
    'Write `price(age: Int, hour: Int) -> Int`. It returns the price of a ticket in rupees:\n\n| Age | Price |\n|---|---|\n| below 3 | 0 |\n| 3 to 12 | 80 |\n| 13 to 59 | 150 |\n| 60 and more | 100 |\n\nShows that start before 12 o\'clock cost **20 less**, but free stays 0.',
    sw`
func price(age: Int, hour: Int) -> Int {
    // Your code here
    return 0
}

for age in [2, 3, 12, 13, 59, 60] {
    print("\(age) years: \(price(age: age, hour: 18))")
}
`, sw`
func price(age: Int, hour: Int) -> Int {
    let full = switch age {
    case ..<3: 0
    case 3...12: 80
    case 13..<60: 150
    default: 100
    }
    return hour < 12 ? max(full - 20, 0) : full
}

for age in [2, 3, 12, 13, 59, 60] {
    print("\(age) years: \(price(age: age, hour: 18))")
}
`,
    [T('a baby', 'price(age: 2, hour: 18)', '0'), T('a baby in the morning', 'price(age: 0, hour: 10)', '0'), T('three years old', 'price(age: 3, hour: 18)', '80'), T('twelve', 'price(age: 12, hour: 12)', '80'), T('thirteen', 'price(age: 13, hour: 12)', '150'), T('fifty-nine', 'price(age: 59, hour: 23)', '150'), T('sixty', 'price(age: 60, hour: 23)', '100'), T('the last morning show', 'price(age: 30, hour: 11)', '130'), T('a child in the morning', 'price(age: 7, hour: 0)', '60')],
    ['A `case` can be a range: `3...12` takes both ends with it, `13..<60` leaves the last one out, `..<3` has no start.', 'First find the full price, then take off the morning part.', '`max(a, b)` gives the larger one, so a price never falls below 0.'],
    '`switch` must handle every possible number, so it needs a `default` here. When you forget one, the compiler says it, and not a customer.', { difficulty: 'easy' }),
  M('sw-c2-zero', ['ranges', 'loops', 'crash'], 'The Day With No Shows', 'This crash is famous because it only comes on the quiet days, when nobody is testing.',
    'What happens when `shows` is 0?', sw`
let shows = 0
for number in 1...shows {
    print("Show \(number)")
}
print("done")
`,
    ['The program crashes at the loop', 'It prints only `done`', 'It prints `Show 1`, `Show 0`, `done`', 'It does not compile'],
    ['`1...shows` is made **before** the loop starts.', 'Can a range go from 1 up to 0?'],
    '`1...0` is no valid range: "Range requires lowerBound <= upperBound". `0..<0` is allowed and simply empty. So count with `0..<shows`, or go over the things themselves: `for show in allShows`.'),
  C('c2-rows', ['debugging', 'arrays'], 'Fix It: Where Is the Last Row?', 'The last group in a loop is the classic place where data gets lost.',
    'The guests stand in one line and are put into rows with `size` seats, in the same order. The last row may have free seats.\n\nThe code compiles, and people are missing. Repair it, so that `rows` is right for every list. A `size` below 1 returns an empty list.',
    sw`
func rows(_ guests: [String], size: Int) -> [[String]] {
    var all: [[String]] = []
    var row: [String] = []
    for guest in guests {
        if row.count == size {
            all.append(row)
            row = []
        } else {
            row.append(guest)
        }
    }
    return all
}

print(rows(["Ana", "Bo", "Cy", "Di", "Eve"], size: 2))
`, sw`
func rows(_ guests: [String], size: Int) -> [[String]] {
    guard size > 0 else { return [] }
    var all: [[String]] = []
    var row: [String] = []
    for guest in guests {
        row.append(guest)
        if row.count == size {
            all.append(row)
            row = []
        }
    }
    if !row.isEmpty { all.append(row) }
    return all
}

print(rows(["Ana", "Bo", "Cy", "Di", "Eve"], size: 2))
`,
    [T('five people, two seats', 'rows(["Ana", "Bo", "Cy", "Di", "Eve"], size: 2)', '[["Ana", "Bo"], ["Cy", "Di"], ["Eve"]]'), T('it fits exactly', 'rows(["Ana", "Bo", "Cy", "Di"], size: 2)', '[["Ana", "Bo"], ["Cy", "Di"]]'), T('one long row', 'rows(["Ana", "Bo"], size: 10)', '[["Ana", "Bo"]]'), T('rows for one', 'rows(["Ana", "Bo"], size: 1)', '[["Ana"], ["Bo"]]'), T('nobody', 'rows([], size: 3)', '[]'), T('no seats', 'rows(["Ana"], size: 0)', '[]')],
    ['Follow the third guest with your finger: into which row does Cy get?', 'And what happens with a row that isn\'t full when the loop ends?', 'An empty row must not be added at the end.'],
    'Two bugs: a guest who came when the row was full was thrown away by the `else`, and the last row was never added. After a loop that collects groups, always ask: what is still in my hand?'),
  C('c2-top', ['Dictionary', 'sorting', 'text'], 'Which Film Fills the House?', 'Counting by name and sorting the result is half of all reports in the world.',
    'Each sale is a text like `"Malar;12"`: the film and the number of tickets. Write `top(_ sales: [String], _ n: Int) -> [String]`.\n\n- Add up the tickets of each film.\n- Return the best `n` films as `"Malar 17"`: most tickets first, with equal numbers by name from a to z.\n- A line that hasn\'t exactly two parts, or whose second part is no whole number of 1 or more, is skipped.\n- `n` can be 0 or larger than the number of films.',
    sw`
func top(_ sales: [String], _ n: Int) -> [String] {
    // Your code here
    return []
}

print(top(["Malar;12", "Night Bus;9", "Malar;5"], 2))
`, sw`
func top(_ sales: [String], _ n: Int) -> [String] {
    var sold: [String: Int] = [:]
    for sale in sales {
        let parts = sale.split(separator: ";", omittingEmptySubsequences: false)
        guard parts.count == 2, let tickets = Int(parts[1]), tickets > 0 else { continue }
        sold[String(parts[0]), default: 0] += tickets
    }
    return sold
        .sorted { $0.value != $1.value ? $0.value > $1.value : $0.key < $1.key }
        .prefix(n)
        .map { "\($0.key) \($0.value)" }
}

print(top(["Malar;12", "Night Bus;9", "Malar;5"], 2))
`,
    [T('add up', 'top(["Malar;12", "Night Bus;9", "Malar;5"], 2)', '["Malar 17", "Night Bus 9"]'), T('only the best', 'top(["a;1", "b;3", "c;2"], 1)', '["b 3"]'), T('equal numbers', 'top(["c;2", "a;2", "b;2"], 3)', '["a 2", "b 2", "c 2"]'), T('broken lines', 'top(["a;1", "a", "a;x", "a;-5", "a;1;9", "", "b;0"], 9)', '["a 1"]'), T('more than there are', 'top(["a;1"], 5)', '["a 1"]'), T('none', 'top(["a;1"], 0)', '[]')],
    ['`sold[film, default: 0] += tickets` starts at 0 when the film is new.', '`guard … else { continue }` jumps over a line that isn\'t right. `Int(parts[1])` is `nil` for `x`.', 'In `sorted { … }` compare the numbers when they differ, otherwise the names.'],
    'A dictionary has **no order**, and it can be another one at each start. So a report must sort by something that is always clear, also for equal numbers.'),

  // ---------- 3 Functions and Optionals ----------
  M('sw-c3-chain', ['optionals', 'optional chaining'], 'What Comes Out of the Chain?', 'You will read `?.` and `??` in every Swift file. Reading them fast is worth an exercise.',
    'What is printed?', sw`
let phones = ["Anu": "98400", "Bala": ""]
for name in ["Anu", "Bala", "Cem"] {
    print(phones[name]?.count ?? -1)
}
`,
    ['`5`, `0`, `-1`', '`5`, `-1`, `-1`', '`Optional(5)`, `Optional(0)`, `-1`', '`5`, `0`, and then it crashes'],
    ['An empty text is still a text. It isn\'t `nil`.', '`phones["Cem"]` is `nil`. What does the rest of the chain do then?'],
    '`?.` stops the chain when there is nothing, and the result is `nil`. `??` replaces only `nil`: the empty text of Bala has the length 0, and 0 is a real value.'),
  C('c3-call', ['optionals', 'functions'], 'Whom Do We Call?', 'Data from life has holes. This is the everyday work with optionals.',
    'A screen has maybe an operator, an operator has maybe a phone, and the office has maybe a phone.\n\nWrite `whomToCall(_ screen: Screen?, office: String?) -> String`:\n\n- The phone of the operator, if there is one: `Ravi 98400`\n- Otherwise the phone of the office: `office 0452`\n- Otherwise `nobody`\n\nA phone that is only spaces counts as missing. Spaces around a phone are cut off. No `!` please.',
    sw`
import Foundation

struct Person {
    var name: String
    var phone: String?
}

struct Screen {
    var name: String
    var person: Person?
}

func whomToCall(_ screen: Screen?, office: String?) -> String {
    // Your code here
    return "nobody"
}

print(whomToCall(Screen(name: "A", person: Person(name: "Ravi", phone: "98400")), office: "0452"))
print(whomToCall(Screen(name: "B", person: nil), office: "0452"))
`, sw`
import Foundation

struct Person {
    var name: String
    var phone: String?
}

struct Screen {
    var name: String
    var person: Person?
}

func usable(_ phone: String?) -> String? {
    guard let clean = phone?.trimmingCharacters(in: .whitespaces), !clean.isEmpty else { return nil }
    return clean
}

func whomToCall(_ screen: Screen?, office: String?) -> String {
    if let person = screen?.person, let phone = usable(person.phone) {
        return "\(person.name) \(phone)"
    }
    if let phone = usable(office) {
        return "office \(phone)"
    }
    return "nobody"
}

print(whomToCall(Screen(name: "A", person: Person(name: "Ravi", phone: "98400")), office: "0452"))
print(whomToCall(Screen(name: "B", person: nil), office: "0452"))
`,
    [T('the operator', 'whomToCall(Screen(name: "A", person: Person(name: "Ravi", phone: " 98400 ")), office: "0452")', '"Ravi 98400"'), T('nobody is there', 'whomToCall(Screen(name: "A", person: nil), office: "0452")', '"office 0452"'), T('without a phone', 'whomToCall(Screen(name: "A", person: Person(name: "Ravi", phone: nil)), office: " 0452")', '"office 0452"'), T('a phone of spaces', 'whomToCall(Screen(name: "A", person: Person(name: "Ravi", phone: "  ")), office: "0452")', '"office 0452"'), T('no screen', 'whomToCall(nil, office: "0452")', '"office 0452"'), T('nothing at all', 'whomToCall(nil, office: nil)', '"nobody"'), T('an empty office phone', 'whomToCall(nil, office: "")', '"nobody"')],
    ['The rule "spaces mean missing" is needed twice. Make a small function that gives a clean phone or `nil`.', '`if let a = …, let b = …` goes in only when both have a value.', '`screen?.person` is `nil` when the screen is `nil` or when nobody works there.'],
    'The small function turns three kinds of "no phone" (`nil`, empty, spaces) into one: `nil`. After that, `if let` says the rest.'),
  C('c3-seat', ['guard', 'optionals', 'tuples'], 'Read a Seat Number', 'Reading a short code and refusing everything that is wrong: tickets, plates, invoices all need it.',
    'The seats of the hall are called `A1` to `J20`: a row from A to J and a number from 1 to 20.\n\nWrite `seat(from text: String) -> (row: Int, number: Int)?`. For `"C12"` it returns `(row: 3, number: 12)`.\n\n- Small letters are fine, and spaces around the code too.\n- Everything else is `nil`: `K1`, `A0`, `A21`, `12`, `AA1`, an empty text.\n- `A+5` and `A05` are also `nil`.',
    sw`
import Foundation

func seat(from text: String) -> (row: Int, number: Int)? {
    // Your code here
    return nil
}

if let place = seat(from: "c12") {
    print("row \(place.row), number \(place.number)")
}
`, sw`
import Foundation

func seat(from text: String) -> (row: Int, number: Int)? {
    let code = text.trimmingCharacters(in: .whitespaces).uppercased()
    guard let letter = code.first, let row = Array("ABCDEFGHIJ").firstIndex(of: letter) else { return nil }
    let digits = code.dropFirst()
    guard let number = Int(digits), (1...20).contains(number), String(number) == digits else { return nil }
    return (row + 1, number)
}

if let place = seat(from: "c12") {
    print("row \(place.row), number \(place.number)")
}
`,
    [T('a normal seat', 'seat(from: "C12")!', '(row: 3, number: 12)'), T('small, with spaces', 'seat(from: " j20 ")!', '(row: 10, number: 20)'), T('the first one', 'seat(from: "A1")!', '(row: 1, number: 1)'), T('no such row', '["K1", "Z3", "-4"].map { seat(from: $0) == nil }', '[true, true, true]'), T('no such number', '["A0", "A21", "A-1"].map { seat(from: $0) == nil }', '[true, true, true]'), T('strange ones', '["A+5", "A05", "AA1", "A 5", "A5x"].map { seat(from: $0) == nil }', '[true, true, true, true, true]'), T('something is missing', '["", " ", "A", "12"].map { seat(from: $0) == nil }', '[true, true, true, true]')],
    ['`code.first` is the first letter or `nil`, `code.dropFirst()` is the rest.', '`Array("ABCDEFGHIJ").firstIndex(of: letter)` gives the place of the letter, or `nil`.', '`Int("+5")` and `Int("05")` are both 5. Turn the number back into a text and compare.'],
    'One `guard` after the other throws out what is wrong, and below them everything is safe. Reading and writing back (`String(number) == digits`) is a cheap way to refuse strange forms.'),
  S('sw-c3-bang', ['optionals', 'crash'], 'One Sign That Can Stop Everything', 'Most crashes of iPhone apps come from one small sign.',
    'This program works in every test of the team. One day it crashes at the counter. Which line is it?', sw`
let prices = ["Malar": 150, "Night Bus": 120]

func total(_ film: String, tickets: Int) -> Int {
    let price = prices[film]!
    return price * tickets
}

func line(_ film: String?) -> String {
    let name = film ?? "no film"
    return name.isEmpty ? "?" : name
}

print(line(nil), total("Malar", tickets: 2))
`, 3, ['Which line says: "Trust me, there is something in it"?', 'What does a dictionary give for a key that isn\'t there?'],
    '`prices[film]` is `nil` for a film without a price, and `!` on `nil` ends the program. Return an optional, or throw an error, and let the caller decide. Keep `!` for things that are wrong in the program itself, never for data.'),
  C('c3-discount', ['closures', 'functions as values', 'compactMap'], 'The Best Discount Wins', 'Rules that change every month shouldn\'t be a long chain of `if`. With functions as values they are a list.',
    'A rule is a function that gets the full price and gives a new price, or `nil` when it doesn\'t fit:\n\n```\ntypealias Rule = (Int) -> Int?\n```\n\nWrite two functions:\n\n- `best(_ price: Int, _ rules: [Rule]) -> Int` tries every rule **with the full price** and returns the lowest result. It is never more than the full price and never below 0. Without a fitting rule, it is the full price.\n- `minus(_ rupees: Int, from least: Int) -> Rule` makes a rule: `rupees` less, but only for prices of `least` or more.',
    sw`
typealias Rule = (Int) -> Int?

func best(_ price: Int, _ rules: [Rule]) -> Int {
    // Your code here
    return 0
}

func minus(_ rupees: Int, from least: Int) -> Rule {
    // Your code here
    return { _ in nil }
}

let half: Rule = { $0 / 2 }
print(best(500, [half, minus(100, from: 300)]))
`, sw`
typealias Rule = (Int) -> Int?

func best(_ price: Int, _ rules: [Rule]) -> Int {
    let lowest = rules.compactMap { rule in rule(price) }.min() ?? price
    return max(0, min(price, lowest))
}

func minus(_ rupees: Int, from least: Int) -> Rule {
    return { price in price >= least ? price - rupees : nil }
}

let half: Rule = { $0 / 2 }
print(best(500, [half, minus(100, from: 300)]))
`,
    [T('the lowest', 'best(500, [{ $0 / 2 }, minus(100, from: 300)])', '250'), T('the other way round', 'best(500, [minus(100, from: 300), { $0 - 1 }])', '400'), T('no rules', 'best(500, [])', '500'), T('no rule fits', 'best(200, [minus(100, from: 300), { _ in nil }])', '200'), T('never more than the full price', 'best(200, [{ $0 + 50 }])', '200'), T('never below 0', 'best(50, [minus(80, from: 10)])', '0'), T('exactly from', 'minus(100, from: 300)(300)', '200'), T('one below', 'minus(100, from: 300)(299)', 'nil'), T('every rule gets the full price', 'var seen: [Int] = []; _ = best(100, [{ seen.append($0); return 40 }, { seen.append($0); return nil }]); seen', '[100, 100]')],
    ['`compactMap` is `map` that throws the `nil` away.', '`min()` of an empty list is `nil`, so `?? price` helps.', 'A function can return a function: `return { price in … }`. It remembers `rupees` and `least`.'],
    'The closure from `minus` remembers the values that were there when it was made. A new campaign is now one more entry in a list, and `best` never changes.'),
  C('c3-numbers', ['closures', 'capture'], 'A Machine That Numbers Tickets', 'A function that remembers something is the smallest object there is.',
    'Write `ticketMachine(_ letter: String, last: Int) -> () -> String?`. It returns a **function**. Each call of it gives the next number: `"A-001"`, `"A-002"` … up to `last`, and then always `nil`.\n\n- The number has three digits, from 1000 on more.\n- Two machines don\'t know each other.',
    sw`
import Foundation

func ticketMachine(_ letter: String, last: Int) -> () -> String? {
    // Your code here
    return { nil }
}

let next = ticketMachine("A", last: 2)
print(next() ?? "-", next() ?? "-", next() ?? "-")
`, sw`
import Foundation

func ticketMachine(_ letter: String, last: Int) -> () -> String? {
    var number = 0
    return {
        guard number < last else { return nil }
        number += 1
        return letter + "-" + String(format: "%03d", number)
    }
}

let next = ticketMachine("A", last: 2)
print(next() ?? "-", next() ?? "-", next() ?? "-")
`,
    [T('two tickets', 'let m = ticketMachine("A", last: 2); [m(), m()]', '["A-001", "A-002"]'), T('then nothing more', 'let m = ticketMachine("A", last: 1); [m(), m(), m()]', '["A-001", nil, nil]'), T('two machines', 'let a = ticketMachine("A", last: 9), b = ticketMachine("B", last: 9); _ = a(); [a(), b()]', '["A-002", "B-001"]'), T('a second name is the same machine', 'let a = ticketMachine("A", last: 9); let same = a; _ = a(); same()', '"A-002"'), T('four digits', 'let m = ticketMachine("A", last: 1000); for _ in 1..<1000 { _ = m() }; m()', '"A-1000"'), T('an empty roll', 'ticketMachine("A", last: 0)()', 'nil')],
    ['The counter is a `var` **outside** of the closure and inside of `ticketMachine`.', 'Every call of `ticketMachine` makes a new counter, so two machines are separate by themselves.', '`String(format: "%03d", 7)` is `007`.'],
    'The closure keeps the variable `number` alive, although `ticketMachine` has ended long ago. This is called **capturing**. Functions are reference types: a second name for the machine means the same machine.'),

  // ---------- 4 Types ----------
  M('sw-c4-ref', ['struct', 'class', 'references'], 'Copy or the Same Thing?', 'struct or class is the first decision for every type you write.',
    'What is printed?', sw`
struct Ticket { var seat = "A1" }
class Wallet { var ticket = Ticket() }

let mine = Wallet()
let yours = mine
var copy = mine.ticket
yours.ticket.seat = "B2"
copy.seat = "C3"
print(mine.ticket.seat, yours.ticket.seat, copy.seat)
`,
    ['`B2 B2 C3`', '`A1 B2 C3`', '`C3 C3 C3`', 'It does not compile, because `yours` is a `let`'],
    ['`Wallet` is a class: how many wallets are there?', '`Ticket` is a struct: `var copy = …` makes a new one.', '`let yours` locks the name. What it points to is a class.'],
    'There is one wallet with two names, so both show `B2`. The ticket in `copy` is a value of its own. And `let` with a class means only: this name always points to the same object.'),
  C('c4-hall', ['struct', 'mutating', 'private(set)'], 'A Hall That Can\'t Be Oversold', 'Rules belong into the type, so that nobody can forget them outside.',
    'Write `struct Hall` with `init?(name: String, seats: Int)`:\n\n- With `seats` below 1, `init?` gives `nil`.\n- `sell(_ seat: Int) -> Bool` sells a seat from 1 to `seats`. It returns `false` and changes nothing when the seat doesn\'t exist or is sold already.\n- `giveBack(_ seat: Int) -> Bool` says if the seat was sold before.\n- `free` is the number of free seats, `name` the name.\n- `sold` is a **sorted** list of the sold seats. From outside it can be read, but not changed.',
    sw`
struct Hall {
    let name: String

    init?(name: String, seats: Int) {
        // Your code here
        self.name = name
    }

    // Your code here
}
`, sw`
struct Hall {
    let name: String
    private let seats: Int
    private var taken: Set<Int> = []

    init?(name: String, seats: Int) {
        guard seats > 0 else { return nil }
        self.name = name
        self.seats = seats
    }

    var free: Int { seats - taken.count }
    var sold: [Int] { taken.sorted() }

    mutating func sell(_ seat: Int) -> Bool {
        guard (1...seats).contains(seat) else { return false }
        return taken.insert(seat).inserted
    }

    mutating func giveBack(_ seat: Int) -> Bool {
        taken.remove(seat) != nil
    }
}
`,
    [T('sell two', 'var h = Hall(name: "Raja", seats: 3)!; [h.sell(3), h.sell(1)].description + " \\(h.sold) \\(h.free)"', '"[true, true] [1, 3] 1"'), T('sold already', 'var h = Hall(name: "Raja", seats: 3)!; _ = h.sell(2); [h.sell(2), h.free == 2]', '[false, true]'), T('no such seat', 'var h = Hall(name: "Raja", seats: 3)!; [h.sell(0), h.sell(4), h.sell(-1), h.sold.isEmpty]', '[false, false, false, true]'), T('give back', 'var h = Hall(name: "Raja", seats: 3)!; _ = h.sell(2); [h.giveBack(2), h.giveBack(2), h.free == 3]', '[true, false, true]'), T('a copy is another hall', 'var h = Hall(name: "Raja", seats: 3)!; let before = h; _ = h.sell(1); [before.free, h.free]', '[3, 2]'), T('a hall without seats', '[Hall(name: "x", seats: 0) == nil, Hall(name: "x", seats: 1) == nil]', '[true, false]'), T('the name', 'Hall(name: "Raja", seats: 1)!.name', '"Raja"')],
    ['A `Set<Int>` can\'t hold a number twice. `insert` returns a pair, and `.inserted` says if it was new.', '`free` and `sold` can be **computed**: `var free: Int { seats - taken.count }`. So they can never be wrong.', 'A method that changes the struct is called `mutating func`.'],
    'Everything that can be calculated isn\'t stored, so there is nothing that can disagree. And because `Hall` is a struct, a copy is a photo of that moment.', { demo: 'var hall = Hall(name: "Raja", seats: 3)!\nprint(hall.sell(2), hall.sell(2), hall.sold, hall.free)' }),
  C('c4-pay', ['enum', 'associated values', 'switch'], 'Three Ways to Pay', 'An enum with values says: exactly one of these, and each one brings its own data.',
    'Write `receipt(_ total: Int, _ payment: Payment) -> String` for these ways to pay (all amounts in rupees):\n\n| Payment | Receipt |\n|---|---|\n| cash, given 500 for 300 | `cash, change 200` |\n| cash, given exactly | `cash` |\n| cash, given too little | `50 missing` |\n| card | `card ending in 4711` (the last 4 digits) |\n| voucher with enough value | `voucher GIFT, 100 left` |\n| voucher with less | `voucher GIFT, 50 to pay` |\n\nA voucher with exactly the right value says `voucher GIFT, 0 left`. Don\'t use `default`.',
    sw`
enum Payment {
    case cash(given: Int)
    case card(number: String)
    case voucher(code: String, value: Int)
}

func receipt(_ total: Int, _ payment: Payment) -> String {
    // Your code here
    return ""
}

print(receipt(300, .cash(given: 500)))
print(receipt(300, .voucher(code: "GIFT", value: 250)))
`, sw`
enum Payment {
    case cash(given: Int)
    case card(number: String)
    case voucher(code: String, value: Int)
}

func receipt(_ total: Int, _ payment: Payment) -> String {
    switch payment {
    case .cash(let given) where given < total:
        return "\(total - given) missing"
    case .cash(let given):
        return given == total ? "cash" : "cash, change \(given - total)"
    case .card(let number):
        return "card ending in \(number.suffix(4))"
    case .voucher(let code, let value):
        return value >= total ? "voucher \(code), \(value - total) left" : "voucher \(code), \(total - value) to pay"
    }
}

print(receipt(300, .cash(given: 500)))
print(receipt(300, .voucher(code: "GIFT", value: 250)))
`,
    [T('change', 'receipt(300, .cash(given: 500))', '"cash, change 200"'), T('exactly', 'receipt(300, .cash(given: 300))', '"cash"'), T('too little', 'receipt(300, .cash(given: 250))', '"50 missing"'), T('card', 'receipt(300, .card(number: "5555 1234 9876 4711"))', '"card ending in 4711"'), T('voucher', 'receipt(300, .voucher(code: "GIFT", value: 400))', '"voucher GIFT, 100 left"'), T('exactly the voucher', 'receipt(300, .voucher(code: "GIFT", value: 300))', '"voucher GIFT, 0 left"'), T('not enough', 'receipt(300, .voucher(code: "X", value: 250))', '"voucher X, 50 to pay"')],
    ['`case .cash(let given):` takes the value out of the case.', '`case .cash(let given) where given < total:` is only for that part. Put it first.', '`number.suffix(4)` are the last four letters.'],
    'Without `default`, the compiler is on your side: when somebody adds `.upi(id:)` next year, every `switch` that forgot it becomes an error with its line number.'),
  C('c4-priced', ['protocol', 'extension', 'generics'], 'Everything That Has a Price', 'Protocols with extensions are the Swift way to give the same skill to many types.',
    'A protocol is given: `protocol Priced { var name: String { get }; var paise: Int { get } }`.\n\n1. Give **every** `Priced` thing a `label`: `Popcorn: Rs 120.50`\n2. Give every `Sequence` of `Priced` things a `total` (paise, 0 when empty) and a method `cheapest() -> Element?`. With equal prices, the first one.\n3. Make `Snack` and `Ticket` fit the protocol. The name of a ticket is `Ticket A1`. A ticket costs 150 rupees, in the rows A and B 200.',
    sw`
protocol Priced {
    var name: String { get }
    var paise: Int { get }
}

struct Snack {
    var name: String
    var paise: Int
}

struct Ticket {
    var seat: String
}

// Your code here
`, sw`
protocol Priced {
    var name: String { get }
    var paise: Int { get }
}

struct Snack {
    var name: String
    var paise: Int
}

struct Ticket {
    var seat: String
}

extension Priced {
    var label: String {
        let rest = paise % 100
        return "\(name): Rs \(paise / 100).\(rest < 10 ? "0" : "")\(rest)"
    }
}

extension Sequence where Element: Priced {
    var total: Int { reduce(0) { $0 + $1.paise } }

    func cheapest() -> Element? {
        self.min { $0.paise < $1.paise }
    }
}

extension Snack: Priced {}

extension Ticket: Priced {
    var name: String { "Ticket \(seat)" }
    var paise: Int { seat.hasPrefix("A") || seat.hasPrefix("B") ? 20000 : 15000 }
}
`,
    [T('a label', 'Snack(name: "Popcorn", paise: 12050).label', '"Popcorn: Rs 120.50"'), T('one digit', 'Snack(name: "Sweet", paise: 5).label', '"Sweet: Rs 0.05"'), T('tickets', '[Ticket(seat: "A1").label, Ticket(seat: "B9").label, Ticket(seat: "C1").label]', '["Ticket A1: Rs 200.00", "Ticket B9: Rs 200.00", "Ticket C1: Rs 150.00"]'), T('the total', '[Ticket(seat: "A1"), Ticket(seat: "C1")].total', '35000'), T('nothing', '[Snack]().total', '0'), T('also for other sequences', '[Snack(name: "a", paise: 5), Snack(name: "b", paise: 7)].lazy.filter { $0.paise > 5 }.total', '7'), T('the cheapest', '[Snack(name: "a", paise: 9), Snack(name: "b", paise: 7), Snack(name: "c", paise: 7)].cheapest()!.name', '"b"'), T('no cheapest', '[Ticket]().cheapest() == nil', 'true'), T('a type of our own', 'Cap().label', '"Cap: Rs 99.00"', { more: 'struct Cap: Priced { let name = "Cap"; let paise = 9900 }' })],
    ['`extension Priced { var label: String { … } }` gives `label` to everything that fits the protocol.', '`extension Sequence where Element: Priced { … }` works for arrays, sets and everything else you can loop over.', '`Snack` has all it needs. `extension Snack: Priced {}` is enough.'],
    'You added skills to arrays of your own things without touching `Array`. `Cap` in the last check was written later, and it got `label` for free.', { difficulty: 'hard', demo: 'print(Snack(name: "Popcorn", paise: 12050).label)\nprint([Ticket(seat: "A1"), Ticket(seat: "C1")].total)' }),
  C('c4-undo', ['generics', 'struct', 'stack'], 'Undo and Redo for Anything', 'Every editor has these two buttons. The logic behind them is small when the type is right.',
    'Write `struct History<Value: Equatable>` that starts with `init(_ value: Value)`:\n\n- `current` is the value now. It can only be read.\n- `set(_ value: Value)` makes a new step. The same value as now makes **no** step.\n- `undo() -> Bool` goes one step back, `redo() -> Bool` forward again. They return `false` when there is no such step.\n- After `set` with a new value, `redo` has nothing any more.\n- `canUndo` and `canRedo` are `Bool`.',
    sw`
struct History<Value: Equatable> {
    var current: Value

    init(_ value: Value) {
        current = value
    }

    // Your code here
}
`, sw`
struct History<Value: Equatable> {
    private(set) var current: Value
    private var past: [Value] = []
    private var future: [Value] = []

    init(_ value: Value) {
        current = value
    }

    var canUndo: Bool { !past.isEmpty }
    var canRedo: Bool { !future.isEmpty }

    mutating func set(_ value: Value) {
        guard value != current else { return }
        past.append(current)
        future = []
        current = value
    }

    mutating func undo() -> Bool {
        guard let last = past.popLast() else { return false }
        future.append(current)
        current = last
        return true
    }

    mutating func redo() -> Bool {
        guard let next = future.popLast() else { return false }
        past.append(current)
        current = next
        return true
    }
}
`,
    [T('undo', 'var h = History(1); h.set(2); h.set(3); _ = h.undo(); h.current', '2'), T('undo and redo', 'var h = History("a"); h.set("b"); h.set("c"); _ = h.undo(); _ = h.undo(); _ = h.redo(); h.current', '"b"'), T('redo twice', 'var h = History("a"); h.set("b"); h.set("c"); _ = h.undo(); _ = h.undo(); _ = h.redo(); _ = h.redo(); h.current', '"c"'), T('nothing to undo', 'var h = History(1); [h.undo(), h.redo(), h.canUndo, h.canRedo]', '[false, false, false, false]'), T('a new step ends redo', 'var h = History(1); h.set(2); _ = h.undo(); h.set(5); [h.redo(), h.canRedo, h.canUndo, h.current == 5]', '[false, false, true, true]'), T('the same value is no step', 'var h = History(1); h.set(2); _ = h.undo(); h.set(1); [h.canUndo, h.canRedo]', '[false, true]'), T('undo after redo', 'var h = History(1); h.set(2); _ = h.undo(); _ = h.redo(); [h.undo(), h.current == 1]', '[true, true]')],
    ['Two lists are enough: the past and the future.', '`popLast()` takes the last one out and gives `nil` when the list is empty.', 'What has to move from where to where at `undo`? Draw three boxes: past, now, future.'],
    'Two stacks and one value. Because `Value` only has to be `Equatable`, the same type works for a number, a text or the whole document.', { difficulty: 'hard', demo: 'var text = History("Hello")\ntext.set("Hello Raja")\n_ = text.undo()\nprint(text.current, text.canRedo)' }),
  M('sw-c4-weak', ['class', 'ARC', 'weak'], 'Who Says Goodbye?', 'Swift frees objects by counting names. Two objects that hold each other are never free, and the memory of the app grows.',
    '`deinit` runs when an object is thrown away. What is printed?', sw`
class Hall {
    var guard1: Watcher?
    deinit { print("hall gone") }
}
class Watcher {
    var hall: Hall?
    deinit { print("watcher gone") }
}

func evening() {
    let hall = Hall()
    let watcher = Watcher()
    hall.guard1 = watcher
    watcher.hall = hall
}
evening()
print("lights off")
`,
    ['Only `lights off`', '`hall gone`, `watcher gone`, `lights off`', '`lights off`, `hall gone`, `watcher gone`', '`watcher gone`, `lights off`'],
    ['An object lives as long as at least one strong name points to it.', 'After `evening()` the two names are gone. But who still holds the hall?'],
    'The hall holds the watcher, the watcher holds the hall, so both counts stay at 1 forever. Write `weak var hall: Hall?` on one side. A weak name doesn\'t count and becomes `nil` by itself.')
];
