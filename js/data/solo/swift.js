/** The Solo Gym in Swift, see soloTasks.js. */
const P = String.raw;
export default {
  'c1-share': { good: P`func fairShare(_ amount: Int, _ people: Int) -> [Int] {
    (0..<people).map { i in amount / people + (i < amount % people ? 1 : 0) }
}` },
  'c3-receipt': { bug: P`func parse(_ line: String) -> (name: String, count: Int, price: Int) {
    let parts = line.split(separator: ":")
    return (String(parts[0]), Int(parts[1])!, Int(parts[2])!)
}

func subtotal(_ lines: [String]) -> Int {
    var costs: [String: Int] = [:]
    for line in lines {
        let (name, count, price) = parse(line)
        costs[name] = count * price
    }
    return costs.values.reduce(0, +)
}

func discount(_ total: Int, _ coupon: String) -> Int {
    coupon == "TEN" && total >= 100 ? total * 10 / 100 : 0
}

func receipt(_ lines: [String], _ coupon: String) -> Int {
    let total = subtotal(lines)
    return total - discount(total, coupon)
}`, fix: [['costs[name] = count * price', 'costs[name, default: 0] += count * price']] },
  'c6-warmest': { bug: P`func warmestDay(_ temps: [Int]) -> Int {
    var best = 0
    var day = 0
    for (i, temp) in temps.enumerated() {
        if temp >= best {
            best = temp
            day = i + 1
        }
    }
    return day
}`, fix: [['var best = 0\n    var day = 0', 'var best = temps[0]\n    var day = 1'], ['>= best', '> best']] },
  'c6-remove': { bug: P`func inStock(_ stock: [Int]) -> [Int] {
    var stock = stock
    var i = 0
    while i < stock.count {
        if stock[i] == 0 {
            stock.remove(at: i)
        }
        i += 1
    }
    return stock
}`, fix: [['    var stock = stock\n    var i = 0\n    while i < stock.count {\n        if stock[i] == 0 {\n            stock.remove(at: i)\n        }\n        i += 1\n    }\n    return stock', '    return stock.filter { $0 != 0 }']] },
  'c6-scores': { bug: P`func ranking(_ scores: [String]) -> [String] {
    return scores.sorted { a, b in a > b }
}`, fix: [['a > b', 'Int(a)! > Int(b)!']] },
  'c6-seats': { bug: P`final class Row {
    var seats: [Character]
    init(_ count: Int) {
        seats = Array(repeating: ".", count: count)
    }
}

func seatMap(_ rows: Int, _ seats: Int, _ taken: [(Int, Int)]) -> [String] {
    let hall = Array(repeating: Row(seats), count: rows)
    for (row, seat) in taken {
        hall[row].seats[seat] = "X"
    }
    return hall.map { String($0.seats) }
}`, fix: [['Array(repeating: Row(seats), count: rows)', '(0..<rows).map { _ in Row(seats) }']] },
  'c6-paise': { bug: P`func toPaise(_ price: String) -> Int {
    return Int(Double(price)! * 100)
}`, fix: [['Int(Double(price)! * 100)', 'Int((Double(price)! * 100).rounded())']] },
  'c6-memory': { bug: P`nonisolated(unsafe) var tags: [String] = []

func readTags(_ text: String) -> [String] {
    for part in text.lowercased().split(separator: ",") {
        let tag = part.split(separator: " ").joined(separator: " ")
        if tag != "" && !tags.contains(tag) {
            tags.append(tag)
        }
    }
    return tags
}`, fix: [['nonisolated(unsafe) var tags: [String] = []\n\n', '', 'readTags(_ text: String) -> [String] {', 'readTags(_ text: String) -> [String] {\n    var tags: [String] = []']] },
  'c7-parking': { bug: P`func minutesOf(_ time: String) -> Int {
    let parts = time.split(separator: ":").map { Int($0)! }
    return parts[0] * 60 + parts[1]
}

func stay(_ entry: String, _ leave: String) -> Int {
    return minutesOf(leave) - minutesOf(entry)
}

func price(_ minutes: Int, _ member: Bool) -> Int {
    if minutes < 30 { return 0 }
    var amount = minutes / 60 * 20
    if member { amount = amount / 2 }
    return min(amount, 120)
}

func parkingFee(_ entry: String, _ leave: String, _ member: Bool) -> Int {
    return price(stay(entry, leave), member)
}`, fix: [
    ['return minutesOf(leave) - minutesOf(entry)', 'let minutes = minutesOf(leave) - minutesOf(entry)\n    return minutes < 0 ? minutes + 24 * 60 : minutes'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['    if member { amount = amount / 2 }\n    return min(amount, 120)', '    amount = min(amount, 120)\n    return member ? amount / 2 : amount']] },
  'c7-room': { bug: P`func firstFree(_ bookings: [(Int, Int)], _ length: Int, _ opens: Int, _ closes: Int) -> Int {
    var time = opens
    for (start, end) in bookings {
        if start - time > length { return time }
        time = end
    }
    return -1
}`, fix: [['in bookings {', 'in bookings.sorted(by: <) {'], ['> length', '>= length'], ['time = end', 'time = max(time, end)'], ['return -1', 'return closes - time >= length ? time : -1']] },
  'c7-report': { bug: P`func clean(_ text: Substring) -> String {
    text.split(separator: " ").joined(separator: " ")
}

func salesReport(_ lines: [String]) -> [String] {
    var totals: [String: Int] = [:]
    for line in lines {
        if line == "" { continue }
        let parts = line.split(separator: ",").map(clean)
        let name = parts[0]
        totals[name, default: 0] += Int(parts[1])! * Int(parts[2])!
    }
    return totals
        .sorted { a, b in a.value != b.value ? a.value > b.value : a.key > b.key }
        .map { "\($0.key): \($0.value)" }
}`, fix: [['line == ""', 'clean(line[...]) == ""'], ['name = parts[0]', 'name = parts[0].lowercased()'], ['a.key > b.key', 'a.key < b.key']] },
  'c8-sort': { start: P`func goodSort(_ sort: (inout [Int]) -> [Int]) -> Bool {
    var numbers = [3, 1, 2]
    return sort(&numbers) == [1, 2, 3]
}`, good: P`func goodSort(_ sort: (inout [Int]) -> [Int]) -> Bool {
    let lists = [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]]
    for numbers in lists {
        var given = numbers
        if sort(&given) != numbers.sorted() || given != numbers { return false }
    }
    return true
}` },
  'c8-shrink': { good: P`func firstDifference(_ fast: (Int) -> Int, _ slow: (Int) -> Int) -> Int {
    for n in 0...1000 where fast(n) != slow(n) {
        return n
    }
    return -1
}` },
  'c9-robot': { good: P`func robot(_ commands: String) -> [Int] {
    var x = 0, y = 0, facing = 0
    for command in commands.split(separator: " ") {
        switch command.first {
        case "R": facing = (facing + 1) % 4
        case "L": facing = (facing + 3) % 4
        default:
            let count = Int(command.dropFirst())!
            let steps = command.first == "B" ? -count : count
            x += [0, 1, 0, -1][facing] * steps
            y += [1, 0, -1, 0][facing] * steps
        }
    }
    return [x, y]
}` },
  'c9-room': { good: P`func robotInRoom(_ commands: String, _ size: Int) -> [Int] {
    var x = 0, y = 0, facing = 0, bumps = 0
    for command in commands.split(separator: " ") {
        switch command.first {
        case "R": facing = (facing + 1) % 4
        case "L": facing = (facing + 3) % 4
        default:
            let step = command.first == "B" ? -1 : 1
            for _ in 0..<Int(command.dropFirst())! {
                let newX = x + [0, 1, 0, -1][facing] * step
                let newY = y + [1, 0, -1, 0][facing] * step
                if newX >= 0 && newX < size && newY >= 0 && newY < size {
                    x = newX
                    y = newY
                } else {
                    bumps += 1
                }
            }
        }
    }
    return [x, y, bumps]
}` },
  'c9-undo': { good: P`func edit(_ commands: [String]) -> String {
    var text = ""
    var past: [String] = []
    var future: [String] = []
    for command in commands {
        if command == "undo" {
            guard let old = past.popLast() else { continue }
            future.append(text)
            text = old
        } else if command == "redo" {
            guard let new = future.popLast() else { continue }
            past.append(text)
            text = new
        } else {
            past.append(text)
            future = []
            if command.hasPrefix("type ") {
                text += command.dropFirst(5)
            } else {
                text = String(text.dropLast(Int(command.dropFirst(7))!))
            }
        }
    }
    return text
}` },
  'c9-order': { good: P`func workOrder(_ jobs: [String]) -> [String] {
    var needs: [String: [String]] = [:]
    for job in jobs {
        let parts = job.split(separator: ":", omittingEmptySubsequences: false)
        needs[String(parts[0])] = parts[1].split { $0 == "," || $0 == " " }.map { String($0) }
    }
    let names = needs.keys.sorted()
    var done: [String] = []
    while done.count < names.count {
        let ready = names.first { name in
            !done.contains(name) && needs[name]!.allSatisfy { done.contains($0) }
        }
        guard let ready else { return [] }
        done.append(ready)
    }
    return done
}` },
  'c9-calc': { good: P`struct Reader {
    let signs: [Character]
    var at = 0

    var next: Character? { at < signs.count ? signs[at] : nil }

    mutating func sum() -> Int {
        var value = product()
        while let sign = next, sign == "+" || sign == "-" {
            at += 1
            value += sign == "+" ? product() : -product()
        }
        return value
    }

    mutating func product() -> Int {
        var value = part()
        while next == "*" {
            at += 1
            value *= part()
        }
        return value
    }

    mutating func part() -> Int {
        if next == "(" {
            at += 1
            let value = sum()
            at += 1
            return value
        }
        var digits = ""
        while let sign = next, sign.isNumber {
            digits.append(sign)
            at += 1
        }
        return Int(digits)!
    }
}

func calculate(_ text: String) -> Int {
    var reader = Reader(signs: text.filter { $0 != " " }.map { $0 })
    return reader.sum()
}` },
  'c11-wallet': { bug: P`func wallet(_ events: [String]) -> Int {
    var balance = 0
    var payments: [Int] = []
    for event in events {
        let parts = event.split(separator: " ")
        let value = Int(parts[1])!
        if parts[0] == "add" {
            balance += value
        } else if parts[0] == "pay" {
            payments.append(value)
            if value < balance {
                balance -= value
            }
        } else if parts[0] == "refund" {
            if value <= payments.count {
                balance += payments[value - 1]
            }
        }
    }
    return balance
}`, fix: [
    ['            payments.append(value)\n', '', '                balance -= value', '                balance -= value\n                payments.append(value)'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value - 1]', 'balance += payments[value - 1]\n                payments[value - 1] = 0']] },
  'c11-vans': { bug: P`func loadVans(_ boxes: [Int], _ limit: Int) -> [Int] {
    var vans: [Int] = []
    var weight = 0
    for box in boxes {
        if weight + box < limit {
            weight += box
        } else {
            vans.append(weight)
            weight = box
        }
    }
    return vans
}`, fix: [['+ box < limit', '+ box <= limit'], ['in boxes {\n', 'in boxes {\n        if box > limit { continue }\n'], ['    return vans', '    if weight > 0 { vans.append(weight) }\n    return vans']] },
  'c11-wrap': { good: P`func wrapText(_ text: String, _ width: Int) -> [String] {
    var lines: [String] = []
    var line = ""
    for next in text.split(separator: " ") {
        var word = next
        if line != "" && line.count + 1 + word.count <= width {
            line += " " + word
            continue
        }
        if line != "" { lines.append(line) }
        while word.count > width {
            lines.append(String(word.prefix(width)))
            word = word.dropFirst(width)
        }
        line = String(word)
    }
    if line != "" { lines.append(line) }
    return lines
}` },
  'c11-life': { good: P`func nextDay(_ garden: [String]) -> [String] {
    let grid = garden.map { Array($0) }

    func plantsAround(_ row: Int, _ col: Int) -> Int {
        var count = 0
        for r in max(0, row - 1)...min(grid.count - 1, row + 1) {
            for c in max(0, col - 1)...min(grid[r].count - 1, col + 1) {
                if (r, c) != (row, col) && grid[r][c] == "#" { count += 1 }
            }
        }
        return count
    }

    return grid.indices.map { row in
        String(grid[row].indices.map { col -> Character in
            let around = plantsAround(row, col)
            return around == 3 || (around == 2 && grid[row][col] == "#") ? "#" : "."
        })
    }
}` }
};
