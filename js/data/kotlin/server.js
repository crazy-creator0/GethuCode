/** Kotlin track, chapters 10 to 12. */
import { kt, M, S, C, T, O } from './kit.js';

/** The checks of the seat picker use this fake server. */
const SEAT_API = `class FakeApi(var free: List<Int>, val wait: Long = 100, var broken: Boolean = false) : SeatApi {
    var loads = 0; val booked = mutableListOf<List<Int>>()
    override suspend fun free(): List<Int> { loads++; delay(wait); if (broken) throw IllegalStateException("no network"); return free }
    override suspend fun book(seats: List<Int>) { delay(wait); if (broken) throw IllegalStateException("no network"); booked += seats; free = free - seats.toSet() }
}
fun picker(api: FakeApi, test: suspend CoroutineScope.(SeatPicker) -> Any?): Any? = runBlocking { val scope = CoroutineScope(coroutineContext + Job()); try { test(SeatPicker(api, scope)) } finally { scope.cancel() } }`;

export const KOTLIN_SERVER = [
  // ---------- 10 The State of an App ----------
  C('c10-search', ['Flow', 'debounce', 'mapLatest'], 'Search While You Type', 'Without this, every letter sends a request, and an old answer can overwrite the new one.',
    'Write `fun results(typed: Flow<String>, search: suspend (String) -> List<String>): Flow<List<String>>`.\n\n- Wait until nothing was typed for **300 ms**.\n- Spaces at the ends don\'t count. If the text is then the same as the last one that was searched, don\'t search again.\n- Fewer than 2 letters: an empty list, **without** calling `search`.\n- If something new is typed while a search is running, the old search is cancelled.\n- If `search` throws an exception, the result is an empty list, and the next search works again.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun results(typed: Flow<String>, search: suspend (String) -> List<String>): Flow<List<String>> {
    // Your code here
    return typed.map { search(it) }
}

fun main() = runBlocking {
    val typed = flow { emit("o"); delay(100); emit("oo"); delay(100); emit("oot"); delay(900) }
    results(typed) { text -> println("search for $text"); delay(50); listOf("Ooty") }.collect { println(it) }
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

fun results(typed: Flow<String>, search: suspend (String) -> List<String>): Flow<List<String>> =
    typed
        .map { it.trim() }
        .debounce(300)
        .distinctUntilChanged()
        .mapLatest { text ->
            if (text.length < 2) return@mapLatest emptyList()
            try {
                search(text)
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                emptyList()
            }
        }

fun main() = runBlocking {
    val typed = flow { emit("o"); delay(100); emit("oo"); delay(100); emit("oot"); delay(900) }
    results(typed) { text -> println("search for $text"); delay(50); listOf("Ooty") }.collect { println(it) }
}
`,
    [T('only one search', 'play(listOf("o" to 100, "oo" to 100, "oot" to 900)) { listOf(it) }', '[["oot"], [["oot"]]]', { more: 'fun play(keys: List<Pair<String, Int>>, search: suspend (String) -> List<String>): Any = runBlocking { val asked = mutableListOf<String>(); val r = results(flow { for ((t, ms) in keys) { emit(t); delay(ms.toLong()) } }) { asked += it; search(it) }.toList(); listOf(asked, r) }' }), T('too short', 'play(listOf("o" to 500, " " to 500)) { listOf(it) }', '[[], [[], []]]'), T('the same text again', 'play(listOf("ooty" to 500, "ooty " to 500, "ooty l" to 500)) { listOf(it) }', '[["ooty", "ooty l"], [["ooty"], ["ooty l"]]]'), T('an old search never comes late', 'play(listOf("salem" to 500, "erode" to 2000)) { delay(if (it == "salem") 1000 else 100); listOf(it) }', '[["salem", "erode"], [["erode"]]]'), T('after an error it goes on', 'play(listOf("bad" to 500, "good" to 500)) { check(it != "bad"); listOf(it) }', '[["bad", "good"], [[], ["good"]]]')],
    ['There is a ready-made step for each sentence: `map`, `debounce`, `distinctUntilChanged`, `mapLatest`.', 'The order counts: first clean the text, then compare.', 'A cancelled search throws a `CancellationException`. Don\'t eat it.'],
    'Four small steps in a row say the whole rule. Without `mapLatest`, the slow answer for "salem" would come after the quick one for "erode" and win.', { difficulty: 'hard' }),
  M('kc-c10-state', ['StateFlow'], 'How Often Does the Screen Draw?', 'A StateFlow is the heart of nearly every Android app. Know what it leaves out.',
    'The collector draws one line for each value it sees. What does this print?', kt`
val state = MutableStateFlow("wait")

fun main() = runBlocking {
    val screen = launch { state.collect { println(it) } }
    yield()
    state.value = "wait"
    state.value = "loading"
    state.value = "ready"
    yield()
    screen.cancel()
}
`,
    ['wait, ready', 'wait, wait, loading, ready', 'wait, loading, ready', 'loading, ready'],
    ['An equal value isn\'t a change.', 'The screen didn\'t run between `loading` and `ready`. What does it find when it gets its turn?'],
    'A `StateFlow` is not a list of events. It holds **one** value: the newest. Equal values are left out, and whoever is slow only sees the latest one. Perfect for a screen, wrong for things that must all be handled (use a `Channel` there).'),
  C('c10-reduce', ['pure functions', 'state', 'copy'], 'One Function Decides Everything', 'If every change goes through one pure function, you can test a whole app without a screen.',
    'The screen for buying tickets has this state: number of tickets, a voucher, and a message. Write `reduce(state: State, event: Event): State`.\n\n- `More` and `Less` change the number by 1. It stays from 1 to 6. If it can\'t change, the message is `at most 6 tickets` or `at least 1 ticket`.\n- `Voucher(code)`: `HALF` (small letters and spaces around it are fine) sets `voucher` to `HALF`. Everything else leaves the voucher as it is and gives the message `unknown code: abc` with the code without spaces around it.\n- `Clear` gives a fresh `State()`.\n- Every event that works removes an old message.\n\n`price(state: State): Int`: 40 for each ticket. With `HALF`, the **cheapest half** is rounded up for the house: 3 tickets cost 40 + 20 + 20, so only every ticket after the first is half.',
    kt`
data class State(val tickets: Int = 1, val voucher: String? = null, val message: String? = null)

sealed interface Event
data object More : Event
data object Less : Event
data object Clear : Event
data class Voucher(val code: String) : Event

fun reduce(state: State, event: Event): State {
    // Your code here
    return state
}

fun price(state: State): Int {
    // Your code here
    return 0
}

fun main() {
    val events = listOf(More, More, Voucher("half"))
    val end = events.fold(State(), ::reduce)
    println(end)
    println(price(end))
}
`, kt`
data class State(val tickets: Int = 1, val voucher: String? = null, val message: String? = null)

sealed interface Event
data object More : Event
data object Less : Event
data object Clear : Event
data class Voucher(val code: String) : Event

fun reduce(state: State, event: Event): State = when (event) {
    More -> if (state.tickets == 6) state.copy(message = "at most 6 tickets") else state.copy(tickets = state.tickets + 1, message = null)
    Less -> if (state.tickets == 1) state.copy(message = "at least 1 ticket") else state.copy(tickets = state.tickets - 1, message = null)
    Clear -> State()
    is Voucher -> {
        val code = event.code.trim()
        if (code.uppercase() == "HALF") state.copy(voucher = "HALF", message = null) else state.copy(message = "unknown code: $code")
    }
}

fun price(state: State): Int =
    if (state.voucher == "HALF") 40 + (state.tickets - 1) * 20 else state.tickets * 40

fun main() {
    val events = listOf(More, More, Voucher("half"))
    val end = events.fold(State(), ::reduce)
    println(end)
    println(price(end))
}
`,
    [T('more', 'reduce(State(), More)', 'State(tickets=2, voucher=null, message=null)'), T('not more than 6', 'reduce(State(tickets = 6), More)', 'State(tickets=6, voucher=null, message=at most 6 tickets)'), T('not less than 1', 'reduce(State(), Less)', 'State(tickets=1, voucher=null, message=at least 1 ticket)'), T('the message goes away', 'reduce(State(tickets = 6, message = "at most 6 tickets"), Less)', 'State(tickets=5, voucher=null, message=null)'), T('a voucher', 'reduce(State(2, null, "old"), Voucher(" half "))', 'State(tickets=2, voucher=HALF, message=null)'), T('a wrong code keeps the good one', 'reduce(State(2, "HALF"), Voucher(" abc "))', 'State(tickets=2, voucher=HALF, message=unknown code: abc)'), T('clear', 'reduce(State(4, "HALF", "x"), Clear)', 'State(tickets=1, voucher=null, message=null)'), T('prices', 'listOf(price(State(3)), price(State(3, "HALF")), price(State(1, "HALF")))', '[120, 80, 40]')],
    ['`when (event)` without `else`: the compiler makes sure that no event is forgotten.', '`state.copy(tickets = …, message = null)` changes two fields at once.', 'For the price, count it on paper for 1, 2 and 3 tickets first.'],
    'State in, event in, new state out. No screen, no waiting, no surprise. `fold` plays a whole afternoon of clicks in one line.'),
  C('c10-picker', ['ViewModel', 'StateFlow', 'coroutines'], 'The Seat Picker', 'This is how the screen logic of a real Android app looks. Only the drawing is missing.',
    'Write the logic of a screen, `class SeatPicker(private val api: SeatApi, private val scope: CoroutineScope)`, with `val state: StateFlow<Screen>`:\n\n- At the start the state is `Loading`, and the free seats are loaded at once. Then it is `Ready(free, chosen = emptyList())`, or `Failed(message)` with the message of the exception.\n- `retry()` loads again, but only in the state `Failed`.\n- `toggle(seat: Int)` puts a free seat into `chosen` or takes it out again. `chosen` is always sorted. At most **3** seats, more are ignored, and so are seats that aren\'t free. In other states nothing happens.\n- `book()` books the chosen seats: the state is `Loading`, then the seats are loaded again. Without chosen seats, nothing happens. If the booking fails: `Failed`.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

interface SeatApi {
    suspend fun free(): List<Int>
    suspend fun book(seats: List<Int>)
}

sealed interface Screen
data object Loading : Screen
data class Ready(val free: List<Int>, val chosen: List<Int>) : Screen
data class Failed(val message: String) : Screen

class SeatPicker(private val api: SeatApi, private val scope: CoroutineScope) {
    private val _state = MutableStateFlow<Screen>(Loading)
    val state: StateFlow<Screen> = _state.asStateFlow()

    // Your code here
    fun retry() {}
    fun toggle(seat: Int) {}
    fun book() {}
}

fun main() = runBlocking {
    val api = object : SeatApi {
        override suspend fun free(): List<Int> { delay(100); return listOf(1, 2, 5) }
        override suspend fun book(seats: List<Int>) = println("booked $seats")
    }
    val picker = SeatPicker(api, this)
    delay(200)
    picker.toggle(5)
    println(picker.state.value)
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.flow.*

interface SeatApi {
    suspend fun free(): List<Int>
    suspend fun book(seats: List<Int>)
}

sealed interface Screen
data object Loading : Screen
data class Ready(val free: List<Int>, val chosen: List<Int>) : Screen
data class Failed(val message: String) : Screen

class SeatPicker(private val api: SeatApi, private val scope: CoroutineScope) {
    private val _state = MutableStateFlow<Screen>(Loading)
    val state: StateFlow<Screen> = _state.asStateFlow()

    init {
        load()
    }

    private fun load(before: suspend () -> Unit = {}) {
        _state.value = Loading
        scope.launch {
            _state.value = try {
                before()
                Ready(api.free(), emptyList())
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                Failed(e.message ?: "unknown error")
            }
        }
    }

    fun retry() {
        if (_state.value is Failed) load()
    }

    fun toggle(seat: Int) = _state.update { now ->
        when {
            now !is Ready || seat !in now.free -> now
            seat in now.chosen -> now.copy(chosen = now.chosen - seat)
            now.chosen.size == 3 -> now
            else -> now.copy(chosen = (now.chosen + seat).sorted())
        }
    }

    fun book() {
        val now = _state.value
        if (now is Ready && now.chosen.isNotEmpty()) load { api.book(now.chosen) }
    }
}

fun main() = runBlocking {
    val api = object : SeatApi {
        override suspend fun free(): List<Int> { delay(100); return listOf(1, 2, 5) }
        override suspend fun book(seats: List<Int>) = println("booked $seats")
    }
    val picker = SeatPicker(api, this)
    delay(200)
    picker.toggle(5)
    println(picker.state.value)
}
`,
    [T('loading, then ready', 'picker(FakeApi(listOf(1, 2))) { p -> val a = p.state.value; delay(200); listOf(a, p.state.value) }', '[Loading, Ready(free=[1, 2], chosen=[])]', { more: SEAT_API }), T('no network, then retry', 'val api = FakeApi(listOf(1), broken = true); picker(api) { p -> delay(200); val a = p.state.value; api.broken = false; p.retry(); val b = p.state.value; delay(200); listOf(a, b, p.state.value) }', '[Failed(message=no network), Loading, Ready(free=[1], chosen=[])]'), T('retry only after an error', 'val api = FakeApi(listOf(1)); picker(api) { p -> p.retry(); delay(200); p.retry(); delay(200); api.loads }', '1'), T('choose, sorted, and take back', 'picker(FakeApi(listOf(1, 2, 3))) { p -> delay(200); p.toggle(3); p.toggle(1); p.toggle(2); p.toggle(1); p.state.value }', 'Ready(free=[1, 2, 3], chosen=[2, 3])'), T('at most three, and only free ones', 'picker(FakeApi(listOf(1, 2, 3, 4))) { p -> delay(200); for (s in listOf(9, 1, 2, 3, 4)) p.toggle(s); p.state.value }', 'Ready(free=[1, 2, 3, 4], chosen=[1, 2, 3])'), T('toggle while loading', 'picker(FakeApi(listOf(1))) { p -> p.toggle(1); p.state.value }', 'Loading'), T('book', 'val api = FakeApi(listOf(1, 2, 3)); picker(api) { p -> delay(200); p.toggle(2); p.book(); val a = p.state.value; delay(500); listOf(api.booked, a, p.state.value) }', '[[[2]], Loading, Ready(free=[1, 3], chosen=[])]'), T('book nothing', 'val api = FakeApi(listOf(1)); picker(api) { p -> delay(200); p.book(); delay(500); listOf(api.booked, api.loads) }', '[[], 1]'), T('a booking that fails', 'val api = FakeApi(listOf(1)); picker(api) { p -> delay(200); p.toggle(1); api.broken = true; p.book(); delay(500); p.state.value }', 'Failed(message=no network)')],
    [],
    'The screen can only be in one of three states, so "loading and an error at the same time" can\'t even be written. The scope comes from outside: on Android it is `viewModelScope`, in a test it is yours.', { difficulty: 'hard', assessment: true }),

  // ---------- 11 A Server ----------
  M('kc-c11-status', ['HTTP', 'status codes'], 'Which Number Fits?', 'The status code is the first thing another program reads. A wrong one costs others hours.',
    'A guest who **is logged in** wants to delete the booking of somebody else. What should the server answer?', '',
    ['403: I know who you are, but you may not do this', '401: log in first', '404 is the only right answer, always', '200 with the text "not allowed"'],
    ['401 means: I don\'t know who you are.', 'Would it help to log in again?'],
    'Logged in, but without the right: 403. (Some servers answer 404 on purpose, so that nobody learns which bookings exist. That is fine as well, but then for all of them.) A 200 for an error is always wrong, because programs only look at the number.'),
  C('c11-router', ['routing', 'higher-order functions'], 'Your Own Little Router', 'Ktor, Spring, Express: all of them do this first. After writing it once, none of them is magic.',
    'Write `class Router` for the types below:\n\n- `get(pattern) { … }` and `post(pattern) { … }` keep a handler. A pattern has fixed parts and parts in brackets: `/buses/{line}/stops/{no}`.\n- `handle(request)` calls the first handler (in the order of adding) whose method and pattern fit. The values of the parts in brackets are in `params`.\n- No pattern fits the path: `Response(404, "not found")`. One fits, but not with this method: `Response(405, "method not allowed")`.\n- If a handler throws an `IllegalArgumentException`: `Response(400, message)`. Every other exception: `Response(500, "internal error")`. The message of that one must **not** go out.\n- A `/` at the end of the path makes no difference. An empty part in the path never fits a bracket.',
    kt`
data class Request(val method: String, val path: String, val body: String = "")
data class Response(val status: Int, val body: String)
typealias Handler = (request: Request, params: Map<String, String>) -> Response

class Router {
    fun get(pattern: String, handler: Handler) {
        // Your code here
    }

    fun post(pattern: String, handler: Handler) {
        // Your code here
    }

    fun handle(request: Request): Response {
        // Your code here
        return Response(404, "not found")
    }
}

fun main() {
    val app = Router()
    app.get("/buses/{line}") { _, params -> Response(200, "bus \${params["line"]}") }
    println(app.handle(Request("GET", "/buses/1C")))
    println(app.handle(Request("GET", "/trains")))
}
`, kt`
data class Request(val method: String, val path: String, val body: String = "")
data class Response(val status: Int, val body: String)
typealias Handler = (request: Request, params: Map<String, String>) -> Response

class Router {
    private class Route(val method: String, val parts: List<String>, val handler: Handler)

    private val routes = mutableListOf<Route>()

    fun get(pattern: String, handler: Handler) = add("GET", pattern, handler)
    fun post(pattern: String, handler: Handler) = add("POST", pattern, handler)

    private fun add(method: String, pattern: String, handler: Handler) {
        routes += Route(method, split(pattern), handler)
    }

    private fun split(path: String) = path.trimEnd('/').split("/")

    private fun match(parts: List<String>, path: List<String>): Map<String, String>? {
        if (parts.size != path.size) return null
        val params = mutableMapOf<String, String>()
        for ((part, value) in parts.zip(path)) {
            if (part.startsWith("{")) {
                if (value.isEmpty()) return null
                params[part.removeSurrounding("{", "}")] = value
            } else if (part != value) {
                return null
            }
        }
        return params
    }

    fun handle(request: Request): Response {
        val path = split(request.path)
        val fitting = routes.mapNotNull { route -> match(route.parts, path)?.let { route to it } }
        if (fitting.isEmpty()) return Response(404, "not found")
        val (route, params) = fitting.firstOrNull { it.first.method == request.method } ?: return Response(405, "method not allowed")
        return try {
            route.handler(request, params)
        } catch (e: IllegalArgumentException) {
            Response(400, e.message ?: "bad request")
        } catch (e: Exception) {
            Response(500, "internal error")
        }
    }
}

fun main() {
    val app = Router()
    app.get("/buses/{line}") { _, params -> Response(200, "bus \${params["line"]}") }
    println(app.handle(Request("GET", "/buses/1C")))
    println(app.handle(Request("GET", "/trains")))
}
`,
    [T('a part in brackets', 'app.handle(Request("GET", "/buses/1C/stops/3"))', 'Response(status=200, body=1C 3)', { more: 'val app = Router().apply { get("/") { _, _ -> Response(200, "home") }; get("/buses/new") { _, _ -> Response(200, "form") }; get("/buses/{line}") { _, p -> Response(200, "bus ${p["line"]}") }; post("/buses") { r, _ -> require(r.body.isNotEmpty()) { "body is missing" }; Response(201, r.body) }; get("/buses/{line}/stops/{no}") { _, p -> Response(200, "${p["line"]} ${p["no"]}") }; get("/crash") { _, _ -> error("password of the database: 1234") } }' }), T('the first one wins', 'listOf(app.handle(Request("GET", "/buses/new")), app.handle(Request("GET", "/buses/70")))', '[Response(status=200, body=form), Response(status=200, body=bus 70)]'), T('home, and a slash at the end', 'listOf(app.handle(Request("GET", "/")).body, app.handle(Request("GET", "/buses/70/")).body)', '["home", "bus 70"]'), T('not found', 'listOf("/trains", "/buses/1/stops", "/buses//stops/1").map { app.handle(Request("GET", it)).status }', '[404, 404, 404]'), T('the wrong method', 'listOf(app.handle(Request("DELETE", "/buses/70")), app.handle(Request("GET", "/buses")))', '[Response(status=405, body=method not allowed), Response(status=405, body=method not allowed)]'), T('post', 'app.handle(Request("POST", "/buses", "80"))', 'Response(status=201, body=80)'), T('a bad request', 'app.handle(Request("POST", "/buses"))', 'Response(status=400, body=body is missing)'), T('a crash tells nothing', 'app.handle(Request("GET", "/crash"))', 'Response(status=500, body=internal error)')],
    ['Cut pattern and path at `/`. They fit when they have the same number of parts, and each part fits.', 'First find all routes whose path fits. None: 404. None with this method: 405.', '`part.removeSurrounding("{", "}")` gives the name in the brackets.'],
    'A router is a list of patterns and functions, no more. In Ktor you write `get("/buses/{line}") { … }`, and inside of it happens what you just wrote.', { difficulty: 'hard' }),
  S('c11-block', ['coroutines', 'blocking'], 'The Server That Stands Still', 'One wrong line can stop all guests, not only one.',
    'This Ktor server is quick with one guest. With 50 guests at once, **all** requests get slow, also the ones for `/`. Which line is the reason?', kt`
routing {
    get("/") {
        call.respondText("welcome")
    }
    get("/report") {
        val rows = withContext(Dispatchers.IO) { db.load() }
        val pdf = makePdf(rows)
        Thread.sleep(2000) // give the printer some time
        printer.send(pdf)
        call.respondText("printed", status = HttpStatusCode.Accepted)
    }
}
`, 7,
    ['A server with coroutines has only a few threads for all guests.', '`delay` pauses the coroutine. What does the other one do?'],
    '`Thread.sleep` holds the thread itself, and there are only about as many as the computer has cores. `delay(2000)` would set the thread free for others. For old code that blocks, like the database here, there is `withContext(Dispatchers.IO)`.'),
  C('c11-api', ['REST', 'validation', 'status codes'], 'The Booking API', 'Creating, reading, changing, deleting, with the right answer in every case: this is daily work.',
    'Write `class BookingApi(private val seats: Int)` with `fun handle(method: String, path: String, form: Map<String, String> = emptyMap()): Response`.\n\n| Request | Answer |\n|---|---|\n| `POST /bookings` with `name` and `seats` | 201 and the new booking |\n| `GET /bookings` | 200 and all bookings, joined with `; `. With `name=ana` in the form only the ones with this text in the name, big or small letters don\'t matter |\n| `GET /bookings/3` | 200 and the booking |\n| `DELETE /bookings/3` | 204 and an empty text |\n\n- A booking is shown as `#3 Ana 2`. Numbers start at 1 and are never used again.\n- No name or only spaces, or `seats` isn\'t a whole number of 1 or more: 422 and the text `name, seats` with all wrong fields.\n- Not enough free seats: 409 and `only 1 left`. A deleted booking sets its seats free.\n- An unknown number or path: 404 `not found`. A known path with another method: 405 `method not allowed`.',
    kt`
data class Response(val status: Int, val body: String)

class BookingApi(private val seats: Int) {
    fun handle(method: String, path: String, form: Map<String, String> = emptyMap()): Response {
        // Your code here
        return Response(404, "not found")
    }
}

fun main() {
    val api = BookingApi(10)
    println(api.handle("POST", "/bookings", mapOf("name" to "Ana", "seats" to "2")))
    println(api.handle("GET", "/bookings/1"))
}
`, kt`
data class Response(val status: Int, val body: String)

class BookingApi(private val seats: Int) {
    private data class Booking(val id: Int, val name: String, val seats: Int) {
        override fun toString() = "#$id $name $seats"
    }

    private val bookings = linkedMapOf<Int, Booking>()
    private var lastId = 0

    fun handle(method: String, path: String, form: Map<String, String> = emptyMap()): Response {
        if (path == "/bookings") {
            return when (method) {
                "GET" -> list(form["name"].orEmpty())
                "POST" -> create(form)
                else -> NOT_ALLOWED
            }
        }
        val id = path.removePrefix("/bookings/").toIntOrNull()
        val booking = bookings[id] ?: return NOT_FOUND
        return when (method) {
            "GET" -> Response(200, booking.toString())
            "DELETE" -> {
                bookings.remove(booking.id)
                Response(204, "")
            }
            else -> NOT_ALLOWED
        }
    }

    private fun list(name: String) =
        Response(200, bookings.values.filter { it.name.contains(name, ignoreCase = true) }.joinToString("; "))

    private fun create(form: Map<String, String>): Response {
        val name = form["name"]?.trim().orEmpty()
        val wanted = form["seats"]?.trim()?.toIntOrNull()?.takeIf { it > 0 }
        if (name.isEmpty() || wanted == null) {
            return Response(422, listOfNotNull("name".takeIf { name.isEmpty() }, "seats".takeIf { wanted == null }).joinToString(", "))
        }
        val left = seats - bookings.values.sumOf { it.seats }
        if (wanted > left) return Response(409, "only $left left")
        val booking = Booking(++lastId, name, wanted)
        bookings[booking.id] = booking
        return Response(201, booking.toString())
    }

    private companion object {
        val NOT_FOUND = Response(404, "not found")
        val NOT_ALLOWED = Response(405, "method not allowed")
    }
}

fun main() {
    val api = BookingApi(10)
    println(api.handle("POST", "/bookings", mapOf("name" to "Ana", "seats" to "2")))
    println(api.handle("GET", "/bookings/1"))
}
`,
    [T('create', 'val a = BookingApi(5); listOf(a.add(" Ana ", "2"), a.add("Bo", "3"))', '[Response(status=201, body=#1 Ana 2), Response(status=201, body=#2 Bo 3)]', { more: 'fun BookingApi.add(name: String, seats: String) = handle("POST", "/bookings", mapOf("name" to name, "seats" to seats))' }), T('one and all', 'val a = BookingApi(9); a.add("Ana", "2"); a.add("Bo", "1"); listOf(a.handle("GET", "/bookings/2"), a.handle("GET", "/bookings"))', '[Response(status=200, body=#2 Bo 1), Response(status=200, body=#1 Ana 2; #2 Bo 1)]'), T('search', 'val a = BookingApi(9); a.add("Ana", "2"); a.add("Bo", "1"); a.add("Susana", "1"); a.handle("GET", "/bookings", mapOf("name" to "ANA")).body', '"#1 Ana 2; #3 Susana 1"'), T('nothing yet', 'BookingApi(9).handle("GET", "/bookings")', 'Response(status=200, body=)'), T('wrong fields', 'val a = BookingApi(9); listOf(a.handle("POST", "/bookings"), a.add("Ana", "0"), a.add("Ana", "two"), a.add(" ", "1"))', '[Response(status=422, body=name, seats), Response(status=422, body=seats), Response(status=422, body=seats), Response(status=422, body=name)]'), T('not enough seats', 'val a = BookingApi(3); a.add("Ana", "2"); listOf(a.add("Bo", "2"), a.add("Bo", "1"), a.add("Cy", "1")).map { it.body }', '["only 1 left", "#2 Bo 1", "only 0 left"]'), T('delete sets seats free, the number stays used', 'val a = BookingApi(2); a.add("Ana", "2"); val d = a.handle("DELETE", "/bookings/1"); listOf(d, a.handle("DELETE", "/bookings/1").status, a.add("Bo", "2").body)', '[Response(status=204, body=), 404, "#2 Bo 2"]'), T('unknown paths and methods', 'val a = BookingApi(2); a.add("Ana", "1"); listOf(a.handle("GET", "/bookings/9"), a.handle("GET", "/bookings/x"), a.handle("GET", "/x"), a.handle("GET", "/"), a.handle("PUT", "/bookings"), a.handle("POST", "/bookings/1")).map { it.status }', '[404, 404, 404, 404, 405, 405]')],
    [],
    'Every wrong case has its own answer, and only at the very end something is changed. Check, check, check, change: like this, a half-finished booking can\'t happen.', { difficulty: 'hard', assessment: true }),
  C('c11-session', ['sessions', 'security', 'time'], 'Login With Sessions', 'Login is the part where mistakes hurt the most. So build one yourself, with all the little rules.',
    'Write `class Sessions(private val users: Users, private val clock: () -> Long, private val newToken: () -> String)`. Times are in minutes.\n\n- `login(name: String, password: String): String?` returns a new token, or `null` if the name or the password is wrong. `Users.check` compares the password.\n- After **5 wrong** tries in a row, this name is locked for 15 minutes: `null`, even with the right password, and `Users.check` isn\'t called. A right login sets the count back to 0. After the 15 minutes the count starts new. Names are compared without big and small letters.\n- `user(token: String?): String?` gives the name (as it was typed at the login), or `null`. A session ends when it wasn\'t used for **30** minutes; each use makes it longer.\n- `logout(token: String)` ends a session at once.',
    kt`
interface Users {
    fun check(name: String, password: String): Boolean
}

class Sessions(private val users: Users, private val clock: () -> Long, private val newToken: () -> String) {
    // Your code here
    fun login(name: String, password: String): String? = null
    fun user(token: String?): String? = null
    fun logout(token: String) {}
}

fun main() {
    val users = object : Users {
        override fun check(name: String, password: String) = name.lowercase() == "devi" && password == "bus-70"
    }
    var time = 0L
    var n = 0
    val sessions = Sessions(users, { time }, { "token\${++n}" })
    val token = sessions.login("Devi", "bus-70")
    println(token)
    println(sessions.user(token))
}
`, kt`
interface Users {
    fun check(name: String, password: String): Boolean
}

class Sessions(private val users: Users, private val clock: () -> Long, private val newToken: () -> String) {
    private class Session(val name: String, var lastUse: Long)
    private class Tries(var wrong: Int = 0, var lockedUntil: Long = 0)

    private val sessions = mutableMapOf<String, Session>()
    private val tries = mutableMapOf<String, Tries>()

    fun login(name: String, password: String): String? {
        val now = clock()
        val own = tries.getOrPut(name.lowercase()) { Tries() }
        if (now < own.lockedUntil) return null
        if (!users.check(name, password)) {
            own.wrong++
            if (own.wrong == 5) {
                own.wrong = 0
                own.lockedUntil = now + 15
            }
            return null
        }
        tries.remove(name.lowercase())
        return newToken().also { sessions[it] = Session(name, now) }
    }

    fun user(token: String?): String? {
        val session = sessions[token] ?: return null
        val now = clock()
        if (now - session.lastUse >= 30) {
            sessions.remove(token)
            return null
        }
        session.lastUse = now
        return session.name
    }

    fun logout(token: String) {
        sessions.remove(token)
    }
}

fun main() {
    val users = object : Users {
        override fun check(name: String, password: String) = name.lowercase() == "devi" && password == "bus-70"
    }
    var time = 0L
    var n = 0
    val sessions = Sessions(users, { time }, { "token\${++n}" })
    val token = sessions.login("Devi", "bus-70")
    println(token)
    println(sessions.user(token))
}
`,
    [T('login', 'val d = Desk(); val t = d.s.login("Devi", "ok"); listOf(t, d.s.user(t))', '["t1", "Devi"]', { more: 'class Desk { var time = 0L; var n = 0; var asked = 0; val s = Sessions(object : Users { override fun check(name: String, password: String): Boolean { asked++; return name.lowercase() in setOf("devi", "ravi") && password == "ok" } }, { time }, { "t${++n}" }); fun wrong(times: Int, name: String = "Devi") = repeat(times) { s.login(name, "no") } }' }), T('wrong name, wrong password, no token', 'val d = Desk(); listOf(d.s.login("Devi", "no"), d.s.login("Eve", "ok"), d.s.user(null), d.s.user("t1"))', '[null, null, null, null]'), T('two logins', 'val d = Desk(); listOf(d.s.login("Devi", "ok"), d.s.login("Ravi", "ok"), d.s.user("t1"), d.s.user("t2"))', '["t1", "t2", "Devi", "Ravi"]'), T('29 and 30 minutes', 'val d = Desk(); d.s.login("Devi", "ok"); d.time = 29; val a = d.s.user("t1"); d.time = 58; val b = d.s.user("t1"); d.time = 88; listOf(a, b, d.s.user("t1"))', '["Devi", "Devi", null]'), T('logout', 'val d = Desk(); d.s.login("Devi", "ok"); d.s.logout("t1"); d.s.user("t1")', 'null'), T('four wrong ones are forgiven', 'val d = Desk(); d.wrong(4); val a = d.s.login("Devi", "ok"); d.wrong(4); listOf(a, d.s.login("Devi", "ok"))', '["t1", "t2"]'), T('locked after five', 'val d = Desk(); d.wrong(5); d.time = 14; val a = d.s.login("DEVI", "ok"); val asked = d.asked; d.time = 15; listOf(a, asked, d.s.login("Devi", "ok"))', '[null, 5, "t1"]'), T('others are not locked', 'val d = Desk(); d.wrong(5); d.s.login("Ravi", "ok")', '"t1"'), T('after the lock the count is new', 'val d = Desk(); d.wrong(5); d.time = 20; d.wrong(4); d.s.login("Devi", "ok")', '"t1"'), T('locked a second time', 'val d = Desk(); d.wrong(5); d.time = 20; d.wrong(5); d.s.login("Devi", "ok")', 'null')],
    ['You need two maps: one for the sessions, one for the wrong tries.', 'Write down for a session when it was used last, and for a lock when it ends.', 'Decide in `login` in this order: locked? right? If not, count.'],
    'The clock and the tokens come from outside, so a test can play half an hour in no time. On a real server, take `SecureRandom` for tokens, and a slow hash like bcrypt or Argon2 for the passwords.', { difficulty: 'hard' }),

  // ---------- 12 Build It Alone ----------
  C('c12-report', ['project', 'parsing', 'input'], 'Project: The Report of the Night', 'From a text file to a clear answer: this is the first program you\'ll write for somebody at work.',
    'The input has one line for each trip: `line;planned;real;people`, with times like `23:50`. A trip can end after midnight, so `23:50;00:10` is **20 minutes late**. No bus is more than 6 hours late, and no bus comes early: treat everything else as broken.\n\nPrint for each line, sorted by the average delay (longest first, then by name):\n\n```\n1C: 2 trips, 35 people, 12.5 min late on average, worst 23:50\n```\n\n- `worst` is the **planned** time of the trip with the biggest delay. If two are equal, the first one of the input.\n- The average has one digit after the dot.\n- At the end: `broken: 2`, only if there are broken lines. A line is also broken if it hasn\'t four parts, a time isn\'t right (`24:00`, `7:5`), or the number of people is no whole number of 0 or more. Empty lines are ignored.\n- No good line at all: print only `no trips`, and `broken: …` if needed.\n\nThis time you start with an empty file. Make a plan with small functions first.',
    kt`
fun main() {
    // Your code here
    println("no trips")
}
`, kt`
data class Trip(val line: String, val planned: String, val delay: Int, val people: Int)

fun minutes(text: String): Int? {
    val (h, m) = Regex("(\\d\\d):(\\d\\d)").matchEntire(text)?.destructured ?: return null
    return if (h.toInt() < 24 && m.toInt() < 60) h.toInt() * 60 + m.toInt() else null
}

fun parse(text: String): Trip? {
    val parts = text.split(";").map { it.trim() }
    if (parts.size != 4 || parts[0].isEmpty()) return null
    val planned = minutes(parts[1]) ?: return null
    val real = minutes(parts[2]) ?: return null
    val people = parts[3].toIntOrNull()?.takeIf { it >= 0 } ?: return null
    val delay = (real - planned).mod(24 * 60)
    return if (delay <= 6 * 60) Trip(parts[0], parts[1], delay, people) else null
}

fun report(line: String, trips: List<Trip>): String {
    val average = trips.map { it.delay }.average()
    val worst = trips.maxBy { it.delay }.planned
    return "$line: \${trips.size} trips, \${trips.sumOf { it.people }} people, \${"%.1f".format(average)} min late on average, worst $worst"
}

fun main() {
    val lines = generateSequence(::readlnOrNull).filter { it.isNotBlank() }.toList()
    val trips = lines.mapNotNull(::parse)
    val broken = lines.size - trips.size
    if (trips.isEmpty()) println("no trips")
    trips.groupBy { it.line }.entries
        .sortedWith(compareByDescending<Map.Entry<String, List<Trip>>> { (_, own) -> own.map { it.delay }.average() }.thenBy { it.key })
        .forEach { (line, own) -> println(report(line, own)) }
    if (broken > 0) println("broken: $broken")
}
`,
    [O('over midnight', '1C;23:50;00:10;20\n1C;06:00;06:05;15\n', '1C: 2 trips, 35 people, 12.5 min late on average, worst 23:50'), O('the longest delay first', 'a;10:00;10:01;1\nc;10:00;10:09;1\nb;10:00;10:09;0\n', 'b: 1 trips, 0 people, 9.0 min late on average, worst 10:00\nc: 1 trips, 1 people, 9.0 min late on average, worst 10:00\na: 1 trips, 1 people, 1.0 min late on average, worst 10:00'), O('the first of two worst ones', 'a;10:00;10:10;1\na;11:00;11:10;1\na;12:00;12:00;1\n', 'a: 3 trips, 3 people, 6.7 min late on average, worst 10:00'), O('broken lines', 'a;10:00;10:10;1\na;24:00;00:10;1\na;7:5;07:10;1\na;10:00;10:10;-1\na;10:00;10:10\na;10:10;10:00;4\n\n;10:00;10:10;1\n', 'a: 1 trips, 1 people, 10.0 min late on average, worst 10:00\nbroken: 6'), O('exactly six hours', 'a;20:00;02:00;1\na;20:00;02:01;1\n', 'a: 1 trips, 1 people, 360.0 min late on average, worst 20:00\nbroken: 1'), O('nothing good', 'hello\n', 'no trips\nbroken: 1'), O('nothing at all', '', 'no trips')],
    [],
    'One function reads a time, one a line, one writes a line of the report, and `main` only connects them. Each can be tested alone, and each fits on a small piece of paper.', { difficulty: 'hard', assessment: true, demoInput: '1C;23:50;00:10;20\n1C;06:00;06:05;15\n70;07:00;07:03;40\nrain\n' }),
  C('c12-workshop', ['project', 'coroutines', 'channels'], 'Project: The Workshop Never Sleeps', 'A queue with workers is in every bigger system: mails, videos, payments.',
    'Write `class Workshop(scope: CoroutineScope, workers: Int, private val repair: suspend (String) -> Unit)`.\n\n- `submit(bus: String): Boolean` puts a bus into the line and comes back at once. `false` if this bus is waiting or being repaired already, or after `close()`.\n- `workers` mechanics work at the same time, first come, first served.\n- If `repair` throws an exception, it is tried again with the same mechanic after 100, then after 200 ms. After **three** failed tries the bus is given up.\n- `report(): Map<String, String>` has every bus that was ever submitted, in the order of the first `submit`: `waiting`, `in repair`, `done` or `failed: ` and the last message. A bus that is done or failed can be submitted again.\n- `suspend fun close()` takes no more buses and comes back when everything that is in the line has been handled.\n\nAn exception in one repair must never stop a mechanic.',
    kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

class Workshop(scope: CoroutineScope, workers: Int, private val repair: suspend (String) -> Unit) {
    // Your code here
    fun submit(bus: String): Boolean = false
    fun report(): Map<String, String> = emptyMap()
    suspend fun close() {}
}

fun main() = runBlocking {
    val shop = Workshop(this, 2) { bus -> delay(100); if (bus == "9") error("no parts") }
    for (bus in listOf("1C", "9", "70")) shop.submit(bus)
    delay(50)
    println(shop.report())
    shop.close()
    println(shop.report())
}
`, kt`
import kotlinx.coroutines.*
import kotlinx.coroutines.channels.*

class Workshop(scope: CoroutineScope, workers: Int, private val repair: suspend (String) -> Unit) {
    private val line = Channel<String>(Channel.UNLIMITED)
    private val states = linkedMapOf<String, String>()
    private var open = true

    private val mechanics = List(workers) {
        scope.launch {
            for (bus in line) {
                states[bus] = "in repair"
                states[bus] = handle(bus)
            }
        }
    }

    private suspend fun handle(bus: String): String {
        var message = ""
        for (wait in listOf(100L, 200L, 0L)) {
            try {
                repair(bus)
                return "done"
            } catch (e: CancellationException) {
                throw e
            } catch (e: Exception) {
                message = "failed: \${e.message}"
            }
            delay(wait)
        }
        return message
    }

    fun submit(bus: String): Boolean {
        if (!open || states[bus] in setOf("waiting", "in repair")) return false
        states[bus] = "waiting"
        line.trySend(bus)
        return true
    }

    fun report(): Map<String, String> = states.toMap()

    suspend fun close() {
        open = false
        line.close()
        mechanics.joinAll()
    }
}

fun main() = runBlocking {
    val shop = Workshop(this, 2) { bus -> delay(100); if (bus == "9") error("no parts") }
    for (bus in listOf("1C", "9", "70")) shop.submit(bus)
    delay(50)
    println(shop.report())
    shop.close()
    println(shop.report())
}
`,
    [T('in work and waiting', 'runBlocking { val w = Workshop(this, 2) { delay(100) }; for (b in listOf("a", "b", "c")) w.submit(b); delay(50); val r = w.report(); w.close(); listOf(r, w.report()) }', '[{"a"="in repair", "b"="in repair", "c"="waiting"}, {"a"="done", "b"="done", "c"="done"}]'), T('tried three times, with breaks', 'runBlocking { val log = mutableListOf<String>(); var n = 0; val w = Workshop(this, 1) { n++; log += "try $n"; error("no $n") }; w.submit("a"); delay(50); log += "50"; delay(100); log += "150"; delay(100); log += "250"; w.close(); listOf(log, w.report()) }', '[["try 1", "50", "try 2", "150", "250", "try 3"], {"a"="failed: no 3"}]'), T('a second try can help', 'runBlocking { var n = 0; val w = Workshop(this, 1) { if (++n < 3) error("x") }; w.submit("a"); w.close(); listOf(n, w.report()) }', '[3, {"a"="done"}]'), T('a failure doesn\'t stop the mechanic', 'runBlocking { val w = Workshop(this, 1) { if (it == "a") error("x") }; w.submit("a"); w.submit("b"); w.close(); w.report() }', '{"a"="failed: x", "b"="done"}'), T('not twice at the same time', 'runBlocking { val w = Workshop(this, 1) { delay(100) }; val a = w.submit("a"); val b = w.submit("a"); delay(50); val c = w.submit("a"); delay(100); val d = w.submit("a"); w.close(); listOf(a, b, c, d) }', '[true, false, false, true]'), T('closed', 'runBlocking { val w = Workshop(this, 1) { }; w.close(); listOf(w.submit("a"), w.report()) }', '[false, {}]'), T('two mechanics are quicker', 'runBlocking { val w = Workshop(this, 2) { delay(100) }; repeat(6) { w.submit("b$it") }; withTimeoutOrNull(350) { w.close(); "in time" } }', '"in time"'), T('it stops with its scope', 'runBlocking { val s = CoroutineScope(coroutineContext + Job()); var n = 0; val w = Workshop(s, 1) { delay(100); n++ }; w.submit("a"); delay(50); s.cancel(); delay(500); n }', '0')],
    [],
    'The channel shares the work fairly, and closing it is the sign to go home. The state of every bus stands in exactly one place, so the report can\'t disagree with the work.', { difficulty: 'hard', assessment: true }),
  C('c12-office', ['project', 'design', 'time'], 'Project: The Ticket Office', 'The last one. A small system with rules that touch each other, and nobody tells you how to build it.',
    'Write `class TicketOffice(private val clock: () -> Long)`. Times are in minutes.\n\n- `addTrip(id: String, seats: Int, priceRupees: Int)`. An id that exists already throws an `IllegalArgumentException`.\n- `reserve(trip: String, seats: Int): String` keeps seats for **10** minutes and returns `R1`, `R2` … Unknown trip: `IllegalArgumentException`. Fewer than 1 seat: `IllegalArgumentException`. Not enough free seats: `IllegalStateException("only 2 left")`.\n- `pay(reservation: String, rupees: Int): Int` returns the change. Too little money: `IllegalStateException("20 missing")`, and the reservation stays. Unknown, over (exactly after 10 minutes) or already paid: `IllegalStateException("no such reservation")`. From **5** seats on, the price of this reservation is 10 % lower (rounded down to whole rupees for the guest: 10 % off 45 is 40).\n- `cancel(reservation: String): Int` for a paid one gives the money back that was paid for it (without the change), for an unpaid one 0. The seats are free again. Unknown, over or already cancelled: `IllegalStateException("no such reservation")`.\n- `free(trip: String): Int` and `income(): Int` (what stays in the till).\n\nReservations that are over set their seats free by themselves.',
    kt`
class TicketOffice(private val clock: () -> Long) {
    // Your code here
    fun addTrip(id: String, seats: Int, priceRupees: Int) {}
    fun reserve(trip: String, seats: Int): String = ""
    fun pay(reservation: String, rupees: Int): Int = 0
    fun cancel(reservation: String): Int = 0
    fun free(trip: String): Int = 0
    fun income(): Int = 0
}

fun main() {
    var time = 0L
    val office = TicketOffice { time }
    office.addTrip("ooty-9", 10, 120)
    val r = office.reserve("ooty-9", 2)
    println("$r, change \${office.pay(r, 500)}, free \${office.free("ooty-9")}, income \${office.income()}")
}
`, kt`
class TicketOffice(private val clock: () -> Long) {
    private class Trip(val seats: Int, val price: Int)
    private data class Reservation(val trip: String, val seats: Int, val price: Int, val until: Long, val paid: Boolean = false)

    private val trips = mutableMapOf<String, Trip>()
    private val reservations = mutableMapOf<String, Reservation>()
    private var count = 0

    private fun isAlive(r: Reservation) = r.paid || clock() < r.until
    private fun trip(id: String) = requireNotNull(trips[id]) { "no trip $id" }
    private fun find(id: String) = checkNotNull(reservations[id]?.takeIf(::isAlive)) { "no such reservation" }

    fun addTrip(id: String, seats: Int, priceRupees: Int) {
        require(id !in trips) { "trip $id exists" }
        trips[id] = Trip(seats, priceRupees)
    }

    fun free(trip: String): Int =
        trip(trip).seats - reservations.values.filter { it.trip == trip && isAlive(it) }.sumOf { it.seats }

    fun reserve(trip: String, seats: Int): String {
        require(seats > 0) { "seats must be 1 or more" }
        val left = free(trip)
        check(seats <= left) { "only $left left" }
        val full = trip(trip).price * seats
        val price = if (seats >= 5) full * 9 / 10 else full
        return "R\${++count}".also { reservations[it] = Reservation(trip, seats, price, clock() + 10) }
    }

    fun pay(reservation: String, rupees: Int): Int {
        val r = find(reservation)
        check(!r.paid) { "no such reservation" }
        check(rupees >= r.price) { "\${r.price - rupees} missing" }
        reservations[reservation] = r.copy(paid = true)
        return rupees - r.price
    }

    fun cancel(reservation: String): Int {
        val r = find(reservation)
        reservations.remove(reservation)
        return if (r.paid) r.price else 0
    }

    fun income(): Int = reservations.values.filter { it.paid }.sumOf { it.price }
}

fun main() {
    var time = 0L
    val office = TicketOffice { time }
    office.addTrip("ooty-9", 10, 120)
    val r = office.reserve("ooty-9", 2)
    println("$r, change \${office.pay(r, 500)}, free \${office.free("ooty-9")}, income \${office.income()}")
}
`,
    [T('reserve and pay', 'val d = Till(); val r = d.o.reserve("a", 2); listOf(r, d.o.free("a"), d.o.pay(r, 100), d.o.income())', '["R1", 8, 10, 90]', { more: 'class Till { var time = 0L; val o = TicketOffice { time }.apply { addTrip("a", 10, 45); addTrip("b", 6, 9) } }\nfun why(block: () -> Any?): String = try { "no error: ${block()}" } catch (e: IllegalArgumentException) { "argument" } catch (e: IllegalStateException) { "${e.message}" }' }), T('too little money', 'val d = Till(); val r = d.o.reserve("a", 1); listOf(why { d.o.pay(r, 25) }, d.o.income(), d.o.pay(r, 45))', '["20 missing", 0, 0]'), T('paid twice', 'val d = Till(); val r = d.o.reserve("a", 1); d.o.pay(r, 45); listOf(why { d.o.pay(r, 45) }, d.o.income())', '["no such reservation", 45]'), T('not enough seats', 'val d = Till(); d.o.reserve("a", 8); listOf(why { d.o.reserve("a", 3) }, d.o.reserve("a", 2), why { d.o.reserve("a", 1) })', '["only 2 left", "R2", "only 0 left"]'), T('over after 10 minutes', 'val d = Till(); val r = d.o.reserve("a", 4); d.time = 9; val f = d.o.free("a"); d.time = 10; listOf(f, d.o.free("a"), why { d.o.pay(r, 999) }, why { d.o.cancel(r) })', '[6, 10, "no such reservation", "no such reservation"]'), T('paid seats stay', 'val d = Till(); val r = d.o.reserve("a", 4); d.o.pay(r, 180); d.time = 5000; d.o.free("a")', '6'), T('a group pays less', 'val d = Till(); val r = d.o.reserve("b", 5); val s = d.o.reserve("a", 4); listOf(d.o.pay(r, 40), d.o.pay(s, 180))', '[0, 0]'), T('cancel', 'val d = Till(); val r = d.o.reserve("a", 2); d.o.pay(r, 100); val s = d.o.reserve("a", 1); listOf(d.o.cancel(r), d.o.cancel(s), d.o.free("a"), d.o.income(), why { d.o.cancel(r) })', '[90, 0, 10, 0, "no such reservation"]'), T('cancel a paid one much later', 'val d = Till(); val r = d.o.reserve("a", 2); d.o.pay(r, 90); d.time = 999; d.o.cancel(r)', '90'), T('wrong arguments', 'val d = Till(); listOf(why { d.o.addTrip("a", 1, 1) }, why { d.o.reserve("x", 1) }, why { d.o.reserve("a", 0) }, why { d.o.free("x") })', '["argument", "argument", "argument", "argument"]')],
    [],
    'One map of reservations is the only truth. Free seats and income are counted from it, so no order of clicks can bring them out of step. That is the design you should remember from this course.', { difficulty: 'hard', assessment: true }),
  S('kc-c12-review', ['code review', 'coroutines', 'exceptions'], 'Final Check: Review This Code', 'You\'ll read more code than you write. Can you see the line that will hurt?',
    'A colleague asks you to look at this code. When the user leaves the screen, the loading must stop. But it goes on for ever. Which line is the reason?', kt`
class NewsLoader(private val scope: CoroutineScope, private val api: Api) {
    val news = MutableStateFlow<List<String>>(emptyList())

    fun start() = scope.launch {
        while (true) {
            try {
                news.value = api.load()
                delay(60_000)
            } catch (e: Exception) {
                println("next try soon: \${e.message}")
            }
        }
    }
}
`, 8,
    [],
    '`catch (e: Exception)` also catches the `CancellationException`, and the loop goes on. Even worse: after that, every `delay` throws at once, and the loop runs without a break. Throw it again first, or write `while (isActive)` **and** catch only what you expect, like `IOException`.', { assessment: true }),
  M('kc-c12-start', ['planning'], 'Final Check: An Empty File', 'Nobody gives you a starter at work.',
    'You should write a tool that splits the costs of a bus trip among friends. The file is empty. What do you do first?', '',
    ['Write down two or three examples with input and result, also a strange one, then the smallest function that solves the first', 'Look for a library that does it', 'Make all classes, interfaces and folders that could be needed later, so that the code doesn\'t have to be moved again', 'Ask an AI for the whole program and look at it afterwards'],
    [],
    'Examples show what you have not understood yet, and they are your first tests. After that, one small thing that runs beats a big plan. You did it like this in all three projects.', { assessment: true })
];
