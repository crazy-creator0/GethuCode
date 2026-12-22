# Java Lab

## Chapter 1 — First Light

> [!story] Meet Selvi
> Selvi runs a small parcel office in Madurai. Every box on Selvi's shelf has a label **and** a size. A number box holds numbers, a name box holds names. Before a parcel leaves, it goes over a checking counter. If something is wrong, it is caught there and not on the road.
> That is Java in one picture. Boxes have a **type**, and a checker called the **compiler** reads your whole program before it runs.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The notice board | `println`, `print`, `printf` | 1.1 |
| Labelled boxes | variables | 1.2 |
| The size of a box | types | 1.3 |
| Working out the bill | arithmetic | 1.4 |
| Writing on stickers | strings | 1.5 |
| A rule everyone can use | methods | 1.6 |
| Asking the customer | `Scanner` input | 1.7 |

> [!tip] How to use this page
> Every Java box has a **▶ Run** button. It is real Java: your code is compiled and then runs here in the browser. You see it move **one line at a time**, with the boxes in memory next to it. The first run takes a few seconds, because the compiler has to load. Change the code and run it again.

---

### Lab 1.1 — The Notice Board: `println`

This is a complete Java program:

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("The parcel office is open!");
    }
}
```

It looks like a lot for one line of text. Here is what each part does:

| Part | Meaning |
|---|---|
| `public class Main { }` | the building. All Java code lives inside a class |
| `public static void main(String[] args) { }` | the front door. Java always starts here |
| `System.out.println(...);` | write one line on the notice board |
| `;` | the full stop. Every instruction ends with one |

> [!ivlothaan]
> A class around it, a `main` to start in, and instructions that end with `;`. That frame is the same in every program, so you will soon stop noticing it.

**On this page you may leave the frame out.** Short examples show only the lines that matter, and we add the class and `main` for you before running:

```java
System.out.println("Parcel 1");
System.out.println("Parcel 2");
```

**Three ways to print:**

```java
System.out.println("a whole line");
System.out.print("no new line, ");
System.out.print("so this stays on the same line");
System.out.println();
System.out.printf("%s weighs %.1f kg%n", "Box A", 2.5);
```

| Tool | Use it for |
|---|---|
| `println(x)` | one line, then go to the next line |
| `print(x)` | write and stay on the same line |
| `printf(pattern, values...)` | fill values into a pattern |

The marks in a `printf` pattern are slots:

| Slot | Takes | Example | Prints |
|---|---|---|---|
| `%s` | anything, as text | `printf("%s", "Salem")` | `Salem` |
| `%d` | a whole number | `printf("%d", 42)` | `42` |
| `%.2f` | a decimal number, 2 places | `printf("%.2f", 3.14159)` | `3.14` |
| `%5d` / `%-8s` | a fixed width, right or left | `printf("%5d", 42)` | `   42` |
| `%n` | a new line | `printf("ok%n")` | `ok` |
| `%%` | a real percent sign | `printf("5%%")` | `5%` |

**Notes for people** start with `//`. Java skips them:

```java
// This line is only for you
System.out.println("Java reads this"); // and skips this part
/* This kind
   can span many lines */
```

> [!mistake]
> - `system.out.println` fails. Capital letters matter: it is `System`, with a big S.
> - A missing `;` at the end of a line. The checker says `';' expected` and points to the place.
> - Text in single quotes: `'hello'`. Text needs double quotes `"hello"`. Single quotes are for one character only.

> [!try]
> Print your name, your city and your favourite number on one line with a single `printf`.

---

### Lab 1.2 — Variables: Boxes with Labels

A variable is a box with three things: a **type** (what may go in), a **name** (the label) and a **value** (what is inside).

```java
int parcels = 12;
String city = "Madurai";
System.out.println(city + " has " + parcels + " parcels");
```

> [!analogy]
> `int parcels = 12;` reads: "make a box for whole numbers, label it `parcels`, put 12 in it."

You write the type **once**, when you make the box. After that you use only the name:

```java
int parcels = 12;
parcels = parcels + 5;
System.out.println(parcels);
parcels += 3;
System.out.println(parcels);
parcels++;
System.out.println(parcels);
```

| Short form | Same as |
|---|---|
| `x += 3` | `x = x + 3` |
| `x -= 3`, `x *= 3`, `x /= 3` | the same idea with minus, times, divide |
| `x++` | `x = x + 1` |
| `x--` | `x = x - 1` |

**A box you may not change** gets the word `final`. Fixed values are often written in capitals:

```java
final double RATE_PER_KG = 40.0;
double kg = 2.5;
System.out.println("Bill: " + RATE_PER_KG * kg);
```

**Let Java work out the type** with `var`. The box still has a type, you just did not have to write it:

```java
var shelf = "A3";
var count = 7;
System.out.println(shelf + " holds " + count);
```

**Swapping two boxes** needs a third one. If you write `a = b` first, the old value of `a` is gone:

```java
int a = 1;
int b = 2;
int spare = a;
a = b;
b = spare;
System.out.println(a + " " + b);
```

**Good names** make code easy to read:

| Rule | Good | Not good |
|---|---|---|
| Start small, each new word gets a capital | `totalWeight` | `total_weight`, `TotalWeight` |
| Say what is inside | `parcelCount` | `x1` |
| No spaces, do not start with a digit | `shelf2` | `2shelf` |

> [!mistake]
> - `int count = 5; int count = 6;` You cannot make the same box twice. Write `count = 6;` the second time.
> - `int n; System.out.println(n);` An empty box may not be read. Java says *might not have been initialized*.
> - `=` is not "equals". It means "put the right side into the box on the left".

**→ Challenge: Open the Counter**

**→ Challenge: Swap the Shelves**

---

### Lab 1.3 — Types: What Fits in the Box?

These five cover almost all of your work:

| Type | Holds | Example |
|---|---|---|
| `int` | whole numbers up to about 2 billion | `int age = 21;` |
| `double` | numbers with a decimal point | `double kg = 2.5;` |
| `boolean` | only `true` or `false` | `boolean paid = true;` |
| `char` | exactly one character | `char gate = 'B';` |
| `String` | text of any length | `String name = "Anbu";` |

```java
int age = 21;
double kg = 2.5;
boolean paid = true;
char gate = 'B';
String name = "Anbu";
System.out.println(name + " " + age + " " + kg + " " + paid + " " + gate);
```

**The checking counter at work.** This one fails on purpose. Run it and read the message:

```java
// fails on purpose
int parcels = "twelve";
System.out.println(parcels);
```

Nothing was printed at all. The compiler read the program, found text going into a number box, and stopped **before** the first line ran.

> [!ivlothaan]
> The type is a promise. The compiler checks every promise before the program starts, so a whole family of mistakes never reaches your users.

**Changing one type into another:**

```java
int n = 7;
double wide = n;
System.out.println(wide);

double price = 9.99;
int cut = (int) price;
System.out.println(cut);

int fromText = Integer.parseInt("42");
double kgFromText = Double.parseDouble("2.5");
String asText = String.valueOf(42);
System.out.println(fromText + 1);
System.out.println(kgFromText + 1);
System.out.println(asText + 1);
```

| From → to | How | Watch out |
|---|---|---|
| `int` → `double` | happens by itself | always safe |
| `double` → `int` | `(int) x` | the decimals are **cut off**, not rounded |
| `double` → nearest whole | `(int) Math.round(x)` | `Math.round` gives a `long` |
| `String` → `int` | `Integer.parseInt(s)` | `"12a"` crashes with `NumberFormatException` |
| anything → `String` | `String.valueOf(x)` or `"" + x` | always safe |

> [!analogy]
> Going from a small box to a big box is free. Going from a big box to a small box can lose something, so you must sign for it with `(int)`.

> [!mistake]
> `int price = 9.99;` fails with *possible lossy conversion from double to int*. Either make the box a `double`, or say you accept the loss: `(int) 9.99`.

> [!try]
> Guess first, then run: what does `(int) 9.99` give? And `(int) -9.99`?

---

### Lab 1.4 — Arithmetic: Working Out the Bill

```java
System.out.println(17 + 5);
System.out.println(17 - 5);
System.out.println(17 * 5);
System.out.println(17 / 5);
System.out.println(17 % 5);
System.out.println(17 / 5.0);
```

Look at the fourth line. `17 / 5` gives `3`, not `3.4`.

> [!ivlothaan]
> Whole number divided by whole number gives a whole number. The rest is thrown away. If **one** side has a decimal point, you get a decimal answer.

`/` and `%` belong together. One gives how many full boxes, the other what is left over:

```java
int books = 17;
int perBox = 5;
System.out.println("Full boxes: " + books / perBox);
System.out.println("Left over: " + books % perBox);
```

**Real uses of `%`:**

| Question | Code |
|---|---|
| Is it even? | `n % 2 == 0` |
| What is the last digit? | `n % 10` |
| Minutes after the full hours? | `minutes % 60` |
| Every third customer? | `number % 3 == 0` |

**The order is the one from school**: brackets first, then `* / %`, then `+ -`:

```java
System.out.println(2 + 3 * 4);
System.out.println((2 + 3) * 4);
```

**An honest average.** The casts matter here:

```java
int total = 7;
int count = 2;
System.out.println(total / count);
System.out.println((double) total / count);
System.out.println((double) (total / count));
```

The last line converts too late: the division has already thrown the half away.

**The `Math` toolbox:**

| Tool | Example | Result |
|---|---|---|
| `Math.max(a, b)` / `Math.min(a, b)` | `Math.max(3, 8)` | `8` |
| `Math.abs(x)` | `Math.abs(-5)` | `5` |
| `Math.pow(a, b)` | `Math.pow(2, 3)` | `8.0` |
| `Math.sqrt(x)` | `Math.sqrt(49)` | `7.0` |
| `Math.round(x)` | `Math.round(2.6)` | `3` |
| `Math.ceil(x)` / `Math.floor(x)` | `Math.ceil(2.1)` | `3.0` |

```java
double kg = 2.1;
System.out.println(Math.ceil(kg));
System.out.println((int) Math.ceil(kg) * 40);
System.out.println(Math.max(3, 8) + Math.abs(-5));
```

> [!mistake]
> - `1 / 2 * 100` is `0`. The `1 / 2` happens first and gives 0. Write `100 * 1 / 2` or `1.0 / 2 * 100`.
> - `5 / 0` crashes with `ArithmeticException`. But `5.0 / 0` gives `Infinity` and does not crash.

**→ Challenge: Boxes and Leftovers**

**→ Challenge: Honest Average**

**→ Challenge: Clock Maker**

---

### Lab 1.5 — Strings: Writing on Stickers

A `String` is text. `+` glues text together, also with numbers:

```java
String name = "Anbu";
int number = 7;
System.out.println("Parcel " + number + " for " + name);
System.out.println("1" + 1);
System.out.println(1 + 1 + "1");
```

Java goes from left to right. As soon as one side is text, `+` means glue.

**Every string has tools.** You reach them with a dot:

```java
String s = "Madurai";
System.out.println(s.length());
System.out.println(s.toUpperCase());
System.out.println(s.charAt(0));
System.out.println(s.substring(0, 3));
System.out.println(s.substring(3));
System.out.println(s.contains("dur"));
System.out.println(s.indexOf("r"));
System.out.println(s.replace("a", "o"));
```

Positions start at **0**. In `substring(from, to)` the letter at `to` is **not** included:

```text
 M   a   d   u   r   a   i
 0   1   2   3   4   5   6        length() is 7, the last position is 6
```

| Tool | Gives | Example | Result |
|---|---|---|---|
| `length()` | how many characters | `"Salem".length()` | `5` |
| `charAt(i)` | one character | `"Salem".charAt(1)` | `'a'` |
| `substring(a, b)` | a piece | `"Salem".substring(1, 3)` | `"al"` |
| `strip()` | no spaces at the ends | `"  hi ".strip()` | `"hi"` |
| `toUpperCase()` / `toLowerCase()` | big / small letters | `"Hi".toLowerCase()` | `"hi"` |
| `contains(x)` / `startsWith(x)` / `endsWith(x)` | true or false | `"a.png".endsWith(".png")` | `true` |
| `indexOf(x)` | position, or -1 | `"abc".indexOf("z")` | `-1` |
| `replace(a, b)` | a swapped copy | `"a-b".replace("-", " ")` | `"a b"` |
| `repeat(n)` | the same text n times | `"=".repeat(5)` | `"====="` |
| `isEmpty()` / `isBlank()` | nothing / nothing but spaces | `"  ".isBlank()` | `true` |

**A string never changes.** The tools give you a **new** string:

```java
String name = "  selvi ";
name.strip();
System.out.println("[" + name + "]");
name = name.strip();
System.out.println("[" + name + "]");
```

> [!ivlothaan]
> Calling the tool is not enough. Catch the answer: `name = name.strip();`

**Filling a pattern** works like `printf`, but gives you the text back:

```java
String label = "%s | %05d | %.1f kg".formatted("Anbu", 42, 2.55);
System.out.println(label);
```

> [!mistake] The most famous Java mistake
> Never compare text with `==`. It asks "is it the same **object**?", not "is it the same **text**?".

```java
String saved = "A7";
String typed = new String("A7");
System.out.println(saved == typed);
System.out.println(saved.equals(typed));
System.out.println("a7".equalsIgnoreCase(typed));
```

> [!analogy]
> Two stickers both say "A7". `==` asks whether it is one and the same sticker. `equals` reads what is written on them.

**→ Challenge: Clean Label**

**→ Challenge: Name Tag**

**→ Challenge: Same Pickup Code**

---

### Lab 1.6 — Methods: A Rule Everyone Can Use

A method is a rule with a name. You write it once and use it as often as you like:

```java
static int fare(int kg) {
    return 30 + kg * 12;
}

System.out.println(fare(1));
System.out.println(fare(5));
```

Read the first line from left to right:

| Part | Meaning |
|---|---|
| `static` | belongs to the class, so `main` can call it directly |
| `int` | the type of the answer |
| `fare` | the name |
| `(int kg)` | what you must hand in, with its type |
| `return ...;` | hand back the answer and leave the method |

> [!ivlothaan]
> Types on the way in, a type on the way out, `return` for the answer. That is a method.

**In a full program**, methods stand next to `main`, not inside it:

```java
public class Main {
    static String greet(String name) {
        return "Vanakkam, " + name + "!";
    }

    public static void main(String[] args) {
        String text = greet("Anbu");
        System.out.println(text);
    }
}
```

**No answer to give? Use `void`:**

```java
static void line(int width) {
    System.out.println("-".repeat(width));
}

line(12);
System.out.println("  PARCELS");
line(12);
```

**More than one input, and rules that use rules:**

```java
static int area(int width, int height) {
    return width * height;
}

static int paintCost(int width, int height) {
    return area(width, height) * 3;
}

System.out.println(paintCost(4, 5));
```

**Same name, different inputs.** Java picks the one that fits. This is called *overloading*:

```java
static int bill(int kg) {
    return bill(kg, 40);
}

static int bill(int kg, int rate) {
    return kg * rate;
}

System.out.println(bill(3));
System.out.println(bill(3, 50));
```

**A method gets a copy of a simple value.** Changing it inside does not touch the box outside:

```java
static void addFive(int n) {
    n = n + 5;
    System.out.println("inside: " + n);
}

int weight = 10;
addFive(weight);
System.out.println("outside: " + weight);
```

> [!mistake]
> - `missing return statement`: at least one way through your method ends without a `return`.
> - Printing instead of returning. The exercises check what you **return**.
> - `fare("5")` for a method that wants an `int`. The checker says *incompatible types*.

**→ Challenge: Delivery Fare**

**→ Challenge: Two Helpers**

---

### Lab 1.7 — Input: Asking the Customer

`Scanner` reads what someone types. The grey `// input:` lines below are what we type for you. Change them and run again:

```java
// input: Anbu
import java.util.Scanner;

Scanner in = new Scanner(System.in);
System.out.print("Your name? ");
String name = in.nextLine();
System.out.println("Vanakkam, " + name);
```

**Numbers come in as text.** Read the whole line, clean it, and convert it:

```java
// input: 4
// input: 2.5
import java.util.Scanner;

Scanner in = new Scanner(System.in);
int count = Integer.parseInt(in.nextLine().strip());
double kg = Double.parseDouble(in.nextLine().strip());
System.out.println("Total: " + count * kg + " kg");
```

| Tool | Reads |
|---|---|
| `nextLine()` | the whole line as text |
| `next()` | one word |
| `nextInt()` / `nextDouble()` | one number |
| `hasNextLine()` / `hasNextInt()` | is there more? true or false |

> [!mistake] The skipped question
> `nextInt()` takes the number but leaves the "Enter" behind. The next `nextLine()` finds that Enter and gives back empty text. The easy way out: always read with `nextLine()` and convert it yourself, as above.

> [!try]
> Ask for a name and an age. Print how old that person will be in 10 years.

**→ Challenge: Weighing Machine**

---

#### Go deeper: Numbers and text

#### Whole numbers have a size limit

```java
int max = Integer.MAX_VALUE;
System.out.println(max);
System.out.println(max + 1);
long big = 3_000_000_000L;
System.out.println(big);
```

An `int` that gets too large jumps to the other end without any warning. This is called *overflow*. For large counts, money in paise or times in milliseconds, use `long`. A long number ends with `L`.

| Type | Size | Range |
|---|---|---|
| `byte` | 8 bits | -128 to 127 |
| `short` | 16 bits | about ±32 thousand |
| `int` | 32 bits | about ±2.1 billion |
| `long` | 64 bits | about ±9 quintillion |
| `float` | 32 bits | about 7 good digits |
| `double` | 64 bits | about 15 good digits |

If a wrong total would be dangerous, ask Java to crash instead of jumping: `Math.addExact(a, b)`.

#### Why 0.1 + 0.2 is not 0.3

```java
System.out.println(0.1 + 0.2);
System.out.println(0.1 + 0.2 == 0.3);
System.out.println(Math.abs(0.1 + 0.2 - 0.3) < 0.000001);
```

A `double` stores numbers in base 2, and 0.1 has no exact form there, just as 1/3 has no exact form in decimals. For measurements that is fine. For **money** use whole paise in a `long`, or `BigDecimal`:

```java
import java.math.BigDecimal;

BigDecimal a = new BigDecimal("0.1");
BigDecimal b = new BigDecimal("0.2");
System.out.println(a.add(b));
```

Give `BigDecimal` a text, not a double: `new BigDecimal(0.1)` copies the error into it.

#### A char is a number inside

```java
char c = 'a';
System.out.println((int) c);
System.out.println((char) (c + 1));
System.out.println('7' - '0');
System.out.println(Character.isDigit('7') + " " + Character.isLetter('7'));
System.out.println(Character.toUpperCase(c));
```

`c + 1` is a number, so you cast it back with `(char)`. `'7' - '0'` is the usual trick to turn a digit into its number.

#### Text over many lines, and gluing in a loop

```java
String sticker = """
    To: Anbu
    City: Salem
    """;
System.out.print(sticker);

StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) {
    sb.append(i).append(' ');
}
System.out.println(sb.toString().strip());
```

`"""` starts a **text block**. `StringBuilder` is one box that grows. With `+=` in a long loop Java would copy the whole text on every lap.

| Escape | Means |
|---|---|
| `\n` | new line |
| `\t` | tab |
| `\"` | a double quote inside text |
| `\\` | one backslash |

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Why is `String` immutable? | It can be shared safely, used as a map key and kept in a pool |
| `==` or `equals`? | `==` compares the object, `equals` compares the content |
| `int` or `Integer`? | `int` is the plain number. `Integer` is an object and can be `null` |
| Is Java compiled or interpreted? | Both: `javac` makes bytecode, and the JVM runs it and compiles the busy parts again |

**→ Challenge: Paise, Not Rupees**

**→ Challenge: Middle Letters**

---

### Synthesis Project — The Parcel Sticker

You will build a method that draws a sticker with a frame that fits the text:

```text
+--------------+
| ANBU / SALEM |
+--------------+
```

Here is the plan in small steps. Run it and watch each box fill up:

```java
String name = " anbu ";
String city = "Salem";
String middle = "| " + name.strip().toUpperCase() + " / " + city.toUpperCase() + " |";
String edge = "+" + "-".repeat(middle.length() - 2) + "+";
System.out.println(edge);
System.out.println(middle);
System.out.println(edge);
```

In the challenge, put this in a method and **return** the lines joined with `"\n"`.

**→ Challenge: Price Board Row**

**→ Challenge: Parcel Sticker**

---

### Spot the Bug

> [!tip] Why this matters
> AI tools write Java fast, and they write bugs just as fast. The person who can read the code and point at the wrong line stays valuable. Each chapter ends with one small broken program.

**→ Challenge: Spot the Bug: The Free Discount**

---

**→ Challenge: Chapter 1 Knowledge Check — First Light**

## Chapter 2 — Decisions and Loops

> [!story] The office gets busy
> By nine there is a queue at Selvi's counter. "Too heavy? Then two helpers." "Has an ID? Hand it over." "Next, please. Next, please."
> Deciding is `if`. Doing the same thing again is a **loop**. Nearly every program is made of these two.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Heavy or light? | `if`, `else if`, `else` | 2.1 |
| Two questions at once | `&&`, `\|\|`, `!`, `? :` | 2.2 |
| Which question comes first? | nested and guard checks | 2.2B |
| Ten parcels, ten labels | `for` | 2.3 |
| Counting and totals | loop patterns | 2.3B |
| Rows and columns | loops inside loops | 2.3C |
| Until the queue is empty | `while`, `break`, `continue` | 2.4 |
| One counter per kind | `switch` | 2.5 |

---

### Lab 2.1 — Choosing: `if` and `else`

```java
int kg = 28;
if (kg > 25) {
    System.out.println("Heavy: call a second helper");
} else {
    System.out.println("One person can carry it");
}
```

The question goes in round brackets. The answer must be `true` or `false`. The lines for each case go in curly brackets.

**More than two cases** use `else if`. Java tries them from top to bottom and takes the **first** one that fits:

```java
int kg = 12;
String size;
if (kg <= 5) {
    size = "small";
} else if (kg <= 15) {
    size = "medium";
} else if (kg <= 25) {
    size = "large";
} else {
    size = "extra large";
}
System.out.println(kg + " kg is " + size);
```

> [!ivlothaan]
> From top to bottom, the first match wins, the rest is skipped. `else` catches everything that is left.

**The comparing signs:**

| Sign | Asks |
|---|---|
| `==` / `!=` | equal / not equal (for numbers, `char` and `boolean`) |
| `<` / `<=` | smaller / smaller or equal |
| `>` / `>=` | bigger / bigger or equal |
| `a.equals(b)` | the same text |

```java
String city = "salem";
if (city.equals("Salem")) {
    System.out.println("exact match");
} else if (city.equalsIgnoreCase("Salem")) {
    System.out.println("same city, different capitals");
}
```

> [!mistake]
> - A semicolon after the question: `if (kg > 25);`. That is an empty instruction, so the block below it **always** runs.
> - `if (kg = 25)`: one `=` puts a value in, two `==` compare. Java refuses this one for you.
> - The wrong order. With `if (kg <= 25)` first, a 3 kg parcel is called "large" and never reaches "small".
> - Leaving out the `{ }`. Then only the **first** line belongs to the `if`.

**→ Challenge: Hot, Cold or Zero**

**→ Challenge: Weight Class**

---

### Lab 2.2 — Two Questions at Once

| Sign | Read it as | True when |
|---|---|---|
| `a && b` | a **and** b | both are true |
| `a \|\| b` | a **or** b | at least one is true |
| `!a` | **not** a | a is false |

```java
boolean hasId = true;
boolean paid = false;
System.out.println(hasId && paid);
System.out.println(hasId || paid);
System.out.println(!paid);
```

**Is it between two values?** You must ask twice:

```java
int hour = 11;
if (hour >= 9 && hour < 17) {
    System.out.println("Counter is open");
}
if (hour < 9 || hour >= 17) {
    System.out.println("Counter is closed");
}
```

**Java stops as soon as the answer is clear.** That protects you:

```java
int boxes = 0;
int kg = 40;
if (boxes > 0 && kg / boxes > 10) {
    System.out.println("Heavy boxes");
} else {
    System.out.println("Nothing to divide");
}
```

`boxes > 0` is false, so Java never tries `kg / boxes`. Without that first check the program would crash.

**A short choice** fits on one line with `? :`

```java
int count = 1;
String word = count == 1 ? "parcel" : "parcels";
System.out.println(count + " " + word);
```

> [!ivlothaan]
> `question ? answerIfTrue : answerIfFalse`. Use it to pick a **value**. For anything longer, use `if`.

**A yes/no method** returns the question itself. No `if` needed:

```java
static boolean isLeap(int year) {
    return year % 400 == 0 || year % 4 == 0 && year % 100 != 0;
}

System.out.println(isLeap(2028));
System.out.println(isLeap(1900));
System.out.println(isLeap(2000));
```

`&&` is worked out before `||`, the same way `*` comes before `+`. When you mix them, brackets help the next reader.

> [!mistake]
> - `9 <= hour < 17` works in maths and in Python, but not in Java. Write `hour >= 9 && hour < 17`.
> - `if (paid == true)`. Just write `if (paid)`.

**→ Challenge: Leap Year**

---

### Lab 2.2B — Which Question Comes First?

Some checks only make sense after another one. You can put an `if` inside an `if`:

```java
boolean hasId = true;
int due = 40;
if (hasId) {
    if (due > 0) {
        System.out.println("Pay Rs " + due);
    } else {
        System.out.println("Here you go");
    }
} else {
    System.out.println("Bring your ID");
}
```

It works, but three or four levels are hard to read. In a method you can turn it around: **deal with the problems first and leave early.**

```java
static String pickup(boolean hasId, int due) {
    if (!hasId) return "Bring your ID";
    if (due > 0) return "Pay Rs " + due;
    return "Here you go";
}

System.out.println(pickup(false, 40));
System.out.println(pickup(true, 40));
System.out.println(pickup(true, 0));
```

> [!analogy]
> A good guard at the gate says no quickly. Whoever gets past all the checks is fine.

**The best so far.** To find the biggest of a few values, remember one and let the others challenge it:

```java
int a = 4, b = 9, c = 7;
int best = a;
if (b > best) best = b;
if (c > best) best = c;
System.out.println(best);
```

Remember this shape. With a loop it works for a million values.

> [!mistake]
> Two separate `if`s and `if / else if` are different. With separate `if`s **every** question is asked. With `else if` Java stops at the first yes.

**→ Challenge: Pickup Gate**

**→ Challenge: Heaviest of Three**

---

### Lab 2.3 — Repeating: `for`

```java
for (int i = 1; i <= 4; i++) {
    System.out.println("Label " + i);
}
```

The brackets hold three parts:

| Part | Here | When it runs |
|---|---|---|
| start | `int i = 1` | once, at the beginning |
| question | `i <= 4` | before every lap. If it is false, the loop ends |
| step | `i++` | after every lap |

What happens on each lap:

| Lap | `i` | Question | Prints |
|---|---|---|---|
| 1 | 1 | 1 <= 4, yes | Label 1 |
| 2 | 2 | 2 <= 4, yes | Label 2 |
| 3 | 3 | 3 <= 4, yes | Label 3 |
| 4 | 4 | 4 <= 4, yes | Label 4 |
| end | 5 | 5 <= 4, no | nothing |

> [!ivlothaan]
> Start; question; step. If you can say those three out loud, you can write any `for` loop.

**Change the start, the end or the step:**

```java
for (int i = 0; i < 3; i++) System.out.print(i + " ");
System.out.println("| from 0");
for (int i = 5; i >= 1; i--) System.out.print(i + " ");
System.out.println("| backwards");
for (int i = 0; i <= 20; i += 5) System.out.print(i + " ");
System.out.println("| in steps of 5");
```

**Walking through a text**, one letter at a time:

```java
String city = "Salem";
for (int i = 0; i < city.length(); i++) {
    System.out.println(i + " = " + city.charAt(i));
}
```

**For-each**: when you want every item and do not need the position:

```java
String[] queue = {"Anbu", "Raj", "Meena"};
for (String name : queue) {
    System.out.println("Next: " + name);
}
for (char c : "Ooty".toCharArray()) {
    System.out.print(c + "-");
}
System.out.println();
```

> [!mistake] Off by one
> - `i <= text.length()` goes one step too far and crashes with `StringIndexOutOfBoundsException`. Positions go from 0 to `length() - 1`, so use `<`.
> - A `;` directly after the `for (...)`. The loop then repeats *nothing*, and your block runs once.

---

### Lab 2.3B — Four Loop Patterns You Will Use Forever

**1. Add up.** Start at 0 outside the loop:

```java
int total = 0;
for (int i = 1; i <= 5; i++) {
    total += i;
}
System.out.println("Total " + total);
```

| Lap | `i` | `total` before | `total` after |
|---|---|---|---|
| 1 | 1 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 3 | 3 | 6 |
| 4 | 4 | 6 | 10 |
| 5 | 5 | 10 | 15 |

**2. Count what fits.** Add 1 only when the question says yes:

```java
String word = "banana";
int found = 0;
for (int i = 0; i < word.length(); i++) {
    if (word.charAt(i) == 'a') found++;
}
System.out.println("Letters a: " + found);
```

**3. Search.** Stop as soon as you know:

```java
static int firstDigitAt(String s) {
    for (int i = 0; i < s.length(); i++) {
        if (Character.isDigit(s.charAt(i))) return i;
    }
    return -1;
}

System.out.println(firstDigitAt("shelf 42"));
System.out.println(firstDigitAt("no number"));
```

The `return -1` stands **after** the loop. Only when every lap is done do you know that nothing was there.

**4. Build something new.** Start empty and add piece by piece:

```java
String word = "tea";
String back = "";
for (int i = word.length() - 1; i >= 0; i--) {
    back += word.charAt(i);
}
System.out.println(back);
```

> [!ivlothaan]
> A box **before** the loop, a change **inside** it, the answer **after** it. All four patterns have this shape.

> [!mistake]
> Making the box inside the loop: `for (...) { int total = 0; ... }`. It is new on every lap, so the total never grows.

**→ Challenge: Token Total**

**→ Challenge: Even Tokens**

**→ Challenge: Mirror Text**

**→ Challenge: Vowel Counter**

---

### Lab 2.3C — Loops Inside Loops: Rows and Columns

The outer loop picks a row. The inner loop walks across that row, from start to end, every time:

```java
for (int row = 1; row <= 3; row++) {
    for (int col = 1; col <= 4; col++) {
        System.out.print(row * col + "\t");
    }
    System.out.println();
}
```

> [!analogy]
> It is like a clock. The minute hand goes all the way round before the hour hand moves one step.

**Stacked boxes.** The inner loop can depend on the row:

```java
int height = 4;
for (int row = 1; row <= height; row++) {
    for (int i = 0; i < row; i++) {
        System.out.print("#");
    }
    System.out.println();
}
```

| Row | Boxes |
|---|---|
| 1 | `#` |
| 2 | `##` |
| 3 | `###` |
| 4 | `####` |

When a row is just one letter many times, `repeat` replaces the inner loop:

```java
int height = 3;
for (int row = 1; row <= height; row++) {
    System.out.println(" ".repeat(height - row) + "#".repeat(2 * row - 1));
}
```

> [!mistake]
> Using `i` for both loops. Java will not let you make the same box twice. Good names such as `row` and `col` keep you safe.

> [!try]
> Turn the stairs upside down: 4 boxes in the first row, 1 in the last.

**→ Challenge: Stacked Boxes**

---

### Lab 2.4 — Repeating Until: `while`

Use `for` when you know how often. Use `while` when you only know **when to stop**:

```java
int load = 100;
int trips = 0;
while (load > 0) {
    load -= 30;
    trips++;
}
System.out.println(trips + " trips");
```

**Taking a number apart**, digit by digit, from the right:

```java
int n = 4072;
while (n > 0) {
    System.out.println("digit " + n % 10);
    n /= 10;
}
```

**`do ... while`** runs the block first and asks afterwards, so it runs at least once:

```java
int tries = 0;
do {
    tries++;
    System.out.println("Try " + tries);
} while (tries < 3);
```

**Leaving early and skipping:**

```java
int[] weights = {4, 0, 9, -1, 7};
int total = 0;
for (int w : weights) {
    if (w == 0) continue;
    if (w < 0) break;
    total += w;
}
System.out.println(total);
```

| Word | Does |
|---|---|
| `continue` | skip the rest of **this lap** and go to the next one |
| `break` | leave the loop **completely** |
| `return` | leave the whole method |

**"Read until the end word"** is a very common shape:

```java
// input: 12
// input: 30
// input: stop
import java.util.Scanner;

Scanner in = new Scanner(System.in);
int sum = 0;
while (true) {
    String line = in.nextLine();
    if (line.equals("stop")) break;
    sum += Integer.parseInt(line);
}
System.out.println("Sum " + sum);
```

> [!mistake] The loop that never ends
> If nothing inside the loop changes the question, it runs forever. We stop it for you here, but on your computer you press **Ctrl + C**. Always ask: *which line brings me closer to the end?*

**→ Challenge: Digit Sum**

**→ Challenge: Prime Check**

---

### Lab 2.5 — One Counter per Kind: `switch`

When you compare **one value** with many fixed values, `switch` is easier to read than a long `if` chain:

```java
int day = 6;
String name = switch (day) {
    case 1 -> "Monday";
    case 2 -> "Tuesday";
    case 6, 7 -> "Weekend";
    default -> "Another day";
};
System.out.println(name);
```

> [!ivlothaan]
> `case value -> answer;`. Many values share one line with commas. `default` catches the rest. The whole switch **is** a value, so it ends with `;`.

**A case with several steps** gets curly brackets, and `yield` hands back the answer:

```java
String kind = "express";
int kg = 3;
int price = switch (kind) {
    case "normal" -> kg * 40;
    case "express" -> {
        int base = kg * 40;
        yield base + 100;
    }
    default -> 0;
};
System.out.println(price);
```

**The older style** is still in a lot of code. Without `break` it runs on into the next case:

```java
int gate = 1;
switch (gate) {
    case 1:
        System.out.println("Gate one");
    case 2:
        System.out.println("Gate two");
        break;
    default:
        System.out.println("No gate");
}
```

Gate 1 printed **both** lines, because the `break` is missing. The arrow form `->` cannot make this mistake.

**A fixed set of names** is called an `enum`. The compiler then knows all possible values:

```java
enum Status { WAITING, ON_THE_WAY, DELIVERED }

static String message(Status s) {
    return switch (s) {
        case WAITING -> "Still at the office";
        case ON_THE_WAY -> "In the van";
        case DELIVERED -> "Done!";
    };
}

System.out.println(message(Status.ON_THE_WAY));
for (Status s : Status.values()) System.out.println(s.ordinal() + " " + s);
```

No `default` is needed here. If someone adds a new status later, the compiler points at every switch that forgot it.

> [!mistake]
> Forgetting `default` when the value is an `int` or a `String`. Java says *does not cover all possible input values*.

**→ Challenge: How Many Days?**

**→ Challenge: Shift Planner**

---

#### Go deeper: Decisions and loops

#### Switch can also look at the type

```java
static String describe(Object o) {
    return switch (o) {
        case null -> "nothing here";
        case Integer i when i < 0 -> "a negative number";
        case Integer i -> "the number " + i;
        case String s -> "a text with " + s.length() + " letters";
        default -> "something else";
    };
}

System.out.println(describe(-4));
System.out.println(describe(12));
System.out.println(describe("tea"));
System.out.println(describe(null));
```

`case Integer i` checks the type **and** makes the box `i` in one step. `when` adds an extra question. The order matters: put the special case before the general one.

The same trick works in an `if`:

```java
Object parcel = "fragile";
if (parcel instanceof String s && s.length() > 3) {
    System.out.println(s.toUpperCase());
}
```

#### Leaving two loops at once

`break` leaves only the inner loop. A **label** names the outer one:

```java
int[][] shelves = {{3, 8}, {5, 9}, {1, 2}};
search:
for (int r = 0; r < shelves.length; r++) {
    for (int c = 0; c < shelves[r].length; c++) {
        if (shelves[r][c] == 5) {
            System.out.println("row " + r + ", place " + c);
            break search;
        }
    }
}
```

In real code a small method with `return` is usually clearer.

#### How much work is a loop?

| Code | Laps for n = 1,000 | Name |
|---|---|---|
| no loop | 1 | O(1) |
| `while (n > 0) n /= 2;` | about 10 | O(log n) |
| one loop to n | 1,000 | O(n) |
| a loop to n inside a loop to n | 1,000,000 | O(n²) |

Checking whether n is a prime does not need all numbers up to n. If n = a × b, one of the two is at most the square root of n. So `i * i <= n` is enough:

```java
int n = 97;
int laps = 0;
boolean prime = n > 1;
for (int i = 2; i * i <= n; i++) {
    laps++;
    if (n % i == 0) { prime = false; break; }
}
System.out.println(prime + " after " + laps + " laps");
```

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `&&` or `&`? | `&&` stops early when the answer is clear, `&` always works out both sides |
| `while` or `do while`? | `do while` runs at least once |
| Can you switch on a `String`? | Yes, and on numbers, `char`, enums and types. Not on `long` or `boolean` in normal Java 25 |
| What does `for (;;)` do? | It is a loop without an end, the same as `while (true)` |

**→ Challenge: Pocket Calculator**

---

### Synthesis Project — Pattern Forge

You will write one method that can draw different patterns. A grid is a loop inside a loop, and one question decides what goes into each place:

```java
int size = 5;
for (int row = 0; row < size; row++) {
    StringBuilder line = new StringBuilder();
    for (int col = 0; col < size; col++) {
        boolean edge = row == 0 || row == size - 1 || col == 0 || col == size - 1;
        line.append(edge ? '#' : '.');
    }
    System.out.println(line);
}
```

Only the question changes from pattern to pattern:

| Pattern | Question for a filled place |
|---|---|
| frame | first or last row, first or last column |
| checkerboard | `(row + col) % 2 == 0` |
| diagonal | `row == col` |
| stairs | `col <= row` |

**→ Challenge: Stamp Pattern**

**→ Challenge: Pattern Forge**

---

### Spot the Bug

This one counts, but not right. Watch it run lap by lap and find the lap where it goes wrong.

**→ Challenge: Spot the Bug: The Loop That Counts Wrong**

---

**→ Challenge: Chapter 2 Knowledge Check — Decisions and Loops**

## Chapter 3 — Collections: Shelves, Lists and Lookup Books

> [!story] One box is not enough
> Selvi now handles two hundred parcels a day. Nobody makes two hundred separate boxes with two hundred names. Selvi uses a **rack** with numbered places, a **list** that grows, and a **lookup book** that says at once where a parcel is.
> Choosing the right one is half of programming. This chapter shows you each one, and then how to choose.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| A rack with fixed places | array | 3.1 |
| Many racks in rows | array patterns, 2D arrays | 3.1B |
| A list that grows | `ArrayList` | 3.2 |
| One card per parcel | `record` | 3.3 |
| The lookup book | `HashMap` | 3.4 |
| Counting and sorting into bags | map patterns | 3.4B |
| Each name only once | `Set` | 3.5 |
| The pile and the queue | `ArrayDeque` | 3.6 |
| Which one do I take? | choosing, `Collections` | 3.7 |

---

### Lab 3.1 — Arrays: A Rack with Fixed Places

```java
int[] weights = {4, 9, 2};
System.out.println(weights[0]);
System.out.println(weights[2]);
System.out.println(weights.length);
weights[1] = 7;
System.out.println(weights[1]);
```

`int[]` means "many `int` in a row". Places are numbered from **0**, so the last one is `length - 1`:

```text
 weights →   4    7    2
 place       0    1    2         length is 3, the last place is 2
```

**An empty rack** needs its size first. It is filled with a starting value:

```java
int[] counts = new int[3];
String[] names = new String[2];
boolean[] full = new boolean[2];
counts[0] = 5;
System.out.println(Arrays.toString(counts));
System.out.println(Arrays.toString(names));
System.out.println(Arrays.toString(full));
```

| Type | New places hold |
|---|---|
| `int`, `long`, `double` | `0` or `0.0` |
| `boolean` | `false` |
| `String` and all objects | `null`, which means "nothing here" |

**Walk along the rack** in one of two ways:

```java
int[] weights = {4, 9, 2};
int total = 0;
for (int w : weights) {
    total += w;
}
System.out.println("Total " + total);

for (int i = 0; i < weights.length; i++) {
    System.out.println("place " + i + " holds " + weights[i]);
}
```

> [!ivlothaan]
> `{ }` fills it, `[i]` reads or writes one place, `.length` is the size. The size never changes.

> [!mistake]
> - `weights[3]` in a rack with 3 places crashes with `ArrayIndexOutOfBoundsException`. The last place is 2.
> - `System.out.println(weights)` prints something like `[I@4e25154f`. Use `Arrays.toString(weights)`.
> - `length` has **no** brackets for arrays, but `length()` has them for strings.

**→ Challenge: Shelf Total**

---

### Lab 3.1B — Array Patterns and Grids

**Where is the biggest?** Remember the **place**, not only the value:

```java
int[] weights = {4, 9, 2, 9};
int best = 0;
for (int i = 1; i < weights.length; i++) {
    if (weights[i] > weights[best]) best = i;
}
System.out.println("place " + best + ", weight " + weights[best]);
```

**The other end.** Place `i` from the left matches place `length - 1 - i` from the right:

```java
int[] a = {1, 2, 3, 4};
for (int i = 0; i < a.length; i++) {
    System.out.println(a[i] + " is opposite " + a[a.length - 1 - i]);
}
```

**An array is shared, not copied.** This surprises everyone once:

```java
int[] mine = {1, 2, 3};
int[] yours = mine;
yours[0] = 99;
System.out.println(mine[0]);

int[] copy = Arrays.copyOf(mine, mine.length);
copy[1] = 77;
System.out.println(mine[1]);
```

> [!analogy]
> `yours = mine` hands over a second **key** to the same rack. It does not build a second rack. `Arrays.copyOf` does.

**Ready-made tools** live in `Arrays`:

```java
int[] a = {5, 1, 4};
Arrays.sort(a);
System.out.println(Arrays.toString(a));
System.out.println(Arrays.equals(a, new int[]{1, 4, 5}));
int[] zeros = new int[4];
Arrays.fill(zeros, 8);
System.out.println(Arrays.toString(zeros));
System.out.println(Arrays.toString(Arrays.copyOfRange(a, 0, 2)));
```

**A grid** is an array of arrays. First the row, then the column:

```java
int[][] rack = {
    {4, 9, 2},
    {1, 5, 3}
};
System.out.println(rack[1][2]);
for (int[] row : rack) {
    int sum = 0;
    for (int w : row) sum += w;
    System.out.println(Arrays.toString(row) + " = " + sum);
}
System.out.println(rack.length + " rows, " + rack[0].length + " columns");
```

> [!mistake]
> Comparing arrays with `==` or `.equals`. Both ask "is it the same rack?". Use `Arrays.equals(a, b)`, and `Arrays.deepEquals` for grids.

**→ Challenge: Where Is the Heaviest?**

**→ Challenge: Turn the Shelf Around**

**→ Challenge: Rack Rows**

---

### Lab 3.2 — ArrayList: A List That Grows

```java
import java.util.*;

List<String> queue = new ArrayList<>();
queue.add("Anbu");
queue.add("Raj");
queue.add("Meena");
System.out.println(queue);
System.out.println(queue.get(0));
System.out.println(queue.size());
```

`<String>` says what may go in. The compiler checks it, so a number can never slip into a list of names.

| Tool | Does |
|---|---|
| `add(x)` / `add(i, x)` | put at the end / push in at place i |
| `get(i)` / `set(i, x)` | read / replace place i |
| `remove(i)` / `remove(x)` | take out by place / by value |
| `size()` / `isEmpty()` | how many / none at all? |
| `contains(x)` / `indexOf(x)` | is it there / where, or -1 |
| `clear()` | throw everything out |

```java
import java.util.*;

List<String> queue = new ArrayList<>(List.of("Anbu", "Raj", "Meena"));
queue.add(1, "Selvi");
queue.set(0, "Kumar");
queue.remove("Raj");
System.out.println(queue);
System.out.println(queue.contains("Meena") + " " + queue.indexOf("Meena"));
for (String name : queue) {
    System.out.println("Next: " + name);
}
```

**Numbers in a list** need the object form of the type, because `< >` takes no simple types:

| Simple | In `< >` |
|---|---|
| `int` | `Integer` |
| `double` | `Double` |
| `boolean` | `Boolean` |
| `char` | `Character` |

```java
import java.util.*;

List<Integer> weights = new ArrayList<>();
weights.add(4);
weights.add(9);
int first = weights.get(0);
System.out.println(first + weights.get(1));
```

Java packs and unpacks the number for you. This is called *boxing*.

**A list that must not change:** `List.of(...)`:

```java
import java.util.*;

List<String> cities = List.of("Salem", "Erode");
try {
    cities.add("Ooty");
} catch (UnsupportedOperationException e) {
    System.out.println("This list is fixed");
}
List<String> mine = new ArrayList<>(cities);
mine.add("Ooty");
System.out.println(mine);
```

> [!ivlothaan]
> `new ArrayList<>()` when it has to grow. `List.of(...)` when it is fixed. On the left side always write just `List<...>`.

> [!mistake]
> - `list[0]` is for arrays. A list wants `list.get(0)`.
> - Removing while you walk with for-each crashes with `ConcurrentModificationException`. Use `list.removeIf(x -> ...)`.
> - In a `List<Integer>`, `remove(1)` takes out **place** 1. For the **value** 1 write `remove(Integer.valueOf(1))`.
> - `list.get(0) == list.get(1)` on `Integer` compares objects. Use `.equals`.

**→ Challenge: Keep the Long Names**

**→ Challenge: Two Queues Into One**

---

### Lab 3.3 — Records: One Card per Parcel

A parcel has a name, a city and a weight. Three separate lists would soon get mixed up. A `record` keeps things together that belong together:

```java
record Parcel(String name, String city, double kg) { }

Parcel p = new Parcel("Anbu", "Salem", 2.5);
System.out.println(p.name());
System.out.println(p.kg() * 40);
System.out.println(p);
```

> [!ivlothaan]
> One line gives you a new type, a way to build it with `new`, a reader for each part such as `p.city()`, a useful `equals` and a nice print.

**A list of cards** is what most real programs work on:

```java
import java.util.*;

record Parcel(String name, String city, double kg) { }

List<Parcel> parcels = List.of(
    new Parcel("Anbu", "Salem", 2.5),
    new Parcel("Raj", "Erode", 1.0),
    new Parcel("Meena", "Salem", 4.0));
double total = 0;
for (Parcel p : parcels) {
    if (p.city().equals("Salem")) {
        total += p.kg();
    }
}
System.out.println("Salem: " + total + " kg");
```

**Your own tools on a card**, and a check when it is made:

```java
record Parcel(String name, double kg) {
    Parcel {
        if (kg <= 0) throw new IllegalArgumentException("weight must be above 0");
    }

    double fee() {
        return kg * 40;
    }

    Parcel withKg(double newKg) {
        return new Parcel(name, newKg);
    }
}

Parcel p = new Parcel("Anbu", 2.5);
System.out.println(p.fee());
System.out.println(p.withKg(3));
System.out.println(p.equals(new Parcel("Anbu", 2.5)));
```

A card never changes. "Changing" it means making a new card, as `withKg` does.

> [!mistake]
> - `p.name` works only inside the record. From outside, write `p.name()` with brackets.
> - `p.kg = 3` is not possible. Records are read-only on purpose.

**→ Challenge: Parcel Card**

---

### Lab 3.4 — HashMap: The Lookup Book

A map holds pairs: a **key** and its **value**. You ask with the key, and the answer comes at once, also with a million entries.

```java
import java.util.*;

Map<String, Integer> stock = new HashMap<>();
stock.put("tape", 12);
stock.put("boxes", 40);
System.out.println(stock.get("tape"));
stock.put("tape", 10);
System.out.println(stock.get("tape"));
System.out.println(stock.get("string"));
System.out.println(stock.size());
```

`put` with a key that is already there **replaces** the value. `get` with an unknown key gives `null`.

> [!analogy]
> A phone book. You look up the name and get the number. Nobody reads it from page one.

| Tool | Does |
|---|---|
| `put(k, v)` | write or replace |
| `get(k)` | the value, or `null` |
| `getOrDefault(k, d)` | the value, or `d` |
| `containsKey(k)` | is this key there? |
| `remove(k)` | take the pair out |
| `putIfAbsent(k, v)` | write only if the key is new |
| `keySet()` / `values()` / `entrySet()` | all keys / all values / all pairs |

**Walk through all pairs:**

```java
import java.util.*;

Map<String, Integer> stock = new TreeMap<>(Map.of("tape", 12, "boxes", 40, "string", 3));
for (Map.Entry<String, Integer> e : stock.entrySet()) {
    System.out.println(e.getKey() + " -> " + e.getValue());
}
```

| Kind of map | Order when you walk through it |
|---|---|
| `HashMap` | no promise. The fastest one, take it by default |
| `LinkedHashMap` | the order in which you put things in |
| `TreeMap` | sorted by key |

> [!mistake]
> - `int n = stock.get("glue");` crashes with `NullPointerException` when the key is missing: `null` does not fit into an `int`. Use `getOrDefault("glue", 0)`.
> - Relying on the order of a `HashMap`. It may look sorted today and not tomorrow.

**→ Challenge: Stock Lookup**

---

### Lab 3.4B — Counting and Sorting into Bags

These two patterns come up in almost every interview.

**Count.** For each city: take the old count, or 0, and add 1:

```java
import java.util.*;

List<String> cities = List.of("Salem", "Erode", "Salem", "Salem");
Map<String, Integer> counts = new TreeMap<>();
for (String c : cities) {
    counts.put(c, counts.getOrDefault(c, 0) + 1);
}
System.out.println(counts);
```

`merge` says the same in one step: "put 1, and if something is there already, add it":

```java
import java.util.*;

Map<Character, Integer> letters = new TreeMap<>();
for (char c : "banana".toCharArray()) {
    letters.merge(c, 1, Integer::sum);
}
System.out.println(letters);
```

**Group.** Each key gets its own list. `computeIfAbsent` makes the bag the first time it is needed:

```java
import java.util.*;

Map<Integer, List<String>> bags = new TreeMap<>();
for (String name : List.of("Raj", "Anbu", "Leo", "Kumar")) {
    bags.computeIfAbsent(name.length(), k -> new ArrayList<>()).add(name);
}
System.out.println(bags);
```

**Remember what you have seen.** Do two parcels together weigh exactly 10 kg? Ask the map instead of using two loops:

```java
import java.util.*;

int[] weights = {2, 7, 5, 8};
int target = 10;
Map<Integer, Integer> seen = new HashMap<>();
for (int i = 0; i < weights.length; i++) {
    int partner = target - weights[i];
    if (seen.containsKey(partner)) {
        System.out.println("places " + seen.get(partner) + " and " + i);
        break;
    }
    seen.put(weights[i], i);
}
```

> [!ivlothaan]
> Count: `merge(key, 1, Integer::sum)`. Group: `computeIfAbsent(key, k -> new ArrayList<>()).add(x)`. Learn these two lines by heart.

**→ Challenge: City Counter**

**→ Challenge: Sort Into Bags**

**→ Challenge: Perfect Pair**

---

### Lab 3.5 — Set: Each One Only Once

A set never holds the same thing twice, and it can tell you quickly whether something is in it:

```java
import java.util.*;

Set<String> visitors = new TreeSet<>();
System.out.println(visitors.add("Raj"));
System.out.println(visitors.add("Anbu"));
System.out.println(visitors.add("Raj"));
System.out.println(visitors);
System.out.println(visitors.contains("Anbu"));
```

`add` returns `false` when the thing was already there. That finds the first repeat in one line:

```java
import java.util.*;

Set<Integer> seen = new HashSet<>();
for (int token : new int[]{4, 7, 1, 7, 4}) {
    if (!seen.add(token)) {
        System.out.println("First repeat: " + token);
        break;
    }
}
```

**Compare two groups:**

```java
import java.util.*;

Set<String> a = new TreeSet<>(Set.of("Salem", "Erode", "Ooty"));
Set<String> b = Set.of("Erode", "Ooty", "Theni");

Set<String> both = new TreeSet<>(a);
both.retainAll(b);
System.out.println("in both " + both);

Set<String> all = new TreeSet<>(a);
all.addAll(b);
System.out.println("together " + all);

Set<String> only = new TreeSet<>(a);
only.removeAll(b);
System.out.println("only in a " + only);
```

| Kind of set | Order |
|---|---|
| `HashSet` | no promise, the fastest |
| `LinkedHashSet` | the order of arrival |
| `TreeSet` | sorted |

> [!mistake]
> `retainAll`, `addAll` and `removeAll` change the set you call them on. Make a copy first, as above.

**→ Challenge: First Visit Only**

**→ Challenge: Both Counters**

---

### Lab 3.6 — The Pile and the Queue: `ArrayDeque`

**A pile (stack):** the last one on top is the first one off. **A queue:** who comes first is served first. One class can do both:

```java
import java.util.*;

Deque<String> pile = new ArrayDeque<>();
pile.push("bottom");
pile.push("middle");
pile.push("top");
System.out.println(pile.pop());
System.out.println(pile.peek());

Deque<String> queue = new ArrayDeque<>();
queue.offer("Anbu");
queue.offer("Raj");
System.out.println(queue.poll());
System.out.println(queue.peek());
```

| You want | Put in | Take out | Only look |
|---|---|---|---|
| a pile (last in, first out) | `push(x)` | `pop()` | `peek()` |
| a queue (first in, first out) | `offer(x)` | `poll()` | `peek()` |

**Where you know them from:** the undo button, the back button and method calls are piles. Printer jobs, chat messages and support tickets are queues.

**Do the brackets match?** The last one opened must be the first one closed. That is a pile:

```java
import java.util.*;

String text = "(())(";
Deque<Character> open = new ArrayDeque<>();
boolean ok = true;
for (char c : text.toCharArray()) {
    if (c == '(') {
        open.push(c);
    } else if (open.isEmpty()) {
        ok = false;
    } else {
        open.pop();
    }
}
System.out.println(ok && open.isEmpty());
```

> [!mistake]
> - `pop()` on an empty pile crashes with `NoSuchElementException`. Ask `isEmpty()` first. `poll()` gives `null` instead.
> - The old class `Stack` still exists. Use `ArrayDeque`.

**→ Challenge: Matching Brackets**

**→ Challenge: Token Queue**

---

### Lab 3.7 — Which One Do I Take?

| Ask yourself | Take |
|---|---|
| The number of places is fixed, or it is a grid | array |
| A list in order, items come and go | `ArrayList` |
| I look things up by a name or an id | `HashMap` |
| Each thing only once, or "have I seen it?" | `HashSet` |
| Always sorted | `TreeMap` / `TreeSet` |
| The newest first, or the oldest first | `ArrayDeque` |
| A few values that belong together | `record` |

**Sorting a list:**

```java
import java.util.*;

record Parcel(String city, double kg) { }

List<Integer> numbers = new ArrayList<>(List.of(5, 1, 4));
Collections.sort(numbers);
System.out.println(numbers);
numbers.sort(Comparator.reverseOrder());
System.out.println(numbers);

List<Parcel> parcels = new ArrayList<>(List.of(new Parcel("Salem", 4), new Parcel("Erode", 1.5)));
parcels.sort(Comparator.comparingDouble(Parcel::kg));
System.out.println(parcels.get(0));
```

`Parcel::kg` means "use the method `kg` of a parcel". Chapter 4 explains it fully.

**Small tools for lists:**

```java
import java.util.*;

List<Integer> n = new ArrayList<>(List.of(3, 9, 1));
System.out.println(Collections.max(n) + " " + Collections.min(n));
Collections.reverse(n);
System.out.println(n);
Collections.swap(n, 0, 2);
System.out.println(n);
System.out.println(Collections.frequency(List.of("a", "b", "a"), "a"));
```

> [!try]
> You get ten thousand names and need to answer "is this name on the list?" all day. Would you keep a `List` or a `Set`? The next box shows you why it matters.

---

#### Go deeper: Speed and what is inside

#### How long does each step take?

| Step | Array | `ArrayList` | `HashMap` / `HashSet` | `TreeMap` | `ArrayDeque` |
|---|---|---|---|---|---|
| read place i | O(1) | O(1) | not possible | not possible | not possible |
| find by value or key | O(n) | O(n) | O(1) | O(log n) | O(n) |
| add at the end | fixed size | O(1) | O(1) | O(log n) | O(1) |
| add or remove at the front | O(n) | O(n) | O(1) | O(log n) | O(1) |

O(1) means "the same time, however much there is". O(n) means "twice as much data, twice the time". O(log n) means "a million entries need about twenty steps".

```java
import java.util.*;

int n = 60;
List<Integer> list = new ArrayList<>();
for (int i = 0; i < n; i++) list.add(i);
int steps = 0;
for (int x : list) {
    steps++;
    if (x == 59) break;
}
System.out.println("list looked at " + steps + " items");
System.out.println("a set jumps to it: " + new HashSet<>(list).contains(59));
```

#### How a HashMap finds things so fast

Every object can give a number, its `hashCode()`. The map uses that number to pick a drawer, looks only into this one drawer, and compares with `equals`:

```java
String key = "Salem";
int code = key.hashCode();
int drawer = Math.floorMod(code, 16);
System.out.println("code " + code + " goes to drawer " + drawer);
```

So two rules belong together: things that are `equals` must have the same `hashCode`. Records and strings do this for you. If you write your own class and use it as a key, you must write **both**.

#### An ArrayList is an array inside

When its array is full, the list makes one that is half as big again and copies everything over. That happens rarely, so `add` stays fast on average. If you know the size, you can say it: `new ArrayList<>(10_000)`.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `ArrayList` or `LinkedList`? | Nearly always `ArrayList`. It sits together in memory, so it is faster in practice |
| What happens when two keys land in the same drawer? | They share it. `equals` tells them apart, and a very full drawer turns into a tree |
| Can a `HashMap` have a `null` key? | Yes, one. `TreeMap` and `Map.of` do not allow it |
| Why must a key not change? | Its `hashCode` would change, and the map would look in the wrong drawer |

---

### Synthesis Project — The Parcel Report

Cards, a list and a map work together here. This is the shape of a real report:

```java
import java.util.*;

record Parcel(String city, double kg) { }

List<Parcel> parcels = List.of(new Parcel("Salem", 2.5), new Parcel("Erode", 1.0), new Parcel("Salem", 4.0));
Map<String, List<Parcel>> byCity = new TreeMap<>();
for (Parcel p : parcels) {
    byCity.computeIfAbsent(p.city(), k -> new ArrayList<>()).add(p);
}
for (String city : byCity.keySet()) {
    System.out.println(city + " has " + byCity.get(city).size());
}
```

The challenge asks for one step more: the total weight of each city, in a neat line.

**→ Challenge: Parcel Report**

---

### Spot the Bug

This program breaks one of the rules from Lab 3.2. Run it, read the name of the error, and fix the line.

**→ Challenge: Spot the Bug: The List That Bites**

---

**→ Challenge: Chapter 3 Knowledge Check — Collections**

## Chapter 4 — Lambdas and Streams: The Conveyor Belt

> [!story] The belt arrives
> Selvi buys a conveyor belt. Parcels go on at one end. The first helper takes off the unpaid ones, the second writes a label, the third adds up the weight. Nobody walks to the shelf and back any more.
> A Java **stream** is this belt, and a **lambda** is the small rule you give to each helper.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| A rule on a slip of paper | lambda | 4.1 |
| Take off, change, collect | `filter`, `map`, `toList` | 4.2 |
| One number at the end | `sum`, `count`, `max` | 4.3 |
| Putting them in order | `Comparator`, `sorted` | 4.4 |
| Sorting into bags | `Collectors` | 4.5 |
| Maybe there is nothing | `Optional` | 4.6 |
| A belt without an end | lazy streams | 4.7 |

---

### Lab 4.1 — Lambdas: A Rule on a Slip of Paper

Until now you handed **values** to methods. Now you hand over a **rule**:

```java
import java.util.*;

List<String> names = new ArrayList<>(List.of("Anbu", "Raj", "Kumar"));
names.removeIf(name -> name.length() < 4);
System.out.println(names);
```

`name -> name.length() < 4` is a lambda. Read the arrow as "gives": *a name gives true if it is shorter than 4 letters*.

| Form | Example |
|---|---|
| one input | `x -> x * 2` |
| two inputs | `(a, b) -> a + b` |
| no input | `() -> 42` |
| several steps | `x -> { int y = x * 2; return y + 1; }` |

**You can keep a rule in a box.** The type says what goes in and what comes out:

```java
import java.util.function.*;

Predicate<Integer> heavy = kg -> kg > 25;
Function<String, Integer> size = text -> text.length();
Supplier<String> hello = () -> "Vanakkam";
Consumer<String> show = text -> System.out.println("* " + text);

System.out.println(heavy.test(30));
System.out.println(size.apply("Salem"));
System.out.println(hello.get());
show.accept("done");
```

| Type | In → out | You call it with |
|---|---|---|
| `Predicate<T>` | T → true or false | `test` |
| `Function<T, R>` | T → R | `apply` |
| `BinaryOperator<T>` | two T → T | `apply` |
| `Supplier<T>` | nothing → T | `get` |
| `Consumer<T>` | T → nothing | `accept` |

**Your own method that takes a rule:**

```java
import java.util.function.*;

static int twice(IntUnaryOperator rule, int start) {
    return rule.applyAsInt(rule.applyAsInt(start));
}

System.out.println(twice(x -> x + 10, 1));
System.out.println(twice(x -> x * 3, 2));
```

**The short form `::`** points at a method that already exists:

| Lambda | Short form |
|---|---|
| `s -> s.length()` | `String::length` |
| `s -> s.toUpperCase()` | `String::toUpperCase` |
| `x -> System.out.println(x)` | `System.out::println` |
| `(a, b) -> Integer.sum(a, b)` | `Integer::sum` |
| `s -> new Parcel(s)` | `Parcel::new` |

> [!ivlothaan]
> A lambda is a method without a name that you can hand around. Inputs, arrow, answer.

> [!mistake]
> - `x -> { x * 2; }` does nothing useful. With `{ }` you must write `return`.
> - A lambda may read a box from outside only if that box never changes. Java says *must be final or effectively final*.

**→ Challenge: Rule on a Slip**

**→ Challenge: Do It Twice**

---

### Lab 4.2 — The Belt: `filter`, `map`, `toList`

```java
import java.util.*;

List<String> cities = List.of("salem", "ooty", "erode", "theni");
List<String> result = cities.stream()
    .filter(c -> c.length() == 5)
    .map(c -> c.toUpperCase())
    .toList();
System.out.println(result);
System.out.println(cities);
```

What happens on the belt:

| Item | `filter`: 5 letters? | `map`: capitals |
|---|---|---|
| salem | stays | SALEM |
| ooty | taken off | never gets here |
| erode | stays | ERODE |
| theni | stays | THENI |

| Station | Does | How many come out |
|---|---|---|
| `stream()` | puts everything on the belt | all |
| `filter(rule)` | keeps what fits | fewer or the same |
| `map(rule)` | turns each item into something else | the same number |
| `toList()` | collects at the end | a new, fixed list |

> [!ivlothaan]
> `filter` asks a question. `map` makes a change. `toList` collects. The old list stays as it was.

**The same with a loop.** Both are right. The stream says *what* you want, the loop says *how*:

```java
import java.util.*;

List<String> cities = List.of("salem", "ooty", "erode");
List<String> result = new ArrayList<>();
for (String c : cities) {
    if (c.length() == 5) {
        result.add(c.toUpperCase());
    }
}
System.out.println(result);
```

**With cards:**

```java
import java.util.*;

record Parcel(String city, double kg, boolean paid) { }

List<Parcel> parcels = List.of(
    new Parcel("Salem", 2.5, true),
    new Parcel("Erode", 1.0, false),
    new Parcel("Ooty", 4.0, true));
List<String> labels = parcels.stream()
    .filter(Parcel::paid)
    .map(p -> p.city() + ": " + p.kg() + " kg")
    .toList();
labels.forEach(System.out::println);
```

**More stations:**

| Station | Does |
|---|---|
| `distinct()` | removes repeats |
| `limit(n)` / `skip(n)` | only the first n / leave out the first n |
| `sorted()` | puts them in order |
| `peek(rule)` | looks at each item in passing, good for finding mistakes |

```java
import java.util.*;

List<Integer> n = List.of(5, 3, 5, 8, 1, 3);
System.out.println(n.stream().distinct().sorted().toList());
System.out.println(n.stream().skip(2).limit(3).toList());
```

> [!mistake]
> - Without an end station nothing happens at all. `list.stream().filter(...)` alone does no work.
> - Changing the result: `toList()` gives a fixed list, so `result.add(...)` crashes.

**→ Challenge: Paid Cities**

---

### Lab 4.3 — One Number at the End

Many parcels go in, **one** answer comes out. To add up, change the items into numbers with `mapToInt` or `mapToDouble`:

```java
import java.util.*;

List<Integer> weights = List.of(4, 9, 2);
System.out.println(weights.stream().mapToInt(w -> w).sum());
System.out.println(weights.stream().mapToInt(w -> w).max().getAsInt());
System.out.println(weights.stream().mapToInt(w -> w).average().getAsDouble());
System.out.println(weights.stream().filter(w -> w > 3).count());
```

**An `int[]`** goes on the belt with `Arrays.stream`, and counting numbers come from `IntStream`:

```java
import java.util.*;
import java.util.stream.*;

int[] weights = {4, 9, 2};
System.out.println(Arrays.stream(weights).sum());
System.out.println(IntStream.rangeClosed(1, 5).sum());
System.out.println(IntStream.range(0, 3).mapToObj(i -> "shelf " + i).toList());
```

`range(0, 3)` stops before 3, `rangeClosed(1, 5)` includes 5.

**Yes or no questions** stop as soon as the answer is clear:

```java
import java.util.*;

List<Integer> weights = List.of(4, 9, 2);
System.out.println(weights.stream().anyMatch(w -> w > 8));
System.out.println(weights.stream().allMatch(w -> w > 3));
System.out.println(weights.stream().noneMatch(w -> w < 0));
```

**`reduce`** folds everything into one value with your own rule:

```java
import java.util.*;

int product = List.of(2, 3, 4).stream().reduce(1, (a, b) -> a * b);
System.out.println(product);
```

The fold goes `1 * 2`, then `2 * 3`, then `6 * 4`.

> [!mistake]
> `max()` and `average()` do not give a plain number. The belt could be empty, so they give a "maybe" box. Lab 4.6 shows how to open it safely.

**→ Challenge: Truck Load**

---

### Lab 4.4 — Putting Things in Order

A `Comparator` is the rule for "which one comes first?":

```java
import java.util.*;

record Parcel(String city, double kg) { }

List<Parcel> parcels = List.of(
    new Parcel("Salem", 4.0),
    new Parcel("Erode", 1.5),
    new Parcel("Ooty", 4.0));

System.out.println(parcels.stream()
    .sorted(Comparator.comparing(Parcel::city)).toList());
System.out.println(parcels.stream()
    .sorted(Comparator.comparingDouble(Parcel::kg)).toList());
System.out.println(parcels.stream()
    .sorted(Comparator.comparingDouble(Parcel::kg).reversed()
        .thenComparing(Parcel::city)).toList());
```

The last one reads like a sentence: *heaviest first, and when the weight is the same, by city*.

| Rule | Order |
|---|---|
| `Comparator.naturalOrder()` | 1, 2, 3 or A, B, C |
| `Comparator.reverseOrder()` | the other way round |
| `comparing(Parcel::city)` | by one part of the card |
| `.reversed()` | turn the rule before it around |
| `.thenComparing(...)` | the second question when it is a tie |

**What a comparator really gives back** is a number:

| Result | Means |
|---|---|
| below 0 | the first one comes first |
| 0 | a tie |
| above 0 | the second one comes first |

```java
import java.util.*;

List<String> names = new ArrayList<>(List.of("Kumar", "Raj", "Anbu"));
names.sort((a, b) -> Integer.compare(a.length(), b.length()));
System.out.println(names);
System.out.println("a".compareTo("b") < 0);
```

> [!mistake]
> - `(a, b) -> a - b` can overflow with large numbers. `Integer.compare(a, b)` is always safe.
> - `comparing(p -> p.kg()).reversed()` often does not compile, because Java loses the type. Use `Parcel::kg`.

**→ Challenge: Loading Order**

---

### Lab 4.5 — Collectors: Sorting into Bags

`collect(...)` is the end station for everything that is more than a plain list.

**Join into one text:**

```java
import java.util.*;
import java.util.stream.*;

List<String> cities = List.of("Salem", "Erode", "Ooty");
System.out.println(cities.stream().collect(Collectors.joining(", ")));
System.out.println(cities.stream().collect(Collectors.joining(" > ", "[", "]")));
```

**Group.** Remember the five lines from Lab 3.4B? Here it is one:

```java
import java.util.*;
import java.util.stream.*;

record Parcel(String city, double kg) { }

List<Parcel> parcels = List.of(
    new Parcel("Salem", 2.5), new Parcel("Erode", 1.0), new Parcel("Salem", 4.0));

Map<String, List<Parcel>> bags = parcels.stream()
    .collect(Collectors.groupingBy(Parcel::city));
System.out.println(bags.get("Salem").size());

Map<String, Long> counts = parcels.stream()
    .collect(Collectors.groupingBy(Parcel::city, TreeMap::new, Collectors.counting()));
System.out.println(counts);

Map<String, Double> kg = parcels.stream()
    .collect(Collectors.groupingBy(Parcel::city, TreeMap::new, Collectors.summingDouble(Parcel::kg)));
System.out.println(kg);
```

`groupingBy` takes up to three things: **which bag**, **what kind of map**, and **what to do with each bag**.

| Collector | Gives |
|---|---|
| `joining(", ")` | one text |
| `groupingBy(key)` | a map from key to list |
| `groupingBy(key, counting())` | a map from key to count |
| `partitioningBy(question)` | a map with exactly two bags, `true` and `false` |
| `toMap(key, value)` | a map with one value per key |
| `toSet()` | a set |

```java
import java.util.*;
import java.util.stream.*;

System.out.println(Stream.of(3, 30, 12, 40)
    .collect(Collectors.partitioningBy(kg -> kg > 25)));
System.out.println(new TreeMap<>(Stream.of("Salem", "Ooty")
    .collect(Collectors.toMap(c -> c, c -> c.length()))));
```

> [!mistake]
> - `toMap` crashes with `Duplicate key` when two items have the same key. Give it a third rule that says how to combine them: `toMap(k, v, (a, b) -> a + b)`.
> - `counting()` gives a `Long`, not an `Integer`.

**→ Challenge: Weight per City**

**→ Challenge: Route Text**

---

### Lab 4.6 — Optional: Maybe There Is Nothing

"The lightest unpaid parcel, please." And if there is none? `null` is easy to forget and crashes later. An `Optional` is a box that says openly: *I may be empty*.

```java
import java.util.*;

List<Integer> weights = List.of(9, 4, 7);
Optional<Integer> lightest = weights.stream().min(Comparator.naturalOrder());
System.out.println(lightest.isPresent());
System.out.println(lightest.get());

Optional<Integer> none = weights.stream().filter(w -> w > 100).findFirst();
System.out.println(none.isEmpty());
System.out.println(none.orElse(0));
```

| Tool | Does |
|---|---|
| `orElse(x)` | the value, or `x` |
| `orElseThrow()` | the value, or a clear crash |
| `map(rule)` | change the value if there is one |
| `filter(question)` | keep it only if it fits |
| `ifPresent(rule)` | do something only if there is a value |
| `isPresent()` / `isEmpty()` | ask first |

```java
import java.util.*;

record Parcel(String city, double kg) { }

static Optional<Parcel> find(List<Parcel> all, String city) {
    return all.stream().filter(p -> p.city().equals(city)).findFirst();
}

List<Parcel> parcels = List.of(new Parcel("Salem", 2.5));
System.out.println(find(parcels, "Salem").map(Parcel::kg).orElse(0.0));
System.out.println(find(parcels, "Ooty").map(Parcel::kg).orElse(0.0));
find(parcels, "Salem").ifPresent(p -> System.out.println("Found " + p.city()));
```

> [!ivlothaan]
> Whoever gets an `Optional` **has to** think about the empty case. That is the whole point of it.

> [!mistake]
> - `get()` without asking first. On an empty box it crashes with `NoSuchElementException`. Use `orElse`.
> - `Optional` for fields or method inputs. It is made for **answers**.

**→ Challenge: Lightest Unpaid**

---

### Lab 4.7 — A Belt Without an End

A stream works only when the end station asks for something. So the belt may even be endless:

```java
import java.util.stream.*;

System.out.println(Stream.iterate(1, x -> x * 2).limit(8).toList());
System.out.println(IntStream.iterate(5, x -> x - 1).limit(5).boxed().toList());
System.out.println(Stream.iterate(1, x -> x < 50, x -> x * 3).toList());
System.out.println(Stream.iterate(1, x -> x + 1).takeWhile(x -> x * x < 30).toList());
```

**See how lazy it is.** Each item goes the whole way before the next one starts, and the belt stops early:

```java
import java.util.*;

Optional<Integer> first = List.of(3, 8, 5, 10).stream()
    .peek(x -> System.out.println("look at " + x))
    .filter(x -> x % 2 == 0)
    .findFirst();
System.out.println(first.get());
```

5 and 10 were never looked at.

> [!mistake]
> - An endless stream without `limit` or `takeWhile` never ends.
> - `limit` in the wrong place: `iterate(...).filter(x -> x < 5).toList()` hangs, because `filter` does not know that nothing small will come any more. `takeWhile` stops.
> - One stream can be used **once**. For a second run, call `list.stream()` again.

**→ Challenge: Square Tokens**

**→ Challenge: Doubling Tokens**

---

#### Go deeper: Streams

#### flatMap: open all the bags

`map` turns one item into one item. `flatMap` turns one item into many and puts them all on the same belt:

```java
import java.util.*;

List<List<String>> bags = List.of(List.of("Salem", "Ooty"), List.of("Erode"), List.of());
System.out.println(bags.stream().map(b -> b.size()).toList());
System.out.println(bags.stream().flatMap(b -> b.stream()).toList());

List<String> lines = List.of("tea bun", "coffee");
System.out.println(lines.stream().flatMap(l -> Arrays.stream(l.split(" "))).toList());
```

#### Loop or stream?

| Take a stream when | Take a loop when |
|---|---|
| you filter, change and collect | you need `break`, or change several boxes at once |
| the steps read like a sentence | you need the position of each item |
| the source must not change | you have to handle checked exceptions inside |

A rule inside a stream should only look at its input and give an answer. If it changes something outside, use a loop.

#### Two answers from one belt

```java
import java.util.*;
import java.util.stream.*;

IntSummaryStatistics s = IntStream.of(4, 9, 2).summaryStatistics();
System.out.println(s.getMin() + " to " + s.getMax() + ", total " + s.getSum());

String range = Stream.of(4, 9, 2).collect(Collectors.teeing(
    Collectors.counting(),
    Collectors.averagingInt(x -> x),
    (n, avg) -> n + " parcels, " + avg + " kg on average"));
System.out.println(range);
```

#### What about parallelStream?

`list.parallelStream()` shares the work between the cores of your computer. It only pays off with a lot of data and heavy work per item. For small lists it is slower, and a rule that changes something outside will give wrong results. Measure before you use it.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `map` or `flatMap`? | `map` is one to one, `flatMap` is one to many and flattens |
| When does a stream start to work? | When the end operation is called |
| `toList()` or `Collectors.toList()`? | `toList()` gives a list you cannot change |
| `findFirst` or `findAny`? | The same for normal streams, `findAny` can be faster in parallel ones |
| Can you use a stream twice? | No, it throws `IllegalStateException` |

**→ Challenge: Top Words**

**→ Challenge: All Bags Open**

**→ Challenge: Two Trucks**

---

### Synthesis Project — The Delivery Dashboard

The day's data arrives as plain text. First split it, then drop the bad lines, then count. Each station does one small job:

```java
import java.util.*;

List<String> lines = List.of("Salem,2.5,paid", "oops", "Erode,1.0,due", "Salem,4.0,paid");
lines.stream()
    .map(line -> line.split(","))
    .filter(parts -> parts.length == 3)
    .peek(parts -> System.out.println("good line: " + parts[0]))
    .filter(parts -> parts[2].equals("paid"))
    .forEach(parts -> System.out.println("paid " + parts[1] + " kg"));
```

This is what data work looks like in every company: read, clean, filter, group, report.

**→ Challenge: Delivery Dashboard**

---

### Spot the Bug

This one compiles without a complaint and crashes when it runs. Read the message slowly, it says exactly what is wrong.

**→ Challenge: Spot the Bug: The Used-Up Belt**

---

**→ Challenge: Chapter 4 Knowledge Check — Lambdas and Streams**

## Chapter 4B — Recursion and Backtracking

> [!story] A smaller stack of parcels
> Selvi needs the weight of a stack. An assistant can weigh the top box and ask someone else for the weight of everything below it.

Concepts in this chapter: base cases, the call stack, smaller subproblems, memoization and backtracking

### Lab 4B.0 — A smaller stack of parcels

Predict the output before pressing **Run**. Each call owns its own index. At the end of the array there is nothing left to weigh, so return zero. Earlier calls wait for a number, then add their own weight on the way back.

```java
static int weigh(int[] kg, int i) {
    if (i == kg.length) return 0;
    int rest = weigh(kg, i + 1);
    return kg[i] + rest;
}
int[] kg = {2, 5, 1};
System.out.println(weigh(kg, 0));
```

**Check your prediction.** The program prints `8`. Start at index 1 instead. Which addition disappears?

### Lab 4B.1 — Draw the call stack

Write one row on paper every time a method begins. A return hands a value to the row immediately above. For the weights in the demo, the deepest call sees index 3. It returns zero without touching the array.

| Index | Waiting calculation | Returns |
|---|---|---|
| 3 | No more boxes | 0 |
| 2 | 1 + 0 | 1 |
| 1 | 5 + 1 | 6 |
| 0 | 2 + 6 | 8 |

A call must get closer to a stopping condition. Otherwise each unfinished call holds another stack frame until the JVM runs out of stack space. A loop is a safer choice for a million items.

### Lab 4B.2 — Choose or skip

Can you make exactly seven kilograms from weights 6, 4 and 3? Choosing the largest first gets stuck. Instead, split the question into two smaller ones. Either use the next parcel and reduce the target or skip it. Both choices move past the parcel.

```java
static boolean possible(int[] boxes, int i, int left) {
    if (left == 0) return true;
    if (i == boxes.length || left < 0) return false;
    boolean take = possible(boxes, i + 1, left - boxes[i]);
    return take || possible(boxes, i + 1, left);
}
System.out.println(possible(new int[]{6, 4, 3}, 0, 7));
```

Trace the branch that skips 6. The answer is true because 4 and 3 fit exactly. The negative check assumes nonnegative weights. Change the target to 8 and explain why one parcel cannot be used twice.

### Lab 4B.3 — Save a result for later

A shift can end with a one-hour or a three-hour job. To count the schedules for six hours, count the ways to fill five and three hours. Both branches eventually ask about the same smaller shifts.

**Memoization** stores a result the first time a recursive call solves a subproblem. **Tabulation** builds the same answers from the bottom up.

```java
int[] ways = new int[7];
ways[0] = 1;
for (int h = 1; h < ways.length; h++) {
    ways[h] = ways[h - 1];
    if (h >= 3) ways[h] += ways[h - 3];
}
System.out.println(ways[6]);
```

The empty schedule is one valid choice. With that starting value the result is 6. Replace it with zero and trace how the error spreads.

### Lab 4B.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Unpack the Crates**

**→ Challenge: Strip the Label**

**→ Challenge: Spot the Bug: Parcel Stamp Count**

**→ Challenge: Recursive Audit**

**→ Challenge: Mirror Checkpoints**

**→ Challenge: Shared Bundle Size**

**→ Challenge: Timetable Splits**

**→ Challenge: Exact Cargo**

---

**→ Challenge: Chapter 4B Knowledge Check — Recursion and Backtracking**

## Chapter 4C — Sorting, Searching and Graphs

> [!story] Find the first expensive parcel
> The price board is already sorted. Selvi wants the first position charging at least 30, even when several prices tie.

Concepts in this chapter: Big-O, binary search, two pointers, sliding windows, sets and graph traversal

### Lab 4C.0 — Find the first expensive parcel

Predict the output before pressing **Run**. Keep possible positions in [lo, hi). A low middle price rules out every earlier position. A qualifying middle price might be the first, so keep it as the upper boundary.

```java
int[] prices = {10, 30, 30, 60};
int lo = 0;
int hi = prices.length;
while (lo < hi) {
    int mid = lo + (hi - lo) / 2;
    if (prices[mid] < 30) lo = mid + 1;
    else hi = mid;
}
System.out.println(lo);
```

**Check your prediction.** The program prints `1`. Change 30 in the comparison to 61. The result should be the length. Explain why no array access uses that index.

### Lab 4C.1 — Count the work

Big-O describes how work grows with input size. A linear scan of 1,024 prices might compare all 1,024 values. A binary search cuts the remaining range roughly in half each time. Sorting first costs work too. Sort once when many searches will reuse the order.

| Task | Approach | Typical time |
|---|---|---|
| Inspect every parcel | Single loop | O(n) |
| Search a sorted board | Binary search | O(log n) |
| Sort objects by price | Comparison sort | O(n log n) |
| Compare every pair | Nested loops | O(n²) |

```java
int[] arrival = {8, 1, 6, 3};
int[] ordered = arrival.clone();
Arrays.sort(ordered);
System.out.println(Arrays.toString(ordered));
System.out.println(Arrays.toString(arrival));
```

The original starts with 8. Remove the clone and predict the first value on both lines. Assigning an array variable copies a reference.

### Lab 4C.2 — Narrow a pair search

For sorted weights 1, 3, 5, 9 and a target of 8, the largest and smallest add to 10. No partner for 9 can make 8. Move the right pointer. Next, 1 and 5 are too small, so move the left pointer. Now 3 and 5 fit.

**Try it.** Trace target 6. Stop when the indices meet, because a parcel cannot be its own partner.

### Lab 4C.3 — Slide a window

The cold room logs one reading per hour. When a two-hour window moves, one reading leaves and one arrives. Subtract the outgoing reading and add the incoming one.

```java
int[] readings = {4, 1, 2, 8};
int sum = readings[0] + readings[1];
System.out.println(sum);
for (int i = 2; i < readings.length; i++) {
    sum += readings[i] - readings[i - 2];
    System.out.println(sum);
}
```

The totals are 5, 3 and 10. Adapt this to a three-hour window. Decide what to return if the data is shorter than the requested window.

### Lab 4C.4 — Visit each depot once

Routes can form a tree when each new depot has just one parent and there are no cycles. General graphs may have multiple paths back to the same depot. Breadth-first search uses a queue to explore one hop at a time.

```java
int[][] links = {{1, 2}, {2}, {0, 3}, {}};
Queue<Integer> queue = new ArrayDeque<>();
Set<Integer> seen = new HashSet<>();
queue.add(0);
seen.add(0);
while (!queue.isEmpty()) {
    int here = queue.remove();
    System.out.println(here);
    for (int next : links[here]) {
        if (seen.add(next)) queue.add(next);
    }
}
```

Expect 0, 1, 2, 3. Marking on discovery prevents duplicate entries. Draw the edge from 2 back to 0 and explain why it cannot start an infinite loop. With adjacency lists, each reachable vertex and outgoing edge is processed once.

### Lab 4C.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Dispatch Order**

**→ Challenge: Last Locker**

**→ Challenge: Spot the Bug: Count Below**

**→ Challenge: Paired Parcels**

**→ Challenge: Cold Storage**

**→ Challenge: First Shared Stop**

**→ Challenge: Relay Hops**

**→ Challenge: Crate Capacity**

---

**→ Challenge: Chapter 4C Knowledge Check — Sorting, Searching and Graphs**

## Chapter 5 — Methods: Advanced Techniques

> [!story] Hand over a pricing rule
> Two branches charge different amounts per kilogram. Selvi wants one billing loop that can use either branch's rule.

Concepts in this chapter: varargs, method overloading, functional interfaces, lambda closures (effectively final), `@FunctionalInterface`, default methods

### Lab 5.0 — Hand over a pricing rule

Predict the output before pressing **Run**. IntUnaryOperator takes one int and returns one int. The rule remembers the rate when it is created. Reassigning that captured local variable would break the effectively-final requirement.

```java
int rate = 3;
IntUnaryOperator price = kg -> kg * rate;
int total = 0;
for (int kg : new int[]{2, 4}) {
    total += price.applyAsInt(kg);
}
System.out.println(total);
```

**Check your prediction.** The program prints `18`. Replace the rule with a flat fee plus weight. Why does adding the fee inside the loop matter?

---

### Lab 5.1 — Lambdas Capture (Effectively Final)

A lambda can read variables from the enclosing scope — but Java requires them to be **effectively final** (never reassigned after initialization), unlike Python's mutable closures.

```java
static IntUnaryOperator makeMultiplier(int factor) {
    return x -> x * factor;
}

IntUnaryOperator doubleIt = makeMultiplier(2);
doubleIt.applyAsInt(5);  // 10
```

To simulate a mutable counter closure (which Python does trivially), wrap the state in an object:

```java
static IntSupplier makeCounter(int start) {
    int[] count = {start};       // array as a mutable box
    return () -> count[0]++;
}
```

**🐍 Python vs Java:** Python's closures can freely read *and mutate* enclosing variables via `nonlocal`. Java's lambdas can only **read** effectively-final variables — you cannot reassign `count` after the lambda is created. The common workaround is wrapping the mutable state in a single-element array or an `AtomicInteger`, as shown above — a distinctly Java idiom with no Python parallel needed.

**Mini-Lab:** Write a method `makeCounter(start)` that returns a counter — each call increments and returns the value.

### Lab 5.2 — Varargs & Overloading

Varargs (`...`) capture a variable number of arguments as an array — Java's `*args` equivalent, minus keyword arguments.

```java
static void log(String format, Object... values) {
    System.out.printf(format, values);
}

log("Score: %d, Level: %s%n", 95, "Pro");
```

Java has no `**kwargs`; instead, **method overloading** lets you define multiple versions of a method with different parameter lists:

```java
static String describe(int n) { return "int: " + n; }
static String describe(String s) { return "string: " + s; }
static String describe(int n, String label) { return label + ": " + n; }
```

**🐍 Python vs Java:** Java's varargs (`Object... values`) mirror Python's `*args`. But Python's `**kwargs` (arbitrary named arguments) has **no direct Java equivalent** — Java achieves similar flexibility through method overloading (multiple method signatures) or by passing a `Map<String, Object>` explicitly. Function calls in Java are resolved at compile time based on argument types, unlike Python's fully dynamic dispatch.

**Mini-Lab:** Write an overloaded `flexiblePrinter` method that accepts different argument combinations and formats them into a string.

### Lab 5.3 — Functional Interfaces: Java's Decorator Substitute

Java has no `@decorator` syntax, but functional interfaces + lambdas achieve similar "wrap a function" behavior.

```java
@FunctionalInterface
interface Logged {
    int apply(int x);
}

static Logged logCalls(Logged func) {
    return x -> {
        System.out.println("Calling with " + x);
        return func.apply(x);
    };
}

Logged add10 = logCalls(x -> x + 10);
add10.apply(5);  // prints "Calling with 5", returns 15
```

Composing several wrappers manually simulates decorator stacking:

```java local
static Logged repeat(int n, Logged func) {
    return x -> {
        int result = x;
        for (int i = 0; i < n; i++) result = func.apply(result);
        return result;
    };
}
```

**🐍 Python vs Java:** Python's `@decorator` syntax sugar (`@log_calls def add(a, b): ...`) has no equivalent in Java. The *pattern* — wrapping one function's behavior around another — is achievable via functional interfaces and manual composition, as shown above, but it's noticeably more verbose and far less common in everyday Java code. Java developers reach for this pattern rarely; Spring's annotations (`@Transactional`, `@Cacheable` in Chapter 17) fill a similar niche using bytecode magic (proxies) instead of language syntax.

**Mini-Lab:** Write a `timed` wrapper that prints how long a functional call took to run.

### Animlab: Decorator Studio

Build a collection of visual "wrapper" functional interfaces that each transform a function's string output. Stack them to compose effects.

```java local
Function<String, String> canvas = frame(doubled(emphasized(word -> word)));
```

Each wrapper transforms the output differently — one adds a border, one repeats it, one adds symbols. Composing them (via `Function.andThen`/`compose`) stacks the effects.

---

### Lab 5.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Rush Surcharge**

**→ Challenge: Spot the Bug: Fragile Limit**

**→ Challenge: Adjust All**

**→ Challenge: Zone Rule**

**→ Challenge: Price Pipeline Java**

**→ Challenge: Counter Factory**

---

**→ Challenge: Chapter 5 Knowledge Check — Methods: Advanced Techniques**

## Chapter 6 — OOP: Classes & Objects

> [!story] Separate desks, separate balances
> A clerk accidentally put both desk labels on the same cash drawer. Selvi needs to see which changes are shared.

Concepts in this chapter: `class`, constructors, `this`, encapsulation (getters/setters), `equals`/`hashCode`/`toString`, inheritance, `super`, records, interfaces

### Lab 6.0 — Separate desks, separate balances

Predict the output before pressing **Run**. An object variable stores a reference. Copying the reference makes a second way to reach the same object. Constructing a new object creates separate state.

```java
List<Integer> first = new ArrayList<>();
List<Integer> second = first;
second.add(20);
System.out.println(first.size());
```

**Check your prediction.** The program prints `1`. Replace first on the second line with new ArrayList<>() and predict the new size.

---

### Lab 6.1 — Classes: Blueprints for Objects

A class bundles data and behavior. Java requires explicit access modifiers and a constructor — there's no auto-generated `__init__`.

```java local
class Player {
    private String name;
    private int health;

    Player(String name, int health) {
        this.name = name;
        this.health = health;
    }

    void attack(Player other) {
        other.health -= 10;
    }
}
```

**🐍 Python vs Java:** Python's `__init__(self, name, health=100)` becomes Java's constructor `Player(String name, int health)` — no default parameter values are allowed directly (you overload the constructor instead). Python's implicit `self` becomes Java's explicit `this`, only needed to disambiguate a field from a parameter of the same name.

**Mini-Lab:** Define a `Book` class with title, author, and a method that returns a formatted string.

### Lab 6.2 — Encapsulation & Object Methods

Getters/setters replace Python's `@property`. Overriding `toString()`, `equals()`, and `hashCode()` replaces Python's dunder methods.

```java local
class Circle {
    private final double radius;

    Circle(double radius) { this.radius = radius; }

    double getArea() {
        return 3.14159 * radius * radius;
    }

    @Override
    public String toString() {
        return "Circle(" + radius + ")";
    }

    @Override
    public boolean equals(Object o) {
        if (!(o instanceof Circle other)) return false;
        return this.radius == other.radius;
    }

    @Override
    public int hashCode() {
        return Double.hashCode(radius);
    }
}
```

**🐍 Python vs Java:** Python's `@property def area(self): ...` becomes a plain Java method `getArea()` (by convention, not enforced) — Java has no property syntax that lets you call `circle.area` without parentheses. Python's `__repr__` maps to `toString()`; `__eq__` maps to `equals()`; there's no dunder for `__lt__`/`__add__` — instead you implement `Comparable<T>` (a `compareTo` method) for ordering, and operator overloading (`+`) doesn't exist in Java at all.

**Mini-Lab:** Extend `Circle` to implement `Comparable<Circle>`, and add a `getCircumference()` method.

### Lab 6.3 — Inheritance & Records

Inheritance shares behavior; `super` calls the parent — same concept as Python, different keyword.

```java local
class Enemy extends Player {
    private final int damage;

    Enemy(String name, int health, int damage) {
        super(name, health);
        this.damage = damage;
    }

    @Override
    void attack(Player other) {
        other.health -= this.damage;
    }
}
```

`record` auto-generates the constructor, accessors, `equals`, `hashCode`, and `toString` — Java's answer to `@dataclass`:

```java local
record Config(int width, int height, String bgChar) {
    Config() { this(80, 24, "."); }   // custom "default" constructor
}
```

**🐍 Python vs Java:** Python's `class Enemy(Player):` becomes Java's `class Enemy extends Player` — single inheritance only, exactly like Python restricted to one base class (Java has no multiple inheritance of classes, only of interfaces). Python's `@dataclass class Config: width: int = 80` becomes Java's `record Config(int width, int height, String bgChar)`, but Java records can't give per-field default values directly in the declaration — you add an overloaded constructor instead, as shown above.

**Mini-Lab:** Use a `record` to define an `Inventory` with items (`List<String>`), capacity (`int`), and a method to check if full.

### Animlab: Character Builder

Build a class hierarchy of game characters. Base class `Character` with getters for health/alive status, `Comparable` for comparison, a `record` for stats. Subclasses `Warrior`, `Mage`, `Archer` each with unique attack styles. Render stats as ASCII art.

```java local
abstract class Character implements Comparable<Character> {
    boolean isAlive() { ... }
    public int compareTo(Character other) { ... }
}

record Stats(int strength, int agility, int intellect) {}
```

---

### Lab 6.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Parcel Accessor**

**→ Challenge: Spot the Bug: Same Address**

**→ Challenge: Wallet Drawer**

**→ Challenge: Fare Override**

**→ Challenge: Spot the Bug: Two Counters**

**→ Challenge: Parcel Lockers**

---

**→ Challenge: Chapter 6 Knowledge Check — OOP: Classes & Objects**

## Chapter 7 — Type System

> [!story] Choose the right box
> Selvi stores parcel numbers and customer names on different shelves. Swapping their labels would make billing unreliable.

Concepts in this chapter: generics (`<T>`), bounded type parameters, wildcards (`? extends`/`? super`), sealed interfaces, `var` inference, `Optional` as a type

### Lab 7.0 — Choose the right box

Predict the output before pressing **Run**. A type parameter is a placeholder chosen at the call site. The same method can return a String for one caller and an Integer for another without an unchecked cast.

```java
static <T> T choose(T left, T right, boolean first) {
    return first ? left : right;
}
String label = choose("North", "South", false);
System.out.println(label);
```

**Check your prediction.** The program prints `South`. Try two integers instead. Assign the result to an Integer before printing it.

---

### Lab 7.1 — Java Was Always Statically Typed

Unlike Python (gradual typing added later via hints), Java has required types from day one — but `var` (Java 10+) reduces the verbosity for local variables.

```java local
static double total(List<Double> items) {
    return items.stream().mapToDouble(Double::doubleValue).sum();
}

static Optional<String> find(String name, String defaultValue) { ... }

var scores = new ArrayList<Integer>();  // type inferred from the right side
```

**🐍 Python vs Java:** Python's optional type hints (`def total(items: list[float]) -> float:`) are advisory only — nothing stops you from passing the wrong type at runtime. Java's types (`List<Double> items`) are **enforced by the compiler** — passing a `List<String>` simply won't compile. `var` narrows the *typing gap* somewhat (you don't repeat the type on both sides), but the type is still fixed at compile time, just inferred rather than written twice.

**Mini-Lab:** Write a method that takes a `List<String>` and returns a `Map<String, Integer>` of each string's length.

### Lab 7.2 — Generics & Bounded Types

Generic methods work with any type; bounded type parameters restrict what that type must support.

```java
static <T> T first(List<T> items) {
    return items.get(0);
}

static <T extends Comparable<T>> T maxItem(List<T> items) {
    return items.stream().max(Comparable::compareTo).orElseThrow();
}
```

Interfaces define structural contracts — Java's `Protocol`-equivalent, but it must be declared explicitly (no structural typing):

```java
interface Drawable {
    String render();
}

static void display(Drawable art) {
    System.out.println(art.render());
}
```

**🐍 Python vs Java:** Python's `TypeVar('T')` and `def first(items: list[T]) -> T` map closely to Java's `<T> T first(List<T> items)`. Python's `Protocol` (structural typing — "quacks like a duck, so it fits") has **no equivalent** in Java: Java's `interface` requires **explicit** implementation (`class Foo implements Drawable`) — a class must declare it implements the interface, even if it happens to have the right methods. This is a real philosophical difference: Python trusts shape, Java trusts declared contracts.

**Mini-Lab:** Define a `Comparable`-bounded generic `maxItem` function, and a `Drawable` interface with two implementing classes.

### Lab 7.3 — Sealed Interfaces & Advanced Patterns

`sealed` (Java 17+) restricts which classes may implement an interface — a closed, exhaustive alternative to Python's `Literal`.

```java
sealed interface Shape permits Circle, Square, Triangle {}

record Circle(double radius) implements Shape {}
record Square(double side) implements Shape {}
record Triangle(double base, double height) implements Shape {}

static double area(Shape shape) {
    return switch (shape) {
        case Circle c -> Math.PI * c.radius() * c.radius();
        case Square s -> s.side() * s.side();
        case Triangle t -> 0.5 * t.base() * t.height();
    };
}
```

Because `Shape` is `sealed`, the compiler knows these are the *only* three cases — the `switch` above needs no `default` branch.

**🐍 Python vs Java:** Python's `Literal["box", "line", "dots"]` restricts a *value*; Java's `sealed interface ... permits A, B, C` restricts *which classes can exist* — a stronger, structural guarantee the compiler actually checks (exhaustiveness in `switch`). There's no precise Python equivalent; the closest conceptual cousin is a tagged union enforced by a type checker, which Python's dynamic runtime can't fully replicate.

**Mini-Lab:** Define a sealed interface `PlayerProfile` for a player's level tier (Bronze, Silver, Gold), each with different bonus fields.

### Animlab: Type Safe Engine

Build a fully typed configuration engine. `Drawable` interface for renderable objects, a `record` for config schemas, generics for collections, `sealed` for constrained values.

```java local
interface Renderable {
    String render();
}

sealed interface ConfigStyle permits Minimal, Detailed, Full {}
record Minimal() implements ConfigStyle {}
record Detailed() implements ConfigStyle {}
record Full() implements ConfigStyle {}
```

---

### Lab 7.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Typed Default**

**→ Challenge: Safe Cast**

**→ Challenge: Bounded Sum**

**→ Challenge: Last Nonempty Box**

**→ Challenge: Mixed Payment Types**

**→ Challenge: Pair Reversal**

---

**→ Challenge: Chapter 7 Knowledge Check — Type System**

## Chapter 8 — Error Handling & Logging

> [!story] Keep the import running
> One parcel label is unreadable. Selvi still needs the valid weights after the damaged entry.

Concepts in this chapter: `try`/`catch`/`finally`, checked vs unchecked exceptions, custom exceptions, try-with-resources, SLF4J logging, MDC (correlation IDs)

### Lab 8.0 — Keep the import running

Predict the output before pressing **Run**. The position of try determines how much work is abandoned when parsing fails. Catch only the conversion error inside the loop so the next row still runs.

```java
String[] labels = {"4", "bad", "6"};
int total = 0;
for (String label : labels) {
    try {
        total += Integer.parseInt(label);
    } catch (NumberFormatException e) {
        continue;
    }
}
System.out.println(total);
```

**Check your prediction.** The program prints `10`. Replace bad with -3. Parsing accepts it. Where would a nonnegative weight rule belong?

---

### Lab 8.1 — Exceptions: Graceful Failure

Handle errors where they happen, let others propagate.

```java local
int result;
try {
    result = riskyOperation();
} catch (IllegalArgumentException e) {
    result = defaultValue();
} finally {
    cleanup();
}
```

**🐍 Python vs Java:** Java splits exceptions into two families Python doesn't distinguish: **checked** exceptions (like `IOException`) that the compiler *forces* you to either catch or declare with `throws`, and **unchecked** exceptions (like `IllegalArgumentException`, extending `RuntimeException`) that behave like Python's exceptions — no obligation to catch them. Python's `except...else` clause (runs only if no exception) has no Java equivalent; you simulate it with a boolean flag or restructure the code.

**Mini-Lab:** Write a safe division method that returns an `Optional<Integer>` (empty on division by zero) instead of crashing.

### Lab 8.2 — Custom Exceptions & Chaining

Domain-specific exceptions clarify intent — extend `RuntimeException` for unchecked, `Exception` for checked.

```java
// fails on purpose: the width is negative
class CanvasException extends RuntimeException {
    CanvasException(String message) { super(message); }
    CanvasException(String message, Throwable cause) { super(message, cause); }
}

class InvalidDimensionException extends CanvasException {
    InvalidDimensionException(String message) { super(message); }
}

throw new InvalidDimensionException("width must be positive");
```

Chain exceptions to preserve the original cause:

```java local
try {
    parseConfig();
} catch (IOException e) {
    throw new CanvasException("Failed to load config", e);
}
```

**🐍 Python vs Java:** Python's `raise InvalidDimension("...") from cause` maps to Java's `throw new CanvasException("...", cause)` — the second constructor argument is the chained cause, retrievable later via `.getCause()`. Python's exception hierarchy is entirely dynamic; Java's is fixed at compile time by which class you `extends`.

**Mini-Lab:** Create an exception hierarchy for a data validation system: `ValidationException` → `TypeValidationException`, `RangeValidationException`, `FormatValidationException`.

### Lab 8.3 — Logging & Correlation IDs

SLF4J (with Logback underneath) is Java's standard logging facade — the equivalent of Python's `logging` module.

```java local
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.slf4j.MDC;

Logger logger = LoggerFactory.getLogger(MyClass.class);

MDC.put("requestId", requestId);
logger.info("Processing canvas");
```

**🐍 Python vs Java:** Python's `logging.getLogger(__name__)` becomes Java's `LoggerFactory.getLogger(MyClass.class)` — Java loggers are typically named after the class, not the module. Python's `contextvars.ContextVar` for correlation IDs maps to Java's `MDC` (Mapped Diagnostic Context) — both attach request-scoped metadata that automatically appears in every subsequent log line.

**Mini-Lab:** Configure a Logback logger with a custom pattern that includes timestamp, level, and message. Log 3 events.

### Animlab: Robust Pipeline

Build a data processing pipeline with error handling at every stage. Custom exceptions for different failure types, a collected list of errors for batch processing, structured logging with correlation IDs, graceful fallbacks.

```java local
static List<Result> processBatch(List<Item> items) {
    List<Result> results = new ArrayList<>();
    List<Exception> errors = new ArrayList<>();
    for (Item item : items) {
        try {
            results.add(processOne(item));
        } catch (IllegalArgumentException e) {
            errors.add(e);
        }
    }
    if (!errors.isEmpty()) {
        throw new BatchProcessingException("Batch errors", errors);
    }
    return results;
}
```

---

### Lab 8.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Read a Token**

**→ Challenge: Spot the Bug: Missing Row**

**→ Challenge: Error Receipt**

**→ Challenge: Recover a Batch**

**→ Challenge: Deepest Cause**

**→ Challenge: Failure Bursts**

---

**→ Challenge: Chapter 8 Knowledge Check — Error Handling & Logging**

## Chapter 9 — I/O, Files & CLI

> [!story] Preserve empty fields
> A clerk exports three columns but sometimes leaves the last one blank. Selvi needs to distinguish a blank phone number from a missing column.

Concepts in this chapter: `java.nio.file.Path`/`Files`, `Scanner`, Jackson (CSV/JSON), `java.util.regex`, `picocli` (CLI args)

### Lab 9.0 — Preserve empty fields

Predict the output before pressing **Run**. String.split accepts a regex and a limit. A negative limit retains trailing empty fields. This shortcut is for unquoted data only. A comma inside quoted CSV needs a real parser.

```java
String row = "A7,Salem,";
String[] parts = row.split(",", -1);
System.out.println(parts.length);
```

**Check your prediction.** The program prints `3`. Remove the negative limit. Compare the widths before using parts[2].

---

### Lab 9.1 — Paths & File I/O with `java.nio.file`

`java.nio.file` is the modern Java way to handle files — parallel to Python's `pathlib`.

```java
Path dataDir = Path.of("data");
Files.createDirectories(dataDir);
Path file = dataDir.resolve("notes.txt");
Files.writeString(file, "Hello from Java Lab");
String content = Files.readString(file);
```

**🐍 Python vs Java:** Python's `Path("data") / "notes.txt"` becomes Java's `Path.of("data").resolve("notes.txt")` — same idea (path composition), but `/` operator overloading doesn't exist in Java. Python's `file.write_text(...)`/`file.read_text()` map almost verbatim to `Files.writeString(...)`/`Files.readString(...)`.

**Mini-Lab:** Write a method that takes a directory path, lists all `.txt` files, and returns their sizes.

### Lab 9.2 — CSV, JSON & Regex

Jackson handles JSON (CSV needs a small library like `commons-csv`, since Java has no built-in CSV reader):

```java local
ObjectMapper mapper = new ObjectMapper();
List<Map<String, Object>> rows = mapper.readValue(
    new File("data.json"), new TypeReference<>() {}
);
mapper.writerWithDefaultPrettyPrinter().writeValue(new File("out.json"), rows);
```

Regex for pattern matching:

```java local
import java.util.regex.*;

Matcher matcher = Pattern.compile("error: (\\w+)").matcher(logLine);
if (matcher.find()) {
    String code = matcher.group(1);
}
```

**🐍 Python vs Java:** Python's built-in `csv`/`json` modules become external Jackson/`commons-csv` dependencies in Java — nothing this common ships in the JDK itself. Python's `re.search(r"error: (\w+)", line)` becomes Java's `Pattern.compile(...).matcher(line)` — note the doubled backslash (`\\w`) since Java string literals need escaping that Python's raw strings (`r"..."`) avoid.

**Mini-Lab:** Read a CSV of scores, compute averages, write results as JSON.

### Lab 9.3 — CLI with picocli

`picocli` builds command-line tools with annotations — parallel to Python's `argparse`.

```java local
@Command(name = "canvastool")
class CanvasTool implements Runnable {
    @Parameters(index = "0", description = "Input file")
    String input;

    @Option(names = "--format", defaultValue = "json")
    String format;

    public void run() { ... }
}
```

**🐍 Python vs Java:** Python's `argparse.ArgumentParser()` + `add_argument(...)` is imperative (build a parser object step by step); `picocli` is declarative (annotate fields, and the library builds the parser for you). Both produce `--help` text automatically and validate types.

**Mini-Lab:** Build a CLI tool that takes a file path and optional `--uppercase` flag, reads the file, and prints its content (optionally uppercased).

### Animlab: File Explorer

Build a CLI tool that explores a directory tree, analyzes CSV/JSON data files, generates a visual ASCII report, and writes the results. Uses `java.nio.file` for walking, Jackson/`commons-csv` for parsing, regex for pattern matching, `picocli` for CLI.

```java local
static String explore(String path, String pattern) {
    // Walk directory, analyze files, return ASCII report
}
```

---

### Lab 9.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: File Extension**

**→ Challenge: Read Flags**

**→ Challenge: Log Tail**

**→ Challenge: Spot the Bug: Field Width**

**→ Challenge: Last Option**

**→ Challenge: Quoted Column Count**

---

**→ Challenge: Chapter 9 Knowledge Check — I/O, Files & CLI**

## Chapter 10 — SQL & Databases

> [!story] All or nothing
> A bulk dispatch has two withdrawals. The second one is too large, so Selvi must keep the original stock.

Concepts in this chapter: JDBC, `PreparedStatement`, transactions, Spring Data JPA / Hibernate, Flyway migrations

### Lab 10.0 — All or nothing

Predict the output before pressing **Run**. This in-memory model uses a trial balance. In a database use a transaction, commit only after every operation succeeds and roll back on failure. A transaction also needs concurrency control when buyers compete.

```java
int stock = 5;
int trial = stock;
for (int demand : new int[]{2, 4}) {
    trial -= demand;
    if (trial < 0) break;
}
if (trial >= 0) stock = trial;
System.out.println(stock);
```

**Check your prediction.** The program prints `5`. Change 4 to 3. Verify that selling the last item succeeds.

---

### Lab 10.1 — JDBC: The Raw Connection

JDBC is Java's lowest-level database API — parallel to Python's `sqlite3` module.

```java local
try (Connection conn = DriverManager.getConnection("jdbc:sqlite:gallery.db")) {
    conn.createStatement().execute(
        "CREATE TABLE IF NOT EXISTS canvases (id INTEGER PRIMARY KEY, title TEXT, content TEXT)");

    PreparedStatement stmt = conn.prepareStatement(
        "INSERT INTO canvases (title, content) VALUES (?, ?)");
    stmt.setString(1, "My Art");
    stmt.setString(2, "*** Java ***");
    stmt.executeUpdate();
}
```

**🐍 Python vs Java:** Python's `sqlite3.connect(...)` with `?` placeholders maps almost exactly to JDBC's `DriverManager.getConnection(...)` with `PreparedStatement` — both use parameterized queries to avoid SQL injection. Java's try-with-resources (`try (Connection conn = ...)`) auto-closes the connection, similar to Python's `with sqlite3.connect(...) as conn:`.

**Mini-Lab:** Create a table, insert 3 rows, query them back, format as an ASCII table.

### Lab 10.2 — Spring Data JPA: The ORM Way

Spring Data JPA (built on Hibernate) is Java's SQLAlchemy-equivalent — annotated entities, repository interfaces.

```java local
@Entity
@Table(name = "canvases")
class Canvas {
    @Id @GeneratedValue
    Long id;
    String title;
    String content;
}

interface CanvasRepository extends JpaRepository<Canvas, Long> {
    List<Canvas> findByTitleContaining(String keyword);
}

// Usage:
canvasRepository.save(new Canvas("Hello", "World"));
```

**🐍 Python vs Java:** Python's SQLAlchemy `class Canvas(Base): __tablename__ = ...` with `Column(...)` becomes Java's `@Entity` annotated class with `@Id`/`@GeneratedValue`. The biggest difference: Spring Data JPA lets you **derive queries from method names** — `findByTitleContaining(keyword)` auto-generates the SQL, no query-writing needed, a level of "magic" SQLAlchemy doesn't offer out of the box.

**Mini-Lab:** Define a `User` entity with name and email, write a repository method that finds users by email domain.

### Animlab: Canvas Gallery DB

Build a database-backed gallery for ASCII art. JPA entity for artworks, Spring Data repository for queries, parameterized search, `@Transactional` for batch operations.

```java local
interface CanvasRepository extends JpaRepository<Canvas, Long> {
    List<Canvas> findByTitleContainingIgnoreCase(String keyword);
}
```

### Lab 10.4 — Flyway Migrations

Schema evolution is version-controlled with SQL migration files — Java's Alembic-equivalent.

```bash
mkdir -p src/main/resources/db/migration
```

Migrations are plain SQL files named by version:

```sql
-- V1__create_canvases.sql
CREATE TABLE canvases (id BIGINT PRIMARY KEY, title TEXT, content TEXT);

-- V2__add_canvas_color.sql
ALTER TABLE canvases ADD COLUMN color TEXT;
```

Flyway runs automatically on Spring Boot startup, or manually:

```bash
mvn flyway:migrate
mvn flyway:info
```

**🐍 Python vs Java:** Alembic auto-generates migration scripts from model diffs (`alembic revision --autogenerate`); Flyway takes the opposite approach — you write **plain versioned SQL files** yourself (`V1__...sql`, `V2__...sql`), and Flyway just tracks which have run. Less "magic", more explicit control over the exact SQL executed.

**Mini-Lab:** Write a Flyway migration that adds a `color` column to the Canvas table, and run it.

---

### Lab 10.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Bind Slots**

**→ Challenge: Unique Keys**

**→ Challenge: Spot the Bug: Foreign Key Check**

**→ Challenge: Join Cardinality**

**→ Challenge: Stock Transaction**

**→ Challenge: Revision Race**

---

**→ Challenge: Chapter 10 Knowledge Check — SQL & Databases**

## Chapter 11 — Testing

> [!story] Catch an off-by-one error
> The depot promises free delivery at 500 paise. A developer accidentally required more than 500.

Concepts in this chapter: JUnit 5, `@Test`, `@ParameterizedTest`, Mockito mocks, AssertJ assertions, JaCoCo coverage

### Lab 11.0 — Catch an off-by-one error

Predict the output before pressing **Run**. A test is most useful where two plausible implementations disagree. Expected values here come from the written policy, independently of the method being checked.

```java
int[] bills = {499, 500, 501};
for (int bill : bills) {
    boolean policy = bill >= 500;
    boolean actual = bill > 500;
    if (actual != policy) System.out.println(bill);
}
```

**Check your prediction.** The program prints `500`. Repair the operator. Explain why testing only 501 gave false confidence.

---

### Lab 11.1 — JUnit 5 Basics

JUnit discovers and runs `@Test`-annotated methods — Java's pytest-equivalent.

```java local
// CanvasTest.java
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class CanvasTest {
    @Test
    void canvasCreatesBox() {
        String result = asciiCanvas("Hi");
        assertTrue(result.contains("Hi"));
        assertTrue(result.startsWith("╔"));
        assertTrue(result.endsWith("╝"));
    }
}
```

Run: `mvn test`

**🐍 Python vs Java:** pytest discovers any function named `test_*`; JUnit requires the explicit `@Test` annotation. Both frameworks auto-discover test *classes*/*files*, but JUnit's annotation-driven style is more explicit about what is and isn't a test.

**Mini-Lab:** Write 3 test methods for `asciiCanvas` from Chapter 1.

### Lab 11.2 — Parameterized Tests

`@ParameterizedTest` runs the same test body across multiple inputs.

```java local
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

@ParameterizedTest
@CsvSource({"A,11", "Hello,15", "'',0"})
void canvasWidth(String word, int expectedLen) {
    String result = asciiCanvas(word);
    if (!word.isEmpty()) {
        String[] lines = result.split("\n");
        assertEquals(expectedLen, lines[0].length());
    }
}
```

**🐍 Python vs Java:** pytest's `@pytest.mark.parametrize("word,expected_len", [...])` maps closely to JUnit's `@ParameterizedTest` with `@CsvSource` (or `@MethodSource` for complex objects) — same goal, slightly more ceremony to wire up the data source.

**Mini-Lab:** Write a parameterized test for `mathChain` with 5 cases.

### Lab 11.3 — Mockito & Property Tests

Mockito mocks dependencies; jqwik brings property-based testing to the JVM.

```java local
import static org.mockito.Mockito.*;

@Test
void testLoadCanvas() {
    FileReader mockReader = mock(FileReader.class);
    when(mockReader.read()).thenReturn("test data");
    String result = loadCanvas(mockReader);
    assertEquals("test data", result);
}
```

```java local
import net.jqwik.api.*;

@Property
void canvasAlwaysHasBorder(@ForAll @StringLength(min = 1, max = 20) String word) {
    String result = asciiCanvas(word);
    assertTrue(result.startsWith("╔"));
}
```

**🐍 Python vs Java:** Python's `unittest.mock.patch` decorator and Java's `Mockito.mock(...)` do the same job with different mechanics — Java mocks are explicit objects you pass in (favoring constructor/dependency injection), while Python patches modules/attributes directly. Python's `hypothesis` and Java's `jqwik` are near-identical in philosophy: both generate random inputs to test invariants (`@given` vs `@Property`/`@ForAll`).

**Mini-Lab:** Mock a database connection and test that a method handles DB errors gracefully.

### Animlab: Test the Canvas

Write a comprehensive test suite for the entire canvas system. `@BeforeEach` fixtures for reusable test data, parameterized edge cases, Mockito mocks for file I/O, jqwik property tests for rendering invariants.

```java local
@Property
void canvasInvariant(@ForAll @StringLength(min = 1, max = 30) String word) {
    String result = asciiCanvas(word);
    String[] lines = result.split("\n");
    assertEquals(3, lines.length);
    assertEquals(lines[0].length(), lines[1].length());
}
```

---

### Lab 11.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: First Failing Case**

**→ Challenge: Spot the Bug: Tolerance Band**

**→ Challenge: Parameter Matrix**

**→ Challenge: Mock Sequence**

**→ Challenge: Flaky Runs**

**→ Challenge: Boundary Detector**

---

**→ Challenge: Chapter 11 Knowledge Check — Testing**

### Independent assessment — Parcel Audit

Audit an import of id:paise rows. Require exactly two fields, a nonblank trimmed id and a trimmed positive int amount. Keep only the first valid row per case-sensitive id. Count all other rows as rejected. Return accepted count, long total and rejected count joined with slashes. Work without hints and test a failure followed by a valid retry.

**→ Challenge: Independent Project — Parcel Audit**

## Chapter 12 — Web APIs with Spring Boot

> [!story] From a request to a receipt
> Selvi wants the checkout button to explain why a parcel could not be booked.

Concepts in this chapter: `@RestController`, `@RequestBody`, dependency injection (`@Autowired`/constructor injection), `@Async`, filters/interceptors, embedded Tomcat

### Lab 12.0 — From a request to a receipt

Predict the output before pressing **Run**. Separate HTTP transport from the business decision. A malformed quantity and a valid request that conflicts with inventory need different responses. Only a successful creation earns 201.

```java
int quantity = 3;
int stock = 2;
int status = 201;
if (quantity <= 0) status = 400;
else if (quantity > stock) status = 409;
System.out.println(status);
```

**Check your prediction.** The program prints `409`. Try zero, then the exact stock. Move this decision into a method before connecting a controller.

---

### Lab 12.1 — First API Endpoint

Spring Boot makes building APIs fast — Java's FastAPI-equivalent.

```java local
@RestController
class CanvasController {

    record CanvasRequest(String word, String style) {}

    @PostMapping("/canvas")
    CanvasResponse createCanvas(@RequestBody CanvasRequest req) {
        return new CanvasResponse(asciiCanvas(req.word()));
    }
}
```

Run: `mvn spring-boot:run`

**🐍 Python vs Java:** FastAPI's `class CanvasRequest(BaseModel)` becomes a Spring `record CanvasRequest(String word, String style)` — both auto-validate and auto-deserialize the request body. FastAPI's `@app.post("/canvas")` becomes Spring's `@PostMapping("/canvas")`. FastAPI runs on `uvicorn`; Spring Boot embeds Tomcat directly in the JAR — no separate server process to configure.

**Mini-Lab:** Create a GET endpoint `/health` that returns `{"status": "ok"}`.

### Lab 12.2 — Dependency Injection & Validation

Constructor injection is Spring's idiomatic DI style — Java's `Depends()` equivalent.

```java local
@RestController
class CanvasController {
    private final CanvasService canvasService;

    CanvasController(CanvasService canvasService) {   // Spring injects this automatically
        this.canvasService = canvasService;
    }

    @PostMapping("/canvas")
    ResponseEntity<CanvasResponse> createCanvas(@Valid @RequestBody CanvasRequest req) {
        return ResponseEntity.status(201).body(canvasService.create(req));
    }
}

record CanvasRequest(
    @NotBlank @Size(min = 1, max = 50) String word,
    String style
) {}
```

**🐍 Python vs Java:** FastAPI's `Depends(get_db)` (explicit, per-endpoint) becomes Spring's constructor injection (implicit, wired once per class by the framework) — Spring's IoC container resolves dependencies application-wide, rather than per-route. FastAPI's Pydantic `Field(min_length=1)` becomes Java's Bean Validation annotations (`@NotBlank`, `@Size`) directly on the record fields.

**Mini-Lab:** Add a `CanvasService` with constructor-injected dependencies, and validate that `word` is 1-50 characters.

### Lab 12.3 — Testing the API

Spring's `TestRestTemplate`/`MockMvc` wraps HTTP calls so you can test endpoints without a running server — Java's `TestClient`-equivalent.

```java local
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
class CanvasApiTest {
    @Autowired TestRestTemplate restTemplate;

    @Test
    void canvasEndpoint() {
        var response = restTemplate.postForEntity("/canvas",
            new CanvasRequest("Test", "box"), CanvasResponse.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
        assertTrue(response.getBody().canvas().contains("Test"));
    }

    @Test
    void healthEndpoint() {
        var response = restTemplate.getForEntity("/health", Map.class);
        assertEquals(HttpStatus.OK, response.getStatusCode());
    }

    @Test
    void validationError() {
        var response = restTemplate.postForEntity("/canvas",
            new CanvasRequest("", "box"), String.class);
        assertEquals(HttpStatus.BAD_REQUEST, response.getStatusCode());
    }

    @Test
    void notFound() {
        var response = restTemplate.getForEntity("/canvases/999", String.class);
        assertEquals(HttpStatus.NOT_FOUND, response.getStatusCode());
    }
}
```

**🐍 Python vs Java:** FastAPI's `TestClient` wraps `httpx` and runs entirely in-process without a network call. Spring's `TestRestTemplate` (with `RANDOM_PORT`) actually **starts a real embedded server** on a random port for the test — slightly heavier, but tests the full HTTP stack end to end. `MockMvc` is Spring's lighter, in-process alternative closer to FastAPI's `TestClient`.

**Mini-Lab:** Write `TestRestTemplate` tests for all CRUD endpoints in the Canvas API — test 201 on create, 200 on read, 404 on missing, 400 on invalid input.

---

### Lab 12.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Status Mapper**

**→ Challenge: Spot the Bug: New Order**

**→ Challenge: Page Request**

**→ Challenge: Deduplicated Checkout**

---

**→ Challenge: Chapter 12 Knowledge Check — Web APIs with Spring Boot**

## Chapter 13 — Concurrency

> [!story] Two workers share a queue
> The first clerk needs six minutes. The second clerk is free after only two minutes and can take the third job.

Concepts in this chapter: `Thread`, `ExecutorService`, `CompletableFuture`, `Future.get(timeout)`, virtual threads (Java 21), `Semaphore`

### Lab 13.0 — Two workers share a queue

Predict the output before pressing **Run**. Use two finish times to model workers. Always assign the next job to the earlier finish. This deterministic model explains scheduling without relying on thread timing.

```java
int a = 0;
int b = 0;
for (int job : new int[]{6, 2, 3}) {
    if (a <= b) a += job;
    else b += job;
}
System.out.println(Math.max(a, b));
```

**Check your prediction.** The program prints `6`. Change the middle job to 5 and trace both finish times. Compare with one worker.

---

### Lab 13.1 — Threads & CompletableFuture Basics

Threads run concurrently and, unlike Python's GIL-bound threads, can run **in true parallel** on multiple CPU cores.

```java local
CompletableFuture<String> fetchData(String url) {
    return CompletableFuture.supplyAsync(() -> {
        sleep(1000);  // simulate IO
        return "data from " + url;
    });
}

void main() throws Exception {
    String result = fetchData("https://example.com").get();
    System.out.println(result);
}
```

**🐍 Python vs Java:** Python's `async def`/`await` (cooperative, single-threaded concurrency due to the GIL) is philosophically different from Java's `Thread`/`CompletableFuture` (genuine OS-level parallelism, no GIL). Python's `asyncio.run(main())` starts an event loop; Java's `CompletableFuture` schedules work onto a thread pool. The mental model shift: Python concurrency is about *not blocking a single thread*; Java concurrency is about *actually running things in parallel*.

**Mini-Lab:** Write 3 methods that each simulate a delay and return a message. Run them sequentially vs via `CompletableFuture` to see the time difference.

### Lab 13.2 — Concurrency: `allOf` & Virtual Threads

Run multiple tasks concurrently with `CompletableFuture.allOf`, or use Java 21's lightweight virtual threads:

```java local
CompletableFuture<String> f1 = fetchData("url1");
CompletableFuture<String> f2 = fetchData("url2");
CompletableFuture<String> f3 = fetchData("url3");
CompletableFuture.allOf(f1, f2, f3).join();

// Virtual threads (Java 21+) — cheap, can spawn millions:
try (var executor = Executors.newVirtualThreadPerTaskExecutor()) {
    executor.submit(() -> fetchData("url1").join());
    executor.submit(() -> fetchData("url2").join());
}
```

**🐍 Python vs Java:** Python's `asyncio.gather(...)` maps to Java's `CompletableFuture.allOf(...)`. Python's `asyncio.TaskGroup` (3.11+, structured concurrency) has a close cousin in Java's virtual threads with `StructuredTaskScope` (preview API) — both aim to make concurrent code read like sequential code while auto-cancelling siblings on failure.

**Mini-Lab:** Use `CompletableFuture.allOf` to render 5 canvases concurrently, each with a simulated delay.

### Lab 13.3 — Advanced Patterns

`Semaphore` for rate limiting; `CompletableFuture.supplyAsync` with a custom executor for CPU-bound work:

```java local
Semaphore sem = new Semaphore(3);

CompletableFuture<String> limitedFetch(String url) {
    return CompletableFuture.supplyAsync(() -> {
        try {
            sem.acquire();
            return fetchData(url).join();
        } catch (InterruptedException e) {
            throw new RuntimeException(e);
        } finally {
            sem.release();
        }
    });
}
```

**🐍 Python vs Java:** `asyncio.Semaphore` and Java's `java.util.concurrent.Semaphore` work almost identically — both cap how many concurrent operations run at once. Python's `asyncio.to_thread(...)` (escape the event loop for CPU-bound work) has a rough Java parallel in submitting to a dedicated `ExecutorService` with a fixed thread pool sized to your CPU count.

**Mini-Lab:** Write a method that processes 10 items with a `Semaphore(2)` to limit concurrency, timing each batch.

### Animlab: Async Canvas Renderer

Render multiple canvases concurrently using `CompletableFuture` and virtual threads. `allOf` for waiting on all results, `Semaphore` for rate limiting, a dedicated executor for CPU-bound rendering, `.get(timeout, unit)` for slow operations.

```java local
List<String> renderGallery(List<String> words) {
    Semaphore sem = new Semaphore(3);
    var futures = words.stream()
        .map(word -> renderOne(word, sem))
        .toList();
    return futures.stream().map(CompletableFuture::join).toList();
}
```

---

### Lab 13.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Parallel Clock**

**→ Challenge: Spot the Bug: Deadline Misses**

**→ Challenge: Completion Order**

**→ Challenge: Worker Pool**

---

**→ Challenge: Chapter 13 Knowledge Check — Concurrency**

## Chapter 13B — WebSockets & Real-Time

> [!story] Reconnect without gaps
> A delivery board loses its connection after event 3. It later receives events 5 and 4 out of order.

Concepts in this chapter: Spring `WebSocketHandler`, session management, broadcast pattern, connection lifecycle

### Lab 13B.0 — Reconnect without gaps

Predict the output before pressing **Run**. An acknowledgement is a promise that every earlier sequence arrived. Buffer later frames and advance only while the next number is available.

```java
Set<Integer> pending = new HashSet<>();
int ack = 3;
pending.add(5);
pending.add(4);
while (pending.remove(ack + 1)) {
    ack++;
}
System.out.println(ack);
```

**Check your prediction.** The program prints `5`. Remove the arrival of 4. Why must the server keep frame 5 available?

---

### Lab 13B.1 — WebSocket Server

Spring's `WebSocketHandler` provides server-side WebSocket support.

```java local
class EchoHandler extends TextWebSocketHandler {
    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        session.sendMessage(new TextMessage("Echo: " + message.getPayload()));
    }
}

@Configuration
@EnableWebSocket
class WebSocketConfig implements WebSocketConfigurer {
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(new EchoHandler(), "/ws/echo");
    }
}
```

**🐍 Python vs Java:** Python's `websockets` library uses a single `async def handler(websocket)` function with `async for message in websocket`. Spring's approach is class-based — you extend `TextWebSocketHandler` and override lifecycle methods (`handleTextMessage`, `afterConnectionEstablished`, `afterConnectionClosed`), then register the handler with a path via `@Configuration`.

**Mini-Lab:** Create a WebSocket echo server. Connect with a WebSocket client, send a message, verify the echo response.

### Lab 13B.2 — Broadcast Pattern

Real-time apps need to broadcast messages to all connected clients — track sessions in a thread-safe collection.

```java local
class ChatHandler extends TextWebSocketHandler {
    private final Set<WebSocketSession> sessions = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.add(session);
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) throws Exception {
        for (WebSocketSession s : sessions) {
            if (!s.equals(session) && s.isOpen()) {
                s.sendMessage(message);
            }
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        sessions.remove(session);
    }
}
```

**🐍 Python vs Java:** Python's `websockets.broadcast(connected - {websocket}, message)` is one line; Java's version needs an explicit loop over a thread-safe `Set` (`ConcurrentHashMap.newKeySet()`, since multiple client threads mutate it concurrently) — a reminder that Java's true multithreading requires you to think about thread safety even in "simple" broadcast logic, where Python's single-threaded event loop sidesteps the issue entirely.

**Mini-Lab:** Build a chat room where every connected client receives messages from all other clients.

---

### Lab 13B.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Frame Kind**

**→ Challenge: Room Members**

**→ Challenge: Spot the Bug: Replay Frames**

**→ Challenge: Contiguous Ack**

---

**→ Challenge: Chapter 13B Knowledge Check — WebSockets & Real-Time**

## Chapter 14 — Security

> [!story] Who owns the receipt?
> A customer signs in and asks for a receipt that belongs to another account.

Concepts in this chapter: SQL injection prevention, Bean Validation, path traversal prevention, secret management, dependency auditing, Spring Security + JWT

### Lab 14.0 — Who owns the receipt?

Predict the output before pressing **Run**. Authentication establishes an identity. Authorization makes a decision about an action on a particular resource. Use the owner stored on the server and the identity from the signed-in session.

```java
int actor = 8;
int owner = 9;
boolean admin = false;
boolean allowed = actor > 0 && (actor == owner || admin);
System.out.println(allowed);
```

**Check your prediction.** The program prints `false`. Try actor zero and admin true. Check that an unsigned request still fails.

---

### Lab 14.1 — Injection Prevention

Never build SQL with string concatenation — always use `PreparedStatement` parameters.

```java local
// BAD — SQL injection vulnerability:
String query = "SELECT * FROM users WHERE name = '" + name + "'";

// GOOD — parameterized:
PreparedStatement stmt = conn.prepareStatement("SELECT * FROM users WHERE name = ?");
stmt.setString(1, name);
```

**🐍 Python vs Java:** Identical principle, identical fix — Python's `cursor.execute(query, (name,))` and Java's `stmt.setString(1, name)` both separate the query structure from user data so it can never be interpreted as SQL. If you're using Spring Data JPA, this is handled for you automatically by the framework.

**Mini-Lab:** Fix a vulnerable query method that concatenates user input directly into SQL.

### Lab 14.2 — Input Validation & Secrets

Bean Validation annotations validate inputs; secrets come from environment variables or a config server.

```java local
record CanvasRequest(
    @NotBlank @Size(min = 1, max = 50) @Pattern(regexp = "^[a-zA-Z ]+$") String word
) {}

// Secrets from environment (application.yml or System.getenv):
String databaseUrl = System.getenv("DATABASE_URL");
if (databaseUrl == null) {
    throw new IllegalStateException("DATABASE_URL not set");
}
```

**🐍 Python vs Java:** Pydantic's `Field(min_length=1, max_length=50, pattern=r"...")` maps directly to Java's `@Size`/`@Pattern` annotations. Python's `os.getenv(...)` becomes Java's `System.getenv(...)` — same idea, same discipline of never hardcoding secrets.

**Mini-Lab:** Add validation to a method that takes a filename — reject paths with `..` or `/` to prevent path traversal.

### Lab 14.3 — Dependency Auditing

Scan dependencies for known vulnerabilities with OWASP Dependency-Check.

```bash
mvn org.owasp:dependency-check-maven:check
```

Integrate into CI/CD:

```yaml
- name: Security audit
  run: mvn org.owasp:dependency-check-maven:check
```

**🐍 Python vs Java:** Python's `pip-audit`/`safety` and Java's OWASP Dependency-Check plugin serve the same purpose — scanning your dependency tree against known CVE databases — just wired in via Maven/Gradle rather than pip.

**Mini-Lab:** Run OWASP Dependency-Check on a project and interpret the report (or simulate the audit check in code).

### Animlab: Secure Gallery

Harden the Canvas API: parameterized queries everywhere, Bean Validation on every input, secrets via environment variables (never hardcoded), CORS whitelist, dependency audit as a CI step.

```java local
record SearchRequest(@NotBlank @Size(min = 1, max = 100) String q) {}
```

### Lab 14.4 — JWT Authentication

Add token-based auth to the Canvas API using Spring Security and the `jjwt` library.

```java local
@Service
class TokenService {
    private final SecretKey key = Keys.hmacShaKeyFor(
        System.getenv("JWT_SECRET").getBytes());

    String createAccessToken(String userId) {
        return Jwts.builder()
            .subject(userId)
            .expiration(new Date(System.currentTimeMillis() + 30 * 60 * 1000))
            .signWith(key)
            .compact();
    }

    String validateAndGetUserId(String token) {
        Claims claims = Jwts.parser().verifyWith(key).build()
            .parseSignedClaims(token).getPayload();
        return claims.getSubject();
    }
}

@Service
class PasswordService {
    private final BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();

    String hash(String password) { return encoder.encode(password); }
    boolean verify(String plain, String hashed) { return encoder.matches(plain, hashed); }
}
```

**🐍 Python vs Java:** `python-jose`'s `jwt.encode(data, secret, algorithm="HS256")` maps to Java's `Jwts.builder()...signWith(key).compact()`, and `passlib`'s `CryptContext(schemes=["bcrypt"])` maps to Spring Security's `BCryptPasswordEncoder`. The concepts — sign, verify, expire, hash-and-check — are identical; only the library API shape differs.

**Mini-Lab:** Add `TokenService` and `PasswordService` to the Canvas API, protecting the create-canvas endpoint behind a valid JWT.

---

### Lab 14.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Private Receipt**

**→ Challenge: Allowed Domain**

**→ Challenge: Public Fields**

**→ Challenge: Approval Matrix**

---

**→ Challenge: Chapter 14 Knowledge Check — Security**

## Chapter 15 — Production & DevOps

> [!story] Rebuild only what changed
> A new release changes application code while dependencies remain the same.

Concepts in this chapter: Maven/Gradle build lifecycle, Docker multi-stage builds, GitHub Actions CI/CD, `application.yml` profiles, JVM tuning

### Lab 15.0 — Rebuild only what changed

Predict the output before pressing **Run**. Container image layers depend on earlier layers. Reusing the same dependency step saves work only when its inputs and parent layers still match.

```java
String[] old = {"base","deps","v1"};
String[] next = {"base","deps","v2"};
int same = 0;
while (same < next.length && old[same].equals(next[same])) {
    same++;
}
System.out.println(next.length - same);
```

**Check your prediction.** The program prints `1`. Change the base layer and leave later names unchanged. Count the rebuilt layers again.

---

### Lab 15.1 — Build Lifecycle

Maven (or Gradle) compiles, tests, and packages your app into a runnable JAR.

```bash
mvn clean package        # compile, test, produce target/app.jar
mvn spring-boot:run       # run directly without packaging
java -jar target/app.jar  # run the packaged JAR
```

**🐍 Python vs Java:** Python ships as source and needs an interpreter + dependencies installed on the target machine (`pip install -r requirements.txt`). Java compiles to a single self-contained JAR (with Spring Boot's "fat JAR" packaging, dependencies included) — you only need a JVM on the target, nothing else installed.

**Mini-Lab:** Package the Canvas API into a runnable JAR and start it with `java -jar`.

### Lab 15.2 — Docker & Multi-Stage Builds

Multi-stage builds keep the final image small by separating the build environment from the runtime.

```dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY . .
RUN mvn clean package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
CMD ["java", "-jar", "app.jar"]
```

**🐍 Python vs Java:** Both ecosystems use multi-stage Docker builds for the same reason — keep build tools (Maven, pip, compilers) out of the final runtime image. Java's final image only needs a JRE (not a full JDK); Python's final image only needs the interpreter plus installed packages, not build tooling like `gcc`.

**Mini-Lab:** Write a multi-stage Dockerfile for the Canvas API and build/run the image locally.

### Lab 15.3 — CI/CD & Profiles

GitHub Actions runs your build/test pipeline; `application.yml` profiles separate dev/staging/prod config.

```yaml
# .github/workflows/ci.yml
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with: { java-version: '21', distribution: 'temurin' }
      - run: mvn clean verify
```

```yaml
# application-prod.yml
spring:
  datasource:
    url: ${DATABASE_URL}
logging:
  level:
    root: WARN
```

**🐍 Python vs Java:** Python typically manages environments with `pydantic-settings` reading `.env` files per environment. Spring Boot's profile system (`application-{profile}.yml`, activated via `SPRING_PROFILES_ACTIVE=prod`) achieves the same environment-specific config, just with YAML instead of `.env` key-value pairs.

**Mini-Lab:** Set up GitHub Actions to run `mvn clean verify` on every push, and create `application-dev.yml`/`application-prod.yml` profiles.

### Animlab: Full Deployment Pipeline

Combine everything: multi-stage Docker build, GitHub Actions CI that runs tests and builds the image, environment-specific profiles, and a `docker-compose.yml` that runs the app plus its database together.

```yaml
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      SPRING_PROFILES_ACTIVE: prod
    depends_on: [db]
  db:
    image: postgres:16
```

---

### Lab 15.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Build Stage**

**→ Challenge: Spot the Bug: Environment Port**

**→ Challenge: Image Layers**

**→ Challenge: Safe Rollout**

---

**→ Challenge: Chapter 15 Knowledge Check — Production & DevOps**

## Chapter 16 — Fullstack Bridge: Frontend Meets Backend

> [!story] The slow reply arrives last
> A student searches for a parcel twice. The first request finishes after the second.

Concepts in this chapter: CORS configuration, serving static frontend assets, `fetch`-to-Spring-Boot communication, structured error responses

### Lab 16.0 — The slow reply arrives last

Predict the output before pressing **Run**. Store a request ID when issuing a search. Accept the matching response and ignore older results so a late reply cannot replace the current display.

```java
int latest = 2;
String display = "waiting";
for (int id : new int[]{2, 1}) {
    if (id == latest) display = "result " + id;
}
System.out.println(display);
```

**Check your prediction.** The program prints `result 2`. Remove the ID check. Notice which response wins now.

---

### Lab 16.1 — CORS Configuration

Browsers block cross-origin requests by default — configure Spring to allow your frontend's origin.

```java local
@Configuration
class CorsConfig implements WebMvcConfigurer {
    public void addCorsMappings(CorsRegistry registry) {
        registry.addMapping("/api/**")
            .allowedOrigins("http://localhost:3000")
            .allowedMethods("GET", "POST", "PUT", "DELETE");
    }
}
```

**🐍 Python vs Java:** FastAPI's `CORSMiddleware` (add once at app creation) and Spring's `WebMvcConfigurer.addCorsMappings` do the same job — whitelist origins/methods for cross-origin requests. Both need explicit configuration; neither allows cross-origin requests by default.

**Mini-Lab:** Configure CORS so a frontend running on `localhost:3000` can call the Canvas API.

### Lab 16.2 — Structured Error Responses

Consistent JSON error shapes make frontend error handling predictable — use `@ExceptionHandler` / `@ControllerAdvice`.

```java local
@ControllerAdvice
class GlobalExceptionHandler {
    @ExceptionHandler(ValidationException.class)
    ResponseEntity<Map<String, String>> handleValidation(ValidationException e) {
        return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
    }
}
```

```javascript
// Frontend fetch + error handling:
const response = await fetch("/api/canvas", { method: "POST", body: JSON.stringify(data) });
if (!response.ok) {
    const { error } = await response.json();
    showError(error);
}
```

**🐍 Python vs Java:** FastAPI's global exception handlers (`@app.exception_handler(...)`) map to Spring's `@ControllerAdvice` + `@ExceptionHandler` — both centralize error formatting so every endpoint returns the same JSON error shape, instead of leaking stack traces to the client.

**Mini-Lab:** Add a global exception handler that converts every `ValidationException` into a consistent `{"error": "..."}` JSON response.

### Animlab: Fullstack Checklist

| Layer | Java Tool | Purpose |
|-------|-----------|---------|
| Backend | Spring Boot + Spring Data JPA | REST API + ORM models + migrations |
| Frontend | HTML/CSS/JS (or Vue/React) | UI that consumes the API |
| Bridge | `fetch` + CORS config | HTTP communication + security |
| Errors | `@ControllerAdvice` + structured JSON | Consistent error UX |
| Deploy | Docker Compose | One command: everything runs |

---

### Lab 16.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Response Screen**

**→ Challenge: Form Labels**

**→ Challenge: Search Replies**

**→ Challenge: Spot the Bug: Merge Pages**

---

**→ Challenge: Chapter 16 Knowledge Check — Fullstack Bridge: Frontend Meets Backend**

## Chapter 17 — Caching & Background Jobs

> [!story] Expire a cached quote
> A price is cached for five seconds. Customers request it just before and exactly at expiry.

Concepts in this chapter: Spring's `@Cacheable`, Caffeine (in-process cache), Redis (distributed cache), `@Async`, Spring's `TaskExecutor`, idempotency

### Lab 17.0 — Expire a cached quote

Predict the output before pressing **Run**. Treat time as an input for repeatable tests. Hits reuse the value until the expiry instant. Decide explicitly whether a hit should extend the lifetime.

```java
int expires = -1;
int loads = 0;
for (int now : new int[]{0, 4, 5}) {
    if (now >= expires) {
        expires = now + 5;
        loads++;
    }
}
System.out.println(loads);
```

**Check your prediction.** The program prints `2`. Move the expiry assignment outside the if block. How does that change the policy?

---

### Lab 17.1 — In-Process Caching with Caffeine

`@Cacheable` memoizes method results in memory, backed by Caffeine — Java's `lru_cache`-equivalent, but framework-managed.

```java local
@Service
class RenderService {
    @Cacheable("canvasRenders")
    String expensiveRender(String word, String style) {
        return asciiCanvas(word);  // only computed once per (word, style)
    }
}
```

Configure Caffeine's size/expiry in `application.yml`:

```yaml
spring:
  cache:
    caffeine:
      spec: maximumSize=128,expireAfterWrite=10m
```

**🐍 Python vs Java:** Python's `@lru_cache(maxsize=128)` is a decorator you apply directly to a function. Java's `@Cacheable("canvasRenders")` requires Spring's caching abstraction to be enabled (`@EnableCaching`) and the method to be called through a Spring-managed bean (proxy-based — calling the method from *within the same class* bypasses the cache, a common gotcha with no Python parallel).

**Mini-Lab:** Add `@Cacheable` to a method that computes canvas dimensions from a word, and verify with repeated calls that the underlying logic only runs once.

### Lab 17.2 — Redis: The Distributed Cache

Redis shares a cache across every server instance — essential once you scale beyond one process.

```java local
@Service
class GalleryService {
    private final RedisTemplate<String, String> redis;
    private final ObjectMapper mapper = new ObjectMapper();

    List<Canvas> getGallery(Long userId) throws Exception {
        String key = "gallery:" + userId;
        String cached = redis.opsForValue().get(key);
        if (cached != null) {
            return mapper.readValue(cached, new TypeReference<>() {});
        }
        List<Canvas> data = queryGalleryFromDb(userId);
        redis.opsForValue().set(key, mapper.writeValueAsString(data), Duration.ofSeconds(60));
        return data;
    }

    void invalidateGallery(Long userId) {
        redis.delete("gallery:" + userId);
    }
}
```

**🐍 Python vs Java:** The cache-aside pattern — check cache, miss, load, write back, invalidate on write — is identical in both languages. Python's `redis-py` (`r.get`/`r.setex`) and Java's `RedisTemplate` (`opsForValue().get`/`.set(key, value, ttl)`) are near 1:1 translations of the same API shape.

**Mini-Lab:** Wrap `getGallery` in a Redis cache-aside pattern with a 60-second TTL, and call `invalidateGallery` whenever a canvas is created or deleted.

### Lab 17.3 — Background Jobs: `@Async`

`@Async` runs a method on a separate thread pool, returning immediately — Java's `BackgroundTasks`-equivalent.

```java local
@Service
class NotificationService {
    @Async
    void sendConfirmationEmail(String email, Long canvasId) {
        System.out.println("Emailing " + email + ": canvas " + canvasId + " created");
    }
}

@RestController
class CanvasController {
    private final NotificationService notifications;

    @PostMapping("/api/canvases")
    Canvas createCanvas(@RequestBody CanvasRequest req) {
        Canvas canvas = save(req);
        notifications.sendConfirmationEmail(currentUserEmail, canvas.getId());  // fires and returns immediately
        return canvas;
    }
}
```

For heavier, distributed, retryable jobs, Spring Batch or a message queue (RabbitMQ/Kafka) plays the role Python's Celery does.

**🐍 Python vs Java:** FastAPI's `BackgroundTasks.add_task(...)` and Spring's `@Async` both fire-and-forget work after the response is sent. For Celery's role (distributed task queues with retries across multiple workers), Java reaches for Spring Batch, RabbitMQ listeners, or Kafka consumers — heavier infrastructure with no single 1:1 library match.

**Mini-Lab:** Use `@Async` to log every canvas creation to a file without blocking the response.

### Animlab: Async Gallery Pipeline

Combine everything: cache the gallery listing in Redis with a short TTL, invalidate it on every write, and fire background notifications via `@Async` so the API responds instantly while extra work happens off the request thread.

```java local
@PostMapping("/api/canvases")
ResponseEntity<Canvas> createCanvas(@RequestBody CanvasRequest req) {
    Canvas canvas = save(req);
    galleryService.invalidateGallery(currentUser.getId());
    notifications.sendConfirmationEmail(currentUser.getEmail(), canvas.getId());
    return ResponseEntity.status(201).body(canvas);
}
```

---

### Lab 17.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Valid Cache**

**→ Challenge: Queue Cleanup**

**→ Challenge: Spot the Bug: Retry Budget**

**→ Challenge: Least Recent**

---

**→ Challenge: Chapter 17 Knowledge Check — Caching & Background Jobs**

## Chapter 18 — API Design at Scale

> [!story] A checkout retry
> The network drops just after a purchase. The customer presses the button again.

Concepts in this chapter: `Pageable`/pagination, API versioning, rate limiting (Bucket4j), idempotency keys

### Lab 18.0 — A checkout retry

Predict the output before pressing **Run**. Treat an idempotency key as the identity of one operation. A repeated key must be compared with its original payload. A real service persists keys and results atomically.

```java
Set<String> keys = new HashSet<>();
int orders = 0;
for (String key : new String[]{"A","A","B"}) {
    if (keys.add(key)) orders++;
}
System.out.println(orders);
```

**Check your prediction.** The program prints `2`. Replace the set with a list and compare the result of add. Why does it change?

---

### Lab 18.1 — Pagination

Spring Data's `Pageable` handles offset-based pagination out of the box; cursor pagination needs a manual query.

```java local
// Offset-based, built into Spring Data:
@GetMapping("/api/canvases")
Page<Canvas> listCanvases(Pageable pageable) {
    return canvasRepository.findAll(pageable);
    // returns {content, totalElements, totalPages, number, size}
}

// Cursor-based (stable under concurrent writes):
@GetMapping("/api/canvases/feed")
Map<String, Object> feed(@RequestParam(required = false) Long cursor, @RequestParam(defaultValue = "20") int limit) {
    List<Canvas> items = cursor == null
        ? canvasRepository.findTop20ByOrderByIdDesc()
        : canvasRepository.findTop20ByIdLessThanOrderByIdDesc(cursor);
    Long nextCursor = items.isEmpty() ? null : items.get(items.size() - 1).getId();
    return Map.of("items", items, "nextCursor", nextCursor);
}
```

**🐍 Python vs Java:** FastAPI/SQLAlchemy pagination is hand-rolled with `.offset()`/`.limit()`; Spring Data's `Pageable` parameter is **auto-bound from query params** (`?page=0&size=20`) and returns a rich `Page<T>` object with metadata (total count, total pages) built in — less boilerplate for the offset case, though cursor pagination still needs a manual query in both.

**Mini-Lab:** Add cursor-based pagination to `/api/canvases/feed`, returning a `nextCursor` the client can pass back for the following page.

### Lab 18.2 — Versioning & OpenAPI Docs

URL-path versioning keeps old clients working while you evolve the API; springdoc generates OpenAPI docs automatically.

```java local
@RestController
@RequestMapping("/api/v1")
class CanvasControllerV1 {
    @GetMapping("/canvases/{id}")
    Map<String, Object> getCanvas(@PathVariable Long id) {
        return Map.of("id", id, "title", "...");
    }
}

@RestController
@RequestMapping("/api/v2")
class CanvasControllerV2 {
    @GetMapping("/canvases/{id}")
    Map<String, Object> getCanvas(@PathVariable Long id) {
        return Map.of("id", id, "title", "...", "createdAt", "...", "tags", List.of());
    }
}
```

**🐍 Python vs Java:** FastAPI's `APIRouter(prefix="/api/v1")` and Spring's `@RequestMapping("/api/v1")` on separate controller classes solve versioning identically. `springdoc-openapi` auto-generates the same interactive Swagger UI that FastAPI ships with by default — in Spring it's an added dependency, not built in.

**Mini-Lab:** Version the canvas API to `v2` by adding a new optional `tags` field, while keeping `v1` responses unchanged for existing clients.

### Lab 18.3 — Rate Limiting & Idempotency

Bucket4j implements token-bucket rate limiting, backed by Redis so limits hold across multiple instances.

```java local
@Service
class RateLimiterService {
    private final ProxyManager<String> buckets;  // backed by Redis

    boolean tryConsume(String userId) {
        Bucket bucket = buckets.builder().build(userId, () ->
            BucketConfiguration.builder()
                .addLimit(Bandwidth.simple(10, Duration.ofMinutes(1)))
                .build());
        return bucket.tryConsume(1);
    }
}

@PostMapping("/api/canvases")
ResponseEntity<?> createCanvas(@RequestBody CanvasRequest req, @AuthenticationPrincipal User user) {
    if (!rateLimiter.tryConsume(user.getId().toString())) {
        return ResponseEntity.status(429).body(Map.of("error", "Rate limit exceeded"));
    }
    return ResponseEntity.status(201).body(save(req));
}
```

Idempotency keys prevent duplicate work on retried requests — same Redis-backed pattern in both languages:

```java local
@PostMapping("/api/canvases")
ResponseEntity<?> createCanvas(@RequestBody CanvasRequest req, @RequestHeader("Idempotency-Key") String key) {
    String existing = redis.opsForValue().get("idem:" + key);
    if (existing != null) {
        return ResponseEntity.ok(mapper.readValue(existing, Canvas.class));
    }
    Canvas result = save(req);
    redis.opsForValue().set("idem:" + key, mapper.writeValueAsString(result), Duration.ofHours(1));
    return ResponseEntity.status(201).body(result);
}
```

**🐍 Python vs Java:** Both languages solve rate limiting the same way at scale — a token bucket counter in Redis, shared across instances. Python often hand-rolls this with `INCR`/`EXPIRE`; Java's Bucket4j wraps the same idea in a dedicated library with configurable bandwidth strategies.

**Mini-Lab:** Add per-user rate limiting (10 requests/minute) to canvas creation, and support an `Idempotency-Key` header so retried POSTs don't create duplicates.

### Animlab: Public API Gateway

Combine pagination, versioning, rate limiting, and idempotency into a public-facing canvas API ready for external developers.

```java local
@GetMapping("/api/v2/canvases")
Page<Canvas> listCanvasesV2(Pageable pageable, @AuthenticationPrincipal User user) {
    if (!rateLimiter.tryConsume(user.getId().toString())) {
        throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS);
    }
    return canvasRepository.findAll(pageable);
}
```

---

### Lab 18.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Spot the Bug: Next Cursor**

**→ Challenge: Version Negotiation**

**→ Challenge: Fixed Minute**

**→ Challenge: Replay Conflict**

---

**→ Challenge: Chapter 18 Knowledge Check — API Design at Scale**

### Independent assessment — Last Parcel

One item costs 1250 paise. For each pair of parallel entries, trim its key. Append X for blank keys or nonpositive quantities, R for a successful key repeated with its original quantity, C for the same successful key with a changed positive quantity, S for insufficient stock and A for an accepted purchase. Check retries before stock. Failures reserve nothing. Return the letters, remaining stock and total paise separated by slashes. Stock starts nonnegative. Work without hints and test a failure followed by a valid retry.

**→ Challenge: Independent Project — Last Parcel**

## Chapter 19 — Observability & Monitoring

> [!story] An average hides a delay
> Most requests finish in ten milliseconds. One customer waits much longer.

Concepts in this chapter: Spring Boot Actuator (`/health`, `/ready`), Micrometer + Prometheus metrics, distributed tracing (Micrometer Tracing)

### Lab 19.0 — An average hides a delay

Predict the output before pressing **Run**. Summaries answer different questions. A maximum reveals the slowest request, while a percentile reports the cutoff for a chosen fraction. Always state the sample size and time window.

```java
int[] times = {10,10,10,970};
int total = 0;
for (int t : times) total += t;
System.out.println(total / times.length);
```

**Check your prediction.** The program prints `250`. Change 970 to 10. Compare the change in the mean with what the first three customers saw.

---

### Lab 19.1 — Health & Readiness Probes

Spring Boot Actuator ships `/actuator/health` with liveness/readiness groups out of the box.

```yaml
management:
  endpoint:
    health:
      probes:
        enabled: true
  health:
    readinessstate:
      enabled: true
```

```java local
@Component
class RedisHealthIndicator implements HealthIndicator {
    public Health health() {
        try {
            redisTemplate.getConnectionFactory().getConnection().ping();
            return Health.up().build();
        } catch (Exception e) {
            return Health.down(e).build();
        }
    }
}
```

**🐍 Python vs Java:** FastAPI requires you to hand-write both `/health` and `/ready` endpoints. Spring Boot Actuator gives you `/actuator/health/liveness` and `/actuator/health/readiness` **for free**, and you only add custom `HealthIndicator` beans (like the Redis check above) for dependency-specific checks — noticeably less boilerplate than the Python version.

**Mini-Lab:** Add a custom `HealthIndicator` that checks Redis connectivity and contributes to the overall readiness status.

### Lab 19.2 — Metrics with Micrometer & Prometheus

Micrometer is Java's metrics facade; the Prometheus registry exposes `/actuator/prometheus` for scraping.

```yaml
management:
  endpoints:
    web:
      exposure:
        include: prometheus
```

Custom application metrics:

```java local
@Service
class RenderService {
    private final Counter canvasesCreated;

    RenderService(MeterRegistry registry) {
        this.canvasesCreated = Counter.builder("canvases_created_total").register(registry);
    }

    Canvas createCanvas(CanvasRequest req) {
        Canvas canvas = save(req);
        canvasesCreated.increment();
        return canvas;
    }
}
```

**🐍 Python vs Java:** `prometheus-fastapi-instrumentator` auto-instruments request count/latency in Python; Spring Boot Actuator + Micrometer does the same automatically once the Prometheus dependency is on the classpath — both expose a `/metrics`-style endpoint. Custom counters (`prometheus_client.Counter` vs Micrometer's `Counter.builder(...).register(registry)`) are near-identical in usage.

**Mini-Lab:** Expose request-count and latency metrics at `/actuator/prometheus`, plus a custom counter for canvases created.

### Lab 19.3 — Distributed Tracing

Micrometer Tracing (with a Zipkin/OTLP exporter) traces a request across method and service boundaries.

```java local
@Service
class RenderService {
    private final Tracer tracer;

    String renderCanvas(String word) {
        Span span = tracer.nextSpan().name("render_canvas").start();
        try (Tracer.SpanInScope ws = tracer.withSpan(span)) {
            span.tag("word", word);
            String result = asciiCanvas(word);
            span.tag("outputLength", String.valueOf(result.length()));
            return result;
        } finally {
            span.end();
        }
    }
}
```

**🐍 Python vs Java:** Python's OpenTelemetry SDK and Java's Micrometer Tracing solve the same problem — both are built on the OpenTelemetry standard under the hood, so traces from a Java Spring service and a Python FastAPI service can appear in the *same* trace view if they're part of one request chain, which is genuinely useful in mixed-language microservice systems.

**Mini-Lab:** Add a trace span around the canvas render method and export spans to the console (or Zipkin) to see the timing breakdown.

### Animlab: Observable Canvas Service

Combine Actuator health probes, Micrometer/Prometheus metrics, and tracing so the canvas service is fully visible to an operator watching it in production.

```java local
@Component
class ReadinessCheck implements HealthIndicator {
    public Health health() {
        Span span = tracer.nextSpan().name("readiness_check").start();
        // check db + redis, increment health-check counter
        span.end();
        return Health.up().build();
    }
}
```

---

### Lab 19.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: Readiness Gate**

**→ Challenge: Spot the Bug: Error Percentage**

**→ Challenge: P95 Snapshot**

**→ Challenge: Trace Pairs**

---

**→ Challenge: Chapter 19 Knowledge Check — Observability & Monitoring**

## Chapter 20 — Environments, Packaging & Tooling

> [!story] Build in dependency order
> The shipping service needs a shared library. A second service needs the same library but can build alongside the first service.

Concepts in this chapter: Maven/Gradle, SDKMAN (JDK version management), Checkstyle/SpotBugs, `pre-commit`/Git hooks, dependency management (`dependencyManagement`/BOMs)

### Lab 20.0 — Build in dependency order

Predict the output before pressing **Run**. A build graph has prerequisites. A module can begin only after its dependencies have finished. Independent branches can proceed together. A cycle leaves no legal next step.

```java
int library = 2;
int api = 4;
int worker = 3;
int elapsed = library + Math.max(api, worker);
System.out.println(elapsed);
```

**Check your prediction.** The program prints `6`. Add a one-minute packaging task that waits for both services. Compare elapsed time with a sequential build.

---

### Lab 20.1 — Build Tools & JDK Versions

Maven (`pom.xml`) or Gradle (`build.gradle`) declare dependencies and drive the build — Java's equivalent of `requirements.txt`/`pyproject.toml`. SDKMAN manages multiple JDK versions on one machine.

```bash
sdk install java 21.0.2-tem
sdk use java 21.0.2-tem

mvn clean install     # or: ./gradlew build
```

```xml
<!-- pom.xml -->
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-web</artifactId>
  </dependency>
</dependencies>
```

**🐍 Python vs Java:** Python's `venv` isolates *dependencies* per project, but the interpreter version is usually managed separately (`pyenv`). Java's Maven/Gradle isolate dependencies **per project by design** (no shared global install directory to pollute), while SDKMAN plays `pyenv`'s role for switching JDK versions. There's no Java equivalent of accidentally installing a package "globally" the way `pip install` without a venv can.

**Mini-Lab:** Set up a Maven project for the canvas project, declare its dependencies in `pom.xml`, and build it with `mvn clean package`.

### Lab 20.2 — Modern Tooling: Checkstyle, SpotBugs, Spotless

`Checkstyle` enforces style rules, `SpotBugs` finds bugs statically, `Spotless` auto-formats — Java's `ruff`/`mypy` equivalents.

```xml
<!-- pom.xml plugin config -->
<plugin>
  <groupId>com.diffplug.spotless</groupId>
  <artifactId>spotless-maven-plugin</artifactId>
</plugin>
<plugin>
  <groupId>com.github.spotbugs</groupId>
  <artifactId>spotbugs-maven-plugin</artifactId>
</plugin>
```

```bash
mvn spotless:apply     # auto-format, like `ruff format`
mvn spotbugs:check      # static analysis, like `mypy`
mvn checkstyle:check     # style rules
```

**🐍 Python vs Java:** `ruff` combines linting + formatting in one fast tool; Java typically splits this across three plugins (`Spotless` for formatting, `Checkstyle` for style, `SpotBugs` for bug-pattern detection) since no single dominant all-in-one tool has emerged yet in the JVM ecosystem the way `ruff` has for Python.

**Mini-Lab:** Set up Spotless and SpotBugs for the canvas project and fix every issue they report.

### Lab 20.3 — Git Hooks

Java has no native `pre-commit` framework, but the same pattern works via Maven plugins bound to a Git hook script.

```bash
# .git/hooks/pre-commit
#!/bin/sh
mvn -q spotless:check spotbugs:check test
```

```bash
chmod +x .git/hooks/pre-commit
```

**🐍 Python vs Java:** Python's `pre-commit` framework (`.pre-commit-config.yaml`, `pre-commit install`) is a dedicated, shareable hook manager. Java has no equally popular direct equivalent — teams typically wire a plain shell script into `.git/hooks/pre-commit` that runs the same Maven/Gradle checks, which is more manual but achieves the same "block bad commits" outcome.

**Mini-Lab:** Add a Git pre-commit hook that blocks a commit if Spotless, SpotBugs, or any test fails.

### Animlab: Developer Experience Kit

Package a complete setup so any new contributor can clone the repo and be productive in minutes — SDKMAN-pinned JDK version, Maven wrapper (`./mvnw`, no local Maven install needed), formatting/linting, and Git hooks all wired together.

```bash
# One command to set up everything:
./mvnw clean install
# → downloads the exact Maven version, builds, runs Spotless + SpotBugs + tests
```

### Lab 20.9 — Independent practice

Start with a blank method. Run the smallest input first, then explain what changes at the boundary. For a repair, predict which test fails before editing.

#### Go deeper: Practice ladder

**→ Challenge: JDK Floor**

**→ Challenge: Profile Choice**

**→ Challenge: Release Comparator**

**→ Challenge: Build Dependencies**

---

**→ Challenge: Chapter 20 Knowledge Check — Environments, Packaging & Tooling**

### Lab 20.10 — Local shop, validate an order

Download the [Java shop starter (ZIP)](./java/shop.zip), unzip it and open a terminal in the folder with `Shop.java`. Use a JDK 21 installation. Check with `java -version`. The starter includes the server and tests. Work on your own PC. The site does not receive your orders.

Run `java Shop.java 1`. The first assertion should fail because the starter returns zero for two units. Replace TODO 1 in `quantity` with a rule accepting exactly one digit from 1 through 9. Reject spaces, signs and leading zeros with 0. Run the same command again. Expect `PASS step 1`.

#### Go deeper: Check your code

```java local
if (!text.matches("[1-9]")) return 0;
return Integer.parseInt(text);
```

---

### Lab 20.11 — Reserve stock

Replace TODO 2 in `reserve`. Return 400 for a nonpositive amount and 409 if there is too little stock. Otherwise subtract the amount once and return 201. Start with five. After requests for two, four and three, predict the remaining stock after each request.

Run `java Shop.java 2`. Expect `PASS step 2`. If the exact-fit check fails, inspect whether the rejected request changed stock.

#### Go deeper: Check your code

```java local
if (n <= 0) return 400;
if (n > stock) return 409;
stock -= n;
return 201;
```

The balances are 3, 3 and 0.

---

### Lab 20.12 — Handle a retry over HTTP

A reply gets lost after the order succeeds. A retry with the same key and quantity should return 200 even when the shelf is now empty. Reusing a successful key for another quantity returns 409. Reject missing or blank keys and invalid quantities with 400. Only store successful purchases.

Replace TODO 3 in `checkout`. Run `java Shop.java 3`. Expect `PASS step 3`. The test starts a temporary local server and sends real requests, checking both status and stock.

Run `java Shop.java serve` to keep it running. In another terminal run `curl -i -H "Order-Key: a" -d "2" http://127.0.0.1:8080/orders` twice (use `curl.exe` in Windows PowerShell). Expect 201 then 200, both with `stock=3`. Stop with Ctrl+C. This single-process demo forgets its orders on restart. For a durable service, describe how to commit stock and the order key in one database transaction.

#### Go deeper: Check your code

```java local
int n = quantity(text);
if (key == null || key.isBlank() || n == 0) return 400;
Integer previous = orders.get(key);
if (previous != null) return previous == n ? 200 : 409;
int status = reserve(n);
if (status == 201) orders.put(key, n);
return status;
```

Keep the method synchronized so a second checkout cannot run between looking up a key and recording it.

---

### Independent assessment — Release Monitor

Each service begins healthy. Parallel arrays give a service name and its HTTP response in time order. Two consecutive 5xx responses for the same service open an incident. More 5xx responses keep it open. Any other response resets that service. Return the total incidents opened, a slash and a sorted set of services still in an incident. Other services never interrupt a streak. Work without hints and test a failure followed by a valid retry.

**→ Challenge: Independent Project — Release Monitor**
