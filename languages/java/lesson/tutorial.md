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

> [!story] Rules that travel
> Selvi opens a second branch. Prices, discounts and delivery zones differ, but the work at the counter is the same. Nobody wants to copy the whole billing rule twice.
> So Selvi writes one method and **hands in** the part that differs. This chapter is about methods that take other rules, give back rules, and can be called in more than one way.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| One parcel or ten, the same counter | varargs | 5.1 |
| The same job with different inputs | overloading | 5.2 |
| Hand over a pricing rule | functional interfaces | 5.3 |
| A rule that remembers the branch | closures | 5.4 |
| One rule after the other | composition | 5.5 |
| Your own kind of rule | `@FunctionalInterface`, default methods | 5.6 |

---

### Lab 5.1 — Varargs: One or Ten, the Same Call

Three dots after the type mean "as many as you like, also none":

```java
static int total(int fee, int... prices) {
    int sum = fee;
    for (int p : prices) sum += p;
    return sum;
}

System.out.println(total(10));
System.out.println(total(10, 5));
System.out.println(total(10, 5, 20, 3));
System.out.println(total(10, new int[]{1, 2}));
```

> [!ivlothaan]
> Inside the method, `prices` is a normal array. The three dots only save the caller from writing `new int[]{...}`.

You have used varargs all along: `printf(pattern, values...)`, `List.of(a, b, c)` and `Math.max` in a loop of your own.

| Rule | Example |
|---|---|
| only the **last** input may have dots | `total(int fee, int... prices)` |
| only one of them per method | not `f(int... a, int... b)` |
| no values gives an **empty** array, not `null` | `total(10)` has `prices.length == 0` |

> [!mistake]
> Reading `prices[0]` without a check. Someone will call the method with no prices, and then it crashes.

**→ Challenge: Rush Surcharge**

---

### Lab 5.2 — Overloading: Same Name, Different Inputs

```java
static String label(String name) {
    return label(name, 1);
}

static String label(String name, int copies) {
    return (name + " ").repeat(copies).strip();
}

static String label(int number) {
    return "No. " + number;
}

System.out.println(label("Anbu"));
System.out.println(label("Anbu", 3));
System.out.println(label(42));
```

Java picks the method by the **number and types** of the inputs, before the program runs.

The short version calls the long one. That is how Java gives you default values: write the full rule once, and let the others fill in the usual answers.

| Different enough? | Why |
|---|---|
| `f(int)` and `f(String)` | yes, other types |
| `f(int)` and `f(int, int)` | yes, other number of inputs |
| `int f(int)` and `String f(int)` | no, only the return type differs |
| `f(int kg)` and `f(int cm)` | no, names do not count |

> [!mistake]
> Two overloads that do **different** jobs. If `send(String)` mails and `send(int)` deletes, give them different names.

> [!try]
> Add a `label(String name, String city)` that gives `Anbu / Salem`.

---

### Lab 5.3 — Hand Over a Rule

In Chapter 4 you handed lambdas to streams. Now your own methods take them:

```java
static int bill(int[] weights, IntUnaryOperator price) {
    int sum = 0;
    for (int kg : weights) sum += price.applyAsInt(kg);
    return sum;
}

int[] parcels = {2, 4};
System.out.println(bill(parcels, kg -> kg * 3));
System.out.println(bill(parcels, kg -> 10 + kg));
System.out.println(bill(parcels, kg -> kg > 3 ? 50 : 20));
```

One loop, three price lists. The loop never has to change again.

**The rule types you need most.** The ones that start with `Int` work on plain numbers and skip the boxing:

| Type | In → out | Call it with |
|---|---|---|
| `Function<T, R>` | T → R | `apply` |
| `UnaryOperator<T>` | T → the same T | `apply` |
| `BiFunction<A, B, R>` | A and B → R | `apply` |
| `Predicate<T>` | T → true or false | `test` |
| `IntUnaryOperator` | int → int | `applyAsInt` |
| `IntPredicate` | int → true or false | `test` |
| `IntSupplier` | nothing → int | `getAsInt` |
| `Runnable` | nothing → nothing | `run` |

**Put rules in a map**, and a long `if` chain disappears:

```java
Map<String, IntUnaryOperator> branches = Map.of(
    "Madurai", kg -> kg * 3,
    "Salem", kg -> 10 + kg);

for (String city : List.of("Madurai", "Salem", "Ooty")) {
    IntUnaryOperator price = branches.getOrDefault(city, kg -> 0);
    System.out.println(city + ": " + price.applyAsInt(6));
}
```

> [!mistake]
> Writing `price(kg)`. A rule in a box is an object, so you call its method: `price.applyAsInt(kg)`.

**→ Challenge: Spot the Bug: Fragile Limit**

**→ Challenge: Adjust All**

---

### Lab 5.4 — Closures: A Rule That Remembers

A method can **give back** a rule. The rule keeps the values it saw when it was made:

```java
static IntUnaryOperator priceFor(int rate) {
    return kg -> kg * rate;
}

IntUnaryOperator madurai = priceFor(3);
IntUnaryOperator salem = priceFor(5);
System.out.println(madurai.applyAsInt(10));
System.out.println(salem.applyAsInt(10));
```

`priceFor` is long finished, but each rule still knows its own `rate`. Such a rule is called a **closure**.

> [!analogy]
> Selvi writes "3 per kilogram" on a slip and gives it to a helper. The helper leaves the room, and the slip still says 3.

**The captured box must not change.** Java copies the value, so it insists that there is only one:

```java
int rate = 3;
IntUnaryOperator price = kg -> kg * rate;
System.out.println(price.applyAsInt(4));
```

Add `rate = 5;` at the end and run it again. The compiler answers: *local variables referenced from a lambda expression must be final or effectively final*.

**When a rule must count**, keep the number in an object. The name still points to the same object, only its content changes:

```java
static IntSupplier tokens(int start) {
    int[] next = {start};
    return () -> next[0]++;
}

IntSupplier desk1 = tokens(100);
IntSupplier desk2 = tokens(500);
System.out.println(desk1.getAsInt() + " " + desk1.getAsInt());
System.out.println(desk2.getAsInt());
System.out.println(desk1.getAsInt());
```

Every call of `tokens` makes a new array, so the two desks do not disturb each other.

> [!mistake]
> Using one shared counter outside for all rules. Then both desks give out the same numbers. Make the state **inside** the factory method.

**→ Challenge: Zone Rule**

**→ Challenge: Counter Factory**

---

### Lab 5.5 — One Rule After the Other

Rules can be joined like pipes:

```java
Function<String, String> clean = s -> s.strip();
Function<String, String> big = s -> s.toUpperCase();
Function<String, String> sticker = clean.andThen(big).andThen(s -> "[" + s + "]");
System.out.println(sticker.apply("  salem "));

IntUnaryOperator discount = p -> p - 20;
IntUnaryOperator tax = p -> p * 2;
System.out.println(discount.andThen(tax).applyAsInt(100));
System.out.println(discount.compose(tax).applyAsInt(100));
```

`a.andThen(b)` does a first. `a.compose(b)` does b first. The last two lines show why the order matters: 160 or 180.

**Questions can be joined too:**

```java
Predicate<String> isLong = s -> s.length() > 5;
Predicate<String> isCity = s -> Character.isUpperCase(s.charAt(0));
System.out.println(isLong.and(isCity).test("Madurai"));
System.out.println(isLong.or(isCity).test("Ooty"));
System.out.println(isLong.negate().test("Ooty"));
```

**Wrap a rule in another rule.** The original stays as it is, and the wrapper adds something around it:

```java
static Function<String, String> logged(Function<String, String> rule) {
    return text -> {
        System.out.println("in:  " + text);
        String out = rule.apply(text);
        System.out.println("out: " + out);
        return out;
    };
}

Function<String, String> shout = logged(s -> s + "!");
shout.apply("ready");
```

Logging, timing, retrying and checking permissions are added to existing code in exactly this way. Spring does it for you with annotations such as `@Transactional`.

**→ Challenge: Discount Then Tax**

---

### Lab 5.6 — Your Own Kind of Rule

If no ready-made type fits, describe your own. An interface with **one** open method can be written as a lambda:

```java
@FunctionalInterface
interface Pricing {
    int price(int kg, boolean fragile);

    default Pricing plus(int fee) {
        return (kg, fragile) -> price(kg, fragile) + fee;
    }

    static Pricing flat(int amount) {
        return (kg, fragile) -> amount;
    }
}

Pricing normal = (kg, fragile) -> kg * 3 + (fragile ? 15 : 0);
System.out.println(normal.price(4, true));
System.out.println(normal.plus(100).price(4, true));
System.out.println(Pricing.flat(50).price(99, false));
```

| Word | Meaning |
|---|---|
| `@FunctionalInterface` | "exactly one open method". The compiler checks it for you |
| open method | has no body, the lambda fills it in |
| `default` method | has a body, every rule gets it for free |
| `static` method | belongs to the interface, often used to build common rules |

> [!ivlothaan]
> A good name beats a general type. `Pricing` tells the reader more than `BiFunction<Integer, Boolean, Integer>`.

> [!mistake]
> Adding a second open method later. All lambdas for this type stop compiling. Give new methods a body with `default`.

---

#### Go deeper: Methods

#### Which overload wins?

```java
static String kind(int n) { return "int"; }
static String kind(long n) { return "long"; }
static String kind(Integer n) { return "Integer"; }
static String kind(Object o) { return "Object"; }

byte small = 5;
System.out.println(kind(small));
System.out.println(kind(5));
System.out.println(kind(5L));
System.out.println(kind(Integer.valueOf(5)));
System.out.println(kind("five"));
```

Java tries in this order: an exact fit or a wider number type, then boxing, then varargs. It never guesses at run time.

#### Java always passes a copy

```java
static void change(int n, int[] box) {
    n = 99;
    box[0] = 99;
    box = new int[]{-1};
}

int n = 1;
int[] box = {1};
change(n, box);
System.out.println(n + " " + box[0]);
```

For a number, the copy is the number. For an object, the copy is the **address**. So a method can change what is inside your object, but it can never make your variable point somewhere else.

#### Recursion or loop?

A method may call itself, as Chapter 4B shows. Each open call needs memory, and after some thousand levels Java stops with `StackOverflowError`. Java does not turn recursion into a loop for you, so use a loop for long lists.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Overloading or overriding? | Overloading: same name, other inputs, chosen by the compiler. Overriding: a subclass replaces a method, chosen while running |
| Is Java pass by reference? | No. It always passes a copy, and for objects that is a copy of the address |
| What does effectively final mean? | The variable gets a value once and never again, even without the word `final` |
| Why did interfaces get default methods? | So that `List` and others could get new methods without breaking old classes |

---

**→ Challenge: Chapter 5 Knowledge Check — Methods: Advanced Techniques**

## Chapter 6 — OOP: Classes & Objects

> [!story] The cash drawer
> For weeks the cash drawer stood open on the counter, and everyone took change. In the evening the sum was wrong, and nobody knew why.
> Now Selvi has a drawer with a lock. You cannot reach in. You ask it: "pay in 50", "pay out 20", and it says no if there is not enough. That is an **object**: data with a guard around it.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The plan and the drawers built from it | class, object, constructor | 6.1 |
| A lock on the drawer | `private`, encapsulation | 6.2 |
| Two names for one drawer | references | 6.3 |
| "Is it the same parcel?" | `equals`, `hashCode`, `toString` | 6.4 |
| Different tickets, one question | interfaces, polymorphism | 6.5 |
| A special kind of ticket | inheritance | 6.6 |
| When a card is enough | records and enums | 6.7 |

---

### Lab 6.1 — A Plan and the Things Built from It

```java
class Parcel {
    String city;
    int kg;

    Parcel(String city, int kg) {
        this.city = city;
        this.kg = kg;
    }

    int price() {
        return 30 + kg * 12;
    }
}

Parcel a = new Parcel("Salem", 2);
Parcel b = new Parcel("Ooty", 5);
System.out.println(a.city + " " + a.price());
System.out.println(b.city + " " + b.price());
```

| Part | Meaning |
|---|---|
| `class Parcel { }` | the plan |
| `String city;` | a **field**: every parcel has its own |
| `Parcel(String city, int kg)` | the **constructor**: runs once when a parcel is made. No return type |
| `this.city = city;` | the field of this parcel gets the value that was handed in |
| `int price()` | a **method**: works with the fields of this parcel |
| `new Parcel("Salem", 2)` | build one |

> [!ivlothaan]
> The class is the plan. `new` builds an object from it. Two objects have the same fields, but their own values.

**`static` belongs to the plan**, not to a single object:

```java
class Token {
    static int made = 0;
    final int number;

    Token() {
        made++;
        number = made;
    }
}

Token first = new Token();
Token second = new Token();
System.out.println(first.number + " " + second.number + " " + Token.made);
```

> [!mistake]
> - `city = city;` in the constructor changes nothing: it copies the input to itself. You need `this.city`.
> - Using fields from `main` without an object. The message is *non-static variable cannot be referenced from a static context*.
> - Adding a constructor with inputs removes the free empty one. `new Parcel()` then no longer compiles.

**→ Challenge: Parcel Accessor**

---

### Lab 6.2 — A Lock on the Drawer

```java
class Drawer {
    private int cash;

    Drawer(int start) {
        if (start < 0) throw new IllegalArgumentException("start must not be below 0");
        cash = start;
    }

    boolean payOut(int amount) {
        if (amount <= 0 || amount > cash) return false;
        cash -= amount;
        return true;
    }

    int cash() {
        return cash;
    }
}

Drawer d = new Drawer(100);
System.out.println(d.payOut(30) + " " + d.cash());
System.out.println(d.payOut(500) + " " + d.cash());
```

`private` means: only code inside this class can touch it. Nobody outside can write `d.cash = -5`. So the rule "never below zero" is checked in one place, and it always holds.

| Word | Who can use it |
|---|---|
| `private` | only this class |
| nothing | classes in the same package |
| `protected` | the same package and subclasses |
| `public` | everyone |

> [!ivlothaan]
> Fields `private`, methods for what others may **do**. Do not add a setter for every field: `setCash(...)` would open the lock again.

**Lists need care.** If you hand out your own list, others can change it:

```java
class Route {
    private final List<String> stops = new ArrayList<>();

    void add(String city) {
        stops.add(city);
    }

    List<String> stops() {
        return List.copyOf(stops);
    }
}

Route r = new Route();
r.add("Salem");
List<String> seen = r.stops();
r.add("Erode");
System.out.println(seen + " " + r.stops());
```

> [!mistake]
> Thinking that `final` protects the list. `final` only means that the name always points to the same list. What is **in** it can still change.

**→ Challenge: Wallet Drawer**

**→ Challenge: Parcel Lockers**

---

### Lab 6.3 — Two Names for One Object

```java
class Drawer {
    int cash = 100;
}

Drawer a = new Drawer();
Drawer b = a;
b.cash = 5;
System.out.println(a.cash);

Drawer c = new Drawer();
System.out.println(c.cash);
System.out.println((a == b) + " " + (a == c));
```

There are three names but only **two** drawers, because only `new` builds one.

> [!analogy]
> A variable is not the drawer. It is a slip of paper with the address of the drawer. `b = a` copies the slip.

**No address at all** is `null`:

```java
String city = null;
System.out.println(city == null);
System.out.println("Salem".equals(city));
System.out.println(Objects.requireNonNullElse(city, "unknown"));
try {
    System.out.println(city.length());
} catch (NullPointerException e) {
    System.out.println("There is no object to ask");
}
```

`"Salem".equals(city)` is safe because the known text stands on the left.

> [!mistake]
> Filling a list with the same object again and again. If you make the object **before** the loop, the list holds one object many times. Make it inside the loop.

**→ Challenge: Spot the Bug: Two Counters**

---

### Lab 6.4 — "Is It the Same Parcel?"

Java does not know what "the same" means for your class. Without help it compares addresses:

```java
class Address {
    final String city;
    final int pin;

    Address(String city, int pin) {
        this.city = city;
        this.pin = pin;
    }

    @Override
    public boolean equals(Object o) {
        return o instanceof Address other && city.equals(other.city) && pin == other.pin;
    }

    @Override
    public int hashCode() {
        return Objects.hash(city, pin);
    }

    @Override
    public String toString() {
        return city + " " + pin;
    }
}

Address a = new Address("Salem", 636001);
Address b = new Address("Salem", 636001);
System.out.println(a == b);
System.out.println(a.equals(b));
System.out.println(Set.of(a).contains(b));
System.out.println(a);
```

| Method | Used by |
|---|---|
| `equals` | `list.contains`, `indexOf`, `remove`, tests |
| `hashCode` | `HashMap` and `HashSet`, to find the right drawer |
| `toString` | `println`, `+` with text, log lines |

> [!ivlothaan]
> Write `equals` and `hashCode` **together**, from the same fields. Equal objects must have equal hash codes.

`@Override` tells the compiler "this replaces an existing method". If you make a typing mistake, it warns you.

> [!mistake]
> Writing `equals(Address other)`. That is a new method with another input. Collections call `equals(Object o)` and never see yours. With `@Override` the compiler would have told you.

**→ Challenge: Spot the Bug: Same Address**

---

### Lab 6.5 — Interfaces: One Question, Different Answers

An **interface** says what something can do, not how:

```java
interface Transport {
    int cost(int km);

    default String quote(int km) {
        return getClass().getSimpleName() + ": Rs " + cost(km);
    }
}

class Bike implements Transport {
    public int cost(int km) {
        return km * 4;
    }
}

class Van implements Transport {
    public int cost(int km) {
        return 100 + km * 9;
    }
}

List<Transport> fleet = List.of(new Bike(), new Van());
for (Transport t : fleet) {
    System.out.println(t.quote(10));
}
```

The loop does not know which vehicle it has. It asks for the cost, and each object answers in its own way. This is **polymorphism**.

> [!ivlothaan]
> No `if (type == bike)`. A new vehicle is a new class, and the loop stays as it is.

| Use in real life | Interface | Classes behind it |
|---|---|---|
| Lists | `List` | `ArrayList`, `LinkedList` |
| Payments | `PaymentMethod` | card, UPI, cash |
| Storage | `ParcelStore` | database, file, memory for tests |

A class can implement many interfaces, and that is why most Java code prefers them to inheritance.

> [!mistake]
> Forgetting `public` on the method in the class. All interface methods are public, and Java complains about *weaker access*.

---

### Lab 6.6 — Inheritance: A Special Kind of Ticket

```java
class Ticket {
    protected final int km;

    Ticket(int km) {
        this.km = km;
    }

    int price() {
        return km * 4;
    }
}

class StudentTicket extends Ticket {
    StudentTicket(int km) {
        super(km);
    }

    @Override
    int price() {
        return super.price() / 2;
    }
}

Ticket t = new StudentTicket(10);
System.out.println(t.price());
System.out.println(t instanceof StudentTicket);
```

`extends` takes over everything from `Ticket`. `super(km)` calls its constructor, and `super.price()` calls the version that was replaced.

The variable says `Ticket`, but the **object** is a `StudentTicket`. The object decides which `price` runs.

**When should you inherit?** Only when "is a" is true, always:

| Sentence | Better |
|---|---|
| A student ticket **is a** ticket | inheritance is fine |
| A van **has an** engine | a field: `private final Engine engine;` |
| A stack **is a** list? No, you may not insert in the middle | a field, with only the methods you allow |

**An abstract class** is a plan with a gap. It cannot be built, only extended:

```java
abstract class Report {
    abstract String body();

    final String print() {
        return "== Report ==\n" + body();
    }
}

class DayReport extends Report {
    String body() {
        return "12 parcels";
    }
}

System.out.println(new DayReport().print());
```

> [!mistake]
> Extending a class only to reuse two methods. The subclass gets **all** methods, also the ones that make no sense for it. Prefer a field.

**→ Challenge: Fare Override**

---

### Lab 6.7 — When a Card Is Enough

Many classes only carry data. For them you already know something shorter:

```java
record Address(String city, int pin) {
    Address {
        city = city.strip();
        if (pin < 100000 || pin > 999999) throw new IllegalArgumentException("pin needs 6 digits");
    }
}

System.out.println(new Address(" Salem ", 636001));
System.out.println(new Address("Salem", 636001).equals(new Address("Salem", 636001)));
```

You get the constructor, the readers, `equals`, `hashCode` and `toString` for free. That is the whole of Lab 6.4 in one line.

**An enum can carry data and rules as well:**

```java
enum Size {
    SMALL(5, 40), LARGE(25, 90);

    final int maxKg;
    final int price;

    Size(int maxKg, int price) {
        this.maxKg = maxKg;
        this.price = price;
    }

    static Size forWeight(int kg) {
        for (Size s : values()) {
            if (kg <= s.maxKg) return s;
        }
        throw new IllegalArgumentException("too heavy: " + kg);
    }
}

Size s = Size.forWeight(12);
System.out.println(s + " costs " + s.price);
```

| You need | Take |
|---|---|
| data that does not change | `record` |
| a fixed set of choices | `enum` |
| something that changes and guards a rule | `class` with private fields |
| "can do this", with many forms | `interface` |

> [!try]
> Turn the `Drawer` from Lab 6.2 into a record. Which part does not fit any more?

---

#### Go deeper: Objects

#### Build it step by step

With many optional values, a constructor becomes unreadable: `new Parcel("Salem", 2, true, false, null)`. A **builder** gives each value a name:

```java
class Label {
    private final String text;

    private Label(Builder b) {
        text = b.city + (b.fragile ? " FRAGILE" : "") + (b.note.isEmpty() ? "" : " (" + b.note + ")");
    }

    static class Builder {
        private final String city;
        private boolean fragile;
        private String note = "";

        Builder(String city) {
            this.city = city;
        }

        Builder fragile() {
            fragile = true;
            return this;
        }

        Builder note(String note) {
            this.note = note;
            return this;
        }

        Label build() {
            return new Label(this);
        }
    }

    public String toString() {
        return text;
    }
}

System.out.println(new Label.Builder("Salem").fragile().note("2nd floor").build());
System.out.println(new Label.Builder("Ooty").build());
```

Each step returns `this`, so the calls can be chained. You have seen it with `StringBuilder`.

#### Four words you will hear in every interview

| Word | In one sentence |
|---|---|
| Encapsulation | Data is private, and methods guard the rules |
| Abstraction | Show what it does, hide how |
| Inheritance | A special kind takes over from a general kind |
| Polymorphism | The same call, and the object decides what happens |

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Interface or abstract class? | An interface is a promise, and you can have many. An abstract class shares fields and code, and you can have one |
| Can a constructor be inherited? | No, but you call it with `super(...)` |
| Can you override a static method? | No, it is only hidden. Static methods belong to the class |
| Why composition over inheritance? | A field can be swapped and shows only what you want. A parent class cannot |

---

**→ Challenge: Chapter 6 Knowledge Check — OOP: Classes & Objects**

## Chapter 7 — Type System

> [!story] The right shelf for every kind
> One helper once put a sack of rice on the letter shelf. The shelf broke. Since then every shelf has a sign, "letters only" or "sacks only", and the checking counter reads the sign before anything is put there.
> Java's types are these signs. In this chapter you write your own: shelves that work for **any** kind, and lists of kinds that are **complete**.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| A shelf for any kind | generic classes and methods | 7.1 |
| "Only things that can be weighed" | bounded types | 7.2 |
| Read from it or put into it | wildcards | 7.3 |
| What is in this box? | `instanceof` and patterns | 7.4 |
| The complete list of kinds | sealed types | 7.5 |

---

### Lab 7.1 — Generics: One Shelf for Any Kind

Without generics you would need `StringBox`, `ParcelBox` and so on. With a **type parameter** you write it once:

```java
class Box<T> {
    private T item;

    void put(T item) {
        this.item = item;
    }

    T take() {
        T out = item;
        item = null;
        return out;
    }
}

Box<String> letters = new Box<>();
letters.put("Dear Anbu");
String text = letters.take();
System.out.println(text);

Box<Integer> numbers = new Box<>();
numbers.put(42);
System.out.println(numbers.take() + 1);
```

> [!ivlothaan]
> `T` is a blank on the sign. `Box<String>` fills it in. From then on, the compiler checks that only strings go in and out.

**A method can have its own blank.** It stands before the return type:

```java
static <T> T firstOr(List<T> items, T other) {
    return items.isEmpty() ? other : items.get(0);
}

System.out.println(firstOr(List.of("Raj", "Anbu"), "nobody"));
System.out.println(firstOr(new ArrayList<Integer>(), 0));
```

You do not say which type it is. Java works it out from what you hand in.

**Two blanks** are fine as well:

```java
record Pair<A, B>(A left, B right) {
    Pair<B, A> swap() {
        return new Pair<>(right, left);
    }
}

Pair<String, Integer> p = new Pair<>("Salem", 3);
System.out.println(p.swap());
```

| Name by habit | Stands for |
|---|---|
| `T` | any type |
| `E` | an element of a collection |
| `K`, `V` | key and value |
| `R` | a result |

> [!mistake]
> - `List list = new ArrayList();` without `< >`. It compiles with a warning, but nothing is checked any more, and the crash comes much later.
> - `Box<int>`. Only objects fit, so write `Box<Integer>`.

**→ Challenge: Typed Default**

**→ Challenge: Last Nonempty Box**

**→ Challenge: Pair Reversal**

---

### Lab 7.2 — "Only Things That Can Be Weighed"

A plain `T` could be anything, so you can hardly do anything with it. `extends` narrows it down:

```java
static <T extends Number> double sum(List<T> items) {
    double total = 0;
    for (T n : items) total += n.doubleValue();
    return total;
}

System.out.println(sum(List.of(1, 2, 3)));
System.out.println(sum(List.of(1.5, 2.5)));
```

Because every `T` is a `Number`, `doubleValue()` is allowed. `sum(List.of("a"))` does not compile.

**"Can be compared"** is the bound you will see most:

```java
static <T extends Comparable<T>> T biggest(List<T> items) {
    T best = items.get(0);
    for (T x : items) {
        if (x.compareTo(best) > 0) best = x;
    }
    return best;
}

System.out.println(biggest(List.of(4, 9, 2)));
System.out.println(biggest(List.of("Salem", "Theni", "Erode")));
```

One method finds the largest number, the last name in the alphabet or the latest date.

**Make your own type comparable**, and `sort` understands it:

```java
record Parcel(String city, int kg) implements Comparable<Parcel> {
    public int compareTo(Parcel other) {
        return Integer.compare(kg, other.kg);
    }
}

List<Parcel> all = new ArrayList<>(List.of(new Parcel("Salem", 9), new Parcel("Ooty", 2)));
Collections.sort(all);
System.out.println(all);
```

> [!mistake]
> Comparing with `>`. That works for plain numbers only. For objects use `compareTo`, and look at whether the answer is above or below 0.

**→ Challenge: Bounded Sum**

---

### Lab 7.3 — Wildcards: Read from It or Put into It

This surprises everyone: a `List<Integer>` is **not** a `List<Number>`. Otherwise someone could put a `2.5` into your list of whole numbers.

If you only want to **read**, say so with `? extends`:

```java
static double total(List<? extends Number> items) {
    double sum = 0;
    for (Number n : items) sum += n.doubleValue();
    return sum;
}

List<Integer> whole = List.of(1, 2);
List<Double> parts = List.of(0.5, 0.25);
System.out.println(total(whole) + total(parts));
```

If you only want to **put in**, say `? super`:

```java
static void addTokens(List<? super Integer> target) {
    for (int i = 1; i <= 3; i++) target.add(i);
}

List<Number> numbers = new ArrayList<>(List.of(0.5));
List<Object> things = new ArrayList<>(List.of("start"));
addTokens(numbers);
addTokens(things);
System.out.println(numbers);
System.out.println(things);
```

| You want to | Write | Remember |
|---|---|---|
| take things out | `? extends T` | the list **produces** for you |
| put things in | `? super T` | the list **consumes** from you |
| do both | `T` | no wildcard |

> [!ivlothaan]
> Producer extends, consumer super. People call it **PECS**. You mostly need it when you write methods for others.

---

### Lab 7.4 — "What Is in This Box?"

Data from outside often arrives as `Object`. Ask before you use it:

```java
static String describe(Object o) {
    if (o instanceof String s) return "text with " + s.length() + " letters";
    if (o instanceof Integer n && n > 100) return "a big number";
    if (o instanceof Number) return "a number";
    return "something else";
}

System.out.println(describe("tea"));
System.out.println(describe(500));
System.out.println(describe(2.5));
System.out.println(describe(null));
```

`o instanceof String s` asks **and** gives you a box `s` of the right type. `null` is never an instance of anything, so the last line is safe.

**Records can be taken apart in the same step:**

```java
record Point(int x, int y) { }

Object o = new Point(3, 4);
if (o instanceof Point(int x, int y)) {
    System.out.println(x * x + y * y);
}
```

> [!mistake]
> A cast without a question: `(String) o`. If it is not a string, the program stops with `ClassCastException`.

**→ Challenge: Safe Cast**

**→ Challenge: Mixed Payment Types**

---

### Lab 7.5 — Sealed Types: The Complete List

Sometimes you know **all** the kinds there are. `sealed` tells the compiler:

```java
sealed interface Delivery permits Door, Locker, Pickup { }
record Door(String street) implements Delivery { }
record Locker(int number) implements Delivery { }
record Pickup() implements Delivery { }

static String instruction(Delivery d) {
    return switch (d) {
        case Door(String street) -> "Drive to " + street;
        case Locker(int number) -> "Put it into locker " + number;
        case Pickup() -> "Keep it at the counter";
    };
}

System.out.println(instruction(new Door("Temple Road")));
System.out.println(instruction(new Locker(7)));
System.out.println(instruction(new Pickup()));
```

There is no `default`, and that is the point. Add a fourth kind next year, and the compiler shows you **every** switch that does not handle it yet.

> [!analogy]
> A form with "other" at the end hides new cases. A form without it forces you to add a line.

**A result that is either good or bad** is a favourite use:

```java
sealed interface Result permits Ok, Failed { }
record Ok(int value) implements Result { }
record Failed(String reason) implements Result { }

static Result parse(String text) {
    try {
        return new Ok(Integer.parseInt(text));
    } catch (NumberFormatException e) {
        return new Failed("not a number: " + text);
    }
}

for (String s : List.of("12", "x")) {
    String line = switch (parse(s)) {
        case Ok ok -> "value " + ok.value();
        case Failed f -> "problem, " + f.reason();
    };
    System.out.println(line);
}
```

> [!mistake]
> Adding `default` "to be safe". It switches the check off, and a forgotten case becomes a silent bug.

> [!try]
> Add a `Drone(int km)` to the deliveries. Which line does the compiler point at?

---

#### Go deeper: Types

#### Generics exist only for the compiler

```java
List<String> a = new ArrayList<>();
List<Integer> b = new ArrayList<>();
System.out.println(a.getClass() == b.getClass());
```

After the check, Java throws the type in `< >` away. This is called **erasure**. It is why you cannot write `new T()`, `T[]` or `o instanceof List<String>` with an unknown object.

#### When `var` helps and when it hides

| Good | Better not |
|---|---|
| `var names = new ArrayList<String>();` | `var x = load();` |
| `for (var e : map.entrySet())` | `var n = 5 / 2;` when you wanted a double |

`var` is not a type without a sign. The compiler fills in the sign for you, once. It works only for local variables.

#### Make wrong things impossible to write

```java
record Kg(int value) { }
record Rupees(int value) { }

static Rupees fee(Kg weight) {
    return new Rupees(30 + weight.value() * 12);
}

System.out.println(fee(new Kg(5)));
```

With two plain `int` inputs someone will mix them up. With two small types the compiler refuses.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Why is `List<Integer>` not a `List<Number>`? | You could add a double through the second name and break the first |
| What is type erasure? | Generic types are checked by the compiler and gone at run time |
| `Comparable` or `Comparator`? | `Comparable`: the type knows its own natural order. `Comparator`: an order from outside, as many as you like |
| What does `sealed` give you? | A complete list of subtypes, so a switch can be checked for missing cases |

---

**→ Challenge: Chapter 7 Knowledge Check — Type System**

## Chapter 8 — Error Handling & Logging

> [!story] The torn label
> One morning a label is torn. A new helper stops the whole belt and goes home. Two hundred good parcels wait because of a single bad one.
> Selvi shows how it is done: put the torn one aside, write in the book what happened, and keep the belt running. This chapter does the same for programs.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Put the torn one aside | `try` and `catch` | 8.1 |
| Always lock the door at the end | `finally`, try-with-resources | 8.2 |
| Say clearly what is wrong | `throw`, your own exceptions | 8.3 |
| "It broke because..." | causes and stack traces | 8.4 |
| One bad row, the rest goes on | recovering in a loop | 8.5 |
| The book on the counter | logging | 8.6 |

---

### Lab 8.1 — `try` and `catch`

When something goes wrong, Java **throws** an exception. If nobody catches it, the program stops:

```java
String label = "4x";
try {
    int kg = Integer.parseInt(label);
    System.out.println("weight " + kg);
} catch (NumberFormatException e) {
    System.out.println("cannot read this label: " + e.getMessage());
}
System.out.println("next parcel, please");
```

As soon as `parseInt` fails, Java jumps to `catch`. The line with "weight" is skipped. After that the program goes on normally.

> [!ivlothaan]
> `try`: this may fail. `catch`: if it does, do this. Then life goes on.

**Different problems, different answers:**

```java
static String read(String[] rows, int i) {
    try {
        return "row " + Integer.parseInt(rows[i]);
    } catch (NumberFormatException e) {
        return "not a number";
    } catch (ArrayIndexOutOfBoundsException e) {
        return "no such row";
    }
}

String[] rows = {"7", "x"};
System.out.println(read(rows, 0));
System.out.println(read(rows, 1));
System.out.println(read(rows, 9));
```

Two kinds with the same answer share one block: `catch (A | B e)`.

**The ones you will meet every week:**

| Exception | Means |
|---|---|
| `NullPointerException` | you used a name that points to nothing |
| `NumberFormatException` | this text is not a number |
| `ArrayIndexOutOfBoundsException` | this position does not exist |
| `ClassCastException` | the object is of another type |
| `IllegalArgumentException` | the value handed in makes no sense |
| `IllegalStateException` | right call, wrong moment |

> [!mistake]
> - An empty `catch { }`. The error is gone and nobody will ever know. At least log it.
> - `catch (Exception e)` around everything. It also hides your own typing mistakes. Catch what you expect.
> - Using exceptions for normal decisions. If you can ask first, ask first.

**→ Challenge: Read a Token**

**→ Challenge: Spot the Bug: Missing Row**

---

### Lab 8.2 — Always Lock the Door

`finally` runs in every case, with or without an error, even after a `return`:

```java
static String work(boolean fail) {
    System.out.println("open the door");
    try {
        if (fail) throw new IllegalStateException("power cut");
        return "work done";
    } catch (IllegalStateException e) {
        return "stopped: " + e.getMessage();
    } finally {
        System.out.println("lock the door");
    }
}

System.out.println(work(false));
System.out.println(work(true));
```

**For files and connections there is something better.** Whatever you open in the round brackets is closed for you, in reverse order:

```java
class Door implements AutoCloseable {
    final String name;

    Door(String name) {
        this.name = name;
        System.out.println("open " + name);
    }

    public void close() {
        System.out.println("close " + name);
    }
}

try (Door front = new Door("front"); Door back = new Door("back")) {
    System.out.println("working");
}
```

> [!ivlothaan]
> If it can be closed, open it inside `try ( ... )`. Then you cannot forget it.

> [!mistake]
> `return` inside `finally`. It replaces the real answer and swallows the error. Only clean up there.

---

### Lab 8.3 — Say Clearly What Is Wrong

Do not let a wrong value travel on. Stop it at the door with `throw`:

```java
static int fee(int kg) {
    if (kg <= 0) {
        throw new IllegalArgumentException("kg must be above 0, but was " + kg);
    }
    return 30 + kg * 12;
}

System.out.println(fee(2));
try {
    fee(-3);
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
}
```

A good message says what was expected **and** what came in. You will read it at night.

**Your own exception** is a small class. It can carry data:

```java
class OutOfStockException extends RuntimeException {
    final int left;

    OutOfStockException(int wanted, int left) {
        super("wanted " + wanted + ", only " + left + " left");
        this.left = left;
    }
}

static void order(int wanted, int stock) {
    if (wanted > stock) throw new OutOfStockException(wanted, stock);
    System.out.println("sent " + wanted);
}

try {
    order(2, 5);
    order(9, 5);
} catch (OutOfStockException e) {
    System.out.println(e.getMessage());
    order(e.left, 5);
}
```

**Two families:**

| Family | Extends | The compiler | Use it for |
|---|---|---|---|
| unchecked | `RuntimeException` | says nothing | mistakes in the program, wrong values |
| checked | `Exception` | forces the caller to catch it or add `throws` | things outside your control, such as files and network |

```java
static String load(boolean broken) throws java.io.IOException {
    if (broken) throw new java.io.IOException("disk not ready");
    return "data";
}

try {
    System.out.println(load(false));
    System.out.println(load(true));
} catch (java.io.IOException e) {
    System.out.println("try again later: " + e.getMessage());
}
```

> [!mistake]
> Returning `-1` or `null` as a secret sign for "error". Someone will forget to check it and calculate with -1.

**→ Challenge: Error Receipt**

---

### Lab 8.4 — "It Broke Because..."

A low-level error means little to the people above. Wrap it in your own words, and **keep the cause**:

```java
static int readWeight(String label) {
    try {
        return Integer.parseInt(label);
    } catch (NumberFormatException e) {
        throw new IllegalStateException("label of parcel 17 is damaged", e);
    }
}

try {
    readWeight("4x");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
    System.out.println("because: " + e.getCause().getMessage());
}
```

The second input, `e`, is the cause. Without it the real reason would be lost.

**Reading a stack trace.** On your computer it looks like this:

```text
Exception in thread "main" java.lang.IllegalStateException: label of parcel 17 is damaged
    at Office.readWeight(Office.java:12)
    at Office.main(Office.java:4)
Caused by: java.lang.NumberFormatException: For input string: "4x"
    at java.base/java.lang.Integer.parseInt(Integer.java:661)
    at Office.readWeight(Office.java:10)
```

1. Go to the **last** `Caused by`. That is the real problem.
2. Read the message: the text was `"4x"`.
3. Find the first line with **your** file name: `Office.java:10`. Start there.

> [!ivlothaan]
> Last "Caused by", then the first line that is yours. This saves hours.

**→ Challenge: Deepest Cause**

---

### Lab 8.5 — One Bad Row, the Rest Goes On

Where you put the `try` decides how much is lost:

```java
String[] labels = {"4", "bad", "6"};

int total = 0;
List<String> rejected = new ArrayList<>();
for (String label : labels) {
    try {
        total += Integer.parseInt(label);
    } catch (NumberFormatException e) {
        rejected.add(label);
    }
}
System.out.println("total " + total + ", rejected " + rejected);
```

| `try` is | After one bad row |
|---|---|
| **inside** the loop | only this row is lost |
| **around** the loop | everything behind it is lost too |

Keep the rejected rows. "3 of 200 rows failed: rows 17, 58 and 91" is a report somebody can work with.

**Try again, but not forever.** A network may be back a moment later:

```java
int[] calls = {0};
Supplier<String> network = () -> {
    calls[0]++;
    if (calls[0] < 3) throw new IllegalStateException("no answer");
    return "parcel data";
};

String answer = null;
for (int attempt = 1; attempt <= 5 && answer == null; attempt++) {
    try {
        answer = network.get();
    } catch (IllegalStateException e) {
        System.out.println("attempt " + attempt + ": " + e.getMessage());
    }
}
System.out.println(answer == null ? "gave up" : answer);
```

> [!mistake]
> Trying again when the **request** is wrong. "Not a number" will still not be a number the fifth time. Retry only what can fix itself.

**→ Challenge: Recover a Batch**

---

### Lab 8.6 — The Book on the Counter: Logging

`println` is for the user. A **log** is for the people who look after the program. Every line has a time, a level and a place:

```java local
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

class Office {
    private static final Logger log = LoggerFactory.getLogger(Office.class);

    void accept(String id, int kg) {
        log.info("parcel {} accepted, {} kg", id, kg);
        if (kg > 25) {
            log.warn("parcel {} is heavy", id);
        }
        try {
            send(id);
        } catch (IllegalStateException e) {
            log.error("parcel {} could not be sent", id, e);
        }
    }

    void send(String id) {
        throw new IllegalStateException("van is full");
    }
}
```

SLF4J is the usual logging library, and Spring Boot brings it along. The `{}` are filled in with the values. An exception as the **last** value prints the whole stack trace.

| Level | For |
|---|---|
| `error` | something failed, and a person should look at it |
| `warn` | strange, but we could go on |
| `info` | the important steps of the day |
| `debug` | details for finding a bug, normally switched off |

**Follow one request through many lines** with a number that is the same in all of them:

```text
10:02:11 INFO  [req-7f3] order received
10:02:11 INFO  [req-9a1] order received
10:02:12 ERROR [req-7f3] stock service did not answer
```

This is called a **correlation id**. Without it you cannot tell which order had the problem.

> [!mistake]
> - Passwords, card numbers or whole customer records in the log. Many people can read logs.
> - Logging **and** throwing the same error on every level. Then one problem appears five times. Log it where you handle it.

**→ Challenge: Failure Bursts**

---

#### Go deeper: Errors

#### Which one is thrown when closing fails too?

```java
class Loud implements AutoCloseable {
    public void close() {
        throw new IllegalStateException("closing failed");
    }
}

try (Loud l = new Loud()) {
    throw new IllegalArgumentException("work failed");
} catch (IllegalArgumentException e) {
    System.out.println(e.getMessage());
    System.out.println("also: " + e.getSuppressed()[0].getMessage());
}
```

try-with-resources keeps the first error and attaches the second. An old `finally` block would have lost the first one.

#### The family tree

```text
Throwable
 ├─ Error                 the machine is in trouble (OutOfMemoryError). Do not catch
 └─ Exception             checked: the compiler asks you to handle it
     └─ RuntimeException  unchecked: NullPointerException, IllegalArgumentException...
```

A `catch` also takes all children. So put the special one **before** the general one. The other way round does not compile.

#### Answer with a value or with an exception?

| Situation | Good answer |
|---|---|
| a search may find nothing | `Optional` |
| the caller handed in nonsense | `IllegalArgumentException` |
| many rows, some may be bad | a list of good ones and a list of problems |
| two normal outcomes | a sealed result type (Lab 7.5) |

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `throw` or `throws`? | `throw` starts an exception. `throws` in the method line warns the caller |
| Checked or unchecked? | Checked: the compiler forces you to deal with it. Unchecked: subclasses of `RuntimeException` |
| Does `finally` always run? | Yes, unless the JVM itself stops, for example with `System.exit` |
| `final`, `finally`, `finalize`? | A value that stays, a block that always runs, and an old method you should not use |

---

**→ Challenge: Chapter 8 Knowledge Check — Error Handling & Logging**

## Chapter 9 — I/O, Files & CLI

> [!story] The book that stays
> Every evening the computer at the counter is switched off, and everything in its memory is gone. The book on the shelf is still there the next morning.
> A **file** is that book. This chapter writes into it, reads from it, and copes with pages that other people filled in badly.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Write it down, read it again | `Files` and `Path` | 9.1 |
| Which book on which shelf? | folders and paths | 9.2 |
| A book with a million lines | reading line by line | 9.3 |
| Lists from other offices | CSV and JSON | 9.4 |
| Finding a pattern in the text | regular expressions | 9.5 |
| Orders on the command line | `args` and flags | 9.6 |

> [!tip] Files on this page
> When you press **Run**, the program gets a small, empty disk inside your browser. It is new for every run and never touches your real files.

---

### Lab 9.1 — Write It Down, Read It Again

```java
Path book = Path.of("parcels.txt");
Files.writeString(book, "Salem,2\nErode,5\n");

System.out.println(Files.exists(book));
System.out.println(Files.readString(book));

for (String line : Files.readAllLines(book)) {
    System.out.println("line: " + line);
}
```

A `Path` is only the **name** of a place. `Files` does the work.

| Tool | Does |
|---|---|
| `Files.writeString(p, text)` | write the text. An old file is **replaced** |
| `Files.readString(p)` | the whole file as one text |
| `Files.write(p, lines)` | write a list, one line each |
| `Files.readAllLines(p)` | read a list of lines |
| `Files.exists(p)` | is it there? |
| `Files.size(p)` | how many bytes |
| `Files.delete(p)` | remove it. Fails if it is not there |

**Add to the end** instead of replacing:

```java
Path log = Path.of("log.txt");
Files.writeString(log, "09:00 open\n");
Files.writeString(log, "17:00 close\n", StandardOpenOption.CREATE, StandardOpenOption.APPEND);
System.out.print(Files.readString(log));
```

**The file may be missing.** Nearly everything here can throw an `IOException`, and the compiler makes you think about it:

```java
static String load(Path p) {
    try {
        return Files.readString(p);
    } catch (NoSuchFileException e) {
        return "no such file: " + e.getMessage();
    } catch (IOException e) {
        return "cannot read: " + e.getMessage();
    }
}

System.out.println(load(Path.of("nothing-here.txt")));
```

> [!mistake]
> Asking `Files.exists(p)` first and then reading without a `try`. Someone can delete the file between the two lines. Catch the error anyway.

---

### Lab 9.2 — Which Book on Which Shelf?

```java
Path p = Path.of("data", "2026", "salem.csv");
System.out.println(p);
System.out.println(p.getFileName());
System.out.println(p.getParent());
System.out.println(p.getParent().resolve("erode.csv"));
```

> [!ivlothaan]
> Build paths with `Path.of` and `resolve`, never by gluing text with `"/"` or `"\\"`. Then the program runs on Windows and on Linux.

**Folders:**

```java
Files.createDirectories(Path.of("data/2026"));
Files.writeString(Path.of("data/2026/salem.csv"), "a");
Files.writeString(Path.of("data/2026/erode.csv"), "b");
Files.writeString(Path.of("data/readme.txt"), "c");

try (Stream<Path> files = Files.walk(Path.of("data"))) {
    files.filter(f -> f.toString().endsWith(".csv"))
        .map(f -> f.getFileName().toString())
        .sorted()
        .forEach(System.out::println);
}
```

`Files.list` shows one folder, `Files.walk` also goes into all folders below. Both hold on to the disk, so open them in `try ( ... )`.

> [!mistake] A door for attackers
> Never build a path from what a user typed without a check. With `../../passwords.txt` they walk out of your folder. Clean the path with `normalize()` and check that it still starts with your folder.

**→ Challenge: File Extension**

---

### Lab 9.3 — A Book with a Million Lines

`readAllLines` puts everything into memory. For big files go line by line:

```java
Files.writeString(Path.of("log.txt"), "OK\nERROR disk\nOK\nERROR net\n");

try (Stream<String> lines = Files.lines(Path.of("log.txt"))) {
    System.out.println(lines.filter(l -> l.startsWith("ERROR")).count());
}

try (BufferedReader in = Files.newBufferedReader(Path.of("log.txt"))) {
    String line;
    int number = 0;
    while ((line = in.readLine()) != null) {
        number++;
        if (line.startsWith("ERROR")) System.out.println(number + ": " + line);
    }
}
```

`readLine()` gives `null` at the end of the file. The strange-looking line `(line = in.readLine()) != null` reads a line, keeps it and asks whether there was one.

| File | Take |
|---|---|
| small settings file | `readString` |
| a list you need as a whole | `readAllLines` |
| large, filter or count | `Files.lines` in `try ( ... )` |
| large, with your own state per line | `BufferedReader` |

> [!mistake]
> Forgetting `try ( ... )`. The file stays open, and on Windows nobody can delete it.

**→ Challenge: Log Tail**

---

### Lab 9.4 — Lists from Other Offices: CSV and JSON

**CSV** is a table as text. For simple files, `split` is enough:

```java
record Parcel(String city, double kg) { }

String csv = """
    city,kg
    Salem,2.5
    Erode,1.0
    """;
List<Parcel> parcels = csv.lines()
    .skip(1)
    .map(line -> line.split(","))
    .map(f -> new Parcel(f[0], Double.parseDouble(f[1])))
    .toList();
System.out.println(parcels);
```

`skip(1)` leaves out the header.

**Empty columns at the end disappear** unless you ask for them:

```java
System.out.println("A7,Salem,".split(",").length);
System.out.println("A7,Salem,".split(",", -1).length);
```

> [!mistake]
> Splitting CSV that has quotes: `"Salem, North",2`. The comma inside the quotes is not a border. Real files from Excel contain this, so use a library such as Apache Commons CSV.

**JSON** is the language of web APIs. Java has no JSON reader of its own, so everybody uses a library. **Jackson** is the usual one, and Spring Boot brings it along:

```java local
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.List;

public class JsonDemo {
    public record Parcel(String city, double kg) { }

    public static void main(String[] args) throws Exception {
        ObjectMapper json = new ObjectMapper();

        String text = json.writeValueAsString(new Parcel("Salem", 2.5));
        System.out.println(text);

        Parcel back = json.readValue("{\"city\":\"Ooty\",\"kg\":4}", Parcel.class);
        System.out.println(back.city());

        List<Parcel> many = List.of(json.readValue("[{\"city\":\"Erode\",\"kg\":1}]", Parcel[].class));
        System.out.println(many.size());
    }
}
```

It prints:

```text
{"city":"Salem","kg":2.5}
Ooty
1
```

| | CSV | JSON |
|---|---|---|
| Shape | one flat table | objects and lists inside each other |
| Good for | Excel, exports, big tables | web APIs, settings |
| Types | everything is text | text, number, true/false, null |

**→ Challenge: Spot the Bug: Field Width**

**→ Challenge: Quoted Column Count**

---

### Lab 9.5 — Finding a Pattern: Regular Expressions

A regular expression describes **what text looks like**:

```java
System.out.println("636001".matches("\\d{6}"));
System.out.println("63600".matches("\\d{6}"));
System.out.println("tea   bun  milk".replaceAll("\\s+", " "));
System.out.println(Arrays.toString("a, b;c".split("[,;]\\s*")));
```

| Piece | Means | Piece | Means |
|---|---|---|---|
| `\d` | a digit | `+` | one or more |
| `\w` | letter, digit or `_` | `*` | none or more |
| `\s` | space, tab or new line | `?` | maybe one |
| `.` | any character | `{6}` | exactly six |
| `[abc]` | one of these | `^` and `$` | start and end |

In Java text you write every backslash twice: `"\\d"`.

**Find all places and pick out parts.** Round brackets make groups:

```java
import java.util.regex.*;

Pattern p = Pattern.compile("(?<city>[A-Z][a-z]+)-(\\d+)");
Matcher m = p.matcher("Salem-12 and Ooty-7");
while (m.find()) {
    int count = Integer.parseInt(m.group(2));
    System.out.println(m.group("city") + " has " + count);
}
```

> [!mistake]
> - `matches` wants the **whole** text to fit, `find` looks for a piece.
> - `"a.b".split(".")` gives nothing at all, because the dot means "any character". Write `"\\."`.
> - A regular expression for everything. For "starts with" there is `startsWith`.

---

### Lab 9.6 — Orders on the Command Line

You start a tool with words behind it, and they arrive in `args`:

```text
java Office.java salem --kg=5 --quiet
```

```java
static String handle(String[] args) {
    String city = "";
    int kg = 1;
    boolean quiet = false;
    for (String a : args) {
        if (a.equals("--quiet")) {
            quiet = true;
        } else if (a.startsWith("--kg=")) {
            kg = Integer.parseInt(a.substring("--kg=".length()));
        } else {
            city = a;
        }
    }
    return quiet ? "" : city + " " + kg + " kg";
}

System.out.println(handle(new String[]{"salem", "--kg=5"}));
System.out.println(handle(new String[]{"ooty"}));
```

| Habit | Meaning |
|---|---|
| `--quiet` | a switch, on or off |
| `--kg=5` | an option with a value |
| `salem` | the thing to work on |
| `--` | from here on, nothing is an option any more |
| exit code 0 / not 0 | it worked / it failed. Set it with `System.exit(1)` |

**For real tools use a library.** picocli builds the help text and checks the types:

```java local
import picocli.CommandLine;
import picocli.CommandLine.Command;
import picocli.CommandLine.Option;
import picocli.CommandLine.Parameters;

@Command(name = "office", mixinStandardHelpOptions = true, description = "Books a parcel.")
public class OfficeCli implements Runnable {
    @Parameters(description = "where the parcel goes")
    String city;

    @Option(names = "--kg", description = "weight, default ${DEFAULT-VALUE}", defaultValue = "1")
    int kg;

    public void run() {
        System.out.println(city + " " + kg + " kg");
    }

    public static void main(String[] args) {
        System.exit(new CommandLine(new OfficeCli()).execute(args));
    }
}
```

> [!mistake]
> Passwords on the command line. Everyone on the machine can see them in the list of processes. Read them from an environment variable: `System.getenv("DB_PASSWORD")`.

**→ Challenge: Read Flags**

**→ Challenge: Last Option**

---

#### Go deeper: Files

#### Text has an encoding

```java
String s = "₹40";
System.out.println(s.length());
System.out.println(s.getBytes(java.nio.charset.StandardCharsets.UTF_8).length);
```

There are three characters but five bytes, because `₹` needs three. `Files.readString` and `writeString` use UTF-8. If you see `â‚¹` instead of `₹`, someone read UTF-8 with another encoding.

#### Never destroy the old file

If the power fails in the middle of writing, the file is half empty. So write a second file and swap at the end:

```java
Path real = Path.of("stock.txt");
Files.writeString(real, "old");
Path temp = Path.of("stock.tmp");
Files.writeString(temp, "new");
Files.move(temp, real, StandardCopyOption.REPLACE_EXISTING);
System.out.println(Files.readString(real) + " " + Files.exists(temp));
```

#### A date is not a text

```java
LocalDate sent = LocalDate.parse("2026-12-30");
System.out.println(sent.plusDays(3));
System.out.println(sent.getDayOfWeek());
System.out.println(java.time.temporal.ChronoUnit.DAYS.between(sent, LocalDate.of(2027, 1, 14)));
```

Write dates into files as `2026-12-30`. They sort correctly as text, and nobody mixes up day and month.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `File` or `Path`? | `Path` with `Files`. `File` is old and reports errors badly |
| Why a buffer? | One large read from the disk is much faster than many small ones |
| What does try-with-resources need? | A class that implements `AutoCloseable` |
| Bytes or characters? | `InputStream` reads bytes, `Reader` reads characters and needs an encoding |

---

**→ Challenge: Chapter 9 Knowledge Check — I/O, Files & CLI**

## Chapter 10 — SQL & Databases

> [!story] The room with the ledgers
> The office now has three counters, and all three want to write in the same book at the same time. Selvi hires a bookkeeper. You no longer touch the book. You hand in a slip: "give me all parcels for Salem", "move 200 rupees". The bookkeeper takes care of order, speed and mistakes.
> That bookkeeper is a **database**, and the slips are written in **SQL**.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Tables, keys and slips | the ideas of SQL | 10.1 |
| Talking to the bookkeeper | JDBC | 10.2 |
| Never glue a slip together | `PreparedStatement` | 10.3 |
| All or nothing | transactions | 10.4 |
| Two people, one row | locking with versions | 10.5 |
| Let Java write the slips | Spring Data JPA | 10.6 |
| Changing the ledger safely | migrations with Flyway | 10.7 |

> [!tip] New to SQL?
> Do the [SQL playground](./backend/index.html#sql) first. It runs a real database in your browser. This chapter is about using one **from Java**.

---

### Lab 10.1 — Tables, Keys and Slips

A table is a list of records with the same columns:

```text
 customer                 parcel
 id | name                id | customer_id | city  | kg
 ---+-------              ---+-------------+-------+----
  1 | Anbu                 1 |           1 | Salem |  2
  2 | Meena                2 |           1 | Ooty  |  5
                           3 |           2 | Salem |  1
```

| Word | Meaning |
|---|---|
| primary key | the number that belongs to one row only (`parcel.id`) |
| foreign key | a pointer to a row in another table (`customer_id`) |
| `SELECT ... WHERE` | which rows do I want? |
| `JOIN` | put rows of two tables together |
| `GROUP BY` | one line per group |
| index | a sorted extra list that makes searching fast |

**You already know these ideas from streams:**

```java
record Customer(int id, String name) { }
record Parcel(int id, int customerId, String city, int kg) { }

List<Customer> customers = List.of(new Customer(1, "Anbu"), new Customer(2, "Meena"));
List<Parcel> parcels = List.of(new Parcel(1, 1, "Salem", 2), new Parcel(2, 1, "Ooty", 5), new Parcel(3, 2, "Salem", 1));

// SELECT id FROM parcel WHERE city = 'Salem' ORDER BY kg
System.out.println(parcels.stream().filter(p -> p.city().equals("Salem"))
    .sorted(Comparator.comparingInt(Parcel::kg)).map(Parcel::id).toList());

// SELECT c.name, SUM(p.kg) FROM customer c JOIN parcel p ON p.customer_id = c.id GROUP BY c.name
Map<Integer, String> names = new HashMap<>();
for (Customer c : customers) names.put(c.id(), c.name());
Map<String, Integer> kgPerName = new TreeMap<>();
for (Parcel p : parcels) kgPerName.merge(names.get(p.customerId()), p.kg(), Integer::sum);
System.out.println(kgPerName);
```

The difference: with SQL, the **database** does this work, and only the result travels to your program.

> [!mistake]
> Loading the whole table and filtering in Java. With ten rows nobody notices. With ten million the server falls over. Let `WHERE` do it.

**→ Challenge: Unique Keys**

**→ Challenge: Spot the Bug: Foreign Key Check**

**→ Challenge: Join Cardinality**

---

### Lab 10.2 — JDBC: Talking to the Bookkeeper

JDBC is the part of Java that talks to every database. You will use it on your PC. Make a folder with this `pom.xml`. It brings **H2**, a small database that needs no installation:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>office</groupId>
  <artifactId>office</artifactId>
  <version>1.0</version>
  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>
  <dependencies>
    <dependency>
      <groupId>com.h2database</groupId>
      <artifactId>h2</artifactId>
      <version>2.2.224</version>
    </dependency>
  </dependencies>
</project>
```

Save this as `src/main/java/Office.java`:

```java local
import java.sql.*;

public class Office {
    public static void main(String[] args) throws SQLException {
        try (Connection db = DriverManager.getConnection("jdbc:h2:mem:office")) {
            try (Statement s = db.createStatement()) {
                s.execute("CREATE TABLE parcel (id INT PRIMARY KEY, city VARCHAR(50) NOT NULL, kg INT)");
                s.execute("INSERT INTO parcel VALUES (1, 'Salem', 2), (2, 'Ooty', 5), (3, 'Salem', 1)");
            }
            try (PreparedStatement q = db.prepareStatement("SELECT id, kg FROM parcel WHERE city = ? ORDER BY kg")) {
                q.setString(1, "Salem");
                try (ResultSet rows = q.executeQuery()) {
                    while (rows.next()) {
                        System.out.println(rows.getInt("id") + ": " + rows.getInt("kg") + " kg");
                    }
                }
            }
        }
    }
}
```

Start it with `mvn -q compile exec:java -Dexec.mainClass=Office`. It prints:

```text
3: 1 kg
1: 2 kg
```

| Object | Is |
|---|---|
| `Connection` | the open line to the database |
| `PreparedStatement` | a slip with blanks |
| `ResultSet` | the answer. `next()` goes to the next row and says whether there is one |

> [!ivlothaan]
> Open the line, hand in the slip, walk through the rows. All three go into `try ( ... )`, so that they are closed.

> [!mistake]
> - Reading before `rows.next()`. You stand **in front of** the first row.
> - Counting the blanks from 0. The first `?` is number **1**.
> - A new connection for every query. That is slow, so real programs keep a pool of open ones. Spring Boot does it for you with HikariCP.

---

### Lab 10.3 — Never Glue a Slip Together

Somebody types their name into a search box. This is what happens if you glue it into the SQL text:

```java
String typed = "x' OR '1'='1";
String sql = "SELECT * FROM customer WHERE name = '" + typed + "'";
System.out.println(sql);
```

Read the result. The condition is now "name is x **or 1 = 1**", which is always true. The visitor gets **every** customer. This attack is called **SQL injection**.

**The cure is the question mark:**

```java local
PreparedStatement q = db.prepareStatement("SELECT * FROM customer WHERE name = ?");
q.setString(1, typed);
```

The database receives the slip and the value **separately**. Whatever is in the value, it is only ever a name.

| Safe | Not safe |
|---|---|
| `WHERE name = ?` and `setString` | `"... '" + name + "'"` |
| `IN (?, ?, ?)` with one blank per value | gluing a list together |
| a column name from a fixed list of your own | a column name from the web address |

> [!mistake]
> "I remove the quotes myself." Attackers know more tricks than you do. Use `?`, always, also for numbers.

**→ Challenge: Bind Slots**

---

### Lab 10.4 — All or Nothing: Transactions

Two hundred rupees move from one drawer to another. That is **two** steps. If the power fails in between, the money is gone. A transaction ties the steps together:

```java local
static void move(Connection db, int from, int to, int amount) throws SQLException {
    db.setAutoCommit(false);
    try (PreparedStatement take = db.prepareStatement("UPDATE drawer SET cash = cash - ? WHERE id = ? AND cash >= ?");
         PreparedStatement give = db.prepareStatement("UPDATE drawer SET cash = cash + ? WHERE id = ?")) {
        take.setInt(1, amount);
        take.setInt(2, from);
        take.setInt(3, amount);
        if (take.executeUpdate() != 1) throw new SQLException("not enough money");
        give.setInt(1, amount);
        give.setInt(2, to);
        if (give.executeUpdate() != 1) throw new SQLException("no such drawer");
        db.commit();
    } catch (SQLException e) {
        db.rollback();
        throw e;
    } finally {
        db.setAutoCommit(true);
    }
}
```

`commit` makes everything real. `rollback` acts as if nothing had ever happened.

**The same idea in plain Java**, to watch it step by step. Work on a copy, and swap it in only at the end:

```java
static Map<String, Integer> move(Map<String, Integer> cash, String from, String to, int amount) {
    Map<String, Integer> trial = new TreeMap<>(cash);
    trial.merge(from, -amount, Integer::sum);
    if (trial.get(from) < 0) return cash;
    trial.merge(to, amount, Integer::sum);
    return trial;
}

Map<String, Integer> cash = new TreeMap<>(Map.of("A", 300, "B", 50));
cash = move(cash, "A", "B", 200);
System.out.println(cash);
cash = move(cash, "A", "B", 200);
System.out.println(cash);
```

A database promises four things, and people call them **ACID**:

| Letter | Word | In simple words |
|---|---|---|
| A | Atomic | all or nothing |
| C | Consistent | the rules of the tables always hold |
| I | Isolated | others do not see half-done work |
| D | Durable | what is committed survives a power cut |

> [!mistake]
> Calling a slow web service inside a transaction. The rows stay locked all that time, and everyone else waits.

**→ Challenge: Stock Transaction**

---

### Lab 10.5 — Two People, One Row

Two helpers open the same parcel at the same time. Both change it and save. The second save silently wipes out the first one. A **version number** prevents that:

```java
class Row {
    String city = "Salem";
    int version = 1;

    boolean save(String newCity, int versionIRead) {
        if (versionIRead != version) return false;
        city = newCity;
        version++;
        return true;
    }
}

Row row = new Row();
int anbuRead = row.version;
int meenaRead = row.version;
System.out.println(row.save("Ooty", anbuRead));
System.out.println(row.save("Erode", meenaRead));
System.out.println(row.city + ", version " + row.version);
```

Meena must read the row again and decide. In SQL it is a single line:

```sql
UPDATE parcel SET city = 'Erode', version = version + 1 WHERE id = 7 AND version = 1;
```

If it changes 0 rows, somebody was faster.

| Way | How | Good when |
|---|---|---|
| optimistic | version number, check at the end | two people rarely want the same row |
| pessimistic | `SELECT ... FOR UPDATE` locks the row | they often do, for example the last ticket |

**→ Challenge: Revision Race**

---

### Lab 10.6 — Let Java Write the Slips: Spring Data JPA

For simple reading and saving you do not have to write SQL. You describe the table as a class:

```java local
import jakarta.persistence.*;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

@Entity
class Parcel {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;

    @Column(nullable = false)
    String city;

    int kg;

    @Version
    int version;

    protected Parcel() { }

    Parcel(String city, int kg) {
        this.city = city;
        this.kg = kg;
    }
}

interface ParcelRepository extends JpaRepository<Parcel, Long> {
    List<Parcel> findByCityOrderByKg(String city);

    @Query("select sum(p.kg) from Parcel p where p.city = :city")
    Long totalKg(String city);
}
```

There is **no class** behind the interface. Spring reads the method name `findByCityOrderByKg` and writes the SQL itself.

| Part | Does |
|---|---|
| `@Entity` | this class is a table |
| `@Id`, `@GeneratedValue` | primary key, filled in by the database |
| `@Version` | the version check from Lab 10.5, for free |
| empty constructor | JPA needs it to build objects |
| `save`, `findById`, `findAll`, `deleteById` | come with `JpaRepository` |

> [!mistake] The slowest bug in Java backends
> You load 100 customers and then ask each one for its parcels. That makes 1 + 100 queries, and it is called the **N+1 problem**. Switch on `spring.jpa.show-sql=true` while you develop and count. The cure is one query with `join fetch`.

> [!try]
> What would the method `findByKgGreaterThan(int kg)` do? And `countByCity(String city)`?

---

### Lab 10.7 — Changing the Ledger Safely: Flyway

Your table needs a new column. On your PC you type it in by hand. And on the server? And on the laptops of your colleagues? Write every change into a numbered file:

```sql
-- src/main/resources/db/migration/V1__create_parcel.sql
CREATE TABLE parcel (id BIGINT GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY, city VARCHAR(50) NOT NULL, kg INT NOT NULL);

-- src/main/resources/db/migration/V2__add_version.sql
ALTER TABLE parcel ADD COLUMN version INT DEFAULT 0 NOT NULL;
```

At the start, Flyway looks into its own small table to see which numbers have already run, and runs only the new ones.

| Rule | Why |
|---|---|
| Never change a file that has already run | other databases have the old version, and Flyway stops with a checksum error |
| New column: with a default, or nullable | old rows need a value |
| Renaming: add, copy, remove later | the old program may still run while you deploy |

> [!mistake]
> `spring.jpa.hibernate.ddl-auto=update` on a real server. It guesses changes from your classes. Use Flyway for changes and `validate` to check.

---

#### Go deeper: Databases

#### What an index really does

```java
List<Integer> ids = new ArrayList<>();
for (int i = 0; i < 100; i++) ids.add(i * 3);
int steps = 0;
int lo = 0;
int hi = ids.size() - 1;
while (lo <= hi) {
    steps++;
    int mid = (lo + hi) / 2;
    if (ids.get(mid) == 222) break;
    if (ids.get(mid) < 222) lo = mid + 1;
    else hi = mid - 1;
}
System.out.println("found in " + steps + " steps instead of 75");
```

An index is a sorted extra list, stored as a tree. Reading gets much faster, and writing a little slower, because the index has to be updated too. Put one on columns you search by, above all on foreign keys.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `Statement` or `PreparedStatement`? | `PreparedStatement`: safe against injection and faster when repeated |
| `INNER JOIN` or `LEFT JOIN`? | Inner: only rows with a partner. Left: all rows of the left table, with `NULL` where nothing fits |
| `WHERE` or `HAVING`? | `WHERE` filters rows before grouping, `HAVING` filters the groups |
| What is the N+1 problem? | One query for the list and one more for each item in it |
| JDBC or JPA? | JPA for normal saving and loading, SQL for reports and large changes |

---

**→ Challenge: Chapter 10 Knowledge Check — SQL & Databases**

## Chapter 11 — Testing

> [!story] The scale is checked every morning
> Before the first customer comes, Selvi puts a weight of exactly 5 kg on the scale. Does it show 5? Good. If not, everything weighed today would be wrong.
> That takes ten seconds, and nobody has to trust anybody. A **test** is this known weight for your code. Once written, it checks the same thing every day.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| A known weight on the scale | what a test is | 11.1 |
| A machine that does all checks | JUnit 5 | 11.2 |
| 4.9, 5.0 and 5.1 | edge cases, parameterized tests | 11.3 |
| "It must say no" | testing errors | 11.4 |
| A toy van instead of the real one | fakes and Mockito | 11.5 |
| First the weight, then the scale | test-driven development | 11.6 |

---

### Lab 11.1 — A Known Weight on the Scale

A test needs three things: a start, an action, and an answer you know **before**:

```java
static int fee(int kg) {
    return kg > 20 ? 100 : 30 + kg * 3;
}

static void check(String what, int expected, int actual) {
    System.out.println((expected == actual ? "ok    " : "WRONG ") + what
        + (expected == actual ? "" : ": expected " + expected + ", got " + actual));
}

check("a light parcel", 36, fee(2));
check("a heavy parcel", 100, fee(50));
check("exactly 20 kg", 90, fee(20));
check("one more", 95, fee(21));
```

The last line fails. Is the method wrong or the test? Look at the written rule, not at the code. That question is what testing is about.

| Step | Name | Here |
|---|---|---|
| prepare | arrange | choose the weight |
| do it | act | `fee(2)` |
| compare | assert | is it 36? |

> [!ivlothaan]
> A test is code that runs your code and compares. That is all. The tools only make it comfortable.

> [!mistake]
> Copying the expected value from the output of the program. Then you test that the code does what it does, also when it is wrong. Work it out by hand.

**→ Challenge: First Failing Case**

---

### Lab 11.2 — JUnit 5: The Machine That Does All Checks

Add this to the `<dependencies>` of the `pom.xml` from Lab 10.2:

```xml
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>5.10.2</version>
  <scope>test</scope>
</dependency>
```

The code to test, in `src/main/java/Fees.java`:

```java local
public class Fees {
    public static int fee(int kg) {
        if (kg <= 0) throw new IllegalArgumentException("kg must be above 0");
        return kg > 20 ? 100 : 30 + kg * 3;
    }
}
```

And the test, in `src/test/java/FeesTest.java`:

```java local
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class FeesTest {
    @Test
    @DisplayName("a light parcel pays per kilogram")
    void lightParcel() {
        assertEquals(36, Fees.fee(2));
    }

    @Test
    void heavyParcelHasAFixedPrice() {
        assertEquals(100, Fees.fee(21));
        assertEquals(100, Fees.fee(500));
    }
}
```

`mvn test` runs all of them. The first value is the **expected** one. The other way round, the error message lies to you.

| Check | Asks |
|---|---|
| `assertEquals(expected, actual)` | are they equal? |
| `assertEquals(0.3, x, 0.0001)` | nearly equal, for `double` |
| `assertTrue(x)` / `assertFalse(x)` | yes or no? |
| `assertNull(x)` | is it `null`? |
| `assertArrayEquals(a, b)` | the same content? |
| `assertAll(...)` | check everything, then report all problems together |

**Something before every test** goes into `@BeforeEach`:

```java local
import static org.junit.jupiter.api.Assertions.*;

import java.util.*;
import org.junit.jupiter.api.*;

class QueueTest {
    Deque<String> queue;

    @BeforeEach
    void freshQueue() {
        queue = new ArrayDeque<>();
        queue.offer("Anbu");
    }

    @Test
    void firstComeFirstServed() {
        queue.offer("Raj");
        assertEquals("Anbu", queue.poll());
    }

    @Test
    void startsWithOnePerson() {
        assertEquals(1, queue.size());
    }
}
```

> [!mistake]
> Tests that need each other, such as "test 2 works only after test 1". JUnit promises no order. Every test starts fresh.

**→ Challenge: Flaky Runs**

---

### Lab 11.3 — 4.9, 5.0 and 5.1: The Edges

Bugs live at the edges. If the rule says "free from 500 rupees", three values decide everything:

```java
int[] bills = {499, 500, 501};
for (int bill : bills) {
    boolean rule = bill >= 500;
    boolean code = bill > 500;
    System.out.println(bill + (rule == code ? " same answer" : " <- this value finds the bug"));
}
```

Whoever tests only 100 and 1000 will never find it.

| Input | Always try |
|---|---|
| number | 0, 1, -1, the limit, one below, one above |
| text | empty, only spaces, one letter, very long, `null` |
| list | empty, one item, two equal ones |
| date | end of the month, 29 February, change of the year |

**The same test with many values:**

```java local
import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;

class FeeEdgesTest {
    @ParameterizedTest(name = "{0} kg costs {1}")
    @CsvSource({"1, 33", "20, 90", "21, 100"})
    void edges(int kg, int expected) {
        assertEquals(expected, Fees.fee(kg));
    }
}
```

Each line counts as a test of its own, with its own name in the report.

**→ Challenge: Boundary Detector**

**→ Challenge: Parameter Matrix**

**→ Challenge: Spot the Bug: Tolerance Band**

---

### Lab 11.4 — "It Must Say No"

A check that never refuses is worthless. So test the error too:

```java local
import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.Test;

class FeeErrorsTest {
    @Test
    void refusesZero() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> Fees.fee(0));
        assertTrue(e.getMessage().contains("above 0"));
    }
}
```

`assertThrows` takes a lambda, because it has to **run** the code itself and catch the exception. In plain Java it looks like this:

```java
static boolean refuses(Runnable code) {
    try {
        code.run();
        return false;
    } catch (IllegalArgumentException e) {
        return true;
    }
}

System.out.println(refuses(() -> { throw new IllegalArgumentException("no"); }));
System.out.println(refuses(() -> System.out.println("no complaint")));
```

> [!mistake]
> `try { fee(0); } catch (...) { assertTrue(true); }`. If nothing is thrown, the test is green anyway.

---

### Lab 11.5 — A Toy Van Instead of the Real One

You want to test the order desk, but it sends real text messages. So give it a **fake** that only remembers:

```java
interface Messenger {
    void send(String to, String text);
}

class Desk {
    private final Messenger messenger;

    Desk(Messenger messenger) {
        this.messenger = messenger;
    }

    void deliver(String name, boolean paid) {
        if (paid) messenger.send(name, "Your parcel is on the way");
    }
}

class FakeMessenger implements Messenger {
    final List<String> sent = new ArrayList<>();

    public void send(String to, String text) {
        sent.add(to);
    }
}

FakeMessenger fake = new FakeMessenger();
Desk desk = new Desk(fake);
desk.deliver("Anbu", true);
desk.deliver("Raj", false);
System.out.println(fake.sent.equals(List.of("Anbu")) ? "ok" : "WRONG " + fake.sent);
```

It works because `Desk` **gets** its messenger instead of building one itself. This is called **dependency injection**, and Spring is built on it.

**Mockito** makes such fakes for you:

```java local
import static org.mockito.Mockito.*;

import org.junit.jupiter.api.Test;

class DeskTest {
    interface Messenger {
        void send(String to, String text);
    }

    record Desk(Messenger messenger) {
        void deliver(String name, boolean paid) {
            if (paid) messenger.send(name, "Your parcel is on the way");
        }
    }

    @Test
    void tellsOnlyThoseWhoPaid() {
        Messenger messenger = mock(Messenger.class);
        Desk desk = new Desk(messenger);

        desk.deliver("Anbu", true);
        desk.deliver("Raj", false);

        verify(messenger).send(eq("Anbu"), anyString());
        verifyNoMoreInteractions(messenger);
    }
}
```

You need the dependency `org.mockito:mockito-core:5.11.0` with the scope `test`.

| Tool | Does |
|---|---|
| `mock(X.class)` | an object that does nothing and remembers everything |
| `when(m.price("A")).thenReturn(40)` | gives a fixed answer |
| `verify(m).send(...)` | was it called exactly once like this? |
| `verify(m, never()).send(...)` | was it never called? |

> [!mistake]
> Mocking everything. Then the test only checks your mocks. Fake what is slow or outside: network, clock, mail. Use the real thing for plain logic.

**→ Challenge: Mock Sequence**

---

### Lab 11.6 — First the Weight, Then the Scale

In **test-driven development** you write the test first:

1. **Red**: write a small test. It fails, because the code is not there yet.
2. **Green**: write just enough code to make it pass.
3. **Clean**: tidy up. The tests watch over you.

Let us build a token label: `T-007` for 7.

```java
static String label(int n) {
    return "T-%03d".formatted(n);
}

Map<Integer, String> cases = new TreeMap<>(Map.of(7, "T-007", 42, "T-042", 999, "T-999", 1000, "T-1000"));
for (var e : cases.entrySet()) {
    String got = label(e.getKey());
    System.out.println((got.equals(e.getValue()) ? "ok    " : "WRONG ") + e.getKey() + " -> " + got);
}
```

The case with 1000 made us think **before** the first line of code: should it be cut or get longer?

> [!tip] Tests and AI
> An AI tool writes code in seconds. You decide what is **right**. Write the edge cases yourself, let the tool write the code, and let your tests judge it.

> [!try]
> Set `return "T-1"` and see which lines turn wrong. Then add a case for 0.

---

#### Go deeper: Testing

#### How many tests of which kind?

| Kind | Tests | How many | Speed |
|---|---|---|---|
| unit | one class | many | thousandths of a second |
| integration | your code with a real database | some | seconds |
| end to end | the whole application through the browser | few | minutes |

For real databases in tests, people use **Testcontainers**. It starts one in Docker and throws it away at the end.

#### 100% coverage proves little

```java
static int max(int a, int b) {
    return a > b ? a : a;
}

System.out.println(max(5, 3) == 5);
System.out.println(max(3, 5) == 5);
```

With the first line alone, every line has run, and the bug is still there. Coverage shows what you did **not** test. It does not say that the rest is right.

**A better question:** if I break the code on purpose, does a test turn red? Tools such as **PIT** do this automatically, and it is called mutation testing.

#### A test that sometimes fails

| Cause | Cure |
|---|---|
| uses today's date | hand in a `Clock` and fix it in the test |
| waits with `Thread.sleep` | wait for the event itself, with a time limit |
| depends on the order of a `HashSet` | compare sets or sort first |
| shares data with another test | build everything fresh in `@BeforeEach` |

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Mock or stub? | A stub gives fixed answers. With a mock you also check **how** it was called |
| What makes a good unit test? | Fast, independent, repeatable, with one clear reason to fail |
| Should you test private methods? | No, test them through the public ones. If that is hard, the class does too much |
| `@BeforeEach` or `@BeforeAll`? | Before every test, or once for the whole class (then it must be `static`) |

---

**→ Challenge: Chapter 11 Knowledge Check — Testing**

### Independent assessment — Parcel Audit

This one is a real exam: no hints and no solution. Everything you need is in Chapters 3, 8 and 9.

Audit an import of `id:paise` rows. Require exactly two fields, an id that is not blank after trimming, and a positive whole amount after trimming. Keep only the first valid row for each id, and treat capital and small letters as different. Every other row counts as rejected. Return the accepted count, the total (as a `long`) and the rejected count, joined with slashes. Think of a bad row that is followed by a valid one with the same id.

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
