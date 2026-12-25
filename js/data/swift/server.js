/** Swift track, chapters 10 to 12. */
import { sw, M, S, C, T, O } from './kit.js';

/** The checks of the seat picker use this fake server. */
const SEAT_API = `actor FakeApi: SeatApi {
    var seats: [Int]; var broken: Bool; var loads = 0; var booked: [[Int]] = []
    init(_ seats: [Int], broken: Bool = false) { self.seats = seats; self.broken = broken }
    func set(broken: Bool) { self.broken = broken }
    func free() async throws -> [Int] { loads += 1; try await Task.sleep(for: .milliseconds(20)); if broken { throw NoNetwork() }; return seats }
    func book(_ list: [Int]) async throws { try await Task.sleep(for: .milliseconds(20)); if broken { throw NoNetwork() }; booked.append(list); seats.removeAll { list.contains($0) } }
}
struct NoNetwork: Error, CustomStringConvertible { let description = "no network" }`;

export const SWIFT_SERVER = [
  // ---------- 10 The State of an App ----------
  M('sw-c10-state', ['SwiftUI', '@State', 'struct'], 'The Button That Does Nothing', 'This is the first wall for everybody who starts with SwiftUI. Behind it stands the idea of the whole framework.',
    'What happens with this view?', sw`
struct Counter: View {
    var tickets = 0

    var body: some View {
        Button("\(tickets) tickets") {
            tickets += 1
        }
    }
}
`,
    ['It does not compile. `tickets` needs `@State` in front of it', 'It works, and each tap shows one more', 'It compiles, but the number on the screen stays 0 after each tap', 'It crashes at the first tap'],
    ['A view is a `struct`. What may a computed property like `body` change in its own struct?', 'Views are thrown away and made new all the time. Where should the number live in the meantime?'],
    'A view is only a description, made new again and again. `@State` puts the number into a place outside that SwiftUI keeps, and each change of it draws the view again.'),
  C('c10-cart', ['enum', 'state', 'struct'], 'One Function Decides Everything', 'When every change goes through one function, you can test an app without ever opening it.',
    'Write `mutating func apply(_ action: Action)` and `var total: Int` of `struct Cart`:\n\n| Action | What it does |\n|---|---|\n| `.add(name, price)` | one more of this snack. If it is there already, its count goes up and the price stays the old one |\n| `.remove(name)` | one less. At 0, the line disappears. An unknown name does nothing |\n| `.coupon(percent)` | sets the discount, but only from 1 to 50 |\n| `.clear` | removes all lines **and** the discount |\n\nThe lines stay in the order in which they came. `total` is the sum minus the discount. The discount is cut down to whole rupees.',
    sw`
enum Action {
    case add(String, Int)
    case remove(String)
    case coupon(Int)
    case clear
}

struct Line: Equatable {
    var name: String
    var price: Int
    var count: Int
}

struct Cart: Equatable {
    var lines: [Line] = []
    var percent = 0

    var total: Int {
        // Your code here
        0
    }

    mutating func apply(_ action: Action) {
        // Your code here
    }
}

var cart = Cart()
for action in [Action.add("Tea", 20), .add("Popcorn", 120), .add("Tea", 20), .coupon(10)] {
    cart.apply(action)
}
print(cart.lines.map { "\($0.count) \($0.name)" }, cart.total)
`, sw`
enum Action {
    case add(String, Int)
    case remove(String)
    case coupon(Int)
    case clear
}

struct Line: Equatable {
    var name: String
    var price: Int
    var count: Int
}

struct Cart: Equatable {
    var lines: [Line] = []
    var percent = 0

    var total: Int {
        let sum = lines.reduce(0) { $0 + $1.price * $1.count }
        return sum - sum * percent / 100
    }

    mutating func apply(_ action: Action) {
        switch action {
        case .add(let name, let price):
            if let i = lines.firstIndex(where: { $0.name == name }) {
                lines[i].count += 1
            } else {
                lines.append(Line(name: name, price: price, count: 1))
            }
        case .remove(let name):
            guard let i = lines.firstIndex(where: { $0.name == name }) else { return }
            lines[i].count -= 1
            if lines[i].count == 0 { lines.remove(at: i) }
        case .coupon(let percent):
            if (1...50).contains(percent) { self.percent = percent }
        case .clear:
            self = Cart()
        }
    }
}

var cart = Cart()
for action in [Action.add("Tea", 20), .add("Popcorn", 120), .add("Tea", 20), .coupon(10)] {
    cart.apply(action)
}
print(cart.lines.map { "\($0.count) \($0.name)" }, cart.total)
`,
    [T('two teas', 'cart(.add("Tea", 20), .add("Popcorn", 120), .add("Tea", 20)).lines', '[Line(name: "Tea", price: 20, count: 2), Line(name: "Popcorn", price: 120, count: 1)]', { more: 'func cart(_ actions: Action...) -> Cart { var c = Cart(); for a in actions { c.apply(a) }; return c }' }), T('the old price stays', 'cart(.add("Tea", 20), .add("Tea", 25)).total', '40'), T('one less', 'cart(.add("Tea", 20), .add("Tea", 20), .remove("Tea")).lines.map { $0.count }', '[1]'), T('the line disappears', 'cart(.add("Tea", 20), .add("Cake", 50), .remove("Tea"), .remove("Tea")).lines.map { $0.name }', '["Cake"]'), T('the discount is cut down', 'cart(.add("Tea", 25), .coupon(10)).total', '23'), T('only 1 to 50', '[0, 1, 50, 51, -5].map { p in cart(.coupon(p)).percent }', '[0, 1, 50, 0, 0]'), T('a wrong coupon keeps the old one', 'cart(.coupon(20), .coupon(90), .coupon(0)).percent', '20'), T('clear', 'cart(.add("Tea", 20), .coupon(10), .clear) == Cart()', 'true')],
    ['`lines.firstIndex(where: { $0.name == name })` finds the line, or gives `nil`.', 'Change the line **in** the list: `lines[i].count += 1`. A copy in a `var` would change only the copy.', 'The discount of 25 rupees with 10 % is 2, not 3. So calculate the discount first and take it off.'],
    'State in, action, state out. The buttons of the app only send actions, so every rule can be tested in a line of code, and each strange state can be repeated.'),
  C('c10-search', ['Task', 'cancellation', 'MainActor'], 'Search While You Type', 'Without this, every letter sends a request, and an old answer can overwrite the new one.',
    'Write `@MainActor final class FilmSearch` with `init(wait: Duration, find: @escaping @Sendable (String) async throws -> [String])` and `private(set) var results: [String] = []`.\n\n`func type(_ text: String)` is called at every letter, with the whole text so far:\n\n- Only when nothing new was typed for the time `wait`, `find` is called with the text, without the spaces at the ends.\n- With fewer than 2 letters, `results` is empty **at once**, and nothing is searched.\n- When something new is typed, the old search doesn\'t count any more, even if its answer comes later. `find` doesn\'t always listen to being cancelled.\n- If `find` throws an error, `results` is empty.',
    sw`
import Foundation

@MainActor final class FilmSearch {
    private(set) var results: [String] = []

    init(wait: Duration, find: @escaping @Sendable (String) async throws -> [String]) {
        // Your code here
    }

    func type(_ text: String) {
        // Your code here
    }
}

let search = FilmSearch(wait: .milliseconds(300)) { text in
    print("search for \(text)")
    return ["Malar"]
}
for text in ["m", "ma", "mal"] { search.type(text) }
try await Task.sleep(for: .milliseconds(500))
print(search.results)
`, sw`
import Foundation

@MainActor final class FilmSearch {
    private(set) var results: [String] = []
    private let wait: Duration
    private let find: @Sendable (String) async throws -> [String]
    private var running: Task<Void, Never>?

    init(wait: Duration, find: @escaping @Sendable (String) async throws -> [String]) {
        self.wait = wait
        self.find = find
    }

    func type(_ text: String) {
        running?.cancel()
        let clean = text.trimmingCharacters(in: .whitespaces)
        guard clean.count >= 2 else {
            results = []
            return
        }
        running = Task {
            try? await Task.sleep(for: wait)
            if Task.isCancelled { return }
            let found = (try? await find(clean)) ?? []
            if Task.isCancelled { return }
            results = found
        }
    }
}

let search = FilmSearch(wait: .milliseconds(300)) { text in
    print("search for \(text)")
    return ["Malar"]
}
for text in ["m", "ma", "mal"] { search.type(text) }
try await Task.sleep(for: .milliseconds(500))
print(search.results)
`,
    [T('only one search', 'let s = Server(); let f = FilmSearch(wait: .milliseconds(30)) { try await s.find($0) }; for t in ["ma", "mal", " mala "] { f.type(t); try await Task.sleep(for: .milliseconds(5)) }; try await Task.sleep(for: .milliseconds(120)); return (await s.asked, f.results)', '(["mala"], ["<mala>"])', { more: 'struct Offline: Error {}\nactor Server { var asked: [String] = []; func find(_ t: String) async throws -> [String] { asked.append(t); if t == "bad" { throw Offline() }; let end = ContinuousClock.now + .milliseconds(t == "slow" ? 150 : 10); while ContinuousClock.now < end { try? await Task.sleep(until: end, clock: .continuous); await Task.yield() }; return ["<" + t + ">"] } }' }), T('too short', 'let s = Server(); let f = FilmSearch(wait: .milliseconds(10)) { try await s.find($0) }; f.type("ma"); try await Task.sleep(for: .milliseconds(80)); f.type("m "); let now = f.results; try await Task.sleep(for: .milliseconds(50)); return (now, f.results, await s.asked)', '([], [], ["ma"])'), T('short text stops the search before', 'let s = Server(); let f = FilmSearch(wait: .milliseconds(30)) { try await s.find($0) }; f.type("ma"); f.type(""); try await Task.sleep(for: .milliseconds(80)); await s.asked.count', '0'), T('an old answer comes late', 'let s = Server(); let f = FilmSearch(wait: .milliseconds(10)) { try await s.find($0) }; f.type("slow"); try await Task.sleep(for: .milliseconds(50)); f.type("quick"); try await Task.sleep(for: .milliseconds(300)); return (await s.asked, f.results)', '(["slow", "quick"], ["<quick>"])'), T('an error, and then it goes on', 'let s = Server(); let f = FilmSearch(wait: .milliseconds(10)) { try await s.find($0) }; f.type("ok"); try await Task.sleep(for: .milliseconds(80)); f.type("bad"); try await Task.sleep(for: .milliseconds(80)); let a = f.results; f.type("good"); try await Task.sleep(for: .milliseconds(80)); return (a, f.results)', '([], ["<good>"])')],
    ['Keep the running `Task` in a property. At every letter: cancel the old one, start a new one.', 'The waiting is `try? await Task.sleep(for: wait)` inside of the task. When it was cancelled, it returns at once, so ask `Task.isCancelled`.', 'After `await find(…)` time has passed. Ask **again** if this task still counts before you touch `results`.'],
    'Cancelling is polite, not a wall: a function that doesn\'t listen still brings its answer. The second question after the `await` is what keeps the old answer out.', { difficulty: 'hard' }),
  C('c10-picker', ['state', 'enum', 'async', 'protocol'], 'The Seat Picker', 'This is the logic behind a real screen: loading, choosing, booking, errors. No hints this time.',
    'Write `@MainActor final class SeatPicker` with `init(api: any SeatApi)` and `private(set) var state: Screen`:\n\n- At the start, `state` is `.loading`. `load()` sets `.loading`, gets the free seats, and then the state is `.ready(free, chosen: [])`, or `.failed` with the text of the error (`"\\(error)"`).\n- `toggle(_ seat: Int)` puts a free seat into `chosen` or takes it out again. `chosen` is always sorted. At most **3** seats, more are ignored, and so are seats that aren\'t free. In other states nothing happens.\n- `book()` books the chosen seats: `.loading`, then the seats are loaded again. Without chosen seats or in another state, nothing happens. If the booking fails: `.failed`, and nothing is loaded.',
    sw`
protocol SeatApi: Sendable {
    func free() async throws -> [Int]
    func book(_ seats: [Int]) async throws
}

enum Screen: Equatable {
    case loading
    case ready([Int], chosen: [Int])
    case failed(String)
}

@MainActor final class SeatPicker {
    private(set) var state = Screen.loading

    init(api: any SeatApi) {
        // Your code here
    }

    func load() async {
        // Your code here
    }

    func toggle(_ seat: Int) {
        // Your code here
    }

    func book() async {
        // Your code here
    }
}
`, sw`
protocol SeatApi: Sendable {
    func free() async throws -> [Int]
    func book(_ seats: [Int]) async throws
}

enum Screen: Equatable {
    case loading
    case ready([Int], chosen: [Int])
    case failed(String)
}

@MainActor final class SeatPicker {
    private(set) var state = Screen.loading
    private let api: any SeatApi

    init(api: any SeatApi) {
        self.api = api
    }

    func load() async {
        await update {}
    }

    func toggle(_ seat: Int) {
        guard case .ready(let free, var chosen) = state, free.contains(seat) else { return }
        if let i = chosen.firstIndex(of: seat) {
            chosen.remove(at: i)
        } else if chosen.count < 3 {
            chosen = (chosen + [seat]).sorted()
        }
        state = .ready(free, chosen: chosen)
    }

    func book() async {
        guard case .ready(_, let chosen) = state, !chosen.isEmpty else { return }
        await update { [api] in try await api.book(chosen) }
    }

    private func update(_ first: @Sendable () async throws -> Void) async {
        state = .loading
        do {
            try await first()
            state = .ready(try await api.free(), chosen: [])
        } catch {
            state = .failed("\(error)")
        }
    }
}
`,
    [T('loading, then ready', 'let p = SeatPicker(api: FakeApi([1, 2])); let a = p.state; async let done: Void = p.load(); await done; return (a, p.state)', '(loading, ready([1, 2], chosen: []))', { more: SEAT_API }), T('no network, then again', 'let api = FakeApi([1], broken: true); let p = SeatPicker(api: api); await p.load(); let a = p.state; await api.set(broken: false); await p.load(); return (a, p.state)', '(failed("no network"), ready([1], chosen: []))'), T('loading is shown again', 'let p = SeatPicker(api: FakeApi([1])); await p.load(); let t = Task { await p.load() }; try await Task.sleep(for: .milliseconds(5)); let now = p.state; await t.value; return now', 'loading'), T('choose, sorted, and take back', 'let p = SeatPicker(api: FakeApi([1, 2, 3])); await p.load(); for s in [3, 1, 2, 1] { p.toggle(s) }; return p.state', 'ready([1, 2, 3], chosen: [2, 3])'), T('at most three, and only free ones', 'let p = SeatPicker(api: FakeApi([1, 2, 3, 4])); await p.load(); for s in [9, 1, 2, 3, 4] { p.toggle(s) }; return p.state', 'ready([1, 2, 3, 4], chosen: [1, 2, 3])'), T('toggle while loading', 'let p = SeatPicker(api: FakeApi([1])); p.toggle(1); return p.state', 'loading'), T('book', 'let api = FakeApi([1, 2, 3]); let p = SeatPicker(api: api); await p.load(); p.toggle(2); await p.book(); return (await api.booked, p.state)', '([[2]], ready([1, 3], chosen: []))'), T('book nothing', 'let api = FakeApi([1]); let p = SeatPicker(api: api); await p.load(); await p.book(); return (await api.booked, await api.loads)', '([], 1)'), T('a booking that fails', 'let api = FakeApi([1]); let p = SeatPicker(api: api); await p.load(); p.toggle(1); await api.set(broken: true); await p.book(); return (p.state, await api.loads)', '(failed("no network"), 1)')],
    [], 'The enum allows only states that make sense: there are no chosen seats while loading. And both ways to the server share one function, so the rule "loading, then ready or failed" exists once.',
    { difficulty: 'hard', assessment: true, demo: 'struct Demo: SeatApi {\n    func free() async throws -> [Int] { [1, 2, 5] }\n    func book(_ seats: [Int]) async throws { print("booked", seats) }\n}\nlet picker = SeatPicker(api: Demo())\nawait picker.load()\npicker.toggle(5)\nprint(picker.state)' }),

  // ---------- 11 A Server ----------
  M('sw-c11-codes', ['HTTP', 'status codes'], 'Which Number Fits?', 'Apps decide by the number, not by the text. A wrong number makes them do the wrong thing.',
    'A logged in guest sends `DELETE /bookings/7`. The booking exists, but it belongs to somebody else. What is the best answer?', '',
    ['`403`, or `404` if nobody should learn that booking 7 exists', '`401`, because the guest isn\'t allowed to', '`200` with the text "not allowed"', '`500`, because the server can\'t do it'],
    ['`401` means: I don\'t know who you are. Is that the case here?', 'Whose fault is it, the client\'s (4xx) or the server\'s (5xx)?'],
    '`401` is for people who aren\'t logged in, `403` for those who are but may not. Many services answer `404`, because `403` tells a stranger that number 7 is taken. `500` is only for our own bugs.'),
  C('c11-router', ['closures', 'Dictionary', 'HTTP'], 'Your Own Little Router', 'Vapor, Express, Spring: inside of all of them is this piece. Once you have built it, they lose their magic.',
    'Write `struct Router` with\n\n- `mutating func on(_ method: String, _ pattern: String, _ handler: @escaping ([String: String]) -> String)`\n- `func handle(_ method: String, _ path: String) -> String`\n\nIn a pattern like `/films/:id/shows/:day`, a part with `:` fits any text, and the handler gets `["id": "7", "day": "2"]`.\n\n- The routes are tried in the order in which they were added.\n- If the path fits a route, but only with another method: `405`. If nothing fits: `404`.\n- A `/` at the end of the path doesn\'t matter: `/films/` is `/films`. The part for a `:` can\'t be empty.',
    sw`
struct Router {
    // Your code here
}
`, sw`
struct Router {
    typealias Handler = ([String: String]) -> String
    private var routes: [(method: String, parts: [Substring], handler: Handler)] = []

    mutating func on(_ method: String, _ pattern: String, _ handler: @escaping Handler) {
        routes.append((method, pattern.split(separator: "/"), handler))
    }

    func handle(_ method: String, _ path: String) -> String {
        var known = false
        let parts = path.hasSuffix("/") ? path.dropLast().split(separator: "/", omittingEmptySubsequences: false).dropFirst() : path.split(separator: "/", omittingEmptySubsequences: false).dropFirst()
        for route in routes {
            guard let values = match(route.parts, Array(parts)) else { continue }
            if route.method == method { return route.handler(values) }
            known = true
        }
        return known ? "405" : "404"
    }

    private func match(_ pattern: [Substring], _ parts: [Substring]) -> [String: String]? {
        guard pattern.count == parts.count else { return nil }
        var values: [String: String] = [:]
        for (wanted, part) in zip(pattern, parts) {
            if wanted.hasPrefix(":") {
                guard !part.isEmpty else { return nil }
                values[String(wanted.dropFirst())] = String(part)
            } else if wanted != part {
                return nil
            }
        }
        return values
    }
}
`,
    [T('a simple path', 'router().handle("GET", "/films")', '"all films"', { more: 'func router() -> Router { var r = Router(); r.on("GET", "/films") { _ in "all films" }; r.on("POST", "/films") { _ in "new film" }; r.on("GET", "/films/new") { _ in "form" }; r.on("GET", "/films/:id") { "film " + $0["id"]! }; r.on("GET", "/films/:id/shows/:day") { v in v.keys.sorted().map { $0 + "=" + v[$0]! }.joined(separator: ",") }; r.on("GET", "/") { _ in "home" }; return r }' }), T('one value', 'router().handle("GET", "/films/7")', '"film 7"'), T('two values', 'router().handle("GET", "/films/7/shows/2")', '"day=2,id=7"'), T('the first route wins', 'router().handle("GET", "/films/new")', '"form"'), T('the method decides', 'router().handle("POST", "/films")', '"new film"'), T('another method', '[router().handle("DELETE", "/films"), router().handle("POST", "/films/7")]', '["405", "405"]'), T('nothing fits', '["/cars", "/films/7/shows", "/films/7/seats/2", "/films/7/shows/2/x"].map { router().handle("GET", $0) }', '["404", "404", "404", "404"]'), T('a slash at the end, and home', '[router().handle("GET", "/films/"), router().handle("GET", "/")]', '["all films", "home"]'), T('an empty value', 'router().handle("GET", "/films//shows/2")', '"404"')],
    ['Split both the pattern and the path at `/` and compare the parts one by one. `zip` walks over two lists at once.', '`split` leaves out empty parts. With `omittingEmptySubsequences: false` you see them, and `/films//shows/2` can be refused.', 'Remember that a route fitted with the wrong method, but go on searching: a later one may fit completely.'],
    'A route is a value: a method, a pattern and a function. Real frameworks add speed and comfort, but the idea is these thirty lines.', { difficulty: 'hard', demo: 'var app = Router()\napp.on("GET", "/films/:id") { "film " + $0["id"]! }\nprint(app.handle("GET", "/films/7"), app.handle("POST", "/films/7"), app.handle("GET", "/cars"))' }),
  M('sw-c11-crash', ['server', 'crash', 'optionals'], 'The Request That Takes Everybody Down', 'In an app, a crash hits one person. In a server, it hits everybody.',
    'A server has 500 guests at the same moment. One of them opens `/films/abc`. What happens?', sw`
app.get("films", ":id") { request in
    let id = Int(request.parameters.get("id")!)!
    return try await films.find(id)
}
`,
    ['The whole server stops, and all 500 guests lose their connection', 'Only this guest gets a `500`', 'Only this guest gets a `404`', 'The request waits forever, and the other guests don\'t notice it'],
    ['`Int("abc")` is `nil`. What does `!` do then?', 'Is a crash an error that somebody can catch?'],
    'A `!` on `nil` isn\'t an error that can be caught: it ends the whole process. In a server, write `guard let id = … else { throw Abort(.badRequest) }`. Then one guest gets a `400`, and nobody else notices.'),
  C('c11-api', ['JSON', 'HTTP', 'Codable', 'validation'], 'The Film API', 'A small API with all its rules: this is what many job interviews ask you to build.',
    'Write `final class FilmApi` with `func handle(_ method: String, _ path: String, _ body: String = "") -> Response`.\n\n| Request | Answer |\n|---|---|\n| `POST /films` with `{"title": "Malar", "minutes": 125}` | 201 and the new film |\n| `GET /films` | 200 and a list of all films, by number |\n| `GET /films/1` | 200 and the film |\n| `DELETE /films/1` | 204 and an empty text |\n\n- A film is shown as `{"id":1,"minutes":125,"title":"Malar"}`: the keys sorted, no spaces. Numbers start at 1 and are never used again.\n- No JSON, or fields of the wrong type or missing: 400 and `{"error":"bad json"}`\n- An empty `title` (spaces don\'t count) or `minutes` not from 1 to 600: 422 and `{"error":"title"}`, `{"error":"minutes"}` or `{"error":"title, minutes"}`\n- An unknown film or path: 404 and `{"error":"not found"}`. A known path with another method: 405 and `{"error":"method not allowed"}`',
    sw`
import Foundation

struct Response: Equatable {
    var status: Int
    var body: String
}

final class FilmApi {
    func handle(_ method: String, _ path: String, _ body: String = "") -> Response {
        // Your code here
        return Response(status: 500, body: "")
    }
}

let api = FilmApi()
print(api.handle("POST", "/films", #"{"title": "Malar", "minutes": 125}"#))
print(api.handle("GET", "/films/1"))
`, sw`
import Foundation

struct Response: Equatable {
    var status: Int
    var body: String
}

final class FilmApi {
    private struct NewFilm: Decodable {
        var title: String
        var minutes: Int
    }
    private struct Film: Encodable {
        var id: Int
        var title: String
        var minutes: Int
    }

    private var films: [Film] = []
    private var lastId = 0

    func handle(_ method: String, _ path: String, _ body: String = "") -> Response {
        if path == "/films" {
            switch method {
            case "GET": return json(200, films)
            case "POST": return create(body)
            default: return error(405, "method not allowed")
            }
        }
        guard path.hasPrefix("/films/"), let id = Int(path.dropFirst("/films/".count)),
              let place = films.firstIndex(where: { $0.id == id }) else { return error(404, "not found") }
        switch method {
        case "GET":
            return json(200, films[place])
        case "DELETE":
            films.remove(at: place)
            return Response(status: 204, body: "")
        default:
            return error(405, "method not allowed")
        }
    }

    private func create(_ body: String) -> Response {
        guard let new = try? JSONDecoder().decode(NewFilm.self, from: Data(body.utf8)) else { return error(400, "bad json") }
        let title = new.title.trimmingCharacters(in: .whitespacesAndNewlines)
        var wrong: [String] = []
        if title.isEmpty { wrong.append("title") }
        if !(1...600).contains(new.minutes) { wrong.append("minutes") }
        guard wrong.isEmpty else { return error(422, wrong.joined(separator: ", ")) }
        lastId += 1
        let film = Film(id: lastId, title: title, minutes: new.minutes)
        films.append(film)
        return json(201, film)
    }

    private func error(_ status: Int, _ text: String) -> Response { json(status, ["error": text]) }

    private func json(_ status: Int, _ value: some Encodable) -> Response {
        let encoder = JSONEncoder()
        encoder.outputFormatting = .sortedKeys
        guard let data = try? encoder.encode(value) else { return Response(status: 500, body: "") }
        return Response(status: status, body: String(decoding: data, as: UTF8.self))
    }
}

let api = FilmApi()
print(api.handle("POST", "/films", #"{"title": "Malar", "minutes": 125}"#))
print(api.handle("GET", "/films/1"))
`,
    [T('a new film', 'show(FilmApi().handle("POST", "/films", film("Malar", 125)))', '"201 {\\"id\\":1,\\"minutes\\":125,\\"title\\":\\"Malar\\"}"', { more: 'func film(_ title: String, _ minutes: Int) -> String { "{\\"title\\":\\"" + title + "\\",\\"minutes\\":" + String(minutes) + "}" }\nfunc show(_ r: Response) -> String { String(r.status) + " " + r.body }\nfunc filled() -> FilmApi { let a = FilmApi(); _ = a.handle("POST", "/films", film("A", 1)); _ = a.handle("POST", "/films", film(" B ", 600)); return a }' }), T('the list', 'show(filled().handle("GET", "/films"))', '"200 [{\\"id\\":1,\\"minutes\\":1,\\"title\\":\\"A\\"},{\\"id\\":2,\\"minutes\\":600,\\"title\\":\\"B\\"}]"'), T('no films', 'show(FilmApi().handle("GET", "/films"))', '"200 []"'), T('one film', 'show(filled().handle("GET", "/films/2"))', '"200 {\\"id\\":2,\\"minutes\\":600,\\"title\\":\\"B\\"}"'), T('delete, and gone', 'let a = filled(); [a.handle("DELETE", "/films/1"), a.handle("GET", "/films/1"), a.handle("DELETE", "/films/1")].map { $0.status }', '[204, 404, 404]'), T('a number is never used again', 'let a = filled(); _ = a.handle("DELETE", "/films/2"); return show(a.handle("POST", "/films", film("C", 9)))', '"201 {\\"id\\":3,\\"minutes\\":9,\\"title\\":\\"C\\"}"'), T('bad JSON', '["", "malar", "{\\"title\\":\\"A\\"}", "{\\"title\\":\\"A\\",\\"minutes\\":\\"5\\"}", "[]"].map { show(FilmApi().handle("POST", "/films", $0)) }', '["400 {\\"error\\":\\"bad json\\"}", "400 {\\"error\\":\\"bad json\\"}", "400 {\\"error\\":\\"bad json\\"}", "400 {\\"error\\":\\"bad json\\"}", "400 {\\"error\\":\\"bad json\\"}"]'), T('wrong values', '[film("  ", 5), film("A", 0), film("A", 601), film("", -1)].map { show(FilmApi().handle("POST", "/films", $0)) }', '["422 {\\"error\\":\\"title\\"}", "422 {\\"error\\":\\"minutes\\"}", "422 {\\"error\\":\\"minutes\\"}", "422 {\\"error\\":\\"title, minutes\\"}"]'), T('nothing is there', '["/", "/films/9", "/films/x", "/film", "/films/1/x"].map { filled().handle("GET", $0).status }', '[404, 404, 404, 404, 404]'), T('another method', '[filled().handle("PUT", "/films"), filled().handle("POST", "/films/1")].map(show)', '["405 {\\"error\\":\\"method not allowed\\"}", "405 {\\"error\\":\\"method not allowed\\"}"]')],
    [], 'Three layers: finding the route, checking the data, doing the work. What comes in (`NewFilm`) and what goes out (`Film`) are two types, so nobody can send an `id` of their own.', { difficulty: 'hard', assessment: true }),
  C('c11-limit', ['server', 'time', 'Dictionary'], 'Not a Thousand Times a Second', 'Without a limit, one bad program can try a million passwords or simply lame your server.',
    'Write `struct Limiter` with `init(most: Int, seconds: Int)` and `mutating func allow(_ guest: String, at time: Int) -> Bool`.\n\n- In **any** `seconds` seconds, each guest may do at most `most` things. With `most: 3, seconds: 10` and requests at 0, 1 and 2, the next one is allowed at 10, because the one at 0 is then 10 seconds old.\n- A refused request doesn\'t count.\n- `mutating func forget(before time: Int)` removes everything that isn\'t needed any more at this time, and `guests` is the number of guests that are still remembered.\n\nThe times never go backwards.',
    sw`
struct Limiter {
    init(most: Int, seconds: Int) {
        // Your code here
    }

    // Your code here
}
`, sw`
struct Limiter {
    private let most: Int
    private let seconds: Int
    private var times: [String: [Int]] = [:]

    init(most: Int, seconds: Int) {
        self.most = most
        self.seconds = seconds
    }

    var guests: Int { times.count }

    mutating func allow(_ guest: String, at time: Int) -> Bool {
        var recent = times[guest, default: []].filter { $0 > time - seconds }
        let allowed = recent.count < most
        if allowed { recent.append(time) }
        times[guest] = recent.isEmpty ? nil : recent
        return allowed
    }

    mutating func forget(before time: Int) {
        times = times.compactMapValues { list in
            let recent = list.filter { $0 > time - seconds }
            return recent.isEmpty ? nil : recent
        }
    }
}
`,
    [T('three in ten seconds', 'var l = Limiter(most: 3, seconds: 10); return [0, 1, 2, 3, 9, 10].map { l.allow("ana", at: $0) }', '[true, true, true, false, false, true]'), T('any ten seconds, not each block of ten', 'var l = Limiter(most: 2, seconds: 10); return [8, 9, 11, 17, 18, 19].map { l.allow("ana", at: $0) }', '[true, true, false, false, true, true]'), T('a refused one doesn\'t count', 'var l = Limiter(most: 1, seconds: 10); return [0, 5, 9, 10].map { l.allow("ana", at: $0) }', '[true, false, false, true]'), T('everybody has an own limit', 'var l = Limiter(most: 1, seconds: 10); return ["ana", "bo", "ana"].map { l.allow($0, at: 0) }', '[true, true, false]'), T('forget', 'var l = Limiter(most: 5, seconds: 10); _ = l.allow("ana", at: 0); _ = l.allow("bo", at: 5); let a = l.guests; l.forget(before: 10); let b = l.guests; l.forget(before: 15); return [a, b, l.guests]', '[2, 1, 0]'), T('forgetting changes no answer', 'var l = Limiter(most: 1, seconds: 10); _ = l.allow("ana", at: 5); l.forget(before: 14); return [l.allow("ana", at: 14), l.allow("ana", at: 15)]', '[false, true]'), T('nothing is allowed', 'var l = Limiter(most: 0, seconds: 10); return [l.allow("ana", at: 0), l.guests == 0]', '[false, true]')],
    ['Keep the times of the allowed requests for each guest. Which of them still count at this moment?', 'A request from second 0 counts at 9 and no longer at 10. So: `$0 > time - seconds`.', 'Without `forget`, the dictionary grows for ever. `compactMapValues` drops the entries for which you return `nil`.'],
    'The window moves with every request. Counting in fixed blocks would allow twice as many at the border of two blocks. And memory that only grows is a slow crash.', { difficulty: 'hard', demo: 'var limiter = Limiter(most: 3, seconds: 10)\nprint([0, 1, 2, 3, 10].map { limiter.allow("ana", at: $0) })' }),

  // ---------- 12 Build It Alone ----------
  C('c12-report', ['project', 'arguments', 'text'], 'Project: The Report of the Evening', 'A complete tool from an empty file: arguments, input, errors, output. Such tools save hours at work.',
    'The program reads sales from the input, one in each line: `film;tickets;rupees` (rupees for one ticket). It prints a table:\n\n```\nMalar      17   2550\nNight Bus   9    900\nTOTAL      26   3450\n```\n\n- One line for each film: the name, the tickets, the money. The most money first, then by name.\n- The first column is as wide as the longest name (or `TOTAL`), then two places with spaces in between: the tickets take 5 places, the money 7, both filled with spaces on the left.\n- With the arguments `--top 1` only the first line is shown. `TOTAL` always counts **all** films.\n- Empty lines are ignored. A line that hasn\'t three parts, or whose numbers aren\'t whole numbers of 0 or more: print `line 3: bad data` (the number counts all lines, from 1) and end with the exit code 1. Then no table is printed.\n- `--top` without a whole number of 1 or more, or any other argument: `usage: report [--top N]` and the exit code 2, before anything is read.\n\nThe messages go to the normal output, so that you see them here.',
    sw`
import Foundation

// Your code here
`, sw`
import Foundation

struct Sum {
    var tickets = 0
    var rupees = 0
}

func stop(_ message: String, code: Int32) -> Never {
    print(message)
    exit(code)
}

func top(from arguments: [String]) -> Int? {
    if arguments.isEmpty { return nil }
    guard arguments.count == 2, arguments[0] == "--top", let n = Int(arguments[1]), n > 0 else {
        stop("usage: report [--top N]", code: 2)
    }
    return n
}

func readSales() -> [String: Sum] {
    var films: [String: Sum] = [:]
    var number = 0
    while let line = readLine() {
        number += 1
        if line.trimmingCharacters(in: .whitespaces).isEmpty { continue }
        let parts = line.components(separatedBy: ";")
        guard parts.count == 3, let tickets = Int(parts[1]), let price = Int(parts[2]), tickets >= 0, price >= 0 else {
            stop("line \(number): bad data", code: 1)
        }
        films[parts[0], default: Sum()].tickets += tickets
        films[parts[0], default: Sum()].rupees += tickets * price
    }
    return films
}

func left(_ text: String, _ width: Int) -> String {
    text + String(repeating: " ", count: max(0, width - text.count))
}

func right(_ number: Int, _ width: Int) -> String {
    let text = String(number)
    return String(repeating: " ", count: max(0, width - text.count)) + text
}

let limit = top(from: Array(CommandLine.arguments.dropFirst()))
let films = readSales()
let sorted = films.sorted { a, b in
    a.value.rupees != b.value.rupees ? a.value.rupees > b.value.rupees : a.key < b.key
}
let width = max(5, sorted.prefix(limit ?? sorted.count).map { $0.key.count }.max() ?? 0)

func row(_ name: String, _ sum: Sum) -> String {
    left(name, width) + right(sum.tickets, 5) + right(sum.rupees, 7)
}

for (name, sum) in sorted.prefix(limit ?? sorted.count) {
    print(row(name, sum))
}
var total = Sum()
for sum in films.values {
    total.tickets += sum.tickets
    total.rupees += sum.rupees
}
print(row("TOTAL", total))
`,
    [O('two films', 'Malar;12;150\nNight Bus;9;100\nMalar;5;150\n', 'Malar       17   2550\nNight Bus    9    900\nTOTAL       26   3450'), O('only the best, and the total of all', 'Malar;12;150\nNight Bus;9;100\n', 'Malar   12   1800\nTOTAL   21   2700', { args: ['--top', '1'] }), O('equal money', 'B;1;10\nA;1;10\n\nC;0;10\n', 'A        1     10\nB        1     10\nC        0      0\nTOTAL    2     20'), O('seven films with equal money', 'G;1;10\nB;1;10\nE;1;10\nA;1;10\nF;1;10\nC;1;10\nD;1;10\n', 'A        1     10\nB        1     10\nC        1     10\nD        1     10\nE        1     10\nF        1     10\nG        1     10\nTOTAL    7     70'), O('nothing was sold', '', 'TOTAL    0      0'), O('a broken line', 'A;1;10\n\nB;x;10\nC;1;1\n', 'line 3: bad data', { code: 1 }), O('a negative number, and too few parts', 'A;-1;10\n', 'line 1: bad data', { code: 1 }), O('two parts', 'A;1\n', 'line 1: bad data', { code: 1 }), O('a wrong argument', 'A;x;1\n', 'usage: report [--top N]', { args: ['--best', '3'], code: 2 }), O('no number', '', 'usage: report [--top N]', { args: ['--top'], code: 2 }), O('top 0', '', 'usage: report [--top N]', { args: ['--top', '0'], code: 2 })],
    ['Make a plan first: read the arguments, read the lines, calculate, print. One function for each step.', '`CommandLine.arguments` has the name of the program at place 0. `exit(1)` ends the program with a code.', '`while let line = readLine()` reads until the end. Count the lines yourself, the empty ones too.', 'Two little functions for filling up, left and right, make the table easy.'],
    'Arguments, reading, calculating, printing: four parts that know little about each other. A tool that gives a clear message and an exit code can be used by other programs as well.', { difficulty: 'hard', demoInput: 'Malar;12;150\nNight Bus;9;100\nMalar;5;150\n' }),
  C('c12-print', ['project', 'async', 'retry', 'task group'], 'Project: The Print Shop Never Sleeps', 'Workers, retries, one bad job that must not stop the others: this is how the background of every large site looks.',
    'Posters are printed by several workers. Write\n\n`func printAll(_ jobs: [String], workers: Int, tries: Int, wait: Duration, _ work: @escaping @Sendable (String) async throws -> Void) async -> Report`\n\nwith `struct Report: Equatable { var done: [String]; var failed: [String]; var tries: Int }`.\n\n- At most `workers` jobs run at the same time. They start in the order of the list.\n- If `work` throws an error, the job is tried again, at most `tries` calls in total. Before the second try it waits `wait`, before the third one `2 * wait`, then `4 * wait` and so on. While it waits, it keeps its worker. After the last try it doesn\'t wait any more.\n- An error of the type `Hopeless` is not tried again.\n- `done` and `failed` are in the order of `jobs`. `tries` counts all calls of `work`.',
    sw`
struct Hopeless: Error {}

struct Report: Equatable {
    var done: [String]
    var failed: [String]
    var tries: Int
}

func printAll(_ jobs: [String], workers: Int, tries: Int, wait: Duration, _ work: @escaping @Sendable (String) async throws -> Void) async -> Report {
    // Your code here
    return Report(done: [], failed: [], tries: 0)
}

let report = await printAll(["Malar", "Night Bus"], workers: 2, tries: 3, wait: .milliseconds(10)) { job in
    print("printing \(job)")
    if job == "Malar" { throw Hopeless() }
}
print(report)
`, sw`
struct Hopeless: Error {}

struct Report: Equatable {
    var done: [String]
    var failed: [String]
    var tries: Int
}

func printAll(_ jobs: [String], workers: Int, tries: Int, wait: Duration, _ work: @escaping @Sendable (String) async throws -> Void) async -> Report {
    @Sendable func run(_ job: String) async -> (ok: Bool, calls: Int) {
        var pause = wait
        for call in 1...max(1, tries) {
            do {
                try await work(job)
                return (true, call)
            } catch is Hopeless {
                return (false, call)
            } catch {
                guard call < tries else { return (false, call) }
                try? await Task.sleep(for: pause)
                pause *= 2
            }
        }
        return (false, tries)
    }

    return await withTaskGroup(of: (Int, Bool, Int).self) { group in
        var ok = [Bool](repeating: false, count: jobs.count)
        var calls = 0
        var next = 0
        func start() {
            guard next < jobs.count else { return }
            let place = next
            next += 1
            group.addTask {
                let result = await run(jobs[place])
                return (place, result.ok, result.calls)
            }
        }
        for _ in 0..<max(1, workers) { start() }
        while let (place, worked, count) = await group.next() {
            ok[place] = worked
            calls += count
            start()
        }
        let marked = zip(jobs, ok)
        return Report(done: marked.filter { $0.1 }.map { $0.0 }, failed: marked.filter { !$0.1 }.map { $0.0 }, tries: calls)
    }
}

let report = await printAll(["Malar", "Night Bus"], workers: 2, tries: 3, wait: .milliseconds(10)) { job in
    print("printing \(job)")
    if job == "Malar" { throw Hopeless() }
}
print(report)
`,
    [T('all go well', 'let s = Shop(); return await printAll(["a", "b", "c"], workers: 2, tries: 3, wait: .milliseconds(1)) { try await s.work($0) }', 'Report(done: ["a", "b", "c"], failed: [], tries: 3)', { more: 'struct Jam: Error {}\nactor Shop { var bad: [String: Int] = [:]; var now = 0; var most = 0; var started: [String] = []; var at: [ContinuousClock.Instant] = []; init(_ bad: [String: Int] = [:]) { self.bad = bad }\n func work(_ job: String) async throws { now += 1; most = max(most, now); started.append(job); at.append(.now); defer { now -= 1 }; try await Task.sleep(for: .milliseconds(job == "a" ? 30 : 10)); if job == "x" { throw Hopeless() }; if let n = bad[job], n > 0 { bad[job] = n - 1; throw Jam() } } }' }), T('it works at the third try', 'let s = Shop(["b": 2]); return await printAll(["a", "b"], workers: 2, tries: 3, wait: .milliseconds(1)) { try await s.work($0) }', 'Report(done: ["a", "b"], failed: [], tries: 4)'), T('it never works', 'let s = Shop(["b": 9]); return await printAll(["b", "a"], workers: 1, tries: 3, wait: .milliseconds(1)) { try await s.work($0) }', 'Report(done: ["a"], failed: ["b"], tries: 4)'), T('hopeless', 'let s = Shop(); return await printAll(["x", "c"], workers: 1, tries: 5, wait: .milliseconds(1)) { try await s.work($0) }', 'Report(done: ["c"], failed: ["x"], tries: 2)'), T('at most two at the same time', 'let s = Shop(); _ = await printAll(["a", "b", "c", "d", "e"], workers: 2, tries: 1, wait: .zero) { try await s.work($0) }; return (await s.most, await s.started.prefix(2).sorted(), await s.started.count)', '(2, ["a", "b"], 5)'), T('the pauses get longer', 'let s = Shop(["c": 9]); _ = await printAll(["c"], workers: 1, tries: 4, wait: .milliseconds(100)) { try await s.work($0) }; let t = await s.at; return (1..<4).map { i in (t[i] - t[i - 1]) >= .milliseconds([110, 210, 410][i - 1]) && (t[i] - t[i - 1]) < .milliseconds([190, 330, 600][i - 1]) }', '[true, true, true]'), T('no waiting after the last try', 'let s = Shop(["c": 9]); let time = await ContinuousClock().measure { _ = await printAll(["c"], workers: 1, tries: 2, wait: .milliseconds(200)) { try await s.work($0) } }; return time < .milliseconds(500)', 'true'), T('no jobs', 'await printAll([], workers: 3, tries: 3, wait: .zero) { _ in }', 'Report(done: [], failed: [], tries: 0)')],
    ['Solve it in two parts: first a function that does **one** job with all its tries, then the workers around it.', 'The workers are the pattern from "Only a Few at the Same Time": start some, and for each finished one start the next.', '`catch is Hopeless` comes before the general `catch`. After the last try, don\'t wait any more.'],
    'One job with its retries knows nothing about the workers, and the workers know nothing about retries. The pauses that double are called **exponential backoff**: they give a busy printer time to recover.', { difficulty: 'hard' }),
  C('c12-office', ['project', 'state', 'errors', 'time'], 'Project: The Ticket Office', 'The heart of every ticket shop: hold, pay, let go. You get only the rules, like at work.',
    'Write `final class Office` with `init(seats: Int, holdSeconds: Int, now: @escaping () -> Int)`. The seats have the numbers 1 to `seats`.\n\n- `hold(_ name: String, _ count: Int) throws -> Int` keeps the free seats with the **lowest** numbers for this person and returns the number of the booking (1, 2, 3 …). `count` below 1 throws `OfficeError.badCount`, too few free seats `OfficeError.soldOut(left: 3)`. A failed `hold` uses no number.\n- `pay(_ id: Int) throws -> [Int]` returns the seats, sorted, and they belong to the person for good. An unknown or cancelled number throws `OfficeError.unknown`. When the time was over before the payment, `OfficeError.tooLate`. Paying twice returns the same seats again.\n- `cancel(_ id: Int) throws` gives the seats back, paid or not. An unknown or already cancelled number throws `OfficeError.unknown`. A hold whose time is over can be cancelled as well.\n- `free: Int` is the number of free seats. A hold of 60 seconds from second 100 is over at second 160, and its seats are free again **by themselves**.',
    sw`
enum OfficeError: Error, Equatable {
    case badCount
    case soldOut(left: Int)
    case unknown
    case tooLate
}

final class Office {
    init(seats: Int, holdSeconds: Int, now: @escaping () -> Int) {
        // Your code here
    }

    // Your code here
}
`, sw`
enum OfficeError: Error, Equatable {
    case badCount
    case soldOut(left: Int)
    case unknown
    case tooLate
}

final class Office {
    private struct Booking {
        let name: String
        let seats: [Int]
        let until: Int
        var paid = false
    }

    private let seats: Int
    private let holdSeconds: Int
    private let now: () -> Int
    private var bookings: [Int: Booking] = [:]
    private var lastId = 0

    init(seats: Int, holdSeconds: Int, now: @escaping () -> Int) {
        self.seats = seats
        self.holdSeconds = holdSeconds
        self.now = now
    }

    private var freeSeats: [Int] {
        let time = now()
        let taken = Set(bookings.values.filter { $0.paid || time < $0.until }.flatMap(\.seats))
        return seats < 1 ? [] : (1...seats).filter { !taken.contains($0) }
    }

    var free: Int { freeSeats.count }

    func hold(_ name: String, _ count: Int) throws -> Int {
        guard count > 0 else { throw OfficeError.badCount }
        let open = freeSeats
        guard count <= open.count else { throw OfficeError.soldOut(left: open.count) }
        lastId += 1
        bookings[lastId] = Booking(name: name, seats: Array(open.prefix(count)), until: now() + holdSeconds)
        return lastId
    }

    func pay(_ id: Int) throws -> [Int] {
        guard let booking = bookings[id] else { throw OfficeError.unknown }
        guard booking.paid || now() < booking.until else { throw OfficeError.tooLate }
        bookings[id]?.paid = true
        return booking.seats
    }

    func cancel(_ id: Int) throws {
        guard bookings.removeValue(forKey: id) != nil else { throw OfficeError.unknown }
    }
}
`,
    [T('hold and pay', 'let o = Office(seats: 5, holdSeconds: 60, now: { 100 }); let id = try o.hold("Ana", 2); return (id, try o.pay(id), o.free)', '(1, [1, 2], 3)'), T('sold out', 'let o = Office(seats: 5, holdSeconds: 60, now: { 100 }); _ = try o.hold("Ana", 2); return try o.hold("Bo", 4)', 'throws OfficeError.soldOut(left: 3)'), T('a failed one uses no number', 'let o = Office(seats: 5, holdSeconds: 60, now: { 100 }); _ = try? o.hold("Ana", 9); _ = try? o.hold("Ana", 0); return try o.hold("Bo", 5)', '1'), T('zero seats', 'try Office(seats: 5, holdSeconds: 60, now: { 100 }).hold("Ana", 0)', 'throws OfficeError.badCount'), T('free by itself', 'var t = 100; let o = Office(seats: 5, holdSeconds: 60, now: { t }); _ = try o.hold("Ana", 2); t = 159; let a = o.free; t = 160; return [a, o.free]', '[3, 5]'), T('too late', 'var t = 100; let o = Office(seats: 5, holdSeconds: 60, now: { t }); let id = try o.hold("Ana", 2); t = 160; return try o.pay(id)', 'throws OfficeError.tooLate'), T('paid is for good, and twice is fine', 'var t = 100; let o = Office(seats: 5, holdSeconds: 60, now: { t }); let id = try o.hold("Ana", 2); _ = try o.pay(id); t = 999; return (try o.pay(id), o.free)', '([1, 2], 3)'), T('the lowest numbers', 'let o = Office(seats: 5, holdSeconds: 60, now: { 100 }); let a = try o.hold("Ana", 1); let b = try o.hold("Bo", 2); try o.cancel(a); let c = try o.hold("Cy", 2); return (try o.pay(b), try o.pay(c))', '([2, 3], [1, 4])'), T('seats of a lost hold go to somebody else', 'var t = 100; let o = Office(seats: 2, holdSeconds: 60, now: { t }); let a = try o.hold("Ana", 2); t = 160; let b = try o.hold("Bo", 2); let seats = try o.pay(b); return (seats, (try? o.pay(a)) == nil, o.free)', '([1, 2], true, 0)'), T('cancel', 'let o = Office(seats: 5, holdSeconds: 60, now: { 100 }); let id = try o.hold("Ana", 2); _ = try o.pay(id); try o.cancel(id); let n = o.free; do { try o.cancel(id) } catch { return "\\(n) \\(error)" }; return "no error"', '"5 unknown"'), T('unknown', 'try Office(seats: 5, holdSeconds: 60, now: { 100 }).pay(7)', 'throws OfficeError.unknown')],
    [], 'Nothing has to tick in the background: whether a hold still counts is **calculated** at every question. So there is no moment at which the list and the clock can disagree.',
    { difficulty: 'hard', assessment: true, demo: 'var time = 100\nlet office = Office(seats: 5, holdSeconds: 60, now: { time })\nlet booking = try office.hold("Ana", 2)\nprint(booking, office.free)\ntime = 160\nprint(office.free)' }),
  S('sw-c12-review', ['code review', 'concurrency'], 'Final Check: Review This Code', 'Reading the code of others is half of the job. Here is a change from a colleague.',
    'The tests are green. Under load, some guests are charged, but have no seat. Which line is the reason?', sw`
actor Sales {
    private var left = 100

    func buy(_ guest: Guest) async throws -> Ticket {
        guard left > 0 else { throw SoldOut() }
        let receipt = try await bank.charge(guest)
        guard left > 0 else { throw SoldOut() }
        left -= 1
        return Ticket(guest: guest, receipt: receipt)
    }
}
`, 6, [], 'The second question is right: the last seat can be gone after the `await`. But it throws **after** the money was taken, and nobody gives it back. Take the seat first, then charge, and give the seat back if the bank says no.', { assessment: true }),
  C('c12-start', ['from scratch', 'text'], 'Final Check: An Empty File', 'No starter code, no hints. If you can do this one, you can start any program alone.',
    'Write `subtitles(_ text: String, width: Int, lines: Int) -> [[String]]`. It breaks a text into screens for the subtitles of a film.\n\n- Each line has at most `width` letters. A line takes as many whole words as fit, with one space between them.\n- A word that is longer than `width` starts on a new line and is cut into pieces of `width` letters. The next word may stand behind the last piece if it fits.\n- Each screen has at most `lines` lines.\n- Several spaces and line breaks in the text count as one space.\n- With a `width` or `lines` below 1, or a text without words, the result is empty.\n\nExample: `subtitles("The bus is late again", width: 7, lines: 2)` gives `[["The bus", "is late"], ["again"]]`.',
    '// Your code here\n', sw`
func subtitles(_ text: String, width: Int, lines: Int) -> [[String]] {
    guard width > 0, lines > 0 else { return [] }
    var all: [String] = []
    var line = ""
    for word in text.split(whereSeparator: \.isWhitespace) {
        if !line.isEmpty, line.count + 1 + word.count <= width {
            line += " " + word
            continue
        }
        if !line.isEmpty { all.append(line) }
        var rest = word
        while rest.count > width {
            all.append(String(rest.prefix(width)))
            rest = rest.dropFirst(width)
        }
        line = String(rest)
    }
    if !line.isEmpty { all.append(line) }
    return stride(from: 0, to: all.count, by: lines).map { Array(all[$0..<min($0 + lines, all.count)]) }
}
`,
    [T('the example', 'subtitles("The bus is late again", width: 7, lines: 2)', '[["The bus", "is late"], ["again"]]'), T('exactly one letter too much', 'subtitles("The bus is", width: 6, lines: 9)', '[["The", "bus is"]]'), T('spaces and breaks', 'subtitles("  a   b\\nc ", width: 9, lines: 1)', '[["a b c"]]'), T('a long word', 'subtitles("oh Thiruvananthapuram is far", width: 8, lines: 3)', '[["oh", "Thiruvan", "anthapur"], ["am is", "far"]]'), T('a word that is cut exactly', 'subtitles("abcdef gh", width: 3, lines: 5)', '[["abc", "def", "gh"]]'), T('one line on each screen', 'subtitles("a b c", width: 1, lines: 1)', '[["a"], ["b"], ["c"]]'), T('nothing', '[subtitles("", width: 5, lines: 2).count, subtitles("  \\n", width: 5, lines: 2).count, subtitles("a", width: 0, lines: 2).count, subtitles("a", width: 5, lines: 0).count]', '[0, 0, 0, 0]'), T('letters, not bytes', 'subtitles("மலர் வா", width: 3, lines: 1)', '[["மலர்"], ["வா"]]')],
    [], 'You kept one unfinished line in your hand and asked for each word: does it fit? And you didn\'t forget the line that is left at the end. That is the whole craft: a clear state, small steps, and a look at the borders.',
    { difficulty: 'hard', assessment: true, demo: 'print(subtitles("The bus is late again", width: 7, lines: 2))' })
];
