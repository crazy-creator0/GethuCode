/** Go track, chapters 5 to 8. */
import { M, S, C, T, B, O, I } from './kit.js';

export const GO_SKILLS = [
  // ---------- 5 Data Structures and Algorithms ----------
  C('c5-pair', ['maps', 'O(n)'], 'Two Crates for the Scale', 'A map turns "compare everything with everything" into one walk through the list.',
    'The scale needs exactly `target` kilos. Write `Pair(kilos []int, target int) (int, int, bool)`. It finds two **different** places `i < j` whose weights add up to `target`.\n\nIf there are more, take the pair with the smallest `j`, and then the smallest `i`. Without a pair return `0, 0, false`.\n\nOne check has 200,000 crates, so two loops inside each other are too slow.',
    `import "fmt"

func Pair(kilos []int, target int) (int, int, bool) {
	// Your code here
	return 0, 0, false
}

func main() {
	fmt.Println(Pair([]int{8, 3, 5, 7}, 10))
}
`,
    `import "fmt"

func Pair(kilos []int, target int) (int, int, bool) {
	first := map[int]int{} // weight -> the first place where it stands
	for j, k := range kilos {
		if i, ok := first[target-k]; ok {
			return i, j, true
		}
		if _, ok := first[k]; !ok {
			first[k] = j
		}
	}
	return 0, 0, false
}

func main() {
	fmt.Println(Pair([]int{8, 3, 5, 7}, 10))
}
`,
    [T('a pair', 'Pair([]int{8, 3, 5, 7}, 10)', '1, 3, true'), T('no pair', 'Pair([]int{8, 3}, 5)', '0, 0, false'), T('never the same crate twice', 'Pair([]int{5, 1}, 10)', '0, 0, false'), T('two equal weights', 'Pair([]int{5, 1, 5}, 10)', '0, 2, true'),
      T('the first of the equal ones', 'Pair([]int{4, 4, 6}, 10)', '0, 2, true'), T('zeros', 'Pair([]int{0, 7, 0}, 0)', '0, 2, true'), B('200,000 crates', 'list := make([]int, 200000)\nfor i := range list { list[i] = i * 2 }\nlist[199999] = 1\nreturn show(Pair(list, 399997))', '199998, 199999, true')],
    ['For the crate `k` you need another one with `target-k`. Have you seen it already?', 'Remember for each weight the first place where it stood.', 'Look first, remember afterwards. Otherwise a crate finds itself.'],
    'One walk, one question to the map for each crate: 200,000 steps instead of 20 billion.'),
  C('c5-window', ['sliding window'], 'The Best Hours', 'Averages, limits per minute and "longest time without a problem" all use this trick.',
    'Write `BestHours(kilos []int, hours int) (start, sum int)`. It finds the block of `hours` hours **in a row** with the biggest sum. If blocks are equal, take the first one. Numbers can be negative (fish that was given back).\n\nIf `hours` is below 1 or longer than the list, return `-1, 0`.\n\nThe last check has 100,000 hours and a window of 50,000.',
    `import "fmt"

func BestHours(kilos []int, hours int) (start, sum int) {
	// Your code here
	return -1, 0
}

func main() {
	fmt.Println(BestHours([]int{3, 1, 9, 4, 2}, 2))
}
`,
    `import "fmt"

func BestHours(kilos []int, hours int) (start, sum int) {
	if hours < 1 || hours > len(kilos) {
		return -1, 0
	}
	window := 0
	for i, k := range kilos {
		window += k
		if i >= hours {
			window -= kilos[i-hours]
		}
		if i == hours-1 || i >= hours && window > sum {
			start, sum = i-hours+1, window
		}
	}
	return start, sum
}

func main() {
	fmt.Println(BestHours([]int{3, 1, 9, 4, 2}, 2))
}
`,
    [T('in the middle', 'BestHours([]int{3, 1, 9, 4, 2}, 2)', '2, 13'), T('the first of the equal ones', 'BestHours([]int{5, 0, 5, 0}, 2)', '0, 5'), T('the whole day', 'BestHours([]int{1, 2, 3}, 3)', '0, 6'), T('everything negative', 'BestHours([]int{-5, -2, -9}, 1)', '1, -2'),
      T('too long', 'BestHours([]int{1}, 2)', '-1, 0'), T('no hours', 'BestHours([]int{1}, 0)', '-1, 0'), B('a long list', 'list := make([]int, 100000)\nfor i := range list { list[i] = i % 7 }\nlist[99999] = 1000\nreturn show(BestHours(list, 50000))', '50000, 150994')],
    ['The next block has almost the same hours. Which one is new, which one is gone?', 'Add the new hour and take away the one that falls out.', 'The biggest sum so far can be negative. Don\'t start with 0 as if it were a real sum.'],
    'The window moves one step: one plus, one minus. The length of the window doesn\'t matter any more.'),
  C('c5-search', ['binary search', 'debugging'], 'Fix It: The Search That Sometimes Hangs', 'Binary search is four lines long and still wrong in many first versions.',
    '`FirstFrom(times, t)` gets **sorted** times. It must return the index of the first time that is **not before** `t`, or `len(times)` when there is none.\n\nThis version has two bugs. One makes it hang, one gives a wrong place. Find both with a pencil: write down `low`, `high` and `middle` for `[]int{10, 20}` and `t = 20`.\n\nDon\'t replace it with `slices.BinarySearch`. The point is to understand it once.',
    `import "fmt"

func FirstFrom(times []int, t int) int {
	low, high := 0, len(times)
	for low < high {
		middle := (low + high) / 2
		if times[middle] <= t {
			low = middle
		} else {
			high = middle
		}
	}
	return low
}

func main() {
	fmt.Println(FirstFrom([]int{10, 20, 30}, 5))
}
`,
    `import "fmt"

func FirstFrom(times []int, t int) int {
	low, high := 0, len(times)
	for low < high {
		middle := (low + high) / 2
		if times[middle] < t {
			low = middle + 1 // middle is too early, so the answer is behind it
		} else {
			high = middle // middle could be the answer
		}
	}
	return low
}

func main() {
	fmt.Println(FirstFrom([]int{10, 20, 30}, 5))
}
`,
    [T('before all', 'FirstFrom([]int{10, 20, 30}, 5)', '0'), T('exactly there', 'FirstFrom([]int{10, 20, 30}, 20)', '1'), T('between two', 'FirstFrom([]int{10, 20, 30}, 21)', '2'), T('after all', 'FirstFrom([]int{10, 20, 30}, 31)', '3'),
      T('the first of the equal ones', 'FirstFrom([]int{10, 20, 20, 20, 30}, 20)', '1'), T('an empty list', 'FirstFrom(nil, 5)', '0')],
    ['When `low` and `high` are neighbours, `middle` is `low`. What does `low = middle` change then?', 'May `times[middle]` be the answer if it is equal to `t`?', 'Say what is always true: everything before `low` is too early, everything from `high` on is good.'],
    'One sentence that is true in every round finds both bugs: "everything before `low` is too early". So `low` may jump to `middle+1`, and only when `times[middle] < t`.'),
  C('c5-merge', ['intervals', 'sorting'], 'When Is the Pier Free?', 'Calendars, bookings and working hours: overlapping times are everywhere.',
    'Each booking is `[2]int{from, to}` in minutes, `to` not included. Write `Free(bookings [][2]int, open, close int) [][2]int`. It returns the gaps between `open` and `close`, in order.\n\n- The bookings are not sorted and may overlap.\n- They may begin before `open` or end after `close`.\n- There are no gaps with a length of 0.\n- The slice of the caller must keep its order.',
    `import "fmt"

func Free(bookings [][2]int, open, close int) [][2]int {
	// Your code here
	return nil
}

func main() {
	fmt.Println(Free([][2]int{{600, 660}, {540, 620}}, 480, 720))
}
`,
    `import (
	"cmp"
	"fmt"
	"slices"
)

func Free(bookings [][2]int, open, close int) [][2]int {
	sorted := slices.Clone(bookings)
	slices.SortFunc(sorted, func(a, b [2]int) int { return cmp.Compare(a[0], b[0]) })
	var gaps [][2]int
	free := open // everything before it is decided
	for _, b := range sorted {
		if end := min(b[0], close); end > free {
			gaps = append(gaps, [2]int{free, end})
		}
		free = max(free, b[1])
	}
	if free < close {
		gaps = append(gaps, [2]int{free, close})
	}
	return gaps
}

func main() {
	fmt.Println(Free([][2]int{{600, 660}, {540, 620}}, 480, 720))
}
`,
    [T('two that overlap', 'Free([][2]int{{600, 660}, {540, 620}}, 480, 720)', '[[480 540] [660 720]]'), T('no bookings', 'Free(nil, 480, 720)', '[[480 720]]'), T('one inside of the other', 'Free([][2]int{{500, 700}, {520, 540}}, 480, 720)', '[[480 500] [700 720]]'),
      T('one after the other', 'Free([][2]int{{480, 600}, {600, 720}}, 480, 720)', '[]'), T('longer than the day', 'Free([][2]int{{300, 500}, {700, 900}}, 480, 720)', '[[500 700]]'), T('only tomorrow', 'Free([][2]int{{800, 900}}, 480, 720)', '[[480 720]]'),
      B('the list of the caller stays the same', 'list := [][2]int{{600, 660}, {540, 620}}\nFree(list, 480, 720)\nreturn list', '[[600 660] [540 620]]')],
    ['Sort by the start. Then you only need to remember until when everything is decided.', 'A gap lies between "decided until" and the start of the next booking.', '`free = max(free, b[1])`: a short booking inside of a long one must not turn the clock back.'],
    'After sorting, one variable is enough: until when is the time already decided? The `max` handles bookings inside of others.'),
  C('c5-route', ['graphs', 'BFS'], 'The Shortest Way Between Islands', 'Friends of friends, clicks between pages, moves in a game: all of this is one search.',
    'Ferries go in both directions. Write `Route(ferries [][2]string, from, to string) []string`. It returns a way with the **fewest ferries**, with both ends in it.\n\n- If several ways are equally short, take the one that comes first in the alphabet when you compare stop by stop.\n- `from` equal to `to` gives a list with this one name.\n- No way: `nil`.',
    `import "fmt"

func Route(ferries [][2]string, from, to string) []string {
	// Your code here
	return nil
}

func main() {
	ferries := [][2]string{{"Port", "Alai"}, {"Alai", "Kadal"}, {"Port", "Kadal"}}
	fmt.Println(Route(ferries, "Alai", "Kadal"))
}
`,
    `import (
	"fmt"
	"slices"
)

func Route(ferries [][2]string, from, to string) []string {
	next := map[string][]string{}
	for _, f := range ferries {
		next[f[0]] = append(next[f[0]], f[1])
		next[f[1]] = append(next[f[1]], f[0])
	}
	for _, stops := range next {
		slices.Sort(stops)
	}
	before := map[string]string{from: from}
	for queue := []string{from}; len(queue) > 0; queue = queue[1:] {
		here := queue[0]
		if here == to {
			way := []string{to}
			for here != from {
				here = before[here]
				way = append(way, here)
			}
			slices.Reverse(way)
			return way
		}
		for _, stop := range next[here] {
			if _, seen := before[stop]; !seen {
				before[stop] = here
				queue = append(queue, stop)
			}
		}
	}
	return nil
}

func main() {
	ferries := [][2]string{{"Port", "Alai"}, {"Alai", "Kadal"}, {"Port", "Kadal"}}
	fmt.Println(Route(ferries, "Alai", "Kadal"))
}
`,
    [T('directly', 'Route([][2]string{{"p", "a"}, {"a", "k"}, {"p", "k"}}, "a", "k")', '["a" "k"]'), T('against the direction of the list', 'Route([][2]string{{"a", "b"}, {"b", "c"}}, "c", "a")', '["c" "b" "a"]'),
      T('a circle and a long way', 'Route([][2]string{{"a", "b"}, {"b", "c"}, {"c", "a"}, {"c", "d"}, {"d", "e"}, {"b", "x"}, {"x", "y"}, {"y", "e"}}, "a", "e")', '["a" "c" "d" "e"]'),
      T('two ways of the same length', 'Route([][2]string{{"a", "z"}, {"z", "e"}, {"a", "m"}, {"m", "e"}}, "a", "e")', '["a" "m" "e"]'), T('already there', 'Route(nil, "a", "a")', '["a"]'), T('no way', 'Route([][2]string{{"a", "b"}, {"c", "d"}}, "a", "d") == nil', 'true')],
    ['First build a map: stop, and the list of its neighbours. Both directions.', 'Go through the stops with a queue: first all that are 1 ferry away, then 2, and so on.', 'Remember for each stop where you came from. That also tells you which ones you have seen.'],
    'Breadth-first search visits near stops before far ones, so the first way that reaches the goal is a shortest one. The sorted neighbours decide between equal ones.', { difficulty: 'hard' }),
  C('c5-heap', ['container/heap', 'greedy'], 'Which Pier Is Free First?', 'Printers, tables, servers: work that waits for the next free place is a job for a heap.',
    'Boats come in the given order. Each has `Arrive` and `Work` in minutes. There are `piers` piers. Each boat takes the pier that is free first, and waits if it has to.\n\nWrite `Waiting(boats []Boat, piers int) []int`. It returns how long each boat waits.\n\nOne check has 100,000 boats and 1,000 piers, so don\'t look through all piers for every boat. `container/heap` helps.',
    `import (
	"container/heap"
	"fmt"
)

type Boat struct{ Arrive, Work int }

// Times is a heap of minutes: the smallest one is always at index 0.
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

func Waiting(boats []Boat, piers int) []int {
	free := &Times{}
	heap.Push(free, 0)
	// Your code here
	return nil
}

func main() {
	fmt.Println(Waiting([]Boat{{0, 30}, {5, 10}, {6, 10}}, 2))
}
`,
    `import (
	"container/heap"
	"fmt"
)

type Boat struct{ Arrive, Work int }

// Times is a heap of minutes: the smallest one is always at index 0.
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

func Waiting(boats []Boat, piers int) []int {
	free := make(Times, piers) // every pier is free at minute 0, and equal numbers are a heap already
	waits := make([]int, 0, len(boats))
	for _, b := range boats {
		start := max(b.Arrive, free[0])
		waits = append(waits, start-b.Arrive)
		free[0] = start + b.Work
		heap.Fix(&free, 0)
	}
	return waits
}

func main() {
	fmt.Println(Waiting([]Boat{{0, 30}, {5, 10}, {6, 10}}, 2))
}
`,
    [T('the third one waits', 'Waiting([]Boat{{0, 30}, {5, 10}, {6, 10}}, 2)', '[0 0 9]'), T('one pier', 'Waiting([]Boat{{0, 10}, {0, 10}, {0, 10}}, 1)', '[0 10 20]'), T('a break in between', 'Waiting([]Boat{{0, 10}, {50, 10}, {55, 1}}, 1)', '[0 0 5]'), T('more piers than boats', 'Waiting([]Boat{{3, 10}, {3, 10}}, 5)', '[0 0]'),
      T('no boats', 'len(Waiting(nil, 2))', '0'), B('100,000 boats', 'boats := make([]Boat, 100000)\nfor i := range boats { boats[i] = Boat{i / 10, 150} }\nw := Waiting(boats, 1000)\nreturn fmt.Sprint(w[999], w[1000], w[99999])', '"0 50 4950"')],
    ['Put for every pier into the heap when it is free again. At the start that is 0.', 'The smallest number tells you when the next pier is free. The boat starts at `max(Arrive, free)`.', 'Take the smallest one out and put the new end in. `heap.Fix(h, 0)` does both when you change index 0.'],
    'A heap always has the smallest value on top and needs about 10 steps for 1,000 piers instead of 1,000.', { difficulty: 'hard' }),
  C('c5-change', ['dynamic programming'], 'Change With the Fewest Notes', 'Greedy looks clever and is wrong here. This is the standard example for "solve the small ones first".',
    'Write `Notes(values []int, amount int) int`. It returns the smallest number of notes that give exactly `amount`, or `-1` when it is impossible. There are enough notes of every value.\n\nCareful: always taking the biggest note is **not** right. With 1, 30 and 50 the amount 60 needs two notes.',
    `import "fmt"

func Notes(values []int, amount int) int {
	// Your code here
	return -1
}

func main() {
	fmt.Println(Notes([]int{1, 30, 50}, 60))
}
`,
    `import "fmt"

func Notes(values []int, amount int) int {
	best := make([]int, amount+1) // best[a]: the fewest notes for the amount a, or -1
	for a := 1; a <= amount; a++ {
		best[a] = -1
		for _, v := range values {
			if v > a || best[a-v] < 0 {
				continue
			}
			if best[a] < 0 || best[a-v]+1 < best[a] {
				best[a] = best[a-v] + 1
			}
		}
	}
	return best[amount]
}

func main() {
	fmt.Println(Notes([]int{1, 30, 50}, 60))
}
`,
    [T('greedy would need 11', 'Notes([]int{1, 30, 50}, 60)', '2'), T('one note', 'Notes([]int{10, 50}, 50)', '1'), T('nothing to pay', 'Notes([]int{10}, 0)', '0'), T('impossible', 'Notes([]int{20, 50}, 30)', '-1'), T('possible only with small ones', 'Notes([]int{20, 50}, 60)', '3'), T('a big amount', 'Notes([]int{7, 30, 501}, 100000)', '219')],
    ['Suppose you know the answer for all smaller amounts. What is it for this one?', 'The last note was one of the values `v`. Before it there was the amount `a-v`.', 'Fill a slice from 0 up to `amount`. Some amounts are impossible, so mark them.'],
    'Every amount is built from smaller ones that are solved already. That is all that dynamic programming is.', { difficulty: 'hard' }),

  // ---------- 6 Packages, Tests and Tools ----------
  M('kc-c6-capital', ['packages', 'visibility'], 'Who May Use It?', 'In Go the first letter of a name decides who sees it. There is no `public` or `private`.',
    'The package `ice` has this code. What can `main` use?', 'package ice\n\ntype Box struct {\n\tKilos int\n\towner string\n}\n\nfunc New(owner string) Box { return Box{owner: owner} }\n\nfunc melt(b *Box) { b.Kilos-- }',
    ['ice.Box, ice.New and the field Kilos', 'Everything', 'ice.New only', 'ice.Box and ice.New, but no field of a Box'],
    ['Look at the first letters.', 'The rule is the same for types, functions, fields and methods.'],
    'A capital letter exports a name. `owner` and `melt` stay inside of the package, and the compiler makes sure of it.'),
  C('c6-tests', ['testing', 'table tests', 'borders'], 'Write Tests That Find Something', 'A test that is always green is worthless. Here somebody has built bugs in, and your tests have to notice.',
    'The function `Discount(kilos int, member bool) int` returns the discount in percent. You don\'t see its code, only the rules:\n\n- from 100 kilos on: 10\n- from 500 kilos on: 15\n- members get 5 more, but only if they get a discount at all\n- a negative weight: 0\n\nWrite tests. They must be green for the right version, and red for each of the six broken versions.',
    `import "testing"

func TestDiscount(t *testing.T) {
	cases := []struct {
		name   string
		kilos  int
		member bool
		want   int
	}{
		{"a big order", 200, false, 10},
		// Add more cases here
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Discount(c.kilos, c.member); got != c.want {
				t.Errorf("Discount(%d, %t) = %d, want %d", c.kilos, c.member, got, c.want)
			}
		})
	}
}
`,
    `import "testing"

func TestDiscount(t *testing.T) {
	cases := []struct {
		name   string
		kilos  int
		member bool
		want   int
	}{
		{"nothing", 0, false, 0},
		{"one below the first border", 99, false, 0},
		{"exactly the first border", 100, false, 10},
		{"one below the second border", 499, false, 10},
		{"exactly the second border", 500, false, 15},
		{"a member with a small order", 99, true, 0},
		{"a member, first step", 100, true, 15},
		{"a member, second step", 500, true, 20},
		{"below zero", -100, false, 0},
		{"far below zero", -600, true, 0},
	}
	for _, c := range cases {
		t.Run(c.name, func(t *testing.T) {
			if got := Discount(c.kilos, c.member); got != c.want {
				t.Errorf("Discount(%d, %t) = %d, want %d", c.kilos, c.member, got, c.want)
			}
		})
	}
}
`,
    [
      ['the right version', '\tif kilos < 100 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', false],
      ['broken: the first border is one too high', '\tif kilos <= 100 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', true],
      ['broken: the second border is one too high', '\tif kilos < 100 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos > 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', true],
      ['broken: every member gets 5', '\tp := 0\n\tif kilos >= 100 {\n\t\tp = 10\n\t}\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', true],
      ['broken: members get nothing extra from 500 on', '\tif kilos < 100 {\n\t\treturn 0\n\t}\n\tif kilos >= 500 {\n\t\treturn 15\n\t}\n\tif member {\n\t\treturn 15\n\t}\n\treturn 10', true],
      ['broken: the sign is ignored', '\tkilos = max(kilos, -kilos)\n\tif kilos < 100 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', true],
      ['broken: the first step begins at 99', '\tif kilos < 99 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p', true]
    ].map(([d, body, fails]) => I(d, 'func Discount(kilos int, member bool) int {\n' + body + '\n}\n', fails)),
    ['Bugs sit on the borders: test the last number before and the first number of each step.', 'Each rule needs a case where **only** this rule makes a difference.', 'A member with 99 kilos, a member with 500, a weight of -100: what must come out?'],
    'Two cases for each border and one for each rule find all six. That is a better plan than twenty numbers from the middle.', { demo: 'func Discount(kilos int, member bool) int {\n\tif kilos < 100 {\n\t\treturn 0\n\t}\n\tp := 10\n\tif kilos >= 500 {\n\t\tp = 15\n\t}\n\tif member {\n\t\tp += 5\n\t}\n\treturn p\n}' }),
  C('c6-clock', ['dependency injection', 'time', 'cache'], 'A Clock You Can Turn', 'Code that asks `time.Now()` can\'t be tested without waiting. Code that gets a clock can.',
    'Write a type `Cache`:\n\n- `NewCache(life time.Duration, now func() time.Time) *Cache`\n- `Get(key string, load func() (string, error)) (string, error)` returns the saved value when it is **younger** than `life`. Otherwise it calls `load`, saves the result and returns it.\n- An error of `load` is returned and **not** saved. The next `Get` tries again.\n\nThe age counts from the moment when `load` was finished, and `load` can be slow. The tests turn the clock, so use `now` and never `time.Now` in the methods.',
    `import (
	"fmt"
	"time"
)

type Cache struct {
	// Your code here
}

func NewCache(life time.Duration, now func() time.Time) *Cache {
	return &Cache{}
}

func (c *Cache) Get(key string, load func() (string, error)) (string, error) {
	return load()
}

func main() {
	cache := NewCache(time.Minute, time.Now)
	for range 3 {
		fmt.Println(cache.Get("price", func() (string, error) {
			fmt.Println("asking the harbour office ...")
			return "Rs 240", nil
		}))
	}
}
`,
    `import (
	"fmt"
	"time"
)

type entry struct {
	value string
	saved time.Time
}

type Cache struct {
	life    time.Duration
	now     func() time.Time
	entries map[string]entry
}

func NewCache(life time.Duration, now func() time.Time) *Cache {
	return &Cache{life: life, now: now, entries: map[string]entry{}}
}

func (c *Cache) Get(key string, load func() (string, error)) (string, error) {
	if e, ok := c.entries[key]; ok && c.now().Sub(e.saved) < c.life {
		return e.value, nil
	}
	value, err := load()
	if err != nil {
		return "", err
	}
	c.entries[key] = entry{value: value, saved: c.now()}
	return value, nil
}

func main() {
	cache := NewCache(time.Minute, time.Now)
	for range 3 {
		fmt.Println(cache.Get("price", func() (string, error) {
			fmt.Println("asking the harbour office ...")
			return "Rs 240", nil
		}))
	}
}
`,
    [B('asks only once', 'now := time.Unix(1000, 0)\nn := 0\nc := NewCache(time.Minute, func() time.Time { return now })\nload := func() (string, error) { n++; return fmt.Sprint("v", n), nil }\na, _ := c.Get("x", load)\nnow = now.Add(59 * time.Second)\nb, _ := c.Get("x", load)\nreturn a + b', '"v1v1"'),
      B('exactly as old as life is too old', 'now := time.Unix(1000, 0)\nn := 0\nc := NewCache(time.Minute, func() time.Time { return now })\nload := func() (string, error) { n++; return fmt.Sprint("v", n), nil }\nc.Get("x", load)\nnow = now.Add(time.Minute)\nb, _ := c.Get("x", load)\nreturn b', '"v2"'),
      B('two keys', 'c := NewCache(time.Minute, time.Now)\na, _ := c.Get("a", func() (string, error) { return "1", nil })\nb, _ := c.Get("b", func() (string, error) { return "2", nil })\nreturn a + b', '"12"'),
      B('an error is not saved', 'n := 0\nc := NewCache(time.Minute, time.Now)\nload := func() (string, error) { n++; if n == 1 { return "", errors.New("no signal") }; return "ok", nil }\n_, err := c.Get("x", load)\nv, err2 := c.Get("x", load)\nreturn fmt.Sprint(err, " ", v, " ", err2)', '"no signal ok <nil>"'),
      B('an empty value is saved, too', 'n := 0\nc := NewCache(time.Minute, time.Now)\nload := func() (string, error) { n++; return "", nil }\nc.Get("x", load)\nc.Get("x", load)\nreturn n', '1'),
      B('a slow answer is new when it arrives', 'now := time.Unix(1000, 0)\nn := 0\nc := NewCache(time.Minute, func() time.Time { return now })\nload := func() (string, error) { n++; now = now.Add(50 * time.Second); return "v", nil }\nc.Get("x", load)\nnow = now.Add(30 * time.Second)\nc.Get("x", load)\nreturn n', '1')],
    ['Keep the value together with the time when it was saved, in a small struct.', '`value, ok := m[key]` tells you if a key is there. An empty text can be a real value.', '`c.now().Sub(saved)` gives the age as a `time.Duration`.'],
    'The clock comes in from outside. In the program it is `time.Now`, in the test a variable that you turn by hand.'),

  // ---------- 7 Files, Text and JSON ----------
  C('c7-shorten', ['runes', 'strings'], 'Shorten a Text Without Breaking It', 'Names in Tamil, French or with emojis break in half when a program cuts bytes.',
    'Write `Shorten(text string, limit int) string`. `limit` counts letters (runes).\n\n- A text with at most `limit` letters stays as it is.\n- A longer one is cut and gets `…` at the end. All together it has at most `limit` letters.\n- Spaces directly before the `…` are removed.\n- `limit` below 1 gives an empty text.',
    `import "fmt"

func Shorten(text string, limit int) string {
	// Your code here
	return text
}

func main() {
	fmt.Println(Shorten("Fresh promfret from Nagapattinam", 14))
	fmt.Println(Shorten("நாகப்பட்டினம்", 5))
}
`,
    `import (
	"fmt"
	"strings"
)

func Shorten(text string, limit int) string {
	letters := []rune(text)
	if limit < 1 {
		return ""
	}
	if len(letters) <= limit {
		return text
	}
	return strings.TrimRight(string(letters[:limit-1]), " ") + "…"
}

func main() {
	fmt.Println(Shorten("Fresh promfret from Nagapattinam", 14))
	fmt.Println(Shorten("நாகப்பட்டினம்", 5))
}
`,
    [T('short enough', 'Shorten("tuna", 4)', '"tuna"'), T('one too long', 'Shorten("tunas", 4)', '"tun…"'), T('letters, not bytes', 'Shorten("éééé", 4)', '"éééé"'), T('Tamil', 'Shorten("மீன் சந்தை", 5)', '"மீன்…"'), T('a space before the end', 'Shorten("big tuna", 5)', '"big…"'), T('limit 1', 'Shorten("tuna", 1)', '"…"'), T('limit 0', 'Shorten("tuna", 0)', '""')],
    ['`text[:3]` cuts bytes. `[]rune(text)` gives a slice of letters.', 'The `…` is one letter, so only `limit-1` letters of the text are left.', '`strings.TrimRight(text, " ")` removes spaces at the end.'],
    'A Go string is a list of bytes. As soon as you count or cut what people see, work with runes.', { difficulty: 'easy' }),
  C('c7-report', ['io.Reader', 'bufio', 'errors'], 'Read a File of Any Size', 'With `io.Reader` the same function reads a file, an upload, a ZIP or a text in your test.',
    'Write `Sums(r io.Reader) (map[string]int, error)`. Every line looks like `2026-12-24;tuna;12`: the day, the fish, the kilos. It returns the kilos for each **day**.\n\n- Empty lines and lines that start with `#` are skipped.\n- The first wrong line ends it with `nil` and an error like `line 3: want 3 parts, got 2` or `line 5: bad weight "many"`. The number counts all lines, starting at 1.\n- An error while reading is returned, too: `line 2: read: ` and the original error, wrapped.\n\n`line 2` is the number of the last line that was read completely.',
    `import (
	"fmt"
	"io"
	"strings"
)

func Sums(r io.Reader) (map[string]int, error) {
	// Your code here
	return nil, nil
}

func main() {
	file := strings.NewReader("2026-12-24;tuna;12\\n2026-12-24;crab;3\\n2026-12-25;eel;7\\n")
	fmt.Println(Sums(file))
}
`,
    `import (
	"bufio"
	"fmt"
	"io"
	"strconv"
	"strings"
)

func Sums(r io.Reader) (map[string]int, error) {
	sums := map[string]int{}
	lines := bufio.NewScanner(r)
	number := 0
	for lines.Scan() {
		number++
		line := strings.TrimSpace(lines.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		parts := strings.Split(line, ";")
		if len(parts) != 3 {
			return nil, fmt.Errorf("line %d: want 3 parts, got %d", number, len(parts))
		}
		kilos, err := strconv.Atoi(parts[2])
		if err != nil {
			return nil, fmt.Errorf("line %d: bad weight %q", number, parts[2])
		}
		sums[parts[0]] += kilos
	}
	if err := lines.Err(); err != nil {
		return nil, fmt.Errorf("line %d: read: %w", number, err)
	}
	return sums, nil
}

func main() {
	file := strings.NewReader("2026-12-24;tuna;12\\n2026-12-24;crab;3\\n2026-12-25;eel;7\\n")
	fmt.Println(Sums(file))
}
`,
    [T('two days', 'Sums(strings.NewReader("mon;tuna;12\\nmon;crab;3\\ntue;eel;7\\n"))', 'map[mon:15 tue:7], nil', { more: 'var errWire = zzfmt.Errorf("cable is loose")\n\n// broken gives a text and then an error.\ntype broken struct{ text string }\n\nfunc (b *broken) Read(p []byte) (int, error) {\n\tif b.text == "" {\n\t\treturn 0, errWire\n\t}\n\tn := copy(p, b.text)\n\tb.text = b.text[n:]\n\treturn n, nil\n}\n' }),
      T('empty lines and notes', 'Sums(strings.NewReader("# day;fish;kilos\\n\\nmon;tuna;1"))', 'map[mon:1], nil'), T('Windows line ends', 'Sums(strings.NewReader("mon;tuna;1\\r\\nmon;tuna;2\\r\\n"))', 'map[mon:3], nil'),
      T('a part is missing', 'Sums(strings.NewReader("# x\\nmon;tuna;1\\nmon;tuna\\n"))', 'map[], error: line 3: want 3 parts, got 2'), T('not a number', 'Sums(strings.NewReader("mon;tuna;many"))', 'map[], error: line 1: bad weight "many"'),
      B('reading breaks off', '_, err := Sums(&broken{"mon;tuna;1\\ntue;eel;2\\n"})\nreturn fmt.Sprint(err, " ", errors.Is(err, errWire))', '"line 2: read: cable is loose true"'), T('nothing in it', 'Sums(strings.NewReader(""))', 'map[], nil')],
    ['`bufio.NewScanner(r)` reads line by line and needs memory for one line only.', 'Count every line, also the ones that you skip.', 'After the loop ask `lines.Err()`. `Scan` says `false` for "end" **and** for "broken".'],
    'Forgetting `Err()` after the loop is a typical bug: half a file looks like a whole one.'),
  C('c7-order', ['encoding/json', 'validation'], 'An Order From Outside', 'Whatever comes over the internet can be wrong, empty, too long or bad on purpose.',
    'Write `ParseOrder(data []byte) (Order, error)` for `{"boat": "Alai", "crates": 3, "note": "please hurry"}`.\n\nIt returns an empty `Order` and one of these errors:\n\n| Error text | When |\n|---|---|\n| `not valid JSON` | it can\'t be read, a type is wrong, or something stands behind the object |\n| `unknown field "x"` | a field that doesn\'t exist |\n| `boat is missing` | no name, or only spaces |\n| `crates must be 1 to 50` | also when `crates` is missing |\n\n`note` may be missing. Spaces around the name are removed. When several things are wrong, the first row of the table counts.',
    `import (
	"encoding/json"
	"fmt"
)

type Order struct {
	Boat   string \`json:"boat"\`
	Crates int    \`json:"crates"\`
	Note   string \`json:"note"\`
}

func ParseOrder(data []byte) (Order, error) {
	var order Order
	json.Unmarshal(data, &order)
	return order, nil
}

func main() {
	fmt.Println(ParseOrder([]byte(\`{"boat": "Alai", "crates": 3}\`)))
	fmt.Println(ParseOrder([]byte(\`{"boat": "Alai", "crates": 300}\`)))
}
`,
    `import (
	"bytes"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"strings"
)

type Order struct {
	Boat   string \`json:"boat"\`
	Crates int    \`json:"crates"\`
	Note   string \`json:"note"\`
}

func ParseOrder(data []byte) (Order, error) {
	var order Order
	decoder := json.NewDecoder(bytes.NewReader(data))
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&order); err != nil {
		if name, ok := strings.CutPrefix(err.Error(), "json: "); ok && strings.HasPrefix(name, "unknown field") {
			return Order{}, errors.New(name)
		}
		return Order{}, errors.New("not valid JSON")
	}
	if _, err := decoder.Token(); err != io.EOF {
		return Order{}, errors.New("not valid JSON")
	}
	order.Boat = strings.TrimSpace(order.Boat)
	if order.Boat == "" {
		return Order{}, errors.New("boat is missing")
	}
	if order.Crates < 1 || order.Crates > 50 {
		return Order{}, errors.New("crates must be 1 to 50")
	}
	return order, nil
}

func main() {
	fmt.Println(ParseOrder([]byte(\`{"boat": "Alai", "crates": 3}\`)))
	fmt.Println(ParseOrder([]byte(\`{"boat": "Alai", "crates": 300}\`)))
}
`,
    [T('a good order', 'ParseOrder([]byte(`{"boat": " Alai ", "crates": 3, "note": "hurry"}`))', '{Boat:Alai Crates:3 Note:hurry}, nil'), T('without a note', 'ParseOrder([]byte(`{"boat": "Alai", "crates": 50}`))', '{Boat:Alai Crates:50 Note:}, nil'),
      T('not JSON', 'ParseOrder([]byte(`boat=Alai`))', '{Boat: Crates:0 Note:}, error: not valid JSON'), T('nothing', 'ParseOrder(nil)', '{Boat: Crates:0 Note:}, error: not valid JSON'), T('a text instead of a number', 'ParseOrder([]byte(`{"boat": "Alai", "crates": "3"}`))', '{Boat: Crates:0 Note:}, error: not valid JSON'),
      T('something behind it', 'ParseOrder([]byte(`{"boat": "Alai", "crates": 3} {"boat": "Kadal"}`))', '{Boat: Crates:0 Note:}, error: not valid JSON'), T('an unknown field', 'ParseOrder([]byte(`{"boat": "Alai", "crates": 3, "price": 1}`))', '{Boat: Crates:0 Note:}, error: unknown field "price"'),
      T('only spaces', 'ParseOrder([]byte(`{"boat": "  ", "crates": 0}`))', '{Boat: Crates:0 Note:}, error: boat is missing'), T('no crates', 'ParseOrder([]byte(`{"boat": "Alai"}`))', '{Boat: Crates:0 Note:}, error: crates must be 1 to 50'), T('too many', 'ParseOrder([]byte(`{"boat": "Alai", "crates": 51}`))', '{Boat: Crates:0 Note:}, error: crates must be 1 to 50')],
    ['`json.Unmarshal` returns an error. Never ignore it.', 'A `json.NewDecoder(...)` has the method `DisallowUnknownFields`.', 'A decoder reads one object and stops. A second `Decode` or `Token` must give `io.EOF`, otherwise something stands behind it.'],
    'First "can I read it?", then "is it allowed?". After this function, the rest of the program can trust every order.'),

  // ---------- 8 Goroutines and Channels ----------
  M('kc-c8-deadlock', ['channels', 'deadlock'], 'Why Does Nothing Happen?', 'You will meet this message. It is good to know by heart what it means.',
    'What happens here?', 'func main() {\n\tbell := make(chan string)\n\tbell <- "ding"\n\tfmt.Println(<-bell)\n}',
    ['fatal error: all goroutines are asleep - deadlock!', 'It prints ding', 'It prints an empty line', 'It does not compile'],
    ['A channel without a buffer needs two people at the same moment: one gives, one takes.', 'Who is there to take when `main` gives?'],
    '`main` waits until somebody takes `ding`, but the only one who could take it is `main`, one line later. A second goroutine or `make(chan string, 1)` solves it.'),
  C('c8-all', ['goroutines', 'WaitGroup', 'errors'], 'Ask All Boats at Once', 'Ten questions of 200 ms each take two seconds one by one. Together they take 200 ms.',
    'Write `AskAll(boats []string, ask func(string) (int, error)) ([]int, error)`.\n\n- It calls `ask` for all boats **at the same time**.\n- The answers stand in the order of `boats`, no matter who is ready first.\n- It waits for all of them. If one or more fail, it returns `nil` and the error of the **first** failing boat in the list.',
    `import (
	"fmt"
	"time"
)

func AskAll(boats []string, ask func(string) (int, error)) ([]int, error) {
	// Your code here: this version asks one after the other
	var answers []int
	for _, boat := range boats {
		kilos, err := ask(boat)
		if err != nil {
			return nil, err
		}
		answers = append(answers, kilos)
	}
	return answers, nil
}

func main() {
	start := time.Now()
	fmt.Println(AskAll([]string{"Alai", "Kadal", "Meen"}, func(boat string) (int, error) {
		time.Sleep(100 * time.Millisecond)
		return len(boat) * 10, nil
	}))
	fmt.Println(time.Since(start).Round(100 * time.Millisecond))
}
`,
    `import (
	"fmt"
	"sync"
	"time"
)

func AskAll(boats []string, ask func(string) (int, error)) ([]int, error) {
	answers := make([]int, len(boats))
	errs := make([]error, len(boats))
	var wg sync.WaitGroup
	for i, boat := range boats {
		wg.Go(func() {
			answers[i], errs[i] = ask(boat) // every goroutine has its own place
		})
	}
	wg.Wait()
	for _, err := range errs {
		if err != nil {
			return nil, err
		}
	}
	return answers, nil
}

func main() {
	start := time.Now()
	fmt.Println(AskAll([]string{"Alai", "Kadal", "Meen"}, func(boat string) (int, error) {
		time.Sleep(100 * time.Millisecond)
		return len(boat) * 10, nil
	}))
	fmt.Println(time.Since(start).Round(100 * time.Millisecond))
}
`,
    [B('the right order', 'return show(AskAll([]string{"slow", "b"}, func(b string) (int, error) { if b == "slow" { time.Sleep(20 * time.Millisecond) }; return len(b), nil }))', '[4 1], nil'),
      B('all at the same time', 'now, most := 0, 0\nAskAll(make([]string, 20), func(string) (int, error) { now++; most = max(most, now); time.Sleep(5 * time.Millisecond); now--; return 0, nil })\nreturn most', '20'),
      B('the first error in the list', 'return show(AskAll([]string{"a", "b", "c"}, func(b string) (int, error) { if b == "a" { return 1, nil }; if b == "b" { time.Sleep(10 * time.Millisecond) }; return 0, errors.New("no answer from " + b) }))', '[], error: no answer from b'),
      B('waits for all, also after an error', 'done := 0\nAskAll([]string{"a", "b"}, func(b string) (int, error) { if b == "a" { return 0, errors.New("x") }; time.Sleep(10 * time.Millisecond); done++; return 0, nil })\nreturn done', '1'), T('nobody to ask', 'AskAll(nil, nil)', '[], nil')],
    ['`var wg sync.WaitGroup`, `wg.Go(func() { ... })`, `wg.Wait()`.', 'Make the slice with its full length first. Then each goroutine writes only to its own index.', 'Don\'t `append` from several goroutines. That is a data race.'],
    'Different indexes of a slice are different places in memory, so nobody needs a lock. `wg.Wait()` makes sure that all are written before you read them.'),
  C('c8-pool', ['worker pool', 'channels', 'limits'], 'Only Three at the Crane', 'A thousand requests at once bring the other server down. A limit is polite and necessary.',
    'Write `Work(jobs []int, workers int, do func(int) int) []int`.\n\n- It calls `do` for every job and returns the results in the order of the jobs.\n- Never more than `workers` calls run at the same time, but as many as allowed.\n- When it returns, no goroutine of it is left.\n- `workers` below 1 counts as 1.',
    `import (
	"fmt"
	"time"
)

func Work(jobs []int, workers int, do func(int) int) []int {
	// Your code here
	return nil
}

func main() {
	start := time.Now()
	fmt.Println(Work([]int{1, 2, 3, 4, 5, 6}, 3, func(n int) int {
		time.Sleep(50 * time.Millisecond)
		return n * n
	}))
	fmt.Println(time.Since(start).Round(50 * time.Millisecond))
}
`,
    `import (
	"fmt"
	"sync"
	"time"
)

func Work(jobs []int, workers int, do func(int) int) []int {
	results := make([]int, len(jobs))
	next := make(chan int)
	var wg sync.WaitGroup
	for range max(workers, 1) {
		wg.Go(func() {
			for i := range next { // ends when the channel is closed
				results[i] = do(jobs[i])
			}
		})
	}
	for i := range jobs {
		next <- i
	}
	close(next)
	wg.Wait()
	return results
}

func main() {
	start := time.Now()
	fmt.Println(Work([]int{1, 2, 3, 4, 5, 6}, 3, func(n int) int {
		time.Sleep(50 * time.Millisecond)
		return n * n
	}))
	fmt.Println(time.Since(start).Round(50 * time.Millisecond))
}
`,
    [T('in order', 'Work([]int{3, 1, 2}, 2, func(n int) int { time.Sleep(time.Duration(n) * time.Millisecond); return n * 10 })', '[30 10 20]'),
      B('never more than allowed, but all of them', 'now, most := 0, 0\nWork(make([]int, 12), 4, func(int) int { now++; most = max(most, now); time.Sleep(3 * time.Millisecond); now--; return 0 })\nreturn most', '4'),
      B('nobody is left', 'time.Sleep(5 * time.Millisecond)\nbefore := runtime.NumGoroutine()\nWork(make([]int, 5), 3, func(int) int { return 1 })\ntime.Sleep(10 * time.Millisecond)\nreturn runtime.NumGoroutine() - before', '0'), T('0 workers count as one', 'Work([]int{1, 2}, 0, func(n int) int { return n })', '[1 2]'), T('nothing to do', 'len(Work(nil, 3, nil))', '0')],
    ['Start a fixed number of goroutines. All of them read from the same channel.', '`for i := range channel` ends when somebody closes the channel.', 'Send the **index** of the job, so that the result finds its place.'],
    'The workers share one channel, and whoever is free takes the next job. `close` is the sign to go home.', { difficulty: 'hard' }),
  C('c8-first', ['context', 'select', 'goroutine leaks'], 'The First Answer Wins', 'Whoever starts a goroutine must know how it ends. Forgotten ones fill the memory for days.',
    'Write `First(ctx context.Context, sources []func(context.Context) (string, error)) (string, error)`.\n\n- It asks all sources at the same time and returns the first answer **without** an error.\n- As soon as it has one, it cancels the context of the others.\n- If all fail, it returns `errors.New("no source has answered")`. The same goes for an empty list.\n- If `ctx` ends before, it returns `ctx.Err()`.\n- No goroutine may hang after it returns, not even one whose source answers late.',
    `import (
	"context"
	"errors"
	"fmt"
	"time"
)

func First(ctx context.Context, sources []func(context.Context) (string, error)) (string, error) {
	// Your code here
	return "", errors.New("no source has answered")
}

func main() {
	slow := func(ctx context.Context) (string, error) {
		select {
		case <-time.After(300 * time.Millisecond):
			return "slow", nil
		case <-ctx.Done():
			return "", ctx.Err()
		}
	}
	fast := func(ctx context.Context) (string, error) { return "fast", nil }
	fmt.Println(First(context.Background(), []func(context.Context) (string, error){slow, fast}))
}
`,
    `import (
	"context"
	"errors"
	"fmt"
	"time"
)

func First(ctx context.Context, sources []func(context.Context) (string, error)) (string, error) {
	inner, cancel := context.WithCancel(ctx)
	defer cancel() // tells the others to stop, on every way out
	type answer struct {
		text string
		err  error
	}
	answers := make(chan answer, len(sources)) // room for all: a late one never hangs
	for _, source := range sources {
		go func() {
			text, err := source(inner)
			answers <- answer{text, err}
		}()
	}
	for range sources {
		select {
		case a := <-answers:
			if a.err == nil {
				return a.text, nil
			}
		case <-ctx.Done():
			return "", ctx.Err()
		}
	}
	return "", errors.New("no source has answered")
}

func main() {
	slow := func(ctx context.Context) (string, error) {
		select {
		case <-time.After(300 * time.Millisecond):
			return "slow", nil
		case <-ctx.Done():
			return "", ctx.Err()
		}
	}
	fast := func(ctx context.Context) (string, error) { return "fast", nil }
	fmt.Println(First(context.Background(), []func(context.Context) (string, error){slow, fast}))
}
`,
    [T('the fast one', 'First(context.Background(), []func(context.Context) (string, error){after(40, "slow", nil), after(5, "fast", nil)})', '"fast", nil', { more: '// after answers when the time is over or the context ends.\nfunc after(ms int, text string, err error) func(zzcontext.Context) (string, error) {\n\treturn func(ctx zzcontext.Context) (string, error) {\n\t\tselect {\n\t\tcase <-zztime.After(zztime.Duration(ms) * zztime.Millisecond):\n\t\t\treturn text, err\n\t\tcase <-ctx.Done():\n\t\t\tcancelled++\n\t\t\treturn "", ctx.Err()\n\t\t}\n\t}\n}\n\nvar cancelled int\n' }),
      T('a fast error doesn\'t count', 'First(context.Background(), []func(context.Context) (string, error){after(1, "", errors.New("x")), after(15, "ok", nil)})', '"ok", nil'), T('all fail', 'First(context.Background(), []func(context.Context) (string, error){after(1, "", errors.New("x")), after(2, "", errors.New("y"))})', '"", error: no source has answered'),
      T('nobody to ask', 'First(context.Background(), nil)', '"", error: no source has answered'),
      B('the others are cancelled', 'cancelled = 0\nFirst(context.Background(), []func(context.Context) (string, error){after(1, "ok", nil), after(500, "", nil), after(500, "", nil)})\ntime.Sleep(10 * time.Millisecond)\nreturn cancelled', '2'),
      B('the caller gives up', 'ctx, cancel := context.WithTimeout(context.Background(), 10*time.Millisecond)\ndefer cancel()\nreturn show(First(ctx, []func(context.Context) (string, error){func(context.Context) (string, error) { time.Sleep(60 * time.Millisecond); return "late", nil }}))', '"", error: context deadline exceeded'),
      B('no goroutine is left', 'time.Sleep(80 * time.Millisecond)\nbefore := runtime.NumGoroutine()\nlate := func(context.Context) (string, error) { time.Sleep(20 * time.Millisecond); return "late", nil }\nFirst(context.Background(), []func(context.Context) (string, error){after(1, "ok", nil), late, late})\ntime.Sleep(60 * time.Millisecond)\nreturn runtime.NumGoroutine() - before', '0')],
    ['Send all answers into one channel and take them out in a loop with `select`.', '`context.WithCancel(ctx)` gives a context and a `cancel`. `defer cancel()` runs on every way out.', 'After you have returned, nobody reads from the channel. With room for all answers nobody has to wait there.'],
    'Two habits prevent leaks: `defer cancel()` right after creating a context, and a buffer that is big enough for everybody who may still send.', { difficulty: 'hard' }),
  C('c8-counter', ['mutex', 'data race', 'debugging'], 'Fix It: Lost Kilos', 'Data races are the meanest bugs: the program is right a thousand times and then wrong on the day that counts.',
    'Many goroutines use one `Stock`. Sometimes kilos disappear, and sometimes the stock falls below zero.\n\n`pause()` stands for the moment in which another goroutine gets its turn. On a real computer this moment can be anywhere. **Leave all calls of `pause()` in**, and repair the type so that every method is safe anyway.\n\n`Move` must move everything or nothing, and nobody may see the kilos in the middle of a move, not even `Sum`.',
    `import (
	"fmt"
	"runtime"
	"sync"
)

func pause() { runtime.Gosched() }

type Stock struct {
	kilos map[string]int
}

func NewStock() *Stock {
	return &Stock{kilos: map[string]int{}}
}

func (s *Stock) Add(name string, n int) {
	old := s.kilos[name]
	pause()
	s.kilos[name] = old + n
}

func (s *Stock) Move(from, to string, n int) bool {
	if s.kilos[from] < n {
		return false
	}
	pause()
	s.Add(from, -n)
	pause()
	s.Add(to, n)
	return true
}

func (s *Stock) Sum() int {
	sum := 0
	for _, n := range s.kilos {
		sum += n
	}
	return sum
}

func main() {
	s := NewStock()
	var wg sync.WaitGroup
	for range 100 {
		wg.Go(func() { s.Add("tuna", 1) })
	}
	wg.Wait()
	fmt.Println(s.Sum(), "of 100")
}
`,
    `import (
	"fmt"
	"runtime"
	"sync"
)

func pause() { runtime.Gosched() }

type Stock struct {
	mu    sync.Mutex // guards kilos
	kilos map[string]int
}

func NewStock() *Stock {
	return &Stock{kilos: map[string]int{}}
}

func (s *Stock) Add(name string, n int) {
	s.mu.Lock()
	defer s.mu.Unlock()
	s.add(name, n)
}

// add needs a locked mu. Move uses it, because a second Lock would wait forever.
func (s *Stock) add(name string, n int) {
	old := s.kilos[name]
	pause()
	s.kilos[name] = old + n
}

func (s *Stock) Move(from, to string, n int) bool {
	s.mu.Lock()
	defer s.mu.Unlock()
	if s.kilos[from] < n {
		return false
	}
	pause()
	s.add(from, -n)
	pause()
	s.add(to, n)
	return true
}

func (s *Stock) Sum() int {
	s.mu.Lock()
	defer s.mu.Unlock()
	sum := 0
	for _, n := range s.kilos {
		sum += n
	}
	return sum
}

func main() {
	s := NewStock()
	var wg sync.WaitGroup
	for range 100 {
		wg.Go(func() { s.Add("tuna", 1) })
	}
	wg.Wait()
	fmt.Println(s.Sum(), "of 100")
}
`,
    [B('100 goroutines add', 's := NewStock()\nvar wg sync.WaitGroup\nfor range 100 { wg.Go(func() { s.Add("tuna", 1) }) }\nwg.Wait()\nreturn s.Sum()', '100'),
      B('never below zero', 's := NewStock()\ns.Add("a", 10)\nvar wg sync.WaitGroup\nmoved := 0\nfor range 30 { wg.Go(func() { if s.Move("a", "b", 1) { moved++ } }) }\nwg.Wait()\nreturn fmt.Sprint(moved, s.kilos["a"], s.kilos["b"])', '"10 0 10"'),
      B('nobody sees half a move', 's := NewStock()\ns.Add("a", 50)\nvar wg sync.WaitGroup\nwrong := 0\nfor range 50 {\n\twg.Go(func() { s.Move("a", "b", 1) })\n\twg.Go(func() { if s.Sum() != 50 { wrong++ } })\n}\nwg.Wait()\nreturn wrong', '0'),
      B('not enough', 's := NewStock()\ns.Add("a", 1)\nreturn fmt.Sprint(s.Move("a", "b", 2), s.Sum())', '"false 1"'), B('pause is still there', 's := NewStock()\nother := 0\ngo func() { other = 1 }()\ns.Add("a", 1)\nreturn other', '1')],
    ['Reading, thinking and writing back must be one step. A `sync.Mutex` makes it one.', '`Move` calls `Add`. If both lock, what happens?', 'Put the work into a small method `add` that expects a locked mutex.'],
    'The lock has to stay closed from the first look to the last write. Go\'s mutex can\'t be locked twice by the same goroutine, so the inner work gets a method without a lock.')
];
