/** Ruby track, chapters 9 to 12. */
import { rb, M, S, C, T, O, W, I } from './kit.js';

const BILL = rb`
# items: [["water", 2, 20], ...]: name, how many, price in rupees
def bill(items, nights:, room_price:)
  lines = []
  total = nights * room_price
  items.each do |name, count, price|
    lines << "#{name.ljust(10)}#{(count * price).to_s.rjust(6)}"
    total = count * price
  end
  discount = nights > 7 ? total / 10 : 0
  lines.sort
  lines << "#{"discount".ljust(10)}#{(-discount).to_s.rjust(6)}" if discount > 0
  lines << "#{"total".ljust(10)}#{(total - discount).to_s.rjust(6)}"
end

puts bill([["water", 2, 20], ["dinner", 1, 250]], nights: 2, room_price: 900)
`;
const BILL_FIXED = BILL.replace('    total = count * price', '    total += count * price').replace('nights > 7', 'nights >= 7').replace('  lines.sort\n', '  lines.sort!\n');

const BREAKFAST = rb`
class Breakfast
  WISHES = Hash.new(0)

  def initialize(seats)
    @seats = seats
    @wishes = WISHES
    @served = 0
  end

  def order(dish, count = 1)
    raise ArgumentError, "count must be 1 or more" if count < 0
    @wishes[dish] += count
  end

  # The most wanted dish. Equal ones: the first in the alphabet.
  def favourite
    @wishes.max_by { |dish, count| [count, dish] }&.first
  end

  # Seats people in groups and returns how many groups were needed.
  def rounds(people)
    people / @seats + 1
  end
end

morning = Breakfast.new(8)
morning.order("dosa", 3)
morning.order("idli", 3)
p morning.favourite, morning.rounds(16)
`;
const BREAKFAST_FIXED = BREAKFAST.replace('  WISHES = Hash.new(0)\n\n', '').replace('@wishes = WISHES', '@wishes = Hash.new(0)').replace('if count < 0', 'if count < 1').replace('@wishes.max_by { |dish, count| [count, dish] }', '@wishes.min_by { |dish, count| [-count, dish] }').replace('people / @seats + 1', '(people + @seats - 1) / @seats');

const PRICE = rb`
def night_price(age, nights)
  raise ArgumentError, "age or nights are impossible" if age < 0 || nights < 1

  price = case age when 0...5 then 0 when 5..15 then 400 when 16..64 then 1000 else 800 end
  nights >= 7 ? price * 9 / 10 : price
end
`;

const HOTEL_DB = rb`
require "sqlite3"

# The database of the house. The checks use the same tables with other rows.
def open_house
  db = SQLite3::Database.new(":memory:")
  db.execute_batch(<<~SQL)
    CREATE TABLE rooms (id INTEGER PRIMARY KEY, name TEXT NOT NULL, beds INTEGER NOT NULL);
    CREATE TABLE stays (id INTEGER PRIMARY KEY, room_id INTEGER NOT NULL, guest TEXT NOT NULL, nights INTEGER NOT NULL, cancelled INTEGER NOT NULL DEFAULT 0);
    INSERT INTO rooms (name, beds) VALUES ('Fern', 2), ('Mist', 4), ('Attic', 1), ('Cellar', 2);
    INSERT INTO stays (room_id, guest, nights, cancelled) VALUES (1, 'Mani', 3, 0), (1, 'Leela', 4, 0), (2, 'Ravi', 9, 1), (2, 'Mani', 7, 0), (3, 'Selvi', 2, 0);
  SQL
  db
end
`;

const WALLET_DB = rb`
require "sqlite3"

def open_wallets
  db = SQLite3::Database.new(":memory:")
  db.execute_batch(<<~SQL)
    CREATE TABLE guests (name TEXT PRIMARY KEY, rupees INTEGER NOT NULL CHECK (rupees >= 0));
    CREATE TABLE bookings (room INTEGER NOT NULL, night TEXT NOT NULL, guest TEXT NOT NULL, UNIQUE (room, night));
    INSERT INTO guests VALUES ('Mani', 2000), ('Leela', 5000);
    INSERT INTO bookings VALUES (7, '2027-01-02', 'Leela');
  SQL
  db
end
`;

export const RUBY_SERVER = [
  // ---------- 9 Tests and Finding Bugs ----------
  C('c9-tests', ['minitest', 'testing', 'borders'], 'Tests That Find Something', 'A test that can\'t become red is only decoration. Here your tests have to prove themselves.',
    'The method `night_price(age, nights)` from Chapter 2 exists already (you don\'t see it here). Its rules:\n\n| Age | Price for one night |\n|---|---|\n| below 5 | 0 |\n| 5 to 15 | 400 |\n| 16 to 64 | 1000 |\n| 65 or more | 800 |\n\nFrom 7 nights on, 10 percent less. An age below 0 or nights below 1 raise an `ArgumentError`.\n\nWrite tests with Minitest. They must pass with the right method and **fail** with each of our broken ones.',
    rb`
require "minitest/autorun"

class NightPriceTest < Minitest::Test
  def test_adult
    # Your code here
  end
end
`, rb`
require "minitest/autorun"

class NightPriceTest < Minitest::Test
  def test_every_border_of_the_ages
    { 0 => 0, 4 => 0, 5 => 400, 15 => 400, 16 => 1000, 64 => 1000, 65 => 800 }.each do |age, price|
      assert_equal price, night_price(age, 1), "age #{age}"
    end
  end

  def test_the_discount_starts_with_the_seventh_night
    assert_equal 1000, night_price(30, 6)
    assert_equal 900, night_price(30, 7)
    assert_equal 360, night_price(5, 8)
  end

  def test_impossible_values
    assert_raises(ArgumentError) { night_price(-1, 1) }
    assert_raises(ArgumentError) { night_price(30, 0) }
  end
end
`,
    [I('the right method', PRICE), I('free up to 5', PRICE.replace('0...5', '0..5').replace('5..15', '6..15'), true), I('16 pays like a child', PRICE.replace('5..15', '5..16'), true), I('4 pays like a child', PRICE.replace('0...5', '0...4').replace('5..15', '4..15'), true), I('15 pays like an adult', PRICE.replace('5..15', '5..14').replace('16..64', '15..64'), true), I('65 pays the full price', PRICE.replace('16..64', '16..65'), true),
      I('the discount comes one night late', PRICE.replace('nights >= 7', 'nights > 7'), true), I('no discount at all', PRICE.replace('nights >= 7 ? price * 9 / 10 : price', 'price'), true), I('an age below 0 is accepted', PRICE.replace('age < 0 || ', ''), true), I('0 nights are accepted', PRICE.replace(' || nights < 1', ''), true), I('babies can\'t come', PRICE.replace('age < 0', 'age < 1'), true)],
    ['For every border, test the last value before it and the first one after it.', '`assert_raises(ArgumentError) { night_price(-1, 1) }` tests an exception.', '`assert_equal expected, actual`: the expected value comes first.'],
    'Seven ages, three numbers of nights, two impossible values: that is all it takes. More tests in the middle of the ranges would find nothing new.'),
  M('kc-c9-trace', ['debugging', 'backtrace'], 'Read It From the Top', 'Ten seconds of reading save an hour of guessing.',
    'You wrote `main.rb` and `import.rb`. Where do you look first?', rb`
/usr/lib/ruby/3.4.0/csv/parser.rb:989:in 'CSV::Parser#parse_quoted': Unclosed quoted field in line 14. (CSV::MalformedCSVError)
	from /usr/lib/ruby/3.4.0/csv.rb:2745:in 'CSV#each'
	from import.rb:22:in 'Import#rows'
	from import.rb:8:in 'Import#initialize'
	from main.rb:5:in '<main>'
`,
    ['At line 14 of the CSV file, and at `import.rb` line 22, which reads it', 'At `parser.rb` line 989, because it stands on top', 'At `main.rb` line 5, because the program starts there and every mistake begins at the first line', 'At `import.rb` line 8, because it is in the middle'],
    ['The message often says more than the lines below it. Which line 14 is meant?', 'Which is the first line that belongs to you?'],
    'The message names the cause: line 14 of the data has an open quote. The first own line, `import.rb:22`, shows where your program reads it. The library only reports the problem.'),
  C('c9-bill', ['debugging', 'reading-code'], 'The Bill Is Wrong', 'No trace, no red line. Only a guest who shakes their head.',
    'Three complaints about the method `bill`:\n\n1. "I had water and a dinner. The total shows only the dinner, and the room is missing completely."\n2. "The things should stand in alphabetical order."\n3. "I stayed exactly 7 nights. Where is my discount of 10 percent on everything?"\n\nFind the three bugs. Change as little as possible.',
    BILL, BILL_FIXED,
    [T('room and two things', 'bill([["water", 2, 20], ["dinner", 1, 250]], nights: 2, room_price: 900)', '["dinner       250", "water         40", "total       2090"]'), T('only the room', 'bill([], nights: 2, room_price: 900)', '["total       1800"]'), T('seven nights', 'bill([["tea", 1, 100]], nights: 7, room_price: 100)', '["tea          100", "discount     -80", "total        720"]'),
      T('six nights', 'bill([["tea", 1, 100]], nights: 6, room_price: 100)', '["tea          100", "total        700"]'), T('three things', 'bill([["c", 1, 1], ["a", 1, 1], ["b", 1, 1]], nights: 1, room_price: 1).map { |l| l[0] }', '["c", "a", "b", "t"]'.replace('"c", "a", "b"', '"a", "b", "c"'))],
    ['Print `total` with `p` before the loop and in every round.', '`lines.sort` gives a new list. Who keeps it?', 'Say aloud what `nights > 7` means for exactly 7 nights.'],
    '`=` in place of `+=`, a sorted list that nobody keeps, and a border that is off by one: these three are behind a surprising number of real bugs.'),
  C('c9-breakfast', ['debugging', 'state', 'borders'], 'Chaos at Breakfast', 'Four bugs in thirty lines, and the example at the end looks almost right.',
    'The class `Breakfast` has **four** bugs. The rules:\n\n- `order(dish, count)` notes a wish. A count below 1 raises an `ArgumentError`.\n- `favourite` is the most wanted dish. If several are equal, the first one in the alphabet. Without wishes: `nil`.\n- `rounds(people)`: in how many rounds can they eat, when each round has `seats` places? 16 people at 8 seats need 2 rounds, 17 need 3, nobody needs 0.\n- Two mornings have nothing to do with each other.\n\nFind and repair them. The structure stays as it is.',
    BREAKFAST, BREAKFAST_FIXED,
    [T('the favourite', 'b = Breakfast.new(8); b.order("dosa"); b.order("idli", 3); b.favourite', '"idli"'), T('equal ones', 'b = Breakfast.new(8); b.order("idli", 2); b.order("dosa", 2); b.order("vada"); b.favourite', '"dosa"'), T('no wishes', 'Breakfast.new(8).favourite', 'nil'), T('rounds', 'b = Breakfast.new(8); [0, 1, 7, 8, 9, 16, 17].map { |n| b.rounds(n) }', '[0, 1, 1, 1, 2, 2, 3]'),
      T('two mornings', 'a, b = Breakfast.new(8), Breakfast.new(8); a.order("dosa"); b.favourite', 'nil'), T('impossible counts', 'b = Breakfast.new(8); [[0, -1].map { |n| b.order("tea", n) rescue $!.class }, b.favourite]', '[[ArgumentError, ArgumentError], nil]')],
    ['Make two objects. Order in one, ask the other.', 'What does `max_by` with `[count, dish]` choose when the counts are equal?', 'Calculate `rounds(16)` and `rounds(0)` by hand.', 'For exactly full rounds, there is one too many. `(people + seats - 1) / seats` rounds up.'],
    'A constant belongs to the class, so all objects share it. And a rule for equal values needs a test with equal values, otherwise nobody notices.'),
  S('c9-stop', ['exceptions', 'rescue', 'signals'], 'Ctrl+C Does Nothing', 'A program that can\'t be stopped is something nobody forgets, at three in the morning.',
    'The program asks the weather station again and again. It goes on after errors, as wanted. But it can\'t be stopped with Ctrl+C any more. Which line is wrong?', rb`
loop do
  begin
    puts station.temperature
  rescue Exception => e
    warn "no answer: #{e.message}"
  end
  sleep 60
end
`, 3,
    ['Ctrl+C is an exception in Ruby, too: `Interrupt`.', 'Which exceptions does a plain `rescue => e` catch?'],
    '`rescue Exception` catches everything, also `Interrupt` and `SystemExit`. Write `rescue StandardError => e` or simply `rescue => e`. Better still: name the errors that you expect.'),

  // ---------- 10 Web Apps ----------
  C('c10-rooms', ['sinatra', 'json', 'routes'], 'The First Web App', 'A list, a filter, a single thing, a clean 404: this is half of every web API.',
    '`ROOMS` is there. Add three routes that answer with JSON:\n\n| Request | Answer |\n|---|---|\n| `GET /rooms` | all rooms |\n| `GET /rooms?beds=2` | only the rooms with **at least** this many beds. If `beds` is not a whole number: **400** with `{"error":"beds must be a number"}` |\n| `GET /rooms/2` | the room with this number, or **404** with `{"error":"no such room"}` |',
    rb`
# try: GET /rooms
# try: GET /rooms?beds=2
# try: GET /rooms/9
require "sinatra"
require "json"

ROOMS = [
  { id: 1, name: "Fern", beds: 2 },
  { id: 2, name: "Mist", beds: 4 },
  { id: 3, name: "Attic", beds: 1 }
]

before { content_type :json }

# Your code here
`, rb`
# try: GET /rooms
# try: GET /rooms?beds=2
# try: GET /rooms/9
require "sinatra"
require "json"

ROOMS = [
  { id: 1, name: "Fern", beds: 2 },
  { id: 2, name: "Mist", beds: 4 },
  { id: 3, name: "Attic", beds: 1 }
]

before { content_type :json }

get "/rooms" do
  return ROOMS.to_json unless params[:beds]

  beds = Integer(params[:beds], 10, exception: false)
  halt 400, { error: "beds must be a number" }.to_json unless beds
  ROOMS.select { |room| room[:beds] >= beds }.to_json
end

get "/rooms/:id" do
  room = ROOMS.find { |r| r[:id].to_s == params[:id] }
  halt 404, { error: "no such room" }.to_json unless room
  room.to_json
end
`,
    [W('all rooms', [['GET', '/rooms']], ['200 [{"id":1,"name":"Fern","beds":2},{"id":2,"name":"Mist","beds":4},{"id":3,"name":"Attic","beds":1}]']), W('at least two beds', [['GET', '/rooms?beds=2'], ['GET', '/rooms?beds=9']], ['200 [{"id":1,"name":"Fern","beds":2},{"id":2,"name":"Mist","beds":4}]', '200 []']), W('one room', [['GET', '/rooms/2']], ['200 {"id":2,"name":"Mist","beds":4}']),
      W('no such room', [['GET', '/rooms/9'], ['GET', '/rooms/2x']], ['404 {"error":"no such room"}', '404 {"error":"no such room"}']), W('beds is no number', [['GET', '/rooms?beds=two'], ['GET', '/rooms?beds=']], ['400 {"error":"beds must be a number"}', '400 {"error":"beds must be a number"}']), W('it is JSON', [['GET', '/rooms/1'], ['GET', '/rooms/9']], ['200 [application/json] {"id":1,"name":"Fern","beds":2}', '404 [application/json] {"error":"no such room"}'], { header: 'Content-Type' })],
    ['`get "/rooms/:id" do ... end`, and in it `params[:id]`. Everything in `params` is text.', 'What the block returns is the body. `halt 404, "text"` ends at once with a status.', '`"2x".to_i` is 2, so `/rooms/2x` would find a room. Compare texts, or use `Integer`.'],
    'Everything from outside is text and may be anything. Check it at the door, answer with a status that says whose mistake it is.', { difficulty: 'easy' }),
  M('kc-c10-count', ['sinatra', 'state', 'instance-variables'], 'Where Did the Count Go?', 'This surprises everybody who builds the first counter on a web page.',
    'Three visitors open the page one after the other. What do they see?', rb`
require "sinatra"

get "/" do
  @visitors = (@visitors || 0) + 1
  "You are visitor number #{@visitors}"
end
`,
    ['1, 1, 1', '1, 2, 3', '3, 3, 3', 'An error, because `@visitors` is `nil`'],
    ['To which object does `@visitors` belong?', 'Sinatra makes a new object for every request.'],
    'For every request, Sinatra makes a new object, and with it all `@` variables are new. That\'s good: visitors never see the data of others. What should last belongs into a database.'),
  C('c10-booking', ['sinatra', 'validation', 'rest'], 'Bookings Over HTTP', 'Creating, reading and deleting with the right status: this is what the other side of the line relies on.',
    'Build an API for bookings, stored in memory:\n\n| Request | Answer |\n|---|---|\n| `POST /bookings` with `{"guest": "Mani", "nights": 2}` | **201** with `{"id":1,"guest":"Mani","nights":2}` and the header `Location: /bookings/1` |\n| `GET /bookings/1` | 200 or 404 |\n| `DELETE /bookings/1` | **204**, or 404 if it isn\'t there |\n\nIDs count up from 1 and are never used twice. Cut the spaces around the name.\n\n- Text that is no JSON, or no object: **400** with `{"error":"not JSON"}`\n- Wrong values: **422** with all mistakes at once: `{"errors":["guest is missing","nights must be 1 to 30"]}`. The order is as here. `nights` must be a number and not a text.\n\nA 404 has the body `{"error":"not found"}`.',
    rb`
# try: POST /bookings {"guest": "Mani", "nights": 2}
# try: GET /bookings/1
# try: POST /bookings {"nights": 99}
require "sinatra"
require "json"

before { content_type :json }

# Your code here
`, rb`
# try: POST /bookings {"guest": "Mani", "nights": 2}
# try: GET /bookings/1
# try: POST /bookings {"nights": 99}
require "sinatra"
require "json"

BOOKINGS = {}
COUNTER = [0]

before { content_type :json }

helpers do
  def fail_with(status, body) = halt(status, body.to_json)

  def booking = BOOKINGS[params[:id]] || fail_with(404, { error: "not found" })
end

post "/bookings" do
  input = begin
    JSON.parse(request.body.read)
  rescue JSON::ParserError
    nil
  end
  fail_with(400, { error: "not JSON" }) unless input.is_a?(Hash)

  guest, nights = input.values_at("guest", "nights")
  errors = []
  errors << "guest is missing" unless guest.is_a?(String) && !guest.strip.empty?
  errors << "nights must be 1 to 30" unless nights.is_a?(Integer) && nights.between?(1, 30)
  fail_with(422, { errors: errors }) if errors.any?

  id = COUNTER[0] += 1
  BOOKINGS[id.to_s] = { id: id, guest: guest.strip, nights: nights }
  headers "Location" => "/bookings/#{id}"
  status 201
  BOOKINGS[id.to_s].to_json
end

get("/bookings/:id") { booking.to_json }

delete "/bookings/:id" do
  BOOKINGS.delete(booking[:id].to_s)
  status 204
end
`,
    [W('make and read', [['POST', '/bookings', { guest: ' Mani ', nights: 2 }], ['GET', '/bookings/1']], ['201 {"id":1,"guest":"Mani","nights":2}', '200 {"id":1,"guest":"Mani","nights":2}']), W('the address of the new one', [['POST', '/bookings', { guest: 'A', nights: 1 }], ['POST', '/bookings', { guest: 'B', nights: 30 }]], ['201 [/bookings/1] {"id":1,"guest":"A","nights":1}', '201 [/bookings/2] {"id":2,"guest":"B","nights":30}'], { header: 'Location' }),
      W('delete', [['POST', '/bookings', { guest: 'A', nights: 1 }], ['DELETE', '/bookings/1'], ['DELETE', '/bookings/1'], ['GET', '/bookings/1'], ['POST', '/bookings', { guest: 'B', nights: 1 }]], ['201 {"id":1,"guest":"A","nights":1}', '204', '404 {"error":"not found"}', '404 {"error":"not found"}', '201 {"id":2,"guest":"B","nights":1}']),
      W('wrong values', [['POST', '/bookings', {}], ['POST', '/bookings', { guest: ' ', nights: 31 }], ['POST', '/bookings', { guest: 'A', nights: 0 }], ['POST', '/bookings', { guest: 'A', nights: '2' }], ['POST', '/bookings', { guest: 5, nights: 2 }]], ['422 {"errors":["guest is missing","nights must be 1 to 30"]}', '422 {"errors":["guest is missing","nights must be 1 to 30"]}', '422 {"errors":["nights must be 1 to 30"]}', '422 {"errors":["nights must be 1 to 30"]}', '422 {"errors":["guest is missing"]}']),
      W('no JSON', [['POST', '/bookings', '{oops'], ['POST', '/bookings', '[1]'], ['POST', '/bookings', '']], ['400 {"error":"not JSON"}', '400 {"error":"not JSON"}', '400 {"error":"not JSON"}']), W('a mistake uses up no number', [['POST', '/bookings', {}], ['POST', '/bookings', { guest: 'A', nights: 1 }]], ['422 {"errors":["guest is missing","nights must be 1 to 30"]}', '201 {"id":1,"guest":"A","nights":1}'])],
    ['`JSON.parse(request.body.read)`, with a `rescue` for `JSON::ParserError`.', 'Collect the mistakes in a list and answer at the end.', 'If the new id is `bookings.size + 1`, a number comes back after deleting. Count separately.', '`status 201` sets the status, `headers "Location" => "..."` a header.'],
    '400 means "I can\'t read this", 422 "I can read it, but it makes no sense". Who sees all mistakes at once has to correct only once.', { difficulty: 'hard' }),
  C('c10-guard', ['rack', 'middleware'], 'The Guard at the Gate', 'Rails, Sinatra and all their helpers speak the same simple language: Rack. Who knows it can look behind all of them.',
    'The app stays as it is. Write a Rack middleware `Guard`, a class with `initialize(app, key:)` and `call(env)`:\n\n1. Every answer gets the header `x-house: Mist View`, also the errors.\n2. Everything under `/admin` needs the header `X-Key` with the right key. Otherwise **401** with the text `key needed`, and the app isn\'t called. `/administrator` is **not** under `/admin`.\n3. If the app raises an exception, the answer is **500** with the text `something went wrong`. The message goes to `env["rack.errors"]`, never to the visitor.',
    rb`
# try: GET /tea
# try: GET /admin/keys
# try: GET /admin/keys with X-Key: fog-42
require "rack"

class Guard
  # Your code here
end

app = lambda do |env|
  raise "the cellar is flooded" if env["PATH_INFO"] == "/cellar"

  [200, { "content-type" => "text/plain" }, ["you are at #{env["PATH_INFO"]}"]]
end

run Guard.new(app, key: "fog-42")
`, rb`
# try: GET /tea
# try: GET /admin/keys
# try: GET /admin/keys with X-Key: fog-42
require "rack"

class Guard
  def initialize(app, key:)
    @app = app
    @key = key
  end

  def call(env)
    status, headers, body = answer(env)
    [status, headers.merge("x-house" => "Mist View"), body]
  end

  private

  def answer(env)
    return text(401, "key needed") if env["PATH_INFO"].match?(%r{\A/admin(/|\z)}) && env["HTTP_X_KEY"] != @key

    @app.call(env)
  rescue StandardError => e
    env["rack.errors"].puts("#{e.class}: #{e.message}")
    text(500, "something went wrong")
  end

  def text(status, words) = [status, { "content-type" => "text/plain" }, [words]]
end

app = lambda do |env|
  raise "the cellar is flooded" if env["PATH_INFO"] == "/cellar"

  [200, { "content-type" => "text/plain" }, ["you are at #{env["PATH_INFO"]}"]]
end

run Guard.new(app, key: "fog-42")
`,
    [W('normal', [['GET', '/tea']], ['200 [Mist View] you are at /tea'], { header: 'X-House' }), W('the key', [['GET', '/admin/keys'], ['GET', '/admin'], ['GET', '/admin/keys', null, { 'X-Key': 'wrong' }], ['GET', '/admin/keys', null, { 'X-Key': 'fog-42' }]], ['401 [Mist View] key needed', '401 [Mist View] key needed', '401 [Mist View] key needed', '200 [Mist View] you are at /admin/keys'], { header: 'X-House' }), W('only looks similar', [['GET', '/administrator'], ['GET', '/tea/admin']], ['200 you are at /administrator', '200 you are at /tea/admin']),
      W('an exception', [['GET', '/cellar'], ['GET', '/tea']], ['500 [Mist View] something went wrong', '200 [Mist View] you are at /tea'], { header: 'X-House' })],
    ['An answer is a list of three: status, headers, body. The body is a list of texts.', '`env["PATH_INFO"]` is the path, `env["HTTP_X_KEY"]` the header `X-Key`.', 'Put 2 and 3 into a method of their own. Then 1 needs to be done only once.'],
    'A middleware has the same form as an app: it gets `env` and returns three things. So you can stack them like boxes.'),
  C('c10-page', ['erb', 'xss', 'html'], 'A Page Without a Hole', 'One forgotten `h`, and a stranger runs their program in the browser of your guests.',
    'The guest book is a normal HTML page. Complete the template and the route:\n\n- `GET /` shows for each entry `<li><b>NAME</b>: TEXT</li>`, the newest first, without other tags in the list. If `?q=` is given, only entries whose text contains it (big and small letters don\'t matter). Above it stands `<p>N entries for "QUERY"</p>`, without `q` or with an empty one `<p>N entries</p>`.\n- `POST /` with the form fields `name` and `text` adds an entry and sends the browser back to `/` with **303**. Without a name: `Guest`. Without a text, nothing is added, but it goes back as well.\n\nEverything that comes from visitors must be made safe with `h`. The entries stand line by line, so that one line holds one `<li>`.',
    rb`
# try: POST / name=Mani&text=Lovely+fog
# try: GET /
require "sinatra"
require "rack/utils"

ENTRIES = [["Leela", "The tea is great"]]

helpers do
  def h(text) = Rack::Utils.escape_html(text)
end

get "/" do
  # Your code here
  erb :book
end

__END__

@@book
<p>0 entries</p>
`, rb`
# try: POST / name=Mani&text=Lovely+fog
# try: GET /
require "sinatra"
require "rack/utils"

ENTRIES = [["Leela", "The tea is great"]]

helpers do
  def h(text) = Rack::Utils.escape_html(text)
end

get "/" do
  @query = params[:q].to_s
  @entries = ENTRIES.reverse.select { |_, text| text.downcase.include?(@query.downcase) }
  erb :book
end

post "/" do
  name, text = params.values_at(:name, :text).map { |value| value.to_s.strip }
  ENTRIES << [name.empty? ? "Guest" : name, text] unless text.empty?
  redirect "/", 303
end

__END__

@@book
<p><%= @entries.size %> entries<% unless @query.empty? %> for "<%= h @query %>"<% end %></p>
<% @entries.each do |name, text| %>
<li><b><%= h name %></b>: <%= h text %></li>
<% end %>
`,
    [T('the first page', 'Page.send_all([{ "method" => "GET", "url" => "/", "headers" => {} }])[0][0][:out].lines.map(&:strip).reject(&:empty?)', '["<p>1 entries</p>", "<li><b>Leela</b>: The tea is great</li>"]'), T('a new entry', 'a = Page.send_all([{ "method" => "POST", "url" => "/", "headers" => {}, "body" => "name=Mani&text=Lovely+fog" }, { "method" => "GET", "url" => "/", "headers" => {} }])[0]; [a[0][:status], a[0][:headers]["Location"][/\\/\\z/], a[1][:out].scan(/<li>.*<\\/li>/)]', '[303, "/", ["<li><b>Mani</b>: Lovely fog</li>", "<li><b>Leela</b>: The tea is great</li>"]]'),
      T('dangerous entries', 'a = Page.send_all([{ "method" => "POST", "url" => "/", "headers" => {}, "body" => "name=%3Ci%3EX&text=%3Cscript%3Ealert(1)%3C/script%3E" }, { "method" => "GET", "url" => "/", "headers" => {} }])[0]; a[1][:out][/<li>.*<\\/li>/]', '"<li><b>&lt;i&gt;X</b>: &lt;script&gt;alert(1)&lt;/script&gt;</li>"'),
      T('searching', 'g = ->(q) { Page.send_all([{ "method" => "GET", "url" => "/?q=" + q, "headers" => {} }])[0][0][:out].lines.map(&:strip).reject(&:empty?) }; [g["TEA"], g["fog"], g[""]]', '[["<p>1 entries for \\"TEA\\"</p>", "<li><b>Leela</b>: The tea is great</li>"], ["<p>0 entries for \\"fog\\"</p>"], ["<p>1 entries</p>", "<li><b>Leela</b>: The tea is great</li>"]]'),
      T('a dangerous search', 'Page.send_all([{ "method" => "GET", "url" => "/?q=%3Cscript%3E", "headers" => {} }])[0][0][:out].include?("<script>")', 'false'), T('empty fields', 'a = Page.send_all([{ "method" => "POST", "url" => "/", "headers" => {}, "body" => "name=&text=hi" }, { "method" => "POST", "url" => "/", "headers" => {}, "body" => "name=Ravi&text=+" }, { "method" => "GET", "url" => "/", "headers" => {} }])[0]; [a[1][:status], a[2][:out].scan(/<b>(.*?)<\\/b>/).flatten]', '[303, ["Guest", "Leela"]]')],
    ['`<%= h name %>` prints safely, `<% entries.each do |name, text| %> ... <% end %>` repeats.', 'What you store in an `@` variable in the route, the template can use.', '`redirect "/", 303` sends the browser to the page. Then a reload doesn\'t send the form a second time.', 'The search text also comes from the visitor and stands on the page.'],
    'Escape when you **print**, everywhere, and store the text as it came. In Rails, `<%= %>` does it by itself. In Sinatra, you must think of it.', { difficulty: 'hard' }),

  // ---------- 11 Database and Login ----------
  M('kc-c11-inject', ['sql', 'injection', 'security'], 'What the Visitor Types', 'This hole is older than Ruby and still empties whole databases.',
    'A visitor types the name of a guest. Which line is safe?', '',
    ['`db.execute("SELECT * FROM guests WHERE name = ?", [params[:name]])`', '`db.execute("SELECT * FROM guests WHERE name = \'#{params[:name]}\'")`', '`db.execute("SELECT * FROM guests WHERE name = \'" + params[:name].strip + "\'")`', '`db.execute("SELECT * FROM guests WHERE name = \'#{h(params[:name])}\'")`'],
    ['What happens with the name `x\' OR \'1\'=\'1`?', 'In which line do the command and the value travel separately?'],
    'With `?`, the value travels separately and can never become a command. `h` protects HTML pages, not databases. In ActiveRecord it is `where(name: params[:name])`.'),
  C('c11-report', ['sql', 'join', 'group-by'], 'Ask Once, Get Everything', 'A hundred small queries are slower than a big one, every time.',
    'The tables `rooms` and `stays` are ready (see `open_house`). Write `occupancy(db)`. It returns for **every** room a line `[name, nights, guests]`:\n\n- `nights`: the sum of the nights, `guests`: how many **different** guests. Cancelled stays (`cancelled` is 1) don\'t count.\n- Rooms without a stay have `0, 0`.\n- The most nights first, equal ones by name.\n\nDo it with **one** query.',
    HOTEL_DB + rb`

def occupancy(db)
  # Your code here
end

occupancy(open_house).each { |row| p row }
`, HOTEL_DB + rb`

def occupancy(db)
  db.execute(<<~SQL)
    SELECT rooms.name, COALESCE(SUM(stays.nights), 0) AS nights, COUNT(DISTINCT stays.guest)
    FROM rooms
    LEFT JOIN stays ON stays.room_id = rooms.id AND stays.cancelled = 0
    GROUP BY rooms.id
    ORDER BY nights DESC, rooms.name
  SQL
end

occupancy(open_house).each { |row| p row }
`,
    [T('the example', 'occupancy(open_house)', '[["Fern", 7, 2], ["Mist", 7, 1], ["Attic", 2, 1], ["Cellar", 0, 0]]'), T('the same guest twice', 'db = open_house; db.execute("INSERT INTO stays (room_id, guest, nights) VALUES (4, \'Mani\', 1), (4, \'Mani\', 1)"); occupancy(db).last(2)', '[["Attic", 2, 1], ["Cellar", 2, 1]]'), T('only cancelled', 'db = open_house; db.execute("UPDATE stays SET cancelled = 1"); occupancy(db).map(&:last)', '[0, 0, 0, 0]'),
      T('one query', 'db = open_house; n = 0; db.define_singleton_method(:execute) { |*a, &b| n += 1; super(*a, &b) }; occupancy(db); n', '1')],
    ['`LEFT JOIN` keeps the rooms without a stay.', 'Where must `cancelled = 0` stand? In `WHERE` it throws out the rooms without stays again.', '`COALESCE(SUM(x), 0)` makes a 0 out of nothing. `COUNT(DISTINCT x)` counts each value once.'],
    'The condition on the joined table belongs into `ON`. In `WHERE`, the `NULL` of an empty room would never be equal to 0, and the room would disappear.'),
  C('c11-money', ['transaction', 'sql', 'exceptions'], 'All or Nothing', 'The money is gone and there is no booking. That must never happen, not even when the power fails in between.',
    'Write `book(db, guest, room, night, price)`. It takes the price from the guest and writes the booking. Either **both** happen or nothing. It returns:\n\n- `:booked`\n- `:taken` if the room is already booked for this night\n- `:too_little_money` if the guest has less than `price`. The table forbids values below 0.\n- `:unknown_guest` if there is no such guest\n\nIf more than one is true, the first one in the order unknown, money, taken counts.',
    WALLET_DB + rb`

def book(db, guest, room, night, price)
  # Your code here
end

db = open_wallets
p book(db, "Mani", 7, "2027-01-01", 900)
p db.execute("SELECT * FROM guests")
`, WALLET_DB + rb`

def book(db, guest, room, night, price)
  db.transaction do
    db.execute("UPDATE guests SET rupees = rupees - ? WHERE name = ?", [price, guest])
    return :unknown_guest if db.changes.zero?

    db.execute("INSERT INTO bookings VALUES (?, ?, ?)", [room, night, guest])
  end
  :booked
rescue SQLite3::ConstraintException => e
  e.message.include?("UNIQUE") ? :taken : :too_little_money
end

db = open_wallets
p book(db, "Mani", 7, "2027-01-01", 900)
p db.execute("SELECT * FROM guests")
`,
    [T('it works', 'db = open_wallets; [book(db, "Mani", 7, "2027-01-01", 900), db.get_first_value("SELECT rupees FROM guests WHERE name = \'Mani\'"), db.execute("SELECT * FROM bookings WHERE guest = \'Mani\'")]', '[:booked, 1100, [[7, "2027-01-01", "Mani"]]]'), T('the last rupee', 'db = open_wallets; [book(db, "Mani", 1, "2027-01-01", 2000), db.get_first_value("SELECT rupees FROM guests WHERE name = \'Mani\'")]', '[:booked, 0]'),
      T('taken: the money stays', 'db = open_wallets; [book(db, "Mani", 7, "2027-01-02", 900), db.get_first_value("SELECT rupees FROM guests WHERE name = \'Mani\'"), db.get_first_value("SELECT COUNT(*) FROM bookings")]', '[:taken, 2000, 1]'), T('too little money: no booking', 'db = open_wallets; [book(db, "Mani", 1, "2027-01-01", 2001), db.get_first_value("SELECT rupees FROM guests WHERE name = \'Mani\'"), db.get_first_value("SELECT COUNT(*) FROM bookings")]', '[:too_little_money, 2000, 1]'),
      T('nobody knows them', 'db = open_wallets; [book(db, "Ravi", 7, "2027-01-02", 9000), db.get_first_value("SELECT COUNT(*) FROM bookings")]', '[:unknown_guest, 1]'), T('both wrong', 'db = open_wallets; book(db, "Mani", 7, "2027-01-02", 9000)', ':too_little_money'), T('it goes on afterwards', 'db = open_wallets; book(db, "Mani", 7, "2027-01-02", 900); book(db, "Ravi", 1, "x", 1); [book(db, "Mani", 7, "2027-01-03", 900), book(db, "Leela", 7, "2027-01-04", 900)]', '[:booked, :booked]')],
    ['`db.transaction do ... end` takes everything back when an exception flies out of it.', 'The table itself refuses: a value below 0 and a double booking raise a `SQLite3::ConstraintException`. Its message says which one.', '`db.changes` says how many rows the last command has changed.', 'Do the money first. Then the order of the answers is right by itself.'],
    'The rules stand in the table (`CHECK`, `UNIQUE`), so no program can break them, not even two at the same moment. Asking first and writing afterwards would leave a gap between the two.', { difficulty: 'hard' }),
  C('c11-secret', ['passwords', 'openssl', 'security'], 'Passwords That Nobody Can Read', 'If your database is stolen one day, this method decides how bad it gets.',
    'Write two methods:\n\n- `hash_password(password)` returns a text `salt$key`, both as hex. The salt: 16 random bytes, new each time. The key: 32 bytes from `OpenSSL::KDF.pbkdf2_hmac` with `sha256` and `ROUNDS` rounds.\n- `password?(password, stored)` answers `true` or `false`. A broken `stored`, also `nil`, gives `false`, never an exception. Compare in a way that always takes the same time.',
    rb`
require "openssl"
require "securerandom"

ROUNDS = 1000 # for this page. On a server 600000

def hash_password(password)
  # Your code here
end

def password?(password, stored)
  password == stored
end

stored = hash_password("ginger")
p password?("ginger", stored), password?("Ginger", stored)
`, rb`
require "openssl"
require "securerandom"

ROUNDS = 1000 # for this page. On a server 600000

def key_for(password, salt)
  OpenSSL::KDF.pbkdf2_hmac(password, salt: [salt].pack("H*"), iterations: ROUNDS, length: 32, hash: "sha256").unpack1("H*")
end

def hash_password(password)
  salt = SecureRandom.hex(16)
  "#{salt}$#{key_for(password, salt)}"
end

def password?(password, stored)
  salt, key = stored.to_s.split("$")
  return false unless salt&.match?(/\A\h{32}\z/) && key&.match?(/\A\h{64}\z/)

  OpenSSL.fixed_length_secure_compare(key_for(password, salt), key)
end

stored = hash_password("ginger")
p password?("ginger", stored), password?("Ginger", stored)
`,
    [T('right and wrong', 's = hash_password("ginger"); [password?("ginger", s), password?("Ginger", s), password?("", s)]', '[true, false, false]'), T('the form', 'hash_password("x").match?(/\\A\\h{32}\\$\\h{64}\\z/)', 'true'), T('a new salt each time', 'Array.new(5) { hash_password("x")[0, 32] }.uniq.size', '5'), T('the password isn\'t in it', 's = hash_password("ginger"); [s.include?("ginger"), s.include?("ginger".unpack1("H*"))]', '[false, false]'),
      T('a hash from another program', 'password?("tea", "000102030405060708090a0b0c0d0e0f$" + OpenSSL::KDF.pbkdf2_hmac("tea", salt: (0..15).to_a.pack("C*"), iterations: ROUNDS, length: 32, hash: "sha256").unpack1("H*"))', 'true'), T('broken texts', '["", "abc", "a$b", "$", nil, "ginger", "00" * 16 + "$"].map { |s| password?("ginger", s) }.uniq', '[false]'), T('letters from everywhere', 'password?("இஞ்சி", hash_password("இஞ்சி"))', 'true')],
    ['`SecureRandom.hex(16)` gives 16 random bytes as 32 hex signs. `[text].pack("H*")` makes bytes out of it again, `bytes.unpack1("H*")` the other way round.', 'To check, take the salt out of the stored text, calculate the key again and compare.', '`OpenSSL.fixed_length_secure_compare(a, b)` wants two texts of the same length. So check the form first.'],
    'Salt against ready-made tables, many rounds against fast guessing. In a real project, take the gem `bcrypt` or `has_secure_password` in Rails. Now you know what they do.', { difficulty: 'hard' }),
  C('c11-login', ['sessions', 'cookies', 'sinatra'], 'Come In With a Cookie', 'After this task you know what really happens when you press "Log in".',
    'The user `mani` with the password `ginger` exists already. Build:\n\n| Request | Answer |\n|---|---|\n| `POST /login` with the form fields `user` and `password` | 200 with the text `welcome mani` and a cookie `sid` |\n| wrong user **or** password | 401 `wrong user or password`, the same text for both |\n| `GET /me` | 200 `mani` with a valid cookie, else 401 `please log in` |\n| `POST /logout` | 204. After it, the old cookie is worth nothing |\n\nThe cookie holds only a random text with 64 hex signs. It is `HttpOnly`, `Secure`, `SameSite=Lax` and has the path `/`. Who it belongs to is known only by the server.',
    rb`
# try: GET /me
# try: POST /login user=mani&password=ginger
# try: GET /me
# try: POST /logout
# try: GET /me
require "sinatra"
require "securerandom"

SESSIONS = {} # random text => user

def known?(user, password) = user == "mani" && password == "ginger" # think of password? here

# Your code here
`, rb`
# try: GET /me
# try: POST /login user=mani&password=ginger
# try: GET /me
# try: POST /logout
# try: GET /me
require "sinatra"
require "securerandom"

SESSIONS = {} # random text => user

def known?(user, password) = user == "mani" && password == "ginger" # think of password? here

post "/login" do
  halt 401, "wrong user or password" unless known?(params[:user], params[:password])

  sid = SecureRandom.hex(32)
  SESSIONS[sid] = params[:user]
  response.set_cookie("sid", value: sid, path: "/", httponly: true, secure: true, same_site: :lax)
  "welcome #{params[:user]}"
end

get "/me" do
  SESSIONS[request.cookies["sid"]] || halt(401, "please log in")
end

post "/logout" do
  SESSIONS.delete(request.cookies["sid"])
  response.delete_cookie("sid", path: "/")
  status 204
end
`,
    [W('log in and ask', [['GET', '/me'], ['POST', '/login', 'user=mani&password=ginger'], ['GET', '/me']], ['401 please log in', '200 welcome mani', '200 mani']), W('wrong ones', [['POST', '/login', 'user=mani&password=tea'], ['POST', '/login', 'user=ravi&password=ginger'], ['POST', '/login', ''], ['GET', '/me']], ['401 wrong user or password', '401 wrong user or password', '401 wrong user or password', '401 please log in']),
      W('log out, and the old cookie is dead', [['POST', '/login', 'user=mani&password=ginger'], ['POST', '/logout'], ['GET', '/me'], ['GET', '/me', null, { Cookie: 'sid=$sid' }]], ['200 welcome mani', '204', '401 please log in', '401 please log in']), W('an invented cookie', [['GET', '/me', null, { Cookie: 'sid=mani' }], ['GET', '/me', null, { Cookie: 'sid=' }]], ['401 please log in', '401 please log in']),
      T('the cookie', 'c = Page.send_all([{ "method" => "POST", "url" => "/login", "headers" => {}, "body" => "user=mani&password=ginger" }])[0][0][:headers]["Set-Cookie"].downcase; [c.match?(/\\Asid=\\h{64};/), c.include?("httponly"), c.include?("secure"), c.include?("samesite=lax"), c.match?(/path=\\/(;|\\z)/)]', '[true, true, true, true, true]'), T('new each time', 'l = { "method" => "POST", "url" => "/login", "headers" => {}, "body" => "user=mani&password=ginger" }; Page.send_all([l, l])[0].map { |a| a[:headers]["Set-Cookie"][/sid=(\\h+)/, 1] }.uniq.size', '2')],
    ['`SecureRandom.hex(32)` gives 64 hex signs.', '`response.set_cookie("sid", value: ..., httponly: true, secure: true, same_site: :lax, path: "/")`', '`request.cookies["sid"]` reads it. Then look into `SESSIONS`.', 'For the logout, it isn\'t enough to delete the cookie in the browser. Somebody might have a copy.'],
    'The cookie is only a ticket number. The server decides what it is worth, and can make it worthless at any time.'),

  // ---------- 12 Build It Alone ----------
  C('c12-year', ['project', 'files', 'cli'], 'Project 1: The Year in Numbers', 'A small tool for the command line, from the empty file to the exit code.',
    'The program gets the name of a file as its first argument: `ARGV[0]`. The lines look like this, with a head line:\n\n```\narrive,nights,room,rupees\n2026-03-14,2,Fern,1800\n```\n\nPrint one line for each month in which guests arrived, from January to December, and then a sum:\n\n```\n2026-03   3 stays     7 nights    5400 rupees  best: Mist\n2026-04   1 stay      1 night      900 rupees  best: Fern\ntotal: 4 stays, 6300 rupees, 2 lines skipped\n```\n\n- Stays and nights: the number right in 3 places, then a space and the word filled up to 7 places (`stay`, `stays`, `night`, `nights`). Rupees: right in 7 places.\n- `best` is the room with the most rupees in this month. Equal ones: the first in the alphabet.\n- Lines are skipped if there aren\'t 4 parts, if the date doesn\'t exist (`2026-02-30`), if nights is not a whole number from 1, rupees not a whole number from 0, or if the room is empty. Empty lines are ignored and not counted.\n- Without an argument, print `usage: year <file>` and end with exit code **2**. If the file doesn\'t exist: `no such file: x.csv` and exit code **1**.\n\nMonths of different years are different lines, the older first.\n\nFor **Run**, the line `# args: march.csv` fills `ARGV`, and this small file is there.',
    rb`
# args: march.csv

# Your code here
`, rb`
# args: march.csv
require "date"

Stay = Struct.new(:arrive, :nights, :room, :rupees) do
  def month = arrive.strftime("%Y-%m")
end

def read_stay(line)
  parts = line.split(",", -1).map(&:strip)
  return unless parts.size == 4 && !parts[2].empty? && parts[0].match?(/\A\d{4}-\d\d-\d\d\z/)

  year, month, day = parts[0].split("-").map(&:to_i)
  nights = Integer(parts[1], 10, exception: false)
  rupees = Integer(parts[3], 10, exception: false)
  return unless Date.valid_date?(year, month, day) && nights&.positive? && rupees && rupees >= 0

  Stay.new(Date.new(year, month, day), nights, parts[2], rupees)
end

def count(number, word) = "#{number.to_s.rjust(3)} #{(number == 1 ? word : "#{word}s").ljust(7)}"

def month_line(month, stays)
  best = stays.group_by(&:room).min_by { |room, list| [-list.sum(&:rupees), room] }.first
  "#{month} #{count(stays.size, "stay")} #{count(stays.sum(&:nights), "night")}#{stays.sum(&:rupees).to_s.rjust(7)} rupees  best: #{best}"
end

file = ARGV[0]
if file.nil?
  puts "usage: year <file>"
  exit 2
end
unless File.file?(file)
  puts "no such file: #{file}"
  exit 1
end

lines = File.readlines(file, chomp: true).drop(1).reject { |line| line.strip.empty? }
stays = lines.filter_map { |line| read_stay(line) }
stays.group_by(&:month).sort.each { |month, list| puts month_line(month, list) }
puts "total: #{stays.size} #{stays.size == 1 ? "stay" : "stays"}, #{stays.sum(&:rupees)} rupees, #{lines.size - stays.size} lines skipped"
`,
    [O('the example', '', '2026-03   3 stays     7 nights    5400 rupees  best: Mist\n2026-04   1 stay      1 night      900 rupees  best: Fern\ntotal: 4 stays, 6300 rupees, 2 lines skipped', { args: ['x.csv'], files: { 'x.csv': 'arrive,nights,room,rupees\n2026-04-02,1,Fern,900\n2026-03-14,2,Fern,1800\nbad\n2026-03-01,3,Mist,2000\n2026-02-30,1,Mist,5\n2026-03-31,2,Mist,1600\n' } }),
      O('two years', '', '2025-12   1 stay      1 night        5 rupees  best: A\n2026-01   1 stay      1 night        5 rupees  best: A\ntotal: 2 stays, 10 rupees, 0 lines skipped', { args: ['y.csv'], files: { 'y.csv': 'arrive,nights,room,rupees\n2026-01-01,1,A,5\n\n2025-12-31,1,A,5\n' } }),
      O('equal rooms', '', '2026-01   2 stays     2 nights      10 rupees  best: A\ntotal: 2 stays, 10 rupees, 0 lines skipped', { args: ['y.csv'], files: { 'y.csv': 'arrive,nights,room,rupees\n2026-01-01,1,B,5\n2026-01-02,1,A,5' } }),
      O('every kind of bad line', '', '2026-01   1 stay     10 nights       0 rupees  best: A\ntotal: 1 stay, 0 rupees, 8 lines skipped', { args: ['y.csv'], files: { 'y.csv': 'arrive,nights,room,rupees\n2026-01-01,010,A,0\n2026-1-1,1,A,5\n2026-01-01,0,A,5\n2026-01-01,1.5,A,5\n2026-01-01,1,,5\n2026-01-01,1,A,-5\n2026-01-01,1,A\n2026-01-01,1,A,5,\n2026-13-01,1,A,5\n' } }),
      O('nothing in it', '', 'total: 0 stays, 0 rupees, 0 lines skipped', { args: ['y.csv'], files: { 'y.csv': 'arrive,nights,room,rupees\n' } }), O('no argument', '', 'usage: year <file>', { code: 2 }), O('no file', '', 'no such file: z.csv', { args: ['z.csv'], code: 1 })],
    [], 'Read, check, calculate, print: four small methods. Only the last lines know that there is a command line.', { assessment: true, difficulty: 'hard', demoFiles: { 'march.csv': 'arrive,nights,room,rupees\n2026-03-14,2,Fern,1800\n2026-03-20,3,Mist,2700\n2026-02-30,1,Fern,900\n2026-04-02,1,Fern,900\n' } }),
  C('c12-book', ['project', 'classes', 'dates'], 'Project 2: The Booking Book', 'The heart of every hotel, every car rental and every doctor\'s practice.',
    'Write the class `BookingBook`. `BookingBook.new(rooms, today: -> { Date.today })` gets a hash like `{ "Fern" => 2, "Mist" => 4 }`: names and beds. `today` is a lambda that gives the current date.\n\n- `book(guest, from, to, people)`: `from` and `to` are dates, `to` is the day of leaving. It takes the **smallest** room that is big enough and free for all nights. Equal size: the first in the alphabet. It returns a number like `"B1"`, `"B2"`... If there is no room, it returns `nil`, and no number is used up.\n- Raise an `ArgumentError` if `to` isn\'t after `from`, `from` lies in the past, or `people` is below 1.\n- `cancel(number)`: frees the room and returns `true`. For an unknown or cancelled number, or if the stay has already begun (`from` is today or earlier), it returns `false`.\n- `room(number)`: the name of the room, or `nil`.\n- `free(from, to)`: a sorted list with the names of all rooms that are free for all nights.\n- `plan(date)`: a hash `{ "Fern" => "Mani" }` with the guests who sleep there in this night, sorted by room.\n\nWho leaves on the 5th makes the room free for somebody who comes on the 5th.',
    rb`
require "date"

class BookingBook
  # Your code here
end
`, rb`
require "date"

class BookingBook
  Booking = Data.define(:guest, :room, :nights)

  def initialize(rooms, today: -> { Date.today })
    @rooms = rooms.dup
    @today = today
    @bookings = {}
    @count = 0
  end

  def book(guest, from, to, people)
    raise ArgumentError, "to must be after from" unless to > from
    raise ArgumentError, "from lies in the past" if from < @today.call
    raise ArgumentError, "at least one person" if people < 1

    room = free(from, to).select { |name| @rooms[name] >= people }.min_by { |name| [@rooms[name], name] }
    return unless room

    number = "B#{@count += 1}"
    @bookings[number] = Booking.new(guest:, room:, nights: from...to)
    number
  end

  def cancel(number)
    booking = @bookings[number]
    return false if booking.nil? || booking.nights.begin <= @today.call

    @bookings.delete(number)
    true
  end

  def room(number) = @bookings[number]&.room

  def free(from, to)
    taken = @bookings.values.select { |b| b.nights.begin < to && from < b.nights.end }.map(&:room)
    (@rooms.keys - taken).sort
  end

  def plan(date) = @bookings.values.select { |b| b.nights.cover?(date) }.map { |b| [b.room, b.guest] }.sort.to_h
end

book = BookingBook.new({ "Fern" => 2, "Mist" => 4 }, today: -> { Date.new(2027, 1, 1) })
p book.book("Mani", Date.new(2027, 1, 2), Date.new(2027, 1, 5), 2)
`,
    [T('the smallest room', 'b = BookingBook.new({ "Mist" => 2, "Fern" => 4 }, today: -> { Date.new(2027, 1, 1) }); d = ->(n) { Date.new(2027, 1, n) }; r = Array.new(3) { b.book("G", d[2], d[5], 2) }; [r, b.room("B1"), b.room("B2"), b.room("B9")]', '[["B1", "B2", nil], "Mist", "Fern", nil]'),
      T('leaving and coming on the same day', 'b = BookingBook.new({ "Fern" => 2 }, today: -> { Date.new(2027, 1, 1) }); d = ->(n) { Date.new(2027, 1, n) }; [[5, 7], [7, 9], [3, 5], [4, 6], [1, 20], [6, 7]].map { |x, y| b.book("G", d[x], d[y], 1) }', '["B1", "B2", "B3", nil, nil, nil]'),
      T('people', 'b = BookingBook.new({ "B" => 3, "A" => 3, "C" => 1 }, today: -> { Date.new(2027, 1, 1) }); d = ->(n) { Date.new(2027, 1, n) }; [b.book("G", d[2], d[3], 4), b.book("G", d[2], d[3], 2), b.room("B1")]', '[nil, "B1", "A"]'),
      T('impossible', 'b = BookingBook.new({ "Fern" => 2 }, today: -> { Date.new(2027, 1, 3) }); d = ->(n) { Date.new(2027, 1, n) }; [[5, 5, 1], [6, 5, 1], [2, 5, 1], [5, 6, 0]].map { |x, y, n| b.book("G", d[x], d[y], n) rescue $!.class } << b.book("G", d[3], d[4], 1)', '[ArgumentError, ArgumentError, ArgumentError, ArgumentError, "B1"]'),
      T('cancelling', 'day = 1; b = BookingBook.new({ "Fern" => 2 }, today: -> { Date.new(2027, 1, day) }); d = ->(n) { Date.new(2027, 1, n) }; b.book("A", d[2], d[4], 1); r = [b.cancel("B1"), b.cancel("B1"), b.cancel("B7"), b.room("B1"), b.book("B", d[2], d[4], 1)]; day = 2; r << b.cancel("B2")', '[true, false, false, nil, "B2", false]'),
      T('free and plan', 'b = BookingBook.new({ "Mist" => 4, "Fern" => 2, "Attic" => 1 }, today: -> { Date.new(2027, 1, 1) }); d = ->(n) { Date.new(2027, 1, n) }; b.book("Mani", d[2], d[5], 3); b.book("Leela", d[4], d[6], 2); [b.free(d[1], d[2]), b.free(d[4], d[5]), b.free(d[5], d[9]), b.plan(d[4]), b.plan(d[5]), b.plan(d[6])]', '[["Attic", "Fern", "Mist"], ["Attic"], ["Attic", "Mist"], {"Fern" => "Leela", "Mist" => "Mani"}, {"Fern" => "Leela"}, {}]')],
    [], 'Two stays overlap when each begins before the other ends. With this one sentence, all the borders are right. The lambda for today makes time testable.', { assessment: true, difficulty: 'hard' }),
  C('c12-tasks', ['project', 'sinatra', 'sqlite'], 'Project 3: The Task Board', 'Routes, checks and a database together. This is a real small backend.',
    'Build a web API for the tasks of the house. Store them in a SQLite database in memory (`SQLite3::Database.new(":memory:")`). A task looks like this:\n\n`{"id":1,"title":"Fix the lamp","room":7,"done":false}`\n\n| Request | Answer |\n|---|---|\n| `POST /tasks` with `title` and maybe `room` | 201 with the task. Without a room: `"room":null` |\n| `GET /tasks` | all tasks by id. `?done=true` or `?done=false` and `?room=7` can be combined |\n| `GET /tasks/1` | 200 or 404 |\n| `PATCH /tasks/1` with any of `title`, `room`, `done` | 200 with the changed task. What isn\'t sent stays |\n| `DELETE /tasks/1` | 204 or 404 |\n| `GET /stats` | `{"open":1,"done":2}` |\n\nErrors look like `{"error":"..."}`:\n\n- 400 `not JSON` for a body that is no JSON object\n- 422 `title is missing`: not there, not a text, or only spaces. For `PATCH` only if `title` is sent. Titles are cut at both ends.\n- 422 `room must be a number` if `room` is sent and is neither a whole number nor `null`\n- 422 `done must be true or false` if `done` is sent and is something else (only for `PATCH`)\n- 404 `not found`, checked before everything else\n\nThe first mistake in this order counts. All answers are JSON.',
    rb`
# try: POST /tasks {"title": "Fix the lamp", "room": 7}
# try: GET /tasks
require "sinatra"
require "sqlite3"
require "json"

# Your code here
`, rb`
# try: POST /tasks {"title": "Fix the lamp", "room": 7}
# try: PATCH /tasks/1 {"done": true}
# try: GET /tasks
# try: GET /stats
require "sinatra"
require "sqlite3"
require "json"

DB = SQLite3::Database.new(":memory:", results_as_hash: true)
DB.execute("CREATE TABLE tasks (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, room INTEGER, done INTEGER NOT NULL DEFAULT 0)")

before { content_type :json }

helpers do
  def fail_with(status, text) = halt(status, { error: text }.to_json)

  def shape(row) = { id: row["id"], title: row["title"], room: row["room"], done: row["done"] == 1 }

  def task(id) = DB.execute("SELECT * FROM tasks WHERE id = ?", [id.to_s]).first&.then { |row| shape(row) } || fail_with(404, "not found")

  def input
    data = JSON.parse(request.body.read)
    data.is_a?(Hash) ? data : fail_with(400, "not JSON")
  rescue JSON::ParserError
    fail_with(400, "not JSON")
  end

  def check(data, title_needed:)
    title = data["title"]
    if title_needed || data.key?("title")
      fail_with(422, "title is missing") unless title.is_a?(String) && !title.strip.empty?
    end
    fail_with(422, "room must be a number") unless data["room"].nil? || data["room"].is_a?(Integer)
  end
end

post "/tasks" do
  data = input
  check(data, title_needed: true)
  DB.execute("INSERT INTO tasks (title, room) VALUES (?, ?)", [data["title"].strip, data["room"]])
  status 201
  task(DB.last_insert_row_id).to_json
end

get "/tasks" do
  where = ["1 = 1"]
  values = []
  if %w[true false].include?(params[:done])
    where << "done = ?"
    values << (params[:done] == "true" ? 1 : 0)
  end
  if params[:room]
    where << "room = ?"
    values << params[:room].to_i
  end
  DB.execute("SELECT * FROM tasks WHERE #{where.join(" AND ")} ORDER BY id", values).map { |row| shape(row) }.to_json
end

get("/tasks/:id") { task(params[:id]).to_json }

patch "/tasks/:id" do
  old = task(params[:id])
  data = input
  check(data, title_needed: false)
  fail_with(422, "done must be true or false") if data.key?("done") && ![true, false].include?(data["done"])

  fresh = old.merge(data.slice("title", "room", "done").transform_keys(&:to_sym))
  DB.execute("UPDATE tasks SET title = ?, room = ?, done = ? WHERE id = ?", [fresh[:title].strip, fresh[:room], fresh[:done] ? 1 : 0, old[:id]])
  task(old[:id]).to_json
end

delete "/tasks/:id" do
  DB.execute("DELETE FROM tasks WHERE id = ?", [task(params[:id])[:id]])
  status 204
end

get "/stats" do
  done = DB.get_first_value("SELECT COUNT(*) FROM tasks WHERE done = 1")
  { open: DB.get_first_value("SELECT COUNT(*) FROM tasks") - done, done: done }.to_json
end
`,
    [W('make and read', [['POST', '/tasks', { title: ' Fix the lamp ', room: 7 }], ['POST', '/tasks', { title: 'Buy tea' }], ['GET', '/tasks/2'], ['GET', '/tasks']], ['201 {"id":1,"title":"Fix the lamp","room":7,"done":false}', '201 {"id":2,"title":"Buy tea","room":null,"done":false}', '200 {"id":2,"title":"Buy tea","room":null,"done":false}', '200 [{"id":1,"title":"Fix the lamp","room":7,"done":false},{"id":2,"title":"Buy tea","room":null,"done":false}]']),
      W('changing only a part', [['POST', '/tasks', { title: 'A', room: 7 }], ['PATCH', '/tasks/1', { done: true }], ['PATCH', '/tasks/1', { title: ' B ', room: null }], ['PATCH', '/tasks/1', { done: false }], ['PATCH', '/tasks/1', {}]], ['201 {"id":1,"title":"A","room":7,"done":false}', '200 {"id":1,"title":"A","room":7,"done":true}', '200 {"id":1,"title":"B","room":null,"done":true}', '200 {"id":1,"title":"B","room":null,"done":false}', '200 {"id":1,"title":"B","room":null,"done":false}']),
      W('filters and numbers', [['POST', '/tasks', { title: 'A', room: 7 }], ['POST', '/tasks', { title: 'B', room: 7 }], ['POST', '/tasks', { title: 'C', room: 8 }], ['PATCH', '/tasks/1', { done: true }], ['GET', '/tasks?room=7&done=false'], ['GET', '/tasks?done=true'], ['GET', '/tasks?room=9'], ['GET', '/stats']], ['201 {"id":1,"title":"A","room":7,"done":false}', '201 {"id":2,"title":"B","room":7,"done":false}', '201 {"id":3,"title":"C","room":8,"done":false}', '200 {"id":1,"title":"A","room":7,"done":true}', '200 [{"id":2,"title":"B","room":7,"done":false}]', '200 [{"id":1,"title":"A","room":7,"done":true}]', '200 []', '200 {"open":2,"done":1}']),
      W('wrong values', [['POST', '/tasks', { room: 'x' }], ['POST', '/tasks', { title: ' ' }], ['POST', '/tasks', { title: 5 }], ['POST', '/tasks', { title: 'A', room: '7' }], ['POST', '/tasks', '[]'], ['POST', '/tasks', '{'], ['GET', '/tasks']], ['422 {"error":"title is missing"}', '422 {"error":"title is missing"}', '422 {"error":"title is missing"}', '422 {"error":"room must be a number"}', '400 {"error":"not JSON"}', '400 {"error":"not JSON"}', '200 []']),
      W('wrong changes', [['POST', '/tasks', { title: 'A' }], ['PATCH', '/tasks/1', { title: '' }], ['PATCH', '/tasks/1', { done: 'yes' }], ['PATCH', '/tasks/1', { done: null }], ['PATCH', '/tasks/9', '{'], ['GET', '/tasks/1']], ['201 {"id":1,"title":"A","room":null,"done":false}', '422 {"error":"title is missing"}', '422 {"error":"done must be true or false"}', '422 {"error":"done must be true or false"}', '404 {"error":"not found"}', '200 {"id":1,"title":"A","room":null,"done":false}']),
      W('deleting', [['POST', '/tasks', { title: 'A' }], ['DELETE', '/tasks/1'], ['DELETE', '/tasks/1'], ['GET', '/tasks/1'], ['GET', '/stats']], ['201 {"id":1,"title":"A","room":null,"done":false}', '204', '404 {"error":"not found"}', '404 {"error":"not found"}', '200 {"open":0,"done":0}']), W('nasty texts', [['POST', '/tasks', { title: "x'); DROP TABLE tasks; --" }], ['GET', '/tasks/1']], ['201 {"id":1,"title":"x\'); DROP TABLE tasks; --","room":null,"done":false}', '200 {"id":1,"title":"x\'); DROP TABLE tasks; --","room":null,"done":false}'])],
    [], 'The checks stand in one place, the database gets its values only through `?`, and one method decides how a task looks outside.', { assessment: true, difficulty: 'hard' }),
  M('kc-c12-threads', ['threads', 'race-condition', 'memory'], 'It Worked With One Guest', 'Many bugs wait for the day on which many people come at once.',
    'A Ruby web server answers several requests at the same time, each in a thread. This route works in every test. On the first day of the holidays, two guests get the last bed. Why?', rb`
post "/check_in" do
  halt 409, "full" if $free_beds < 1
  charge(params[:card])   # asks the bank, takes a second
  $free_beds -= 1
  "welcome"
end
`,
    ['Both threads see 1 free bed. Each asks the bank, and only then the number goes down', '`$free_beds` is `nil` in the second thread', 'Ruby can\'t subtract in two threads at all', '`halt` ends the wrong thread, so the first guest gets the answer that belongs to the second'],
    ['What happens during the second in which the bank is asked?', 'Between the question "is there a bed?" and the subtraction there is a gap.'],
    'The check and the change must be one step. Let the database decide: `UPDATE beds SET free = free - 1 WHERE free > 0` and look whether a row was changed. A `Mutex` helps only inside of one process, and servers run several.', { assessment: false })
];
