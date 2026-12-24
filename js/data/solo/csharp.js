/** The Solo Gym in C#, see soloTasks.js. `static class Solo { }` is added there. */
const P = String.raw;
export default {
  'c1-share': { good: P`public static int[] FairShare(int amount, int people)
{
    var payments = new int[people];
    for (var i = 0; i < people; i++)
    {
        payments[i] = amount / people + (i < amount % people ? 1 : 0);
    }
    return payments;
}` },
  'c3-receipt': { bug: P`static (string Name, int Count, int Price) ReadLine(string line)
{
    var parts = line.Split(':');
    return (parts[0], int.Parse(parts[1]), int.Parse(parts[2]));
}

static int Subtotal(string[] lines)
{
    var costs = new Dictionary<string, int>();
    foreach (var line in lines)
    {
        var (name, count, price) = ReadLine(line);
        costs[name] = count * price;
    }
    return costs.Values.Sum();
}

static int Discount(int total, string coupon)
{
    return coupon == "TEN" && total >= 100 ? total * 10 / 100 : 0;
}

public static int Receipt(string[] lines, string coupon)
{
    var total = Subtotal(lines);
    return total - Discount(total, coupon);
}`, fix: [['costs[name] = count * price', 'costs[name] = costs.GetValueOrDefault(name) + count * price']] },
  'c6-warmest': { bug: P`public static int WarmestDay(int[] temps)
{
    var best = 0;
    var day = 0;
    for (var i = 0; i < temps.Length; i++)
    {
        if (temps[i] >= best)
        {
            best = temps[i];
            day = i + 1;
        }
    }
    return day;
}`, fix: [['var best = 0;\n    var day = 0;', 'var best = temps[0];\n    var day = 1;'], ['>= best', '> best']] },
  'c6-remove': { bug: P`public static List<int> InStock(List<int> stock)
{
    for (var i = 0; i < stock.Count; i++)
    {
        if (stock[i] == 0)
        {
            stock.RemoveAt(i);
        }
    }
    return stock;
}`, fix: [['    for (var i = 0; i < stock.Count; i++)\n    {\n        if (stock[i] == 0)\n        {\n            stock.RemoveAt(i);\n        }\n    }\n    return stock;', '    return stock.Where(count => count != 0).ToList();']] },
  'c6-scores': { bug: P`public static List<string> Ranking(List<string> scores)
{
    return scores.OrderDescending(StringComparer.Ordinal).ToList();
}`, fix: [['OrderDescending(StringComparer.Ordinal)', 'OrderByDescending(score => int.Parse(score))']] },
  'c6-seats': { bug: P`public static List<string> SeatMap(int rows, int seats, (int Row, int Seat)[] taken)
{
    var hall = new char[rows][];
    var empty = new char[seats];
    Array.Fill(empty, '.');
    for (var i = 0; i < rows; i++)
    {
        hall[i] = empty;
    }
    foreach (var (row, seat) in taken)
    {
        hall[row][seat] = 'X';
    }
    return hall.Select(row => new string(row)).ToList();
}`, fix: [['hall[i] = empty;', 'hall[i] = (char[])empty.Clone();']] },
  'c6-paise': { bug: P`public static int ToPaise(string price)
{
    return (int)(double.Parse(price) * 100);
}`, fix: [['(int)(double.Parse(price) * 100)', '(int)Math.Round(double.Parse(price) * 100)']] },
  'c6-memory': { bug: P`static readonly List<string> tags = [];

public static List<string> ReadTags(string text)
{
    foreach (var part in text.Split(','))
    {
        var tag = part.Trim().ToLower();
        if (tag != "" && !tags.Contains(tag))
        {
            tags.Add(tag);
        }
    }
    return tags;
}`, fix: [['static readonly List<string> tags = [];\n\n', '', 'ReadTags(string text)\n{', 'ReadTags(string text)\n{\n    var tags = new List<string>();']] },
  'c7-parking': { bug: P`static int MinutesOf(string time)
{
    var parts = time.Split(':');
    return int.Parse(parts[0]) * 60 + int.Parse(parts[1]);
}

static int Stay(string entry, string leave)
{
    return MinutesOf(leave) - MinutesOf(entry);
}

static int Price(int minutes, bool member)
{
    if (minutes < 30) return 0;
    var amount = minutes / 60 * 20;
    if (member) amount = amount / 2;
    return Math.Min(amount, 120);
}

public static int ParkingFee(string entry, string leave, bool member)
{
    return Price(Stay(entry, leave), member);
}`, fix: [
    ['return MinutesOf(leave) - MinutesOf(entry);', 'var minutes = MinutesOf(leave) - MinutesOf(entry);\n    return minutes < 0 ? minutes + 24 * 60 : minutes;'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['    if (member) amount = amount / 2;\n    return Math.Min(amount, 120);', '    amount = Math.Min(amount, 120);\n    return member ? amount / 2 : amount;']] },
  'c7-room': { bug: P`public static int FirstFree((int Start, int End)[] bookings, int length, int opens, int closes)
{
    var time = opens;
    foreach (var (start, end) in bookings)
    {
        if (start - time > length) return time;
        time = end;
    }
    return -1;
}`, fix: [['in bookings)', 'in bookings.Order())'], ['> length', '>= length'], ['time = end', 'time = Math.Max(time, end)'], ['return -1', 'return closes - time >= length ? time : -1']] },
  'c7-report': { bug: P`public static List<string> SalesReport(string[] lines)
{
    var totals = new Dictionary<string, int>();
    foreach (var line in lines)
    {
        if (line == "") continue;
        var parts = line.Split(',');
        var name = parts[0].Trim();
        var cost = int.Parse(parts[1]) * int.Parse(parts[2]);
        totals[name] = totals.GetValueOrDefault(name) + cost;
    }
    return totals
        .OrderByDescending(row => row.Value)
        .ThenByDescending(row => row.Key, StringComparer.Ordinal)
        .Select(row => $"{row.Key}: {row.Value}")
        .ToList();
}`, fix: [['line == ""', 'line.Trim() == ""'], ['parts[0].Trim()', 'parts[0].Trim().ToLower()'], ['ThenByDescending', 'ThenBy']] },
  'c8-sort': { start: P`public static bool GoodSort(Func<int[], int[]> sort)
{
    return sort([3, 1, 2]).SequenceEqual([1, 2, 3]);
}`, good: P`public static bool GoodSort(Func<int[], int[]> sort)
{
    int[][] lists = [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]];
    foreach (var numbers in lists)
    {
        var copy = numbers.ToArray();
        var result = sort(numbers);
        if (!result.SequenceEqual(copy.Order()) || !numbers.SequenceEqual(copy)) return false;
    }
    return true;
}` },
  'c8-shrink': { good: P`public static int FirstDifference(Func<int, int> fast, Func<int, int> slow)
{
    for (var n = 0; n <= 1000; n++)
    {
        if (fast(n) != slow(n)) return n;
    }
    return -1;
}` },
  'c9-robot': { good: P`public static int[] Robot(string commands)
{
    int x = 0, y = 0, facing = 0;
    int[] east = [0, 1, 0, -1], north = [1, 0, -1, 0];
    foreach (var command in commands.Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        if (command == "R") facing = (facing + 1) % 4;
        else if (command == "L") facing = (facing + 3) % 4;
        else
        {
            var steps = int.Parse(command[1..]);
            if (command[0] == 'B') steps = -steps;
            x += east[facing] * steps;
            y += north[facing] * steps;
        }
    }
    return [x, y];
}` },
  'c9-room': { good: P`public static int[] RobotInRoom(string commands, int size)
{
    int x = 0, y = 0, facing = 0, bumps = 0;
    int[] east = [0, 1, 0, -1], north = [1, 0, -1, 0];
    foreach (var command in commands.Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        if (command == "R") facing = (facing + 1) % 4;
        else if (command == "L") facing = (facing + 3) % 4;
        else
        {
            var step = command[0] == 'B' ? -1 : 1;
            for (var i = int.Parse(command[1..]); i > 0; i--)
            {
                var newX = x + east[facing] * step;
                var newY = y + north[facing] * step;
                if (newX >= 0 && newX < size && newY >= 0 && newY < size) (x, y) = (newX, newY);
                else bumps++;
            }
        }
    }
    return [x, y, bumps];
}` },
  'c9-undo': { good: P`public static string Edit(string[] commands)
{
    var text = "";
    var past = new Stack<string>();
    var future = new Stack<string>();
    foreach (var command in commands)
    {
        if (command == "undo")
        {
            if (past.Count == 0) continue;
            future.Push(text);
            text = past.Pop();
        }
        else if (command == "redo")
        {
            if (future.Count == 0) continue;
            past.Push(text);
            text = future.Pop();
        }
        else
        {
            past.Push(text);
            future.Clear();
            if (command.StartsWith("type ")) text += command[5..];
            else text = text[..Math.Max(0, text.Length - int.Parse(command[7..]))];
        }
    }
    return text;
}` },
  'c9-order': { good: P`public static List<string> WorkOrder(string[] jobs)
{
    var needs = new SortedDictionary<string, string[]>(StringComparer.Ordinal);
    foreach (var job in jobs)
    {
        var parts = job.Split(':');
        needs[parts[0]] = parts[1].Split(',').Select(need => need.Trim()).Where(need => need != "").ToArray();
    }
    var done = new List<string>();
    while (done.Count < needs.Count)
    {
        var ready = needs.Keys.FirstOrDefault(name => !done.Contains(name) && needs[name].All(done.Contains));
        if (ready is null) return [];
        done.Add(ready);
    }
    return done;
}` },
  'c9-calc': { good: P`public static int Calculate(string text)
{
    text = text.Replace(" ", "");
    var at = 0;
    return Sum();

    bool Next(char sign) => at < text.Length && text[at] == sign;

    int Part()
    {
        int value;
        if (Next('('))
        {
            at++;
            value = Sum();
            at++;
            return value;
        }
        var start = at;
        while (at < text.Length && char.IsDigit(text[at])) at++;
        return int.Parse(text[start..at]);
    }

    int Product()
    {
        var value = Part();
        while (Next('*'))
        {
            at++;
            value *= Part();
        }
        return value;
    }

    int Sum()
    {
        var value = Product();
        while (Next('+') || Next('-'))
        {
            var plus = Next('+');
            at++;
            value += plus ? Product() : -Product();
        }
        return value;
    }
}` },
  'c11-wallet': { bug: P`public static int Wallet(string[] events)
{
    var balance = 0;
    var payments = new List<int>();
    foreach (var line in events)
    {
        var action = line.Split(' ')[0];
        var value = int.Parse(line.Split(' ')[1]);
        if (action == "add")
        {
            balance += value;
        }
        else if (action == "pay")
        {
            payments.Add(value);
            if (value < balance)
            {
                balance -= value;
            }
        }
        else if (action == "refund")
        {
            if (value <= payments.Count)
            {
                balance += payments[value - 1];
            }
        }
    }
    return balance;
}`, fix: [
    ['            payments.Add(value);\n', '', '                balance -= value;', '                balance -= value;\n                payments.Add(value);'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value - 1];', 'balance += payments[value - 1];\n                payments[value - 1] = 0;']] },
  'c11-vans': { bug: P`public static List<int> LoadVans(int[] boxes, int limit)
{
    var vans = new List<int>();
    var weight = 0;
    foreach (var box in boxes)
    {
        if (weight + box < limit)
        {
            weight += box;
        }
        else
        {
            vans.Add(weight);
            weight = box;
        }
    }
    return vans;
}`, fix: [['+ box < limit', '+ box <= limit'], ['in boxes)\n    {\n', 'in boxes)\n    {\n        if (box > limit) continue;\n'], ['    return vans;', '    if (weight > 0) vans.Add(weight);\n    return vans;']] },
  'c11-wrap': { good: P`public static List<string> WrapText(string text, int width)
{
    var lines = new List<string>();
    var line = "";
    foreach (var next in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
    {
        var word = next;
        if (line != "" && line.Length + 1 + word.Length <= width)
        {
            line += " " + word;
            continue;
        }
        if (line != "") lines.Add(line);
        while (word.Length > width)
        {
            lines.Add(word[..width]);
            word = word[width..];
        }
        line = word;
    }
    if (line != "") lines.Add(line);
    return lines;
}` },
  'c11-life': { good: P`static int PlantsAround(string[] garden, int row, int col)
{
    var count = 0;
    for (var r = Math.Max(0, row - 1); r <= Math.Min(garden.Length - 1, row + 1); r++)
    {
        for (var c = Math.Max(0, col - 1); c <= Math.Min(garden[r].Length - 1, col + 1); c++)
        {
            if ((r, c) != (row, col) && garden[r][c] == '#') count++;
        }
    }
    return count;
}

public static List<string> NextDay(string[] garden)
{
    var result = new List<string>();
    for (var row = 0; row < garden.Length; row++)
    {
        var line = "";
        for (var col = 0; col < garden[row].Length; col++)
        {
            var around = PlantsAround(garden, row, col);
            line += around == 3 || (around == 2 && garden[row][col] == '#') ? '#' : '.';
        }
        result.Add(line);
    }
    return result;
}` }
};
