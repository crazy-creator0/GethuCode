/** Ruby track, chapters 5 to 8. */
import { rb, M, S, C, T, O } from './kit.js';

export const RUBY_SKILLS = [
  // ---------- 5 Data structures and algorithms ----------
  M('kc-c5-include', ['big-o', 'set', 'array'], 'Fine With 100, Hopeless With 100,000', 'This one line decides whether a report takes a second or the whole night.',
    'Both lists have 100,000 numbers. Which change makes the biggest difference?', rb`
paid = File.readlines("paid.txt").map(&:to_i)
all = File.readlines("all.txt").map(&:to_i)
open = all.reject { |number| paid.include?(number) }
`,
    ['Make a `Set` out of `paid`: `paid = ....to_set`', 'Write `select` with `!` in place of `reject`', 'Sort `all` first', 'Read the files with `File.foreach`'],
    ['How many comparisons does `paid.include?` need for one number that isn\'t there?', 'And how often is it called?'],
    '`include?` walks through the whole list, 100,000 times: up to 10 billion comparisons. A `Set` finds the answer in about one step. (`all - paid` does the same trick for you.)'),
  C('c5-vouchers', ['hash', 'array', 'big-o'], 'Two Vouchers, One Dinner', '"Is there a partner for this value?" is the most frequent interview question of all, in a hundred costumes.',
    'A dinner costs `price`. Mani wants to pay with **exactly two** vouchers.\n\nWrite `find_pair(vouchers, price)`. It returns the two positions, the smaller one first, or `nil`.\n\nIf several pairs fit, take the one whose **second** position comes first. One voucher can\'t be used twice. The list can have 200,000 vouchers.',
    rb`
def find_pair(vouchers, price)
  # Your code here
end

p find_pair([50, 120, 80, 70], 200)
`, rb`
def find_pair(vouchers, price)
  seen = {}
  vouchers.each_with_index do |value, i|
    partner = seen[price - value]
    return [partner, i] if partner

    seen[value] ||= i
  end
  nil
end

p find_pair([50, 120, 80, 70], 200)
`,
    [T('the example', 'find_pair([50, 120, 80, 70], 200)', '[1, 2]'), T('no pair', '[find_pair([50, 60], 200), find_pair([], 0)]', '[nil, nil]'), T('not twice', 'find_pair([100, 30, 20], 200)', 'nil'), T('two equal ones', 'find_pair([100, 30, 100], 200)', '[0, 2]'),
      T('the earliest second position', 'find_pair([10, 90, 60, 40, 5, 95], 100)', '[0, 1]'), T('three equal ones', 'find_pair([7, 100, 7, 7], 14)', '[0, 2]'), T('200,000 vouchers', 'v = (1..200_000).to_a; [find_pair(v, 399_999), find_pair(v, 400_001)]', '[[199998, 199999], nil]')],
    ['You are at voucher 80. Which value would you have had to see before?', 'Remember each value with its position in a hash.', 'Look first, then remember. In the other order, a voucher finds itself.'],
    'One walk, and at every value one question to the memory. Two loops would need 20 billion steps for 200,000 vouchers.'),
  C('c5-warm', ['stack', 'array', 'big-o'], 'How Long Until It Gets Warmer?', 'A stack of open questions: every new value answers some of them. That idea solves a whole family of tasks.',
    'Guests ask: "When does it get warmer than today?"\n\nWrite `days_until_warmer(temperatures)`. For each day, return how many days later the **first** warmer day comes, or `0` if there is none.\n\n`[18, 17, 17, 20, 19]` gives `[3, 2, 1, 0, 0]`. The list can have 100,000 days.',
    rb`
def days_until_warmer(temperatures)
  # Your code here
end

p days_until_warmer([18, 17, 17, 20, 19])
`, rb`
def days_until_warmer(temperatures)
  answer = Array.new(temperatures.size, 0)
  waiting = [] # days without an answer, the coldest on top
  temperatures.each_with_index do |t, day|
    while waiting.any? && temperatures[waiting.last] < t
      before = waiting.pop
      answer[before] = day - before
    end
    waiting.push(day)
  end
  answer
end

p days_until_warmer([18, 17, 17, 20, 19])
`,
    [T('the example', 'days_until_warmer([18, 17, 17, 20, 19])', '[3, 2, 1, 0, 0]'), T('always warmer', 'days_until_warmer([1, 2, 3])', '[1, 1, 0]'), T('always colder', 'days_until_warmer([3, 2, 1])', '[0, 0, 0]'), T('equal is not warmer', 'days_until_warmer([5, 5, 5, 6])', '[3, 2, 1, 0]'), T('nothing', 'days_until_warmer([])', '[]'), T('below zero', 'days_until_warmer([-3, -5, -1])', '[2, 1, 0]'),
      T('100,000 days', 'd = days_until_warmer((1..99_999).to_a.reverse + [200_000]); [d.first, d.last(3), d.sum]', '[99999, [2, 1, 0], 4999950000]')],
    ['Do the example by hand. Which days are still waiting for an answer when the 20 comes?', 'The coldest of the waiting days is always the last one. So you need only look at the end of the list.', '`waiting.push(day)`, `waiting.last`, `waiting.pop`.'],
    'Every day goes onto the stack once and comes off at most once. That makes about 200,000 steps, although a `while` stands inside of a loop.'),
  C('c5-first', ['binary-search', 'array'], 'The First Free Night', 'Searching by halving is easy to explain and hard to write without a mistake. Practise it until it sits.',
    'The hotel in the valley is full until some night. From then on, every night is free. You can only ask on the phone: is night `n` free?\n\nWrite `first_free(nights) { |n| ... }`. The block answers whether night `n` is free, for `n` from `0` to `nights - 1`. Return the first free night, or `nil` if there is none.\n\nEvery call costs money. For a million nights, more than **21 calls** are too many. Don\'t use `bsearch`.',
    rb`
def first_free(nights)
  # Your code here: yield(n) asks for night n
end

p first_free(10) { |n| n >= 7 }
`, rb`
def first_free(nights)
  low = 0
  high = nights # the answer lies in low..high, and high means: none
  while low < high
    middle = (low + high) / 2
    if yield(middle) then high = middle
    else low = middle + 1
    end
  end
  low if low < nights
end

p first_free(10) { |n| n >= 7 }
`,
    [T('every possible night', '(0..10).map { |x| first_free(10) { |n| n >= x } }', '[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, nil]'), T('one night and none', '[first_free(1) { true }, first_free(1) { false }, first_free(0) { raise "nobody to ask" }]', '[0, nil, nil]'),
      T('only nights that exist', 'asked = []; first_free(8) { |n| asked << n; false }; asked.all?(0..7)', 'true'), T('few calls', '[0, 1, 499_999, 777_777, 999_999, 1_000_000].map { |x| calls = 0; r = first_free(1_000_000) { |n| calls += 1; n >= x }; [r, calls <= 21] }.uniq { |r| r }', '[[0, true], [1, true], [499999, true], [777777, true], [999999, true], [nil, true]]'),
      T('without bsearch', 'File.read("main.rb").include?("bsearch")', 'false')],
    ['Ask for the night in the middle. Which half can you throw away?', 'If the middle is free, it may itself be the answer. So don\'t throw it away.', 'Check with two nights left: does every round make the area smaller?'],
    '`high` starts behind the last night and stands for "none". When `low` and `high` meet, the question is answered.'),
  C('c5-house', ['bfs', 'queue', 'grid'], 'The Shortest Way to the Kitchen', 'Maps, games, networks: the wave that spreads step by step always finds the shortest way.',
    'The plan of the house is a list of texts. `S` is the start, `K` the kitchen, `#` a wall, `.` is free:\n\n```\nS.#K\n.#..\n....\n```\n\nWrite `steps_to_kitchen(plan)`. You go up, down, left or right. Return the smallest number of steps, or `nil` if there is no way.',
    rb`
def steps_to_kitchen(plan)
  # Your code here
end

p steps_to_kitchen(["S.#K", ".#..", "...."])
`, rb`
def steps_to_kitchen(plan)
  row = plan.index { |line| line.include?("S") }
  start = [row, plan[row].index("S")]
  steps = { start => 0 }
  queue = [start]
  until queue.empty?
    here = queue.shift
    y, x = here
    return steps[here] if plan[y][x] == "K"

    [[y - 1, x], [y + 1, x], [y, x - 1], [y, x + 1]].each do |ny, nx|
      next if ny < 0 || nx < 0 || ny >= plan.size || nx >= plan[ny].size
      next if plan[ny][nx] == "#" || steps.key?([ny, nx])

      steps[[ny, nx]] = steps[here] + 1
      queue << [ny, nx]
    end
  end
  nil
end

p steps_to_kitchen(["S.#K", ".#..", "...."])
`,
    [T('the example', 'steps_to_kitchen(["S.#K", ".#..", "...."])', '7'), T('next door', '[steps_to_kitchen(["SK"]), steps_to_kitchen(["K", "S"])]', '[1, 1]'), T('no way', 'steps_to_kitchen(["S#K", "##."])', 'nil'), T('not through the wall at the edge', 'steps_to_kitchen(["S##", "###", "##K"])', 'nil'), T('the edge is no shortcut', 'steps_to_kitchen(["S.#..K"])', 'nil'), T('two ways', 'steps_to_kitchen(["..S..", ".###.", "....K"])', '4'),
      T('a big hall', 'steps_to_kitchen(["S" + "." * 119] + ["." * 120] * 118 + ["." * 119 + "K"])', '238')],
    ['Start with a queue that holds only `S`. Take the first one out, put all new neighbours at the end.', 'Remember for each place how many steps it took. That also tells you where you have been.', 'In Ruby, `list[-1]` is the last value. A position of -1 is no error, but a jump to the other side.'],
    'The queue makes the wave: first everything with 1 step, then with 2, and so on. The first visit is always the shortest.'),
  C('c5-guide', ['greedy', 'sorting'], 'One Guide, Many Tours', 'Sometimes one good sentence about the order is the whole solution.',
    'There is one guide and a list of tours, each `[start, finish]` in minutes. The guide can start a tour in the minute in which the last one ends.\n\nWrite `most_tours(tours)`. It returns the **largest** possible number of tours. The list isn\'t sorted, stays unchanged, and can have 100,000 tours.',
    rb`
def most_tours(tours)
  # Your code here
end

p most_tours([[540, 600], [570, 580], [600, 660]])
`, rb`
def most_tours(tours)
  free_from = nil
  tours.sort_by(&:last).count do |start, finish|
    next false if free_from && start < free_from

    free_from = finish
    true
  end
end

p most_tours([[540, 600], [570, 580], [600, 660]])
`,
    [T('the example', 'most_tours([[540, 600], [570, 580], [600, 660]])', '2'), T('a long one covers all', 'most_tours([[0, 1000], [10, 20], [20, 30], [40, 50]])', '3'), T('the short one in the middle', 'most_tours([[0, 50], [45, 55], [50, 100]])', '2'), T('the earliest start is a trap', 'most_tours([[0, 90], [10, 20], [30, 40]])', '2'), T('none', 'most_tours([])', '0'),
      T('the list stays', 't = [[5, 9], [1, 2]]; most_tours(t); t', '[[5, 9], [1, 2]]'), T('100,000 tours', 'most_tours(Array.new(100_000) { |i| [(i * 7919) % 100_000, (i * 7919) % 100_000 + 2] })', '50000')],
    ['Which tour should the guide take first: the one that starts first, the shortest, or the one that ends first? Try each idea with a small example.', 'Who is free again earliest has the most time left for others.', 'Sort by the end. Then go through and take each tour that still fits.'],
    'Taking the tour that ends first never hurts: whatever else you could take, afterwards you would not be free any earlier. An algorithm like this is called greedy.'),
  C('c5-van', ['dynamic-programming', 'array'], 'Pack the Van', 'When every single choice changes what is still possible, neither sorting nor guessing helps. Writing down small results does.',
    'The van carries at most `limit` kilograms. Each thing is `[kilograms, value]` and can be taken once or not at all.\n\nWrite `best_load(things, limit)`. It returns the highest possible sum of the values.\n\nThere can be 100 things and a limit of 1000. Trying all combinations would take longer than the universe exists.',
    rb`
def best_load(things, limit)
  # Your code here
end

p best_load([[10, 60], [20, 100], [30, 120]], 50)
`, rb`
def best_load(things, limit)
  best = Array.new(limit + 1, 0) # best[kg]: the highest value that fits into kg kilograms
  things.each do |weight, value|
    limit.downto(weight) do |kg|
      with = best[kg - weight] + value
      best[kg] = with if with > best[kg]
    end
  end
  best[limit]
end

p best_load([[10, 60], [20, 100], [30, 120]], 50)
`,
    [T('the example', 'best_load([[10, 60], [20, 100], [30, 120]], 50)', '220'), T('only once each', 'best_load([[10, 60]], 50)', '60'), T('too heavy', '[best_load([[60, 500]], 50), best_load([], 50), best_load([[5, 5]], 0)]', '[0, 0, 0]'), T('the best per kilogram is a trap', 'best_load([[6, 30], [5, 20], [5, 20]], 10)', '40'), T('exactly full', 'best_load([[5, 1], [5, 1], [1, 5]], 10)', '6'),
      T('100 things', 'best_load((1..100).map { |i| [i % 37 + 3, (i * 53) % 97 + 1] }, 1000)', '3909')],
    ['Say what a cell means: `best[kg]` is the highest value with a van of `kg` kilograms.', 'For every thing: leave it (`best[kg]` stays), or take it (`best[kg - weight] + value`).', 'If you go from small to big, a thing can be packed twice. Go from `limit` downwards.'],
    '100 things times 1000 kilograms are 100,000 small steps. Going downwards, `best[kg - weight]` is still the result **without** this thing.', { difficulty: 'hard' }),

  // ---------- 6 Blocks and Enumerable ----------
  M('kc-c6-return', ['blocks', 'lambda', 'return'], 'Where Does return Go?', 'A `return` in the wrong place ends more than you think. Rails code is full of blocks, so you will meet this.',
    'What does this print?', rb`
def search(rooms)
  rooms.each do |room|
    return room if room > 5
  end
  "nothing"
end

check = ->(room) { return room * 2 }
puts search([3, 7, 9])
puts check.call(4)
`,
    ['`7` and `8`', '`nothing` and `8`', '`3` and `8`', '`7`, then an error, because a lambda can\'t return'],
    ['A block belongs to the method in which it stands. So what does its `return` end?', 'A lambda is like a small method of its own.'],
    'In a block, `return` ends the whole method around it. In a lambda, it ends only the lambda. To leave just one round of a block, write `next`.'),
  C('c6-door', ['blocks', 'yield', 'ensure'], 'Open, Use, Always Close', '`File.open("x") { ... }` closes the file for you, whatever happens. Now you build such a thing yourself.',
    'Write `with_door(log) { |door| ... }`:\n\n- It writes `"open"` into the list `log`, runs the block with the text `"door"` and returns what the block returns.\n- Afterwards it writes `"close"`, **always**, also after an exception. The exception goes on to the caller.\n- Without a block, it raises an `ArgumentError` and writes nothing.',
    rb`
def with_door(log)
  # Your code here
end

log = []
p with_door(log) { |door| "through the #{door}" }
p log
`, rb`
def with_door(log)
  raise ArgumentError, "a block is needed" unless block_given?

  log << "open"
  begin
    yield "door"
  ensure
    log << "close"
  end
end

log = []
p with_door(log) { |door| "through the #{door}" }
p log
`,
    [T('the answer of the block', 'log = []; [with_door(log) { |d| d.upcase }, log]', '["DOOR", ["open", "close"]]'), T('order', 'log = []; with_door(log) { log << "in" }; log', '["open", "in", "close"]'), T('an exception', 'log = []; e = (with_door(log) { raise KeyError, "lost" } rescue $!); [e.class, e.message, log]', '[KeyError, "lost", ["open", "close"]]'),
      T('break in the block', 'log = []; [with_door(log) { break 5 }, log]', '[5, ["open", "close"]]'), T('no block', 'log = []; [(with_door(log) rescue $!.class), log]', '[ArgumentError, []]')],
    ['`yield` runs the block and gives its value. `block_given?` asks whether there is one.', 'What stands in `ensure` runs in every case.', 'The value of `ensure` is **not** the value of the method. So `yield` can simply be the last line before it.'],
    '`begin ... ensure ... end` is the pattern behind files, locks and database transactions.'),
  C('c6-week', ['group_by', 'sort_by', 'sum'], 'The Report of the Week', 'Three or four good words from `Enumerable` replace thirty lines with loops.',
    '`stays` is a list of hashes like `{ room: 4, guest: "Mani", nights: 2, price: 900 }`. `price` is for one night.\n\nWrite `week_report(stays, top)`. It returns texts like `room 4: 5 nights, 4500 rupees, 2 guests`, one for each room:\n\n- the room with the most **money** first; equal ones by room number\n- at most `top` rooms\n- `guests` are different names. `1 night`, `1 guest` without the `s`.',
    rb`
def week_report(stays, top)
  # Your code here
end

puts week_report([{ room: 4, guest: "Mani", nights: 2, price: 900 }], 3)
`, rb`
def week_report(stays, top)
  count = ->(n, word) { "#{n} #{word}#{"s" unless n == 1}" }
  stays
    .group_by { |s| s[:room] }
    .map { |room, list| [room, list.sum { |s| s[:nights] }, list.sum { |s| s[:nights] * s[:price] }, list.map { |s| s[:guest] }.uniq.size] }
    .sort_by { |room, _, money, _| [-money, room] }
    .first(top)
    .map { |room, nights, money, guests| "room #{room}: #{count[nights, "night"]}, #{money} rupees, #{count[guests, "guest"]}" }
end

puts week_report([{ room: 4, guest: "Mani", nights: 2, price: 900 }], 3)
`,
    [T('one room', 'week_report([{ room: 4, guest: "Mani", nights: 2, price: 900 }, { room: 4, guest: "Leela", nights: 3, price: 900 }], 3)', '["room 4: 5 nights, 4500 rupees, 2 guests"]'), T('the most money first', 'week_report([{ room: 1, guest: "A", nights: 1, price: 100 }, { room: 2, guest: "B", nights: 1, price: 5000 }, { room: 3, guest: "C", nights: 9, price: 200 }], 2)', '["room 2: 1 night, 5000 rupees, 1 guest", "room 3: 9 nights, 1800 rupees, 1 guest"]'),
      T('equal money', 'week_report([{ room: 10, guest: "A", nights: 2, price: 100 }, { room: 9, guest: "B", nights: 1, price: 200 }], 5)', '["room 9: 1 night, 200 rupees, 1 guest", "room 10: 2 nights, 200 rupees, 1 guest"]'), T('the same guest twice', 'week_report([{ room: 1, guest: "A", nights: 1, price: 5 }, { room: 1, guest: "A", nights: 1, price: 7 }], 5)', '["room 1: 2 nights, 12 rupees, 1 guest"]'), T('nothing', 'week_report([], 3)', '[]')],
    ['`group_by { |s| s[:room] }` gives a hash: the room and the list of its stays.', '`sort_by { |x| [-money, room] }` sorts by two rules, the first one from big to small.', '`sum { |s| ... }` adds up what the block gives.'],
    'Group, calculate, sort, cut, print: with one line for each, the program reads like the task.'),
  C('c6-corridor', ['Enumerable', 'each', 'enumerator'], 'Your Own Collection', 'One method `each`, and your class can do everything that a list can: `map`, `sort`, `include?`, `first`, `reduce`...',
    'Write the class `Corridor`. `Corridor.new(first, last)` stands for the room numbers from `first` to `last`, without all numbers that contain the digit **4** (nobody wants them).\n\n- `each` gives one number after the other to the block and returns the corridor itself.\n- `each` without a block returns an `Enumerator`.\n- All methods of `Enumerable` work.\n- `last` can be `nil`: then the corridor never ends, and `first(5)` still works.',
    rb`
class Corridor
  # Your code here
end

p Corridor.new(1, 6).map { |n| n * 10 }
`, rb`
class Corridor
  include Enumerable

  def initialize(first, last)
    @rooms = first..last
  end

  def each
    return enum_for(:each) unless block_given?

    @rooms.each { |number| yield number unless number.digits.include?(4) }
    self
  end
end

p Corridor.new(1, 6).map { |n| n * 10 }
`,
    [T('without the 4', 'Corridor.new(1, 6).to_a', '[1, 2, 3, 5, 6]'), T('14 and 41', 'Corridor.new(12, 51).to_a', '[12, 13, 15, 16, 17, 18, 19, 20, 21, 22, 23, 25, 26, 27, 28, 29, 30, 31, 32, 33, 35, 36, 37, 38, 39, 50, 51]'), T('words of Enumerable', 'c = Corridor.new(1, 9); [c.include?(4), c.max, c.sum, c.select(&:even?), c.each_slice(3).to_a]', '[false, 9, 41, [2, 6, 8], [[1, 2, 3], [5, 6, 7], [8, 9]]]'),
      T('each returns the corridor', 'c = Corridor.new(1, 3); c.each { }.equal?(c)', 'true'), T('without a block', 'e = Corridor.new(3, 6).each; [e.class, e.next, e.next, e.next]', '[Enumerator, 3, 5, 6]'), T('without an end', 'Corridor.new(39, nil).first(5)', '[39, 50, 51, 52, 53]')],
    ['`include Enumerable`, and then only `each`.', '`enum_for(:each)` makes an Enumerator from a method that wants a block.', '`(1..nil).each` counts forever. That\'s fine, as long as you pass on one number after the other.'],
    '`first(5)` stops the walk with a `break` after five values. So an endless corridor is no problem, as long as `each` doesn\'t build a list first.'),
  S('c6-uniq', ['mutation', 'nil', 'array'], 'The List That Became nil', 'It works for weeks. Then a day comes on which nobody is on the list twice.',
    'The method should return the sorted names, each only once. Sometimes it stops with `undefined method \'sort\' for nil`. Which line is wrong?', rb`
def tidy(names)
  names = names.map { |name| name.strip }
  names = names.reject { |name| name.empty? }
  names = names.uniq!
  names.sort
end
`, 3,
    ['When does it go wrong? Try it with `["Mani", "Leela"]` and with `["Mani", "Mani"]`.', 'Many methods with `!` give back `nil` when there was nothing to change.'],
    '`uniq!` changes the list itself and returns `nil` if there was nothing to do. Write `names = names.uniq`, or `names.uniq!` alone, but never both. The same is true for `compact!`, `reject!`, `strip!` and `gsub!`.'),

  // ---------- 7 Files, Text, JSON and Dates ----------
  M('kc-c7-open', ['files', 'blocks', 'ensure'], 'The File That Stayed Open', 'On your computer nobody notices. On a server, after a week: "Too many open files".',
    '`parse` raises an exception in the third line of the file. What happens to the file?', rb`
file = File.open("guests.csv")
file.each_line { |line| parse(line) }
file.close
`,
    ['It stays open, because `close` is never reached', 'It is closed, because `each_line` always closes it', 'It is closed, because an exception closes all files', 'It is deleted'],
    ['An exception jumps out at once. Which lines are skipped?', 'How would `File.open("guests.csv") { |file| ... }` behave?'],
    'With a block, `File.open` closes the file in every case. For whole lines, `File.foreach("guests.csv") { |line| ... }` is even shorter.'),
  C('c7-import', ['files', 'validation', 'Integer'], 'The Guest List From Outside', 'The real world sends broken files. A good import says which line is broken and goes on with the rest.',
    'The file `guests.csv` has a head line and then lines like `Mani;2;900`: name, nights, price for a night in rupees.\n\nPrint:\n\n1. for each bad line `line 3: ` and the **first** reason: `3 parts expected`, `no name`, `bad nights: x`, `bad price: -5`\n2. at the end `2 guests, 5 nights, 4200 rupees`\n\nNights are a whole number from 1, the price a whole number from 0. Spaces around the parts are fine. Empty lines are skipped, but they count for the line number. The head line is line 1.\n\nIf the file doesn\'t exist, print `guests.csv not found`.',
    rb`
# Your code here
`, rb`
def problem_in(parts)
  return "3 parts expected" unless parts.size == 3

  name, nights, price = parts
  return "no name" if name.empty?
  return "bad nights: #{nights}" unless Integer(nights, 10, exception: false)&.positive?

  "bad price: #{price}" unless Integer(price, 10, exception: false)&.>=(0)
end

begin
  guests = nights = money = 0
  File.foreach("guests.csv", chomp: true).with_index(1) do |line, number|
    next if number == 1 || line.strip.empty?

    parts = line.split(";", -1).map(&:strip)
    if (reason = problem_in(parts))
      puts "line #{number}: #{reason}"
      next
    end
    guests += 1
    nights += parts[1].to_i
    money += parts[1].to_i * parts[2].to_i
  end
  puts "#{guests} guests, #{nights} nights, #{money} rupees"
rescue Errno::ENOENT
  puts "guests.csv not found"
end
`,
    [O('all good', '', '2 guests, 5 nights, 4200 rupees', { files: { 'guests.csv': 'name;nights;price\nMani;2;900\nLeela; 3 ;800\n' } }),
      O('every kind of mistake', '', 'line 3: 3 parts expected\nline 4: no name\nline 5: bad nights: two\nline 6: bad nights: 0\nline 7: bad price: -5\nline 8: bad price:\nline 9: 3 parts expected\n1 guests, 1 nights, 100 rupees', { files: { 'guests.csv': 'name;nights;price\nMani;1;100\nRavi;2\n ;2;5\nA;two;5\nB;0;5\nC;1;-5\nD;1;\nE;1;2;3\n' } }),
      O('empty lines count', '', 'line 5: bad nights: 1.5\n1 guests, 8 nights, 0 rupees', { files: { 'guests.csv': 'name;nights;price\n\nMani;08;0\n   \nA;1.5;5' } }), O('only the head line', '', '0 guests, 0 nights, 0 rupees', { files: { 'guests.csv': 'name;nights;price\n' } }), O('no file', '', 'guests.csv not found')],
    ['Write a method that gets the parts of one line and returns the reason as a text, or `nil`.', '`File.foreach("guests.csv", chomp: true).with_index(1) { |line, number| ... }` counts the lines from 1.', '`split(";")` throws away empty parts at the end. `split(";", -1)` keeps them.'],
    'The method that checks one line prints nothing and knows no file, so you can test it alone. `Errno::ENOENT` means "there is no such file".', { demoFiles: { 'guests.csv': 'name;nights;price\nMani;2;900\nLeela;x;800\n' } }),
  C('c7-mail', ['regex', 'string', 'scan'], 'The Booking Hidden in the Mail', 'Taking the important parts out of a free text is what Ruby was once made for.',
    'Write `read_booking(mail)`. The mails look different, but somewhere there is a date like `2027-01-15`, a number of nights like `3 nights` or `1 night`, and maybe a phone number.\n\nReturn a hash `{ date: "2027-01-15", nights: 3, phone: "9876543210" }`:\n\n- `date`: the first text of the form `dddd-dd-dd` that is not a part of a longer number\n- `nights`: as a number. Big and small letters don\'t matter: `3 NIGHTS`\n- `phone`: the first group of 10 digits. They can have single spaces or `-` between them, and `+91` in front, which you leave out. Only the digits. Without a phone number: `nil`\n\nIf the date or the nights are missing, return `nil`.',
    rb`
def read_booking(mail)
  # Your code here
end

p read_booking("Hello! We come on 2027-01-15 for 3 nights. Call 98765 43210. Mani")
`, rb`
def read_booking(mail)
  date = mail[/(?<!\d)\d{4}-\d{2}-\d{2}(?!\d)/]
  nights = mail[/(\d+)\s+nights?\b/i, 1]
  return nil unless date && nights

  phone = mail.sub(date, " / ")[/(?<!\d)(?:\+91[ -]?)?(\d(?:[ -]?\d){9})(?![ -]?\d)/, 1]
  { date: date, nights: nights.to_i, phone: phone&.delete("^0-9") }
end

p read_booking("Hello! We come on 2027-01-15 for 3 nights. Call 98765 43210. Mani")
`,
    [T('all there', 'read_booking("Hello! We come on 2027-01-15 for 3 nights. Call 98765 43210. Mani")', '{date: "2027-01-15", nights: 3, phone: "9876543210"}'), T('no phone', 'read_booking("1 night, 2027-02-01 please")', '{date: "2027-02-01", nights: 1, phone: nil}'), T('big letters, lines', 'read_booking("DATE:\n2027-03-04\n12 NIGHTS\n+91-98765-43210")', '{date: "2027-03-04", nights: 12, phone: "9876543210"}'),
      T('+91 without a space', 'read_booking("2027-03-04, 2 nights, +919876543210")[:phone]', '"9876543210"'), T('something is missing', '[read_booking("3 nights please"), read_booking("on 2027-01-15"), read_booking("")]', '[nil, nil, nil]'), T('a longer number is no date', 'read_booking("bill 12027-01-155, 2 nights")', 'nil'), T('a number right after the date', '[read_booking("2 nights 2027-01-15 98765 43210")[:phone], read_booking("2 nights, 2027-01-15 12 people")[:phone]]', '["9876543210", nil]'), T('the date is no phone number', 'read_booking("2027-01-15 3 nights, room 12")[:phone]', 'nil')],
    ['`text[/pattern/]` gives the first place that fits, or `nil`. `text[/(\\d+) nights?/i, 1]` gives only the part in the brackets.', '`(?<!\\d)` means "no digit in front", `(?!\\d)` "no digit behind".', 'A digit, then nine times "maybe a separator and a digit": `\\d(?:[ -]?\\d){9}`. Test the pattern on small texts first.', '`phone.delete("^0-9")` throws away everything that is no digit.'],
    'Build long patterns piece by piece and test every piece. If a pattern gets longer than a line, two small ones are better.', { difficulty: 'hard' }),
  C('c7-settings', ['json', 'validation', 'hash'], 'Settings With Defaults', 'Good settings files hold only what is different. The rest comes from the program.',
    'Write `load_settings(json)`. The defaults are:\n\n`{ name: "Mist View", beds: 10, breakfast: { from: "07:30", to: "10:00" } }`\n\n- What stands in the JSON wins, also **inside** of `breakfast`: `{"breakfast": {"to": "11:00"}}` changes only `to`.\n- Unknown names raise an `ArgumentError` with `unknown setting: colour` (the first one), also inside: `unknown setting: breakfast.colour`.\n- `beds` must be a whole number from 1: `beds must be 1 or more`.\n- Text that is no JSON, or no object at the top: `not a settings file`.\n\nAll keys of the result are symbols. The defaults themselves never change.',
    rb`
require "json"

DEFAULTS = { name: "Mist View", beds: 10, breakfast: { from: "07:30", to: "10:00" } }

def load_settings(json)
  # Your code here
end

p load_settings('{"beds": 12, "breakfast": {"to": "11:00"}}')
`, rb`
require "json"

DEFAULTS = { name: "Mist View", beds: 10, breakfast: { from: "07:30", to: "10:00" } }

def combine(defaults, given, path = "")
  raise ArgumentError, "not a settings file" unless given.is_a?(Hash)

  given.each_key { |key| raise ArgumentError, "unknown setting: #{path}#{key}" unless defaults.key?(key) }
  defaults.to_h do |key, value|
    next [key, value] unless given.key?(key)

    [key, value.is_a?(Hash) ? combine(value, given[key], "#{path}#{key}.") : given[key]]
  end
end

def load_settings(json)
  settings = combine(DEFAULTS, JSON.parse(json, symbolize_names: true))
  beds = settings[:beds]
  raise ArgumentError, "beds must be 1 or more" unless beds.is_a?(Integer) && beds >= 1

  settings
rescue JSON::ParserError
  raise ArgumentError, "not a settings file"
end

p load_settings('{"beds": 12, "breakfast": {"to": "11:00"}}')
`,
    [T('a part inside', 'load_settings(%q({"beds": 12, "breakfast": {"to": "11:00"}}))', '{name: "Mist View", beds: 12, breakfast: {from: "07:30", to: "11:00"}}'), T('nothing given', 'load_settings("{}") == DEFAULTS', 'true'), T('unknown names', '[%q({"colour": 1}), %q({"breakfast": {"colour": 1}}), %q({"beds": 0, "x": 1})].map { |j| load_settings(j) rescue $!.message }', '["unknown setting: colour", "unknown setting: breakfast.colour", "unknown setting: x"]'),
      T('bad beds', '[%q({"beds": 0}), %q({"beds": "12"}), %q({"beds": 2.5}), %q({"beds": null})].map { |j| load_settings(j) rescue "#{$!.class}: #{$!.message}" }.uniq', '["ArgumentError: beds must be 1 or more"]'), T('no settings', '["", "{oops", "[1]", "5"].map { |j| load_settings(j) rescue "#{$!.class}: #{$!.message}" }.uniq', '["ArgumentError: not a settings file"]'),
      T('the defaults stay', 'load_settings(%q({"name": "X", "breakfast": {"to": "11:00"}})); DEFAULTS', '{name: "Mist View", beds: 10, breakfast: {from: "07:30", to: "10:00"}}')],
    ['`JSON.parse(json, symbolize_names: true)` gives symbols as keys.', '`merge` replaces the whole inner hash. You need the same thing again for the inner one: a method that calls itself.', 'A broken text raises `JSON::ParserError`. Catch it and raise your own error.'],
    '`merge` works only on one level. The method `combine` calls itself for every hash inside, and `path` remembers where we are for the message.', { difficulty: 'hard' }),
  C('c7-nights', ['date', 'range', 'sum'], 'Weekend Nights Cost More', 'Dates have borders, too: the day you leave is not a night.',
    'Write `stay_price(arrive, leave, holidays = [])`. `arrive` and `leave` are `Date` objects, `holidays` a list of dates. It returns the price in rupees.\n\n- A night belongs to the date on which it **begins**. From the 1st to the 3rd there are two nights: the 1st and the 2nd.\n- Normal nights cost 1000. The nights of Friday and Saturday, and those before a holiday, cost 1400.\n- If a stay has 7 nights or more, the **cheapest** night is free.\n- `leave` must be after `arrive`, otherwise raise an `ArgumentError`.',
    rb`
require "date"

def stay_price(arrive, leave, holidays = [])
  # Your code here
end

p stay_price(Date.new(2027, 1, 4), Date.new(2027, 1, 6))
`, rb`
require "date"

def stay_price(arrive, leave, holidays = [])
  raise ArgumentError, "leave must be after arrive" unless leave > arrive

  prices = (arrive...leave).map do |night|
    night.friday? || night.saturday? || holidays.include?(night + 1) ? 1400 : 1000
  end
  prices.sum - (prices.size >= 7 ? prices.min : 0)
end

p stay_price(Date.new(2027, 1, 4), Date.new(2027, 1, 6))
`,
    [T('two normal nights', 'stay_price(Date.new(2027, 1, 4), Date.new(2027, 1, 6))', '2000'), T('Thursday to Monday', 'stay_price(Date.new(2027, 1, 7), Date.new(2027, 1, 11))', '4800'), T('before a holiday', '[stay_price(Date.new(2027, 1, 25), Date.new(2027, 1, 26), [Date.new(2027, 1, 26)]), stay_price(Date.new(2027, 1, 26), Date.new(2027, 1, 27), [Date.new(2027, 1, 26)])]', '[1400, 1000]'),
      T('a holiday on Saturday counts once', 'stay_price(Date.new(2027, 1, 8), Date.new(2027, 1, 9), [Date.new(2027, 1, 9)])', '1400'), T('six and seven nights', '[stay_price(Date.new(2027, 1, 4), Date.new(2027, 1, 10)), stay_price(Date.new(2027, 1, 4), Date.new(2027, 1, 11))]', '[6800, 6800]'), T('over the end of February', 'stay_price(Date.new(2028, 2, 28), Date.new(2028, 3, 1))', '2000'),
      T('wrong order', '[[4, 4], [5, 4]].map { |a, b| stay_price(Date.new(2027, 1, a), Date.new(2027, 1, b)) rescue $!.class }', '[ArgumentError, ArgumentError]')],
    ['`(arrive...leave)` with three dots leaves out the last day.', '`date.friday?`, `date.saturday?` and `date + 1` are all there.', 'First make a list with the price of every night. Then the sum and the discount are easy.'],
    'With a list of the prices, "the cheapest night is free" is just `prices.min`. Calculating with dates by hand (30 days, 28 or 29) is never needed.'),

  // ---------- 8 The Magic Behind Rails ----------
  M('kc-c8-order', ['modules', 'super', 'method-lookup'], 'Who Answers First?', 'When you know the order in which Ruby looks for a method, half of the magic of Rails is gone.',
    'What does this print?', rb`
module Loud
  def greet = super.upcase
end

module Polite
  def greet = "good morning"
end

class Host
  include Polite
  prepend Loud
  def greet = super + ", welcome"
end

puts Host.new.greet
`,
    ['`GOOD MORNING, WELCOME`', '`good morning, welcome`', '`GOOD MORNING`', '`GOOD MORNING, welcome`'],
    ['`prepend` puts a module **in front of** the class, `include` behind it.', 'So the order is `Loud`, `Host`, `Polite`. `super` always goes one further.'],
    '`Host.ancestors` shows the order: `[Loud, Host, Polite, ...]`. `Loud` gets the finished text of `Host` and makes it big.'),
  C('c8-checked', ['define_method', 'metaprogramming', 'classes'], 'Your Own attr_accessor', '`has_many`, `validates`, `attr_accessor`: these are no keywords. They are methods that write methods.',
    'Write a module `Checked`. After `extend Checked`, a class can say:\n\n```ruby\nclass Guest\n  extend Checked\n  checked :age, Integer\n  checked(:name, String) { |text| !text.strip.empty? }\nend\n```\n\n`checked` makes a reader and a writer (`age` and `age=`):\n\n- The writer accepts only values of this type. If there is a block, it must also answer yes.\n- Otherwise it raises a `TypeError` with `age: 5.5 is not allowed` (the name and the value as `inspect` shows it), and the old value stays.\n- Every object has its own values. Before the first writing, the reader gives `nil`.\n- `checked` returns the name of the reader as a symbol.',
    rb`
module Checked
  # Your code here
end

class Guest
  extend Checked
  checked :age, Integer
end

guest = Guest.new
guest.age = 30
p guest.age
`, rb`
module Checked
  def checked(name, type, &rule)
    define_method(name) { instance_variable_get("@#{name}") }
    define_method("#{name}=") do |value|
      unless value.is_a?(type) && (rule.nil? || rule.call(value))
        raise TypeError, "#{name}: #{value.inspect} is not allowed"
      end

      instance_variable_set("@#{name}", value)
    end
    name
  end
end

class Guest
  extend Checked
  checked :age, Integer
end

guest = Guest.new
guest.age = 30
p guest.age
`,
    [T('reading and writing', 'g = Guest.new; a = g.age; g.age = 30; [a, g.age]', '[nil, 30]'), T('a wrong type', 'g = Guest.new; g.age = 30; [(begin; g.age = "x"; rescue TypeError => e; e.message; end), g.age]', '["age: \\"x\\" is not allowed", 30]'),
      T('with a rule', 'class Host; extend Checked; checked(:name, String) { |t| !t.strip.empty? }; end; h = Host.new; h.name = "Anbu"; begin; h.name = " "; rescue TypeError => e; end; [h.name, e.message]', '["Anbu", "name: \\" \\" is not allowed"]'), T('two objects', 'a, b = Guest.new, Guest.new; a.age = 1; b.age = 2; [a.age, b.age]', '[1, 2]'),
      T('only where it was asked for', 'class Tree; end; [Tree.respond_to?(:checked), Object.new.respond_to?(:age)]', '[false, false]'), T('a wide type', 'class Room; extend Checked; checked :price, Numeric; end; r = Room.new; r.price = 5; r.price = 5.5; r.price', '5.5'), T('two at once', 'class Pet; extend Checked; checked :legs, Integer; checked :sound, String; end; p1 = Pet.new; p1.legs = 4; p1.sound = "meow"; [p1.legs, p1.sound]', '[4, "meow"]'), T('the answer', 'Class.new { extend Checked }.checked(:size, Integer)', ':size')],
    ['`define_method("#{name}=") { |value| ... }` makes a method whose name you only know now.', '`instance_variable_set("@#{name}", value)` and `instance_variable_get` do the storing.', 'A block parameter `&rule` holds the block, so that the new method can call it later.'],
    '`extend` puts the methods of a module on the class itself. That is why `checked` can stand in the body of the class, like `attr_accessor`.'),
  C('c8-menu', ['DSL', 'instance_eval', 'blocks'], 'A Menu in Its Own Language', 'Routes in Rails, tests in RSpec, `Gemfile`: Ruby programmers love small languages. Yours is next.',
    'With your code, this must work:\n\n```ruby\nmenu = Menu.write do\n  dish "Idli", 40\n  dish "Dosa", 60, hot: true\n  section "Drinks" do\n    dish "Tea", 15, hot: true\n  end\nend\n```\n\n- `menu.lines` gives `["Idli 40", "Dosa 60 *", "Drinks: Tea 15 *"]`. The star is for `hot: true`.\n- Sections can stand in sections: `Drinks: Cold: Lassi 50`.\n- `menu.total` is the sum of all prices, also in the sections.\n- A price that is not a number above 0 raises an `ArgumentError`.',
    rb`
class Menu
  # Your code here
end

menu = Menu.write do
  dish "Idli", 40
end
puts menu.lines
`, rb`
class Menu
  def self.write(&) = new.tap { |menu| menu.instance_eval(&) }

  attr_reader :lines, :total

  def initialize
    @lines = []
    @total = 0
    @path = []
  end

  def dish(name, price, hot: false)
    raise ArgumentError, "bad price: #{price.inspect}" unless price.is_a?(Numeric) && price.positive?

    @total += price
    @lines << [*@path, "#{name} #{price}#{" *" if hot}"].join(": ")
  end

  def section(name)
    @path.push(name)
    yield
  ensure
    @path.pop
  end
end

menu = Menu.write do
  dish "Idli", 40
end
puts menu.lines
`,
    [T('the example', 'm = Menu.write { dish "Idli", 40; dish "Dosa", 60, hot: true; section("Drinks") { dish "Tea", 15, hot: true } }; [m.lines, m.total]', '[["Idli 40", "Dosa 60 *", "Drinks: Tea 15 *"], 115]'), T('sections in sections', 'Menu.write { section("Drinks") { section("Cold") { dish "Lassi", 50 }; dish "Tea", 15 }; dish "Idli", 40 }.lines', '["Drinks: Cold: Lassi 50", "Drinks: Tea 15", "Idli 40"]'),
      T('a mistake in a section', 'Menu.write { begin; section("Drinks") { dish "Fog", 0 }; rescue ArgumentError; end; dish "Idli", 40 }.lines', '["Idli 40"]'), T('an empty menu', 'm = Menu.write { }; [m.class, m.lines, m.total]', '[Menu, [], 0]'), T('two menus', 'a = Menu.write { dish "A", 1 }; b = Menu.write { dish "B", 2 }; [a.lines, b.lines]', '[["A 1"], ["B 2"]]'), T('bad prices', '[0, -5, "40", nil].map { |x| Menu.write { dish "X", x } rescue $!.class }.uniq', '[ArgumentError]'), T('ruby inside', 'Menu.write { %w[a b].each_with_index { |n, i| dish n, i + 1 } }.lines', '["a 1", "b 2"]')],
    ['`dish "Idli", 40` is a normal method call without brackets. On which object must it land?', '`object.instance_eval(&block)` runs a block so that `self` is this object.', 'Remember the sections in which you are in a list: `push` at the start, `pop` at the end.'],
    '`instance_eval` changes who `self` is. Everything else is a normal class with normal methods.'),
  C('c8-spy', ['method_missing', 'respond_to_missing?', 'delegation'], 'The Stand-In That Takes Notes', 'Fakes in tests, lazy loading, remote objects: they all pretend to be something else.',
    'Write the class `Spy`. `Spy.new(object)` behaves like the object, but notes every call:\n\n- Every method that the object has works: with arguments, keywords and blocks.\n- `spy.calls` gives a list like `[[:push, [1]], [:size, []]]`: name and arguments (without keywords and blocks).\n- `respond_to?` answers like the object.\n- A method that the object doesn\'t have raises a `NoMethodError` and isn\'t noted.\n- `calls` itself isn\'t noted. Calls that raise an exception are noted.',
    rb`
class Spy
  # Your code here
end

spy = Spy.new([3, 1])
spy.push(2)
p spy.sort, spy.calls
`, rb`
class Spy < BasicObject
  def initialize(object)
    @object = object
    @calls = []
  end

  def calls = @calls

  def respond_to?(name, all = false)
    name.to_sym == :calls || @object.respond_to?(name, all)
  end

  def method_missing(name, *args, **options, &block)
    return super unless @object.respond_to?(name)

    @calls << [name, args]
    @object.public_send(name, *args, **options, &block)
  end

  def respond_to_missing?(name, all = false) = @object.respond_to?(name, all)
end

spy = Spy.new([3, 1])
spy.push(2)
p spy.sort, spy.calls
`,
    [T('calls with arguments', 's = Spy.new([3, 1]); r = [s.push(2), s.size, s.sort]; [r, s.calls]', '[[[3, 1, 2], 3, [1, 2, 3]], [[:push, [2]], [:size, []], [:sort, []]]]'), T('blocks', 's = Spy.new([1, 2]); [s.map { |x| x * 2 }, s.calls]', '[[2, 4], [[:map, []]]]'), T('keywords', 's = Spy.new(3.14159); [s.round(2), s.round(1, half: :up), s.calls]', '[3.14, 3.1, [[:round, [2]], [:round, [1]]]]'),
      T('an unknown method', 's = Spy.new([1]); e = (s.fly rescue $!); [e.class, s.calls]', '[NoMethodError, []]'), T('respond_to?', 's = Spy.new([1]); [s.respond_to?(:push), s.respond_to?(:fly), s.respond_to?(:calls)]', '[true, false, true]'), T('methods that every object has', 's = Spy.new([1]); [s.to_s, s.class, s.frozen?, s.calls.map(&:first)]', '["[1]", Array, false, [:to_s, :class, :frozen?]]'), T('an exception inside', 's = Spy.new([1]); e = (s.fetch(9) rescue $!); [e.class, s.calls]', '[IndexError, [[:fetch, [9]]]]')],
    ['Ruby calls `method_missing(name, *args, **options, &block)` when it finds no method.', '`@object.public_send(name, ...)` calls a method by its name.', 'If the object doesn\'t have it either, call `super`. Then the normal `NoMethodError` comes.', 'Next to every `method_missing` belongs a `respond_to_missing?`.'],
    'A class that derives from `BasicObject` has almost no methods of its own, so nearly everything arrives in `method_missing`. A normal class works here, too, but then calls like `inspect` or `dup` never arrive there.', { difficulty: 'hard' }),
  S('c8-typo', ['method_missing', 'debugging'], 'The Typo That Nobody Noticed', 'Magic without a border swallows every mistake. This is why experienced people use it rarely.',
    '`settings.name` works. But `settings.naem` gives `nil` in place of an error, and the page shows an empty title for weeks. Which line is wrong?', rb`
class Settings
  def initialize(values) = @values = values

  def method_missing(name, *args)
    @values[name]
  end

  def respond_to_missing?(name, all = false) = @values.key?(name)
end
`, 4,
    ['What does `@values[:naem]` give?', 'Which method would raise the normal error?'],
    'For an unknown name, a hash gives `nil`. The line must say `@values.fetch(name) { super }`. Then a typo raises the usual `NoMethodError` again.')
];
