/** The Solo Gym in Kotlin, see soloTasks.js. A `fun main` is added there. */
const P = (s, ...v) => String.raw(s, ...v).replaceAll('§', '$');
export default {
  'c1-share': { good: P`fun fairShare(amount: Int, people: Int): List<Int> =
    List(people) { i -> amount / people + if (i < amount % people) 1 else 0 }` },
  'c3-receipt': { bug: P`data class Line(val name: String, val count: Int, val price: Int)

fun readLine(line: String): Line {
    val (name, count, price) = line.split(":")
    return Line(name, count.toInt(), price.toInt())
}

fun subtotal(lines: List<String>): Int {
    val costs = mutableMapOf<String, Int>()
    for (text in lines) {
        val line = readLine(text)
        costs[line.name] = line.count * line.price
    }
    return costs.values.sum()
}

fun discount(total: Int, coupon: String): Int =
    if (coupon == "TEN" && total >= 100) total * 10 / 100 else 0

fun receipt(lines: List<String>, coupon: String): Int {
    val total = subtotal(lines)
    return total - discount(total, coupon)
}`, fix: [['costs[line.name] = line.count', 'costs[line.name] = (costs[line.name] ?: 0) + line.count']] },
  'c6-warmest': { bug: P`fun warmestDay(temps: List<Int>): Int {
    var best = 0
    var day = 0
    for ((i, temp) in temps.withIndex()) {
        if (temp >= best) {
            best = temp
            day = i + 1
        }
    }
    return day
}`, fix: [['var best = 0\n    var day = 0', 'var best = temps[0]\n    var day = 1'], ['>= best', '> best']] },
  'c6-remove': { bug: P`fun inStock(stock: MutableList<Int>): List<Int> {
    var i = 0
    while (i < stock.size) {
        if (stock[i] == 0) {
            stock.removeAt(i)
        }
        i++
    }
    return stock
}`, fix: [['    var i = 0\n    while (i < stock.size) {\n        if (stock[i] == 0) {\n            stock.removeAt(i)\n        }\n        i++\n    }\n    return stock', '    return stock.filter { it != 0 }']] },
  'c6-scores': { bug: P`fun ranking(scores: List<String>): List<String> {
    return scores.sortedDescending()
}`, fix: [['scores.sortedDescending()', 'scores.sortedByDescending { it.toInt() }']] },
  'c6-seats': { bug: P`fun seatMap(rows: Int, seats: Int, taken: List<Pair<Int, Int>>): List<String> {
    val empty = MutableList(seats) { '.' }
    val hall = List(rows) { empty }
    for ((row, seat) in taken) {
        hall[row][seat] = 'X'
    }
    return hall.map { it.joinToString("") }
}`, fix: [['List(rows) { empty }', 'List(rows) { empty.toMutableList() }']] },
  'c6-paise': { bug: P`fun toPaise(price: String): Int {
    return (price.toDouble() * 100).toInt()
}`, fix: [['.toInt()', '.roundToInt()']] },
  'c6-memory': { bug: P`val tags = mutableListOf<String>()

fun readTags(text: String): List<String> {
    for (part in text.split(",")) {
        val tag = part.trim().lowercase()
        if (tag != "" && tag !in tags) {
            tags.add(tag)
        }
    }
    return tags
}`, fix: [['val tags = mutableListOf<String>()\n\n', '', 'readTags(text: String): List<String> {', 'readTags(text: String): List<String> {\n    val tags = mutableListOf<String>()']] },
  'c7-parking': { bug: P`fun minutesOf(time: String): Int {
    val (hours, minutes) = time.split(":").map { it.toInt() }
    return hours * 60 + minutes
}

fun stay(entry: String, leave: String): Int {
    return minutesOf(leave) - minutesOf(entry)
}

fun price(minutes: Int, member: Boolean): Int {
    if (minutes < 30) return 0
    var amount = minutes / 60 * 20
    if (member) amount = amount / 2
    return minOf(amount, 120)
}

fun parkingFee(entry: String, leave: String, member: Boolean): Int {
    return price(stay(entry, leave), member)
}`, fix: [
    ['return minutesOf(leave) - minutesOf(entry)', 'return (minutesOf(leave) - minutesOf(entry)).mod(24 * 60)'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['    if (member) amount = amount / 2\n    return minOf(amount, 120)', '    amount = minOf(amount, 120)\n    return if (member) amount / 2 else amount']] },
  'c7-room': { bug: P`fun firstFree(bookings: List<Pair<Int, Int>>, length: Int, opens: Int, closes: Int): Int {
    var time = opens
    for ((start, end) in bookings) {
        if (start - time > length) return time
        time = end
    }
    return -1
}`, fix: [['in bookings)', 'in bookings.sortedBy { it.first })'], ['> length', '>= length'], ['time = end', 'time = maxOf(time, end)'], ['return -1', 'return if (closes - time >= length) time else -1']] },
  'c7-report': { bug: P`fun salesReport(lines: List<String>): List<String> {
    val totals = mutableMapOf<String, Int>()
    for (line in lines) {
        if (line == "") continue
        val parts = line.split(",").map { it.trim() }
        val name = parts[0]
        totals[name] = (totals[name] ?: 0) + parts[1].toInt() * parts[2].toInt()
    }
    val names = totals.keys.sortedWith(compareByDescending<String> { totals[it] }.thenByDescending { it })
    return names.map { "§it: §{totals[it]}" }
}`, fix: [['line == ""', 'line.isBlank()'], ['name = parts[0]', 'name = parts[0].lowercase()'], ['thenByDescending', 'thenBy']] },
  'c8-sort': { start: P`fun goodSort(sort: (MutableList<Int>) -> List<Int>): Boolean {
    return sort(mutableListOf(3, 1, 2)) == listOf(1, 2, 3)
}`, good: P`fun goodSort(sort: (MutableList<Int>) -> List<Int>): Boolean {
    val lists = listOf(
        listOf(3, 1, 2), listOf(2, 2, 1), listOf(10, 9, 100),
        listOf(-5, 3, -1), listOf(), listOf(7, 6, 5, 4, 3, 2, 1)
    )
    return lists.all { numbers ->
        val given = numbers.toMutableList()
        sort(given) == numbers.sorted() && given == numbers
    }
}` },
  'c8-shrink': { good: P`fun firstDifference(fast: (Int) -> Int, slow: (Int) -> Int): Int {
    for (n in 0..1000) {
        if (fast(n) != slow(n)) return n
    }
    return -1
}` },
  'c9-robot': { good: P`fun robot(commands: String): List<Int> {
    var x = 0
    var y = 0
    var facing = 0
    for (command in commands.split(" ").filter { it != "" }) {
        when (command[0]) {
            'R' -> facing = (facing + 1) % 4
            'L' -> facing = (facing + 3) % 4
            else -> {
                val count = command.drop(1).toInt()
                val steps = if (command[0] == 'B') -count else count
                x += listOf(0, 1, 0, -1)[facing] * steps
                y += listOf(1, 0, -1, 0)[facing] * steps
            }
        }
    }
    return listOf(x, y)
}` },
  'c9-room': { good: P`fun robotInRoom(commands: String, size: Int): List<Int> {
    var x = 0
    var y = 0
    var facing = 0
    var bumps = 0
    for (command in commands.split(" ").filter { it != "" }) {
        when (command[0]) {
            'R' -> facing = (facing + 1) % 4
            'L' -> facing = (facing + 3) % 4
            else -> repeat(command.drop(1).toInt()) {
                val step = if (command[0] == 'B') -1 else 1
                val newX = x + listOf(0, 1, 0, -1)[facing] * step
                val newY = y + listOf(1, 0, -1, 0)[facing] * step
                if (newX in 0 until size && newY in 0 until size) {
                    x = newX
                    y = newY
                } else {
                    bumps++
                }
            }
        }
    }
    return listOf(x, y, bumps)
}` },
  'c9-undo': { good: P`fun edit(commands: List<String>): String {
    var text = ""
    val past = ArrayDeque<String>()
    val future = ArrayDeque<String>()
    for (command in commands) {
        when (command) {
            "undo" -> past.removeLastOrNull()?.let {
                future.addLast(text)
                text = it
            }
            "redo" -> future.removeLastOrNull()?.let {
                past.addLast(text)
                text = it
            }
            else -> {
                past.addLast(text)
                future.clear()
                val value = command.substringAfter(" ")
                text = if (command.startsWith("type ")) text + value else text.dropLast(value.toInt())
            }
        }
    }
    return text
}` },
  'c9-order': { good: P`fun workOrder(jobs: List<String>): List<String> {
    val needs = jobs.associate { job ->
        job.substringBefore(":") to job.substringAfter(":").split(",").map { it.trim() }.filter { it != "" }
    }
    val done = mutableListOf<String>()
    while (done.size < needs.size) {
        val ready = needs.keys.sorted().find { it !in done && done.containsAll(needs.getValue(it)) }
        done.add(ready ?: return emptyList())
    }
    return done
}` },
  'c9-calc': { good: P`class Reader(val text: String) {
    var at = 0

    fun next(): Char? = text.getOrNull(at)

    fun sum(): Int {
        var value = product()
        while (next() == '+' || next() == '-') {
            val plus = next() == '+'
            at++
            value += if (plus) product() else -product()
        }
        return value
    }

    fun product(): Int {
        var value = part()
        while (next() == '*') {
            at++
            value *= part()
        }
        return value
    }

    fun part(): Int {
        if (next() == '(') {
            at++
            val value = sum()
            at++
            return value
        }
        val digits = text.drop(at).takeWhile { it.isDigit() }
        at += digits.length
        return digits.toInt()
    }
}

fun calculate(text: String): Int = Reader(text.replace(" ", "")).sum()` },
  'c11-wallet': { bug: P`fun wallet(events: List<String>): Int {
    var balance = 0
    val payments = mutableListOf<Int>()
    for (event in events) {
        val action = event.split(" ")[0]
        val value = event.split(" ")[1].toInt()
        if (action == "add") {
            balance += value
        } else if (action == "pay") {
            payments.add(value)
            if (value < balance) {
                balance -= value
            }
        } else if (action == "refund") {
            if (value <= payments.size) {
                balance += payments[value - 1]
            }
        }
    }
    return balance
}`, fix: [
    ['            payments.add(value)\n', '', '                balance -= value', '                balance -= value\n                payments.add(value)'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value - 1]', 'balance += payments[value - 1]\n                payments[value - 1] = 0']] },
  'c11-vans': { bug: P`fun loadVans(boxes: List<Int>, limit: Int): List<Int> {
    val vans = mutableListOf<Int>()
    var weight = 0
    for (box in boxes) {
        if (weight + box < limit) {
            weight += box
        } else {
            vans.add(weight)
            weight = box
        }
    }
    return vans
}`, fix: [['+ box < limit', '+ box <= limit'], ['in boxes) {\n', 'in boxes) {\n        if (box > limit) continue\n'], ['    return vans', '    if (weight > 0) vans.add(weight)\n    return vans']] },
  'c11-wrap': { good: P`fun wrapText(text: String, width: Int): List<String> {
    val lines = mutableListOf<String>()
    var line = ""
    for (next in text.split(" ").filter { it != "" }) {
        var word = next
        if (line != "" && line.length + 1 + word.length <= width) {
            line += " §word"
            continue
        }
        if (line != "") lines.add(line)
        while (word.length > width) {
            lines.add(word.take(width))
            word = word.drop(width)
        }
        line = word
    }
    if (line != "") lines.add(line)
    return lines
}` },
  'c11-life': { good: P`fun plantsAround(garden: List<String>, row: Int, col: Int): Int {
    var count = 0
    for (r in row - 1..row + 1) {
        for (c in col - 1..col + 1) {
            val here = r == row && c == col
            if (!here && garden.getOrNull(r)?.getOrNull(c) == '#') count++
        }
    }
    return count
}

fun nextDay(garden: List<String>): List<String> = garden.mapIndexed { row, line ->
    line.mapIndexed { col, place ->
        val around = plantsAround(garden, row, col)
        if (around == 3 || (around == 2 && place == '#')) '#' else '.'
    }.joinToString("")
}` }
};
