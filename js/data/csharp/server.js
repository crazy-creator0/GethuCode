/** C# track, chapters 9 to 12. */
import { cs, M, S, C, T, B, O, W, I } from './kit.js';

const NIGHT = cs`
foreach (string line in Night.Report(["Pandian;21:40;05:10", "Vaigai;06:45;14:05"])) Console.WriteLine(line);

public static class Night
{
    // One line for each train, the longest ride first: "Pandian 7h30"
    public static List<string> Report(IEnumerable<string> lines)
    {
        var rides = new List<(string Name, int Minutes)>();
        foreach (string line in lines)
        {
            string[] parts = line.Split(';');
            int start = Minutes(parts[1]);
            int end = Minutes(parts[2]);
            rides.Add((parts[0], end - start));
        }
        return rides
            .OrderBy(r => r.Minutes)
            .Select(r => $"{r.Name} {r.Minutes / 60}h{r.Minutes % 60}")
            .ToList();
    }

    static int Minutes(string time)
    {
        string[] parts = time.Split(':');
        return int.Parse(parts[0]) * 60 + int.Parse(parts[1]);
    }
}
`;
const NIGHT_FIXED = NIGHT.replace('rides.Add((parts[0], end - start));', 'if (end < start) end += 24 * 60; // it arrives on the next day\n            rides.Add((parts[0], end - start));')
  .replace('OrderBy(r => r.Minutes)', 'OrderByDescending(r => r.Minutes)').replace('{r.Minutes % 60}")', '{r.Minutes % 60:00}")');

const WAIT = cs`
var room = new WaitingRoom();
room.Enter("Mani", 30);
room.Enter("Leela", 10);
Console.WriteLine($"{room.Next()} {room.AverageAge()}");

public class WaitingRoom
{
    static List<(string Name, int Age)> people = [];

    public void Enter(string name, int age) => people.Add((name, age));

    // The oldest person goes first. Equally old: who came first.
    public string? Next()
    {
        var first = people[0];
        foreach (var person in people)
            if (person.Age >= first.Age) first = person;
        people.Remove(first);
        return first.Name;
    }

    public double AverageAge()
    {
        int sum = 0;
        foreach (var person in people) sum += person.Age;
        return people.Count == 0 ? 0 : sum / people.Count;
    }
}
`;
const WAIT_FIXED = WAIT.replace('static List<', 'readonly List<').replace('var first = people[0];', 'if (people.Count == 0) return null;\n        var first = people[0];').replace('person.Age >= first.Age', 'person.Age > first.Age').replace(': sum / people.Count', ': (double)sum / people.Count');

const PLAN = cs`
public static class Refund
{
    public static int Percent(int minutesLate, bool cancelled)
    {
        if (minutesLate < 0) throw new ArgumentOutOfRangeException(nameof(minutesLate));
        if (cancelled) return 100;
        return minutesLate switch { < 30 => 0, < 60 => 25, < 120 => 50, _ => 100 };
    }
}
`;

export const CSHARP_SERVER = [
  // ---------- 9 Tests and Finding Bugs ----------
  C('c9-tests', ['xUnit', 'Theory', 'borders'], 'Tests That Catch Something', 'A test that is always green is worth nothing. A good one turns red when somebody breaks a rule.',
    'The class `Refund` from Chapter 2 exists already (you don\'t see it here). Its rules:\n\n| Minutes late | Percent |\n|---|---|\n| below 0 | `ArgumentOutOfRangeException` |\n| 0 to 29 | 0 |\n| 30 to 59 | 25 |\n| 60 to 119 | 50 |\n| 120 or more | 100 |\n\n`Refund.Percent(minutesLate, cancelled: true)` always gives 100, but minutes below 0 throw also then.\n\nWrite tests with xUnit. They must pass with the right class and **fail** with each of our broken ones.',
    cs`
public class RefundTests
{
    [Fact]
    public void On_time_gives_nothing_back()
    {
        // Your code here
    }
}
`, cs`
public class RefundTests
{
    [Theory]
    [InlineData(0, 0)]
    [InlineData(29, 0)]
    [InlineData(30, 25)]
    [InlineData(59, 25)]
    [InlineData(60, 50)]
    [InlineData(119, 50)]
    [InlineData(120, 100)]
    [InlineData(1000, 100)]
    public void The_percent_grows_with_the_delay(int minutes, int percent)
        => Assert.Equal(percent, Refund.Percent(minutes, cancelled: false));

    [Fact]
    public void A_cancelled_train_gives_everything_back()
        => Assert.Equal(100, Refund.Percent(5, cancelled: true));

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Minutes_below_zero_are_a_mistake(bool cancelled)
        => Assert.Throws<ArgumentOutOfRangeException>(() => Refund.Percent(-1, cancelled));
}
`,
    [I('the right class', PLAN), I('30 minutes give nothing', PLAN.replace('< 30', '< 31'), true), I('59 minutes give too much', PLAN.replace('< 60', '< 59'), true), I('120 minutes give half', PLAN.replace('< 120', '<= 120'), true),
      I('cancelled is forgotten', PLAN.replace('        if (cancelled) return 100;\n', ''), true), I('no exception below 0', PLAN.replace(/ {8}if \(minutesLate < 0\).*\n/, ''), true), I('cancelled is checked first', PLAN.replace(/( {8}if \(minutesLate < 0\).*\n)( {8}if \(cancelled\).*\n)/, '$2$1'), true)],
    ['Bugs sit at the borders. Test the last value before and the first value after each border.', '`[Theory]` with several `[InlineData(30, 25)]` lines runs the same test with many values.', '`Assert.Throws<ArgumentOutOfRangeException>(() => ...)` is green only when the exception comes.'],
    'Six broken classes, and each differs in one small place. If one of them stays green, a rule has no test.', { demo: PLAN }),
  M('kc-c9-trace', ['stack trace'], 'Read the Trace', 'A stack trace looks scary and is the best friend you have. Most beginners read only the first line.',
    'You wrote `Program.cs`. In which line do you start to look?', cs`
Unhandled exception. System.FormatException: The input string 'abc' was not in a correct format.
   at System.Number.ThrowFormatException[TChar](ReadOnlySpan^1 value)
   at System.Int32.Parse(String s)
   at Import.ReadPrice(String text) in Program.cs:line 31
   at Import.ReadLine(String line) in Program.cs:line 18
   at Program.<Main>$(String[] args) in Program.cs:line 4
`.replace('^', '`'),
    ['Line 31', 'Line 4', 'Line 18', 'In System.Int32.Parse, because it is on top'],
    ['The newest call is on top.', 'The bug is almost never in .NET itself. Which is the first line that belongs to you?'],
    'Read from the top and skip everything of `System`. The first own line is where it broke: line 31, with the text `abc`. The lines below tell you how the program came there.'),
  C('c9-night', ['debugging', 'dates', 'format'], 'The Report From the Night Shift', 'Real bug reports sound like this one: three complaints, no hint where the mistake is.',
    'The program runs, but the night shift complains:\n\n1. "The Pandian leaves at 21:40 and arrives at 05:10. That is 7 and a half hours, and not **minus** 16."\n2. "The longest ride should be on top."\n3. "A ride of 7 hours and 5 minutes says `7h5`. We want `7h05`."\n\nFind the three bugs. Change as little as possible.',
    NIGHT, NIGHT_FIXED,
    [T('over midnight', 'Night.Report(["Pandian;21:40;05:10"])', '["Pandian 7h30"]'), T('the longest first', 'Night.Report(["A;06:00;07:00", "B;06:00;09:00", "C;06:00;08:00"])', '["B 3h00", "C 2h00", "A 1h00"]'), T('two digits', 'Night.Report(["A;06:00;13:05"])', '["A 7h05"]'), T('a normal day', 'Night.Report(["Vaigai;06:45;14:05"])', '["Vaigai 7h20"]'),
      T('equally long: the order stays', 'Night.Report(["A;06:00;07:00", "B;23:30;00:30"])', '["A 1h00", "B 1h00"]')],
    ['Run it and look at the numbers. For which trains is the ride wrong, and what do they have in common?', 'If the end is **before** the start on the clock, a night lies between them: 24 hours more.', '`$"{number:00}"` always prints two digits.'],
    'Each complaint is one bug with one place. Repair one, run again, then take the next. Who changes everything at once doesn\'t know what helped.'),
  C('c9-room', ['debugging', 'static', 'borders'], 'The Waiting Room Goes Crazy', 'Four bugs that every C# developer has written once. Finding them quickly is a skill that you can train.',
    'The class `WaitingRoom` has **four** bugs. The rules:\n\n- `Next()` returns the oldest person and removes them. Equally old: who came first goes first. An empty room gives `null`.\n- `AverageAge()` is exact, for example `22.5`. An empty room gives 0.\n- Two rooms have nothing to do with each other.\n\nFind and repair them. The structure stays as it is.',
    WAIT, WAIT_FIXED,
    [B('the oldest first', 'var r = new WaitingRoom(); r.Enter("A", 30); r.Enter("B", 60); r.Enter("C", 45); return (r.Next(), r.Next(), r.Next());', '("B", "C", "A")'), B('equally old', 'var r = new WaitingRoom(); r.Enter("A", 60); r.Enter("B", 60); return (r.Next(), r.Next());', '("A", "B")'), B('an empty room', 'return new WaitingRoom().Next();', 'null'),
      B('a broken average', 'var r = new WaitingRoom(); r.Enter("A", 20); r.Enter("B", 25); return r.AverageAge();', '22.5'), B('nobody has an age', 'return new WaitingRoom().AverageAge();', '0'), B('two rooms', 'var a = new WaitingRoom(); var b = new WaitingRoom(); a.Enter("A", 30); return (b.AverageAge(), b.Next());', '(0, null)')],
    ['Two rooms share their people. Which word in the class means "one for all"?', 'What does `foreach` do with the second person who is exactly as old?', 'Whole number divided by whole number gives a whole number.', 'Write a small test for each rule. The red ones show you the way.'],
    '`static` made one list for all rooms. `>=` prefers the last one. `people[0]` crashes in an empty room. And `sum / Count` with two `int` cuts off the rest.'),
  S('c9-capture', ['closures', 'loops'], 'Every Button Says 3', 'The computer does exactly what stands there. The loop variable is only one, however often the loop runs.',
    'Three actions should print 0, 1 and 2. They print 3, 3, 3. Which line must change?', cs`
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
{
    actions.Add(() => Console.WriteLine(i));
}
foreach (Action action in actions) action();
`, 3,
    ['When does the `Console.WriteLine` really run?', 'Which value does `i` have at that moment?'],
    'The lambda doesn\'t remember the value, it remembers the **variable**, and that is 3 at the end. Make a new variable for each round: `int number = i;` and print `number`. A `foreach` does that by itself.'),

  // ---------- 10 Web APIs ----------
  C('c10-trains', ['ASP.NET Core', 'routes', 'status codes'], 'The First Web API', 'With these few lines your data can be used by a website, an app and another server at the same time.',
    'The list `trains` is there. Add three routes:\n\n| Request | Answer |\n|---|---|\n| `GET /trains` | all trains as JSON |\n| `GET /trains?to=Chennai` | only the trains with this goal, big and small letters don\'t matter |\n| `GET /trains/2` | the train with this number, or **404** without a body |\n\n`GET /trains/abc` is a 404 as well.',
    cs`
// try: GET /trains
// try: GET /trains?to=chennai
// try: GET /trains/2
// try: GET /trains/99
var app = WebApplication.CreateBuilder(args).Build();

List<Train> trains =
[
    new(1, "Pandian", "Chennai", 415.5m),
    new(2, "Vaigai", "Chennai", 180),
    new(3, "Cape", "Mumbai", 795)
];

// Your code here

app.Run();

record Train(int Id, string Name, string To, decimal Price);
`, cs`
// try: GET /trains
// try: GET /trains?to=chennai
// try: GET /trains/2
// try: GET /trains/99
var app = WebApplication.CreateBuilder(args).Build();

List<Train> trains =
[
    new(1, "Pandian", "Chennai", 415.5m),
    new(2, "Vaigai", "Chennai", 180),
    new(3, "Cape", "Mumbai", 795)
];

app.MapGet("/trains", (string? to) => to is null
    ? trains
    : trains.Where(t => t.To.Equals(to, StringComparison.OrdinalIgnoreCase)).ToList());

app.MapGet("/trains/{id:int}", (int id) =>
    trains.Find(t => t.Id == id) is Train train ? Results.Ok(train) : Results.NotFound());

app.Run();

record Train(int Id, string Name, string To, decimal Price);
`,
    [W('all trains', [['GET', '/trains']], ['200 [{"id":1,"name":"Pandian","to":"Chennai","price":415.5},{"id":2,"name":"Vaigai","to":"Chennai","price":180},{"id":3,"name":"Cape","to":"Mumbai","price":795}]']), W('one goal', [['GET', '/trains?to=mumbai']], ['200 [{"id":3,"name":"Cape","to":"Mumbai","price":795}]']), W('a goal that nobody has', [['GET', '/trains?to=Goa']], ['200 []']),
      W('one train', [['GET', '/trains/2']], ['200 {"id":2,"name":"Vaigai","to":"Chennai","price":180}']), W('an unknown train', [['GET', '/trains/99']], ['404']), W('not a number', [['GET', '/trains/abc']], ['404'])],
    ['`app.MapGet("/trains", (string? to) => ...)`: a parameter that isn\'t in the route comes from the `?` part of the address.', '`{id:int}` in the route takes only numbers. Everything else finds no route, and that is a 404.', '`Results.Ok(train)` and `Results.NotFound()` decide the status.'],
    'ASP.NET fills in the parameters of your lambda: from the route, from the query, from the body. The answer becomes JSON by itself, with small first letters.', { difficulty: 'easy' }),
  M('kc-c10-life', ['dependency injection', 'lifetimes'], 'Whose Shopping Cart Is This?', 'This one word decides whether customers see the data of other customers.',
    'Two people use the shop at the same time. What is the problem?', cs`
builder.Services.AddSingleton<Cart>();

app.MapPost("/cart", (Item item, Cart cart) => cart.Items.Add(item));
app.MapGet("/cart", (Cart cart) => cart.Items);

class Cart { public List<Item> Items { get; } = []; }
`,
    ['Both share one cart, because a singleton exists once for the whole server', 'Each request gets an empty cart', 'It does not compile, because `Cart` has no interface', 'The cart is deleted after 20 minutes, because a singleton lives only as long as a session'],
    ['How many objects does `AddSingleton` make?', 'The other two are `AddScoped` (one for each request) and `AddTransient` (a new one each time).'],
    'A singleton is one object for all requests of all people. And because requests run at the same time, even its `List` can break. Data of one person belongs in the database, with the number of the person.'),
  C('c10-book', ['ASP.NET Core', 'validation', 'POST', 'DELETE'], 'Book, Look Up, Cancel', 'Whoever writes a public API meets broken input every day. A good answer says what is wrong.',
    'Build an API for bookings, stored in memory:\n\n| Request | Answer |\n|---|---|\n| `POST /bookings` with `{"name": "Mani", "seats": 2}` | **201** with `{"id":1,"name":"Mani","seats":2}` and the header `Location: /bookings/1` |\n| `GET /bookings/1` | 200 or 404 |\n| `DELETE /bookings/1` | **204**, or 404 if it isn\'t there |\n\nIDs count up from 1 and are never used twice. Cut the spaces around the name.\n\nWrong data gives **400** with all mistakes at once: `{"errors":["name is missing","seats must be 1 to 6"]}`. The order is as here.',
    cs`
// try: POST /bookings {"name": "Mani", "seats": 2}
// try: GET /bookings/1
// try: POST /bookings {"name": "", "seats": 9}
// try: DELETE /bookings/1
// try: GET /bookings/1
var app = WebApplication.CreateBuilder(args).Build();

// Your code here

app.Run();

record NewBooking(string? Name, int Seats);
record Booking(int Id, string Name, int Seats);
`, cs`
// try: POST /bookings {"name": "Mani", "seats": 2}
// try: GET /bookings/1
// try: POST /bookings {"name": "", "seats": 9}
// try: DELETE /bookings/1
// try: GET /bookings/1
using System.Collections.Concurrent;

var app = WebApplication.CreateBuilder(args).Build();
var bookings = new ConcurrentDictionary<int, Booking>();
int lastId = 0;

app.MapPost("/bookings", (NewBooking wish) =>
{
    var errors = new List<string>();
    if (string.IsNullOrWhiteSpace(wish.Name)) errors.Add("name is missing");
    if (wish.Seats is < 1 or > 6) errors.Add("seats must be 1 to 6");
    if (errors.Count > 0) return Results.BadRequest(new { errors });

    var booking = new Booking(Interlocked.Increment(ref lastId), wish.Name!.Trim(), wish.Seats);
    bookings[booking.Id] = booking;
    return Results.Created($"/bookings/{booking.Id}", booking);
});

app.MapGet("/bookings/{id:int}", (int id) =>
    bookings.TryGetValue(id, out Booking? booking) ? Results.Ok(booking) : Results.NotFound());

app.MapDelete("/bookings/{id:int}", (int id) =>
    bookings.TryRemove(id, out _) ? Results.NoContent() : Results.NotFound());

app.Run();

record NewBooking(string? Name, int Seats);
record Booking(int Id, string Name, int Seats);
`,
    [W('book and look up', [['POST', '/bookings', { name: ' Mani ', seats: 2 }], ['GET', '/bookings/1']], ['201 {"id":1,"name":"Mani","seats":2}', '200 {"id":1,"name":"Mani","seats":2}']), W('two mistakes', [['POST', '/bookings', { name: ' ', seats: 7 }]], ['400 {"errors":["name is missing","seats must be 1 to 6"]}']),
      W('one mistake', [['POST', '/bookings', { name: 'A', seats: 0 }], ['POST', '/bookings', { seats: 6 }]], ['400 {"errors":["seats must be 1 to 6"]}', '400 {"errors":["name is missing"]}']), W('not found', [['GET', '/bookings/1'], ['DELETE', '/bookings/1']], ['404', '404']),
      W('cancel', [['POST', '/bookings', { name: 'A', seats: 1 }], ['DELETE', '/bookings/1'], ['GET', '/bookings/1'], ['DELETE', '/bookings/1']], ['201 {"id":1,"name":"A","seats":1}', '204', '404', '404']),
      W('an id is never used twice', [['POST', '/bookings', { name: 'A', seats: 1 }], ['DELETE', '/bookings/1'], ['POST', '/bookings', { name: 'B', seats: 6 }]], ['201 {"id":1,"name":"A","seats":1}', '204', '201 {"id":2,"name":"B","seats":6}'])],
    ['Take a record with `string? Name` for what comes in. The JSON can lack everything.', 'Collect the mistakes in a list. Only an empty list may go on.', '`Results.Created(address, value)`, `Results.BadRequest(value)`, `Results.NoContent()`', 'Many requests run at the same time: `ConcurrentDictionary` and `Interlocked.Increment` can stand that, a `Dictionary` and `id++` can\'t.'],
    'Two records keep apart what a stranger sends and what you store. The counter stands alone. `bookings.Count + 1` would give a number twice after a deletion.'),
  C('c10-gate', ['middleware', 'errors', 'security'], 'The Barrier in Front of All Routes', 'Rules that are valid for all routes belong in one place. If you write them into each route, you forget them in one.',
    'The routes stay as they are. Write middleware **in front of** them:\n\n1. Every answer has the header `X-Station: Madurai`, also the errors.\n2. Everything under `/admin` needs the header `X-Key: secret-42`. Otherwise **401** with `{"error":"key needed"}`, and the route doesn\'t run.\n3. If a route throws an exception, the answer is **500** with `{"error":"something went wrong"}`. The message of the exception goes into the log, never to the caller.',
    cs`
// try: GET /
// try: GET /admin/money
// try: GET /admin/money with X-Key: secret-42
// try: GET /broken
var app = WebApplication.CreateBuilder(args).Build();

// Your code here

app.MapGet("/", () => "welcome");
app.MapGet("/admin/money", () => new { today = 1250 });
app.MapGet("/broken", string () => throw new InvalidOperationException("password of the database is wrong"));
app.Run();
`, cs`
// try: GET /
// try: GET /admin/money
// try: GET /admin/money with X-Key: secret-42
// try: GET /broken
var app = WebApplication.CreateBuilder(args).Build();

app.Use(async (context, next) =>
{
    context.Response.Headers["X-Station"] = "Madurai";
    try
    {
        await next(context);
    }
    catch (Exception e)
    {
        app.Logger.LogError(e, "{Path} failed", context.Request.Path);
        context.Response.StatusCode = 500;
        await context.Response.WriteAsJsonAsync(new { error = "something went wrong" });
    }
});

app.Use(async (context, next) =>
{
    if (context.Request.Path.StartsWithSegments("/admin") && context.Request.Headers["X-Key"] != "secret-42")
    {
        context.Response.StatusCode = 401;
        await context.Response.WriteAsJsonAsync(new { error = "key needed" });
        return;
    }
    await next(context);
});

app.MapGet("/", () => "welcome");
app.MapGet("/admin/money", () => new { today = 1250 });
app.MapGet("/broken", string () => throw new InvalidOperationException("password of the database is wrong"));
app.Run();
`,
    [W('a normal route', [['GET', '/']], ['200 [Madurai] welcome'], { header: 'X-Station' }), W('without a key', [['GET', '/admin/money']], ['401 [Madurai] {"error":"key needed"}'], { header: 'X-Station' }), W('a wrong key', [['GET', '/admin/money', null, { 'X-Key': 'secret-4' }]], ['401 [Madurai] {"error":"key needed"}'], { header: 'X-Station' }),
      W('the right key', [['GET', '/admin/money', null, { 'X-Key': 'secret-42' }]], ['200 [Madurai] {"today":1250}'], { header: 'X-Station' }), W('big letters are no way around', [['GET', '/ADMIN/money']], ['401 [Madurai] {"error":"key needed"}'], { header: 'X-Station' }), W('an exception', [['GET', '/broken']], ['500 [Madurai] {"error":"something went wrong"}'], { header: 'X-Station' }),
      W('an unknown address', [['GET', '/nothing'], ['GET', '/administrator']], ['404 [Madurai]', '404 [Madurai]'], { header: 'X-Station' })],
    ['`app.Use(async (context, next) => { ... await next(context); ... })`. What stands before `next` runs on the way in, the rest on the way out.', 'Who doesn\'t call `next` stops the request here.', '`Path.StartsWithSegments("/admin")` ignores big and small letters and doesn\'t match `/administrator`.', 'Once the answer is on its way, headers can\'t be added any more. So set the header before `next`.'],
    'Middleware is a row of barriers. The first one is the outer one, so the error handler stands at the start and also sees the exceptions of the other barriers.'),

  // ---------- 11 Database and Login ----------
  M('kc-c11-n1', ['Entity Framework', 'N+1'], 'One Page, 101 Queries', 'The page is fast on your computer with 3 trains, and slow in production with 1000.',
    'There are 100 trains. How many queries go to the database?', cs`
var trains = await db.Trains.ToListAsync();
foreach (var train in trains)
{
    int count = await db.Bookings.CountAsync(b => b.TrainId == train.Id);
    Console.WriteLine($"{train.Name}: {count}");
}
`,
    ['101', '1', '2', '100'],
    ['Count each `await db...`.', 'How often does the inner one run?'],
    'One for the trains and then one for each train. This is the N+1 problem. One query does it all: `db.Trains.Select(t => new { t.Name, Count = t.Bookings.Count() })`.'),
  C('c11-query', ['Entity Framework', 'LINQ', 'projection'], 'Ask the Database, Not the Memory', 'Entity Framework turns your C# into SQL. If you call `ToList` too early, the whole table travels through the network.',
    'A `StationDb` with `Trains` and `Bookings` is ready. Write `Queries.Full(db, minSeats)`. It returns texts like `Pandian: 7 seats, 2 bookings`:\n\n- Only trains with at least `minSeats` booked seats together.\n- The most seats first, equal ones by name.\n- Cancelled bookings (`Cancelled` is true) don\'t count.\n\nDo everything in **one** query with the database. The check counts how many objects come into the memory: it must be none.',
    cs`
using Microsoft.EntityFrameworkCore;

using var db = StationDb.Example();
foreach (string line in await Queries.Full(db, 3)) Console.WriteLine(line);

public static class Queries
{
    public static async Task<List<string>> Full(StationDb db, int minSeats)
    {
        // Your code here
        await Task.CompletedTask;
        return [];
    }
}

public class Train { public int Id { get; set; } public required string Name { get; set; } public List<Booking> Bookings { get; } = []; }
public class Booking { public int Id { get; set; } public int TrainId { get; set; } public int Seats { get; set; } public bool Cancelled { get; set; } }

public class StationDb(DbContextOptions<StationDb> options) : DbContext(options)
{
    public DbSet<Train> Trains => Set<Train>();
    public DbSet<Booking> Bookings => Set<Booking>();

    public static StationDb Example()
    {
        var db = new StationDb(new DbContextOptionsBuilder<StationDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        db.AddRange(new Train { Name = "Pandian", Bookings = { new Booking { Seats = 3 }, new Booking { Seats = 4 }, new Booking { Seats = 6, Cancelled = true } } },
            new Train { Name = "Cape", Bookings = { new Booking { Seats = 2 } } }, new Train { Name = "Vaigai", Bookings = { new Booking { Seats = 7 } } }, new Train { Name = "Empty" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
`, cs`
using Microsoft.EntityFrameworkCore;

using var db = StationDb.Example();
foreach (string line in await Queries.Full(db, 3)) Console.WriteLine(line);

public static class Queries
{
    public static async Task<List<string>> Full(StationDb db, int minSeats)
    {
        var trains = await db.Trains
            .Select(t => new
            {
                t.Name,
                Seats = t.Bookings.Where(b => !b.Cancelled).Sum(b => b.Seats),
                Count = t.Bookings.Count(b => !b.Cancelled)
            })
            .Where(t => t.Seats >= minSeats)
            .OrderByDescending(t => t.Seats)
            .ThenBy(t => t.Name)
            .ToListAsync();
        return trains.Select(t => $"{t.Name}: {t.Seats} seats, {t.Count} bookings").ToList();
    }
}

public class Train { public int Id { get; set; } public required string Name { get; set; } public List<Booking> Bookings { get; } = []; }
public class Booking { public int Id { get; set; } public int TrainId { get; set; } public int Seats { get; set; } public bool Cancelled { get; set; } }

public class StationDb(DbContextOptions<StationDb> options) : DbContext(options)
{
    public DbSet<Train> Trains => Set<Train>();
    public DbSet<Booking> Bookings => Set<Booking>();

    public static StationDb Example()
    {
        var db = new StationDb(new DbContextOptionsBuilder<StationDb>().UseInMemoryDatabase(Guid.NewGuid().ToString()).Options);
        db.AddRange(new Train { Name = "Pandian", Bookings = { new Booking { Seats = 3 }, new Booking { Seats = 4 }, new Booking { Seats = 6, Cancelled = true } } },
            new Train { Name = "Cape", Bookings = { new Booking { Seats = 2 } } }, new Train { Name = "Vaigai", Bookings = { new Booking { Seats = 7 } } }, new Train { Name = "Empty" });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
`,
    [B('at least 3 seats', 'using var db = StationDb.Example(); return await Queries.Full(db, 3);', '["Pandian: 7 seats, 2 bookings", "Vaigai: 7 seats, 1 bookings"]'), B('everything', 'using var db = StationDb.Example(); return await Queries.Full(db, 0);', '["Pandian: 7 seats, 2 bookings", "Vaigai: 7 seats, 1 bookings", "Cape: 2 seats, 1 bookings", "Empty: 0 seats, 0 bookings"]'),
      B('exactly the border', 'using var db = StationDb.Example(); return (await Queries.Full(db, 7)).Count;', '2'), B('nothing', 'using var db = StationDb.Example(); return await Queries.Full(db, 8);', '[]'), B('no objects in the memory', 'using var db = StationDb.Example(); await Queries.Full(db, 0); return db.ChangeTracker.Entries().Count();', '0')],
    ['Everything before `ToListAsync()` becomes SQL. Everything after it happens in your memory.', '`Select(t => new { t.Name, Seats = t.Bookings.Sum(...) })` fetches only what you need.', 'Inside of the query you can use `t.Bookings.Where(b => !b.Cancelled)`.'],
    'A projection with `Select` loads three small values for each train and no complete objects. The text is made at the end, because formatting isn\'t a job for the database.'),
  C('c11-seat', ['Entity Framework', 'concurrency'], 'The Last Seat', 'Two people press "Book" in the same second. One of them must get a friendly no.',
    'Write `Office.Book(db, trainId, name)`. It returns `booked`, `full` or `unknown train`.\n\n- Booking means: put the name into `Passengers` of the train. When there are as many names as `Seats`, the train is full.\n- `Version` in `Train` is a concurrency token. If somebody else was faster, `SaveChangesAsync` throws a `DbUpdateConcurrencyException`. Then forget your changes (`db.ChangeTracker.Clear()`), read the train again and try once more, until it is booked or full.\n- Raise `Version` by 1 with each booking.',
    cs`
using Microsoft.EntityFrameworkCore;

using var db = SeatDb.Open("demo", seats: 1);
Console.WriteLine(await Office.Book(db, 1, "Mani"));
Console.WriteLine(await Office.Book(db, 1, "Leela"));

public static class Office
{
    public static async Task<string> Book(SeatDb db, int trainId, string name)
    {
        // Your code here
        await Task.CompletedTask;
        return "";
    }
}

public class Train { public int Id { get; set; } public int Seats { get; set; } public List<string> Passengers { get; set; } = []; public int Version { get; set; } }

public class SeatDb(DbContextOptions<SeatDb> options) : DbContext(options)
{
    public DbSet<Train> Trains => Set<Train>();
    protected override void OnModelCreating(ModelBuilder model) => model.Entity<Train>().Property(t => t.Version).IsConcurrencyToken();

    public static SeatDb Open(string name, int seats = -1)
    {
        var db = new SeatDb(new DbContextOptionsBuilder<SeatDb>().UseInMemoryDatabase(name).Options);
        if (seats < 0) return db;
        db.Add(new Train { Seats = seats });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
`, cs`
using Microsoft.EntityFrameworkCore;

using var db = SeatDb.Open("demo", seats: 1);
Console.WriteLine(await Office.Book(db, 1, "Mani"));
Console.WriteLine(await Office.Book(db, 1, "Leela"));

public static class Office
{
    public static async Task<string> Book(SeatDb db, int trainId, string name)
    {
        while (true)
        {
            Train? train = await db.Trains.FirstOrDefaultAsync(t => t.Id == trainId);
            if (train is null) return "unknown train";
            if (train.Passengers.Count >= train.Seats) return "full";

            train.Passengers.Add(name);
            train.Version++;
            try
            {
                await db.SaveChangesAsync();
                return "booked";
            }
            catch (DbUpdateConcurrencyException)
            {
                db.ChangeTracker.Clear();
            }
        }
    }
}

public class Train { public int Id { get; set; } public int Seats { get; set; } public List<string> Passengers { get; set; } = []; public int Version { get; set; } }

public class SeatDb(DbContextOptions<SeatDb> options) : DbContext(options)
{
    public DbSet<Train> Trains => Set<Train>();
    protected override void OnModelCreating(ModelBuilder model) => model.Entity<Train>().Property(t => t.Version).IsConcurrencyToken();

    public static SeatDb Open(string name, int seats = -1)
    {
        var db = new SeatDb(new DbContextOptionsBuilder<SeatDb>().UseInMemoryDatabase(name).Options);
        if (seats < 0) return db;
        db.Add(new Train { Seats = seats });
        db.SaveChanges();
        db.ChangeTracker.Clear();
        return db;
    }
}
`,
    [B('two seats, three people', 'using var db = SeatDb.Open("a", 2); var r = new List<string>(); foreach (var n in new[] { "A", "B", "C" }) r.Add(await Office.Book(db, 1, n)); using var look = SeatDb.Open("a"); var t = look.Trains.Single(); return (r, t.Passengers, t.Version);', '(["booked", "booked", "full"], ["A", "B"], 2)'),
      B('an unknown train', 'using var db = SeatDb.Open("b", 1); return (await Office.Book(db, 77, "A"), db.Trains.Single().Passengers);', '("unknown train", [])'),
      B('somebody else was faster', 'using var first = SeatDb.Open("c", 2); using var second = SeatDb.Open("c"); var old = second.Trains.Single(); await Office.Book(first, 1, "A"); var r = await Office.Book(second, 1, "B"); using var look = SeatDb.Open("c"); return (r, look.Trains.Single().Passengers);', '("booked", ["A", "B"])'),
      B('and took the last seat', 'using var first = SeatDb.Open("d", 1); using var second = SeatDb.Open("d"); var old = second.Trains.Single(); await Office.Book(first, 1, "A"); var r = await Office.Book(second, 1, "B"); using var look = SeatDb.Open("d"); return (r, look.Trains.Single().Passengers);', '("full", ["A"])')],
    ['`db.Trains.FirstOrDefaultAsync(t => t.Id == trainId)` gives the train or `null`.', 'The loop: read, check, change, save. On a `DbUpdateConcurrencyException` start from the top.', 'Why the `Clear()`? Without it, Entity Framework gives you the old train again, with the old version.'],
    'The database compares `Version`: "change this train, but only if it is still version 3". Whoever comes second changes 0 rows, gets the exception and looks again.', { difficulty: 'hard' }),
  C('c11-secret', ['passwords', 'PBKDF2', 'security'], 'A Password Is Never Stored', 'Databases get stolen. With this function the thief has nothing in the hand.',
    'Write two methods in `Passwords`:\n\n- `Hash(string password)` returns a text `salt.key`, both as Base64. The salt: 16 random bytes, new each time. The key: 32 bytes from `Rfc2898DeriveBytes.Pbkdf2` with SHA256 and `Rounds` rounds.\n- `Check(string password, string stored)` returns whether the password is right. A broken `stored` text gives `false`, never an exception. Compare in a way that always takes the same time.',
    cs`
using System.Security.Cryptography;

string stored = Passwords.Hash("tea-with-ginger");
Console.WriteLine($"{Passwords.Check("tea-with-ginger", stored)} {Passwords.Check("coffee", stored)}");

public static class Passwords
{
    public const int Rounds = 1000; // for this page. On a server 600000

    public static string Hash(string password)
    {
        // Your code here
        return password;
    }

    public static bool Check(string password, string stored) => password == stored;
}
`, cs`
using System.Security.Cryptography;

string stored = Passwords.Hash("tea-with-ginger");
Console.WriteLine($"{Passwords.Check("tea-with-ginger", stored)} {Passwords.Check("coffee", stored)}");

public static class Passwords
{
    public const int Rounds = 1000; // for this page. On a server 600000

    static byte[] Key(string password, byte[] salt) => Rfc2898DeriveBytes.Pbkdf2(password, salt, Rounds, HashAlgorithmName.SHA256, 32);

    public static string Hash(string password)
    {
        byte[] salt = RandomNumberGenerator.GetBytes(16);
        return $"{Convert.ToBase64String(salt)}.{Convert.ToBase64String(Key(password, salt))}";
    }

    public static bool Check(string password, string stored)
    {
        string[] parts = stored.Split('.');
        if (parts.Length != 2) return false;
        try
        {
            byte[] salt = Convert.FromBase64String(parts[0]);
            byte[] key = Convert.FromBase64String(parts[1]);
            return CryptographicOperations.FixedTimeEquals(Key(password, salt), key);
        }
        catch (FormatException)
        {
            return false;
        }
    }
}
`,
    [B('the right one', 'return Passwords.Check("tea", Passwords.Hash("tea"));', 'true'), B('a wrong one', 'return (Passwords.Check("Tea", Passwords.Hash("tea")), Passwords.Check("", Passwords.Hash("tea")));', '(false, false)'), B('a new salt each time', 'return Passwords.Hash("tea") == Passwords.Hash("tea");', 'false'),
      B('16 and 32 bytes', 'var p = Passwords.Hash("tea").Split(\'.\'); return (p.Length, Convert.FromBase64String(p[0]).Length, Convert.FromBase64String(p[1]).Length);', '(2, 16, 32)'),
      B('really PBKDF2 with SHA256', 'var salt = Enumerable.Range(0, 16).Select(i => (byte)i).ToArray(); var key = System.Security.Cryptography.Rfc2898DeriveBytes.Pbkdf2("மணி", salt, Passwords.Rounds, System.Security.Cryptography.HashAlgorithmName.SHA256, 32); return Passwords.Check("மணி", Convert.ToBase64String(salt) + "." + Convert.ToBase64String(key));', 'true'),
      B('broken texts', 'return (Passwords.Check("a", ""), Passwords.Check("a", "x"), Passwords.Check("a", "?.?"), Passwords.Check("a", "a.b.c"));', '(false, false, false, false)')],
    ['`RandomNumberGenerator.GetBytes(16)`, never `Random`. That one can be predicted.', 'To check, you calculate the key again with the **same** salt. That is why it stands in the stored text.', '`CryptographicOperations.FixedTimeEquals` compares two arrays. `==` on arrays only asks whether it is the same object.'],
    'The salt makes two equal passwords look different. The many rounds make each guess expensive. In a finished project take `PasswordHasher` from ASP.NET Identity, which does the same.'),
  C('c11-login', ['login', 'sessions', 'cookies'], 'Who Are You?', 'A login is three small rules. Whoever forgets one of them is in the news.',
    'The user `mani` with the password `ginger` exists already. Build:\n\n| Request | Answer |\n|---|---|\n| `POST /login` with `{"user":"mani","password":"ginger"}` | 200 `{"user":"mani"}` and a cookie `session` |\n| wrong user **or** password | 401 `{"error":"wrong user or password"}`, the same text for both |\n| `GET /me` | 200 `{"user":"mani"}` with a valid cookie, else 401 without a body |\n| `POST /logout` | 204. After it the old cookie is worth nothing |\n\nThe cookie holds only a random, unguessable text and is `HttpOnly`, `Secure` and `SameSite=Lax`. Who it belongs to is known only by the server.',
    cs`
// try: GET /me
// try: POST /login {"user": "mani", "password": "ginger"}
// try: GET /me
// try: POST /logout
// try: GET /me
using System.Collections.Concurrent;
using System.Security.Cryptography;

var app = WebApplication.CreateBuilder(args).Build();
bool Known(string? user, string? password) => user == "mani" && password == "ginger"; // think of Passwords.Check here
var sessions = new ConcurrentDictionary<string, string>(); // random text -> user

// Your code here

app.Run();

record Login(string? User, string? Password);
`, cs`
// try: GET /me
// try: POST /login {"user": "mani", "password": "ginger"}
// try: GET /me
// try: POST /logout
// try: GET /me
using System.Collections.Concurrent;
using System.Security.Cryptography;

var app = WebApplication.CreateBuilder(args).Build();
bool Known(string? user, string? password) => user == "mani" && password == "ginger"; // think of Passwords.Check here
var sessions = new ConcurrentDictionary<string, string>(); // random text -> user

app.MapPost("/login", (Login login, HttpResponse response) =>
{
    if (!Known(login.User, login.Password)) return Results.Json(new { error = "wrong user or password" }, statusCode: 401);

    string id = RandomNumberGenerator.GetHexString(32);
    sessions[id] = login.User!;
    response.Cookies.Append("session", id, new CookieOptions { HttpOnly = true, Secure = true, SameSite = SameSiteMode.Lax });
    return Results.Ok(new { user = login.User });
});

app.MapGet("/me", (HttpRequest request) =>
    request.Cookies["session"] is string id && sessions.TryGetValue(id, out string? user)
        ? Results.Ok(new { user })
        : Results.StatusCode(401));

app.MapPost("/logout", (HttpRequest request, HttpResponse response) =>
{
    if (request.Cookies["session"] is string id) sessions.TryRemove(id, out _);
    response.Cookies.Delete("session");
    return Results.NoContent();
});

app.Run();

record Login(string? User, string? Password);
`,
    [W('nobody', [['GET', '/me']], ['401']), W('login and look', [['POST', '/login', { user: 'mani', password: 'ginger' }], ['GET', '/me']], ['200 {"user":"mani"}', '200 {"user":"mani"}']),
      W('the same answer for both mistakes', [['POST', '/login', { user: 'mani', password: 'x' }], ['POST', '/login', { user: 'x', password: 'ginger' }], ['GET', '/me']], ['401 {"error":"wrong user or password"}', '401 {"error":"wrong user or password"}', '401']),
      W('a made-up cookie', [['GET', '/me', null, { Cookie: 'session=mani' }]], ['401']), W('logout', [['POST', '/login', { user: 'mani', password: 'ginger' }], ['POST', '/logout'], ['GET', '/me']], ['200 {"user":"mani"}', '204', '401']),
      W('the old cookie after the logout', [['POST', '/login', { user: 'mani', password: 'ginger' }], ['POST', '/logout'], ['GET', '/me', null, { Cookie: 'session=$session' }]], ['200 {"user":"mani"}', '204', '401']),
      W('the flags of the cookie', [['POST', '/login', { user: 'mani', password: 'ginger' }]], ['200 [session=...; path=/; secure; samesite=lax; httponly] {"user":"mani"}'], { header: 'Set-Cookie' })],
    ['`RandomNumberGenerator.GetHexString(32)` gives a text that nobody can guess.', '`response.Cookies.Append("session", id, new CookieOptions { HttpOnly = true, ... })`, and `request.Cookies["session"]` reads it.', 'Deleting the cookie in the browser is not enough. Somebody may have copied it. Throw the session away on the server.'],
    '`HttpOnly` hides the cookie from scripts, `Secure` sends it only over HTTPS, and `SameSite` keeps foreign pages from using it. The same error text for both mistakes tells nobody which users exist.', { difficulty: 'hard' }),

  // ---------- 12 Build It Alone ----------
  C('c12-report', ['files', 'LINQ', 'format'], 'Project 1: The Month Report', 'A whole program from an empty file, with nobody who holds your hand. That is the job.',
    'The program gets the name of a file as its first argument: `args[0]`. The lines look like this, with a head line:\n\n```\ndate;train;minutes\n2026-12-01;Pandian;5\n```\n\n`minutes` is the delay, a whole number, 0 or more. Print a line for each train, by name, and then a sum:\n\n```\nPandian          2 rides   50 % on time   worst 12 min (2026-12-03)\nVaigai           1 ride   100 % on time\ntotal: 3 rides, 2 lines skipped\n```\n\n- Name: 15 places. Rides: right in 3 places, then `rides` or `ride `. Percent: right in 5 places.\n- "On time" means less than 6 minutes. Percent as a whole number, half goes up.\n- `worst` only if the worst delay is more than 0. With equal ones, the earliest date.\n- Lines with a wrong date (`yyyy-MM-dd`), without a train or with wrong minutes are skipped. Empty lines are ignored and not counted.\n- Without an argument, print `usage: report <file>` and end with exit code **2**. If the file isn\'t there, print `cannot read <file>` with exit code **1**.',
    cs`
// The program starts here. args holds the arguments.
Console.WriteLine(args.Length);
`, cs`
using System.Globalization;

if (args.Length == 0)
{
    Console.WriteLine("usage: report <file>");
    return 2;
}
if (!File.Exists(args[0]))
{
    Console.WriteLine($"cannot read {args[0]}");
    return 1;
}

var rides = new List<Ride>();
int skipped = 0;
foreach (string line in File.ReadLines(args[0]).Skip(1).Where(l => !string.IsNullOrWhiteSpace(l)))
{
    if (Ride.Parse(line) is Ride ride) rides.Add(ride);
    else skipped++;
}

foreach (var group in rides.GroupBy(r => r.Train).OrderBy(g => g.Key))
{
    int count = group.Count();
    int onTime = group.Count(r => r.Minutes < 6);
    var percent = (int)Math.Round(100m * onTime / count, MidpointRounding.AwayFromZero);
    Ride worst = group.OrderByDescending(r => r.Minutes).ThenBy(r => r.Date).First();
    string row = $"{group.Key,-15}{count,3} {(count == 1 ? "ride " : "rides")}{percent,5} % on time";
    if (worst.Minutes > 0) row += $"   worst {worst.Minutes} min ({worst.Date:yyyy-MM-dd})";
    Console.WriteLine(row);
}
Console.WriteLine($"total: {rides.Count} rides, {skipped} lines skipped");
return 0;

record Ride(DateOnly Date, string Train, int Minutes)
{
    public static Ride? Parse(string line)
    {
        string[] parts = line.Split(';', StringSplitOptions.TrimEntries);
        if (parts.Length != 3 || parts[1] == "") return null;
        if (!DateOnly.TryParseExact(parts[0], "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out DateOnly date)) return null;
        if (!int.TryParse(parts[2], out int minutes) || minutes < 0) return null;
        return new Ride(date, parts[1], minutes);
    }
}
`,
    [O('two trains', '', 'Pandian          2 rides   50 % on time   worst 12 min (2026-12-03)\nVaigai           1 ride   100 % on time\ntotal: 3 rides, 2 lines skipped', { args: ['dec.csv'], files: { 'dec.csv': 'date;train;minutes\n2026-12-03;Pandian;12\n2026-12-01;Pandian;5\n2026-12-01;Vaigai;0\n\n2026-13-01;Vaigai;0\n2026-12-01;Vaigai;x\n' } }),
      O('equal delays, rounding', '', 'A                3 rides   67 % on time   worst 9 min (2026-01-02)\nB                8 rides   13 % on time   worst 6 min (2026-01-01)\ntotal: 11 rides, 0 lines skipped', { args: ['x.csv'], files: { 'x.csv': 'h\n2026-01-05;A;5\n2026-01-02;A;9\n2026-01-01;A;0\n2026-01-01;B;1\n' + [7, 6, 5, 4, 3, 2, 1].map(d => `2026-01-0${d};B;6\n`).join('') } }),
      O('broken lines', '', 'total: 0 rides, 5 lines skipped', { args: ['x.csv'], files: { 'x.csv': 'h\na\n2026-1-1;A;5\n2026-01-01;;5\n2026-01-01;A;-5\n2026-01-01;A;5;6\n' } }), O('no argument', '', 'usage: report <file>', { code: 2 }), O('no file', '', 'cannot read nothing.csv', { args: ['nothing.csv'], code: 1, files: {} })],
    [], 'Reading, checking, calculating and printing are four separate steps. Because `Parse` gives a `Ride` or `null`, the rest of the program sees only good data.', { assessment: true, difficulty: 'hard' }),
  C('c12-window', ['classes', 'async', 'rules'], 'Project 2: The Ticket Window', 'Rules, order and many people at the same time: a small piece of a real reservation system.',
    'Write the class `TicketWindow(int seats, IClock clock)`. The interface `IClock` has `DateTime Now { get; }`.\n\n- `string? Hold(string name, int count)`: reserves seats for **10 minutes** and returns a number like `R1`, `R2`... If there aren\'t enough free seats, or `count` is below 1, it returns `null`, and no number is used up.\n- `bool Buy(string number)`: turns a valid reservation into a purchase. An unknown, bought, cancelled or expired number gives `false`.\n- `bool Cancel(string number)`: gives the seats of a valid reservation back. For everything that `Buy` would refuse, it gives `false`.\n- `int Free`: free seats now. Expired reservations don\'t count any more. Exactly after 10 minutes, a reservation is expired.\n- `IReadOnlyList<string> Sold`: `Mani x2`, in the order of the purchases.\n\nThe methods are called by many threads at the same time.',
    cs`
var window = new TicketWindow(5, new RealClock());
Console.WriteLine(window.Free);

public interface IClock { DateTime Now { get; } }
public class RealClock : IClock { public DateTime Now => DateTime.UtcNow; }

public class TicketWindow(int seats, IClock clock)
{
    public int Free => 0;
}
`, cs`
var window = new TicketWindow(5, new RealClock());
string? number = window.Hold("Mani", 2);
Console.WriteLine($"{number} {window.Free} {window.Buy(number!)} {string.Join(", ", window.Sold)}");

public interface IClock { DateTime Now { get; } }
public class RealClock : IClock { public DateTime Now => DateTime.UtcNow; }

public class TicketWindow(int seats, IClock clock)
{
    record Hold_(string Name, int Count, DateTime Until);

    static readonly TimeSpan holdTime = TimeSpan.FromMinutes(10);
    readonly Lock door = new();
    readonly Dictionary<string, Hold_> holds = [];
    readonly List<string> sold = [];
    int left = seats; // without the ones that are sold
    int last;

    public int Free { get { lock (door) return FreeNow(); } }
    public IReadOnlyList<string> Sold { get { lock (door) return sold.ToArray(); } }

    public string? Hold(string name, int count)
    {
        lock (door)
        {
            if (count < 1 || count > FreeNow()) return null;
            string number = $"R{++last}";
            holds[number] = new Hold_(name, count, clock.Now + holdTime);
            return number;
        }
    }

    public bool Buy(string number)
    {
        lock (door)
        {
            if (Take(number) is not Hold_ hold) return false;
            left -= hold.Count;
            sold.Add($"{hold.Name} x{hold.Count}");
            return true;
        }
    }

    public bool Cancel(string number)
    {
        lock (door) return Take(number) is not null;
    }

    Hold_? Take(string number)
    {
        RemoveOld();
        return holds.Remove(number, out Hold_? hold) ? hold : null;
    }

    int FreeNow()
    {
        RemoveOld();
        return left - holds.Values.Sum(h => h.Count);
    }

    void RemoveOld()
    {
        DateTime now = clock.Now;
        foreach (string number in holds.Where(h => h.Value.Until <= now).Select(h => h.Key).ToList()) holds.Remove(number);
    }
}
`,
    [B('hold and buy', 'var w = new TicketWindow(5, new Watch()); var n = w.Hold("Mani", 2); return (n, w.Free, w.Buy(n!), w.Free, w.Sold);', '("R1", 3, true, 3, ["Mani x2"])', { more: 'public class Watch : IClock { public DateTime Now { get; set; } = new(2026, 12, 24, 8, 0, 0); }' }),
      B('not enough seats, no number used', 'var w = new TicketWindow(3, new Watch()); return (w.Hold("A", 4), w.Hold("B", 0), w.Hold("C", 3), w.Hold("D", 1), w.Free);', '(null, null, "R1", null, 0)'),
      B('cancel', 'var w = new TicketWindow(3, new Watch()); var n = w.Hold("A", 3)!; return (w.Cancel(n), w.Free, w.Cancel(n), w.Buy(n), w.Hold("B", 3));', '(true, 3, false, false, "R2")'),
      B('bought is bought', 'var w = new TicketWindow(3, new Watch()); var n = w.Hold("A", 1)!; w.Buy(n); return (w.Buy(n), w.Cancel(n), w.Free, w.Sold);', '(false, false, 2, ["A x1"])'),
      B('9 minutes 59 seconds', 'var c = new Watch(); var w = new TicketWindow(2, c); var n = w.Hold("A", 2)!; c.Now = c.Now.AddSeconds(599); return (w.Free, w.Buy(n));', '(0, true)'), B('exactly 10 minutes', 'var c = new Watch(); var w = new TicketWindow(2, c); var n = w.Hold("A", 2)!; c.Now = c.Now.AddMinutes(10); return (w.Free, w.Buy(n), w.Cancel(n), w.Hold("B", 2));', '(2, false, false, "R2")'),
      B('a purchase never expires', 'var c = new Watch(); var w = new TicketWindow(2, c); w.Buy(w.Hold("A", 1)!); c.Now = c.Now.AddDays(1); return w.Free;', '1'), B('unknown numbers', 'var w = new TicketWindow(2, new Watch()); return (w.Buy("R9"), w.Cancel(""));', '(false, false)'),
      B('the order of the purchases', 'var w = new TicketWindow(9, new Watch()); var a = w.Hold("A", 1)!; var b = w.Hold("B", 2)!; w.Buy(b); w.Buy(a); return w.Sold;', '["B x2", "A x1"]'),
      B('many at the same time', 'var w = new TicketWindow(1000, new Watch()); int got = 0; await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => Task.Run(() => { for (int i = 0; i < 300; i++) if (w.Hold("X", 1) is string n) { Interlocked.Increment(ref got); w.Buy(n); } }))); return (got, w.Free, w.Sold.Count);', '(1000, 0, 1000)')],
    [], 'The clock comes from outside, so a test can turn it forward by 10 minutes. One lock protects everything that belongs together, and old reservations are thrown out before each answer.', { assessment: true, difficulty: 'hard' }),
  C('c12-api', ['ASP.NET Core', 'validation', 'rules'], 'Project 3: The Lost Property API', 'The last project is a whole service. If you can build this from an empty file, you can start in a team.',
    'Build a web API for lost things, in memory. A thing looks like this:\n\n`{"id":1,"what":"umbrella","where":"platform 2","state":"found"}`\n\n| Request | Answer |\n|---|---|\n| `POST /things` with `what` and `where` | 201 with the thing. `state` is `found` |\n| `GET /things` | all things by id. `?state=found` and `?q=umb` (part of `what`, big and small letters don\'t matter) can be combined |\n| `GET /things/1` | 200 or 404 |\n| `POST /things/1/return` with `{"to":"Mani"}` | 200 with the thing. `state` is now `returned` |\n| `GET /stats` | `{"found":1,"returned":2}` |\n\nErrors look like `{"error":"..."}`:\n\n- 400 `what is missing` or `where is missing` (the first one that is wrong), also for spaces only. All texts are cut at both ends.\n- 400 `unknown state` for `?state=` with something else\n- 404 `not found`, also for `return`\n- 400 `to is missing` for a return without a name. An unknown thing comes before this error.\n- 409 `already returned`',
    cs`
// try: POST /things {"what": "umbrella", "where": "platform 2"}
// try: GET /things
var app = WebApplication.CreateBuilder(args).Build();

app.Run();
`, cs`
// try: POST /things {"what": "umbrella", "where": "platform 2"}
// try: GET /things
// try: POST /things/1/return {"to": "Mani"}
// try: GET /stats
var app = WebApplication.CreateBuilder(args).Build();
var things = new List<Thing>();
var door = new Lock();

static IResult Error(int status, string error) => Results.Json(new { error }, statusCode: status);
static string? Clean(string? text) => string.IsNullOrWhiteSpace(text) ? null : text.Trim();

app.MapPost("/things", (NewThing wish) =>
{
    if (Clean(wish.What) is not string what) return Error(400, "what is missing");
    if (Clean(wish.Where) is not string where) return Error(400, "where is missing");
    lock (door)
    {
        var thing = new Thing(things.Count + 1, what, where, "found");
        things.Add(thing);
        return Results.Created($"/things/{thing.Id}", thing);
    }
});

app.MapGet("/things", (string? state, string? q) =>
{
    if (state is not (null or "found" or "returned")) return Error(400, "unknown state");
    lock (door)
    {
        return Results.Ok(things
            .Where(t => state is null || t.State == state)
            .Where(t => q is null || t.What.Contains(q, StringComparison.OrdinalIgnoreCase))
            .ToList());
    }
});

app.MapGet("/things/{id:int}", (int id) =>
{
    lock (door) return things.Find(t => t.Id == id) is Thing thing ? Results.Ok(thing) : Error(404, "not found");
});

app.MapPost("/things/{id:int}/return", (int id, Return back) =>
{
    lock (door)
    {
        int index = things.FindIndex(t => t.Id == id);
        if (index < 0) return Error(404, "not found");
        if (Clean(back.To) is null) return Error(400, "to is missing");
        if (things[index].State == "returned") return Error(409, "already returned");
        things[index] = things[index] with { State = "returned" };
        return Results.Ok(things[index]);
    }
});

app.MapGet("/stats", () =>
{
    lock (door) return new { found = things.Count(t => t.State == "found"), returned = things.Count(t => t.State == "returned") };
});

app.Run();

record NewThing(string? What, string? Where);
record Return(string? To);
record Thing(int Id, string What, string Where, string State);
`,
    [W('add and look up', [['POST', '/things', { what: ' umbrella ', where: 'platform 2' }], ['GET', '/things/1'], ['GET', '/things/2']], ['201 {"id":1,"what":"umbrella","where":"platform 2","state":"found"}', '200 {"id":1,"what":"umbrella","where":"platform 2","state":"found"}', '404 {"error":"not found"}']),
      W('missing texts', [['POST', '/things', {}], ['POST', '/things', { what: 'cap', where: ' ' }], ['GET', '/things']], ['400 {"error":"what is missing"}', '400 {"error":"where is missing"}', '200 []']),
      W('give it back once', [['POST', '/things', { what: 'cap', where: 'hall' }], ['POST', '/things/1/return', { to: 'Mani' }], ['POST', '/things/1/return', { to: 'Leela' }], ['GET', '/things/1']], ['201 {"id":1,"what":"cap","where":"hall","state":"found"}', '200 {"id":1,"what":"cap","where":"hall","state":"returned"}', '409 {"error":"already returned"}', '200 {"id":1,"what":"cap","where":"hall","state":"returned"}']),
      W('a return without a name', [['POST', '/things/7/return', {}], ['POST', '/things', { what: 'cap', where: 'hall' }], ['POST', '/things/1/return', { to: ' ' }], ['GET', '/stats']], ['404 {"error":"not found"}', '201 {"id":1,"what":"cap","where":"hall","state":"found"}', '400 {"error":"to is missing"}', '200 {"found":1,"returned":0}']),
      W('search', [['POST', '/things', { what: 'Red cap', where: 'hall' }], ['POST', '/things', { what: 'blue CAP', where: 'bus' }], ['POST', '/things', { what: 'bag', where: 'bus' }], ['POST', '/things/1/return', { to: 'A' }], ['GET', '/things?q=cap&state=found'], ['GET', '/things?state=returned'], ['GET', '/things?q=BAG'], ['GET', '/things?state=lost'], ['GET', '/stats']],
        ['201 {"id":1,"what":"Red cap","where":"hall","state":"found"}', '201 {"id":2,"what":"blue CAP","where":"bus","state":"found"}', '201 {"id":3,"what":"bag","where":"bus","state":"found"}', '200 {"id":1,"what":"Red cap","where":"hall","state":"returned"}', '200 [{"id":2,"what":"blue CAP","where":"bus","state":"found"}]', '200 [{"id":1,"what":"Red cap","where":"hall","state":"returned"}]', '200 [{"id":3,"what":"bag","where":"bus","state":"found"}]', '400 {"error":"unknown state"}', '200 {"found":2,"returned":1}'])],
    [], 'Small helpers (`Error`, `Clean`) keep the routes short. Every route takes the lock once, checks from the outside to the inside and changes something only at the end.', { assessment: true, difficulty: 'hard' }),
  M('kc-c12-list', ['requests', 'thread safety'], 'It Worked in the Test', 'The last question is one that senior developers get wrong in the interview.',
    'The server works for weeks. On the first day of the holidays it crashes with "Index was outside the bounds of the array" inside of `List.Add`. Why?', cs`
var visits = new List<string>();
app.MapGet("/", (HttpRequest r) =>
{
    visits.Add(r.Headers.UserAgent.ToString());
    return $"visitor number {visits.Count}";
});
`,
    ['Many requests run at the same time, and `List<T>` doesn\'t allow that', 'A `List<T>` can hold only 65,536 texts, and on that day the number of requests was higher', 'The header is sometimes empty', '`MapGet` must not change data'],
    [],
    'ASP.NET answers requests in parallel. `List<T>` is made for one thread at a time. Take a `lock`, a `ConcurrentQueue<T>`, or for a counter only `Interlocked.Increment`.', { assessment: true })
];
