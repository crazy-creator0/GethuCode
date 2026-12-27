# C#: From the First Line to Your Own Web Service

C# is used for company software, web servers, desktop programs and most games made with Unity. Everything on this page runs with the **real** C# compiler and the real .NET, inside of your browser. The first start downloads about 11 MB, after that it is quick.

## Chapter 1 — First Steps

> [!story]
> Meera runs the railway station of Virudhunagar Junction. Every train has its platform, every platform has its sign, and nobody may put a goods train where a passenger train belongs. Visitors find that strict. Meera only smiles: in thirty years, no two trains have met on one track. That is C#: every thing has a type, and the compiler is the signal box that says no **before** something happens.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What C# Is Good At | 1.1 |
| Your First Program | 1.2 |
| Boxes With a Type | 1.3 |
| Read, Check, Print | 1.4 |
| Numbers and Money | 1.5 |

### Lab 1.1 — What C# Is Good At

| | Python | C# |
|---|---|---|
| When do you hear about a wrong type? | when this line runs | before the program starts |
| Speed | fine for most things | about as fast as Java and Go |
| Help from the editor | good | excellent, because every type is known |
| Typical use | data, AI, scripts | company software, web services, games |

Two names appear everywhere. **C#** is the language. **.NET** is what your program runs on: the runtime and a huge library. Both are free and run on Windows, Mac and Linux.

On your own computer, get the **.NET 10 SDK** from [dotnet.microsoft.com](https://dotnet.microsoft.com/download), open a **new** terminal and type:

```bash
dotnet --version            # 10 or newer
dotnet new console -o station && cd station
dotnet run                  # compiles and starts the program
dotnet watch                # does it again after every save
```

For VS Code take the extension **C# Dev Kit**. For a single small file you don't even need a project: `dotnet run hello.cs`.

### Lab 1.2 — Your First Program

```csharp
// Text after // is only for people
Console.WriteLine("Vanakkam!");
Console.WriteLine("Trains today: " + (3 + 4));
```

That is a complete program. The file is called `Program.cs`, and it runs from top to bottom.

| Part | Meaning |
|---|---|
| `Console` | the window with the text |
| `.WriteLine(...)` | prints and ends the line. `Write` prints without a line end |
| `;` | ends a statement, like the full stop in a sentence |
| `"..."` | a text. `'x'` is a single character |

Press **▶ Run**, then change something. Big and small letters matter: `console.writeline` doesn't exist.

Now look at the signal box at work:

```csharp
// fails on purpose
int coaches = "twelve";
Console.WriteLine(coaches);
```

> [!mistake]
> **Reading only that there is an error, and not what it says.** The message has a line number, a code like `CS0029` and a sentence. If there are many errors, repair the **first** one and run again. The others often disappear with it.

### Lab 1.3 — Boxes With a Type

```csharp
string station = "Virudhunagar";
int platforms = 5;
double kilometres = 43.5;
bool open = true;
var trains = 12;          // C# sees that this is an int
const int MaxCoaches = 24; // never changes

trains = trains + 1;
Console.WriteLine($"{station}: {platforms} platforms, {trains} trains, {open}");
Console.WriteLine(trains.GetType() + " " + kilometres.GetType() + " " + MaxCoaches);
```

| Type | Holds | Example |
|---|---|---|
| `int` | whole numbers up to 2 billion | `42` |
| `long` | very big whole numbers | `9_000_000_000` |
| `double` | numbers with a dot, nearly exact | `2.5` |
| `decimal` | numbers with a dot, exact. For money | `2.5m` |
| `bool` | `true` or `false` | `true` |
| `string` | text | `"tea"` |
| `char` | one character | `'x'` |

`var` doesn't mean "any type". It means "you see it yourself". The box keeps its type forever, so `trains = "many"` is an error.

The `$` in front of a text lets you write values into it: `$"{trains} trains"`. This is called **interpolation**, and you will use it every day.

What is too big for an `int`? Nothing happens, and that is the problem:

```csharp
int max = int.MaxValue;
Console.WriteLine(max);
Console.WriteLine(max + 1 - 1 == max); // looks fine
int next = max;
next++;
Console.WriteLine(next); // the counter jumped to the other end
```

### Lab 1.4 — Read, Check, Print

`Console.ReadLine()` gives the next line, always as a text. To calculate, turn it into a number. `int.Parse` crashes when the text isn't a number. `int.TryParse` asks first:

```csharp
// input: 14
string? line = Console.ReadLine();
if (int.TryParse(line, out int coaches))
{
    Console.WriteLine($"{coaches} coaches have {coaches * 72} seats");
}
else
{
    Console.WriteLine($"not a number: {line}");
}
```

`TryParse` answers `true` or `false`. The number itself comes out through `out int coaches`. The `?` behind `string` says: this may be nothing, because maybe there is no line any more. More about that in Chapter 3.

A text can do many things. None of them changes it, you always get a new one:

```csharp
string raw = "  Vaigai Express;12 ";
string[] parts = raw.Trim().Split(';');
Console.WriteLine(parts.Length + " " + parts[0].ToUpper() + " " + parts[1]);
Console.WriteLine(raw.Contains("Express") + " " + raw.IndexOf(';') + " " + raw.Length);
Console.WriteLine(parts[0].Replace("Express", "Exp.") + " " + parts[0][..6] + " " + parts[0][^1]);
```

`[..6]` is the part up to position 6, `[^1]` is the last character. Positions start at 0.

Inside of `{ }` you can say how something should look:

```csharp
string name = "Pandian";
decimal price = 415.5m;
Console.WriteLine($"[{name,-12}] [{price,10:F2}] [{7:D3}] [{0.256:P0}]");
```

| Sign | Meaning |
|---|---|
| `{x,10}` | 10 places, filled up on the left |
| `{x,-10}` | 10 places, filled up on the right |
| `{x:F2}` | 2 digits after the dot |
| `{x:D3}` | whole number with at least 3 digits |
| `{x:N0}` | with commas: `1,234,567` |

> [!tip]
> On your computer, C# prints numbers and dates in the way of your country. A German Windows prints `415,50`. This page always uses the neutral form. In files and web services you want the neutral form as well: `price.ToString(CultureInfo.InvariantCulture)`.

**→ Challenge: Seven Divided by Two**

**→ Challenge: One Row of the Departure Board**

### Lab 1.5 — Numbers and Money

```csharp
Console.WriteLine(7 / 2);          // whole number by whole number: the rest is gone
Console.WriteLine(7 % 2);          // this is the rest
Console.WriteLine(7 / 2.0);
Console.WriteLine((double)7 / 2);  // (double) turns the 7 into 7.0 first
Console.WriteLine((int)3.99);      // cuts, doesn't round
```

And now the famous surprise:

```csharp
Console.WriteLine(0.1 + 0.2 == 0.3);
Console.WriteLine(0.1 + 0.2);
Console.WriteLine(0.1m + 0.2m == 0.3m);
```

A `double` counts in halves, quarters, eighths. It can't store 0.1 exactly, just as you can't write a third as a decimal number. A `decimal` counts in tenths and hundredths. So **money is always `decimal`**. The `m` behind the number makes one.

Rounding has a surprise, too:

```csharp
Console.WriteLine(Math.Round(2.5) + " " + Math.Round(3.5));
Console.WriteLine(Math.Round(2.5, MidpointRounding.AwayFromZero));
Console.WriteLine(Math.Round(10.125m, 2) + " " + Math.Round(10.125m, 2, MidpointRounding.AwayFromZero));
```

C# rounds a half to the next **even** number. Banks like that, because over a million bills it is fair. Your customers expect something else, so say it.

> [!try]
> 1. What does `1_000_000 * 5000` print? First guess, then run it. Then write `1_000_000L * 5000`.
> 2. What is `-7 / 2`, and what is `-7 % 2`?

**→ Challenge: The Half Paisa**

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> At eight o'clock everything comes at once. Meera has a list for the late trains, a shelf with numbers for the lost things and a table on the wall: how late, how much money back. Meera never searches for long. "Think first in which box it goes," says Meera, "then finding it is no work at all."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if, else and switch | 2.1 |
| Loops | 2.2 |
| Arrays and Lists | 2.3 |
| Dictionary and HashSet | 2.4 |
| Text, Letter by Letter | 2.5 |

### Lab 2.1 — if, else and switch

```csharp
int delay = 42;
if (delay == 0)
{
    Console.WriteLine("on time");
}
else if (delay < 30)
{
    Console.WriteLine("a little late");
}
else
{
    Console.WriteLine($"late: {delay} minutes");
}

bool weekend = false, holiday = true;
Console.WriteLine(weekend || holiday ? "special timetable" : "normal timetable");
Console.WriteLine(delay >= 30 && !holiday);
```

`&&` is and, `||` is or, `!` is not. The short form `condition ? a : b` gives one of two values.

When many cases give one value each, take a **switch expression**:

```csharp
foreach (int minutes in new[] { 5, 30, 75, 300 })
{
    string color = minutes switch
    {
        < 15 => "green",
        < 60 => "yellow",
        >= 60 and < 180 => "red",
        _ => "black"
    };
    Console.WriteLine($"{minutes}: {color}");
}
```

It reads from top to bottom and takes the first arm that fits. `_` means "everything else". It also works with texts, with several values at once and with types:

```csharp
Console.WriteLine(Signal("south", true));
Console.WriteLine(Signal("north", false));
Console.WriteLine(Signal("moon", true));

string Signal(string direction, bool free) => (direction, free) switch
{
    ("north" or "south", true) => "go",
    (_, false) => "stop",
    _ => "unknown direction"
};
```

> [!mistake]
> **Borders.** "More than 30 minutes" and "30 minutes or more" differ by one minute, and that minute is where the bugs live. For every border, try the value just before, the value itself and the one after.

**→ Challenge: Money Back for Waiting**

### Lab 2.2 — Loops

```csharp
for (int platform = 1; platform <= 3; platform++)
{
    Console.Write($"platform {platform}  ");
}
Console.WriteLine();

int waiting = 200, trains = 0;
while (waiting > 0)
{
    waiting -= 72;
    trains++;
}
Console.WriteLine($"{trains} coaches");

foreach (string name in new[] { "Pandian", "", "Vaigai", "end", "Cape" })
{
    if (name == "") continue; // next round
    if (name == "end") break; // out of the loop
    Console.WriteLine(name);
}
```

| Loop | When |
|---|---|
| `foreach` | you want every value. The normal case |
| `for` | you need the position |
| `while` | you don't know how often |

To read input until it ends, this line is all you need. `is string line` means: if there is something, call it `line`.

```csharp
// input: 12
// input: 7
// input: 30
int sum = 0, count = 0;
while (Console.ReadLine() is string line)
{
    if (int.TryParse(line, out int n)) { sum += n; count++; }
}
Console.WriteLine($"{count} numbers, sum {sum}");
```

### Lab 2.3 — Arrays and Lists

An **array** has a fixed length. A **List** grows. In doubt, take a `List`.

```csharp
int[] platforms = [1, 2, 3];
platforms[0] = 9;
Console.WriteLine(string.Join(",", platforms) + " length " + platforms.Length);

List<string> trains = ["Pandian", "Vaigai"];
trains.Add("Cape");
trains.Insert(0, "Pearl City");
trains.Remove("Vaigai");
Console.WriteLine(string.Join(", ", trains) + " count " + trains.Count);
Console.WriteLine($"{trains[0]} {trains[^1]} {trains.IndexOf("Cape")} {trains.Contains("Goa")}");
trains.Sort();
Console.WriteLine(string.Join(", ", trains));
```

Outside of the list there is nothing, and C# says it clearly:

```csharp
// fails on purpose
List<string> trains = ["Pandian", "Vaigai"];
for (int i = 0; i <= trains.Count; i++)
{
    Console.WriteLine(trains[i]);
}
```

With two values, the positions are 0 and 1. The loop also wants 2, because of `<=`. This is the most frequent mistake of all beginners. `foreach` can't make it.

> [!mistake]
> **Changing a list while `foreach` walks over it.** Collect what must go and remove it afterwards, or use `trains.RemoveAll(t => t.Length == 0)`.

**→ Challenge: Cleaning While Walking**

### Lab 2.4 — Dictionary and HashSet

A `Dictionary` finds a value by its key, and it is as fast with ten entries as with ten million:

```csharp
var delays = new Dictionary<string, int>
{
    ["Pandian"] = 12,
    ["Vaigai"] = 0
};
delays["Cape"] = 95;      // new
delays["Pandian"] = 15;   // changed
Console.WriteLine(delays["Cape"]);

if (delays.TryGetValue("Goa", out int minutes)) Console.WriteLine(minutes);
else Console.WriteLine("no Goa here");

foreach (var (train, delay) in delays) Console.WriteLine($"{train}: {delay}");
```

Reading a key that doesn't exist with `delays["Goa"]` stops the program. These three don't:

| Line | Gives |
|---|---|
| `delays.TryGetValue(key, out int m)` | whether it is there, and the value |
| `delays.GetValueOrDefault(key)` | the value, or 0 |
| `delays.ContainsKey(key)` | `true` or `false` |

Counting is always the same small pattern:

```csharp
string[] lost = ["umbrella", "ball", "umbrella", "cap", "umbrella"];
var counts = new Dictionary<string, int>();
foreach (string thing in lost)
{
    counts[thing] = counts.GetValueOrDefault(thing) + 1;
}
foreach (string thing in counts.Keys.Order()) Console.WriteLine($"{thing}: {counts[thing]}");
```

A `HashSet` is a dictionary without values. It holds everything only once:

```csharp
var seen = new HashSet<string>();
foreach (string ticket in new[] { "A1", "B2", "A1" })
{
    Console.WriteLine($"{ticket}: {(seen.Add(ticket) ? "welcome" : "already used!")}");
}
```

**→ Challenge: The Lost and Found Shelf**

### Lab 2.5 — Text, Letter by Letter

```csharp
string row = "x..x...";
int free = 0;
foreach (char seat in row)
{
    if (seat == '.') free++;
}
Console.WriteLine($"{free} of {row.Length} seats are free");

Console.WriteLine(char.IsDigit('7') + " " + char.IsLetter('7') + " " + char.ToUpper('a'));
Console.WriteLine('7' - '0'); // a trick: characters are numbers inside
```

A text can't be changed. If you put together a long text in a loop, C# copies everything in each round. `StringBuilder` doesn't:

```csharp
var text = new System.Text.StringBuilder();
for (int i = 1; i <= 5; i++) text.Append(i).Append(i < 5 ? "-" : "!");
Console.WriteLine(text.ToString());
```

> [!try]
> Write a loop that prints a text backwards. Then find the short way with `string.Concat(text.Reverse())`.

**→ Challenge: Seats Next to Each Other**

## Chapter 3 — Methods, Null and Exceptions

> [!story]
> A new colleague asks Meera: "Who sits on seat 14?" Meera looks into the book. The line is empty. "Nobody," says Meera, and that is an answer, too. Later somebody wants to book 300 seats in one coach. Now Meera doesn't say "nobody" and doesn't write anything. Meera rings the bell, so that everybody knows: this doesn't work, and nothing has been changed.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Methods | 3.1 |
| More Than One Answer | 3.2 |
| Nothing Is a Value: null | 3.3 |
| Exceptions | 3.4 |
| Your Own Exceptions | 3.5 |

### Lab 3.1 — Methods

```csharp
Console.WriteLine(Fare(120));
Console.WriteLine(Fare(120, people: 3));
Console.WriteLine(Fare(120, 3, discount: 10));
Greet("Mani");

decimal Fare(int kilometres, int people = 1, int discount = 0)
{
    decimal price = kilometres * 0.75m * people;
    return price * (100 - discount) / 100;
}

void Greet(string name) => Console.WriteLine($"Welcome, {name}!");
```

| Part | Meaning |
|---|---|
| `decimal` in front | the type of the answer. `void` means no answer |
| `int people = 1` | may be left out |
| `people: 3` | says which one you mean. Makes calls readable |
| `=> ...` | short form for a method with a single line |

In a bigger program, methods live in classes. If a method needs nothing but its parameters, make it `static` and call it with the name of the class:

```csharp
Console.WriteLine(Fares.PerPerson(300, 4));

public static class Fares
{
    public static decimal PerPerson(decimal total, int people) => Math.Round(total / people, 2);
}
```

Statements come first in the file, classes at the end. All exercises of this track are built like this.

### Lab 3.2 — More Than One Answer

Sometimes a method has two answers. A **tuple** is a small packet:

```csharp
var (shortest, longest) = Extremes([310, 45, 120]);
Console.WriteLine($"{shortest} to {longest} minutes");

(int Min, int Max) Extremes(int[] minutes)
{
    int min = minutes[0], max = minutes[0];
    foreach (int m in minutes)
    {
        min = Math.Min(min, m);
        max = Math.Max(max, m);
    }
    return (min, max);
}
```

For the question "does it work, and if yes, what comes out?" C# has its own pattern. You know it from `int.TryParse`. The name starts with `Try`, the answer is a `bool`, and the value comes through `out`:

```csharp
foreach (string text in new[] { "B12", "7", "Z99" })
{
    Console.WriteLine(TrySeat(text, out char coach, out int seat) ? $"coach {coach}, seat {seat}" : $"{text} is no seat");
}

bool TrySeat(string text, out char coach, out int seat)
{
    coach = '-';
    seat = 0;
    if (text.Length < 2 || !char.IsLetter(text[0])) return false;
    coach = text[0];
    return int.TryParse(text[1..], out seat) && seat is >= 1 and <= 72;
}
```

Every `out` must get a value on every way through the method. The compiler watches.

**→ Challenge: Is This a Time?**

### Lab 3.3 — Nothing Is a Value: null

`null` means: there is nothing. A `string` promises to be there. A `string?` may be `null`, and then the compiler wants you to look first:

```csharp
// warns on purpose
string? name = Find(14);
Console.WriteLine(name.Length);

string? Find(int seat) => seat == 14 ? "Leela" : null;
```

It ran this time, because seat 14 is taken. For any other seat it would stop with a `NullReferenceException`. Read these warnings as if they were errors.

| Sign | Meaning |
|---|---|
| `name?.Length` | the length, or `null` when there is no name |
| `name ?? "Guest"` | the name, or `Guest` when there is none |
| `name ??= "Guest"` | put `Guest` into it, but only if it is `null` |
| `name is null`, `name is not null` | the question itself |
| `if (Find(3) is string n)` | if there is one, call it `n` |

```csharp
string? Find(int seat) => seat == 14 ? "Leela" : null;

foreach (int seat in new[] { 14, 15 })
{
    string label = Find(seat)?.ToUpper() ?? "free";
    Console.WriteLine($"seat {seat}: {label}");
}

int? platform = null; // numbers can be nothing, too
Console.WriteLine(platform?.ToString() ?? "platform not known yet");
Console.WriteLine(platform ?? 0);
```

> [!mistake]
> **`name!` to silence the warning.** The `!` means "I know better, it is never null". The compiler believes you, and the program crashes at your customer. Use it only when you can say why.

**→ Challenge: The Name on the Ticket**

### Lab 3.4 — Exceptions

An exception stops the normal way and jumps up until somebody catches it:

```csharp
string[] inputs = ["12", "x", "0"];
foreach (string input in inputs)
{
    try
    {
        int coaches = int.Parse(input);
        Console.WriteLine($"{300 / coaches} people in each coach");
    }
    catch (FormatException)
    {
        Console.WriteLine($"'{input}' is not a number");
    }
    catch (DivideByZeroException e)
    {
        Console.WriteLine($"problem: {e.Message}");
    }
    finally
    {
        Console.WriteLine("-- done with this one");
    }
}
```

`finally` always runs, whatever happens. If nobody catches the exception, the program ends and prints the trace. Read it: the type, the message, and the lines of your file.

```csharp
// fails on purpose
Console.WriteLine(Load("timetable"));

string Load(string name)
{
    return Open(name + ".txt");
}

string Open(string file)
{
    throw new FileNotFoundException($"no such file: {file}");
}
```

> [!mistake]
> **`catch (Exception) { }`** swallows everything. The program goes on with half of the data, and nobody ever learns why. Catch only what you can handle, at the place where you can handle it. Let the rest go up.

If you only want to write something into the log and pass the exception on, write `throw;` alone.

**→ Challenge: The Lost Address**

### Lab 3.5 — Your Own Exceptions

Throw an exception when a method can't keep its promise. .NET has ready ones for the usual cases:

| Exception | When |
|---|---|
| `ArgumentException`, `ArgumentOutOfRangeException` | the caller gave you something impossible |
| `InvalidOperationException` | not possible in this state |
| `KeyNotFoundException` | there is no such thing |
| `FormatException` | the text has the wrong form |

If the caller must react to **your** special case, write your own type. It is a small class that derives from `Exception`:

```csharp
try
{
    Send(tons: 80);
}
catch (TooHeavyException e)
{
    Console.WriteLine($"{e.Message}, take {e.Extra} tons off");
}

void Send(int tons)
{
    ArgumentOutOfRangeException.ThrowIfNegative(tons); // one line for the usual check
    if (tons > 60) throw new TooHeavyException(tons - 60);
    Console.WriteLine("the train is on its way");
}

public class TooHeavyException(int extra) : Exception("the train is too heavy")
{
    public int Extra { get; } = extra;
}
```

> [!tip]
> **Check everything first, change something afterwards.** Then an exception never leaves half of the work behind.

**→ Challenge: Sold Out**

## Chapter 4 — Classes, Records, Interfaces

> [!story]
> Every train at the junction has a paper of its own. Only the office may write on it, everybody may read it. If something changes, Meera doesn't scratch out the old number. Meera writes a new paper and puts the old one into the drawer. And the loudspeaker? Meera doesn't care whether it is a loudspeaker, a board or a boy with a bell. It must be able to announce something. That's enough.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Classes and Properties | 4.1 |
| Class or Struct: Who Gets a Copy? | 4.2 |
| Records | 4.3 |
| Interfaces | 4.4 |
| Inheritance, With Care | 4.5 |
| Generics | 4.6 |

### Lab 4.1 — Classes and Properties

A class puts data and the rules for it in one place:

```csharp
var coach = new Coach("S4", 72);
coach.Board(70);
Console.WriteLine($"{coach.Name}: {coach.People} of {coach.Seats}, free: {coach.Free}");
Console.WriteLine(coach.Board(5) ? "welcome" : "full");

public class Coach
{
    public Coach(string name, int seats) // the constructor makes a new object
    {
        Name = name;
        Seats = seats;
    }

    public string Name { get; }             // can only be read
    public int Seats { get; }
    public int People { get; private set; } // everybody reads, only the class writes
    public int Free => Seats - People;      // calculated each time

    public bool Board(int count)
    {
        if (count < 1 || count > Free) return false;
        People += count;
        return true;
    }
}
```

`{ get; private set; }` is the most important part here. From outside, nobody can write `coach.People = 500`. So the rule "never more people than seats" is always true.

For small classes, the constructor fits into the first line. And with `required` and `init` you can fill a simple object by name:

```csharp
var ticket = new Ticket { From = "Madurai", To = "Chennai" };
Console.WriteLine($"{ticket.From} to {ticket.To}, class {ticket.Class}");

var counter = new Counter(100);
counter.Next();
Console.WriteLine(counter.Next());

public class Ticket
{
    public required string From { get; init; } // must be given, can't change later
    public required string To { get; init; }
    public string Class { get; init; } = "2A";
}

public class Counter(int start) // a primary constructor
{
    private int last = start;
    public int Next() => ++last;
}
```

**→ Challenge: The Travel Card**

### Lab 4.2 — Class or Struct: Who Gets a Copy?

A variable of a class doesn't hold the object. It holds the **way** to it:

```csharp
var a = new List<string> { "Pandian" };
var b = a;            // the same list, two names
b.Add("Vaigai");
Console.WriteLine(a.Count);

var c = new List<string>(a); // a real copy
c.Clear();
Console.WriteLine(a.Count);

int x = 5;
int y = x;            // numbers are copied
y++;
Console.WriteLine(x);
```

| Kind | `=` copies | Examples |
|---|---|---|
| class (reference type) | only the way to the object | your classes, `List`, arrays, `string` |
| struct (value type) | the whole value | `int`, `decimal`, `bool`, `DateTime`, tuples |

A method that gets a list can change your list. That is often wanted and sometimes a nasty surprise. (`string` is a class, but nobody can change a text, so you never notice.)

**→ Challenge: One Train or Two?**

### Lab 4.3 — Records

A record is a class for data. One line gives you a constructor, properties, a good text and a comparison by content:

```csharp
var stop = new Stop("Dindigul", 50);
var same = new Stop("Dindigul", 50);
Console.WriteLine(stop);
Console.WriteLine(stop == same);

Stop later = stop with { Minute = 62 }; // a changed copy
Console.WriteLine($"{stop.Minute} {later.Minute}");

var (station, minute) = later;          // take it apart
Console.WriteLine($"{station} at {minute}");

public record Stop(string Station, int Minute);
```

Nobody can change a record. You make a new one with `with`. That sounds complicated and makes your life easy: whoever holds a `Stop` can be sure that it stays as it is.

> [!tip]
> Use a **record** for data that travels through the program: a stop, a booking, a line of a file. Use a **class** for something with a state and rules: a coach, a ticket window, a cache.

A list inside of a record is still the same list, also after `with`. So copy it if it may change.

**→ Challenge: Everything 10 Minutes Later**

### Lab 4.4 — Interfaces

An interface is a list of promises. Which class keeps them doesn't matter:

```csharp
IPrice[] rules = [new Normal(), new Child(), new Happy(20)];
foreach (IPrice rule in rules)
    Console.WriteLine($"{rule.GetType().Name}: {rule.For(400)}");

public interface IPrice
{
    decimal For(decimal normal);
}
public class Normal : IPrice { public decimal For(decimal normal) => normal; }
public class Child : IPrice { public decimal For(decimal normal) => normal / 2; }
public class Happy(int percent) : IPrice { public decimal For(decimal normal) => normal * (100 - percent) / 100; }
```

Tomorrow somebody invents a price for students. You write one new class, and nothing else changes.

The second reason is tests. A class that takes its helpers **from outside** can be tested with a fake helper:

```csharp
var desk = new Desk(new FakeClock(new DateTime(2026, 12, 24, 23, 0, 0)));
Console.WriteLine(desk.Greeting());

public interface IClock { DateTime Now { get; } }
public class RealClock : IClock { public DateTime Now => DateTime.Now; }
public class FakeClock(DateTime time) : IClock { public DateTime Now => time; }

public class Desk(IClock clock)
{
    public string Greeting() => clock.Now.Hour < 21 ? "Can I help you?" : "We open at six.";
}
```

With `DateTime.Now` inside of `Desk` you could test this only at night.

**→ Challenge: Loudspeaker, Board and SMS**

### Lab 4.5 — Inheritance, With Care

A class can take over everything from another one and change parts of it:

```csharp
Train[] trains = [new Express("Vaigai"), new Goods("Coal 7", 40)];
foreach (Train train in trains) Console.WriteLine(train.Describe());

public abstract class Train(string name)
{
    public string Name { get; } = name;
    public abstract int MaxSpeed { get; }                                   // every child must say it
    public virtual string Describe() => $"{Name}, at most {MaxSpeed} km/h"; // a child may change it
}
public class Express(string name) : Train(name)
{
    public override int MaxSpeed => 130;
}
public class Goods(string name, int wagons) : Train(name)
{
    public override int MaxSpeed => 75;
    public override string Describe() => base.Describe() + $", {wagons} wagons";
}
```

Inheritance ties two classes together for life. Take it only when "is a" is really true. An express **is a** train. A coach **has** seats, it isn't one. For "can do", take an interface. In a good program you see many interfaces and few parent classes.

To ask for the type and get it in one step:

```csharp
object[] things = [42, "tea", 2.5m, null!];
foreach (object thing in things)
{
    Console.WriteLine(thing switch
    {
        int n when n > 40 => $"a big number {n}",
        int n => $"a number {n}",
        string { Length: 3 } s => $"a short text {s}",
        null => "nothing",
        _ => $"something else: {thing.GetType().Name}"
    });
}
```

### Lab 4.6 — Generics

`List<string>` and `List<int>` are one class with a hole in it. You can write such classes and methods yourself. The hole is called `T`:

```csharp
Console.WriteLine(Best(["Cape", "Pandian", "Vaigai"], name => name.Length));
Console.WriteLine(Best([12, 95, 30], minutes => minutes));

T Best<T>(IReadOnlyList<T> values, Func<T, int> score)
{
    T best = values[0];
    foreach (T value in values)
        if (score(value) > score(best)) best = value;
    return best;
}
```

`Func<T, int>` is a function that takes a `T` and gives an `int`. `name => name.Length` is such a function, written on the spot. That is a **lambda**, and in Chapter 6 you will write dozens of them.

Sometimes `T` must be able to do something. Then you say it with `where`:

```csharp
Console.WriteLine(Limit(150, 0, 100));
Console.WriteLine(Limit("m", "a", "f"));

T Limit<T>(T value, T low, T high) where T : IComparable<T>
{
    if (value.CompareTo(low) < 0) return low;
    return value.CompareTo(high) > 0 ? high : value;
}
```

| Condition | `T` must be |
|---|---|
| `where T : IClock` | something that keeps this interface |
| `where T : class` | a class |
| `where T : struct` | a value like `int` |
| `where T : new()` | something that you can make with `new T()` |

**→ Challenge: Only the Last Ones Count**

## Chapter 5 — Think Like a Programmer (DSA)

> [!story]
> A thick book holds every ticket of the year. "Is number 48213 paid?" The new colleague starts on page one. Meera opens the book in the middle, looks, takes the right half, opens that in the middle. After a few seconds Meera has it. "The book is the same for both of us," says Meera. "Only the question how you search is different."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How Much Work Is It? | 5.1 |
| Remember What You Saw | 5.2 |
| Stack and Queue | 5.3 |
| Halve It: Binary Search | 5.4 |
| Ways Through a Network | 5.5 |
| Sorting and Sweeping | 5.6 |
| Remember Results: Dynamic Programming | 5.7 |

Interviews love this chapter. More important: it decides whether your program still works when the ten customers become ten thousand. For every exercise, take paper first. Write down one small example and solve it by hand. Then ask yourself **what you did**.

### Lab 5.1 — How Much Work Is It?

We don't measure seconds. We ask: if there is ten times as much data, how much more work is it?

```csharp
foreach (int n in new[] { 100, 1_000, 10_000 })
{
    long pairs = 0, steps = 0;
    for (int i = 0; i < n; i++)
        for (int j = i + 1; j < n; j++) pairs++;
    for (int size = n; size > 1; size /= 2) steps++;
    Console.WriteLine($"{n,6}: one walk {n,6}, every pair {pairs,10}, halving {steps,2}");
}
```

| Name | Ten times as much data means | Typical |
|---|---|---|
| O(1) | the same work | dictionary, set, `list[i]` |
| O(log n) | 3 or 4 steps more | halving |
| O(n) | 10 times the work | one loop |
| O(n log n) | a bit more than 10 times | sorting |
| O(n²) | **100 times** the work | a loop in a loop |

Hidden loops are the dangerous ones. `list.Contains(x)`, `list.IndexOf(x)`, `list.Remove(x)` and `list.Insert(0, x)` look like one step, but each walks through the list.

**→ Challenge: Fast With 100, Dead With 100,000**

### Lab 5.2 — Remember What You Saw

"Is there a second one?" With two loops you compare everything with everything. With a `HashSet` you go through once and ask your memory:

```csharp
int[] seats = [14, 3, 22, 3, 14];
Console.WriteLine(FirstDouble(seats));

int? FirstDouble(int[] values)
{
    var seen = new HashSet<int>();
    foreach (int value in values)
        if (!seen.Add(value)) return value; // Add says false when it was there already
    return null;
}
```

If you need to know **where** or **how often**, take a dictionary. The question to ask at every value is always the same: "What would I have had to see before, so that I am finished now?" Write that down, and you know what the key must be.

**→ Challenge: Two Vouchers for One Ticket**

### Lab 5.3 — Stack and Queue

```csharp
var stack = new Stack<string>();  // a pile of plates: the last one comes off first
stack.Push("open door"); stack.Push("switch on light");
Console.WriteLine(stack.Pop() + ", then " + stack.Peek());

var queue = new Queue<string>();  // people at the counter: first come, first served
queue.Enqueue("Leela"); queue.Enqueue("Mani");
Console.WriteLine(queue.Dequeue() + ", then " + queue.Peek());

Console.WriteLine($"{stack.Count} {queue.Count} {queue.TryDequeue(out _)} {queue.TryDequeue(out _)}");
```

`Peek` looks without taking. `Pop` and `Dequeue` throw an exception when nothing is there. The `Try…` versions answer `false`.

A stack is right whenever something **opened last must be closed first**: brackets, undo, the way back out of a cave. Also the calls of your methods lie on a stack. That is the list you see in a trace.

**→ Challenge: Couplings**

### Lab 5.4 — Halve It: Binary Search

In a sorted list you can throw away half with each look. This one finds the number of a page:

```csharp
int[] tickets = [3, 8, 15, 16, 23, 42, 77];
Console.WriteLine(Search(tickets, 42) + " " + Search(tickets, 50));

int Search(int[] sorted, int wanted)
{
    int low = 0, high = sorted.Length - 1;
    while (low <= high)
    {
        int middle = low + (high - low) / 2;
        Console.WriteLine($"  look at {middle}: {sorted[middle]}");
        if (sorted[middle] == wanted) return middle;
        if (sorted[middle] < wanted) low = middle + 1;
        else high = middle - 1;
    }
    return -1;
}
```

A million values need 20 looks, a billion need 30. .NET has it ready as `Array.BinarySearch`. But often the question isn't "where is 42?". It is "where is the **first** one that is big enough?". Then you can't stop at the first hit, because an earlier one might fit, too.

> [!mistake]
> **The endless loop.** If the area doesn't get smaller in a round, the loop never ends. Check it with two values left: does every branch make the area smaller?

**→ Challenge: The Next Train**

### Lab 5.5 — Ways Through a Network

Stations and tracks, people and friends, pages and links: all of that is a **graph**. In C# it is a dictionary with a list of neighbours. To find everything you can reach, go in circles outwards, like a wave in the water:

```csharp
var lines = new Dictionary<string, string[]>
{
    ["A"] = ["B", "C"], ["B"] = ["D"], ["C"] = ["D"], ["D"] = ["A", "E"]
};
var steps = new Dictionary<string, int> { ["A"] = 0 };
var queue = new Queue<string>(["A"]);
while (queue.TryDequeue(out string? here))
{
    foreach (string next in lines.GetValueOrDefault(here, []))
    {
        if (!steps.TryAdd(next, steps[here] + 1)) continue; // we were there already
        queue.Enqueue(next);
    }
}
foreach (var (station, count) in steps) Console.WriteLine($"{station}: {count} steps");
```

This is called **breadth-first search**. Because the wave grows by one step each round, the first time you reach a station is also the shortest way to it. Take a stack instead of a queue, and you run into the depth first: good for "is there any way at all?", wrong for "which is the shortest?".

If you also want to know **which way** it was, remember for each station where you came from. At the goal, walk back.

> [!mistake]
> **Forgetting where you were.** From D there is a track back to A. Without the check, the wave runs in a circle forever.

**→ Challenge: The Way With the Fewest Changes**

### Lab 5.6 — Sorting and Sweeping

```csharp
List<(string Name, int Delay)> trains = [("Vaigai", 5), ("Cape", 95), ("Pandian", 5)];
trains.Sort((a, b) => a.Delay != b.Delay ? b.Delay.CompareTo(a.Delay) : string.CompareOrdinal(a.Name, b.Name));
Console.WriteLine(string.Join(" ", trains.Select(t => t.Name)));

int[] sorted = [.. new[] { 5, 1, 4 }.Order()]; // a new sorted array, the old one stays
Console.WriteLine(string.Join(",", sorted));
```

The function answers a number: below 0 means a comes first, above 0 means b comes first. `Sort` changes your list, `Order` and `OrderBy` don't.

Many tasks become easy once the data is sorted. Example: at what time do most people stand in the hall? Don't check every minute. Write down only the **moments when something changes**, sort them and walk along the time with a counter:

```csharp
(int Come, int Go)[] visitors = [(5, 20), (10, 30), (15, 18)];
var changes = new List<(int Minute, int Change)>();
foreach (var (come, go) in visitors)
{
    changes.Add((come, +1));
    changes.Add((go, -1));
}
changes.Sort();
int now = 0;
foreach (var (minute, change) in changes)
{
    now += change;
    Console.WriteLine($"minute {minute,2}: {new string('o', now)}");
}
```

One question is left, and it decides whether your answer is right: if one goes and another comes in the **same** minute, who is first?

**→ Challenge: How Many Platforms?**

### Lab 5.7 — Remember Results: Dynamic Programming

A stairway has `n` steps. You take one or two at a time. How many ways are there? For the last step you came either from one below or from two below. So `ways(n) = ways(n-1) + ways(n-2)`.

```csharp
long calls = 0;
Console.WriteLine($"{Slow(25)} ways, {calls} calls");
Console.WriteLine(Fast(25) + " ways, 25 rounds");

long Slow(int n)
{
    calls++;
    return n <= 1 ? 1 : Slow(n - 1) + Slow(n - 2);
}

long Fast(int n)
{
    var ways = new long[n + 1];
    ways[0] = 1;
    for (int i = 1; i <= n; i++)
        ways[i] = ways[i - 1] + (i >= 2 ? ways[i - 2] : 0);
    return ways[n];
}
```

`Slow` calculates the same small stairways again and again. `Fast` writes every result down. That's the whole secret behind the big name. The recipe:

1. Say in one sentence what a cell means. "`ways[i]` is the number of ways up to step `i`."
2. What was the **last** decision? Each possibility leads to a smaller case.
3. Fill in the smallest case by hand.
4. Fill the rest from small to big.

> [!try]
> Always taking the biggest coin sounds clever. With coins of 1, 3 and 4 you need the sum 6. What does "always the biggest" give, and what is the best? That's why step 2 looks at **every** possibility.

**→ Challenge: Day Ticket or Month Pass?**

## Chapter 6 — LINQ

> [!story]
> The colleague needs an hour with paper and pencil to find the ten latest trains of the south line. Meera only says a sentence: "Of all trains, those from the south, sorted by delay, the first ten." In C#, that sentence is the program.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Say What You Want | 6.1 |
| Later Is Not Now | 6.2 |
| Groups | 6.3 |
| Sorting and Joining | 6.4 |
| Your Own Pieces With yield | 6.5 |

### Lab 6.1 — Say What You Want

```csharp
Train[] trains =
[
    new("Pandian", "south", 12), new("Vaigai", "south", 0),
    new("Cape", "west", 95), new("Pearl City", "south", 40)
];

var late = trains
    .Where(t => t.Line == "south" && t.Delay > 0) // keep these
    .OrderByDescending(t => t.Delay)              // sort
    .Select(t => $"{t.Name} +{t.Delay}");         // make something else out of each
Console.WriteLine(string.Join(", ", late));

Console.WriteLine(trains.Sum(t => t.Delay) + " " + trains.Average(t => t.Delay) + " " + trains.Max(t => t.Delay));
Console.WriteLine(trains.Any(t => t.Delay > 90) + " " + trains.All(t => t.Delay > 90) + " " + trains.Count(t => t.Delay == 0));
Console.WriteLine(trains.MaxBy(t => t.Delay)!.Name + " " + trains.First(t => t.Delay > 0).Name);

public record Train(string Name, string Line, int Delay);
```

| You want | Take |
|---|---|
| keep some | `Where` |
| change each one | `Select` |
| one list out of many lists | `SelectMany` |
| the first ones, skip some | `Take`, `Skip` |
| each value once | `Distinct`, `DistinctBy` |
| one number | `Sum`, `Count`, `Average`, `Min`, `Max` |
| yes or no | `Any`, `All`, `Contains` |
| one of them | `First`, `FirstOrDefault`, `Single`, `MaxBy` |

> [!mistake]
> **`First`, `Max` and `Average` of nothing** throw an exception: `Sequence contains no elements`. `FirstOrDefault` gives `null` or 0 instead. `Sum` of nothing is 0.

### Lab 6.2 — Later Is Not Now

A query is a plan. It does nothing until somebody wants the values. And it runs **again** each time:

```csharp
string[] names = ["Pandian", "Vaigai"];
var loud = names.Select(n => { Console.WriteLine($"  working on {n}"); return n.ToUpper(); });
Console.WriteLine("nothing has happened yet");
Console.WriteLine(loud.First());
Console.WriteLine(loud.Count());
foreach (string n in loud) Console.WriteLine(n);
```

Count the lines "working on". `First` stopped after one. The loop did everything again. If the work is expensive or the data may change in between, write the result down with `.ToList()`:

```csharp
int limit = 10;
var numbers = new List<int> { 5, 15, 25 };
var query = numbers.Where(n => n > limit);
var fixedNow = query.ToList();
limit = 20;
Console.WriteLine($"{query.Count()} {fixedNow.Count}");
```

> [!tip]
> Return a finished list from your methods, not an open query. Whoever calls it doesn't have to know about all of this.

**→ Challenge: The Query That Waits**

### Lab 6.3 — Groups

```csharp
(string Line, string Name, int Delay)[] trains =
    [("south", "Pandian", 12), ("west", "Cape", 95), ("south", "Pearl City", 40), ("west", "Mail", 5)];

foreach (var group in trains.GroupBy(t => t.Line))
{
    Console.WriteLine($"{group.Key}: {group.Count()} trains, worst {group.Max(t => t.Delay)}");
    foreach (var t in group) Console.WriteLine($"   {t.Name}");
}

Dictionary<string, int> byName = trains.ToDictionary(t => t.Name, t => t.Delay);
ILookup<string, string> byLine = trains.ToLookup(t => t.Line, t => t.Name);
Console.WriteLine(byName["Cape"] + " " + string.Join("+", byLine["south"]) + " " + byLine["north"].Count());
```

A **group** is a `Key` and all values that belong to it. After grouping, go on with `Select`, `Where` and `OrderBy` as usual, only that each "value" is now a whole group.

`ToDictionary` needs every key exactly once, otherwise it throws. `ToLookup` holds many values for each key, and for an unknown key it simply gives nothing.

**→ Challenge: The Busiest Stations**

### Lab 6.4 — Sorting and Joining

For a second rule of sorting there is an own word, `ThenBy`:

```csharp
(string Name, int Delay)[] trains = [("Vaigai", 5), ("Cape", 95), ("Pandian", 5)];
foreach (var t in trains.OrderByDescending(t => t.Delay).ThenBy(t => t.Name))
    Console.WriteLine($"{t.Delay,3} {t.Name}");
```

`OrderBy` starts from zero. `ThenBy` decides only where the rule before says "equal".

**→ Challenge: Sorted Twice**

Two lists that belong together through a number are joined with `Join`. .NET 10 also has `LeftJoin`, which keeps those without a partner:

```csharp
(int Id, string Name)[] trains = [(1, "Pandian"), (2, "Vaigai")];
(int TrainId, string Driver)[] plan = [(1, "Leela")];

foreach (string line in trains.Join(plan, t => t.Id, p => p.TrainId, (t, p) => $"{t.Name}: {p.Driver}"))
    Console.WriteLine(line);
foreach (string line in trains.LeftJoin(plan, t => t.Id, p => p.TrainId, (t, p) => $"{t.Name}: {p.Driver ?? "nobody"}"))
    Console.WriteLine("left  " + line);
```

If one side has **many** partners, `Join` gives one line for each pair. When you want one line for each train, a `ToLookup` before is often easier to read.

> [!mistake]
> `trains.Select(t => delays.Where(d => d.TrainId == t.Id))` looks elegant. It is a loop in a loop. With 20,000 trains and 20,000 delays that makes 400 million looks.

**→ Challenge: Trains Without a Report**

### Lab 6.5 — Your Own Pieces With yield

`yield return` gives one value and then **waits** until somebody wants the next:

```csharp
foreach (int minute in Departures(6 * 60, 25).Take(4))
    Console.Write($"{minute / 60:D2}:{minute % 60:D2} ");
Console.WriteLine();

IEnumerable<int> Departures(int start, int every)
{
    while (true) // no end, and that's fine: nobody takes more than needed
    {
        yield return start;
        start += every;
    }
}
```

With `this` in front of the first parameter, a static method becomes an **extension method**. It looks as if it had always belonged to the type. All of LINQ is built like that:

```csharp
Console.WriteLine(string.Join(" ", new[] { 3, 9, 4, 12 }.WhenRising()));

public static class More
{
    public static IEnumerable<int> WhenRising(this IEnumerable<int> source)
    {
        int highest = int.MinValue;
        foreach (int value in source)
        {
            if (value <= highest) continue;
            highest = value;
            yield return value;
        }
    }
}
```

There is a trap with checks:

```csharp
var bad = Repeat("ho", -1);
Console.WriteLine("no exception so far");
try { Console.WriteLine(bad.Count()); }
catch (ArgumentOutOfRangeException) { Console.WriteLine("here it is, far away from the mistake"); }

IEnumerable<string> Repeat(string text, int times)
{
    ArgumentOutOfRangeException.ThrowIfNegative(times);
    for (int i = 0; i < times; i++) yield return text;
}
```

A method with `yield` runs **nothing** before the first value is wanted, not even the check. How could you split it in two, so that the check runs at once?

**→ Challenge: Groups of Ten, Forever**

## Chapter 7 — Files, JSON and Dates

> [!story]
> At night a file comes from the head office: all trains of tomorrow. One line has a letter in the kilometres, another one has no name. The old program stopped at the first bad line, and in the morning there was no timetable. Meera has one rule for everything that comes from outside: check it at the gate, write down what was wrong, and let the good ones through.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Reading and Writing Files | 7.1 |
| using: Clean Up for Sure | 7.2 |
| Data From Outside | 7.3 |
| JSON | 7.4 |
| Dates and Times | 7.5 |

### Lab 7.1 — Reading and Writing Files

```csharp
File.WriteAllText("log.txt", "06:10 Pandian\n");
File.AppendAllLines("log.txt", ["06:35 Vaigai", "", "07:00 Cape"]);

foreach (string line in File.ReadLines("log.txt"))
    if (line != "") Console.WriteLine(line);

Console.WriteLine(File.ReadAllLines("log.txt").Length + " lines, exists: " + File.Exists("log.txt"));
Directory.CreateDirectory("old");
File.Move("log.txt", Path.Combine("old", "log.txt"));
Console.WriteLine(File.Exists("log.txt") + " " + Path.GetFileName("old/log.txt") + " " + Path.GetExtension("old/log.txt"));
```

`ReadAllLines` loads the whole file at once. `ReadLines` gives line after line and works with files of any size. `Path.Combine` puts in the right slash for each system.

> [!tip]
> On this page, files exist only while the program runs. On your computer they are real. A name without a folder means: in the folder in which the program was **started**.

### Lab 7.2 — using: Clean Up for Sure

Files, connections and locks must be given back. Such things have a method `Dispose`. With `using` it is called for sure, also after an exception:

```csharp
Work();
try { Work(broken: true); } catch (InvalidOperationException) { Console.WriteLine("caught"); }

void Work(bool broken = false)
{
    using var gate = new Gate("north");
    Console.WriteLine("  working");
    if (broken) throw new InvalidOperationException();
    Console.WriteLine("  finished");
}

public sealed class Gate : IDisposable
{
    private readonly string name;
    public Gate(string name) { this.name = name; Console.WriteLine($"open {name}"); }
    public void Dispose() => Console.WriteLine($"close {name}");
}
```

`using var` closes at the end of the `{ }` in which it stands. Rule: whatever has a `Dispose` and was made by you gets a `using`.

```csharp
using (var writer = new StreamWriter("big.txt"))
{
    for (int i = 1; i <= 1000; i++) writer.WriteLine($"line {i}");
} // only now everything is safely in the file
using var reader = new StreamReader("big.txt");
Console.WriteLine(reader.ReadLine() + " ... " + new FileInfo("big.txt").Length + " bytes");
```

**→ Challenge: Who Closes the File?**

### Lab 7.3 — Data From Outside

Everything from a file, a form or the network is a text that somebody else has written. So: `TryParse` instead of `Parse`, and always say **which** line and **what** was wrong.

There is one more trap, and it only shows up at other people's computers:

```csharp
using System.Globalization;

Console.WriteLine(decimal.Parse("1.500", CultureInfo.InvariantCulture));
Console.WriteLine(decimal.TryParse("12.x", NumberStyles.Number, CultureInfo.InvariantCulture, out decimal price) + " " + price);
Console.WriteLine(decimal.TryParse("415.50", CultureInfo.InvariantCulture, out price) ? price * 2 : -1);
```

In Germany, `1.500` means one thousand five hundred, here it means one and a half. A program without a culture reads the same file differently on two computers. For files and web services always write `CultureInfo.InvariantCulture`.

> [!mistake]
> **`line.Split(',')` for real CSV files.** A name like `"Madurai, Junction"` has a comma inside of quotes. For files that you don't control, take the package `CsvHelper`. For your own simple files with `;`, `Split` is fine.

**→ Challenge: The Import With a Report**

### Lab 7.4 — JSON

```csharp
using System.Text.Json;

var stop = new Stop("Dindigul", 50, ["tea", "water"]);
string json = JsonSerializer.Serialize(stop, JsonSerializerOptions.Web);
Console.WriteLine(json);

Stop? back = JsonSerializer.Deserialize<Stop>(json, JsonSerializerOptions.Web);
Console.WriteLine($"{back!.Station} has {string.Join(" and ", back.Sells)}");

public record Stop(string Station, int Minute, string[] Sells);
```

`JsonSerializerOptions.Web` writes names with a small first letter and doesn't care about big and small letters when it reads. Without it, `"station"` doesn't find `Station`.

What if something is missing or wrong? Look closely, this is important:

```csharp
using System.Text.Json;

foreach (string json in new[] { """{"station":"Dindigul"}""", """{"station":5}""", "{oops", "null" })
{
    try
    {
        Stop? stop = JsonSerializer.Deserialize<Stop>(json, JsonSerializerOptions.Web);
        Console.WriteLine(stop is null ? "nothing at all" : $"minute {stop.Minute}, sells is null: {stop.Sells is null}");
    }
    catch (JsonException) { Console.WriteLine("that was no good JSON"); }
}

public record Stop(string Station, int Minute, string[] Sells);
```

A missing value is **no** error. You get 0 or `null`, even in a property that promises not to be `null`. So check after reading. And the text `"""…"""` is a raw text: you may use quotes inside.

> [!tip]
> Is the JSON big and you need only one value? `JsonDocument.Parse(json).RootElement.GetProperty("station").GetString()` works without a class.

**→ Challenge: Settings From a File**

### Lab 7.5 — Dates and Times

| Type | Holds | For |
|---|---|---|
| `DateOnly` | a day | birthday, travel day |
| `TimeOnly` | a time | opening hours |
| `DateTimeOffset` | an exact moment in the world | "booked at" |
| `TimeSpan` | a length | 45 minutes |

```csharp
var day = new DateOnly(2027, 2, 27);
Console.WriteLine($"{day:yyyy-MM-dd} is a {day.DayOfWeek}, {day.AddDays(2):dd.MM.yyyy} comes soon");
Console.WriteLine(new DateOnly(2027, 1, 31).AddMonths(1).ToString("yyyy-MM-dd"));

var leaves = new DateTimeOffset(2026, 12, 24, 22, 40, 0, TimeSpan.FromHours(5.5));
var arrives = leaves + new TimeSpan(9, 35, 0);
Console.WriteLine(arrives.ToString("dd MMM HH:mm") + ", in London it is " + arrives.ToUniversalTime().ToString("HH:mm"));
Console.WriteLine((arrives - leaves).TotalMinutes);

Console.WriteLine(DateOnly.TryParseExact("31.02.2027", "dd.MM.yyyy", out _));
```

`AddDays` doesn't change the date, it gives a **new** one. Forgetting `day = day.AddDays(1)` is a popular endless loop.

> [!mistake]
> **`DateTime.Now` in the database.** The server stands in Ireland, the customer sits in Madurai. Store the moment as UTC with `DateTimeOffset.UtcNow`, and turn it into local time only when you show it.

**→ Challenge: When Is the Next Service?**

## Chapter 8 — Many Things at Once: async

> [!story]
> Meera calls the station in Dindigul and asks for the delay. The colleague there says: "One moment, I'll look." A beginner would stand there with the phone at the ear. Meera puts the phone on the table, sells two tickets, and picks it up again when the voice comes back. One person, three jobs, nobody has waited.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| await: Wait Without Standing Still | 8.1 |
| Several at the Same Time | 8.2 |
| Not Too Many at Once | 8.3 |
| Lost Tasks | 8.4 |
| Stop, Please: CancellationToken | 8.5 |
| When Two Change the Same Thing | 8.6 |

### Lab 8.1 — await: Wait Without Standing Still

```csharp
Console.WriteLine("I ask");
int delay = await Ask("Dindigul");
Console.WriteLine($"the answer is {delay}");

async Task<int> Ask(string station)
{
    Console.WriteLine($"  {station} looks it up");
    await Task.Delay(50); // stands for the network, a file, a database
    Console.WriteLine($"  {station} has it");
    return 12;
}
```

| Word | Meaning |
|---|---|
| `Task<int>` | a promise: some day there will be an `int` |
| `Task` | a promise without a value |
| `await` | go on here when it is there. Until then, others may use the thread |
| `async` | in this method, `await` is allowed |

An `async` method runs normally until its first `await` that really has to wait. Only then does the caller go on. Look at the order:

```csharp
Task work = Cook();
Console.WriteLine("3 set the table");
await work;
Console.WriteLine("5 eat");

async Task Cook()
{
    Console.WriteLine("1 water on");
    Console.WriteLine("2 rice in");
    await Task.Delay(30);
    Console.WriteLine("4 rice ready");
}
```

> [!mistake]
> **`.Result` and `.Wait()`** block the whole thread until the task is done. In a web server that costs you all your speed, and in a window program it freezes everything. On this page it can't work at all. Once async, async all the way up: `await`.

**→ Challenge: In Which Order?**

### Lab 8.2 — Several at the Same Time

`await` one after the other means: one after the other. To do things at the same time, **start them all first** and wait afterwards:

```csharp
var clock = System.Diagnostics.Stopwatch.StartNew();
await Look(1); await Look(2); await Look(3);
bool slow = clock.ElapsedMilliseconds >= 290;

clock.Restart();
int[] answers = await Task.WhenAll(Look(1), Look(2), Look(3));
bool fast = clock.ElapsedMilliseconds < 250;
Console.WriteLine($"one by one took three times as long: {slow && fast}, sum {answers.Sum()}");

async Task<int> Look(int n)
{
    await Task.Delay(100);
    return n * 10;
}
```

With LINQ you start one task for each value: `await Task.WhenAll(stations.Select(s => Ask(s)))`. The answers come in the order of the **questions**, no matter who was ready first.

If one of them fails, `await Task.WhenAll(...)` throws, but only after all have ended. If a failure should not disturb the others, catch it inside, separately for each one.

**→ Challenge: Ask All Stations at Once**

### Lab 8.3 — Not Too Many at Once

Ten thousand questions at the same time bring down every server. A `SemaphoreSlim` is a bowl with a few tokens. Who has no token waits:

```csharp
using var tokens = new SemaphoreSlim(2);
int inside = 0, most = 0;
await Task.WhenAll(Enumerable.Range(1, 6).Select(async n =>
{
    await tokens.WaitAsync();
    try
    {
        int now = Interlocked.Increment(ref inside); // plus 1, safe for many threads (Lab 8.6)
        lock (tokens) most = Math.Max(most, now);
        await Task.Delay(20);
        Interlocked.Decrement(ref inside);
    }
    finally { tokens.Release(); } // give it back, also after an exception
}));
Console.WriteLine($"six guests, at most {most} at the same time");
```

If you don't need the answers, .NET has it ready: `await Parallel.ForEachAsync(items, new ParallelOptions { MaxDegreeOfParallelism = 2 }, async (item, stop) => …)`.

> [!mistake]
> **`Release` without `finally`.** The first exception eats a token. After as many exceptions as there are tokens, everything stands still, without any message.

**→ Challenge: Three Counters, a Hundred People**

### Lab 8.4 — Lost Tasks

If nobody waits for a task, nobody hears its exception either:

```csharp
// warns on purpose
try
{
    Save("Mani"); // no await
    Console.WriteLine("all saved, great!");
}
catch (IOException) { Console.WriteLine("never printed"); }
await Task.Delay(50);

async Task Save(string name)
{
    await Task.Delay(10);
    throw new IOException($"disk full, {name} is lost");
}
```

The compiler has warned you with `CS4014`. Two relatives of this mistake make no warning at all:

- `async void`. Nobody can wait for it, and its exception ends the whole program. Always write `async Task`. The only exception is a click handler in a window program.
- `list.ForEach(async x => …)`. That secretly makes an `async void`. Take `foreach` with `await`, or `Task.WhenAll`.

**→ Challenge: The Booking That Vanished**

### Lab 8.5 — Stop, Please: CancellationToken

Nobody can kill a task from outside. You can only ask it to stop, and it must listen:

```csharp
using var stop = new CancellationTokenSource(TimeSpan.FromMilliseconds(80));
int done = 0;
try
{
    while (true)
    {
        await Task.Delay(30, stop.Token); // wakes up at once when it is cancelled
        done++;
    }
}
catch (OperationCanceledException)
{
    Console.WriteLine($"stopped in time: {done is >= 1 and <= 3}, asked to stop: {stop.IsCancellationRequested}");
}
```

| You write | Meaning |
|---|---|
| `new CancellationTokenSource(time)` | cancels itself after this time |
| `source.Cancel()` | cancel now |
| `source.Token` | what you pass on, to **every** method that takes one |
| `token.ThrowIfCancellationRequested()` | ask in a long calculation |
| `CancellationTokenSource.CreateLinkedTokenSource(a)` | a new one that is also cancelled when `a` is |

If two tokens can stop the same work, one question remains in the `catch`: **who** was it? The tokens know.

**→ Challenge: Don't Wait Forever**

### Lab 8.6 — When Two Change the Same Thing

Between reading and writing, somebody else may come in. Each `await` is such a gap:

```csharp
int seats = 1;
bool[] sold = await Task.WhenAll(Buy(10), Buy(60));
Console.WriteLine($"sold {sold.Count(s => s)} tickets, seats left: {seats}");

async Task<bool> Buy(int payment)
{
    if (seats < 1) return false;
    await Task.Delay(payment); // milliseconds
    seats--;
    return true;
}
```

One seat, two tickets. The check and the change must be **one** step. Either change first and undo it if the payment fails, or let only one in at a time:

```csharp
int seats = 1;
using var door = new SemaphoreSlim(1);
bool[] sold = await Task.WhenAll(Buy(), Buy());
Console.WriteLine($"sold {sold.Count(s => s)} ticket, seats left: {seats}");

async Task<bool> Buy()
{
    await door.WaitAsync();
    try
    {
        if (seats < 1) return false;
        await Task.Delay(10);
        seats--;
        return true;
    }
    finally { door.Release(); }
}
```

On your computer it is worse, because there several threads really run at the same moment. Even `seats--` alone isn't safe then:

| Tool | For |
|---|---|
| `Interlocked.Increment(ref count)` | one number |
| `lock (door) { … }` | a few lines without `await` |
| `SemaphoreSlim(1)` | lines with `await` |
| `ConcurrentDictionary` | a dictionary for many threads |

```csharp local
int count = 0;
Parallel.For(0, 1_000_000, _ => count++);
Console.WriteLine(count);   // less than a million, and different each time
```

Try that one on your computer. A bug that is different each time is the hardest kind, because it hides when you look for it.

**→ Challenge: Loaded Only Once**

## Chapter 9 — Tests and Finding Bugs

> [!story]
> At night, signal 7 sometimes shows green when it should show red. Three people have already changed something: a lamp, a cable, a switch. Now it happens on Tuesdays as well. Meera puts everything back, takes a chair and a notebook, and sits down in front of signal 7. Meera touches nothing. After two hours Meera knows: only when a goods train stands on track 2. "A fault that I can call," says Meera, "is a fault that I have already caught."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Tests With xUnit | 9.1 |
| Read the Trace | 9.2 |
| Six Steps Without Guessing | 9.3 |
| The Bugs That Everybody Makes | 9.4 |
| Look Inside: Prints and the Debugger | 9.5 |
| When It Hangs | 9.6 |

This is the most important chapter of the track. Anybody can write new code. The one who finds the fault is the one whom everybody calls.

### Lab 9.1 — Tests With xUnit

A test is a method that says what must be true. `[Fact]` marks a single one, `[Theory]` runs the same test for many values:

```csharp
public class SeatTests
{
    [Fact]
    public void A_new_coach_is_empty()
    {
        var coach = new Coach(72);
        Assert.Equal(72, coach.Free);
    }

    [Theory]
    [InlineData(72, true)]   // exactly full
    [InlineData(73, false)]  // one too many
    [InlineData(0, false)]
    [InlineData(-1, false)]
    public void Boards_only_what_fits(int people, bool expected)
    {
        Assert.Equal(expected, new Coach(72).Board(people));
    }

    [Fact]
    public void No_coach_without_seats()
    {
        var error = Assert.Throws<ArgumentException>(() => new Coach(0));
        Assert.Contains("seats", error.Message);
    }
}

public class Coach
{
    public int Free { get; private set; }
    public Coach(int seats) => Free = seats > 0 ? seats : throw new ArgumentException("seats must be above 0");
    public bool Board(int count)
    {
        if (count < 1 || count > Free) return false;
        Free -= count;
        return true;
    }
}
```

| Line | Checks |
|---|---|
| `Assert.Equal(expected, actual)` | equal. The expected value comes **first** |
| `Assert.True(x)`, `Assert.Null(x)` | exactly that |
| `Assert.Contains("a", text)`, `Assert.Empty(list)` | texts and lists |
| `Assert.Throws<T>(() => …)` | exactly this exception |
| `await Assert.ThrowsAsync<T>(…)` | the same for async |

On your computer: `dotnet new xunit -o tests`, then `dotnet add tests reference station`, then `dotnet test`.

Good tests sit at the **borders**: the last value that fits, the first that doesn't, zero, nothing, negative. A test that would also pass with a broken class is only decoration. Try it: break the class on purpose and see whether a test becomes red.

**→ Challenge: Tests That Catch Something**

### Lab 9.2 — Read the Trace

```csharp
// fails on purpose
var office = new Office();
office.Print("Vaigai");

public class Office
{
    private readonly Dictionary<string, Stop?> stops = new() { ["Vaigai"] = null };

    public void Print(string train) => Console.WriteLine(Line(train));

    private string Line(string train)
    {
        Stop? stop = stops[train];
        return $"{train} stops in {stop!.Station}";
    }
}

public record Stop(string Station);
```

Always read it in the same way:

1. **The type.** `NullReferenceException`: something was `null`, and you used it.
2. **The message.** Often it names the value.
3. **The first line that belongs to you.** Lines with `System.` above it are the library. They are only the place where it hurts.
4. **The lines below.** They say how the program got there. The real cause often sits one or two lines lower, because somebody passed a wrong value.

| Exception | Typical cause |
|---|---|
| `NullReferenceException` | a search found nothing, and nobody asked |
| `ArgumentOutOfRangeException`, `IndexOutOfRangeException` | `<=` instead of `<`, or an empty list |
| `KeyNotFoundException` | `d[key]` instead of `TryGetValue` |
| `InvalidOperationException: Sequence contains no elements` | `First` or `Max` of nothing |
| `InvalidOperationException: Collection was modified` | list changed during `foreach` |
| `FormatException` | `Parse` with text from outside |
| `ObjectDisposedException` | used after `using` had closed it |

If the trace shows `---> ` with a second exception, that **inner** one is the real reason.

**→ Challenge: Read the Trace**

### Lab 9.3 — Six Steps Without Guessing

1. **See it yourself.** Find an input with which it fails every time. Write it down.
2. **Make it small.** Take away half of the data. Does it still fail? Again. In the end there are two lines left.
3. **Say what you expected**, and why. Often you find it at this sentence.
4. **Ask one question** that cuts the program in half. "Is the value still right after reading?" Look, don't believe.
5. **Repair the cause**, not the place where it hurts. `if (x == null) return;` often just hides it.
6. **Leave a test behind** with the small input from step 2. It must be red without your change.

Change only **one** thing at a time. If it didn't help, take it back before you try the next.

> [!mistake]
> **Changing things until it works.** Then you have two bugs: the old one and one of your attempts. If you can't explain why the change helps, you are not finished.

A program without a trace is harder: it runs and prints nonsense. Here the same steps work, only that you must know the right result first. Do it by hand, with a pencil.

**→ Challenge: The Report From the Night Shift**

### Lab 9.4 — The Bugs That Everybody Makes

Read each block first and say what it prints. Then run it.

**One for all: `static` data.**

```csharp
var a = new Basket();
var b = new Basket();
a.Add("tea");
Console.WriteLine(b.Count);

public class Basket
{
    private static readonly List<string> things = []; // static: one list for all baskets
    public void Add(string thing) => things.Add(thing);
    public int Count => things.Count;
}
```

**A new value that nobody keeps.**

```csharp
string name = " mani ";
name.Trim();
name.ToUpper();
Console.WriteLine($"[{name}]");

var day = new DateOnly(2026, 12, 24);
day.AddDays(7);
Console.WriteLine(day.ToString("yyyy-MM-dd"));
```

**Compared, but not the content.**

```csharp
int[] a = [1, 2], b = [1, 2];
Console.WriteLine($"{a == b} {a.Equals(b)} {a.SequenceEqual(b)}");
Console.WriteLine("Mani" == "mani");
Console.WriteLine("Mani".Equals("mani", StringComparison.OrdinalIgnoreCase));
```

**The whole number that ate the rest.**

```csharp
int late = 3, all = 4;
Console.WriteLine($"{late / all * 100} % {late * 100 / all} % {(double)late / all * 100} %");
```

**The key that changed in the dictionary.**

```csharp
var place = new Place { Row = 1 };
var names = new Dictionary<Place, string> { [place] = "Leela" };
place.Row = 2;
Console.WriteLine(names.ContainsKey(place) + " " + names.Count);

public record Place { public int Row { get; set; } } // keys should never change: use init
```

**→ Challenge: The Waiting Room Goes Crazy**

One more is so famous that every C# interview has it. A lambda doesn't take the **value** along, it takes the **variable**:

```csharp
string word = "tea";
Action say = () => Console.WriteLine(word);
word = "coffee";
say();
```

Now think about what that means for a variable that counts in a loop.

**→ Challenge: Every Button Says 3**

### Lab 9.5 — Look Inside: Prints and the Debugger

A good print has a name and marks the ends, so that you see spaces and `null`:

```csharp
string? goal = "Chennai ";
int[] platforms = [];
Show(goal);
Show(platforms.Length);
Show(goal == "Chennai");

void Show(object? value, [System.Runtime.CompilerServices.CallerArgumentExpression("value")] string name = "")
    => Console.WriteLine($"{name} = [{value ?? "null"}]");
```

C# itself fills in the text of what you passed. So you never have to type the name twice.

The **debugger** is even better. In VS Code with the C# Dev Kit:

| Key | Does |
|---|---|
| click left of the line number | a red point: stop here |
| `F5` | start, or go on to the next point |
| `F10` | this line, without going into the method |
| `F11` | into the method |
| `Shift+F11` | finish this method and stop at the caller |
| right click on the red point | a condition, like `train.Id == 4711` |

Stop, then look on the left: all variables with their values, and the **call stack**. A click on a line there shows you the variables of the caller. Ask "since when is it wrong?" and go there.

> [!tip]
> Learn it on a program that works. Take one of your solutions, put a red point into the loop and go through it with `F10`. Ten minutes are enough, and you will use it for the rest of your life.

### Lab 9.6 — When It Hangs

A program that stands still is in one of three states:

| Sign | Cause | Look here |
|---|---|---|
| the fan gets loud | an endless loop | the condition of `while`. What must change in each round? |
| all is quiet | it waits for something | a missing `Release`, `.Result`, a `ReadLine` without input |
| memory grows and grows | something collects and is never cleaned | `static` lists, a cache without a limit |

In the debugger, press **Pause**. It shows you the line where the program is right now.

A method that calls itself without an end stops with a `Stack overflow`. No `try` can catch that. Look for the case that should end it.

```csharp
int days = 0;
var date = new DateOnly(2026, 12, 24);
while (date.DayOfWeek != DayOfWeek.Sunday && days < 100) // a safety line while you search
{
    date.AddDays(1);
    days++;
}
Console.WriteLine($"{days} days, {date.DayOfWeek}");
```

You have seen the bug in Lab 9.4. The limit of 100 turned an endless loop into a message that you can read.

> [!try]
> Open one of your old solutions and build in a bug, as small as you can. Come back tomorrow and find it, with the six steps. Better still: do it with a friend.

## Chapter 10 — Web APIs

> [!story]
> The station gets a window for questions. People come with a slip: what they want, which train, sometimes more details. Meera answers always in the same form: a number at the top that says at a glance whether it worked, and below it the answer. Before the window stands a guard who checks the badge. Meera at the window never has to think about that.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Server in Five Lines | 10.1 |
| Paths, Values, Status | 10.2 |
| Services: Who Makes What? | 10.3 |
| Take Data and Check It | 10.4 |
| Middleware | 10.5 |
| Test Without a Browser | 10.6 |

### Lab 10.1 — A Server in Five Lines

```csharp
// try: GET /
// try: GET /hello/Mani
// try: GET /nothing
var app = WebApplication.CreateBuilder(args).Build();

app.MapGet("/", () => "The window is open");
app.MapGet("/hello/{name}", (string name) => $"Vanakkam, {name}!");

app.Run();
```

This is **ASP.NET Core**, the same server that runs in big companies. On this page, the lines with `// try:` send the requests, and you can write your own. On your computer you need a web project:

```bash
dotnet new web -o window && cd window
dotnet watch
```

Then open the address that is printed in the terminal.

| Method | For |
|---|---|
| `MapGet` | read something. Never changes anything |
| `MapPost` | make something new |
| `MapPut`, `MapPatch` | change something |
| `MapDelete` | delete something |

### Lab 10.2 — Paths, Values, Status

ASP.NET looks at the parameters of your function and fills them in:

```csharp
// try: GET /platforms/2
// try: GET /platforms/9
// try: GET /platforms/two
// try: GET /platforms?free=true
// try: GET /platforms
var app = WebApplication.CreateBuilder(args).Build();
List<Platform> platforms = [new(1, true), new(2, false), new(3, true)];

app.MapGet("/platforms/{id:int}", (int id) =>
    platforms.Find(p => p.Id == id) is { } platform ? Results.Ok(platform) : Results.NotFound());

app.MapGet("/platforms", (bool? free) =>
    platforms.Where(p => free is null || p.Free == free));

app.Run();

record Platform(int Id, bool Free);
```

| Where from | How |
|---|---|
| a part of the path | `{id:int}` and a parameter `id` |
| after the `?` in the address | a parameter that isn't in the path. With `?` in the type it may be missing |
| the body as JSON | a parameter with a type of your own |
| a header | `[FromHeader(Name = "X-Key")] string? key` |

What you return becomes the answer: a text as text, an object as JSON. With `Results` you say the status as well:

| Line | Status |
|---|---|
| `Results.Ok(x)` | 200, here it is |
| `Results.Created("/things/7", x)` | 201, made, and this is its address |
| `Results.NoContent()` | 204, done, nothing to say |
| `Results.BadRequest(x)` | 400, your mistake |
| `Results.Unauthorized()` | 401, who are you? |
| `Results.NotFound()` | 404, doesn't exist |
| `Results.Json(x, statusCode: 409)` | whatever you like |

**→ Challenge: The First Web API**

### Lab 10.3 — Services: Who Makes What?

In Chapter 4 a class got its helpers from outside. In a web program, a **container** does that for you. You say once how something is made. Whoever needs it writes it as a parameter:

```csharp
// try: GET /count
// try: GET /count
var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Shared>();
builder.Services.AddScoped<PerRequest>();
builder.Services.AddTransient<Fresh>();
var app = builder.Build();

app.MapGet("/count", (Shared s, PerRequest r1, PerRequest r2, Fresh f1, Fresh f2) =>
    new { shared = s.Next(), sameInOneRequest = r1 == r2, freshIsSame = f1 == f2 });

app.Run();

class Shared { private int n; public int Next() => Interlocked.Increment(ref n); }
class PerRequest;
class Fresh;
```

| Life | One object for | Use it for |
|---|---|---|
| `AddSingleton` | the whole program | cache, clock, settings. Must be safe for many requests at once |
| `AddScoped` | one request | the database context, the current user |
| `AddTransient` | each time somebody asks | small helpers without a state |

> [!mistake]
> **A singleton that takes a scoped service** holds it forever, and suddenly all visitors share it. .NET notices this in development and refuses to start. Read that message, don't work around it.

**→ Challenge: Whose Shopping Cart Is This?**

### Lab 10.4 — Take Data and Check It

```csharp
// try: POST /reports {"train": "Pandian", "minutes": 12}
// try: POST /reports {"train": " ", "minutes": 12}
// try: POST /reports {"minutes": 12}
// try: POST /reports {oops
// try: GET /reports
var app = WebApplication.CreateBuilder(args).Build();
var reports = new System.Collections.Concurrent.ConcurrentQueue<Report>();

app.MapPost("/reports", (NewReport input) =>
{
    if (string.IsNullOrWhiteSpace(input.Train)) return Results.BadRequest(new { error = "train is missing" });
    var report = new Report(input.Train.Trim(), input.Minutes ?? 0);
    reports.Enqueue(report);
    return Results.Created("/reports", report);
});
app.MapGet("/reports", () => reports);

app.Run();

record NewReport(string? Train, int? Minutes); // what comes in: anything can be missing
record Report(string Train, int Minutes);      // what we store: always complete
```

Two records look like more work. But now the compiler knows everywhere what is certain and what isn't. You also never take a value from the visitor that doesn't belong to them, such as an `id` or `isAdmin`.

Many requests run at the same time. A normal `List` or `Dictionary` in a `static` field or a singleton breaks sooner or later. In memory, take the `Concurrent…` types, and `Interlocked.Increment` for numbers.

**→ Challenge: Book, Look Up, Cancel**

### Lab 10.5 — Middleware

Middleware is a layer around all routes. Every request goes through it on the way in, every answer on the way out:

```csharp
// try: GET /tea
// try: GET /tea?night=1
var app = WebApplication.CreateBuilder(args).Build();

app.Use(async (context, next) =>
{
    context.Response.Headers["X-Shift"] = "early"; // before next: the answer hasn't started yet
    Console.WriteLine($"in  {context.Request.Path}");
    await next();
    Console.WriteLine($"out {context.Response.StatusCode}");
});

app.Use(async (context, next) =>
{
    if (!context.Request.Query.ContainsKey("night")) { await next(); return; }
    context.Response.StatusCode = 503;            // no next: nobody further inside hears of it
    await context.Response.WriteAsJsonAsync(new { error = "closed at night" });
});

app.MapGet("/tea", () => "a cup of tea");
app.Run();
```

The order in the file is the order of the layers. What should also see the errors of the others must be further outside.

> [!mistake]
> **Changing headers after the answer has started.** Once the first letter is on its way, the headers are gone. You get an exception that says exactly that. Set them before, or in `context.Response.OnStarting(...)`.

> [!tip]
> The message of an exception belongs into your log, never into the answer. It tells an attacker which database you use and which tables you have.

**→ Challenge: The Barrier in Front of All Routes**

### Lab 10.6 — Test Without a Browser

`WebApplicationFactory` starts your whole program inside of a test, without a network. This one runs on your computer:

```csharp local
// dotnet new xunit -o tests
// dotnet add tests package Microsoft.AspNetCore.Mvc.Testing
// dotnet add tests reference window
using System.Net;
using System.Net.Http.Json;
using Microsoft.AspNetCore.Mvc.Testing;

public class ReportTests(WebApplicationFactory<Program> factory) : IClassFixture<WebApplicationFactory<Program>>
{
    [Fact]
    public async Task A_report_without_a_train_is_refused()
    {
        HttpClient client = factory.CreateClient();
        var answer = await client.PostAsJsonAsync("/reports", new { minutes = 12 });
        Assert.Equal(HttpStatusCode.BadRequest, answer.StatusCode);
    }
}
```

Now you can change everything inside, and the tests from outside still tell you whether the window works.

## Chapter 11 — Database and Login

> [!story]
> The books don't stand at Meera's window. They stand in the archive, one floor down. A beginner runs down for every single ticket. Meera writes down all questions, goes once and comes back with all answers. And the drawer with the keys? There are no keys in it. There are only impressions in wax. With them Meera can check whether a key is the right one, but nobody can use them to open a door.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Entity Framework: Tables as Classes | 11.1 |
| Ask Well | 11.2 |
| Two at the Same Time | 11.3 |
| Passwords | 11.4 |
| Sessions and Cookies | 11.5 |
| Settings, Secrets, Shutdown | 11.6 |

### Lab 11.1 — Entity Framework: Tables as Classes

**Entity Framework Core** (EF) makes rows into objects and your LINQ into SQL:

```csharp
using Microsoft.EntityFrameworkCore;

var options = new DbContextOptionsBuilder<StationDb>().UseInMemoryDatabase("station").Options;
using (var db = new StationDb(options))
{
    db.Trains.Add(new Train { Name = "Pandian", Stops = { new Stop { Station = "Dindigul" }, new Stop { Station = "Trichy" } } });
    db.Trains.Add(new Train { Name = "Vaigai" });
    Console.WriteLine($"{await db.SaveChangesAsync()} rows written");
}
using (var db = new StationDb(options))
{
    Train? train = await db.Trains.Include(t => t.Stops).FirstOrDefaultAsync(t => t.Name == "Pandian");
    Console.WriteLine($"{train!.Id} {train.Name} stops {train.Stops.Count} times");
    train.Name = "Pandian Express"; // EF notices the change
    await db.SaveChangesAsync();
    Console.WriteLine(string.Join(", ", await db.Trains.OrderBy(t => t.Name).Select(t => t.Name).ToListAsync()));
}

public class Train { public int Id { get; set; } public required string Name { get; set; } public List<Stop> Stops { get; } = []; }
public class Stop { public int Id { get; set; } public int TrainId { get; set; } public required string Station { get; set; } }

public class StationDb(DbContextOptions<StationDb> options) : DbContext(options)
{
    public DbSet<Train> Trains => Set<Train>();
    public DbSet<Stop> Stops => Set<Stop>();
}
```

A property `Id` becomes the key, `TrainId` becomes the link to the train. Nothing is written before `SaveChangesAsync`, and then everything together: all or nothing.

This page uses the database "in memory", because there is no PostgreSQL in a browser. In a real project, one line is different, and the tables are made by **migrations**:

```csharp local
// dotnet add package Npgsql.EntityFrameworkCore.PostgreSQL
builder.Services.AddDbContext<StationDb>(o => o.UseNpgsql(builder.Configuration.GetConnectionString("Station")));
```

```bash
dotnet tool install --global dotnet-ef
dotnet add package Microsoft.EntityFrameworkCore.Design
dotnet ef migrations add First       # writes the change as a file. Read it!
dotnet ef database update            # does it
```

> [!mistake]
> The in-memory database is good for learning, but it isn't a real one. It has no transactions, no SQL and it forgives a lot. Test important things against the database that you really use.

### Lab 11.2 — Ask Well

As long as you work with `db.Trains`, you build a **question**. Only `ToListAsync`, `CountAsync`, `FirstOrDefaultAsync` or a loop sends it. What stands before runs in the database, what stands after runs in your memory:

| Code | What travels |
|---|---|
| `db.Trains.Where(t => t.Id < 10).ToListAsync()` | 9 rows |
| `(await db.Trains.ToListAsync()).Where(t => t.Id < 10)` | the whole table |
| `db.Trains.AsEnumerable().Where(...)` | the whole table, well hidden |
| `db.Trains.Select(t => t.Name).ToListAsync()` | only the names |

To see what really happens, let EF print it. On your computer:

```csharp local
options.LogTo(Console.WriteLine, LogLevel.Information); // every SQL statement
Console.WriteLine(db.Trains.Where(t => t.Id < 10).ToQueryString());
```

Look into this log regularly. The slowest pages are rarely slow because of **one** big question. They ask a thousand small ones.

**→ Challenge: One Page, 101 Queries**

Inside of a query you can use the linked rows directly, without `Include`:

```csharp
using Microsoft.EntityFrameworkCore;

using var db = new ShopDb(new DbContextOptionsBuilder<ShopDb>().UseInMemoryDatabase("shop").Options);
db.AddRange(new Stall { Name = "Tea", Sales = { new Sale { Cups = 30 }, new Sale { Cups = 12 } } }, new Stall { Name = "Books" });
await db.SaveChangesAsync();

var rows = await db.Stalls
    .AsNoTracking() // only reading: saves memory
    .Select(s => new { s.Name, Cups = s.Sales.Sum(x => x.Cups), Best = s.Sales.Max(x => (int?)x.Cups) })
    .OrderByDescending(r => r.Cups)
    .ToListAsync();
foreach (var row in rows) Console.WriteLine($"{row.Name}: {row.Cups}, best {row.Best?.ToString() ?? "none"}");

public class Stall { public int Id { get; set; } public required string Name { get; set; } public List<Sale> Sales { get; } = []; }
public class Sale { public int Id { get; set; } public int StallId { get; set; } public int Cups { get; set; } }
public class ShopDb(DbContextOptions<ShopDb> options) : DbContext(options) { public DbSet<Stall> Stalls => Set<Stall>(); }
```

**→ Challenge: Ask the Database, Not the Memory**

> [!mistake]
> **SQL put together from pieces of text.** `db.Trains.FromSqlRaw("... name = '" + name + "'")` hands your database to every visitor. EF's LINQ is safe, and so is `FromSql($"... name = {name}")`, because it sends the value separately.

### Lab 11.3 — Two at the Same Time

Two people read "1 seat free". Both save. In Chapter 8 a lock was enough. But with two servers, neither knows about the lock of the other. Only the database sees both.

**Optimistic locking** works like this: each row has a version. When saving, EF says "change it, but only if the version is still 5". If somebody was faster, no row fits, and EF throws:

```csharp
using Microsoft.EntityFrameworkCore;

var options = new DbContextOptionsBuilder<SignDb>().UseInMemoryDatabase("signs").Options;
using var a = new SignDb(options);
using var b = new SignDb(options);
a.Add(new Sign { Text = "open" });
await a.SaveChangesAsync();

Sign mine = await a.Signs.SingleAsync();
Sign yours = await b.Signs.SingleAsync();
yours.Text = "closed"; yours.Version++;
await b.SaveChangesAsync(); // b is faster

mine.Text = "open until nine"; mine.Version++;
try { await a.SaveChangesAsync(); }
catch (DbUpdateConcurrencyException) { Console.WriteLine("somebody was faster, look again first"); }

public class Sign { public int Id { get; set; } public required string Text { get; set; } public int Version { get; set; } }
public class SignDb(DbContextOptions<SignDb> options) : DbContext(options)
{
    public DbSet<Sign> Signs => Set<Sign>();
    protected override void OnModelCreating(ModelBuilder model) => model.Entity<Sign>().Property(s => s.Version).IsConcurrencyToken();
}
```

What comes after "look again" is up to you: try once more, or ask the person.

In the next task, the names of the passengers are stored in the train itself. With an own table for bookings, you write the booking **and** the new version of the train in the same `SaveChangesAsync`. A real database then does both or nothing.

**→ Challenge: The Last Seat**

### Lab 11.4 — Passwords

If your database is stolen, nobody should be able to read a password from it. So you store only something that can be **checked** and not turned back:

- a **salt**, random for each person, so that two equal passwords look different
- a **slow** function, so that an attacker can try hundreds and not billions in a second

```csharp
using System.Security.Cryptography;
using System.Text;

byte[] salt = Encoding.UTF8.GetBytes("only for this example!"); // really: RandomNumberGenerator.GetBytes(16)
Console.WriteLine(Key("ginger", salt, 1));
Console.WriteLine(Key("ginger", salt, 5000));
Console.WriteLine(Key("Ginger", salt, 5000));
Console.WriteLine(CryptographicOperations.FixedTimeEquals([1, 2, 3], [1, 2, 4]));

string Key(string password, byte[] salt, int rounds) =>
    Convert.ToBase64String(Rfc2898DeriveBytes.Pbkdf2(password, salt, rounds, HashAlgorithmName.SHA256, 12));
```

`==` stops at the first difference. Someone who measures the time very exactly could learn from it how many characters are right. `FixedTimeEquals` always takes the same time.

> [!tip]
> In a real project take `PasswordHasher<TUser>` from ASP.NET Core Identity. It does what you build here. But build it once yourself, so that you know what it is for.

**→ Challenge: A Password Is Never Stored**

### Lab 11.5 — Sessions and Cookies

HTTP forgets everything after each answer. A **cookie** is a small note that the browser brings along each time:

```csharp
// try: GET /visit
// try: GET /visit
// try: GET /visit with Cookie: visits=7
var app = WebApplication.CreateBuilder(args).Build();
app.MapGet("/visit", (HttpContext context) =>
{
    int visits = int.TryParse(context.Request.Cookies["visits"], out int n) ? n + 1 : 1;
    context.Response.Cookies.Append("visits", visits.ToString());
    return $"visit number {visits}";
});
app.Run();
```

The third request shows the problem: a visitor can write into the cookie whatever they like. So for a login, the cookie holds nothing but a long **random** text. Who it belongs to is written only on your server.

| Setting | Protects against |
|---|---|
| `HttpOnly = true` | JavaScript that steals the cookie |
| `Secure = true` | reading along without HTTPS |
| `SameSite = SameSiteMode.Lax` | other websites that send requests in your name |
| `RandomNumberGenerator.GetHexString(64)` | guessing |

> [!mistake]
> **"This user doesn't exist"** tells an attacker which names are worth trying. Say the same sentence for a wrong name and a wrong password.

**→ Challenge: Who Are You?**

### Lab 11.6 — Settings, Secrets, Shutdown

`builder.Configuration` collects settings from several places. The later one wins:

1. `appsettings.json`, which goes into Git. So **no** secrets in it
2. `appsettings.Development.json`, only on your computer
3. `dotnet user-secrets set "Mail:Key" "…"`, stored outside of the project
4. environment variables on the server, `Mail__Key` with two underscores

```csharp local
string key = builder.Configuration["Mail:Key"]
    ?? throw new InvalidOperationException("Mail:Key is missing"); // better now than at midnight

app.Lifetime.ApplicationStopping.Register(() => app.Logger.LogInformation("closing the window"));
app.MapGet("/health", () => "ok");
```

When the server is stopped, ASP.NET takes no new requests and finishes the running ones. To put it on a server, pack it into a container:

```docker
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "window.dll"]
```

The first part builds, the second part has only what is needed to run. `USER` means: the program doesn't run as the administrator.

## Chapter 12 — Build It Alone

> [!story]
> On the last day Meera puts the keys on the table and goes for tea. Nobody is there who can be asked. The phone rings, a train is late, a child has lost a shoe. In the evening everything stands where it belongs. "How was it?" asks Meera. "Quiet," says the colleague. Meera nods. That is the highest praise there is at Virudhunagar Junction.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From an Empty File to a Program | 12.1 |
| Three Projects Without Help | 12.2 |
| Bugs That Come Only With Many People | 12.3 |
| Where to Go From Here | 12.4 |

### Lab 12.1 — From an Empty File to a Program

The empty file is the hardest part. Here is a way that always works. We build a small program: it reads tickets like `Mani 3 415.50` and prints what each person has to pay.

**1. Write down one example**, input and output, by hand. If you can't do that, you haven't understood the task yet.

**2. Name the parts.** Read a line. Calculate. Print. Three parts, three methods. The middle one doesn't know anything about files and screens.

**3. Make the smallest thing that runs**, from the front to the back:

```csharp
// input: Mani 3 415.50
Console.WriteLine(Console.ReadLine());
```

**4. Add one part, run, look.** Never write more than ten lines without running them.

**5. Now attack it.** An empty line? Only two words? Letters in the number? Decide what should happen, and write it as a rule:

```csharp
// input: Mani 3 415.50
// input: Leela two 90
// input:
// input: Ravi 1 90
using System.Globalization;

decimal total = 0;
int number = 0;
while (Console.ReadLine() is string line)
{
    number++;
    if (string.IsNullOrWhiteSpace(line)) continue;
    if (!Ticket.TryRead(line, out Ticket? ticket))
    {
        Console.WriteLine($"line {number} is wrong: {line}");
        continue;
    }
    total += ticket.Total;
    Console.WriteLine($"{ticket.Name,-8}{ticket.Total,10:F2}");
}
Console.WriteLine($"{"all",-8}{total,10:F2}");

public record Ticket(string Name, int People, decimal Price)
{
    public decimal Total => People * Price;

    public static bool TryRead(string line, [System.Diagnostics.CodeAnalysis.NotNullWhen(true)] out Ticket? ticket)
    {
        ticket = null;
        string[] parts = line.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length != 3) return false;
        if (!int.TryParse(parts[1], out int people) || people < 1) return false;
        if (!decimal.TryParse(parts[2], NumberStyles.AllowDecimalPoint, CultureInfo.InvariantCulture, out decimal price)) return false;
        ticket = new Ticket(parts[0], people, price);
        return true;
    }
}
```

**6. Clean up** while it works. Good names, no leftovers, one test for each rule.

If you are stuck for 20 minutes: say aloud what the program does, line by line. Not what it **should** do. If that doesn't help, take a walk. If that doesn't help, build the part alone in a new empty file.

### Lab 12.2 — Three Projects Without Help

These tasks have no hints. Everything you need was in the chapters before. Work as in Lab 12.1, with paper first. Take your time: an hour or two for each is normal, and looking something up in the documentation is allowed. Asking an AI is not, because then the AI has practised and not you.

**→ Challenge: Project 1: The Month Report**

**→ Challenge: Project 2: The Ticket Window**

**→ Challenge: Project 3: The Lost Property API**

Finished? Now close the solution, wait two days and write the second one again, from the empty file. The first time you learn the solution. The second time you learn to solve.

### Lab 12.3 — Bugs That Come Only With Many People

Some bugs are invisible as long as you test alone. Here two workers add up at the same time. `await Task.Yield()` stands for the moment where the computer switches from one to the other:

```csharp
int total = 0;
await Task.WhenAll(Add(), Add());
Console.WriteLine(total == 200 ? "right" : "some additions are lost");

async Task Add()
{
    for (int i = 0; i < 100; i++)
    {
        int old = total;
        await Task.Yield();
        total = old + 1;
    }
}
```

Ask these questions for every variable that lives longer than one request:

1. Who can change it at the same time?
2. Is there something between reading and writing?
3. Does it only grow, or does somebody clean up?

**→ Challenge: It Worked in the Test**

### Lab 12.4 — Where to Go From Here

You can now read C# code, write it alone and find out why it doesn't work. That is what the job is about. What comes next depends on what you want:

| You want | Learn next |
|---|---|
| web services | Docker, PostgreSQL, ASP.NET Core Identity, OpenAPI |
| websites | Blazor or Razor Pages |
| games | Unity or Godot, both with C# |
| desktop and phone | .NET MAUI or Avalonia |
| to be faster | `Span<T>`, BenchmarkDotNet |

And one project of your own. It should be something that **you** need: a list of your expenses, the timetable of your bus, a quiz for your brother. Small, finished and online is worth more than big and half done.

> [!tip]
> Read the code of others, too. The source of .NET is public, and for every method the documentation has a link "Source". Look at how `Enumerable.Chunk` is written, and compare it with yours from Chapter 6.
