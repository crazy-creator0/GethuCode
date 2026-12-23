# Work 2x with AI

## Chapter 1 — Your Fast New Helper

> [!story]
> Kavi has a new helper at the kadai. The helper is very fast, knows ten thousand recipes and never gets tired. But the helper also never says "I don't know". Ask for a drink that doesn't exist, and you get a cup of something, with a smile. Kavi doesn't send the helper away. Kavi **tastes every new drink before it goes to a customer**. An AI assistant is that helper, and this track teaches you to taste.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| How an Assistant Makes an Answer | 1.1 |
| What It Does Well, and What It Doesn't | 1.2 |
| The Five-Step Loop | 1.3 |
| Learn First, Then Speed Up | 1.4 |

### Lab 1.1 — How an Assistant Makes an Answer

An AI assistant was trained on a huge amount of text and code. When you ask something, it builds an answer piece by piece, and each piece is a **likely next piece**. Likely is not the same as true.

| You see | What it means |
|---|---|
| Clean code with good names | Such code is common in the training text |
| "This is tested and correct" | A likely sentence. It is no proof that anything ran |
| A function you don't know | It may exist, or it may only sound right |
| A different answer the second time | There are many likely answers |

Some tools can also run code, open files or search the web. Then you can look at the **real output** of that run. Trust the output, not the sentence about it.

> [!ivlothaan]
> The assistant gives you a **draft**. You decide if it is right. That's the whole job.

**→ Challenge: Does Sure Mean Right?**

### Lab 1.2 — What It Does Well, and What It Doesn't

| Good work to hand over | Why | Keep for yourself | Why |
|---|---|---|---|
| Explain an error message | You check it in one run | Decide what to build | It doesn't know your customers |
| Write a first draft | You know the rules and see mistakes | Decide what is allowed | You are responsible |
| Suggest test cases | More ideas, quickly | Say that it is finished | Only a check can say that |
| Rename, format, translate code | Boring and easy to check | Change live data | You can't undo it |

Three questions before you hand something over:

1. Can I **check** the answer quickly?
2. Can I **undo** it if it is wrong?
3. Do I know the **rules** well enough to see a mistake?

Three times yes: hand it over. If one answer is no, go slower and take smaller steps.

**→ Challenge: Which Job Do You Hand Over?**

### Lab 1.3 — The Five-Step Loop

Work like this every time. The rest of this track is one chapter for each part.

| Step | What you do | Chapter |
|---|---|---|
| 1. Think | Write the rules and two examples in your own words | 2 |
| 2. Ask | Give facts, limits and examples | 2 |
| 3. Read | Go through the code before you run it | 3, 4 and 6 |
| 4. Test | Check with values from **your** rules | 5 |
| 5. Own it | Explain it, tidy it up, keep it or throw it away | 7 |

> [!mistake]
> Many people do only step 2 and then press "accept". That is fast for one day. After a month nobody understands the project, and every change breaks something.

> [!try]
> Take a function you wrote last week. Write its rules in three short sentences, with one example for each. That is step 1. Most people find a rule they had never thought about.

### Lab 1.4 — Learn First, Then Speed Up

If the assistant solves every exercise for you, you learn how to copy. In an interview, or when a real server is down, that doesn't help.

| While you **learn** a topic | When you already **know** the topic |
|---|---|
| Try it yourself for 15 minutes first | Let it write the draft |
| Ask for a **hint**, not the solution | Ask for the whole function |
| Ask "why does this line work?" | Ask "what did I miss?" |
| Close the answer and write it again from memory | Read it, test it and move on |

A good question for learning:

```text
I am learning loops. Here is my code and the wrong result.
Don't give me the solution.
Tell me which line I should look at, and ask me one question about it.
```

> [!tip]
> A simple test: can you explain each line to a friend without looking at the answer? If not, you haven't finished.

---

## Chapter 2 — Ask Clearly

> [!story]
> A customer says: "Give me something nice." The helper brings hot milk. The customer wanted a strong ginger tea without sugar. Was the helper bad? No, the order was. Divya now writes orders like this: what, how much, without what, for which table. Mistakes drop on the same day.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Five Parts of a Good Question | 2.1 |
| Small Steps Win | 2.2 |
| Ask It to Argue Against You | 2.3 |
| What You Must Never Paste | 2.4 |

### Lab 2.1 — Five Parts of a Good Question

| Part | Example |
|---|---|
| **Goal** | Write `delivery_fee(amount)` in Python |
| **Rules** | 500 or more is free. Below 500 the fee is 40 |
| **Edges** | 0 or a negative amount raises `ValueError` |
| **Examples** | `delivery_fee(500)` gives `0`, `delivery_fee(499)` gives `40` |
| **Limits** | Standard library only. Keep the function name. Change nothing else |

The same question, twice:

| Weak | Strong |
|---|---|
| "Write a function for delivery" | "Write `delivery_fee(amount)`. 500 or more gives 0, below that 40. 0 or less raises ValueError. Examples: 500 → 0, 499 → 40." |
| "It doesn't work" | "I expected 40, I got 0, for the amount 499. Here is the function and the full error text." |
| "Make it better" | "Make it easier to read. Keep the behaviour. Don't add a library." |

The strong question has a second benefit: its examples are ready-made **tests**.

```python
# The answer you got back
def delivery_fee(amount):
    if amount <= 0:
        raise ValueError("The amount must be above 0")
    return 0 if amount >= 500 else 40

# The examples from your own question, now used as a check
print(delivery_fee(500), "should be 0")
print(delivery_fee(499), "should be 40")
```

**→ Challenge: The Better Question**

### Lab 2.2 — Small Steps Win

"Build me an online shop" gives you 600 lines that you can't check. Cut the job into pieces that you can check in a few minutes.

| Step | You ask for | You check |
|---|---|---|
| 1 | The table for products | Are the columns and types right? |
| 2 | One function that reads all products | Does it run on three test rows? |
| 3 | The page that shows them | Do you see three products? |
| 4 | The search | Are an empty search and a missing product fine? |

Save your work (for example with `git commit`) after every step that works. When step 4 goes wrong, you go back to step 3 and not to the start.

> [!tip]
> Ask for a **plan first**: "Don't write code yet. List the steps and the questions you have." Fixing a wrong plan costs one minute. Fixing 600 wrong lines costs an evening.

### Lab 2.3 — Ask It to Argue Against You

Assistants like to agree. If you ask "This is good, right?", you often hear "Yes!". Ask in a way that makes a useful answer possible:

| Instead of | Ask |
|---|---|
| "Is this correct?" | "Find three inputs that break this function" |
| "Is this the best way?" | "Give me two other ways, and when each one is better" |
| "Are you sure?" | "Which facts here should I check in the official docs?" |
| "Do you understand?" | "Which information is missing in my question?" |

Then run the three inputs yourself. Some of the "problems" will be real, and some will be invented. The program decides.

> [!try]
> Take the `delivery_fee` function from Lab 2.1. Before you ask any tool, write three inputs yourself that could break it. Did you think of `499.99` and of a text such as `"500"`?

### Lab 2.4 — What You Must Never Paste

Text that you send to an online tool leaves your computer. Depending on the tool and the contract, it may be stored.

| Never paste | Use this instead |
|---|---|
| Passwords, API keys, tokens, `.env` files | `API_KEY=***` |
| Names, phone numbers, addresses of real people | Made-up people: "Mani, 90000 00000" |
| Real customer tables | Three invented rows with the same columns |
| Company code, if the company doesn't allow it | A small example with the same problem |

> [!mistake]
> **A real key was pasted?** Deleting the chat isn't enough. Make a new key and switch off the old one, just as if you had lost your house key.

**→ Challenge: Stop Before You Paste**

---

## Chapter 3 — Read Before You Run

> [!story]
> A supplier sends Kavi 40 boxes and a bill. The bill looks perfect. Kavi still opens the boxes, always in the same order: is it what I ordered, is the number right, is anything broken? It takes five minutes. Last month it saved two thousand rupees. Code from a helper is a delivery, and you check it at the door.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Read From Outside to Inside | 3.1 |
| Follow One Value | 3.2 |
| The Edge List | 3.3 |

### Lab 3.1 — Read From Outside to Inside

| Round | Question | Time |
|---|---|---|
| 1. Purpose | Does it solve **my** problem? What goes in, and what comes out? | 1 minute |
| 2. Rules | Can I point to the line for each rule? | 2 minutes |
| 3. Edges | What happens with nothing, one, exactly the limit, too much? | 2 minutes |
| 4. Side effects | Does it change, delete, send or save anything? | 1 minute |
| 5. Style | Do I understand the names? Can something go away? | At the end |

Beginners start with round 5, because style is easy to see. Bugs live in rounds 2, 3 and 4.

> [!ivlothaan]
> For each of your rules, put your finger on the line that does it. **No line for a rule means the rule is missing.**

**→ Challenge: What Do You Read First?**

### Lab 3.2 — Follow One Value

Don't read the whole function at once. Take **one** real input and write down what every variable holds.

```python
def total_with_tip(prices, tip):
    total = 0
    for price in prices:
        total = total + price
        total = total + tip
    return total

print(total_with_tip([100, 50], 10), "but a bill of 150 with one tip of 10 is 160")
```

| Step | `price` | `total` after the line |
|---|---|---|
| Start | not set | 0 |
| First round | 100 | 100, then 110 |
| Second round | 50 | 160, then 170 |

The table shows it: the tip is added in **every round**. The line belongs after the loop. Press **Run** and use the step buttons to see the same values.

> [!try]
> Move the tip line out of the loop and run it again. Then try an empty list `[]`. Should somebody who bought nothing pay a tip? The code can't answer that. The rule must.

### Lab 3.3 — The Edge List

Copy this list. It finds most problems in generated code.

| Edge | Try |
|---|---|
| Nothing | `[]`, `""`, `None` or `null` |
| One | A list with one item |
| The limit | Exactly 500, one below, one above |
| Zero and negative | `0`, `-1` |
| The same twice | Two equal items |
| Strange text | Spaces, capital letters, `O'Neil`, `தேநீர்` |
| A lot | 100,000 rows |

```python
def longest_name(names):
    longest = names[0]
    for name in names:
        if len(name) > len(longest):
            longest = name
    return longest

print(longest_name(["Tea", "Filter coffee"]))

try:
    print(longest_name([]))
except IndexError as error:
    print("Empty list:", error)
```

The example works. The first entry of the edge list breaks it. Now you decide what an empty list should give, because that is a rule and not a code question.

Now repair a function yourself. Choose **one** language. One solved version is enough.

**→ Challenge: The Average Rating (Python)**

**→ Challenge: The Average Rating (JavaScript)**

**→ Challenge: The Average Rating (Java)**

---

## Chapter 4 — The Mistakes It Makes Most

> [!story]
> After one month Kavi knows the helper's habits. Too much sugar when the order is unclear. One cup too many when the tray is exactly full. And sometimes a drink with a wonderful name that isn't on any menu. Kavi doesn't check everything with the same care any more. Kavi checks **the usual mistakes** first.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Invented Functions and Old Ways | 4.1 |
| One Too Many | 4.2 |
| Changed Without Asking | 4.3 |
| The Trap of Your Language | 4.4 |

### Lab 4.1 — Invented Functions and Old Ways

An assistant can call a function that doesn't exist, or one that was removed years ago. The name sounds right, because it is built from likely words.

```python
order = {"item": "tea", "cups": 2}

try:
    print(order.get_or_default("price", 12))
except AttributeError as error:
    print("Python says:", error)

print("The real method:", order.get("price", 12))
```

| How to check | Time |
|---|---|
| Run only that line | 10 seconds |
| Look up the name in the **official** documentation | 1 minute |
| Look at your installed version: `pip show name`, `npm ls name` | 10 seconds |

> [!tip]
> Say which version you use: "Python 3.12", "React 19", "Spring Boot 4". Without that, you often get code for an older version, because more old code exists.

**→ Challenge: A Method That Does Not Exist**

### Lab 4.2 — One Too Many

Mistakes at the exact limit are easy to write and hard to see. The example in the question is almost never the limit.

```python
def is_free(amount):
    return amount > 500      # the rule says: 500 or more

for amount in (499, 500, 501):
    print(amount, is_free(amount))
```

The rule says that 500 is free, and the code says no. You see it only if you try exactly 500.

| Words in the rule | Code |
|---|---|
| "500 or more", "from 500" | `>= 500` |
| "more than 500", "above 500" | `> 500` |
| "up to 500", "at most 500" | `<= 500` |
| "below 500", "less than 500" | `< 500` |

**→ Challenge: One Page Too Many (Python)**

**→ Challenge: One Page Too Many (JavaScript)**

**→ Challenge: One Page Too Many (Java)**

### Lab 4.3 — Changed Without Asking

A function should give you a result. If it also changes the data that you gave it, the bug appears in another file.

```python
def top_three(scores):
    scores.sort(reverse=True)     # changes the list of the caller
    return scores[:3]

results = [40, 90, 70, 85]        # in the order the players came
print("Top three:", top_three(results))
print("My list is now:", results)
```

The top three are right, but the order of the players is lost. `sorted(scores, reverse=True)[:3]` gives the same answer and leaves the list alone.

| Changes your data | Gives you new data |
|---|---|
| Python `list.sort()`, `reverse()` | `sorted(list)`, `list[::-1]` |
| JavaScript `sort()`, `reverse()`, `splice()` | `toSorted()`, `toReversed()`, `filter()` |
| Java `Collections.sort(list)` | `list.stream().sorted().toList()` |

**→ Challenge: The Price List That Changed Itself (Python)**

**→ Challenge: The Price List That Changed Itself (JavaScript)**

**→ Challenge: The Price List That Changed Itself (Java)**

### Lab 4.4 — The Trap of Your Language

| Language | Trap | Do this |
|---|---|---|
| Python | `def add(item, basket=[])` keeps one list for all calls | `basket=None`, then make a new list |
| JavaScript | `[100, 20, 3].sort()` compares as text | `.sort((a, b) => a - b)` |
| Java | `a == b` compares two objects, not two texts | `a.equals(b)` |
| PHP | `"abc" == 0` was true before PHP 8 | `===` |
| All | `0.1 + 0.2` isn't exactly `0.3` | Count money in paise, as whole numbers |

```python
print(0.1 + 0.2 == 0.3)
print(0.1 + 0.2)

# Money: count in paise and show rupees at the end
total = 1010 + 2020
print(f"₹{total // 100}.{total % 100:02}")
```

This exercise is different for each language. Take yours, and if you know two languages, do both.

**→ Challenge: The Trap of Your Language (Python)**

**→ Challenge: The Trap of Your Language (JavaScript)**

**→ Challenge: The Trap of Your Language (Java)**

---

## Chapter 5 — Prove It With Tests

> [!story]
> The helper says: "The new milk is fresh." Kavi doesn't discuss it. Kavi boils a little in a small pot. If it curdles, it is old, no matter what anybody says. A test is that small pot: quick, cheap, and it doesn't care who is talking.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Rules First, Then Tests | 5.1 |
| Does Your Test Catch Anything? | 5.2 |
| Working With a Test List | 5.3 |

### Lab 5.1 — Rules First, Then Tests

Take the expected values from the **rule**, never from the code.

```python
def ticket_price(age):
    if age < 5:
        return 0
    if age < 60:
        return 100
    return 50

# Rule: children below 5 are free, from 60 on it is half price, everybody else pays 100.
checks = [(4, 0), (5, 100), (59, 100), (60, 50)]
for age, expected in checks:
    got = ticket_price(age)
    print("OK  " if got == expected else "FAIL", age, "gives", got)
```

You may ask an assistant for tests. Then do two things:

1. Check each expected value against the rule, one by one.
2. Add the edges that are missing (Lab 3.3).

**→ Challenge: Tests From the Same Helper**

### Lab 5.2 — Does Your Test Catch Anything?

A test that is always green is a broken smoke alarm. Try it: put a mistake into the code on purpose. The test must go red.

```python
def right(age):
    return 0 if age < 5 else 100

def wrong(age):
    return 0 if age <= 5 else 100     # a mistake on purpose

def weak_test(price):
    return price(3) == 0 and price(30) == 100

def good_test(price):
    return weak_test(price) and price(5) == 100

print("weak test:", weak_test(right), weak_test(wrong), "- it doesn't see the mistake")
print("good test:", good_test(right), good_test(wrong), "- it does")
```

| Mistake you put in | A good test catches it with |
|---|---|
| `<` becomes `<=` | The exact limit |
| `+` becomes `-` | Any normal value |
| A rule is removed | One example for that rule |
| Always returns the same | Two examples with different answers |

In this exercise **you** write the test, and it has to catch four wrong versions. Choose one language.

**→ Challenge: Catch the Wrong Fee (Python)**

**→ Challenge: Catch the Wrong Fee (JavaScript)**

**→ Challenge: Catch the Wrong Fee (Java)**

### Lab 5.3 — Working With a Test List

The strongest way to work with an assistant is to write the tests **before** you ask.

| Step | Who |
|---|---|
| 1. Write four to six tests from the rules | You |
| 2. Run them. They must fail, because nothing exists yet | You |
| 3. "Write the function so that these tests pass. Don't change the tests." | Assistant |
| 4. Run the tests | You |
| 5. Read the code (Chapter 3) | You |

> [!mistake]
> **Watch step 3.** Sometimes the assistant changes a test, or writes `if age == 5: return 100` only to make it green. Look at the difference with `git diff`: were the tests touched? Are there strange special cases?

> [!try]
> Take one exercise that you have already solved on this site. Write five tests for it on paper, close the page and compare them with the test cases shown there. Which edge did you forget?

---

## Chapter 6 — Keep the Shop Safe

> [!story]
> At night somebody knocks: "I'm from the gas company, open the back door." The voice is friendly and sounds official. The helper would open it. Kavi asks for the card and calls the company. Your code gets such visitors every day: typed text, unknown packages, commands from the internet.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Packages You Don't Know | 6.1 |
| Commands You Don't Know | 6.2 |
| Text From Strangers | 6.3 |
| The Safety Check | 6.4 |

### Lab 6.1 — Packages You Don't Know

Assistants sometimes name packages that don't exist. Attackers know this. They register such names and put harmful code inside.

| Check on the official registry (PyPI, npm, Maven Central, Packagist) | Warning sign |
|---|---|
| Does it exist? | No page at all |
| How old is it, and how many versions? | Created last week, one version |
| Is there source code, and is it real? | No link, or an empty project |
| Is the name exactly right? | One letter different from a famous package |

> [!ivlothaan]
> First ask: **do I need a package at all?** For 10 lines, write the 10 lines.

**→ Challenge: The Unknown Package**

### Lab 6.2 — Commands You Don't Know

A command runs with your rights, on your files.

| Before you press Enter | Example |
|---|---|
| Look up every option | `git clean -h` |
| Use the "only show" mode | `git clean -ndx`, `rm -i` |
| Look at the folder you are in | `pwd` |
| Never run a script straight from the internet | `curl … \| sh`: download it, read it, then run it |
| Save first | `git add -A` and `git commit` |

Some tools can run commands themselves. Let them ask you before every command that deletes, installs, sends or pays. Start in a copy of the project or in a test project.

**→ Challenge: The Command You Should Not Run**

### Lab 6.3 — Text From Strangers

Every text from a form, a URL or a file can be an attack. The most common hole: text is glued into a command.

```python
import sqlite3

db = sqlite3.connect(":memory:")
db.execute("CREATE TABLE customers (name TEXT, phone TEXT)")
db.executemany("INSERT INTO customers VALUES (?, ?)", [("Mani", "90000 00001"), ("Divya", "90000 00002")])

typed = "x' OR '1'='1"

glued = f"SELECT name, phone FROM customers WHERE name = '{typed}'"
print("Glued:", db.execute(glued).fetchall())

print("With ?:", db.execute("SELECT name, phone FROM customers WHERE name = ?", (typed,)).fetchall())
```

The glued version shows every phone number to a stranger. With `?` the text stays a text, and nobody has that name.

| Where the text goes | Safe way |
|---|---|
| SQL | `?` or named placeholders |
| A web page | `textContent`, or a template that escapes |
| A file name | Allow only letters, digits, `-` and `_` |
| A shell command | Pass a list of arguments, never one glued text |

**→ Challenge: Close the Open Door (Python)**

**→ Challenge: Close the Open Door (JavaScript)**

**→ Challenge: Close the Open Door (Java)**

### Lab 6.4 — The Safety Check

Go through this list before generated code goes to real users:

| Question | Where to look |
|---|---|
| Can a user reach another user's data by changing an id? | Every route with an id |
| Does the **server** check prices and rights? | Not only the browser |
| Is there a password or a key in the code? | Search for `key`, `secret`, `password` |
| Does an error message show too much? | Error pages, log output |
| Are passwords stored as a slow hash? | Signup and login |

> [!tip]
> An assistant is a good **second** reader here. Ask: "You are reviewing this route. Which user could see data they shouldn't?" Then test the answer with two test accounts.

> [!try]
> Open one of your own projects and search for `password` and `key`. Is every value read from the environment? If a real one is in the code, move it out and create a new one.

---

## Chapter 7 — Find Bugs and Change Code

> [!story]
> The gas stove doesn't light. The helper suggests a new hose. Then a new bottle. Then a new stove. Kavi holds a match to it and sees: the bottle is closed. One look at the right place was worth more than three suggestions.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Give Facts, Not Feelings | 7.1 |
| When You Go Round in Circles | 7.2 |
| Change Code Without Breaking It | 7.3 |
| Your Name Is on It | 7.4 |

### Lab 7.1 — Give Facts, Not Feelings

| Give | Example |
|---|---|
| What you did | "Pressed Pay with one item in the cart" |
| What you expected | "The page with the order number" |
| What you got | The **full** error text, not a photo of half of it |
| What changed | "It worked before I added the coupon field" |
| The smallest code that shows it | 10 lines, not 10 files |

Making the small example is the best trick in debugging. Very often you find the bug while you make it.

```python
# The real program has 300 lines. This is all that is needed to show the bug:
cart = {"tea": 2}
cart["tea"] = "3"             # the form sends text
try:
    print(cart["tea"] * 12 + 40)
except TypeError as error:
    print(error)
print(repr(cart["tea"] * 12))
```

Now the fact is visible: `"3"` is a text, so `* 12` repeats it. The question for the assistant is suddenly small, or you no longer need to ask.

### Lab 7.2 — When You Go Round in Circles

After **two** wrong fixes, stop asking the same question.

| Do this | Why |
|---|---|
| Go back to the last version that worked | You stop stacking fixes on fixes |
| Print the values and find the **first** wrong one | You learn where it begins |
| Say what you have ruled out | "The data in the database is right, the page shows the old value" |
| Start a new conversation with only the facts | Old wrong ideas in the chat pull the answers back |

> [!mistake]
> **Never accept a fix you can't explain**, above all not a `try/except: pass` or an empty `catch`. It doesn't repair the bug. It switches off the alarm.

**→ Challenge: The Third Wrong Fix**

### Lab 7.3 — Change Code Without Breaking It

Generated code often repeats itself. Before you add something, make sure that the old behaviour is written down as tests.

| Step | Example |
|---|---|
| 1. Write tests for what it does **today** | `bill("small", 3)` gives 36 |
| 2. Tidy up, and change nothing else | The price list goes into one table |
| 3. Run the tests | Still green |
| 4. Add the new thing and its test | `bill("family", 2)` gives 120 |

Two small changes are easier to check than one big one. If you ask an assistant for step 2, say: "Keep the behaviour. Don't fix anything else."

**→ Challenge: Add a Size, Break Nothing (Python)**

**→ Challenge: Add a Size, Break Nothing (JavaScript)**

**→ Challenge: Add a Size, Break Nothing (Java)**

### Lab 7.4 — Your Name Is on It

In a team, nobody asks who typed the code. The person who commits it answers for it.

Before you commit:

- I can explain every line.
- I ran it, and I saw the result myself.
- The edges are tested.
- I looked at `git diff`: only the files I wanted have changed.
- Nothing in it is secret.
- I removed what isn't needed.

> [!try]
> Open the last code that an assistant wrote for you. Explain it aloud, line by line. Mark the first line where you get stuck, and learn that one today.

---

## Chapter 8 — Check the Numbers

> [!story]
> The helper counts the cash box: "4,812 rupees. A very good day!" Kavi looks at the stack of paper cups. About 60 are gone, at 12 rupees each. That's around 700. Something is wrong, and Kavi knows it **before** counting again.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Guess First | 8.1 |
| Averages, Percent and Missing Rows | 8.2 |
| Facts and Reasons | 8.3 |

### Lab 8.1 — Guess First

Write down your own rough guess before you read a generated number. If the two are far apart, look for the reason.

```python
orders = [24, 36, 12, 48, 1200000, 24, 36]     # one typing mistake

average = sum(orders) / len(orders)
middle = sorted(orders)[len(orders) // 2]

print("Average:", round(average))
print("Middle value (median):", middle)
print("Biggest order:", max(orders))
```

| Check | Question |
|---|---|
| Size | Can a tea shop have an average order of 170,000 rupees? |
| Largest and smallest | Do these rows exist in real life? |
| Count | Did all rows go in? 7 rows in, 7 rows used |
| By hand | Calculate three rows yourself and compare |

**→ Challenge: The Average That Lies**

### Lab 8.2 — Averages, Percent and Missing Rows

| Mistake | Example | Check |
|---|---|---|
| Wrong base | Growth divided by the new value | From 200 to 250 must be 25 percent |
| Missing counted as 0 | A closed day counts as "0 sales" | How many values are missing? |
| Rows counted twice | A join with two payments for one order | Compare the number of rows before and after |
| Percent and points mixed up | From 10 % to 15 % is 5 **points**, and 50 **percent** more | Write the unit |
| Text sorted as numbers | "9" comes after "10" | Look at the type of the column |

```python
orders = [("A1", 500), ("A2", 300)]
payments = [("A1", "card"), ("A1", "cash"), ("A2", "card")]     # A1 was paid in two parts

joined = [(order, amount, way) for order, amount in orders for o, way in payments if o == order]

print("Rows before:", len(orders), "after the join:", len(joined))
print("Wrong total:", sum(amount for _, amount, _ in joined))
print("Right total:", sum(amount for _, amount in orders))
```

The program runs without an error, and the total is 500 rupees too high. Only counting the rows shows it.

**→ Challenge: Grown by How Much? (Python)**

**→ Challenge: Grown by How Much? (JavaScript)**

**→ Challenge: Grown by How Much? (Java)**

### Lab 8.3 — Facts and Reasons

A table can say **what** happened. It can't say **why**.

| Sentence | In the table? | Better |
|---|---|---|
| "Sales rose by 180 cups" | Yes | Keep it |
| "Sales rose **because of** the new cups" | No | "Sales rose in the month the new cups arrived" |
| "Customers are happier" | No | Ask customers, or say that you don't know |
| "Next month we sell 1,500" | No | "If it goes on like this, about 1,500. One month is little proof" |

> [!tip]
> Ask for the calculation, not only the result: "Show the code or the query for every number." Then you can run it again and find the mistake.

**→ Challenge: The Sentence Without Proof**

---

## Chapter 9 — Final Check

> [!story]
> Kavi is away for a day, and you run the kadai. The helper hands you the day report, neatly printed. In the evening Kavi will ask one question: "Is this right?" You can't say "the helper said so".

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Repair a Whole Report | 9.1 |
| Your Own Project, Twice as Fast | 9.2 |

### Lab 9.1 — Repair a Whole Report

Use the method from this track, in this order:

1. Read the rules. For each one, point to the line that does it.
2. Write down which rule has no line, or a wrong one.
3. Fix **one** thing, run, and look at which cases changed.
4. Read the whole function once more at the end.

There are no hints and no solution here. Choose the language of your roadmap, and work **without** an assistant. This is the part that shows what you can do.

**→ Challenge: Final Check: The Day Report (Python)**

**→ Challenge: Final Check: The Day Report (JavaScript)**

**→ Challenge: Final Check: The Day Report (Java)**

### Lab 9.2 — Your Own Project, Twice as Fast

Now use everything on something real. Take the project from your roadmap, or a small tool that you need yourself.

| Step | You have finished when |
|---|---|
| 1. Write the rules on half a page | A friend understands them |
| 2. Write five tests from the rules | They fail, because nothing exists yet |
| 3. Build it in small steps with an assistant | Every step is saved in git |
| 4. Keep a list of the mistakes you caught | At least three, with the way you found them |
| 5. Explain the code to somebody | You didn't need to look anything up |

> [!ivlothaan]
> The list from step 4 is worth more than the code. In an interview, tell the story of one mistake you caught. **Anyone can ask for code. Few people can show that it is wrong.**

> [!try]
> Measure it honestly. Build one small feature alone and a similar one with an assistant, and count the time for checking and repairing too. Where were you really faster? That is the work to hand over from now on.
