# Go: From the First Line to Your Own Server

Go is small. You can know the whole language in a few weeks, and then you read the code of Docker or Kubernetes without a dictionary. Everything on this page runs with the **real** Go compiler, inside of your browser.

## Chapter 1 — First Steps

> [!story]
> Nila runs the harbour office in Nagapattinam. Every morning the boats come back at almost the same time. Nila has one rule: nobody carries what nobody needs, and every crate has a label before it leaves the pier. That is Go: a small set of tools, no leftovers, and a strict controller at the gate who looks at everything before the boat may go out.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| What Go Is Good At | 1.1 |
| Your First Program | 1.2 |
| Boxes With a Type | 1.3 |
| Read and Print | 1.4 |
| Whole Numbers and Money | 1.5 |

### Lab 1.1 — What Go Is Good At

| | Python | Go |
|---|---|---|
| Who runs your code? | an interpreter on every computer | your computer: it is one finished file |
| When do you hear about a wrong type? | when this line runs | before the program starts |
| Many things at once | possible, with care | built into the language |
| Typical use | data, AI, scripts | servers, tools, cloud systems |

Go checks your whole program first. This is called **compiling**. Only when nothing is wrong, you get a program. That feels strict on the first day and like a good friend on the tenth.

To install it on your computer: get it from [go.dev/dl](https://go.dev/dl), open a **new** terminal and type:

```bash
go version                 # go1.27 or newer
mkdir harbour && cd harbour
go mod init harbour        # makes go.mod: this folder is now a project
go run .                   # compiles and starts the program in this folder
go build                   # makes one file that you can give to others
gofmt -w .                 # puts every line in order. Nobody argues about spaces
```

For VS Code take the extension **Go**. It formats on every save and writes the import lines for you.

**→ Challenge: Who Finds the Mistake?**

### Lab 1.2 — Your First Program

```go
package main

import "fmt"

func main() {
	fmt.Println("Vanakkam!")
	fmt.Println("Boats today:", 3+4)
}
```

| Line | Meaning |
|---|---|
| `package main` | this file belongs to a program that can start |
| `import "fmt"` | we use the package for printing |
| `func main()` | here it starts |
| `fmt.Println` | prints and ends the line. The capital `P` is important |

Press **▶ Run**, then change something. No `;` is needed, but the `{` must stand at the end of the line and not alone on the next one.

Now look at the strict controller. This program has a variable and an import that nobody uses:

```go
// fails on purpose
package main

import (
	"fmt"
	"os"
)

func main() {
	boats := 5
	fmt.Println("Hello")
}
```

> [!mistake]
> **`declared and not used`, `"os" imported and not used`.** In other languages this is a warning. In Go the program doesn't start. Read the line number, delete what nobody needs, and go on. Many errors in a list? Repair the **first** one and compile again.

> [!tip]
> From here on, short examples on this page leave out `package main`, the imports and `func main()`. The page adds them. In your own files you write them, and in the exercises, too.

**→ Challenge: The Sign at the Harbour**

### Lab 1.3 — Boxes With a Type

```go
var city string = "Nagapattinam" // the long form
boats := 12                      // the short form: Go sees that it is an int
const limit = 40                 // never changes

boats = boats + 1
fmt.Println(city, boats, limit)
fmt.Printf("%T %T\n", city, boats) // %T prints the type
```

| Type | Holds | Zero value |
|---|---|---|
| `int` | whole numbers | `0` |
| `float64` | numbers with a dot | `0` |
| `string` | text, in `"double quotes"` | `""` |
| `bool` | `true` or `false` | `false` |

`:=` makes a **new** variable. `=` puts something else into an old one. A variable without a value gets the **zero value** of its type, never rubbish:

```go
var count int
var name string
fmt.Printf("%d %q\n", count, name)
```

Go never changes a type behind your back. You say it:

```go
kilos := 7
price := 2.5
// fmt.Println(kilos * price) would not compile: int and float64
fmt.Println(float64(kilos) * price)
fmt.Println(int(price)) // cuts, doesn't round
```

**→ Challenge: The Empty Box**

### Lab 1.4 — Read and Print

A `bufio.Scanner` reads the input line by line. `Scan()` fetches the next line and says if there was one. `Text()` gives it to you.

```go
// input:   Mani  
// input: 12.5
lines := bufio.NewScanner(os.Stdin)
lines.Scan()
name := strings.TrimSpace(lines.Text())
lines.Scan()
kilos, err := strconv.ParseFloat(lines.Text(), 64)
if err != nil {
	fmt.Println("not a number:", lines.Text())
	return
}
fmt.Printf("[%s] [%8.2f] [%-6s] [%03d]\n", name, kilos, "ice", 7)
```

`strconv` turns text into numbers. It gives back **two** values: the number and an error. `err != nil` means "something was wrong". You will see this line in every Go program of the world. It is boring, and it is the reason why Go programs rarely surprise you.

| Sign | Prints |
|---|---|
| `%v` | anything, in a readable way |
| `%+v` | the same, with the names of the fields |
| `%d` | a whole number, `%5d` with 5 places, `%03d` with zeros in front |
| `%.2f` | a number with 2 digits after the dot, `%8.2f` with 8 places in total |
| `%s`, `%-6s` | a text, filled up to 6 places on the right |
| `%q` | a text in quotes. Very good for finding spaces that you don't see |

`Printf` prints, `Sprintf` gives you the text back.

One surprise: a Go text is a row of **bytes**. `é` has 2 of them, `மீ` has 6.

```go
word := "Doré"
fmt.Println(len(word), utf8.RuneCountInString(word))
fmt.Println(strings.ToUpper(word), strings.Repeat("-", 4))
```

**→ Challenge: A Label for the Box**

### Lab 1.5 — Whole Numbers and Money

```go
fmt.Println(7/2, 7%2)      // 3 and a rest of 1
fmt.Println(7.0 / 2)       // 3.5
fmt.Println(0.1+0.2 == 0.3) // true, because Go calculates constants exactly
a, b := 0.1, 0.2
fmt.Println(a+b == 0.3, a+b) // variables are float64, and those are never exact
```

So money is counted in the smallest coin, as an `int`: 120 rupees and 50 paise are `12050`.

```go
paise := 12050
fmt.Printf("Rs %d.%02d\n", paise/100, paise%100)

// Rounding: add half of the divisor first
fmt.Println(149/100, (149+50)/100, (150+50)/100)
```

> [!try]
> Change `%02d` to `%d` and take 12005 paise. What comes out? Such an amount has already been on real invoices.

**→ Challenge: Money in the Smallest Coin**

## Chapter 2 — Decide, Repeat, Collect

> [!story]
> At five in the morning thirty boats want to unload. Nila stands at the pier with a board. Who has fresh fish goes left, who has none goes right. For every boat the same look, the same question, one line on the board. At six Nila counts the lines: so much tuna, so much crab. Nobody at the harbour needs more than these three things: decide, repeat, collect.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| if and switch | 2.1 |
| One Loop for Everything | 2.2 |
| Slices: Lists That Grow | 2.3 |
| What a Slice Really Is | 2.4 |
| Maps: Look It Up | 2.5 |

### Lab 2.1 — if and switch

```go
kilos := 120
if kilos > 100 {
	fmt.Println("big catch")
} else if kilos > 0 {
	fmt.Println("small catch")
} else {
	fmt.Println("empty")
}

// A small step before the question. n and err live only inside of this if.
if n, err := strconv.Atoi("42x"); err != nil {
	fmt.Println("no:", err)
} else {
	fmt.Println("yes:", n)
}
```

There are no brackets around the condition, but always `{ }`. A condition must be a `bool`: `if kilos` doesn't work, `if kilos != 0` does. `&&` is "and", `||` is "or", `!` is "not".

`switch` stops by itself after the first case that fits. No `break` needed:

```go
day := "sat"
switch day {
case "sat", "sun":
	fmt.Println("weekend")
default:
	fmt.Println("work")
}

kilos := 450
switch { // without a value: the first true case wins
case kilos <= 100:
	fmt.Println("step 1")
case kilos <= 1000:
	fmt.Println("step 2")
default:
	fmt.Println("step 3")
}
fmt.Println(min(kilos, 200), max(3, 9, 5))
```

**→ Challenge: The Harbour Fee**

### Lab 2.2 — One Loop for Everything

Go has only the word `for`. It does the job of four loops:

```go
for i := 0; i < 3; i++ { // count
	fmt.Print(i, " ")
}
for i := range 3 { // the short way to count
	fmt.Print(i, " ")
}
n := 100
for n > 10 { // as long as it is true
	n /= 2
}
fmt.Println(n)

for i, fish := range []string{"tuna", "crab"} { // through a list
	fmt.Println(i, fish)
}
```

You don't need the index? Write `_`: `for _, fish := range list`. `continue` jumps to the next round, `break` leaves the loop.

> [!mistake]
> **`for fish := range list`** gives you the **index**, not the fish. No error, only strange numbers.

**→ Challenge: When Is the Ice House Full?**

### Lab 2.3 — Slices: Lists That Grow

```go
fish := []string{"tuna", "crab"}
fish = append(fish, "squid") // append gives back the new slice. Keep it!
fmt.Println(fish, len(fish), fish[0], fish[len(fish)-1])
fmt.Println(fish[1:], fish[:2]) // from place 1 on, up to place 2 (without it)

numbers := []int{5, 1, 4}
slices.Sort(numbers)
fmt.Println(numbers, slices.Contains(numbers, 4), slices.Max(numbers), slices.Index(numbers, 5))
```

An index that doesn't exist stops the program. Try it, you will meet this message again:

```go
// fails on purpose
fish := []string{"tuna", "crab"}
i := 2
fmt.Println(fish[i])
```

**→ Challenge: The Last Three Arrivals**

### Lab 2.4 — What a Slice Really Is

A slice holds nothing itself. It is a **window** on an array: where it starts, how long it is (`len`), and how much room there is behind it (`cap`).

```go
all := []string{"tuna", "crab", "squid", "eel"}
first := all[:2]
fmt.Println(len(first), cap(first)) // room for 4

first[0] = "SHARK"
fmt.Println(all) // changed, too: it is the same array

first = append(first, "ray") // there is room, so it writes over squid
fmt.Println(all)
```

| You want | Write |
|---|---|
| a real copy | `slices.Clone(all[:2])` |
| a window that can't grow into its neighbour | `all[:2:2]`, the third number is the end of the room |
| to keep the list of the caller safe | clone first, then sort or change |

```go
all := []string{"tuna", "crab", "squid"}
mine := slices.Clone(all[:2])
mine = append(mine, "ray")
fmt.Println(all, mine)
```

**→ Challenge: Two Slices, One Array**

### Lab 2.5 — Maps: Look It Up

```go
kilos := map[string]int{"tuna": 12}
kilos["crab"] = 5
kilos["tuna"] += 3
kilos["eel"]++ // new? Then it starts at 0

n, ok := kilos["shark"] // ok says if it is there
fmt.Println(n, ok)
delete(kilos, "eel")
fmt.Println(kilos, len(kilos))

if n, ok := kilos["crab"]; ok {
	fmt.Println("crab:", n)
}
```

`range` goes through a map in a **random** order, on purpose, so that nobody relies on it. For a report: collect the keys, sort them, then print.

```go
kilos := map[string]int{"tuna": 12, "crab": 5, "eel": 12}
for _, name := range slices.Sorted(maps.Keys(kilos)) {
	fmt.Println(name, kilos[name])
}

// By weight, and for the same weight by name
names := slices.SortedFunc(maps.Keys(kilos), func(a, b string) int {
	return cmp.Or(cmp.Compare(kilos[b], kilos[a]), cmp.Compare(a, b))
})
fmt.Println(names)
```

The function gets two names and says who comes first: a negative number means `a`, a positive one `b`, 0 means equal. `cmp.Or` takes the first answer that isn't 0.

For splitting lines you need these:

| Call | Result |
|---|---|
| `strings.Fields("tuna  12 ")` | `[tuna 12]`, cut at spaces |
| `strings.Split("a;b", ";")` | `[a b]` |
| `strings.Cut("a=1", "=")` | `a`, `1`, `true` |
| `strings.ToLower`, `strings.Contains`, `strings.HasPrefix` | what their names say |

**→ Challenge: What Came In Today**

**→ Challenge: Fix It: The Crates Mix Themselves Up**

## Chapter 3 — Functions and Errors

> [!story]
> A helper at the harbour gets an order: "Weigh this crate." There are only two good answers. Either "12 kilos", or "I could not weigh it, the scale is broken". The helper who says nothing and writes a 0 on the board is the one who costs Nila the most money. In Go every function that can fail gives both answers: the value, and what went wrong.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Functions With Several Results | 3.1 |
| Functions as Values, and defer | 3.2 |
| Errors Are Values | 3.3 |
| Wrap an Error, Find It Again | 3.4 |
| When the Error Disappears | 3.5 |

### Lab 3.1 — Functions With Several Results

```go
func price(kilos, perKilo int) int { // the same type: write it once
	return kilos * perKilo
}

func minMax(numbers []int) (int, int, bool) {
	if len(numbers) == 0 {
		return 0, 0, false
	}
	return slices.Min(numbers), slices.Max(numbers), true
}

func sum(numbers ...int) (total int) { // any number of values, and a result with a name
	for _, n := range numbers {
		total += n
	}
	return total
}

func main() {
	low, high, ok := minMax([]int{4, 9, 2})
	fmt.Println(price(3, 200), low, high, ok, sum(1, 2, 3))
}
```

The compiler checks every way through a function. If one of them ends without a `return`, you hear `missing return`.

Values are **copied** into a function. Whoever wants to change the original needs a pointer (chapter 4). A slice or a map is copied, too, but the copy looks at the same data.

**→ Challenge: Smallest, Biggest, Average**

### Lab 3.2 — Functions as Values, and defer

```go
func counter() func() int {
	n := 0
	return func() int { // remembers its n
		n++
		return n
	}
}

func main() {
	next := counter()
	next()
	next()
	fmt.Println(next())

	double := func(n int) int { return n * 2 }
	fmt.Println(double(21))
}
```

`defer` puts a call aside until the function ends, no matter how it ends. So you write "close it" directly next to "open it", and you can't forget it:

```go
func work() {
	fmt.Println("open the door")
	defer fmt.Println("close the door")
	defer fmt.Println("switch off the light") // the last one first
	fmt.Println("work")
}

func main() {
	work()
}
```

**→ Challenge: What Runs Last?**

### Lab 3.3 — Errors Are Values

Go has no `try` and `catch`. An error is a normal value that a function gives back, as the last one. `nil` means: all fine.

```go
func divide(kilos, crates int) (int, error) {
	if crates == 0 {
		return 0, errors.New("no crates")
	}
	return kilos / crates, nil
}

func main() {
	each, err := divide(120, 0)
	if err != nil {
		fmt.Println("can't do it:", err)
		return
	}
	fmt.Println(each)
}
```

The pattern is always the same: **call, check, go on**. The good way stays on the left side, and the errors leave early.

A good message says **what** was wrong with **which** value. It starts with a small letter, because it often becomes part of a longer sentence:

```go
func parseCount(text string) (int, error) {
	n, err := strconv.Atoi(strings.TrimSpace(text))
	if err != nil {
		return 0, fmt.Errorf("count %q: not a number", text)
	}
	if n < 0 {
		return 0, fmt.Errorf("count %q: below zero", text)
	}
	return n, nil
}

func main() {
	for _, text := range []string{" 7 ", "seven", "-1"} {
		n, err := parseCount(text)
		fmt.Println(n, err)
	}
}
```

For the next task two helpers are useful: `rest, found := strings.CutSuffix("5kg", "kg")` and `whole, part, found := strings.Cut("1.5", ".")`.

**→ Challenge: Read a Weight**

### Lab 3.4 — Wrap an Error, Find It Again

The message should tell the whole way: "load the list: open boats.txt: no such file". With `%w` you put the old error **into** the new one:

```go
var ErrClosed = errors.New("harbour is closed")

func enter(boat string) error {
	return ErrClosed
}

func unload(boat string) error {
	if err := enter(boat); err != nil {
		return fmt.Errorf("unload %s: %w", boat, err)
	}
	return nil
}

func main() {
	err := unload("Alai")
	fmt.Println(err)
	fmt.Println(err == ErrClosed)          // no: this one is wrapped
	fmt.Println(errors.Is(err, ErrClosed)) // yes: it looks inside
}
```

If you need more than a text, make a type of your own. Everything with a method `Error() string` is an error:

```go
type FullError struct {
	Free int
}

func (e *FullError) Error() string { return fmt.Sprintf("only %d places left", e.Free) }

func load(crates int) error {
	return fmt.Errorf("load: %w", &FullError{Free: 3})
}

func main() {
	err := load(9)
	if full, ok := errors.AsType[*FullError](err); ok {
		fmt.Println("free:", full.Free)
	}
	fmt.Println(err)
}
```

| Question | Tool |
|---|---|
| Is it this one error? | `errors.Is(err, ErrClosed)` |
| Is it this **type**, and what does it say? | `errors.AsType[*FullError](err)`, in older code `errors.As(err, &full)` |
| Several errors in one | `errors.Join(err1, err2)` |

`panic` is something else. It ends the program and is meant for mistakes of the programmer. Don't use it for a wrong input.

**→ Challenge: Try Again, but Not Always**

### Lab 3.5 — When the Error Disappears

Three ways to lose an error. All three compile:

```go
func save(ok bool) error {
	if !ok {
		return errors.New("disk is full")
	}
	return nil
}

func main() {
	save(false) // 1. nobody looks at the result

	n, _ := strconv.Atoi("12x") // 2. thrown away with _
	fmt.Println("n is", n)

	var err error
	if true {
		err := save(false) // 3. := makes a second err, only for this block
		_ = err
	}
	fmt.Println("outside:", err)
}
```

> [!tip]
> `go vet` and the tool `staticcheck` find many of these places. Run them before every commit: `go vet ./...`

**→ Challenge: The Error That Vanished**

## Chapter 4 — Structs, Methods, Interfaces

> [!story]
> Nila's office has forms. The form for a boat has a name, a time and a weight, always in the same order. And there is one rule about helpers: Nila never asks "which school were you at?" but only "can you carry a crate?". Whoever can carry, carries: a person, a cart or a crane. In Go the form is a struct, and the question is an interface.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Structs: One Form, Many Fields | 4.1 |
| Pointers Without Fear | 4.2 |
| Methods That Guard the Data | 4.3 |
| Sort by Several Things | 4.4 |
| Interfaces: Can You Carry It? | 4.5 |
| Generics: One Type for All | 4.6 |
| The nil That Isn't nil | 4.7 |

### Lab 4.1 — Structs: One Form, Many Fields

```go
type Boat struct {
	Name  string
	Kilos int
	Crew  []string
}

func main() {
	b := Boat{Name: "Alai", Kilos: 120}
	b.Crew = append(b.Crew, "Mani")
	c := b // a copy of all fields
	c.Name = "Kadal"
	fmt.Println(b.Name, c.Name)
	fmt.Printf("%+v\n", b)
}
```

Fields that you leave out get their zero value. There are no classes and no inheritance. If a boat needs an engine, it **has** one: a struct inside of a struct.

**→ Challenge: A Form for Every Boat**

### Lab 4.2 — Pointers Without Fear

A pointer is an address: "the boat stands at pier 4". `&b` asks for the address, `*Boat` is the type "address of a boat".

```go
type Boat struct{ Kilos int }

func addCopy(b Boat)   { b.Kilos += 10 } // works on a copy
func addReal(b *Boat)  { b.Kilos += 10 } // goes to the address

func main() {
	b := Boat{Kilos: 100}
	addCopy(b)
	fmt.Println(b.Kilos)
	addReal(&b)
	fmt.Println(b.Kilos)
}
```

A pointer that points nowhere is `nil`. Using it ends the program. This is the most common crash of all:

```go
// fails on purpose
type Boat struct{ Kilos int }

func find(name string) *Boat { return nil } // not found

func main() {
	b := find("Alai")
	fmt.Println(b.Kilos)
}
```

`invalid memory address or nil pointer dereference` always means: somebody has used a pointer without asking `if b == nil` first.

**→ Challenge: Find the Real Boat**

### Lab 4.3 — Methods That Guard the Data

A method is a function that belongs to a type. The part in front of the name is the **receiver**:

```go
var ErrEmpty = errors.New("not enough ice")

type Ice struct {
	kilos int // small letter: only this package can touch it
}

func (i *Ice) Take(n int) error { // pointer: it changes something
	if n > i.kilos {
		return ErrEmpty // check first ...
	}
	i.kilos -= n // ... then change
	return nil
}

func (i *Ice) Left() int { return i.kilos }

func main() {
	ice := &Ice{kilos: 10}
	fmt.Println(ice.Take(7), ice.Take(7), ice.Left())
}
```

| Receiver | When |
|---|---|
| `(i *Ice)` | the method changes something, or the struct is big. Take this one if you aren't sure |
| `(i Ice)` | small values that never change, like a date or a colour |

> [!mistake]
> **`assignment to entry in nil map`.** A map in a struct is `nil` until somebody makes it. Write a function `NewStock()` that returns `&Stock{kilos: map[string]int{}}`, and use only this one.

**→ Challenge: The Ice Box**

### Lab 4.4 — Sort by Several Things

```go
type Boat struct {
	Name  string
	Kilos int
}

func main() {
	boats := []Boat{{"Meen", 50}, {"Alai", 90}, {"Kadal", 50}}
	slices.SortFunc(boats, func(a, b Boat) int {
		return cmp.Or(
			cmp.Compare(b.Kilos, a.Kilos), // b first: the big ones in front
			cmp.Compare(a.Name, b.Name),
		)
	})
	fmt.Println(boats)
}
```

`SortFunc` sorts the slice itself. If it belongs to the caller, work on `slices.Clone(boats)`. A `bool` has no order: with `if a.Fresh != b.Fresh { ... }` you decide yourself.

**→ Challenge: Which Boat First?**

### Lab 4.5 — Interfaces: Can You Carry It?

An interface is a list of methods. Every type that has them fits in. Nobody has to say so:

```go
type Carrier interface {
	Carry(kilos int) string
}

type Person struct{ Name string }
type Crane struct{}

func (p Person) Carry(kilos int) string { return p.Name + " carries " + strconv.Itoa(kilos) }
func (Crane) Carry(kilos int) string    { return "the crane lifts " + strconv.Itoa(kilos) }

func unload(c Carrier) { fmt.Println(c.Carry(40)) }

func main() {
	unload(Person{"Mani"})
	unload(Crane{})
}
```

The one who **uses** the thing writes the interface, as small as possible. One method is perfect. In a test you give in a little type that only remembers what it was asked. That is a test double, and you need no library for it.

You know some interfaces already: `error` has `Error() string`. `fmt.Println` looks for `String() string`. `io.Reader` has `Read`, and files, uploads and texts all have it.

What is really inside? A `switch` can ask:

```go
func describe(v any) string { // any fits everything
	switch v := v.(type) {
	case int:
		return fmt.Sprint("a number, plus one is ", v+1)
	case string:
		return "a text with " + strconv.Itoa(len(v)) + " bytes"
	case error:
		return "an error: " + v.Error()
	default:
		return fmt.Sprintf("something else: %T", v)
	}
}

func main() {
	fmt.Println(describe(4))
	fmt.Println(describe("crab"))
	fmt.Println(describe(errors.New("no wind")))
	fmt.Println(describe([]int{1}))
}
```

**→ Challenge: Any Messenger Will Do**

### Lab 4.6 — Generics: One Type for All

`[T any]` is a place for a type. You write the code once, and the compiler checks each use:

```go
func Filter[T any](list []T, keep func(T) bool) []T {
	var out []T
	for _, v := range list {
		if keep(v) {
			out = append(out, v)
		}
	}
	return out
}

type Stack[T any] struct{ items []T }

func (s *Stack[T]) Push(v T) { s.items = append(s.items, v) }

func (s *Stack[T]) Pop() (T, bool) {
	if len(s.items) == 0 {
		var zero T // the zero value of a type that we don't know
		return zero, false
	}
	v := s.items[len(s.items)-1]
	s.items = s.items[:len(s.items)-1]
	return v, true
}

func main() {
	fmt.Println(Filter([]int{1, 2, 3, 4}, func(n int) bool { return n%2 == 0 }))
	s := &Stack[string]{}
	s.Push("tuna")
	fmt.Println(s.Pop())
	fmt.Println(s.Pop())
}
```

| Constraint | Allows |
|---|---|
| `any` | everything, but you can only store it and pass it on |
| `comparable` | `==`, so it can be a key in a map |
| `cmp.Ordered` | `<` and `>`: numbers and texts |

Write normal code first. Take generics when you copy the same function for a second type.

**→ Challenge: The Last Five of Anything**

### Lab 4.7 — The nil That Isn't nil

An interface value has two halves: which type, and which value. It is `nil` only when **both** are empty.

```go
type Problem struct{}

func (*Problem) Error() string { return "a problem" }

func main() {
	var p *Problem // nil
	var err error = p
	fmt.Println(p == nil, err == nil)
	fmt.Printf("%T\n", err) // the type half isn't empty
}
```

The rule is easy: functions return `error`, never `*Problem`, and for "all fine" they return the word `nil`.

**→ Challenge: nil That Is Not nil**

## Chapter 5 — Data Structures and Algorithms

> [!story]
> Two helpers look for crate number 512 among a thousand crates. One starts at the first crate and walks. The other asks: "Are they sorted?", goes to the middle, reads 500, and knows that half of the hall is out of the question. Both are equally strong and equally fast on their feet. One of them is done after ten looks. A better plan beats faster legs, and in this chapter you collect plans.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Count the Steps | 5.1 |
| Remember What You Saw | 5.2 |
| A Window That Moves | 5.3 |
| Halve and Halve Again | 5.4 |
| Sort First, Then One Walk | 5.5 |
| Graphs: Who Is Next to Whom | 5.6 |
| A Heap: Always the Smallest | 5.7 |
| Solve the Small Ones First | 5.8 |

### Lab 5.1 — Count the Steps

How many steps does your plan need when the list gets ten times as long?

| Name | 1,000 values | 1,000,000 values | Typical |
|---|---|---|---|
| O(1) | 1 | 1 | a look into a map |
| O(log n) | 10 | 20 | binary search |
| O(n) | 1,000 | 1,000,000 | one walk through the list |
| O(n log n) | 10,000 | 20,000,000 | sorting |
| O(n²) | 1,000,000 | 1,000,000,000,000 | everything with everything |

```go
// changes every time
list := make([]int, 20000)
start := time.Now()
pairs := 0
for i := range list {
	for j := range list {
		if i < j && list[i] == list[j] {
			pairs++
		}
	}
}
fmt.Println(pairs, "pairs, two loops:", time.Since(start).Round(time.Millisecond))

start = time.Now()
seen := map[int]int{}
pairs = 0
for _, v := range list {
	pairs += seen[v]
	seen[v]++
}
fmt.Println(pairs, "pairs, one map: ", time.Since(start).Round(time.Millisecond))
```

**→ Challenge: The Loop You Don't See**

### Lab 5.2 — Remember What You Saw

The question "have I seen this before?" is a map. A `map[string]bool` or `map[string]struct{}` is a set.

```go
names := []string{"tuna", "crab", "eel", "crab", "tuna"}
seen := map[string]bool{}
for i, name := range names {
	if seen[name] {
		fmt.Println("first one that comes again:", name, "at", i)
		break
	}
	seen[name] = true
}
```

The trick for pairs: don't look for two things. Stand at one and ask the map for the **missing** one.

**→ Challenge: Two Crates for the Scale**

### Lab 5.3 — A Window That Moves

A sum over 7 days, for every day of the year. Don't add seven numbers again and again. Take the new day in and the old one out:

```go
kilos := []int{3, 1, 9, 4, 2, 8}
const days = 3
window := 0
for i, k := range kilos {
	window += k
	if i >= days {
		window -= kilos[i-days]
	}
	if i >= days-1 {
		fmt.Println("days", i-days+1, "to", i, "=", window)
	}
}
```

**→ Challenge: The Best Hours**

### Lab 5.4 — Halve and Halve Again

Binary search needs a **sorted** list. In real programs you call the ready one:

```go
times := []int{300, 315, 320, 360}
place, found := slices.BinarySearch(times, 320)
fmt.Println(place, found)
place, found = slices.BinarySearch(times, 330)
fmt.Println(place, found, "= here it would belong")
```

Writing it yourself once is still worth it, because it teaches a way of thinking: find one sentence that is true in **every** round. Here: "everything before `low` is too early, everything from `high` on is late enough". Every line has to keep this sentence true, and the part between `low` and `high` has to get smaller in every round.

**→ Challenge: Fix It: The Search That Sometimes Hangs**

### Lab 5.5 — Sort First, Then One Walk

Many puzzles with times become easy after sorting, because then you only have to compare with the last one:

```go
visits := [][2]int{{9, 10}, {7, 8}, {8, 9}, {12, 14}, {13, 15}}
slices.SortFunc(visits, func(a, b [2]int) int { return cmp.Compare(a[0], b[0]) })
var merged [][2]int
for _, v := range visits {
	last := len(merged) - 1
	if last >= 0 && v[0] <= merged[last][1] {
		merged[last][1] = max(merged[last][1], v[1]) // it touches: make the old one longer
	} else {
		merged = append(merged, v)
	}
}
fmt.Println(merged)
```

**→ Challenge: When Is the Pier Free?**

### Lab 5.6 — Graphs: Who Is Next to Whom

A map from each place to its neighbours is a graph. With a **queue** you visit near places before far ones. That is breadth-first search:

```go
next := map[string][]string{
	"port": {"alai", "kadal"},
	"alai": {"meen"},
	"meen": {"port"},
}
distance := map[string]int{"port": 0}
queue := []string{"port"}
for len(queue) > 0 {
	here := queue[0]
	queue = queue[1:]
	for _, place := range next[here] {
		if _, seen := distance[place]; !seen {
			distance[place] = distance[here] + 1
			queue = append(queue, place)
		}
	}
}
fmt.Println(distance)
```

Mark a place as seen when you put it **into** the queue. Otherwise it gets in twice, and in a circle forever. If you save "where did I come from" instead of the distance, you can walk the way back.

**→ Challenge: The Shortest Way Between Islands**

### Lab 5.7 — A Heap: Always the Smallest

Sorting again after every change is expensive. A **heap** only promises that the smallest value is at place 0, and it keeps this promise with very few steps. `container/heap` does the work, you give it five small methods:

```go
type Times []int

func (t Times) Len() int           { return len(t) }
func (t Times) Less(i, j int) bool { return t[i] < t[j] }
func (t Times) Swap(i, j int)      { t[i], t[j] = t[j], t[i] }
func (t *Times) Push(x any)        { *t = append(*t, x.(int)) }
func (t *Times) Pop() any {
	old := *t
	last := old[len(old)-1]
	*t = old[:len(old)-1]
	return last
}

func main() {
	h := &Times{50, 20, 40}
	heap.Init(h)
	heap.Push(h, 10)
	(*h)[0] = 45 // change the smallest one ...
	heap.Fix(h, 0) // ... and put it where it belongs
	for h.Len() > 0 {
		fmt.Print(heap.Pop(h), " ")
	}
}
```

> [!mistake]
> **`h.Pop()` instead of `heap.Pop(h)`.** Both compile. The first one is only your helper and takes the last value, not the smallest.

**→ Challenge: Which Pier Is Free First?**

### Lab 5.8 — Solve the Small Ones First

How many ways lead up a staircase with `n` steps, if you may take 1 or 2 at once? The last jump came from `n-1` or from `n-2`. So: ways(n) = ways(n-1) + ways(n-2). Fill a list from small to big, and every answer is used again:

```go
const n = 10
ways := make([]int, n+1)
ways[0], ways[1] = 1, 1
for i := 2; i <= n; i++ {
	ways[i] = ways[i-1] + ways[i-2]
}
fmt.Println(ways)
```

This is **dynamic programming**. Three questions lead you there: What is the answer for the smallest case? What was the **last** step? Which smaller answers do I need for it?

**→ Challenge: Change With the Fewest Notes**

## Chapter 6 — Packages, Tests and Tools

> [!story]
> Before a boat leaves, somebody walks along the hull and knocks on every plank. Knock, listen, next one. It takes ten minutes, and nobody at the harbour calls it lost time, because everybody knows a story about the one time when nobody knocked. Tests are this knocking. The computer does it in one second, every time, and it never gets bored.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Folders Are Packages | 6.1 |
| Your First Test | 6.2 |
| Tests That Find Something | 6.3 |
| Swap the Clock | 6.4 |
| The Tools in the Box | 6.5 |

### Lab 6.1 — Folders Are Packages

```text
harbour/
├── go.mod              module harbour
├── main.go             package main
├── fee/
│   ├── fee.go          package fee
│   └── fee_test.go     its tests, in the same folder
└── internal/
    └── store/store.go  only this module may import it
```

```go local
package main

import (
	"fmt"

	"harbour/fee" // module name + folder
)

func main() {
	fmt.Println(fee.For(120))
}
```

The first letter decides who may use a name: `For` is visible outside, `round` only inside of the package. Two packages can't import each other in a circle. If that happens, a third package with the common part is missing, or both belong together.

| Command | What it does |
|---|---|
| `go mod init name` | starts a module |
| `go get modernc.org/sqlite` | adds a package from the internet |
| `go mod tidy` | removes what nobody uses, adds what is missing |
| `go run .`, `go build .` | start, or make the program |

Commit `go.mod` **and** `go.sum`. The second one holds checksums, so that nobody can slip you another version.

**→ Challenge: Who May Use It?**

### Lab 6.2 — Your First Test

Tests stand in files that end with `_test.go`. You need no library. This is what happens with `go test -v`:

```go
// fails on purpose
func Fee(kilos int) int {
	if kilos > 100 { // a bug: it should be >=
		return kilos * 3
	}
	return kilos * 5
}

func TestFee(t *testing.T) {
	if got := Fee(50); got != 250 {
		t.Errorf("Fee(50) = %d, want 250", got)
	}
	if got := Fee(100); got != 300 {
		t.Errorf("Fee(100) = %d, want 300", got)
	}
}
```

`t.Errorf` notes a mistake and goes on. `t.Fatalf` stops this test at once: take it when nothing makes sense afterwards. A good message names the call, what came and what you wanted. Then you often know the reason without opening the code.

**→ Challenge: Your First Own Test**

### Lab 6.3 — Tests That Find Something

Many cases for one function go into a table:

```go
func Fee(kilos int) int {
	if kilos >= 100 {
		return kilos * 3
	}
	return kilos * 5
}

func TestFee(t *testing.T) {
	cases := []struct {
		name  string
		kilos int
		want  int
	}{
		{"nothing", 0, 0},
		{"last small one", 99, 495},
		{"first big one", 100, 300},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Fee(c.kilos); got != c.want {
				t.Errorf("Fee(%d) = %d, want %d", c.kilos, got, c.want)
			}
		})
	}
}
```

Which cases? Not twenty numbers from the middle. Take:

1. each border: the last value before it and the first one after it
2. nothing: `0`, `""`, an empty list, `nil`
3. every rule once **alone**, so that only this rule can be the reason
4. the bug that you have just repaired. Write the test first, see it red, then repair

> [!try]
> Break the function on purpose, for example with `> 100`, and run the test. Still green? Then it tests nothing.

**→ Challenge: Write Tests That Find Something**

### Lab 6.4 — Swap the Clock

A function that calls `time.Now()` gives another answer every day. Give the clock in from outside:

```go
type Office struct {
	now func() time.Time
}

func (o Office) Open() bool {
	h := o.now().Hour()
	return h >= 5 && h < 12
}

func main() {
	real := Office{now: time.Now}
	_ = real.Open()

	fixed := func(hour int) func() time.Time {
		return func() time.Time { return time.Date(2026, 12, 24, hour, 0, 0, 0, time.UTC) }
	}
	fmt.Println(Office{fixed(4)}.Open(), Office{fixed(5)}.Open(), Office{fixed(12)}.Open())
}
```

The same goes for random numbers, mails and the network: what you can't control comes in from outside, as a function or as a small interface.

For code with goroutines and timers there is `testing/synctest`. Inside of its bubble the clock jumps forward as soon as everybody waits. An hour takes no time:

```go
func TestWait(t *testing.T) {
	synctest.Test(t, func(t *testing.T) {
		start := time.Now()
		time.Sleep(time.Hour)
		if d := time.Since(start); d != time.Hour {
			t.Errorf("waited %v", d)
		}
	})
}
```

**→ Challenge: A Clock You Can Turn**

### Lab 6.5 — The Tools in the Box

| Command | Finds |
|---|---|
| `go vet ./...` | wrong `Printf` signs, copied locks, and more |
| `go test ./...` | broken promises |
| `go test -race ./...` | two goroutines at the same data (chapter 8) |
| `go test -cover ./...` | code that no test ever touches |
| `go test -bench=. -benchmem` | how long, and how much memory |
| `go test -fuzz=FuzzParse` | inputs that nobody thought of |
| `gofmt -l .` | files that aren't formatted |

A benchmark measures instead of guessing:

```go local
func BenchmarkJoin(b *testing.B) {
	names := slices.Repeat([]string{"tuna"}, 1000)
	for b.Loop() {
		strings.Join(names, ",")
	}
}
```

A good order before every commit: `gofmt`, `go vet`, `go test -race`. Let your CI do the same, so that nobody has to remember it.

**→ Challenge: Which Tool Finds It?**

## Chapter 7 — Files, Text and JSON

> [!story]
> Papers arrive at Nila's window from everywhere: a list from the ice factory, a stained slip from a fisher, a neat print from the ministry. Nila's window has one slot, always the same size. It doesn't matter where a paper comes from, as long as it fits through the slot. And nobody writes into the big book before the paper was read to the last line.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Bytes, Runes, Letters | 7.1 |
| Files, and Everything Like a File | 7.2 |
| One Slot for All: io.Reader | 7.3 |
| JSON In and Out | 7.4 |
| Trust Nothing From Outside | 7.5 |

### Lab 7.1 — Bytes, Runes, Letters

```go
name := "மீன்"
fmt.Println(len(name), "bytes,", len([]rune(name)), "runes")
for i, r := range name { // range goes by runes, i is the byte where it starts
	fmt.Print(i, ":", string(r), " ")
}
fmt.Println()
fmt.Println(string([]rune("Doré")[:3]), []byte("Hi"))
```

A **rune** is a number for one sign in Unicode. What a reader calls one letter can be several runes: `மீ` is `ம` plus a vowel sign. For cutting names, runes are good enough. Bytes never are.

Texts can't be changed. `+` in a loop copies everything again each time. For many pieces take a builder:

```go
var b strings.Builder
for i := range 5 {
	fmt.Fprintf(&b, "%d,", i*i)
}
fmt.Println(b.String(), strings.TrimSuffix(b.String(), ","))
```

**→ Challenge: Shorten a Text Without Breaking It**

### Lab 7.2 — Files, and Everything Like a File

```go
err := os.WriteFile("boats.txt", []byte("Alai\nKadal\n"), 0o644)
if err != nil {
	fmt.Println(err)
	return
}

data, err := os.ReadFile("boats.txt") // the whole file at once
fmt.Printf("%q %v\n", data, err)

_, err = os.ReadFile("nothing.txt")
fmt.Println(errors.Is(err, os.ErrNotExist))

file, err := os.OpenFile("boats.txt", os.O_APPEND|os.O_WRONLY, 0)
if err != nil {
	fmt.Println(err)
	return
}
defer file.Close()
fmt.Fprintln(file, "Meen")
```

(On this page the files live only until the program ends.)

> [!tip]
> Never write an important file directly. If the power fails in the middle, both the old and the new one are gone. Write `boats.txt.new` and then `os.Rename` it over the old one.

**→ Challenge: Save Without Losing the Old File**

### Lab 7.3 — One Slot for All: io.Reader

A function that wants a **file name** can only read files. A function that wants an `io.Reader` reads everything:

```go
func countLines(r io.Reader) (int, error) {
	n := 0
	lines := bufio.NewScanner(r)
	for lines.Scan() {
		n++
	}
	return n, lines.Err()
}

func main() {
	fmt.Println(countLines(strings.NewReader("one\ntwo\nthree"))) // a text, perfect for tests
	os.WriteFile("a.txt", []byte("x\ny\n"), 0o644)
	file, _ := os.Open("a.txt")
	defer file.Close()
	fmt.Println(countLines(file)) // a file
	// also: r.Body of a request, a ZIP, an encrypted stream ...
}
```

The scanner keeps only one line in memory, so the file may be bigger than your RAM. After the loop always ask `lines.Err()`: the loop ends in the same way for "finished" and for "the cable was pulled out".

> [!mistake]
> **A line longer than 64 KB** ends the scanner with `token too long`. For such files call `lines.Buffer(nil, 1<<20)` before the loop.

**→ Challenge: Read a File of Any Size**

### Lab 7.4 — JSON In and Out

```go
type Boat struct {
	Name  string   `json:"name"`
	Kilos int      `json:"kilos"`
	Crew  []string `json:"crew,omitempty"` // empty: leave it out
	pin   string   // small letter: never in the JSON
}

func main() {
	data, err := json.Marshal(Boat{Name: "Alai", Kilos: 120, pin: "1234"})
	fmt.Println(string(data), err)

	var b Boat
	err = json.Unmarshal([]byte(`{"name": "Kadal", "crew": ["Mani"], "colour": "red"}`), &b)
	fmt.Printf("%+v %v\n", b, err)

	err = json.Unmarshal([]byte(`{"kilos": "many"}`), &b)
	fmt.Println(err)
}
```

What you should know by heart:

| Case | What happens |
|---|---|
| a field with a small first letter | is ignored, without a message |
| a field is missing in the JSON | it keeps its zero value |
| an unknown field | is ignored, if you don't forbid it |
| a `nil` slice | becomes `null`. `[]string{}` becomes `[]` |

**→ Challenge: What the App Gets**

### Lab 7.5 — Trust Nothing From Outside

Is `"kilos": 0` really a 0, or was it forgotten? Is there something behind the object? A decoder is stricter than `Unmarshal`:

```go
type Boat struct {
	Name string `json:"name"`
}

func main() {
	for _, text := range []string{`{"name": "Alai"}`, `{"nmae": "Alai"}`, `{"name": "Alai"} and more`, ``} {
		d := json.NewDecoder(strings.NewReader(text))
		d.DisallowUnknownFields()
		var b Boat
		err := d.Decode(&b)
		if err == nil {
			_, rest := d.Token() // must be the end
			if rest != io.EOF {
				err = errors.New("something stands behind it")
			}
		}
		fmt.Println(b, err)
	}
}
```

First the form (can I read it?), then the content (is it allowed?), and only then the work. To tell 0 from "missing", make the field a pointer: `*int` is `nil` when nothing was sent.

**→ Challenge: An Order From Outside**

## Chapter 8 — Goroutines and Channels

> [!story]
> One helper unloads boat after boat, and the last fisher waits until noon. So Nila calls ten helpers. Now it is fast, and new trouble begins: two helpers write into the same line of the book, and both numbers are wrong. Nila puts a basket on the table. Whoever has a result puts a slip into the basket, and only one person takes the slips out and writes. Nobody shouts across the pier any more.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Start a Helper With go | 8.1 |
| Channels: The Basket on the Table | 8.2 |
| Not Too Many at Once | 8.3 |
| select, Timeouts and context | 8.4 |
| Data Races and Locks | 8.5 |

### Lab 8.1 — Start a Helper With go

`go f()` starts `f` and doesn't wait. A goroutine is very light, a program can have a hundred thousand of them. But when `main` ends, all of them are gone, finished or not:

```go
func hello(name string) { fmt.Println("hello", name) }

func main() {
	go hello("Mani")
	fmt.Println("main is done") // Mani most likely never gets a word in
}
```

A `sync.WaitGroup` counts the helpers. `wg.Go` starts one, `wg.Wait` waits for all:

```go
// changes every time
start := time.Now()
boats := []string{"Alai", "Kadal", "Meen"}
kilos := make([]int, len(boats))
var wg sync.WaitGroup
for i, boat := range boats {
	wg.Go(func() {
		time.Sleep(100 * time.Millisecond) // a slow question over the network
		kilos[i] = len(boat) * 10          // everybody has a place of their own
	})
}
wg.Wait()
fmt.Println(kilos, time.Since(start).Round(10*time.Millisecond))
```

Three questions of 100 ms take 100 ms and not 300. (Older code writes `wg.Add(1)`, `go func() { defer wg.Done() ... }()`. That is the same.)

> [!tip]
> Two rules save you many nights: know how each goroutine **ends**, and never let two of them touch the same variable without protection.

**→ Challenge: Why Does Nothing Happen?**

**→ Challenge: Ask All Boats at Once**

### Lab 8.2 — Channels: The Basket on the Table

```go
basket := make(chan int)
go func() {
	for i := range 3 {
		basket <- i * 10 // put in. Waits until somebody takes it
	}
	close(basket) // no more slips
}()
for n := range basket { // take out until it is closed
	fmt.Println(n)
}
n, ok := <-basket // closed and empty: zero value and false
fmt.Println(n, ok)
```

| Channel | Behaviour |
|---|---|
| `make(chan int)` | giver and taker meet at the same moment |
| `make(chan int, 5)` | up to 5 values may lie there. The giver waits only when it is full |
| closed | reading gives what is left, then zero values. Writing **panics** |

Only the side that sends closes the channel, and only once. If everybody waits for everybody, Go notices it:

```go
// fails on purpose
done := make(chan bool)
fmt.Println("waiting ...")
<-done // nobody will ever send
```

**→ Challenge: Put In, Take Out, Close**

### Lab 8.3 — Not Too Many at Once

A thousand goroutines, each with a connection to the database? The database says goodbye. The **worker pool** solves it: a fixed number of helpers and one line of jobs.

```go
jobs := make(chan int)
var wg sync.WaitGroup
var mu sync.Mutex
sum := 0
for worker := range 3 {
	wg.Go(func() {
		for job := range jobs { // ends with close(jobs)
			time.Sleep(time.Millisecond)
			mu.Lock()
			sum += job
			mu.Unlock()
		}
		_ = worker
	})
}
for i := 1; i <= 10; i++ {
	jobs <- i
}
close(jobs)
wg.Wait()
fmt.Println(sum)
```

If you only need a limit and no pool, a channel as a box of tickets is enough: `tickets <- struct{}{}` before the work, `<-tickets` afterwards.

**→ Challenge: Only Three at the Crane**

### Lab 8.4 — select, Timeouts and context

`select` waits for several channels and takes the first one that is ready:

```go
answer := make(chan string)
go func() {
	time.Sleep(50 * time.Millisecond)
	answer <- "fresh prices"
}()
select {
case a := <-answer:
	fmt.Println(a)
case <-time.After(10 * time.Millisecond):
	fmt.Println("too slow")
}
```

And the goroutine? It wants to put its answer into the channel, and nobody will ever take it. It hangs until the program ends: a **goroutine leak**. Two ways out: a buffer (`make(chan string, 1)`), so that it can put its answer down and go. Or somebody tells it to stop. That is what a `context` is for:

```go
func ask(ctx context.Context, name string, takes time.Duration) (string, error) {
	select {
	case <-time.After(takes):
		return name + " answers", nil
	case <-ctx.Done(): // the caller has given up
		return "", ctx.Err()
	}
}

func main() {
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Millisecond)
	defer cancel() // always, right below
	fmt.Println(ask(ctx, "Alai", 5*time.Millisecond))
	fmt.Println(ask(ctx, "Kadal", time.Second))
	fmt.Println(errors.Is(ctx.Err(), context.DeadlineExceeded))
}
```

The context is always the **first** parameter, and you pass it on to everything that can wait: database, network, other goroutines. If the visitor closes the browser, the whole chain stops.

**→ Challenge: The First Answer Wins**

### Lab 8.5 — Data Races and Locks

`count++` looks like one step. It is three: read, add, write. If somebody comes in between, one addition is lost:

```go
// changes every time
count := 0
var wg sync.WaitGroup
for range 100 {
	wg.Go(func() {
		old := count
		runtime.Gosched() // here another one gets a turn. On a real computer it happens anywhere
		count = old + 1
	})
}
wg.Wait()
fmt.Println(count, "instead of 100")
```

A `sync.Mutex` is a door with one key. Between `Lock` and `Unlock` there is only one goroutine:

```go
type Counter struct {
	mu sync.Mutex // guards n
	n  int
}

func (c *Counter) Add() {
	c.mu.Lock()
	defer c.mu.Unlock()
	c.n++
}

func main() {
	var c Counter
	var wg sync.WaitGroup
	for range 100 {
		wg.Go(c.Add)
	}
	wg.Wait()
	fmt.Println(c.n)
}
```

| Tool | For |
|---|---|
| `sync.Mutex` | protect data that several goroutines read and write |
| channel | hand over data or work, send a signal |
| `sync/atomic` | a single number: `var n atomic.Int64`, `n.Add(1)` |
| `sync.Once` | something that must happen exactly once |

> [!mistake]
> **Locking twice.** Go's mutex doesn't know who holds it. If a method with a lock calls another method with the same lock, it waits for itself, forever. Put the work into a small method that expects the lock to be held.

On your computer `go test -race ./...` and `go run -race .` find races for you: they print both places in the code. This page can't do that, because WebAssembly has only one thread. So run your own programs with `-race`, always.

**→ Challenge: Fix It: Lost Kilos**

## Chapter 9 — Finding Bugs in Go

> [!story]
> The scale shows 12 kilos too little. One helper changes the spring, another one turns the screw, a third one buys a new scale. Nila puts a weight of exactly 5 kilos on it and reads: 5. Then the empty crate: minus 12. So it was the crate, somebody had typed its weight twice. Whoever measures needs five minutes. Whoever guesses needs a new scale.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read the Crash From the Top | 9.1 |
| Five Steps Without Guessing | 9.2 |
| Print So That You See Something | 9.3 |
| The Bugs That Everybody Makes | 9.4 |
| When It Hangs | 9.5 |
| The Debugger | 9.6 |

### Lab 9.1 — Read the Crash From the Top

```go
// fails on purpose
func price(list []int, i int) int { return list[i] }

func total(list []int) int {
	sum := 0
	for i := 0; i <= len(list); i++ {
		sum += price(list, i)
	}
	return sum
}

func main() {
	fmt.Println(total([]int{5, 7, 9}))
}
```

| Part of the message | Says |
|---|---|
| `index out of range [3] with length 3` | **what**: place 3 in a list with the places 0, 1, 2 |
| the first `main.go:` line | **where** it crashed |
| the lines below | **who called** it, step by step |

The crash is in `price`, but `price` is innocent. The wrong 3 comes from one line further down: `i <= len(list)`. Go down the list until you find the place where the wrong value was **made**.

| Message | Almost always |
|---|---|
| `nil pointer dereference` | a function returned `nil`, and nobody checked |
| `assignment to entry in nil map` | `make` was forgotten |
| `index out of range` | `<=` instead of `<`, or an empty list |
| `all goroutines are asleep - deadlock!` | everybody waits: a channel without a partner, or a lock that is still closed |
| `send on closed channel` | two sides think that they may close it |
| `concurrent map writes` | a map without a lock |

**→ Challenge: Read the Crash**

### Lab 9.2 — Five Steps Without Guessing

1. **Make it happen again.** The same input, the same bug, every time. Without that you can't know if you repaired it.
2. **Make it small.** Throw away half of the input. Is the bug still there? Go on until nothing can be removed.
3. **Say what you expect.** "After this line `sum` is 12." Write it down, before you look.
4. **Look in the middle.** Print or stop halfway. Right so far? Then the bug is behind it. This is binary search in your code.
5. **Write a test, then repair.** First red, then green. And ask: where else did I make the same mistake?

Change **one** thing at a time. If it didn't help, take it back. And never say "strange, now it works". Then it isn't repaired, it is hiding.

**→ Challenge: Which Version Broke It?**

### Lab 9.3 — Print So That You See Something

```go
type Boat struct {
	Name string
	Crew []string
}

func main() {
	name := "Alai "
	b := &Boat{name, nil}
	fmt.Println("name:", name)              // where is the bug? You can't see it
	fmt.Printf("name=%q len=%d\n", name, len(name)) // now you can
	fmt.Printf("%+v crew==nil: %t\n", *b, b.Crew == nil)
	fmt.Printf("%#v\n", b.Crew)
}
```

`%q` shows spaces and line breaks. `%+v` shows the names of the fields. `%T` shows the type. In a server take `log/slog`: it writes the time and values that a machine can search:

```go
// changes every time
logger := slog.New(slog.NewTextHandler(os.Stdout, nil))
logger.Info("order saved", "id", 7, "kilos", 12)
logger.Error("order failed", "id", 8, "err", errors.New("no ice"))
```

Never log passwords, tokens or card numbers. A log lives longer than you think.

**→ Challenge: Show What Nobody Sees**

### Lab 9.4 — The Bugs That Everybody Makes

Before you open the box, guess what each one prints. Then run it.

```go
type Item struct{ Paise int }

func main() {
	items := []Item{{100}, {200}}
	for _, it := range items {
		it.Paise = 0 // a copy
	}
	fmt.Println("1:", items)

	fmt.Println("2:", 1/3*300, 1*300/3) // cuts too early

	names := make([]string, 2) // two empty ones already
	names = append(names, "Mani")
	fmt.Printf("3: %q\n", names)

	a := []int{1, 2, 3, 4}
	b := append(a[:1], 9) // overwrites the 2
	fmt.Println("4:", a, b)

	var best int // starts with 0, a value that never existed
	for _, t := range []int{-7, -3} {
		best = max(best, t)
	}
	fmt.Println("5:", best)
}
```

| Number | Repair |
|---|---|
| 1 | `items[i].Paise = 0` |
| 2 | multiply first, then divide |
| 3 | `make([]string, 0, 2)` |
| 4 | `slices.Clone(a[:1])` |
| 5 | start with the first value of the list |

**→ Challenge: Fix It: The Discount That Does Nothing**

### Lab 9.5 — When It Hangs

A program that hangs says nothing. Make it talk: on your computer press `Ctrl` + `\` (on Windows `Ctrl` + `Break`). Go then prints **every** goroutine with the line where it waits and since when:

```text
goroutine 1 [sync.Mutex.Lock, 4 minutes]:
main.(*Stock).Take(...)
	main.go:17
goroutine 18 [chan send, 4 minutes]:
main.Search.func1()
	main.go:11
```

Read the words in the brackets: `chan send` = nobody takes my value. `chan receive` = nobody sends. `sync.Mutex.Lock` = somebody didn't open the lock. Then ask: **who** should have done it, and on which way out was it forgotten?

Do you suspect a leak? Count them:

```go
before := runtime.NumGoroutine()
answers := make(chan int)
for i := range 3 {
	go func() { answers <- i }() // only one of them finds a taker
}
<-answers
runtime.Gosched() // give the others a turn, so that they could finish
fmt.Println("left behind:", runtime.NumGoroutine()-before)
```

**→ Challenge: The Lock Nobody Opens**

**→ Challenge: Fix It: The Program That Gets Slower**

### Lab 9.6 — The Debugger

A debugger stops the program at a line and lets you look around. In VS Code: click next to a line number (a red dot appears), press `F5`. In the terminal the tool is called Delve:

```bash
go install github.com/go-delve/delve/cmd/dlv@latest
dlv debug .          # or: dlv test ./fee
(dlv) break main.go:17
(dlv) continue
(dlv) print sum      # what is in there?
(dlv) next           # one line further
(dlv) step           # into the function
(dlv) stack          # who called me?
```

Print or debugger? For "what is the value here?" take the debugger. For "what happens in the 400th round, when three goroutines meet?" print something.

The next task has five bugs at once. Take your time. Don't ask a machine: the search is what you are practising here, not the result.

**→ Challenge: Fix It: The Harbour Ledger**

## Chapter 10 — Web Servers

> [!story]
> People used to come to the office and stand in line. Now Nila has a window to the street with a small sign: "Boats: ask here. Orders: put the form in here." Behind the window everybody follows the same steps. Take the form, read it, check it, do it, answer. And a guard at the door writes down who came and what they were told.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| A Server in Ten Lines | 10.1 |
| Paths, Values, Status | 10.2 |
| JSON In, JSON Out | 10.3 |
| Middleware: The Guard at the Door | 10.4 |
| Test Without a Network | 10.5 |

### Lab 10.1 — A Server in Ten Lines

```go
func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) {
		fmt.Fprintln(w, "Harbour office. You asked for", r.URL.Path)
	})
	http.ListenAndServe(":8080", mux)
}

// try: GET /
// try: GET /boats?sort=name
// try: POST /
```

This is a real server. The lines with `// try:` are the requests that this page sends to it. On your computer you open `http://localhost:8080` in the browser or call `curl localhost:8080`.

A **handler** gets two things: `w`, where the answer goes, and `r`, the request. The **mux** looks at method and path and picks the handler. Every request runs in its own goroutine, so ten thousand visitors at once are normal, and shared data needs a lock.

**→ Challenge: A Server That Greets**

### Lab 10.2 — Paths, Values, Status

```go
func main() {
	boats := map[string]int{"Alai": 120}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /boats/{name}", func(w http.ResponseWriter, r *http.Request) {
		name := r.PathValue("name")
		kilos, ok := boats[name]
		if !ok {
			http.Error(w, "no such boat", http.StatusNotFound)
			return // without it, the handler goes on!
		}
		unit := r.URL.Query().Get("unit") // "" when it is missing
		if unit == "g" {
			kilos *= 1000
		}
		fmt.Fprintln(w, name, kilos, unit)
	})
	http.ListenAndServe(":8080", mux)
}

// try: GET /boats/Alai
// try: GET /boats/Alai?unit=g
// try: GET /boats/Nila
// try: DELETE /boats/Alai
```

| Pattern | Fits |
|---|---|
| `GET /boats` | exactly this path |
| `GET /boats/{name}` | one part, any text |
| `GET /files/{path...}` | everything that follows |
| `GET /{$}` | only the start page |
| `/boats` | every method |

If two patterns fit, the more exact one wins. The order in the code doesn't matter.

**→ Challenge: The First Routes**

### Lab 10.3 — JSON In, JSON Out

The order is fixed: **headers, status, body**. As soon as the first byte of the body is out, the rest can't be changed any more.

```go
type Boat struct {
	Name  string `json:"name"`
	Kilos int    `json:"kilos"`
}

func send(w http.ResponseWriter, status int, value any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(value)
}

func create(w http.ResponseWriter, r *http.Request) {
	var b Boat
	r.Body = http.MaxBytesReader(w, r.Body, 1<<20) // not more than 1 MB
	if err := json.NewDecoder(r.Body).Decode(&b); err != nil {
		send(w, http.StatusBadRequest, map[string]string{"error": "invalid JSON"})
		return
	}
	if b.Name == "" {
		send(w, http.StatusUnprocessableEntity, map[string]string{"error": "name is missing"})
		return
	}
	send(w, http.StatusCreated, b)
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("POST /boats", create)
	http.ListenAndServe(":8080", mux)
}

// try: POST /boats {"name": "Alai", "kilos": 12}
// try: POST /boats {"kilos": 12}
// try: POST /boats {"name":
```

| Status | When |
|---|---|
| 200, 201, 204 | fine, created, fine without a body |
| 400 | I can't read it |
| 401, 403 | who are you? / you may not do this |
| 404 | doesn't exist |
| 409 | doesn't fit to the current state |
| 422 | I can read it, but the content is wrong |
| 500 | my fault, not yours |

**→ Challenge: First the Head, Then the Body**

**→ Challenge: An API for the Crates**

### Lab 10.4 — Middleware: The Guard at the Door

A middleware takes a handler and gives back a handler with something around it:

```go
func onlyWithKey(key string, next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		if r.Header.Get("X-Key") != key {
			http.Error(w, "no", http.StatusUnauthorized)
			return
		}
		next.ServeHTTP(w, r)
		fmt.Println("served", r.URL.Path) // after the handler
	})
}

func main() {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /", func(w http.ResponseWriter, r *http.Request) { fmt.Fprintln(w, "secret list") })
	http.ListenAndServe(":8080", onlyWithKey("tuna", mux))
}

// try: GET /list
// try: GET /list with X-Key: tuna
```

To change how the answer is written, wrap the `ResponseWriter`: a struct that **embeds** the original one gets all its methods for free, and you overwrite only the ones you want.

```go
type counting struct {
	http.ResponseWriter // embedded: all its methods are there
	bytes int
}

func (c *counting) Write(data []byte) (int, error) {
	c.bytes += len(data)
	return c.ResponseWriter.Write(data)
}

func main() {
	c := &counting{ResponseWriter: httptest.NewRecorder()}
	fmt.Fprint(c, "hello")
	fmt.Println(c.bytes)
}
```

`recover()` catches a panic, but only inside of a deferred function:

```go
func safely(work func()) (problem any) {
	defer func() { problem = recover() }()
	work()
	return nil
}

func main() {
	fmt.Println(safely(func() { panic("boat is nil") }))
	fmt.Println("still alive")
}
```

**→ Challenge: A Coat Around Every Request**

### Lab 10.5 — Test Without a Network

`httptest` gives you a request and a notebook for the answer. No port, no waiting:

```go
func hello(w http.ResponseWriter, r *http.Request) {
	fmt.Fprintf(w, "hello %s", r.PathValue("name"))
}

func TestHello(t *testing.T) {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /hello/{name}", hello)

	w := httptest.NewRecorder()
	mux.ServeHTTP(w, httptest.NewRequest("GET", "/hello/Mani", nil))

	if w.Code != 200 || w.Body.String() != "hello Mani" {
		t.Errorf("got %d %q", w.Code, w.Body)
	}
}
```

Test through the mux, not the handler alone. Then a typing mistake in the pattern is found, too.

**→ Challenge: Test a Handler**

## Chapter 11 — Database, Login, Shutdown

> [!story]
> At night the harbour office is closed, but its big book lies in a safe. Three things matter now. Whatever was written down is still there tomorrow. Only those who may open the safe can open it, and the safe keeps no list of the keys. And in the evening Nila doesn't switch off the light while somebody is still filling in a form.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| database/sql: Ask and Close | 11.1 |
| All or Nothing | 11.2 |
| Passwords and Sessions | 11.3 |
| Slow Down, Please | 11.4 |
| Start, Settings, Shutdown | 11.5 |

### Lab 11.1 — database/sql: Ask and Close

The standard library has the interface, a **driver** connects it to your database: `modernc.org/sqlite` for SQLite, `github.com/jackc/pgx/v5/stdlib` for PostgreSQL. This page has no driver, so run these examples on your PC.

```go local
db, err := sql.Open("sqlite", "harbour.db") // one db for the whole program
if err != nil {
	return err
}
defer db.Close()

// One row
var kilos int
err = db.QueryRowContext(ctx, "SELECT kilos FROM boats WHERE name = ?", name).Scan(&kilos)
if errors.Is(err, sql.ErrNoRows) {
	return ErrNotFound
}

// Many rows
rows, err := db.QueryContext(ctx, "SELECT name, kilos FROM boats ORDER BY name")
if err != nil {
	return err
}
defer rows.Close() // right here, always
for rows.Next() {
	var b Boat
	if err := rows.Scan(&b.Name, &b.Kilos); err != nil {
		return err
	}
	boats = append(boats, b)
}
return rows.Err() // did the loop end, or did it break?
```

| Rule | Why |
|---|---|
| values only with `?` (PostgreSQL: `$1`) | never build SQL with `+` or `Sprintf`. That is how SQL injection happens |
| `defer rows.Close()` | otherwise the connection stays open, and after a while there is none left |
| `rows.Err()` after the loop | half a list looks like a whole one |
| the `Context` functions with `r.Context()` | the visitor is gone? Then the query stops, too |
| `db.SetMaxOpenConns(20)` | a limit that your database can carry |

**→ Challenge: The Connection That Never Comes Back**

### Lab 11.2 — All or Nothing

Take kilos from one boat, give them to another one. If the program dies in between, both or none must be saved. That is a transaction:

```go local
func move(ctx context.Context, db *sql.DB, from, to string, kilos int) error {
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback() // does nothing after a Commit

	// The condition stands in the UPDATE itself. First looking and then changing would leave a gap.
	res, err := tx.ExecContext(ctx, "UPDATE boats SET kilos = kilos - ? WHERE name = ? AND kilos >= ?", kilos, from, kilos)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotEnough
	}
	if _, err := tx.ExecContext(ctx, "UPDATE boats SET kilos = kilos + ? WHERE name = ?", kilos, to); err != nil {
		return err
	}
	return tx.Commit()
}
```

Indexes, joins and table design are the same for every language. You find them in the SQL track, with a real database on the page.

**→ Challenge: All or Nothing by Hand**

### Lab 11.3 — Passwords and Sessions

A password is never saved. You save a **salt** (random, different for each user) and a **slow hash**:

```go
salt := []byte("different for everybody")
// 1000 rounds only for this page. In a real program: 600,000
key, err := pbkdf2.Key(sha256.New, "tuna is my friend", salt, 1000, 32)
fmt.Println(hex.EncodeToString(key)[:20], err)

again, _ := pbkdf2.Key(sha256.New, "Tuna is my friend", salt, 1000, 32)
fmt.Println(subtle.ConstantTimeCompare(key, again) == 1)
```

After the login the browser gets a random **token** in a cookie. The server remembers who it belongs to:

```go
sessions := map[string]string{}
b := make([]byte, 16)
rand.Read(b) // crypto/rand, not math/rand!
token := hex.EncodeToString(b)
sessions[token] = "Mani"
fmt.Println(len(token), sessions[token], sessions["guessed"] == "")

cookie := http.Cookie{Name: "session", Value: "...", Path: "/", MaxAge: 86400,
	HttpOnly: true,                 // JavaScript can't read it
	Secure:   true,                 // only over HTTPS
	SameSite: http.SameSiteLaxMode, // not sent with forms of other sites
}
fmt.Println(cookie.String())
```

> [!mistake]
> **"This name doesn't exist" and "wrong password" as two messages.** Then an attacker can collect the names of your users. One message for both, and the same amount of work for both.

**→ Challenge: Login With Sessions**

### Lab 11.4 — Slow Down, Please

A script tries passwords all night. A limit per visitor stops it: 5 tries a minute, then **429 Too Many Requests**. It is the moving window of chapter 5, with times:

```go
calls := []time.Time{}
now := time.Date(2026, 12, 24, 6, 0, 0, 0, time.UTC)
for _, wait := range []int{0, 10, 10, 45} {
	now = now.Add(time.Duration(wait) * time.Second)
	for len(calls) > 0 && now.Sub(calls[0]) >= time.Minute {
		calls = calls[1:] // too old, doesn't count any more
	}
	ok := len(calls) < 2
	if ok {
		calls = append(calls, now)
	}
	fmt.Println(now.Format("15:04:05"), ok)
}
```

A map with one entry for each visitor grows forever if nobody cleans it. Every cache and every limiter needs an answer to the question: "when does an entry leave?"

**→ Challenge: Not So Fast**

### Lab 11.5 — Start, Settings, Shutdown

```go local
func main() {
	if err := run(); err != nil {
		slog.Error("stopped", "err", err)
		os.Exit(1)
	}
}

func run() error {
	port := cmp.Or(os.Getenv("PORT"), "8080") // settings come from the environment
	secret := os.Getenv("SESSION_SECRET")
	if secret == "" {
		return errors.New("SESSION_SECRET is missing") // stop now, not at the first login
	}

	server := &http.Server{
		Addr:              ":" + port,
		Handler:           routes(),
		ReadHeaderTimeout: 5 * time.Second, // slow clients can't block you
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()
	failed := make(chan error, 1)
	go func() { failed <- server.ListenAndServe() }()

	select {
	case err := <-failed: // for example: the port is taken
		return err
	case <-ctx.Done(): // Ctrl+C, or a new version is coming
	}
	closing, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	return server.Shutdown(closing) // the running requests may finish
}
```

One file is your whole server. In a container nothing else is needed:

```text
FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 go build -o /server .

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /server /server
ENTRYPOINT ["/server"]
```

**→ Challenge: Closing Time**

## Chapter 12 — Build It Alone

> [!story]
> One evening Nila hands the keys to Mani. "Tomorrow you open the harbour." Mani asks for a list with all steps. Nila smiles: "There is no list. You know the scale, the board, the basket and the book. Look at what comes, and decide." The next morning there is a small mistake, and then another one, and Mani finds both. That evening the keys stay with Mani.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| From an Empty File to a Program | 12.1 |
| Three Projects Without Help | 12.2 |
| Read the Code of Others | 12.3 |
| Where to Go From Here | 12.4 |

### Lab 12.1 — From an Empty File to a Program

An empty file is only scary as long as you want to write the whole program. Nobody can do that. This is what experienced people do:

1. **One example by hand.** Write down one input and the exact output. If you can't, you don't know the task yet.
2. **The data.** Which structs? What does one line, one order, one boat look like?
3. **The smallest thing that runs.** A `main` that prints the right answer for one example, even if half of it is fixed in the code.
4. **One rule at a time.** Add a rule, add a case for it, run. Never more than ten lines without running.
5. **Tidy up.** Does a function have an "and" in its name? Then it is two.

Example: "sum up the kilos for each fish". Step 1 is `tuna 3, crab 1, tuna 2` and `tuna 5, crab 1`. Step 2 is a `map[string]int`. Step 3:

```go
func sums(text string) map[string]int {
	out := map[string]int{}
	for part := range strings.SplitSeq(text, ",") {
		fields := strings.Fields(part)
		n, _ := strconv.Atoi(fields[1]) // step 4 will check this
		out[fields[0]] += n
	}
	return out
}

func main() {
	fmt.Println(sums("tuna 3, crab 1, tuna 2"))
}
```

> [!ivlothaan]
> You are stuck? Say aloud what the program should do next, in one sentence. If the sentence has an "and" or an "if" in it, that is your next function.

**→ Challenge: Step 4: One Rule at a Time**

### Lab 12.2 — Three Projects Without Help

No hints and no AI. You may read this page and the official documentation at [pkg.go.dev/std](https://pkg.go.dev/std), as you would at work. Each project takes an hour or more. If one check stays red, use the five steps from chapter 9.

**→ Challenge: Project: What Does the Log Say?**

**→ Challenge: Project: The Job Queue**

**→ Challenge: Project: The Fish Order Service**

### Lab 12.3 — Read the Code of Others

You will read far more code than you write, and more and more of it comes from machines. Tests tell you that the examples work. You have to ask the rest:

| Question | Look for |
|---|---|
| Who may do this? | every query with an ID from outside also needs the user |
| What if it fails here? | an ignored `err`, a missing `return`, half-done changes |
| Does everything get closed? | `rows`, files, `resp.Body`, locks, goroutines |
| What if two come at once? | maps and counters without a lock, "look first, then change" |
| What if it is huge or empty? | no limit for the body, `list[0]` without a check |

**→ Challenge: Final Check: Review This Handler**

**→ Challenge: Final Check: An Empty File**

### Lab 12.4 — Where to Go From Here

| You want | Next step |
|---|---|
| your first real service | take the fish orders of this chapter, add SQLite (lab 11.1) and login (lab 11.3), and put it online with Docker |
| a tool for the terminal | the package `flag`, then a program that you need yourself |
| to understand the cloud | read the source of a small tool in Go. You can do that now |
| a job | the SQL track here, then DevOps and "Code Without Help" |

Write one small Go program every week without any help. That one hour is what makes the difference between knowing Go and being able to do it.

**→ Challenge: Your Own Small Tool**
