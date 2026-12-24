# Kotlin: From the First Line to an App and a Server

Kotlin is the first choice for Android apps, and more and more servers are written in it. It takes the good parts of Java and leaves out many of the traps. Everything on this page is built by the **real** Kotlin compiler, inside of your browser. The first start downloads about 32 MB, after that a program needs two to four seconds.

## Chapter 1 — First Steps

> [!story]
> At five in the morning, the bus depot in Coimbatore smells of diesel and filter coffee. Devi has run it for eleven years: forty buses, sixty drivers, one big board with chalk. A new helper once wrote "bus 70, driver: ?" on it, and Devi pointed at the question mark. "Good. You said that you don't know. The dangerous ones are those who leave the place empty and say nothing." Kotlin is like Devi. It wants you to say when something can be missing, and then it helps you to never forget it.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Kotlin Is Good At | 1.1 |
| Your First Program | 1.2 |
| val, var and Types | 1.3 |
| Read, Check, Print | 1.4 |
| Numbers and Money | 1.5 |

### Lab 1.1 — What Kotlin Is Good At

| | Java | Kotlin |
|---|---|---|
| Typical use | big servers, old Android apps | Android apps, servers, code shared with iPhone apps |
| "Nothing" (`null`) | can hide everywhere | the type says where it can be |
| A class that only holds data | many lines, or a `record` | one line |
| Runs on | the Java machine (JVM) | the JVM, but also as a native program or in the browser |

The two live well together: Kotlin code calls Java code and the other way round. So a company can change its old project file by file.

On your own computer, take [IntelliJ IDEA](https://www.jetbrains.com/idea/) (the free edition is enough) or, for apps, [Android Studio](https://developer.android.com/studio). Both bring Kotlin with them. For the terminal there is the command line compiler:

```bash
kotlinc hello.kt -include-runtime -d hello.jar   # build
java -jar hello.jar                              # run
./gradlew run                                    # in a real project, Gradle does both
```

> [!tip]
> On this page, Kotlin is built for the browser (its name is Kotlin/Wasm). The language is the same. What is missing are the classes of Java, so the lessons say it when something works only on your computer.

### Lab 1.2 — Your First Program

```kotlin
// Text after // is only for people
fun main() {
    println("Vanakkam, depot!")
    print("no line ")
    println("end")
    println(40 + 2)
}
```

`fun` makes a function, and the program starts with the one called `main`. The braces hold what belongs to it. No semicolons.

Short examples on this page leave `main` out, to save space. We write it for you around the lines. In a file of your own, it must be there.

Now a mistake:

```kotlin
// fails on purpose
fun main() {
    println("Buses: " + 40)
    printn("ready")
}
```

> [!mistake]
> **Reading only "error".** The compiler gives the file, the line, the column, and a small arrow under the place. `Unresolved reference 'printn'` means: I don't know this name. Nine of ten times it is a typo. Note that *nothing* was printed, not even the first line: a program with an error is not even built.

That is a big difference to Python and JavaScript. Kotlin checks everything **before** it starts. It feels strict at first. Later you will love it, because a whole class of bugs never reaches the people who use your program.

### Lab 1.3 — val, var and Types

```kotlin
val depot = "Coimbatore North"
var buses = 40
buses = buses + 1
buses += 2
println("$depot has $buses buses and ${buses * 4} tyres on the front")
```

| Word | Means | Take it |
|---|---|---|
| `val` | gets its value once | nearly always |
| `var` | can get a new value | only when it really changes |

`$name` puts a value into a text. For more than a name, use `${ … }`.

You didn't write a type, but there is one. The compiler finds it out from the value, and it never changes:

```kotlin
// fails on purpose
var buses = 40
buses = "forty"
println(buses)
```

You can write the type yourself, and for function parameters you must:

```kotlin
val line: String = "1C"
val seats: Int = 52
val km: Double = 12.5
val late: Boolean = false
val row: Char = 'B'
println("$line $seats $km $late $row")
```

The most important question about `val`: what exactly is locked?

```kotlin
val drivers = mutableListOf("Anbu", "Selvi")
drivers.add("Kumar")
println(drivers)
```

`val` locks the **name**: `drivers` will always mean this list. What is in the list may still change. If the list itself shouldn't change, use `listOf` in place of `mutableListOf`. It has no `add` at all.

**→ Challenge: Locked, but Not Frozen**

### Lab 1.4 — Read, Check, Print

`readln()` gives the next line of the input as a text. `readlnOrNull()` gives `null` when there is no more line.

```kotlin
// input:   Gandhipuram ; 14 
val line = readln()
val (stop, people) = line.split(";").map { it.trim() }
println(stop.uppercase())
println(people.toInt() * 2)
```

`split` cuts a text into a list, `trim` takes away the spaces at both ends. The brackets in `val (stop, people)` give a name to each part.

From text to number there are two ways:

```kotlin
println("14".toInt() + 1)
println("14".toIntOrNull())
println("fourteen".toIntOrNull())
println("12.5".toDoubleOrNull())
```

```kotlin
// fails on purpose
println("fourteen".toInt())
```

`toInt()` crashes when the text is no number. `toIntOrNull()` gives `null`, and you decide what happens. For everything that people type, take the second one:

```kotlin
// input: many
val people = readln().trim().toIntOrNull()
if (people == null) {
    println("Please type a number.")
} else {
    println("Free seats: ${52 - people}")
}
```

Look at the last line but one: after the question `people == null`, Kotlin knows that `people` is a real number in the `else` part, and lets you calculate with it. We'll come back to this in Chapter 3.

For columns, fill up the texts:

```kotlin
println("[" + "1C".padEnd(6) + "][" + "52".padStart(5) + "]")
println("7".padStart(3, '0'))
println("%-8s|%7.2f|%03d".format("70A", 12.5, 7))
println("=".repeat(20))
```

| Sign in `format` | Meaning |
|---|---|
| `%s` | a text, `%-8s` filled up to 8 places |
| `%d` | a whole number, `%03d` with zeros in front |
| `%.2f` | a number with 2 digits after the dot |
| `%%` | the percent sign itself |

**→ Challenge: Print a Ticket**

### Lab 1.5 — Numbers and Money

```kotlin
println(7 / 2)
println(7 % 2)
println(7 / 2.0)
println(-7 / 2)
println(-7 % 2)
println((-7).mod(2))
```

An `Int` divided by an `Int` stays an `Int`, and what comes after the dot is cut off. The rest `%` can be negative. If you want one that never is, for example for the days of a week, take `mod`.

An `Int` has an end, and behind it stands no error but a wrong number:

```kotlin
println(Int.MAX_VALUE)
val paise = 2_000_000_000
println(paise + paise)
println(paise.toLong() + paise)
println((paise + paise).toLong())
```

> [!mistake]
> **`toLong()` too late.** In the last line, the sum is calculated as `Int` first, and is already broken when it becomes a `Long`. Make the first number a `Long`, then everything after it is one too.

And the famous surprise with decimal numbers:

```kotlin
println(0.1 + 0.2)
println(0.1 + 0.2 == 0.3)
val paise = 10 + 20
println("Rs ${paise / 100}.${(paise % 100).toString().padStart(2, '0')}")
```

A `Double` counts in halves, quarters, eighths, so it can't store 0.1 exactly. For distances that is fine. **Money is counted in paise**, with whole numbers, and only at the end you put the dot into the text.

**→ Challenge: Money in the Smallest Coin**

> [!try]
> Print the biggest `Long`, and add 1 to it. Then find out with `println(1_000_000 * 1_000_000)` whether the compiler warns you.

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> At the gate, everything goes by rules. Under 30 minutes, small fee. Bus full, next bus. Devi's helper wanted to write the rules on forty sheets, one for each bus. Devi laughed. "One sheet. And at the end of it, a line for *everything else*. The bus that is on no sheet always comes on a Monday."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if and when Give a Value | 2.1 |
| Loops and Ranges | 2.2 |
| Lists | 2.3 |
| Sets and Maps | 2.4 |
| Filter, Map, Group | 2.5 |

### Lab 2.1 — if and when Give a Value

In Kotlin, `if` is not only a fork in the road. It gives a value, like a small calculation:

```kotlin
val people = 48
val seats = 52
val text = if (people < seats) "${seats - people} free" else "full"
println(text)
```

For more than two cases there is `when`. The first branch that fits wins:

```kotlin
fun fee(minutes: Int): Int = when {
    minutes <= 0 -> 0
    minutes <= 30 -> 10
    minutes <= 120 -> 25
    else -> 60
}

for (m in listOf(0, 30, 31, 500)) println("$m min: ${fee(m)}")
```

With a value in brackets, `when` compares with it:

```kotlin
fun kind(line: String) = when (line) {
    "1C", "1D" -> "city"
    "OOTY" -> "mountain"
    in listOf("70", "70A") -> "airport"
    else -> "unknown line $line"
}

println(kind("1D"))
println(kind("70A"))
println(kind("9"))
```

Short functions look like this: `fun name(…) = value`. No braces, no `return`.

> [!mistake]
> **The order of the branches.** Put `minutes <= 120` above `minutes <= 30`, and nobody ever pays 10. Go from narrow to wide, and test the numbers right **at** each border: 30 and 31, 120 and 121.

**→ Challenge: The Parking Fee**

### Lab 2.2 — Loops and Ranges

```kotlin
for (i in 1..4) print("$i ")
println()
for (i in 0..<4) print("$i ")
println()
for (i in 10 downTo 1 step 3) print("$i ")
println()
repeat(3) { print("honk ") }
println()
```

| Range | Numbers |
|---|---|
| `1..4` | 1 2 3 4, the end is in it |
| `0..<4` | 0 1 2 3, the end is not in it |
| `0 until 4` | the same, the older way to write it |
| `4 downTo 1` | 4 3 2 1 |

For everything that has places starting at 0, `..<` is right, because the last place is one smaller than the size.

`while` repeats as long as something is true. `break` ends a loop, `continue` goes to the next round:

```kotlin
var fuel = 20
var trips = 0
while (fuel >= 6) {
    fuel -= 6
    trips++
}
println("$trips trips, $fuel litres left")

for (n in 1..10) {
    if (n % 2 == 1) continue
    if (n > 6) break
    println(n)
}
```

**→ Challenge: How Often Does It Run?**

### Lab 2.3 — Lists

```kotlin
val stops = listOf("Depot", "Market", "Temple", "Station")
println(stops[0])
println(stops.last())
println(stops.size)
println("Market" in stops)
println(stops.subList(1, 3))
for ((i, stop) in stops.withIndex()) println("${i + 1}. $stop")
```

`stops` is a `List`: you can read it, but not change it. A `MutableList` can do both:

```kotlin
val line = mutableListOf("Anbu", "Selvi")
line.add("Kumar")
line += "Devi"
line.add(0, "Mala")
line.remove("Selvi")
println(line)
println(line + "Ravi")
println(line)
```

`line + "Ravi"` makes a **new** list, the old one stays as it is.

```kotlin
// fails on purpose
val stops = listOf("Depot", "Market")
println(stops.getOrNull(2))
println(stops[2])
```

Now the trap that costs beginners most time:

```kotlin
val group = mutableListOf("Anbu")
val copyOrNot = group
val realCopy = group.toList()
group.add("Selvi")
println(copyOrNot)
println(realCopy)
```

> [!mistake]
> **Two names, one list.** `val b = a` copies no list. It only gives the same list a second name. If you put one `MutableList` into another list and then `clear()` it, it is empty there too. Make a new list for each group, or put in `toList()`.

**→ Challenge: Fix It: Everybody Sits in the Last Bus**

### Lab 2.4 — Sets and Maps

A set knows each thing only once. A map finds a value with a key:

```kotlin
val seen = mutableSetOf("1C", "70")
println(seen.add("1C"))
println(seen.add("12"))
println(seen)

val seats = mapOf("1C" to 52, "70" to 38)
println(seats["1C"])
println(seats["99"])
println(seats["99"] ?: 0)
println(seats.getOrElse("99") { -1 })
```

`seats["99"]` gives `null`, because there is no such key. `?: 0` means: if it is `null`, take 0.

Counting is the work that maps do most:

```kotlin
val passed = listOf("1C", "70", "1C", "12", "1C", "70")
val counts = mutableMapOf<String, Int>()
for (line in passed) counts[line] = (counts[line] ?: 0) + 1
for ((line, n) in counts) println("$line: $n")
```

| Question | Take |
|---|---|
| In which order did they come? | `List` |
| Is it in there? | `Set` |
| What belongs to this name? | `Map` |

`mapOf` and `mutableMapOf` keep the order in which you put things in. Don't look through a whole list again and again for a name. If you do that in a loop, a map makes it a thousand times faster.

### Lab 2.5 — Filter, Map, Group

Many loops do one of only a few things. For those there are ready-made functions, and you give them the little piece that is different, in braces. `it` is the element:

```kotlin
val people = listOf(12, 48, 3, 52, 30)
println(people.filter { it >= 30 })
println(people.map { it * 2 })
println(people.sum())
println(people.count { it < 10 })
println(people.any { it == 52 })
println(people.sortedDescending())
println(people.maxOrNull())
```

You can put them in a row. Read it from top to bottom, like a work plan:

```kotlin
data class Trip(val line: String, val people: Int)

val trips = listOf(Trip("1C", 40), Trip("70", 12), Trip("1C", 35), Trip("12", 47))
val text = trips
    .groupBy { it.line }
    .mapValues { (_, own) -> own.sumOf { it.people } }
    .entries
    .sortedByDescending { it.value }
    .joinToString(", ") { (line, sum) -> "$line: $sum" }
println(text)
```

`groupBy` makes a map: for each line the list of its trips. `_` stands for a value that you don't need.

Sorting by two things: first the bigger number, and when it is equal, the name.

```kotlin
val counts = mapOf("Temple" to 5, "Market" to 9, "Depot" to 5)
val ranking = counts.entries.sortedWith(compareByDescending<Map.Entry<String, Int>> { it.value }.thenBy { it.key })
for ((stop, n) in ranking) println("$stop $n")
```

> [!tip]
> A chain with six steps is hard to debug. Put `.onEach { println(it) }` between two steps, and you see what goes through there.

All lines of the input, until there are none left:

```kotlin
// input: 12
// input: x
// input: 30
val numbers = generateSequence(::readlnOrNull).mapNotNull { it.trim().toIntOrNull() }.toList()
println(numbers)
```

`mapNotNull` changes each one and leaves out every `null`.

**→ Challenge: Which Stop Is Busy?**

> [!try]
> Write the counting loop of Lab 2.4 in one line. There is a function `groupingBy { … }.eachCount()`. Would you use it, or is the loop clearer to you? Both are fine.

## Chapter 3 — Functions and Null

> [!story]
> Bus 12 stands in the yard with its engine running, and nobody sits in it. "Who drives the 12?" The board says nothing. Three people ran around for twenty minutes, until it turned out that the driver was ill since yesterday. Since then, Devi hangs a red card on every bus without a driver. "An empty seat is no problem. An empty seat that nobody sees, that's one."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Functions With Good Manners | 3.1 |
| The Question Mark in the Type | 3.2 |
| Four Tools Against null | 3.3 |
| Functions as Values | 3.4 |
| let, also, apply and Friends | 3.5 |

### Lab 3.1 — Functions With Good Manners

```kotlin
fun ticket(stop: String, price: Int = 20, child: Boolean = false): String {
    val pays = if (child) price / 2 else price
    return "$stop: Rs $pays"
}

println(ticket("Market"))
println(ticket("Ooty", 120))
println(ticket("Ooty", child = true, price = 120))
```

A parameter can have a value that is used when the call says nothing. And a call can name its parameters. `ticket("Ooty", 120, true)` makes everybody ask what `true` means, `child = true` doesn't.

You can add a function to a type that isn't yours. It is called an **extension function**, and `this` is the value in front of the dot:

```kotlin
fun Int.asRupees(): String = "Rs ${this / 100}.${(this % 100).toString().padStart(2, '0')}"
fun String.initials() = split(" ").filter { it.isNotEmpty() }.joinToString("") { it.take(1).uppercase() }

println(12005.asRupees())
println("coimbatore north  depot".initials())
```

A function that says no to bad values says it **at once**, not three functions later:

```kotlin
// fails on purpose
fun perSeat(rupees: Int, seats: Int): Int {
    require(seats > 0) { "seats must be more than 0, got $seats" }
    return rupees / seats
}

println(perSeat(5200, 52))
println(perSeat(5200, 0))
```

| Function | Throws | Take it for |
|---|---|---|
| `require(…) { text }` | `IllegalArgumentException` | the caller gave a wrong value |
| `check(…) { text }` | `IllegalStateException` | the object isn't ready for this now |
| `error(text)` | `IllegalStateException` | we should never come here |

### Lab 3.2 — The Question Mark in the Type

`String` is always a text. `String?` is a text **or nothing**. These are two different types:

```kotlin
// fails on purpose
val driver: String? = null
println(driver.length)
```

The compiler doesn't let you ask nothing for its length. In Java and JavaScript, this line would build fine, and crash on a Monday. So Kotlin forces you to think about the empty seat, and once you did, it is satisfied:

```kotlin
fun greet(driver: String?): String {
    if (driver == null) return "no driver yet"
    return "good morning, ${driver.uppercase()}"
}

println(greet("Selvi"))
println(greet(null))
```

After the `if`, `driver` is a plain `String`. This is called a **smart cast**. The compiler follows your questions.

It also works for types, with `is`:

```kotlin
fun size(x: Any?): Int = when (x) {
    null -> 0
    is String -> x.length
    is List<*> -> x.size
    is Int -> x
    else -> -1
}

println(listOf(size("bus"), size(listOf(1, 2)), size(7), size(null), size(2.5)))
```

> [!mistake]
> **Putting `?` everywhere to make the compiler quiet.** Then every line needs a question again. Decide at the border: where data comes in, check for `null` once. Behind it, use types without `?`.

### Lab 3.3 — Four Tools Against null

```kotlin
class Driver(val name: String, val phone: String?)
class Bus(val line: String, val driver: Driver?)

val a = Bus("1C", Driver("Selvi", "98400"))
val b = Bus("70", Driver("Anbu", null))
val c = Bus("12", null)
for (bus in listOf(a, b, c)) {
    println("${bus.line}: ${bus.driver?.phone?.length} ${bus.driver?.phone ?: "call the depot"}")
}
```

| Tool | Reads as | Example |
|---|---|---|
| `?.` | if it is there, go on, otherwise `null` | `bus.driver?.phone` |
| `?:` | otherwise | `phone ?: "no phone"` |
| `?.let { … }` | if it is there, do this with it | `phone?.let { call(it) }` |
| `!!` | I promise it is there. Crash if not | `phone!!` |

`?:` looks like a face with curly hair if you turn your head, so everybody calls it the **Elvis operator**. Behind it, there may also be a `return` or `throw`:

```kotlin
fun firstNumber(text: String): String {
    val word = text.split(" ").firstOrNull { it.toIntOrNull() != null } ?: return "no number"
    return "number $word"
}

println(firstNumber("bus 70 at gate 4"))
println(firstNumber("no bus"))
```

> [!mistake]
> **`!!` as a habit.** It switches off exactly the help for which you took Kotlin. When you type it, ask: what if I'm wrong? Mostly `?:` with a good message is the better answer.

A small trap: a phone number of `""` or `"  "` is not `null`, but it is just as useless. Data from people needs both questions: `phone?.trim()?.ifEmpty { null }`, or `isNullOrBlank()`.

**→ Challenge: What Comes Out of the Chain?**

**→ Challenge: Whom Do We Call?**

### Lab 3.4 — Functions as Values

You gave little functions in braces to `filter` and `map`. You can write functions that take some, too:

```kotlin
fun forEachBus(lines: List<String>, work: (String) -> Unit) {
    for (line in lines) work(line)
}
fun change(numbers: List<Int>, how: (Int) -> Int) = numbers.map(how)

forEachBus(listOf("1C", "70")) { println("wash $it") }
val double: (Int) -> Int = { it * 2 }
println(change(listOf(1, 2, 3), double))
println(change(listOf(1, 2, 3)) { n -> n * n })
```

`(Int) -> Int` is a type: a function that takes an `Int` and gives one. If the last parameter is a function, its braces stand **behind** the round brackets. So your own functions look like part of the language:

```kotlin
fun <T> timesUntilGood(limit: Int, good: (T) -> Boolean, make: (Int) -> T): T? {
    for (n in 1..limit) {
        val made = make(n)
        if (good(made)) return made
    }
    return null
}

println(timesUntilGood(10, { it > 30 }) { n -> n * n })
println(timesUntilGood(3, { it > 30 }) { n -> n * n })
```

`<T>` means: this works with any type, and it is the same one in all these places.

> [!mistake]
> **`return` inside of braces.** In `list.forEach { if (it == 3) return }`, the `return` leaves the whole outer function. With `return@forEach`, only this round ends.

**→ Challenge: Try Again, but Not Always**

### Lab 3.5 — let, also, apply and Friends

Five small functions do something **with** a value. You'll meet them in every Android project:

```kotlin
class Sign(var text: String = "", var size: Int = 10)

val sign = Sign().apply {
    text = "PLATFORM 3"
    size = 40
}
println("${sign.text} ${sign.size}")

val stops = mutableListOf("Depot").also { println("before: $it") }
stops += "Market"
println(stops.let { it.size * 100 })
println(with(sign) { text.lowercase() + size })
println("70A".run { length + 1 })
```

| Function | Inside, the value is | Gives back | Typical |
|---|---|---|---|
| `let` | `it` | your result | with `?.` for "only if it is there" |
| `also` | `it` | the value itself | a print or a note on the way |
| `apply` | `this` | the value itself | set up a new object |
| `run`, `with` | `this` | your result | several things with one object |

Don't learn the table by heart. `?.let`, `also` and `apply` are enough for a long time. And don't put one into the other: with three `it` in three braces, nobody knows who is who.

One popular line has a hidden trap:

```kotlin
fun show(name: String?) {
    name?.let { println("hello $it"); null } ?: println("nobody here")
}

show("Mala")
show(null)
```

For Mala, **both** lines are printed. `?:` doesn't ask whether `name` was `null`. It asks whether the thing on its left gave `null`, and here the braces did. If you mean `if` and `else`, write `if` and `else`.

**→ Challenge: The Else That Runs Too Often**

## Chapter 4 — Classes That Hold Together

> [!story]
> On Devi's board, a bus is never "a bit late". It is on time, or late with a number of minutes, or cancelled with a reason. Those are the three kinds of cards in the box, there is no fourth. "If I let everybody write what they like," says Devi, "I'd have to read forty novels each morning."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Class With Rules | 4.1 |
| data class and copy | 4.2 |
| Sealed: Only These Kinds | 4.3 |
| Interfaces, object, enum | 4.4 |
| Generics | 4.5 |

### Lab 4.1 — A Class With Rules

```kotlin
class Bus(val line: String, val seats: Int) {
    init {
        require(seats > 0) { "seats must be 1 or more" }
    }

    var people = 0
        private set
    val free: Int get() = seats - people

    fun getOn(n: Int) {
        require(n > 0) { "at least one" }
        check(n <= free) { "only $free free" }
        people += n
    }
}

val bus = Bus("1C", 52)
bus.getOn(50)
println("${bus.line}: ${bus.people} in, ${bus.free} free")
```

| Part | Does |
|---|---|
| `(val line: String, …)` | the values of a new object, and its properties at once |
| `init { … }` | runs when the object is made |
| `private set` | everybody may read it, only the class may change it |
| `val free get() = …` | is calculated each time, so it can never be out of date |

There is no `new`. And because the check stands in the class, no other line in the whole program can make a bus with minus three seats.

```kotlin
// fails on purpose
class Bus(val seats: Int) {
    private val inside = mutableListOf<String>()
    fun getOn(name: String) { inside.add(name) }
}

val bus = Bus(2)
bus.inside.add("ghost")
```

> [!mistake]
> **Giving the inner list away.** `val people: List<String> get() = inside` looks safe, but it is still the same list. Whoever holds it sees every later change. Give a copy: `inside.toList()`.

**→ Challenge: A Bus That Can't Be Overloaded**

### Lab 4.2 — data class and copy

```kotlin
class Plain(val line: String, val time: Int)
data class Trip(val line: String, val time: Int, val free: Int = 40)

println(Plain("1C", 480) == Plain("1C", 480))
println(Trip("1C", 480) == Trip("1C", 480))
val trip = Trip("1C", 480)
println(trip)
val later = trip.copy(time = 495)
println(later)
println(trip)
val (line, time) = later
println("$line at ${time / 60}:${time % 60}")
```

The word `data` gives you four things: a readable text, comparing by content, `copy`, and taking apart with brackets. Also a `Set` or the keys of a `Map` work the right way then.

Use only `val` in a data class, and make a changed copy instead of changing the object. Then a trip that somebody else holds never changes behind their back. This is the base of all of Chapter 10.

```kotlin
data class Trip(val line: String, val free: Int)

val trips = listOf(Trip("1C", 10), Trip("70", 4))
val booked = trips.map { if (it.line == "70") it.copy(free = it.free - 2) else it }
println(booked)
println(trips)
```

> [!tip]
> `==` compares the content, `===` asks whether it is the very same object. You need `===` nearly never.

**→ Challenge: Which Bus Next?**

**→ Challenge: Two of the Same?**

### Lab 4.3 — Sealed: Only These Kinds

A `sealed interface` says: all kinds are in this file, nobody can add one from outside.

```kotlin
sealed interface Status
data object OnTime : Status
data class Late(val minutes: Int) : Status
data class Cancelled(val reason: String) : Status

fun board(line: String, s: Status): String = when (s) {
    OnTime -> "$line on time"
    is Late -> "$line ${s.minutes} min late"
    is Cancelled -> "$line cancelled (${s.reason})"
}

fun main() {
    println(board("1C", OnTime))
    println(board("70", Late(12)))
    println(board("12", Cancelled("no driver")))
}
```

Two things are great here. Each kind has just the data that belongs to it: a bus on time has no minutes, so nobody can write nonsense. And the `when` has no `else`. Now add a kind and forget it:

```kotlin
// fails on purpose
sealed interface Status
data object OnTime : Status
data class Late(val minutes: Int) : Status
data class Moved(val platform: Int) : Status

fun board(s: Status): String = when (s) {
    OnTime -> "on time"
    is Late -> "${s.minutes} min late"
}

fun main() = println(board(Moved(3)))
```

The compiler shows you each place that must learn about the new kind. In a program with a hundred files, this is worth a lot. If you had written `else -> "on time"`, the moved bus would silently be on time.

> [!mistake]
> **Two fields where only one can be right.** `class Result(val value: String?, val error: String?)` allows both and neither. With `Good(value)` and `Bad(error)` under a sealed interface, wrong states can't be written.

**→ Challenge: The Board at the Gate**

### Lab 4.4 — Interfaces, object, enum

An interface says what something can do, not how:

```kotlin
interface Horn {
    fun sound(): String
    fun twice() = sound() + " " + sound()
}
class CityBus : Horn { override fun sound() = "peep" }
class NightBus : Horn { override fun sound() = "mmh" }

fun main() {
    for (h in listOf(CityBus(), NightBus())) println(h.twice())
    val truck = object : Horn { override fun sound() = "HOOONK" }
    println(truck.sound())
}
```

`object : Horn { … }` makes one object without giving its class a name. You'll use it for fakes in tests.

`object` alone is a thing that exists once. `enum class` is a fixed list of values:

```kotlin
object Depot {
    const val NAME = "Coimbatore North"
    var opened = 0
}
enum class Day(val trips: Int) {
    MONDAY(40), SUNDAY(18);
    fun isQuiet() = trips < 20
}

fun main() {
    Depot.opened++
    println("${Depot.NAME} ${Depot.opened}")
    for (d in Day.entries) println("$d ${d.trips} ${d.isQuiet()}")
    println(Day.valueOf("SUNDAY").ordinal)
}
```

| Take | When |
|---|---|
| `enum class` | the kinds have all the same data, like days or colours |
| `sealed interface` | each kind has data of its own |
| `companion object` | something belongs to the class and not to one object, such as `Bus.parse(text)` |

Classes are closed in Kotlin: only an `open class` can have children. Take interfaces, and put smaller objects **into** bigger ones. Long family trees of classes are hard to change.

### Lab 4.5 — Generics

A box should work with every type, and still know what is in it:

```kotlin
class Box<T>(private val limit: Int) {
    private val all = mutableListOf<T>()
    fun put(x: T): Boolean = all.size < limit && all.add(x)
    fun newest(): T? = all.lastOrNull()
}

val lines = Box<String>(2)
println(listOf(lines.put("1C"), lines.put("70"), lines.put("12")))
println(lines.newest()?.length)
```

`T` can be limited: here only types that can be compared are allowed.

```kotlin
fun <T : Comparable<T>> biggest(all: List<T>): T? {
    var best: T? = null
    for (x in all) if (best == null || x > best) best = x
    return best
}

println(biggest(listOf(3, 9, 4)))
println(biggest(listOf("bus", "ant")))
println(biggest(emptyList<Int>()))
```

**→ Challenge: The Last Five of Anything**

> [!try]
> Take the class `Bus` of Lab 4.1 and make it a data class with only `val`. How does `getOn` look then? Which of the two versions is easier to test?

## Chapter 5 — Data Structures and Algorithms

> [!story]
> Forty buses come home in the evening, and there are three repair bays. Who goes first? The helper walked along the whole row for every single decision, forty times forty steps. Devi took a sheet, wrote down when each bay is free again, and only ever looked at the smallest number. "You are not slow," said Devi. "Your way of looking is."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How Much Work Is It? | 5.1 |
| Remember What You Saw | 5.2 |
| Two Pointers and a Window | 5.3 |
| Binary Search | 5.4 |
| Sort First, Then Sweep | 5.5 |
| Stack, Queue, Heap | 5.6 |
| Graphs | 5.7 |
| Dynamic Programming | 5.8 |

### Lab 5.1 — How Much Work Is It?

We don't count seconds, we count steps, and ask: what happens when there is ten times as much?

```kotlin
fun pairSteps(n: Int): Long { var steps = 0L; for (i in 0..<n) for (j in 0..<i) steps++; return steps }
fun halfSteps(n: Int): Int { var steps = 0; var rest = n; while (rest > 1) { rest /= 2; steps++ }; return steps }

for (n in listOf(10, 100, 1000)) println("$n: one loop $n, pairs ${pairSteps(n)}, halving ${halfSteps(n)}")
```

| Name | Ten times more data means | Typical |
|---|---|---|
| O(1) | the same work | `map[key]`, `list[5]` |
| O(log n) | a few steps more | binary search |
| O(n) | 10 times | one loop |
| O(n log n) | a bit more than 10 times | sorting |
| O(n²) | **100** times | a loop in a loop |

Some short lines are hidden loops. `x in list`, `list.indexOf(x)`, `list.removeAt(0)` and `list + x` go through the whole list. In a loop, they make O(n²) out of O(n).

### Lab 5.2 — Remember What You Saw

Is there a pair with a certain sum? Don't try all pairs. Walk once and remember:

```kotlin
fun hasPair(numbers: List<Int>, target: Int): Boolean {
    val seen = HashSet<Int>()
    for (n in numbers) {
        if (target - n in seen) return true
        seen.add(n)
    }
    return false
}

println(hasPair(listOf(8, 3, 11, 5), 16))
println(hasPair(listOf(8, 3), 16))
```

Look first, then add. Otherwise the 8 finds itself, and 8 + 8 = 16 is a pair of one bag.

The same idea finds doubles, first places, and "what did I calculate already".

**→ Challenge: Two Bags for the Scale**

### Lab 5.3 — Two Pointers and a Window

In a sorted list, two fingers from both ends are enough:

```kotlin
fun closest(sorted: List<Int>, target: Int): Pair<Int, Int> {
    var left = 0
    var right = sorted.lastIndex
    var best = sorted[left] to sorted[right]
    while (left < right) {
        val sum = sorted[left] + sorted[right]
        if (kotlin.math.abs(sum - target) < kotlin.math.abs(best.first + best.second - target)) best = sorted[left] to sorted[right]
        if (sum < target) left++ else right--
    }
    return best
}

println(closest(listOf(2, 5, 9, 14, 20), 24))
```

A **window** slides over the list. What comes in is added, what goes out is taken away. You never add up the whole window again:

```kotlin
val people = listOf(4, 9, 2, 7, 8, 1)
var sum = people.take(3).sum()
print(sum)
for (end in 3..<people.size) {
    sum += people[end] - people[end - 3]
    print(" $sum")
}
println()
```

**→ Challenge: The Best Hours**

### Lab 5.4 — Binary Search

In a sorted list, look in the middle and throw one half away. A million elements need 20 looks.

The safe way: decide which places are still possible, and keep this sentence true in each round. Here: *the answer is between `low` and `high`, `high` can be the answer too*.

```kotlin
fun firstBig(sorted: List<Int>, limit: Int): Int {
    var low = 0
    var high = sorted.size
    while (low < high) {
        val middle = (low + high) / 2
        println("  $low to $high, looking at $middle")
        if (sorted[middle] < limit) low = middle + 1 else high = middle
    }
    return low
}

println(firstBig(listOf(3, 6, 6, 9, 12, 15), 7))
```

> [!mistake]
> **`low = middle`.** With two places left, the middle is the first one, `low` doesn't move, and the loop never ends. One of the two sides must always jump over the middle.

It works not only in lists. "What is the smallest number of buses that is enough?" is the same search, if enough stays enough when you add one more.

**→ Challenge: Fix It: The Search That Never Ends**

### Lab 5.5 — Sort First, Then Sweep

Many problems with times get easy when they are in order:

```kotlin
fun merge(times: List<Pair<Int, Int>>): List<Pair<Int, Int>> {
    val done = mutableListOf<Pair<Int, Int>>()
    for ((start, end) in times.sortedBy { it.first }) {
        val last = done.lastOrNull()
        if (last != null && start <= last.second) done[done.lastIndex] = last.first to maxOf(last.second, end)
        else done += start to end
    }
    return done
}

println(merge(listOf(9 to 11, 14 to 15, 10 to 12, 8 to 10)))
println(merge(listOf(8 to 18, 9 to 10)))
```

The second line shows why there is a `maxOf`: a short time can lie completely inside of a long one.

**→ Challenge: When Is the Repair Bay Free?**

### Lab 5.6 — Stack, Queue, Heap

`ArrayDeque` is a row that is quick at both ends. So it is a stack (last in, first out) and a queue (first in, first out):

```kotlin
val row = ArrayDeque(listOf("1C", "70"))
row.addLast("12")
println(row.removeFirst())
println(row.removeLast())
println(row)

fun balanced(text: String): Boolean {
    val pairs = mapOf(')' to '(', ']' to '[', '}' to '{')
    val open = ArrayDeque<Char>()
    for (c in text) {
        if (c in pairs.values) open.addLast(c)
        else if (c in pairs && open.removeLastOrNull() != pairs[c]) return false
    }
    return open.isEmpty()
}
println(listOf("(a[1])", "(a[1)]", "((").map(::balanced))
```

A **heap** always gives you the smallest one, without sorting everything:

```kotlin
import java.util.PriorityQueue

val jobs = PriorityQueue<Pair<Int, String>>(compareBy { it.first })
jobs.add(3 to "wash 70")
jobs.add(1 to "brakes of 12")
jobs.add(2 to "lamp of 1C")
while (jobs.isNotEmpty()) println(jobs.poll())
```

Take it when things keep coming in, and you always need the most urgent one. `poll` gives `null` when it is empty.

**→ Challenge: Which Bay Is Free First?**

### Lab 5.7 — Graphs

Places and the ways between them are a graph. Search in circles from the start (this is called **breadth-first search**), and the first time you reach a place, you came there with the fewest steps:

```kotlin
val next = mapOf("Depot" to listOf("Market", "Temple"), "Market" to listOf("Station"), "Temple" to listOf("Station", "Lake"), "Station" to listOf("Ooty"))

fun steps(from: String): Map<String, Int> {
    val distance = linkedMapOf(from to 0)
    val queue = ArrayDeque(listOf(from))
    while (queue.isNotEmpty()) {
        val stop = queue.removeFirst()
        for (n in next[stop].orEmpty()) {
            if (n in distance) continue
            distance[n] = distance.getValue(stop) + 1
            queue.addLast(n)
        }
    }
    return distance
}

println(steps("Depot"))
```

> [!mistake]
> **Marking a place only when you take it out of the queue.** By then it can be in the queue many times. Mark it when you put it in. And without any mark, a circle in the map means a loop without an end.

If the ways have different lengths, take a heap in place of the queue and always go on from the nearest place. That is Dijkstra's algorithm.

**→ Challenge: The Fewest Changes**

### Lab 5.8 — Dynamic Programming

Some questions fall apart into smaller ones of the same kind. In how many ways can you climb a stair of n steps, one or two at a time? The last move came from n-1 or from n-2:

```kotlin
var calls = 0
fun slow(n: Int): Long { calls++; return if (n <= 1) 1 else slow(n - 1) + slow(n - 2) }

fun quick(n: Int): Long {
    val ways = LongArray(n + 1) { 1 }
    for (i in 2..n) ways[i] = ways[i - 1] + ways[i - 2]
    return ways[n]
}

println("${slow(25)} with $calls calls")
println(quick(25))
println(quick(80))
```

The first one asks the same things again and again. The second one fills a table from small to big. Three questions lead you there:

1. What does one place of the table mean? Say it in a sentence.
2. Which smaller places does it need?
3. What do you know from the start?

> [!mistake]
> **Always taking the biggest note.** With the notes 1, 3 and 4, the sum 6 is 4+1+1 for the greedy one, but 3+3 is better. Greedy is right for some sets of notes only. A table is always right.

**→ Challenge: Change With the Fewest Notes**

> [!try]
> Change `steps` in Lab 5.7 so that it also remembers where you came from, and print the way to Ooty. Do it on paper first.

## Chapter 6 — Errors and Tests

> [!story]
> One Friday, a mechanic taped over the red lamp for the brakes, because it "blinked all the time". Devi took the tape off, put it into an envelope, and pinned it to the board. It still hangs there. "The lamp wasn't the problem," says Devi to every new helper. "The lamp was the only one who told the truth."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Exceptions | 6.1 |
| Catch Only What You Know | 6.2 |
| Errors That Are Expected | 6.3 |
| Your First Tests | 6.4 |
| Code That Can Be Tested | 6.5 |

### Lab 6.1 — Exceptions

```kotlin
fun seats(text: String): Int {
    val n = text.toIntOrNull() ?: throw IllegalArgumentException("not a number: $text")
    require(n in 1..80) { "$n seats? No bus has that" }
    return n
}

for (text in listOf("52", "many", "900")) {
    try {
        println("ok ${seats(text)}")
    } catch (e: IllegalArgumentException) {
        println("sorry: ${e.message}")
    } finally {
        println("-- checked $text")
    }
}
```

`throw` stops the function, and the ones that called it, up to the first fitting `catch`. `finally` runs in every case. `try` also gives a value:

```kotlin
val n = try { "many".toInt() } catch (e: NumberFormatException) { 0 }
println(n)
```

With files and connections, don't close by hand. `use` closes them at the end, also after an error:

```kotlin
class Door(val name: String) : AutoCloseable {
    fun go() = println("through $name")
    override fun close() = println("$name closed")
}

fun main() {
    Door("the gate").use { it.go() }
}
```

### Lab 6.2 — Catch Only What You Know

```kotlin
val prices = mapOf("Ooty" to "120", "Salem" to "9O")

fun price(stop: String): Int = try {
    prices.getValue(stop).toInt()
} catch (e: Exception) {
    0
}

println(price("Ooty"))
println(price("Salem"))
println(price("Erode"))
```

Everybody travels to Salem for free now. Somebody typed the letter O in place of a zero, and the net caught this too, without a word. A narrow `catch` would have told you on the first day.

| Bad | Better |
|---|---|
| `catch (e: Exception) { }` | catch the one type you expect, let the rest go up |
| `catch (e: Exception) { 0 }` | `toIntOrNull()` and decide about the `null` |
| `throw Exception("failed")` | an own type, and the first error as `cause` |

```kotlin
// fails on purpose
class PriceException(message: String, cause: Throwable) : Exception(message, cause)

fun price(text: String): Int = try {
    text.toInt()
} catch (e: NumberFormatException) {
    throw PriceException("price of Salem is broken", e)
}

println(price("9O"))
```

The one who reads this message knows **what** broke, and with `Caused by` also **why**.

> [!mistake]
> **`runCatching { … }.getOrNull()` around everything.** It is short and looks modern, but it is a `catch` for *all* errors, even for running out of memory and for a cancelled coroutine (Chapter 8). Use it only for one small call that you know well.

**→ Challenge: The Net That Is Too Big**

### Lab 6.3 — Errors That Are Expected

A full bus is no accident. It happens every day. For such things, an exception is too loud, and a `null` says too little. Give back a value that names each result:

```kotlin
sealed interface Booked
data class Done(val ticket: String) : Booked
data class Full(val nextBus: String) : Booked
data object Closed : Booked

fun book(free: Int, hour: Int): Booked = when {
    hour !in 5..22 -> Closed
    free == 0 -> Full("70 at 9:15")
    else -> Done("T$free")
}

fun main() {
    for (r in listOf(book(3, 8), book(0, 8), book(3, 23))) {
        println(when (r) {
            is Done -> "your ticket: ${r.ticket}"
            is Full -> "full, take ${r.nextBus}"
            Closed -> "we are closed"
        })
    }
}
```

| Happens | Use |
|---|---|
| only one reason why there is nothing | `null` |
| several expected results | a sealed type |
| a bug, or a broken disk | an exception |

### Lab 6.4 — Your First Tests

A test is a function that uses your code and compares. On your computer, tests are in `src/test/kotlin` and run with `./gradlew test`. Here you press ▶ Run:

```kotlin
import kotlin.test.*

fun fee(minutes: Int) = if (minutes <= 30) 10 else 25

class FeeTest {
    @Test
    fun `half an hour is still cheap`() {
        assertEquals(10, fee(30))
    }

    @Test
    fun `one minute more is not`() {
        assertEquals(25, fee(31))
    }
}
```

Between back quotes, a function may have a whole sentence as its name. Then the list of tests reads like a description. First the expected value, then your call.

```kotlin
// fails on purpose
import kotlin.test.*

fun lastSeat(seats: Int, taken: List<Int>): Int? = (1..seats).firstOrNull { it !in taken }

class LastSeatTest {
    @Test
    fun oneIsFree() = assertEquals(2, lastSeat(3, listOf(1, 3)))

    @Test
    fun takesTheLastOne() = assertEquals(3, lastSeat(3, listOf(1)))

    @Test
    fun fullBus() = assertNull(lastSeat(1, listOf(1)))
}
```

The first and the third test pass, although the function is wrong. Only an example with **two** free seats shows it. That is the art of testing: look for the example where a wrong idea and the right one give different results.

| Function | Checks |
|---|---|
| `assertEquals(expected, actual)` | equal content |
| `assertTrue(x)`, `assertFalse(x)` | true or false |
| `assertNull(x)`, `assertNotNull(x)` | nothing or something |
| `assertFailsWith<T> { … }` | this must throw a `T` |

For every function ask for: nothing, one, two, the border, one over the border, wrong input.

**→ Challenge: Write Tests That Find Something**

### Lab 6.5 — Code That Can Be Tested

This function can't be tested, because its answer depends on when you run it:

```kotlin
// changes every time
fun isNight(): Boolean = System.currentTimeMillis() / 3_600_000 % 24 !in 5..22

println(isNight())
```

Give in from outside what changes: the time, chance, files, the network.

```kotlin
import kotlin.random.Random

fun interface Clock { fun hour(): Int }
class Gate(private val clock: Clock, private val random: Random) {
    fun isNight() = clock.hour() !in 5..22
    fun code() = random.nextInt(1000, 10000)
}

fun main() {
    var hour = 23
    val gate = Gate({ hour }, Random(42))
    println(gate.isNight())
    hour = 5
    println(gate.isNight())
    println(gate.code() == Gate({ 0 }, Random(42)).code())
}
```

A `fun interface` has only one function, so you can write a few braces in place of a whole class. In the real program, you give in the real clock. In the test, one that you turn by hand.

**→ Challenge: A Clock You Can Turn**

> [!try]
> Break `fee` in Lab 6.4 in three ways (`<`, `25` for both, a wrong number) and see each time which test turns red. Is there a way to break it without any red test?

## Chapter 7 — Text, Files, JSON

> [!story]
> Every evening, a file with the trips of the day arrives from the city office. Usually it is fine. Once somebody had opened it in a table program, and all times were dates in the year 1900. Devi's program printed one line that evening: "214 broken lines, nothing counted." Devi nodded. "That is a good program. It didn't act as if everything were fine."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Working With Text | 7.1 |
| Regular Expressions | 7.2 |
| Files | 7.3 |
| JSON | 7.4 |
| Data From Outside | 7.5 |

### Lab 7.1 — Working With Text

```kotlin
val text = "  Gandhipuram Bus Stand "
println(text.trim().length)
println(text.trim().replace("Bus Stand", "Terminal"))
println("70A".startsWith("70"))
println("1C;70;;12".split(";"))
println("Trichy-Salem".substringBefore("-"))
println("Trichy-Salem".substringAfter("-"))
println("depot".replaceFirstChar { it.uppercase() })
println("Salem".equals("SALEM", ignoreCase = true))
println("bus".reversed())
```

A text never changes. Each of these functions gives a new one. When you build a long text in a loop, use `buildString`:

```kotlin
val board = buildString {
    for ((line, time) in listOf("1C" to "8:05", "70" to "8:10")) {
        append(line.padEnd(5))
        appendLine(time)
    }
}
print(board)
```

A text over several lines goes between three `"`. `trimIndent` takes away the spaces that all lines have in front:

```kotlin
val sign = """
    Platform 3
      1C  Ukkadam
""".trimIndent()
println(sign)
```

> [!mistake]
> **`length` of an emoji.** `"🚌".length` is 2, because Kotlin counts in small units of 16 bits. When you cut a text at a fixed place, you can cut an emoji in half. For names in most languages it doesn't matter, but know that it exists.

**→ Challenge: Shorten a Name for the Display**

### Lab 7.2 — Regular Expressions

A pattern describes what a text looks like:

```kotlin
val plate = Regex("[A-Z]{2} \\d{2} [A-Z]{1,2} \\d{4}")
println(plate.matches("TN 38 AB 1234"))
println(plate.matches("my bus TN 38 AB 1234"))
println(plate.containsMatchIn("my bus TN 38 AB 1234"))
println(plate.find("my bus TN 38 AB 1234")?.value)
println(Regex("\\d+").findAll("8 buses, 12 drivers").map { it.value.toInt() }.toList())
println("a   b \t c".replace(Regex("\\s+"), " "))
```

| Sign | Means |
|---|---|
| `\\d` `\\s` `\\w` | a digit, a space, a letter or digit |
| `+` `*` `?` | at least one, any number, one or none |
| `{2}` `{1,2}` | exactly two, one or two |
| `[A-Z]` | one of these |
| `( … )` | remember this part |

With brackets you get the parts out:

```kotlin
val time = Regex("(\\d{1,2}):(\\d{2})")
val (h, m) = time.matchEntire("8:05")!!.destructured
println(h.toInt() * 60 + m.toInt())
println(time.matchEntire("8.05")?.destructured)
```

`!!` is only fine in the first line because the text stands right there. For input, use `?: return null`.

### Lab 7.3 — Files

```kotlin
import java.io.File

val file = File("trips.csv")
file.writeText("1C;40\n70;x\n12;35\n")
file.appendText("70;12\n")
println(file.readLines())
println(file.exists())
println(File("gone.csv").exists())

var sum = 0
file.forEachLine { line ->
    val people = line.substringAfter(";").toIntOrNull() ?: return@forEachLine
    sum += people
}
println(sum)
file.delete()
```

`readLines` brings the whole file into memory. For big ones, `forEachLine` takes one line after the other.

`File` belongs to Java. This page has a small one of its own, with a disk that is empty at every start. On your computer it is the real disk.

> [!mistake]
> **Counting on a good file.** Files miss lines, have an empty one at the end, and somebody always types an `x`. Decide for every line what happens when it is broken, and tell at the end how many there were.

**→ Challenge: The Log of the Day**

### Lab 7.4 — JSON

JSON is the language in which apps and servers speak. In Kotlin projects, the library **kotlinx.serialization** turns it into your classes and back:

```kotlin local
// build.gradle.kts needs: plugins { kotlin("plugin.serialization") version "2.5.0" }
//                         implementation("org.jetbrains.kotlinx:kotlinx-serialization-json:1.9.0")
import kotlinx.serialization.*
import kotlinx.serialization.json.*

@Serializable
data class Trip(val line: String, val free: Int, val driver: String? = null)

fun main() {
    val json = Json { ignoreUnknownKeys = true }
    println(json.encodeToString(Trip("1C", 12)))
    val trip = json.decodeFromString<Trip>("""{"line":"70","free":3,"color":"red"}""")
    println(trip)
    json.decodeFromString<Trip>("""{"line":"70"}""") // SerializationException: free is missing
}
```

This library isn't on this page, so run it on your computer. Three things to remember:

| Rule | Why |
|---|---|
| A field without a default value must be there | otherwise there is an exception, and that is good |
| `ignoreUnknownKeys = true` | the server may add fields later, and your old app goes on |
| `String?` alone is not optional | it needs `= null` as well |

To see that there is no magic in it, here is a small writer:

```kotlin
fun json(x: Any?): String = when (x) {
    null, is Boolean, is Number -> x.toString()
    is Map<*, *> -> x.entries.joinToString(",", "{", "}") { (k, v) -> json(k.toString()) + ":" + json(v) }
    is Iterable<*> -> x.joinToString(",", "[", "]") { json(it) }
    else -> "\"" + x.toString().replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n") + "\""
}

println(json(mapOf("line" to "1C", "free" to 12, "driver" to null, "stops" to listOf("Depot", "the \"old\" Market"))))
```

> [!mistake]
> **Building JSON with `"{\"name\": \"$name\"}"`.** It works until somebody has a `"` in the name. Then the text is broken, or worse, somebody puts own fields into it on purpose. Always let a function do it that knows the rules.

### Lab 7.5 — Data From Outside

What comes from outside is a stranger. Check it once, at the door, and turn it into a type that can only be right:

```kotlin
class Email private constructor(val text: String) {
    override fun toString() = text

    companion object {
        fun parse(raw: String?): Email? {
            val clean = raw?.trim()?.lowercase() ?: return null
            return if (Regex("[^@\\s]+@[^@\\s]+\\.[a-z]{2,}").matches(clean)) Email(clean) else null
        }
    }
}

fun main() {
    for (raw in listOf(" Devi@Depot.IN ", "devi", null)) println(Email.parse(raw))
}
```

The constructor is private, so there is only one way to an `Email`: through `parse`. A function with a parameter `to: Email` never has to check again.

For forms, collect **all** errors before you answer. Nobody likes to send a form five times to learn about five mistakes one by one.

**→ Challenge: A Booking From Outside**

> [!try]
> Add to the small JSON writer that a `data class` of your own can be written. What would it need to know about your class? Now you understand why the library needs a plugin for the compiler.

## Chapter 8 — Coroutines

> [!story]
> There is one mechanic on the night shift, and there are five buses. While the oil runs out of the first one, the mechanic doesn't stand next to it and watch. They pump up the tyres of the second, call the shop for the third, and come back when the oil is out. One person, five buses, and still nobody waits long. "It's not about working faster," says Devi. "It's about not standing around."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Waiting Without Blocking | 8.1 |
| async: Several Answers | 8.2 |
| Scopes: Nobody Gets Lost | 8.3 |
| Cancel and Time Limits | 8.4 |
| Errors in Coroutines | 8.5 |
| Shared Data | 8.6 |
| Channels | 8.7 |

### Lab 8.1 — Waiting Without Blocking

Coroutines are in the official library `kotlinx-coroutines`. A `suspend` function can pause and set its thread free while it waits.

```kotlin
import kotlinx.coroutines.*

suspend fun service(bus: String, ms: Long) {
    println("start $bus")
    delay(ms)
    println("done $bus")
}

fun main() = runBlocking {
    launch { service("1C", 300) }
    launch { service("70", 100) }
    println("both are on the way")
}
```

| Word | Does |
|---|---|
| `runBlocking { … }` | the bridge from normal code into coroutines, waits for everything inside |
| `launch { … }` | starts something and doesn't wait |
| `delay(ms)` | pauses only this coroutine |
| `suspend` | "I may pause". Only another suspend function or a coroutine may call me |

"both are on the way" comes first: `launch` only puts the work into the line. It starts at the next pause.

```kotlin
// fails on purpose
import kotlinx.coroutines.*

suspend fun askShop(): Int { delay(100); return 5 }

fun main() {
    println(askShop())
}
```

> [!mistake]
> **`Thread.sleep` in a coroutine.** It holds the whole thread, and all other coroutines on it stand still. In an app the screen freezes. Always take `delay`.

**→ Challenge: Who Speaks First?**

### Lab 8.2 — async: Several Answers

`async` starts something that will have a result. `await` waits for it:

```kotlin
import kotlinx.coroutines.*

suspend fun price(shop: String): Int { delay(200); return shop.length * 100 }

fun main() = runBlocking {
    val from = System.currentTimeMillis()
    val a = async { price("Ravi Motors") }
    val b = async { price("Bus Bazaar") }
    println(a.await() + b.await())
    println(System.currentTimeMillis() - from < 390)

    val all = listOf("One", "Three", "Seven").map { async { it to price(it) } }.awaitAll()
    println(all)
}
```

Both prices together need as long as the slower one. The results keep the order of the list, no matter who is ready first.

> [!mistake]
> **`async { … }.await()` in one line, in a loop.** It starts one, waits for it, starts the next. This is as slow as without `async`. First start all, then wait for all.

**→ Challenge: Ask All Drivers at Once**

### Lab 8.3 — Scopes: Nobody Gets Lost

Every coroutine belongs to a scope. The scope ends only when all its children have ended. This is called **structured concurrency**, and it means that nothing runs on in secret:

```kotlin
import kotlinx.coroutines.*

suspend fun prepare(bus: String) = coroutineScope {
    launch { delay(100); println("$bus: tyres") }
    launch { delay(200); println("$bus: water") }
}

fun main() = runBlocking {
    prepare("1C")
    println("1C can go")
}
```

`coroutineScope { … }` makes a small scope inside of a suspend function. When `prepare` comes back, both jobs are done, for sure.

| Scope | Ends when |
|---|---|
| `coroutineScope { }` | the block and its children are done |
| `viewModelScope` (Android) | the user leaves the screen for good |
| `lifecycleScope` (Android) | the screen is destroyed |
| `GlobalScope` | never. Don't use it |

Not too many at once: a `Semaphore` lets only a few in.

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

fun main() = runBlocking {
    val pumps = Semaphore(2)
    for (bus in 1..4) launch {
        pumps.withPermit {
            println("bus $bus at the pump")
            delay(100)
        }
    }
}
```

**→ Challenge: Only Two at the Pump**

### Lab 8.4 — Cancel and Time Limits

```kotlin
import kotlinx.coroutines.*

fun main() = runBlocking {
    val search = launch {
        try {
            repeat(100) { println("look at row $it"); delay(100) }
        } finally {
            println("lamp off")
        }
    }
    delay(250)
    search.cancelAndJoin()
    println("found it myself")

    val answer = withTimeoutOrNull(300) { delay(1000); "late answer" }
    println(answer)
}
```

How does it work inside? When a coroutine is cancelled, its next `delay` (or another function that can pause) throws a `CancellationException`. So `finally` runs, and everything is cleaned up. But a loop that only calculates never pauses, so it doesn't notice. Put `ensureActive()` or `while (isActive)` into it.

> [!mistake]
> **Eating the cancellation.** `catch (e: Exception)` also catches the `CancellationException`. Then the coroutine goes on, although nobody wants it any more. Throw it again: `catch (e: CancellationException) { throw e }` stands above the other `catch`.

**→ Challenge: The First Answer Wins**

### Lab 8.5 — Errors in Coroutines

If one child fails, the scope cancels the others and throws the error:

```kotlin
import kotlinx.coroutines.*

suspend fun load(name: String, ms: Long, bad: Boolean = false): String {
    delay(ms)
    if (bad) error("$name is broken")
    println("$name loaded")
    return name
}

fun main() = runBlocking {
    try {
        coroutineScope {
            async { load("map", 100) }
            async { load("prices", 200, bad = true) }
            async { load("photos", 300) }
        }
    } catch (e: IllegalStateException) {
        println("stopped: ${e.message}")
    }
    supervisorScope {
        val prices = async { load("prices", 200, bad = true) }
        val photos = async { load("photos", 300) }
        val p = try { prices.await() } catch (e: IllegalStateException) { "no prices" }
        println("$p, ${photos.await()}")
    }
}
```

| Do you need all parts? | Take |
|---|---|
| Yes, half of it is useless | `coroutineScope`: one fails, all stop |
| No, show what is there | `supervisorScope`, or a `try` inside of each `async` |

A `try` **around** `launch { … }` catches nothing: `launch` is finished at once, and the error comes later. The `try` belongs **into** the braces.

### Lab 8.6 — Shared Data

Two coroutines read the same number, both add something, both write. One of the two is lost:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.sync.*

var people = 0
suspend fun addOne() { val now = people; delay(1); people = now + 1 }

fun main() = runBlocking {
    coroutineScope { repeat(100) { launch { addOne() } } }
    println(people)
    people = 0
    val lock = Mutex()
    coroutineScope { repeat(100) { launch { lock.withLock { addOne() } } } }
    println(people)
}
```

A `Mutex` is a key: only the one who holds it may go in. The whole "read, think, write" must be inside.

This happens even here, with only one thread, because `delay` stands in the middle. On a server with many threads, already `people++` is not safe. There you have `AtomicInteger`, or the best solution of all: don't share. Let each one count for itself, and add up the results at the end.

**→ Challenge: Fix It: Lost Passengers**

### Lab 8.7 — Channels

A channel is a pipe between coroutines: some put things in, others take them out.

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

fun main() = runBlocking {
    val gate = Channel<String>()
    launch {
        for (bus in listOf("1C", "70", "12", "9")) gate.send(bus)
        gate.close()
    }
    val washers = List(2) { n ->
        launch { for (bus in gate) { println("washer $n: $bus"); delay(100) } }
    }
    washers.joinAll()
    println("all clean")
}
```

`send` waits until somebody takes it, so a quick sender can't flood a slow worker. `close` says "no more", and the `for` loops end.

> [!mistake]
> **Forgetting `close`.** Then the workers wait for ever, and the program doesn't end. It is the most common reason for "it simply hangs".

> [!try]
> In Lab 8.7, let one washer be slower than the other. Who gets how many buses? Then give the channel a size, `Channel(2)`, and print when `send` comes back.

## Chapter 9 — Finding Bugs

> [!story]
> Bus 70 stopped every morning at the same corner. The first mechanic changed the battery, the second one the fuel pump, the third one said a prayer. Then Devi drove along, sat in the first row and said nothing. At the corner, Devi asked: "Why do you switch on the wipers here?" The sun came in low, the driver had always pulled the wrong lever. "Don't change parts," says Devi. "Go there and look."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read the Message | 9.1 |
| Five Steps to Any Bug | 9.2 |
| Look Inside | 9.3 |
| Typical Kotlin Traps | 9.4 |
| Bugs That Come and Go | 9.5 |

### Lab 9.1 — Read the Message

There are two kinds: errors of the **compiler** (the program isn't even built) and **crashes** (it is running, and then stops). On your computer, a crash looks like this:

```text
Exception in thread "main" java.lang.NumberFormatException: For input string: "4O"
	at java.base/java.lang.Integer.parseInt(Integer.java:661)
	at depot.PlanKt.readSeats(Plan.kt:14)
	at depot.PlanKt.load(Plan.kt:8)
	at depot.MainKt.main(Main.kt:5)
```

Read it in this order:

1. **The first line**: what kind of error, and with which value? Here a text `4O`, with a letter O.
2. **The first line with your own file**: `Plan.kt:14`. What stands above it is the inside of the library, and that isn't broken.
3. **The lines below**: who called it, and where does the value come from?
4. If there is a `Caused by:`, the **last** one of them is the real reason.

| Error | Mostly means |
|---|---|
| `NullPointerException` | a `!!`, or Java code gave `null` |
| `IndexOutOfBoundsException` | one too far, or an empty list |
| `NoSuchElementException` | `first()`, `max()` or `getValue()` with nothing there |
| `ClassCastException` | an `as` that isn't true |
| `ConcurrentModificationException` | a list changed while a loop goes over it |
| `StackOverflowError` | a function calls itself for ever |

**→ Challenge: Read the Crash**

### Lab 9.2 — Five Steps to Any Bug

1. **See it yourself.** Find an input that shows the bug each time. "Sometimes" is no start.
2. **Make it small.** Take away half of the input. Still wrong? Take away half again.
3. **Say what you expect**, and what comes instead. Write it down as a test.
4. **Cut the way in half.** Look at a value in the middle. Is it right there? Then the bug is behind it, otherwise before it.
5. **Change one thing**, and only after you can say *why* it will help.

Let's do it. This function should give the average of the last three days:

```kotlin
fun lastThree(people: List<Int>): Double {
    val last = people.sorted().takeLast(3)
    return last.sum() / 3.0
}

println(lastThree(listOf(10, 20, 30, 40)))
println(lastThree(listOf(40, 10, 20, 30)))
println(lastThree(listOf(6)))
```

The first line is right (30.0). The second one should be 20.0, but it is 30.0 as well. So the order matters: print `last`, and you see `[20, 30, 40]`. The `sorted()` is the bug. And the third line shows a second one: with one day, it still divides by 3.

> [!mistake]
> **Changing things until it works.** If you don't know why it works now, the bug has only moved. A sentence with "because" in it must come before every change.

### Lab 9.3 — Look Inside

The quickest look is a `println`. Print the name with it, and put signs around texts, so that you can see spaces:

```kotlin
val parts = "70; 9 :05".split(";")
println("parts=$parts size=${parts.size}")
println("second=[${parts[1]}]")

val total = listOf(3, -1, 4)
    .onEach { println("in: $it") }
    .filter { it > 0 }
    .onEach { println("kept: $it") }
    .sum()
println(total)
```

`also` looks into the middle of an expression without changing it: `return price(x).also { println("price=$it") }`.

In IntelliJ and Android Studio, the **debugger** does more:

| Tool | Does |
|---|---|
| Click beside the line number | a breakpoint: the program stops there |
| Step Over / Step Into | the next line / into the function |
| Right click on the breakpoint | a condition: stop only if `line == "70"` |
| Evaluate Expression | calculate something at this moment |
| The list of frames | who called me, and with which values |

In an Android app there is no terminal. There you read the **Logcat** window: `Log.d("Depot", "seats=$seats")`, and filter by `Depot`.

### Lab 9.4 — Typical Kotlin Traps

Lazy steps run later than you think, and maybe twice:

```kotlin
val doubled = listOf(1, 2, 3).asSequence().map { println("work on $it"); it * 2 }
println("nothing has happened yet")
println(doubled.first())
println(doubled.sum())
```

A `Sequence` calculates each time you ask. If the work is expensive or changes something, make it a list once with `toList()`. The same is true for a `Flow` in Chapter 10.

Changing a list while a loop goes over it:

```kotlin
val buses = mutableListOf(1, 2, 3, 4)
buses.removeAll { it % 2 == 0 }
println(buses)

fun old(all: MutableList<Int>) {
    try {
        for (b in all) if (b == 1) all.remove(b)
    } catch (e: ConcurrentModificationException) {
        println("the list was changed during the loop")
    }
}
old(buses.apply { add(5) })
```

And a few more that everybody meets once:

```kotlin
// warns on purpose
val lines = listOf("9", "70", "12")
println(lines.sorted())
println(lines.sortedBy { it.toInt() })
println("1C" == "1c")
println(listOf(1, 2) == mutableListOf(1, 2))
println(arrayOf(1, 2).contentEquals(arrayOf(1, 2)))
println(10.0 / 0)
val sorted = mutableListOf(3, 1).also { it.sorted() }
println(sorted)
```

| Trap | Better |
|---|---|
| Texts with numbers sort as texts: 12, 70, 9 | `sortedBy { it.toInt() }` |
| `list.sorted()` changes nothing, it gives a new list | use the result, or `sort()` |
| `array == array` asks whether it is the same object | `contentEquals`, or take a list |
| A `Double` divided by 0 is `Infinity` and no crash | ask before you divide |

**→ Challenge: Fix It: The Board Is in the Wrong Order**

**→ Challenge: Fix It: The Counter That Counts Double**

### Lab 9.5 — Bugs That Come and Go

"It happens only sometimes" has nearly always one of these reasons:

| Reason | How to catch it |
|---|---|
| Time: midnight, end of the month, another time zone | give in the clock from outside, set it to 23:59 |
| Order: which coroutine is first? | put a `delay` in different places on purpose |
| Something is left over from the time before | start each test with new objects |
| Data of one certain person | get the exact input, don't guess |
| Shared data without a lock | many at once in a test, a hundred times |

When a colleague or user tells you about a bug, ask for three things: what did you do, what did you expect, what happened instead? Then write the test **before** you fix it. It is red. Fix it. It is green, and it will stay in the project as a guard, so this bug never comes back.

**→ Challenge: Fix It: The Depot Ledger**

> [!try]
> Take one of your old programs and break it in one place. Wait until tomorrow, then find it with the five steps, and write down how many minutes you needed. Do it once a week.

## Chapter 10 — Flow and the State of an App

> [!story]
> In the old days, the helper ran to the board each time something changed, and wiped out one word here, one there. In the evening nobody knew any more what was true. Now there is a big notebook beside the board. Changes go only into the notebook, and the board is always painted new from it. "The board shows," says Devi. "The notebook knows."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Flow: Values Over Time | 10.1 |
| StateFlow: The Newest Value | 10.2 |
| One State, One Function | 10.3 |
| The ViewModel | 10.4 |
| Jetpack Compose | 10.5 |
| Your First Android App | 10.6 |

### Lab 10.1 — Flow: Values Over Time

A `suspend` function gives **one** answer later. A `Flow` gives **many**, one after the other:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun position(line: String): Flow<String> = flow {
    println("(start asking for $line)")
    for (stop in listOf("Depot", "Market", "Station")) {
        emit(stop)
        delay(100)
    }
}

fun main() = runBlocking {
    val stops = position("1C")
    println("nothing yet")
    stops.map { it.uppercase() }.collect { println("bus is at $it") }
    println(stops.take(2).toList())
}
```

A flow is **cold**: it does nothing until somebody collects it, and it starts from the front for each one. That's why "start asking" appears twice.

Steps between the source and `collect` you know from lists. A few are new, because time is part of it:

| Step | Does |
|---|---|
| `map`, `filter`, `take` | as with lists |
| `onEach { }`, `onStart { }` | do something on the way, at the start |
| `debounce(300)` | wait until it is quiet for 300 ms, then take the last one |
| `distinctUntilChanged()` | leave out a value that equals the one before |
| `mapLatest { }` | a new value comes: cancel the old work |
| `combine(other) { a, b -> }` | the newest of both together |
| `catch { }` | errors from **above** this line |

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun main() = runBlocking {
    val typed = flow { for (t in listOf("s", "sa", "sal")) { emit(t); delay(100) }; delay(500); emit("sale"); delay(500) }
    typed.debounce(300).collect { println("search for $it") }
}
```

**→ Challenge: Search While You Type**

### Lab 10.2 — StateFlow: The Newest Value

A `StateFlow` always has exactly one value: the state of now. Who comes later gets it at once, and then every change.

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

class Board {
    private val _late = MutableStateFlow(0)
    val late: StateFlow<Int> = _late.asStateFlow()
    fun add(minutes: Int) { _late.update { it + minutes } }
}

fun main() = runBlocking {
    val board = Board()
    val screen = launch { board.late.collect { println("screen: $it min") } }
    delay(10)
    board.add(5)
    delay(10)
    board.add(0)
    board.add(7)
    delay(10)
    println("now: ${board.late.value}")
    screen.cancel()
}
```

The changeable one is `private`, outside only the readable one is seen. So changes come from one place alone. `update` is safe even if two coroutines change at the same time.

> [!mistake]
> **Changing a list inside of the state.** `state.value.items.add(x)` changes the old object. The StateFlow sees the same object as before and tells nobody, so the screen stays old. Make a new one: `update { it.copy(items = it.items + x) }`.

**→ Challenge: How Often Does the Screen Draw?**

### Lab 10.3 — One State, One Function

Put everything that a screen shows into **one** data class. Everything that can happen is an event. And one pure function says what comes out:

```kotlin
data class Cart(val items: List<String> = emptyList(), val note: String? = null)
sealed interface Event
data class Add(val item: String) : Event
data class Remove(val item: String) : Event
data object Close : Event

fun reduce(cart: Cart, event: Event): Cart = when (event) {
    is Add -> if (cart.items.size == 2) cart.copy(note = "bag is full") else cart.copy(items = cart.items + event.item, note = null)
    is Remove -> cart.copy(items = cart.items - event.item, note = null)
    Close -> cart.copy(note = null)
}

fun main() {
    var cart = Cart()
    for (e in listOf(Add("oil"), Add("lamp"), Add("tyre"), Remove("oil"))) {
        cart = reduce(cart, e)
        println("$e -> $cart")
    }
}
```

This way of building is called **unidirectional data flow**: events go up, state comes down. It has a wonderful effect on debugging: print each event with the state after it, and the bug is the first line that looks wrong.

**→ Challenge: One Function Decides Everything**

### Lab 10.4 — The ViewModel

On Android, the screen is thrown away and made new when you turn the phone. So state and loading live in a `ViewModel`, which stays. Without Android it looks like this:

```kotlin
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

sealed interface Screen
data object Loading : Screen
data class Shown(val trips: List<String>) : Screen
data class Failed(val why: String) : Screen

class TripsModel(private val scope: CoroutineScope, private val load: suspend () -> List<String>) {
    private val _state = MutableStateFlow<Screen>(Loading)
    val state = _state.asStateFlow()

    fun refresh() {
        _state.value = Loading
        scope.launch {
            _state.value = try {
                Shown(load())
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Failed(e.message ?: "unknown")
            }
        }
    }
}

fun main() = runBlocking {
    var tries = 0
    val model = TripsModel(this) { delay(100); if (++tries == 1) error("no network") else listOf("1C", "70") }
    val screen = launch { model.state.collect { println(it) } }
    model.refresh()
    delay(200)
    model.refresh()
    delay(200)
    screen.cancel()
}
```

Each screen has these three faces: loading, content, error. Beginners build only the second one, and test it with quick office internet. In the bus, without a signal, the other two are all that the user sees.

**→ Challenge: The Seat Picker**

### Lab 10.5 — Jetpack Compose

Compose is how Android screens are drawn today: a function that turns state into a picture. When the state changes, it is called again.

```kotlin local
@Composable
fun SeatScreen(model: SeatPicker = viewModel()) {
    val state by model.state.collectAsStateWithLifecycle()
    when (val s = state) {
        Loading -> CircularProgressIndicator()
        is Failed -> Column {
            Text(s.message)
            Button(onClick = model::retry) { Text("Try again") }
        }
        is Ready -> LazyColumn {
            items(s.free, key = { it }) { seat ->
                Row(Modifier.fillMaxWidth().clickable { model.toggle(seat) }.padding(16.dp)) {
                    Text("Seat $seat", Modifier.weight(1f))
                    Checkbox(checked = seat in s.chosen, onCheckedChange = { model.toggle(seat) })
                }
            }
        }
    }
}
```

There are no lines like "now tick the third box". You write what the screen looks like **for** a state, and Compose finds out what to change.

| Word | Means |
|---|---|
| `@Composable` | a function that draws a part of the screen |
| `Column`, `Row`, `Box` | below each other, beside each other, on top of each other |
| `Modifier` | size, space, colour, clicks. The order counts |
| `remember { }` | keep this value for the next drawing |
| `mutableStateOf` | a small state that belongs only to this part |
| `LaunchedEffect(key) { }` | start a coroutine when this part appears |

> [!mistake]
> **Doing work while drawing.** A composable can be called again at any time, many times a second. So nothing is loaded, stored or counted in it. That belongs into the ViewModel, into `LaunchedEffect`, or into `onClick`.

### Lab 10.6 — Your First Android App

1. Install Android Studio, then **New Project → Empty Activity**. Press the green arrow. The app starts in an emulator, or on your phone with the USB cable (switch on "USB debugging" in the developer options).
2. Copy `SeatPicker` from your solution into a file of its own. Let it be `class SeatPicker(...) : ViewModel()` and use `viewModelScope` in place of `scope`.
3. Put `SeatScreen` in, and call it in `MainActivity`, in `setContent { }`.
4. Turn the phone. Are the chosen seats still there? With a ViewModel, they are.
5. Switch on flight mode. Do you see the error and the button?

| Next step | Library |
|---|---|
| Ask a server | Ktor Client or Retrofit |
| Keep data on the phone | Room (SQLite), DataStore for settings |
| Several screens | Navigation Compose |
| Give objects to each other | plain constructors first, later Hilt or Koin |

Test the logic without a phone, as you did here. `kotlinx-coroutines-test` has `runTest`, in which `delay` needs no real time.

> [!try]
> Add a face to `Screen` in Lab 10.4: old content is shown **while** new content is loading. How do you do that without a flag that can be wrong?

## Chapter 11 — A Server

> [!story]
> At the counter of the depot sits a person behind a small window. People push in a paper, and get one back. The clerk reads what is on it, asks "who are you, and may you do this?", does the work, and gives back a paper with a stamp. Next one. The clerk remembers nobody. Everything that counts is on the paper or in the book. "That's why it works with four hundred people a day," says Devi.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Request and Response | 11.1 |
| Ktor and Spring | 11.2 |
| Routes | 11.3 |
| Good Answers | 11.4 |
| Login and Sessions | 11.5 |
| Data Bases, Tests, Going Live | 11.6 |

### Lab 11.1 — Request and Response

A server is a function from a request to a response. That's all. We build it with two small classes:

```kotlin
data class Request(val method: String, val path: String, val headers: Map<String, String> = emptyMap(), val body: String = "")
data class Response(val status: Int, val body: String)

fun handle(r: Request): Response = when {
    r.method == "GET" && r.path == "/" -> Response(200, "Welcome to the depot")
    r.method == "GET" && r.path == "/buses" -> Response(200, "1C, 70, 12")
    else -> Response(404, "not found")
}

for (path in listOf("/", "/buses", "/trains")) println("GET $path -> ${handle(Request("GET", path))}")
```

| Code | Means |
|---|---|
| 200, 201, 204 | good, created, good and nothing to say |
| 400, 422 | the request is broken, a field is wrong |
| 401, 403 | who are you?, you may not |
| 404, 405, 409 | not there, not with this method, doesn't fit the state |
| 429 | too many requests |
| 500 | our own fault |

**→ Challenge: Which Number Fits?**

### Lab 11.2 — Ktor and Spring

The two most used frameworks do the network, the threads and the reading for you. This is a whole server with **Ktor**, which is made by the people behind Kotlin. Make a project on [start.ktor.io](https://start.ktor.io) and run it with `./gradlew run`:

```kotlin local
fun main() {
    embeddedServer(Netty, port = 8080) {
        install(ContentNegotiation) { json() }
        routing {
            get("/") { call.respondText("Welcome to the depot") }
            get("/buses/{line}") {
                val line = call.parameters["line"]!!
                val bus = buses.find(line) ?: return@get call.respond(HttpStatusCode.NotFound)
                call.respond(bus)
            }
            post("/buses") {
                val bus = call.receive<Bus>()
                buses.add(bus)
                call.respond(HttpStatusCode.Created, bus)
            }
        }
    }.start(wait = true)
}
```

And the same with **Spring Boot**, which many big companies use:

```kotlin local
@RestController
class BusController(private val buses: BusService) {
    @GetMapping("/buses/{line}")
    fun one(@PathVariable line: String): Bus =
        buses.find(line) ?: throw ResponseStatusException(HttpStatus.NOT_FOUND)

    @PostMapping("/buses")
    @ResponseStatus(HttpStatus.CREATED)
    fun add(@Valid @RequestBody bus: Bus): Bus = buses.add(bus)
}
```

Behind both there are the same ideas. We build them ourselves now, then neither of them can surprise you.

### Lab 11.3 — Routes

A path with a part that changes, such as `/buses/70`, is compared piece by piece:

```kotlin
fun match(pattern: String, path: String): Map<String, String>? {
    val want = pattern.split("/")
    val have = path.split("/")
    if (want.size != have.size) return null
    val found = mutableMapOf<String, String>()
    for ((w, h) in want.zip(have)) {
        if (w.startsWith("{")) found[w.trim('{', '}')] = h
        else if (w != h) return null
    }
    return found
}

println(match("/buses/{line}", "/buses/70"))
println(match("/buses/{line}/stops/{no}", "/buses/1C/stops/4"))
println(match("/buses/{line}", "/trains/70"))
```

A handler is a value like any other. So things that every request needs are wrapped around it, once for all. This is called **middleware**:

```kotlin
typealias Handler = (String) -> String

fun logged(next: Handler): Handler = { path ->
    val answer = next(path)
    println("log: $path -> $answer")
    answer
}
fun onlyFor(name: String, next: Handler): Handler = { path -> if (path.endsWith("?user=$name")) next(path) else "403" }

fun main() {
    val report: Handler = { "200 secret report" }
    val app = logged(onlyFor("devi", report))
    println(app("/report?user=devi"))
    println(app("/report?user=eve"))
}
```

The outermost one runs first. If you swapped the two, forbidden requests wouldn't be in the log, and those are the ones you want to see.

**→ Challenge: Your Own Little Router**

### Lab 11.4 — Good Answers

Work through a request always in the same order, and go out at the first "no":

1. Who is it? (401)
2. May they do that? (403)
3. Does the thing exist? (404)
4. Is the input right? Name **all** wrong fields. (422)
5. Does it fit the state? (409)
6. Only now change something.

```kotlin
data class Response(val status: Int, val body: String)

var free = 3
fun book(user: String?, form: Map<String, String>): Response {
    if (user == null) return Response(401, "log in first")
    val seats = form["seats"]?.toIntOrNull()
    if (seats == null || seats < 1) return Response(422, "seats: must be a number from 1")
    if (seats > free) return Response(409, "only $free left")
    free -= seats
    return Response(201, "booked $seats for $user")
}

println(book(null, emptyMap()))
println(book("ana", mapOf("seats" to "two")))
println(book("ana", mapOf("seats" to "2")))
println(book("bo", mapOf("seats" to "2")))
```

> [!mistake]
> **Sending the text of the exception to the outside.** `500: Connection to db-3 with user admin failed` helps attackers. Write it into your log with a number, and send only "internal error" and this number.

A server handles many people at once, with only a few threads. So never hold a thread:

```kotlin local
get("/report") {
    val rows = withContext(Dispatchers.IO) { oldLibrary.load() } // code that blocks gets threads of its own
    delay(100)                                                   // never Thread.sleep
    call.respond(rows)
}
```

**→ Challenge: The Server That Stands Still**

**→ Challenge: The Booking API**

### Lab 11.5 — Login and Sessions

HTTP forgets everybody after each answer. So after the login, the server gives out a long random token, and the browser shows it again each time, as a cookie:

```kotlin
import kotlin.random.Random

class Sessions(private val random: Random) {
    private val users = mutableMapOf<String, String>()
    fun open(user: String): String {
        val token = List(16) { "0123456789abcdef"[random.nextInt(16)] }.joinToString("")
        users[token] = user
        return token
    }
    fun user(token: String?) = users[token]
}

val sessions = Sessions(Random(7))
val token = sessions.open("devi")
println(token.length)
println(sessions.user(token))
println(sessions.user("devi"))
```

In a real server, the randomness must come from `java.security.SecureRandom`, because the normal one can be guessed.

| Rule | Why |
|---|---|
| Store passwords only as a hash of bcrypt or Argon2 | a stolen data base gives nobody a password |
| Cookie with `HttpOnly`, `Secure`, `SameSite=Lax` | no script reads it, only over https, not sent from other sites |
| The same answer for a wrong name and a wrong password | nobody learns which names exist |
| Limit the tries | otherwise a program tries a million passwords |
| Ask for the right at **every** route | a hidden button is no protection |
| The owner stands in the query: `WHERE id = ? AND owner = ?` | nobody reads the bookings of others by changing the number |

**→ Challenge: Login With Sessions**

### Lab 11.6 — Data Bases, Tests, Going Live

For the data base, Kotlin has **Exposed** (from JetBrains), and Spring brings JPA. Whatever you take, the values never go into the SQL text itself:

```kotlin local
object Bookings : IntIdTable() {
    val name = varchar("name", 80)
    val seats = integer("seats")
}

fun book(name: String, seats: Int) = transaction {
    val taken = Bookings.select(Bookings.seats.sum()).single()[Bookings.seats.sum()] ?: 0
    check(taken + seats <= 52) { "only ${52 - taken} left" }
    Bookings.insertAndGetId { it[Bookings.name] = name; it[Bookings.seats] = seats }.value
}
```

A `transaction` is all or nothing. But two requests can still read the same `taken` at the same moment. So the data base itself has to guard the rule: with the isolation level `SERIALIZABLE`, or with a lock on the row (`forUpdate()`).

A test calls the server without a network:

```kotlin local
@Test
fun `unknown bus`() = testApplication {
    application { depotModule() }
    val answer = client.get("/buses/99")
    assertEquals(HttpStatusCode.NotFound, answer.status)
}
```

Going live:

```bash
./gradlew test buildFatJar                  # one file with everything in it
docker build -t depot . && docker run -p 8080:8080 depot
```

| Before you go live | What to do |
|---|---|
| Passwords and keys | from environment variables, never in the code |
| `/health` | a route that says "I'm alive" |
| Log | one line for each request, with status and time |
| Data base | changes as numbered files (Flyway), and a backup that you have **tried** to restore |

> [!try]
> Put your router, your sessions and your booking API together: only who is logged in may book, and everybody sees only their own bookings. This is a whole back end, and every line of it is yours.

## Chapter 12 — Build It Alone

> [!story]
> One morning Devi isn't there. On the table lies a sheet: "I'm at my sister's wedding for a week. You know everything. If something burns, look first, then think, then do." The helper reads it twice, takes the chalk, and writes at the top of the board: *Driver of 70: ?* Then the first bus rolls out into the dark, on time.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From an Empty File | 12.1 |
| Three Projects | 12.2 |
| Read the Code of Others | 12.3 |
| Where to Go From Here | 12.4 |

### Lab 12.1 — From an Empty File

The hardest line is the first one. This order helps, with every program:

1. **Say it in one sentence.** "It reads trips and prints how late each line is."
2. **Write three examples**, input and result: a normal one, an empty one, a strange one.
3. **Which things are there?** Those are your data classes.
4. **Which small questions?** Each is a function with a name. `parse(line)`, `delay(trip)`, `report(trips)`.
5. **Build the smallest thing that runs**, with a fixed input. Then the next one.

It could begin like this. The functions aren't clever yet, but it already runs:

```kotlin
data class Trip(val line: String, val delay: Int)

fun parse(text: String): Trip? {
    val parts = text.split(";")
    val delay = parts.getOrNull(1)?.toIntOrNull() ?: return null
    return Trip(parts[0], delay)
}
fun report(trips: List<Trip>) = trips.joinToString("\n") { "${it.line}: ${it.delay} min" }

println(report(listOf("1C;5", "rain", "70;12").mapNotNull(::parse)))
```

If you don't know a function, look it up in the [documentation](https://kotlinlang.org/api/core/kotlin-stdlib/), read its example, and try it alone in three lines. That is what people do at work every day. Nobody knows everything by heart.

> [!tip]
> **Do these projects without AI.** Not because it is forbidden. You want to find out what you can do when only you are there. If you are stuck for 15 minutes, take one hint, not the solution.

### Lab 12.2 — Three Projects

Each starts with nearly nothing. Plan about an hour for each one. Sleep over it if you need to.

| Project | Trains |
|---|---|
| The Report of the Night | reading, checking, times over midnight, sorting |
| The Workshop Never Sleeps | coroutines, a queue, retries, a clean end |
| The Ticket Office | rules that touch each other, time, money |

**→ Challenge: Project: The Report of the Night**

**→ Challenge: Project: The Workshop Never Sleeps**

**→ Challenge: Project: The Ticket Office**

### Lab 12.3 — Read the Code of Others

At work you read ten lines for each one that you write. Ask these questions, in this order:

| Question | Typical find |
|---|---|
| Does it do what it should? | the border: `<` or `<=`, the empty list |
| What if something is missing? | `!!`, `first()`, an old `null` from Java |
| What if two do it at once? | read, wait, write without a `Mutex` |
| Who learns about an error? | an empty `catch`, `runCatching` around too much |
| What if the user goes away? | an eaten cancellation, `GlobalScope` |
| Can I trust the input? | SQL in a text, a missing check for the owner |
| Will I understand it in a year? | names, functions with five tasks |

Be kind in what you write: "What happens here with an empty list?" is better than "this is wrong". And when somebody finds something in **your** code, say thank you. They have just saved you a night.

**→ Challenge: Final Check: Review This Code**

### Lab 12.4 — Where to Go From Here

You can read a crash, find a bug with a plan, write tests that find something, and build a program from an empty file. That is what the job is about. The libraries change every few years, these things stay.

| You want | Next |
|---|---|
| Android apps | finish Lab 10.6, then an app with a list, a detail screen and a data base |
| Servers | Chapter 11 with real Ktor, PostgreSQL and Docker |
| One app for Android and iPhone | Kotlin Multiplatform |
| To stay sharp | **Code Without Help** on this site, and the drill of the day |

**→ Challenge: Final Check: An Empty File**

> [!try]
> Look for something in your own life that is done on paper or in your head: a list, a calculation, a plan. Write a small program for it this week. One that is really used teaches you more than ten that are only finished.
