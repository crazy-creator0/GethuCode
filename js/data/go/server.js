/** Go track, chapters 9 to 12. */
import { M, S, C, T, B, O, W } from './kit.js';

const TICK = '`';
/** Go code with raw strings: ~ stands for the backtick. */
const G = s => s.replaceAll('~', TICK);

export const GO_SERVER = [
  // ---------- 9 Finding Bugs in Go ----------
  S('c9-trace', ['stack trace', 'panic'], 'Read the Crash', 'A stack trace names the place in ten seconds. Guessing takes an hour.',
    'The program has crashed with this message. Which line do you look at **first**?',
    'panic: runtime error: index out of range [3] with length 3\n\ngoroutine 1 [running]:\nmain.price(...)\n\tshop/price.go:12\nmain.total(...)\n\tshop/cart.go:31\nmain.main()\n\tshop/main.go:9', 4,
    ['Go prints the place of the crash first, and then who called it.', 'The line with the file and the number stands below the name of the function.'],
    'The crash was in `price.go`, line 12. If the code there is fine, the wrong index came from the caller: `cart.go`, line 31. That is how you walk down the list.'),
  C('c9-discount', ['range', 'debugging'], 'Fix It: The Discount That Does Nothing', 'No error, no crash, just no effect. Such bugs hide for months.',
    'Three things are wrong here:\n\n- `Discount` should lower the price of every item, but nothing changes.\n- `Cheapest` returns the wrong name for some lists. It should be the **first** of the cheapest ones, and `""` for an empty list.\n- `Percent` is always 0.\n\nWrite down what you expect, print what you get, and repair one bug after the other. The signatures stay as they are.',
    `import "fmt"

type Item struct {
	Name  string
	Paise int
}

// Discount lowers all prices by percent.
func Discount(items []Item, percent int) {
	for _, item := range items {
		item.Paise -= item.Paise * percent / 100
	}
}

// Cheapest returns the name of the cheapest item.
func Cheapest(items []Item) string {
	best := Item{}
	for _, item := range items {
		if item.Paise < best.Paise {
			best = item
		}
	}
	return best.Name
}

// Percent says how many percent part is of whole, without the digits after the dot.
func Percent(part, whole int) int {
	return part / whole * 100
}

func main() {
	items := []Item{{"ice", 500}, {"net", 90000}}
	Discount(items, 10)
	fmt.Println(items, Cheapest(items), Percent(1, 4))
}
`,
    `import "fmt"

type Item struct {
	Name  string
	Paise int
}

// Discount lowers all prices by percent.
func Discount(items []Item, percent int) {
	for i := range items {
		items[i].Paise -= items[i].Paise * percent / 100
	}
}

// Cheapest returns the name of the cheapest item.
func Cheapest(items []Item) string {
	if len(items) == 0 {
		return ""
	}
	best := items[0]
	for _, item := range items[1:] {
		if item.Paise < best.Paise {
			best = item
		}
	}
	return best.Name
}

// Percent says how many percent part is of whole, without the digits after the dot.
func Percent(part, whole int) int {
	if whole == 0 {
		return 0
	}
	return part * 100 / whole
}

func main() {
	items := []Item{{"ice", 500}, {"net", 90000}}
	Discount(items, 10)
	fmt.Println(items, Cheapest(items), Percent(1, 4))
}
`,
    [B('the prices change', 'items := []Item{{"ice", 500}, {"net", 90000}}\nDiscount(items, 10)\nreturn items', '[{Name:ice Paise:450} {Name:net Paise:81000}]'), T('the cheapest one', 'Cheapest([]Item{{"net", 900}, {"ice", 5}, {"rope", 50}})', '"ice"'), T('the first of the equal ones', 'Cheapest([]Item{{"a", 5}, {"b", 5}})', '"a"'),
      T('an empty list', 'Cheapest(nil)', '""'), T('a quarter', 'Percent(1, 4)', '25'), T('two thirds', 'Percent(2, 3)', '66'), T('nothing sold at all', 'Percent(0, 0)', '0')],
    ['`for _, item := range items` gives you a **copy** of each item.', 'With which price does `best` start? Can anything be cheaper?', '`1 / 4` with whole numbers is 0, and 0 times 100 stays 0.'],
    'A copy, a start value that was never real, and a division that cuts too early. All three compile without a word.'),
  S('c9-lock', ['mutex', 'defer'], 'The Lock Nobody Opens', 'The server works for days, and then every request hangs.',
    'After a while every call of `Take` waits forever. After which line does the function leave the door locked?',
    'func (s *Stock) Take(name string, n int) error {\n\ts.mu.Lock()\n\tif s.kilos[name] < n {\n\t\treturn ErrMissing\n\t}\n\ts.kilos[name] -= n\n\ts.mu.Unlock()\n\treturn nil\n}', 3,
    ['Follow every way out of the function.', 'On which way does nobody call `Unlock`?'],
    'With too little stock the function returns with a closed lock, and the next `Lock` waits forever. Write `defer s.mu.Unlock()` directly below `Lock()`. Then every way out opens it.'),
  C('c9-hang', ['goroutine leaks', 'channels', 'debugging'], 'Fix It: The Program That Gets Slower', 'Memory that grows slowly is hard to find. In Go it is mostly a goroutine that waits for something that never comes.',
    '`Search` asks several shelves for a name and returns the first shelf that has it. It has three problems:\n\n- When nobody has the name, it hangs.\n- After a hit, the other goroutines stay forever.\n- With no shelves at all, it hangs, too.\n\nRepair it. It should still ask all shelves at the same time and return `-1` when nobody has it. If more than one shelf has the name, any of them is fine.',
    `import (
	"fmt"
	"slices"
)

func Search(shelves [][]string, name string) int {
	found := make(chan int)
	for i, shelf := range shelves {
		go func() {
			if slices.Contains(shelf, name) {
				found <- i
			}
		}()
	}
	return <-found
}

func main() {
	fmt.Println(Search([][]string{{"net"}, {"rope", "ice"}}, "ice"))
}
`,
    `import (
	"fmt"
	"slices"
)

func Search(shelves [][]string, name string) int {
	found := make(chan int, len(shelves)) // room for every answer, so nobody hangs
	for i, shelf := range shelves {
		go func() {
			if slices.Contains(shelf, name) {
				found <- i
				return
			}
			found <- -1 // "not here" is an answer, too
		}()
	}
	for range shelves {
		if i := <-found; i >= 0 {
			return i
		}
	}
	return -1
}

func main() {
	fmt.Println(Search([][]string{{"net"}, {"rope", "ice"}}, "ice"))
}
`,
    [T('found', 'Search([][]string{{"net"}, {"rope", "ice"}}, "ice")', '1'), T('nobody has it', 'Search([][]string{{"net"}, {"rope"}}, "ice")', '-1'), T('no shelves', 'Search(nil, "ice")', '-1'),
      B('no goroutine is left', 'time.Sleep(5 * time.Millisecond)\nbefore := runtime.NumGoroutine()\nfor range 10 { Search([][]string{{"ice"}, {"ice"}, {"ice"}, {"net"}}, "ice") }\ntime.Sleep(10 * time.Millisecond)\nreturn runtime.NumGoroutine() - before', '0')],
    ['A channel without a buffer keeps the sender until somebody takes the value. Who takes the second one?', 'How can the caller know that **all** shelves have said no?', 'Let every goroutine answer exactly once, and make room for all answers.'],
    'Count both sides: as many answers as goroutines, and a place for each one. Then nobody waits for nothing.'),
  C('c9-ledger', ['debugging', 'slices', 'maps', 'errors'], 'Fix It: The Harbour Ledger', 'Five bugs in 50 lines, as in a code review on a bad day. No AI, no hint which line.',
    'The program reads lines like `Alai +500` and `Kadal -200` and keeps an account for each boat. The rules:\n\n- `Post(line)` books one line. A line that isn\'t `name amount` gives an error with the text `bad line: "..."`, and nothing changes.\n- An account never falls below 0. In that case: `Alai: not enough money`, and nothing changes.\n- `Undo()` takes back the last booking and returns `true`, or `false` when there is nothing left.\n- `History()` returns all lines that were booked. Whoever changes the result must not change the ledger.\n- `Report()` lists the boats from a to z like `Alai=300 Kadal=0`.\n\nThere are **five** bugs. The checks tell you what is wrong, not where.',
    G(`import (
	"errors"
	"fmt"
	"strconv"
	"strings"
)

type booking struct {
	line   string
	name   string
	amount int
}

type Ledger struct {
	money map[string]int
	done  []booking
}

func (l *Ledger) Post(line string) error {
	name, text, ok := strings.Cut(line, " ")
	amount, err := strconv.Atoi(text)
	if !ok && err != nil {
		return fmt.Errorf("bad line: %q", line)
	}
	l.money[name] += amount
	if l.money[name] < 0 {
		return errors.New(name + ": not enough money")
	}
	l.done = append(l.done, booking{line, name, amount})
	return nil
}

func (l *Ledger) Undo() bool {
	if len(l.done) == 0 {
		return false
	}
	last := l.done[len(l.done)-1]
	l.money[last.name] -= last.amount
	return true
}

func (l *Ledger) History() []string {
	lines := make([]string, len(l.done))
	for _, b := range l.done {
		lines = append(lines, b.line)
	}
	return lines
}

func (l *Ledger) Report() string {
	var parts []string
	for name, money := range l.money {
		parts = append(parts, fmt.Sprintf("%s=%d", name, money))
	}
	return strings.Join(parts, " ")
}

func NewLedger() *Ledger {
	return &Ledger{money: map[string]int{}}
}

func main() {
	l := NewLedger()
	fmt.Println(l.Post("Alai +500"), l.Post("Alai -200"))
	fmt.Println(l.Report())
}
`),
    `import (
	"errors"
	"fmt"
	"slices"
	"strconv"
	"strings"
)

type booking struct {
	line   string
	name   string
	amount int
}

type Ledger struct {
	money map[string]int
	done  []booking
}

func (l *Ledger) Post(line string) error {
	name, text, ok := strings.Cut(line, " ")
	amount, err := strconv.Atoi(text)
	if !ok || err != nil || name == "" {
		return fmt.Errorf("bad line: %q", line)
	}
	if l.money[name]+amount < 0 {
		return errors.New(name + ": not enough money")
	}
	l.money[name] += amount
	l.done = append(l.done, booking{line, name, amount})
	return nil
}

func (l *Ledger) Undo() bool {
	if len(l.done) == 0 {
		return false
	}
	last := l.done[len(l.done)-1]
	l.done = l.done[:len(l.done)-1]
	l.money[last.name] -= last.amount
	return true
}

func (l *Ledger) History() []string {
	lines := make([]string, 0, len(l.done))
	for _, b := range l.done {
		lines = append(lines, b.line)
	}
	return lines
}

func (l *Ledger) Report() string {
	var parts []string
	for name, money := range l.money {
		parts = append(parts, fmt.Sprintf("%s=%d", name, money))
	}
	slices.Sort(parts)
	return strings.Join(parts, " ")
}

func NewLedger() *Ledger {
	return &Ledger{money: map[string]int{}}
}

func main() {
	l := NewLedger()
	fmt.Println(l.Post("Alai +500"), l.Post("Alai -200"))
	fmt.Println(l.Report())
}
`,
    [B('two bookings', 'l := NewLedger()\nl.Post("Alai +500")\nl.Post("Alai -200")\nreturn l.Report()', '"Alai=300"'), B('a line without a number', 'l := NewLedger()\nreturn show(l.Post("Alai many"), l.Post("Alai"), l.Post(""), l.Report())', 'error: bad line: "Alai many", error: bad line: "Alai", error: bad line: "", ""'),
      B('not enough money changes nothing', 'l := NewLedger()\nl.Post("Alai +100")\nerr := l.Post("Alai -300")\nreturn show(err, l.Report(), l.History())', 'error: Alai: not enough money, "Alai=100", ["Alai +100"]'),
      B('undo twice', 'l := NewLedger()\nl.Post("Alai +100")\nl.Post("Alai +50")\na, b, c := l.Undo(), l.Undo(), l.Undo()\nreturn show(a, b, c, l.Report())', 'true, true, false, "Alai=0"'),
      B('the history', 'l := NewLedger()\nl.Post("Alai +100")\nl.Post("Kadal +5")\nl.Undo()\nh := l.History()\nh[0] = "x"\nreturn l.History()', '["Alai +100"]'),
      B('always the same order', 'l := NewLedger()\nfor _, n := range []string{"e", "c", "a", "d", "b", "g", "f"} { l.Post(n + " 1") }\nreturn l.Report()', '"a=1 b=1 c=1 d=1 e=1 f=1 g=1"')],
    ['Go through the rules one by one. For each rule, find the lines that keep it.', 'What does `make([]string, 3)` contain before the first `append`?', 'When is `!ok && err != nil` true? Say it as a sentence.', 'What has to happen first: check or change?'],
    'Wrong operator (`&&`), changed before checked, forgotten to shorten the slice, `make` with a length plus `append`, and a report in map order. You will meet all five again.', { difficulty: 'hard' }),

  // ---------- 10 Web Servers ----------
  C('c10-boats', ['net/http', 'ServeMux', 'PathValue'], 'The First Routes', 'Go brings a web server for real work. You need no framework.',
    'Write `Routes(boats map[string]int) http.Handler`. The map says how many kilos each boat has.\n\n| Request | Answer |\n|---|---|\n| `GET /health` | `ok` |\n| `GET /boats/{name}` | `Alai: 120 kg`, or status 404 with `no boat "Alai"` |\n| `GET /sum?min=100` | the kilos of all boats with **at least** `min` kilos. Without `min`: all. When `min` isn\'t a whole number: status 400 with `min must be a number` |\n\nAll answers are plain text. The router itself answers unknown paths and wrong methods.',
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func Routes(boats map[string]int) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "ok")
	})
	// Your code here
	return mux
}

func main() {
	// A request without a network, as in a test
	w := httptest.NewRecorder()
	Routes(map[string]int{"Alai": 120}).ServeHTTP(w, httptest.NewRequest("GET", "/boats/Alai", nil))
	fmt.Println(w.Code, w.Body)
}
`,
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
	"strconv"
)

func Routes(boats map[string]int) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /health", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "ok")
	})
	mux.HandleFunc("GET /boats/{name}", func(w http.ResponseWriter, r *http.Request) {
		name := r.PathValue("name")
		kilos, ok := boats[name]
		if !ok {
			http.Error(w, fmt.Sprintf("no boat %q", name), http.StatusNotFound)
			return
		}
		fmt.Fprintf(w, "%s: %d kg\\n", name, kilos)
	})
	mux.HandleFunc("GET /sum", func(w http.ResponseWriter, r *http.Request) {
		least := 0
		if text := r.URL.Query().Get("min"); text != "" {
			var err error
			if least, err = strconv.Atoi(text); err != nil {
				http.Error(w, "min must be a number", http.StatusBadRequest)
				return
			}
		}
		sum := 0
		for _, kilos := range boats {
			if kilos >= least {
				sum += kilos
			}
		}
		fmt.Fprintln(w, sum)
	})
	return mux
}

func main() {
	// A request without a network, as in a test
	w := httptest.NewRecorder()
	Routes(map[string]int{"Alai": 120}).ServeHTTP(w, httptest.NewRequest("GET", "/boats/Alai", nil))
	fmt.Println(w.Code, w.Body)
}
`,
    [W('health', 'Routes(nil)', [['GET', '/health']], ['200 ok']), W('one boat', 'Routes(map[string]int{"Alai": 120, "Kadal": 0})', [['GET', '/boats/Alai'], ['GET', '/boats/Kadal'], ['GET', '/boats/Nila']], ['200 Alai: 120 kg', '200 Kadal: 0 kg', '404 no boat "Nila"']),
      W('a name with a space', 'Routes(map[string]int{"Big Fish": 7})', [['GET', '/boats/Big%20Fish']], ['200 Big Fish: 7 kg']), W('the sum', 'Routes(map[string]int{"a": 100, "b": 99, "c": 150})', [['GET', '/sum'], ['GET', '/sum?min=100'], ['GET', '/sum?min=x']], ['200 349', '200 250', '400 min must be a number']),
      W('the wrong method', 'Routes(nil)', [['POST', '/health'], ['GET', '/nothing']], ['405 Method Not Allowed', '404 404 page not found'])],
    ['A pattern like `GET /boats/{name}` fills `r.PathValue("name")`.', '`value, ok := boats[name]` tells a boat with 0 kilos from an unknown one.', 'After `http.Error` comes a `return`. The function doesn\'t stop by itself.'],
    'The `ServeMux` knows methods and placeholders since Go 1.22. Most small services need nothing more.'),
  M('kc-c10-order', ['net/http', 'headers'], 'First the Head, Then the Body', 'The most common mistake in Go handlers. The code looks right and the status is wrong.',
    'Which status and which `Content-Type` does the browser get?', 'func create(w http.ResponseWriter, r *http.Request) {\n\tfmt.Fprint(w, `{"id": 7}`)\n\tw.Header().Set("Content-Type", "application/json")\n\tw.WriteHeader(http.StatusCreated)\n}',
    ['200 and text/plain', '201 and application/json', '200 and application/json', '201 and text/plain'],
    ['What goes over the wire first?', 'The first byte of the body sends the head, with everything that is known at that moment.'],
    'The first write sends status 200 and a guessed type. After that both lines have no effect, and the log says "superfluous response.WriteHeader call". The order is always: headers, `WriteHeader`, body.'),
  C('c10-api', ['JSON API', 'status codes', 'mutex'], 'An API for the Crates', 'Create, read and delete over HTTP: with this pattern you can build most backends.',
    'Write `NewAPI() http.Handler`. It keeps crates in memory. The IDs are 1, 2, 3 and never come twice.\n\n| Request | Answer |\n|---|---|\n| `POST /crates` with `{"fish":"tuna","kilos":12}` | 201 and `{"id":1,"fish":"tuna","kilos":12}` |\n| `GET /crates` | 200 and a list, by ID. Without crates `[]` |\n| `GET /crates/1` | 200 and the crate |\n| `DELETE /crates/1` | 204 without a body |\n\nErrors look like `{"error":"..."}`: **400** `invalid JSON`, **422** `fish and kilos are required` (no name, or `kilos` below 1), **404** `no crate 9`, also when the ID isn\'t a number (`no crate x`).\n\nEvery request runs in its own goroutine, so guard the data.',
    G(`import (
	"encoding/json"
	"net/http"
)

type Crate struct {
	ID    int    ~json:"id"~
	Fish  string ~json:"fish"~
	Kilos int    ~json:"kilos"~
}

func send(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

func NewAPI() http.Handler {
	mux := http.NewServeMux()
	// Your code here
	return mux
}

func main() {
	http.ListenAndServe(":8080", NewAPI())
}

// try: POST /crates {"fish":"tuna","kilos":12}
// try: GET /crates
`),
    G(`import (
	"cmp"
	"encoding/json"
	"maps"
	"net/http"
	"slices"
	"strconv"
	"sync"
)

type Crate struct {
	ID    int    ~json:"id"~
	Fish  string ~json:"fish"~
	Kilos int    ~json:"kilos"~
}

func send(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

func fail(w http.ResponseWriter, status int, text string) {
	send(w, status, map[string]string{"error": text})
}

type api struct {
	mu     sync.Mutex // guards the fields below
	last   int
	crates map[int]Crate
}

func (a *api) create(w http.ResponseWriter, r *http.Request) {
	var c Crate
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<16)).Decode(&c); err != nil {
		fail(w, http.StatusBadRequest, "invalid JSON")
		return
	}
	if c.Fish == "" || c.Kilos < 1 {
		fail(w, http.StatusUnprocessableEntity, "fish and kilos are required")
		return
	}
	a.mu.Lock()
	a.last++
	c.ID = a.last
	a.crates[c.ID] = c
	a.mu.Unlock()
	send(w, http.StatusCreated, c)
}

func (a *api) list(w http.ResponseWriter, r *http.Request) {
	a.mu.Lock()
	all := slices.Collect(maps.Values(a.crates))
	a.mu.Unlock()
	if all == nil {
		all = []Crate{} // null is no list
	}
	slices.SortFunc(all, func(x, y Crate) int { return cmp.Compare(x.ID, y.ID) })
	send(w, http.StatusOK, all)
}

func (a *api) one(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.Atoi(r.PathValue("id")) // 0 is never a crate
	a.mu.Lock()
	c, ok := a.crates[id]
	a.mu.Unlock()
	if !ok {
		fail(w, http.StatusNotFound, "no crate "+r.PathValue("id"))
		return
	}
	send(w, http.StatusOK, c)
}

func (a *api) remove(w http.ResponseWriter, r *http.Request) {
	id, _ := strconv.Atoi(r.PathValue("id"))
	a.mu.Lock()
	_, ok := a.crates[id]
	delete(a.crates, id)
	a.mu.Unlock()
	if !ok {
		fail(w, http.StatusNotFound, "no crate "+r.PathValue("id"))
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

func NewAPI() http.Handler {
	a := &api{crates: map[int]Crate{}}
	mux := http.NewServeMux()
	mux.HandleFunc("POST /crates", a.create)
	mux.HandleFunc("GET /crates", a.list)
	mux.HandleFunc("GET /crates/{id}", a.one)
	mux.HandleFunc("DELETE /crates/{id}", a.remove)
	return mux
}

func main() {
	http.ListenAndServe(":8080", NewAPI())
}

// try: POST /crates {"fish":"tuna","kilos":12}
// try: GET /crates
`),
    [W('create and read', 'NewAPI()', [['POST', '/crates', { fish: 'tuna', kilos: 12 }], ['GET', '/crates/1']], ['201 {"id":1,"fish":"tuna","kilos":12}', '200 {"id":1,"fish":"tuna","kilos":12}']), W('an empty list is a list', 'NewAPI()', [['GET', '/crates']], ['200 []']),
      W('sorted by ID', 'NewAPI()', [...'abcdefghijklmnopqrst'].map(f => ['POST', '/crates', { fish: f, kilos: 1 }]).concat([['GET', '/crates']]), [...'abcdefghijklmnopqrst'].map((f, i) => `201 {"id":${i + 1},"fish":"${f}","kilos":1}`).concat('200 [' + [...'abcdefghijklmnopqrst'].map((f, i) => `{"id":${i + 1},"fish":"${f}","kilos":1}`).join(',') + ']')),
      W('an ID never comes twice', 'NewAPI()', [['POST', '/crates', { fish: 'a', kilos: 1 }], ['DELETE', '/crates/1'], ['POST', '/crates', { fish: 'b', kilos: 1 }], ['DELETE', '/crates/1']], ['201 {"id":1,"fish":"a","kilos":1}', '204', '201 {"id":2,"fish":"b","kilos":1}', '404 {"error":"no crate 1"}']),
      W('bad input', 'NewAPI()', [['POST', '/crates', 'fish=tuna'], ['POST', '/crates', { fish: 'tuna' }], ['POST', '/crates', { kilos: 3 }], ['POST', '/crates', { fish: 'tuna', kilos: -1 }], ['GET', '/crates']], ['400 {"error":"invalid JSON"}', '422 {"error":"fish and kilos are required"}', '422 {"error":"fish and kilos are required"}', '422 {"error":"fish and kilos are required"}', '200 []']),
      W('the client can\'t choose the ID', 'NewAPI()', [['POST', '/crates', { id: 99, fish: 'a', kilos: 1 }]], ['201 {"id":1,"fish":"a","kilos":1}']), W('unknown crates', 'NewAPI()', [['GET', '/crates/9'], ['GET', '/crates/x'], ['DELETE', '/crates/x']], ['404 {"error":"no crate 9"}', '404 {"error":"no crate x"}', '404 {"error":"no crate x"}'])],
    ['Build a struct with a mutex, the last ID and a map. The handlers are its methods.', 'A `nil` slice becomes `null` in JSON. `[]Crate{}` becomes `[]`.', 'Set the ID yourself **after** decoding. Otherwise the client decides it.', 'Keep the lock only while you touch the map, not while you write the answer.'],
    'Decode, check, change under the lock, answer. Each handler has the same four steps, and each error leaves with `return`.', { difficulty: 'hard' }),
  C('c10-wrap', ['middleware', 'recover', 'http.Handler'], 'A Coat Around Every Request', 'Logging, login and crash protection belong in one place and not in forty handlers.',
    'Write `Guard(next http.Handler, log func(string)) http.Handler`:\n\n- After each request it logs one line: `GET /boats 200`. Only the path, without the part after `?`.\n- If a handler panics, the visitor gets status 500 with `something went wrong`, and the log line is `GET /boats 500 panic: boat is nil` (with the text of the panic). The server lives on.\n- If the panic comes **after** the answer has started, the status can\'t be changed any more. Then log the status that was sent, plus the panic.\n\nThe visitor must never see the text of the panic.',
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func Guard(next http.Handler, log func(string)) http.Handler {
	// Your code here
	return next
}

func main() {
	h := Guard(http.NotFoundHandler(), func(line string) { fmt.Println("log:", line) })
	h.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/boats?x=1", nil))
}
`,
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

// recorder remembers the status on its way out.
type recorder struct {
	http.ResponseWriter
	status int
}

func (r *recorder) WriteHeader(status int) {
	if r.status == 0 {
		r.status = status
	}
	r.ResponseWriter.WriteHeader(status)
}

func (r *recorder) Write(data []byte) (int, error) {
	if r.status == 0 {
		r.status = http.StatusOK
	}
	return r.ResponseWriter.Write(data)
}

func Guard(next http.Handler, log func(string)) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		rec := &recorder{ResponseWriter: w}
		defer func() {
			note := ""
			if problem := recover(); problem != nil {
				note = fmt.Sprint(" panic: ", problem)
				if rec.status == 0 {
					http.Error(rec, "something went wrong", http.StatusInternalServerError)
				}
			}
			if rec.status == 0 {
				rec.status = http.StatusOK // the handler wrote nothing at all
			}
			log(fmt.Sprintf("%s %s %d%s", r.Method, r.URL.Path, rec.status, note))
		}()
		next.ServeHTTP(rec, r)
	})
}

func main() {
	h := Guard(http.NotFoundHandler(), func(line string) { fmt.Println("log:", line) })
	h.ServeHTTP(httptest.NewRecorder(), httptest.NewRequest("GET", "/boats?x=1", nil))
}
`,
    [B('a normal request', 'return ask(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("hi")) }, "GET", "/boats?token=secret")', '"200 hi | GET /boats 200"', { more: '// ask sends one request through Guard: status, body and the log.\nfunc ask(h zzhttp.HandlerFunc, method, url string) string {\n\tlog := ""\n\tw := zzhttptest.NewRecorder()\n\tGuard(h, func(line string) { log += line }).ServeHTTP(w, zzhttptest.NewRequest(method, url, nil))\n\treturn zzfmt.Sprintf("%d %s | %s", w.Code, zzstrings.TrimSpace(w.Body.String()), log)\n}\n' }),
      B('the status of the handler', 'return ask(func(w http.ResponseWriter, r *http.Request) { http.Error(w, "gone", 410) }, "DELETE", "/x")', '"410 gone | DELETE /x 410"'), B('nothing written', 'return ask(func(w http.ResponseWriter, r *http.Request) {}, "GET", "/")', '"200  | GET / 200"'),
      B('a crash', 'return ask(func(w http.ResponseWriter, r *http.Request) { panic("boat is nil") }, "GET", "/boats")', '"500 something went wrong | GET /boats 500 panic: boat is nil"'),
      B('a crash in the middle of the answer', 'return ask(func(w http.ResponseWriter, r *http.Request) { w.Write([]byte("half")); panic("late") }, "GET", "/a")', '"200 half | GET /a 200 panic: late"')],
    ['You need your own `http.ResponseWriter` that remembers the status. Embed the original one and overwrite two methods.', '`Write` without `WriteHeader` means 200.', '`recover()` works only inside of a deferred function.', 'Do the logging in the same `defer`. Then it runs after a crash, too.'],
    'A middleware takes a handler and gives back a handler. The embedded `ResponseWriter` does everything that you don\'t overwrite.', { difficulty: 'hard' }),

  // ---------- 11 Database, Login, Shutdown ----------
  S('c11-rows', ['database/sql', 'resources'], 'The Connection That Never Comes Back', 'The site is fast in the morning and dead at noon. The database says "too many connections".',
    'With every wrong row one connection is lost. Which line is missing something directly **below** it?',
    'func Names(ctx context.Context, db *sql.DB) ([]string, error) {\n\trows, err := db.QueryContext(ctx, "SELECT name FROM boats")\n\tif err != nil {\n\t\treturn nil, err\n\t}\n\tvar names []string\n\tfor rows.Next() {\n\t\tvar name string\n\t\tif err := rows.Scan(&name); err != nil {\n\t\t\treturn nil, err\n\t\t}\n\t\tnames = append(names, name)\n\t}\n\treturn names, rows.Err()\n}', 4,
    ['`rows` holds a connection until it is closed or read to its end.', 'After the check of `err`, before the loop: what belongs there?'],
    '`defer rows.Close()` belongs directly after the check. `rows.Next()` closes by itself only when it reaches the end. A `return` in the middle leaves the connection open.'),
  C('c11-login', ['password hashing', 'sessions', 'security'], 'Login With Sessions', 'If the database is stolen one day, nobody may read passwords or take over sessions.',
    'Write a type `Auth` with `NewAuth(now func() time.Time) *Auth`:\n\n- `Register(name, password string) error`: names are case-insensitive (`Mani` = `mani`) and taken only once: `name is taken`. A password needs 10 letters or more: `password is too short`. Check the password first.\n- `Login(name, password string) (string, error)` returns a new random token with 32 hex digits or more. Unknown name and wrong password give **the same** error: `wrong name or password`.\n- `User(token string) (string, bool)` returns the name as it was registered. A token is good for 24 hours, not longer.\n- `Logout(token string)`.\n\nSave a salt and a slow hash of the password, never the password itself. `pbkdf2.Key` from `crypto/pbkdf2` is in the standard library. Take 1,000 rounds here, so that the checks stay quick. In a real program it is 600,000.',
    `import (
	"crypto/pbkdf2"
	"crypto/sha256"
	"fmt"
	"time"
)

func hash(password string, salt []byte) []byte {
	key, err := pbkdf2.Key(sha256.New, password, salt, 1000, 32)
	if err != nil {
		panic(err) // only with impossible settings
	}
	return key
}

type Auth struct {
	// Your code here
}

func NewAuth(now func() time.Time) *Auth {
	return &Auth{}
}

// Your code here: Register, Login, User and Logout

func main() {
	fmt.Printf("%x\\n", hash("a long password", []byte("salt")))
}
`,
    `import (
	"crypto/pbkdf2"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/hex"
	"errors"
	"fmt"
	"strings"
	"sync"
	"time"
	"unicode/utf8"
)

func hash(password string, salt []byte) []byte {
	key, err := pbkdf2.Key(sha256.New, password, salt, 1000, 32)
	if err != nil {
		panic(err) // only with impossible settings
	}
	return key
}

func random() []byte {
	b := make([]byte, 16)
	rand.Read(b) // never fails
	return b
}

type user struct {
	name       string
	salt, hash []byte
}

type session struct {
	name string
	ends time.Time
}

type Auth struct {
	now      func() time.Time
	mu       sync.Mutex // guards the maps
	users    map[string]user
	sessions map[string]session
}

func NewAuth(now func() time.Time) *Auth {
	return &Auth{now: now, users: map[string]user{}, sessions: map[string]session{}}
}

func (a *Auth) Register(name, password string) error {
	if utf8.RuneCountInString(password) < 10 {
		return errors.New("password is too short")
	}
	salt := random()
	u := user{name: name, salt: salt, hash: hash(password, salt)}
	key := strings.ToLower(name)
	a.mu.Lock()
	defer a.mu.Unlock()
	if _, taken := a.users[key]; taken {
		return errors.New("name is taken")
	}
	a.users[key] = u
	return nil
}

func (a *Auth) Login(name, password string) (string, error) {
	a.mu.Lock()
	u, known := a.users[strings.ToLower(name)]
	a.mu.Unlock()
	if !known {
		u = user{salt: make([]byte, 16), hash: make([]byte, 32)} // the same work, so that the time tells nothing
	}
	right := subtle.ConstantTimeCompare(hash(password, u.salt), u.hash) == 1
	if !known || !right {
		return "", errors.New("wrong name or password")
	}
	token := hex.EncodeToString(random())
	a.mu.Lock()
	a.sessions[token] = session{name: u.name, ends: a.now().Add(24 * time.Hour)}
	a.mu.Unlock()
	return token, nil
}

func (a *Auth) User(token string) (string, bool) {
	a.mu.Lock()
	defer a.mu.Unlock()
	s, ok := a.sessions[token]
	if !ok {
		return "", false
	}
	if !a.now().Before(s.ends) {
		delete(a.sessions, token)
		return "", false
	}
	return s.name, true
}

func (a *Auth) Logout(token string) {
	a.mu.Lock()
	defer a.mu.Unlock()
	delete(a.sessions, token)
}

func main() {
	a := NewAuth(time.Now)
	fmt.Println(a.Register("Mani", "a long password"))
	token, err := a.Login("mani", "a long password")
	fmt.Println(token, err)
	fmt.Println(a.User(token))
}
`,
    [B('register, log in, ask', 'a := NewAuth(time.Now)\nr := a.Register("Mani", "a long password")\ntoken, err := a.Login("mani", "a long password")\nname, ok := a.User(token)\nreturn show(r, err, len(token) >= 32, name, ok)', 'nil, nil, true, "Mani", true'),
      B('too short and taken', 'a := NewAuth(time.Now)\na.Register("Mani", "a long password")\nreturn show(a.Register("mani", "short"), a.Register("MANI", "another password"), a.Register("Ravi", "மீன்மீன்"))', 'error: password is too short, error: name is taken, error: password is too short'),
      B('the same answer for both mistakes', 'a := NewAuth(time.Now)\na.Register("Mani", "a long password")\n_, e1 := a.Login("Mani", "a wrong password")\n_, e2 := a.Login("Nobody", "a long password")\nreturn show(e1, e2)', 'error: wrong name or password, error: wrong name or password'),
      B('every login has its own token', 'a := NewAuth(time.Now)\na.Register("Mani", "a long password")\nt1, _ := a.Login("Mani", "a long password")\nt2, _ := a.Login("Mani", "a long password")\na.Logout(t1)\n_, ok1 := a.User(t1)\n_, ok2 := a.User(t2)\nreturn show(t1 != t2, ok1, ok2)', 'true, false, true'),
      B('after 24 hours it is over', 'now := time.Unix(0, 0)\na := NewAuth(func() time.Time { return now })\na.Register("Mani", "a long password")\ntoken, _ := a.Login("Mani", "a long password")\nnow = now.Add(24*time.Hour - time.Second)\n_, before := a.User(token)\nnow = now.Add(time.Second)\n_, after := a.User(token)\nreturn show(before, after)', 'true, false'),
      B('no password is saved', 'a := NewAuth(time.Now)\na.Register("Mani", "a long password")\na.Register("Ravi", "a long password")\ntext := fmt.Sprintf("%+v %q", a, fmt.Sprintf("%s", fmt.Sprint(a)))\nreturn strings.Contains(text, "a long password")', 'false'), B('an unknown token', 'a := NewAuth(time.Now)\nreturn show(a.User(""))', '"", false')],
    ['Two maps: one from the small-letter name to the user, one from the token to the session.', '`rand.Read` from **crypto/rand** gives random bytes, `hex.EncodeToString` makes text of them.', 'Compare hashes with `subtle.ConstantTimeCompare`.', 'A session needs the time when it ends. `now().Before(ends)` says if it is still good.'],
    'A salt for each user makes equal passwords look different. The slow hash makes guessing expensive. The same error for both mistakes tells an attacker nothing.', { difficulty: 'hard' }),
  C('c11-limit', ['rate limiting', 'mutex', 'time'], 'Not So Fast', 'Without a limit one script tries a million passwords in a night.',
    'Write a type `Limiter` with `NewLimiter(most int, per time.Duration, now func() time.Time) *Limiter` and the method `Allow(client string) bool`.\n\n- In every span of the length `per`, a client may have at most `most` **allowed** calls. This holds for any span, not only for full minutes.\n- Refused calls don\'t count.\n- An allowed call that is exactly `per` old is over.\n- Clients don\'t influence each other.\n- `Size() int` returns how many clients are remembered. Clients without a call in the current span must not stay in the memory forever: `Allow` cleans up at the latest when it is called `per` after the last cleaning.',
    `import (
	"fmt"
	"time"
)

type Limiter struct {
	// Your code here
}

func NewLimiter(most int, per time.Duration, now func() time.Time) *Limiter {
	return &Limiter{}
}

func (l *Limiter) Allow(client string) bool {
	return true
}

func (l *Limiter) Size() int {
	return 0
}

func main() {
	l := NewLimiter(2, time.Minute, time.Now)
	fmt.Println(l.Allow("Mani"), l.Allow("Mani"), l.Allow("Mani"), l.Allow("Divya"))
}
`,
    `import (
	"fmt"
	"sync"
	"time"
)

type Limiter struct {
	most    int
	per     time.Duration
	now     func() time.Time
	mu      sync.Mutex // guards the fields below
	calls   map[string][]time.Time
	cleaned time.Time
}

func NewLimiter(most int, per time.Duration, now func() time.Time) *Limiter {
	return &Limiter{most: most, per: per, now: now, calls: map[string][]time.Time{}, cleaned: now()}
}

// fresh returns the calls that still count.
func (l *Limiter) fresh(calls []time.Time, now time.Time) []time.Time {
	for len(calls) > 0 && now.Sub(calls[0]) >= l.per {
		calls = calls[1:]
	}
	return calls
}

func (l *Limiter) Allow(client string) bool {
	now := l.now()
	l.mu.Lock()
	defer l.mu.Unlock()
	if now.Sub(l.cleaned) >= l.per {
		for name, calls := range l.calls {
			if len(l.fresh(calls, now)) == 0 {
				delete(l.calls, name)
			}
		}
		l.cleaned = now
	}
	calls := l.fresh(l.calls[client], now)
	allowed := len(calls) < l.most
	if allowed {
		calls = append(calls, now)
	}
	if len(calls) > 0 {
		l.calls[client] = calls
	}
	return allowed
}

func (l *Limiter) Size() int {
	l.mu.Lock()
	defer l.mu.Unlock()
	return len(l.calls)
}

func main() {
	l := NewLimiter(2, time.Minute, time.Now)
	fmt.Println(l.Allow("Mani"), l.Allow("Mani"), l.Allow("Mani"), l.Allow("Divya"))
}
`,
    [B('two are fine, the third isn\'t', 'l := NewLimiter(2, time.Minute, time.Now)\nreturn show(l.Allow("a"), l.Allow("a"), l.Allow("a"), l.Allow("b"))', 'true, true, false, true'),
      B('any span, not the full minute', play('NewLimiter(2, time.Minute, clock)', [50, 10, 0, 49, 1]), 'true, true, false, false, true', { more: '' }),
      B('refused calls don\'t count', play('NewLimiter(1, time.Minute, clock)', [0, 30, 29, 1, 59]), 'true, false, false, true, false'),
      B('old clients are forgotten', 'now := time.Unix(0, 0)\nl := NewLimiter(1, time.Minute, func() time.Time { return now })\nfor i := range 1000 { l.Allow(fmt.Sprint(i)) }\nfull := l.Size()\nnow = now.Add(time.Minute)\nl.Allow("new")\nreturn show(full, l.Size())', '1000, 1'),
      B('active clients stay', 'now := time.Unix(0, 0)\nl := NewLimiter(1, time.Minute, func() time.Time { return now })\nl.Allow("old")\nnow = now.Add(50 * time.Second)\nl.Allow("busy")\nnow = now.Add(10 * time.Second)\nl.Allow("new")\nreturn show(l.Size(), l.Allow("busy"))', '2, false'),
      B('many at the same time', 'l := NewLimiter(5, time.Minute, func() time.Time { runtime.Gosched(); return time.Unix(9, 0) })\nvar wg sync.WaitGroup\nvar yes atomic.Int64\nfor range 50 { wg.Go(func() { if l.Allow("a") { yes.Add(1) } }) }\nwg.Wait()\nreturn yes.Load()', '5')],
    ['Remember for each client the times of the allowed calls. The oldest one stands first.', 'Throw away the times that are too old, then count what is left.', 'For the cleaning, remember when you did it last.'],
    'This is a sliding window, the same idea as in chapter 5, only with time instead of an index.', { difficulty: 'hard' }),
  M('kc-c11-shutdown', ['graceful shutdown', 'context'], 'Closing Time', 'Every deploy stops the old program. What happens to the customers who are in the middle of paying?',
    'What does `server.Shutdown(ctx)` do?', 'ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)\ndefer cancel()\nerr := server.Shutdown(ctx)',
    ['It takes no new connections and waits up to 10 seconds for the running requests', 'It cuts all connections at once', 'It waits 10 seconds and then restarts the server', 'It stops new requests and waits as long as it takes, because a running request may never be cut off'],
    ['Think of a shop at closing time: the door is locked, but who is inside may still pay.', 'What is the timeout for?'],
    'New visitors are refused, the running ones may finish, and after 10 seconds it is over anyway. `server.Close()` would be the hard way.'),

  // ---------- 12 Build It Alone ----------
  C('c12-report', ['project', 'parsing', 'percentiles'], 'Project: What Does the Log Say?', 'When a server is slow, somebody has to turn 10,000 lines into five. Without a tool, that is you.',
    'Read a log from the input. Every line looks like this: `09:15:02 GET /boats/7 200 34ms`.\n\nPrint a table with one line for each **route**, slowest first:\n\n```\nroute          count  errors   p95\nGET /boats/:id     3       1  90ms\nGET /health        2       0   1ms\n```\n\n- Parts of a path that consist only of digits become `:id`. Everything after `?` is dropped.\n- `errors` counts the status codes from 500 on.\n- `p95`: sort the times. Take the value at place `ceil(0.95 * count)`, counted from 1.\n- Order: `p95` down, then the route from a to z.\n- The first column is as wide as the longest entry in it (the word `route` counts, too). Then come `count` with 7 places, `errors` with 8 and `p95` with 6, everything to the right.\n- Lines that don\'t fit are not counted. If there are any, print `ignored: 2` below the table.\n- Without a single good line print only `no requests` (and `ignored`, if there is something).',
    `import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	lines := bufio.NewScanner(os.Stdin)
	for lines.Scan() {
		fmt.Println(lines.Text())
	}
}
`,
    `import (
	"bufio"
	"cmp"
	"fmt"
	"maps"
	"os"
	"slices"
	"strconv"
	"strings"
)

type route struct {
	name   string
	times  []int
	errors int
}

// p95 needs sorted times.
func (r *route) p95() int {
	place := (len(r.times)*95 + 99) / 100 // ceil without float64
	return r.times[place-1]
}

type request struct {
	route  string
	status int
	ms     int
}

func parse(line string) (request, bool) {
	parts := strings.Fields(line)
	if len(parts) != 5 || !strings.HasPrefix(parts[2], "/") {
		return request{}, false
	}
	status, err := strconv.Atoi(parts[3])
	if err != nil {
		return request{}, false
	}
	text, ok := strings.CutSuffix(parts[4], "ms")
	ms, err := strconv.Atoi(text)
	if !ok || err != nil || ms < 0 {
		return request{}, false
	}
	return request{parts[1] + " " + general(parts[2]), status, ms}, true
}

// general turns /boats/7?x=1 into /boats/:id.
func general(path string) string {
	path, _, _ = strings.Cut(path, "?")
	steps := strings.Split(path, "/")
	for i, step := range steps {
		if step != "" && strings.Trim(step, "0123456789") == "" {
			steps[i] = ":id"
		}
	}
	return strings.Join(steps, "/")
}

func main() {
	routes := map[string]*route{}
	ignored := 0
	lines := bufio.NewScanner(os.Stdin)
	for lines.Scan() {
		q, ok := parse(lines.Text())
		if !ok {
			ignored++
			continue
		}
		r := routes[q.route]
		if r == nil {
			r = &route{name: q.route}
			routes[q.route] = r
		}
		r.times = append(r.times, q.ms)
		if q.status >= 500 {
			r.errors++
		}
	}
	all := slices.Collect(maps.Values(routes))
	width := len("route")
	for _, r := range all {
		slices.Sort(r.times)
		width = max(width, len(r.name))
	}
	slices.SortFunc(all, func(a, b *route) int {
		return cmp.Or(cmp.Compare(b.p95(), a.p95()), cmp.Compare(a.name, b.name))
	})
	if len(all) == 0 {
		fmt.Println("no requests")
	} else {
		fmt.Printf("%-*s%7s%8s%6s\\n", width, "route", "count", "errors", "p95")
	}
	for _, r := range all {
		fmt.Printf("%-*s%7d%8d%6s\\n", width, r.name, len(r.times), r.errors, strconv.Itoa(r.p95())+"ms")
	}
	if ignored > 0 {
		fmt.Println("ignored:", ignored)
	}
}
`,
    [O('three routes', '09:15:02 GET /boats/7 200 34ms\n09:15:03 GET /health 200 1ms\n09:15:04 GET /boats/12?full=1 500 90ms\n09:15:05 GET /boats/7 404 12ms\n09:15:06 GET /health 200 0ms\n', 'route           count  errors   p95\nGET /boats/:id      3       1  90ms\nGET /health         2       0   1ms'),
      O('the same p95', '1 GET /b 200 5ms\n1 GET /a 200 5ms\n', 'route   count  errors   p95\nGET /a      1       0   5ms\nGET /b      1       0   5ms'),
      O('seven routes with the same p95', '1 GET /g 200 5ms\n1 GET /b 200 5ms\n1 GET /e 200 5ms\n1 GET /a 200 5ms\n1 GET /f 200 5ms\n1 GET /c 200 5ms\n1 GET /d 200 5ms\n', 'route   count  errors   p95\nGET /a      1       0   5ms\nGET /b      1       0   5ms\nGET /c      1       0   5ms\nGET /d      1       0   5ms\nGET /e      1       0   5ms\nGET /f      1       0   5ms\nGET /g      1       0   5ms'),
      O('the 19th of 20', Array.from({ length: 20 }, (_, i) => `1 GET /x 200 ${i + 1}ms`).reverse().join('\n') + '\n', 'route   count  errors   p95\nGET /x     20       0  19ms'),
      O('21 of them', Array.from({ length: 21 }, (_, i) => `1 GET /x 200 ${i + 1}ms`).join('\n') + '\n', 'route   count  errors   p95\nGET /x     21       0  20ms'),
      O('broken lines', 'hello\n1 GET /a 200 5ms\n1 GET /a 200 5\n1 GET /a ok 5ms\n\n', 'route   count  errors   p95\nGET /a      1       0   5ms\nignored: 4'), O('IDs in the middle, and names with digits', '1 PUT /boats/7/crates/12 503 5ms\n1 GET /v2/a 200 4ms\n', 'route                      count  errors   p95\nPUT /boats/:id/crates/:id      1       1   5ms\nGET /v2/a                      1       0   4ms'),
      O('nothing', '', 'no requests'), O('only rubbish', 'x\n', 'no requests\nignored: 1')],
    [], 'Read, clean, group, calculate, print: five small steps with one function each. If you built it as one long `main`, build it again.', { difficulty: 'hard', assessment: true, demoInput: '09:15:02 GET /boats/7 200 34ms\n09:15:03 GET /health 200 1ms\n09:15:04 GET /boats/12?full=1 500 90ms\n' }),
  C('c12-queue', ['project', 'goroutines', 'retries', 'shutdown'], 'Project: The Job Queue', 'Mails, invoices and pictures: every serious backend has a queue like this one.',
    'Write a type `Queue`:\n\n- `NewQueue(workers, tries int, pause time.Duration) *Queue` starts the workers.\n- `Add(name string, work func() error) bool` puts a job into the queue and returns at once, no matter how many are waiting. After `Close` it returns `false`.\n- At most `workers` jobs run at the same time. Jobs start in the order in which they were added.\n- A job that returns an error (or **panics**) is tried again, up to `tries` times in total. Before the next try the worker waits `pause`.\n- `Close() map[string]string` takes no new jobs, waits until all waiting and running ones are finished, and returns the result of each job: `ok` or the text of the last error. For a panic it is `panic: ` and its text.\n- `Close` may be called twice and gives the same result. No goroutine is left afterwards.',
    `import (
	"errors"
	"fmt"
	"time"
)

type Queue struct {
	// Your code here
}

func NewQueue(workers, tries int, pause time.Duration) *Queue {
	return &Queue{}
}

func (q *Queue) Add(name string, work func() error) bool {
	return false
}

func (q *Queue) Close() map[string]string {
	return nil
}

func main() {
	q := NewQueue(2, 3, 10*time.Millisecond)
	q.Add("mail", func() error { return nil })
	q.Add("invoice", func() error { return errors.New("printer is off") })
	q.Add("picture", func() error { panic("no such file") })
	fmt.Println(q.Close())
}
`,
    `import (
	"errors"
	"fmt"
	"maps"
	"sync"
	"time"
)

type job struct {
	name string
	work func() error
}

type Queue struct {
	tries int
	pause time.Duration
	wg    sync.WaitGroup

	mu      sync.Mutex // guards the fields below
	news    *sync.Cond // something was added, or the queue was closed
	waiting []job
	closed  bool
	results map[string]string
}

func NewQueue(workers, tries int, pause time.Duration) *Queue {
	q := &Queue{tries: max(tries, 1), pause: pause, results: map[string]string{}}
	q.news = sync.NewCond(&q.mu)
	for range max(workers, 1) {
		q.wg.Go(q.worker)
	}
	return q
}

func (q *Queue) Add(name string, work func() error) bool {
	q.mu.Lock()
	defer q.mu.Unlock()
	if q.closed {
		return false
	}
	q.waiting = append(q.waiting, job{name, work})
	q.news.Signal()
	return true
}

// next waits for a job. It returns false when the queue is closed and empty.
func (q *Queue) next() (job, bool) {
	q.mu.Lock()
	defer q.mu.Unlock()
	for len(q.waiting) == 0 {
		if q.closed {
			return job{}, false
		}
		q.news.Wait()
	}
	j := q.waiting[0]
	q.waiting = q.waiting[1:]
	return j, true
}

func (q *Queue) worker() {
	for {
		j, ok := q.next()
		if !ok {
			return
		}
		result := "ok"
		for try := 1; ; try++ {
			err := safely(j.work)
			if err == nil {
				result = "ok"
				break
			}
			result = err.Error()
			if try == q.tries {
				break
			}
			time.Sleep(q.pause)
		}
		q.mu.Lock()
		q.results[j.name] = result
		q.mu.Unlock()
	}
}

// safely turns a panic into an error, so that one bad job can't end the program.
func safely(work func() error) (err error) {
	defer func() {
		if problem := recover(); problem != nil {
			err = fmt.Errorf("panic: %v", problem)
		}
	}()
	return work()
}

func (q *Queue) Close() map[string]string {
	q.mu.Lock()
	q.closed = true
	q.news.Broadcast()
	q.mu.Unlock()
	q.wg.Wait()
	q.mu.Lock()
	defer q.mu.Unlock()
	return maps.Clone(q.results)
}

func main() {
	q := NewQueue(2, 3, 10*time.Millisecond)
	q.Add("mail", func() error { return nil })
	q.Add("invoice", func() error { return errors.New("printer is off") })
	q.Add("picture", func() error { panic("no such file") })
	fmt.Println(q.Close())
}
`,
    [B('good, bad and crashed', 'q := NewQueue(2, 2, time.Millisecond)\nq.Add("mail", func() error { return nil })\nq.Add("bill", func() error { return errors.New("printer is off") })\nq.Add("photo", func() error { panic("no file") })\nreturn q.Close()', 'map[bill:printer is off mail:ok photo:panic: no file]'),
      B('the third try works', 'n := 0\nq := NewQueue(1, 3, time.Millisecond)\nq.Add("a", func() error { n++; if n < 3 { return errors.New("busy") }; return nil })\nr := q.Close()\nreturn show(n, r["a"])', '3, "ok"'),
      B('not more tries than allowed', 'n := 0\nq := NewQueue(1, 3, time.Millisecond)\nq.Add("a", func() error { n++; return fmt.Errorf("try %d", n) })\nr := q.Close()\nreturn show(n, r["a"])', '3, "try 3"'),
      B('add never waits', 'q := NewQueue(1, 1, 0)\nstart := time.Now()\nfor i := range 30 { q.Add(fmt.Sprint(i), func() error { time.Sleep(2 * time.Millisecond); return nil }) }\nquick := time.Since(start) < 20*time.Millisecond\nreturn show(quick, len(q.Close()))', 'true, 30'),
      B('as many as allowed, not more', 'now, most := 0, 0\nq := NewQueue(3, 1, 0)\nfor i := range 12 { q.Add(fmt.Sprint(i), func() error { now++; most = max(most, now); time.Sleep(3 * time.Millisecond); now--; return nil }) }\nq.Close()\nreturn most', '3'),
      B('in the right order', 'order := ""\nq := NewQueue(1, 1, 0)\nfor _, n := range []string{"a", "b", "c", "d"} { q.Add(n, func() error { order += n; time.Sleep(time.Millisecond); return nil }) }\nq.Close()\nreturn order', '"abcd"'),
      B('closed is closed', 'q := NewQueue(2, 1, 0)\nfirst := q.Add("a", func() error { return nil })\nq.Close()\nreturn show(first, q.Add("b", func() error { return nil }), q.Close())', 'true, false, map[a:ok]'),
      B('no goroutine is left', 'time.Sleep(5 * time.Millisecond)\nbefore := runtime.NumGoroutine()\nq := NewQueue(5, 1, 0)\nq.Add("a", func() error { return nil })\nq.Close()\ntime.Sleep(5 * time.Millisecond)\nreturn runtime.NumGoroutine() - before', '0'),
      B('pause between the tries, not after the last', 'q := NewQueue(1, 2, 200*time.Millisecond)\nstart := time.Now()\nq.Add("a", func() error { return errors.New("x") })\nq.Close()\nd := time.Since(start)\nreturn show(d >= 200*time.Millisecond, d < 390*time.Millisecond)', 'true, true')],
    [], 'The waiting jobs live in a slice under a lock, so `Add` never blocks. `sync.Cond` wakes a sleeping worker. A channel with a big buffer looks simpler, but one day it is full.', { difficulty: 'hard', assessment: true }),
  C('c12-shop', ['project', 'HTTP', 'transactions', 'idempotency'], 'Project: The Fish Order Service', 'Everything together: JSON, rules, money, parallel requests and the same order sent twice.',
    'Write `NewShop(stock map[string]Fish) http.Handler`, with `type Fish struct { Kilos, PaisePerKilo int }`.\n\n**`POST /orders`** with the header `Order-Key` and a body like `{"items":[{"fish":"tuna","kilos":2}]}`:\n\n| Case | Answer |\n|---|---|\n| no `Order-Key` | 400 `{"error":"Order-Key is missing"}` |\n| not readable | 400 `{"error":"invalid JSON"}` |\n| no items, or `kilos` below 1 | 422 `{"error":"every item needs a fish and at least 1 kilo"}` |\n| unknown fish | 422 `{"error":"unknown fish: eel"}` |\n| not enough | 409 `{"error":"only 3 kilos of tuna left"}` |\n| fine | 201 `{"id":1,"paise":48000}` |\n\n- An order takes **everything or nothing** from the stock. The same fish may stand in several items: then the sum counts.\n- The first item with a problem decides the error, unknown fish before missing kilos.\n- The same `Order-Key` again gives the **same answer** as the first time (201 with the same ID), without taking anything from the stock. Only successful orders are remembered.\n\n**`GET /stock`** answers with the kilos: `{"crab":5,"tuna":3}`.\n\nThe map of the caller stays as it is.',
    `import (
	"net/http"
)

type Fish struct{ Kilos, PaisePerKilo int }

func NewShop(stock map[string]Fish) http.Handler {
	mux := http.NewServeMux()
	// Your code here
	return mux
}

func main() {
	http.ListenAndServe(":8080", NewShop(map[string]Fish{"tuna": {10, 24000}, "crab": {5, 60000}}))
}

// try: POST /orders {"items":[{"fish":"tuna","kilos":2}]} with Order-Key: a1
// try: GET /stock
`,
    G(`import (
	"encoding/json"
	"fmt"
	"maps"
	"net/http"
	"sync"
)

type Fish struct{ Kilos, PaisePerKilo int }

type item struct {
	Fish  string ~json:"fish"~
	Kilos int    ~json:"kilos"~
}

type receipt struct {
	ID    int ~json:"id"~
	Paise int ~json:"paise"~
}

// problem is an error that the customer may read.
type problem struct {
	status int
	text   string
}

func (p *problem) Error() string { return p.text }

type shop struct {
	mu    sync.Mutex // guards the fields below
	stock map[string]Fish
	last  int
	done  map[string]receipt // by Order-Key
}

// order does everything under one lock: look, check, take, remember.
func (s *shop) order(key string, items []item) (receipt, *problem) {
	s.mu.Lock()
	defer s.mu.Unlock()
	if r, ok := s.done[key]; ok {
		return r, nil
	}
	wanted := map[string]int{}
	for _, it := range items {
		if _, ok := s.stock[it.Fish]; !ok {
			return receipt{}, &problem{http.StatusUnprocessableEntity, "unknown fish: " + it.Fish}
		}
	}
	paise := 0
	for _, it := range items {
		fish := s.stock[it.Fish]
		// Not wanted + Kilos > stock: a huge number would run over.
		if it.Kilos > fish.Kilos-wanted[it.Fish] {
			return receipt{}, &problem{http.StatusConflict, fmt.Sprintf("only %d kilos of %s left", fish.Kilos, it.Fish)}
		}
		wanted[it.Fish] += it.Kilos
		paise += it.Kilos * fish.PaisePerKilo
	}
	for name, kilos := range wanted {
		fish := s.stock[name]
		fish.Kilos -= kilos
		s.stock[name] = fish
	}
	s.last++
	r := receipt{ID: s.last, Paise: paise}
	s.done[key] = r
	return r, nil
}

func (s *shop) postOrder(w http.ResponseWriter, r *http.Request) {
	key := r.Header.Get("Order-Key")
	if key == "" {
		send(w, http.StatusBadRequest, map[string]string{"error": "Order-Key is missing"})
		return
	}
	var body struct {
		Items []item ~json:"items"~
	}
	if err := json.NewDecoder(http.MaxBytesReader(w, r.Body, 1<<20)).Decode(&body); err != nil {
		send(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON"})
		return
	}
	bad := len(body.Items) == 0
	for _, it := range body.Items {
		bad = bad || it.Fish == "" || it.Kilos < 1
	}
	if bad {
		send(w, http.StatusUnprocessableEntity, map[string]string{"error": "every item needs a fish and at least 1 kilo"})
		return
	}
	done, p := s.order(key, body.Items)
	if p != nil {
		send(w, p.status, map[string]string{"error": p.text})
		return
	}
	send(w, http.StatusCreated, done)
}

func (s *shop) getStock(w http.ResponseWriter, r *http.Request) {
	kilos := map[string]int{}
	s.mu.Lock()
	for name, fish := range s.stock {
		kilos[name] = fish.Kilos
	}
	s.mu.Unlock()
	send(w, http.StatusOK, kilos)
}

func send(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

func NewShop(stock map[string]Fish) http.Handler {
	s := &shop{stock: map[string]Fish{}, done: map[string]receipt{}}
	maps.Copy(s.stock, stock)
	mux := http.NewServeMux()
	mux.HandleFunc("POST /orders", s.postOrder)
	mux.HandleFunc("GET /stock", s.getStock)
	return mux
}

func main() {
	http.ListenAndServe(":8080", NewShop(map[string]Fish{"tuna": {10, 24000}, "crab": {5, 60000}}))
}

// try: POST /orders {"items":[{"fish":"tuna","kilos":2}]} with Order-Key: a1
// try: GET /stock
`),
    shopChecks(), [], 'One lock around "look, check, take, remember" makes the order a small transaction. The key makes a second click harmless. In a real shop both live in the database.', { difficulty: 'hard', assessment: true }),
  S('kc-c12-review', ['code review', 'security'], 'Final Check: Review This Handler', 'Reading the code of others is half of the job, and more than half when a machine wrote it.',
    'A colleague (or an AI) has sent you this handler. It passes all tests. One line lets every visitor read the orders of **others**. Which one?',
    'func (s *Server) order(w http.ResponseWriter, r *http.Request) {\n\tuser, ok := s.auth.User(token(r))\n\tif !ok {\n\t\thttp.Error(w, "please log in", http.StatusUnauthorized)\n\t\treturn\n\t}\n\tlog.Printf("user %s asks for order %s", user, r.PathValue("id"))\n\trow := s.db.QueryRowContext(r.Context(),\n\t\t"SELECT fish, kilos FROM orders WHERE id = ?", r.PathValue("id"))\n\tvar o Order\n\tif err := row.Scan(&o.Fish, &o.Kilos); err != nil {\n\t\thttp.Error(w, "no such order", http.StatusNotFound)\n\t\treturn\n\t}\n\tjson.NewEncoder(w).Encode(o)\n}', 8,
    [], 'The handler knows who asks and never uses it. `... WHERE id = ? AND customer = ?` with the user closes the hole. The placeholder protects from SQL injection, but not from curious customers. This bug is called IDOR and is among the most common ones.', { assessment: true }),
  M('kc-c12-start', ['planning'], 'Final Check: An Empty File', 'This is the moment that decides if you can program or only finish programs of others.',
    'Your boss wants a service that sends each boat its weather in the morning. You have an empty file and no AI. What do you do **first**?', '',
    ['Write one example by hand: this boat, this weather, this message. Then the function that makes exactly this message', 'Set up the database, Docker, the folders and the tests, so that you can fully concentrate on the logic when you begin with it', 'Look for a framework that can do everything', 'Write main from top to bottom and test it at the end'],
    [], 'A small example shows what goes in and what comes out. The function without network and database is easy to write and to test. Everything else is wrapped around it, one layer after the other.', { assessment: true })
];

/** Calls Allow for one client. Each number is the pause in seconds before the call. */
function play(limiter, pauses) {
  return `now := time.Unix(0, 0)\nclock := func() time.Time { return now }\nl := ${limiter}\n` + pauses.map((s, i) => `now = now.Add(${s} * time.Second)\nr${i} := l.Allow("a")`).join('\n') + `\nreturn show(${pauses.map((_, i) => 'r' + i).join(', ')})`;
}

function shopChecks() {
  const shop = 'NewShop(map[string]Fish{"tuna": {10, 24000}, "crab": {5, 60000}})';
  const order = (key, ...items) => ['POST', '/orders', { items: items.map(([fish, kilos]) => ({ fish, kilos })) }, key ? { 'Order-Key': key } : {}];
  const stock = ['GET', '/stock'];
  return [
    W('two orders', shop, [order('a', ['tuna', 2]), order('b', ['crab', 1], ['tuna', 1]), stock], ['201 {"id":1,"paise":48000}', '201 {"id":2,"paise":84000}', '200 {"crab":4,"tuna":7}']),
    W('the same key twice', shop, [order('a', ['tuna', 2]), order('a', ['tuna', 2]), order('b', ['tuna', 1]), stock], ['201 {"id":1,"paise":48000}', '201 {"id":1,"paise":48000}', '201 {"id":2,"paise":24000}', '200 {"crab":5,"tuna":7}']),
    W('all or nothing', shop, [order('a', ['tuna', 2], ['crab', 6]), stock], ['409 {"error":"only 5 kilos of crab left"}', '200 {"crab":5,"tuna":10}']),
    W('a refused order can be sent again', shop, [order('a', ['crab', 6]), order('a', ['crab', 5]), stock], ['409 {"error":"only 5 kilos of crab left"}', '201 {"id":1,"paise":300000}', '200 {"crab":0,"tuna":10}']),
    W('the same fish in two items', shop, [order('a', ['tuna', 6], ['tuna', 5]), order('b', ['tuna', 6], ['tuna', 4]), stock], ['409 {"error":"only 10 kilos of tuna left"}', '201 {"id":1,"paise":240000}', '200 {"crab":5,"tuna":0}']),
    W('unknown fish', shop, [order('a', ['tuna', 99], ['eel', 1]), stock], ['422 {"error":"unknown fish: eel"}', '200 {"crab":5,"tuna":10}']),
    W('bad requests', shop, [order('', ['tuna', 1]), ['POST', '/orders', 'x', { 'Order-Key': 'a' }], order('a'), order('a', ['tuna', 0]), order('a', ['tuna', -5]), stock], ['400 {"error":"Order-Key is missing"}', '400 {"error":"invalid JSON"}', ...Array(3).fill('422 {"error":"every item needs a fish and at least 1 kilo"}'), '200 {"crab":5,"tuna":10}']),
    W('a huge number', shop, [order('a', ['tuna', 1], ['tuna', '9223372036854775807']), ['POST', '/orders', '{"items":[{"fish":"tuna","kilos":1},{"fish":"tuna","kilos":9223372036854775807}]}', { 'Order-Key': 'a' }], stock], ['400 {"error":"invalid JSON"}', '409 {"error":"only 10 kilos of tuna left"}', '200 {"crab":5,"tuna":10}']),
    B('many at the same time', `h := ${shop}
var wg sync.WaitGroup
var good atomic.Int64
for i := range 30 {
	wg.Go(func() {
		req := httptest.NewRequest("POST", "/orders", strings.NewReader(${TICK}{"items":[{"fish":"tuna","kilos":1}]}${TICK}))
		req.Header.Set("Order-Key", fmt.Sprint(i))
		w := httptest.NewRecorder()
		h.ServeHTTP(w, req)
		if w.Code == 201 { good.Add(1) }
	})
}
wg.Wait()
return good.Load()`, '10'),
    B('the map of the caller', 'stock := map[string]Fish{"tuna": {10, 1}}\nh := NewShop(stock)\nreq := httptest.NewRequest("POST", "/orders", strings.NewReader(`{"items":[{"fish":"tuna","kilos":1}]}`))\nreq.Header.Set("Order-Key", "a")\nh.ServeHTTP(httptest.NewRecorder(), req)\nreturn stock["tuna"].Kilos', '10')
  ];
}
