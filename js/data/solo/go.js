/** The Solo Gym in Go, see soloTasks.js. The package line, the imports and main are added there. */
const P = String.raw;
export default {
  'c1-share': { good: P`func fairShare(amount, people int) []int {
	payments := []int{}
	for i := 0; i < people; i++ {
		pay := amount / people
		if i < amount%people {
			pay++
		}
		payments = append(payments, pay)
	}
	return payments
}` },
  'c3-receipt': { bug: P`func readLine(line string) (string, int, int) {
	parts := strings.Split(line, ":")
	count, _ := strconv.Atoi(parts[1])
	price, _ := strconv.Atoi(parts[2])
	return parts[0], count, price
}

func subtotal(lines []string) int {
	costs := map[string]int{}
	for _, line := range lines {
		name, count, price := readLine(line)
		costs[name] = count * price
	}
	total := 0
	for _, cost := range costs {
		total += cost
	}
	return total
}

func discount(total int, coupon string) int {
	if coupon == "TEN" && total >= 100 {
		return total * 10 / 100
	}
	return 0
}

func receipt(lines []string, coupon string) int {
	total := subtotal(lines)
	return total - discount(total, coupon)
}`, fix: [['costs[name] = count * price', 'costs[name] += count * price']] },
  'c6-warmest': { bug: P`func warmestDay(temps []int) int {
	best := 0
	day := 0
	for i, temp := range temps {
		if temp >= best {
			best = temp
			day = i + 1
		}
	}
	return day
}`, fix: [['best := 0\n\tday := 0', 'best := temps[0]\n\tday := 1'], ['>= best', '> best']] },
  'c6-remove': { bug: P`func inStock(stock []int) []int {
	for i := 0; i < len(stock); i++ {
		if stock[i] == 0 {
			stock = append(stock[:i], stock[i+1:]...)
		}
	}
	return stock
}`, fix: [['\tfor i := 0; i < len(stock); i++ {\n\t\tif stock[i] == 0 {\n\t\t\tstock = append(stock[:i], stock[i+1:]...)\n\t\t}\n\t}\n\treturn stock', '\tkept := []int{}\n\tfor _, count := range stock {\n\t\tif count != 0 {\n\t\t\tkept = append(kept, count)\n\t\t}\n\t}\n\treturn kept']] },
  'c6-scores': { bug: P`func ranking(scores []string) []string {
	sorted := slices.Clone(scores)
	slices.SortFunc(sorted, func(a, b string) int {
		return strings.Compare(b, a)
	})
	return sorted
}`, fix: [['return strings.Compare(b, a)', 'x, _ := strconv.Atoi(a)\n\t\ty, _ := strconv.Atoi(b)\n\t\treturn y - x']] },
  'c6-seats': { bug: P`func seatMap(rows, seats int, taken [][2]int) []string {
	empty := make([]byte, seats)
	for i := range empty {
		empty[i] = '.'
	}
	hall := [][]byte{}
	for i := 0; i < rows; i++ {
		hall = append(hall, empty)
	}
	for _, place := range taken {
		hall[place[0]][place[1]] = 'X'
	}
	lines := []string{}
	for _, row := range hall {
		lines = append(lines, string(row))
	}
	return lines
}`, fix: [['append(hall, empty)', 'append(hall, slices.Clone(empty))']] },
  'c6-paise': { bug: P`func toPaise(price string) int {
	rupees, _ := strconv.ParseFloat(price, 64)
	return int(rupees * 100)
}`, fix: [['int(rupees * 100)', 'int(math.Round(rupees * 100))']] },
  'c6-memory': { bug: P`var tags []string

func readTags(text string) []string {
	for _, part := range strings.Split(text, ",") {
		tag := strings.ToLower(strings.TrimSpace(part))
		if tag != "" && !slices.Contains(tags, tag) {
			tags = append(tags, tag)
		}
	}
	return tags
}`, fix: [['var tags []string\n\n', '', 'readTags(text string) []string {', 'readTags(text string) []string {\n\ttags := []string{}']] },
  'c7-parking': { bug: P`func minutesOf(time string) int {
	hours, _ := strconv.Atoi(time[:2])
	minutes, _ := strconv.Atoi(time[3:])
	return hours*60 + minutes
}

func stay(entry, leave string) int {
	return minutesOf(leave) - minutesOf(entry)
}

func price(minutes int, member bool) int {
	if minutes < 30 {
		return 0
	}
	amount := minutes / 60 * 20
	if member {
		amount = amount / 2
	}
	return min(amount, 120)
}

func parkingFee(entry, leave string, member bool) int {
	return price(stay(entry, leave), member)
}`, fix: [
    ['return minutesOf(leave) - minutesOf(entry)', 'return (minutesOf(leave) - minutesOf(entry) + 24*60) % (24 * 60)'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['\tif member {\n\t\tamount = amount / 2\n\t}\n\treturn min(amount, 120)', '\tamount = min(amount, 120)\n\tif member {\n\t\treturn amount / 2\n\t}\n\treturn amount']] },
  'c7-room': { bug: P`func firstFree(bookings [][2]int, length, opens, closes int) int {
	time := opens
	for _, booking := range bookings {
		if booking[0]-time > length {
			return time
		}
		time = booking[1]
	}
	return -1
}`, fix: [['time := opens', 'slices.SortFunc(bookings, func(a, b [2]int) int { return a[0] - b[0] })\n\ttime := opens'], ['> length', '>= length'], ['time = booking[1]', 'time = max(time, booking[1])'], ['\treturn -1', '\tif closes-time >= length {\n\t\treturn time\n\t}\n\treturn -1']] },
  'c7-report': { bug: P`func number(text string) int {
	n, _ := strconv.Atoi(strings.TrimSpace(text))
	return n
}

func salesReport(lines []string) []string {
	totals := map[string]int{}
	for _, line := range lines {
		if line == "" {
			continue
		}
		parts := strings.Split(line, ",")
		name := strings.TrimSpace(parts[0])
		totals[name] += number(parts[1]) * number(parts[2])
	}
	names := slices.Collect(maps.Keys(totals))
	slices.SortFunc(names, func(a, b string) int {
		if totals[a] != totals[b] {
			return totals[b] - totals[a]
		}
		return strings.Compare(b, a)
	})
	report := []string{}
	for _, name := range names {
		report = append(report, fmt.Sprintf("%s: %d", name, totals[name]))
	}
	return report
}`, fix: [['line == ""', 'strings.TrimSpace(line) == ""'], ['name := strings.TrimSpace(parts[0])', 'name := strings.ToLower(strings.TrimSpace(parts[0]))'], ['strings.Compare(b, a)', 'strings.Compare(a, b)']] },
  'c8-sort': { start: P`func goodSort(sort func([]int) []int) bool {
	return slices.Equal(sort([]int{3, 1, 2}), []int{1, 2, 3})
}`, good: P`func goodSort(sort func([]int) []int) bool {
	lists := [][]int{{3, 1, 2}, {2, 2, 1}, {10, 9, 100}, {-5, 3, -1}, {}, {7, 6, 5, 4, 3, 2, 1}}
	for _, numbers := range lists {
		before := slices.Clone(numbers)
		right := slices.Clone(numbers)
		slices.Sort(right)
		result := sort(numbers)
		if !slices.Equal(result, right) || !slices.Equal(numbers, before) {
			return false
		}
	}
	return true
}` },
  'c8-shrink': { good: P`func firstDifference(fast, slow func(int) int) int {
	for n := 0; n <= 1000; n++ {
		if fast(n) != slow(n) {
			return n
		}
	}
	return -1
}` },
  'c9-robot': { good: P`func robot(commands string) []int {
	x, y, facing := 0, 0, 0
	for _, command := range strings.Fields(commands) {
		switch command[0] {
		case 'R':
			facing = (facing + 1) % 4
		case 'L':
			facing = (facing + 3) % 4
		default:
			steps, _ := strconv.Atoi(command[1:])
			if command[0] == 'B' {
				steps = -steps
			}
			x += []int{0, 1, 0, -1}[facing] * steps
			y += []int{1, 0, -1, 0}[facing] * steps
		}
	}
	return []int{x, y}
}` },
  'c9-room': { good: P`func robotInRoom(commands string, size int) []int {
	x, y, facing, bumps := 0, 0, 0, 0
	for _, command := range strings.Fields(commands) {
		switch command[0] {
		case 'R':
			facing = (facing + 1) % 4
		case 'L':
			facing = (facing + 3) % 4
		default:
			step := 1
			if command[0] == 'B' {
				step = -1
			}
			count, _ := strconv.Atoi(command[1:])
			for i := 0; i < count; i++ {
				newX := x + []int{0, 1, 0, -1}[facing]*step
				newY := y + []int{1, 0, -1, 0}[facing]*step
				if newX >= 0 && newX < size && newY >= 0 && newY < size {
					x, y = newX, newY
				} else {
					bumps++
				}
			}
		}
	}
	return []int{x, y, bumps}
}` },
  'c9-undo': { good: P`func edit(commands []string) string {
	text := ""
	past, future := []string{}, []string{}
	for _, command := range commands {
		action, value, _ := strings.Cut(command, " ")
		switch action {
		case "undo":
			if len(past) > 0 {
				future = append(future, text)
				text = past[len(past)-1]
				past = past[:len(past)-1]
			}
		case "redo":
			if len(future) > 0 {
				past = append(past, text)
				text = future[len(future)-1]
				future = future[:len(future)-1]
			}
		case "type":
			past, future = append(past, text), nil
			text += value
		case "delete":
			past, future = append(past, text), nil
			count, _ := strconv.Atoi(value)
			text = text[:max(0, len(text)-count)]
		}
	}
	return text
}` },
  'c9-order': { good: P`func workOrder(jobs []string) []string {
	needs := map[string][]string{}
	for _, job := range jobs {
		name, rest, _ := strings.Cut(job, ":")
		needs[name] = []string{}
		for _, need := range strings.Split(rest, ",") {
			if need = strings.TrimSpace(need); need != "" {
				needs[name] = append(needs[name], need)
			}
		}
	}
	names := slices.Sorted(maps.Keys(needs))
	done := []string{}
	canStart := func(name string) bool {
		for _, need := range needs[name] {
			if !slices.Contains(done, need) {
				return false
			}
		}
		return !slices.Contains(done, name)
	}
	for len(done) < len(names) {
		i := slices.IndexFunc(names, canStart)
		if i < 0 {
			return []string{}
		}
		done = append(done, names[i])
	}
	return done
}` },
  'c9-calc': { good: P`type reader struct {
	text string
	at   int
}

func (r *reader) next() byte {
	if r.at < len(r.text) {
		return r.text[r.at]
	}
	return 0
}

func (r *reader) part() int {
	if r.next() == '(' {
		r.at++
		value := r.sum()
		r.at++
		return value
	}
	value := 0
	for r.next() >= '0' && r.next() <= '9' {
		value = value*10 + int(r.next()-'0')
		r.at++
	}
	return value
}

func (r *reader) product() int {
	value := r.part()
	for r.next() == '*' {
		r.at++
		value *= r.part()
	}
	return value
}

func (r *reader) sum() int {
	value := r.product()
	for r.next() == '+' || r.next() == '-' {
		sign := r.next()
		r.at++
		if sign == '+' {
			value += r.product()
		} else {
			value -= r.product()
		}
	}
	return value
}

func calculate(text string) int {
	r := &reader{text: strings.ReplaceAll(text, " ", "")}
	return r.sum()
}` },
  'c11-wallet': { bug: P`func wallet(events []string) int {
	balance := 0
	payments := []int{}
	for _, event := range events {
		action, number, _ := strings.Cut(event, " ")
		value, _ := strconv.Atoi(number)
		switch action {
		case "add":
			balance += value
		case "pay":
			payments = append(payments, value)
			if value < balance {
				balance -= value
			}
		case "refund":
			if value <= len(payments) {
				balance += payments[value-1]
			}
		}
	}
	return balance
}`, fix: [
    ['\t\t\tpayments = append(payments, value)\n', '', '\t\t\t\tbalance -= value', '\t\t\t\tbalance -= value\n\t\t\t\tpayments = append(payments, value)'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value-1]', 'balance += payments[value-1]\n\t\t\t\tpayments[value-1] = 0']] },
  'c11-vans': { bug: P`func loadVans(boxes []int, limit int) []int {
	vans := []int{}
	weight := 0
	for _, box := range boxes {
		if weight+box < limit {
			weight += box
		} else {
			vans = append(vans, weight)
			weight = box
		}
	}
	return vans
}`, fix: [['weight+box < limit', 'weight+box <= limit'], ['range boxes {\n', 'range boxes {\n\t\tif box > limit {\n\t\t\tcontinue\n\t\t}\n'], ['\treturn vans', '\tif weight > 0 {\n\t\tvans = append(vans, weight)\n\t}\n\treturn vans']] },
  'c11-wrap': { good: P`func wrapText(text string, width int) []string {
	lines := []string{}
	line := ""
	for _, word := range strings.Fields(text) {
		if line != "" && len(line)+1+len(word) <= width {
			line += " " + word
			continue
		}
		if line != "" {
			lines = append(lines, line)
		}
		for len(word) > width {
			lines = append(lines, word[:width])
			word = word[width:]
		}
		line = word
	}
	if line != "" {
		lines = append(lines, line)
	}
	return lines
}` },
  'c11-life': { good: P`func plantsAround(garden []string, row, col int) int {
	count := 0
	for r := max(0, row-1); r <= min(len(garden)-1, row+1); r++ {
		for c := max(0, col-1); c <= min(len(garden[r])-1, col+1); c++ {
			if (r != row || c != col) && garden[r][c] == '#' {
				count++
			}
		}
	}
	return count
}

func nextDay(garden []string) []string {
	result := []string{}
	for row, text := range garden {
		line := ""
		for col := range text {
			around := plantsAround(garden, row, col)
			if around == 3 || around == 2 && text[col] == '#' {
				line += "#"
			} else {
				line += "."
			}
		}
		result = append(result, line)
	}
	return result
}` }
};
