/** C# track, chapters 1 to 4. */
import { cs, M, S, C, T, B, O } from './kit.js';

export const CSHARP_BASICS = [
  // ---------- 1 First Steps ----------
  M('kc-c1-cut', ['int', 'double', 'division'], 'Seven Divided by Two', 'This surprise is in real invoices and real progress bars. Who has seen it once finds it in seconds.',
    'What does this print?', cs`
double half = 7 / 2;
Console.WriteLine(half * 2);
`,
    ['6', '7', '7.0', 'It does not compile, because the types are different'],
    ['Which types stand left and right of the `/`?', 'The box on the left decides nothing. The division happens first.'],
    '`7` and `2` are both `int`, so `7 / 2` is `3`. Only then the `3` goes into the `double`. Write `7 / 2.0` or `(double)a / b`.'),
  C('c1-board', ['string', 'TryParse', 'interpolation'], 'One Row of the Departure Board', 'Taking a line apart, checking it and printing it in columns is what every small tool does.',
    'One line comes in: the name of a train and its delay in minutes, for example `Vaigai Express;12`. There can be spaces around both parts.\n\nPrint one row. The name takes **20 places**, filled up on the right. The state takes **10 places**, filled up on the left:\n\n```\nVaigai Express         +12 min\n```\n\n| Delay | State |\n|---|---|\n| 0 | `on time` |\n| more than 0 | `+12 min` |\n| less than 0 | `early` |\n\nIf there aren\'t exactly two parts, or the delay isn\'t a whole number, print `bad line: ` and the line as it came in.',
    cs`
string line = Console.ReadLine() ?? "";

// Your code here
Console.WriteLine(line);
`, cs`
string line = Console.ReadLine() ?? "";

string[] parts = line.Split(';');
if (parts.Length != 2 || !int.TryParse(parts[1], out int delay))
{
    Console.WriteLine($"bad line: {line}");
    return;
}

string state = "on time";
if (delay > 0) state = $"+{delay} min";
if (delay < 0) state = "early";
Console.WriteLine($"{parts[0].Trim(),-20}{state,10}");
`,
    [O('a late train', 'Vaigai Express;12\n', 'Vaigai Express         +12 min'), O('on time, with spaces', '  Pandian  ; 0 \n', 'Pandian                on time'), O('too early', 'Pearl City;-3\n', 'Pearl City               early'),
      O('no number', 'Pandian;soon\n', 'bad line: Pandian;soon'), O('half a minute', 'Pandian;1.5\n', 'bad line: Pandian;1.5'), O('one part', 'Pandian\n', 'bad line: Pandian'), O('three parts', 'Pandian;5;6\n', 'bad line: Pandian;5;6')],
    ['`line.Split(\';\')` gives an array of texts. Check its `Length` first.', '`int.TryParse(text, out int delay)` answers `true` or `false` and never crashes.', '`$"{name,-20}"` fills up on the right, `$"{state,10}"` on the left.'],
    'Text from outside is never trusted. `TryParse` checks and converts in one step, and `return` ends the program early, so the good path needs no `else`.', { difficulty: 'easy', demoInput: 'Vaigai Express;12\n' }),
  C('c1-fare', ['decimal', 'Math.Round', 'money'], 'The Half Paisa', 'C# rounds 0.125 to 0.12 if you say nothing. An accountant finds that in one day.',
    'Write `Fare.Total(price, people, discountPercent)`. It returns the price of all tickets after the discount as a `decimal`, rounded to 2 digits. **Half goes up**: `0.125` becomes `0.13`.\n\nRound only once, at the end.',
    cs`
Console.WriteLine(Fare.Total(120.50m, 3, 10));

public static class Fare
{
    public static decimal Total(decimal price, int people, int discountPercent)
    {
        // Your code here
        return 0;
    }
}
`, cs`
Console.WriteLine(Fare.Total(120.50m, 3, 10));

public static class Fare
{
    public static decimal Total(decimal price, int people, int discountPercent)
    {
        decimal total = price * people * (100 - discountPercent) / 100;
        return Math.Round(total, 2, MidpointRounding.AwayFromZero);
    }
}
`,
    [T('without a discount', 'Fare.Total(120.50m, 2, 0)', '241'), T('half a paisa goes up', 'Fare.Total(0.25m, 1, 50)', '0.13'), T('less than half goes down', 'Fare.Total(10.33m, 1, 20)', '8.26'),
      T('many small tickets: round at the end', 'Fare.Total(0.25m, 3, 50)', '0.38'), T('everything free', 'Fare.Total(99.99m, 4, 100)', '0'), T('a big group', 'Fare.Total(1999.99m, 1000, 7)', '1859990.7')],
    ['`100 - discountPercent` is what remains to pay, in percent.', 'With an `int` division you would lose the rest. With a `decimal` in the line, nothing is lost.', 'Look at the third value that `Math.Round` can take: `MidpointRounding`.'],
    '`Math.Round` rounds a half to the next **even** digit unless you ask for something else. `decimal` stores 0.1 exactly, `double` doesn\'t. So money is always `decimal`.', { difficulty: 'easy' }),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-refund', ['switch expression', 'conditions'], 'Money Back for Waiting', 'Rules with borders are everywhere, and the bugs sit exactly on the borders.',
    'Write `Refund.Percent(int minutesLate, bool cancelled)`. It returns how many percent of the ticket the passenger gets back:\n\n| Minutes late | Percent |\n|---|---|\n| less than 30 | 0 |\n| 30 to 59 | 25 |\n| 60 to 119 | 50 |\n| 120 or more | 100 |\n\nA cancelled train always gives 100.',
    cs`
foreach (int minutes in new[] { 0, 30, 59, 120 })
    Console.WriteLine($"{minutes} min: {Refund.Percent(minutes, false)} %");

public static class Refund
{
    public static int Percent(int minutesLate, bool cancelled)
    {
        // Your code here
        return 0;
    }
}
`, cs`
foreach (int minutes in new[] { 0, 30, 59, 120 })
    Console.WriteLine($"{minutes} min: {Refund.Percent(minutes, false)} %");

public static class Refund
{
    public static int Percent(int minutesLate, bool cancelled)
    {
        if (cancelled) return 100;
        return minutesLate switch
        {
            < 30 => 0,
            < 60 => 25,
            < 120 => 50,
            _ => 100
        };
    }
}
`,
    [T('on time', 'Refund.Percent(0, false)', '0'), T('29 minutes', 'Refund.Percent(29, false)', '0'), T('30 minutes', 'Refund.Percent(30, false)', '25'), T('59 minutes', 'Refund.Percent(59, false)', '25'), T('60 minutes', 'Refund.Percent(60, false)', '50'),
      T('119 minutes', 'Refund.Percent(119, false)', '50'), T('120 minutes', 'Refund.Percent(120, false)', '100'), T('too early', 'Refund.Percent(-5, false)', '0'), T('cancelled', 'Refund.Percent(0, true)', '100')],
    ['Handle the special case first and leave with `return`.', 'A `switch` expression reads its arms from top to bottom. So each arm needs only its upper border.'],
    'Because the arms are read from top to bottom, `< 60` already means 30 to 59. `_` catches everything else, so no number falls through.', { difficulty: 'easy' }),
  M('kc-c2-foreach', ['foreach', 'List'], 'Cleaning While Walking', 'Every C# developer meets this message in the first month.',
    'What happens here?', cs`
var trains = new List<string> { "Pandian", "old", "Vaigai", "old" };
foreach (string train in trains)
{
    if (train == "old") trains.Remove(train);
}
Console.WriteLine(trains.Count);
`,
    ['It stops with an InvalidOperationException', 'It prints 2', 'It prints 3', 'It does not compile'],
    ['The `foreach` holds a bookmark in the list.', 'What should the bookmark do when the list below it changes?'],
    'A list must not change while a `foreach` walks over it: "Collection was modified". Write `trains.RemoveAll(t => t == "old")`, or build a new list.'),
  C('c2-lost', ['Dictionary', 'loops', 'sorting'], 'The Lost and Found Shelf', 'Counting things that come and go is the core of every stock system.',
    'Each line of the input is a move on the shelf:\n\n```\nin umbrella\nin ball\nout umbrella\n```\n\n`in` puts one piece on the shelf, `out` takes one away. If the thing isn\'t there, print `not here: ball` at once.\n\nAt the end print what is left, one line for each thing, a to z: `umbrella: 2`. Things with 0 pieces don\'t appear. If the shelf is empty, print `empty`.\n\nA thing can have several words: `in red bag`.',
    cs`
var shelf = new Dictionary<string, int>();

while (Console.ReadLine() is string line)
{
    // Your code here
}
`, cs`
var shelf = new Dictionary<string, int>();

while (Console.ReadLine() is string line)
{
    int space = line.IndexOf(' ');
    if (space < 0) continue;
    string move = line[..space];
    string thing = line[(space + 1)..];
    int count = shelf.GetValueOrDefault(thing);

    if (move == "in")
    {
        shelf[thing] = count + 1;
    }
    else if (count == 0)
    {
        Console.WriteLine($"not here: {thing}");
    }
    else
    {
        shelf[thing] = count - 1;
        if (count == 1) shelf.Remove(thing);
    }
}

if (shelf.Count == 0) Console.WriteLine("empty");
foreach (string thing in shelf.Keys.Order())
    Console.WriteLine($"{thing}: {shelf[thing]}");
`,
    [O('things come and go', 'in umbrella\nin ball\nin umbrella\nout umbrella\n', 'ball: 1\numbrella: 1'), O('nothing left', 'in ball\nout ball\n', 'empty'), O('it was never there', 'out ball\nin ball\n', 'not here: ball\nball: 1'),
      O('taken twice', 'in bag\nin cap\nout bag\nout bag\n', 'not here: bag\ncap: 1'), O('several words', 'in red bag\nin red cap\nin red bag\n', 'red bag: 2\nred cap: 1'), O('no input', '', 'empty')],
    ['`shelf.GetValueOrDefault(thing)` gives 0 when the key is not there. `shelf[thing]` would crash.', 'Cut the line at the **first** space only: `line.IndexOf(\' \')`, then `line[..space]` and `line[(space + 1)..]`.', '`shelf.Keys.Order()` gives the names a to z.'],
    'Reading a missing key with `[ ]` throws a `KeyNotFoundException`. `GetValueOrDefault` and `TryGetValue` don\'t.', { demoInput: 'in umbrella\nin ball\nin umbrella\nout umbrella\nout hat\n' }),
  C('c2-seats', ['loops', 'strings'], 'Seats Next to Each Other', 'Finding the first place where something fits: seats, rooms, memory, meeting times.',
    'A row of seats is a text: `.` is free, `x` is taken, for example `x..x...`.\n\nWrite `Seats.Find(row, people)`. It returns the position of the first seat where `people` persons can sit **next to each other**, counted from 0. If there is no such place, return `-1`.\n\nWalk over the row only once.',
    cs`
Console.WriteLine(Seats.Find("x..x...", 3));

public static class Seats
{
    public static int Find(string row, int people)
    {
        // Your code here
        return -1;
    }
}
`, cs`
Console.WriteLine(Seats.Find("x..x...", 3));

public static class Seats
{
    public static int Find(string row, int people)
    {
        int free = 0;
        for (int i = 0; i < row.Length; i++)
        {
            free = row[i] == '.' ? free + 1 : 0;
            if (free == people) return i - people + 1;
        }
        return -1;
    }
}
`,
    [T('at the end', 'Seats.Find("x..x...", 3)', '4'), T('the first place counts', 'Seats.Find("x..x...", 2)', '1'), T('at the start', 'Seats.Find("..x", 2)', '0'), T('one person', 'Seats.Find("xx.x", 1)', '2'),
      T('not together', 'Seats.Find(".x.x.", 2)', '-1'), T('the whole row', 'Seats.Find("....", 4)', '0'), T('more people than seats', 'Seats.Find("...", 4)', '-1'), T('an empty row', 'Seats.Find("", 1)', '-1'),
      T('a very long row', 'Seats.Find(new string(\'.\', 200000) + "x" + new string(\'.\', 200001), 200001)', '200001')],
    ['Count how many free seats came directly before. What happens to this number at an `x`?', 'When the count reaches `people`, you stand on the **last** of these seats. Where is the first?'],
    'One counter that goes back to 0 at every taken seat is enough. A loop inside of a loop would look at the same seats again and again.'),

  // ---------- 3 Methods, Null and Exceptions ----------
  C('c3-clock', ['out', 'TryParse', 'null'], 'Is This a Time?', 'A method that answers "yes, and here it is" or "no" never surprises the one who calls it.',
    'Write `Clock.TryMinutes(text, out minutes)` in the style of `int.TryParse`. It reads a time like `10:45` and gives the minutes since midnight: `645`.\n\n- Exactly two digits, a `:` and two digits. Spaces around it are fine.\n- Hours go from 00 to 23, minutes from 00 to 59.\n- Anything else, also `null`: the answer is `false` and `minutes` is 0.',
    cs`
Console.WriteLine(Clock.TryMinutes("10:45", out int m) ? m : "no time");

public static class Clock
{
    public static bool TryMinutes(string? text, out int minutes)
    {
        minutes = 0;
        // Your code here
        return false;
    }
}
`, cs`
Console.WriteLine(Clock.TryMinutes("10:45", out int m) ? m : "no time");

public static class Clock
{
    public static bool TryMinutes(string? text, out int minutes)
    {
        minutes = 0;
        text = text?.Trim();
        if (text is null || text.Length != 5 || text[2] != ':') return false;
        foreach (int i in new[] { 0, 1, 3, 4 })
            if (!char.IsAsciiDigit(text[i])) return false;

        int hour = int.Parse(text[..2]);
        int minute = int.Parse(text[3..]);
        if (hour > 23 || minute > 59) return false;
        minutes = hour * 60 + minute;
        return true;
    }
}
`,
    [['a time', '10:45', '(true, 645)'], ['midnight', '00:00', '(true, 0)'], ['the last minute', '23:59', '(true, 1439)'], ['spaces around it', ' 07:05 ', '(true, 425)'], ['24 hours', '24:00', '(false, 0)'], ['60 minutes', '10:60', '(false, 0)'], ['one digit', '7:05', '(false, 0)'],
      ['a plus sign', '+7:05', '(false, 0)'], ['a space inside', '10: 5', '(false, 0)'], ['letters', 'ab:cd', '(false, 0)'], ['empty', '', '(false, 0)']].map(([d, text, want]) => B(d, `var ok = Clock.TryMinutes(${JSON.stringify(text)}, out var m); return (ok, m);`, want))
      .concat(B('null', 'var ok = Clock.TryMinutes(null, out var m); return (ok, m);', '(false, 0)')),
    ['`text?.Trim()` gives `null` for `null` and doesn\'t crash.', '`int.TryParse` alone is too friendly: it also takes `+7` and ` 5`. Look at the characters yourself: `char.IsAsciiDigit`.', 'Check the length first, or `text[2]` stops with an `IndexOutOfRangeException`.'],
    'Every `if` throws out one kind of bad text, and the last lines may trust everything. This is called a guard.'),
  C('c3-label', ['null', '??', '?.'], 'The Name on the Ticket', 'Half of the crashes in C# programs of the past were a `NullReferenceException`. The `?` ended that.',
    'Write `Ticket.Label(title, name, seat)`. Each of the three can be missing: `null`, empty or only spaces.\n\n| title | name | seat | Label |\n|---|---|---|---|\n| `Dr.` | `Mani` | `b12` | `Dr. Mani (B12)` |\n| missing | `Mani` | `B12` | `Mani (B12)` |\n| `Dr.` | missing | `B12` | `Guest (B12)` |\n| missing | `Mani` | missing | `Mani (no seat)` |\n\nCut spaces around all parts. The seat gets big letters.',
    cs`
Console.WriteLine(Ticket.Label("Dr.", "Mani", "b12"));

public static class Ticket
{
    public static string Label(string? title, string? name, string? seat)
    {
        // Your code here
        return $"{title} {name} ({seat})";
    }
}
`, cs`
Console.WriteLine(Ticket.Label("Dr.", "Mani", "b12"));

public static class Ticket
{
    static string? Clean(string? text) => string.IsNullOrWhiteSpace(text) ? null : text.Trim();

    public static string Label(string? title, string? name, string? seat)
    {
        string place = Clean(seat)?.ToUpperInvariant() ?? "no seat";
        string? who = Clean(name);
        if (who is null) return $"Guest ({place})";
        return Clean(title) is string t ? $"{t} {who} ({place})" : $"{who} ({place})";
    }
}
`,
    [T('everything is there', 'Ticket.Label("Dr.", "Mani", "b12")', '"Dr. Mani (B12)"'), T('no title', 'Ticket.Label(null, " Mani ", "B12")', '"Mani (B12)"'), T('an empty title', 'Ticket.Label("  ", "Mani", "B12")', '"Mani (B12)"'), T('no name', 'Ticket.Label("Dr.", null, "B12")', '"Guest (B12)"'),
      T('only spaces as a name', 'Ticket.Label(null, "   ", null)', '"Guest (no seat)"'), T('no seat', 'Ticket.Label(null, "Mani", null)', '"Mani (no seat)"'), T('an empty seat', 'Ticket.Label("Dr.", "Mani", "")', '"Dr. Mani (no seat)"')],
    ['A small method that turns "nothing useful" into `null` makes the rest easy.', '`a ?? b` means: `a`, and if that is `null`, then `b`.', '`text?.ToUpperInvariant()` stays `null` when the text is `null`.'],
    'First bring all kinds of "missing" to one kind, `null`. Then `??` and `?.` do the work, and the compiler watches that you forget nobody.', { difficulty: 'easy' }),
  S('c3-throw', ['exceptions', 'stack trace'], 'The Lost Address', 'At night, the stack trace is the only thing that tells you where the bug is. This line throws it away.',
    'The log always says that the error came from `Save`, but it happened much deeper. Which line destroys the trace?', cs`
void Save(Order order)
{
    try
    {
        store.Write(order);
    }
    catch (IOException e)
    {
        log.Add($"order {order.Id}: {e.Message}");
        throw e;
    }
}
`, 9,
    ['Writing into the log is fine. What happens after it?', 'There are two ways to throw an exception again.'],
    '`throw e;` starts a new trace here. A bare `throw;` passes the same exception on, with the place where it really happened.'),
  C('c3-book', ['exceptions', 'custom exceptions'], 'Sold Out', 'A method must keep its promise or say loudly that it can\'t. "It did half of it" is the worst answer.',
    'Finish the class `Coach`:\n\n- `Book(int people)` takes seats away and returns how many are left.\n- Fewer than 1 person: throw an `ArgumentOutOfRangeException` for `people`.\n- Not enough seats: throw your own `SoldOutException`. It derives from `Exception`, has the property `Left` with the number of free seats, and the message `only 3 seats left`. With one seat: `only 1 seat left`. With none: `no seats left`.\n- After an exception nothing has changed.',
    cs`
var coach = new Coach(5);
Console.WriteLine(coach.Book(2));

public class Coach(int seats)
{
    public int Free { get; private set; } = seats;

    public int Book(int people)
    {
        // Your code here
        Free -= people;
        return Free;
    }
}

public class SoldOutException : Exception
{
    public int Left => 0;
}
`, cs`
var coach = new Coach(5);
Console.WriteLine(coach.Book(2));

public class Coach(int seats)
{
    public int Free { get; private set; } = seats;

    public int Book(int people)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(people, 1);
        if (people > Free) throw new SoldOutException(Free);
        Free -= people;
        return Free;
    }
}

public class SoldOutException(int left) : Exception(left switch
{
    0 => "no seats left",
    1 => "only 1 seat left",
    _ => $"only {left} seats left"
})
{
    public int Left { get; } = left;
}
`,
    [T('two of five', 'new Coach(5).Book(2)', '3'), T('exactly full', 'new Coach(5).Book(5)', '0'), B('too many', 'var c = new Coach(3); try { c.Book(4); return "booked"; } catch (SoldOutException e) { return (e.Message, e.Left, c.Free); }', '("only 3 seats left", 3, 3)'),
      B('one is left', 'var c = new Coach(3); c.Book(2); try { c.Book(2); return "booked"; } catch (SoldOutException e) { return (e.Message, e.Left, c.Free); }', '("only 1 seat left", 1, 1)'),
      B('none is left', 'var c = new Coach(1); c.Book(1); try { c.Book(1); return "booked"; } catch (SoldOutException e) { return (e.Message, e.Left); }', '("no seats left", 0)'),
      B('nobody', 'var c = new Coach(3); try { c.Book(0); return "booked"; } catch (ArgumentOutOfRangeException e) { return (e.ParamName, c.Free); }', '("people", 3)'),
      B('less than nobody', 'var c = new Coach(3); try { c.Book(-2); return "booked"; } catch (ArgumentOutOfRangeException) { return c.Free; }', '3')],
    ['Do all checks first, then change something.', '`class SoldOutException(int left) : Exception("text")` hands the message to the parent class.', '`ArgumentOutOfRangeException.ThrowIfLessThan(people, 1)` is one short line.'],
    'Own exception types let the caller catch exactly this case and read `Left`, without searching in the text of a message.'),

  // ---------- 4 Classes, Records, Interfaces ----------
  C('c4-card', ['class', 'properties', 'encapsulation'], 'The Travel Card', 'A class guards its data. Nobody outside can put it into a state that makes no sense.',
    'Write the class `TravelCard`:\n\n- `Balance`: everybody can read it, only the card changes it. It starts at 0.\n- `TopUp(decimal amount)`: adds money. 0 or less: `ArgumentOutOfRangeException`.\n- `Pay(decimal price)`: returns `true` and takes the money. Not enough: returns `false`, nothing changes. A price below 0: `ArgumentOutOfRangeException`.\n- `History`: an `IReadOnlyList<string>` with lines like `+100` and `-12.5` for everything that worked. A list that somebody got **earlier** must not change later.',
    cs`
var card = new TravelCard();
Console.WriteLine(card.Balance);

public class TravelCard
{
    public decimal Balance { get; set; }

    // Your code here
}
`, cs`
var card = new TravelCard();
card.TopUp(100);
Console.WriteLine($"{card.Pay(12.5m)} {card.Balance} {string.Join(" ", card.History)}");

public class TravelCard
{
    private readonly List<string> history = [];

    public decimal Balance { get; private set; }
    public IReadOnlyList<string> History => history.ToArray();

    public void TopUp(decimal amount)
    {
        ArgumentOutOfRangeException.ThrowIfNegativeOrZero(amount);
        Balance += amount;
        history.Add($"+{amount}");
    }

    public bool Pay(decimal price)
    {
        ArgumentOutOfRangeException.ThrowIfNegative(price);
        if (price > Balance) return false;
        Balance -= price;
        history.Add($"-{price}");
        return true;
    }
}
`,
    [B('top up and pay', 'var c = new TravelCard(); c.TopUp(100); var ok = c.Pay(12.5m); return (ok, c.Balance, c.History);', '(true, 87.5, ["+100", "-12.5"])'), B('not enough money', 'var c = new TravelCard(); c.TopUp(10); var ok = c.Pay(10.01m); return (ok, c.Balance, c.History);', '(false, 10, ["+10"])'),
      B('exactly enough', 'var c = new TravelCard(); c.TopUp(10); var ok = c.Pay(10); return (ok, c.Balance);', '(true, 0)'),
      B('nothing to top up', 'var c = new TravelCard(); try { c.TopUp(0); return "worked"; } catch (ArgumentOutOfRangeException) { return (c.Balance, c.History); }', '(0, [])'),
      B('a price below 0', 'var c = new TravelCard(); c.TopUp(5); try { c.Pay(-5); return "worked"; } catch (ArgumentOutOfRangeException) { return (c.Balance, c.History); }', '(5, ["+5"])'),
      B('an old list stays as it was', 'var c = new TravelCard(); c.TopUp(5); var old = c.History; c.TopUp(6); return (old.Count, c.History.Count);', '(1, 2)'),
      B('nobody writes from outside', 'return (typeof(TravelCard).GetProperty("Balance")!.SetMethod?.IsPublic ?? false, new TravelCard().History is List<string>);', '(false, false)')],
    ['`public decimal Balance { get; private set; }`: everybody reads, only the class writes.', 'Keep a private `List<string>` and give away a copy: `history.ToArray()`.', 'In `Pay`: check first, change afterwards.'],
    '`IReadOnlyList` only hides `Add`. Behind it still stands your list, and somebody can turn it back into one. A copy is really safe.'),
  M('kc-c4-copy', ['class', 'struct', 'references'], 'One Train or Two?', 'Whether `=` copies the thing or only the address decides about many strange bugs.',
    'What does this print?', cs`
var a = new Train { Coaches = 5 };
var b = a;
b.Coaches = 8;

var p = new Seat { Row = 5 };
var q = p;
q.Row = 8;

Console.WriteLine($"{a.Coaches} {p.Row}");

class Train { public int Coaches; }
struct Seat { public int Row; }
`,
    ['8 5', '5 5', '8 8', '5 8'],
    ['`Train` is a `class`. What stands in the variable `a`: the train, or the way to it?', 'A `struct` is a value, like an `int`.'],
    'Variables of a `class` hold a reference: `a` and `b` are two names for one train. A `struct` is copied with every `=`.'),
  C('c4-shift', ['record', 'with', 'immutability'], 'Everything 10 Minutes Later', 'Data that never changes can\'t be changed by mistake. You make a new version instead.',
    'A stop is `record Stop(string Station, int Minute)`.\n\nWrite `Timetable.Shift(stops, from, minutes)`. It returns a **new list**. All stops from the station `from` on (with this one) are `minutes` later. The stops before it stay the same.\n\n- The old list and the old stops don\'t change.\n- An unknown station: throw a `KeyNotFoundException` with the name in the message.',
    cs`
var stops = new List<Stop> { new("Madurai", 0), new("Dindigul", 50), new("Trichy", 130) };
foreach (Stop stop in Timetable.Shift(stops, "Dindigul", 10))
    Console.WriteLine(stop);

public record Stop(string Station, int Minute);

public static class Timetable
{
    public static List<Stop> Shift(IReadOnlyList<Stop> stops, string from, int minutes)
    {
        // Your code here
        return [];
    }
}
`, cs`
var stops = new List<Stop> { new("Madurai", 0), new("Dindigul", 50), new("Trichy", 130) };
foreach (Stop stop in Timetable.Shift(stops, "Dindigul", 10))
    Console.WriteLine(stop);

public record Stop(string Station, int Minute);

public static class Timetable
{
    public static List<Stop> Shift(IReadOnlyList<Stop> stops, string from, int minutes)
    {
        var shifted = new List<Stop>();
        bool late = false;
        foreach (Stop stop in stops)
        {
            if (stop.Station == from) late = true;
            shifted.Add(late ? stop with { Minute = stop.Minute + minutes } : stop);
        }
        if (!late) throw new KeyNotFoundException($"unknown station: {from}");
        return shifted;
    }
}
`,
    [T('from the middle on', 'Timetable.Shift([new("A", 0), new("B", 50), new("C", 130)], "B", 10)', '[Stop { Station = A, Minute = 0 }, Stop { Station = B, Minute = 60 }, Stop { Station = C, Minute = 140 }]'), T('from the start', 'Timetable.Shift([new("A", 0), new("B", 5)], "A", 3)', '[Stop { Station = A, Minute = 3 }, Stop { Station = B, Minute = 8 }]'),
      T('the last one, earlier', 'Timetable.Shift([new("A", 0), new("B", 5)], "B", -2)', '[Stop { Station = A, Minute = 0 }, Stop { Station = B, Minute = 3 }]'),
      B('the old list stays', 'var old = new List<Stop> { new("A", 0), new("B", 5) }; var next = Timetable.Shift(old, "A", 1); return (old[0], old[1], ReferenceEquals(old, next));', '(Stop { Station = A, Minute = 0 }, Stop { Station = B, Minute = 5 }, false)'),
      B('an unknown station', 'try { Timetable.Shift([new("A", 0)], "Kovilpatti", 1); return "worked"; } catch (KeyNotFoundException e) { return e.Message.Contains("Kovilpatti"); }', 'true')],
    ['A record can\'t be changed. `stop with { Minute = ... }` makes a changed copy.', 'A `bool` that becomes `true` at the station and stays `true` is enough.', 'How do you know at the end that the station never came?'],
    '`with` copies all parts and replaces the named ones. Two records with the same content are equal, so tests and comparisons are easy.'),
  C('c4-announce', ['interface', 'exceptions', 'composition'], 'Loudspeaker, Board and SMS', 'An interface says what something can do, not what it is. So you can add a fourth way tomorrow without touching this class.',
    'All ways to tell people something follow this interface:\n\n```csharp\npublic interface IChannel\n{\n    string Name { get; }\n    void Send(string text);\n}\n```\n\nWrite `Announcer(IEnumerable<IChannel> channels)` with the method `Announce(string text)`:\n\n- It sends the text to **all** channels in their order.\n- If a channel throws an exception, the others still get the text.\n- It returns an `IReadOnlyList<string>` with a line for each channel that failed: `SMS: no network`. If everything worked, the list is empty.',
    cs`
var announcer = new Announcer([new Loudspeaker()]);
announcer.Announce("Pandian arrives on platform 2");

public interface IChannel
{
    string Name { get; }
    void Send(string text);
}

public class Loudspeaker : IChannel
{
    public string Name => "Loudspeaker";
    public void Send(string text) => Console.WriteLine($"((( {text} )))");
}

public class Announcer(IEnumerable<IChannel> channels)
{
    public IReadOnlyList<string> Announce(string text)
    {
        // Your code here
        return [];
    }
}
`, cs`
var announcer = new Announcer([new Loudspeaker()]);
announcer.Announce("Pandian arrives on platform 2");

public interface IChannel
{
    string Name { get; }
    void Send(string text);
}

public class Loudspeaker : IChannel
{
    public string Name => "Loudspeaker";
    public void Send(string text) => Console.WriteLine($"((( {text} )))");
}

public class Announcer(IEnumerable<IChannel> channels)
{
    public IReadOnlyList<string> Announce(string text)
    {
        var failed = new List<string>();
        foreach (IChannel channel in channels)
        {
            try
            {
                channel.Send(text);
            }
            catch (Exception e)
            {
                failed.Add($"{channel.Name}: {e.Message}");
            }
        }
        return failed;
    }
}
`,
    [B('all work', 'var a = new Fake("A"); var b = new Fake("B"); var r = new Announcer([a, b]).Announce("hi"); return (r, a.Got, b.Got);', '([], ["hi"], ["hi"])', { more: 'public class Fake(string name, string? error = null) : IChannel { public string Name => name; public List<string> Got = []; public void Send(string text) { if (error != null) throw new InvalidOperationException(error); Got.Add(text); } }' }),
      B('the first one fails', 'var a = new Fake("SMS", "no network"); var b = new Fake("B"); var r = new Announcer([a, b]).Announce("hi"); return (r, b.Got);', '(["SMS: no network"], ["hi"])'),
      B('two fail', 'var b = new Fake("B"); return (new Announcer([new Fake("SMS", "no network"), b, new Fake("Board", "off")]).Announce("x"), b.Got);', '(["SMS: no network", "Board: off"], ["x"])'), B('no channels', 'return new Announcer([]).Announce("x");', '[]'),
      B('twice', 'var a = new Fake("A"); var n = new Announcer([a, new Fake("B", "off")]); n.Announce("1"); return (n.Announce("2"), a.Got);', '(["B: off"], ["1", "2"])')],
    ['The `try` belongs inside of the loop. What happens if it stands around the loop?', '`Announcer` knows only `IChannel`. It never asks which class stands behind it.'],
    'The class works with things that didn\'t exist when you wrote it. The tests use that: they hand in a fake channel that fails on command.'),
  C('c4-last', ['generics', 'constraints'], 'Only the Last Ones Count', 'Generic classes are the reason why you write a container once and not for each type.',
    'Write the class `Latest<T>(int size)`. It remembers only the last `size` values:\n\n- `Add(T value)`: when it is full, the oldest value goes.\n- `Count`: how many are in it.\n- `Items`: an `IReadOnlyList<T>`, oldest first.\n- `Newest`: the last value. If there is none, throw an `InvalidOperationException`.\n- A `size` below 1: `ArgumentOutOfRangeException` when the object is made.\n\n`Add` must not move all other values.',
    cs`
var latest = new Latest<string>(2);
foreach (string name in new[] { "Pandian", "Vaigai", "Pearl City" }) latest.Add(name);
Console.WriteLine(string.Join(", ", latest.Items));

public class Latest<T>(int size)
{
    // Your code here
    public int Count => 0;
    public IReadOnlyList<T> Items => [];
    public void Add(T value) { }
}
`, cs`
var latest = new Latest<string>(2);
foreach (string name in new[] { "Pandian", "Vaigai", "Pearl City" }) latest.Add(name);
Console.WriteLine(string.Join(", ", latest.Items));

public class Latest<T>
{
    private readonly Queue<T> values = new();
    private readonly int size;
    private T? newest;

    public Latest(int size)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(size, 1);
        this.size = size;
    }

    public int Count => values.Count;
    public IReadOnlyList<T> Items => values.ToArray();
    public T Newest => values.Count > 0 ? newest! : throw new InvalidOperationException("nothing in it yet");

    public void Add(T value)
    {
        if (values.Count == size) values.Dequeue();
        values.Enqueue(value);
        newest = value;
    }
}
`,
    [B('the oldest goes', 'var l = new Latest<int>(3); for (int i = 1; i <= 5; i++) l.Add(i); return (l.Items, l.Count, l.Newest);', '([3, 4, 5], 3, 5)'), B('not full yet', 'var l = new Latest<string>(3); l.Add("a"); return (l.Items, l.Count, l.Newest);', '(["a"], 1, "a")'),
      B('empty', 'var l = new Latest<int>(2); try { return l.Newest; } catch (InvalidOperationException) { return (l.Count, l.Items); }', '(0, [])'), B('room for one', 'var l = new Latest<int>(1); l.Add(1); l.Add(2); return l.Items;', '[2]'),
      B('no room at all', 'try { new Latest<int>(0); return "worked"; } catch (ArgumentOutOfRangeException) { return "no"; }', '"no"'), B('null is a value, too', 'var l = new Latest<string?>(2); l.Add("a"); l.Add(null); return (l.Newest, l.Count);', '(null, 2)'),
      B('an old answer stays', 'var l = new Latest<int>(2); l.Add(1); var old = l.Items; l.Add(2); return old;', '[1]'), B('many values', 'var l = new Latest<int>(50000); for (int i = 0; i < 300000; i++) l.Add(i); return (l.Count, l.Items[0], l.Newest);', '(50000, 250000, 299999)')],
    ['Which container of .NET takes away at the front and adds at the back, both quickly?', '`List<T>.RemoveAt(0)` moves all other values one place. With 50000 values that hurts.', '`Queue<T>` has `Enqueue`, `Dequeue` and `Peek`. `Peek` shows the oldest, so remember the newest yourself.'],
    '`T` is a placeholder. `Latest<int>` and `Latest<string>` are two types that the compiler makes for you, and it checks both.')
];
