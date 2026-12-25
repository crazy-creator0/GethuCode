/** Kotlin track, chapters 5 to 9. */
import { kt, M, S, C, T, O, I } from './kit.js';

export const KOTLIN_SKILLS = [
  // ---------- 5 Data Structures and Algorithms ----------
  C('c5-pair', ['hash map', 'one pass'], 'Two Bags for the Scale', 'The first big idea of algorithms: remember what you saw, instead of looking for it again.',
    'Write `twoBags(kilos: List<Int>, target: Int): Pair<Int, Int>?`. It finds two different places whose weights together are exactly `target`.\n\n- The smaller place comes first in the pair.\n- If there are several pairs, take the one whose **second** place is the smallest. If two are still equal, take the smallest first place.\n- No pair: `null`\n\nOne check has 200,000 bags. Two loops inside of each other are too slow for it.',
    kt`
fun twoBags(kilos: List<Int>, target: Int): Pair<Int, Int>? {
    // Your code here
    return null
}

fun main() {
    println(twoBags(listOf(4, 9, 6, 1), 10))
}
`, kt`
fun twoBags(kilos: List<Int>, target: Int): Pair<Int, Int>? {
    val firstPlace = HashMap<Int, Int>()
    for ((i, k) in kilos.withIndex()) {
        firstPlace[target - k]?.let { return it to i }
        if (k !in firstPlace) firstPlace[k] = i
    }
    return null
}

fun main() {
    println(twoBags(listOf(4, 9, 6, 1), 10))
}
`,
    [T('one pair', 'twoBags(listOf(4, 9, 6, 1), 10)', '(0, 2)'), T('the smallest first place', 'twoBags(listOf(3, 3, 7), 10)', '(0, 2)'), T('no bag is used twice', 'twoBags(listOf(5, 1, 2), 10)', 'null'), T('two equal bags', 'twoBags(listOf(5, 1, 5, 5), 10)', '(0, 2)'), T('the smallest second place', 'twoBags(listOf(1, 2, 8, 9), 10)', '(1, 2)'), T('nothing there', 'twoBags(emptyList(), 0)', 'null'), T('200,000 bags', 'val big = List(200_000) { it * 2 }; twoBags(big + 1, 399_999)', '(199999, 200000)')],
    ['For a bag with 4 kilos and the target 10, you look for a bag with 6. A map can answer that at once.', 'First look, then write the bag into the map. Otherwise a bag finds itself.', 'If the same weight comes again, keep the first place.'],
    'One walk, and a map that remembers the places. Looking into a map takes the same time with 10 or with 200,000 entries.'),
  C('c5-window', ['sliding window'], 'The Best Hours', 'Add what comes in, take away what goes out: this saves millions of steps.',
    'The list says how many people came in each hour. Write `bestHours(people: List<Int>, hours: Int): Pair<Int, Int>?`. It returns the start and the sum of the `hours` hours in a row with the most people.\n\n- The same sum: the earliest start.\n- `hours` below 1 or more than there are: `null`\n\nOne check has 100,000 hours and a window of 50,000.',
    kt`
fun bestHours(people: List<Int>, hours: Int): Pair<Int, Int>? {
    // Your code here
    return null
}

fun main() {
    println(bestHours(listOf(3, 9, 8, 1, 7), 2))
}
`, kt`
fun bestHours(people: List<Int>, hours: Int): Pair<Int, Int>? {
    if (hours !in 1..people.size) return null
    var sum = 0
    for (i in 0..<hours) sum += people[i]
    var best = 0 to sum
    for (end in hours..<people.size) {
        sum += people[end] - people[end - hours]
        if (sum > best.second) best = end - hours + 1 to sum
    }
    return best
}

fun main() {
    println(bestHours(listOf(3, 9, 8, 1, 7), 2))
}
`,
    [T('in the middle', 'bestHours(listOf(3, 9, 8, 1, 7), 2)', '(1, 17)'), T('at the end', 'bestHours(listOf(1, 1, 5, 6), 2)', '(2, 11)'), T('the earliest of equal ones', 'bestHours(listOf(4, 4, 4), 1)', '(0, 4)'), T('all hours', 'bestHours(listOf(1, 2, 3), 3)', '(0, 6)'), T('only negative numbers', 'bestHours(listOf(-5, -2, -9), 1)', '(1, -2)'), T('too many hours', 'bestHours(listOf(1, 2), 3)', 'null'), T('zero hours', 'bestHours(listOf(1, 2), 0)', 'null'), T('a big window', 'bestHours(List(100_000) { if (it in 40_000..60_000) 2 else 1 }, 50_000)', '(10001, 70001)')],
    ['The next window has one new hour at the right and loses one at the left. The rest is the same.', 'Start with the first window as the best one, not with 0.'],
    'Each hour is added once and taken away once, no matter how wide the window is.'),
  C('c5-search', ['binary search', 'debugging'], 'Fix It: The Search That Never Ends', 'Binary search is ten lines long, and nearly everybody writes it wrong the first time.',
    'The times are sorted. `firstFrom(times, t)` must return the place of the first time that is `t` **or later**, or `times.size` if there is none.\n\nThe code is right for many inputs, sometimes gives a wrong place, and sometimes it never comes back. Repair it, and keep it a binary search.',
    kt`
fun firstFrom(times: List<Int>, t: Int): Int {
    var low = 0
    var high = times.size - 1
    while (low < high) {
        val middle = (low + high) / 2
        if (times[middle] <= t) low = middle else high = middle
    }
    return high
}

fun main() {
    println(firstFrom(listOf(300, 420, 420, 600), 420))
}
`, kt`
fun firstFrom(times: List<Int>, t: Int): Int {
    var low = 0
    var high = times.size
    while (low < high) {
        val middle = (low + high) / 2
        if (times[middle] < t) low = middle + 1 else high = middle
    }
    return low
}

fun main() {
    println(firstFrom(listOf(300, 420, 420, 600), 420))
}
`,
    [T('the first of equal ones', 'firstFrom(listOf(300, 420, 420, 600), 420)', '1'), T('between two', 'firstFrom(listOf(300, 420, 600), 500)', '2'), T('before all', 'firstFrom(listOf(300, 420), 10)', '0'), T('after all', 'firstFrom(listOf(300, 420), 999)', '2'), T('no times', 'firstFrom(emptyList(), 5)', '0'), T('one time', 'listOf(firstFrom(listOf(5), 4), firstFrom(listOf(5), 5), firstFrom(listOf(5), 6))', '[0, 0, 1]'), T('every place in a long list', 'val l = List(1000) { it * 3 }; l.indices.all { firstFrom(l, l[it]) == it && firstFrom(l, l[it] - 1) == it }', 'true')],
    ['Play it with `[5, 9]` on paper: `low = 0`, `high = 1`, middle is 0. What is `low` after the step?', 'The answer can be `times.size`. Can `high` ever get there?', 'If `times[middle]` is too early, the answer is **behind** it: `middle + 1`.'],
    'Say it as a sentence that stays true: "everything before `low` is too early, everything from `high` on is fine." Each step keeps the sentence true and makes the space smaller.'),
  C('c5-free', ['sorting', 'intervals'], 'When Is the Repair Bay Free?', 'Calendars, bookings, shifts: sort first, then one walk.',
    'A bay in the workshop has bookings `from..<to` in minutes. They come in any order and can overlap.\n\nWrite `freeTimes(bookings: List<Pair<Int, Int>>, open: Int, close: Int): List<Pair<Int, Int>>`: all free times between `open` and `close`, in order. No empty ones. Bookings can start before `open` and end after `close`.',
    kt`
fun freeTimes(bookings: List<Pair<Int, Int>>, open: Int, close: Int): List<Pair<Int, Int>> {
    // Your code here
    return listOf(open to close)
}

fun main() {
    println(freeTimes(listOf(600 to 660, 540 to 610), 480, 720))
}
`, kt`
fun freeTimes(bookings: List<Pair<Int, Int>>, open: Int, close: Int): List<Pair<Int, Int>> {
    val free = mutableListOf<Pair<Int, Int>>()
    var from = open
    for ((start, end) in bookings.sortedBy { it.first }) {
        val until = minOf(start, close)
        if (until > from) free += from to until
        from = maxOf(from, end)
    }
    if (close > from) free += from to close
    return free
}

fun main() {
    println(freeTimes(listOf(600 to 660, 540 to 610), 480, 720))
}
`,
    [T('two that overlap', 'freeTimes(listOf(600 to 660, 540 to 610), 480, 720)', '[(480, 540), (660, 720)]'), T('no booking', 'freeTimes(emptyList(), 480, 720)', '[(480, 720)]'), T('one right after the other', 'freeTimes(listOf(480 to 500, 500 to 720), 480, 720)', '[]'), T('a short one inside of a long one', 'freeTimes(listOf(500 to 600, 510 to 520), 480, 720)', '[(480, 500), (600, 720)]'), T('before we open and after we close', 'freeTimes(listOf(100 to 490, 700 to 900, 950 to 990), 480, 720)', '[(490, 700)]'), T('the list that came in is not changed', 'val l = mutableListOf(9 to 10, 1 to 2); freeTimes(l, 0, 20); l', '[(9, 10), (1, 2)]')],
    ['Sort by the start. Then walk and remember until when the bay is taken.', 'A short booking can end before the long one that started earlier. Which end counts?', '`maxOf(from, end)`'],
    'After sorting, one variable is enough: the end of everything so far. `sortedBy` makes a new list, `sort` would change the one of the caller.'),
  C('c5-bays', ['priority queue', 'simulation'], 'Which Bay Is Free First?', 'Always take the smallest: a heap does it without sorting again and again.',
    'Buses come to a workshop with `bays` places. Each bus has an arrival time and a repair time. The list is sorted by arrival. A bus goes to the bay that is **free first** (equal: the lowest number) and waits if none is free.\n\nWrite `waiting(buses: List<Pair<Int, Int>>, bays: Int): List<Int>`: how long each bus waits.\n\nOne check has 100,000 buses and 1,000 bays, so don\'t look through all bays for each bus.',
    kt`
import java.util.PriorityQueue

fun waiting(buses: List<Pair<Int, Int>>, bays: Int): List<Int> {
    // Your code here
    return buses.map { 0 }
}

fun main() {
    println(waiting(listOf(0 to 30, 5 to 10, 6 to 20), 2))
}
`, kt`
import java.util.PriorityQueue

fun waiting(buses: List<Pair<Int, Int>>, bays: Int): List<Int> {
    val freeAt = PriorityQueue<Int>()
    repeat(bays) { freeAt.add(0) }
    return buses.map { (arrival, repair) ->
        val start = maxOf(arrival, freeAt.poll()!!)
        freeAt.add(start + repair)
        start - arrival
    }
}

fun main() {
    println(waiting(listOf(0 to 30, 5 to 10, 6 to 20), 2))
}
`,
    [T('the third one waits', 'waiting(listOf(0 to 30, 5 to 10, 6 to 20), 2)', '[0, 0, 9]'), T('one bay', 'waiting(listOf(0 to 10, 0 to 10, 0 to 10), 1)', '[0, 10, 20]'), T('enough places', 'waiting(listOf(0 to 10, 1 to 10), 5)', '[0, 0]'), T('a long break', 'waiting(listOf(0 to 10, 50 to 5, 51 to 5), 1)', '[0, 0, 4]'), T('nobody', 'waiting(emptyList(), 1)', '[]'), T('100,000 buses', 'waiting(List(100_000) { it to 1500 }, 1000).last()', '49500')],
    ['You only need one number for each bay: when it is free again.', '`PriorityQueue<Int>` gives the smallest number with `poll()`.', 'The repair starts at the arrival or when the bay is free, whatever is later.'],
    'The heap holds the times when bays become free. Taking the smallest and putting a new one in costs only about ten steps with 1,000 bays.'),
  C('c5-route', ['graph', 'breadth-first search'], 'The Fewest Changes', 'Maps, networks, friends of friends: a graph search is behind all of them.',
    'Each road connects two stops, in both directions. Write `route(roads: List<Pair<String, String>>, from: String, to: String): List<String>`: the way with the fewest stops, with both ends.\n\n- If several ways are equally short, take the one that comes first by the alphabet: look at the neighbours a to z.\n- No way: an empty list. From a stop to itself: only this stop.',
    kt`
fun route(roads: List<Pair<String, String>>, from: String, to: String): List<String> {
    // Your code here
    return emptyList()
}

fun main() {
    val roads = listOf("Erode" to "Salem", "Salem" to "Ooty", "Erode" to "Karur", "Karur" to "Madurai")
    println(route(roads, "Ooty", "Madurai"))
}
`, kt`
fun route(roads: List<Pair<String, String>>, from: String, to: String): List<String> {
    val next = HashMap<String, MutableSet<String>>()
    for ((a, b) in roads) {
        next.getOrPut(a) { mutableSetOf() } += b
        next.getOrPut(b) { mutableSetOf() } += a
    }
    val cameFrom = HashMap<String, String?>()
    cameFrom[from] = null
    val queue = ArrayDeque(listOf(from))
    while (queue.isNotEmpty()) {
        val stop = queue.removeFirst()
        if (stop == to) return generateSequence(stop) { cameFrom[it] }.toList().reversed()
        for (n in next[stop].orEmpty().sorted()) {
            if (n in cameFrom) continue
            cameFrom[n] = stop
            queue.addLast(n)
        }
    }
    return emptyList()
}

fun main() {
    val roads = listOf("Erode" to "Salem", "Salem" to "Ooty", "Erode" to "Karur", "Karur" to "Madurai")
    println(route(roads, "Ooty", "Madurai"))
}
`,
    [T('through three stops', 'route(net, "Ooty", "Madurai")', '["Ooty", "Salem", "Erode", "Karur", "Madurai"]', { more: 'val net = listOf("Erode" to "Salem", "Salem" to "Ooty", "Erode" to "Karur", "Karur" to "Madurai")' }), T('the same stop', 'route(net, "Ooty", "Ooty")', '["Ooty"]'), T('no way', 'route(net, "Ooty", "Delhi")', '[]'), T('the short way, not the first one', 'route(listOf("a" to "b", "b" to "c", "c" to "d", "a" to "d"), "a", "d")', '["a", "d"]'), T('by the alphabet', 'route(listOf("a" to "z", "z" to "e", "a" to "m", "m" to "e"), "a", "e")', '["a", "m", "e"]'), T('a circle', 'route(listOf("a" to "b", "b" to "c", "c" to "a"), "a", "x")', '[]')],
    ['Breadth-first: look at all stops one step away, then at all that are two steps away.', 'Write down for each stop from where you came. At the end, walk this trail back.', 'The map of where you came from also tells you which stops you know already.'],
    'A queue makes sure that near stops come first, so the first time you reach the goal is a shortest way.', { difficulty: 'hard' }),
  C('c5-change', ['dynamic programming'], 'Change With the Fewest Notes', 'Solve the small sums first, and the big one is nearly free.',
    'Write `fewest(notes: List<Int>, sum: Int): List<Int>?`: the notes and coins that make exactly `sum`, with as **few** as possible, biggest first. Each kind is there as often as you like.\n\n- Always taking the biggest is wrong: for `[1, 3, 4]` and the sum 6, the answer is `[3, 3]`.\n- If several answers have the same number of notes, take the one with the bigger note in front.\n- Not possible: `null`. The sum 0: an empty list.',
    kt`
fun fewest(notes: List<Int>, sum: Int): List<Int>? {
    // Your code here
    return null
}

fun main() {
    println(fewest(listOf(1, 3, 4), 6))
}
`, kt`
fun fewest(notes: List<Int>, sum: Int): List<Int>? {
    val count = IntArray(sum + 1) { Int.MAX_VALUE }
    count[0] = 0
    for (s in 1..sum) {
        for (n in notes) {
            if (n <= s && count[s - n] != Int.MAX_VALUE) count[s] = minOf(count[s], count[s - n] + 1)
        }
    }
    if (count[sum] == Int.MAX_VALUE) return null
    val sorted = notes.sortedDescending()
    val result = mutableListOf<Int>()
    var rest = sum
    while (rest > 0) {
        val note = sorted.first { it <= rest && count[rest - it] == count[rest] - 1 }
        result += note
        rest -= note
    }
    return result
}

fun main() {
    println(fewest(listOf(1, 3, 4), 6))
}
`,
    [T('the biggest first is wrong', 'fewest(listOf(1, 3, 4), 6)', '[3, 3]'), T('real money', 'fewest(listOf(1, 2, 5, 10, 20, 50, 100), 87)', '[50, 20, 10, 5, 2]'), T('not possible', 'fewest(listOf(5, 10), 7)', 'null'), T('nothing to pay', 'fewest(listOf(5), 0)', '[]'), T('the bigger note in front', 'fewest(listOf(2, 3, 4, 5), 7)', '[5, 2]'), T('a big sum', 'fewest(listOf(7, 11, 13), 10_000)?.size', '770')],
    ['Count first: how many notes does the sum 1 need, the sum 2, the sum 3 …? Each uses the smaller ones.', 'For the sum `s` and a note `n`: one more than for `s - n`.', 'When you know all counts, walk back: which biggest note leads to a sum with exactly one fewer?'],
    'Each small sum is solved once and written into the array. The way back finds the notes without keeping a list for each sum.', { difficulty: 'hard' }),

  // ---------- 6 Errors and Tests ----------
  M('kc-c6-catch', ['exceptions', 'runCatching'], 'The Net That Is Too Big', 'Code that catches everything also hides your own mistakes.',
    'The file `buses.txt` exists, but line 3 is broken: `abc`. What does the caller get?', kt`
fun load(): List<Int> =
    try {
        File("buses.txt").readLines().map { it.toInt() }
    } catch (e: Exception) {
        emptyList()
    }
`,
    ['An empty list, as if there were no buses at all', 'All numbers besides the broken one', 'A NumberFormatException, because the conversion failed inside of the `try`', '`null`'],
    ['Where does the program go on after the exception?', 'What does the caller know about line 3?'],
    'One bad line throws, the net catches it, and all good lines are gone without a word. Catch only what you expect (`FileNotFoundException`), or use `toIntOrNull` and report the broken line.'),
  C('c6-tests', ['kotlin.test', 'edge cases'], 'Write Tests That Find Something', 'A test that can\'t fail is worth nothing. Good tests look at the borders.',
    'The function `seatsLeft(seats: Int, taken: List<Int>): List<Int>` returns the free seat numbers from 1 to `seats`, in order. Numbers in `taken` can come twice, and numbers that don\'t exist are ignored. `seats` below 0 throws an `IllegalArgumentException`.\n\nYou don\'t write the function, you write the **tests**. They run against a right version, which must pass, and against wrong versions, which your tests must catch.',
    kt`
import kotlin.test.*

class SeatsLeftTest {
    @Test
    fun oneIsTaken() {
        assertEquals(listOf(1, 3), seatsLeft(3, listOf(2)))
    }

    // More tests here
}
`, kt`
import kotlin.test.*

class SeatsLeftTest {
    @Test
    fun oneIsTaken() {
        assertEquals(listOf(1, 3), seatsLeft(3, listOf(2)))
    }

    @Test
    fun firstAndLastSeat() {
        assertEquals(listOf(2), seatsLeft(3, listOf(1, 3)))
        assertEquals(listOf(1, 2, 3), seatsLeft(3, emptyList()))
    }

    @Test
    fun strangeNumbersAreIgnored() {
        assertEquals(listOf(1, 3), seatsLeft(3, listOf(2, 2, 0, 99, -1)))
    }

    @Test
    fun noSeats() {
        assertEquals(emptyList(), seatsLeft(0, listOf(1)))
        assertFailsWith<IllegalArgumentException> { seatsLeft(-1, emptyList()) }
    }
}
`,
    [I('the right version passes', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> { require(seats >= 0); return (1..seats).filter { it !in taken } }'), I('one that forgets the last seat', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> { require(seats >= 0); return (1..<seats).filter { it !in taken } + (if (seats == 3 && 3 !in taken && taken.isNotEmpty()) listOf(3) else emptyList()) }', true), I('one that counts instead of looking', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> { require(seats >= 0); return (1..seats).filter { it !in taken }.take(maxOf(0, seats - taken.size)) }', true), I('one that starts at 0', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> { require(seats >= 0); return (0..seats).filter { it !in taken && (it > 0 || 1 in taken) } }', true), I('one that accepts a negative number', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> = (1..seats).filter { it !in taken }', true), I('one that crashes at a strange number', 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> { require(seats >= 0); val free = BooleanArray(seats + 1) { true }; for (t in taken) if (t < free.size) free[t] = false; return (1..seats).filter { free[it] } }', true)],
    ['Think about: nobody has taken a seat, all seats are taken, the first seat, the last seat, 0 seats.', 'The text says "can come twice" and "are ignored". Each such sentence is a test.', '`assertFailsWith<IllegalArgumentException> { … }`'],
    'Read the description sentence by sentence and write a test for each. The borders (first, last, none, all) find most of the bugs.', { demo: 'fun seatsLeft(seats: Int, taken: List<Int>): List<Int> {\n    require(seats >= 0)\n    return (1..seats).filter { it !in taken }\n}' }),
  C('c6-clock', ['interfaces', 'fakes', 'testing'], 'A Clock You Can Turn', 'Code that asks for the real time can\'t be tested. Give it a clock instead.',
    'A ticket is valid for `minutes` minutes. The class gets its time from an interface, so that a test can turn it.\n\nWrite `class TicketOffice(private val clock: Clock, private val minutes: Int)`:\n\n- `sell(): String` returns `T1`, `T2`, `T3` …\n- `isValid(ticket: String): Boolean` is true **until** the time is over. Exactly after `minutes` minutes it is over. An unknown ticket is not valid.\n- `cleanUp(): Int` forgets all tickets that are over and says how many it were. The next ticket still gets a new number.',
    kt`
fun interface Clock {
    fun now(): Long // milliseconds
}

class TicketOffice(private val clock: Clock, private val minutes: Int) {
    // Your code here
    fun sell(): String = ""
    fun isValid(ticket: String): Boolean = false
    fun cleanUp(): Int = 0
}

fun main() {
    var time = 0L
    val office = TicketOffice({ time }, 60)
    val ticket = office.sell()
    println(office.isValid(ticket))
    time += 60 * 60_000
    println(office.isValid(ticket))
}
`, kt`
fun interface Clock {
    fun now(): Long // milliseconds
}

class TicketOffice(private val clock: Clock, private val minutes: Int) {
    private val validUntil = mutableMapOf<String, Long>()
    private var count = 0

    fun sell(): String {
        val ticket = "T\${++count}"
        validUntil[ticket] = clock.now() + minutes * 60_000L
        return ticket
    }

    fun isValid(ticket: String): Boolean {
        val end = validUntil[ticket] ?: return false
        return clock.now() < end
    }

    fun cleanUp(): Int {
        val old = validUntil.keys.filterNot(::isValid)
        validUntil -= old.toSet()
        return old.size
    }
}

fun main() {
    var time = 0L
    val office = TicketOffice({ time }, 60)
    val ticket = office.sell()
    println(office.isValid(ticket))
    time += 60 * 60_000
    println(office.isValid(ticket))
}
`,
    [T('numbers', 'val o = TicketOffice({ 0 }, 1); listOf(o.sell(), o.sell())', '["T1", "T2"]'), T('just before the end', 'var t = 5L; val o = TicketOffice({ t }, 10); val a = o.sell(); t = 5 + 599_999; o.isValid(a)', 'true'), T('exactly at the end', 'var t = 5L; val o = TicketOffice({ t }, 10); val a = o.sell(); t = 5 + 600_000; o.isValid(a)', 'false'), T('unknown', 'TicketOffice({ 0 }, 10).isValid("T1")', 'false'), T('a ticket for 100 days', 'var t = 0L; val o = TicketOffice({ t }, 144_000); val a = o.sell(); t = 8_000_000_000; o.isValid(a)', 'true'), T('clean up', 'var t = 0L; val o = TicketOffice({ t }, 1); o.sell(); o.sell(); t = 30_000; val c = o.sell(); t = 60_000; listOf(o.cleanUp(), o.cleanUp(), o.isValid(c), o.sell())', '[2, 0, true, "T4"]')],
    ['Write down for each ticket when it ends, not when it was sold.', '`minutes * 60_000` with two `Int` is too big after 35,791 minutes. Use `60_000L`.', 'Don\'t remove from a map while you walk over it. Collect the old ones first.'],
    'The class never asks the computer for the time, only the clock it got. In the app that is the real one, in a test a variable. No test ever has to wait an hour.'),

  // ---------- 7 Files, Text, JSON ----------
  C('c7-shorten', ['strings', 'edge cases'], 'Shorten a Name for the Display', 'Displays, buttons and lists all have too little space.',
    'Write `shorten(text: String, max: Int): String`:\n\n- Several spaces in a row become one, spaces at the ends go away.\n- If the text then has at most `max` characters, it stays as it is.\n- Otherwise cut at the end of a **word**, so that the result together with the character `…` has at most `max` characters.\n- If even the first word is too long, cut inside of the word.\n- `max` below 1 gives an empty text.',
    kt`
fun shorten(text: String, max: Int): String {
    // Your code here
    return text.take(max)
}

fun main() {
    println(shorten("Coimbatore  Central Bus Stand", 20))
}
`, kt`
fun shorten(text: String, max: Int): String {
    if (max < 1) return ""
    val clean = text.trim().replace(Regex("\\s+"), " ")
    if (clean.length <= max) return clean
    val room = max - 1
    val end = clean.lastIndexOf(' ', room)
    return clean.take(if (end > 0) end else room) + "…"
}

fun main() {
    println(shorten("Coimbatore  Central Bus Stand", 20))
}
`,
    [T('at a word', 'shorten("Coimbatore  Central Bus Stand", 20)', '"Coimbatore Central…"'), T('it fits', 'shorten("  Ooty   Lake ", 9)', '"Ooty Lake"'), T('one too many', 'shorten("Ooty Lake", 8)', '"Ooty…"'), T('a word ends exactly there', 'shorten("Ooty Lake Road", 10)', '"Ooty Lake…"'), T('one long word', 'shorten("Mettupalayam", 5)', '"Mett…"'), T('no room', 'listOf(shorten("Ooty", 1), shorten("Ooty", 0), shorten("", 3))', '["…", "", ""]')],
    ['Clean first, count after that.', 'The `…` needs one place, too, so `max - 1` letters are left.', '`lastIndexOf(\' \', room)` finds the last space at or before this place.'],
    'A word may end exactly at the border, and then the space stands at place `room`. That is why the search starts at `room` and not one before.'),
  C('c7-log', ['files', 'parsing', 'sequences'], 'The Log of the Day', 'Log files are big and never clean. Read them line by line and count what you couldn\'t read.',
    'A log has lines like `06:15;1C;LATE;12` (time; line; event; minutes). Write `report(path: String): String` that reads the file and returns:\n\n```\n1C: 2 late, 17 min\n70: 1 late, 5 min\nbroken lines: 1\n```\n\n- Only `LATE` counts, other events with four parts are fine and are ignored.\n- Lines (buses) with the most minutes first, then by name.\n- A line is broken when it hasn\'t exactly four parts, or a `LATE` has no whole number of 0 or more. Empty lines are ignored.\n- The last line is only there if something was broken. If there is no `LATE` at all, the report starts with `nobody was late`.\n- If the file doesn\'t exist, return `no log: day.txt` with the path.',
    kt`
import java.io.File

fun report(path: String): String {
    // Your code here
    return File(path).readText()
}

fun main() {
    File("day.txt").writeText("06:15;1C;LATE;12\n06:20;70;START;0\n07:00;1C;LATE;5\nrain\n")
    println(report("day.txt"))
}
`, kt`
import java.io.File

fun report(path: String): String {
    val file = File(path)
    if (!file.exists()) return "no log: $path"
    val late = mutableMapOf<String, List<Int>>()
    var broken = 0
    file.forEachLine { text ->
        if (text.isBlank()) return@forEachLine
        val parts = text.split(";").map { it.trim() }
        if (parts.size != 4) {
            broken++
        } else if (parts[2] == "LATE") {
            val minutes = parts[3].toIntOrNull()
            if (minutes == null || minutes < 0) broken++
            else late[parts[1]] = late[parts[1]].orEmpty() + minutes
        }
    }
    val lines = late.entries
        .sortedWith(compareByDescending<Map.Entry<String, List<Int>>> { it.value.sum() }.thenBy { it.key })
        .map { (line, all) -> "$line: \${all.size} late, \${all.sum()} min" }
        .ifEmpty { listOf("nobody was late") }
    return (if (broken > 0) lines + "broken lines: $broken" else lines).joinToString("\n")
}

fun main() {
    File("day.txt").writeText("06:15;1C;LATE;12\n06:20;70;START;0\n07:00;1C;LATE;5\nrain\n")
    println(report("day.txt"))
}
`,
    [T('two lines and rain', 'File("a.txt").writeText("06:15;1C;LATE;12\\n06:20;70;LATE;5\\n07:00;1C;LATE;5\\nrain\\n"); report("a.txt")', '"1C: 2 late, 17 min\\n70: 1 late, 5 min\\nbroken lines: 1"'), T('nobody', 'File("b.txt").writeText("06:15;1C;START;0\\n\\n"); report("b.txt")', '"nobody was late"'), T('the most minutes, then the name', 'File("c.txt").writeText("1;b;LATE;5\\n1;a;LATE;5\\n1;c;LATE;6"); report("c.txt")', '"c: 1 late, 6 min\\na: 1 late, 5 min\\nb: 1 late, 5 min"'), T('broken ones', 'File("d.txt").writeText("1;b;LATE;x\\n1;b;LATE;-3\\n1;b;LATE\\n1;b;START;x\\n"); report("d.txt")', '"nobody was late\\nbroken lines: 3"'), T('no file', 'report("none.txt")', '"no log: none.txt"')],
    ['`forEachLine` never has the whole file in memory.', '`continue` doesn\'t work in a lambda. `return@forEachLine` goes on with the next line.', 'Three cases for a line: broken, late, something else. Decide them in this order.'],
    'Nothing is thrown away silently: what couldn\'t be read is counted and shown. That one number has saved many people from trusting a wrong report.'),
  C('c7-booking', ['validation', 'Result', 'data class'], 'A Booking From Outside', 'Never trust data from outside. And tell people all mistakes at once, not one after the other.',
    'A form sends a `Map<String, String>`. Write `parseBooking(form: Map<String, String>): Outcome`:\n\n- `Good(Booking(name, line, seats))` if everything is right\n- `Bad(errors)` with **all** problems, in this order:\n  - `name: missing`, if it isn\'t there or only has spaces\n  - `line: unknown 9X`, if it isn\'t one of `1C`, `70`, `12`. Small letters are fine: `1c` is `1C`. If it is missing: `line: missing`\n  - `seats: must be 1 to 6`, for everything that isn\'t a whole number from 1 to 6\n\nSpaces around the values are cut off.',
    kt`
data class Booking(val name: String, val line: String, val seats: Int)

sealed interface Outcome
data class Good(val booking: Booking) : Outcome
data class Bad(val errors: List<String>) : Outcome

val LINES = setOf("1C", "70", "12")

fun parseBooking(form: Map<String, String>): Outcome {
    // Your code here
    return Bad(emptyList())
}

fun main() {
    println(parseBooking(mapOf("name" to "Ana", "line" to "1c", "seats" to "2")))
    println(parseBooking(mapOf("line" to "9X")))
}
`, kt`
data class Booking(val name: String, val line: String, val seats: Int)

sealed interface Outcome
data class Good(val booking: Booking) : Outcome
data class Bad(val errors: List<String>) : Outcome

val LINES = setOf("1C", "70", "12")

fun parseBooking(form: Map<String, String>): Outcome {
    fun field(key: String) = form[key]?.trim().orEmpty()
    val name = field("name")
    val line = field("line").uppercase()
    val seats = field("seats").toIntOrNull() ?: 0
    val errors = buildList {
        if (name.isEmpty()) add("name: missing")
        if (line.isEmpty()) add("line: missing") else if (line !in LINES) add("line: unknown \${field("line")}")
        if (seats !in 1..6) add("seats: must be 1 to 6")
    }
    return if (errors.isEmpty()) Good(Booking(name, line, seats)) else Bad(errors)
}

fun main() {
    println(parseBooking(mapOf("name" to "Ana", "line" to "1c", "seats" to "2")))
    println(parseBooking(mapOf("line" to "9X")))
}
`,
    [T('all is right', 'parseBooking(mapOf("name" to " Ana ", "line" to "1c", "seats" to " 2 "))', 'Good(booking=Booking(name=Ana, line=1C, seats=2))'), T('nothing is there', 'parseBooking(emptyMap())', 'Bad(errors=[name: missing, line: missing, seats: must be 1 to 6])'), T('two of three', 'parseBooking(mapOf("name" to "  ", "line" to "9x", "seats" to "6"))', 'Bad(errors=[name: missing, line: unknown 9x])'), T('the borders', 'listOf("0", "1", "6", "7", "2.5", "two").map { parseBooking(mapOf("name" to "A", "line" to "70", "seats" to it)) is Good }', '[false, true, true, false, false, false]')],
    ['`form[key]` can be `null`. `?.trim().orEmpty()` makes a clean text out of all three cases.', '`buildList { … add(…) }` collects only the errors that are there.', '`toIntOrNull() ?: 0` turns "no number" into a number that is not allowed.'],
    'Two types for two outcomes: whoever gets an `Outcome` must look which one it is before using the booking. That can\'t be forgotten like an error code.'),

  // ---------- 8 Coroutines ----------
  M('kc-c8-order', ['launch', 'runBlocking'], 'Who Speaks First?', 'If you can say the order before you run it, you have understood coroutines.',
    'What does this print?', kt`
fun main() = runBlocking {
    launch {
        println("A")
        delay(100)
        println("B")
    }
    println("C")
    delay(50)
    println("D")
}
`,
    ['C, A, D, B', 'A, B, C, D', 'A, C, D, B', 'C, D, A, B'],
    ['`launch` puts the new coroutine into the line. Who is running at this moment?', '`delay` lets the others go on.'],
    '`launch` only plans the work, so `C` comes first. At `delay(50)` the outer one pauses and `A` is printed. After 50 ms `D`, after 100 ms `B`. `runBlocking` waits for its children before it ends.'),
  C('c8-all', ['async', 'awaitAll', 'exceptions'], 'Ask All Drivers at Once', 'Ten questions of one second each: ten seconds, or one?',
    'Write `suspend fun askAll(drivers: List<String>, ask: suspend (String) -> Int): Map<String, Int?>`.\n\n- All drivers are asked **at the same time**.\n- The result has them in the order of the list.\n- If `ask` throws an exception for one driver, the value is `null`, and the others aren\'t disturbed.\n- When the whole thing is cancelled, it must really stop: a `CancellationException` is not an answer.',
    kt`
import kotlinx.coroutines.*

suspend fun askAll(drivers: List<String>, ask: suspend (String) -> Int): Map<String, Int?> {
    // Your code here
    return drivers.associateWith { ask(it) }
}

fun main() = runBlocking {
    println(askAll(listOf("Ravi", "Devi")) { name -> delay(1000); name.length })
}
`, kt`
import kotlinx.coroutines.*

suspend fun askAll(drivers: List<String>, ask: suspend (String) -> Int): Map<String, Int?> = coroutineScope {
    drivers.map { name ->
        async {
            try {
                name to ask(name)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                name to null
            }
        }
    }.awaitAll().toMap()
}

fun main() = runBlocking {
    println(askAll(listOf("Ravi", "Devi")) { name -> delay(1000); name.length })
}
`,
    [T('in order, although the last is first', 'runBlocking { askAll(listOf("a", "b", "c")) { d -> delay(when (d) { "a" -> 300L; "b" -> 200L; else -> 100L }); d[0].code } }', '{"a"=97, "b"=98, "c"=99}'), T('at the same time', 'runBlocking { var now = 0; var most = 0; askAll(List(8) { "d$it" }) { now++; most = maxOf(most, now); delay(100); now--; 1 }; most }', '8'), T('one has a problem', 'runBlocking { askAll(listOf("a", "b", "c")) { d -> delay(10); if (d == "b") throw IllegalStateException("no signal"); 1 } }', '{"a"=1, "b"=null, "c"=1}'), T('cancelled', 'runBlocking { val log = mutableListOf<String>(); val job = launch { val r = askAll(listOf("a")) { delay(1000); 1 }; log += "finished with $r" }; delay(100); job.cancelAndJoin(); log.size }', '0'), T('a timeout inside of ask', 'runBlocking { withTimeoutOrNull(500) { askAll(listOf("a", "b")) { delay(5000); 1 } } }', 'null'), T('nobody', 'runBlocking { askAll(emptyList()) { 1 } }', '{}')],
    ['`async { … }` starts one, `awaitAll()` collects the results in the order of the list.', '`coroutineScope { … }` gives you a place for the children and waits for all of them.', '`CancellationException` is an `Exception`, too. Throw it again before you catch the others.'],
    'Catch inside of each `async`, so a failing child never reaches the scope and can\'t stop its brothers and sisters.'),
  C('c8-limit', ['Semaphore', 'concurrency limit'], 'Only Two at the Pump', 'Too many requests at once bring every server down. A limit is one line of code.',
    'Write `suspend fun <A, B> mapLimited(all: List<A>, limit: Int, work: suspend (A) -> B): List<B>`.\n\n- At most `limit` calls of `work` run at the same time.\n- As soon as one is finished, the next starts. Don\'t wait for a whole group.\n- The results are in the order of `all`.\n- If one fails, the exception comes out and the others are cancelled.\n- `limit` below 1 throws an `IllegalArgumentException`.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

suspend fun <A, B> mapLimited(all: List<A>, limit: Int, work: suspend (A) -> B): List<B> {
    // Your code here
    return all.map { work(it) }
}

fun main() = runBlocking {
    println(mapLimited(listOf(1, 2, 3, 4), 2) { bus -> println("bus $bus at the pump"); delay(100); bus * 10 })
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

suspend fun <A, B> mapLimited(all: List<A>, limit: Int, work: suspend (A) -> B): List<B> {
    require(limit > 0) { "limit must be 1 or more" }
    val pumps = Semaphore(limit)
    return coroutineScope {
        all.map { item -> async { pumps.withPermit { work(item) } } }.awaitAll()
    }
}

fun main() = runBlocking {
    println(mapLimited(listOf(1, 2, 3, 4), 2) { bus -> println("bus $bus at the pump"); delay(100); bus * 10 })
}
`,
    [T('in order', 'runBlocking { mapLimited(listOf(3, 1, 2), 2) { delay(it * 10L); it * it } }', '[9, 1, 4]'), T('never more than three', 'runBlocking { var now = 0; var most = 0; mapLimited(List(20) { it }, 3) { now++; most = maxOf(most, now); delay(10); now-- }; most }', '3'), T('the next starts at once', 'runBlocking { val log = mutableListOf<String>(); mapLimited(listOf(100L, 10L, 10L, 10L), 2) { delay(it); log += "$it" }; log }', '["10", "10", "10", "100"]'), T('an error comes out', 'runBlocking { mapLimited(listOf(1, 2, 3), 2) { delay(10); check(it != 2) { "pump $it is broken" }; it } }', 'throws IllegalStateException: pump 2 is broken'), T('and the others stop', 'runBlocking { var done = 0; try { mapLimited(listOf(1, 2, 3, 4), 2) { if (it == 1) { delay(5); error("x") }; delay(100); done++ } } catch (e: IllegalStateException) { }; delay(1000); done }', '0'), T('no pump', 'runBlocking { try { mapLimited(listOf(1), 0) { it }; "done" } catch (e: IllegalArgumentException) { "refused" } }', '"refused"')],
    ['A `Semaphore(2)` has two permits. Whoever has none waits.', '`pumps.withPermit { … }` takes one and gives it back, also after an error.', 'Start all with `async`, and let the semaphore do the waiting.'],
    'All coroutines exist from the start, which costs nearly nothing. Only the work itself needs a permit. `coroutineScope` does the cancelling.'),
  C('c8-first', ['cancellation', 'channels'], 'The First Answer Wins', 'Ask three, take the quickest, and tell the others that they can stop.',
    'Write `suspend fun <T> firstOf(tries: List<suspend () -> T>): T`.\n\n- All start at the same time. The first **result** is returned, and the others are cancelled at once.\n- One that throws an exception is out, but the others go on.\n- If all fail, throw `NoSuchElementException("nobody answered")`. The same for an empty list.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

suspend fun <T> firstOf(tries: List<suspend () -> T>): T {
    // Your code here
    return tries.first()()
}

fun main() = runBlocking {
    println(firstOf<String>(listOf({ delay(300); "taxi" }, { delay(100); "bus" })))
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

suspend fun <T> firstOf(tries: List<suspend () -> T>): T = coroutineScope {
    val answers = Channel<Result<T>>(Channel.UNLIMITED)
    val jobs = tries.map { ask ->
        launch {
            val answer = try {
                Result.success(ask())
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Result.failure(e)
            }
            answers.send(answer)
        }
    }
    repeat(tries.size) {
        val answer = answers.receive()
        if (answer.isSuccess) {
            jobs.forEach { it.cancel() }
            return@coroutineScope answer.getOrThrow()
        }
    }
    throw NoSuchElementException("nobody answered")
}

fun main() = runBlocking {
    println(firstOf<String>(listOf({ delay(300); "taxi" }, { delay(100); "bus" })))
}
`,
    [T('the quickest', 'runBlocking { firstOf<String>(listOf({ delay(300); "taxi" }, { delay(100); "bus" }, { delay(200); "bike" })) }', '"bus"'), T('a quick error doesn\'t win', 'runBlocking { firstOf<String>(listOf({ delay(10); error("flat") }, { delay(100); "bus" })) }', '"bus"'), T('the others stop', 'runBlocking { val log = mutableListOf<String>(); firstOf<Int>(listOf({ try { delay(1000); log += "too late"; 1 } finally { log += "stopped" } }, { delay(10); 2 })); delay(2000); log }', '["stopped"]'), T('all fail', 'runBlocking { firstOf<Int>(listOf({ error("a") }, { delay(5); error("b") })) }', 'throws NoSuchElementException: nobody answered'), T('nobody was asked', 'runBlocking { firstOf<Int>(emptyList()) }', 'throws NoSuchElementException: nobody answered')],
    ['Each coroutine sends its answer into one channel. You take answers out until a good one comes.', 'Send errors as well, for example as `Result.failure(e)`. Otherwise you don\'t know when all have failed.', '`coroutineScope` waits for its children. So cancel them before you return.'],
    'A channel turns "whoever is first" into "the next thing in the line". The count of answers tells you when nobody is left.', { difficulty: 'hard' }),
  C('c8-count', ['Mutex', 'race condition', 'debugging'], 'Fix It: Lost Passengers', 'Read, wait, write: between the two, somebody else was there. This bug costs real money.',
    'Every door counts its passengers and adds them to a counter in a slow store. At the end, passengers are missing.\n\nRepair `Counter` so that no passenger gets lost. The store stays slow, and `Store` stays as it is.\n\nBut two **different** lines must not wait for each other: one lock for everything is too slow.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

class Store {
    private val data = mutableMapOf<String, Int>()
    suspend fun read(line: String): Int { delay(10); return data[line] ?: 0 }
    suspend fun write(line: String, people: Int) { delay(10); data[line] = people }
}

class Counter(private val store: Store) {
    suspend fun add(line: String, people: Int) {
        val now = store.read(line)
        store.write(line, now + people)
    }
}

fun main() = runBlocking {
    val store = Store()
    val counter = Counter(store)
    coroutineScope { repeat(5) { launch { counter.add("1C", 2) } } }
    println(store.read("1C"))
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

class Store {
    private val data = mutableMapOf<String, Int>()
    suspend fun read(line: String): Int { delay(10); return data[line] ?: 0 }
    suspend fun write(line: String, people: Int) { delay(10); data[line] = people }
}

class Counter(private val store: Store) {
    private val locks = mutableMapOf<String, Mutex>()
    private val forLocks = Mutex()

    suspend fun add(line: String, people: Int) {
        val lock = forLocks.withLock { locks.getOrPut(line) { Mutex() } }
        lock.withLock {
            val now = store.read(line)
            store.write(line, now + people)
        }
    }
}

fun main() = runBlocking {
    val store = Store()
    val counter = Counter(store)
    coroutineScope { repeat(5) { launch { counter.add("1C", 2) } } }
    println(store.read("1C"))
}
`,
    [T('nobody is lost', 'runBlocking { val s = Store(); val c = Counter(s); coroutineScope { repeat(50) { launch { c.add("1C", 2) } } }; s.read("1C") }', '100'), T('two lines', 'runBlocking { val s = Store(); val c = Counter(s); coroutineScope { repeat(10) { i -> launch { c.add(if (i % 2 == 0) "a" else "b", 1) } } }; listOf(s.read("a"), s.read("b")) }', '[5, 5]'), T('different lines don\'t wait for each other', 'runBlocking { val s = Store(); val c = Counter(s); withTimeoutOrNull(200) { coroutineScope { repeat(40) { i -> launch { c.add("line $i", 1) } } }; "quick" } ?: "too slow" }', '"quick"'), T('one that was cancelled gives the lock back', 'runBlocking { val s = Store(); val c = Counter(s); val j = launch { c.add("a", 1) }; delay(5); j.cancelAndJoin(); withTimeoutOrNull(500) { c.add("a", 3); s.read("a") } }', '3')],
    ['Two coroutines read 4, both write 6. Reading and writing belong together.', '`mutex.withLock { … }` lets only one in, and opens again in every case.', 'Keep one `Mutex` for each line in a map. On a computer with real threads, this map needs a lock of its own, a very short one.'],
    'The lock goes around the whole "read, count, write". And one lock for each line keeps the lines independent.', { difficulty: 'hard' }),

  // ---------- 9 Finding Bugs ----------
  S('c9-trace', ['stack trace', 'debugging'], 'Read the Crash', 'The answer nearly always stands in the crash itself. You only need to know where to look.',
    'The program crashed on a computer:\n\n```\nException in thread "main" java.lang.NumberFormatException: For input string: ""\n    at java.base/java.lang.NumberFormatException.forInputString(NumberFormatException.java:67)\n    at java.base/java.lang.Integer.parseInt(Integer.java:672)\n    at MainKt.seats(Main.kt:3)\n    at MainKt.total(Main.kt:6)\n    at MainKt.main(Main.kt:9)\n```\n\nClick on the line where the wrong value was **made**, not where it crashed.', kt`
// Main.kt
fun seats(text: String): Int =
    text.trim().toInt()

fun total(input: String): Int =
    input.split(",").sumOf { seats(it) }

fun main() {
    println(total("4, 12, 3,"))
}
`, 8,
    ['The first line **of your own code** says where it crashed: line 3. What text came in?', 'The text was `""`. Follow the way back: who called, and with what?', 'After the last comma, there is one more piece, and it is empty.'],
    'Line 3 crashed, because it got an empty text. It got it from line 6, which split the text of line 9, and that one ends with a comma. Read a trace from the top to your first own line, then follow the value back.'),
  C('c9-sort', ['debugging', 'comparator'], 'Fix It: The Board Is in the Wrong Order', 'It compiles, it runs, and it is wrong. Now you need a method, not luck.',
    '`board` must give the buses by time, and at the same time by the number of the line (`2` before `10`). Lines without a number at the start (`EXP`) come after the others, by the alphabet.\n\nThere are **two** bugs. First make an example that shows each one, then repair it.',
    kt`
data class Trip(val line: String, val time: Int)

fun board(trips: MutableList<Trip>): List<String> {
    trips.sortBy { it.line }
    trips.sortedBy { it.time }
    return trips.map { "\${it.time} \${it.line}" }
}

fun main() {
    println(board(mutableListOf(Trip("10", 480), Trip("2", 480), Trip("1", 500))))
}
`, kt`
data class Trip(val line: String, val time: Int)

private fun number(line: String): Int = line.takeWhile { it.isDigit() }.toIntOrNull() ?: Int.MAX_VALUE

fun board(trips: MutableList<Trip>): List<String> =
    trips.sortedWith(compareBy({ it.time }, { number(it.line) }, { it.line }))
        .map { "\${it.time} \${it.line}" }

fun main() {
    println(board(mutableListOf(Trip("10", 480), Trip("2", 480), Trip("1", 500))))
}
`,
    [T('by time', 'board(mutableListOf(Trip("1", 500), Trip("2", 480)))', '["480 2", "500 1"]'), T('2 before 10', 'board(mutableListOf(Trip("10", 480), Trip("2", 480)))', '["480 2", "480 10"]'), T('a letter behind the number', 'board(mutableListOf(Trip("12B", 1), Trip("12A", 1), Trip("9", 1)))', '["1 9", "1 12A", "1 12B"]'), T('without a number', 'board(mutableListOf(Trip("EXP", 1), Trip("AC", 1), Trip("70", 1)))', '["1 70", "1 AC", "1 EXP"]'), T('all together', 'board(mutableListOf(Trip("70", 9), Trip("EXP", 7), Trip("8", 9), Trip("70", 7)))', '["7 70", "7 EXP", "9 8", "9 70"]')],
    ['`sortBy` changes the list, `sortedBy` gives a new one. Who takes the new one here?', 'As texts, `"10"` comes before `"2"`, because `1` comes before `2`.', '`compareBy({ first }, { second }, { third })` compares by several things, one after the other.'],
    'Bug one: the result of `sortedBy` fell on the floor. Bug two: numbers were compared as texts. One comparator with three rules says it all, and in the right order.'),
  C('c9-lazy', ['debugging', 'sequences', 'lambdas'], 'Fix It: The Counter That Counts Double', 'Sequences do nothing until somebody asks, and then they do it every time.',
    '`check` looks at the tickets with a slow `scan`. It must call `scan` **exactly once** for each ticket, stop at the first broken one (`-1`), and return the report.\n\nThe result is right, but the scanner is called far too often. Repair it. The report stays the same: `good: 2, sum: 30, stopped: true`',
    kt`
fun check(tickets: List<String>, scan: (String) -> Int): String {
    val prices = tickets.asSequence().map { scan(it) }.takeWhile { it >= 0 }
    val stopped = tickets.any { scan(it) < 0 }
    return "good: \${prices.count()}, sum: \${prices.sum()}, stopped: $stopped"
}

fun main() {
    var calls = 0
    println(check(listOf("10", "20", "-1", "5")) { calls++; it.toInt() })
    println("$calls calls")
}
`, kt`
fun check(tickets: List<String>, scan: (String) -> Int): String {
    val prices = tickets.asSequence().map { scan(it) }.takeWhile { it >= 0 }.toList()
    return "good: \${prices.size}, sum: \${prices.sum()}, stopped: \${prices.size < tickets.size}"
}

fun main() {
    var calls = 0
    println(check(listOf("10", "20", "-1", "5")) { calls++; it.toInt() })
    println("$calls calls")
}
`,
    [T('stopped in the middle', 'check(listOf("10", "20", "-1", "5")) { it.toInt() }', '"good: 2, sum: 30, stopped: true"'), T('three calls are enough', 'var n = 0; check(listOf("10", "20", "-1", "5")) { n++; it.toInt() }; n', '3'), T('all good', 'var n = 0; val r = check(listOf("1", "2")) { n++; it.toInt() }; listOf(r, n)', '["good: 2, sum: 3, stopped: false", 2]'), T('the first is broken', 'check(listOf("-1", "2")) { it.toInt() }', '"good: 0, sum: 0, stopped: true"'), T('the last is broken', 'check(listOf("2", "-1")) { it.toInt() }', '"good: 1, sum: 2, stopped: true"'), T('a free ticket is a good one', 'check(listOf("0", "5")) { it.toInt() }', '"good: 2, sum: 5, stopped: false"'), T('no tickets', 'check(emptyList()) { 1 }', '"good: 0, sum: 0, stopped: false"')],
    ['Count the calls: where does each one come from?', '`prices` isn\'t a list. It is a plan, and `count()` and `sum()` both run the whole plan.', '`toList()` runs it once and keeps the results.'],
    'A sequence is good for stopping early, and here it does. But whoever needs the results twice must keep them: `toList()` once, and then work with the list.'),
  C('c9-trip', ['debugging', 'state', 'edge cases'], 'Fix It: The Depot Ledger', 'Real bugs come in groups. Repair one, run the checks, take the next.',
    'The ledger books fuel for each bus. It has **four** bugs:\n\n- `fill(bus, litres)` books litres. 0 or less throws an `IllegalArgumentException`, and nothing is changed.\n- `total(bus)` is the sum for a bus, 0 for an unknown one.\n- `undo()` takes the last booking back and says if there was one. After `undo()` of the only booking, the bus is no longer in `buses()`.\n- `average(bus)` is the average for each booking with a dot, `0.0` without bookings.\n- `buses()` gives the names, a to z.\n\nFind them all.',
    kt`
class Ledger {
    private val bookings = mutableListOf<Pair<String, Int>>()
    private val sums = mutableMapOf<String, Int>()

    fun fill(bus: String, litres: Int) {
        bookings.add(bus to litres)
        require(litres > 0) { "litres must be more than 0" }
        sums[bus] = sums[bus] ?: 0 + litres
    }

    fun total(bus: String): Int = sums[bus] ?: 0

    fun undo(): Boolean {
        val (bus, litres) = bookings.removeLastOrNull() ?: return false
        sums[bus] = total(bus) - litres
        return true
    }

    fun average(bus: String): Double {
        val own = bookings.filter { it.first == bus }
        if (own.isEmpty()) return 0.0
        return (own.sumOf { it.second } / own.size).toDouble()
    }

    fun buses(): List<String> = sums.keys.sorted()
}

fun main() {
    val ledger = Ledger()
    ledger.fill("1C", 40)
    ledger.fill("1C", 25)
    println(ledger.total("1C"))
    println(ledger.average("1C"))
}
`, kt`
class Ledger {
    private val bookings = mutableListOf<Pair<String, Int>>()

    fun fill(bus: String, litres: Int) {
        require(litres > 0) { "litres must be more than 0" }
        bookings.add(bus to litres)
    }

    private fun of(bus: String) = bookings.filter { it.first == bus }.map { it.second }

    fun total(bus: String): Int = of(bus).sum()

    fun undo(): Boolean = bookings.removeLastOrNull() != null

    fun average(bus: String): Double {
        val own = of(bus)
        return if (own.isEmpty()) 0.0 else own.sum().toDouble() / own.size
    }

    fun buses(): List<String> = bookings.map { it.first }.distinct().sorted()
}

fun main() {
    val ledger = Ledger()
    ledger.fill("1C", 40)
    ledger.fill("1C", 25)
    println(ledger.total("1C"))
    println(ledger.average("1C"))
}
`,
    [T('two bookings', 'val l = Ledger(); l.fill("1C", 40); l.fill("1C", 25); l.total("1C")', '65'), T('the average has a dot', 'val l = Ledger(); l.fill("1C", 40); l.fill("1C", 25); l.average("1C")', '32.5'), T('a refused booking leaves nothing behind', 'val l = Ledger(); l.fill("a", 10); try { l.fill("a", 0) } catch (e: IllegalArgumentException) { }; try { l.fill("b", -5) } catch (e: IllegalArgumentException) { }; listOf(l.average("a"), l.buses(), l.undo(), l.undo())', '[10.0, ["a"], true, false]'), T('refused with an exception', 'try { Ledger().fill("a", 0); "booked" } catch (e: IllegalArgumentException) { "refused" }', '"refused"'), T('the names', 'val l = Ledger(); l.fill("b", 1); l.fill("a", 2); l.fill("b", 3); l.buses()', '["a", "b"]'), T('undo', 'val l = Ledger(); l.fill("a", 10); l.fill("b", 5); l.undo(); listOf(l.total("a"), l.total("b"), l.buses())', '[10, 0, ["a"]]'), T('undo only the last', 'val l = Ledger(); l.fill("a", 10); l.fill("a", 5); l.undo(); listOf(l.total("a"), l.average("a"), l.buses())', '[10, 10.0, ["a"]]'), T('an unknown bus', 'val l = Ledger(); listOf(l.total("x"), l.average("x"), l.undo())', '[0, 0.0, false]')],
    ['`sums[bus] ?: 0 + litres` is read as `sums[bus] ?: (0 + litres)`. The `+` is stronger.', 'Check first, change after that.', '`65 / 2` is 32, and `.toDouble()` comes too late.', 'The sums and the bookings say the same thing twice. What if there were only the bookings?'],
    'Three bugs were small, but the fourth came from the design: two places for one truth, and `undo` forgot one of them. If you only keep the bookings, this kind of bug can\'t exist.', { difficulty: 'hard' })
];
