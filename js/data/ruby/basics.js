/** Ruby track, chapters 1 to 4. */
import { rb, M, S, C, T, O } from './kit.js';

export const RUBY_BASICS = [
  // ---------- 1 First Steps ----------
  M('kc-c1-text', ['string', 'gets', 'types'], 'Three Times Five', 'Everything that comes from the keyboard, a file or a web form is text. Forgetting that is the most frequent beginner bug in Ruby.',
    'Somebody types `5` and presses Enter. What does this print?', rb`
beds = gets.chomp
puts beds * 3
`,
    ['`555`', '`15`', 'An error, because a text can\'t be multiplied', '`5 5 5`'],
    ['What does `gets` give, a number or a text?', 'For a text, `*` means: repeat.'],
    '`gets` always gives a text. `"5" * 3` repeats it. To calculate, make a number first: `Integer(gets)`.'),
  C('c1-sign', ['string', 'ljust', 'Integer'], 'The Door Sign', 'Taking a line apart, checking it and printing it in columns is what every small tool does.',
    'One line comes in: a room number and a name, for example `12, Leela`. There can be spaces around both parts.\n\nPrint one row: `Room ` and the number, filled up **on the left** with zeros to 3 places, then the name in **12 places**, filled up on the right with dots, then `|`:\n\n```\nRoom 012 Leela.......|\n```\n\nIf there are not exactly two parts, if the first one is not a whole number above 0, or if the name is empty, print `bad line: ` and the line without its line end.',
    rb`
line = gets.to_s.chomp

# Your code here
puts line
`, rb`
line = gets.to_s.chomp

number, name, *rest = line.split(",", -1).map(&:strip)
room = Integer(number.to_s, 10, exception: false)

if room.nil? || room < 1 || name.to_s.empty? || rest.any?
  puts "bad line: #{line}"
else
  puts "Room #{room.to_s.rjust(3, "0")} #{name.ljust(12, ".")}|"
end
`,
    [O('a guest', '12, Leela\n', 'Room 012 Leela.......|'), O('spaces', '  7 ,  Mani  \n', 'Room 007 Mani........|'), O('no number', 'attic, Mani\n', 'bad line: attic, Mani'), O('half a number', '1x, Mani\n', 'bad line: 1x, Mani'),
      O('no name', '5, \n', 'bad line: 5,'), O('one part', '5\n', 'bad line: 5'), O('three parts', '5, Mani, Ravi\n', 'bad line: 5, Mani, Ravi'), O('room 0', '0, Mani\n', 'bad line: 0, Mani'), O('a zero in front', '08, Mani\n', 'Room 008 Mani........|')],
    ['`line.split(",")` gives a list. How many parts are there?', '`"1x".to_i` is 1 and never complains. `Integer("1x", 10, exception: false)` gives `nil` for a bad text.', '`rjust(3, "0")` fills up on the left, `ljust(12, ".")` on the right.'],
    '`to_i` guesses, `Integer` checks. The `10` matters: without it, Ruby reads `08` as an octal number and refuses it.', { difficulty: 'easy', demoInput: '12, Leela\n' }),
  C('c1-split', ['integer', 'divmod', 'money'], 'Split the Bill', 'Three friends pay 100 rupees. 33.33 each is 99.99. In bookkeeping, a missing paisa is a whole evening of searching.',
    'Write `split_bill(paise, people)`. It returns a list with the share of each person in whole paise.\n\n- The shares together are **exactly** the bill.\n- Two shares never differ by more than 1.\n- The bigger shares come first.\n\n`split_bill(10_000, 3)` gives `[3334, 3333, 3333]`.',
    rb`
def split_bill(paise, people)
  # Your code here
end

p split_bill(10_000, 3)
`, rb`
def split_bill(paise, people)
  share, rest = paise.divmod(people)
  Array.new(people) { |i| i < rest ? share + 1 : share }
end

p split_bill(10_000, 3)
`,
    [T('three people', 'split_bill(10_000, 3)', '[3334, 3333, 3333]'), T('nothing left', 'split_bill(900, 3)', '[300, 300, 300]'), T('two paise left', 'split_bill(11, 3)', '[4, 4, 3]'), T('less than one each', 'split_bill(2, 4)', '[1, 1, 0, 0]'),
      T('the sum is always right', '(1..300).all? { |n| s = split_bill(n * 7, 9); s.sum == n * 7 && s.size == 9 && s.max - s.min <= 1 && s == s.sort.reverse }', 'true')],
    ['`10_000 / 3` is 3333. How much is left over then?', 'How many people must pay 1 more?', '`a.divmod(b)` gives both at once: the result and the rest.'],
    'Money is counted in the smallest unit, as whole numbers. Then nothing is lost by rounding, and the rest is a number that you can hand out.'),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-price', ['case', 'range', 'conditions'], 'The Price of a Night', 'Rules with borders are in every program. The mistakes are always at the borders.',
    'Write `night_price(age, nights)`. It returns the price for **one** night in rupees.\n\n| Age | Price |\n|---|---|\n| below 5 | 0 |\n| 5 to 15 | 400 |\n| 16 to 64 | 1000 |\n| 65 or more | 800 |\n\nWho stays **7 nights or more** pays 10 percent less. The result is a whole number.\n\nFor an age below 0 or nights below 1, raise an `ArgumentError`.',
    rb`
def night_price(age, nights)
  # Your code here
end

p night_price(30, 2)
`, rb`
def night_price(age, nights)
  raise ArgumentError, "age or nights are impossible" if age < 0 || nights < 1

  price =
    case age
    when 0...5 then 0
    when 5..15 then 400
    when 16..64 then 1000
    else 800
    end
  nights >= 7 ? price * 9 / 10 : price
end

p night_price(30, 2)
`,
    [T('babies and children', '[0, 4, 5, 15].map { |a| night_price(a, 1) }', '[0, 0, 400, 400]'), T('adults and older ones', '[16, 64, 65, 99].map { |a| night_price(a, 1) }', '[1000, 1000, 800, 800]'), T('six and seven nights', '[night_price(30, 6), night_price(30, 7), night_price(5, 7), night_price(70, 30)]', '[1000, 900, 360, 720]'),
      T('impossible values', '[[-1, 2], [5, 0], [-1, 7]].map { |a, n| night_price(a, n) rescue $!.class }', '[ArgumentError, ArgumentError, ArgumentError]')],
    ['`case age when 5..15 then ...` tests ranges. `0...5` leaves out the 5.', 'Check the impossible values before everything else.', '`price * 0.9` gives a number with a dot. `price * 9 / 10` stays whole.'],
    '`case` with ranges reads like the table. Checking bad values in the first line keeps the rest free of them.', { difficulty: 'easy' }),
  S('c2-delete', ['array', 'each', 'delete'], 'Two Guests Left, One Stayed', 'Nobody sees an error message here. The list is simply wrong, and only sometimes.',
    'All guests without a key should leave the list. For `["Mani", nil, nil, "Leela"]`, one `nil` stays. Which line is wrong?', rb`
def with_key(guests)
  guests = guests.dup
  guests.each_with_index do |guest, i|
    guests.delete_at(i) if guest.nil?
  end
  guests
end
`, 3,
    ['Go through the example on paper. What stands at position 1 after the first `delete_at(1)`?', 'After deleting, everything moves up by one, but the loop goes on to the next position.'],
    'After `delete_at(1)` the second `nil` moves to position 1, and the loop goes to position 2. Never delete from a list while you walk through it. Use `guests.reject(&:nil?)`, or here simply `guests.compact`.'),
  C('c2-rooms', ['hash', 'array', 'while'], 'Who Is in Which Room?', 'A hash whose values are lists is the tool for "all bookings of a customer" or "all files of a folder".',
    'The lines of the house book come in, one after the other:\n\n- `in 4 Mani`: Mani goes into room 4\n- `out 4 Mani`: Mani leaves room 4. If Mani isn\'t there, ignore the line\n\nAt the end, print the rooms with people in them, sorted by number, with the names in the order in which they came:\n\n```\n4: Mani, Leela\n11: Ravi\n```\n\nIf nobody is there, print `empty house`.',
    rb`
rooms = {}
while (line = gets)
  # Your code here
end
`, rb`
rooms = Hash.new { |hash, number| hash[number] = [] }
while (line = gets)
  what, number, name = line.chomp.split(" ", 3)
  if what == "in"
    rooms[number.to_i] << name
  elsif (at = rooms[number.to_i].index(name))
    rooms[number.to_i].delete_at(at)
  end
end

taken = rooms.reject { |_, names| names.empty? }.sort
puts "empty house" if taken.empty?
taken.each { |number, names| puts "#{number}: #{names.join(", ")}" }
`,
    [O('three guests', 'in 11 Ravi\nin 4 Mani\nin 4 Leela\n', '4: Mani, Leela\n11: Ravi'), O('leaving', 'in 4 Mani\nin 4 Leela\nout 4 Mani\n', '4: Leela'), O('leaving a wrong room', 'in 4 Mani\nout 5 Mani\nout 4 Ravi\n', '4: Mani'), O('all gone', 'in 4 Mani\nout 4 Mani\n', 'empty house'),
      O('two with the same name', 'in 4 Mani\nin 4 Mani\nout 4 Mani\n', '4: Mani'), O('a name with a space', 'in 2 Anbu Selvam\n', '2: Anbu Selvam'), O('nothing', '', 'empty house')],
    ['`line.split(" ", 3)` makes at most 3 parts, so a name may have spaces.', 'Sorting `"11"` and `"4"` as texts puts 11 first. Use numbers as keys.', '`names.delete("Mani")` throws out **every** Mani. `index` and `delete_at` take only one.'],
    '`Hash.new { |h, k| h[k] = [] }` makes a new list for every new room. `Hash.new([])` would share one list between all of them. You will meet that bug in Chapter 4.', { demoInput: 'in 11 Ravi\nin 4 Mani\nin 4 Leela\nout 11 Ravi\n' }),
  C('c2-sun', ['array', 'each', 'max'], 'The Longest Sunshine', 'Remembering "the run until now" and "the best until now" in one walk is an idea that you will need again and again.',
    'Write `longest_sun(days)`. `days` is a list of texts like `"sun"`, `"rain"`, `"fog"`. Return `[first, length]` of the longest run of `"sun"` in a row. `first` is the position where it starts.\n\nIf two runs are equally long, take the earlier one. Without any sun, return `nil`.',
    rb`
def longest_sun(days)
  # Your code here
end

p longest_sun(%w[rain sun sun fog sun])
`, rb`
def longest_sun(days)
  best = nil
  length = 0
  days.each_with_index do |day, i|
    length = day == "sun" ? length + 1 : 0
    best = [i - length + 1, length] if length > (best ? best[1] : 0)
  end
  best
end

p longest_sun(%w[rain sun sun fog sun])
`,
    [T('in the middle', 'longest_sun(%w[rain sun sun fog sun])', '[1, 2]'), T('at the end', 'longest_sun(%w[sun rain sun sun sun])', '[2, 3]'), T('equally long', 'longest_sun(%w[sun sun rain sun sun])', '[0, 2]'), T('only sun', 'longest_sun(%w[sun sun])', '[0, 2]'), T('no sun', '[longest_sun(%w[rain fog]), longest_sun([])]', '[nil, nil]')],
    ['Go through the days once. How long is the run that ends **today**?', 'When it isn\'t sunny, the run is 0 again.', 'A run of length `n` that ends at position `i` starts at `i - n + 1`.'],
    'One number for "the run that ends here", one for "the best until now". Comparing on every day, and not only at the end of a run, also catches a run at the end of the list.'),

  // ---------- 3 Methods, nil and Exceptions ----------
  M('kc-c3-truth', ['nil', 'false', 'conditions'], 'What Counts as No?', 'Who comes from Python or JavaScript gets this wrong once. Better here than at work.',
    'What does this print?', rb`
answers = [0, "", [], nil, false, "no"]
puts answers.count { |a| a }
`,
    ['`4`', '`1`', '`3`', '`6`'],
    ['In Ruby, only two values count as no.', 'What about 0, the empty text and the empty list?'],
    'Only `nil` and `false` count as no. `0`, `""` and `[]` count as yes. So write `if list.any?` or `if text.empty?`, and not `if list`.'),
  C('c3-label', ['nil', 'safe navigation', 'string'], 'The Name on the Key', '`undefined method for nil` is the most frequent error message in the life of a Ruby programmer.',
    'Write `key_label(guest)`. `guest` is a hash like `{ name: "Mani", room: { number: 7 } }`, or `nil`.\n\nReturn a text like `7 MANI`:\n\n- The name without spaces at both ends, in big letters. If it is missing, `nil` or only spaces: `GUEST`.\n- The number, or `?` if the room or its number is missing.\n- For `nil`: `? GUEST`.\n\nThe hash must stay unchanged.',
    rb`
def key_label(guest)
  # Your code here
end

puts key_label({ name: "Mani", room: { number: 7 } })
`, rb`
def key_label(guest)
  name = guest&.dig(:name).to_s.strip.upcase
  name = "GUEST" if name.empty?
  "#{guest&.dig(:room, :number) || "?"} #{name}"
end

puts key_label({ name: "Mani", room: { number: 7 } })
`,
    [T('everything there', 'key_label({ name: " Mani ", room: { number: 7 } })', '"7 MANI"'), T('no name', '[key_label({ room: { number: 7 } }), key_label({ name: nil, room: { number: 7 } }), key_label({ name: "  ", room: { number: 7 } })]', '["7 GUEST", "7 GUEST", "7 GUEST"]'),
      T('no room', '[key_label({ name: "Mani" }), key_label({ name: "Mani", room: nil }), key_label({ name: "Mani", room: {} })]', '["? MANI", "? MANI", "? MANI"]'), T('nobody', '[key_label(nil), key_label({})]', '["? GUEST", "? GUEST"]'),
      T('the hash stays', 'g = { name: " Mani ", room: { number: 7 } }; key_label(g); g', '{name: " Mani ", room: {number: 7}}')],
    ['`guest&.dig(:room, :number)` goes inside step by step and gives `nil` as soon as something is missing.', '`nil.to_s` is an empty text. That saves an `if`.', '`strip!` and `upcase!` change the text of the caller. The versions without `!` give a new one.'],
    '`&.` and `dig` stop at the first `nil`, and `||` puts something in its place.'),
  C('c3-time', ['Integer', 'exceptions', 'nil'], 'A Time or Nothing', 'The breakfast at `08:30` breaks many programs that work the whole morning until 07:59.',
    'Write `minutes(text)`. It turns a time like `"9:05"` into minutes since midnight, here `545`.\n\n- 1 or 2 digits, a colon, exactly 2 digits. Spaces at both ends are fine.\n- 0:00 to 23:59.\n- For everything else, also `nil`, return `nil`. Never raise an exception.',
    rb`
def minutes(text)
  # Your code here
end

p minutes("9:05"), minutes("25:00")
`, rb`
def minutes(text)
  match = /\A(\d{1,2}):(\d{2})\z/.match(text.to_s.strip)
  return nil unless match

  hour, minute = match.captures.map { |part| Integer(part, 10) }
  hour * 60 + minute if hour < 24 && minute < 60
end

p minutes("9:05"), minutes("25:00")
`,
    [T('good times', '["9:05", "09:05", "0:00", "23:59", " 7:30 "].map { |t| minutes(t) }', '[545, 545, 0, 1439, 450]'), T('eight and nine', '["08:09", "8:08", "09:59"].map { |t| minutes(t) }', '[489, 488, 599]'), T('too late', '["24:00", "12:60", "99:99"].map { |t| minutes(t) }', '[nil, nil, nil]'),
      T('no times', '["", "9", "9:5", "9:055", "a:10", "-1:10", "1 0:10", "9:05\nx", nil].map { |t| minutes(t) }', '[nil, nil, nil, nil, nil, nil, nil, nil, nil]')],
    ['Two ways lead to the goal: a pattern (`/\\A...\\z/`), or `split(":")` and checking each part.', '`Integer("08")` raises an error, because a 0 in front means octal. `Integer("08", 10)` or `to_i` don\'t.', 'In a pattern, `^` and `$` mean the ends of a **line**. For the ends of the text write `\\A` and `\\z`.'],
    'Check the form first, then the size. `\\A` and `\\z` make sure that nothing else hides before or behind the time.'),
  C('c3-full', ['exceptions', 'classes', 'raise'], 'Full House', 'An exception must leave everything as it was. Otherwise you have a problem and a wrong number.',
    'Write a class `FullHouse` for an exception. It derives from `StandardError`, has a method `free`, and its message is `only 2 beds left`, `only 1 bed left` or `no beds left`.\n\nThen write the class `House`:\n\n- `House.new(beds)` and `free`: the number of free beds\n- `check_in(people)`: takes that many beds and returns the new `free`\n- If there are too few beds, it raises `FullHouse` and nothing changes.\n- For `people` below 1, raise an `ArgumentError`.',
    rb`
class House
  # Your code here
end

house = House.new(3)
p house.check_in(2)
`, rb`
class FullHouse < StandardError
  attr_reader :free

  def initialize(free)
    @free = free
    super(free.zero? ? "no beds left" : "only #{free} bed#{"s" if free > 1} left")
  end
end

class House
  attr_reader :free

  def initialize(beds)
    @free = beds
  end

  def check_in(people)
    raise ArgumentError, "at least one person" if people < 1
    raise FullHouse.new(free) if people > free

    @free -= people
  end
end

house = House.new(3)
p house.check_in(2)
`,
    [T('it fits', 'h = House.new(5); [h.check_in(2), h.check_in(3), h.free]', '[3, 0, 0]'), T('too many', 'h = House.new(2); e = (h.check_in(3) rescue $!); [e.class, e.message, e.free, h.free]', '[FullHouse, "only 2 beds left", 2, 2]'), T('one bed and none', '[1, 0].map { |n| (House.new(n).check_in(9) rescue $!).message }', '["only 1 bed left", "no beds left"]'),
      T('after a mistake it goes on', 'h = House.new(2); (h.check_in(3) rescue nil); h.check_in(2)', '0'), T('nobody', 'h = House.new(2); [0, -1].map { |n| h.check_in(n) rescue $!.class } << h.free', '[ArgumentError, ArgumentError, 2]'), T('a normal rescue catches it', 'FullHouse.ancestors.include?(StandardError)', 'true')],
    ['`super("text")` in `initialize` sets the message.', 'First all checks, then the change.', '`raise FullHouse.new(free)` hands over the number.'],
    'Own exceptions carry data, so the caller doesn\'t have to read the text. They derive from `StandardError`, because a plain `rescue` catches only these.'),

  // ---------- 4 Objects, Modules, Duck Typing ----------
  C('c4-minibar', ['classes', 'encapsulation', 'attr_reader'], 'The Minibar', 'An object that hands out its inner list has lost control over it.',
    'Write the class `Minibar`:\n\n- `Minibar.new(prices)` with a hash like `{ "water" => 20, "nuts" => 60 }`\n- `take(thing)`: writes it on the bill and returns its price. If there is no such thing, raise a `KeyError`.\n- `total`: the sum\n- `taken`: a list of all taken things, in order\n\nNobody can change the bill from outside: not through `taken`, and not by changing the hash of prices afterwards.',
    rb`
class Minibar
  # Your code here
end

bar = Minibar.new({ "water" => 20, "nuts" => 60 })
bar.take("water")
p bar.total
`, rb`
class Minibar
  attr_reader :total

  def initialize(prices)
    @prices = prices.dup
    @taken = []
    @total = 0
  end

  def take(thing)
    price = @prices.fetch(thing)
    @taken << thing
    @total += price
    price
  end

  def taken = @taken.dup
end

bar = Minibar.new({ "water" => 20, "nuts" => 60 })
bar.take("water")
p bar.total
`,
    [T('three things', 'b = Minibar.new({ "water" => 20, "nuts" => 60 }); [b.take("water"), b.take("nuts"), b.take("water"), b.total, b.taken]', '[20, 60, 20, 100, ["water", "nuts", "water"]]'), T('nothing taken', 'b = Minibar.new({ "water" => 20 }); [b.total, b.taken]', '[0, []]'),
      T('unknown thing', 'b = Minibar.new({ "water" => 20 }); [(b.take("gold") rescue $!.class), b.total, b.taken]', '[KeyError, 0, []]'), T('the list from outside', 'b = Minibar.new({ "water" => 20 }); b.take("water"); b.taken.clear; b.taken << "nuts"; b.taken', '["water"]'),
      T('the prices from outside', 'h = { "water" => 20 }; b = Minibar.new(h); h["water"] = 0; b.take("water")', '20'), T('nobody can write the sum', 'Minibar.new({}).respond_to?(:total=)', 'false')],
    ['`hash.fetch(key)` raises a `KeyError` by itself.', 'What happens when someone writes `bar.taken.clear`? `dup` gives away a copy.', 'The same is true for the hash that comes in.'],
    '`attr_reader` protects only the variable, not the object in it. A list that goes out or comes in needs a `dup`.'),
  M('kc-c4-same', ['references', 'mutation', 'string'], 'Two Names, One Text', 'Half of all "but I never changed that!" bugs look like this.',
    'What does this print?', rb`
first = +"Room 7"
second = first
second << " (sea view)"
third = first
third += "!"
puts first
`,
    ['`Room 7 (sea view)`', '`Room 7`', '`Room 7 (sea view)!`', '`Room 7!`'],
    ['`=` copies no text. It gives the same text a second name.', '`<<` changes the text itself. `+=` makes a new one and puts it into the variable.'],
    '`second << ...` changes the text that `first` also points to. `third += "!"` means `third = third + "!"`: a new text, and `first` never hears of it. (The `+` in front of the text makes sure that it isn\'t frozen.)'),
  C('c4-stay', ['Comparable', 'Data', 'operators'], 'Stays That Know Their Order', 'With one method, your own objects can be sorted, compared and searched for the biggest.',
    'Write `Stay` with `first` and `last`: the day numbers of the first and the last night, for example `Stay.new(first: 3, last: 5)`.\n\n- `nights`: how many nights, here `3`\n- `overlaps?(other)`: do they share at least one night?\n- Stays can be compared with `<`, `==`, `sort` and `max`: the earlier `first` comes first. If they are equal, the shorter stay.\n- If `last` lies before `first`, `new` raises an `ArgumentError`.\n- Nobody can change a stay.',
    rb`
Stay = Struct.new(:first, :last, keyword_init: true) do
  # Your code here
end

p Stay.new(first: 3, last: 5)
`, rb`
Stay = Data.define(:first, :last) do
  include Comparable

  def initialize(first:, last:)
    raise ArgumentError, "the last night lies before the first" if last < first

    super
  end

  def nights = last - first + 1
  def overlaps?(other) = first <= other.last && other.first <= last
  def <=>(other) = [first, last] <=> [other.first, other.last]
end

p Stay.new(first: 3, last: 5)
`,
    [T('nights', '[Stay.new(first: 3, last: 5).nights, Stay.new(first: 3, last: 3).nights]', '[3, 1]'), T('sharing a night', 's = Stay.new(first: 3, last: 5); [[1, 2], [1, 3], [4, 4], [5, 9], [6, 9], [1, 9]].map { |a, b| s.overlaps?(Stay.new(first: a, last: b)) }', '[false, true, true, true, false, true]'),
      T('sorting', '[[3, 5], [1, 9], [3, 4]].map { |a, b| Stay.new(first: a, last: b) }.sort.map { |s| [s.first, s.last] }', '[[1, 9], [3, 4], [3, 5]]'), T('comparing', 'a = Stay.new(first: 1, last: 2); b = Stay.new(first: 1, last: 3); [a < b, a == Stay.new(first: 1, last: 2), [a, b].max.last, a.between?(a, b)]', '[true, true, 3, true]'),
      T('impossible', 'Stay.new(first: 5, last: 4) rescue $!.class', 'ArgumentError'), T('nobody can change it', 'Stay.new(first: 1, last: 2).respond_to?(:last=)', 'false')],
    ['`include Comparable` gives you `<`, `>`, `==`, `between?` and `clamp`. You only write `<=>`.', 'Lists can be compared: `[3, 4] <=> [3, 5]` is `-1`.', 'Two stays do **not** overlap when one ends before the other begins. Turn that around.', '`Data.define(:first, :last)` makes a class whose objects can\'t change.'],
    '`<=>` answers -1, 0 or 1, and `Comparable` builds everything else from it. `Data` fits for values like dates, places or prices.'),
  C('c4-news', ['duck typing', 'exceptions', 'respond_to?'], 'Everything That Can Speak', 'In Ruby, nobody asks for the type. What matters is whether an object can do the job.',
    'Write `announce(channels, text)`. Every channel gets the text:\n\n- An object with a method `say` gets `say(text)`.\n- An object with a method `call` (a lambda, for example) gets `call(text)`.\n- An object that has both gets only `say`.\n- Everything else can\'t speak.\n\nReturn a list of texts for all that didn\'t work: `Integer: can\'t speak` or `Radio: no power` (class and message of the exception). One broken channel must not stop the others.',
    rb`
def announce(channels, text)
  # Your code here
end

p announce([->(t) { puts t }, 42], "Dinner is ready")
`, rb`
def announce(channels, text)
  channels.filter_map do |channel|
    if channel.respond_to?(:say) then channel.say(text)
    elsif channel.respond_to?(:call) then channel.call(text)
    else next "#{channel.class}: can't speak"
    end
    nil
  rescue StandardError => e
    "#{channel.class}: #{e.message}"
  end
end

p announce([->(t) { puts t }, 42], "Dinner is ready")
`,
    [T('two that work', 'got = []; bell = Object.new; bell.define_singleton_method(:say) { |t| got << "bell #{t}" }; r = announce([bell, ->(t) { got << t; "ok" }], "tea"); [r, got]', '[[], ["bell tea", "tea"]]'), T('one that can\'t speak', 'got = []; r = announce([42, nil, ->(t) { got << t }], "tea"); [r, got]', '[["Integer: can\'t speak", "NilClass: can\'t speak"], ["tea"]]'),
      T('a broken one in the middle', 'class Radio; def say(_) = raise("no power"); end; got = []; r = announce([Radio.new, ->(t) { got << t }], "tea"); [r, got]', '[["Radio: no power"], ["tea"]]'), T('both methods', 'class Both; attr_reader :got; def initialize = @got = []; def say(t) = @got << "say"; def call(t) = @got << "call"; end; b = Both.new; announce([b], "x"); b.got', '["say"]'), T('nobody', 'announce([], "x")', '[]')],
    ['`object.respond_to?(:say)` asks: do you have this method?', 'The `rescue` must stand inside of the loop. A `do ... end` block may have its own `rescue`.', 'What a channel returns is not a mistake. Only collect the mistakes.'],
    'This is duck typing: what can say something is a channel. `filter_map` keeps everything that isn\'t `nil`.'),
  S('c4-shelf', ['hash', 'default', 'references'], 'Every Shelf Is the Same Shelf', 'This bug has cost every Ruby programmer an hour. After today, you lose no time on it.',
    'The keys should be sorted by floor. Then `keys[1]` and `keys[2]` show the same list, and `keys.size` is 0. Which line is wrong?', rb`
keys = Hash.new([])
[[1, "101"], [1, "102"], [2, "201"]].each do |floor, key|
  keys[floor] << key
end
p keys[1], keys[2], keys.size
`, 0,
    ['How many lists are made in this program? Count the `[]` that are really executed.', '`Hash.new(x)` hands out the same `x` for every missing key and stores nothing.'],
    '`Hash.new([])` has a single list for all floors, and never stores it under a key. With a block, each key gets a list of its own: `Hash.new { |hash, floor| hash[floor] = [] }`. The same trap: `Array.new(3, [])`.')
];
