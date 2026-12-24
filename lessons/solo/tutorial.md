# Code Without Help

## Chapter 1 — Think Before You Type

> [!story]
> Thara repairs bicycles in a small workshop. A new apprentice takes every bicycle apart at once, and in the evening the floor is full of screws. Thara does something else first: listens to the customer, turns the wheel once, and writes three words on a piece of paper. Only then does the toolbox open. In this track you are the mechanic. There is **no manual, no assistant and no solution to copy**, and at the end you won't miss them.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Rules of the Gym | 1.1 |
| Say the Task Back | 1.2 |
| Examples Before Code | 1.3 |
| Plan in Sentences | 1.4 |

### Lab 1.1 — The Rules of the Gym

You already know a language. This track trains the two things that make you independent: **finding bugs** and **starting from nothing**. Muscles grow only if you lift the weight yourself, so there are rules.

| Rule | Why |
|---|---|
| No AI assistant, no autocomplete that writes whole lines | It lifts the weight for you |
| Official documentation is allowed | Every professional looks things up |
| Paper and pen are on the table | Your head can't hold ten values |
| At least 20 minutes of your own work before a hint | The struggle is the training |
| After you looked at a solution: close it and write it again | Reading is not writing |

Every coding task exists in Python, JavaScript, Java and PHP. **Pick one language.** One solved version counts for the whole task. The last chapter is an exam without hints.

### Lab 1.2 — Say the Task Back

Before you type, say what the program does in **your own** words, in one sentence. Then ask four questions:

| Question | Example: "Split a bill between friends" |
|---|---|
| What goes in? | An amount and a number of people |
| What comes out? | One payment for each person |
| Which words are unclear? | "Fair": what happens to one rupee that is left over? |
| What is the strangest input that is still allowed? | 0 people, 2 rupees for 5 people |

If you can't answer a question, you have found a hole in the task. At work you ask the customer. In an exercise you read the text again.

**→ Challenge: The Question You Must Ask**

### Lab 1.3 — Examples Before Code

Write three to five examples with their answers on paper: a normal one, the smallest one, one exactly on a limit, and a strange one.

```python
# Before there is any function, the examples are already here.
examples = [
    ((100, 4), [25, 25, 25, 25]),      # normal
    ((100, 3), [34, 33, 33]),          # doesn't divide evenly
    ((2, 5), [1, 1, 0, 0, 0]),         # more people than rupees
]
for (amount, people), payments in examples:
    print(amount, people, payments, "adds up:", sum(payments) == amount)
```

> [!ivlothaan]
> If you can't write the answer for an example by hand, you can't write the program. If you can, you have half of the program and all of your tests.

### Lab 1.4 — Plan in Sentences

Solve one example by hand and **write down what your hand does**, one short sentence for each step. Then turn every sentence into code.

| What my hand does for 100 and 3 | Code idea |
|---|---|
| Everybody pays 33 for sure | whole-number division |
| 1 rupee is left | remainder |
| The first person pays 1 more | a loop with "is this person among the first?" |

> [!mistake]
> **Searching for a similar program.** You then spend an hour bending somebody else's code. Your own four sentences are faster, and you can explain them.

**→ Challenge: Split the Bill (Python)**

**→ Challenge: Split the Bill (JavaScript)**

**→ Challenge: Split the Bill (Java)**

**→ Challenge: Split the Bill (PHP)**

---

## Chapter 2 — Read Like a Computer

> [!story]
> Thara puts the bicycle on the stand and turns the pedal **very slowly**. Pedal, chain, gear, wheel. At one point it clicks. Nobody hears the click if the wheel spins fast. Reading code is the same: slowly, one step at a time, and you say only what you see.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Trace Table | 2.1 |
| Names and Boxes | 2.2 |
| Which Line Comes Next? | 2.3 |

### Lab 2.1 — The Trace Table

Take paper. One column for each variable, one row for each step. You are the computer: **do what is written, not what is meant.**

```python
total = 0
for n in [4, 1, 5]:
    if n > 2:
        total = total + n
    print("n =", n, " total =", total)
```

| n | n > 2 | total |
|---|---|---|
| 4 | true | 4 |
| 1 | false | 4 |
| 5 | true | 9 |

Cover the output with your hand, fill in the table, then compare. The first row where you were wrong shows what you should repeat.

The quizzes in this track use simple made-up code, so it doesn't matter which language you know.

**→ Challenge: Play Computer**

### Lab 2.2 — Names and Boxes

For lists and objects a table isn't enough. Draw the box once, and an **arrow** from every name to its box.

```python
menu = ["tea", "bun"]
today = menu              # a second arrow to the same box
today.append("cake")      # changes the box
print(menu)

today = ["soup"]          # moves the arrow to a new box
print(menu, today)
```

| Language | `b = a` with a list | A real copy |
|---|---|---|
| Python | Same box | `a.copy()` |
| JavaScript | Same box | `[...a]` |
| Java | Same box | `new ArrayList<>(a)` |
| PHP | A copy for arrays, the same box for objects | `clone $a` for objects |

**→ Challenge: Two Names, One Box**

### Lab 2.3 — Which Line Comes Next?

After every line ask: which line comes next? With `if`, the first true answer wins and the rest is skipped. With a loop, the check comes before each round. With `return`, the function is over.

> [!tip]
> Say it aloud: "Age is 3. Is 3 smaller than 12? Yes. So I go in here, and I skip everything below."

**→ Challenge: The Line That Never Runs**

---

## Chapter 3 — The Bug Hunt

> [!story]
> A customer says: "It makes a noise sometimes." Thara rides with the customer around the block until the noise comes. Uphill, only in third gear. Back in the workshop Thara takes the chain off: is the noise still there? No. So it isn't the wheel. Three questions later, one worn tooth on one gear is found. Thara never guessed. Thara **made the place smaller**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Seven Steps | 3.1 |
| Cut It in Half | 3.2 |
| Guess, Then Prove | 3.3 |

### Lab 3.1 — Seven Steps

| Step | What you do | Done when |
|---|---|---|
| 1. Reproduce | Find an input that fails **every** time | You can show it to somebody |
| 2. Say it exactly | "For X I expect A, but I get B" | A and B are real values |
| 3. Shrink | Remove everything that isn't needed for the failure | One line less and it works again |
| 4. Halve | Check a value in the middle | You know which half is wrong |
| 5. Guess and prove | "If I am right, this print shows 0" | The print agrees |
| 6. Repair | Change **one** thing | The example works, and you can say why |
| 7. Keep it | The example becomes a test. Run all tests | It can never come back in silence |

Most people jump from step 0 to step 6. Then they repair something that was never broken.

**→ Challenge: What Do You Do First?**

### Lab 3.2 — Cut It in Half

A program is a chain: data goes in, passes three or four functions, and comes out. Don't check the links from left to right. Check the **middle**.

```python
def read(text):
    return [int(part) for part in text.split(",")]

def keep_large(numbers):
    return [n for n in numbers if n > 10]

def average(numbers):
    return sum(numbers) // len(numbers)

# We expect 20 for "10,20,30", because 10 counts too. We get 25.
numbers = read("10,20,30")
print("after read      ", numbers)       # right
large = keep_large(numbers)
print("after keep_large", large)         # wrong: 10 is missing
print("after average   ", average(large))
```

The first **wrong** value names the guilty function. `average` is innocent, although the wrong result comes out of it.

**→ Challenge: A Thousand Lines**

**→ Challenge: The Bill That Is Too Small (Python)**

**→ Challenge: The Bill That Is Too Small (JavaScript)**

**→ Challenge: The Bill That Is Too Small (Java)**

**→ Challenge: The Bill That Is Too Small (PHP)**

### Lab 3.3 — Guess, Then Prove

A guess is allowed if you can test it. Write it down with "if … then":

| Bad | Good |
|---|---|
| "It's probably the database." | "If the database is wrong, this query shows 0 rows." |
| "Maybe rounding?" | "If it is rounding, 10.00 works and 9.99 fails." |
| "Let me try something." | "If I take out this line, the error must disappear." |

> [!mistake]
> **Several changes at once.** If it works afterwards, you don't know why. If it doesn't, you have more bugs than before. One change, one run.

**→ Challenge: It Works Now. Does It?**

---

## Chapter 4 — Read Every Error

> [!story]
> The brake lever has a small red mark. The apprentice says: "The brake is broken" and calls Thara. Thara reads what is printed under the mark: "Cable too long, turn screw B." The lever had said it all along. An error message is that mark. It isn't there to frighten you. It is the only colleague who saw what happened.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Three Facts in Every Message | 4.1 |
| Which End Do I Read? | 4.2 |
| The Ten Messages You Will Meet | 4.3 |

### Lab 4.1 — Three Facts in Every Message

Read the message aloud. Every one has **what**, **where** and **who called**.

```python
# fails on purpose
def price_of(item):
    return float(item["price"])

def receipt(order):
    return sum(price_of(item) for item in order)

print(receipt([{"price": "15"}, {"price": ""}]))
```

- **What:** `could not convert string to float: ''`. The two quotes with nothing between them are an empty text.
- **Where:** in `price_of`.
- **Who called:** `receipt`, with the order that you gave it.

So the question isn't "why can't Python convert this?" but "**where does the empty price come from?**"

**→ Challenge: Where Did It Crash? (Python)**

### Lab 4.2 — Which End Do I Read?

| Language | What happened | The newest call | Start here |
|---|---|---|---|
| Python | Last line | At the bottom | The lowest line with **your** file |
| JavaScript | First line | At the top | The first line that isn't `node_modules` |
| Java | First line, or the last `Caused by` | At the top | The first line of **your** package under the last `Caused by` |
| PHP | First line | At the top (`#0`) | The file after "called in", then the one after "defined in" |

The crash shows where the wrong value **was used**. The mistake is often one or two calls earlier, where it **was made**. Walk up the calls until the value is right.

**→ Challenge: Who Sent the Wrong Value? (JavaScript)**

**→ Challenge: The Real Reason (Java)**

**→ Challenge: Two Files in One Message (PHP)**

### Lab 4.3 — The Ten Messages You Will Meet

| The message says | It almost always means |
|---|---|
| `undefined`, `None`, `null` has no … | Something wasn't found, and nobody checked it |
| index out of range, out of bounds | One step too far, or an empty list |
| `KeyError`, undefined array key | A typing mistake in the name, or a missing field |
| cannot convert, `NumberFormatException` | A text from outside with a space, a comma or nothing in it |
| is not a function, undefined method | A wrong type, or a wrong name |
| not defined, cannot find symbol | A typing mistake, or it lives in another scope |
| recursion depth, `StackOverflowError` | The case that ends the recursion is missing |
| unexpected token, invalid syntax | Look at the line **above**: a bracket, a comma or a quote is open |
| connection refused | The other program isn't running, or it is the wrong port |
| permission denied, 401, 403 | Not a bug in your loop. Who are you logged in as? |

> [!try]
> Break a program that works, on purpose, in five ways: a wrong name, a missing bracket, an empty list, a text instead of a number, a call to nothing. Read each message aloud. Next time you will know them like old friends.

---

## Chapter 5 — Look Inside

> [!story]
> Thara has a mirror on a long stick. It costs almost nothing. With it Thara looks behind the gears **without taking anything apart**. The apprentice laughed at first. Now there are two mirrors in the workshop.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Prints That Tell the Truth | 5.1 |
| The Debugger in Four Buttons | 5.2 |
| When It Used to Work | 5.3 |

### Lab 5.1 — Prints That Tell the Truth

Print the **name**, the **value** and the **type**, in a form that shows quotes and spaces.

```python
age = "42 "
print(age)                      # looks fine
print(f"{age=}", type(age))     # shows the truth
```

| Language | A print that shows the truth |
|---|---|
| Python | `print(f"{age=}", type(age))` |
| JavaScript | `console.log("age", JSON.stringify(age), typeof age)` |
| Java | `System.out.println("age=[" + age + "]")` |
| PHP | `var_dump($age);` |

For a long list print the length, the first and the last item. For a loop print only when something is strange: `if total < 0: print(...)`.

**→ Challenge: A Print That Tells the Truth**

### Lab 5.2 — The Debugger in Four Buttons

A debugger stops the program and lets you look around. Click left of the line number to set a red point, then start in debug mode.

| Where | How to start |
|---|---|
| Browser | F12, the tab "Sources" (in Firefox "Debugger"), click a line number |
| VS Code (Python, JavaScript, PHP with Xdebug) | Click left of the line, then F5 |
| IntelliJ (Java) | Click next to the line, then the bug icon |
| No editor at all | Python: write `breakpoint()`. JavaScript: write `debugger;` |

| Button | What it does |
|---|---|
| Continue | Run to the next red point |
| Step over | Run this line and stop at the next one |
| Step into | Go inside the function that is called here |
| Step out | Finish this function and stop where it was called |

Right-click the red point to give it a **condition**, for example `total < 0`. Then it stops only at the interesting moment.

> [!tip]
> On this site you have a small debugger too: press **Watch my code run** in a Python or Java exercise and go through your program step by step.

**→ Challenge: Over or Into?**

**→ Challenge: Only Customer 4711**

### Lab 5.3 — When It Used to Work

If an old version worked, git finds the guilty change for you:

```bash
git bisect start
git bisect bad                 # today it is broken
git bisect good v1.4           # this version worked
# git shows you a version in the middle. Test it, then say one of:
git bisect good
git bisect bad
# ... after a few rounds git names the first bad commit
git bisect reset
```

Without git the same idea works by hand: which files, settings or versions changed since it worked?

**→ Challenge: It Worked Last Month**

---

## Chapter 6 — The Bug Families

> [!story]
> After thousands of bicycles Thara hears the noise and says: "Loose spoke." It isn't magic. There are only a handful of families, and each has its own sound. Bugs have families too. Learn their sound, and you find in one minute what took you an evening.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Families and Their Signs | 6.1 |
| Start, End and Limits | 6.2 |
| Wrong Kind of Value | 6.3 |
| Shared and Remembered | 6.4 |

### Lab 6.1 — The Families and Their Signs

| Sign | Family | Look at |
|---|---|---|
| Wrong only with 0, one item or the exact limit | Off by one | `<` or `<=`, start and end of the loop |
| Wrong when all values are negative, or for an empty list | Start value | What is in `best` or `total` before the first round? |
| One item is skipped | Changed while looping | `remove` inside the loop |
| 9 is larger than 100, or 1 + 1 is 11 | Text instead of number | The door where the value came in |
| One paisa or one second is missing | Rounding | Cut off or rounded? |
| One change shows up in many places | Shared list | How many boxes are there really? |
| The first call is right, the second is wrong | Remembered state | Variables that live longer than the call |
| Right alone, wrong with many users | Order of events | Two things at the same moment |

### Lab 6.2 — Start, End and Limits

**→ Challenge: The Warmest Day in Winter (Python)**

**→ Challenge: The Warmest Day in Winter (JavaScript)**

**→ Challenge: The Warmest Day in Winter (Java)**

**→ Challenge: The Warmest Day in Winter (PHP)**

**→ Challenge: One Sold-Out Item Stays (Python)**

**→ Challenge: One Sold-Out Item Stays (JavaScript)**

**→ Challenge: One Sold-Out Item Stays (Java)**

**→ Challenge: One Sold-Out Item Stays (PHP)**

### Lab 6.3 — Wrong Kind of Value

**→ Challenge: Why Is 9 Better Than 100? (Python)**

**→ Challenge: Why Is 9 Better Than 100? (JavaScript)**

**→ Challenge: Why Is 9 Better Than 100? (Java)**

**→ Challenge: Why Is 9 Better Than 100? (PHP)**

**→ Challenge: The Missing Paisa (Python)**

**→ Challenge: The Missing Paisa (JavaScript)**

**→ Challenge: The Missing Paisa (Java)**

**→ Challenge: The Missing Paisa (PHP)**

### Lab 6.4 — Shared and Remembered

**→ Challenge: One Booking Fills the Whole Hall (Python)**

**→ Challenge: One Booking Fills the Whole Hall (JavaScript)**

**→ Challenge: One Booking Fills the Whole Hall (Java)**

**→ Challenge: One Booking Fills the Whole Hall (PHP)**

**→ Challenge: It Works Only Once (Python)**

**→ Challenge: It Works Only Once (JavaScript)**

**→ Challenge: It Works Only Once (Java)**

**→ Challenge: It Works Only Once (PHP)**

**→ Challenge: Name the Family**

> [!try]
> Start a **bug diary** today. One line for each bug: the sign, the reason, the family. After twenty lines you will see that you always meet the same three families. Those are the ones that you check first from now on.

---

## Chapter 7 — Only a Complaint

> [!story]
> "It rides badly." That is all the customer says, and then the customer goes shopping. No noise, no place, no hint. Thara isn't angry. Thara knows the rules of a good bicycle: wheels round, brakes firm, chain tight. Thara checks **rule by rule**, and finds two problems that the customer hadn't even noticed.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Check the Rules, Not the Code | 7.1 |
| Hidden Expectations | 7.2 |
| Dirty Data | 7.3 |

### Lab 7.1 — Check the Rules, Not the Code

These programs have **several** bugs, and nobody tells you how many. Work like this:

1. Turn every rule of the task into one or two examples with their answers.
2. Run them all and write down which ones are wrong.
3. Take **one** wrong example and hunt it down (Chapter 3).
4. Repair it, then run **all** examples again. Bugs hide behind other bugs.
5. You are done when every rule is green, not when the complaint is gone.

**→ Challenge: The Angry Drivers (Python)**

**→ Challenge: The Angry Drivers (JavaScript)**

**→ Challenge: The Angry Drivers (Java)**

**→ Challenge: The Angry Drivers (PHP)**

### Lab 7.2 — Hidden Expectations

Many bugs are sentences that somebody thought and nobody wrote down:

| The hidden sentence | What the world does |
|---|---|
| "The list is sorted" | Somebody adds a late entry |
| "There is at least one item" | A new shop has none |
| "The end is after the start" | A night shift |
| "Names are unique" | Two people called Kumar |

Read a program and ask of each line: **what does it believe?** Then give it an input that breaks the belief.

**→ Challenge: The Room That Is Never Free (Python)**

**→ Challenge: The Room That Is Never Free (JavaScript)**

**→ Challenge: The Room That Is Never Free (Java)**

**→ Challenge: The Room That Is Never Free (PHP)**

**→ Challenge: A New Error After Your Fix**

### Lab 7.3 — Dirty Data

Data from people and files has spaces, empty lines, capital letters and missing fields. Clean it **once, at the door**, and the rest of the program may believe that it is clean.

**→ Challenge: The Report With Two Teas (Python)**

**→ Challenge: The Report With Two Teas (JavaScript)**

**→ Challenge: The Report With Two Teas (Java)**

**→ Challenge: The Report With Two Teas (PHP)**

---

## Chapter 8 — Tests That Catch

> [!story]
> Thara doesn't say "should be fine now". Every repaired bicycle goes over the bumpy road behind the workshop: fast, slow, with a full brake, with a heavy load. If something is loose, it falls off **there**, and not in front of the bus.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Red First | 8.1 |
| Think Like Somebody Who Wants to Break It | 8.2 |
| Let the Computer Search | 8.3 |

### Lab 8.1 — Red First

Every bug that you find becomes a test. The order matters: the test must be **red** before you repair, or you don't know that it sees the bug.

**→ Challenge: Test First or Repair First?**

### Lab 8.2 — Think Like Somebody Who Wants to Break It

| Ask for a list | Ask for a text | Ask for a number |
|---|---|---|
| Empty | Empty | 0 |
| One item | Only spaces | 1 |
| The same item twice | Capital letters | Negative |
| Already sorted, sorted backwards | A comma or a quote inside | Exactly on the limit, one more, one less |
| Longer than you think | Very long | Very large |

And one more question that nearly everybody forgets: **does the function change something that isn't its own?**

**→ Challenge: Trust No Sort (Python)**

**→ Challenge: Trust No Sort (JavaScript)**

**→ Challenge: Trust No Sort (Java)**

**→ Challenge: Trust No Sort (PHP)**

### Lab 8.3 — Let the Computer Search

For a clever, fast function write a second one that is slow, simple and surely right. Then let the computer compare them for a thousand inputs.

```python
def fast(n):                      # clever: the sum of 1 to n
    return n * n // 2

def slow(n):                      # simple: just count
    return sum(range(1, n + 1))

for n in range(100):
    if fast(n) != slow(n):
        print("first difference at", n, "- fast says", fast(n), "- right is", slow(n))
        break
```

The first difference is also the smallest example. You can follow it by hand in ten seconds: `n * n` should be `n * (n + 1)`.

**→ Challenge: The Machine That Finds the Smallest Bug (Python)**

**→ Challenge: The Machine That Finds the Smallest Bug (JavaScript)**

**→ Challenge: The Machine That Finds the Smallest Bug (Java)**

**→ Challenge: The Machine That Finds the Smallest Bug (PHP)**

---

## Chapter 9 — From an Empty File

> [!story]
> One day a customer brings no bicycle at all, only a wish: "I need something that carries milk cans." For a moment the workshop is very quiet. Then Thara draws, takes one wheel and one bar, and **pushes it across the yard**. It rolls. Then comes the second wheel. In the evening there is a cart. It began with something that rolled.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The First Thing That Rolls | 9.1 |
| State and Commands | 9.2 |
| The Wish That Comes Later | 9.3 |
| Big Problems in Small Helpers | 9.4 |

### Lab 9.1 — The First Thing That Rolls

An empty file is frightening because everything is possible. Make it small:

| Minute | What you do |
|---|---|
| 0 to 5 | Say the task back and write examples (Chapter 1) |
| 5 to 8 | What must the program **remember**? Write down the names |
| 8 to 10 | Write the function with a fixed answer that is right for one example. Run it |
| From 10 on | One more example works, run it, and so on |

You run the program every few minutes. If it breaks, it is in the lines that you have just written.

**→ Challenge: The First Ten Lines**

### Lab 9.2 — State and Commands

Lifts, games, printers, bank accounts and editors are the same program: **something that is remembered, and commands that change it.** From now on the editor is empty. Write the function with the name from the task, and as many helpers as you like.

**→ Challenge: The Delivery Robot (Python)**

**→ Challenge: The Delivery Robot (JavaScript)**

**→ Challenge: The Delivery Robot (Java)**

**→ Challenge: The Delivery Robot (PHP)**

**→ Challenge: A Text Editor With Undo (Python)**

**→ Challenge: A Text Editor With Undo (JavaScript)**

**→ Challenge: A Text Editor With Undo (Java)**

**→ Challenge: A Text Editor With Undo (PHP)**

### Lab 9.3 — The Wish That Comes Later

Real customers come back. Before you change your program, make sure that the old examples still run. Then ask: which part stays, and which **one** place has to change?

**→ Challenge: The Customer Calls Again (Python)**

**→ Challenge: The Customer Calls Again (JavaScript)**

**→ Challenge: The Customer Calls Again (Java)**

**→ Challenge: The Customer Calls Again (PHP)**

### Lab 9.4 — Big Problems in Small Helpers

If you don't know how to write a function, pretend that the hard part already exists: give it a name and call it. Then write that helper. Repeat until every helper is easy.

> [!ivlothaan]
> "How do I build a calculator?" is too big. "How do I read one number from this position?" is easy. Big programs are made of easy helpers with good names.

**→ Challenge: What Comes First? (Python)**

**→ Challenge: What Comes First? (JavaScript)**

**→ Challenge: What Comes First? (Java)**

**→ Challenge: What Comes First? (PHP)**

**→ Challenge: A Calculator That Knows the Rules (Python)**

**→ Challenge: A Calculator That Knows the Rules (JavaScript)**

**→ Challenge: A Calculator That Knows the Rules (Java)**

**→ Challenge: A Calculator That Knows the Rules (PHP)**

---

## Chapter 10 — Stuck, and Still Moving

> [!story]
> Sometimes Thara is stuck too. Then Thara puts the tool down, tells the bicycle what is wrong with it, aloud, and drinks a tea. The apprentice thought this was funny. Then the apprentice counted: seven times out of ten the answer came **before the tea was finished**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| The Ladder Out of the Hole | 10.1 |
| Help That Makes You Stronger | 10.2 |
| Thirty Minutes a Day | 10.3 |

### Lab 10.1 — The Ladder Out of the Hole

| Minute | Step |
|---|---|
| 0 | Read the task and the error once more, aloud |
| 5 | Make the example smaller |
| 10 | Print the values in the middle (Chapter 3) |
| 15 | Explain every line to a rubber duck, a friend or the wall |
| 20 | Take a break of five minutes and walk around |
| 25 | Read the official documentation of the one function that you don't trust |
| 35 | Take **one** hint, then go back to the code |
| 60 | Look at a solution, close it, write it again from nothing |

**→ Challenge: Twenty Minutes Without Progress**

### Lab 10.2 — Help That Makes You Stronger

| Help | Weak you | Strong you |
|---|---|---|
| A hint | After 2 minutes | After 20 minutes of honest work |
| A solution | Copy and go on | Compare, close, write it again tomorrow |
| An AI assistant | "Write it for me" | "Here is my code that works. What would you do better, and why?" |
| Documentation | "Too long" | The first example on the page, run it, change it |

**→ Challenge: When Is Help Allowed?**

### Lab 10.3 — Thirty Minutes a Day

Skill comes back only if you use it again after you have nearly forgotten it. On the roadmap page you find **Today's drill**: one bug to repair, one program to build, and one exercise to repeat that you solved some days ago. If you solved it, you should be able to write it again from an empty editor.

| Day | Plan |
|---|---|
| Monday to Friday | Today's drill, 30 minutes, no help |
| Saturday | Two hours on your own project, no help |
| Sunday | Read your bug diary, then rest |

> [!try]
> Choose something small that **you** would use: a list of who owes you money, a timer for tea, a quiz for your exam. Build it from an empty file on your own PC. Nobody has a solution for it, and that is the point.

---

## Chapter 11 — The Solo Exam

> [!story]
> Thara puts the key of the workshop on the table and says: "I'm away for a week." The apprentice looks at the row of bicycles, at the empty chair, at the tools. Then the apprentice takes the first bicycle, turns the pedal slowly, and **listens**.

**What you will learn in this chapter:**

| Idea | Lab |
|---|---|
| Repair Two Programs | 11.1 |
| Build Two Programs | 11.2 |
| What You Can Do Now | 11.3 |

### Lab 11.1 — Repair Two Programs

No hints and no solutions here. Plan 90 minutes for each lab, with paper. Close every other tab. The tests tell you which rule is broken, but not why.

**→ Challenge: Exam 1: The Wallet (Python)**

**→ Challenge: Exam 1: The Wallet (JavaScript)**

**→ Challenge: Exam 1: The Wallet (Java)**

**→ Challenge: Exam 1: The Wallet (PHP)**

**→ Challenge: Exam 2: The Lost Van (Python)**

**→ Challenge: Exam 2: The Lost Van (JavaScript)**

**→ Challenge: Exam 2: The Lost Van (Java)**

**→ Challenge: Exam 2: The Lost Van (PHP)**

### Lab 11.2 — Build Two Programs

Start with the examples and the question "what must it remember?".

**→ Challenge: Exam 3: Lines That Fit (Python)**

**→ Challenge: Exam 3: Lines That Fit (JavaScript)**

**→ Challenge: Exam 3: Lines That Fit (Java)**

**→ Challenge: Exam 3: Lines That Fit (PHP)**

**→ Challenge: Exam 4: The Garden That Grows (Python)**

**→ Challenge: Exam 4: The Garden That Grows (JavaScript)**

**→ Challenge: Exam 4: The Garden That Grows (Java)**

**→ Challenge: Exam 4: The Garden That Grows (PHP)**

### Lab 11.3 — What You Can Do Now

| You can | You proved it in |
|---|---|
| Say what a program does without running it | Chapter 2 |
| Find a bug from one complaint | Chapters 3, 6 and 7 |
| Read any error message | Chapter 4 |
| Look inside a running program | Chapter 5 |
| Prove that code is right | Chapter 8 |
| Build a program from nothing and change it later | Chapters 9 and 11 |

Didn't pass everything? Then you know exactly what to train. Do the chapter again, wait three days, and take the exam once more.

> [!tip]
> **Now** an AI assistant is a tool for you and not a crutch, because you can tell when it is wrong. That is the next and last stage of your roadmap.
