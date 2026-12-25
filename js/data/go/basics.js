/** Go track, chapters 1 to 4. */
import { M, S, C, T, B, O } from './kit.js';

export const GO_BASICS = [
  // ---------- 1 First Steps ----------
  M('kc-c1-zero', ['zero values', 'variables'], 'The Empty Box', 'Go never leaves a variable without a value. If you know which one it gets, half of all "why is it 0?" questions are gone.',
    'What does this print?', 'var boats int\nvar name string\nvar open bool\nfmt.Printf("%d [%s] %t", boats, name, open)',
    ['0 [] false', 'nil [nil] nil', '0 [nil] false', 'It does not compile, because nothing was assigned'],
    ['Every type has a value for "nothing yet".', 'The one of a number is 0. What fits a text?'],
    'A variable without a value gets the **zero value** of its type: `0`, `""`, `false`, and `nil` only for pointers, slices, maps, channels, functions and interfaces.'),
  C('c1-label', ['bufio.Scanner', 'strings', 'Printf'], 'A Label for the Box', 'Reading lines, cleaning them and printing them in columns is what every small tool does.',
    'Two lines come in: the name of a fish and the weight in kilos. Both can have spaces at the start or the end.\n\nPrint three lines. The line of `=` is as long as the name, counted in **letters**:\n\n```\nPROMFRET\n========\n  12.50 kg\n```\n\nThe number has two digits after the dot and takes **7 places** in total, filled with spaces on the left.\n\nIf the second line isn\'t a number, print only `bad weight: abc` with the text that came in.',
    `import (
	"bufio"
	"fmt"
	"os"
)

func main() {
	lines := bufio.NewScanner(os.Stdin)
	lines.Scan()
	name := lines.Text()
	// Your code here
	fmt.Println(name)
}
`,
    `import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
	"unicode/utf8"
)

func main() {
	lines := bufio.NewScanner(os.Stdin)
	lines.Scan()
	name := strings.TrimSpace(lines.Text())
	lines.Scan()
	text := strings.TrimSpace(lines.Text())
	kilos, err := strconv.ParseFloat(text, 64)
	if err != nil {
		fmt.Println("bad weight:", text)
		return
	}
	fmt.Println(strings.ToUpper(name))
	fmt.Println(strings.Repeat("=", utf8.RuneCountInString(name)))
	fmt.Printf("%7.2f kg\\n", kilos)
}
`,
    [O('a plain fish', 'Promfret\n12.5\n', 'PROMFRET\n========\n  12.50 kg'), O('spaces around both', '  Tuna \n 101.253 \n', 'TUNA\n====\n 101.25 kg'),
      O('a name with an accent', 'Doré\n3\n', 'DORÉ\n====\n   3.00 kg'), O('not a number', 'Tuna\n abc \n', 'bad weight: abc')],
    ['`strings.TrimSpace` cleans a text, `strconv.ParseFloat(text, 64)` gives a number and an error.', '`len("é")` is 2, because it counts bytes. `utf8.RuneCountInString` counts letters.', '`%7.2f` means: 7 places in total, 2 after the dot.'],
    'Input from outside always gets cleaned and checked first. `ParseFloat` answers with two values, and the second one says if the first is worth anything.', { difficulty: 'easy', demoInput: 'Promfret\n12.5\n' }),
  C('c1-bill', ['integers', 'money', 'division'], 'Money in the Smallest Coin', 'A price of 0.1 + 0.2 is not 0.3 in a `float64`. Money is counted in whole paise.',
    'Write `BillText(pricePaise, kilos, taxPercent int) string`.\n\n- The price of one kilo is in **paise** (100 paise = 1 rupee).\n- The tax is rounded to whole paise, half goes up.\n- Return the total like this: `Rs 1234.05`\n\nNo `float64` anywhere. For the amounts here everything is 0 or more.',
    `import "fmt"

func BillText(pricePaise, kilos, taxPercent int) string {
	// Your code here
	return ""
}

func main() {
	fmt.Println(BillText(12050, 3, 5))
}
`,
    `import "fmt"

func BillText(pricePaise, kilos, taxPercent int) string {
	sum := pricePaise * kilos
	tax := (sum*taxPercent + 50) / 100
	total := sum + tax
	return fmt.Sprintf("Rs %d.%02d", total/100, total%100)
}

func main() {
	fmt.Println(BillText(12050, 3, 5))
}
`,
    [T('without tax', 'BillText(12050, 2, 0)', '"Rs 241.00"'), T('one digit of paise', 'BillText(105, 1, 0)', '"Rs 1.05"'), T('half a paisa goes up', 'BillText(10, 1, 5)', '"Rs 0.11"'),
      T('less than half goes down', 'BillText(49, 1, 5)', '"Rs 0.51"'), T('nothing bought', 'BillText(500, 0, 18)', '"Rs 0.00"'), T('a big order', 'BillText(99999, 1000, 18)', '"Rs 1179988.20"')],
    ['Dividing whole numbers cuts off the rest: `199 / 100` is `1`.', 'To round, add half of the divisor before you divide.', '`%02d` prints `5` as `05`.'],
    '`/` with whole numbers cuts, `%` gives the rest. Adding 50 before `/ 100` rounds half up.'),

  // ---------- 2 Decide, Repeat, Collect ----------
  C('c2-fee', ['switch', 'min'], 'The Harbour Fee', 'Price steps are in every shop system, and the bugs always sit exactly on the borders.',
    'Write `Fee(kilos int) int`. It returns the fee in rupees:\n\n| Kilos | Fee |\n|---|---|\n| 0 or less | 0 |\n| 1 to 100 | 5 for each kilo |\n| 101 to 1000 | 500, and 3 for each kilo **above 100** |\n| more than 1000 | 3200, and 1 for each kilo above 1000 |\n\nNobody pays more than **10000**.',
    `import "fmt"

func Fee(kilos int) int {
	// Your code here
	return 0
}

func main() {
	for _, kilos := range []int{0, 100, 101, 1000, 20000} {
		fmt.Println(kilos, "kg:", Fee(kilos))
	}
}
`,
    `import "fmt"

func Fee(kilos int) int {
	switch {
	case kilos <= 0:
		return 0
	case kilos <= 100:
		return kilos * 5
	case kilos <= 1000:
		return 500 + (kilos-100)*3
	default:
		return min(3200+(kilos-1000), 10000)
	}
}

func main() {
	for _, kilos := range []int{0, 100, 101, 1000, 20000} {
		fmt.Println(kilos, "kg:", Fee(kilos))
	}
}
`,
    [T('nothing', 'Fee(0)', '0'), T('a mistake in the form', 'Fee(-5)', '0'), T('one kilo', 'Fee(1)', '5'), T('the end of the first step', 'Fee(100)', '500'), T('one kilo more', 'Fee(101)', '503'),
      T('the end of the second step', 'Fee(1000)', '3200'), T('one kilo more again', 'Fee(1001)', '3201'), T('just below the limit', 'Fee(7799)', '9999'), T('far above the limit', 'Fee(20000)', '10000')],
    ['A `switch` without a value reads its cases from top to bottom and takes the first true one.', 'Only the kilos above the border get the new price: `(kilos-100)*3`.', '`min(a, b)` is built in.'],
    'Because the cases are read from top to bottom, each one only needs its upper border.', { difficulty: 'easy' }),
  M('kc-c2-append', ['slices', 'append'], 'Two Slices, One Array', 'This surprise has cost Go developers whole nights: a change over here shows up over there.',
    'What does this print?', 'morning := []string{"tuna", "crab", "squid"}\nfirst := morning[:2]\nfirst = append(first, "shrimp")\nfmt.Println(morning)',
    ['[tuna crab shrimp]', '[tuna crab squid]', '[tuna crab squid shrimp]', 'It stops with an index error'],
    ['`morning[:2]` copies nothing. It is a window on the same array.', 'Is there still room behind the two values of `first`?'],
    '`first` has length 2 but capacity 3, so `append` writes into the place behind it, and there stands `squid`. `slices.Clone(morning[:2])` makes a slice of its own.'),
  C('c2-catch', ['maps', 'sorting'], 'What Came In Today', 'Counting and ranking is the heart of every report.',
    'Each line of the input is a catch, for example `tuna 12`. The same fish can come many times, with big and small letters mixed.\n\nPrint one line for each fish, like `tuna: 30`:\n\n- the heaviest sum first\n- the same sum: by name, a to z\n- names in small letters\n\nLines that aren\'t exactly a name and a whole number are skipped. At the end print `skipped: 2`, but only if something was skipped.',
    `import (
	"bufio"
	"fmt"
	"os"
	"strings"
)

func main() {
	sums := map[string]int{}
	lines := bufio.NewScanner(os.Stdin)
	for lines.Scan() {
		parts := strings.Fields(lines.Text())
		// Your code here
		_ = parts
	}
	fmt.Println(len(sums))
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

func main() {
	sums := map[string]int{}
	skipped := 0
	lines := bufio.NewScanner(os.Stdin)
	for lines.Scan() {
		parts := strings.Fields(lines.Text())
		if len(parts) != 2 {
			skipped++
			continue
		}
		kilos, err := strconv.Atoi(parts[1])
		if err != nil {
			skipped++
			continue
		}
		sums[strings.ToLower(parts[0])] += kilos
	}
	names := slices.SortedFunc(maps.Keys(sums), func(a, b string) int {
		return cmp.Or(cmp.Compare(sums[b], sums[a]), cmp.Compare(a, b))
	})
	for _, name := range names {
		fmt.Printf("%s: %d\\n", name, sums[name])
	}
	if skipped > 0 {
		fmt.Println("skipped:", skipped)
	}
}
`,
    [O('sums and order', 'tuna 12\ncrab 5\nTuna 18\n', 'tuna: 30\ncrab: 5'), O('the same sum', 'squid 4\ncrab 4\nanchovy 4\ntuna 9\n', 'tuna: 9\nanchovy: 4\ncrab: 4\nsquid: 4'),
      O('broken lines', 'tuna 12\ntuna\n\ntuna many\nblue tuna 5\ntuna 5 kg\n', 'tuna: 12\nskipped: 5'), O('no input', '', '')],
    ['`sums[name] += kilos` works even if the name is new: a missing key counts as 0.', 'The order of a map is different every time. Collect the names, sort them, then print.', '`cmp.Or(first, second)` takes the second comparison only when the first says "equal".'],
    'A map has no order, so a report always needs a sorted list of keys. Sorting by two things is one comparison after the other.', { demoInput: 'tuna 12\ncrab 5\nTuna 18\nnonsense\n' }),
  C('c2-split', ['slices', 'debugging'], 'Fix It: The Crates Mix Themselves Up', 'The code is short, it compiles and it is wrong only sometimes. Exactly like in real life.',
    '`Pack(fish, size)` cuts a list into crates with at most `size` pieces. `PackWithIce` does the same and puts `"ice"` at the end of every crate.\n\nThe crates of `PackWithIce` come out wrong: fish disappear. `Pack` alone is fine, and the list of the caller must stay as it was.\n\nFind out why, **before** you change something. Then repair it. Also make sure that a `size` below 1 gives one crate with everything instead of running forever.',
    `import "fmt"

func Pack(fish []string, size int) [][]string {
	var crates [][]string
	for start := 0; start < len(fish); start += size {
		end := min(start+size, len(fish))
		crates = append(crates, fish[start:end])
	}
	return crates
}

func PackWithIce(fish []string, size int) [][]string {
	crates := Pack(fish, size)
	for i := range crates {
		crates[i] = append(crates[i], "ice")
	}
	return crates
}

func main() {
	fmt.Println(PackWithIce([]string{"tuna", "crab", "squid", "eel", "ray"}, 2))
}
`,
    `import "fmt"

func Pack(fish []string, size int) [][]string {
	if size < 1 {
		size = max(len(fish), 1)
	}
	var crates [][]string
	for start := 0; start < len(fish); start += size {
		end := min(start+size, len(fish))
		// The third number is the capacity: an append can't reach the next crate.
		crates = append(crates, fish[start:end:end])
	}
	return crates
}

func PackWithIce(fish []string, size int) [][]string {
	crates := Pack(fish, size)
	for i := range crates {
		crates[i] = append(crates[i], "ice")
	}
	return crates
}

func main() {
	fmt.Println(PackWithIce([]string{"tuna", "crab", "squid", "eel", "ray"}, 2))
}
`,
    [T('crates without ice', 'Pack([]string{"a", "b", "c"}, 2)', '[["a" "b"] ["c"]]'), T('crates with ice', 'PackWithIce([]string{"a", "b", "c", "d", "e"}, 2)', '[["a" "b" "ice"] ["c" "d" "ice"] ["e" "ice"]]'),
      B('the list of the caller stays the same', 'fish := []string{"a", "b", "c", "d"}\nPackWithIce(fish, 2)\nreturn fish', '["a" "b" "c" "d"]'), T('size 0', 'Pack([]string{"a", "b"}, 0)', '[["a" "b"]]'), T('nothing to pack', 'len(Pack(nil, 0))', '0')],
    ['Print `len` and `cap` of the first crate. How much room does it see behind its end?', 'The crates are windows on one array. `append` writes into the room behind the window.', '`list[a:b:c]` limits the capacity to `c-a`. A copy with `slices.Clone` works too.'],
    'All crates share one array. With `fish[start:end:end]` each window ends at its own border, so `append` has to make a new array.'),

  // ---------- 3 Functions and Errors ----------
  M('kc-c3-defer', ['defer', 'closures'], 'What Runs Last?', '`defer` closes files and frees locks. You have to know when, and with which values.',
    'What does this print?', 'func main() {\n\tfor i := range 3 {\n\t\tdefer fmt.Print(i, " ")\n\t}\n\tfmt.Print("end ")\n}',
    ['end 2 1 0', '0 1 2 end', 'end 0 1 2', 'end 2 2 2'],
    ['`defer` puts a call aside until the **function** ends, not the loop.', 'The calls are stacked like plates.'],
    'Deferred calls run when the function returns, the last one first. Their arguments are fixed in the moment of the `defer` line.'),
  C('c3-weight', ['errors', 'strconv', 'multiple results'], 'Read a Weight', 'Functions that say exactly what is wrong save hours of searching.',
    'Write `Grams(text string) (int, error)`. It reads a weight: `"2kg"`, `"250g"`, `"1.5kg"`, `" 3 KG "`.\n\n- Spaces around it, spaces before the unit and big letters are fine.\n- With `kg` up to three digits may stand after the dot. Grams are always whole.\n- Everything else gives `0` and an error with exactly this text: `weight "abc": no unit`, `weight "xkg": not a number` or `weight "-2kg": below zero`. Between the quotes stands the text as it came in.\n\nNo rounding mistakes: `"1.005kg"` is 1005.',
    `import "fmt"

func Grams(text string) (int, error) {
	// Your code here
	return 0, nil
}

func main() {
	for _, text := range []string{"2kg", "1.5kg", "250g", "abc", "-2kg"} {
		grams, err := Grams(text)
		fmt.Println(text, grams, err)
	}
}
`,
    `import (
	"fmt"
	"strconv"
	"strings"
)

func Grams(text string) (int, error) {
	clean := strings.ToLower(strings.TrimSpace(text))
	number, isKilo := strings.CutSuffix(clean, "kg")
	if !isKilo {
		var isGram bool
		if number, isGram = strings.CutSuffix(clean, "g"); !isGram {
			return 0, fmt.Errorf("weight %q: no unit", text)
		}
	}
	number = strings.TrimSpace(number)
	if isKilo {
		// 1.5 kilos are 1500 grams: move the dot three places, without float64.
		whole, part, hasDot := strings.Cut(number, ".")
		if hasDot && (part == "" || len(part) > 3) {
			return 0, fmt.Errorf("weight %q: not a number", text)
		}
		number = whole + part + strings.Repeat("0", 3-len(part))
		if whole == "" || whole == "-" {
			return 0, fmt.Errorf("weight %q: not a number", text)
		}
	}
	grams, err := strconv.Atoi(number)
	if err != nil {
		return 0, fmt.Errorf("weight %q: not a number", text)
	}
	if grams < 0 {
		return 0, fmt.Errorf("weight %q: below zero", text)
	}
	return grams, nil
}

func main() {
	for _, text := range []string{"2kg", "1.5kg", "250g", "abc", "-2kg"} {
		grams, err := Grams(text)
		fmt.Println(text, grams, err)
	}
}
`,
    [T('kilos', 'Grams("2kg")', '2000, nil'), T('grams', 'Grams("250g")', '250, nil'), T('a dot', 'Grams("1.5kg")', '1500, nil'), T('three digits after the dot', 'Grams("1.005kg")', '1005, nil'), T('spaces and big letters', 'Grams(" 3 KG ")', '3000, nil'),
      T('no unit', 'Grams("abc")', '0, error: weight "abc": no unit'), T('nothing at all', 'Grams("")', '0, error: weight "": no unit'), T('not a number', 'Grams("xkg")', '0, error: weight "xkg": not a number'),
      T('half a gram', 'Grams("1.5g")', '0, error: weight "1.5g": not a number'), T('only a unit', 'Grams("kg")', '0, error: weight "kg": not a number'), T('below zero', 'Grams(" -2kg")', '0, error: weight " -2kg": below zero')],
    ['`strings.CutSuffix(text, "kg")` gives the rest and says if the ending was there.', 'Test for `kg` before `g`, because both end with `g`.', '`%q` prints a text with quotes. `1.5` with three places is `1` + `500`: work with the digits, not with `float64`.'],
    'Every way through the function ends with a clear answer: a value and `nil`, or the zero value and an error that names the input.', { difficulty: 'hard' }),
  C('c3-retry', ['errors.Is', 'errors.As', 'wrapping'], 'Try Again, but Not Always', 'A busy network is worth a second try. A wrong password is not. Errors have to carry that difference.',
    '`ErrBusy` exists already. Write `Retry(times int, work func() error) error`:\n\n- It calls `work` until it returns `nil`, at most `times` times.\n- It tries again only when the error **is** `ErrBusy`, also when it is wrapped inside of another error.\n- Any other error comes back at once and unchanged.\n- After the last try it returns an error with the text `gave up after 3 tries: ` plus the last error. `errors.Is(err, ErrBusy)` must still be true for it.\n- `times` below 1 counts as 1.',
    `import (
	"errors"
	"fmt"
)

var ErrBusy = errors.New("line is busy")

func Retry(times int, work func() error) error {
	// Your code here
	return work()
}

func main() {
	count := 0
	err := Retry(3, func() error {
		count++
		return fmt.Errorf("call %d: %w", count, ErrBusy)
	})
	fmt.Println(count, err)
}
`,
    `import (
	"errors"
	"fmt"
)

var ErrBusy = errors.New("line is busy")

func Retry(times int, work func() error) error {
	times = max(times, 1)
	var err error
	for range times {
		err = work()
		if err == nil || !errors.Is(err, ErrBusy) {
			return err
		}
	}
	return fmt.Errorf("gave up after %d tries: %w", times, err)
}

func main() {
	count := 0
	err := Retry(3, func() error {
		count++
		return fmt.Errorf("call %d: %w", count, ErrBusy)
	})
	fmt.Println(count, err)
}
`,
    [B('works at once', 'n := 0\nerr := Retry(3, func() error { n++; return nil })\nreturn fmt.Sprint(n, err)', '"1 <nil>"'), B('works the third time', 'n := 0\nerr := Retry(5, func() error { n++; if n < 3 { return ErrBusy }; return nil })\nreturn fmt.Sprint(n, err)', '"3 <nil>"'),
      B('stays busy', 'n := 0\nerr := Retry(3, func() error { n++; return fmt.Errorf("call %d: %w", n, ErrBusy) })\nreturn fmt.Sprint(n, " ", err, " ", errors.Is(err, ErrBusy))', '"3 gave up after 3 tries: call 3: line is busy true"'),
      B('another error', 'n := 0\nwrong := errors.New("wrong password")\nerr := Retry(3, func() error { n++; return wrong })\nreturn fmt.Sprint(n, err == wrong)', '"1 true"'), B('zero tries count as one', 'n := 0\nRetry(0, func() error { n++; return ErrBusy })\nreturn n', '1')],
    ['`errors.Is(err, ErrBusy)` looks through all wrappings. `==` doesn\'t.', '`fmt.Errorf("...: %w", err)` wraps. With `%v` the original would be lost.', '`for range times` repeats without a counter.'],
    '`%w` keeps the original error inside, and `errors.Is` finds it again. So the caller can decide by kind and a person still reads the whole story.'),
  S('c3-shadow', ['shadowing', 'errors'], 'The Error That Vanished', 'The program says "saved", and nothing was saved. No crash, no message.',
    'The function should return the error of `write`. It always returns `nil`. Which line is wrong?',
    'func save(name string, data []byte) error {\n\tvar err error\n\tif len(data) > 0 {\n\t\terr := write(name, data)\n\t\tif err != nil {\n\t\t\tlog.Println("not saved:", err)\n\t\t}\n\t}\n\treturn err\n}', 3,
    ['How many variables with the name `err` are in this function?', '`:=` always makes a new one in the block where it stands.'],
    'Inside of the `if` the `:=` makes a **second** `err`. It is gone at the closing bracket, and the outer one is still `nil`. With `=` it would be the same variable. The tool `staticcheck` and your editor warn about such cases.'),

  // ---------- 4 Structs, Methods, Interfaces ----------
  C('c4-crate', ['structs', 'pointer receiver', 'sentinel errors'], 'The Ice Box', 'Methods that guard the data of a type are the most important building block of Go.',
    'Write a type `Box` with `NewBox(limit int) *Box` and three methods. All weights are in kilos.\n\n- `Add(name string, kilos int) error` puts something in. It returns `ErrWeight` when `kilos` is below 1, and `ErrFull` when it would get heavier than `limit`. With an error nothing changes.\n- `Take(name string, kilos int) error` takes something out, or returns `ErrMissing` when there isn\'t enough. When nothing is left of a fish, its name is gone.\n- `Names() []string` returns the names, a to z.\n\n`Take` with less than 1 kilo is `ErrWeight` as well.',
    `import (
	"errors"
	"fmt"
)

var (
	ErrWeight  = errors.New("weight must be at least 1")
	ErrFull    = errors.New("box is full")
	ErrMissing = errors.New("not enough in the box")
)

type Box struct {
	limit int
}

func NewBox(limit int) *Box {
	return &Box{limit: limit}
}

// Your code here: Add, Take and Names

func main() {
	fmt.Println(NewBox(10))
}
`,
    `import (
	"errors"
	"fmt"
	"maps"
	"slices"
)

var (
	ErrWeight  = errors.New("weight must be at least 1")
	ErrFull    = errors.New("box is full")
	ErrMissing = errors.New("not enough in the box")
)

type Box struct {
	limit int
	total int
	kilos map[string]int
}

func NewBox(limit int) *Box {
	return &Box{limit: limit, kilos: map[string]int{}}
}

func (b *Box) Add(name string, kilos int) error {
	if kilos < 1 {
		return ErrWeight
	}
	if b.total+kilos > b.limit {
		return ErrFull
	}
	b.kilos[name] += kilos
	b.total += kilos
	return nil
}

func (b *Box) Take(name string, kilos int) error {
	if kilos < 1 {
		return ErrWeight
	}
	if b.kilos[name] < kilos {
		return ErrMissing
	}
	b.kilos[name] -= kilos
	b.total -= kilos
	if b.kilos[name] == 0 {
		delete(b.kilos, name)
	}
	return nil
}

func (b *Box) Names() []string {
	return slices.Sorted(maps.Keys(b.kilos))
}

func main() {
	box := NewBox(10)
	fmt.Println(box.Add("tuna", 7), box.Add("crab", 4), box.Names())
}
`,
    [B('two kinds', 'b := NewBox(10)\nb.Add("tuna", 5)\nb.Add("crab", 2)\nreturn b.Names()', '["crab" "tuna"]'), B('six kinds', 'b := NewBox(10)\nfor _, name := range []string{"tuna", "crab", "squid", "eel", "sardine", "anchovy"} {\n\tb.Add(name, 1)\n}\nreturn b.Names()', '["anchovy" "crab" "eel" "sardine" "squid" "tuna"]'), B('exactly full is fine, one more is not', 'b := NewBox(10)\nreturn fmt.Sprint(b.Add("tuna", 10), b.Add("crab", 1), len(b.Names()))', '"<nil> box is full 1"'),
      B('wrong weights', 'b := NewBox(10)\nreturn fmt.Sprint(b.Add("tuna", 0), "; ", b.Take("tuna", -3), "; ", len(b.Names()))', '"weight must be at least 1; weight must be at least 1; 0"'),
      B('take makes room again', 'b := NewBox(10)\nb.Add("tuna", 10)\nb.Take("tuna", 4)\nreturn b.Add("crab", 4)', 'nil'), B('too much', 'b := NewBox(10)\nb.Add("tuna", 3)\nerr := b.Take("tuna", 4)\nreturn fmt.Sprint(err, b.Take("tuna", 3), len(b.Names()))', '"not enough in the box <nil> 0"'),
      B('something that was never there', 'return NewBox(5).Take("eel", 1)', 'error: not enough in the box')],
    ['A map in a struct is `nil` at first. Writing into a `nil` map crashes, so `NewBox` has to make it.', 'The methods change the box, so the receiver is a pointer: `func (b *Box) Add(...)`.', 'Check everything first. Change only when nothing can go wrong any more.'],
    'All checks come before the first change, so an error never leaves a half-done box. Nobody outside can write into the fields, because they start with a small letter.'),
  C('c4-sort', ['slices.SortFunc', 'cmp', 'structs'], 'Which Boat First?', 'Lists get sorted by several things at once: urgent first, then the oldest, then by name.',
    'Write `Queue(boats []Boat) []string`. It returns the names in the order in which they may unload:\n\n1. boats with `Fresh` fish first\n2. then the earlier `Arrived` (minutes since midnight)\n3. at the same minute the heavier one first\n4. and then by name, a to z\n\nThe slice of the caller must keep its order.',
    `import "fmt"

type Boat struct {
	Name    string
	Fresh   bool
	Arrived int
	Kilos   int
}

func Queue(boats []Boat) []string {
	// Your code here
	return nil
}

func main() {
	fmt.Println(Queue([]Boat{{"Kadal", false, 300, 50}, {"Alai", true, 320, 10}}))
}
`,
    `import (
	"cmp"
	"fmt"
	"slices"
)

type Boat struct {
	Name    string
	Fresh   bool
	Arrived int
	Kilos   int
}

func Queue(boats []Boat) []string {
	sorted := slices.Clone(boats)
	slices.SortFunc(sorted, func(a, b Boat) int {
		if a.Fresh != b.Fresh {
			if a.Fresh {
				return -1
			}
			return 1
		}
		return cmp.Or(
			cmp.Compare(a.Arrived, b.Arrived),
			cmp.Compare(b.Kilos, a.Kilos),
			cmp.Compare(a.Name, b.Name),
		)
	})
	names := make([]string, 0, len(sorted))
	for _, boat := range sorted {
		names = append(names, boat.Name)
	}
	return names
}

func main() {
	fmt.Println(Queue([]Boat{{"Kadal", false, 300, 50}, {"Alai", true, 320, 10}}))
}
`,
    [T('fresh fish first', 'Queue([]Boat{{"a", false, 1, 1}, {"b", true, 9, 1}})', '["b" "a"]'), T('then the time', 'Queue([]Boat{{"a", true, 5, 1}, {"b", true, 3, 1}, {"c", true, 4, 1}})', '["b" "c" "a"]'),
      T('then the heavier one', 'Queue([]Boat{{"a", true, 5, 1}, {"b", true, 5, 9}})', '["b" "a"]'), T('then the name', 'Queue([]Boat{{"b", false, 5, 1}, {"a", false, 5, 1}})', '["a" "b"]'),
      B('the list of the caller stays the same', 'list := []Boat{{"b", false, 5, 1}, {"a", false, 5, 1}}\nQueue(list)\nreturn list[0].Name', '"b"'), T('no boats', 'len(Queue(nil))', '0')],
    ['`slices.SortFunc` wants a negative number when `a` comes first.', '`cmp.Or` takes the first comparison that isn\'t 0.', 'Swap `a` and `b` in a comparison and the big ones come first.'],
    '`slices.SortFunc` changes the slice that it gets. The clone protects the caller.'),
  C('c4-notify', ['interfaces', 'test doubles'], 'Any Messenger Will Do', 'With a small interface you swap the real SMS service for a notebook in your test.',
    'Write an interface `Messenger` with one method `Send(to, text string) error`, and a function `Tell(m Messenger, names []string, text string) ([]string, error)`.\n\n- It sends the text to everybody, **also** when it fails for some of them.\n- The first result are the names of those who got it, in order.\n- The error is `nil` when everybody got it. Otherwise it contains **all** errors, joined with `errors.Join`, each with the name in front: `Mani: no signal`.',
    `import "fmt"

// Your code here: the interface Messenger and the function Tell

// Printer is a Messenger, although it never says so.
type Printer struct{}

func (Printer) Send(to, text string) error {
	fmt.Println(to+":", text)
	return nil
}

func main() {
	// Tell(Printer{}, []string{"Mani", "Divya"}, "Boat 7 is here")
}
`,
    `import (
	"errors"
	"fmt"
)

type Messenger interface {
	Send(to, text string) error
}

func Tell(m Messenger, names []string, text string) ([]string, error) {
	var reached []string
	var problems []error
	for _, name := range names {
		if err := m.Send(name, text); err != nil {
			problems = append(problems, fmt.Errorf("%s: %w", name, err))
			continue
		}
		reached = append(reached, name)
	}
	return reached, errors.Join(problems...)
}

// Printer is a Messenger, although it never says so.
type Printer struct{}

func (Printer) Send(to, text string) error {
	fmt.Println(to+":", text)
	return nil
}

func main() {
	Tell(Printer{}, []string{"Mani", "Divya"}, "Boat 7 is here")
}
`,
    [B('everybody', 'names, err := Tell(notes{}, []string{"Mani", "Divya"}, "hi")\nreturn fmt.Sprint(names, err)', '"[Mani Divya] <nil>"', { more: 'var errSignal = zzfmt.Errorf("no signal")\n\ntype notes map[string]bool\n\nfunc (n notes) Send(to, text string) error {\n\tif n[to] {\n\t\treturn errSignal\n\t}\n\treturn nil\n}\n' }),
      B('two of them fail', 'names, err := Tell(notes{"Mani": true, "Ravi": true}, []string{"Mani", "Divya", "Ravi"}, "hi")\nreturn fmt.Sprintf("%v %v", names, err)', '"[Divya] Mani: no signal\\nRavi: no signal"'),
      B('the original error is still inside', '_, err := Tell(notes{"Mani": true}, []string{"Mani"}, "hi")\nreturn errors.Is(err, errSignal)', 'true'), B('nobody to tell', '_, err := Tell(notes{}, nil, "hi")\nreturn err == nil', 'true')],
    ['A type fits an interface as soon as it has the methods. Nobody writes "implements".', 'Collect the errors in a `[]error` and go on with the next name.', '`errors.Join()` with nothing gives `nil`.'],
    'The function that **uses** a thing says what it needs, in a tiny interface. The SMS service, a printer and the test all fit in.'),
  C('c4-latest', ['generics', 'constraints'], 'The Last Five of Anything', 'One well-tested type for texts, numbers and orders is better than three copies.',
    'Write a generic type `Latest[T any]` that remembers only the last `n` values:\n\n- `NewLatest[T any](n int) *Latest[T]` (`n` is at least 1)\n- `Add(value T)` adds one. When it is full, the oldest one drops out.\n- `All() []T` returns the values, the oldest first. Whoever changes this slice must not change the memory inside.\n\nAnd a function `Biggest[T cmp.Ordered](l *Latest[T]) (T, bool)`. It returns the biggest value, or the zero value and `false` when there is none.',
    `import (
	"cmp"
	"fmt"
)

type Latest[T any] struct {
	// Your code here
}

func NewLatest[T any](n int) *Latest[T] {
	return &Latest[T]{}
}

func (l *Latest[T]) Add(value T) {
}

func (l *Latest[T]) All() []T {
	return nil
}

func Biggest[T cmp.Ordered](l *Latest[T]) (T, bool) {
	var zero T
	return zero, false
}

func main() {
	l := NewLatest[int](3)
	for i := range 5 {
		l.Add(i * i)
	}
	fmt.Println(l.All())
	fmt.Println(Biggest(l))
}
`,
    `import (
	"cmp"
	"fmt"
	"slices"
)

type Latest[T any] struct {
	limit  int
	values []T
}

func NewLatest[T any](n int) *Latest[T] {
	return &Latest[T]{limit: n}
}

func (l *Latest[T]) Add(value T) {
	if len(l.values) == l.limit {
		l.values = slices.Delete(l.values, 0, 1)
	}
	l.values = append(l.values, value)
}

func (l *Latest[T]) All() []T {
	return slices.Clone(l.values)
}

func Biggest[T cmp.Ordered](l *Latest[T]) (T, bool) {
	if len(l.values) == 0 {
		var zero T
		return zero, false
	}
	return slices.Max(l.values), true
}

func main() {
	l := NewLatest[int](3)
	for i := range 5 {
		l.Add(i * i)
	}
	fmt.Println(l.All())
	fmt.Println(Biggest(l))
}
`,
    [B('not full yet', 'l := NewLatest[string](3)\nl.Add("a")\nl.Add("b")\nreturn l.All()', '["a" "b"]'), B('the oldest drop out', 'l := NewLatest[int](2)\nfor i := range 5 { l.Add(i) }\nreturn l.All()', '[3 4]'),
      B('the result is a copy', 'l := NewLatest[int](2)\nl.Add(1)\nl.All()[0] = 99\nreturn l.All()', '[1]'), B('the biggest', 'l := NewLatest[float64](3)\nfor _, v := range []float64{9, 2, 5, 3} { l.Add(v) }\nreturn fmt.Sprint(Biggest(l))', '"5 true"'),
      B('nothing in it', 'return fmt.Sprint(Biggest(NewLatest[int](3)))', '"0 false"'), B('structs work, too', 'l := NewLatest[struct{ N int }](1)\nl.Add(struct{ N int }{4})\nreturn l.All()', '[{N:4}]')],
    ['`[T any]` accepts every type, `[T cmp.Ordered]` only those with `<`.', '`var zero T` makes the zero value of a type that you don\'t know yet.', '`slices.Delete(list, 0, 1)` removes the first value.'],
    'A type parameter keeps the types exact: `Latest[int]` accepts no text, and nothing has to be converted when you read it.', { difficulty: 'hard' }),
  M('kc-c4-nil', ['interfaces', 'nil'], 'nil That Is Not nil', 'The classic among the Go riddles, and a real bug in many projects.',
    'What does this print?', 'type BoatError struct{}\n\nfunc (*BoatError) Error() string { return "leak" }\n\nfunc check() error {\n\tvar problem *BoatError // nil\n\treturn problem\n}\n\nfunc main() {\n\tfmt.Println(check() == nil)\n}',
    ['false', 'true', 'It panics with a nil pointer', 'It does not compile'],
    ['An interface value has two halves: a type and a value.', 'Which half isn\'t empty here?'],
    'The interface holds the type `*BoatError` with the value `nil`, so it isn\'t `nil` itself. Return a plain `nil` when there is no error, and use `error` as the type of the variable.')
];
