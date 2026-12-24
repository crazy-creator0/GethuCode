/** The Solo Gym in Ruby, see soloTasks.js. */
const P = String.raw;
export default {
  'c1-share': { good: P`def fair_share(amount, people)
  return [] if people == 0

  each, extra = amount.divmod(people)
  Array.new(people) { |i| i < extra ? each + 1 : each }
end` },
  'c3-receipt': { bug: P`def read_line(line)
  name, count, price = line.split(":")
  [name, count.to_i, price.to_i]
end

def subtotal(lines)
  costs = Hash.new(0)
  lines.each do |line|
    name, count, price = read_line(line)
    costs[name] = count * price
  end
  costs.values.sum
end

def discount(total, coupon)
  coupon == "TEN" && total >= 100 ? total * 10 / 100 : 0
end

def receipt(lines, coupon)
  total = subtotal(lines)
  total - discount(total, coupon)
end`, fix: [['costs[name] = count * price', 'costs[name] += count * price']] },
  'c6-warmest': { bug: P`def warmest_day(temps)
  best = 0
  day = 0
  temps.each_with_index do |temp, i|
    if temp >= best
      best = temp
      day = i + 1
    end
  end
  day
end`, fix: [['best = 0\n  day = 0', 'best = temps[0]\n  day = 1'], ['>= best', '> best']] },
  'c6-remove': { bug: P`def in_stock(stock)
  stock.each_with_index do |count, i|
    stock.delete_at(i) if count == 0
  end
  stock
end`, fix: [['  stock.each_with_index do |count, i|\n    stock.delete_at(i) if count == 0\n  end\n  stock', '  stock.reject { |count| count == 0 }']] },
  'c6-scores': { bug: P`def ranking(scores)
  scores.sort.reverse
end`, fix: [['scores.sort.reverse', 'scores.sort_by { |score| -score.to_i }']] },
  'c6-seats': { bug: P`def seat_map(rows, seats, taken)
  hall = Array.new(rows, "." * seats)
  taken.each { |row, seat| hall[row][seat] = "X" }
  hall
end`, fix: [['Array.new(rows, "." * seats)', 'Array.new(rows) { "." * seats }']] },
  'c6-paise': { bug: P`def to_paise(price)
  (price.to_f * 100).to_i
end`, fix: [['.to_i', '.round']] },
  'c6-memory': { bug: P`TAGS = []

def read_tags(text)
  text.split(",").each do |part|
    tag = part.strip.downcase
    TAGS << tag unless tag.empty? || TAGS.include?(tag)
  end
  TAGS
end`, fix: [['TAGS = []\n\n', '', 'def read_tags(text)', 'def read_tags(text)\n  tags = []', 'TAGS << tag unless tag.empty? || TAGS.include?(tag)', 'tags << tag unless tag.empty? || tags.include?(tag)', '  TAGS\nend', '  tags\nend']] },
  'c7-parking': { bug: P`def minutes_of(time)
  hours, minutes = time.split(":")
  hours.to_i * 60 + minutes.to_i
end

def stay(entry, leave)
  minutes_of(leave) - minutes_of(entry)
end

def price(minutes, member)
  return 0 if minutes < 30

  amount = minutes / 60 * 20
  amount /= 2 if member
  [amount, 120].min
end

def parking_fee(entry, leave, member)
  price(stay(entry, leave), member)
end`, fix: [
    ['  minutes_of(leave) - minutes_of(entry)', '  (minutes_of(leave) - minutes_of(entry)) % (24 * 60)'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['  amount /= 2 if member\n  [amount, 120].min', '  amount = [amount, 120].min\n  member ? amount / 2 : amount']] },
  'c7-room': { bug: P`def first_free(bookings, length, opens, closes)
  time = opens
  bookings.each do |from, to|
    return time if from - time > length

    time = to
  end
  -1
end`, fix: [['bookings.each', 'bookings.sort.each'], ['> length', '>= length'], ['time = to', 'time = [time, to].max'], ['  -1\n', '  closes - time >= length ? time : -1\n']] },
  'c7-report': { bug: P`def sales_report(lines)
  totals = Hash.new(0)
  lines.each do |line|
    next if line == ""

    name, count, price = line.split(",")
    totals[name.strip] += count.to_i * price.to_i
  end
  rows = totals.sort_by { |name, total| [total, name] }.reverse
  rows.map { |name, total| "#{name}: #{total}" }
end`, fix: [['line == ""', 'line.strip == ""'], ['totals[name.strip]', 'totals[name.strip.downcase]'], ['[total, name] }.reverse', '[-total, name] }']] },
  'c8-sort': { start: P`def good_sort(sort)
  sort.call([3, 1, 2]) == [1, 2, 3]
end`, good: P`def good_sort(sort)
  lists = [[3, 1, 2], [2, 2, 1], [10, 9, 100], [-5, 3, -1], [], [7, 6, 5, 4, 3, 2, 1]]
  lists.all? do |numbers|
    copy = numbers.dup
    sort.call(numbers) == copy.sort && numbers == copy
  end
end` },
  'c8-shrink': { start: P`def first_difference(fast, slow)
  # fast.call(5) calls the function with 5
end`, good: P`def first_difference(fast, slow)
  (0..1000).find { |n| fast.call(n) != slow.call(n) } || -1
end` },
  'c9-robot': { good: P`def robot(commands)
  x = y = facing = 0
  commands.split.each do |command|
    case command[0]
    when "R" then facing = (facing + 1) % 4
    when "L" then facing = (facing + 3) % 4
    else
      steps = command[1..].to_i
      steps = -steps if command[0] == "B"
      x += [0, 1, 0, -1][facing] * steps
      y += [1, 0, -1, 0][facing] * steps
    end
  end
  [x, y]
end` },
  'c9-room': { good: P`def robot_in_room(commands, size)
  x = y = facing = bumps = 0
  commands.split.each do |command|
    case command[0]
    when "R" then facing = (facing + 1) % 4
    when "L" then facing = (facing + 3) % 4
    else
      step = command[0] == "B" ? -1 : 1
      command[1..].to_i.times do
        new_x = x + [0, 1, 0, -1][facing] * step
        new_y = y + [1, 0, -1, 0][facing] * step
        if (0...size).cover?(new_x) && (0...size).cover?(new_y)
          x = new_x
          y = new_y
        else
          bumps += 1
        end
      end
    end
  end
  [x, y, bumps]
end` },
  'c9-undo': { good: P`def edit(commands)
  text = ""
  past = []
  future = []
  commands.each do |command|
    action, value = command.split(" ", 2)
    case action
    when "undo"
      next if past.empty?

      future << text
      text = past.pop
    when "redo"
      next if future.empty?

      past << text
      text = future.pop
    else
      past << text
      future = []
      text = action == "type" ? text + command[5..] : text[0, [0, text.length - value.to_i].max]
    end
  end
  text
end` },
  'c9-order': { good: P`def work_order(jobs)
  needs = jobs.to_h do |job|
    name, rest = job.split(":", 2)
    [name, rest.split(",").map(&:strip).reject(&:empty?)]
  end
  done = []
  while done.size < needs.size
    ready = needs.keys.sort.find { |name| !done.include?(name) && (needs[name] - done).empty? }
    return [] unless ready

    done << ready
  end
  done
end` },
  'c9-calc': { good: P`class Reader
  def initialize(text)
    @signs = text.delete(" ").chars
  end

  def sum
    value = product
    while ["+", "-"].include?(@signs.first)
      value = @signs.shift == "+" ? value + product : value - product
    end
    value
  end

  def product
    value = part
    while @signs.first == "*"
      @signs.shift
      value *= part
    end
    value
  end

  def part
    if @signs.first == "("
      @signs.shift
      value = sum
      @signs.shift
      return value
    end
    digits = ""
    digits += @signs.shift while @signs.first&.match?(/\d/)
    digits.to_i
  end
end

def calculate(text)
  Reader.new(text).sum
end` },
  'c11-wallet': { bug: P`def wallet(events)
  balance = 0
  payments = []
  events.each do |event|
    action, number = event.split
    value = number.to_i
    case action
    when "add"
      balance += value
    when "pay"
      payments << value
      if value < balance
        balance -= value
      end
    when "refund"
      if value <= payments.size
        balance += payments[value - 1]
      end
    end
  end
  balance
end`, fix: [
    ['      payments << value\n', '', '        balance -= value', '        balance -= value\n        payments << value'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value - 1]', 'balance += payments[value - 1]\n        payments[value - 1] = 0']] },
  'c11-vans': { bug: P`def load_vans(boxes, limit)
  vans = []
  weight = 0
  boxes.each do |box|
    if weight + box < limit
      weight += box
    else
      vans << weight
      weight = box
    end
  end
  vans
end`, fix: [['+ box < limit', '+ box <= limit'], ['do |box|\n', 'do |box|\n    next if box > limit\n\n'], ['  vans\nend', '  vans << weight if weight > 0\n  vans\nend']] },
  'c11-wrap': { good: P`def wrap_text(text, width)
  lines = []
  line = ""
  text.split.each do |word|
    if line != "" && line.length + 1 + word.length <= width
      line += " " + word
      next
    end
    lines << line if line != ""
    while word.length > width
      lines << word[0, width]
      word = word[width..]
    end
    line = word
  end
  lines << line if line != ""
  lines
end` },
  'c11-life': { good: P`def plants_around(garden, row, col)
  near = [-1, 0, 1].product([-1, 0, 1]) - [[0, 0]]
  near.count do |down, right|
    r = row + down
    c = col + right
    r >= 0 && c >= 0 && garden[r] && garden[r][c] == "#"
  end
end

def next_day(garden)
  garden.each_with_index.map do |text, row|
    text.chars.each_with_index.map do |place, col|
      around = plants_around(garden, row, col)
      around == 3 || (around == 2 && place == "#") ? "#" : "."
    end.join
  end
end` }
};
