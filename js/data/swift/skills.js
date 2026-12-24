/** Swift track, chapters 5 to 9. */
import { sw, M, S, C, T, I } from './kit.js';

export const SWIFT_SKILLS = [
  // ---------- 5 Data Structures and Algorithms ----------
  C('c5-pair', ['Dictionary', 'O(n)'], 'Two Things for One Voucher', 'The most asked question in interviews, and a real trick: remember what you have seen.',
    'A voucher has to be used up exactly, with **two** things from the counter.\n\nWrite `pair(_ prices: [Int], sum: Int) -> (Int, Int)?`. It returns the **places** of two different things whose prices together are exactly `sum`.\n\n- The smaller place comes first.\n- If there are several pairs, take the one whose second place is the smallest. If two are still equal, take the smallest first place.\n- No pair: `nil`\n\nOne check has 200,000 prices. Two loops inside of each other are too slow for it.',
    sw`
func pair(_ prices: [Int], sum: Int) -> (Int, Int)? {
    // Your code here
    return nil
}

if let (a, b) = pair([40, 90, 60, 10], sum: 100) {
    print(a, b)
}
`, sw`
func pair(_ prices: [Int], sum: Int) -> (Int, Int)? {
    var firstPlace: [Int: Int] = [:]
    for (i, price) in prices.enumerated() {
        if let other = firstPlace[sum - price] { return (other, i) }
        if firstPlace[price] == nil { firstPlace[price] = i }
    }
    return nil
}

if let (a, b) = pair([40, 90, 60, 10], sum: 100) {
    print(a, b)
}
`,
    [T('one pair', 'pair([40, 90, 60, 10], sum: 100)!', '(0, 2)'), T('nothing is used twice', 'pair([50, 10, 20], sum: 100) == nil', 'true'), T('two equal prices', 'pair([50, 10, 50, 50], sum: 100)!', '(0, 2)'), T('the smallest second place', 'pair([10, 20, 80, 90], sum: 100)!', '(1, 2)'), T('the smallest first place', 'pair([30, 30, 70], sum: 100)!', '(0, 2)'), T('nothing there', 'pair([], sum: 0) == nil', 'true'), T('200,000 prices', 'pair(Array(stride(from: 0, to: 400_000, by: 2)) + [1], sum: 399_999)!', '(199999, 200000)')],
    ['Go through the list once. For each price ask: did I already see `sum - price`?', 'A dictionary from the price to its place answers that in one step.', 'First ask, then put the own price in. Otherwise a thing finds itself.'],
    'One dictionary turns 20 billion steps into 200,000. "Have I seen this before?" is the question behind half of all fast solutions.'),
  C('c5-window', ['window', 'Set', 'O(n)'], 'The Longest Run of Different Films', 'A window that only moves forward replaces two loops. It works for texts, for sales and for network packets.',
    'The board shows which film ran each evening. Write `longestRun(_ films: [String]) -> Int`: how many evenings in a row had only **different** films, at most?\n\n`["a", "b", "a", "c", "b", "b"]` gives 3 (`b a c` or `a c b`).\n\nOne check has 200,000 evenings.',
    sw`
func longestRun(_ films: [String]) -> Int {
    // Your code here
    return 0
}

print(longestRun(["a", "b", "a", "c", "b", "b"]))
`, sw`
func longestRun(_ films: [String]) -> Int {
    var lastSeen: [String: Int] = [:]
    var start = 0
    var best = 0
    for (day, film) in films.enumerated() {
        if let before = lastSeen[film], before >= start { start = before + 1 }
        lastSeen[film] = day
        best = max(best, day - start + 1)
    }
    return best
}

print(longestRun(["a", "b", "a", "c", "b", "b"]))
`,
    [T('three evenings', 'longestRun(["a", "b", "a", "c", "b", "b"])', '3'), T('always the same', 'longestRun(["a", "a", "a"])', '1'), T('all different', 'longestRun(["a", "b", "c", "d"])', '4'), T('nothing', 'longestRun([])', '0'), T('the window goes on right behind the old one', 'longestRun(["a", "b", "c", "a", "d"])', '4'), T('an old film from before the window', 'longestRun(["a", "b", "b", "a", "c"])', '3'), T('200,000 evenings', 'longestRun((0..<200_000).map { String($0 % 50_000) })', '50000')],
    ['Keep the start of the window. The end moves one evening further in each step.', 'When the film was already in the window, the window starts right after its last evening.', 'The last evening may lie **before** the window. Then nothing happens: the start never goes back.'],
    'Each evening is looked at once. The trap is the film that was seen long ago: without `before >= start`, the window would jump back.'),
  C('c5-first', ['debugging', 'binary search'], 'Fix It: The Search That Skips One', 'Binary search looks easy. In practice, most first versions of it are wrong.',
    '`firstShow(_ times: [Int], from now: Int) -> Int?` gets sorted times and returns the first one at `now` or later. In each step it throws away half of the list.\n\nIt is wrong for some lists, and for one kind of list it never ends (the page stops it). Repair it, and keep the halves: a check counts nothing, but it has a million times.',
    sw`
func firstShow(_ times: [Int], from now: Int) -> Int? {
    var low = 0
    var high = times.count - 1
    while low < high {
        let middle = (low + high) / 2
        if times[middle] < now {
            low = middle
        } else {
            high = middle - 1
        }
    }
    return times[low]
}

print(firstShow([600, 840, 1080], from: 700) ?? 0)
`, sw`
func firstShow(_ times: [Int], from now: Int) -> Int? {
    var low = 0
    var high = times.count
    while low < high {
        let middle = (low + high) / 2
        if times[middle] < now {
            low = middle + 1
        } else {
            high = middle
        }
    }
    return low < times.count ? times[low] : nil
}

print(firstShow([600, 840, 1080], from: 700) ?? 0)
`,
    [T('in the middle', 'firstShow([600, 840, 1080], from: 700)!', '840'), T('exactly', 'firstShow([600, 840, 1080], from: 840)!', '840'), T('before the first', 'firstShow([600, 840, 1080], from: 0)!', '600'), T('the last one', 'firstShow([600, 840, 1080], from: 1080)!', '1080'), T('too late', 'firstShow([600, 840, 1080], from: 1081) == nil', 'true'), T('no shows', 'firstShow([], from: 5) == nil', 'true'), T('one show', '[firstShow([600], from: 600) ?? -1, firstShow([600], from: 601) ?? -1]', '[600, -1]'), T('every place of a long list', 'let t = Array(stride(from: 0, to: 60, by: 3)); (0..<58).allSatisfy { n in firstShow(t, from: n) == t.first { $0 >= n } }', 'true'), T('a million', 'firstShow(Array(0..<1_000_000), from: 765_432)!', '765432')],
    ['Say what `low` and `high` mean: everything before `low` is too early, everything from `high` on fits.', '`times[middle] < now` means: `middle` itself is too early as well. Where does `low` go then?', 'If all shows are too early, the answer lies behind the end. So `high` must start there.'],
    'Decide on one meaning for the two borders and keep it in every line. Then `middle + 1` and `middle` aren\'t luck but follow from it.'),
  C('c5-gaps', ['sorting', 'sweep'], 'When Can We Clean the Hall?', 'Calendars, rooms and machines: overlapping times are everywhere.',
    'A show is `(from, to)` in minutes after midnight. Several may overlap, because the hall is also rented out, and they come in any order.\n\nWrite `gaps(_ shows: [(Int, Int)], open: Int, close: Int, least: Int) -> [(Int, Int)]`: all free times between `open` and `close` that are at least `least` minutes long, the earliest first.\n\nShows can start before `open` or end after `close`. One that ends at 600 and one that starts at 600 leave no gap.',
    sw`
func gaps(_ shows: [(Int, Int)], open: Int, close: Int, least: Int) -> [(Int, Int)] {
    // Your code here
    return []
}

print(gaps([(600, 750), (900, 1050)], open: 540, close: 1200, least: 30))
`, sw`
func gaps(_ shows: [(Int, Int)], open: Int, close: Int, least: Int) -> [(Int, Int)] {
    var free: [(Int, Int)] = []
    var end = open
    for (from, to) in shows.sorted(by: { $0.0 < $1.0 }) {
        let start = min(from, close)
        if start - end >= least { free.append((end, start)) }
        end = max(end, to)
    }
    if close - end >= least { free.append((end, close)) }
    return free
}

print(gaps([(600, 750), (900, 1050)], open: 540, close: 1200, least: 30))
`,
    [T('three gaps', 'gaps([(600, 750), (900, 1050)], open: 540, close: 1200, least: 30)', '[(540, 600), (750, 900), (1050, 1200)]'), T('any order', 'gaps([(900, 1050), (600, 750)], open: 600, close: 1050, least: 30)', '[(750, 900)]'), T('one inside of the other', 'gaps([(600, 1000), (650, 700)], open: 600, close: 1100, least: 10)', '[(1000, 1100)]'), T('too short', 'gaps([(600, 750), (779, 900)], open: 600, close: 900, least: 30)', '[]'), T('just long enough', 'gaps([(600, 750), (780, 900)], open: 600, close: 900, least: 30)', '[(750, 780)]'), T('before and after the opening', 'gaps([(500, 620), (850, 1000), (1100, 1200)], open: 600, close: 900, least: 1)', '[(620, 850)]'), T('a show after closing time', 'gaps([(1000, 1100)], open: 600, close: 900, least: 1)', '[(600, 900)]'), T('a free day', 'gaps([], open: 600, close: 900, least: 60)', '[(600, 900)]')],
    ['Sort by the start first. Then one walk from left to right is enough.', 'Remember up to when the hall is taken. For each show: is there time between that and its start?', 'A long show can end after the next one. So take `max(end, to)`, not just `to`.'],
    'Sort first, then sweep once and keep the latest end. `max` is the heart of it: without it, a short show inside of a long one would open a gap that isn\'t there.'),
  C('c5-heap', ['heap', 'generics', 'O(log n)'], 'Build Your Own Heap', 'Swift has no heap in its standard library. After this exercise you can build one from memory.',
    'Write `struct Heap<Element>` with `init(by before: @escaping (Element, Element) -> Bool)`. `before(a, b)` says that `a` comes out before `b`.\n\n- `mutating func push(_ x: Element)`\n- `mutating func pop() -> Element?` takes out the one that comes first, or gives `nil`.\n- `count`\n\nOne check pushes and pops 100,000 numbers. Sorting the list at every `push` is too slow.',
    sw`
struct Heap<Element> {
    private var items: [Element] = []
    private let before: (Element, Element) -> Bool

    init(by before: @escaping (Element, Element) -> Bool) {
        self.before = before
    }

    // Your code here
}
`, sw`
struct Heap<Element> {
    private var items: [Element] = []
    private let before: (Element, Element) -> Bool

    init(by before: @escaping (Element, Element) -> Bool) {
        self.before = before
    }

    var count: Int { items.count }

    mutating func push(_ x: Element) {
        items.append(x)
        var i = items.count - 1
        while i > 0, before(items[i], items[(i - 1) / 2]) {
            items.swapAt(i, (i - 1) / 2)
            i = (i - 1) / 2
        }
    }

    mutating func pop() -> Element? {
        guard !items.isEmpty else { return nil }
        items.swapAt(0, items.count - 1)
        let top = items.removeLast()
        var i = 0
        while true {
            var first = i
            for child in [2 * i + 1, 2 * i + 2] where child < items.count && before(items[child], items[first]) {
                first = child
            }
            if first == i { return top }
            items.swapAt(i, first)
            i = first
        }
    }
}
`,
    [T('the smallest first', 'var h = Heap<Int>(by: <); for x in [5, 1, 4, 1, 3] { h.push(x) }; return (0..<5).map { _ in h.pop()! }', '[1, 1, 3, 4, 5]'), T('the largest first', 'var h = Heap<Int>(by: >); for x in [5, 1, 9] { h.push(x) }; h.pop()!', '9'), T('empty', 'var h = Heap<Int>(by: <); h.pop() == nil', 'true'), T('push after pop', 'var h = Heap<Int>(by: <); h.push(5); h.push(2); _ = h.pop(); h.push(1); return [h.count, h.pop()!, h.pop()!, h.count]', '[2, 1, 5, 0]'), T('things with a time', 'var h = Heap<(Int, String)>(by: { $0.0 < $1.0 }); h.push((9, "late")); h.push((3, "early")); h.pop()!.1', '"early"'), T('like sorting', 'let xs = (0..<500).map { $0 * 7919 % 1009 }; var h = Heap<Int>(by: <); for x in xs { h.push(x) }; return (0..<500).map { _ in h.pop()! } == xs.sorted()', 'true'), T('100,000 numbers', 'var h = Heap<Int>(by: <); for i in 0..<100_000 { h.push(i * 7919 % 100_003) }; var last = -1; while let x = h.pop() { if x < last { return false }; last = x }; return true', 'true')],
    ['Think of a tree in an array: the children of place `i` are at `2i + 1` and `2i + 2`, its parent is at `(i - 1) / 2`.', '`push`: put it at the end and let it climb while it comes before its parent.', '`pop`: swap the first with the last, take the last one off, and let the new first one sink. Swap with the child that comes first.'],
    'Both ways are only as long as the tree is high: 17 steps for 100,000 things. The heap isn\'t sorted. It only knows for sure who is first.', { difficulty: 'hard', demo: 'var heap = Heap<Int>(by: <)\nfor x in [5, 1, 4] { heap.push(x) }\nwhile let x = heap.pop() { print(x) }' }),
  C('c5-exit', ['graph', 'BFS'], 'The Shortest Way to the Exit', 'Navigation, networks, games: the fewest steps are always found by the same search.',
    'The plan of the hall is a list of lines. `S` is your seat, `E` an exit (there can be several), `#` is blocked, `.` is free.\n\nWrite `stepsToExit(_ plan: [String]) -> Int?`: the fewest steps to the nearest exit. A step goes up, down, left or right. `nil` if there is no way, or no `S`.\n\nOne check has a plan with 300 x 300 places.',
    sw`
func stepsToExit(_ plan: [String]) -> Int? {
    // Your code here
    return nil
}

print(stepsToExit(["S.#", ".#E", "..."]) ?? -1)
`, sw`
func stepsToExit(_ plan: [String]) -> Int? {
    let grid = plan.map(Array.init)
    guard let row = grid.firstIndex(where: { $0.contains("S") }), let column = grid[row].firstIndex(of: "S") else { return nil }
    var seen = grid.map { $0.map { _ in false } }
    seen[row][column] = true
    var ring = [(row, column)]
    var steps = 0
    while !ring.isEmpty {
        var next: [(Int, Int)] = []
        for (r, c) in ring {
            if grid[r][c] == "E" { return steps }
            for (y, x) in [(r - 1, c), (r + 1, c), (r, c - 1), (r, c + 1)]
            where grid.indices.contains(y) && grid[y].indices.contains(x) && grid[y][x] != "#" && !seen[y][x] {
                seen[y][x] = true
                next.append((y, x))
            }
        }
        ring = next
        steps += 1
    }
    return nil
}

print(stepsToExit(["S.#", ".#E", "..."]) ?? -1)
`,
    [T('around the corner', 'stepsToExit(["S.#", ".#E", "..."])!', '5'), T('next to it', 'stepsToExit(["SE"])!', '1'), T('the nearest exit', 'stepsToExit(["E..S.E"])!', '2'), T('no way', 'stepsToExit(["S#E"]) == nil', 'true'), T('not across a corner', 'stepsToExit(["S#", "#E"]) == nil', 'true'), T('no seat, no exit, no plan', '[stepsToExit(["..E"]) == nil, stepsToExit(["S.."]) == nil, stepsToExit([]) == nil]', '[true, true, true]'), T('lines of different length', 'stepsToExit(["S", "...E"])!', '4'), T('a large hall', 'var plan = Array(repeating: String(repeating: ".", count: 300), count: 300); plan[0] = "S" + plan[0].dropFirst(); plan[299] = plan[299].dropLast() + "E"; return stepsToExit(plan)!', '598')],
    ['Go in rings: first everything that is 1 step away, then everything that is 2 steps away.', 'Mark a place as seen **when you put it into the list**, not later. Otherwise it comes in many times.', 'Turn each line into an `Array` first. A `String` has no `line[3]`, and finding the third letter takes time.'],
    'Breadth-first search: the first time you meet an exit is on the shortest way. Marking early is what keeps it fast.', { difficulty: 'hard' }),
  C('c5-films', ['dynamic programming'], 'Films for a Rented Evening', 'A best choice under a limit: the same pattern plans budgets, trucks and cloud servers.',
    'A club rents the hall for some minutes. Each film has a length and a number of fans. Write `mostFans(_ films: [(minutes: Int, fans: Int)], time: Int) -> Int`: the largest sum of fans for films that fit into the time together. Each film runs at most once.\n\nTrying all combinations is too slow: one check has 60 films.',
    sw`
func mostFans(_ films: [(minutes: Int, fans: Int)], time: Int) -> Int {
    // Your code here
    return 0
}

print(mostFans([(90, 60), (120, 100), (100, 70)], time: 200))
`, sw`
func mostFans(_ films: [(minutes: Int, fans: Int)], time: Int) -> Int {
    var best = Array(repeating: 0, count: time + 1)
    for film in films where film.minutes <= time {
        for t in stride(from: time, through: film.minutes, by: -1) {
            best[t] = max(best[t], best[t - film.minutes] + film.fans)
        }
    }
    return best[time]
}

print(mostFans([(90, 60), (120, 100), (100, 70)], time: 200))
`,
    [T('two short ones beat a long one', 'mostFans([(90, 60), (120, 100), (100, 70)], time: 200)', '130'), T('the greedy choice is wrong', 'mostFans([(60, 10), (100, 60), (120, 100)], time: 220)', '160'), T('each film only once', 'mostFans([(50, 30)], time: 200)', '30'), T('too long', 'mostFans([(300, 999)], time: 200)', '0'), T('exactly', 'mostFans([(200, 5)], time: 200)', '5'), T('no time, no films', '[mostFans([(10, 5)], time: 0), mostFans([], time: 90)]', '[0, 0]'), T('60 films', 'mostFans((1...60).map { (minutes: 60 + $0 * 37 % 90, fans: $0 * 53 % 101) }, time: 1000)', '947')],
    ['Ask smaller questions: how many fans are possible in 0, 1, 2 … `time` minutes?', 'With a new film, each time `t` has two ways: leave it out (`best[t]`), or show it (`best[t - minutes] + fans`).', 'Go through the times from large to small. The other way round, the same film would run twice.'],
    'Dynamic programming: solve the small questions once and build on them. The direction of the inner loop decides between "each film once" and "as often as you like".', { difficulty: 'hard' }),

  // ---------- 6 Errors and Tests ----------
  C('c6-book', ['throws', 'Error', 'enum'], 'Say What Went Wrong', '`false` says that it didn\'t work. An error says why, and the caller can react.',
    'Write `func book(_ text: String, free: Int) throws -> Int`. `text` is what a person typed as the number of tickets.\n\n1. No whole number: `BookingError.notANumber("abc")` with the text as it was typed\n2. Below 1: `BookingError.tooFew`\n3. More than 10: `BookingError.tooMany(limit: 10)`\n4. More than `free`: `BookingError.soldOut(left: 3)`\n5. Otherwise return the number.\n\nThe rules are checked in this order. Spaces around the number are fine. Write the enum as well.\n\nThen write `message(for error: any Error) -> String`: `Only 3 seats left.` for `soldOut`, `At most 10 tickets.` for `tooMany` (with its limit), `Please type a number from 1.` for the other two, and `Something went wrong.` for every other error.',
    sw`
import Foundation

enum BookingError: Error {
    case tooFew
}

func book(_ text: String, free: Int) throws -> Int {
    // Your code here
    return 0
}

func message(for error: any Error) -> String {
    // Your code here
    return ""
}

do {
    print(try book("5", free: 3))
} catch {
    print(message(for: error))
}
`, sw`
import Foundation

enum BookingError: Error {
    case notANumber(String)
    case tooFew
    case tooMany(limit: Int)
    case soldOut(left: Int)
}

func book(_ text: String, free: Int) throws -> Int {
    guard let count = Int(text.trimmingCharacters(in: .whitespaces)) else { throw BookingError.notANumber(text) }
    guard count >= 1 else { throw BookingError.tooFew }
    guard count <= 10 else { throw BookingError.tooMany(limit: 10) }
    guard count <= free else { throw BookingError.soldOut(left: free) }
    return count
}

func message(for error: any Error) -> String {
    switch error {
    case BookingError.soldOut(let left): "Only \(left) seats left."
    case BookingError.tooMany(let limit): "At most \(limit) tickets."
    case is BookingError: "Please type a number from 1."
    default: "Something went wrong."
    }
}

do {
    print(try book("5", free: 3))
} catch {
    print(message(for: error))
}
`,
    [T('it works', 'try book(" 4 ", free: 4)', '4'), T('no number', 'try book("four", free: 9)', 'throws BookingError.notANumber("four")'), T('too few', 'try book("0", free: 0)', 'throws BookingError.tooFew'), T('too many comes before sold out', 'try book("11", free: 3)', 'throws BookingError.tooMany(limit: 10)'), T('sold out', 'try book("4", free: 3)', 'throws BookingError.soldOut(left: 3)'), T('messages', '[message(for: BookingError.soldOut(left: 1)), message(for: BookingError.tooMany(limit: 6))]', '["Only 1 seats left.", "At most 6 tickets."]'), T('the other two', '[message(for: BookingError.tooFew), message(for: BookingError.notANumber("x"))]', '["Please type a number from 1.", "Please type a number from 1."]'), T('a strange error', 'message(for: NoPaper())', '"Something went wrong."', { more: 'struct NoPaper: Error {}' })],
    ['One `guard … else { throw … }` for each rule, in the order of the list.', 'In a `switch` over an error, write the whole name: `case BookingError.soldOut(let left):`', '`case is BookingError:` takes everything that is left of this type.'],
    'The errors carry data, the words for people are made in one place. So the app can be translated, and the tests don\'t depend on sentences.'),
  S('sw-c6-try', ['try?', 'errors'], 'The Error Nobody Hears', 'A silent error costs days. A loud one costs minutes.',
    'The evening report is sometimes empty, and nobody knows why. Which line swallows the reason?', sw`
func evening(_ path: String) -> String {
    guard FileManager.default.fileExists(atPath: path) else {
        return "no file: \(path)"
    }
    let sales = (try? readSales(path)) ?? []
    let total = sales.reduce(0, +)
    return "\(sales.count) sales, \(total) rupees"
}
`, 4, ['The file is there. What else can go wrong while reading?', '`try?` turns every error into `nil`. And what does `??` do with it?'],
    '`(try? …) ?? []` makes "I couldn\'t read it" look like "there were no sales". Use `do/catch` and tell the reason, or let the function `throws`. `try?` is fine only when the reason really doesn\'t matter.'),
  C('c6-tests', ['testing', '#expect', 'borders'], 'Write Tests That Find Something', 'A test that is always green protects nobody. Here you see at once what your tests are worth.',
    'Somebody else writes this function. You write the tests:\n\n```\nfunc refund(price: Int, hoursBefore: Int) -> Int\n```\n\n| Hours before the show | You get back |\n|---|---|\n| 24 or more | everything |\n| 2 to 23 | half, cut down to whole rupees |\n| less than 2 | 0 |\n\nWrite `@Test` functions with `#expect`. We run them against one correct function and against **six** wrong ones. The correct one must pass, and each wrong one must be caught.',
    sw`
import Testing

@Test func wholePriceLongBefore() {
    #expect(refund(price: 200, hoursBefore: 100) == 200)
}

// More tests here
`, sw`
import Testing

@Test func wholePriceLongBefore() {
    #expect(refund(price: 200, hoursBefore: 100) == 200)
    #expect(refund(price: 200, hoursBefore: 24) == 200)
}

@Test func halfOnTheSameDay() {
    #expect(refund(price: 200, hoursBefore: 23) == 100)
    #expect(refund(price: 200, hoursBefore: 2) == 100)
}

@Test func halfIsCutDown() {
    #expect(refund(price: 151, hoursBefore: 5) == 75)
}

@Test func nothingShortBefore() {
    #expect(refund(price: 200, hoursBefore: 1) == 0)
    #expect(refund(price: 200, hoursBefore: 0) == 0)
}

@Test func nothingAfterTheShow() {
    #expect(refund(price: 200, hoursBefore: -3) == 0)
}
`,
    [I('the correct function', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 24 ? price : hoursBefore >= 2 ? price / 2 : 0 }'), I('everything only after 24 hours', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore > 24 ? price : hoursBefore >= 2 ? price / 2 : 0 }', true), I('half only after 2 hours', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 24 ? price : hoursBefore > 2 ? price / 2 : 0 }', true), I('half one hour before', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 24 ? price : hoursBefore >= 1 ? price / 2 : 0 }', true), I('everything one hour too early', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 23 ? price : hoursBefore >= 2 ? price / 2 : 0 }', true), I('half goes up', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 24 ? price : hoursBefore >= 2 ? (price + 1) / 2 : 0 }', true), I('after the show, money comes back', 'func refund(price: Int, hoursBefore: Int) -> Int { hoursBefore >= 24 || hoursBefore < 0 ? price : hoursBefore >= 2 ? price / 2 : 0 }', true)],
    ['Test both sides of each border: 24 and 23, 2 and 1.', 'Which price shows whether the half is cut or rounded?', 'What happens **after** the show? The table has an answer for negative hours too.'],
    'Bugs sit on the borders, so tests belong there: the last value on each side. A wrong function that stays green shows you exactly which test is missing.', { demo: 'func refund(price: Int, hoursBefore: Int) -> Int {\n    hoursBefore >= 24 ? price : hoursBefore >= 2 ? price / 2 : 0\n}' }),
  C('c6-clock', ['testing', 'closures', 'dependencies'], 'A Clock You Can Turn', 'Code that asks for the time itself can\'t be tested. Code that gets a clock can.',
    'A booking holds its seats for some time. Write `final class Holds` with `init(seconds: Int, now: @escaping () -> Int)`. `now()` gives the time in seconds.\n\n- `hold(_ seat: String, for name: String) -> Bool` holds a seat. `false` if somebody **else** holds it now. If the same person holds it already, the time starts again.\n- `owner(of seat: String) -> String?` is `nil` when nobody holds it or the time is over. A hold of 60 seconds from second 100 is over at second 160.\n- `cleanUp() -> Int` removes everything that is over and says how many that were.',
    sw`
final class Holds {
    init(seconds: Int, now: @escaping () -> Int) {
        // Your code here
    }

    // Your code here
}
`, sw`
final class Holds {
    private let seconds: Int
    private let now: () -> Int
    private var all: [String: (name: String, until: Int)] = [:]

    init(seconds: Int, now: @escaping () -> Int) {
        self.seconds = seconds
        self.now = now
    }

    func owner(of seat: String) -> String? {
        guard let hold = all[seat], now() < hold.until else { return nil }
        return hold.name
    }

    func hold(_ seat: String, for name: String) -> Bool {
        if let other = owner(of: seat), other != name { return false }
        all[seat] = (name, now() + seconds)
        return true
    }

    func cleanUp() -> Int {
        let before = all.count
        all = all.filter { now() < $0.value.until }
        return before - all.count
    }
}
`,
    [T('held', 'let h = Holds(seconds: 60, now: { 100 }); [h.hold("A1", for: "Ana").description, h.owner(of: "A1") ?? "-", h.owner(of: "A2") ?? "-"]', '["true", "Ana", "-"]'), T('taken', 'let h = Holds(seconds: 60, now: { 100 }); _ = h.hold("A1", for: "Ana"); [h.hold("A1", for: "Bo").description, h.owner(of: "A1")!]', '["false", "Ana"]'), T('one second before the end, and the end', 'var t = 100; let h = Holds(seconds: 60, now: { t }); _ = h.hold("A1", for: "Ana"); t = 159; let a = h.owner(of: "A1"); t = 160; [a, h.owner(of: "A1")]', '["Ana", nil]'), T('then somebody else', 'var t = 100; let h = Holds(seconds: 60, now: { t }); _ = h.hold("A1", for: "Ana"); t = 160; _ = h.hold("A1", for: "Bo"); h.owner(of: "A1")!', '"Bo"'), T('the time starts again', 'var t = 100; let h = Holds(seconds: 60, now: { t }); _ = h.hold("A1", for: "Ana"); t = 150; _ = h.hold("A1", for: "Ana"); t = 200; h.owner(of: "A1")!', '"Ana"'), T('clean up', 'var t = 100; let h = Holds(seconds: 60, now: { t }); _ = h.hold("A1", for: "Ana"); _ = h.hold("A2", for: "Bo"); t = 130; _ = h.hold("A3", for: "Cy"); t = 160; [h.cleanUp(), h.cleanUp()]', '[2, 0]')],
    ['Save the time when it ends, not the time when it started.', 'Let `hold` use `owner(of:)`. Then the rule "is it over?" exists only once.', '`dictionary.filter { … }` gives a new dictionary. `$0.value` is the hold.'],
    'In the app you pass `{ Int(Date().timeIntervalSince1970) }`, in the test a variable that you turn yourself. No test has to wait 60 seconds.', { demo: 'var time = 100\nlet holds = Holds(seconds: 60, now: { time })\nprint(holds.hold("A1", for: "Ana"), holds.owner(of: "A1") ?? "nobody")\ntime = 160\nprint(holds.owner(of: "A1") ?? "nobody")' }),

  // ---------- 7 Text, Files, JSON ----------
  M('sw-c7-count', ['String', 'Character', 'Unicode'], 'How Long Is a Name?', 'The database allows 5 letters. Whose letters? This question has broken many imports.',
    'What is printed?', sw`
let name = "மலர்"
print(name.count, name.utf8.count)
`,
    ['`3 12`', '`4 4`', '`3 3`', '`12 12`'],
    ['`count` counts what a person sees as one letter. How many do you see?', 'In UTF-8, a Tamil sign takes 3 bytes, and `ர்` is made of two signs.'],
    'A `Character` in Swift is what a person sees, even when it is made of several signs. `utf8.count` are the bytes on the wire and in a file. When a limit is given, always ask which of the two it means.'),
  C('c7-short', ['String', 'Character', 'suffix'], 'Shorten a Name for the Display', 'The display has a fixed width. Names don\'t.',
    'Write `short(_ text: String, _ width: Int) -> String`:\n\n- Spaces at the ends are cut, and several spaces in a row become one.\n- If the text has at most `width` letters, it stays as it is.\n- Otherwise cut it, so that it has `width` letters **with** the `…` at the end. No space before the `…`.\n- A `width` below 1 gives an empty text.\n\nLetters are what people see: `👨‍👩‍👧` is one.',
    sw`
func short(_ text: String, _ width: Int) -> String {
    // Your code here
    return text
}

print(short("The Good, the Bad and the Ugly", 12))
`, sw`
func short(_ text: String, _ width: Int) -> String {
    guard width > 0 else { return "" }
    let clean = text.split(separator: " ").joined(separator: " ")
    guard clean.count > width else { return clean }
    var cut = clean.prefix(width - 1)
    while cut.last == " " { cut.removeLast() }
    return cut + "…"
}

print(short("The Good, the Bad and the Ugly", 12))
`,
    [T('it fits', 'short("Malar", 5)', '"Malar"'), T('too long', 'short("Night Bus", 6)', '"Night…"'), T('no space before the dots', 'short("Night Bus", 7)', '"Night…"'), T('spaces', 'short("  Night   Bus ", 9)', '"Night Bus"'), T('a family is one letter', 'short("👨‍👩‍👧👨‍👩‍👧👨‍👩‍👧", 2)', '"👨‍👩‍👧…"'), T('one place', 'short("Malar", 1)', '"…"'), T('no place', 'short("Malar", 0)', '""'), T('empty', 'short("   ", 3)', '""')],
    ['`split(separator: " ")` leaves out empty parts. `joined(separator: " ")` puts the rest together again.', '`prefix(n)` are the first `n` letters. The `…` needs a place as well.', 'After cutting, a space can stand at the end. Take it away with `while cut.last == " "`.'],
    '`split` and `joined` clean the spaces in one line. And because Swift counts what people see, no smiley is ever cut in half.'),
  C('c7-log', ['files', 'Dictionary', 'text'], 'The Log of the Day', 'Reading a file with broken lines and making a short report: this is a real first task at work.',
    'A log has lines like `18:05;A;LATE;12` (time; hall; event; minutes). Write `report(_ path: String) -> String` that reads the file and returns:\n\n```\nA: 2 late, 17 min\nB: 1 late, 5 min\nbroken lines: 1\n```\n\n- Only `LATE` counts, other events with four parts are fine and are ignored.\n- Halls with the most minutes first, then by name.\n- A line is broken when it hasn\'t exactly four parts, or a `LATE` has no whole number of 0 or more. Empty lines are ignored.\n- The last line is only there if something was broken. If there is no `LATE` at all, the report starts with `nothing was late`.\n- If the file can\'t be read, return `no log: day.txt` with the path.',
    sw`
import Foundation

func report(_ path: String) -> String {
    // Your code here
    return ""
}

try "18:05;A;LATE;12\n18:20;B;START;0\n21:00;A;LATE;5\nrain\n"
    .write(toFile: "day.txt", atomically: true, encoding: .utf8)
print(report("day.txt"))
`, sw`
import Foundation

func report(_ path: String) -> String {
    guard let text = try? String(contentsOfFile: path, encoding: .utf8) else { return "no log: \(path)" }
    var late: [String: [Int]] = [:]
    var broken = 0
    for line in text.split(whereSeparator: \.isNewline) {
        let parts = line.split(separator: ";", omittingEmptySubsequences: false).map(String.init)
        guard parts.count == 4 else {
            broken += 1
            continue
        }
        guard parts[2] == "LATE" else { continue }
        if let minutes = Int(parts[3]), minutes >= 0 {
            late[parts[1], default: []].append(minutes)
        } else {
            broken += 1
        }
    }
    let halls = late.keys.sorted { a, b in
        let first = late[a, default: []].reduce(0, +), second = late[b, default: []].reduce(0, +)
        return first != second ? first > second : a < b
    }
    var lines = halls.map { hall in
        let all = late[hall, default: []]
        return "\(hall): \(all.count) late, \(all.reduce(0, +)) min"
    }
    if lines.isEmpty { lines = ["nothing was late"] }
    if broken > 0 { lines.append("broken lines: \(broken)") }
    return lines.joined(separator: "\n")
}

try "18:05;A;LATE;12\n18:20;B;START;0\n21:00;A;LATE;5\nrain\n"
    .write(toFile: "day.txt", atomically: true, encoding: .utf8)
print(report("day.txt"))
`,
    [T('two halls and rain', 'try reportOf("18:05;A;LATE;12\\n18:20;B;LATE;5\\n21:00;A;LATE;5\\nrain\\n")', '"A: 2 late, 17 min\\nB: 1 late, 5 min\\nbroken lines: 1"', { more: 'import Foundation\nfunc reportOf(_ text: String) throws -> String { try text.write(toFile: "log.txt", atomically: true, encoding: .utf8); return report("log.txt") }' }), T('nothing', 'try reportOf("18:05;A;START;0\\n\\n")', '"nothing was late"'), T('the most minutes, then the name', 'try reportOf("1;B;LATE;5\\n1;A;LATE;5\\n1;C;LATE;6")', '"C: 1 late, 6 min\\nA: 1 late, 5 min\\nB: 1 late, 5 min"'), T('broken ones', 'try reportOf("1;B;LATE;x\\n1;B;LATE;-3\\n1;B;LATE\\n1;B;START;x\\n1;B;LATE;5;6\\n")', '"nothing was late\\nbroken lines: 4"'), T('lines from Windows', 'try reportOf("1;A;LATE;3\\r\\n1;A;LATE;4\\r\\n")', '"A: 2 late, 7 min"'), T('no file', 'report("none.txt")', '"no log: none.txt"')],
    ['`text.split(whereSeparator: \\.isNewline)` cuts into lines and leaves out the empty ones. It also knows the line ends of Windows.', 'Collect the minutes in a dictionary of lists: `late[hall, default: []].append(minutes)`.', 'A small text and a small report first. Then look at each rule in the task and ask: is there a line in my code for it?'],
    'Broken data is counted and told, not hidden and not fatal. Reading, calculating and writing are three steps below each other, so each one can be checked alone.', { difficulty: 'hard' }),
  C('c7-json', ['Codable', 'JSON', 'optionals'], 'Read the Programme From JSON', 'Every app talks JSON with a server. `Codable` does the work, and you say what may be missing.',
    'The server sends the programme:\n\n```\n[{"title": "Malar", "length_minutes": 125, "tags": ["drama"]},\n {"title": "Night Bus", "length_minutes": 90}]\n```\n\nWrite `struct Film: Codable, Equatable` with `title: String`, `minutes: Int` and `tags: [String]`. In JSON, the minutes are called `length_minutes`. When `tags` is missing or `null`, it is an empty list.\n\nThen write `films(from json: String) throws -> [Film]`. If the JSON is wrong in any way, it throws `ProgrammeError.broken`.',
    sw`
import Foundation

enum ProgrammeError: Error {
    case broken
}

struct Film: Codable, Equatable {
    var title: String
    var minutes: Int
    var tags: [String]
}

func films(from json: String) throws -> [Film] {
    // Your code here
    return []
}

print(try films(from: #"[{"title": "Malar", "length_minutes": 125}]"#))
`, sw`
import Foundation

enum ProgrammeError: Error {
    case broken
}

struct Film: Codable, Equatable {
    var title: String
    var minutes: Int
    var tags: [String]

    enum CodingKeys: String, CodingKey {
        case title, tags
        case minutes = "length_minutes"
    }
}

extension Film {
    init(from decoder: any Decoder) throws {
        let box = try decoder.container(keyedBy: CodingKeys.self)
        title = try box.decode(String.self, forKey: .title)
        minutes = try box.decode(Int.self, forKey: .minutes)
        tags = try box.decodeIfPresent([String].self, forKey: .tags) ?? []
    }
}

func films(from json: String) throws -> [Film] {
    do {
        return try JSONDecoder().decode([Film].self, from: Data(json.utf8))
    } catch {
        throw ProgrammeError.broken
    }
}

print(try films(from: #"[{"title": "Malar", "length_minutes": 125}]"#))
`,
    [T('with tags', 'try films(from: #"[{"title":"Malar","length_minutes":125,"tags":["drama"]}]"#)', '[Film(title: "Malar", minutes: 125, tags: ["drama"])]'), T('without tags, and null', 'try films(from: #"[{"title":"a","length_minutes":1},{"title":"b","length_minutes":2,"tags":null}]"#).map { $0.tags.count }', '[0, 0]'), T('more than we need', 'try films(from: #"[{"title":"a","length_minutes":1,"year":2026}]"#).count', '1'), T('no films', 'try films(from: "[]")', '[]'), T('no title', 'try films(from: #"[{"length_minutes":1}]"#)', 'throws ProgrammeError.broken'), T('a number as a text', 'try films(from: #"[{"title":"a","length_minutes":"1"}]"#)', 'throws ProgrammeError.broken'), T('tags of the wrong kind', 'try films(from: #"[{"title":"a","length_minutes":1,"tags":"drama"}]"#)', 'throws ProgrammeError.broken'), T('no JSON at all', 'try films(from: "<html>")', 'throws ProgrammeError.broken'), T('writing uses the same names', 'let e = JSONEncoder(); e.outputFormatting = .sortedKeys; String(decoding: try e.encode(Film(title: "a", minutes: 1, tags: [])), as: UTF8.self)', '"{\\"length_minutes\\":1,\\"tags\\":[],\\"title\\":\\"a\\"}"')],
    ['Inside of the struct, `enum CodingKeys: String, CodingKey` says the names in the JSON: `case minutes = "length_minutes"`. Name all three.', 'For the missing tags, write `init(from decoder:)` yourself, in an `extension`. So `Film(title:minutes:tags:)` stays as well.', '`decodeIfPresent` gives `nil` for a missing key and for `null`, but an error for the wrong type.'],
    'Your code gets clean types: `tags` is never `nil`, `minutes` is always a number. All the mess of the outside world ends at this border.', { difficulty: 'hard' }),
  C('c7-form', ['validation', 'Regex', 'types'], 'A Booking From Outside', 'What comes from a form is never what you hoped for. One border that checks everything keeps the rest simple.',
    'Write `struct Booking` with `let name: String, email: String, seats: Int`, and `check(_ form: [String: String]) -> Result<Booking, FormErrors>`.\n\n`struct FormErrors: Error, Equatable { var fields: [String] }` has the names of **all** wrong fields, in the order `name`, `email`, `seats`.\n\n- `name`: 1 to 40 letters after cutting the spaces at the ends\n- `email`: cut the spaces, small letters. It needs the form `x@y.z`: no spaces, exactly one `@`, and after it a dot with at least two letters a to z behind the last dot\n- `seats`: a whole number from 1 to 8\n\nA missing field is wrong.',
    sw`
import Foundation

struct FormErrors: Error, Equatable {
    var fields: [String]
}

struct Booking: Equatable {
    let name: String
    let email: String
    let seats: Int
}

func check(_ form: [String: String]) -> Result<Booking, FormErrors> {
    // Your code here
    return .failure(FormErrors(fields: []))
}

print(check(["name": "Devi", "email": "Devi@Raja.in", "seats": "2"]))
`, sw`
import Foundation

struct FormErrors: Error, Equatable {
    var fields: [String]
}

struct Booking: Equatable {
    let name: String
    let email: String
    let seats: Int
}

func check(_ form: [String: String]) -> Result<Booking, FormErrors> {
    func field(_ key: String) -> String { (form[key] ?? "").trimmingCharacters(in: .whitespacesAndNewlines) }
    let name = field("name"), email = field("email").lowercased(), seats = Int(field("seats")) ?? 0
    var wrong: [String] = []
    if !(1...40).contains(name.count) { wrong.append("name") }
    if email.wholeMatch(of: /[^@\s]+@[^@\s]+\.[a-z]{2,}/) == nil { wrong.append("email") }
    if !(1...8).contains(seats) { wrong.append("seats") }
    guard wrong.isEmpty else { return .failure(FormErrors(fields: wrong)) }
    return .success(Booking(name: name, email: email, seats: seats))
}

print(check(["name": "Devi", "email": "Devi@Raja.in", "seats": "2"]))
`,
    [T('a good one', 'try check(["name": " Devi ", "email": " Devi@Raja.in ", "seats": "2"]).get()', 'Booking(name: "Devi", email: "devi@raja.in", seats: 2)'), T('everything is missing', 'check([:])', 'failure(FormErrors(fields: ["name", "email", "seats"]))'), T('bad addresses', '["a", "a@b", "a@b.c", "a b@c.de", "a@b@c.de", "@b.de", "a@b.d3", "x a@b.de"].map { mail in check(["name": "a", "email": mail, "seats": "1"]) == .failure(FormErrors(fields: ["email"])) }', '[true, true, true, true, true, true, true, true]'), T('good addresses', '["a@b.de", "a.b+c@d-e.co.in"].map { mail in (try? check(["name": "a", "email": mail, "seats": "1"]).get()) != nil }', '[true, true]'), T('seats', '["0", "9", "-1", "2.5", "two", ""].map { n in check(["name": "a", "email": "a@b.de", "seats": n]) == .failure(FormErrors(fields: ["seats"])) }', '[true, true, true, true, true, true]'), T('eight is fine', 'try check(["name": "a", "email": "a@b.de", "seats": " 8"]).get().seats', '8'), T('40 and 41 letters', '[40, 41].map { n in (try? check(["name": String(repeating: "x", count: n), "email": "a@b.de", "seats": "1"]).get()) != nil }', '[true, false]'), T('two at once', 'check(["name": "  ", "email": "a@b.de", "seats": "x"])', 'failure(FormErrors(fields: ["name", "seats"]))')],
    ['First clean all three, then check all three and collect the names. Only then decide.', '`email.wholeMatch(of: /…/)` looks at the whole text, `firstMatch` would also be happy with a part of it.', 'In a regex: `[^@\\s]+` is "one or more signs, but no @ and no space", `\\.` a real dot, `[a-z]{2,}` two or more letters.'],
    'After this border, a `Booking` is always right, and no other function has to check it again. And the person sees all mistakes at once.'),

  // ---------- 8 Concurrency ----------
  M('sw-c8-order', ['async let', 'await'], 'Who Speaks First?', 'With async code, the order in the file isn\'t the order in time. You must be able to read it.',
    'What is printed?', sw`
func ask(_ name: String, after ms: Int) async -> String {
    try? await Task.sleep(for: .milliseconds(ms))
    print("\(name) answers")
    return name
}

async let slow = ask("slow", after: 300)
async let quick = ask("quick", after: 100)
print("asked")
print(await slow, await quick)
`,
    ['`asked`, `quick answers`, `slow answers`, `slow quick`', '`slow answers`, `quick answers`, `asked`, `slow quick`', '`asked`, `slow answers`, `quick answers`, `slow quick`', '`asked`, `quick answers`, `slow answers`, `quick slow`'],
    ['`async let` starts the work and doesn\'t wait.', 'The last line waits for both, and prints them in the order in which **you** wrote them.'],
    'Both run at the same time, so it takes 300 ms and not 400. The values arrive where you await them, no matter who was first.'),
  C('c8-all', ['task group', 'async', 'errors'], 'Ask All Screens at Once', 'Ten questions one after the other take ten times as long. Together they take as long as the slowest one.',
    'Write `func askAll(_ screens: [String], ask: @escaping @Sendable (String) async throws -> Int) async -> [Int?]`.\n\n- All screens are asked **at the same time**.\n- The result has the answers in the order of `screens`, no matter who answers first.\n- If `ask` throws an error for one screen, its answer is `nil`, and the others aren\'t disturbed.',
    sw`
func askAll(_ screens: [String], ask: @escaping @Sendable (String) async throws -> Int) async -> [Int?] {
    // Your code here
    return []
}

let answers = await askAll(["A", "B"]) { name in
    try await Task.sleep(for: .milliseconds(100))
    return name == "A" ? 12 : 7
}
print(answers)
`, sw`
func askAll(_ screens: [String], ask: @escaping @Sendable (String) async throws -> Int) async -> [Int?] {
    await withTaskGroup(of: (Int, Int?).self) { group in
        for (place, name) in screens.enumerated() {
            group.addTask { (place, try? await ask(name)) }
        }
        var answers = [Int?](repeating: nil, count: screens.count)
        for await (place, answer) in group { answers[place] = answer }
        return answers
    }
}

let answers = await askAll(["A", "B"]) { name in
    try await Task.sleep(for: .milliseconds(100))
    return name == "A" ? 12 : 7
}
print(answers)
`,
    [T('in order, although the last is first', 'await askAll(["a", "b", "c"]) { n in try await Task.sleep(for: .milliseconds(n == "a" ? 60 : n == "b" ? 40 : 20)); return n == "a" ? 1 : n == "b" ? 2 : 3 }', '[1, 2, 3]'), T('at the same time', 'let c = Counter(); _ = await askAll((0..<8).map(String.init)) { _ in await c.up(); try await Task.sleep(for: .milliseconds(50)); await c.down(); return 1 }; await c.most', '8', { more: 'actor Counter { var now = 0; var most = 0; func up() { now += 1; most = max(most, now) }; func down() { now -= 1 } }\nstruct NoSignal: Error {}' }), T('one has a problem', 'await askAll(["a", "b", "c"]) { n in if n == "b" { throw NoSignal() }; try await Task.sleep(for: .milliseconds(10)); return 5 }', '[5, nil, 5]'), T('the same name twice', 'await askAll(["a", "a"]) { _ in 3 }', '[3, 3]'), T('nobody', 'await askAll([]) { _ in 1 }', '[]')],
    ['`withTaskGroup(of: …) { group in … }`: `group.addTask { … }` starts one, `for await x in group` collects them.', 'The answers come in the order of **finishing**. So let each task bring its place with it.', '`try? await ask(name)` turns an error into `nil`.'],
    'Each task brings its place, so the order is safe. And the group can\'t forget anybody: it ends only when all of its tasks have ended. That is called **structured** concurrency.'),
  C('c8-limit', ['task group', 'limits'], 'Only a Few at the Same Time', '1000 downloads at once bring down a server or a phone. A limit is part of every real program.',
    'Write `func load(_ names: [String], atMost limit: Int, _ get: @escaping @Sendable (String) async -> String) async -> [String]`.\n\n- Never more than `limit` calls of `get` run at the same time, but as many as allowed: when one ends, the next one starts **at once**.\n- The results are in the order of `names`.\n- A `limit` below 1 means 1.',
    sw`
func load(_ names: [String], atMost limit: Int, _ get: @escaping @Sendable (String) async -> String) async -> [String] {
    // Your code here
    return []
}

print(await load(["a", "b", "c"], atMost: 2) { $0.uppercased() })
`, sw`
func load(_ names: [String], atMost limit: Int, _ get: @escaping @Sendable (String) async -> String) async -> [String] {
    await withTaskGroup(of: (Int, String).self) { group in
        var results = [String](repeating: "", count: names.count)
        var next = 0
        func start() {
            guard next < names.count else { return }
            let place = next, name = names[next]
            next += 1
            group.addTask { (place, await get(name)) }
        }
        for _ in 0..<max(1, limit) { start() }
        while let (place, result) = await group.next() {
            results[place] = result
            start()
        }
        return results
    }
}

print(await load(["a", "b", "c"], atMost: 2) { $0.uppercased() })
`,
    [T('in order', 'await load(["a", "b", "c", "d"], atMost: 2) { n in try? await Task.sleep(for: .milliseconds(n == "a" ? 50 : 10)); return n.uppercased() }', '["A", "B", "C", "D"]'), T('at most three', 'let c = Counter(); _ = await load((0..<12).map(String.init), atMost: 3) { n in await c.up(); try? await Task.sleep(for: .milliseconds(10)); await c.down(); return n }; await c.most', '3', { more: 'actor Counter { var now = 0; var most = 0; var log: [String] = []; func up() { now += 1; most = max(most, now) }; func down() { now -= 1 }; func note(_ s: String) { log.append(s) } }' }), T('the next one starts at once', 'let c = Counter(); _ = await load(["slow", "b", "c"], atMost: 2) { n in try? await Task.sleep(for: .milliseconds(n == "slow" ? 200 : 40)); await c.note(n); return n }; await c.log', '["b", "c", "slow"]'), T('more places than work', 'await load(["a"], atMost: 9) { $0 }', '["a"]'), T('limit 0 is 1', 'let c = Counter(); let r = await load(["a", "b"], atMost: 0) { n in await c.up(); try? await Task.sleep(for: .milliseconds(5)); await c.down(); return n }; return (r, await c.most)', '(["a", "b"], 1)'), T('nothing', 'await load([], atMost: 2) { $0 }', '[]')],
    ['Start `limit` tasks first. Then: each time one has ended, start one more.', '`await group.next()` gives the next finished result, or `nil` when nothing is running any more.', 'Going in blocks of `limit` is too slow: the whole block would wait for its slowest one.'],
    'The group is the queue: one out, one in. It is always full, and never too full. This pattern fits downloads, thumbnails and calls to a paid API.', { difficulty: 'hard' }),
  C('c8-first', ['task group', 'cancellation', 'timeout'], 'Not Longer Than Two Seconds', 'Everything that waits for the network needs a time limit. Without one, the app hangs with a spinning wheel.',
    'Write `func within<T: Sendable>(_ limit: Duration, _ work: @escaping @Sendable () async throws -> T) async throws -> T`.\n\n- If `work` is ready in time, return its result.\n- If the time is over first, throw `TooSlow()`, and **cancel** `work`.\n- An error from `work` comes out unchanged, and the clock is stopped at once.',
    sw`
struct TooSlow: Error {}

func within<T: Sendable>(_ limit: Duration, _ work: @escaping @Sendable () async throws -> T) async throws -> T {
    // Your code here
    return try await work()
}

do {
    let text = try await within(.milliseconds(100)) {
        try await Task.sleep(for: .milliseconds(500))
        return "loaded"
    }
    print(text)
} catch {
    print(error)
}
`, sw`
struct TooSlow: Error {}

func within<T: Sendable>(_ limit: Duration, _ work: @escaping @Sendable () async throws -> T) async throws -> T {
    try await withThrowingTaskGroup(of: T.self) { group in
        group.addTask { try await work() }
        group.addTask {
            try await Task.sleep(for: limit)
            throw TooSlow()
        }
        defer { group.cancelAll() }
        return try await group.next()!
    }
}

do {
    let text = try await within(.milliseconds(100)) {
        try await Task.sleep(for: .milliseconds(500))
        return "loaded"
    }
    print(text)
} catch {
    print(error)
}
`,
    [T('in time', 'try await within(.milliseconds(300)) { try await Task.sleep(for: .milliseconds(10)); return 7 } as Int', '7'), T('too slow', 'try await within(.milliseconds(30)) { try await Task.sleep(for: .milliseconds(400)); return 7 } as Int', 'throws TooSlow()'), T('the work was cancelled', 'let n = Note(); _ = try? await within(.milliseconds(20)) { do { try await Task.sleep(for: .milliseconds(400)); await n.add("finished") } catch { await n.add("stopped") } }; await n.all', '["stopped"]', { more: 'actor Note { var all: [String] = []; func add(_ s: String) { all.append(s) } }\nstruct Broken: Error {}' }), T('an error of the work', 'try await within(.milliseconds(300)) { throw Broken() } as Int', 'throws Broken()'), T('nobody waits for the clock', 'let c = ContinuousClock(); let time = try await c.measure { _ = try await within(.milliseconds(900)) { 1 } }; return time < .milliseconds(600)', 'true')],
    ['Two tasks in one group: the work, and one that sleeps and then throws.', '`group.next()` is the first one that ends, with a result or with an error.', 'The group waits for **all** of its tasks before it returns. So the loser must be cancelled: `group.cancelAll()`.'],
    'A race between the work and a clock. Cancelling is only a request: `Task.sleep` and the network functions listen to it. Your own long loops must ask with `try Task.checkCancellation()`.', { difficulty: 'hard' }),
  C('c8-cache', ['actor', 'reentrancy', 'Task'], 'Fix It: The Poster Is Loaded Five Times', 'An actor protects its data. But during an `await` others may come in, and this surprises even people with experience.',
    'The actor `Posters` keeps loaded posters. If five parts of the app ask for the same one at the same time, it is loaded five times. Repair it:\n\n- Each poster is loaded **once**, also when many ask at the same time. All get the same result.\n- Different posters are still loaded at the same time.\n- If loading fails, everybody who waits gets the error, and nothing is remembered: the next call tries again.',
    sw`
actor Posters {
    private var ready: [String: String] = [:]
    private let load: @Sendable (String) async throws -> String

    init(load: @escaping @Sendable (String) async throws -> String) {
        self.load = load
    }

    func poster(_ film: String) async throws -> String {
        if let poster = ready[film] { return poster }
        let poster = try await load(film)
        ready[film] = poster
        return poster
    }
}

let posters = Posters { film in
    print("loading \(film)")
    try await Task.sleep(for: .milliseconds(50))
    return "[\(film)]"
}
async let a = posters.poster("Malar")
async let b = posters.poster("Malar")
print(try await a, try await b)
`, sw`
actor Posters {
    private var tasks: [String: Task<String, any Error>] = [:]
    private let load: @Sendable (String) async throws -> String

    init(load: @escaping @Sendable (String) async throws -> String) {
        self.load = load
    }

    func poster(_ film: String) async throws -> String {
        if let running = tasks[film] { return try await running.value }
        let task = Task { [load] in try await load(film) }
        tasks[film] = task
        do {
            return try await task.value
        } catch {
            tasks[film] = nil
            throw error
        }
    }
}

let posters = Posters { film in
    print("loading \(film)")
    try await Task.sleep(for: .milliseconds(50))
    return "[\(film)]"
}
async let a = posters.poster("Malar")
async let b = posters.poster("Malar")
print(try await a, try await b)
`,
    [T('five at the same time', 'let s = Shop(); let p = Posters { try await s.get($0) }; let all = try await withThrowingTaskGroup(of: String.self) { g in for _ in 0..<5 { g.addTask { try await p.poster("a") } }; var r: [String] = []; for try await x in g { r.append(x) }; return r }; return (all, await s.calls)', '(["<a>", "<a>", "<a>", "<a>", "<a>"], ["a"])', { more: 'struct NoNet: Error {}\nactor Shop { var calls: [String] = []; var broken = false; var now = 0; var most = 0; func fail(_ b: Bool) { broken = b }; func get(_ f: String) async throws -> String { calls.append(f); now += 1; most = max(most, now); defer { now -= 1 }; try await Task.sleep(for: .milliseconds(30)); if broken { throw NoNet() }; return "<" + f + ">" } }' }), T('later it is still there', 'let s = Shop(); let p = Posters { try await s.get($0) }; _ = try await p.poster("a"); _ = try await p.poster("a"); await s.calls.count', '1'), T('different ones at the same time', 'let s = Shop(); let p = Posters { try await s.get($0) }; async let a = p.poster("a"); async let b = p.poster("b"); _ = try await (a, b); await s.most', '2'), T('an error for everybody', 'let s = Shop(); await s.fail(true); let p = Posters { try await s.get($0) }; async let a = p.poster("a"); async let b = p.poster("a"); let x = try? await a, y = try? await b; return (x == nil, y == nil, await s.calls.count)', '(true, true, 1)'), T('and then it tries again', 'let s = Shop(); await s.fail(true); let p = Posters { try await s.get($0) }; _ = try? await p.poster("a"); await s.fail(false); return try await p.poster("a")', '"<a>"')],
    ['Follow two callers: the first one waits at `await load(film)`. What does `ready` say to the second one at that moment?', 'Remember the running **work**, not the result: a `Task` can be awaited by many.', 'Put the task into the dictionary **before** the first `await`. After an error, take it out again.'],
    'Between `await` and the next line, the world can change: other callers were in the actor. So write down what you are doing before you wait. This trap is called **reentrancy**.', { difficulty: 'hard' }),
  S('sw-c8-count', ['actor', 'await', 'data'], 'Sold Although Sold Out', 'The compiler finds data races. It can\'t find races in your logic.',
    'The hall has 1 free seat. Two people book at the same moment, and both get it, although `Hall` is an actor. After which line has the answer of the check become old?', sw`
actor Hall {
    var free = 1

    func book(_ name: String) async throws {
        guard free > 0 else { throw SoldOut() }
        try await pay(name)
        free -= 1
        print("\(name) has a seat, \(free) left")
    }
}
`, 5, ['An actor does only one thing at a time, but it may do something else while it **waits**.', 'Between which two lines can the second person come in?'],
    'During `await pay(name)` the actor is open for others. The second person sees `free == 1` as well. Take the seat **before** you wait, and give it back when the payment fails.'),

  // ---------- 9 Finding Bugs ----------
  M('sw-c9-read', ['debugging', 'crash'], 'Read the Crash', 'Whoever reads the message well has found half of the bug.',
    'The program ends with `Fatal error: Range requires lowerBound <= upperBound`. Which line can say that?', sw`
let sales = [120, 80]
let count = 3
`,
    ['`for day in count..<sales.count { print(sales[day]) }`', '`print(sales[count])`', '`print(sales.prefix(count))`', '`for day in stride(from: count, to: sales.count, by: 1) { print(sales[day]) }`'],
    ['The message is about a range, not about a place in a list.', 'Which line makes a range that starts at 3 and ends at 2?'],
    '`3..<2` is the crash. `sales[3]` would say "Index out of range". `prefix(3)` simply takes what is there, and `stride` runs zero times. Read which **kind** of thing the message names, then look only for that.'),
  C('c9-board', ['debugging', 'sorting'], 'Fix It: The Board Is in the Wrong Order', 'It compiles, it runs, and it is wrong. Now you need a method, not luck.',
    '`board` must give the shows by time, and at the same time by the number of the hall (`2` before `10`). Halls without a number (`Roof`) come after the others, by the alphabet.\n\nThere are **two** bugs. First make an example that shows each one, then repair it.',
    sw`
struct Show {
    var hall: String
    var time: Int
}

func board(_ shows: [Show]) -> [String] {
    let sorted = shows.sorted { a, b in
        a.time < b.time || a.hall < b.hall
    }
    return sorted.map { "\($0.time) \($0.hall)" }
}

print(board([Show(hall: "10", time: 480), Show(hall: "2", time: 480), Show(hall: "1", time: 500)]))
`, sw`
struct Show {
    var hall: String
    var time: Int
}

func board(_ shows: [Show]) -> [String] {
    let sorted = shows.sorted { a, b in
        (a.time, Int(a.hall) ?? .max, a.hall) < (b.time, Int(b.hall) ?? .max, b.hall)
    }
    return sorted.map { "\($0.time) \($0.hall)" }
}

print(board([Show(hall: "10", time: 480), Show(hall: "2", time: 480), Show(hall: "1", time: 500)]))
`,
    [T('by time', 'board([Show(hall: "1", time: 500), Show(hall: "2", time: 480), Show(hall: "3", time: 470)])', '["470 3", "480 2", "500 1"]'), T('2 before 10', 'board([Show(hall: "10", time: 480), Show(hall: "2", time: 480)])', '["480 2", "480 10"]'), T('without a number', 'board([Show(hall: "Roof", time: 1), Show(hall: "Garden", time: 1), Show(hall: "7", time: 1)])', '["1 7", "1 Garden", "1 Roof"]'), T('all together', 'board([Show(hall: "7", time: 9), Show(hall: "Roof", time: 7), Show(hall: "12", time: 9), Show(hall: "8", time: 7), Show(hall: "1", time: 8)])', '["7 8", "7 Roof", "8 1", "9 7", "9 12"]')],
    ['`a.time < b.time || a.hall < b.hall`: what does it say for 500 in hall 1 and 480 in hall 2? And with the two swapped?', 'As texts, `"10"` comes before `"2"`, because `1` comes before `2`.', 'Tuples are compared from left to right: `(a.time, a.hall) < (b.time, b.hall)`.'],
    'With `||`, two shows could both come "before" each other, and then no order is right. Comparing tuples says it in one line: first the time, then the number, then the name.'),
  C('c9-remove', ['debugging', 'arrays', 'loops'], 'Fix It: Every Second One Survives', 'Removing while walking is a trap in every language.',
    '`clean` must take all sold out shows (0 free seats) out of the list and return how many that were. All others stay in the same order.\n\nThe code crashes for some lists, and for others it leaves something behind. Find an example for both, then repair it.',
    sw`
func clean(_ free: inout [Int]) -> Int {
    var removed = 0
    for i in 0..<free.count {
        if free[i] == 0 {
            free.remove(at: i)
            removed += 1
        }
    }
    return removed
}

var seats = [5, 0, 3]
print(clean(&seats), seats)
`, sw`
func clean(_ free: inout [Int]) -> Int {
    let before = free.count
    free.removeAll { $0 == 0 }
    return before - free.count
}

var seats = [5, 0, 3]
print(clean(&seats), seats)
`,
    [T('one in the middle', 'var s = [5, 0, 3]; let n = clean(&s); return (n, s)', '(1, [5, 3])'), T('two next to each other', 'var s = [5, 0, 0, 3]; let n = clean(&s); return (n, s)', '(2, [5, 3])'), T('at the end', 'var s = [1, 0]; let n = clean(&s); return (n, s)', '(1, [1])'), T('all', 'var s = [0, 0, 0]; let n = clean(&s); return (n, s)', '(3, [])'), T('none', 'var s = [1, 2]; let n = clean(&s); return (n, s)', '(0, [1, 2])'), T('an empty list', 'var s: [Int] = []; let n = clean(&s); return (n, s)', '(0, [])')],
    ['`0..<free.count` is calculated **once**, at the start. The list gets shorter.', 'After `remove(at: i)`, the next one moves to place `i`. But the loop goes on to `i + 1`.', '`removeAll { … }` does it right. Going backwards would work as well.'],
    'Two bugs with one reason: the list changes under the feet of the loop. Prefer `removeAll(where:)` or `filter`, which make a decision for each element and leave the walking to Swift.'),
  C('c9-till', ['debugging', 'struct', 'money'], 'Fix It: The Till Is Never Right', 'Several bugs at once, like in real life. Find them one by one, with one small example each.',
    'A till for the counter. It has **four** bugs:\n\n- `take(_ rupees: Int, for thing: String) -> Bool` books money. Amounts below 1 return `false`, and nothing is changed.\n- `total` is the sum of all bookings.\n- `count(of thing: String)` says how often this thing was booked, big or small letters don\'t matter.\n- `average` is the average booking as a `Double`, 0 without bookings.\n- `undo() -> Int?` takes the last booking back and returns its amount, or `nil`.\n\nFind them all.',
    sw`
struct Till {
    private var bookings: [(thing: String, rupees: Int)] = []
    private(set) var total = 0

    mutating func take(_ rupees: Int, for thing: String) -> Bool {
        bookings.append((thing, rupees))
        if rupees < 1 { return false }
        total += rupees
        return true
    }

    func count(of thing: String) -> Int {
        bookings.filter { $0.thing == thing }.count
    }

    var average: Double {
        bookings.isEmpty ? 0 : Double(total / bookings.count)
    }

    mutating func undo() -> Int? {
        bookings.popLast()?.rupees
    }
}

var till = Till()
_ = till.take(150, for: "Ticket")
_ = till.take(45, for: "Tea")
print(till.total, till.average, till.count(of: "tea"))
`, sw`
struct Till {
    private var bookings: [(thing: String, rupees: Int)] = []

    var total: Int { bookings.reduce(0) { $0 + $1.rupees } }

    mutating func take(_ rupees: Int, for thing: String) -> Bool {
        guard rupees >= 1 else { return false }
        bookings.append((thing, rupees))
        return true
    }

    func count(of thing: String) -> Int {
        bookings.filter { $0.thing.lowercased() == thing.lowercased() }.count
    }

    var average: Double {
        bookings.isEmpty ? 0 : Double(total) / Double(bookings.count)
    }

    mutating func undo() -> Int? {
        bookings.popLast()?.rupees
    }
}

var till = Till()
_ = till.take(150, for: "Ticket")
_ = till.take(45, for: "Tea")
print(till.total, till.average, till.count(of: "tea"))
`,
    [T('two bookings', 'var t = Till(); _ = t.take(150, for: "Ticket"); _ = t.take(45, for: "Tea"); return (t.total, t.count(of: "Tea"))', '(195, 1)'), T('the average has a dot', 'var t = Till(); _ = t.take(150, for: "Ticket"); _ = t.take(45, for: "Tea"); t.average', '97.5'), T('big and small letters', 'var t = Till(); _ = t.take(5, for: "Tea"); _ = t.take(5, for: "TEA"); t.count(of: "tea")', '2'), T('a refused booking leaves nothing behind', 'var t = Till(); _ = t.take(10, for: "a"); let no = [t.take(0, for: "a"), t.take(-5, for: "a")]; return (no, t.count(of: "a"), t.average, t.undo()!)', '([false, false], 1, 10.0, 10)'), T('undo', 'var t = Till(); _ = t.take(10, for: "a"); _ = t.take(5, for: "b"); let last = t.undo()!; return (last, t.total, t.count(of: "b"), t.average)', '(5, 10, 0, 10.0)'), T('nothing there', 'var t = Till(); return (t.undo() == nil, t.average, t.total)', '(true, 0.0, 0)')],
    ['Test each sentence of the description alone, with the smallest example you can think of.', 'Follow a booking of 0 rupees through `take`. When is it refused, and what has already happened?', '`Double(195 / 2)`: which part is calculated first?', '`total` and `bookings` say the same thing twice. Which method forgets one of them?'],
    'The deepest bug is the stored `total`: two places that must agree will disagree one day. Calculate it from the bookings, and `undo` is right without a change.', { difficulty: 'hard' })
];
