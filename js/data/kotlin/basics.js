/** Kotlin track, chapters 1 to 4. */
import { kt, M, S, C, T, O } from './kit.js';

export const KOTLIN_BASICS = [
  // ---------- 1 First Steps ----------
  M('kc-c1-val', ['val', 'mutable list'], 'Locked, but Not Frozen', 'Beginners think that `val` freezes everything. Then a list changes "by itself".',
    'What happens here?', kt`
val seats = mutableListOf(1, 2)
seats.add(3)
println(seats)
seats = mutableListOf(9)
`,
    ['The last line does not compile. Without it, the program prints `[1, 2, 3]`', 'The second line does not compile, because `seats` is a `val` and a `val` can\'t be changed in any way', 'It prints `[1, 2, 3]`, and then `seats` is `[9]`', 'It prints `[1, 2]`, because a `val` never changes'],
    ['`val` locks the name. What does it say about the things inside?', 'Which line puts a **new** list behind the name?'],
    '`val` means: this name always points to the same thing. The thing itself may still change when it is a `MutableList`. For a list that nobody changes, take `listOf`.'),
  C('c1-ticket', ['readln', 'String', 'format'], 'Print a Ticket', 'Reading lines, cleaning them and printing them in columns is what every small tool does.',
    'Two lines come in: the name of a stop and the distance in kilometres. Both can have spaces at the start or the end.\n\nPrint three lines. The line of `-` is as long as the name:\n\n```\nGANDHIPURAM\n-----------\n  12.50 km\n```\n\nThe number has two digits after the dot and takes **7 places** in total, filled with spaces on the left.\n\nIf the second line isn\'t a number, print only `bad distance: abc` with the text that came in.',
    kt`
fun main() {
    val stop = readln()
    // Your code here
    println(stop)
}
`, kt`
fun main() {
    val stop = readln().trim()
    val text = readln().trim()
    val km = text.toDoubleOrNull()
    if (km == null) {
        println("bad distance: $text")
        return
    }
    println(stop.uppercase())
    println("-".repeat(stop.length))
    println("%7.2f km".format(km))
}
`,
    [O('a plain stop', 'Gandhipuram\n12.5\n', 'GANDHIPURAM\n-----------\n  12.50 km'), O('spaces around both', '  Ooty \n 86.253 \n', 'OOTY\n----\n  86.25 km'), O('a long way', 'Chennai Central\n1503.999\n', 'CHENNAI CENTRAL\n---------------\n1504.00 km'), O('not a number', 'Ooty\n far \n', 'bad distance: far')],
    ['`trim()` cuts the spaces at both ends.', '`toDoubleOrNull()` gives `null` when the text is no number. `toDouble()` would crash.', '`"%7.2f".format(km)` means: 7 places in total, 2 after the dot.'],
    'Input from outside always gets cleaned and checked first. The functions with `OrNull` at the end are made for that.', { difficulty: 'easy', demoInput: 'Gandhipuram\n12.5\n' }),
  C('c1-fare', ['Int', 'money', 'division'], 'Money in the Smallest Coin', 'A price of 0.1 + 0.2 is not 0.3 in a `Double`. Money is counted in whole paise.',
    'Write `fareText(paisePerKm: Int, km: Int, taxPercent: Int): String`.\n\n- The price of one kilometre is in **paise** (100 paise = 1 rupee).\n- The tax is rounded to whole paise, half goes up.\n- Return the total like this: `Rs 1234.05`\n\nNo `Double` anywhere. All amounts are 0 or more, and the total can be **bigger than an `Int`**.',
    kt`
fun fareText(paisePerKm: Int, km: Int, taxPercent: Int): String {
    // Your code here
    return ""
}

fun main() {
    println(fareText(185, 30, 5))
}
`, kt`
fun fareText(paisePerKm: Int, km: Int, taxPercent: Int): String {
    val sum = paisePerKm.toLong() * km
    val tax = (sum * taxPercent + 50) / 100
    val total = sum + tax
    val paise = (total % 100).toString().padStart(2, '0')
    return "Rs \${total / 100}.$paise"
}

fun main() {
    println(fareText(185, 30, 5))
}
`,
    [T('without tax', 'fareText(12050, 2, 0)', '"Rs 241.00"'), T('one digit of paise', 'fareText(105, 1, 0)', '"Rs 1.05"'), T('half a paisa goes up', 'fareText(10, 1, 5)', '"Rs 0.11"'), T('less than half goes down', 'fareText(49, 1, 5)', '"Rs 0.51"'), T('no way at all', 'fareText(500, 0, 18)', '"Rs 0.00"'), T('more than an Int can hold', 'fareText(2_000_000, 3_000, 10)', '"Rs 66000000.00"')],
    ['Dividing whole numbers cuts off the rest: `199 / 100` is `1`.', 'To round, add half of the divisor before you divide.', 'An `Int` ends at about 2.1 billion, and then it starts again below zero without a word. `toLong()` must come **before** the multiplication.'],
    '`/` with whole numbers cuts, `%` gives the rest. The dangerous part is `paisePerKm * km`: two `Int` give an `Int`, even if the result goes into a `Long`.'),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-fee', ['when', 'ranges'], 'The Parking Fee', 'Price steps are in every shop system, and the bugs always sit exactly on the borders.',
    'Write `fee(minutes: Int): Int`. It returns the parking fee in rupees:\n\n| Minutes | Fee |\n|---|---|\n| 0 or less | 0 |\n| 1 to 30 | 10 |\n| 31 to 120 | 25 |\n| more than 120 | 25, and 15 for each hour **that has started** after minute 120 |\n\nNobody pays more than **200**.',
    kt`
fun fee(minutes: Int): Int {
    // Your code here
    return 0
}

fun main() {
    for (m in listOf(0, 30, 31, 120, 121, 5000)) println("$m min: \${fee(m)}")
}
`, kt`
fun fee(minutes: Int): Int = when {
    minutes <= 0 -> 0
    minutes <= 30 -> 10
    minutes <= 120 -> 25
    else -> minOf(25 + (minutes - 120 + 59) / 60 * 15, 200)
}

fun main() {
    for (m in listOf(0, 30, 31, 120, 121, 5000)) println("$m min: \${fee(m)}")
}
`,
    [T('nothing', 'fee(0)', '0'), T('a clock that runs backwards', 'fee(-5)', '0'), T('one minute', 'fee(1)', '10'), T('the end of the first step', 'fee(30)', '10'), T('one minute more', 'fee(31)', '25'), T('the end of the second step', 'fee(120)', '25'), T('the next hour has started', 'fee(121)', '40'), T('exactly one more hour', 'fee(180)', '40'), T('and one minute', 'fee(181)', '55'), T('just below the limit', 'fee(780)', '190'), T('the limit', 'fee(5000)', '200')],
    ['A `when` without a value reads its lines from top to bottom and takes the first true one.', 'Hours that have started: add 59 minutes before you divide by 60.', '`minOf(a, b)` gives the smaller one.'],
    'Because the lines are read from top to bottom, each one only needs its upper border. And `when` is a value here, so no `return` is needed in the lines.', { difficulty: 'easy' }),
  M('kc-c2-until', ['ranges', 'loops'], 'How Often Does It Run?', 'One step too many at the end of a list is the most famous bug of all.',
    'A list has 5 places. Which loop crashes?', kt`
val seats = listOf("A", "B", "C", "D", "E")
`,
    ['`for (i in 0..seats.size) println(seats[i])`', '`for (i in 0..<seats.size) println(seats[i])`', '`for (i in seats.indices) println(seats[i])`', '`for (i in seats.size - 1 downTo 0) println(seats[i])`'],
    ['The last place has the number 4.', '`a..b` takes `b` with it. `a..<b` doesn\'t.'],
    '`0..seats.size` goes from 0 to 5, and `seats[5]` doesn\'t exist. Best is no number at all: `for (s in seats)`, or `for ((i, s) in seats.withIndex())` if you need both.'),
  C('c2-chunks', ['debugging', 'mutable list'], 'Fix It: Everybody Sits in the Last Bus', 'Two names for one list: this bug looks like magic until you have seen it once.',
    'The people wait in one line and get into buses with `size` seats each, in the same order. The last bus may have free seats.\n\nThe code compiles and gives rubbish. Find out why and repair it. A `size` below 1 must throw an `IllegalArgumentException`.\n\nDo it without the ready-made `chunked`, because the bug is the lesson here.',
    kt`
fun buses(people: List<String>, size: Int): List<List<String>> {
    val all = mutableListOf<List<String>>()
    val bus = mutableListOf<String>()
    for (p in people) {
        bus.add(p)
        if (bus.size == size) {
            all.add(bus)
            bus.clear()
        }
    }
    all.add(bus)
    return all
}

fun main() {
    println(buses(listOf("Ana", "Bo", "Cy", "Di", "Eve"), 2))
}
`, kt`
fun buses(people: List<String>, size: Int): List<List<String>> {
    require(size > 0) { "size must be 1 or more" }
    val all = mutableListOf<List<String>>()
    var bus = mutableListOf<String>()
    for (p in people) {
        bus.add(p)
        if (bus.size == size) {
            all.add(bus)
            bus = mutableListOf()
        }
    }
    if (bus.isNotEmpty()) all.add(bus)
    return all
}

fun main() {
    println(buses(listOf("Ana", "Bo", "Cy", "Di", "Eve"), 2))
}
`,
    [T('a bus with free seats at the end', 'buses(listOf("a", "b", "c", "d", "e"), 2)', '[["a", "b"], ["c", "d"], ["e"]]'), T('everything fits exactly', 'buses(listOf("a", "b", "c", "d"), 2)', '[["a", "b"], ["c", "d"]]'), T('nobody is there', 'buses(emptyList(), 3)', '[]'), T('one big bus', 'buses(listOf("a", "b"), 10)', '[["a", "b"]]'), T('no seats', 'try { buses(listOf("a"), 0); "no error" } catch (e: IllegalArgumentException) { "refused" }', '"refused"')],
    ['Run it. How many lists do you see, and what is in them?', '`all.add(bus)` doesn\'t copy the list. It puts the same list in again.', 'After a full bus you need a **new** list, not an empty old one. And what happens when nobody is left for the last bus?'],
    'All places of `all` pointed to one and the same list, and `clear()` emptied it for everybody. A new list for each bus solves it.'),
  C('c2-count', ['maps', 'sorting', 'input'], 'Which Stop Is Busy?', 'Counting and ranking is the heart of every report.',
    'Each line of the input is a stop and the number of people who got on, for example `Ooty 12`. The same stop can come many times, with big and small letters mixed.\n\nPrint one line for each stop, like `ooty: 30`:\n\n- the biggest sum first\n- the same sum: by name, a to z\n- names in small letters\n\nLines that aren\'t exactly a name and a whole number are skipped. At the end print `skipped: 2`, but only if something was skipped.',
    kt`
fun main() {
    val lines = generateSequence(::readlnOrNull)
    for (line in lines) {
        // Your code here
        println(line)
    }
}
`, kt`
fun main() {
    val sums = mutableMapOf<String, Int>()
    var skipped = 0
    for (line in generateSequence(::readlnOrNull)) {
        val parts = line.trim().split(Regex("\\s+"))
        val people = parts.getOrNull(1)?.toIntOrNull()
        if (parts.size != 2 || people == null) {
            skipped++
            continue
        }
        val stop = parts[0].lowercase()
        sums[stop] = (sums[stop] ?: 0) + people
    }
    val ranking = sums.entries.sortedWith(compareByDescending<Map.Entry<String, Int>> { it.value }.thenBy { it.key })
    for ((stop, sum) in ranking) println("$stop: $sum")
    if (skipped > 0) println("skipped: $skipped")
}
`,
    [O('two stops', 'Ooty 12\nSalem 30\nooty 8\n', 'salem: 30\nooty: 20'), O('the same sum', 'Salem 5\nErode 5\nKarur 5\n', 'erode: 5\nkarur: 5\nsalem: 5'), O('broken lines', 'Ooty 3\nOoty\nOoty three\nOoty 3 4\n\nSALEM 1\n', 'ooty: 3\nsalem: 1\nskipped: 4'), O('more spaces than needed', '  Ooty    4  \n', 'ooty: 4'), O('nothing at all', '', '')],
    ['`generateSequence(::readlnOrNull)` gives all lines until the end of the input.', '`sums[stop] ?: 0` takes 0 when the stop isn\'t in the map yet.', '`compareByDescending { … }.thenBy { … }` sorts by two things.'],
    'The map does the counting, the comparator does the ranking. A line is only used after all checks, so nothing half-finished gets into the map.', { demoInput: 'Ooty 12\nSalem 30\nooty 8\n' }),

  // ---------- 3 Functions and Null ----------
  M('kc-c3-chain', ['null safety', 'Elvis'], 'What Comes Out of the Chain?', 'You will read lines like this in every Kotlin project.',
    'What does this print?', kt`
class Driver(val phone: String?)
val driver: Driver? = Driver(null)
println(driver?.phone?.length ?: -1)
`,
    ['-1', 'null', '0', 'It stops with a NullPointerException'],
    ['`driver` is there. Is the phone?', '`?.` gives `null` when the thing on its left is `null`. What does `?:` do then?'],
    'The driver exists, but the phone is `null`, so `?.length` isn\'t asked and the chain gives `null`. `?:` then takes the value on its right.'),
  C('c3-phone', ['null safety', 'early return'], 'Whom Do We Call?', 'Missing data is normal. Good code says what happens then, in one line for each case.',
    'A bus has maybe a driver, a driver has maybe a phone, and the depot has maybe a phone.\n\nWrite `whomToCall(bus: Bus?, depot: String?): String`:\n\n- The phone of the driver, if there is one: `Ravi 98400`\n- Otherwise the phone of the depot: `depot 0422`\n- Otherwise `nobody`\n\nA phone that is only spaces counts as missing. Spaces around a phone are cut off. No `!!` please.',
    kt`
class Driver(val name: String, val phone: String?)
class Bus(val line: String, val driver: Driver?)

fun whomToCall(bus: Bus?, depot: String?): String {
    // Your code here
    return "nobody"
}

fun main() {
    println(whomToCall(Bus("1C", Driver("Ravi", "98400")), "0422"))
    println(whomToCall(Bus("1C", null), "0422"))
}
`, kt`
class Driver(val name: String, val phone: String?)
class Bus(val line: String, val driver: Driver?)

private fun String?.usable(): String? = this?.trim()?.ifEmpty { null }

fun whomToCall(bus: Bus?, depot: String?): String {
    val driver = bus?.driver
    val phone = driver?.phone.usable()
    if (phone != null) return "\${driver?.name} $phone"
    return depot.usable()?.let { "depot $it" } ?: "nobody"
}

fun main() {
    println(whomToCall(Bus("1C", Driver("Ravi", "98400")), "0422"))
    println(whomToCall(Bus("1C", null), "0422"))
}
`,
    [T('the driver has a phone', 'whomToCall(Bus("1C", Driver("Ravi", "98400")), "0422")', '"Ravi 98400"'), T('the driver has none', 'whomToCall(Bus("1C", Driver("Ravi", null)), "0422")', '"depot 0422"'), T('no driver', 'whomToCall(Bus("1C", null), "0422")', '"depot 0422"'), T('no bus', 'whomToCall(null, "0422")', '"depot 0422"'), T('only spaces', 'whomToCall(Bus("1C", Driver("Ravi", "  ")), "  ")', '"nobody"'), T('spaces around it', 'whomToCall(Bus("1C", Driver("Ravi", " 98400 ")), null)', '"Ravi 98400"'), T('nothing anywhere', 'whomToCall(null, null)', '"nobody"')],
    ['`bus?.driver?.phone` is `null` as soon as one of them is missing.', 'The empty text isn\'t `null`. `ifEmpty { null }` makes it one.', '`value?.let { "depot $it" } ?: "nobody"` handles both cases in one line.'],
    'An extension function for `String?` gives the rule "only spaces means missing" one single place. After that, `?.`, `let` and `?:` read like the task.'),
  C('c3-retry', ['lambdas', 'exceptions', 'generics'], 'Try Again, but Not Always', 'Networks fail for a moment. A good retry knows when it makes sense, and when it only makes things worse.',
    'Write `retry(times: Int, block: (Int) -> T): T`.\n\n- It calls `block(1)`, `block(2)` … and returns the first result.\n- When `block` throws a `BusyException`, it tries again, at most `times` calls in total.\n- After the last try it throws `IllegalStateException("gave up after 3 tries")`, with the last `BusyException` as its `cause`.\n- Every other exception comes out **at once**, unchanged.\n- `times` below 1 means 1.',
    kt`
class BusyException(message: String) : Exception(message)

fun <T> retry(times: Int, block: (Int) -> T): T {
    // Your code here
    return block(1)
}

fun main() {
    val answer = retry(3) { n -> if (n < 3) throw BusyException("line $n is busy") else "connected at try $n" }
    println(answer)
}
`, kt`
class BusyException(message: String) : Exception(message)

fun <T> retry(times: Int, block: (Int) -> T): T {
    val limit = maxOf(times, 1)
    var last: BusyException? = null
    for (n in 1..limit) {
        try {
            return block(n)
        } catch (e: BusyException) {
            last = e
        }
    }
    throw IllegalStateException("gave up after $limit tries", last)
}

fun main() {
    val answer = retry(3) { n -> if (n < 3) throw BusyException("line $n is busy") else "connected at try $n" }
    println(answer)
}
`,
    [T('works at once', 'var calls = 0; val r = retry(3) { calls++; "ok $it" }; listOf(r, calls)', '["ok 1", 1]'), T('works at the last try', 'retry(3) { n -> if (n < 3) throw BusyException("x") else n * 10 }', '30'), T('never works', 'retry(3) { n -> throw BusyException("busy $n") }', 'throws IllegalStateException: gave up after 3 tries'), T('the reason is still there', 'try { retry(2) { n -> throw BusyException("busy $n") } } catch (e: IllegalStateException) { e.cause?.message }', '"busy 2"'), T('not one call too many', 'var calls = 0; try { retry(4) { calls++; throw BusyException("x") } } catch (e: IllegalStateException) { }; calls', '4'), T('another error comes out at once', 'var calls = 0; try { retry(5) { calls++; require(false) { "no such line" } }; "?" } catch (e: IllegalArgumentException) { "\${e.message} after $calls" }', '"no such line after 1"'), T('zero means one', 'retry(0) { "still $it" }', '"still 1"')],
    ['`return` inside of the `try` ends the whole function.', 'Only catch `BusyException`. What you don\'t catch goes up by itself.', '`IllegalStateException(message, cause)` keeps the first error inside of the new one.'],
    'The `catch` names exactly the one problem that can go away by itself. `catch (e: Exception)` would also repeat your typing mistakes, five times.'),
  S('c3-shadow', ['let', 'if', 'null safety'], 'The Else That Runs Too Often', '`?.let { } ?: ` looks like if and else. It isn\'t.',
    'The bus with a driver gets a ticket, the one without a driver gets a note. But for the bus of Ravi, **both** lines are printed. Which line is the reason?', kt`
fun printTicket(name: String): String? {
    println("ticket for $name")
    return null
}

fun handle(driver: String?) {
    driver?.let { printTicket(it) }
        ?: println("no driver today")
}

fun main() {
    handle("Ravi")
}
`, 6,
    ['`?:` looks at the value on its left, not at the reason for it.', 'What is the value of `let { printTicket(it) }`?'],
    '`let` gives the last value of its block, and `printTicket` returns `null`. So `?:` thinks that there was no driver. When both sides **do** something, write `if (driver != null) … else …`.'),

  // ---------- 4 Classes ----------
  C('c4-bus', ['classes', 'private set', 'exceptions'], 'A Bus That Can\'t Be Overloaded', 'A class is good when nobody can bring it into a wrong state, not even by mistake.',
    'Write the class `Bus(val line: String, val seats: Int)`:\n\n- `seats` below 1 throws an `IllegalArgumentException`.\n- `getOn(name: String)` lets a person in. When the bus is full, it throws `IllegalStateException("1C is full")` with the name of the line.\n- The same person can\'t get on twice: `IllegalStateException("Ana is already in")`. This is checked first.\n- `getOff(name: String): Boolean` says if the person was in the bus.\n- `free` is the number of free seats.\n- `people` is a list in the order of getting on. Whoever gets it **can\'t change the bus** with it.',
    kt`
class Bus(val line: String, val seats: Int) {
    val people = mutableListOf<String>()
    val free = seats

    fun getOn(name: String) {
        people.add(name)
    }

    fun getOff(name: String): Boolean = false
}

fun main() {
    val bus = Bus("1C", 2)
    bus.getOn("Ana")
    println(bus.people)
    println(bus.free)
}
`, kt`
class Bus(val line: String, val seats: Int) {
    init {
        require(seats > 0) { "seats must be 1 or more" }
    }

    private val inside = linkedSetOf<String>()
    val people: List<String> get() = inside.toList()
    val free: Int get() = seats - inside.size

    fun getOn(name: String) {
        check(name !in inside) { "$name is already in" }
        check(free > 0) { "$line is full" }
        inside.add(name)
    }

    fun getOff(name: String): Boolean = inside.remove(name)
}

fun main() {
    val bus = Bus("1C", 2)
    bus.getOn("Ana")
    println(bus.people)
    println(bus.free)
}
`,
    [T('get on', 'val b = Bus("1C", 2); b.getOn("Bo"); b.getOn("Ana"); listOf(b.people, b.free)', '[["Bo", "Ana"], 0]'), T('full', 'val b = Bus("1C", 1); b.getOn("Ana"); b.getOn("Bo")', 'throws IllegalStateException: 1C is full'), T('nobody was added when it was full', 'val b = Bus("1C", 1); b.getOn("Ana"); try { b.getOn("Bo") } catch (e: IllegalStateException) { }; b.people', '["Ana"]'), T('twice', 'val b = Bus("1C", 1); b.getOn("Ana"); b.getOn("Ana")', 'throws IllegalStateException: Ana is already in'), T('get off', 'val b = Bus("1C", 2); b.getOn("Ana"); listOf(b.getOff("Ana"), b.getOff("Ana"), b.free)', '[true, false, 2]'), T('a list that was given away', 'val b = Bus("1C", 3); b.getOn("Ana"); val old = b.people; try { (old as MutableList<String>).add("ghost") } catch (e: Throwable) { }; b.getOn("Bo"); listOf(b.people, b.free)', '[["Ana", "Bo"], 1]'), T('no seats', 'try { Bus("1C", 0); "no error" } catch (e: IllegalArgumentException) { "refused" }', '"refused"')],
    ['`val free = seats` is counted once, when the bus is made. `val free: Int get() = …` is counted each time.', '`require` is for wrong arguments, `check` for a wrong state. They throw exactly the two exceptions of the task.', 'Keep the collection `private` and give `toList()` away, a copy.'],
    'All changes go through two functions, and each checks first and changes after that. A `LinkedHashSet` knows the order and finds people quickly.'),
  C('c4-next', ['data class', 'copy', 'sorting'], 'Which Bus Next?', 'Data that never changes is easy to trust. `copy` makes a new one instead.',
    'Each bus has a line, a time in minutes after midnight and a number of free seats.\n\nWrite two functions:\n\n- `nextBuses(all: List<Trip>, now: Int, people: Int): List<Trip>`: trips that leave at `now` or later **and** have seats for everybody. Earliest first, at the same time the one with more free seats, then by line.\n- `book(all: List<Trip>, line: String, time: Int, people: Int): List<Trip>`: a **new** list in the same order, where this one trip has fewer free seats. If no such trip exists or it has too few seats, throw an `IllegalArgumentException`.\n\nThe list that comes in stays as it is.',
    kt`
data class Trip(val line: String, val time: Int, val free: Int)

fun nextBuses(all: List<Trip>, now: Int, people: Int): List<Trip> {
    // Your code here
    return all
}

fun book(all: List<Trip>, line: String, time: Int, people: Int): List<Trip> {
    // Your code here
    return all
}

fun main() {
    val all = listOf(Trip("1C", 500, 3), Trip("70", 480, 20))
    println(nextBuses(all, 470, 4))
    println(book(all, "70", 480, 4))
}
`, kt`
data class Trip(val line: String, val time: Int, val free: Int)

fun nextBuses(all: List<Trip>, now: Int, people: Int): List<Trip> =
    all.filter { it.time >= now && it.free >= people }
        .sortedWith(compareBy<Trip> { it.time }.thenByDescending { it.free }.thenBy { it.line })

fun book(all: List<Trip>, line: String, time: Int, people: Int): List<Trip> {
    val i = all.indexOfFirst { it.line == line && it.time == time }
    require(i >= 0) { "no trip $line at $time" }
    require(all[i].free >= people) { "only \${all[i].free} seats free" }
    return all.mapIndexed { n, t -> if (n == i) t.copy(free = t.free - people) else t }
}

fun main() {
    val all = listOf(Trip("1C", 500, 3), Trip("70", 480, 20))
    println(nextBuses(all, 470, 4))
    println(book(all, "70", 480, 4))
}
`,
    [T('time and seats count', 'nextBuses(day, 480, 4).map { it.line }', '["70", "9", "3"]', { more: 'val day = listOf(Trip("3", 510, 9), Trip("1C", 500, 3), Trip("9", 500, 8), Trip("70", 480, 4), Trip("12", 479, 40))' }), T('the same time', 'nextBuses(listOf(Trip("b", 1, 5), Trip("a", 1, 5), Trip("c", 1, 7)), 0, 1).map { it.line }', '["c", "a", "b"]'), T('nothing fits', 'nextBuses(day, 480, 100)', '[]'), T('book', 'book(day, "9", 500, 8)[2]', 'Trip(line=9, time=500, free=0)'), T('the others stay in their places', 'book(day, "9", 500, 1).map { it.line }', '["3", "1C", "9", "70", "12"]'), T('the old list is untouched', 'book(day, "9", 500, 1); day[2].free', '8'), T('only this one trip', 'book(listOf(Trip("9", 1, 8), Trip("9", 2, 8)), "9", 2, 1).map { it.free }', '[8, 7]'), T('too few seats', 'try { book(day, "1C", 500, 4); "booked" } catch (e: IllegalArgumentException) { "refused" }', '"refused"'), T('no such trip', 'try { book(day, "1C", 999, 1); "booked" } catch (e: IllegalArgumentException) { "refused" }', '"refused"')],
    ['`compareBy { … }.thenByDescending { … }.thenBy { … }`', '`trip.copy(free = 3)` gives a new trip where only this field is different.', '`map { if (…) it.copy(…) else it }` changes one place of a list and keeps the order.'],
    'Nobody can be surprised by a change, because nothing changes. Android and server code in Kotlin works like this everywhere.'),
  M('kc-c4-equals', ['equality', 'data class'], 'Two of the Same?', 'Wrong questions about equality make "it is in the list, but it isn\'t found".',
    'What does this print?', kt`
class Seat(val row: Int)
data class Stop(val name: String)

println(Seat(1) == Seat(1))
println(Stop("Ooty") == Stop("Ooty"))
println(Stop("Ooty") === Stop("Ooty"))
`,
    ['false, true, false', 'true, true, false', 'true, true, true', 'false, true, true'],
    ['`==` calls `equals`. Who wrote an `equals` for `Seat`?', '`===` asks: is it the very same object?'],
    'A normal class only knows if two names point to the same object. A `data class` compares the values of its constructor. `===` never looks at values.'),
  C('c4-status', ['sealed interface', 'when', 'data class'], 'The Board at the Gate', 'With a sealed type, the compiler tells you which place in the code you forgot when a new case comes.',
    'The board shows for each bus one of these:\n\n| Status | Text |\n|---|---|\n| `OnTime` | `on time` |\n| `Late(minutes)` | `12 min late`, from 60 minutes on `1 h 5 min late` |\n| `Cancelled(reason)` | `cancelled: flat tyre`, without a reason only `cancelled` |\n\nWrite `sealed interface Status` with the three types (`Cancelled` has a `reason: String?`), and `text(status: Status): String` with a `when` **without `else`**.',
    kt`
sealed interface Status

fun text(status: Status): String {
    // Your code here
    return ""
}

fun main() {
    // println(text(Late(65)))
}
`, kt`
sealed interface Status
data object OnTime : Status
data class Late(val minutes: Int) : Status
data class Cancelled(val reason: String?) : Status

fun text(status: Status): String = when (status) {
    OnTime -> "on time"
    is Late -> {
        val hours = status.minutes / 60
        if (hours == 0) "\${status.minutes} min late" else "$hours h \${status.minutes % 60} min late"
    }
    is Cancelled -> if (status.reason.isNullOrBlank()) "cancelled" else "cancelled: \${status.reason}"
}

fun main() {
    println(text(Late(65)))
}
`,
    [T('on time', 'text(OnTime)', '"on time"'), T('a little late', 'text(Late(12))', '"12 min late"'), T('59 minutes', 'text(Late(59))', '"59 min late"'), T('exactly an hour', 'text(Late(60))', '"1 h 0 min late"'), T('very late', 'text(Late(125))', '"2 h 5 min late"'), T('cancelled with a reason', 'text(Cancelled("flat tyre"))', '"cancelled: flat tyre"'), T('cancelled without one', 'listOf(text(Cancelled(null)), text(Cancelled(" ")))', '["cancelled", "cancelled"]'), T('two equal ones are equal', 'Late(5) == Late(5)', 'true')],
    ['`data object OnTime : Status` for the case without data, `data class` for the others.', 'After `is Late ->`, Kotlin knows the type: you can use `status.minutes` directly.', '`isNullOrBlank()` covers `null`, `""` and only spaces.'],
    'All possible cases stand in one place. If somebody adds `Boarding` next year, every `when` without `else` stops compiling until it has an answer for it.'),
  C('c4-latest', ['generics', 'classes'], 'The Last Five of Anything', 'A generic class is written once and works for every type, with all checks of the compiler.',
    'Write `class Latest<T>(val limit: Int)` that remembers the last `limit` values:\n\n- `add(value: T)` puts one in. When there are too many, the **oldest** goes.\n- `values: List<T>` from old to new. A list that was given away doesn\'t change later.\n- `newest: T?` is `null` when nothing is there.\n- `limit` below 1 throws an `IllegalArgumentException`.',
    kt`
class Latest<T>(val limit: Int) {
    // Your code here
    fun add(value: T) {}
    val values: List<T> get() = emptyList()
    val newest: T? get() = null
}

fun main() {
    val stops = Latest<String>(2)
    for (s in listOf("Salem", "Erode", "Ooty")) stops.add(s)
    println(stops.values)
}
`, kt`
class Latest<T>(val limit: Int) {
    init {
        require(limit > 0) { "limit must be 1 or more" }
    }

    private val all = ArrayDeque<T>()
    val values: List<T> get() = all.toList()
    val newest: T? get() = all.lastOrNull()

    fun add(value: T) {
        if (all.size == limit) all.removeFirst()
        all.addLast(value)
    }
}

fun main() {
    val stops = Latest<String>(2)
    for (s in listOf("Salem", "Erode", "Ooty")) stops.add(s)
    println(stops.values)
}
`,
    [T('fewer than the limit', 'val l = Latest<Int>(3); l.add(1); l.add(2); l.values', '[1, 2]'), T('the oldest goes', 'val l = Latest<Int>(3); for (i in 1..5) l.add(i); l.values', '[3, 4, 5]'), T('the newest', 'val l = Latest<String>(2); l.add("a"); l.add("b"); l.newest', '"b"'), T('empty', 'val l = Latest<String>(2); listOf(l.newest, l.values)', '[null, []]'), T('a list that was given away', 'val l = Latest<Int>(2); l.add(1); val old = l.values; l.add(2); old', '[1]'), T('no place', 'try { Latest<Int>(0); "made" } catch (e: IllegalArgumentException) { "refused" }', '"refused"')],
    ['`ArrayDeque` is quick at both ends: `addLast`, `removeFirst`.', '`toList()` makes a copy. Without it, the caller sees later changes.'],
    '`T` is a place for a type that is filled in later. `Latest<Int>` can never get a text, and nobody needs a cast.')
];
