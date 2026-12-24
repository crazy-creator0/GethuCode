/** The Solo Gym in Rust, see soloTasks.js. A `fn main` is added there. */
const P = String.raw;
export default {
  'c1-share': { good: P`fn fair_share(amount: i32, people: i32) -> Vec<i32> {
    (0..people).map(|i| amount / people + if i < amount % people { 1 } else { 0 }).collect()
}` },
  'c3-receipt': { bug: P`use std::collections::HashMap;

fn read_line(line: &str) -> (&str, i32, i32) {
    let parts: Vec<&str> = line.split(':').collect();
    (parts[0], parts[1].parse().unwrap(), parts[2].parse().unwrap())
}

fn subtotal(lines: &[&str]) -> i32 {
    let mut costs = HashMap::new();
    for line in lines {
        let (name, count, price) = read_line(line);
        costs.insert(name, count * price);
    }
    costs.values().sum()
}

fn discount(total: i32, coupon: &str) -> i32 {
    if coupon == "TEN" && total >= 100 { total * 10 / 100 } else { 0 }
}

fn receipt(lines: &[&str], coupon: &str) -> i32 {
    let total = subtotal(lines);
    total - discount(total, coupon)
}`, fix: [['costs.insert(name, count * price);', '*costs.entry(name).or_insert(0) += count * price;']] },
  'c6-warmest': { bug: P`fn warmest_day(temps: &[i32]) -> usize {
    let mut best = 0;
    let mut day = 0;
    for (i, temp) in temps.iter().enumerate() {
        if *temp >= best {
            best = *temp;
            day = i + 1;
        }
    }
    day
}`, fix: [['let mut best = 0;\n    let mut day = 0;', 'let mut best = temps[0];\n    let mut day = 1;'], ['>= best', '> best']] },
  'c6-remove': { bug: P`fn in_stock(mut stock: Vec<i32>) -> Vec<i32> {
    let mut i = 0;
    while i < stock.len() {
        if stock[i] == 0 {
            stock.remove(i);
        }
        i += 1;
    }
    stock
}`, fix: [['    let mut i = 0;\n    while i < stock.len() {\n        if stock[i] == 0 {\n            stock.remove(i);\n        }\n        i += 1;\n    }\n    stock', '    stock.retain(|count| *count != 0);\n    stock']] },
  'c6-scores': { bug: P`fn ranking(mut scores: Vec<String>) -> Vec<String> {
    scores.sort_by(|a, b| b.cmp(a));
    scores
}`, fix: [['b.cmp(a)', 'b.parse::<i32>().unwrap().cmp(&a.parse::<i32>().unwrap())']] },
  'c6-seats': { bug: P`use std::cell::RefCell;
use std::rc::Rc;

fn seat_map(rows: usize, seats: usize, taken: &[(usize, usize)]) -> Vec<String> {
    let hall = vec![Rc::new(RefCell::new(vec!['.'; seats])); rows];
    for (row, seat) in taken {
        hall[*row].borrow_mut()[*seat] = 'X';
    }
    hall.iter().map(|row| row.borrow().iter().collect()).collect()
}`, fix: [["let hall = vec![Rc::new(RefCell::new(vec!['.'; seats])); rows];", "let hall: Vec<_> = (0..rows).map(|_| Rc::new(RefCell::new(vec!['.'; seats]))).collect();"]] },
  'c6-paise': { bug: P`fn to_paise(price: &str) -> i32 {
    (price.parse::<f64>().unwrap() * 100.0) as i32
}`, fix: [['* 100.0) as i32', '* 100.0).round() as i32']] },
  'c6-memory': { bug: P`use std::sync::Mutex;

static TAGS: Mutex<Vec<String>> = Mutex::new(Vec::new());

fn read_tags(text: &str) -> Vec<String> {
    let mut tags = TAGS.lock().unwrap();
    for part in text.split(',') {
        let tag = part.trim().to_lowercase();
        if tag != "" && !tags.contains(&tag) {
            tags.push(tag);
        }
    }
    tags.clone()
}`, fix: [['use std::sync::Mutex;\n\nstatic TAGS: Mutex<Vec<String>> = Mutex::new(Vec::new());\n\n', '', 'TAGS.lock().unwrap()', 'Vec::new()', 'tags.clone()', 'tags']] },
  'c7-parking': { bug: P`fn minutes_of(time: &str) -> i32 {
    let (hours, minutes) = time.split_once(':').unwrap();
    hours.parse::<i32>().unwrap() * 60 + minutes.parse::<i32>().unwrap()
}

fn stay(entry: &str, leave: &str) -> i32 {
    minutes_of(leave) - minutes_of(entry)
}

fn price(minutes: i32, member: bool) -> i32 {
    if minutes < 30 {
        return 0;
    }
    let mut amount = minutes / 60 * 20;
    if member {
        amount /= 2;
    }
    amount.min(120)
}

fn parking_fee(entry: &str, leave: &str, member: bool) -> i32 {
    price(stay(entry, leave), member)
}`, fix: [
    ['    minutes_of(leave) - minutes_of(entry)', '    (minutes_of(leave) - minutes_of(entry)).rem_euclid(24 * 60)'],
    ['minutes < 30', 'minutes <= 30'],
    ['minutes / 60 * 20', '(minutes + 59) / 60 * 20'],
    ['    if member {\n        amount /= 2;\n    }\n    amount.min(120)', '    amount = amount.min(120);\n    if member { amount / 2 } else { amount }']] },
  'c7-room': { bug: P`fn first_free(bookings: &[(i32, i32)], length: i32, opens: i32, closes: i32) -> i32 {
    let bookings = bookings.to_vec();
    let mut time = opens;
    for (start, end) in bookings {
        if start - time > length {
            return time;
        }
        time = end;
    }
    -1
}`, fix: [['let bookings = bookings.to_vec();', 'let mut bookings = bookings.to_vec();\n    bookings.sort();'], ['> length', '>= length'], ['time = end', 'time = time.max(end)'], ['    -1\n', '    if closes - time >= length { time } else { -1 }\n']] },
  'c7-report': { bug: P`use std::collections::HashMap;

fn sales_report(lines: &[&str]) -> Vec<String> {
    let mut totals: HashMap<String, i32> = HashMap::new();
    for line in lines {
        if line.is_empty() {
            continue;
        }
        let parts: Vec<&str> = line.split(',').map(|part| part.trim()).collect();
        let name = parts[0].to_string();
        let cost = parts[1].parse::<i32>().unwrap() * parts[2].parse::<i32>().unwrap();
        *totals.entry(name).or_insert(0) += cost;
    }
    let mut rows: Vec<(String, i32)> = totals.into_iter().collect();
    rows.sort_by(|a, b| b.1.cmp(&a.1).then(b.0.cmp(&a.0)));
    rows.iter().map(|(name, total)| format!("{name}: {total}")).collect()
}`, fix: [['line.is_empty()', 'line.trim().is_empty()'], ['parts[0].to_string()', 'parts[0].to_lowercase()'], ['b.0.cmp(&a.0)', 'a.0.cmp(&b.0)']] },
  'c8-sort': { start: P`fn good_sort(sort: fn(&mut Vec<i32>) -> Vec<i32>) -> bool {
    sort(&mut vec![3, 1, 2]) == [1, 2, 3]
}`, good: P`fn good_sort(sort: fn(&mut Vec<i32>) -> Vec<i32>) -> bool {
    let lists = [vec![3, 1, 2], vec![2, 2, 1], vec![10, 9, 100], vec![-5, 3, -1], vec![], vec![7, 6, 5, 4, 3, 2, 1]];
    lists.iter().all(|numbers| {
        let mut right = numbers.clone();
        right.sort();
        let mut given = numbers.clone();
        sort(&mut given) == right && given == *numbers
    })
}` },
  'c8-shrink': { good: P`fn first_difference(fast: fn(i32) -> i32, slow: fn(i32) -> i32) -> i32 {
    (0..=1000).find(|n| fast(*n) != slow(*n)).unwrap_or(-1)
}` },
  'c9-robot': { good: P`fn robot(commands: &str) -> Vec<i32> {
    let (mut x, mut y, mut facing) = (0, 0, 0);
    for command in commands.split_whitespace() {
        match command {
            "R" => facing = (facing + 1) % 4,
            "L" => facing = (facing + 3) % 4,
            _ => {
                let count: i32 = command[1..].parse().unwrap();
                let steps = if command.starts_with('B') { -count } else { count };
                x += [0, 1, 0, -1][facing] * steps;
                y += [1, 0, -1, 0][facing] * steps;
            }
        }
    }
    vec![x, y]
}` },
  'c9-room': { good: P`fn robot_in_room(commands: &str, size: i32) -> Vec<i32> {
    let (mut x, mut y, mut facing, mut bumps) = (0, 0, 0, 0);
    for command in commands.split_whitespace() {
        match command {
            "R" => facing = (facing + 1) % 4,
            "L" => facing = (facing + 3) % 4,
            _ => {
                let step = if command.starts_with('B') { -1 } else { 1 };
                for _ in 0..command[1..].parse().unwrap() {
                    let new_x = x + [0, 1, 0, -1][facing] * step;
                    let new_y = y + [1, 0, -1, 0][facing] * step;
                    if (0..size).contains(&new_x) && (0..size).contains(&new_y) {
                        (x, y) = (new_x, new_y);
                    } else {
                        bumps += 1;
                    }
                }
            }
        }
    }
    vec![x, y, bumps]
}` },
  'c9-undo': { good: P`fn edit(commands: &[&str]) -> String {
    let mut text = String::new();
    let mut past: Vec<String> = Vec::new();
    let mut future: Vec<String> = Vec::new();
    for command in commands {
        match *command {
            "undo" => {
                if let Some(old) = past.pop() {
                    future.push(std::mem::replace(&mut text, old));
                }
            }
            "redo" => {
                if let Some(new) = future.pop() {
                    past.push(std::mem::replace(&mut text, new));
                }
            }
            _ => {
                past.push(text.clone());
                future.clear();
                let (action, value) = command.split_once(' ').unwrap();
                if action == "type" {
                    text.push_str(value);
                } else {
                    for _ in 0..value.parse().unwrap() {
                        text.pop();
                    }
                }
            }
        }
    }
    text
}` },
  'c9-order': { good: P`use std::collections::BTreeMap;

fn work_order(jobs: &[&str]) -> Vec<String> {
    let mut needs = BTreeMap::new();
    for job in jobs {
        let (name, rest) = job.split_once(':').unwrap();
        let list: Vec<&str> = rest.split(',').map(|need| need.trim()).filter(|need| !need.is_empty()).collect();
        needs.insert(name, list);
    }
    let mut done: Vec<&str> = Vec::new();
    while done.len() < needs.len() {
        let ready = needs.iter().find(|(name, list)| !done.contains(*name) && list.iter().all(|need| done.contains(need)));
        match ready {
            Some((name, _)) => done.push(*name),
            None => return Vec::new(),
        }
    }
    done.iter().map(|name| name.to_string()).collect()
}` },
  'c9-calc': { good: P`struct Reader {
    signs: Vec<char>,
    at: usize,
}

impl Reader {
    fn next(&self) -> char {
        self.signs.get(self.at).copied().unwrap_or(' ')
    }

    fn sum(&mut self) -> i32 {
        let mut value = self.product();
        while self.next() == '+' || self.next() == '-' {
            let plus = self.next() == '+';
            self.at += 1;
            let other = self.product();
            value += if plus { other } else { -other };
        }
        value
    }

    fn product(&mut self) -> i32 {
        let mut value = self.part();
        while self.next() == '*' {
            self.at += 1;
            value *= self.part();
        }
        value
    }

    fn part(&mut self) -> i32 {
        if self.next() == '(' {
            self.at += 1;
            let value = self.sum();
            self.at += 1;
            return value;
        }
        let mut digits = String::new();
        while self.next().is_ascii_digit() {
            digits.push(self.next());
            self.at += 1;
        }
        digits.parse().unwrap()
    }
}

fn calculate(text: &str) -> i32 {
    let signs = text.chars().filter(|c| *c != ' ').collect();
    Reader { signs, at: 0 }.sum()
}` },
  'c11-wallet': { bug: P`fn wallet(events: &[&str]) -> i32 {
    let mut balance = 0;
    let mut payments: Vec<i32> = Vec::new();
    for event in events {
        let (action, number) = event.split_once(' ').unwrap();
        let value: i32 = number.parse().unwrap();
        match action {
            "add" => balance += value,
            "pay" => {
                payments.push(value);
                if value < balance {
                    balance -= value;
                }
            }
            "refund" => {
                if value as usize <= payments.len() {
                    balance += payments[value as usize - 1];
                }
            }
            _ => {}
        }
    }
    balance
}`, fix: [
    ['                payments.push(value);\n', '', '                    balance -= value;', '                    balance -= value;\n                    payments.push(value);'],
    ['value < balance', 'value <= balance'],
    ['balance += payments[value as usize - 1];', 'balance += payments[value as usize - 1];\n                    payments[value as usize - 1] = 0;']] },
  'c11-vans': { bug: P`fn load_vans(boxes: &[i32], limit: i32) -> Vec<i32> {
    let mut vans = Vec::new();
    let mut weight = 0;
    for &item in boxes {
        if weight + item < limit {
            weight += item;
        } else {
            vans.push(weight);
            weight = item;
        }
    }
    vans
}`, fix: [['+ item < limit', '+ item <= limit'], ['in boxes {\n', 'in boxes {\n        if item > limit {\n            continue;\n        }\n'], ['    vans\n}', '    if weight > 0 {\n        vans.push(weight);\n    }\n    vans\n}']] },
  'c11-wrap': { good: P`fn wrap_text(text: &str, width: usize) -> Vec<String> {
    let mut lines = Vec::new();
    let mut line = String::new();
    for mut word in text.split_whitespace() {
        if !line.is_empty() && line.len() + 1 + word.len() <= width {
            line.push(' ');
            line.push_str(word);
            continue;
        }
        if !line.is_empty() {
            lines.push(std::mem::take(&mut line));
        }
        while word.len() > width {
            lines.push(word[..width].to_string());
            word = &word[width..];
        }
        line = word.to_string();
    }
    if !line.is_empty() {
        lines.push(line);
    }
    lines
}` },
  'c11-life': { good: P`fn plants_around(garden: &[&str], row: usize, col: usize) -> usize {
    let mut count = 0;
    for r in row.saturating_sub(1)..=row + 1 {
        for c in col.saturating_sub(1)..=col + 1 {
            let plant = garden.get(r).and_then(|line| line.as_bytes().get(c)) == Some(&b'#');
            if plant && (r, c) != (row, col) {
                count += 1;
            }
        }
    }
    count
}

fn next_day(garden: &[&str]) -> Vec<String> {
    garden.iter().enumerate().map(|(row, line)| {
        line.chars().enumerate().map(|(col, place)| {
            let around = plants_around(garden, row, col);
            if around == 3 || (around == 2 && place == '#') { '#' } else { '.' }
        }).collect()
    }).collect()
}` }
};
