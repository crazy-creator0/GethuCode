/** C# track, chapters 5 to 8. */
import { cs, M, S, C, T, B, O } from './kit.js';

export const CSHARP_SKILLS = [
  // ---------- 5 Data Structures and Algorithms ----------
  M('kc-c5-contains', ['Big-O', 'HashSet'], 'Fast With 100, Dead With 100,000', 'The code is right, the tests are green, and in production the page hangs. It is nearly always this.',
    'The list has 100,000 tickets, all different. Which change makes the biggest difference?', cs`
var seen = new List<string>();
int twice = 0;
foreach (string ticket in tickets)
{
    if (seen.Contains(ticket)) twice++;
    else seen.Add(ticket);
}
`,
    ['Make `seen` a `HashSet<string>`', 'Make `seen` an array', 'Use a `for` loop instead of `foreach`', 'Sort `tickets` first and keep the rest'],
    ['What does `List.Contains` do when the ticket is not in there?', 'It looks at every single one. How often altogether?'],
    '`List.Contains` walks through the whole list, so that is about 100,000 × 50,000 = 5 billion comparisons. A `HashSet` jumps to the right place directly, however big it is.'),
  C('c5-pair', ['Dictionary', 'complement'], 'Two Vouchers for One Ticket', 'Turning "search for a partner" into "remember what is missing" makes a slow program fast. It is the most asked interview question of all.',
    'A ticket costs `price`. The passenger wants to pay with **exactly two** of the vouchers.\n\nWrite `Vouchers.FindPair(int[] values, int price)`. It returns the two positions as `(int, int)?`, the smaller one first. If no pair fits, return `null`.\n\nIf several pairs fit, take the one whose **second** position comes first. One voucher can\'t be used twice. The list can have 200,000 vouchers.',
    cs`
Console.WriteLine(Vouchers.FindPair([50, 120, 30, 80], 200));

public static class Vouchers
{
    public static (int, int)? FindPair(int[] values, int price)
    {
        // Your code here
        return null;
    }
}
`, cs`
Console.WriteLine(Vouchers.FindPair([50, 120, 30, 80], 200));

public static class Vouchers
{
    public static (int, int)? FindPair(int[] values, int price)
    {
        var positions = new Dictionary<int, int>();
        for (int i = 0; i < values.Length; i++)
        {
            if (positions.TryGetValue(price - values[i], out int first)) return (first, i);
            positions.TryAdd(values[i], i);
        }
        return null;
    }
}
`,
    [T('a pair', 'Vouchers.FindPair([50, 120, 30, 80], 200)', '(1, 3)'), T('no pair', 'Vouchers.FindPair([50, 120, 30], 500)', 'null'), T('one voucher is not two', 'Vouchers.FindPair([100, 30], 200)', 'null'), T('the same value twice', 'Vouchers.FindPair([30, 100, 100], 200)', '(1, 2)'),
      T('the first of several equal ones', 'Vouchers.FindPair([70, 70, 30], 100)', '(0, 2)'), T('the pair that is complete first', 'Vouchers.FindPair([10, 40, 60, 90], 100)', '(1, 2)'), T('nothing there', 'Vouchers.FindPair([], 100)', 'null'),
      T('200,000 vouchers', 'Vouchers.FindPair(Enumerable.Range(0, 200000).Select(i => i * 2).Append(1).Append(4).ToArray(), 399999)', '(199999, 200000)')],
    ['Two loops compare each with each: 20 billion steps for 200,000 vouchers.', 'You hold 120 and need 200. Which value are you looking for? Have you seen it before?', 'A `Dictionary` from value to position answers that at once. Ask first, then put the own value in.'],
    'Asking before adding makes sure that a voucher never finds itself. `TryAdd` keeps the first position when a value comes twice.'),
  C('c5-couple', ['Stack'], 'Couplings', 'Editors, compilers and calculators find a missing bracket exactly like this.',
    'A train plan uses three kinds of couplings: `( )`, `[ ]`, `{ }`. They must close in the right order. All other characters don\'t matter.\n\nWrite `Couplings.FirstMistake(string plan)`:\n\n- Everything fits: return `-1`.\n- A closing bracket that doesn\'t fit: return its position.\n- Brackets that never close: return the position of the **last** opened one that is still open.',
    cs`
Console.WriteLine(Couplings.FirstMistake("engine(coach[bed]coach)"));

public static class Couplings
{
    public static int FirstMistake(string plan)
    {
        // Your code here
        return 0;
    }
}
`, cs`
Console.WriteLine(Couplings.FirstMistake("engine(coach[bed]coach)"));

public static class Couplings
{
    public static int FirstMistake(string plan)
    {
        var open = new Stack<int>();
        for (int i = 0; i < plan.Length; i++)
        {
            char c = plan[i];
            if (c is '(' or '[' or '{')
            {
                open.Push(i);
            }
            else if (c is ')' or ']' or '}')
            {
                char wanted = c switch { ')' => '(', ']' => '[', _ => '{' };
                if (open.Count == 0 || plan[open.Pop()] != wanted) return i;
            }
        }
        return open.Count == 0 ? -1 : open.Peek();
    }
}
`,
    [T('all fine', 'Couplings.FirstMistake("engine(coach[bed]coach)")', '-1'), T('the wrong order', 'Couplings.FirstMistake("a(b[c)d]")', '5'), T('closed too early', 'Couplings.FirstMistake("ab)")', '2'), T('never closed', 'Couplings.FirstMistake("(a[b]")', '0'),
      T('two never closed', 'Couplings.FirstMistake("(a{b")', '2'), T('nothing in it', 'Couplings.FirstMistake("")', '-1'), T('side by side', 'Couplings.FirstMistake("()[]{}")', '-1'), T('the wrong kind', 'Couplings.FirstMistake("{)")', '1')],
    ['The last opened bracket must be the first to close. Which container works like that?', 'Put the **position** on the stack. The character is then `plan[position]`.', '`Pop` and `Peek` crash on an empty stack. Ask for `Count` first.'],
    'Last in, first out: that is a `Stack`. Because positions are on it and not characters, the answer is ready when something is wrong.'),
  C('c5-next', ['binary search'], 'The Next Train', 'Binary search finds one entry in a million with 20 looks. Written by hand it has a bug in nine of ten cases, always at the border.',
    '`times` holds the departures of a line in minutes, sorted from early to late.\n\nWrite `Departures.Next(IReadOnlyList<int> times, int now)`. It returns the position of the first train that leaves at `now` or **later**. If there is none, return `-1`.\n\nThe list has a million entries and each look into it takes time. The check counts the looks: more than 25 are too many. So write the search yourself.',
    cs`
Console.WriteLine(Departures.Next([300, 345, 345, 410], 345));

public static class Departures
{
    public static int Next(IReadOnlyList<int> times, int now)
    {
        // Your code here
        return -1;
    }
}
`, cs`
Console.WriteLine(Departures.Next([300, 345, 345, 410], 345));

public static class Departures
{
    public static int Next(IReadOnlyList<int> times, int now)
    {
        int low = 0, high = times.Count;
        while (low < high)
        {
            int middle = low + (high - low) / 2;
            if (times[middle] < now) low = middle + 1;
            else high = middle;
        }
        return low < times.Count ? low : -1;
    }
}
`,
    [T('between two trains', 'Departures.Next([300, 345, 410], 301)', '1'), T('exactly now', 'Departures.Next([300, 345, 410], 345)', '1'), T('the first of equal ones', 'Departures.Next([300, 345, 345, 345, 410], 345)', '1'), T('before the first', 'Departures.Next([300, 345], 0)', '0'),
      T('after the last', 'Departures.Next([300, 345], 346)', '-1'), T('no trains', 'Departures.Next([], 5)', '-1'), T('only one', 'Departures.Next([300], 300)', '0'),
      B('a million trains, few looks', 'var c = new Counted(1000000); var r = Departures.Next(c, 1234567); return (r, c.Looks <= 25);', '(617284, true)', { more: 'public class Counted(int n) : IReadOnlyList<int> { public int Looks; public int Count => n; public int this[int i] { get { Looks++; return i * 2; } } public IEnumerator<int> GetEnumerator() { for (int i = 0; i < n; i++) yield return this[i]; } System.Collections.IEnumerator System.Collections.IEnumerable.GetEnumerator() => GetEnumerator(); }' })],
    ['Keep two borders: `low` and `high`. The answer is always between them.', 'If the train in the middle is too early, the answer is behind it: `low = middle + 1`. Otherwise it is this one or one before: `high = middle`.', 'Let `high` start at `times.Count`. That means: maybe there is no train at all.'],
    'Every look throws away half of what is left: a million, 500,000, 250,000... After 20 looks one place is left. The loop ends when both borders meet.'),
  C('c5-route', ['graphs', 'BFS', 'Queue'], 'The Way With the Fewest Changes', 'Maps, friend lists, game moves: many problems are points with lines between them.',
    '`lines` says which stations you reach directly from a station: `["Madurai"] = ["Dindigul", "Virudhunagar"]`. A line goes only in the direction that is written there.\n\nWrite `Route.Find(lines, from, to)`. It returns the stations of a way with the fewest steps, with start and goal. If there is no way, return an empty list. From a station to itself: only this station.\n\nIf several ways are equally short, take the one that comes first when you go through the neighbours in the given order. There can be circles, and stations without an own entry.',
    cs`
var lines = new Dictionary<string, string[]>
{
    ["Madurai"] = ["Dindigul", "Virudhunagar"],
    ["Dindigul"] = ["Trichy", "Karur"],
    ["Karur"] = ["Erode"],
    ["Trichy"] = ["Karur", "Madurai"]
};
Console.WriteLine(string.Join(" > ", Route.Find(lines, "Madurai", "Erode")));

public static class Route
{
    public static List<string> Find(Dictionary<string, string[]> lines, string from, string to)
    {
        // Your code here
        return [];
    }
}
`, cs`
var lines = new Dictionary<string, string[]>
{
    ["Madurai"] = ["Dindigul", "Virudhunagar"],
    ["Dindigul"] = ["Trichy", "Karur"],
    ["Karur"] = ["Erode"],
    ["Trichy"] = ["Karur", "Madurai"]
};
Console.WriteLine(string.Join(" > ", Route.Find(lines, "Madurai", "Erode")));

public static class Route
{
    public static List<string> Find(Dictionary<string, string[]> lines, string from, string to)
    {
        var cameFrom = new Dictionary<string, string?> { [from] = null };
        var next = new Queue<string>([from]);
        while (next.Count > 0 && !cameFrom.ContainsKey(to))
        {
            string station = next.Dequeue();
            foreach (string neighbour in lines.GetValueOrDefault(station, []))
                if (cameFrom.TryAdd(neighbour, station)) next.Enqueue(neighbour);
        }

        var way = new List<string>();
        if (!cameFrom.ContainsKey(to)) return way;
        for (string? station = to; station is not null; station = cameFrom[station]) way.Add(station);
        way.Reverse();
        return way;
    }
}
`,
    [B('the short way, not the first one', 'return Route.Find(Net.Lines, "A", "E");', '["A", "C", "E"]', { more: 'public static class Net { public static Dictionary<string, string[]> Lines => new() { ["A"] = ["B", "C"], ["B"] = ["D"], ["C"] = ["E", "A"], ["D"] = ["E"], ["X"] = ["Y"], ["P"] = ["Q", "R"], ["Q"] = ["S"], ["R"] = ["S"] }; }' }),
      B('a direct line', 'return Route.Find(Net.Lines, "A", "B");', '["A", "B"]'), B('no way', 'return Route.Find(Net.Lines, "A", "Y");', '[]'), B('lines go in one direction', 'return Route.Find(Net.Lines, "E", "A");', '[]'), B('already there', 'return Route.Find(Net.Lines, "B", "B");', '["B"]'),
      B('two equal ways', 'return Route.Find(Net.Lines, "P", "S");', '["P", "Q", "S"]'), B('an unknown station', 'return Route.Find(Net.Lines, "Moon", "A");', '[]'),
      B('a very long line', 'var l = Enumerable.Range(0, 20000).ToDictionary(i => i.ToString(), i => new[] { (i + 1).ToString() }); return Route.Find(l, "0", "20000").Count;', '20001')],
    ['Look first at everything one step away, then two steps away. A `Queue` keeps this order for you.', 'Remember for each station from where you came. Then you also know which ones you have seen.', 'At the goal, walk back along these notes and turn the list around.'],
    'This is breadth-first search. The first time you reach the goal is always on a shortest way. The notes stop you from running in circles.', { difficulty: 'hard' }),
  C('c5-platforms', ['PriorityQueue', 'sorting'], 'How Many Platforms?', 'Meeting rooms, servers, taxis: the question is always how many are busy at the same time.',
    'Each stop is `(int Arrive, int Leave)` in minutes. Write `Station.Platforms(stops)`: how many platforms does the station need so that no train waits?\n\nA platform that a train leaves at minute 600 can take the next train at minute 600. The list isn\'t sorted and stays unchanged. It can have 100,000 stops.',
    cs`
Console.WriteLine(Station.Platforms([(600, 610), (605, 620), (610, 615)]));

public static class Station
{
    public static int Platforms(IReadOnlyList<(int Arrive, int Leave)> stops)
    {
        // Your code here
        return 0;
    }
}
`, cs`
Console.WriteLine(Station.Platforms([(600, 610), (605, 620), (610, 615)]));

public static class Station
{
    public static int Platforms(IReadOnlyList<(int Arrive, int Leave)> stops)
    {
        var busy = new PriorityQueue<int, int>(); // when each platform gets free, the earliest first
        foreach (var (arrive, leave) in stops.OrderBy(s => s.Arrive))
        {
            if (busy.Count > 0 && busy.Peek() <= arrive) busy.Dequeue();
            busy.Enqueue(leave, leave);
        }
        return busy.Count;
    }
}
`,
    [T('two at the same time', 'Station.Platforms([(600, 610), (605, 620), (610, 615)])', '2'), T('one after the other', 'Station.Platforms([(0, 5), (5, 9), (9, 12)])', '1'), T('all at once', 'Station.Platforms([(0, 9), (1, 8), (2, 7)])', '3'), T('not sorted', 'Station.Platforms([(20, 30), (0, 10), (5, 25)])', '2'),
      T('a long stop and many short ones', 'Station.Platforms([(0, 100), (10, 20), (20, 30), (30, 40)])', '2'), T('no trains', 'Station.Platforms([])', '0'),
      B('the list stays as it was', 'var l = new List<(int, int)> { (9, 10), (1, 2) }; Station.Platforms(l); return l;', '[(9, 10), (1, 2)]'), B('100,000 stops', 'return Station.Platforms(Enumerable.Range(0, 100000).Select(i => (i, i + 1000)).ToList());', '1000')],
    ['Go through the trains in the order of their arrival. Which platform gets free first?', 'A `PriorityQueue<int, int>` always gives the smallest number first: `Enqueue(leave, leave)`, `Peek()`, `Dequeue()`.', 'Is the earliest platform free, then use it again. If not, you need a new one.'],
    'Only the platform that gets free first is interesting. If even that one is busy, all are. `OrderBy` makes a new order and leaves the list alone.', { difficulty: 'hard' }),
  C('c5-passes', ['dynamic programming'], 'Day Ticket or Month Pass?', 'Dynamic programming sounds big. It only means: solve the small case first and write the answer down.',
    'You know on which days of the year you travel: `days`, sorted, each from 1 to 365.\n\n| Pass | Price |\n|---|---|\n| 1 day | `day` |\n| 7 days in a row | `week` |\n| 30 days in a row | `month` |\n\nWrite `Passes.Cheapest(int[] days, int day, int week, int month)`: the smallest sum of money that covers all travel days.\n\nCareful: a week pass can be cheaper than one day ticket.',
    cs`
Console.WriteLine(Passes.Cheapest([1, 4, 6, 7, 8, 20], 20, 70, 150));

public static class Passes
{
    public static int Cheapest(int[] days, int day, int week, int month)
    {
        // Your code here
        return 0;
    }
}
`, cs`
Console.WriteLine(Passes.Cheapest([1, 4, 6, 7, 8, 20], 20, 70, 150));

public static class Passes
{
    public static int Cheapest(int[] days, int day, int week, int month)
    {
        var travel = days.ToHashSet();
        var cost = new int[366]; // cost[d]: everything up to day d is paid
        for (int d = 1; d <= 365; d++)
        {
            if (!travel.Contains(d))
            {
                cost[d] = cost[d - 1];
                continue;
            }
            cost[d] = Math.Min(cost[d - 1] + day, Math.Min(cost[Math.Max(0, d - 7)] + week, cost[Math.Max(0, d - 30)] + month));
        }
        return cost[365];
    }
}
`,
    [T('a week and a day', 'Passes.Cheapest([1, 4, 6, 7, 8, 20], 20, 70, 150)', '110'), T('only single days', 'Passes.Cheapest([1, 100, 200], 20, 70, 150)', '60'), T('no travel', 'Passes.Cheapest([], 20, 70, 150)', '0'), T('a cheap week', 'Passes.Cheapest([5], 20, 10, 150)', '10'), T('the last day', 'Passes.Cheapest([365], 20, 70, 150)', '20'),
      T('a month', 'Passes.Cheapest(Enumerable.Range(1, 30).ToArray(), 20, 70, 150)', '150'), T('a month and a day', 'Passes.Cheapest(Enumerable.Range(1, 31).ToArray(), 20, 70, 150)', '170'), T('seven days fit, the eighth doesn\'t', 'Passes.Cheapest([1, 2, 3, 4, 5, 6, 7, 8], 20, 70, 1500)', '90'),
      T('every day of the year', 'Passes.Cheapest(Enumerable.Range(1, 365).ToArray(), 20, 70, 150)', '1870')],
    ['Think about the **last** travel day. Which pass covers it? There are only three answers.', 'With a week pass on day 20, everything after day 13 is paid. What did the days up to 13 cost? You know that already.', 'Fill an array `cost` from day 1 to day 365. Days without travel cost nothing extra.'],
    'Each day looks back at answers that are already written down: 1, 7 or 30 days ago. Trying all combinations would take longer than the year itself.', { difficulty: 'hard' }),

  // ---------- 6 LINQ ----------
  M('kc-c6-later', ['LINQ', 'deferred execution'], 'The Query That Waits', 'A query is a recipe, not a meal. Who forgets that gets old data or does the work ten times.',
    'What does this print?', cs`
var delays = new List<int> { 5, 40 };
var late = delays.Where(d => d > 30);
delays.Add(90);
Console.WriteLine(late.Count());
`,
    ['2', '1', '3', 'It stops, because the list changed'],
    ['When does `Where` look at the list?', 'It happens at `Count()`, not at `Where`.'],
    '`Where` only writes down what to do. The work starts when somebody reads: `Count()`, `ToList()`, `foreach`. To hold the state of now, add `.ToList()`.'),
  C('c6-busy', ['GroupBy', 'OrderBy', 'Take'], 'The Busiest Stations', 'Group, add up, sort, take the first: every dashboard in the world is made of this.',
    'Write `Report.Busiest(IEnumerable<Trip> trips, int count)`. It returns texts like `Madurai: 740`, one for each of the busiest stations:\n\n- Add up `People` for each station.\n- The biggest sum first. With the same sum: by name, a to z.\n- At most `count` lines.\n- Stations whose sum is 0 don\'t appear.\n\nTry it as **one** query.',
    cs`
Trip[] trips = [new("Madurai", 500), new("Trichy", 300), new("Madurai", 240)];
foreach (string line in Report.Busiest(trips, 5)) Console.WriteLine(line);

public record Trip(string Station, int People);

public static class Report
{
    public static List<string> Busiest(IEnumerable<Trip> trips, int count)
    {
        // Your code here
        return [];
    }
}
`, cs`
Trip[] trips = [new("Madurai", 500), new("Trichy", 300), new("Madurai", 240)];
foreach (string line in Report.Busiest(trips, 5)) Console.WriteLine(line);

public record Trip(string Station, int People);

public static class Report
{
    public static List<string> Busiest(IEnumerable<Trip> trips, int count) => trips
        .GroupBy(t => t.Station)
        .Select(g => (Station: g.Key, People: g.Sum(t => t.People)))
        .Where(s => s.People > 0)
        .OrderByDescending(s => s.People)
        .ThenBy(s => s.Station)
        .Take(count)
        .Select(s => $"{s.Station}: {s.People}")
        .ToList();
}
`,
    [T('sums', 'Report.Busiest([new("Madurai", 500), new("Trichy", 300), new("Madurai", 240)], 5)', '["Madurai: 740", "Trichy: 300"]'), T('only the first', 'Report.Busiest([new("A", 1), new("B", 3), new("C", 2)], 2)', '["B: 3", "C: 2"]'), T('the same sum', 'Report.Busiest([new("C", 5), new("A", 5), new("B", 5)], 3)', '["A: 5", "B: 5", "C: 5"]'),
      T('small trips make a big sum', 'Report.Busiest([new("A", 5), new("B", 3), new("B", 3)], 1)', '["B: 6"]'), T('nobody', 'Report.Busiest([new("A", 0), new("B", 2)], 5)', '["B: 2"]'), T('no trips', 'Report.Busiest([], 5)', '[]')],
    ['`GroupBy(t => t.Station)` gives groups. Each has a `Key` and is itself a list of trips.', 'After `OrderByDescending(...)` comes `ThenBy(...)` for the same sums.', 'The order of the steps matters. What happens if `Take` stands before the sorting?'],
    'Read a query like a conveyor belt: each step gets what the step before lets through. `Take` before sorting would take any stations, not the busiest.'),
  S('c6-order', ['LINQ', 'OrderBy'], 'Sorted Twice', 'It looks sorted on the test data, and the customer calls anyway.',
    'The list should be sorted by line, and inside of each line by time. Which line is wrong?', cs`
var plan = trains
    .Where(t => t.Active)
    .OrderBy(t => t.Line)
    .OrderBy(t => t.Departure)
    .Select(t => $"{t.Line} {t.Departure}")
    .ToList();
`, 3,
    ['What does the second sorting know about the first?', 'There is a special method for "and if these are equal".'],
    'The second `OrderBy` sorts everything again, now only by time. `ThenBy(t => t.Departure)` keeps the order by line and sorts inside of it.'),
  C('c6-late', ['join', 'Average', 'DefaultIfEmpty'], 'Trains Without a Report', 'Joining two lists is easy. Not losing the ones without a partner is the part that is forgotten.',
    'There are `Train(int Id, string Name)` and `Delay(int TrainId, int Minutes)`.\n\nWrite `Punctual.Report(trains, delays)`. For each train, in the given order, return a text:\n\n- `Pandian: 2 delays, 7.5 min` with the average, always with one digit after the dot\n- `Pandian: 1 delay, 4.0 min` for exactly one\n- `Vaigai: always on time` without any\n\nDelays of trains that don\'t exist are ignored. There can be 20,000 trains and 20,000 delays.',
    cs`
Train[] trains = [new(1, "Pandian"), new(2, "Vaigai")];
Delay[] delays = [new(1, 5), new(1, 10)];
foreach (string line in Punctual.Report(trains, delays)) Console.WriteLine(line);

public record Train(int Id, string Name);
public record Delay(int TrainId, int Minutes);

public static class Punctual
{
    public static List<string> Report(IReadOnlyList<Train> trains, IReadOnlyList<Delay> delays)
    {
        // Your code here
        return [];
    }
}
`, cs`
Train[] trains = [new(1, "Pandian"), new(2, "Vaigai")];
Delay[] delays = [new(1, 5), new(1, 10)];
foreach (string line in Punctual.Report(trains, delays)) Console.WriteLine(line);

public record Train(int Id, string Name);
public record Delay(int TrainId, int Minutes);

public static class Punctual
{
    public static List<string> Report(IReadOnlyList<Train> trains, IReadOnlyList<Delay> delays)
    {
        ILookup<int, int> minutes = delays.ToLookup(d => d.TrainId, d => d.Minutes);
        return trains.Select(t => Line(t.Name, minutes[t.Id].ToList())).ToList();
    }

    static string Line(string name, List<int> minutes) => minutes.Count switch
    {
        0 => $"{name}: always on time",
        1 => $"{name}: 1 delay, {minutes[0]:F1} min",
        _ => $"{name}: {minutes.Count} delays, {minutes.Average():F1} min"
    };
}
`,
    [T('two delays', 'Punctual.Report([new(1, "Pandian")], [new(1, 5), new(1, 10)])', '["Pandian: 2 delays, 7.5 min"]'), T('a long average', 'Punctual.Report([new(1, "A")], [new(1, 3), new(1, 3), new(1, 4)])', '["A: 3 delays, 3.3 min"]'), T('without a delay', 'Punctual.Report([new(1, "A"), new(2, "B")], [new(2, 4)])', '["A: always on time", "B: 1 delay, 4.0 min"]'), T('an unknown train', 'Punctual.Report([new(1, "A")], [new(9, 4)])', '["A: always on time"]'),
      T('two trains with the same name', 'Punctual.Report([new(1, "A"), new(2, "A")], [new(1, 3)])', '["A: 1 delay, 3.0 min", "A: always on time"]'), T('nothing at all', 'Punctual.Report([], [])', '[]'),
      B('20,000 of both', 'var t = Enumerable.Range(0, 20000).Select(i => new Train(i, "T" + i)).ToList(); var d = Enumerable.Range(0, 20000).Select(i => new Delay(i, i % 7)).ToList(); return Punctual.Report(t, d)[19999];', '"T19999: 1 delay, 0.0 min"')],
    ['`delays.Where(d => d.TrainId == t.Id)` for each train is 20,000 times 20,000 looks.', '`delays.ToLookup(d => d.TrainId, d => d.Minutes)` groups once. `lookup[id]` is an empty list when there is nothing.', '`Average()` of an empty list throws an exception. Look at the count first.', '`{number:F1}` prints one digit after the dot.'],
    'A lookup is a dictionary with several values for each key, and a missing key gives an empty list instead of a crash. That is just right for "maybe nothing".'),
  C('c6-batch', ['yield', 'extension methods', 'IEnumerable'], 'Groups of Ten, Forever', 'With `yield` you write your own LINQ steps. They work with a list that has no end, because they never ask for more than needed.',
    'Write the extension method `InGroups<T>(this IEnumerable<T> source, int size)`. It gives the values in arrays of `size`. The last array can be shorter.\n\n- It works lazily: who takes only the first group makes the source move only `size` steps.\n- A `size` below 1 throws an `ArgumentOutOfRangeException` **at once**, when the method is called, and not when somebody reads the first group.\n- An empty source gives no group.\n\nWrite it yourself, without `Chunk`.',
    cs`
foreach (int[] group in Enumerable.Range(1, 5).InGroups(2))
    Console.WriteLine(string.Join(" ", group));

public static class Groups
{
    public static IEnumerable<T[]> InGroups<T>(this IEnumerable<T> source, int size)
    {
        // Your code here
        yield break;
    }
}
`, cs`
foreach (int[] group in Enumerable.Range(1, 5).InGroups(2))
    Console.WriteLine(string.Join(" ", group));

public static class Groups
{
    public static IEnumerable<T[]> InGroups<T>(this IEnumerable<T> source, int size)
    {
        ArgumentOutOfRangeException.ThrowIfLessThan(size, 1);
        return Walk(source, size);
    }

    static IEnumerable<T[]> Walk<T>(IEnumerable<T> source, int size)
    {
        var group = new List<T>();
        foreach (T value in source)
        {
            group.Add(value);
            if (group.Count < size) continue;
            yield return group.ToArray();
            group.Clear();
        }
        if (group.Count > 0) yield return group.ToArray();
    }
}
`,
    [T('a rest at the end', 'Enumerable.Range(1, 5).InGroups(2)', '[[1, 2], [3, 4], [5]]'), T('no rest', 'Enumerable.Range(1, 4).InGroups(2)', '[[1, 2], [3, 4]]'), T('one big group', 'new[] { "a", "b" }.InGroups(10)', '[["a", "b"]]'), T('an empty source', 'new int[0].InGroups(3)', '[]'),
      B('a source without an end', 'int steps = 0; IEnumerable<int> Forever() { while (true) yield return ++steps; } var first = Forever().InGroups(3).First(); return (first, steps);', '([1, 2, 3], 3)'), B('a wrong size is noticed at once', 'try { new[] { 1 }.InGroups(0); return "no exception yet"; } catch (ArgumentOutOfRangeException) { return "at once"; }', '"at once"'),
      B('groups don\'t change later', 'var all = Enumerable.Range(1, 4).InGroups(2).ToList(); return all[0];', '[1, 2]')],
    ['`yield return` hands out one value and sleeps until somebody asks for the next.', 'A method with `yield` runs **nothing** before the first value is read, also not your check of `size`.', 'So split it: a normal method that checks, and a second one with `yield`.'],
    'The outer method is a normal one, so it checks at once. The inner one is a machine that runs step by step. All methods of LINQ are built like that.', { difficulty: 'hard' }),

  // ---------- 7 Files, JSON and Dates ----------
  M('kc-c7-using', ['using', 'IDisposable'], 'Who Closes the File?', 'A file that stays open is locked for everybody else. On a server that ends in "too many open files".',
    '`Parse` throws an exception at the third line. What happens to the file?', cs`
using var reader = new StreamReader("trains.csv");
while (reader.ReadLine() is string line)
{
    Parse(line);
}
`,
    ['It is closed, because `using` closes it on every way out', 'It stays open until the program ends', 'It is closed only if `Parse` closes it before it throws the exception', 'It is deleted'],
    ['What is the job of the word `using` in front of `var`?', 'It works like a `try` with a `finally`.'],
    '`using` calls `Dispose()` when the block ends, whether by the last line, by `return` or by an exception.'),
  C('c7-import', ['File', 'TryParse', 'reports'], 'The Import With a Report', 'Real files are dirty. A good import takes what is good and says exactly what is not.',
    'The file `trains.csv` has a head line and then lines like `Pandian;Madurai;497;415.50`: name, goal, kilometres, price.\n\nPrint:\n\n1. for each bad line `line 3: ` and the **first** reason: `4 parts expected`, `no name`, `bad km: abc`, `bad price: x`\n2. at the end `2 trains, 1290 km, 830.75`: number, sum of the kilometres, sum of the prices with 2 digits\n\nKilometres are a whole number above 0. The price is 0 or more, with a dot. Empty lines are skipped but count for the line number. The head line is line 1.\n\nIf the file doesn\'t exist, print `trains.csv not found`.',
    cs`
using System.Globalization;

string[] lines = File.ReadAllLines("trains.csv");
// Your code here
Console.WriteLine(lines.Length);
`, cs`
using System.Globalization;

if (!File.Exists("trains.csv"))
{
    Console.WriteLine("trains.csv not found");
    return;
}

int count = 0, sumKm = 0, number = 0;
decimal sumPrice = 0;
foreach (string line in File.ReadLines("trains.csv"))
{
    number++;
    if (number == 1 || string.IsNullOrWhiteSpace(line)) continue;

    string[] parts = line.Split(';', StringSplitOptions.TrimEntries);
    string? problem = null;
    int km = 0;
    decimal price = 0;
    if (parts.Length != 4) problem = "4 parts expected";
    else if (parts[0] == "") problem = "no name";
    else if (!int.TryParse(parts[2], out km) || km <= 0) problem = $"bad km: {parts[2]}";
    else if (!decimal.TryParse(parts[3], NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out price)) problem = $"bad price: {parts[3]}";

    if (problem is not null)
    {
        Console.WriteLine($"line {number}: {problem}");
        continue;
    }
    count++;
    sumKm += km;
    sumPrice += price;
}
Console.WriteLine($"{count} trains, {sumKm} km, {sumPrice.ToString("F2", CultureInfo.InvariantCulture)}");
`,
    [O('a clean file', '', '2 trains, 1290 km, 830.75', { files: { 'trains.csv': 'name;to;km;price\nPandian;Chennai;497;415.50\nCape;Delhi;793;415.25\n' } }),
      O('every kind of mistake', '', 'line 2: 4 parts expected\nline 4: no name\nline 5: bad km: abc\nline 6: bad km: 0\nline 7: bad price: x\nline 8: bad price: -5\n1 trains, 10 km, 5.00', { files: { 'trains.csv': 'name;to;km;price\na;b\n\n ;b;5;5\nT;b;abc;x\nT;b;0;5\nT;b;5;x\nT;b;5;-5\nT; b ; 10 ; 5 \n' } }),
      O('a comma is not a dot', '', 'line 2: bad price: 1,5\n0 trains, 0 km, 0.00', { files: { 'trains.csv': 'h\nT;b;5;1,5\n' } }), O('only the head', '', '0 trains, 0 km, 0.00', { files: { 'trains.csv': 'name;to;km;price\n' } }), O('no file', '', 'trains.csv not found', { files: {} })],
    ['Go through the lines with a counter of your own. Which number does the head line have?', '`Split(\';\', StringSplitOptions.TrimEntries)` also cuts the spaces.', 'On a German computer `decimal.TryParse("415.50")` gives 41550! Always pass `CultureInfo.InvariantCulture`.', '`NumberStyles.AllowDecimalPoint` refuses signs and thousands commas.'],
    'The first reason wins, because of `else if`. The program never stops at a bad line, and the person who repairs the file sees all of them at once.', { demoFiles: { 'trains.csv': 'name;to;km;price\nPandian;Chennai;497;415.50\nVaigai;Chennai;abc;300\nCape;Delhi;793;415.25\n' } }),
  C('c7-settings', ['System.Text.Json', 'validation', 'exceptions'], 'Settings From a File', 'JSON is only text. Somebody typed it, and somebody forgot something.',
    'Write `Settings.Read(string json)`. It gives a `Settings(string Station, int Platforms, string[] Lines)`.\n\n- The names in the JSON can have small or big letters: `"station"`, `"Station"`.\n- `lines` can be missing. Then it is an empty array.\n- `station` must be there and not empty, `platforms` must be 1 or more.\n\nIf something is wrong, throw a `FormatException` with exactly these messages: `not JSON`, `station is missing`, `platforms must be 1 or more`. A value with a wrong type, like `"platforms": "two"`, is `not JSON`, too.',
    cs`
using System.Text.Json;

Settings s = Settings.Read("""{ "station": "Madurai", "platforms": 6, "lines": ["South", "East"] }""");
Console.WriteLine($"{s.Station}, {s.Platforms} platforms, {s.Lines.Length} lines");

public record Settings(string Station, int Platforms, string[] Lines)
{
    public static Settings Read(string json)
    {
        // Your code here
        return new Settings("", 0, []);
    }
}
`, cs`
using System.Text.Json;

Settings s = Settings.Read("""{ "station": "Madurai", "platforms": 6, "lines": ["South", "East"] }""");
Console.WriteLine($"{s.Station}, {s.Platforms} platforms, {s.Lines.Length} lines");

public record Settings(string Station, int Platforms, string[] Lines)
{
    record Raw(string? Station, int? Platforms, string[]? Lines);

    static readonly JsonSerializerOptions options = new() { PropertyNameCaseInsensitive = true };

    public static Settings Read(string json)
    {
        Raw? raw;
        try
        {
            raw = JsonSerializer.Deserialize<Raw>(json, options);
        }
        catch (JsonException e)
        {
            throw new FormatException("not JSON", e);
        }
        if (string.IsNullOrWhiteSpace(raw?.Station)) throw new FormatException("station is missing");
        if (raw.Platforms is not >= 1) throw new FormatException("platforms must be 1 or more");
        return new Settings(raw.Station, raw.Platforms.Value, raw.Lines ?? []);
    }
}
`,
    [B('everything is there', 'var s = Settings.Read("{\\"station\\":\\"Madurai\\",\\"platforms\\":6,\\"lines\\":[\\"A\\",\\"B\\"]}"); return (s.Station, s.Platforms, s.Lines);', '("Madurai", 6, ["A", "B"])'), B('big letters, no lines', 'var s = Settings.Read("{\\"Station\\":\\"Karur\\",\\"PLATFORMS\\":1}"); return (s.Station, s.Platforms, s.Lines);', '("Karur", 1, [])'),
      ...[['no JSON', 'hello', 'not JSON'], ['cut off', '{"station":"A"', 'not JSON'], ['empty', '', 'not JSON'], ['a wrong type', '{"station":"A","platforms":"two"}', 'not JSON'], ['no station', '{"platforms":2}', 'station is missing'], ['an empty station', '{"station":" ","platforms":2}', 'station is missing'], ['the JSON null', 'null', 'station is missing'], ['no platforms', '{"station":"A"}', 'platforms must be 1 or more'], ['zero platforms', '{"station":"A","platforms":0}', 'platforms must be 1 or more']]
        .map(([d, json, want]) => B(d, `try { return Settings.Read(${JSON.stringify(json)}); } catch (Exception e) { return e; }`, 'FormatException: ' + want))],
    ['`JsonSerializer.Deserialize` doesn\'t complain about missing fields. They are simply `null` or 0.', 'Read into a small private type where everything can be `null`: `int?`, `string?`. Then you see what was missing.', 'Catch only `JsonException`, and give the old exception to the new one, so the cause isn\'t lost.'],
    'Two types, two jobs: `Raw` is what came in, `Settings` is what is checked. Whoever holds a `Settings` never has to check again.'),
  C('c7-service', ['DateOnly', 'HashSet'], 'When Is the Next Service?', 'Dates look easy until the first month end, the first Sunday and the first holiday.',
    'An engine goes to the workshop every `everyDays` days. Write `Workshop.Plan(DateOnly last, int everyDays, IEnumerable<DateOnly> holidays, int count)`. It returns the next `count` dates.\n\n- The next date is `last` plus `everyDays`.\n- If that is a Sunday or a holiday, take the next day that is neither.\n- The date after it is counted from the **real** service day, not from the planned one.',
    cs`
foreach (DateOnly day in Workshop.Plan(new DateOnly(2026, 12, 20), 5, [new DateOnly(2026, 12, 25)], 3))
    Console.WriteLine(day.ToString("yyyy-MM-dd dddd"));

public static class Workshop
{
    public static List<DateOnly> Plan(DateOnly last, int everyDays, IEnumerable<DateOnly> holidays, int count)
    {
        // Your code here
        return [];
    }
}
`, cs`
foreach (DateOnly day in Workshop.Plan(new DateOnly(2026, 12, 20), 5, [new DateOnly(2026, 12, 25)], 3))
    Console.WriteLine(day.ToString("yyyy-MM-dd dddd"));

public static class Workshop
{
    public static List<DateOnly> Plan(DateOnly last, int everyDays, IEnumerable<DateOnly> holidays, int count)
    {
        var closed = holidays.ToHashSet();
        var plan = new List<DateOnly>();
        DateOnly day = last;
        while (plan.Count < count)
        {
            day = day.AddDays(everyDays);
            while (day.DayOfWeek == DayOfWeek.Sunday || closed.Contains(day)) day = day.AddDays(1);
            plan.Add(day);
        }
        return plan;
    }
}
`,
    [T('simple days', 'Workshop.Plan(new(2026, 12, 1), 7, [], 2)', '[2026-12-08, 2026-12-15]'), T('over the end of the year', 'Workshop.Plan(new(2026, 12, 28), 5, [], 1)', '[2027-01-02]'), T('a leap year', 'Workshop.Plan(new(2028, 2, 28), 1, [], 1)', '[2028-02-29]'), T('a Sunday', 'Workshop.Plan(new(2026, 12, 21), 6, [], 1)', '[2026-12-28]'),
      T('a holiday and then a Sunday', 'Workshop.Plan(new(2026, 12, 21), 5, [new(2026, 12, 26)], 1)', '[2026-12-28]'), T('two holidays', 'Workshop.Plan(new(2026, 12, 20), 4, [new(2026, 12, 24), new(2026, 12, 25)], 1)', '[2026-12-26]'),
      T('the next one counts from the real day', 'Workshop.Plan(new(2026, 12, 21), 6, [], 2)', '[2026-12-28, 2027-01-04]'), T('none', 'Workshop.Plan(new(2026, 12, 21), 6, [], 0)', '[]')],
    ['`DateOnly` can\'t be changed. `day.AddDays(1)` gives a new date.', 'After a holiday there can be a Sunday, and after it a holiday again. Is one `if` enough?', '`day.DayOfWeek == DayOfWeek.Sunday`'],
    'A `while` skips as many closed days as there are. `AddDays` knows month ends and leap years, so you never calculate with 30 or 31.'),

  // ---------- 8 Async ----------
  M('kc-c8-order', ['async', 'await'], 'In Which Order?', 'If you can answer this one, `async` has no secrets for you.',
    'What does this print?', cs`
Console.Write("A");
Task work = Work();
Console.Write("C");
await work;
Console.Write("D");

async Task Work()
{
    Console.Write("B");
    await Task.Delay(50);
    Console.Write("x");
}
`,
    ['ABCxD', 'ACBxD', 'ABxCD', 'ACDBx'],
    ['An `async` method starts like a normal one. When does it give the control back?', 'It comes back at the first `await` that really has to wait.'],
    '`Work()` runs at once until its `await`. There it gives back an unfinished `Task`, so `C` comes. `await work` waits for the rest, `x`, and then comes `D`.'),
  C('c8-all', ['Task.WhenAll', 'exceptions'], 'Ask All Stations at Once', 'Ten questions of one second each: ten seconds one after the other, one second at the same time.',
    'Write `Control.AskAll(stations, ask)`. `ask` is a function that asks one station and gives its delay in minutes later.\n\n- Ask **all** stations at the same time.\n- Return a `Dictionary<string, int>` with the delay of each station.\n- A station whose question fails gets `-1`. The others are not disturbed.',
    cs`
async Task<int> Ask(string station)
{
    await Task.Delay(30);
    return station.Length;
}
foreach (var (station, delay) in await Control.AskAll(["Madurai", "Karur"], Ask))
    Console.WriteLine($"{station}: {delay}");

public static class Control
{
    public static async Task<Dictionary<string, int>> AskAll(IEnumerable<string> stations, Func<string, Task<int>> ask)
    {
        // Your code here
        await Task.CompletedTask;
        return [];
    }
}
`, cs`
async Task<int> Ask(string station)
{
    await Task.Delay(30);
    return station.Length;
}
foreach (var (station, delay) in await Control.AskAll(["Madurai", "Karur"], Ask))
    Console.WriteLine($"{station}: {delay}");

public static class Control
{
    public static async Task<Dictionary<string, int>> AskAll(IEnumerable<string> stations, Func<string, Task<int>> ask)
    {
        async Task<(string Station, int Delay)> Safe(string station)
        {
            try
            {
                return (station, await ask(station));
            }
            catch (Exception)
            {
                return (station, -1);
            }
        }

        var answers = await Task.WhenAll(stations.Select(Safe));
        return answers.ToDictionary(a => a.Station, a => a.Delay);
    }
}
`,
    [B('all answers', 'return await Control.AskAll(["A", "BB"], async s => { await Task.Delay(5); return s.Length; });', '{"A": 1, "BB": 2}'), B('one fails later', 'return await Control.AskAll(["A", "B", "C"], async s => { await Task.Delay(5); if (s == "B") throw new TimeoutException(); return 7; });', '{"A": 7, "B": -1, "C": 7}'),
      B('one fails before it starts', 'return await Control.AskAll(["A", "B"], s => s == "A" ? throw new InvalidOperationException() : Task.FromResult(3));', '{"A": -1, "B": 3}'), B('no stations', 'return await Control.AskAll([], s => Task.FromResult(1));', '{}'),
      B('really at the same time', 'int now = 0, most = 0; await Control.AskAll(Enumerable.Range(0, 20).Select(i => "S" + i), async s => { most = Math.Max(most, Interlocked.Increment(ref now)); await Task.Delay(20); Interlocked.Decrement(ref now); return 1; }); return most;', '20')],
    ['`await` inside of a `foreach` asks one after the other.', '`stations.Select(...)` starts all, `await Task.WhenAll(...)` waits for all and gives an array.', 'If one task fails, `WhenAll` throws, and the good answers are gone. So put the `try` around each single question.'],
    'The `try` stands in a small method for one station. So one mistake costs one answer and not all of them.'),
  C('c8-limit', ['SemaphoreSlim', 'Task.WhenAll'], 'Three Counters, a Hundred People', 'If you send 5,000 requests at once, the other side breaks down or locks you out.',
    'Write `Pool.Run<TIn, TOut>(items, limit, work)`:\n\n- `work` runs for each item, but at most `limit` run at the same time.\n- As soon as one ends, the next one starts.\n- The answers come in the order of the items, as a `TOut[]`.\n- If one fails, the exception comes out of `Run`.',
    cs`
int[] squares = await Pool.Run([1, 2, 3, 4], 2, async n =>
{
    await Task.Delay(20);
    return n * n;
});
Console.WriteLine(string.Join(" ", squares));

public static class Pool
{
    public static async Task<TOut[]> Run<TIn, TOut>(IEnumerable<TIn> items, int limit, Func<TIn, Task<TOut>> work)
    {
        // Your code here
        await Task.CompletedTask;
        return [];
    }
}
`, cs`
int[] squares = await Pool.Run([1, 2, 3, 4], 2, async n =>
{
    await Task.Delay(20);
    return n * n;
});
Console.WriteLine(string.Join(" ", squares));

public static class Pool
{
    public static async Task<TOut[]> Run<TIn, TOut>(IEnumerable<TIn> items, int limit, Func<TIn, Task<TOut>> work)
    {
        using var places = new SemaphoreSlim(limit);

        async Task<TOut> One(TIn item)
        {
            await places.WaitAsync();
            try
            {
                return await work(item);
            }
            finally
            {
                places.Release();
            }
        }

        return await Task.WhenAll(items.Select(One));
    }
}
`,
    [B('the order stays', 'return await Pool.Run(new[] { 30, 5, 15 }, 3, async n => { await Task.Delay(n); return n; });', '[30, 5, 15]'), B('never more than the limit', 'int now = 0, most = 0; await Pool.Run(Enumerable.Range(0, 12), 3, async n => { most = Math.Max(most, Interlocked.Increment(ref now)); await Task.Delay(8); Interlocked.Decrement(ref now); return n; }); return most;', '3'),
      B('no waiting for the slowest of a group', 'var order = new List<int>(); await Pool.Run(new[] { 120, 10, 11, 12 }, 2, async n => { await Task.Delay(n); lock (order) order.Add(n); return n; }); return order[^1];', '120'), B('no items', 'return await Pool.Run(new int[0], 2, n => Task.FromResult(n));', '[]'),
      B('an exception comes out', 'try { await Pool.Run(new[] { 1, 2 }, 1, async n => { await Task.Delay(1); if (n == 2) throw new TimeoutException("no answer"); return n; }); return "worked"; } catch (TimeoutException e) { return e.Message; }', '"no answer"'),
      B('a failed one gives its place back', 'int done = 0; try { await Pool.Run(new[] { 1, 2, 3 }, 1, async n => { await Task.Delay(1); if (n == 1) throw new Exception("x"); done++; return n; }); } catch (Exception) { } return done;', '2')],
    ['A `SemaphoreSlim(limit)` is a box with `limit` keys: `await box.WaitAsync()` takes one, `box.Release()` puts it back.', 'What happens to the key when `work` throws an exception? Use `finally`.', '`Task.WhenAll` keeps the order of the tasks, however late they end.'],
    'All tasks start, but most of them wait at the box. Without `finally`, every mistake would lose a key, and in the end everybody would wait forever.', { difficulty: 'hard' }),
  S('c8-lost', ['async', 'exceptions'], 'The Booking That Vanished', 'No message, no crash, and the booking isn\'t in the database. The most expensive missing word in C#.',
    'Sometimes saving fails, but nobody ever sees "saving failed". Which line is wrong?', cs`
async Task Book(Order order)
{
    try
    {
        await Check(order);
        SaveAsync(order);
        await SendMail(order);
    }
    catch (IOException e)
    {
        log.Add($"saving failed: {e.Message}");
    }
}
`, 5,
    ['Compare the three calls in the `try`.', 'Who waits for the task that nobody holds?'],
    'Without `await`, `SaveAsync` starts and the method goes on. The exception stays in a `Task` that nobody looks at, and the mail goes out anyway. Take the warning CS4014 seriously.'),
  C('c8-timeout', ['CancellationToken', 'timeouts'], 'Don\'t Wait Forever', 'Every call over a network needs a time limit. And who gives up must also tell the worker to stop.',
    'Write `Patience.Try<T>(work, limit, fallback, stop)`:\n\n- `work` is a `Func<CancellationToken, Task<T>>`. Start it with a token of your own.\n- If it ends in time, return its result.\n- If the `limit` (a `TimeSpan`) is over, cancel the token and return `fallback`.\n- If the token `stop` of the caller is cancelled, cancel the work as well. Then the `OperationCanceledException` must come out, **not** the fallback.\n- Other exceptions of `work` simply come out.\n\n`work` always listens to its token.',
    cs`
string answer = await Patience.Try(async token =>
{
    await Task.Delay(500, token);
    return "platform 3";
}, TimeSpan.FromMilliseconds(50), "ask at the counter");
Console.WriteLine(answer);

public static class Patience
{
    public static async Task<T> Try<T>(Func<CancellationToken, Task<T>> work, TimeSpan limit, T fallback, CancellationToken stop = default)
    {
        // Your code here
        return await work(stop);
    }
}
`, cs`
string answer = await Patience.Try(async token =>
{
    await Task.Delay(500, token);
    return "platform 3";
}, TimeSpan.FromMilliseconds(50), "ask at the counter");
Console.WriteLine(answer);

public static class Patience
{
    public static async Task<T> Try<T>(Func<CancellationToken, Task<T>> work, TimeSpan limit, T fallback, CancellationToken stop = default)
    {
        using var clock = CancellationTokenSource.CreateLinkedTokenSource(stop);
        clock.CancelAfter(limit);
        try
        {
            return await work(clock.Token);
        }
        catch (OperationCanceledException) when (clock.IsCancellationRequested && !stop.IsCancellationRequested)
        {
            return fallback;
        }
    }
}
`,
    [B('in time', 'return await Patience.Try(async t => { await Task.Delay(5, t); return 1; }, TimeSpan.FromSeconds(3), -1);', '1'), B('too slow', 'return await Patience.Try(async t => { await Task.Delay(3000, t); return 1; }, TimeSpan.FromMilliseconds(20), -1);', '-1'),
      B('the work is told to stop', 'bool told = false; await Patience.Try(async t => { try { await Task.Delay(3000, t); } catch (OperationCanceledException) { told = true; throw; } return 1; }, TimeSpan.FromMilliseconds(20), -1); return told;', 'true'),
      B('the caller gives up', 'using var c = new CancellationTokenSource(20); try { return await Patience.Try(async t => { await Task.Delay(3000, t); return 1; }, TimeSpan.FromSeconds(2), -1, c.Token); } catch (OperationCanceledException) { return "cancelled"; }', '"cancelled"'),
      B('another exception', 'try { return await Patience.Try<int>(async t => { await Task.Delay(1, t); throw new FormatException("bad"); }, TimeSpan.FromSeconds(2), -1); } catch (FormatException e) { return e.Message; }', '"bad"')],
    ['`CancellationTokenSource.CreateLinkedTokenSource(stop)` makes a source that also stops when the caller stops.', '`source.CancelAfter(limit)` is the alarm clock.', 'In both cases an `OperationCanceledException` arrives. Ask `stop.IsCancellationRequested` to see who it was: `catch (...) when (...)`.'],
    '`when` lets an exception pass that isn\'t yours, with its whole trace. `using` puts the alarm clock away when the work was faster.', { difficulty: 'hard' }),
  C('c8-once', ['ConcurrentDictionary', 'caching', 'Task'], 'Loaded Only Once', 'A hundred people open the timetable at 8:00. If all hundred ask the database at the same moment, it goes down.',
    'Write `Cache<T>(Func<string, Task<T>> load)` with the method `Task<T> Get(string key)`:\n\n- The first `Get` for a key calls `load`. Later ones get the same answer without calling it.\n- Many calls **at the same time** for a new key also call `load` only once. All get its answer.\n- If `load` fails, all who waited get the exception. The next `Get` tries again.\n- Different keys don\'t wait for each other.',
    cs`
var cache = new Cache<string>(async key =>
{
    Console.WriteLine($"loading {key}");
    await Task.Delay(20);
    return key.ToUpper();
});
await Task.WhenAll(cache.Get("madurai"), cache.Get("madurai"));
Console.WriteLine(await cache.Get("madurai"));

public class Cache<T>(Func<string, Task<T>> load)
{
    public Task<T> Get(string key)
    {
        // Your code here
        return load(key);
    }
}
`, cs`
var cache = new Cache<string>(async key =>
{
    Console.WriteLine($"loading {key}");
    await Task.Delay(20);
    return key.ToUpper();
});
await Task.WhenAll(cache.Get("madurai"), cache.Get("madurai"));
Console.WriteLine(await cache.Get("madurai"));

public class Cache<T>(Func<string, Task<T>> load)
{
    private readonly Dictionary<string, Task<T>> tasks = [];

    public Task<T> Get(string key)
    {
        lock (tasks)
        {
            if (tasks.TryGetValue(key, out Task<T>? known) && !known.IsFaulted && !known.IsCanceled) return known;
            return tasks[key] = Load(key);
        }
    }

    // async, so that an exception always ends up in the task
    private async Task<T> Load(string key) => await load(key);
}
`,
    [B('one after the other', 'int calls = 0; var c = new Cache<int>(async k => { await Task.Delay(1); return ++calls; }); return (await c.Get("a"), await c.Get("a"), calls);', '(1, 1, 1)'), B('fifty at the same time', 'int calls = 0; var c = new Cache<int>(async k => { calls++; await Task.Delay(20); return k.Length; }); var all = await Task.WhenAll(Enumerable.Range(0, 50).Select(i => c.Get("abc"))); return (calls, all.Sum());', '(1, 150)'),
      B('other keys', 'int calls = 0; var c = new Cache<string>(async k => { calls++; await Task.Delay(1); return k + "!"; }); return (await c.Get("a"), await c.Get("b"), calls);', '("a!", "b!", 2)'),
      B('a mistake is not kept', 'int calls = 0; var c = new Cache<int>(async k => { await Task.Delay(1); if (++calls == 1) throw new TimeoutException(); return 5; }); string first = "worked"; try { await c.Get("a"); } catch (TimeoutException) { first = "failed"; } return (first, await c.Get("a"), calls);', '("failed", 5, 2)'),
      B('a mistake before the first await', 'int calls = 0; var c = new Cache<int>(k => ++calls == 1 ? throw new TimeoutException() : Task.FromResult(5)); string first = "worked"; try { await c.Get("a"); } catch (TimeoutException) { first = "failed"; } return (first, await c.Get("a"));', '("failed", 5)'),
      B('keys don\'t wait for each other', 'var order = new List<string>(); var c = new Cache<int>(async k => { await Task.Delay(k == "slow" ? 80 : 1); lock (order) order.Add(k); return 1; }); await Task.WhenAll(c.Get("slow"), c.Get("fast")); return order;', '["fast", "slow"]')],
    ['Don\'t store the answer. Store the **task**. It exists from the first moment on, and everybody can `await` it.', 'On a server, two threads can come at the same time. A `lock` around looking and storing makes one thing of both.', 'How do you see that a stored task has failed? `IsFaulted`. Then load again.'],
    'A `Task` can be awaited by many. So the first caller puts it into the cache, and the 99 others wait for the same one. Inside of a `lock` you can\'t `await`, and here you don\'t have to.', { difficulty: 'hard' })
];
