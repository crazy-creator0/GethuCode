/**
 * Go track: one exercise for each lab that had none.
 * GO_LABS: [id of the exercise that comes next in the lesson, the new exercise]. goExercises.js puts them in place.
 */
import { M, C, T, B, O, W, I } from './kit.js';

export const GO_LABS = [
  // ---------- 1 First Steps ----------
  ['kc-c1-zero', M('kc-c1-compile', ['compiling', 'types'], 'Who Finds the Mistake?', 'Go tells you about many mistakes before the program starts. If you know which ones, you look for them in the right place.',
    'The second line has a mistake. What do you see when you start this program with `go run .`?', 'fmt.Println("start")\nvar boats int = "five"\nfmt.Println("end", boats)',
    ['Only an error for line 2, not even "start"', '"start", and after that an error for line 2', '"start" and "end 0", because Go repairs the value', '"start" and "end five", because Go changes the type'],
    ['Go doesn\'t read your program line by line while it runs.', 'What happens first: compiling or running?'],
    'Go compiles the **whole** program first. `"five"` is a text and `boats` is an `int`, so there is no program that could start. In Python you would have seen "start", and the mistake only on the day when somebody reaches this line.')],
  ['kc-c1-zero', C('c1-sign', ['package main', 'fmt.Println', 'variables'], 'The Sign at the Harbour', 'Your first own program from top to bottom. After it you know which parts every Go program needs.',
    'The sign at the entrance shows how many places are free. The harbour has **12** places, and **7** boats are in. Print exactly these three lines:\n\n```\nNagapattinam Harbour\nBoats: 7\nFree places: 5\n```\n\nLet Go calculate the 5 from the two variables. `fmt.Println("Boats:", boats)` puts the space between the two parts by itself.',
    `import "fmt"

func main() {
	places := 12
	boats := 7
	fmt.Println(places, boats)
	// Your code here: print the three lines instead
}
`,
    `import "fmt"

func main() {
	places := 12
	boats := 7
	fmt.Println("Nagapattinam Harbour")
	fmt.Println("Boats:", boats)
	fmt.Println("Free places:", places-boats)
}
`,
    [O('the three lines', '', 'Nagapattinam Harbour\nBoats: 7\nFree places: 5')],
    ['One `fmt.Println` for each line.', 'You can calculate inside of the brackets: `fmt.Println("Sum:", 3+4)`.', 'Compare every letter: capital letters, the colon, one space.'],
    '`Println` takes as many values as you like, puts a space between them and ends the line. Because Go calculates the free places, the sign stays right when another boat comes in.', { difficulty: 'easy' })],

  // ---------- 2 Decide, Repeat, Collect ----------
  ['kc-c2-append', C('c2-days', ['for', 'range', 'break and continue'], 'When Is the Ice House Full?', 'Walk through a list, skip what is wrong and stop at the right moment. Half of all loops in real programs look like this.',
    'Every day some kilos of fish go into the ice house. Write `DaysUntilFull(catch []int, limit int) int`.\n\n- It returns the number of the day on which the sum reaches `limit` or more. The first day is day **1**.\n- A number below 0 is a mistake of the scale. Don\'t add it. The day still counts as a day.\n- If the ice house never gets full, return `-1`.\n\nExample: with `[]int{40, -1, 30, 50}` and the limit 70 the answer is 3.',
    `import "fmt"

func DaysUntilFull(catch []int, limit int) int {
	// Your code here
	return 0
}

func main() {
	fmt.Println(DaysUntilFull([]int{40, -1, 30, 50}, 70))
}
`,
    `import "fmt"

func DaysUntilFull(catch []int, limit int) int {
	sum := 0
	for i, kilos := range catch {
		if kilos < 0 {
			continue
		}
		sum += kilos
		if sum >= limit {
			return i + 1
		}
	}
	return -1
}

func main() {
	fmt.Println(DaysUntilFull([]int{40, -1, 30, 50}, 70))
}
`,
    [T('the example', 'DaysUntilFull([]int{40, -1, 30, 50}, 70)', '3'), T('full on the first day', 'DaysUntilFull([]int{100, 5}, 100)', '1'), T('one kilo is missing', 'DaysUntilFull([]int{40, 30}, 71)', '-1'),
      T('a big mistake of the scale', 'DaysUntilFull([]int{50, -500, 50}, 100)', '3'), T('no days at all', 'DaysUntilFull(nil, 10)', '-1')],
    ['`for i, kilos := range catch` gives you the index and the value.', '`continue` jumps to the next day.', 'The index begins with 0, the days begin with 1.'],
    '`range` gives the index and the value, `continue` skips a bad value, and `return` leaves the loop and the function at once. The line after the loop is only reached when the limit was never reached.', { difficulty: 'easy' })],
  ['kc-c2-append', C('c2-last', ['slices', 'append', 'borders'], 'The Last Three Arrivals', '"Show the last three" is on every start page. With only two entries it crashes if you forgot to think about the border.',
    'The board at the pier shows the newest boats. Write `Board(boats []string, arrived string) []string`. It adds the new boat at the end and returns the **last three** names in the same order.\n\nIf there are fewer than three, return all of them.',
    `import "fmt"

func Board(boats []string, arrived string) []string {
	// Your code here
	return boats
}

func main() {
	fmt.Println(Board([]string{"Alai", "Kadal", "Meen"}, "Nila"))
	fmt.Println(Board(nil, "Alai"))
}
`,
    `import "fmt"

func Board(boats []string, arrived string) []string {
	boats = append(boats, arrived)
	if len(boats) > 3 {
		boats = boats[len(boats)-3:]
	}
	return boats
}

func main() {
	fmt.Println(Board([]string{"Alai", "Kadal", "Meen"}, "Nila"))
	fmt.Println(Board(nil, "Alai"))
}
`,
    [T('the oldest one leaves', 'Board([]string{"Alai", "Kadal", "Meen"}, "Nila")', '["Kadal" "Meen" "Nila"]'), T('the very first boat', 'Board(nil, "Alai")', '["Alai"]'), T('exactly three', 'Board([]string{"Alai", "Kadal"}, "Meen")', '["Alai" "Kadal" "Meen"]'),
      T('a long list', 'Board([]string{"a", "b", "c", "d", "e", "f"}, "g")', '["e" "f" "g"]')],
    ['`append` gives back the new slice. Keep it.', 'The last three begin at the place `len(boats)-3`.', 'What is `len(boats)-3` when there are only two boats?'],
    '`boats[len(boats)-3:]` is "from the third last on". With fewer than three boats the start would be below 0 and the program would stop with an error, so the `if` comes first.', { difficulty: 'easy' })],

  // ---------- 3 Functions and Errors ----------
  ['kc-c3-defer', C('c3-stats', ['multiple results', 'variadic functions', 'float64'], 'Smallest, Biggest, Average', 'One function, several answers, and an honest "I can\'t say" for an empty list. The Go library is built like that.',
    'Write `Stats(kilos ...int) (low, high int, average float64, ok bool)`.\n\n- `low` and `high` are the smallest and the biggest value.\n- `average` is exact: for 1 and 2 it is `1.5`.\n- Without any value, return `0, 0, 0, false`. Otherwise `ok` is `true`.',
    `import "fmt"

func Stats(kilos ...int) (low, high int, average float64, ok bool) {
	// Your code here
	return 0, 0, 0, true
}

func main() {
	low, high, average, ok := Stats(4, 9, 2)
	fmt.Println(low, high, average, ok)
}
`,
    `import (
	"fmt"
	"slices"
)

func Stats(kilos ...int) (low, high int, average float64, ok bool) {
	if len(kilos) == 0 {
		return 0, 0, 0, false
	}
	sum := 0
	for _, k := range kilos {
		sum += k
	}
	return slices.Min(kilos), slices.Max(kilos), float64(sum) / float64(len(kilos)), true
}

func main() {
	low, high, average, ok := Stats(4, 9, 2)
	fmt.Println(low, high, average, ok)
}
`,
    [['three values', '4, 9, 2', '"2 9 5 true"'], ['an average with a half', '1, 2', '"1 2 1.5 true"'], ['one value', '7', '"7 7 7 true"'], ['only values below zero', '-5, -2', '"-5 -2 -3.5 true"'], ['no value', '', '"0 0 0 false"']]
      .map(([d, args, want]) => B(d, `low, high, average, ok := Stats(${args})\nreturn fmt.Sprint(low, high, average, ok)`, want)),
    ['Inside of the function `kilos` is a normal slice.', '`slices.Min` stops the program when the slice is empty. Check that first.', '`7 / 2` is `3`. Turn both numbers into a `float64` before you divide.'],
    'Several results save you from building a type for every small answer. `ok` says if the other values mean anything. Look at `value, ok := someMap[key]`: it is the same idea.', { difficulty: 'easy' })],

  // ---------- 4 Types ----------
  ['c4-crate', C('c4-form', ['structs', 'zero values', 'loops'], 'A Form for Every Boat', 'Before you write a single function, you decide what your data looks like. A good struct makes the rest easy.',
    'The type `Catch` is there already. Write the rest:\n\n1. The struct `Boat` with the fields `Name` (a text) and `Catches` (a slice of `Catch`).\n2. `Worth(b Boat) int` returns how many rupees the whole catch is worth.\n3. `Best(b Boat) Catch` returns the catch that is worth the most. If two are worth the same, the **first** one wins. A boat without fish gives an empty `Catch{}`.\n\nWrite the names of the fields exactly like that. The tests use them.',
    `import "fmt"

type Catch struct {
	Fish    string
	Kilos   int
	PerKilo int
}

type Boat struct {
	// Your code here
}

func Worth(b Boat) int {
	return 0
}

func Best(b Boat) Catch {
	return Catch{}
}

func main() {
	b := Boat{}
	fmt.Printf("%+v %d %+v\\n", b, Worth(b), Best(b))
}
`,
    `import "fmt"

type Catch struct {
	Fish    string
	Kilos   int
	PerKilo int
}

type Boat struct {
	Name    string
	Catches []Catch
}

func Worth(b Boat) int {
	sum := 0
	for _, c := range b.Catches {
		sum += c.Kilos * c.PerKilo
	}
	return sum
}

func Best(b Boat) Catch {
	var best Catch
	for _, c := range b.Catches {
		if c.Kilos*c.PerKilo > best.Kilos*best.PerKilo {
			best = c
		}
	}
	return best
}

func main() {
	b := Boat{Name: "Alai", Catches: []Catch{{"tuna", 10, 300}, {"crab", 5, 700}}}
	fmt.Printf("%+v %d %+v\\n", b, Worth(b), Best(b))
}
`,
    [T('two kinds of fish', 'Worth(Boat{Name: "Alai", Catches: []Catch{{"tuna", 10, 300}, {"crab", 5, 700}}})', '6500'), T('worth more, not heavier', 'Best(Boat{Name: "Alai", Catches: []Catch{{"tuna", 10, 300}, {"crab", 5, 700}}}).Fish', '"crab"'),
      T('the same worth: the first one', 'Best(Boat{Catches: []Catch{{"tuna", 10, 300}, {"squid", 30, 100}}}).Fish', '"tuna"'), T('an empty boat', 'Best(Boat{Name: "Kadal"}) == Catch{} && Worth(Boat{}) == 0', 'true')],
    ['A field is a name and a type: `Kilos int`. A slice of `Catch` is `[]Catch`.', 'Begin with `var best Catch`. It is an empty form with zero values.', 'Compare the worth, `Kilos * PerKilo`, not only the kilos.'],
    'A struct can hold a slice of other structs. That is how you build orders with lines, or boats with catches. The zero value helps: an empty `Catch` is worth 0, so the first real one is better.', { difficulty: 'easy' })],
  ['c4-crate', C('c4-find', ['pointers', 'nil', 'range copies'], 'Find the Real Boat', 'You change a boat, and later nothing has changed: you had a copy in your hands. Everybody meets this bug once.',
    'Write two functions:\n\n- `Find(boats []Boat, name string) *Boat` returns a pointer to the boat **in the slice**. If there is none with this name, it returns `nil`.\n- `Load(b *Boat, kilos int) bool` adds the kilos and returns `true`. If `b` is `nil`, it returns `false` and doesn\'t crash.\n\nAfter `Load(Find(boats, "Alai"), 50)` the boat in the slice must be 50 kilos heavier.',
    `import "fmt"

type Boat struct {
	Name  string
	Kilos int
}

func Find(boats []Boat, name string) *Boat {
	// Your code here
	return nil
}

func Load(b *Boat, kilos int) bool {
	// Your code here
	return false
}

func main() {
	boats := []Boat{{"Alai", 100}, {"Kadal", 0}}
	fmt.Println(Load(Find(boats, "Alai"), 50), boats)
	fmt.Println(Load(Find(boats, "Titanic"), 50), boats)
}
`,
    `import "fmt"

type Boat struct {
	Name  string
	Kilos int
}

func Find(boats []Boat, name string) *Boat {
	for i := range boats {
		if boats[i].Name == name {
			return &boats[i]
		}
	}
	return nil
}

func Load(b *Boat, kilos int) bool {
	if b == nil {
		return false
	}
	b.Kilos += kilos
	return true
}

func main() {
	boats := []Boat{{"Alai", 100}, {"Kadal", 0}}
	fmt.Println(Load(Find(boats, "Alai"), 50), boats)
	fmt.Println(Load(Find(boats, "Titanic"), 50), boats)
}
`,
    [B('the boat in the slice gets heavier', 'boats := []Boat{{"Alai", 100}, {"Kadal", 0}}\nok := Load(Find(boats, "Kadal"), 50)\nreturn fmt.Sprint(ok, boats)', '"true [{Alai 100} {Kadal 50}]"'), B('nobody has this name', 'boats := []Boat{{"Alai", 100}}\nreturn Find(boats, "Titanic") == nil', 'true'),
      B('load a boat that is not there', 'return Load(nil, 50)', 'false'), B('load twice', 'boats := []Boat{{"Alai", 1}}\nLoad(Find(boats, "Alai"), 10)\nLoad(Find(boats, "Alai"), 10)\nreturn boats[0].Kilos', '21')],
    ['In `for _, b := range boats` the variable `b` is a **copy** of the boat.', 'With the index you reach the real one: `boats[i]`. Its address is `&boats[i]`.', 'Ask `if b == nil` before you touch a field.'],
    '`range` gives copies. The address of a copy points to the copy, and the boat in the slice stays as it was. `&boats[i]` is the address of the real one. And whoever returns `nil` for "not found" needs a caller who asks.')],

  // ---------- 5 Problem Solving ----------
  ['c5-pair', M('kc-c5-steps', ['O(n²)', 'hidden loops'], 'The Loop You Don\'t See', 'The code has one loop, and still it gets slow. Whoever sees the second loop has solved half of all speed problems.',
    'For 1,000 different names this function needs about 1 millisecond. How long does it need for 10,000 different names, roughly?', 'func unique(names []string) []string {\n\tvar out []string\n\tfor _, name := range names {\n\t\tif !slices.Contains(out, name) {\n\t\t\tout = append(out, name)\n\t\t}\n\t}\n\treturn out\n}',
    ['100 milliseconds, because it is O(n²)', '10 milliseconds, because there is only one loop: O(n)', '1 millisecond, because Contains is O(1)', '13 milliseconds, because append sorts the names: O(n log n)'],
    ['What does `slices.Contains` have to do to be sure that a name is missing?', 'Ten times more names, and each one looks through a list that is ten times longer.'],
    '`slices.Contains` walks through the list, so there is a loop inside of the loop: ten times more names, a hundred times more steps. With a `map[string]bool` for the names that you have seen, it is O(n).')],

  // ---------- 6 Packages, Tests and Tools ----------
  ['c6-tests', C('c6-first', ['testing', 't.Errorf'], 'Your First Own Test', 'A test is code that asks your code a question. After this exercise you have written one from the first line to the last.',
    'The function `Share(kilos, crew int) (each, rest int)` divides the fish among the crew:\n\n- Everybody gets the same number of **whole** kilos: `each`. What is left over is `rest`.\n- With 0 people on board `each` is 0, and everything is `rest`.\n\nExample: 10 kilos for 3 people is 3 for each, and 1 is left.\n\nYou don\'t see its code. Write the test `TestShare`. It must be green for the right version and red for each of the four broken ones.',
    `import "testing"

func TestShare(t *testing.T) {
	each, rest := Share(10, 5)
	if each != 2 || rest != 0 {
		t.Errorf("Share(10, 5) = %d, %d, want 2, 0", each, rest)
	}
	// Add more questions here
}
`,
    `import "testing"

func TestShare(t *testing.T) {
	each, rest := Share(10, 5)
	if each != 2 || rest != 0 {
		t.Errorf("Share(10, 5) = %d, %d, want 2, 0", each, rest)
	}
	each, rest = Share(11, 3)
	if each != 3 || rest != 2 {
		t.Errorf("Share(11, 3) = %d, %d, want 3, 2", each, rest)
	}
	each, rest = Share(7, 0)
	if each != 0 || rest != 7 {
		t.Errorf("Share(7, 0) = %d, %d, want 0, 7", each, rest)
	}
}
`,
    [
      ['the right version', '\tif crew == 0 {\n\t\treturn 0, kilos\n\t}\n\treturn kilos / crew, kilos % crew', false],
      ['broken: it forgets the rest', '\tif crew == 0 {\n\t\treturn 0, kilos\n\t}\n\treturn kilos / crew, 0', true],
      ['broken: it rounds up', '\tif crew == 0 {\n\t\treturn 0, kilos\n\t}\n\treturn (kilos + crew - 1) / crew, kilos % crew', true],
      ['broken: without a crew the fish is gone', '\tif crew == 0 {\n\t\treturn 0, 0\n\t}\n\treturn kilos / crew, kilos % crew', true],
      ['broken: without a crew somebody gets it all', '\tif crew == 0 {\n\t\treturn kilos, 0\n\t}\n\treturn kilos / crew, kilos % crew', true]
    ].map(([d, body, fails]) => I(d, 'func Share(kilos, crew int) (each, rest int) {\n' + body + '\n}\n', fails)),
    ['The starter only asks a question without a rest. Which bugs can\'t it see?', 'Every sentence in the rules needs one question.', '`each, rest = Share(11, 3)` with `=`, because both variables are there already.'],
    'One question for each rule: divides evenly, leaves a rest, nobody on board. The message says what you called, what came and what you wanted. In lab 6.3 you put such questions into a table.', { difficulty: 'easy', demo: 'func Share(kilos, crew int) (each, rest int) {\n\tif crew == 0 {\n\t\treturn 0, kilos\n\t}\n\treturn kilos / crew, kilos % crew\n}' })],
  ['c7-shorten', M('kc-c6-tools', ['go vet', 'tools'], 'Which Tool Finds It?', 'Every tool finds other mistakes. Together they are a safety net that costs you ten seconds.',
    'This line compiles, and at runtime it prints `%!d(string=twelve) kilos`. Which tool tells you about it **without running** the program?', 'fmt.Printf("%d kilos\\n", "twelve")',
    ['go vet', 'gofmt -l .', 'go build', 'go test -bench=.'],
    ['The spaces in this line are fine, and the compiler doesn\'t complain.', 'Look at the table of the lab: who knows the signs of `Printf`?'],
    '`go vet` reads the code and knows what `%d` needs. For the compiler, `Printf` takes any values, so `go build` is happy. `gofmt` only looks at spaces, and a benchmark only measures time.')],

  // ---------- 7 Texts, Files and JSON ----------
  ['c7-report', C('c7-save', ['os.WriteFile', 'os.Rename', 'errors.Is'], 'Save Without Losing the Old File', 'The power fails while a file is being written, and the list of all orders is gone. Two more lines of code prevent that.',
    'Write two functions:\n\n- `Save(name string, lines []string) error` writes every line with a line break at the end. It writes to `name + ".new"` first and then renames this file to `name`. If one of the steps fails, return its error. The old file must then still be there.\n- `Load(name string) ([]string, error)` returns the lines without the line breaks. If there is **no such file**, that is no error: return no lines and `nil`. Any other error is returned.',
    `import (
	"fmt"
	"os"
	"strings"
)

func Save(name string, lines []string) error {
	return os.WriteFile(name, []byte(strings.Join(lines, "\\n")), 0o644)
}

func Load(name string) ([]string, error) {
	data, err := os.ReadFile(name)
	return strings.Split(string(data), "\\n"), err
}

func main() {
	fmt.Println(Load("boats.txt"))
	fmt.Println(Save("boats.txt", []string{"Alai", "Big Fish"}))
	lines, err := Load("boats.txt")
	fmt.Printf("%q %v\\n", lines, err)
}
`,
    `import (
	"errors"
	"fmt"
	"os"
	"strings"
)

func Save(name string, lines []string) error {
	var text strings.Builder
	for _, line := range lines {
		text.WriteString(line + "\\n")
	}
	if err := os.WriteFile(name+".new", []byte(text.String()), 0o644); err != nil {
		return err
	}
	return os.Rename(name+".new", name)
}

func Load(name string) ([]string, error) {
	data, err := os.ReadFile(name)
	if errors.Is(err, os.ErrNotExist) {
		return nil, nil
	}
	if err != nil {
		return nil, err
	}
	var lines []string
	for line := range strings.Lines(string(data)) {
		lines = append(lines, strings.TrimSuffix(line, "\\n"))
	}
	return lines, nil
}

func main() {
	fmt.Println(Load("boats.txt"))
	fmt.Println(Save("boats.txt", []string{"Alai", "Big Fish"}))
	lines, err := Load("boats.txt")
	fmt.Printf("%q %v\\n", lines, err)
}
`,
    [B('save and load', 'err := Save("a.txt", []string{"Alai", "Big Fish"})\nlines, err2 := Load("a.txt")\nreturn fmt.Sprintf("%q %v %v", lines, err, err2)', '"[\\"Alai\\" \\"Big Fish\\"] <nil> <nil>"'),
      B('the text in the file', 'Save("b.txt", []string{"Alai", "Kadal"})\ndata, _ := os.ReadFile("b.txt")\nreturn string(data)', '"Alai\\nKadal\\n"'),
      B('no file yet', 'lines, err := Load("nothing.txt")\nreturn fmt.Sprint(len(lines), err)', '"0 <nil>"'),
      B('an empty list', 'Save("c.txt", nil)\nlines, err := Load("c.txt")\nreturn fmt.Sprint(len(lines), err)', '"0 <nil>"'),
      B('no second file stays behind', 'Save("d.txt", []string{"Alai"})\n_, err := os.Stat("d.txt.new")\nreturn errors.Is(err, os.ErrNotExist)', 'true'),
      B('writing fails: the old file is still there', 'Save("e.txt", []string{"old"})\nos.Mkdir("e.txt.new", 0o755)\nerr := Save("e.txt", []string{"new"})\nlines, _ := Load("e.txt")\nreturn fmt.Sprint(err != nil, lines)', '"true [old]"'),
      B('another error is an error', 'os.Mkdir("folder", 0o755)\n_, err := Load("folder")\nreturn err != nil', 'true')],
    ['Build the whole text first: every line and `"\\n"`.', '`errors.Is(err, os.ErrNotExist)` is true when there is no such file.', '`strings.Split("Alai\\n", "\\n")` gives **two** parts, and the second one is empty. `strings.Lines` doesn\'t do that.'],
    'Renaming happens in one step: other programs see the old file or the new one, never half of it. And "there is no file yet" is the normal case at the first start, so it isn\'t an error.')],
  ['c7-order', C('c7-tags', ['encoding/json', 'struct tags', 'nil slices'], 'What the App Gets', 'The app on the phone waits for exactly these names. One wrong letter in a tag, and the screen stays empty.',
    'Give the struct `Boat` the right JSON tags and write `ToJSON(boats []Boat) (string, error)`.\n\n- `Name` becomes `name`, and `Kilos` becomes `kilos`.\n- `Captain` becomes `captain`, and it is left out when it is empty.\n- `PIN` must **never** be in the JSON.\n- An empty or `nil` list becomes `[]` and not `null`.\n\nExample: `[{"name":"Alai","kilos":120}]`',
    `import (
	"encoding/json"
	"fmt"
)

type Boat struct {
	Name    string
	Kilos   int
	Captain string
	PIN     string
}

func ToJSON(boats []Boat) (string, error) {
	data, err := json.Marshal(boats)
	return string(data), err
}

func main() {
	fmt.Println(ToJSON([]Boat{{Name: "Alai", Kilos: 120, PIN: "1234"}}))
	fmt.Println(ToJSON(nil))
}
`,
    `import (
	"encoding/json"
	"fmt"
)

type Boat struct {
	Name    string \`json:"name"\`
	Kilos   int    \`json:"kilos"\`
	Captain string \`json:"captain,omitempty"\`
	PIN     string \`json:"-"\`
}

func ToJSON(boats []Boat) (string, error) {
	if boats == nil {
		boats = []Boat{}
	}
	data, err := json.Marshal(boats)
	return string(data), err
}

func main() {
	fmt.Println(ToJSON([]Boat{{Name: "Alai", Kilos: 120, PIN: "1234"}}))
	fmt.Println(ToJSON(nil))
}
`,
    [['without a captain', '[]Boat{{Name: "Alai", Kilos: 120, PIN: "1234"}}', '[{"name":"Alai","kilos":120}]'], ['0 kilos are shown', '[]Boat{{Name: "Kadal", Captain: "Mani"}}', '[{"name":"Kadal","kilos":0,"captain":"Mani"}]'], ['a nil list', 'nil', '[]'], ['an empty list', '[]Boat{}', '[]']]
      .map(([d, boats, want]) => B(d, `text, err := ToJSON(${boats})\nif err != nil {\n\treturn err.Error()\n}\nreturn text`, JSON.stringify(want))),
    ['A tag stands behind the type, between two backticks: `json:"name"`.', '`omitempty` goes behind the name with a comma, without a space. The tag `json:"-"` hides a field.', 'What does `json.Marshal` make of a `nil` slice? The table of the lab says it.'],
    '`json:"-"` is safer than hoping that nobody sends the PIN. `kilos` has no `omitempty`, because 0 kilos is an answer, too. And many apps crash when they get `null` instead of a list.')],

  // ---------- 8 Many Things at Once ----------
  ['c8-pool', C('c8-basket', ['channels', 'close', 'range'], 'Put In, Take Out, Close', 'Sender, channel, receiver: with these three parts every pipeline in Go is built.',
    'Write two functions:\n\n- `Send(fish []string) <-chan string` returns a channel at once. A goroutine puts the fish in, one after the other, and closes the channel at the end.\n- `Count(in <-chan string) map[string]int` takes everything out until the channel is closed, and counts how often each fish came.\n\n`<-chan string` means: from this channel you can only read.',
    `import "fmt"

func Send(fish []string) <-chan string {
	out := make(chan string)
	// Your code here
	return out
}

func Count(in <-chan string) map[string]int {
	// Your code here
	return nil
}

func main() {
	fmt.Println("ready")
	// When both functions work, try this:
	// fmt.Println(Count(Send([]string{"tuna", "crab", "tuna"})))
}
`,
    `import "fmt"

func Send(fish []string) <-chan string {
	out := make(chan string)
	go func() {
		defer close(out)
		for _, f := range fish {
			out <- f
		}
	}()
	return out
}

func Count(in <-chan string) map[string]int {
	sums := map[string]int{}
	for f := range in {
		sums[f]++
	}
	return sums
}

func main() {
	fmt.Println(Count(Send([]string{"tuna", "crab", "tuna"})))
}
`,
    [B('both together', 'return fmt.Sprint(Count(Send([]string{"tuna", "crab", "tuna"})))', '"map[crab:1 tuna:2]"'), B('the order stays', 'text := ""\nfor f := range Send([]string{"a", "b", "c", "d"}) {\n\ttext += f\n}\nreturn text', '"abcd"'),
      B('nothing to send', 'return len(Count(Send(nil)))', '0'), B('Count works with any channel', 'c := make(chan string, 3)\nc <- "crab"\nc <- "crab"\nc <- ""\nclose(c)\nreturn fmt.Sprintf("%v", Count(c))', '"map[:1 crab:2]"'),
      B('after the last one the channel is closed', 'c := Send([]string{"tuna"})\n<-c\n_, ok := <-c\nreturn ok', 'false')],
    ['`out <- f` waits until somebody takes the value. So it can\'t stand in `Send` itself, only in a goroutine.', 'Close the channel behind the loop, inside of the goroutine.', '`for f := range in` ends when the channel is closed.'],
    'Without `go` the first `out <- f` would wait forever, because nobody has the channel yet. Without `close` the `range` would wait forever. Only the sender knows when the last one is through, so the sender closes.')],

  // ---------- 9 Debugging ----------
  ['c9-discount', C('c9-half', ['bisect', 'binary search', 'debugging'], 'Which Version Broke It?', 'A thousand versions, one of them brought the bug. With ten questions you know which. `git bisect` does exactly this.',
    'The versions have the numbers 1 to `n`. At some point a bug came in, and since then **every** version is broken.\n\nWrite `FirstBroken(n int, broken func(version int) bool) int`. It returns the number of the first broken version, or 0 if none is broken.\n\nEvery call of `broken` builds a whole version and takes minutes. For a million versions you may ask at most **21** times, and only for versions from 1 to `n`.',
    `import "fmt"

func FirstBroken(n int, broken func(version int) bool) int {
	for v := 1; v <= n; v++ {
		if broken(v) {
			return v
		}
	}
	return 0
}

func main() {
	questions := 0
	first := FirstBroken(1000, func(v int) bool {
		questions++
		return v >= 777
	})
	fmt.Println("version", first, "found with", questions, "questions")
}
`,
    `import "fmt"

func FirstBroken(n int, broken func(version int) bool) int {
	low, high := 1, n+1 // the answer is in low..high, and n+1 means: none
	for low < high {
		middle := low + (high-low)/2
		if broken(middle) {
			high = middle
		} else {
			low = middle + 1
		}
	}
	if low > n {
		return 0
	}
	return low
}

func main() {
	questions := 0
	first := FirstBroken(1000, func(v int) bool {
		questions++
		return v >= 777
	})
	fmt.Println("version", first, "found with", questions, "questions")
}
`,
    [...[['in the middle', 1000, 777], ['the first one', 10, 1], ['the last one', 10, 10], ['only one version', 1, 1], ['two versions', 2, 2]].map(([d, n, bad]) => T(d, `FirstBroken(${n}, func(v int) bool { return v >= ${bad} })`, String(bad))),
      T('nothing is broken', 'FirstBroken(8, func(v int) bool { return false })', '0'), T('no versions', 'FirstBroken(0, func(v int) bool { return true })', '0'),
      B('few questions, none outside', 'asked, outside := 0, 0\nfirst := FirstBroken(1000000, func(v int) bool {\n\tasked++\n\tif v < 1 || v > 1000000 {\n\t\toutside++\n\t}\n\treturn v >= 654321\n})\nreturn fmt.Sprint(first, asked <= 21, outside)', '"654321 true 0"')],
    ['Ask in the middle. Is it broken? Then the first broken one is here or before it.', 'Not broken? Then it is behind the middle: `low = middle + 1`.', 'For "none is broken" let the search begin with `high = n + 1`.'],
    'Every answer throws half of the versions away: 1000, 500, 250 ... Ten questions are enough for a thousand. The same trick works for a long input, a list of settings or the lines of a function.')],
  ['c9-discount', C('c9-show', ['%q', 'nil slices', 'logging'], 'Show What Nobody Sees', 'The two names look the same, and the program says that they are different. One `%q`, and you see the reason.',
    'Write `Describe(name string, crew []string) string` for the log. It shows what a normal `Println` hides:\n\n| Call | Result |\n|---|---|\n| `Describe("Alai ", nil)` | `name="Alai " bytes=5 crew=nil` |\n| `Describe("Alai", []string{})` | `name="Alai" bytes=4 crew=[]` |\n| `Describe("Alai", []string{"Mani", ""})` | `name="Alai" bytes=4 crew=["Mani" ""]` |',
    `import "fmt"

func Describe(name string, crew []string) string {
	// Your code here
	return fmt.Sprint("name=", name, " crew=", crew)
}

func main() {
	fmt.Println(Describe("Alai ", nil))
	fmt.Println(Describe("Alai", []string{"Mani", ""}))
}
`,
    `import "fmt"

func Describe(name string, crew []string) string {
	people := "nil"
	if crew != nil {
		people = fmt.Sprintf("%q", crew)
	}
	return fmt.Sprintf("name=%q bytes=%d crew=%s", name, len(name), people)
}

func main() {
	fmt.Println(Describe("Alai ", nil))
	fmt.Println(Describe("Alai", []string{"Mani", ""}))
}
`,
    [['a space at the end, no crew', '"Alai ", nil', 'name="Alai " bytes=5 crew=nil'], ['an empty crew is not nil', '"Alai", []string{}', 'name="Alai" bytes=4 crew=[]'], ['an empty name in the crew', '"Alai", []string{"Mani", ""}', 'name="Alai" bytes=4 crew=["Mani" ""]'], ['a tab and a letter with two bytes', '"Dor\\u00e9\\t", []string{"Selvi"}', 'name="Doré\\t" bytes=6 crew=["Selvi"]']]
      .map(([d, args, want]) => T(d, `Describe(${args})`, JSON.stringify(want))),
    ['`fmt.Sprintf` works like `Printf`, but gives you the text.', '`%q` puts quotes around a text. With a slice it does that for every element.', '`len(crew) == 0` is true for `nil` **and** for an empty slice. Compare with `nil`.'],
    '`%q` makes spaces, tabs and empty texts visible. And `nil` or empty makes a difference as soon as JSON is made of it: `null` or `[]`.', { difficulty: 'easy' })],

  // ---------- 10 Web Servers ----------
  ['c10-boats', C('c10-hello', ['http.Handler', 'ServeMux', 'Query'], 'A Server That Greets', 'Request in, answer out. If you can do this with two routes, you can do it with two hundred.',
    'Write `Handler() http.Handler` with two routes:\n\n- `GET /hello` answers `Vanakkam, Mani!` when the address is `/hello?name=Mani`. Without a name, or with an empty one, it answers `Vanakkam, guest!`\n- `GET /` answers every other path, for example `/boats`, with `Harbour office. Nothing at /boats`\n\n`r.URL.Query().Get("name")` gives the value behind the `?`, or an empty text. `r.URL.Path` is the path.\n\nAnother method such as `POST` gets the status 405. The mux does this by itself if you write the method into the pattern.',
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Harbour office")
	})
	// Your code here
	return mux
}

func main() {
	// A request without a network, as in a test
	w := httptest.NewRecorder()
	Handler().ServeHTTP(w, httptest.NewRequest("GET", "/hello?name=Mani", nil))
	fmt.Println(w.Code, w.Body)
}
`,
    `import (
	"fmt"
	"net/http"
	"net/http/httptest"
)

func Handler() http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Harbour office. Nothing at", r.URL.Path)
	})
	mux.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) {
		name := r.URL.Query().Get("name")
		if name == "" {
			name = "guest"
		}
		fmt.Fprintf(w, "Vanakkam, %s!\\n", name)
	})
	return mux
}

func main() {
	// A request without a network, as in a test
	w := httptest.NewRecorder()
	Handler().ServeHTTP(w, httptest.NewRequest("GET", "/hello?name=Mani", nil))
	fmt.Println(w.Code, w.Body)
}
`,
    [W('with a name', 'Handler()', [['GET', '/hello?name=Mani'], ['GET', '/hello?name=Selvi%20K']], ['200 Vanakkam, Mani!', '200 Vanakkam, Selvi K!']), W('without a name', 'Handler()', [['GET', '/hello'], ['GET', '/hello?name=']], ['200 Vanakkam, guest!', '200 Vanakkam, guest!']),
      W('all other paths', 'Handler()', [['GET', '/'], ['GET', '/boats']], ['200 Harbour office. Nothing at /', '200 Harbour office. Nothing at /boats']), W('the wrong method', 'Handler()', [['POST', '/hello'], ['POST', '/']], ['405 Method Not Allowed', '405 Method Not Allowed'])],
    ['`mux.HandleFunc("GET /hello", func(w http.ResponseWriter, r *http.Request) { ... })`', 'Whatever you print into `w` goes to the visitor: `fmt.Fprintf(w, ...)`.', 'The order of the two routes doesn\'t matter. The more exact pattern wins.'],
    'The pattern `GET /` catches everything that no other pattern fits. `GET /hello` is more exact, so it wins. And because the method stands in the pattern, the mux answers a `POST` with 405 without a line from you.', { difficulty: 'easy' })],
  ['c11-rows', C('c10-test', ['httptest', 'status codes', 'testing'], 'Test a Handler', 'A route that answers "200 OK" for things that don\'t exist fools every app. A test of ten lines notices it.',
    'Somebody else has written `Routes() http.Handler`. These are the rules:\n\n- `GET /boats/Alai` answers with the status **200** and the text `Alai: 120 kg`\n- `GET /boats/Titanic` answers with the status **404**, because there is no such boat\n- `POST /boats/Alai` answers with the status **405**\n\nWrite tests with `httptest`. They must be green for the right version and red for the four broken ones.',
    `import (
	"net/http"
	"net/http/httptest"
	"testing"
)

func TestBoat(t *testing.T) {
	w := httptest.NewRecorder()
	Routes().ServeHTTP(w, httptest.NewRequest("GET", "/boats/Alai", nil))
	if w.Code != http.StatusOK {
		t.Errorf("GET /boats/Alai: status %d, want 200", w.Code)
	}
	// Your code here: the text, the boat that isn't there, and POST
}
`,
    `import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"
)

func TestRoutes(t *testing.T) {
	cases := []struct {
		method, path string
		code         int
		text         string
	}{
		{"GET", "/boats/Alai", http.StatusOK, "Alai: 120 kg"},
		{"GET", "/boats/Titanic", http.StatusNotFound, ""},
		{"POST", "/boats/Alai", http.StatusMethodNotAllowed, ""},
	}
	for _, c := range cases {
		w := httptest.NewRecorder()
		Routes().ServeHTTP(w, httptest.NewRequest(c.method, c.path, nil))
		if w.Code != c.code {
			t.Errorf("%s %s: status %d, want %d", c.method, c.path, w.Code, c.code)
		}
		if got := strings.TrimSpace(w.Body.String()); c.text != "" && got != c.text {
			t.Errorf("%s %s: got %q, want %q", c.method, c.path, got, c.text)
		}
	}
}
`,
    [
      ['the right version', 'GET /boats/{name}', 'w.WriteHeader(404)', '%s: %d kg', false],
      ['broken: a boat that isn\'t there gets 200', 'GET /boats/{name}', 'fmt.Fprint(w, "no such boat")', '%s: %d kg', true],
      ['broken: the text has another unit', 'GET /boats/{name}', 'w.WriteHeader(404)', '%s: %d t', true],
      ['broken: a typing mistake in the pattern', 'GET /boat/{name}', 'w.WriteHeader(404)', '%s: %d kg', true],
      ['broken: every method is allowed', '/boats/{name}', 'w.WriteHeader(404)', '%s: %d kg', true]
    ].map(([d, pattern, missing, text, fails]) => I(d, `import (\n\t"fmt"\n\t"net/http"\n)\n\nfunc Routes() http.Handler {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc("${pattern}", func(w http.ResponseWriter, r *http.Request) {\n\t\tif r.PathValue("name") != "Alai" {\n\t\t\t${missing}\n\t\t\treturn\n\t\t}\n\t\tfmt.Fprintf(w, "${text}\\n", "Alai", 120)\n\t})\n\treturn mux\n}\n`, fails)),
    ['Take a new `httptest.NewRecorder()` for every request.', '`http.StatusNotFound` is 404, `http.StatusMethodNotAllowed` is 405.', '`w.Body.String()` is the text. It can end with a line break, so clean it with `strings.TrimSpace`.'],
    'Three requests find all four bugs, because they go through the mux: method, path, status and text. A test that only calls the function behind the route would miss the typing mistake in the pattern.', { demo: 'func Routes() http.Handler {\n\tmux := http.NewServeMux()\n\tmux.HandleFunc("GET /boats/{name}", func(w http.ResponseWriter, r *http.Request) {\n\t\tif r.PathValue("name") != "Alai" {\n\t\t\tw.WriteHeader(http.StatusNotFound)\n\t\t\treturn\n\t\t}\n\t\tw.Write([]byte("Alai: 120 kg\\n"))\n\t})\n\treturn mux\n}' })],

  // ---------- 11 Databases and Safety ----------
  ['c11-login', C('c11-tx', ['transactions', 'maps', 'errors'], 'All or Nothing by Hand', 'If you have built a small transaction yourself, `BeginTx`, `Commit` and `Rollback` are no riddle any more.',
    'The stock is a map: boat and kilos. Write `Transaction(stock map[string]int, work func(tx map[string]int) error) error`.\n\n- `work` gets a **copy** of the stock and may change, add and delete there.\n- If `work` returns `nil`, everything goes into `stock` at once. Deleted boats must be gone there, too.\n- If `work` returns an error, `stock` stays exactly as it was, and you return this error.\n\nThe caller keeps the same map. A new one in your variable doesn\'t help the caller.',
    `import (
	"errors"
	"fmt"
)

func Transaction(stock map[string]int, work func(tx map[string]int) error) error {
	// Your code here
	return work(stock)
}

func main() {
	stock := map[string]int{"Alai": 100, "Kadal": 0}
	err := Transaction(stock, func(tx map[string]int) error {
		tx["Alai"] -= 500
		if tx["Alai"] < 0 {
			return errors.New("not enough fish")
		}
		tx["Kadal"] += 500
		return nil
	})
	fmt.Println(stock, err)
}
`,
    `import (
	"errors"
	"fmt"
	"maps"
)

func Transaction(stock map[string]int, work func(tx map[string]int) error) error {
	tx := maps.Clone(stock)
	if err := work(tx); err != nil {
		return err
	}
	clear(stock)
	maps.Copy(stock, tx)
	return nil
}

func main() {
	stock := map[string]int{"Alai": 100, "Kadal": 0}
	err := Transaction(stock, func(tx map[string]int) error {
		tx["Alai"] -= 500
		if tx["Alai"] < 0 {
			return errors.New("not enough fish")
		}
		tx["Kadal"] += 500
		return nil
	})
	fmt.Println(stock, err)
}
`,
    [B('everything went well', 'stock := map[string]int{"Alai": 100, "Kadal": 0}\nerr := Transaction(stock, func(tx map[string]int) error { tx["Alai"] -= 40; tx["Kadal"] += 40; return nil })\nreturn fmt.Sprint(stock, err)', '"map[Alai:60 Kadal:40] <nil>"'),
      B('an error in the middle changes nothing', 'stock := map[string]int{"Alai": 100}\nbroken := errors.New("power is off")\nerr := Transaction(stock, func(tx map[string]int) error { tx["Alai"] = 0; tx["Nila"] = 5; return broken })\nreturn fmt.Sprint(stock, err == broken)', '"map[Alai:100] true"'),
      B('a deleted boat is gone', 'stock := map[string]int{"Alai": 100, "Kadal": 0}\nTransaction(stock, func(tx map[string]int) error { delete(tx, "Kadal"); tx["Nila"] = 7; return nil })\nreturn fmt.Sprint(stock)', '"map[Alai:100 Nila:7]"'),
      B('nobody sees half of the work', 'stock := map[string]int{"Alai": 100}\nseen := 0\nTransaction(stock, func(tx map[string]int) error { tx["Alai"] = 1; seen = stock["Alai"]; return nil })\nreturn fmt.Sprint(seen, stock["Alai"])', '"100 1"')],
    ['`maps.Clone(stock)` makes a real copy. `tx := stock` doesn\'t: both names mean the same map.', '`clear(stock)` empties a map, `maps.Copy(to, from)` copies all entries.', 'First `work`, then look at the error, and only then touch `stock`.'],
    'The copy is the notebook of the transaction. No error: it becomes the truth, like `Commit`. An error: it goes into the bin, like `Rollback`. A database does more, for example when the power fails or two people write at the same time.')],

  // ---------- 12 Projects ----------
  ['c12-report', C('c12-sums', ['parsing', 'small steps', 'errors'], 'Step 4: One Rule at a Time', 'The first version works for one example. The real work is what comes after it, and you do it rule by rule.',
    'In the lab, the program for "tuna 3, crab 1, tuna 2" is at step 3. Go on from there. Write `Sums(text string) (map[string]int, error)` and add one rule after the other:\n\n1. More spaces don\'t matter: `"  tuna   3 ,crab 1"` works.\n2. An empty text, or one with only spaces, gives an empty map and no error.\n3. A part that isn\'t exactly one name and one number gives the error `part 2: "crab"`. The parts count from 1, and the text stands there without the spaces around it.\n4. A number that isn\'t a whole number, or is below 1, gives the same error: `part 1: "tuna x"`.\n\nWith an error, the map is `nil`.',
    `import (
	"fmt"
	"strconv"
	"strings"
)

func Sums(text string) (map[string]int, error) {
	out := map[string]int{}
	for part := range strings.SplitSeq(text, ",") {
		fields := strings.Fields(part)
		n, _ := strconv.Atoi(fields[1]) // step 4 will check this
		out[fields[0]] += n
	}
	return out, nil
}

func main() {
	fmt.Println(Sums("tuna 3, crab 1, tuna 2"))
}
`,
    `import (
	"fmt"
	"strconv"
	"strings"
)

func Sums(text string) (map[string]int, error) {
	out := map[string]int{}
	if strings.TrimSpace(text) == "" {
		return out, nil
	}
	for i, part := range strings.Split(text, ",") {
		wrong := fmt.Errorf("part %d: %q", i+1, strings.TrimSpace(part))
		fields := strings.Fields(part)
		if len(fields) != 2 {
			return nil, wrong
		}
		n, err := strconv.Atoi(fields[1])
		if err != nil || n < 1 {
			return nil, wrong
		}
		out[fields[0]] += n
	}
	return out, nil
}

func main() {
	fmt.Println(Sums("tuna 3, crab 1, tuna 2"))
	fmt.Println(Sums("tuna 3, crab"))
}
`,
    [['the example of the lab', 'tuna 3, crab 1, tuna 2', 'map[crab:1 tuna:5] <nil>'], ['many spaces', '  tuna   3 ,crab 1 ', 'map[crab:1 tuna:3] <nil>'], ['no text', '', 'map[] <nil>'], ['only spaces', '   ', 'map[] <nil>'], ['the number is missing', 'tuna 3, crab ', 'map[] part 2: "crab"'], ['one word too many', 'big tuna 3', 'map[] part 1: "big tuna 3"'],
      ['a comma is missing', 'tuna 3 crab 1', 'map[] part 1: "tuna 3 crab 1"'], ['an empty part', 'tuna 3,,crab 1', 'map[] part 2: ""'], ['not a number', 'tuna x', 'map[] part 1: "tuna x"'], ['zero', 'crab 1, tuna 0', 'map[] part 2: "tuna 0"'], ['below zero', 'tuna -3', 'map[] part 1: "tuna -3"']]
      .map(([d, text, want]) => B(d, `sums, err := Sums(${JSON.stringify(text)})\nreturn fmt.Sprint(sums, " ", err)`, JSON.stringify(want))).concat(B('with an error the map is nil', 'sums, err := Sums("tuna 1, crab")\nreturn sums == nil && err != nil', 'true')),
    ['Do one rule, press **Run**, then the next one.', 'With `for i, part := range strings.Split(text, ",")` you know the number of the part.', '`strings.Fields` cuts at any number of spaces. Its length tells you if the part is right.'],
    'You never had to think about everything at once: the example ran all the time, and every rule was three lines. The next program with an empty file begins the same way.')],
  ['', C('c12-tool', ['bufio.Scanner', 'tools', 'planning'], 'Your Own Small Tool', 'You write this one from start to finish, without a plan from us. That is the step from learning Go to using Go.',
    'Write a tool that counts what comes in, like `wc` in the terminal. It reads all lines and prints three lines:\n\n```\nlines: 3\nwords: 6\nlongest: 2 (the big boat)\n```\n\n- `longest` is the number of the line with the most **letters**, counted from 1, and its text in brackets. If two lines have the same length, take the first one.\n- An empty line counts as a line.\n- If nothing comes in at all, print only `lines: 0`.\n\nThe example is the answer for the lines `tuna`, `the big boat` and `two crabs`.',
    `import "fmt"

func main() {
	// Your code here
	fmt.Println("lines: 0")
}
`,
    `import (
	"bufio"
	"fmt"
	"os"
	"strings"
	"unicode/utf8"
)

func main() {
	lines, words, longest, most, text := 0, 0, 0, -1, ""
	input := bufio.NewScanner(os.Stdin)
	for input.Scan() {
		line := input.Text()
		lines++
		words += len(strings.Fields(line))
		if letters := utf8.RuneCountInString(line); letters > most {
			longest, most, text = lines, letters, line
		}
	}
	if err := input.Err(); err != nil {
		fmt.Fprintln(os.Stderr, "can't read:", err)
		os.Exit(1)
	}
	fmt.Println("lines:", lines)
	if lines > 0 {
		fmt.Println("words:", words)
		fmt.Printf("longest: %d (%s)\\n", longest, text)
	}
}
`,
    [O('the example', 'tuna\nthe big boat\ntwo crabs\n', 'lines: 3\nwords: 6\nlongest: 2 (the big boat)'), O('the same length: the first one', 'crab\ntuna\n', 'lines: 2\nwords: 2\nlongest: 1 (crab)'), O('an empty line in the middle', 'crab\n\ntwo   crabs\n', 'lines: 3\nwords: 3\nlongest: 3 (two   crabs)'),
      O('letters, not bytes', 'éééé\nshrimp\n', 'lines: 2\nwords: 2\nlongest: 2 (shrimp)'), O('nothing comes in', '', 'lines: 0'), O('only one empty line', '\n', 'lines: 1\nwords: 0\nlongest: 1 ()')],
    ['Begin as in lab 12.1: read the lines and print how many there are. Run. Then the words. Run.', 'Remember three things about the longest line: its number, its length and its text.', 'Which length must you begin with, so that even an empty first line is "longer"?'],
    'Read, remember, print: many tools in the terminal are no more than that. Build it on your computer with `go build` and try it with one of your own files: `./count < notes.txt`.', { demoInput: 'tuna\nthe big boat\ntwo crabs\n' })]
];
