# Ruby: From the First Line to Your Own Web App

Ruby is the language of Rails, the web framework behind GitHub, Shopify and many young companies. It was made to be pleasant to read and to write. Everything on this page runs with the **real** Ruby 3.4, inside of your browser. The first start downloads about 9 MB, after that it is quick.

## Chapter 1 — First Steps

> [!story]
> High up in Kodaikanal, where the fog comes in through the window if you let it, stands the guest house Mist View. Anbu runs it alone, with ten beds, one stove and a thick notebook. When somebody arrives, Anbu says only what is needed: "Two people, three nights, room seven." No form, no stamp, and still everything is said. Ruby is like that. You write what you mean, and leave out the rest.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Ruby Is Good At | 1.1 |
| Your First Program | 1.2 |
| Everything Is an Object | 1.3 |
| Read, Check, Print | 1.4 |
| Numbers and Money | 1.5 |

### Lab 1.1 — What Ruby Is Good At

| | Python | Ruby |
|---|---|---|
| Blocks end with | less indentation | the word `end` |
| Typical use | data, AI, scripts | web apps with Rails, tools, scripts |
| Known for | one clear way to do it | reads almost like a sentence |
| Speed | fine for most things | about the same |

On your own computer: Mac and Linux get Ruby with a version manager such as [mise](https://mise.jdx.dev) or `rbenv`, Windows with the [RubyInstaller](https://rubyinstaller.org). Then open a **new** terminal:

```bash
ruby --version      # 3.4 or newer
ruby hello.rb       # runs a file
irb                 # try single lines, the answer comes at once
gem install rubocop # a gem is a ready-made package. This one checks your style
```

`irb` is the best friend of every Ruby person. Whenever you ask yourself "what does this give?", ask `irb` and not your memory.

### Lab 1.2 — Your First Program

```ruby
# Text after # is only for people
puts "Vanakkam!"
puts "Beds: " + (4 + 6).to_s
print "no line ", "end here", "\n"
p "three", 3, nil
```

No `main`, no semicolon, and the brackets around `puts "..."` may be left out.

| Command | Prints | Take it for |
|---|---|---|
| `puts x` | the value as text, and a line end | what users see |
| `print x` | the same without a line end | parts of a line |
| `p x` | the value as Ruby sees it, with quotes | **finding bugs** |

The difference between `puts` and `p` is bigger than it looks:

```ruby
puts "3"
puts 3
p "3"
p 3
puts nil
p nil
p "tea \n"
```

With `puts`, a text `"3"` and a number `3` look the same, and `nil` is an empty line. `p` tells the truth. So when something is wrong, use `p`.

Now a mistake:

```ruby
# fails on purpose
guests = 3
puts "Guests: " + guests
```

> [!mistake]
> **Reading only that there is an error.** The message says the file, the line, and what went wrong: `no implicit conversion of Integer into String`. In plain words: here stands a number, but a text is needed. Ruby never guesses. Write `guests.to_s`, or better `"Guests: #{guests}"`.

### Lab 1.3 — Everything Is an Object

```ruby
house = "Mist View"
beds = 10
price = 899.5
open = true
MAX_NIGHTS = 30 # begins with a big letter: a constant

beds += 2
puts "#{house}: #{beds} beds, #{price} rupees, open: #{open}, #{beds * 2} pillows"
```

`#{ }` puts a value into a text. It works only between `"` and `"`. Between `'` and `'` nothing is replaced.

You don't write a type, but every value has one. And every value is an **object**: you can ask it for something with a dot.

```ruby
p 7.class, "tea".class, 2.5.class, nil.class, :tea.class
p 7.even?, "tea".upcase, -4.abs, "fog".length
p 5.methods.size > 100
p 3.respond_to?(:upcase), "3".respond_to?(:upcase)
```

Look at the names, they tell you something:

| Name | Means |
|---|---|
| `even?` | asks a question, answers `true` or `false` |
| `upcase` | gives a **new** text, the old one stays |
| `upcase!` | changes the object itself. Be careful |
| `:tea` | a **symbol**: a name for the program, not a text for people |

Variables point to objects. That matters as soon as something is changed:

```ruby
a = "fog"
b = a
b << " and rain" # changes the object
puts a
b += "!"         # makes a new object
puts a, b
```

> [!tip]
> A file that begins with the line `# frozen_string_literal: true` makes all texts in it unchangeable. Many projects do this. Then `<<` on such a text is an error, and nobody changes your text behind your back.

### Lab 1.4 — Read, Check, Print

`gets` gives the next line, with the line end at its end. `chomp` cuts it off. If there is no line, `gets` gives `nil`.

```ruby
# input:   Mist ; 4 
line = gets.chomp
name, beds = line.split(";").map(&:strip)
p line, name, beds
puts "#{name} has #{beds.to_i * 2} pillows"
```

`split` makes a list out of a text, `strip` cuts the spaces at both ends. `map(&:strip)` means: do `strip` with each one. More about that soon.

Two ways lead from a text to a number, and they are very different:

```ruby
p "12".to_i, "12 beds".to_i, "beds".to_i, "".to_i
p Integer("12")
p Integer("beds", exception: false)
p Integer("012"), Integer("012", 10)
```

`to_i` takes what it can get and never complains. A typo becomes a 0. `Integer(...)` accepts only a real number and raises an error otherwise. With `exception: false`, it gives `nil`. The `10` says: normal decimal numbers. Without it, a 0 in front means counting in eights, and `"08"` is an error.

> [!mistake]
> **`to_i` for the input of people.** "Two" becomes 0 guests, "1O" (with the letter O) becomes 1. Nobody notices until the bill is wrong. For input, take `Integer(text, 10, exception: false)` and look for `nil`.

To print things in columns, fill up the texts:

```ruby
puts "[" + "Fern".ljust(10) + "][" + "900".rjust(7) + "]"
puts "7".rjust(3, "0") + " " + "tea".center(9, "*")
puts format("%-10s|%7.2f|%03d", "Fern", 899.5, 7)
```

| Sign in `format` | Meaning |
|---|---|
| `%s` | a text, `%-10s` filled up to 10 places |
| `%d` | a whole number, `%03d` with zeros in front |
| `%.2f` | a number with 2 digits after the dot |
| `%%` | the percent sign itself |

**→ Challenge: Three Times Five**

**→ Challenge: The Door Sign**

### Lab 1.5 — Numbers and Money

```ruby
p 7 / 2, 7 % 2, 7.divmod(2)
p 7 / 2.0, 7.fdiv(2)
p -7 / 2, -7 % 2
p 2**100
p 1_000_000 * 5000
```

A whole number divided by a whole number stays whole, always rounded **down**. Whole numbers can have any size, there is no upper end.

And now the famous surprise:

```ruby
p 0.1 + 0.2
p 0.1 + 0.2 == 0.3
p (0.1 + 0.2 - 0.3).abs < 0.000001
p 0.1r + 0.2r == 0.3r
```

Numbers with a dot count in halves, quarters, eighths. They can't store 0.1 exactly, just as you can't write a third as a decimal number. So **never use them for money**. Count in the smallest unit, in paise, with whole numbers. The last line uses exact fractions (`Rational`), which are good for calculations in between.

```ruby
paise = 89_950
puts "%d.%02d rupees" % paise.divmod(100)
p 2.5.round, 3.5.round, 2.4.ceil, 2.6.floor, 1234.567.round(1), 1234.round(-2)
```

> [!try]
> 1. What is `10.divmod(3)`? And `-10.divmod(3)`? First guess.
> 2. What does `"5" * 3` give, and what does `[5] * 3` give?
> 3. How many digits has `2**1000`? Turn it into a text and ask for its length.

**→ Challenge: Split the Bill**

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> On long weekends, everybody comes at the same time. Children pay less, long stays pay less, and somebody is always already gone although the notebook says otherwise. Anbu draws three columns: who, where, how long. "I don't remember anything," says Anbu, "I only know where I wrote it down."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if, unless and case | 2.1 |
| Methods | 2.2 |
| Repeating | 2.3 |
| Lists | 2.4 |
| Hashes | 2.5 |

### Lab 2.1 — if, unless and case

```ruby
beds = 2
if beds == 0
  puts "full"
elsif beds < 3
  puts "nearly full"
else
  puts "come in"
end

puts "hurry up" if beds < 3
puts "no hurry" unless beds < 3
sign = beds.zero? ? "FULL" : "FREE"
puts sign
puts "yes" if beds > 0 && !beds.nil?
```

`if` can stand behind a short line. `unless` means "if not". Use it only for simple conditions, never with `else`.

`if` also gives a value, like nearly everything in Ruby. For many cases take `case`:

```ruby
[3, 12, 40, 70].each do |age|
  price =
    case age
    when 0...5 then 0
    when 5..15 then 400
    else 1000
    end
  puts "#{age}: #{price}"
end
```

`5..15` is a **range** with both ends. `0...5` with **three** dots leaves out the last one. `when` can also take a type (`when String`), several values (`when "sat", "sun"`) or a pattern (`when /fog/`).

> [!mistake]
> **Two dots or three?** `0..5` and `0...5` differ by one guest who pays the wrong price. For each border, test the last value before it and the first after it.

### Lab 2.2 — Methods

```ruby
def price(nights, room: "Fern", breakfast: false)
  sum = nights * 900
  sum += nights * 80 if breakfast
  "#{room}: #{sum}"
end

puts price(2)
puts price(2, breakfast: true)
puts price(1, breakfast: true, room: "Mist")
```

- The **last value** is the answer. `return` is only needed to leave early.
- `room:` and `breakfast:` are named values. The call then reads like a sentence, and the order doesn't matter.
- A short method fits into one line: `def double(x) = x * 2`.

A method sees only its own variables. That is a protection:

```ruby
# fails on purpose
house = "Mist View"

def greeting
  "Welcome to #{house}"
end

puts greeting
```

What a method needs, you give to it. What is impossible, it refuses:

```ruby
def pillows(guests)
  raise ArgumentError, "guests must be 1 or more" if guests < 1

  guests * 2
end

puts pillows(3)
begin
  pillows(0)
rescue ArgumentError => e
  puts "Sorry: #{e.message}"
end
```

`raise` ends the method with an error. `rescue` catches it. The whole story is in Chapter 3.

**→ Challenge: The Price of a Night**

### Lab 2.3 — Repeating

```ruby
3.times { |i| print i, " " }
1.upto(3) { |n| print n, " " }
10.step(1, -4) { |n| print n, " " }
puts

%w[Fern Mist Attic].each_with_index do |room, i|
  puts "#{i + 1}. #{room}"
end

waiting = 23
buses = 0
while waiting > 0
  waiting -= 9
  buses += 1
end
puts "#{buses} buses"
```

The part between `do` and `end`, or between `{` and `}`, is a **block**: a piece of code that you give to a method. Between `| |` stand the names for what the method hands to you. In Ruby you rarely write `while`, you ask the list to do the work.

`next` goes on with the next round, `break` ends the loop, and it can even bring a value with it:

```ruby
# input: 12
# input: tea
# input: 30
# input: end
# input: 99
sum = 0
while (line = gets)
  word = line.chomp
  break if word == "end"

  number = Integer(word, 10, exception: false)
  next unless number

  sum += number
end
puts sum
```

`while (line = gets)` reads until there is nothing more. The extra brackets say: yes, I really mean `=` and not `==`.

### Lab 2.4 — Lists

```ruby
rooms = ["Fern", "Mist"]
rooms << "Attic"
rooms.unshift("Cellar")
p rooms, rooms.size, rooms[0], rooms[-1], rooms[1, 2], rooms[9]
p rooms.include?("Mist"), rooms.index("Mist"), rooms.first(2)
rooms.delete("Cellar")
last = rooms.pop
p rooms, last
```

`rooms[9]` is not an error but `nil`. That is comfortable and dangerous.

The real power is in the methods that take a block:

```ruby
nights = [3, 1, 7, 2, 7]
p nights.map { |n| n * 900 }
p nights.select { |n| n > 2 }, nights.reject { |n| n > 2 }
p nights.sum, nights.max, nights.sort, nights.sort.reverse, nights.uniq
p nights.find { |n| n > 2 }, nights.count(7), nights.any? { |n| n > 6 }, nights.all?(Integer)
p nights.each_slice(2).to_a, nights.tally
```

| You want | Take |
|---|---|
| each one changed | `map` |
| only some of them | `select`, `reject` |
| the first that fits | `find` |
| one value from all | `sum`, `max`, `reduce` |
| only do something with each | `each` |

> [!mistake]
> **`map` in place of `each`, or the other way round.** `each` gives back the old list, whatever your block does. If you want the new values, you need `map`.

And one trap that everybody falls into once:

```ruby
bad = Array.new(3, [])
bad[0] << "Mani"
p bad
good = Array.new(3) { [] }
good[0] << "Mani"
p good
```

The first line makes **one** list and shows it three times. With a block, a new one is made each time.

**→ Challenge: Two Guests Left, One Stayed**

### Lab 2.5 — Hashes

A hash finds a value by its key, at once, no matter how many there are.

```ruby
prices = { "tea" => 15, "dosa" => 60 }
prices["idli"] = 40
p prices["dosa"], prices["pizza"], prices.key?("tea"), prices.size

room = { name: "Fern", beds: 2 }
p room, room[:name], room["name"]
room.each { |key, value| puts "#{key} = #{value}" }
```

`{ name: "Fern" }` is short for `{ :name => "Fern" }`. The key is a symbol. So `room["name"]` finds nothing: a text is not a symbol.

What if the key isn't there?

```ruby
prices = { "tea" => 15 }
p prices["pizza"]
p prices.fetch("pizza", 0)
begin
  prices.fetch("pizza")
rescue KeyError => e
  puts e.message
end
```

Take `fetch` whenever a missing key is a mistake. Then the error comes where it happens, and not three methods later as a `nil`.

Counting and collecting:

```ruby
stays = [["Fern", "Mani"], ["Mist", "Leela"], ["Fern", "Ravi"]]

count = Hash.new(0)
stays.each { |room, _| count[room] += 1 }
p count

guests = Hash.new { |hash, key| hash[key] = [] }
stays.each { |room, guest| guests[room] << guest }
p guests

p count.sort_by { |room, n| [-n, room] }, count.max_by { |_, n| n }, count.sum { |_, n| n }
p guests.transform_values(&:size), count.select { |_, n| n > 1 }, count.to_a
```

`Hash.new(0)` gives 0 for unknown keys. For lists, take the form with a block, for the same reason as above. A `[-n, room]` sorts by the number, the biggest first, and then by the name.

> [!try]
> 1. Count the letters in `"mississippi"` with `chars` and `tally`.
> 2. What does `Hash.new([])` do in the example with the guests? Try it, then print the hash **and** `guests["Attic"]`.

**→ Challenge: Who Is in Which Room?**

**→ Challenge: The Longest Sunshine**

## Chapter 3 — When Nothing Is There

> [!story]
> A key hangs at the board without a name on it. A postcard comes without a date. Somebody rings the bell, and nobody is there. Anbu isn't surprised by any of this. "Things are missing all the time," says Anbu. "It is only bad when I act as if they were there."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| nil and What Counts as No | 3.1 |
| Asking Carefully | 3.2 |
| Errors: raise and rescue | 3.3 |
| Your Own Errors | 3.4 |

### Lab 3.1 — nil and What Counts as No

`nil` means: nothing there. And only two things count as **no**: `nil` and `false`. Everything else is a yes.

```ruby
[nil, false, 0, "", [], "false"].each do |value|
  puts "#{value.inspect.ljust(8)} #{value ? "yes" : "no"}"
end
```

In Python or JavaScript, 0 and the empty text count as no. In Ruby they are a yes! So say what you mean: `text.empty?`, `number.zero?`, `value.nil?`.

`||` and `&&` give one of their values:

```ruby
name = nil
p name || "Guest"
p false || nil, nil && 5, 3 && 5

name ||= "Mani"   # only when there is nothing yet
name ||= "Leela"
p name

breakfast = false
breakfast ||= true # a trap: false counts as "nothing yet"
p breakfast
```

> [!mistake]
> **`||=` for values that may be `false`.** An intended `false` is overwritten. Ask with `nil?` or with `key?` there.

**→ Challenge: What Counts as No?**

### Lab 3.2 — Asking Carefully

This is the most common error in every Ruby program:

```ruby
# fails on purpose
guest = { name: "Mani", room: nil }
puts guest[:room][:number]
```

Read it slowly: `undefined method '[]' for nil`. It means: in front of the `[` stood a `nil`. The question is never "what is `[]`?" but "why is there **nothing**?"

Three tools for things that may be missing:

```ruby
guest = { name: " Mani ", room: { number: 7 } }
nobody = nil

p guest.dig(:room, :number), guest.dig(:car, :number)
p nobody&.fetch(:name), guest&.fetch(:name)
p nobody.to_s, nobody.to_a, nobody.to_i
```

| Tool | Does |
|---|---|
| `x&.name` | calls `name` only when `x` is not `nil`, else `nil` |
| `dig(:a, :b)` | goes in step by step, stops at the first `nil` |
| `x.to_s` | makes an empty text out of `nil` |

But don't put `&.` everywhere. It only hands the `nil` on, and at some point somebody stumbles over it far away from the cause. Better decide **once**, at the door, what a missing value means:

```ruby
def greeting(guest)
  return "Welcome, whoever you are" if guest.nil?

  "Welcome, #{guest[:name]}"
end

puts greeting(nil), greeting({ name: "Leela" })
```

**→ Challenge: The Name on the Key**

**→ Challenge: A Time or Nothing**

### Lab 3.3 — Errors: raise and rescue

```ruby
def check_in(text)
  beds = Integer(text, 10)
  raise ArgumentError, "at least one bed" if beds < 1

  puts "#{beds} beds"
rescue ArgumentError => e
  puts "Sorry, #{e.message}"
else
  puts "all went well"
ensure
  puts "the door is closed again"
end

check_in("2")
check_in("two")
check_in("0")
```

| Word | Runs |
|---|---|
| `rescue` | when this kind of error came |
| `else` | when no error came |
| `ensure` | always, whatever happened |

A method has its own hidden `begin`, so `rescue` can stand directly in it.

Catch only the errors that you expect, and only where you can do something about them:

```ruby
def total(prices) = prices.sum { |p| p.fetch(:rupes) } # look closely

begin
  puts total([{ rupees: 5 }])
rescue StandardError
  puts "no prices today" # the typo stays hidden!
end

begin
  puts total([{ rupees: 5 }])
rescue KeyError => e
  puts e.message, e.class.ancestors.take(4).inspect
end
```

> [!mistake]
> **`rescue` without a name, and then nothing.** A plain `rescue => e` catches all `StandardError`s, also your own typos (`NoMethodError`, `NameError`). At least print `e.full_message`. And never write `rescue Exception`: it even catches Ctrl+C.

`retry` starts again from `begin`. Always count:

```ruby
tries = 0
begin
  tries += 1
  raise IOError, "the line is dead" if tries < 3

  puts "connected at try #{tries}"
rescue IOError
  retry if tries < 3
  puts "gave up"
end
```

### Lab 3.4 — Your Own Errors

```ruby
class NoRoom < StandardError
  attr_reader :wished

  def initialize(wished)
    @wished = wished
    super("no room with #{wished} beds")
  end
end

def find_room(beds)
  raise NoRoom.new(beds) if beds > 4

  "Mist"
end

begin
  find_room(6)
rescue NoRoom => e
  puts e.message
  puts "Try two rooms with #{(e.wished / 2.0).ceil} beds"
end
```

An own class has two advantages: the caller can catch exactly this error, and can ask it for more than its text. Let it inherit from `StandardError`.

When do you raise, and when do you return `nil`?

| Situation | Do |
|---|---|
| "Not found" is a normal answer | return `nil` |
| The caller made a mistake | `raise ArgumentError` |
| A rule of your house is broken | raise your own error |

> [!tip]
> First check everything, then change something. If a method raises an error after half of the changes, the object stays half finished.

> [!try]
> 1. Write a `rescue` that raises again: `raise` alone, without anything behind it, passes the error on.
> 2. Raise a `NoRoom` inside of a `rescue` for a `KeyError`. Then ask the new error for its `cause`.

**→ Challenge: Full House**

## Chapter 4 — Objects

> [!story]
> The minibar in room seven has a mind of its own. It knows what is in it, it knows what it costs, and nobody can write a smaller number on its list. "I like things that take care of themselves," says Anbu. "I only ask the minibar what I get, and it tells me."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Your First Class | 4.1 |
| What Is Shown Outside | 4.2 |
| Small Values: Struct and Data | 4.3 |
| Same and Equal | 4.4 |
| Inheriting, Mixing In, Just Asking | 4.5 |

### Lab 4.1 — Your First Class

```ruby
class Room
  def initialize(name, beds)
    @name = name
    @beds = beds
    @guests = []
  end

  def check_in(guest)
    raise "#{@name} is full" if @guests.size >= @beds

    @guests << guest
    self
  end

  def free = @beds - @guests.size

  def to_s = "#{@name} (#{free} free)"
end

fern = Room.new("Fern", 2)
fern.check_in("Mani")
puts fern, fern.free
fern.check_in("Leela")
puts "Now: #{fern}"
p Room.new("Mist", 4) # changes every time: the number is the address
```

- `Room.new(...)` makes an object and calls `initialize`.
- `@name` belongs to this one object. Every room has its own.
- `to_s` says how the object looks as a text. `puts` and `#{ }` use it. `p` uses `inspect`.

An `@` variable that was never set is `nil`, without any error. So a typo in it is hard to find:

```ruby
class Lamp
  def initialize = @brightness = 5
  def show = p(@brigthness)
end
Lamp.new.show
```

### Lab 4.2 — What Is Shown Outside

From outside, nobody can reach the `@` variables. You decide what is visible:

```ruby
class Wallet
  attr_reader :owner, :rupees # makes the methods owner and rupees
  attr_accessor :note         # makes note and note=

  def initialize(owner, rupees)
    @owner = owner
    @rupees = rupees
  end

  def pay(amount)
    check(amount)
    @rupees -= amount
  end

  private

  def check(amount)
    raise ArgumentError, "too much" if amount > @rupees
  end
end

wallet = Wallet.new("Mani", 500)
wallet.pay(120)
wallet.note = "for tea"
puts wallet.rupees, wallet.note
begin
  wallet.check(5)
rescue NoMethodError => e
  puts e.message
end
```

Give only what somebody needs. `attr_reader` before `attr_accessor`, and nothing before `attr_reader`. When every change goes through `pay`, no other line can make the wallet wrong.

But look at this hole:

```ruby
class Book
  attr_reader :guests

  def initialize = @guests = []
  def add(guest) = @guests << guest
end

book = Book.new
book.add("Mani")
book.guests << "a stranger" # never went through add
p book.guests
```

`attr_reader` hands out the list itself, and everybody can change it. Return a copy: `def guests = @guests.dup`. The same is true for lists that somebody gives to you in `initialize`.

> [!mistake]
> **`free = 3` inside of a method.** It makes a new local variable and doesn't call your method `free=`. Write `self.free = 3` or `@free = 3`.

**→ Challenge: The Minibar**

### Lab 4.3 — Small Values: Struct and Data

Often you want only a handful of values with names:

```ruby
Point = Data.define(:x, :y) do
  def +(other) = with(x: x + other.x, y: y + other.y)
end

a = Point.new(1, 2)
b = Point.new(x: 1, y: 2)
p a, a == b, a + b, a.with(y: 9)
begin
  a.instance_variable_set(:@x, 5)
rescue FrozenError => e
  puts e.class
end

Guest = Struct.new(:name, :nights)
g = Guest.new("Mani", 2)
g.nights += 1
p g, g.to_a
```

| | `Struct` | `Data` |
|---|---|---|
| Can be changed | yes | no |
| `==` compares the values | yes | yes |
| A forgotten value | is `nil` | is an error |

For values that travel through your program, take `Data`. What never changes can't surprise anybody.

### Lab 4.4 — Same and Equal

```ruby
a = "Mani"
b = "Mani"
p a == b       # the same content?
p a.equal?(b)  # the very same object?
p 1 == 1.0, 1.eql?(1.0)
p "b" <=> "a", 1 <=> 2, 3 <=> 3, 1 <=> "x"
```

`<=>` answers -1, 0 or 1, and `nil` when two things can't be compared. Everything that sorts uses it. If you write it for your own class, you get the rest as a present:

```ruby
class Room
  include Comparable
  attr_reader :beds

  def initialize(beds) = @beds = beds
  def <=>(other) = beds <=> other.beds
  def to_s = "room for #{beds}"
end

rooms = [Room.new(4), Room.new(1), Room.new(2)]
puts rooms.min, rooms.sort.join(", ")
p rooms[0] > rooms[1], rooms[2].between?(rooms[1], rooms[0]), Room.new(4) == rooms[0]
```

If your objects should work as the key of a hash or with `uniq`, they also need `eql?` and `hash`. `Data` and `Struct` bring all of this with them.

**→ Challenge: Two Names, One Text**

**→ Challenge: Stays That Know Their Order**

### Lab 4.5 — Inheriting, Mixing In, Just Asking

```ruby
class Room
  attr_reader :name

  def initialize(name) = @name = name
  def price = 900
  def sign = "#{name}: #{price}"
end

class Suite < Room
  def initialize(name, balcony)
    super(name)
    @balcony = balcony
  end

  def price = super + (@balcony ? 600 : 400)
end

puts Room.new("Fern").sign, Suite.new("Sky", true).sign
p Suite.ancestors.take(3), Suite.new("Sky", false).is_a?(Room)
```

`super` calls the same method of the class above. The method `sign` stands only in `Room`, but it uses the `price` of the suite.

A class has only one parent, but it can mix in many **modules**:

```ruby
module Cleanable
  def clean = @clean = true
  def clean? = @clean == true
end

class Car
  include Cleanable
end

class Pot
  include Cleanable
end

car = Car.new
car.clean
p car.clean?, Pot.new.clean?, Car.include?(Cleanable)
```

And very often you need neither of the two. Ruby doesn't ask what something **is**, only what it **can do**. If it walks like a duck and quacks like a duck, it may swim in the pond:

```ruby
class Screen
  def <<(text)
    puts "screen: #{text}"
    self
  end
end

def note(target) = target << "dinner at eight"

note(Screen.new)
list = []
note(list)
text = +""
note(text)
p list, text
```

`note` works with a screen, with a list and with a text, because all of them know `<<`. This makes testing easy, too: hand in a list in place of the real screen.

Last, a trap with two at-signs:

```ruby
class Shelf
  @@things = []
  def add(thing) = @@things << thing
end

Shelf.new.add("lamp")
p Shelf.new.add("book")
```

`@@things` belongs to the class and all its children. Every shelf is the same shelf. In nearly all cases, `@` is what you want.

> [!try]
> 1. Give `Suite` a method `to_s` and print a list of rooms with `puts`.
> 2. What happens when `Suite#initialize` doesn't call `super`? What does `sign` show then?

**→ Challenge: Everything That Can Speak**

**→ Challenge: Every Shelf Is the Same Shelf**

## Chapter 5 — Thinking in Algorithms

> [!story]
> Every Friday, Anbu drives the small van down to the market. Not everything fits, the shops close at different times, and the shortest road is under water again. Ravi from the bakery just drives off and hopes. Anbu sits down with a pencil for five minutes first, and is back two hours earlier. "I'm not faster," says Anbu. "I only drive fewer ways."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How Slow Is Slow? | 5.1 |
| Remember What You Have Seen | 5.2 |
| Stack and Queue | 5.3 |
| Halve It | 5.4 |
| Finding the Way | 5.5 |
| Greedy or Every Choice | 5.6 |

### Lab 5.1 — How Slow Is Slow?

A program that is fine with 100 guests can stand still with 100,000. What counts is how the work **grows**:

| Name | 1,000 things | 100,000 things | Typical |
|---|---|---|---|
| O(1) | 1 step | 1 step | `hash[key]`, `list[5]`, `list.pop` |
| O(log n) | 10 | 17 | halving |
| O(n) | 1,000 | 100,000 | one loop, `include?` in a list |
| O(n log n) | 10,000 | 1,700,000 | `sort` |
| O(n²) | 1,000,000 | 10,000,000,000 | a loop in a loop |

The loop in the loop often hides. `include?`, `index`, `delete`, `uniq` and `+` on lists are loops, too:

```ruby
require "set"

guests = (1..3000).to_a
steps = 0
guests.each { |g| steps += guests.index(g) + 1 } # what include? does inside
puts "list: #{steps} comparisons"

known = guests.to_set
puts "set: #{guests.count { |g| known.include?(g) }} questions"
```

A `Set` is a hash with only keys. It answers `include?` at once.

Measure, don't guess:

```ruby
# changes every time
def seconds
  start = Process.clock_gettime(Process::CLOCK_MONOTONIC)
  yield
  (Process.clock_gettime(Process::CLOCK_MONOTONIC) - start).round(3)
end

list = (1..4000).to_a
set = list.to_set
puts "list #{seconds { list.each { |x| list.include?(x) } }}"
puts "set  #{seconds { list.each { |x| set.include?(x) } }}"
```

**→ Challenge: Fine With 100, Hopeless With 100,000**

### Lab 5.2 — Remember What You Have Seen

The most useful trick of all: go through the list **once** and write down what you have seen in a hash. For each new value ask: did what I need come by already?

```ruby
def first_twice(names)
  seen = {}
  names.each_with_index do |name, i|
    return "#{name}: #{seen[name]} and #{i}" if seen.key?(name)

    seen[name] = i
  end
  nil
end

p first_twice(%w[Mani Leela Ravi Leela Mani])
p first_twice(%w[Mani Leela])
```

First ask, then write down. The other way round, everybody would find themselves.

**→ Challenge: Two Vouchers, One Dinner**

### Lab 5.3 — Stack and Queue

A list can be both:

| | In | Out | Like |
|---|---|---|---|
| Stack | `push` | `pop` | plates: the last one comes first |
| Queue | `push` | `shift` | people at the counter: the first one comes first |

A stack helps whenever something must be closed again in the opposite order:

```ruby
PAIRS = { ")" => "(", "]" => "[", "}" => "{" }

def closed?(text)
  open = []
  text.each_char do |c|
    if PAIRS.value?(c) then open.push(c)
    elsif PAIRS.key?(c) then return false unless open.pop == PAIRS[c]
    end
  end
  open.empty?
end

p closed?("a[1] + (b{2})"), closed?("(]"), closed?("(("), closed?(")")
```

Think it through with `"(]"`: push `(`. Then comes `]`, on top lies `(`, that doesn't fit: `false`.

A stack is also a waiting room for things that **have no answer yet**. A new value comes and answers all those on top that waited for it. You need this in the next task.

**→ Challenge: How Long Until It Gets Warmer?**

### Lab 5.4 — Halve It

In a sorted list you never need to look at everything. Look at the middle and throw one half away. A million things need 20 looks.

```ruby
rooms = [101, 103, 108, 112, 120, 131]
p rooms.bsearch { |r| r >= 110 }
p rooms.bsearch_index { |r| r >= 110 }
p rooms.bsearch { |r| r >= 500 }
p (1..1_000_000).bsearch { |n| n * n >= 2_000_000 }
```

`bsearch` finds the **first** value for which the block says yes. This works only if all the noes come first and then all the yeses.

If you write it yourself, hold on to one sentence that is always true: "the answer lies in `low..high`". Every step must make this part smaller, otherwise the loop never ends. That's why it says `low = middle + 1`, but `high = middle`.

**→ Challenge: The First Free Night**

### Lab 5.5 — Finding the Way

What is the shortest way? Go in rings: first all places with 1 step, then all with 2 steps. A queue does exactly that. This is called **breadth-first search**.

```ruby
PATHS = {
  "house" => %w[garden gate], "garden" => %w[house pond], "gate" => %w[house market],
  "pond" => %w[garden market], "market" => %w[gate pond station], "station" => %w[market]
}

def way(from, to)
  came_from = { from => nil }
  queue = [from]
  until queue.empty?
    here = queue.shift
    break if here == to

    PATHS[here].each do |place|
      next if came_from.key?(place)

      came_from[place] = here
      queue << place
    end
  end
  return unless came_from.key?(to)

  path = [to]
  path.unshift(came_from[path.first]) while came_from[path.first]
  path
end

p way("house", "station"), way("pond", "gate")
```

Three rules: note a place **when you put it into the queue**, not when you take it out. Never put it in twice. And the first time you reach the goal, it is the shortest way.

> [!mistake]
> **`pop` in place of `shift`.** Then you go down one path to its end first. You still find a way, but not the shortest.

> [!mistake]
> **Negative positions.** `plan[-1]` is no error in Ruby, it is the **last** row. On a map, check for `y < 0` yourself.

**→ Challenge: The Shortest Way to the Kitchen**

### Lab 5.6 — Greedy or Every Choice

**Greedy** means: always take what looks best now, and never look back. Sometimes this is right, sometimes not:

```ruby
def greedy(amount, coins)
  coins.sort.reverse.flat_map do |coin|
    count, amount = amount.divmod(coin)
    [coin] * count
  end
end

p greedy(60, [50, 20, 10, 5])
p greedy(60, [50, 30, 5]) # 30 + 30 would be only two coins
```

If greedy is wrong, look at every choice, but calculate each part only **once** and remember it. That is **dynamic programming**:

```ruby
def fewest_coins(amount, coins)
  best = [0] # best[n]: fewest coins for n rupees
  1.upto(amount) do |n|
    best[n] = coins.filter_map { |c| best[n - c] + 1 if c <= n && best[n - c] }.min
  end
  best[amount]
end

p fewest_coins(60, [50, 30, 5]), fewest_coins(3, [2, 5])
```

Before you write any code, say in one sentence what `best[n]` means. If you can't, you are not ready yet.

With a method that calls itself, a hash can do the remembering:

```ruby
ways = Hash.new { |hash, n| hash[n] = n < 2 ? 1 : hash[n - 1] + hash[n - 2] }
p ways[80] # so many ways to climb 80 steps, one or two at a time
```

> [!try]
> 1. Change `fewest_coins` so that it returns the coins themselves and not only their number.
> 2. When is "always take the shortest tour first" wrong? Draw three tours on paper that show it.

**→ Challenge: One Guide, Many Tours**

**→ Challenge: Pack the Van**

## Chapter 6 — Blocks

> [!story]
> "Go through all the rooms, and in each one do what I tell you," says Anbu to Selvi, who helps in the summer. On Monday the task is "change the towels", on Tuesday "look for spiders". The way through the house is always the same. Only the task changes, and Selvi carries it on a small slip of paper. In Ruby, that slip of paper is a block.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Handing Over a Block | 6.1 |
| Lambda, Proc and return | 6.2 |
| Before and After | 6.3 |
| Long Chains | 6.4 |
| Your Own Enumerable | 6.5 |
| Lazy, and the Bang | 6.6 |

### Lab 6.1 — Handing Over a Block

```ruby
def each_room
  %w[Fern Mist Attic].each { |room| yield room, room.length }
end

each_room { |room, length| puts "#{room} #{length}" }
each_room { |room| puts room }

def ask
  return "nobody helps" unless block_given?

  answer = yield 3
  "the block said #{answer}"
end

puts ask
puts ask { |n| n * 2 }
```

`yield` calls the block and gives back its last value. If you want to keep the block or hand it on, give it a name with `&`:

```ruby
class Bell
  def initialize = @tasks = []
  def on_ring(&task) = @tasks << task
  def ring = @tasks.each(&:call)
end

count = 0
bell = Bell.new
bell.on_ring { count += 1 }
bell.on_ring { puts "coming!" }
bell.ring
bell.ring
p count
```

The block knows `count`, although it runs somewhere else and later. A block takes the variables around it with it. This is called a **closure**.

And `&:upcase`? The `&` makes a block out of something. `map(&:upcase)` is short for `map { |x| x.upcase }`. With a method: `map(&method(:puts))`. For one value there is also the short name `it`: `map { it * 2 }`.

### Lab 6.2 — Lambda, Proc and return

```ruby
double = ->(x) { x * 2 }
p double.call(4), double.(4), double[4], double.lambda?
add = ->(a, b) { a + b }
p add.curry[1][2], (double >> double).call(5)
begin
  add.call(1)
rescue ArgumentError => e
  puts e.message
end
loose = proc { |a, b| [a, b] }
p loose.call(1), loose.call(1, 2, 3), loose.call([7, 8])
```

| | Lambda `->(x) { }` | Block and `proc { }` |
|---|---|---|
| Wrong number of values | an error | takes what is there |
| `return` | leaves the lambda | leaves the **method around it** |
| `next` | gives a value back | gives a value back |

The second line of the table causes surprises:

```ruby
def first_big(numbers)
  numbers.each { |n| return n if n > 10 } # leaves first_big
  "none"
end

def with_lambda(numbers)
  check = ->(n) { return n if n > 10 } # leaves only the lambda
  numbers.each { |n| check.call(n) }
  "none"
end

p first_big([3, 12, 40]), with_lambda([3, 12, 40])
```

**→ Challenge: Where Does return Go?**

### Lab 6.3 — Before and After

Everything that must be tidied up afterwards belongs into a method with a block. Then nobody can forget it:

```ruby
def quietly(log)
  log << "music off"
  yield
ensure
  log << "music on"
end

log = []
p quietly(log) { 42 }
begin
  quietly(log) { raise "somebody shouted" }
rescue RuntimeError => e
  log << e.message
end
p log
```

The value of the method is the value of `yield`, because `ensure` doesn't change it. (Unless you write `return` in `ensure`. Never do that, it also swallows errors.)

You know this pattern already: `File.open(...) { }` closes the file, `db.transaction { }` ends the transaction.

**→ Challenge: Open, Use, Always Close**

### Lab 6.4 — Long Chains

Lists, hashes and ranges share more than 50 methods. With them, a report reads from top to bottom like a recipe:

```ruby
orders = [
  { dish: "dosa", table: 1, price: 60 }, { dish: "tea", table: 2, price: 15 },
  { dish: "tea", table: 1, price: 15 }, { dish: "idli", table: 2, price: 40 }
]

report = orders
  .group_by { |o| o[:table] }
  .map { |table, list| [table, list.sum { |o| o[:price] }] }
  .sort_by { |table, sum| [-sum, table] }
  .map { |table, sum| "table #{table}: #{sum}" }
puts report
```

More tools that you will need:

```ruby
nums = [4, 8, 1, 9, 2]
p nums.partition(&:even?), nums.min_by { |n| (n - 5).abs }, nums.minmax
p nums.each_cons(2).map { |a, b| b - a }, nums.zip(%w[a b c d e]).first(2)
p nums.reduce { |a, b| a * b }, nums.each_with_object({}) { |n, h| h[n] = n.odd? }
p nums.filter_map { |n| n * 10 if n > 3 }, nums.slice_when { |a, b| b < a }.to_a
p nums.take_while { |n| n > 3 }, nums.sort_by { |n| -n }, nums.sum.fdiv(nums.size)
```

> [!tip]
> A chain that you can't follow? Put `.tap { |x| p x }` between two steps. It prints what comes through and hands it on unchanged.

**→ Challenge: The Report of the Week**

### Lab 6.5 — Your Own Enumerable

Write one method `each`, mix in `Enumerable`, and you get all the others:

```ruby
class Countdown
  include Enumerable

  def initialize(from) = @from = from

  def each
    return enum_for(:each) unless block_given?

    @from.downto(1) { |n| yield n }
    self
  end
end

c = Countdown.new(5)
p c.map { |n| n * n }, c.include?(3), c.sort, c.first(2), c.reduce(:+), c.each_slice(2).to_a
walker = c.each
p walker.next, walker.next
```

`enum_for(:each)` makes an **enumerator** when no block was given. With it you can go step by step with `next`, or write `each.with_index`. The `self` at the end allows chains.

**→ Challenge: Your Own Collection**

### Lab 6.6 — Lazy, and the Bang

`lazy` takes one value after the other through the whole chain, and stops as soon as there are enough. So it can even work with endless lists:

```ruby
looked = 0
squares = (1..).lazy.map { |n| looked += 1; n * n }.select(&:even?).first(3)
p squares, looked

fib = Enumerator.new do |out|
  a, b = 0, 1
  loop { out << a; a, b = b, a + b }
end
p fib.lazy.select(&:odd?).first(5)
```

And now the methods with `!`. They change the list itself. That is not the trap. The trap is what they **return**:

```ruby
list = [3, 1, 2]
p list.sort!, list.uniq!, list.compact!, list
p "tea".upcase!, "TEA".upcase!
```

`uniq!`, `compact!`, `reject!`, `upcase!`, `strip!` return `nil` **when there was nothing to change**. So never build a chain on them, and never write `list = list.uniq!`.

> [!try]
> 1. Find the first five numbers above 1000 that can be divided by 7 and by 11, with `lazy`.
> 2. Write your own `my_map` for `Array`, only with `each` and `yield`.

**→ Challenge: The List That Became nil**

## Chapter 7 — The World Outside

> [!story]
> The travel agency in Madurai sends its guest list as a file, and each time something is different. Once a name is missing, once somebody wrote "two" in place of 2, once the whole file came twice. Anbu reads every line with a ruler under it. "Don't trust anything that comes from outside," says Anbu. "Not even when the sender is nice."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Files | 7.1 |
| CSV and Dirty Data | 7.2 |
| Regular Expressions | 7.3 |
| JSON and Pattern Matching | 7.4 |
| Dates | 7.5 |
| Gems, Bundler and Several Files | 7.6 |

### Lab 7.1 — Files

```ruby
File.write("guests.txt", "Mani\nLeela\n")
File.open("guests.txt", "a") { |f| f.puts "Ravi" }

p File.read("guests.txt")
p File.readlines("guests.txt", chomp: true)
File.foreach("guests.txt", chomp: true).with_index(1) { |line, i| puts "#{i}: #{line}" }
p File.exist?("guests.txt"), File.size("guests.txt"), Dir["*.txt"]
File.delete("guests.txt")
```

On this page, the files live only as long as the program runs.

| Way | When |
|---|---|
| `File.read` | small files. The whole text at once |
| `File.foreach` | big files. Line by line, needs little memory |
| `File.open(name, "w") { }` | writing. `"w"` empties the file first, `"a"` adds at the end |

Always with a block! It closes the file, also after an error. Without it, the last lines may never reach the disk.

```ruby
begin
  File.read("nothing.txt")
rescue Errno::ENOENT => e
  puts e.message
end
```

> [!mistake]
> **First `File.exist?`, then `File.read`.** Between the two, the file can disappear. Simply read, and catch `Errno::ENOENT`.

**→ Challenge: The File That Stayed Open**

### Lab 7.2 — CSV and Dirty Data

`split(",")` breaks as soon as a comma stands inside of a text. The library `csv` knows the rules:

```ruby
require "csv"

text = <<~CSV
  name,nights,note
  Mani,2,"window, please"
  Leela,x,
CSV

p text.lines[1].split(",")
CSV.parse(text, headers: true).each do |row|
  p [row["name"], Integer(row["nights"], exception: false), row["note"]]
end
puts ["Ravi", 3, "says \"hi\""].to_csv
```

`<<~CSV` starts a text over several lines. It ends at the word `CSV`, and the spaces in front are cut off.

Two things about `split` that you should know:

```ruby
p "a;b;;".split(";"), "a;b;;".split(";", -1)
p " a  b ".split, " a  b ".split(" "), "a--b".split("-")
```

Without the `-1`, empty parts at the end disappear, and your line suddenly has 2 parts in place of 4.

For data from outside, a good rule is: check each line, collect the mistakes **with the line number**, and go on. One bad line must not stop 500 good ones, and nobody must lose a line without knowing it.

**→ Challenge: The Guest List From Outside**

### Lab 7.3 — Regular Expressions

A regular expression describes how a text must look.

```ruby
mail = "Room 7, call 98765-43210 or 04542 12345"
p mail.match?(/room/i), mail[/\d+/], mail.scan(/\d+/)
p mail[/Room (\d+)/, 1]
p mail.sub(/\d/, "#"), mail.gsub(/\d/, "#")

if (m = mail.match(/(?<front>\d{5})-(?<back>\d{5})/))
  p m[:front], m[:back], m.pre_match
end
p "tea, coffee;water".split(/[,;]\s*/), "a1b22".gsub(/\d+/) { |d| (d.to_i * 2).to_s }
```

| Sign | Means |
|---|---|
| `\d` `\w` `\s` | a digit, a letter or digit or `_`, a space |
| `.` | any character but the line end |
| `+` `*` `?` | one or more, any number, one or none |
| `{2,4}` | two to four times |
| `[abc]` `[^abc]` | one of these, none of these |
| `(...)` | a group. You get it as `[..., 1]` |
| `\b` | the border of a word |
| `(?<!\d)` `(?!\d)` | no digit before, no digit behind |
| `\A` `\z` | the start and the end of the whole text |

The last line is a security question:

```ruby
evil = "42\n<script>"
p evil.match?(/^\d+$/), evil.match?(/\A\d+\z/)
```

In Ruby, `^` and `$` mean the start and the end of a **line**. One good line is enough, and the rest slips through. To check input, always take `\A` and `\z`.

**→ Challenge: The Booking Hidden in the Mail**

### Lab 7.4 — JSON and Pattern Matching

```ruby
require "json"

text = '{"name": "Mani", "rooms": [{"beds": 2}], "vip": false}'
data = JSON.parse(text)
p data["name"], data["rooms"][0]["beds"], data[:name]
p JSON.parse(text, symbolize_names: true)[:name]
puts JSON.generate({ name: "Leela", nights: nil }), JSON.pretty_generate([1, { a: 2 }])
begin
  JSON.parse("{oops")
rescue JSON::ParserError => e
  puts "not JSON: #{e.class}"
end
```

After `JSON.parse`, the keys are **texts**. `data[:name]` gives `nil`, quietly.

To check how nested data looks, Ruby has pattern matching with `case ... in`:

```ruby
def describe(event)
  case event
  in { type: "booking", guest: String => guest, nights: 1.. => nights } then "#{guest} stays #{nights}"
  in { type: "cancel", id: Integer => id } then "cancel #{id}"
  in { type: "note", tags: [first, *] } then "note about #{first}"
  in { type: String => type } then "strange #{type}"
  else "what is this?"
  end
end

puts describe({ type: "booking", guest: "Mani", nights: 3 })
puts describe({ type: "booking", guest: "Mani", nights: 0 })
puts describe({ type: "note", tags: %w[tea fog] })
puts describe([1])
```

In one step it checks the form, the types and the values, and gives names to the parts. If nothing fits and there is no `else`, you get a `NoMatchingPatternError`.

**→ Challenge: Settings With Defaults**

### Lab 7.5 — Dates

```ruby
require "date"

day = Date.new(2027, 1, 30)
p day.to_s, (day + 3).to_s, (day >> 1).to_s, day.saturday?, day.cwday, day.yday
puts day.strftime("%d.%m.%Y, %A")
leave = Date.parse("2027-02-02")
p (leave - day).to_i, (day...leave).map(&:day), (day...leave).cover?(leave)
p Date.valid_date?(2027, 2, 29), Date.iso8601("2027-02-02") == leave
begin
  Date.iso8601("2027-02-30")
rescue Date::Error => e
  puts e.message
end
```

`+ 1` is a day, `>> 1` a month. The difference of two dates is a fraction, so add `.to_i`. For nights, the range with **three** dots is right: on the day of leaving, nobody sleeps here any more.

> [!tip]
> `Date.parse` guesses very generously: `Date.parse("monkey")` finds the "mon" in it and gives you a Monday. For input take `Date.iso8601` or `Date.strptime(text, "%d.%m.%Y")`.

`Time` knows the time of day and the time zone. Store times in UTC (`Time.now.utc.iso8601`), and turn them into local time only when you show them.

**→ Challenge: Weekend Nights Cost More**

### Lab 7.6 — Gems, Bundler and Several Files

A real project has many files and uses the work of others. It looks like this:

```text
mist_view/
  Gemfile            which gems the project needs
  Gemfile.lock       the exact versions. Goes into Git, too
  lib/mist_view/room.rb
  test/room_test.rb
  bin/mist_view
```

```ruby local
# Gemfile
source "https://rubygems.org"

gem "sinatra", "~> 4.2"   # 4.2 or newer, but not 5
gem "sqlite3"

group :development do
  gem "minitest"
  gem "rubocop"
end
```

```bash
bundle init              # makes a Gemfile
bundle install           # gets the gems and writes Gemfile.lock
bundle exec ruby app.rb  # runs with exactly these versions
```

`require "json"` loads a library, `require_relative "room"` a file next to your own. Each is loaded only once. A module keeps your names apart from those of others:

```ruby
module MistView
  VERSION = "1.0"

  class Room
    def to_s = "a room of Mist View #{VERSION}"
  end
end

puts MistView::Room.new, MistView::VERSION
puts "only when started directly" if __FILE__ == $0
```

> [!try]
> 1. Read a text with `Date.strptime("24.12.2026", "%d.%m.%Y")` and calculate the days until New Year.
> 2. Write a regular expression that accepts `7`, `12B` and `103`, but not `B12` and not `7 `.

## Chapter 8 — Ruby Behind the Curtain

> [!story]
> On the last day of the season, Anbu shows Selvi the doors that no guest ever sees: the passage behind the kitchen, the hatch under the stairs, the bell wires in the wall. "All guests think the house does this by itself," says Anbu. "Now you know how. And you also know why these doors are locked most of the time."

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Who Answers? | 8.1 |
| Making Methods | 8.2 |
| Your Own Small Language | 8.3 |
| Catching the Unknown | 8.4 |
| At the Same Time | 8.5 |

### Lab 8.1 — Who Answers?

When you call `room.price`, Ruby searches a list from left to right and takes the first method that it finds. You can look at this list:

```ruby
module Loud
  def sign = super + "!"
end

module Polite
  def sign = "please: #{super}"
end

class Room
  def sign = "Fern"
end

class Suite < Room
  include Polite
  prepend Loud
  def sign = "suite #{super}"
end

p Suite.ancestors.first(4)
puts Suite.new.sign
p Suite.instance_method(:sign).owner, Suite.new.method(:sign).super_method.owner
```

`include` puts a module **behind** the class, `prepend` in **front** of it. `super` goes one place further to the right. And `method(:sign).owner` tells you where a method comes from. In a strange program, that is worth gold. So is `method(:sign).source_location`.

`extend` gives the methods of a module to one single object. If this object is a class, they become class methods:

```ruby
module Countable
  def made = @made ||= 0
  def new(...) = super.tap { @made = made + 1 }
end

class Key
  extend Countable
end

3.times { Key.new }
p Key.made, Key.singleton_class.include?(Countable)
```

**→ Challenge: Who Answers First?**

### Lab 8.2 — Making Methods

`attr_reader` is no magic word. It is a normal method that writes other methods. You can do the same:

```ruby
class Room
  STATES = %w[free taken dirty]

  STATES.each do |state|
    define_method("#{state}?") { @state == state }
    define_method("#{state}!") { @state = state; self }
  end
end

room = Room.new
room.dirty!
p room.dirty?, room.free?, Room.instance_methods(false).sort
```

| Tool | Does |
|---|---|
| `define_method(:name) { }` | makes a method |
| `public_send(:name, 1)` | calls a method whose name you have only as a value |
| `instance_variable_get("@x")` | reads an `@` variable by its name |
| `respond_to?(:name)` | asks whether there is such a method |

> [!mistake]
> **`send` with a text from outside.** `room.send(params[:what])` lets a stranger call everything, also private methods and `exit`. Compare with a list of allowed names first, and take `public_send`.

You could even open up existing classes: `class Integer; def nights = "#{self} nights"; end`. This works in the whole program, also inside of all gems. In a team, leave it.

**→ Challenge: Your Own attr_accessor**

### Lab 8.3 — Your Own Small Language

Why does `get "/" do ... end` look like an own language in Sinatra? Because the block runs with another `self`:

```ruby
class Letter
  attr_reader :lines

  def initialize = @lines = []
  def dear(name) = @lines << "Dear #{name},"
  def say(text) = @lines << text
end

def letter(&block)
  l = Letter.new
  l.instance_eval(&block)
  l.lines
end

puts letter {
  dear "Mani"
  say "the fog is beautiful."
}
```

`instance_eval` runs the block as if it stood inside of the object. So `dear` finds the method of the letter. The price for it: `@` variables from outside aren't visible in there.

```ruby
@host = "Anbu"
seen = nil
Object.new.instance_eval { seen = @host }
p seen, @host
```

**→ Challenge: A Menu in Its Own Language**

### Lab 8.4 — Catching the Unknown

If Ruby finds a method nowhere, it calls `method_missing`. You can take over there:

```ruby
class Settings
  def initialize(values) = @values = values

  def method_missing(name, *args)
    return super unless @values.key?(name) && args.empty?

    @values[name]
  end

  def respond_to_missing?(name, all = false) = @values.key?(name) || super
end

s = Settings.new({ beds: 10 })
p s.beds, s.respond_to?(:beds), s.respond_to?(:bed)
begin
  s.bed
rescue NoMethodError => e
  puts e.message[0, 24]
end
```

Two duties: call `super` for everything that you don't know, and write `respond_to_missing?` to match. Without `super`, every typo becomes a quiet `nil`, and you will search for hours.

Often the simpler way is the better one. To hand on a few methods, there is `Forwardable`:

```ruby
require "forwardable"

class Line
  extend Forwardable
  def_delegators :@list, :size, :empty?, :first
  def_delegator :@list, :push, :add

  def initialize = @list = []
end

q = Line.new
q.add("Mani")
p q.size, q.first, q.empty?
```

**→ Challenge: The Stand-In That Takes Notes**

### Lab 8.5 — At the Same Time

A program that waits for ten web pages can do the waiting at the same time, with threads. This page has only one thread, so run this on your computer:

```ruby local
def slow(n)
  sleep 1 # like a slow web page
  n * 2
end

start = Time.now
threads = [1, 2, 3].map { |n| Thread.new { slow(n) } }
p threads.map(&:value)            # value waits for the end
puts "#{(Time.now - start).round(1)} s" # about 1 s and not 3 s
```

The normal Ruby runs only one thread at the same moment. While **waiting** (network, files, database), others can go on. For pure calculating, threads bring nothing. There you start several processes.

As soon as threads change the same thing, one of them can lose:

```ruby local
total = 0
lock = Mutex.new
10.times.map { Thread.new { 1000.times { lock.synchronize { total += 1 } } } }.each(&:join)
p total # 10000. Without the lock you can't rely on it
```

`total += 1` is three steps: read, add, write. Between them, another thread can come in. The `Mutex` lets only one in at a time.

A **Fiber** is the little sister: it stops where it wants and goes on later. Nothing runs at the same time, so nothing gets mixed up:

```ruby
cook = Fiber.new do
  puts "water on the stove"
  Fiber.yield "tea"
  puts "now the milk"
  "coffee"
end

p cook.resume
puts "(something else)"
p cook.resume, cook.alive?
```

> [!try]
> 1. Use `define_method` to write a method `memo :name` that remembers the result of a slow method.
> 2. Ask `3.method(:+)` for its `owner`. Then ask `[].method(:map)` and `[].method(:each_slice)`.

**→ Challenge: The Typo That Nobody Noticed**

## Chapter 9 — Tests and Finding Bugs

> [!story]
> Before each season, Anbu sleeps one night in every room. Not because it is cozy. In room three the tap drips only after midnight, and in room five the door opens by itself when the wind comes from the east. "I want to find it," says Anbu, "before a guest does." In the notebook stands for every room, what was tried and what came out.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Your First Test | 9.1 |
| What Is Worth Testing? | 9.2 |
| Testing Without the World | 9.3 |
| Reading an Error | 9.4 |
| Hunting a Bug | 9.5 |

### Lab 9.1 — Your First Test

**Minitest** comes with Ruby. A test is a method whose name begins with `test_`:

```ruby
require "minitest/autorun"

def pillows(guests, extra: false)
  raise ArgumentError, "no guests" if guests < 1

  guests * (extra ? 3 : 2)
end

class PillowTest < Minitest::Test
  def test_two_for_each
    assert_equal 6, pillows(3)
  end

  def test_with_extra
    assert_equal 9, pillows(3, extra: true)
  end

  def test_nobody
    error = assert_raises(ArgumentError) { pillows(0) }
    assert_match(/no guests/, error.message)
  end
end
```

| Check | Says |
|---|---|
| `assert_equal expected, actual` | both are equal. The expected value comes **first** |
| `assert x`, `refute x` | yes, or no |
| `assert_nil x` | it is `nil` |
| `assert_includes list, x` | `x` is in it |
| `assert_in_delta 0.3, x, 0.001` | nearly equal, for numbers with a dot |
| `assert_raises(Type) { }` | the block raises this error, and gives it to you |

Change a `6` into a `7` and look at what a red test tells you. A test that you have never seen red proves nothing.

Many companies use **RSpec** in place of Minitest. The idea is the same, only the words differ:

```ruby local
RSpec.describe "pillows" do
  it "gives two to each guest" do
    expect(pillows(3)).to eq(6)
  end
end
```

### Lab 9.2 — What Is Worth Testing?

More tests aren't automatically better. Ask for each one: **which bug would this find?**

| Look at | Example |
|---|---|
| Borders | the last value before, the first after |
| Nothing | `nil`, `""`, `[]`, 0 |
| One and many | "1 night", "2 nights" |
| Twice | cancel twice, the same name twice |
| The error path | is the money still there after the error? |
| What was broken once | every bug that you repair gets a test |

A table saves a lot of typing. The third value of `assert_equal` says which case it was:

```ruby
require "minitest/autorun"

def size_of(beds) = beds > 3 ? "big" : beds > 1 ? "normal" : "small"

class SizeTest < Minitest::Test
  { 1 => "small", 2 => "normal", 3 => "normal", 4 => "big" }.each do |beds, name|
    define_method("test_#{beds}_beds") { assert_equal name, size_of(beds), "#{beds} beds" }
  end
end
```

**→ Challenge: Tests That Find Something**

### Lab 9.3 — Testing Without the World

How do you test "10 percent off on Mondays" on a Thursday? Not by waiting. Hand in what comes from outside:

```ruby
require "minitest/autorun"
require "date"

class Till
  def initialize(today: -> { Date.today }, printer: $stdout)
    @today = today
    @printer = printer
  end

  def pay(sum)
    sum = sum * 9 / 10 if @today.call.monday?
    @printer << "paid #{sum}\n"
    sum
  end
end

class TillTest < Minitest::Test
  def setup = @paper = []

  def test_monday
    till = Till.new(today: -> { Date.new(2027, 1, 4) }, printer: @paper)
    assert_equal 900, till.pay(1000)
    assert_equal ["paid 900\n"], @paper
  end

  def test_tuesday
    assert_equal 1000, Till.new(today: -> { Date.new(2027, 1, 5) }, printer: @paper).pay(1000)
  end
end
```

`setup` runs before **every** test. Each test gets its own new object, so no test can disturb another. The list `[]` stands in for the printer, because both know `<<`.

In the real program you simply write `Till.new`. The values behind `today:` and `printer:` are the normal case.

### Lab 9.4 — Reading an Error

```ruby
# fails on purpose
def total(stays) = stays.sum { |s| cost(s) }

def cost(stay)
  stay[:nights] * stay[:price]
end

puts total([{ nights: 2, price: 900 }, { nights: 1, prise: 900 }])
```

Read it in this order:

1. **The type and the message:** `nil can't be coerced into Integer`. A number was multiplied with nothing.
2. **The first line that belongs to you.** There it happened.
3. **The lines below:** who called whom. The wrong value often comes from further down.
4. If it says `caused by`, there was another error before. That one is usually the real one.

| Message | Usually means |
|---|---|
| `undefined method 'x' for nil` | something before the dot is missing. Where does the `nil` come from? |
| `undefined local variable or method 'x'` | a typo, or the variable lives in another method |
| `wrong number of arguments (given 1, expected 2)` | look at the `def` line |
| `no implicit conversion of Integer into String` | a number, where a text is needed |
| `key not found: :x` | `fetch` has found your typo |
| `can't modify frozen String` | take `dup` or `+""` |

**→ Challenge: Read It From the Top**

### Lab 9.5 — Hunting a Bug

Without an error message, you need a method. This one always works:

1. **Repeat it.** Find the smallest input with which it goes wrong.
2. **Say what you expected**, and what you got.
3. **Halve it.** Print a value in the middle. If it is right there, the bug lies behind it. If not, before it.
4. **Change one thing**, and look again.
5. **Write a test** for it, so that it never comes back.

```ruby
def average(list)
  sum = list.map(&:to_i).sum
  p [:sum, sum, list] # a look into the middle
  sum / list.size
end

p average(["4", "5", "x6"])
```

`p` gives back its value. So you can put it around something without changing anything: `p(sum) / list.size`.

On your computer, the program can even stop and let you look around:

```ruby local
def average(list)
  sum = list.map(&:to_i).sum
  binding.irb # stops here. Type sum, list or any Ruby. exit goes on
  sum / list.size
end

average(["4", "5", "x6"])
```

With `rdbg app.rb` you get the full debugger: `break 12` stops at line 12, `next` goes on by one line, `step` goes into a method, `info` shows all variables, `continue` lets it run.

> [!tip]
> Stuck for 20 minutes? Explain the program line by line, aloud, to a rubber duck, a cat, or the wall. Most bugs show up in the sentence that begins with "and then it simply...".

> [!try]
> 1. Take one of your old exercises, build in a bug, and see tomorrow how long you need to find it.
> 2. Write the test for `average` that would have found the `"x6"`.

**→ Challenge: The Bill Is Wrong**

**→ Challenge: Chaos at Breakfast**

**→ Challenge: Ctrl+C Does Nothing**

## Chapter 10 — Web Apps

> [!story]
> Since Mist View can be booked on the internet, Anbu has an invisible reception. The questions come in short sentences: "Which rooms?", "Book this one!", and the answers are just as short. But the old rule stays. Whoever wants to go into the cellar needs the key, and what a stranger writes into the guest book is not simply read out aloud.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Question and Answer | 10.1 |
| Your First Web App | 10.2 |
| Taking Something In | 10.3 |
| Rack, the Floor Under Everything | 10.4 |
| Pages With ERB | 10.5 |
| On to Rails | 10.6 |

### Lab 10.1 — Question and Answer

A browser sends a **request**: a method, a path, headers and maybe a body. The server sends an **answer**: a status, headers and a body.

| Method | Means | Status | Means |
|---|---|---|---|
| `GET` | show me | 200 | here you are |
| `POST` | make a new one | 201 | made |
| `PATCH` | change a part | 204 | done, nothing to say |
| `DELETE` | take it away | 303 | look over there |
| `PUT` | replace it | 400, 422 | your data is wrong |
| `HEAD` | only the headers | 401, 403, 404 | who are you, not allowed, not there |
| `OPTIONS` | what is allowed? | 500 | **my** mistake |

`GET` must never change anything. Browsers and search engines call such addresses whenever they like.

### Lab 10.2 — Your First Web App

**Sinatra** is the smallest way to a web app in Ruby. On this page, lines with `# try:` send the requests:

```ruby
# try: GET /
# try: GET /rooms/7?lang=ta
# try: GET /nothing
require "sinatra"

get "/" do
  "Welcome to Mist View"
end

get "/rooms/:number" do
  "Room #{params[:number]} in #{params[:lang] || "en"}, #{params[:number].class}"
end

not_found do
  "nothing but fog"
end
```

What the block returns is the body. `params` holds what stands in the path (`:number`), behind the `?`, and in forms. **All of it is text**, or `nil`.

On your computer:

```bash
gem install sinatra rackup puma
ruby app.rb            # then open http://localhost:4567
```

JSON needs two more things: the right header, and `to_json`.

```ruby
# try: GET /menu
# try: GET /menu/tea
# try: GET /menu/fog
require "sinatra"
require "json"

MENU = { "tea" => 15, "dosa" => 60 }

before { content_type :json }

get("/menu") { MENU.to_json }

get "/menu/:dish" do
  price = MENU[params[:dish]]
  halt 404, { error: "no such dish" }.to_json unless price
  { dish: params[:dish], price: price }.to_json
end
```

`halt` ends the request at once. `before` runs before each request.

**→ Challenge: The First Web App**

**→ Challenge: Where Did the Count Go?**

### Lab 10.3 — Taking Something In

```ruby
# try: POST /guests {"name": "Mani"}
# try: POST /guests {"name": ""}
# try: POST /guests {oops
# try: GET /guests
require "sinatra"
require "json"

GUESTS = []

before { content_type :json }

post "/guests" do
  data = JSON.parse(request.body.read)
  name = data["name"].to_s.strip
  halt 422, { error: "name is missing" }.to_json if name.empty?

  GUESTS << name
  status 201
  headers "Location" => "/guests/#{GUESTS.size}"
  { id: GUESTS.size, name: name }.to_json
rescue JSON::ParserError
  halt 400, { error: "not JSON" }.to_json
end

get("/guests") { GUESTS.to_json }
```

Three questions for each piece of data from outside:

1. **Can I read it?** If not: 400.
2. **Is it an object with the right types?** `JSON.parse("[1]")` works very well, and then `data["name"]` crashes. `"2"` is not `2`.
3. **Does it make sense?** 422, with a message that helps.

A constant like `GUESTS` holds the data only until the next restart, and several server processes each have their own. That is fine for practicing. For real, you need Chapter 11.

> [!mistake]
> **Showing the error message of Ruby to visitors.** It tells strangers about your files and tables. Sinatra shows nice error pages while you develop. On a server, set `APP_ENV=production`.

**→ Challenge: Bookings Over HTTP**

### Lab 10.4 — Rack, the Floor Under Everything

Sinatra and Rails both stand on **Rack**. A Rack app is any object with a method `call`. It gets a hash and returns three things:

```ruby
# try: GET /hello?x=1
require "rack"

run ->(env) { [200, { "content-type" => "text/plain" }, ["#{env["REQUEST_METHOD"]} #{env["PATH_INFO"]} #{env["QUERY_STRING"]}"]] }
```

That is a complete web app. A **middleware** is a Rack app that has another app inside. It can do something before and after, or answer by itself:

```ruby
# try: GET /tea
# try: GET /closed
require "rack"

class Shout
  def initialize(app) = @app = app

  def call(env)
    return [503, {}, ["we are closed"]] if env["PATH_INFO"] == "/closed"

    status, headers, body = @app.call(env)
    [status, headers.merge("x-by" => "Shout"), body.map(&:upcase)]
  end
end

app = ->(env) { [200, { "content-type" => "text/plain" }, ["a cup of ", env["PATH_INFO"][1..]]] }
run Shout.new(app)
```

In Sinatra you write `use Shout`, in Rails `config.middleware.use Shout`. Login, logging, sessions: all of them are middlewares. Header names are written small in Rack 3.

**→ Challenge: The Guard at the Gate**

### Lab 10.5 — Pages With ERB

ERB is a text with Ruby in it. `<%= %>` prints, `<% %>` only runs.

```ruby
# try: GET /?name=Mani
# try: GET /?name=<script>alert(1)</script>
require "sinatra"

helpers do
  def h(text) = Rack::Utils.escape_html(text)
end

get "/" do
  @name = params[:name].to_s
  @rooms = %w[Fern Mist]
  erb :welcome
end

__END__

@@welcome
<h1>Welcome <%= h @name %></h1>
<ul>
<% @rooms.each do |room| %>  <li><%= h room %></li>
<% end %></ul>
```

What stands below `__END__` is no Ruby any more. Sinatra finds small templates there. In a real project they lie in the folder `views`.

The `h` is the most important letter of this chapter. Without it, the second visitor would put their own program into your page. This attack is called **XSS**. It could do everything that the user of the page may do.

> [!mistake]
> **Escaping when storing.** Store the text as it came, and escape when you **print**. Otherwise the text is wrong in the mail and in the app, or gets escaped twice.

After a form, send the browser to another page with `redirect "/", 303`. Otherwise a reload books the room a second time.

**→ Challenge: A Page Without a Hole**

### Lab 10.6 — On to Rails

Most jobs with Ruby are jobs with **Rails**. You have now seen everything it is made of. Rails puts it into fixed places, so that you find your way in every Rails project:

| You know | In Rails |
|---|---|
| `get "/rooms/:id" do` | a line in `config/routes.rb` and a method in a controller |
| your checks by hand | `validates :nights, inclusion: 1..30` in the model |
| `erb :welcome` with `h` | `app/views/...`, escapes by itself |
| SQL with `?` | ActiveRecord: `Room.where(beds: 2..)` |
| `CREATE TABLE` | migrations in `db/migrate` |
| `password?` | `has_secure_password` |

```bash
gem install rails
rails new mist_view && cd mist_view
bin/rails generate scaffold Room name:string beds:integer
bin/rails db:migrate
bin/rails server          # http://localhost:3000/rooms
```

```ruby local
# app/models/room.rb
class Room < ApplicationRecord
  has_many :stays, dependent: :destroy
  validates :name, presence: true, uniqueness: true
  validates :beds, numericality: { greater_than: 0 }
end

# app/controllers/rooms_controller.rb
class RoomsController < ApplicationController
  def index = @rooms = Room.includes(:stays).order(:name)

  def create
    @room = Room.new(params.expect(room: [:name, :beds]))
    @room.save ? redirect_to(@room) : render(:new, status: :unprocessable_content)
  end
end
```

With your knowledge you can read this. `has_many` and `validates` are class methods that make other methods (Lab 8.2). `params.expect` lets only the named fields through. And `includes(:stays)` prevents the most common slowness of all, which you meet in the next chapter.

> [!try]
> 1. Give the app from Lab 10.3 a route `DELETE /guests/:id`. What should happen when it is called twice?
> 2. Write a middleware that puts the seconds an answer took into the header `x-seconds`.

## Chapter 11 — Database and Login

> [!story]
> The thick notebook is full, and Anbu has to admit that it was also a bit dangerous. Everybody could turn the pages, a cup of tea was enough to lose the whole of March, and once two families stood at the door with the same room on their slip of paper. Now there is a cupboard with drawers, a lock, and a rule: nothing is written in half.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Asking a Database | 11.1 |
| Never Build SQL From Texts | 11.2 |
| One Question, Not a Hundred | 11.3 |
| All or Nothing | 11.4 |
| Passwords | 11.5 |
| Sessions and Cookies | 11.6 |

### Lab 11.1 — Asking a Database

SQLite is a whole database in one file. The gem `sqlite3` connects it with Ruby. If SQL is new to you, take a look at the SQL track first.

```ruby
require "sqlite3"

db = SQLite3::Database.new(":memory:") # or "house.db" for a file
db.execute("CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL UNIQUE, beds INTEGER NOT NULL CHECK (beds > 0))")
db.execute("INSERT INTO rooms (name, beds) VALUES (?, ?)", ["Fern", 2])
p db.last_insert_row_id
db.execute("INSERT INTO rooms (name, beds) VALUES (?, ?)", ["Mist", 4])

p db.execute("SELECT * FROM rooms WHERE beds >= ?", [2])
p db.get_first_value("SELECT COUNT(*) FROM rooms")
db.results_as_hash = true
p db.get_first_row("SELECT name, beds FROM rooms WHERE id = ?", [2])
begin
  db.execute("INSERT INTO rooms (name, beds) VALUES (?, ?)", ["Fern", 1])
rescue SQLite3::ConstraintException => e
  puts e.message
end
```

Put your rules **into the table**: `NOT NULL`, `UNIQUE`, `CHECK`, `REFERENCES`. Then they hold for every program, also for the one that somebody writes next year. SQLite checks `REFERENCES` only after `PRAGMA foreign_keys = ON`.

### Lab 11.2 — Never Build SQL From Texts

Look at what happens when a visitor is not nice:

```ruby
require "sqlite3"

db = SQLite3::Database.new(":memory:")
db.execute_batch("CREATE TABLE guests (name TEXT, secret TEXT); INSERT INTO guests VALUES ('Mani', 'likes fog'), ('Leela', 'snores');")
typed = "x' OR '1'='1"

p db.execute("SELECT * FROM guests WHERE name = '#{typed}'") # a hole!
p db.execute("SELECT * FROM guests WHERE name = ?", [typed]) # safe
```

In the first line, the text of the visitor became a **part of the command**. This is **SQL injection**. With `?`, command and value travel separately, and the value can be whatever it likes.

`?` works only for values. If visitors may choose by which column to sort, take the name from your own list:

```ruby
SORT = { "name" => "name", "size" => "beds DESC" }
typed = "beds; DROP TABLE rooms"
puts "SELECT * FROM rooms ORDER BY #{SORT.fetch(typed, "name")}"
```

**→ Challenge: What the Visitor Types**

### Lab 11.3 — One Question, Not a Hundred

```ruby
require "sqlite3"

db = SQLite3::Database.new(":memory:")
db.execute_batch(<<~SQL)
  CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT);
  CREATE TABLE stays (room_id INTEGER, guest TEXT);
  INSERT INTO rooms VALUES (1, 'Fern'), (2, 'Mist'), (3, 'Attic');
  INSERT INTO stays VALUES (1, 'Mani'), (1, 'Leela'), (2, 'Ravi');
SQL

# One question for the rooms, and then one more for each room
db.execute("SELECT id, name FROM rooms").each do |id, name|
  puts "#{name}: #{db.get_first_value("SELECT COUNT(*) FROM stays WHERE room_id = ?", [id])}"
end

# One question for everything
p db.execute(<<~SQL)
  SELECT rooms.name, COUNT(stays.guest)
  FROM rooms LEFT JOIN stays ON stays.room_id = rooms.id
  GROUP BY rooms.id ORDER BY rooms.id
SQL
```

The first way is called **N+1**. With 3 rooms, nobody notices. With 500 rooms and a database on another computer, the page takes seconds. In Rails, `includes` helps.

`JOIN` drops the rooms without stays, `LEFT JOIN` keeps them, with `NULL` in the places of the stay.

An **index** makes searching in big tables fast: `CREATE INDEX stays_room ON stays (room_id)`. Put one on every column by which you search or join often.

**→ Challenge: Ask Once, Get Everything**

### Lab 11.4 — All or Nothing

If several changes belong together, put them into a **transaction**. After an error, everything is as before:

```ruby
require "sqlite3"

db = SQLite3::Database.new(":memory:")
db.execute_batch("CREATE TABLE purses (name TEXT, rupees INTEGER CHECK (rupees >= 0)); INSERT INTO purses VALUES ('Mani', 100), ('Leela', 0);")

def give(db, from, to, sum)
  db.transaction do
    db.execute("UPDATE purses SET rupees = rupees + ? WHERE name = ?", [sum, to])
    db.execute("UPDATE purses SET rupees = rupees - ? WHERE name = ?", [sum, from])
  end
  "done"
rescue SQLite3::ConstraintException
  "not enough money"
end

puts give(db, "Mani", "Leela", 60), give(db, "Mani", "Leela", 60)
p db.execute("SELECT * FROM purses")
```

At the second try, Leela already had the money for a moment. Then the `CHECK` refused, the block ended with an error, and the database took everything back.

> [!mistake]
> **First ask, then write.** "Is the room free?" and then "book it" has a gap in between, and in this gap a second guest books the same room. Let the database decide with `UNIQUE` and `CHECK`, or with an `UPDATE ... WHERE free > 0`, and look at `db.changes`.

**→ Challenge: All or Nothing**

### Lab 11.5 — Passwords

Never store a password. Also don't store it encrypted, because then somewhere lies the key. Store something from which nobody can calculate it back:

```ruby
require "openssl"
require "securerandom"

p OpenSSL::Digest::SHA256.hexdigest("ginger")[0, 20]
salt = SecureRandom.hex(16)
p salt.length, SecureRandom.hex(16) == salt
key = OpenSSL::KDF.pbkdf2_hmac("ginger", salt: "a fixed salt", iterations: 1000, length: 16, hash: "sha256")
p key.unpack1("H*")
```

| Way | Good enough? |
|---|---|
| the password itself | never |
| `SHA256(password)` | no. Too fast: billions of tries in a second, and equal passwords look equal |
| salt and **slow** hash (bcrypt, scrypt, Argon2, PBKDF2 with many rounds) | yes |

The salt is a random text for each user. It isn't secret. It makes sure that equal passwords look different, and that ready-made tables are worth nothing.

And compare in a way that always takes the same time, with `OpenSSL.fixed_length_secure_compare` or `Rack::Utils.secure_compare`. With `==`, an attacker can measure how many characters were right.

**→ Challenge: Passwords That Nobody Can Read**

### Lab 11.6 — Sessions and Cookies

HTTP forgets everybody after each answer. So the server gives a ticket with a number on it, a **cookie**, and the browser shows it again with each request:

```ruby
# try: GET /
# try: GET /
# try: GET / with Cookie: visits=1000
require "sinatra"

get "/" do
  visits = request.cookies["visits"].to_i + 1
  response.set_cookie("visits", value: visits.to_s, path: "/", httponly: true, secure: true, same_site: :lax)
  "visit number #{visits}"
end
```

The third request shows the problem: a visitor can write **anything** into a cookie. So never write `user=mani` or `admin=true` into it. Write a long random number, and keep in the server whom it belongs to.

| Word | Protects against |
|---|---|
| `HttpOnly` | JavaScript on the page can't read the cookie |
| `Secure` | is sent only over HTTPS |
| `SameSite=Lax` | other websites can't send forms in your name (CSRF) |

Sinatra and Rails also have ready-made sessions: `enable :sessions`, and then `session[:user] = "mani"`. There the content is in the cookie itself, but signed, so nobody can change it. The secret for the signature belongs into an environment variable and never into Git: `ENV.fetch("SESSION_SECRET")`.

> [!tip]
> For "wrong user" and "wrong password" give the same answer. Otherwise strangers can find out who has an account with you.

> [!try]
> 1. Think it through: what must happen with all old sessions when somebody changes the password?
> 2. Limit the login to 5 tries per minute for each user. Where do you store the tries, and how do you test it without waiting?

**→ Challenge: Come In With a Cookie**

## Chapter 12 — Build It Alone

> [!story]
> Selvi's summer at Mist View is over. In the garden, Anbu hands over an envelope, and in it lies a key. "Two streets further down is an empty house," says Anbu. "The roof is good, the rest is work. I won't tell you what to do. You know it." Selvi looks at the key, then at the fog. Then Selvi goes off to look at the house.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How to Start With an Empty File | 12.1 |
| Style That Others Can Read | 12.2 |
| Off to the Server | 12.3 |
| Your Three Projects | 12.4 |

### Lab 12.1 — How to Start With an Empty File

An empty file scares everybody. This order helps:

1. **Write down examples.** What goes in, what comes out? Also the nasty ones: empty, wrong, twice.
2. **Name the things.** Which values are there, and which belong together? That becomes a `Data` or a class.
3. **Write the top line as you wish it to be**, as if all the methods existed already.
4. **Build the smallest thing that runs.** One case, from beginning to end.
5. **Add one rule at a time**, each with its test.
6. **Tidy up** while everything is green.

Step 3 looks like this:

```ruby
def report(text) = text.lines.filter_map { read_line(_1) }.then { summarize(_1) }

def read_line(line)
  name, nights = line.split
  [name, nights.to_i] if nights&.match?(/\A\d+\z/)
end

def summarize(stays) = "#{stays.size} guests, #{stays.sum(&:last)} nights"

puts report("Mani 3\n\nLeela x\nRavi 2\n")
```

### Lab 12.2 — Style That Others Can Read

Ruby people care a lot about how code looks. The program **RuboCop** checks it: `rubocop`, and `rubocop -a` repairs the simple things.

| Rule | Example |
|---|---|
| 2 spaces, never tabs | `  puts "tea"` |
| small letters with `_` | `night_price`, `check_in` |
| classes in CamelCase | `GuestBook` |
| questions end with `?` | `free?` |
| leave early in place of nesting deep | `return if guests.empty?` |
| short methods | more than about 10 lines? Can a part get a name? |
| `{ }` for one line, `do end` for several | see all the examples here |

The same thing twice, once as it often grows, and once tidied up:

```ruby
def discount_old(nights, member)
  result = 0
  if nights != nil
    if nights >= 7
      if member == true
        result = 20
      else
        result = 10
      end
    else
      result = 0
    end
  end
  return result
end

def discount(nights, member)
  return 0 if nights.nil? || nights < 7

  member ? 20 : 10
end

cases = [nil, 0, 6, 7, 30].product([true, false])
p cases.all? { |n, m| discount(n, m) == discount_old(n, m) }
```

The last two lines are a trick for tidying up: let the old and the new version run against each other before you delete the old one.

### Lab 12.3 — Off to the Server

A web app needs few files to run anywhere:

```ruby local
# config.ru
require_relative "app"
run Sinatra::Application
```

```bash
bundle exec puma -p 9292              # starts config.ru
APP_ENV=production SESSION_SECRET=... bundle exec puma -t 5 -w 2
```

`-t 5` means 5 threads, `-w 2` two processes. So your app must be able to stand many requests at the same time. With Docker:

```text
FROM ruby:3.4-slim
WORKDIR /app
RUN apt-get update && apt-get install -y build-essential
COPY Gemfile Gemfile.lock ./
RUN bundle install
COPY . .
USER nobody
CMD ["bundle", "exec", "puma", "-b", "tcp://0.0.0.0:9292"]
```

Before you go live:

- Secrets come from `ENV.fetch("NAME")`. `fetch` crashes at the start when one is missing, and not at night in the middle of a request.
- Errors go to the log, not to the visitor.
- `bundle audit` (gem `bundler-audit`) says whether one of your gems has a known hole.
- There is a backup of the database, and you have tried once to restore it.

### Lab 12.4 — Your Three Projects

Now it is your turn. No hints, no half-finished code. If you get stuck, go back to the six steps of Lab 12.1.

> [!tip]
> Do these without any AI. Afterwards, look at the example solution and ask: what is shorter there, and what do you like better in yours? Then delete your code, and write it again after a week.

**→ Challenge: Project 1: The Year in Numbers**

**→ Challenge: Project 2: The Booking Book**

**→ Challenge: Project 3: The Task Board**

One last question, about something that no test on your own computer shows:

**→ Challenge: It Worked With One Guest**

Where to go from here: build the shop or the hotel that you have always wanted, with Rails. Read the source of a small gem that you use (`bundle open sinatra`). And solve one task a day with an empty file.
