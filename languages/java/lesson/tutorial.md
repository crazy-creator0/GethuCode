# Java Lab

## Chapter 1 — First Light

> [!story] Meet Selvi
> Selvi runs a small parcel office in Madurai. Every box on Selvi's shelf has a label **and** a size. A number box holds numbers, a name box holds names. Before a parcel leaves, it goes over a checking counter. If something is wrong, it is caught there and not on the road.
> That is Java in one picture. Boxes have a **type**, and a checker called the **compiler** reads your whole program before it runs.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| From a file to a running program | JDK, bytecode and the JVM | 1.0 |
| The notice board | `println`, `print`, `printf` | 1.1 |
| Labelled boxes | variables | 1.2 |
| The size of a box | types | 1.3 |
| Working out the bill | arithmetic | 1.4 |
| When the label is wider than the sum | promotion, precision and operators | 1.4B |
| Writing on stickers | strings | 1.5 |
| A missing scan is different from zero | wrappers, parsing and decimals | 1.5B |
| Two labels with identical ink | pool, Unicode and text operations | 1.5C |
| A rule everyone can use | methods | 1.6 |
| Asking the customer | `Scanner` input | 1.7 |

> [!tip] How to use this page
> Boxes with **▶ Run** compile and run in a browser sandbox. Connect for the first compiler download. Local labs need a JDK on your computer. You see it move **one line at a time**, with the boxes in memory next to it. The first run takes a few seconds, because the compiler has to load. Change the code and run it again.

---

### Lab 1.0 — From a file to a running program

**Use this book in three passes.** Predict one output without running the code. Change one assumption and rerun it. Then close the example and solve a related challenge from memory. Browser boxes support a Java subset. Use the local file link and JDK 21 for operating system, reflection, network and concurrency labs.

**Come back after a gap.** Every chapter has a “Try a different situation” prompt. Explain your reasoning before opening the comparison. Choose a review for tomorrow or mark your explanation complete. Successful reviews are spaced over 1, 3, 7, 14, 30 and 60 days on this browser. Keep local project reports in your own folder. Neither reading nor a self-rating proves you can reproduce the work.

Selvi emails one file to another branch. Does the recipient need a compiler to run it? Try the full trip once with **JDK 21**. Save this as `Main.java` in an empty folder.

```java local
// Main.java
public class Main {
    static int bill(int fee, int tax) { return fee + tax; }
    public static void main(String[] args) {
        System.out.println(bill(30, 5));
    }
}
```

```bash
javac --release 21 Main.java
javap -c Main
java -cp . Main
```

1. A JDK is the developer kit. It supplies `javac`, `javap` and the runtime. JRE describes the runtime environment, including libraries and the JVM. A separate JRE download is unnecessary here.
2. `javac` type-checks source and writes `Main.class`. Read `bill` in the disassembly. Two loads put values on an operand stack, `iadd` consumes them, `ireturn` sends 35 back. Change + to - in the source and run **without compiling**. Explain why it still prints 35.
3. `java` finds the class through the classpath (dot means this folder), loads it and invokes the classic `public static void main(String[] args)` entry point. Compatible JVMs implement the bytecode on different operating systems. An older runtime may reject newer class files. Check both `java -version` and `javac -version`.

**Break it twice.** Remove the semicolon. The compiler rejects the source. Restore it, change the expression to `fee / tax` and pass zero. Compilation succeeds, then the JVM reports ArithmeticException. Restore the original before continuing.

<details>
<summary>Move the class into a package</summary>

Add `package office;` at the top. Run `javac -d out Main.java` then `java -cp out office.Main`. The loader searches beneath out for office/Main.class. An import shortens a name. Standard libraries come with the JDK. An external library also needs its JAR on the build and run paths. Named modules use a module path and declared dependencies in module-info.java.

</details>

**Check yourself.** Send only Main.class to a teammate with a compatible runtime. They can execute the compiled program. Editing it normally requires the source and another compile. Browser Run handles compilation for supported snippets. Use the local commands when inspecting the real JVM.

**→ Challenge: Where Does the Class File Go?**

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

**→ Challenge: Three Lines on the Board**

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

**→ Challenge: Cut or Rounded?**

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

### Lab 1.4B — When the label is wider than the sum

Two counters each hold two billion grams. Which total becomes negative? Predict all four lines before Run.

```java
int a = 2_000_000_000;
int b = a;
long wrong = a + b;
long correct = (long) a + b;
System.out.println(wrong + " " + correct);
System.out.println(-7 / 3 + " " + -7 % 3 + " " + Math.floorDiv(-7, 3));
int i = 2;
System.out.println(i++ + ++i);
System.out.println((-8 >> 1) + " " + (-8 >>> 1));
```

Addition chooses its type from the operands. Signed 32-bit two’s complement wraps to −294967296 before assignment. Widening first yields 4000000000. Going one below MIN_VALUE wraps the other way. Use `Math.addExact` or `Math.multiplyExact` to reject overflow. Underscores just separate digits. Division truncates toward zero, so -7 gives quotient -2 and remainder -1. Flooring gives -3.

**Trace with a pencil.** Precedence groups operations. Java evaluates operands left to right. Postfix returns 2 and leaves 3, prefix leaves and returns 4. Rewrite this as three statements. Right shift copies the sign bit, unsigned right shift inserts zeroes. Mask with `flags & 1` to read the lowest bit, combine flags with `a | b` or toggle with `a ^ b`.

```java
byte small = 127;
small += 1;
System.out.println(small);
double fraction = true ? 1 : 2.5;
System.out.println(fraction);
System.out.println(0.1 + 0.2);
System.out.println(1.0 / 0.0);
System.out.println(Double.isNaN(0.0 / 0.0));
```

A byte plus an int promotes to int. Compound assignment narrows back, here to -128. Try replacing it with `small = small + 1`. The conditional expression promotes 1 to double even when the other branch is skipped. Floating division can produce infinity or NaN. A very tiny magnitude can underflow to zero. Compare approximate measurements with a tolerance appropriate for their units.

<details>
<summary>Which variable gets a default?</summary>

A primitive variable holds a value such as int or boolean. A reference holds a way to reach an object or null. Instance fields belong to one object. Static fields are shared per loaded class. Fields and array slots start with zero, false or null. A local must be definitely assigned on every path reaching a read. Try `int fee; System.out.println(fee);`. The declaration creates a name, the first assignment initializes it. A parameter can shadow a field, so `this.fee = fee` updates the current instance. Scope limits name use. A reachable object can live beyond that scope. Local `var` infers one fixed type from an initializer. Neither `var missing = null` nor a `var` field works.

</details>

**Repair.** Test three maximum readings in Honest Average. Explain why casting the completed sum fails even if the return type is double.

**→ Challenge: Does It Still Fit?**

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

### Lab 1.5B — A missing scan is different from zero

The scanner returns text. Parse valid digits. Preserve a missing scan until a business rule decides what it means.

```java
Integer quantity = null;
System.out.println(quantity == null ? "rescan" : quantity + 10);
Integer x = 42;
Integer y = 42;
System.out.println(x == y);
System.out.println(Integer.valueOf("300").equals(Integer.valueOf(300)));
System.out.println(Integer.parseInt("003") + 1);
```

Replace the first print with `System.out.println(quantity + 10);`. Java tries `quantity.intValue()` before addition, causing NullPointerException. Restore the guard. `parseInt` reads a primitive from text, `valueOf` returns a wrapper, `intValue` converts a Number. Blank text needs validation.

**Predict again.** Boxing small int constants from −128 to 127 shares identity. Larger values may be cached too, so use value equality. Generics like List<Integer> need reference types. Prefer int, double, boolean and primitive streams for dense calculations. Integer, Double and Boolean can represent missing data but repeated boxing can add allocation and unboxing work.

```java local
// DecimalLab.java
import java.math.*;
class DecimalLab {
    public static void main(String[] args) {
        var fee = new BigDecimal("0.10");
        var third = fee.divide(BigDecimal.valueOf(3), 2, RoundingMode.HALF_UP);
        assert third.toPlainString().equals("0.03");
        assert BigInteger.TWO.pow(100).bitLength() == 101;
        System.out.println(fee.subtract(third.multiply(BigDecimal.valueOf(3))));
    }
}
```

Run `java -ea DecimalLab.java`. Splitting ten cents three ways leaves one cent. Assign the remainder explicitly. BigInteger grows beyond long. Construct BigDecimal from decimal text to avoid embedding binary approximation. A repeating quotient needs a rounding rule. Change the fee to 0.11 and repair the check.

**→ Challenge: Spot the Bug: Unscanned Crates**

---

### Lab 1.5C — Two labels with identical ink

Will reprinting a label reuse the same object? Choose a prediction, step through the references, then compare with Run.

[java-sim:strings]

```java
String a = "AB";
String b = "A" + "B";
String c = new String("AB");
System.out.println(a == b);
System.out.println(a == c);
System.out.println(a.equals(c));
System.out.println(c.intern() == a);
String tag = "A🚚";
System.out.println(tag.length());
System.out.println(tag.codePointCount(0, tag.length()));
```

Constant concatenation is folded and pooled. Replace `"A"` with a non-final variable and compare again. Runtime concatenation need not share identity with a literal. Immutable text can be shared without one customer changing another’s label. `intern()` returns a canonical reference. Compare nullable inputs with `java.util.Objects.equals(a, c)`.

A Java char is one UTF-16 code unit. The truck occupies two. Count code points here to get two symbols including A. Combining marks can still make several code points look like one. Encode files explicitly as UTF-8. Test empty text, Tamil and emoji before slicing labels.

**Try a realistic change.** Split `"TN.007"` with `split("\\.")`. Java decoding leaves a backslash for the regex engine. A plain dot matches almost any character. Keep 007 as text. Normalize machine keys with `toUpperCase(java.util.Locale.ROOT)`. `strip` follows Java whitespace rules, `trim` removes end characters up to U+0020. Compare `" ".isBlank()` and `" ".isEmpty()`.

**→ Challenge: Spot the Bug: Short Label Printer**

<details>
<summary>Print 10,000 labels</summary>

Repeatedly appending to an immutable prefix can copy the entire growing text each time. Accumulate in a local StringBuilder. StringBuffer synchronizes individual operations, which alone cannot protect a multi-step edit. For a fixed multiline template try a Java text block with a newline after the opening three quotes.

</details>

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

Three more. The first one does not start at all, the other two run and give a wrong answer.

**→ Challenge: Spot the Bug: Three Red Lines**

**→ Challenge: Spot the Bug: The Cheap Gift Wrap**

**→ Challenge: Spot the Bug: The Label That Never Changes**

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
| Prove the last stop is visited | guards, labels and invariants | 2.5B |
| Where did it go wrong? | finding a bug step by step | 2.6 |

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

**→ Challenge: Every Second Letter**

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

### Lab 2.5B — Prove the last stop is visited

Reject a missing route or an empty list before counting. For `route != null && !route.isEmpty()` draw the three feasible rows. Null skips the call, empty reaches it and fails, nonempty passes. Negating this guard gives `route == null || route.isEmpty()`. Return early and keep the normal path flat.

```java
int accepted = 0;
routes:
for (int r = 0; r < 4; r++) {
    for (int stop = 0; stop < 3; stop++) {
        if (r == 1) continue routes;
        if (r == 3 && stop == 1) break routes;
        accepted++;
    }
}
System.out.println(accepted);
```

Before each iteration, accepted counts exactly the previously visited usable stops. Trace 3 + 0 + 3 + 1. Remove the first label from the continue and log how often the inner test runs. Test lengths 0, 1 and 3. A loop must both preserve its invariant and shrink the remaining work. If a while loop skips its increment on continue, trace two iterations with the same index.

**Change the rule on JDK 21.** In Main, set `Object scan = null;` then `int size = switch (scan) { case null -> 0; case String s -> s.length(); default -> -1; };`. Test null, an empty string and an integer. A switch expression must cover its inputs. Without a null case a null selector normally throws, even with default. Arrow arms avoid traditional colon fall-through. Combine identical arms rather than repeating branches.

**→ Challenge: When the Day Ends Early**

---

### Lab 2.6 — Find the Bug in Five Steps

Everybody writes bugs, every day. The difference is how you look for them. Beginners change something and hope. Do this instead:

| Step | Ask yourself |
|---|---|
| 1. Repeat | Which **smallest** input shows the problem? |
| 2. Expect | What should come out? Work it out by hand |
| 3. Look | Where does a value differ from your own for the first time? |
| 4. Fix | Change **one** thing |
| 5. Test again | The failing input, one that worked before, and the edges |

**There are three kinds of bugs**, and each one shows itself differently:

| Kind | What you see | Where to look |
|---|---|---|
| does not compile | red text, nothing runs | the **first** message, and the line above it |
| crashes | the name of an error and a line number | that line: which value was not allowed? |
| wrong answer | no message at all | print the values, or use the step view |

**A crash tells you a lot.** Run this and read the message:

```java
// fails on purpose
String city = "Ooty";
System.out.println(city.charAt(4));
```

The name says *index out of bounds*. "Ooty" has four letters, with the positions 0 to 3. There is no position 4.

**A wrong answer tells you nothing**, so you have to ask. This method should add up all the even numbers from 1 to n. For 6 we expect 2 + 4 + 6 = 12:

```java
static int evenSum(int n) {
    int sum = 0;
    for (int i = 1; i < n; i++) {
        if (i % 2 == 0) {
            sum += i;
        }
        System.out.println("i=" + i + " sum=" + sum);
    }
    return sum;
}

System.out.println(evenSum(6));
```

Read the lines. The sums 2 and 6 are right. But the last lap is `i=5`. Lap 6 never happens, so the bug is in `i < n`. It has to be `i <= n`.

> [!ivlothaan]
> Do not stare at the code. Print the values and find the **first** line that differs from what you expected. The bug is right there or just before it.

**Then test again, with more than one input:**

```java
static int evenSum(int n) {
    int sum = 0;
    for (int i = 1; i <= n; i++) {
        if (i % 2 == 0) {
            sum += i;
        }
    }
    return sum;
}

int[] inputs = {6, 5, 1, 0};
int[] expected = {12, 6, 0, 0};
for (int k = 0; k < inputs.length; k++) {
    int got = evenSum(inputs[k]);
    System.out.println((got == expected[k] ? "ok    " : "WRONG ") + inputs[k] + " gave " + got);
}
```

The broken version gave the right answer for 5. Whoever tests only 5 thinks that everything is fine.

> [!mistake]
> - Changing three things at once. If it works then, you do not know why. If it does not, you have new bugs.
> - Repairing only the example, such as `if (n == 6) return 12;`. The bug is still there for 8.
> - Forgetting to take the `println` lines out again.

> [!tip] Asking an AI for help
> First do steps 1 to 3 yourself. "For 6 it gives 6 instead of 12, and the loop stops at 5" gets a good answer. "It does not work" gets a guess. Then test the answer yourself, because it can be wrong too.

> [!try]
> Break the correct version on purpose: write `i % 2 == 1`, or start with `sum = 1`. Which inputs notice it, and which do not?

**→ Challenge: Spot the Bug: The Longest Row of Lamps**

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

The next three never crash. Use the five steps from Lab 2.6.

**→ Challenge: Spot the Bug: The Shop That Never Closes**

**→ Challenge: Spot the Bug: The Guard Who Looks Once**

**→ Challenge: Spot the Bug: The Price That Falls Through**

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
| What really happens in a bucket | hashing, equality and resizing | 3.4C |
| Each name only once | `Set` | 3.5 |
| The pile and the queue | `ArrayDeque` | 3.6 |
| Which container survives a busy shift? | iteration and collection costs | 3.6B |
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

[java-sim:array]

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

These particular components are immutable. A record fixes references but can still point to mutable objects. "Changing" it means making a new card, as `withKg` does.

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

### Lab 3.4C — What really happens in a bucket

Two parcel IDs land in the same drawer. Does the new slip overwrite the old one? Trace the keys, then change the last lookup.

[java-sim:buckets]

```java
import java.util.*;

Map<Integer, String> labels = new HashMap<>(4);
labels.put(1, "A");
labels.put(5, "B");
labels.put(1, "C");
labels.put(null, null);
System.out.println(labels.size());
System.out.println(labels.containsKey(null));
labels.put(2, "D");
System.out.println(labels.get(5));
```

**Contract.** HashMap permits a null key and null values. Iteration order is unspecified. Good dispersion gives expected constant lookup. Many colliding keys can force many comparisons. If key equality changes after insertion, lookup behavior is unspecified. Remove before modifying or use stable keys.

<details>
<summary>OpenJDK 21 implementation model</summary>

For non-null keys OpenJDK mixes the hash with its upper bits using `h ^ (h >>> 16)`. A power-of-two table indexes with `(capacity - 1) & hash`. A crowded bin may become a balanced tree once the table is large enough. A small table may resize instead. Equal hashes with keys that cannot be ordered can still require substantial searching. Never depend on bucket order.

</details>

**Debug it.** Use two separate arrays containing 5 as keys. Why does the second miss? Arrays inherit identity equality. A stable value such as the Integer ID makes a better key.

**→ Challenge: Spot the Bug: Depot Identity**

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

### Lab 3.6B — Which container survives a busy shift?

[java-sim:chain]

A clerk removes damaged entries while a display scrolls the queue. Decide whether the display needs a frozen snapshot or may see updates.

```java
import java.util.*;

var scans = new ArrayList<>(List.of(5, -1, -1, 7));
for (var it = scans.iterator(); it.hasNext();) {
    if (it.next() < 0) it.remove();
}
System.out.println(scans);
```

Remove one minus sign and predict which entries remain. An enhanced for loop hides its iterator. Editing the list directly can throw ConcurrentModificationException. Fail-fast checks are best effort. Use Iterator.remove where supported or `removeIf(x -> x < 0)` for a bulk filter. ListIterator also moves backward and can set a value. Use forEach to visit without structural edits.

| Requirement | First choice | Price or surprise |
|---|---|---|
| Jump to row 500 | ArrayList | Growing a full array copies references. Front insertion shifts a suffix |
| Splice at a known cursor | LinkedList | Finding a node by index walks links. Each node carries overhead |
| Queue or stack | ArrayDeque | Circular backing array in OpenJDK. No null elements |
| Next urgent job | PriorityQueue | Heap head is minimal under its comparator. Iteration is unordered |
| First scan per ID | HashSet or LinkedHashSet | Map-backed in OpenJDK. Linked order costs extra links |
| Recent prices | LinkedHashMap | Access order is optional and a read can reorder entries |
| Range of IDs | TreeMap or TreeSet | Balanced search tree. A comparator result of zero merges keys |
| Concurrent counters | ConcurrentHashMap | Use merge or compute for one key. Iteration can see some changes |
| Rare listener changes | CopyOnWriteArrayList | Iterator sees a snapshot. Writes copy the array |

**Defend a choice.** Reject a TreeSet sorted only by weight if equal-weight parcels must both survive. Add a unique ID as a tie-breaker. For a screen updated each second estimate the copies caused by 1,000 writes. Snapshot and weakly consistent iterators make different promises, so avoid the vague term “fail-safe”.

**→ Challenge: Throw Out the Damaged Slips**

<details>
<summary>Follow the interfaces on JDK 21</summary>

Collection extends Iterable. List, Set and Queue specialize Collection. Deque extends Queue. Map holds key/value mappings separately. NavigableSet and NavigableMap refine sorted interfaces with floor and ceiling searches. SequencedCollection, SequencedSet and SequencedMap describe defined encounter order, including reversed views. Try `new ArrayList<>(List.of(1, 2)).reversed()` locally.

Use EnumSet for compact flags and EnumMap for enum keys. IdentityHashMap compares references for object graphs. WeakHashMap can release keys that are no longer strongly reachable elsewhere unless a value holds its key alive. It cannot enforce a size bound.

</details>

---

### Lab 3.7 — Which One Do I Take?

[java-sim:tree]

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

**→ Challenge: The Visitor Board**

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

Equal keys must have the same hash code. Unequal keys can collide. Inherit both Object methods for identity keys when each instance should be distinct. For value keys, override `equals` and `hashCode` together using the same stable fields. Strings and records provide value comparisons for their contents, subject to each component’s own equality rules.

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

In the last of these three, the **answer** is right and something else is broken.

**→ Challenge: Spot the Bug: The Coldest Room**

**→ Challenge: Spot the Bug: The Counter That Forgets**

**→ Challenge: Spot the Bug: The Shelf Someone Else Sorted**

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
| How many slips crossed the belt? | laziness and collector mistakes | 4.6B |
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

### Lab 4.6B — How many slips crossed the belt?

[java-sim:pipeline]

```java
import java.util.*;

var values = List.of(1, 2, 4, 6);
System.out.println(values.stream().filter(n -> n % 2 == 0)
    .map(n -> n * 10).limit(2).toList());
```

Move limit before filter. Only 20 survives. Stateless map transforms one input. Stateful sorted needs a buffer. Encounter order matters for a first result. Never rely on intermediate side effects for accounting. A stream cannot be reused after a terminal operation.

**Troubleshoot totals.** The two-argument toMap collector rejects duplicate keys. Add a merge rule such as Integer::sum. Use groupingBy with downstream counting for frequencies, partitioningBy for two groups. Use flatMap to flatten nested lists, or mapMulti to emit zero or several values to a consumer. A reduction needs a neutral identity and associative combination. Subtraction fails this test. For a mutable result use collect with fresh containers, an accumulator and a combiner that merges partial results. Split the input at two positions and check that both combinations agree.

**Predict the extra call.** `Optional.of(3).orElse(load())` calls load eagerly. `orElseGet(() -> load())` defers it. Use map for a plain result and flatMap when the function already returns an Optional. Choose orElseThrow for a required value, an empty list for zero matches. Close Files.lines with try-with-resources. Test a parallel version only with enough independent work to justify splitting and joining.

**→ Challenge: Spot the Bug: Repeated Destinations**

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
> - A short-circuiting terminal operation can finish on an infinite source. Predict which element satisfies each question. An impossible `anyMatch` can search forever, and sorting an infinite source before `findFirst` can block the first result.

```java
import java.util.stream.Stream;

System.out.println(Stream.iterate(1, n -> n + 1).findFirst().orElseThrow());
System.out.println(Stream.iterate(1, n -> n + 1).anyMatch(n -> n == 3));
```

The first asks for just 1. The second stops at 3. What if the source only repeats 1? Explain without starting an endless search.

> [!mistake]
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

Three wrong answers without any error message. Follow one item along the belt.

**→ Challenge: Spot the Bug: The Belt That Goes Nowhere**

**→ Challenge: Spot the Bug: The Wrong Winners**

**→ Challenge: Spot the Bug: The Upside-Down Tie**

---

**→ Challenge: Chapter 4 Knowledge Check — Lambdas and Streams**

## Chapter 4B — Recursion and Backtracking

> [!story] A smaller stack of parcels
> Selvi needs the weight of a stack. An assistant can weigh the top box and ask someone else for the weight of everything below it.

Concepts in this chapter: base cases, the call stack, smaller subproblems, memoization and backtracking

**What you will learn in this chapter:**

| Problem | Java idea | Lab |
|---|---|---|
| A smaller stack of parcels | base case | 4B.0 |
| Draw the call stack | stack frames | 4B.1 |
| Choose or skip | backtracking | 4B.2 |
| Save a result for later | memoization | 4B.3 |
| Independent practice | changed inputs | 4B.9 |

---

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

**→ Challenge: Count the Heavy Ones**

### Lab 4B.1 — Draw the call stack

[java-sim:frames]

Write one row on paper every time a method begins. A return hands a value to the row immediately above. For the weights in the demo, the deepest call sees index 3. It returns zero without touching the array.

| Index | Waiting calculation | Returns |
|---|---|---|
| 3 | No more boxes | 0 |
| 2 | 1 + 0 | 1 |
| 1 | 5 + 1 | 6 |
| 0 | 2 + 6 | 8 |

A call must get closer to a stopping condition. Otherwise each unfinished call holds another stack frame until the JVM runs out of stack space. A loop is a safer choice for a million items.

**→ Challenge: In and Out Again**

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

**→ Challenge: How Many Ways to Fill It?**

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

**→ Challenge: The Cheapest Way Along the Road**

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

**What you will learn in this chapter:**

| Problem | Java idea | Lab |
|---|---|---|
| Find the first expensive parcel | lower bound | 4C.0 |
| Count the work | asymptotic cost | 4C.1 |
| Narrow a pair search | two pointers | 4C.2 |
| Slide a window | sliding windows | 4C.3 |
| Visit each depot once | graph traversal | 4C.4 |
| Dispatch under a deadline | algorithm selection | 4C.5 |
| Independent practice | independent cases | 4C.9 |

---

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

**→ Challenge: The Last One You Can Pay**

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

**→ Challenge: Count the Looks**

### Lab 4C.2 — Narrow a pair search

For sorted weights 1, 3, 5, 9 and a target of 8, the largest and smallest add to 10. No partner for 9 can make 8. Move the right pointer. Next, 1 and 5 are too small, so move the left pointer. Now 3 and 5 fit.

**Try it.** Trace target 6. Stop when the indices meet, because a parcel cannot be its own partner.

**→ Challenge: Two on One Scooter**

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

**→ Challenge: The Busiest Hours**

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

**→ Challenge: Cut Off by the Flood**

### Lab 4C.5 — Dispatch under a deadline

A dispatcher has one second per route update. On paper choose a representation, state what stays true and supply a counterexample to a slower approach. Use the earlier pair, window, recursion and BFS labs as controls.

| Request | Experiment | Check your reasoning |
|---|---|---|
| Repeated IDs | Count A, B, A once in a map | A occurs twice. A set alone loses the count |
| Pair weighing 9 | Start at both ends of sorted 2, 3, 6, 8 | Drop 8, then 2. Find 3 and 6 |
| Peak over two stops | Slide across 5, 1, 7 | Add the entrant and subtract the exit. Best is 8 |
| Revenue on days 2 through 3 | Build prefix totals 0, 5, 6, 13 | Subtract 5 from 13. Use long |
| First label at least 5 | Binary search 2, 5, 5, 7 | Keep a half-open search interval and return index 1 |
| Valid bundles | Choose or skip 2, 3, 5 with target 5 | Undo the choice. Find both 5 and 2 + 3 |
| One van, most visits | Sort [1,5), [2,3), [3,4) by finish time | Earliest finish leaves two visits. Changing to weighted profit breaks the argument |
| Cheapest trip | One stop costs 4, two cost 7 | best[3] = min(best[2] + 4, best[1] + 7) = 11 |
| Explore A–B–C and A–C | Compare DFS and BFS | DFS can visit B first. BFS finds the direct unweighted hop |
| Build labels before invoices | Pop nodes with no remaining prerequisites | A cycle leaves blocked nodes. Report them |
| Connect depots | Union A with B and B with C, leave D alone | A and C share a root. Compress paths after a find |
| Keep the top two prices | Push 9, 1, 4 into a min-heap, pop when oversized | Keep 4 and 9. Peek returns the smaller survivor |

**Independent check.** Implement the heap using `PriorityQueue<Integer>` and test k = 0, duplicates and k larger than the input. Compare O(n log k) work for k ≥ 2 and O(k) auxiliary memory with sorting. Poll in order because the iterator does not sort. Explain the cost of repeatedly indexing a LinkedList.

**Cost audit.** First-match linear search can stop at one, averages (n + 1)/2 probes for a uniformly distributed successful position and scans n on a miss. A growing ArrayList occasionally copies n entries yet averages constant append cost across a long sequence. A binary choose/skip tree has exponentially many leaves and depth n. Count live frames separately from materialized output. For the three-stop recurrence keep just the last two costs. What evidence would you lose if the customer asked which tickets to buy?

**→ Challenge: The Best k Prices**

---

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

**→ Challenge: One Name, Three Fees**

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

For a number, the copy is the number. For an object, the copy is the **reference value**. Java does not expose a physical memory address here. So a method can change what is inside your object, but it can never make your variable point somewhere else.

#### Recursion or loop?

A method may call itself, as Chapter 4B shows. Each open call needs memory, and after some thousand levels Java stops with `StackOverflowError`. Java does not turn recursion into a loop for you, so use a loop for long lists.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Overloading or overriding? | Overloading: same name, other inputs, chosen by the compiler. Overriding: a subclass replaces a method, chosen while running |
| Is Java pass by reference? | No. It always passes a copy, and for objects that is a copy of the reference |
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
| Before the constructor finishes | object initialization and dispatch | 6.1B |
| A lock on the drawer | `private`, encapsulation | 6.2 |
| Two names for one drawer | references | 6.3 |
| "Is it the same parcel?" | `equals`, `hashCode`, `toString` | 6.4 |
| Different tickets, one question | interfaces, polymorphism | 6.5 |
| A special kind of ticket | inheritance | 6.6 |
| What can the other branch see? | access, polymorphism and composition | 6.6B |
| Seal a delivery snapshot | equality contracts and copying | 6.6C |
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

### Lab 6.1B — Before the constructor finishes

A refrigerated parcel logs zero only at creation. Predict both calls and run `java -ea ColdLab.java` on JDK 21.

[java-sim:init]

```java local
// ColdLab.java
class ColdLab {
    static class Base {
        static { System.out.println("base class"); }
        { System.out.println("base instance"); }
        Base() { System.out.println(read()); }
        int read() { return -1; }
    }
    static final class Cold extends Base {
        static { System.out.println("cold class"); }
        int temperature = 4;
        { System.out.println("cold instance"); }
        Cold() { this("TN"); }
        Cold(String id) { super(); System.out.println(id); }
        @Override int read() { return temperature; }
    }
    public static void main(String[] args) {
        Base parcel = new Cold();
        assert parcel.read() == 4;
        System.out.println(parcel.read());
    }
}
```

On Java 21 the first constructor call delegates using this(...) or super(...), explicitly or implicitly. The compiler supplies a default constructor only when no constructor is declared. Instance initializers execute once along a chain. Move the log outside the parent constructor to avoid observing unfinished state. Create a second Cold and cross out the lines that run only once.

**→ Challenge: Spot the Bug: The Cold Box Says 0**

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
> A variable is not the drawer. It is a slip of paper with a reference to the drawer. `b = a` copies the slip.

**No object referenced** is `null`:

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

Java does not know what "the same" means for your class. Without help Object.equals compares identity:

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

**→ Challenge: Every Vehicle Has Its Price**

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

### Lab 6.6B — What can the other branch see?

In a subclass in another package, a protected instance member is accessible through this or a suitably typed subclass reference. A reference typed as the base alone does not give that access.

| Member of a public class | Same class | Other class in package | External subclass | Unrelated external class |
|---|---|---|---|---|
| private | yes | no | no | no |
| package access | yes | yes | no | no |
| protected | yes | yes | restricted | no |
| public | yes | yes | yes | yes |

Assume independent top-level classes with accessible packages. Nested classes sharing a top-level declaration can access its private members. Create packages office and remote. Test one field with each modifier through `this` and an office.Base parameter. Record compile failures separately.

```java local
// DispatchLab.java
class DispatchLab {
    static class Ticket {
        int fee = 2;
        static String type() { return "base"; }
        Number price() { return fee; }
    }
    static class Rush extends Ticket {
        int fee = 9;
        static String type() { return "rush"; }
        @Override Integer price() { return fee; }
    }
    static String print(Ticket t) { return "ticket"; }
    static String print(Rush r) { return "rush"; }
    public static void main(String[] args) {
        Ticket t = new Rush();
        System.out.println(print(t) + " " + t.fee + " " + t.type() + " " + t.price());
        assert t.price().intValue() == 9;
    }
}
```

The compiler selects the overload, hidden field and static method from Ticket. The runtime dispatches price to Rush, whose narrower Integer return is covariant. An override cannot reduce visibility or widen checked exceptions. Upcasting is safe. Guard a downcast with `instanceof Rush r` to avoid ClassCastException. Calling two unrelated overloads with null can be ambiguous.

**Design exercise.** Replace inheritance with a Ticket holding a PricingPolicy interface. Swap holiday policies without multiplying ticket subclasses. Prefer an abstract base for shared state and invariants, a sealed hierarchy for a deliberately closed family. If unrelated interfaces supply the same default method, override it and choose explicitly with `First.super.method()`. A private interface helper can share implementation between defaults.

**→ Challenge: Swap the Rule, Keep the Ticket**

<details>
<summary>What does a nested object retain?</summary>

A static nested class has no implicit enclosing instance. An inner class can access its enclosing object. A local class names an implementation in a method, an anonymous class supplies one inline. A lambda captures effectively final local values and uses the enclosing this. A long-lived listener capturing this can retain the entire office. Unregister it or pass a small independent snapshot.

</details>

---

### Lab 6.6C — Seal a delivery snapshot

Predict the effect of clearing the source before reading the receipt.

```java
import java.util.*;

record Receipt(List<String> lines) {
    Receipt { lines = List.copyOf(lines); }
}
var source = new ArrayList<>(List.of("sent"));
var saved = new Receipt(source);
source.clear();
System.out.println(saved.lines());
```

Remove the compact constructor and replay. Final prevents reassignment of the component reference. The list structure can still change unless protected. List.copyOf rejects null elements and leaves the objects inside shared. Replace String with StringBuilder, append to one builder and explain the changed text. A deep snapshot must also copy or convert each mutable element. Publish a completed snapshot safely to readers.

**Contract test.** Create three equivalent receipts. Check reflexivity, symmetry, transitivity, consistency, null rejection and equal hash codes. Two objects with the same toString need not be equal. getClass identifies the runtime class. A subclass adding equality fields can break symmetry with its parent. Prefer a final value type or composition. A shallow clone typically aliases nested fields. A named copy factory or copy constructor can document and validate exactly what is copied.

**→ Challenge: Seal the Receipt**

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
| Move parcels between different shelves | PECS, capture and runtime checks | 7.4B |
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

**→ Challenge: From Any Box Into Any Box**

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

### Lab 7.4B — Move parcels between different shelves

```java
import java.util.*;

static <T> void move(List<? extends T> source, List<? super T> target) {
    target.addAll(source);
}
List<Integer> counts = List.of(3, 7);
List<Number> report = new ArrayList<>();
move(counts, report);
System.out.println(report);
```

Read an Integer as a Number. A List<Number> can also accept a Double, so treating List<Integer> as List<Number> would violate its contract. This is invariance. The source produces values and the destination consumes them. Two List<T> parameters would require the same element type. Try reversing the inputs and record the compilation error.

**Try on JDK 21.** Use `Object[] a = new String[1]; a[0] = 1;`. Array covariance allows the first line but the store throws ArrayStoreException. A raw list can instead pollute a List<String> with a number. Compile with `-Xlint:unchecked` and find the later compiler-inserted cast that fails.

**→ Challenge: From One Shelf to Another**

<details>
<summary>Capture, bridges and bounds</summary>

A List<?> has an unknown but consistent element type. A helper `static <T> void repeat(List<T> x) { x.set(0, x.get(0)); }` can capture that type for a nonempty mutable list. Use `interface Shelf<K,V> { V find(K key); }` to relate inputs to results. Implement Shelf<String,Integer>, then inspect `javap -c -p` for a bridge forwarding an erased call. A bound such as `<T extends Number & Comparable<T>>` combines a class first with a recursive interface bound. Inference chooses a T satisfying all constraints. A reifiable List<?>[] can check its raw component at runtime, unlike List<String>[] creation.

</details>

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

**Erasure** maps a type variable to its leftmost bound (Object for unbounded T) and a parameterized type to its raw type. The compiler inserts casts on reads and can generate bridge methods to preserve overriding. Class files can retain generic declaration signatures for reflection. An ordinary list instance does not tell you its element argument.

```java
static <T> T[] identity(T[] items) { return items; }
System.out.println(identity(new String[]{"legal array parameter"})[0]);
```

The caller created a real String array. A declaration `T[]` can use that array. Why does this creation fail?

```java
// fails on purpose
static <T> T[] make() { return new T[10]; }
```

The array must check stores against a runtime component type. Ordinary T lacks that information. For the same reason, test an unknown Object against `List<?>` and inspect its members individually.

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
| What is type erasure? | Type variables become their first bound. Declaration signatures can survive in metadata |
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
| Keep the original failure | resource cleanup and recovery | 8.5B |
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

`finally` runs on normal or exceptional exit from the try, even during a pending `return`. It cannot run if execution never leaves the try or the JVM terminates first.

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

**→ Challenge: Every Door Gets Locked**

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

### Lab 8.5B — Keep the original failure

[java-sim:cleanup]

```java local
// RecoveryLab.java
import java.io.*;
class RecoveryLab {
    record Input(String id) implements Closeable {
        String read() throws IOException {
            if (id.equals("bad")) throw new IOException("read");
            return id;
        }
        public void close() throws IOException {
            if (id.equals("bad")) throw new IOException("close");
        }
    }
    public static void main(String[] args) {
        int accepted = 0;
        for (String id : new String[]{"bad", "good"}) {
            try (var input = new Input(id)) {
                System.out.println(input.read());
                accepted++;
            } catch (IOException failure) {
                assert failure.getMessage().equals("read");
                assert failure.getSuppressed()[0].getMessage().equals("close");
                System.out.println(id + " " + failure);
            }
        }
        assert accepted == 1;
    }
}
```

**Change the failure.** Add a second bad handle and verify two suppressed closes in reverse order. Catch outside the loop instead and see why the good file disappears. Closeable specializes AutoCloseable for I/O, narrows close failures to IOException and requires repeated closes to have no further effect.

Throwable branches into Error and Exception. RuntimeException and Error families are unchecked. Use a checked exception for a caller expected to recover. Catch specific subtypes before broad ones and combine unrelated alternatives with multi-catch. Translate infrastructure failures to a domain error with the original cause. Log once where the recovery decision is made. Read “Caused by” for the origin and “Suppressed” for cleanup. Never return from finally to hide a failed read.

**→ Challenge: Two Things Go Wrong**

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
| Does `finally` always run? | It runs when control exits the try. A nonterminating loop or JVM exit can prevent cleanup |
| `final`, `finally`, `finalize`? | A binding assigned once, a cleanup block on exit, and an old method you should not use |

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

**→ Challenge: The Log Book Keeps Growing**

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

**→ Challenge: Find the Tracking Codes**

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

## Chapter 9B — Time, Text and Reliable Files

> [!story] The promise that moved by an hour
> A New York customer books a pickup for noon tomorrow. The Madurai desk promises 24 hours. Use a fixed clock to find a day on which those promises disagree, then export a reproducible receipt.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Tomorrow at noon | calendar arithmetic and elapsed time | 9B.1 |
| A receipt for two regions | decimal policy, locale and identifiers | 9B.2 |
| Replace a manifest without tearing it | NIO, buffers and atomic replacement | 9B.3 |
| Keep configuration and output separate | standard APIs and data boundaries | 9B.4 |

---

### Lab 9B.1 — Tomorrow at noon

A calendar appointment needs the depot’s zone. A stopwatch needs elapsed time. A receipt needs an instant shared by all branches. Predict the hour on each line before running `java -ea ClockLab.java` with JDK 21.

```java local
// ClockLab.java
import java.time.*;
import java.time.format.DateTimeFormatter;
class ClockLab {
    static ZonedDateTime pickup(Clock clock) {
        return ZonedDateTime.now(clock).plus(Period.ofDays(1));
    }
    public static void main(String[] args) {
        var zone = ZoneId.of("America/New_York");
        var clock = Clock.fixed(Instant.parse("2025-03-08T17:00:00Z"), zone);
        var start = ZonedDateTime.now(clock);
        var next = pickup(clock);
        var elapsed = start.plus(Duration.ofHours(24));
        System.out.println(next);
        System.out.println(elapsed);
        System.out.println(next.withZoneSameInstant(ZoneId.of("Asia/Kolkata")));
        assert next.getHour() == 12 && elapsed.getHour() == 13;
        assert Duration.between(start, next).toHours() == 23;
        var repeated = LocalDateTime.of(LocalDate.of(2025, 11, 2), LocalTime.of(1, 30));
        assert zone.getRules().getValidOffsets(repeated).size() == 2;
        var missing = LocalDateTime.parse("2025-03-09T02:30");
        assert zone.getRules().getValidOffsets(missing).isEmpty();
        var wire = next.toOffsetDateTime().format(DateTimeFormatter.ISO_OFFSET_DATE_TIME);
        assert OffsetDateTime.parse(wire).toInstant().equals(next.toInstant());
    }
}
```

On March 9 the New York clock springs forward. Noon remains noon, while exactly 24 hours lands at 13:00. The same noon pickup appears at 21:30 in India. Passing a Clock lets a test replay the day without changing the computer clock.

**Repair a booking form.** LocalDate plus LocalTime makes a wall time. Ask the zone for valid offsets before accepting it. Zero means a gap. Offer another time. Two means an overlap. Show both offsets and ask which occurrence. Convert the selected occurrence to an Instant. An offset records the difference from UTC at one moment. A region carries rules for future appointments.

**Prove it.** Try November 1 at noon and predict 25 hours. Store an event instant with a tested UTC mapping in the database. For recurring appointments also keep the local rule and zone ID. Round-trip the same row in two process time zones and check the instant, including fractional-second precision.

**→ Challenge: Spot the Bug: Two Clocks, One Shift**

---

### Lab 9B.2 — A receipt for two regions

A manifest uses `TN-0007`. Another branch sends `TN-7`. Should they be merged? The schema says exactly four ASCII digits. Preserve them as text, reject bad input and round the charge only at the agreed boundary.

```java local
// ReceiptLab.java
import java.math.*;
import java.text.NumberFormat;
import java.util.*;
import java.util.regex.*;
import static java.nio.charset.StandardCharsets.UTF_8;
class ReceiptLab {
    static final Pattern ID = Pattern.compile("([A-Z]{2})-([0-9]{4})");
    public static void main(String[] args) {
        String id = Objects.requireNonNull("TN-0007");
        Matcher match = ID.matcher(id);
        if (!match.matches()) throw new IllegalArgumentException(id);
        assert match.group(2).equals("0007") && !ID.matcher("TN-7").matches();
        var charge = new BigDecimal("12.345").setScale(2, RoundingMode.HALF_EVEN);
        assert charge.toPlainString().equals("12.34");
        var amount = NumberFormat.getCurrencyInstance(Locale.forLanguageTag("en-IN"));
        amount.setCurrency(Currency.getInstance("INR"));
        System.out.println(id + " " + amount.format(charge));
        var encoded = Base64.getEncoder().encodeToString(id.getBytes(UTF_8));
        assert Objects.equals(id, new String(Base64.getDecoder().decode(encoded), UTF_8));
        System.out.println(UUID.nameUUIDFromBytes(id.getBytes(UTF_8)));
        assert new BigInteger("99999999999999999999").add(BigInteger.ONE).toString().length() == 21;
    }
}
```

Run `java -ea ReceiptLab.java`. Keep the currency INR and switch only the display locale to France. Compare separators and symbol placement. The stored amount stays 12.34. Change the last 5 to 6 and predict 12.35. BigDecimal.equals considers scale. compareTo tests numeric order. A BigInteger can grow beyond long, but parsing a label numerically loses leading zeroes.

**Try another context.** Base64 is reversible encoding. Keep sensitive data out of public receipts. A name-based UUID repeats for the same bytes. Use a generated ID per independent order and a separate stable retry key. A regex can validate structure without proving that an order exists.

**→ Challenge: A Label Is Not a Number**

---

### Lab 9B.3 — Replace a manifest without tearing it

An importer reads a report while a writer is halfway through saving it. Write the complete replacement alongside the target. Only publish a successful file. Save as FileLab.java and run `java -ea FileLab.java`.

```java local
// FileLab.java
import java.io.*;
import java.nio.*;
import java.nio.channels.FileChannel;
import java.nio.file.*;
import static java.nio.charset.StandardCharsets.UTF_8;
import static java.nio.file.StandardCopyOption.*;
class FileLab {
    public static void main(String[] args) throws IOException {
        Path dir = Files.createTempDirectory("manifest-");
        Path live = dir.resolve("live.txt"), staged = dir.resolve("next.tmp");
        try {
            Files.writeString(live, "old", UTF_8);
            ByteBuffer bytes = ByteBuffer.allocate(64);
            bytes.put("007 சென்னை".getBytes(UTF_8));
            bytes.flip();
            try (var channel = FileChannel.open(staged, StandardOpenOption.CREATE_NEW,
                    StandardOpenOption.WRITE)) {
                while (bytes.hasRemaining()) channel.write(bytes);
                channel.force(true);
            }
            assert Files.readString(live).equals("old");
            try {
                Files.move(staged, live, ATOMIC_MOVE, REPLACE_EXISTING);
                assert Files.readString(live).startsWith("007");
                System.out.println(Files.size(live) + " bytes published");
            } catch (AtomicMoveNotSupportedException | FileAlreadyExistsException unavailable) {
                assert Files.readString(live).equals("old");
                System.out.println("Kept the previous version");
            }
        } finally {
            Files.deleteIfExists(staged);
            Files.deleteIfExists(live);
            Files.deleteIfExists(dir);
        }
    }
}
```

**Follow the bytes.** put advances position. flip sets the readable limit and rewinds position. A channel may write only part of the buffer. Compare byte size with String.length for Tamil. A Reader decodes bytes, a Writer encodes characters, and buffering reduces repeated small operations. Use byte streams for images.

Atomic move support and replacement of an existing target depend on the filesystem. With ATOMIC_MOVE other options are ignored. For an unsupported replacement keep the old file or adopt versioned names with a coordinated switch. A rename alone cannot guarantee survival of a power loss.

**→ Challenge: Bytes Are Not Letters**

<details>
<summary>Scale the experiment</summary>

For a large import process one record at a time with a buffered reader. Close Files.walk streams after traversal and inspect BasicFileAttributes before choosing inputs. Treat WatchService notifications as prompts to rescan, including OVERFLOW. File locks may need cooperating writers. Test on the actual filesystem. Memory mapping enables random access but consumes address space. AsynchronousFileChannel reports completion later, so keep each buffer reserved until that operation finishes.

</details>

---

### Lab 9B.4 — Keep configuration and output separate

A rate sheet needs a fallback language and a sorted list of service codes. Store charging rules as configuration. Store labels in a ResourceBundle, for example `Messages.properties` with `receipt=Receipt` and `Messages_ta.properties` with `receipt=ரசீது`. Load with `ResourceBundle.getBundle("Messages", Locale.forLanguageTag("ta"))` in the folder on the classpath. Remove a translation and inspect the fallback.

```java
import java.util.*;
int[] source = {30, 10, 20};
int[] display = Arrays.copyOf(source, source.length);
Arrays.sort(display);
System.out.println(Arrays.binarySearch(display, 20));
System.out.println(Arrays.equals(display, source));
List<String> codes = new ArrayList<>(List.of("TN", "KL"));
List<String> view = Collections.unmodifiableList(codes);
codes.add("KA");
System.out.println(view.size());
```

Predict 1, false and 3. Binary search needs the same order as the sort. An unmodifiable view still reflects edits through another reference. Replace it with List.copyOf and predict again.

**Local extension.** Read a known UTF-8 configuration file with `Properties.load(Reader)`. Validate that the configured timeout is positive. Use `System.getProperty("java.version")` and `Runtime.getRuntime().availableProcessors()` to report the runtime. If a local build needs a subprocess, pass the trusted executable and each argument separately to ProcessBuilder. Try a fixed `java -version` command, redirect its error stream, consume output and check the exit status. Keep arbitrary form input out of commands.

**Design check.** Java serialization stores an object graph. A serialVersionUID helps detect incompatible class changes. transient omits a field from default serialization. Avoid deserializing untrusted object streams. Exchange a versioned JSON record with size bounds, explicit fields and input validation. Test a missing required field and an unknown optional one.

**→ Challenge: Chapter 9B Knowledge Check — Time, Text and Reliable Files**

---

## Chapter 9C — Reflection, Modules and HTTP Clients

> [!story] Two shipping partners, one contract
> A partner changes its response format. Build a small validator, find a provider and handle a failed HTTP request before the office prints a misleading label.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| One rule on two forms | runtime annotations and reflection | 9C.1 |
| Find a plug-in by contract | service discovery and module boundaries | 9C.2 |
| A socket is only the beginning | transport, selectors and framing | 9C.3 |
| Make one failure ordinary | loopback HTTP and timeouts | 9C.4 |

---

### Lab 9C.1 — One rule on two forms

The town name is required on both labels and pickup requests. Can a validator find the marked field without knowing the record type? Run `java -ea RulesLab.java` locally.

```java local
// RulesLab.java
import java.lang.annotation.*;
import java.util.*;
class RulesLab {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.RECORD_COMPONENT)
    @interface Required {}
    record Label(@Required String city, String note) {}
    static List<String> errors(Record value) throws ReflectiveOperationException {
        Class<?> type = value.getClass();
        List<String> errors = new ArrayList<>();
        for (var part : type.getRecordComponents()) {
            if (!part.isAnnotationPresent(Required.class)) continue;
            Object raw = part.getAccessor().invoke(value);
            if (!(raw instanceof String text) || text.isBlank()) errors.add(part.getName());
        }
        return errors;
    }
    public static void main(String[] args) throws Exception {
        assert errors(new Label("Salem", null)).isEmpty();
        assert errors(new Label(null, "rush")).equals(List.of("city"));
        System.out.println(errors(new Label("  ", "")));
    }
}
```

Expected output is `[city]`. Target chooses where the annotation is legal. Retention decides whether reflection sees it. Change RUNTIME to CLASS and rerun. Which assertion catches the silent disappearance? Add a second record and test two missing fields.

**Under the hood.** Class<?> represents a type known at runtime. Compare getDeclaredFields, getDeclaredMethods and getDeclaredConstructors. Print names without assuming an order. Reading metadata does not grant private access. Invoking accessors can execute application logic and throw. Preserve the cause of InvocationTargetException. An annotation processor can instead check or generate code at compile time. For frequent validation, measure the cost before caching metadata that may retain plugin classes.

**→ Challenge: One Rule for Every Form**

---

### Lab 9C.2 — Find a plug-in by contract

Separate the public contract from one printer implementation. In a clean folder create the three files below. The directory names follow the packages.

```java local
// src/desk/Printer.java
package desk;
public interface Printer { String label(String id); }
```

```java local
// src/ink/Plain.java
package ink;
public class Plain implements desk.Printer {
    public String label(String id) { return "[" + id + "]"; }
}
```

```java local
// src/desk/Boot.java
package desk;
public class Boot {
    public static void main(String[] args) {
        Printer printer = java.util.ServiceLoader.load(Printer.class)
                .findFirst().orElseThrow();
        System.out.println(printer.label("007"));
    }
}
```

Create `src/module-info.java` with this descriptor.

```java local
// src/module-info.java
module dispatch {
    exports desk;
    uses desk.Printer;
    provides desk.Printer with ink.Plain;
}
```

```bash
javac -d out src/module-info.java src/desk/Printer.java src/desk/Boot.java src/ink/Plain.java
java --module-path out -m dispatch/desk.Boot
```

Expect [007]. Remove provides, compile into a fresh directory and observe the missing provider. Remove uses instead to test the caller’s declaration. Exporting exposes public API to readable modules. Opening a package additionally permits deep reflection to authorized modules. Avoid opening everything. For a classpath deployment the service declaration belongs in META-INF/services.

**Connect the dots.** Pass the printer into a constructor. The caller selects the implementation, while the business class depends only on Printer. A JDK dynamic proxy can wrap an interface call, record elapsed time and forward to the real object. Calling another method directly on that object bypasses the proxy. Test that distinction again in Chapter 12B.

**→ Challenge: The Plug-in Shelf**

---

### Lab 9C.3 — A socket is only the beginning

Suppose the printer sends AB followed by CD. The reader gets A in one read and BCD in the next. Did the network lose a message?

TCP carries an ordered byte stream. A server binds and listens, accepts connections, exchanges framed bytes and closes them. One write need not equal one read. UDP delivers individual datagrams without guaranteeing delivery or order. For a location update, compare dropping an old reading with losing an order confirmation.

**Paper experiment.** Define messages as a one-byte length followed by that many UTF-8 bytes, with a maximum length of 64. Feed these three chunks into a decoder.

```text
[2, 65]
[66, 3, 67]
[68, 69]
```

Hold A after the first chunk. After the second, emit AB and retain C. After the third, emit CDE. Test a zero length, a declared size of 65 and end-of-stream with one missing byte. Specify which errors close the connection.

**Try a different implementation.** A blocking read can wait for bytes. A non-blocking SocketChannel can return zero. A Selector reports channels ready for operations. Keep one partial frame per connection, flip buffers for reading and compact unread bytes before the next read. Do not spin while no bytes are ready. Compare this design with a virtual thread per blocking connection. Both need timeouts and bounded in-flight data.

**→ Challenge: Split Courier Frames**

---

### Lab 9C.4 — Make one failure ordinary

Predict whether a 503 takes the exception path. Run `java -ea PartnerLab.java`. The temporary server binds only to the local computer and the operating system chooses a free port.

```java local
// PartnerLab.java
import com.sun.net.httpserver.HttpServer;
import java.net.*;
import java.net.http.*;
import java.time.Duration;
import static java.nio.charset.StandardCharsets.UTF_8;
class PartnerLab {
    public static void main(String[] args) throws Exception {
        var server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/label", exchange -> {
            try (exchange) {
                boolean busy = exchange.getRequestURI().getQuery() != null;
                byte[] bytes = (busy ? "later" : "007").getBytes(UTF_8);
                exchange.sendResponseHeaders(busy ? 503 : 200, bytes.length);
                exchange.getResponseBody().write(bytes);
            }
        });
        server.start();
        try (var client = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(2)).build()) {
            String base = "http://127.0.0.1:" + server.getAddress().getPort() + "/label";
            for (String suffix : new String[]{"", "?busy"}) {
                var request = HttpRequest.newBuilder(URI.create(base + suffix))
                        .timeout(Duration.ofSeconds(3)).GET().build();
                var result = client.sendAsync(request, HttpResponse.BodyHandlers.ofString()).join();
                String label = result.statusCode() == 200 ? result.body() : "hold";
                assert label.equals(suffix.isEmpty() ? "007" : "hold");
                System.out.println(result.statusCode() + " " + label);
            }
        } finally { server.stop(0); }
    }
}
```

Expect `200 007` and `503 hold`. The request carries a method, target and headers. The response has a status, headers and body. The reusable client can pool connections. The connection timeout applies to establishing a new connection. A request deadline bounds waiting for a response.

**Change it.** Replace sendAsync(...).join() with send(...). Here each join already waits before the next request starts. To overlap calls, start both futures first. Inject an unavailable local endpoint and distinguish a failed future from a received 503. Cancellation cannot prove that the server stopped. Never issue a fresh order blindly after a timeout.

**→ Challenge: Chapter 9C Knowledge Check — Reflection, Modules and HTTP Clients**

---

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

**→ Challenge: Walk Through the Rows**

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

[java-sim:jdbc]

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

**→ Challenge: Two Queries, Not a Hundred**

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

## Chapter 10B — One Box, Two Buyers

> [!story] Two receipts, one last box
> The shelf shows zero, yet two buyers have receipts. Reproduce the lost update, design a transaction that protects the promise and verify both stock and receipts.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Make the race repeatable | lost updates and connection boundaries | 10B.1 |
| Protect the decision | conditional updates and rollback | 10B.2 |
| Observe isolation instead of guessing | concurrent sessions and query plans | 10B.3 |
| Check what the ORM actually sends | entity lifecycle, locking and N+1 | 10B.4 |

---

### Lab 10B.1 — Make the race repeatable

Download the [reservation workshop ZIP](./java/reservation.zip). Extract it into an empty directory. Use JDK 21 and Maven 3.9 or newer. Run these commands beside pom.xml. The first run downloads dependencies. The included database is disposable. There is no external account or shared database.

```bash
java -version
mvn -version
mvn "-Dtest=ReservationsTest#reproduceStaleReadWithoutUsingTiming" test
```

Open src/test/java/office/ReservationsTest.java. This first test is a **negative control**. It passes only when it exhibits the bad outcome. The barrier waits until both clients have read one. Both compute zero and independently record success.

| Moment | Buyer A | Buyer B | Stock | Receipts |
|---|---|---|---|---|
| Start | read 1 | read 1 | 1 | 0 |
| First write | set 0 and insert | waiting | 0 | 1 |
| Last write | done | set 0 and insert | 0 | 2 |

**Prove it is wrong.** Assert remaining stock plus committed quantity equals original supply. Add that assertion temporarily to the negative control and see it fail. Do not leave a deliberately broken route available to clients. The reproduction runs inside the test only.

A JDBC connection represents a database session. With auto-commit, each completed statement usually commits independently. A pool such as HikariCP lends connections. Close a borrowed connection to return it. Hold one connection for a complete unit of work. Avoid waiting for a remote courier while holding a connection or row lock. Compare active, idle and waiting requests during a burst.

**→ Challenge: Spot the Bug: The Oversold Shelf**

---

### Lab 10B.2 — Protect the decision

The service creates the receipt and performs this update in one transaction. Count affected rows before returning success.

```sql
UPDATE stock
SET available = available - ?
WHERE sku = 'BOX' AND available >= ?;
```

Bind the same positive quantity twice. Test 0, −1, 1 and 2 against stock one. Invalid quantities must fail validation before SQL. For a competing buyer the update can affect zero rows without throwing. In Bookings.java, throwing SoldOut makes the transaction roll back the tentative receipt. The unique request key separately prevents duplicate submissions.

```bash
mvn "-Dtest=ReservationsTest#failedDebitRollsBackReceipt" test
mvn "-Dtest=ReservationsTest#competingOrders" test
```

Expect a failed quantity-two reservation to leave stock one and zero receipts. For competing distinct orders expect statuses 201 and 409 in either order, stock zero and one receipt. Change the method locally to return normally when no row changed. Which assertion detects the extra receipt? Restore it.

**JDBC exercise.** In a separate database use setAutoCommit(false), execute both statements on the same connection and commit once. Roll back on failure before returning the connection. For an optional audit detail create a savepoint, then roll back just that detail if business rules allow it. A failed reservation must roll back the whole order. For batch imports, bind parameters, addBatch and executeBatch in bounded groups. Inspect partial failures and define the batch transaction boundary. Request generated keys explicitly when the database assigns IDs. Test key ordering with your driver before pairing keys with inputs.

**→ Challenge: Only If Enough Is Left**

---

### Lab 10B.3 — Observe isolation instead of guessing

Use two sessions in a disposable database that both sessions can access. A separate command-line process cannot see the workshop’s in-memory database. Seed one row, commit it, then start a transaction in A.

| Experiment | Session B | Session A | Name of observation |
|---|---|---|---|
| Write but do not commit | Change the quantity, then roll back | Can a reader see the temporary value? | Dirty read |
| Repeat one lookup | Commit an update between reads | Does the same row differ? | Non-repeatable read |
| Repeat a range | Commit a matching insert | Does the result contain an extra row? | Phantom |

Record whether the read blocks, sees a snapshot or fails. Test the actual engine and isolation level. PostgreSQL READ COMMITTED uses statement snapshots. Its REPEATABLE READ uses a transaction snapshot and also prevents phantom reads. SERIALIZABLE may reject an unsafe combination. Retry the complete transaction with a bounded policy when the failure is retryable.

**Deadlock drill.** Draw A locking SKU 1 then 2 while B locks 2 then 1. Enforce one global SKU order. Verify a rolled-back transaction can be retried using its original key. A larger connection pool does not remove the cycle.

**Plan drill.** For a report ordered by created_at and id, compare a deep OFFSET against a cursor containing both fields. Run EXPLAIN on a realistic synthetic dataset with and without a matching composite index. Record scanned rows, sort operations and write cost. Include tied timestamps. A single timestamp cursor can skip an order.

**→ Challenge: Dirty, Changed or Phantom?**

---

### Lab 10B.4 — Check what the ORM actually sends

Start with the Chapter 10 persistence example. Add a shipment with three lines. New objects are transient. Persist inside a transaction to make them managed. Change a managed field, flush and inspect the SQL. Detach it, change it again and check the database from another transaction. Merge returns a managed copy. A removed entity is scheduled for deletion. A flush sends changes, while commit decides durability.

**Find the hidden reads.** Fetch ten shipments, then print each lazy collection size within the transaction. Count SQL statements from a fresh persistence context. A parent query plus ten separate collection reads is N+1. Repeat with a DTO projection of ID and total, or a fetch join for a bounded detail view. Verify results as well as counts. Joining collections can multiply rows and distort paging. Page IDs first if necessary.

<details>
<summary>Three experiments with entity identity</summary>

Look up the same ID twice in one persistence context. The first-level cache manages entity identity there. A second-level cache is optional and may share state across contexts. Clear the first context before comparing. Avoid hashing a transient entity by an ID that will change on persist.

Model a shipment owning its lines. Cascade persist when their lifetimes belong together. Test orphan removal by detaching one owned line from the relationship. Never cascade removal to a shared customer without proving ownership.

Run two independent transactions against a versioned entity. With optimistic locking expect a version conflict on a stale update. With a pessimistic write lock the second attempt may wait or time out. Compare observed latency and rejected updates. Apply schema changes as migrations. Test an upgrade from populated tables and a clean install.

</details>

**Exit test.** Explain why a conditional update, a transaction and a unique key each solve a different failure. Produce a failing schedule, a fixed schedule and a readback from a fresh connection.

**→ Challenge: Chapter 10B Knowledge Check — One Box, Two Buyers**

---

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
| Bug hunt at the returns desk | reproduction, root cause and regression | 11.5B |
| A repeatable test bench | test doubles, integration and mutation | 11.5C |
| Refactor without moving the goalposts | SOLID and design trade-offs | 11.5D |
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

**→ Challenge: Build Your Own assertThrows**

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

### Lab 11.5B — Bug hunt at the returns desk

Two receipts have the same ID. Operations says the retries were consecutive. The report shows no duplicates. Start with the buggy implementation below. Add a breakpoint on the comparison and feed A, B, A.

**→ Challenge: Spot the Bug: A Receipt Printed Twice**

1. Run the unmodified method first. Save the input and expected one replay. Reduce it by removing each event in turn. Why does A, A pass?
2. Set a conditional breakpoint for `"A".equals(id)`. Watch previous, count and the current ID. Step over the comparison, step into your own helper, then step out. Evaluate a pure expression to check your hypothesis without mutating the program.
3. Look up the call stack to find who chose these inputs. Add an exception breakpoint for a deliberately unguarded null. Inspect the failing frame, then restore the guard.
4. Fix the missing history and rerun the failing test before running the entire suite. Reintroduce the bug and confirm the test fails. Report the first broken assumption and why the regression would catch it.

**Independent incident queue.** For each case below, state what would disprove your hypothesis before changing code. Use a temporary project and synthetic data.

| Symptom | Smallest experiment | Pass condition |
|---|---|---|
| Negative average | Three maximum ints, Chapter 1 | Widen before the first sum |
| Null unboxing | Missing weight followed by zero | Missing is distinguishable from measured zero |
| Missing key | Change a key field after insertion | Stable value key still retrieves the parcel |
| Equal codes counted twice | Build equal Strings separately | One depot, two scan events |
| Open handles | Fail during the first read in RecoveryLab | Both handles close and next file runs |
| Duplicate stream keys | Repeat an origin | Frequencies add rather than overwrite |
| Lost increment | Two barrier-controlled readers in Chapter 13C | Exactly two successful increments |
| Two blocked workers | Draw ownership from two thread dumps | No lock-order cycle in either request path |
| N+1 query | Compare query counts for one and twenty orders | List endpoint uses a bounded query count |
| Cache grows while idle | Advance a fake clock across two windows | Old keys expire and active cardinality stays capped |
| Half a reservation | Throw between stock update and receipt | A fresh connection sees neither change |
| Duplicate processing | Retry after commit but before acknowledgement | One stored receipt and one stock change |

**Another report to repair.** The dashboard skips a slow request when it rounds a percentile down. Reproduce it with four samples, then repeat with 20 and 21. Chapter 11B will use this measure in a performance investigation.

**→ Challenge: Spot the Bug: The Vanishing Tail**

**Deliver evidence.** Save a red test, a minimal diff, the green result and a short incident report. A passing batch counter alone cannot prove a database or network fix.

---

### Lab 11.5C — A repeatable test bench

A stub returns a prepared answer. A fake implements behavior in memory. A mock checks interactions. A spy wraps real behavior and can accidentally run it. Prefer the cheapest double that can disprove the bug. Verify that an email was sent once and capture its recipient with ArgumentCaptor. Avoid assertions about every internal call.

**Unit experiment.** Save as TestBenchLab.java and run `java -ea TestBenchLab.java`. Seeded inputs make the first failing case reproducible. Change < to <= in the implementation. Which example should fail?

```java local
// TestBenchLab.java
import java.util.Random;
class TestBenchLab {
    static int accept(int stock, int requested) {
        if (stock < 0 || requested < 0) throw new IllegalArgumentException();
        if (stock < requested) return stock;
        return stock - requested;
    }
    public static void main(String[] args) {
        assert accept(1, 1) == 0;
        assert accept(0, 1) == 0;
        try { accept(1, -1); throw new AssertionError(); }
        catch (IllegalArgumentException expected) { }
        Random random = new Random(42);
        for (int i = 0; i < 1000; i++) {
            int stock = random.nextInt(100), wanted = random.nextInt(120);
            int after = accept(stock, wanted);
            assert 0 <= after && after <= stock;
            assert stock - after == (wanted <= stock ? wanted : 0);
        }
        System.out.println("1000 stock checks passed");
    }
}
```

The first property alone accepts a method that never ships anything. The conservation property catches it. High line coverage can coexist with weak assertions. Mutation testing changes an operator and asks whether a test notices.

**Port it to JUnit.** Use a parameterized table for zero, one, exact stock and one too many. Test negative input with assertThrows. Use a fresh fixture in BeforeEach, group invalid requests with Nested and write CSV output into TempDir. Run tests in reverse order to detect shared state. For asynchronous work use a latch or a future with a timeout. Waiting a guessed number of milliseconds makes the test depend on machine load.

**→ Challenge: A Test Nobody Can Fool**

<details>
<summary>Integration contract for the local shop</summary>

Use an isolated database matching your real dialect, for example a disposable Testcontainers instance in a local Docker project. Apply the same migrations. Seed stock one. Start two independent transactions from separate connections behind a latch. Use a conditional update with sufficient-stock predicate and require one affected row. Commit one successful receipt. Read from a third connection and assert stock zero and exactly one reservation. Repeat with an exception before commit and assert full rollback. At stricter isolation a serialization failure may need a bounded retry of the whole transaction.

For an end-to-end test send the retry over HTTP with the original request ID. Assert the same receipt and one stock change. Record observed status, row counts and timing. A mock of the repository cannot expose isolation defects. These checks need the local service and database.

</details>

---

### Lab 11.5D — Refactor without moving the goalposts

The checkout method parses input, computes a fee, updates stock and sends email. Save examples for zero weight, a boundary weight and a rejected request. Improve one responsibility per commit and rerun those checks. Replace vague variables, extract a named policy for the threshold and reject invalid input with a guard clause.

| Principle | Current problem | Refactor to try | Cost to discuss |
|---|---|---|---|
| Single responsibility | A CSV column change forces a rewrite of checkout | Extract parseRow and test it with a quoted field | More boundaries to name |
| Open/closed | Every holiday adds a branch inside checkout | Inject a fee strategy and add a festival rule | Configuration has to select the strategy |
| Liskov substitution | ReadOnlyStore extends Store but throws on a promised save | Require a writable contract only where saving is essential | Call sites must declare their actual needs |
| Interface segregation | The label printer has to implement refund | Split printing and refund interfaces, then build a printer fake | More small types |
| Dependency inversion | Checkout constructs a network client | Accept a receipt sink through the constructor and supply a local fake | Someone must assemble dependencies |

**Refactoring kata.** Start with `int charge(int kg) { return kg < 5 ? 30 : 50; }`. Introduce a `FeeRule` interface with one method, inject it into a checkout object and preserve the original behavior with a lambda. Add a second rule without editing checkout. Run a shared contract for both rules. For a negative weight require the same failure. For zero require the documented fee. Explain which policy can vary.

**→ Challenge: Festival Price Without Touching Checkout**

<details>
<summary>Choose a pattern by the change you expect</summary>

A Factory Method lets a subtype choose construction. Abstract Factory supplies related products. Builder collects optional settings. Prototype copies a template with an explicit aliasing policy. A Singleton can hide shared mutable state. Prefer a scoped instance when tests need isolation.

Adapter converts a printer API. Decorator adds timing. Proxy controls access. Facade simplifies several operations. Composite groups nested shipments behind one operation. Strategy swaps pricing, Observer publishes status, Command represents retryable work, State restricts transitions, Template Method fixes a sequence and Chain of Responsibility delegates validation.

Sketch controller → service → repository interface. A DTO crosses the HTTP boundary. In MVC, the controller translates inputs and a view renders the response. In a modular monolith keep pricing and dispatch separate within one deployment. In hexagonal or clean architecture the business policy owns the port and outer adapters implement it. Record one architecture decision with context, alternatives and consequences. Remove a layer if it has no likely independent reason to change.

</details>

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

## Chapter 11B — Inside the JVM

> [!story] The price is right, but the desk gets slower
> Selvi can prove that every price is correct. By noon, the same lookup takes twice as long. Follow a call and a parcel through the runtime before blaming the pricing rule.

**What you will learn in this chapter:**

| Selvi’s office | Java idea | Lab |
|---|---|---|
| Follow the price instruction | class loading and bytecode | 11B.1 |
| Draw two frames and one object | stacks, heap and references | 11B.2 |
| The queue that never emptied | GC roots, retention and reclamation | 11B.3 |
| Investigate a slow delivery board | profiling, thread dumps and memory | 11B.3B |
| The first run is slower | JIT and reliable measurement | 11B.4 |

---

### Lab 11B.1 — Follow the price instruction

[java-sim:machine]

Compile Main from Lab 1.0. Use `javap -v Main` to locate the constant pool, method descriptor `(II)I` and the invocation of bill. `java -Xlog:class+load=info Main` on HotSpot prints many loads for one line of output. Find Main. Which classes provide the output stream?

**Break the launch safely.** Run `java -cp missing-folder Main` from an empty practice directory. The launcher cannot find Main. Explicit `Class.forName("office.Missing")` reports ClassNotFoundException. Compiling a dependency, removing it from the runtime path and then using it from already compiled code can give NoClassDefFoundError. Failed class initialization can also cause later attempts to report that error.

**→ Challenge: Be the JVM**

<details>
<summary>Why can two identical names be incompatible?</summary>

A runtime type includes its defining loader. An application loader usually delegates to its parent. The platform loader supplies many platform modules, the bootstrap loader defines fundamental classes such as Object. A custom loader can define another version of a plugin. A retained listener from an old plugin can keep its loader and classes alive. Loading obtains a definition, verification checks constraints, preparation establishes static storage and resolution translates symbolic references. An active use such as constructing an instance generally triggers initialization. Reading an inlined constant can skip it.

</details>

---

### Lab 11B.2 — Draw two frames and one object

[java-sim:memory]

Revisit the demo and replace `alias = null` with `alias = new int[]{2}`. Draw the two objects. Which number does parcel[0] still contain? What if you assign the new array before the write?

Each thread has a program counter and JVM stack. Each method call creates a stack frame with local slots, an operand stack and a reference to the declaring class’s runtime constant pool. Object references can also live in fields and arrays. The heap is shared. The logical method area contains per-class structures including runtime constant pools. HotSpot uses native Metaspace for much class metadata. It also reserves memory for compiled code and thread stacks. A process can grow while the live Java heap stays flat.

**Check your drawing.** In bill, int arguments occupy two local slots. A load copies a value onto the operand stack. iadd pops two values and pushes one. A return hands it to the caller. Recursive calls get separate frames, so unbounded recursion risks StackOverflowError.

**→ Challenge: Two Arrows, One Box**

<details>
<summary>What is specific to a JVM build?</summary>

Native methods can use JNI and native stacks. The JVM specification leaves physical layouts open. HotSpot can allocate small objects using a thread-local allocation buffer within the heap. Object headers, alignment, reference width and whether an allocation survives optimization depend on the runtime. IDs in the simulation represent identity.

</details>

---

### Lab 11B.3 — The queue that never emptied

[java-sim:gc]

Run `java -ea RetentionLab.java`. Predict the number of entries after 1,000 completed deliveries. Compare an unbounded history with a rolling window.

```java local
// RetentionLab.java
import java.util.*;
class RetentionLab {
    static final Deque<Integer> history = new ArrayDeque<>();
    public static void main(String[] args) {
        for (int id = 0; id < 1000; id++) history.addLast(id);
        System.out.println(history.size());
        history.clear();
        for (int id = 0; id < 1000; id++) {
            if (history.size() == 32) history.removeFirst();
            history.addLast(id);
        }
        assert history.size() == 32 && history.getFirst() == 968;
        System.out.println(history.size());
    }
}
```

Change the cap to 1 and test the oldest entry. Removing an entry only removes one strong path. A collector traces from roots such as live stack references and loaded classes. Unreachable cycles are reclaimable. Marking identifies live objects. Copying moves survivors. Compaction closes holes. Generational collectors exploit short-lived allocations by collecting young objects more frequently. Concurrent phases can overlap application work, but some phases still pause threads.

**Incident drill.** Increasing allocation with a stable post-collection live set suggests churn. A rising live set under the same load suggests retention. Inspect a growing queue, static cache, forgotten listener, scheduled task or ThreadLocal on a pooled thread. Bound the queue, unregister on shutdown, cancel obsolete tasks and remove request state in finally. Explicitly close files and sockets. Waiting for GC is unreliable resource management.

**→ Challenge: What Can the Collector Take?**

<details>
<summary>Choose an experiment, then compare the evidence</summary>

Soft references may be cleared under memory pressure. Weak references allow collection once only weak paths remain. Phantom references with a ReferenceQueue support post-mortem notifications without retrieving the object. System.gc() is a request with no immediate collection guarantee.

For HotSpot compare Serial for small workloads, Parallel for throughput, G1 for region-based collection and pause targets, and ZGC or Shenandoah for low-pause concurrent work where supported. Record JDK distribution and collector. Compare the same workload with GC logs, throughput and tail latency. A target pause time is a goal.

</details>

---

### Lab 11B.3B — Investigate a slow delivery board

A synthetic load test completes 100 requests each second. Most take 20 ms, but three in every hundred take 2 seconds. Predict p50, p95 and p99 under nearest rank. Throughput measures completions per interval. Latency measures the delay for an individual request. Here p50 and p95 are 20 ms but p99 is 2 seconds. The average alone hides the tail.

**Collect evidence on your own local sample.** Save as ProfileLab.java, compile on JDK 21 and run with the commands below. Each batch builds text twice. Check the output lengths before comparing cost. Use a fresh output folder for each run.

```java local
// ProfileLab.java
class ProfileLab {
    static String slow(int n) {
        String result = "";
        for (int i = 0; i < n; i++) result += i;
        return result;
    }
    static String fast(int n) {
        var result = new StringBuilder();
        for (int i = 0; i < n; i++) result.append(i);
        return result.toString();
    }
    public static void main(String[] args) throws Exception {
        int batches = args.length == 0 ? 2 : Integer.parseInt(args[0]);
        System.out.println(ProcessHandle.current().pid());
        long total = 0;
        for (int i = 0; i < batches; i++) {
            String sample = slow(700);
            if (!sample.equals(fast(700))) throw new AssertionError();
            total += sample.length();
            if (args.length > 0) Thread.sleep(50);
        }
        System.out.println(total);
    }
}
```

```bash
javac ProfileLab.java
java -Xlog:gc*:file=gc.log -XX:StartFlightRecording=filename=desk.jfr,settings=profile ProfileLab 800
jfr summary desk.jfr
```

While it runs, use a second terminal. Replace PID with the printed number. `jcmd PID Thread.print` captures stacks. Take several samples. `jstack PID` is another thread view. `jstat -gcutil PID 1000 5` samples five times on supported JVMs. Use `jcmd PID help` to check availability. Open the recording in JDK Mission Control and inspect allocation samples and hot methods. A short run may have too few samples. The deliberate sleeps pace the workload, so elapsed time alone is a poor comparison.

| Observation | Next measurement | Competing explanation |
|---|---|---|
| CPU stays high | Sample active stacks and check repeated string copying or boxing | A retry loop can consume CPU without useful work |
| Frequent GC | Compare allocation rate, live set and GC pause durations | A growing retained set differs from rapid temporary allocation |
| Workers wait | Compare monitor owners and thread states across dumps | The database pool may be exhausted |
| One slow endpoint | Count SQL calls and inspect query plans locally | Queueing before acquiring a connection can dominate |
| Slow startup | Separate class loading and initialization from steady-state calls | Warm-up can distort the first request |

**Repair and measure again.** Run a second version using only fast, with the same batch count, JVM, input and warm-up. Compare checksum, allocation samples and GC activity. Report an inconclusive result when the sample is too small. For retained objects inspect a synthetic heap dump in Eclipse MAT using dominators and paths to GC roots. VisualVM can monitor a local process. Dumps and recordings may contain sensitive application data. Keep them private and out of source control.

**Exit task.** Submit the symptom, two measurements, a hypothesis, the smallest change, a regression test, and before/after evidence with units. Separate CPU savings from latency under load.

**→ Challenge: Leak or Just Busy?**

---

### Lab 11B.4 — The first run is slower

Run `java -Xlog:gc -XX:+PrintCompilation RetentionLab` after compiling it. Do you actually see the method of interest compiled? It may finish too soon. Repeat the workload and consume a checksum to keep the result observable. Record startup separately from steady-state measurements.

HotSpot may begin in the interpreter, collect profiles and tier up hot methods. Inlining exposes work across call boundaries. Escape analysis can enable scalar replacement of a short-lived object and elimination of unnecessary locking. Changing receiver types can invalidate an assumption and trigger deoptimization. Unused arithmetic can vanish through dead-code elimination.

**Independent experiment.** Compare primitive and boxed totals with JMH. Use the same values in both cases, prepare them outside the timed method, return the total, warm up, run multiple forks and report allocation alongside time. Change the input size and repeat. Reject a speedup if the checksums differ. Explain whether setup time belongs in a cold-start service measurement.

**Review.** Produce a bytecode listing, one stack diagram and the root path from a retained parcel. State which claims come from Java semantics and which depend on the JDK build.

**→ Challenge: Chapter 11B Knowledge Check — Inside the JVM**

---

## Chapter 12 — Web APIs with Spring Boot

> [!story] The phone on the counter
> Until now, everybody had to come to the office. Then Selvi puts a phone on the counter. "Book a parcel to Salem, 2 kg." "Done, your number is 7." If the city is missing, the voice says what is wrong, and politely.
> A **web API** is this phone for programs. An app, a website or another office calls, says what it wants, and always gets a clear answer.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Question and answer | HTTP, methods and status codes | 12.1 |
| Put the phone on the counter | your first Spring Boot app | 12.2 |
| Book, look up, list | controllers and JSON | 12.3 |
| Who does the work behind the phone? | services, dependency injection | 12.4 |
| "Sorry, the city is missing" | validation and error answers | 12.5 |
| Call yourself to check | testing with MockMvc | 12.6 |

---

### Lab 12.1 — Question and Answer: HTTP

[java-sim:request]

Every request has a **method** (what to do) and a **path** (with what):

```text
POST /parcels                    HTTP/1.1 201 Created
Content-Type: application/json   Content-Type: application/json

{"city":"Salem","kg":2}          {"id":7,"city":"Salem","kg":2}
```

| Method | Means | Example | Twice the same? |
|---|---|---|---|
| `GET` | read, never change | `GET /parcels/7` | no harm |
| `POST` | make something new | `POST /parcels` | makes two |
| `PUT` | replace it | `PUT /parcels/7` | same result |
| `DELETE` | remove it | `DELETE /parcels/7` | same result |

**The answer starts with a number**, and the first digit already tells you whose turn it is:

| Code | Means |
|---|---|
| 200 / 201 / 204 | fine / created / fine, nothing to show |
| 400 | your request makes no sense |
| 401 / 403 | who are you? / I know you, but no |
| 404 | there is no such thing |
| 409 | your request is fine, but it does not fit right now |
| 500 | **our** program is broken |

**The decision is plain Java.** No web server is needed to think it through:

```java
static int book(int quantity, int stock) {
    if (quantity <= 0) return 400;
    if (quantity > stock) return 409;
    return 201;
}

System.out.println(book(0, 5));
System.out.println(book(9, 5));
System.out.println(book(5, 5));
```

> [!ivlothaan]
> 2xx: it worked. 4xx: **you** have to change something. 5xx: **we** have to.

> [!mistake]
> Answering 200 with `{"error": "not found"}` inside. Every program that calls you looks at the number first and thinks all is well.

**→ Challenge: Status Mapper**

**→ Challenge: Spot the Bug: New Order**

---

### Lab 12.2 — Put the Phone on the Counter

Spring Boot is a toolbox for servers. You need JDK 21 and Maven on your PC. Make a folder `office-api` with this `pom.xml`:

```xml
<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <parent>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-parent</artifactId>
    <version>4.2.1</version>
  </parent>
  <groupId>office</groupId>
  <artifactId>office-api</artifactId>
  <version>1.0</version>
  <properties>
    <java.version>21</java.version>
  </properties>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-validation</artifactId>
    </dependency>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-webmvc-test</artifactId>
      <scope>test</scope>
    </dependency>
  </dependencies>
  <build>
    <plugins>
      <plugin>
        <groupId>org.springframework.boot</groupId>
        <artifactId>spring-boot-maven-plugin</artifactId>
      </plugin>
    </plugins>
  </build>
</project>
```

Two files are enough for a server:

```java local
// src/main/java/office/OfficeApp.java
package office;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class OfficeApp {
    public static void main(String[] args) {
        SpringApplication.run(OfficeApp.class, args);
    }
}
```

```java local
// src/main/java/office/HealthController.java
package office;

import java.util.Map;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
class HealthController {
    @GetMapping("/health")
    Map<String, String> health() {
        return Map.of("status", "ok");
    }
}
```

Start it with `mvn spring-boot:run` and open `http://localhost:8080/health`:

```text
{"status":"ok"}
```

You returned a map, and Spring turned it into JSON. The web server, Tomcat, is already inside.

> [!mistake]
> - **404 for everything?** Your class lies outside the package of `OfficeApp`. Spring searches only there and below.
> - **"Port 8080 was already in use"?** The old one is still running. Stop it with Ctrl+C.

**→ Challenge: Who Answers the Phone?**

---

### Lab 12.3 — Book, Look Up, List

Values reach your method in three ways:

| In the request | Annotation | Example |
|---|---|---|
| part of the path | `@PathVariable` | `/parcels/7` |
| behind the `?` | `@RequestParam` | `/parcels?city=Salem` |
| the JSON body | `@RequestBody` | `{"city":"Salem","kg":2}` |

First the data, as two records. What comes **in** has no id yet:

```java local
// src/main/java/office/Parcel.java
package office;

public record Parcel(long id, String city, int kg) { }
```

```java local
// src/main/java/office/NewParcel.java
package office;

import jakarta.validation.constraints.*;

public record NewParcel(
    @NotBlank(message = "city is missing") String city,
    @Min(value = 1, message = "kg must be at least 1") @Max(value = 50, message = "kg must be at most 50") int kg) { }
```

Then the controller:

```java local
// src/main/java/office/ParcelController.java
package office;

import jakarta.validation.Valid;
import java.net.URI;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/parcels")
class ParcelController {
    private final ParcelService service;

    ParcelController(ParcelService service) {
        this.service = service;
    }

    @PostMapping
    ResponseEntity<Parcel> book(@Valid @RequestBody NewParcel body) {
        Parcel p = service.book(body);
        return ResponseEntity.created(URI.create("/parcels/" + p.id())).body(p);
    }

    @GetMapping("/{id}")
    Parcel one(@PathVariable long id) {
        return service.find(id);
    }

    @GetMapping
    List<Parcel> all(@RequestParam(defaultValue = "") String city) {
        return service.all(city);
    }

    @DeleteMapping("/{id}")
    ResponseEntity<Void> cancel(@PathVariable long id) {
        service.cancel(id);
        return ResponseEntity.noContent().build();
    }
}
```

The controller only listens and answers. It decides nothing about parcels, and that is on purpose.

> [!tip] Lists need pages
> Never send a whole table. Ask for `?page=3&size=10` and skip `(page - 1) * size` rows. Give `size` an upper limit, or someone will ask for a million.

**→ Challenge: Page Request**

---

### Lab 12.4 — Who Does the Work Behind the Phone?

```java local
// src/main/java/office/ParcelService.java
package office;

import java.util.*;
import java.util.concurrent.ConcurrentSkipListMap;
import java.util.concurrent.atomic.AtomicLong;
import org.springframework.stereotype.Service;

@Service
class ParcelService {
    private final Map<Long, Parcel> parcels = new ConcurrentSkipListMap<>();
    private final AtomicLong lastId = new AtomicLong();

    Parcel book(NewParcel n) {
        Parcel p = new Parcel(lastId.incrementAndGet(), n.city().strip(), n.kg());
        parcels.put(p.id(), p);
        return p;
    }

    Parcel find(long id) {
        Parcel p = parcels.get(id);
        if (p == null) throw new NoSuchElementException("no parcel " + id);
        return p;
    }

    List<Parcel> all(String city) {
        return parcels.values().stream().filter(p -> city.isBlank() || p.city().equalsIgnoreCase(city)).toList();
    }

    void cancel(long id) {
        if (parcels.remove(id) == null) throw new NoSuchElementException("no parcel " + id);
    }
}
```

Nobody wrote `new ParcelService()`. Spring sees `@Service`, builds **one** object, and hands it to the constructor of the controller. This is **dependency injection**, the same idea as the toy messenger in Lab 11.5.

**What Spring does, in plain Java:**

```java
interface Store {
    String load();
}

class Service {
    private final Store store;

    Service(Store store) {
        this.store = store;
    }

    String answer() {
        return "I have " + store.load();
    }
}

Service real = new Service(() -> "data from the database");
Service test = new Service(() -> "fake data");
System.out.println(real.answer());
System.out.println(test.answer());
```

| Layer | Annotation | Job |
|---|---|---|
| controller | `@RestController` | speaks HTTP |
| service | `@Service` | knows the rules |
| repository | `@Repository` or a Spring Data interface | speaks to the database |

> [!mistake]
> Keeping something about **one** visitor in a field of a service. There is one object for everybody, and many requests run in it at the same time. That is why the map above is a concurrent one.

**→ Challenge: Give the Desk Its Store**

---

### Lab 12.5 — "Sorry, the City Is Missing"

`@Valid` checks the rules from `NewParcel` before your method runs. One class turns all problems into the same kind of answer:

```java local
// src/main/java/office/ApiErrors.java
package office;

import java.util.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
class ApiErrors {
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ProblemDetail invalid(MethodArgumentNotValidException e) {
        ProblemDetail p = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Please check the fields");
        Map<String, String> fields = new TreeMap<>();
        e.getBindingResult().getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        p.setProperty("fields", fields);
        return p;
    }

    @ExceptionHandler(NoSuchElementException.class)
    ProblemDetail missing(NoSuchElementException e) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage());
    }

    @ExceptionHandler(ResponseStatusException.class)
    ProblemDetail other(ResponseStatusException e) {
        return e.getBody();
    }
}
```

Try it, with the server running:

```bash
curl -i -X POST localhost:8080/parcels -H "Content-Type: application/json" -d '{"city":"","kg":99}'
```

The answer is 400, with a list of **every** wrong field:

```text
{"detail":"Please check the fields","status":400,"title":"Bad Request",
 "fields":{"city":"city is missing","kg":"kg must be at most 50"}}
```

On Windows, use the REST client in your editor or Postman, because quotes work differently in the Windows command line.

| Annotation | Checks |
|---|---|
| `@NotNull` | something is there |
| `@NotBlank` | text with at least one real letter |
| `@Size(max = 50)` | length of a text or list |
| `@Min`, `@Max`, `@Positive` | numbers |
| `@Email`, `@Pattern` | the shape of a text |

> [!mistake]
> Forgetting `@Valid`. The rules on the record are then only decoration, and everything gets in.

**When the caller tries again.** The network breaks after your server has booked the parcel. The caller never saw the answer and sends the same request once more. A **key** chosen by the caller saves you from booking twice:

```java
Map<String, String> done = new HashMap<>();
int next = 1;
for (String key : List.of("k-1", "k-1", "k-2")) {
    if (!done.containsKey(key)) done.put(key, "parcel " + next++);
    System.out.println(key + " -> " + done.get(key));
}
```

**→ Challenge: Deduplicated Checkout**

---

### Lab 12.6 — Call Yourself to Check

`MockMvc` sends requests to your controllers without opening a real port:

```java local
// src/test/java/office/ParcelApiTest.java
package office;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class ParcelApiTest {
    @Autowired
    MockMvc api;

    @Test
    void booksAParcel() throws Exception {
        api.perform(post("/parcels").contentType(MediaType.APPLICATION_JSON).content("{\"city\":\"Salem\",\"kg\":2}"))
            .andExpect(status().isCreated())
            .andExpect(header().exists("Location"))
            .andExpect(jsonPath("$.city").value("Salem"));
    }

    @Test
    void namesTheWrongField() throws Exception {
        api.perform(post("/parcels").contentType(MediaType.APPLICATION_JSON).content("{\"city\":\" \",\"kg\":2}"))
            .andExpect(status().isBadRequest())
            .andExpect(jsonPath("$.fields.city").value("city is missing"));
    }

    @Test
    void saysWhenNothingIsThere() throws Exception {
        api.perform(get("/parcels/999")).andExpect(status().isNotFound());
    }
}
```

Run it with `mvn test`. For each address, test at least three things: it works, the input is wrong, the thing does not exist.

> [!try]
> Add `PUT /parcels/{id}` that changes the weight. Write its three tests first.

---

#### Go deeper: Spring Boot

#### Spring Boot 3 or 4?

This chapter uses version 4. Many companies still run version 3, and nearly everything here is the same. Two names differ: version 3 calls the starters `spring-boot-starter-web` and `spring-boot-starter-test`, and `AutoConfigureMockMvc` lies in another package. Your editor finds the right import.

#### Settings

Settings live in `src/main/resources/application.properties`:

```text
server.port=9090
office.max-kg=50
```

Read one with `@Value("${office.max-kg}") int maxKg` in a constructor. On the server, the environment variable `OFFICE_MAXKG` replaces it, so no code changes. Passwords belong there and never into the repository.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| What is a bean? | An object that Spring builds and looks after |
| How many objects of a `@Service` are there? | One for the whole application, unless you ask for something else |
| Why constructor injection? | The fields can be `final`, nothing can be forgotten, and tests need no Spring |
| `@Controller` or `@RestController`? | `@RestController` returns data, `@Controller` usually returns the name of a page |
| `PUT` or `PATCH`? | `PUT` replaces the whole thing, `PATCH` changes a part |

---

**→ Challenge: Chapter 12 Knowledge Check — Web APIs with Spring Boot**

## Chapter 12B — From HTTP to a Committed Order

> [!story] The client never received the reply
> The order succeeded just before the connection dropped. Trace the request through Spring, reproduce the retry and prove that repeating it cannot charge stock twice.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Build the dependency graph | context, scopes and startup | 12B.1 |
| Trace a request across the boundary | MVC dispatch, validation and responses | 12B.2 |
| What the transaction proxy sees | AOP, rollback and propagation | 12B.3 |
| Make failures part of the contract | API compatibility and overload behavior | 12B.4 |

---

### Lab 12B.1 — Build the dependency graph

Use the [reservation workshop ZIP](./java/reservation.zip) from Chapter 10B. Extract a fresh copy. Open Desk.java, Reservations.java and Bookings.java beside schema.sql. Draw the dependencies before starting anything.

```text
Desk → application context
Reservations → Bookings → JdbcTemplate → data source → H2
```

```bash
mvn test
mvn spring-boot:run
```

The tests start a temporary HTTP server on a random port. The interactive application listens only on 127.0.0.1 port 8081. Restarting clears the sample orders. Keep that terminal open for the next lab.

**Predict a startup fault.** In a separate copy remove @Service from Bookings. The constructor of Reservations still requests that type. Find the first unsatisfied dependency in the cause chain. Restore the annotation. Now move Bookings outside the scanned package and repeat. A valid import resolves a Java name, while the application context still needs a bean definition.

**→ Challenge: Start the Beans in Order**

<details>
<summary>Where did the database objects come from?</summary>

SpringApplication builds an ApplicationContext. Component scanning finds the controller and service beneath the application package. Constructor injection supplies their dependencies. Configuration classes can provide explicit @Bean factory methods. Auto-configuration examines the classpath, properties and existing definitions. Inspect the conditions report with the debug option. A matching user bean can make a default configuration back off.

The container instantiates, injects and initializes beans and can wrap them in proxies. It closes managed resources on context shutdown. Default singleton scope shares an instance within that context. Prototype creates instances when requested, while request scope follows a web request. Keep the current buyer out of singleton fields. A constructor cycle usually signals a missing boundary. Extract the shared rule.

</details>

---

### Lab 12B.2 — Trace a request across the boundary

Save the following as DeskClientLab.java outside the service project and run `java -ea DeskClientLab.java` in a second terminal against a freshly started workshop. Predict all five codes first.

```java local
// DeskClientLab.java
import java.net.URI;
import java.net.http.*;
import java.time.Duration;
class DeskClientLab {
    public static void main(String[] args) throws Exception {
        try (var client = HttpClient.newHttpClient()) {
            String[] keys = {"A", "A", "A", "B", "B"};
            int[] units = {1, 1, 2, 1, 0};
            int[] expected = {201, 200, 409, 409, 400};
            for (int i = 0; i < keys.length; i++) {
                var request = HttpRequest.newBuilder(URI.create("http://127.0.0.1:8081/reservations"))
                    .timeout(Duration.ofSeconds(5))
                    .header("Content-Type", "application/json")
                    .header("Order-Key", keys[i])
                    .POST(HttpRequest.BodyPublishers.ofString("{\"quantity\":" + units[i] + "}")).build();
                var reply = client.send(request, HttpResponse.BodyHandlers.ofString());
                System.out.println(reply.statusCode() + " " + reply.body());
                assert reply.statusCode() == expected[i];
            }
        }
    }
}
```

The first order creates a receipt. The second returns its existing result. The third reuses the key with a different quantity. The fourth has a new key but no remaining stock. Both give 409 with different reasons. Zero fails input validation. Run the client a second time without restarting. Why does its first assertion fail?

**Debug in order.** The servlet filter chain surrounds dispatch. DispatcherServlet locates a handler through its mappings. Argument resolvers bind the header and a message converter reads JSON into Request. The controller checks the quantity before entering the service. Send malformed JSON and verify that the method breakpoint is never reached. Compare missing header, unsupported media type and a well-formed invalid quantity.

**Practice.** Add a handler interceptor that records the matched route. Compare it with a filter that records all incoming requests. Use a controller advice to translate domain errors consistently. Test status, response schema and the Accept header. Avoid exposing internal stack traces.

**→ Challenge: Spot the Bug: Replay the Original Receipt**

---

### Lab 12B.3 — What the transaction proxy sees

Put a breakpoint inside reserve. Step out of the method and watch when the database work completes relative to the controller returning its response. A call from Reservations enters a managed proxy. Transaction advice opens or joins a transaction and invokes Bookings. An unchecked SoldOut escapes the method, causing rollback by default.

**Mutation test.** On a disposable copy remove @Transactional. Run `mvn "-Dtest=ReservationsTest#failedDebitRollsBackReceipt" test`. The tentative insert can now survive a failed stock update. Restore the annotation and rerun. Then catch SoldOut inside reserve and return normally. Explain why that can also commit a receipt.

A duplicate-key exception leaves the transactional method before the controller loads the original result. Calling another annotated method on this within the same bean normally bypasses proxy advice. Extract the operation into a different injected bean when you need a separate intercepted call. Test outside a test-managed transaction so an accidental outer transaction cannot hide a missing boundary.

| Requirement | First design to test | Failure to look for |
|---|---|---|
| One receipt and its stock effect | REQUIRED joins an existing transaction or starts one | Swallowed exception or rollback-only marker |
| An audit event that must survive independently | REQUIRES_NEW in a separate bean | Additional connections needed while outer ones remain held |
| Roll back one optional detail | NESTED with supported savepoints | Transaction manager or database lacks support |

A checked exception does not ordinarily trigger rollback by default. Choose an explicit rollback rule when required and test the resulting row counts. Never infer transaction success from an HTTP status alone.

**→ Challenge: Build Your Own @Transactional**

---

### Lab 12B.4 — Make failures part of the contract

Run the two tests separately. The first submits the same key simultaneously. The second submits distinct keys. Neither assumes which thread wins.

```bash
mvn "-Dtest=ReservationsTest#simultaneousRetries" test
mvn "-Dtest=ReservationsTest#competingOrders" test
```

Expect 200 and 201 for identical retries. Expect 201 and 409 for competing buyers. Inspect both stock and receipts from outside the request transaction. The demo key is global in this single-user workshop. A real multi-user service must authenticate callers, scope keys and receipts to the authorized account and compare all fields that define an operation.

**Contract test.** Write an OpenAPI description for the POST body, Order-Key, the response and each error reason. Add a filterable GET collection, a stable sort with a tie-breaker and a bounded page size. Compare an additive response field against renaming quantity. Replay a previous client to decide which change needs a version transition. Keep GET safe, make retries explicit for POST and define replacement semantics before adding PUT.

**Incident drill.** Suppose the courier takes five seconds and your request budget is two. Give the dependency a shorter deadline. Retry only a transient failure with safe replay semantics and enough budget for bounded exponential backoff and jitter. Cap concurrent calls with a bulkhead. Open a circuit after sustained failure, then admit limited probes. Return pending instead of claiming a delivery that has not been confirmed.

Trace a correlation ID across the controller, service and courier. Compare readiness with process liveness. Stop accepting work before shutdown, drain bounded queues within a deadline and leave durable unfinished work recoverable. Demonstrate how you would see each decision in a trace.

**Checkpoint.** Submit five HTTP results, a database assertion that fails before repair and passes afterward, and a diagram marking the commit point. Continue with the larger failure scenario in Chapter 23.

**→ Challenge: Chapter 12B Knowledge Check — From HTTP to a Committed Order**

---

## Chapter 13 — Concurrency

> [!story] More than one clerk
> One clerk serves one customer after the other. If somebody has to look for an address for ten minutes, everybody waits. So Selvi hires a second clerk, and the queue shrinks. But one evening both take the last roll of tape at the same moment, and the book says there is one roll left. Or minus one?
> More hands are faster, and they need rules for everything they share. Exactly these two things are **concurrency**.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| How much does a second clerk help? | tasks, workers and waiting | 13.1 |
| Hire a team | `ExecutorService`, `Future` | 13.2 |
| Two hands on one roll | race conditions, atomics, locks | 13.3 |
| "When you are done, then..." | `CompletableFuture` | 13.4 |
| A clerk for every customer | virtual threads, `Semaphore` | 13.5 |

> [!tip] Why some code runs only on your PC
> The Java in your browser has a single worker. The blocks with **Run** show the ideas step by step. The blocks with "Run on your PC" use real threads: save one as `Main.java` and start it with `java Main.java`.

---

### Lab 13.1 — How Much Does a Second Clerk Help?

Three jobs take 6, 2 and 3 minutes. Each one goes to the clerk who is free first:

```java
int[] jobs = {6, 2, 3};
int a = 0;
int b = 0;
for (int job : jobs) {
    if (a <= b) {
        a += job;
        System.out.println("A takes " + job + ", free at " + a);
    } else {
        b += job;
        System.out.println("B takes " + job + ", free at " + b);
    }
}
System.out.println("done at " + Math.max(a, b) + " instead of " + Arrays.stream(jobs).sum());
```

A third clerk would change nothing: the job with 6 minutes cannot be split.

| Kind of work | The program mostly | What helps |
|---|---|---|
| waiting (network, disk, database) | sits there | many threads |
| calculating (images, encryption) | keeps the processor busy | as many threads as processor cores |

> [!ivlothaan]
> Tasks that do not need each other can run together. The total time is then that of the **longest chain**, not the sum.

**→ Challenge: Parallel Clock**

**→ Challenge: Worker Pool**

---

### Lab 13.2 — Hire a Team

A **thread** is a worker. You rarely build one yourself. You hire a team and hand in the jobs:

```java local
import java.util.*;
import java.util.concurrent.*;

public class Main {
    static String weigh(int parcel) throws InterruptedException {
        Thread.sleep(500);
        return "parcel " + parcel + " weighed";
    }

    public static void main(String[] args) throws Exception {
        long start = System.nanoTime();
        try (ExecutorService team = Executors.newFixedThreadPool(3)) {
            List<Future<String>> slips = new ArrayList<>();
            for (int i = 1; i <= 3; i++) {
                int parcel = i;
                slips.add(team.submit(() -> weigh(parcel)));
            }
            for (Future<String> slip : slips) {
                System.out.println(slip.get());
            }
        }
        long ms = (System.nanoTime() - start) / 1_000_000;
        System.out.println(ms < 1400 ? "faster than one after the other" : "slow");
    }
}
```

`submit` gives you a `Future`, a slip for a result that comes later. `get()` waits for it. The answers are printed in **your** order, even if parcel 3 is ready first.

| Call | Does |
|---|---|
| `submit(job)` | hand in a job and get a `Future` |
| `future.get()` | wait. An error of the job arrives as `ExecutionException` |
| `future.get(2, TimeUnit.SECONDS)` | wait, but not longer |
| `close()` | take no more jobs, wait for the rest. `try ( ... )` calls it |

> [!mistake]
> - `submit(...).get()` in one line inside a loop. You wait after each job, so nothing runs together. Hand in **all** jobs first.
> - Never closing the team. The program does not end.

**→ Challenge: Completion Order**

**→ Challenge: Spot the Bug: Deadline Misses**

---

### Lab 13.3 — Two Hands on One Roll

`count++` looks like one step. It is three: read, add, write. Watch what happens when two workers mix their steps:

```java
int count = 0;

int anbuSees = count;
int rajSees = count;
count = anbuSees + 1;
count = rajSees + 1;

System.out.println("two people counted, the book says " + count);
```

This is a **race condition**. With real threads it happens only sometimes, and that makes it so nasty:

```java local
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    static int plain = 0;
    static final AtomicInteger safe = new AtomicInteger();

    public static void main(String[] args) {
        try (ExecutorService team = Executors.newFixedThreadPool(8)) {
            for (int i = 0; i < 100_000; i++) {
                team.submit(() -> {
                    plain++;
                    safe.incrementAndGet();
                });
            }
        }
        System.out.println("plain " + plain + " (often too small)");
        System.out.println("safe  " + safe.get());
    }
}
```

**Four cures, the simplest first:**

| Cure | When |
|---|---|
| share nothing, every job returns its own result | whenever you can |
| share immutable snapshots. Records and `List.of` can hold mutable values | very often |
| `AtomicInteger`, `ConcurrentHashMap` | one counter, one map |
| `synchronized` or a lock | several values must change together |

```java local
public class Main {
    static class Drawer {
        private int cash = 100;

        synchronized boolean payOut(int amount) {
            if (amount > cash) return false;
            cash -= amount;
            return true;
        }

        synchronized int cash() {
            return cash;
        }
    }

    public static void main(String[] args) throws InterruptedException {
        Drawer d = new Drawer();
        Thread a = new Thread(() -> d.payOut(70));
        Thread b = new Thread(() -> d.payOut(70));
        a.start();
        b.start();
        a.join();
        b.join();
        System.out.println(d.cash());
    }
}
```

`synchronized` is a key. Only one thread at a time has it, so asking and paying belong together. The result is always 30.

> [!mistake] Deadlock
> Anbu holds the tape and waits for the scissors. Raj holds the scissors and waits for the tape. Nobody moves again. Always take locks in the **same order**, and hold them only briefly.

> [!mistake]
> `if (!map.containsKey(k)) map.put(k, v)` on a shared map. Between the two calls someone else can be faster, even with `ConcurrentHashMap`. Use one call: `putIfAbsent`, `merge` or `computeIfAbsent`.

**→ Challenge: Replay the Lost Update**

---

### Lab 13.4 — "When You Are Done, Then..."

A `CompletableFuture` is a slip with instructions for later:

```java local
import java.util.*;
import java.util.concurrent.*;

public class Main {
    static CompletableFuture<Integer> ask(String shop, int price) {
        return CompletableFuture.supplyAsync(() -> {
            if (price < 0) throw new IllegalStateException(shop + " is closed");
            return price;
        });
    }

    public static void main(String[] args) {
        System.out.println(ask("Salem", 40).thenApply(p -> p * 2).join());

        System.out.println(ask("Salem", 40).thenCombine(ask("Ooty", 25), Integer::sum).join());

        System.out.println(ask("Erode", -1).exceptionally(e -> 0).join());

        List<CompletableFuture<Integer>> all = List.of(ask("A", 5), ask("B", 3), ask("C", 9));
        CompletableFuture.allOf(all.toArray(new CompletableFuture[0])).join();
        System.out.println(all.stream().mapToInt(CompletableFuture::join).min().getAsInt());
    }
}
```

It prints `80`, `65`, `0` and `3`.

| Call | Means |
|---|---|
| `supplyAsync(job)` | start it now, somewhere else |
| `thenApply(f)` | then change the result |
| `thenCompose(f)` | then start another future |
| `thenCombine(other, f)` | wait for both and join them |
| `allOf(...)` | wait for all |
| `exceptionally(f)` | if it fails, take this |
| `orTimeout(2, SECONDS)` | give up after two seconds |

> [!mistake]
> Starting a future and never looking at it again. If it fails, the error disappears without a sound.

**→ Challenge: Build a Tiny Future**

---

### Lab 13.5 — A Clerk for Every Customer: Virtual Threads

A normal thread costs about a megabyte of memory, so a few thousand are the limit. Since Java 21 there are **virtual threads**. They cost almost nothing while they wait:

```java local
import java.util.concurrent.*;
import java.util.concurrent.atomic.AtomicInteger;

public class Main {
    public static void main(String[] args) {
        AtomicInteger done = new AtomicInteger();
        Semaphore doors = new Semaphore(500);
        try (ExecutorService team = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                team.submit(() -> {
                    doors.acquire();
                    try {
                        Thread.sleep(20);
                        return done.incrementAndGet();
                    } finally {
                        doors.release();
                    }
                });
            }
        }
        System.out.println(done.get() + " customers served");
    }
}
```

The `Semaphore` is a door with 500 places. Your threads are cheap, but the database behind them still wants only a few visitors at a time.

| | Platform thread | Virtual thread |
|---|---|---|
| Good for | calculating | waiting |
| How many | about as many as cores | hundreds of thousands |
| Pool them? | yes | no, a new one for each task |

In Spring Boot one line switches them on: `spring.threads.virtual.enabled=true`.

> [!mistake]
> Expecting virtual threads to **calculate** faster. The processor does not get more cores.

> [!try]
> Set the semaphore to 50. How much longer does it take, and why?

---

#### Go deeper: Concurrency

#### One thread may not see what another one wrote

Write `payload = 42` before `ready = true`, where ready is volatile. A reader observing this write to ready also sees the preceding payload write through happens-before. This gives visibility and ordering. `count++` still reads, adds and writes separately. Use an atomic increment or a shared lock.

#### How to stop a thread

You cannot kill a thread, you can only ask. `thread.interrupt()` wakes it from `sleep` with an `InterruptedException`. Do not swallow it: clean up and end, or call `Thread.currentThread().interrupt()` to pass the request on.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| `start()` or `run()`? | `start()` creates a new thread. `run()` is a normal call in the old one |
| `Runnable` or `Callable`? | `Callable` returns a value and may throw checked exceptions |
| `volatile` or `synchronized`? | A volatile flag can publish prior writes. Synchronizing on the same monitor also protects a whole critical section |
| `HashMap` or `ConcurrentHashMap`? | `HashMap` can break when several threads write |
| What is a deadlock? | Two threads each wait for a lock the other one holds |

---

**→ Challenge: Chapter 13 Knowledge Check — Concurrency**

## Chapter 13B — WebSockets & Real-Time

> [!story] Leave the line open
> Customers call every minute: "Is my parcel there yet?" "No." "And now?" "No." The clerk does nothing else all day.
> Then Selvi has an idea: **keep the line open**. As soon as the parcel arrives, the office speaks first. That is what a WebSocket does.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Ask again and again, or stay on the line? | polling, SSE, WebSocket | 13B.1 |
| Pick up the phone | a `WebSocketHandler` | 13B.2 |
| Tell everyone in the room | broadcast and rooms | 13B.3 |
| The line broke. What did I miss? | reconnect, numbers and replay | 13B.4 |

---

### Lab 13B.1 — Ask Again or Stay on the Line?

```java
int minutes = 60;
int customers = 200;
int arrivals = 200;
System.out.println("asking every minute: " + minutes * customers + " calls");
System.out.println("open line:           " + arrivals + " messages");
```

| Way | Who speaks | Good for |
|---|---|---|
| polling | the client asks every few seconds | rare changes, very simple |
| SSE (server-sent events) | only the server, over normal HTTP | news, progress bars, AI answers word by word |
| WebSocket | both, at any time | chat, games, maps with moving vans |

> [!ivlothaan]
> Only the server has news? Take SSE. Both sides talk all the time? Take a WebSocket. An answer in a minute is fine? Polling is enough.

A WebSocket starts as a normal HTTP request. The server answers `101 Switching Protocols`, and from then on the line stays open.

**→ Challenge: Ask Again or Stay on the Line**

---

### Lab 13B.2 — Pick Up the Phone

Add `spring-boot-starter-websocket` to the project from Chapter 12:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-websocket</artifactId>
</dependency>
```

```java local
// src/main/java/office/live/LiveConfig.java
package office.live;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.socket.config.annotation.*;

@Configuration
@EnableWebSocket
class LiveConfig implements WebSocketConfigurer {
    private final BoardHandler board;

    LiveConfig(BoardHandler board) {
        this.board = board;
    }

    @Override
    public void registerWebSocketHandlers(WebSocketHandlerRegistry registry) {
        registry.addHandler(board, "/live").setAllowedOrigins("http://localhost:8080");
    }
}
```

The handler has one method for each moment of a call:

| Method | Runs when |
|---|---|
| `afterConnectionEstablished` | somebody picks up |
| `handleTextMessage` | a message comes in |
| `handleTransportError` | the line crackles |
| `afterConnectionClosed` | somebody hangs up |

**A line that says nothing is suspicious.** Is the other side still there? So both sides send a small `ping` now and then, and the answer is `pong`. Many routers also cut lines that are silent for a minute.

> [!mistake]
> `setAllowedOrigins("*")` for users who are logged in. Then any website can open a line in the name of your visitor. List your own addresses.

**→ Challenge: Frame Kind**

---

### Lab 13B.3 — Tell Everyone in the Room

```java local
// src/main/java/office/live/BoardHandler.java
package office.live;

import java.io.IOException;
import java.util.Set;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.*;
import org.springframework.web.socket.handler.*;

@Component
class BoardHandler extends TextWebSocketHandler {
    private final Set<WebSocketSession> open = ConcurrentHashMap.newKeySet();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        open.add(new ConcurrentWebSocketSessionDecorator(session, 2000, 64 * 1024));
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        if (message.getPayload().strip().equals("ping")) {
            open.stream().filter(s -> s.getId().equals(session.getId())).forEach(s -> send(s, "pong"));
        } else {
            tellAll(message.getPayload());
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        open.removeIf(s -> s.getId().equals(session.getId()));
    }

    void tellAll(String text) {
        open.forEach(s -> send(s, text));
    }

    private void send(WebSocketSession s, String text) {
        try {
            if (s.isOpen()) s.sendMessage(new TextMessage(text));
        } catch (IOException | IllegalStateException e) {
            open.remove(s);
        }
    }
}
```

Three details keep this alive:

| Detail | Without it |
|---|---|
| a concurrent set | many calls change the list at once, and it breaks |
| the `Concurrent...Decorator` | two threads write on one line at the same time, and Spring throws an error |
| `try` around **each** send | one dead line stops the message for everybody behind it |

**Try it in the browser.** Open `http://localhost:8080/health` in two tabs, press F12 and type into the console:

```text
let line = new WebSocket("ws://localhost:8080/live");
line.onmessage = e => console.log("news:", e.data);
line.send("parcel 7 has arrived");
```

Wait a second before the last line, because the connection has to be open first.

**Rooms** are a map from a name to its members. The same person can join twice and leave without having joined:

```java
Map<String, Set<String>> rooms = new TreeMap<>();
String[] events = {"+salem:anbu", "+salem:raj", "+salem:anbu", "-salem:raj", "-ooty:meena"};
for (String e : events) {
    String[] p = e.substring(1).split(":");
    Set<String> members = rooms.computeIfAbsent(p[0], k -> new TreeSet<>());
    if (e.startsWith("+")) members.add(p[1]);
    else members.remove(p[1]);
}
System.out.println(rooms);
```

> [!mistake] It works with one server only
> With two servers, each one knows only its own lines. A message at server A never reaches the people on server B. Put something between them that both listen to, such as Redis Pub/Sub or Kafka.

**→ Challenge: Room Members**

---

### Lab 13B.4 — The Line Broke. What Did I Miss?

Lines break: a tunnel, a lift, a new Wi-Fi. If you number all messages, nothing gets lost. After reconnecting, the client says "I have everything up to 3":

```java
TreeMap<Integer, String> sent = new TreeMap<>(Map.of(1, "booked", 2, "weighed", 3, "loaded", 4, "on the way", 5, "arrived"));
int last = 3;
System.out.println(sent.tailMap(last, false));
```

**Messages can overtake each other.** Number 5 is here, but 4 is not. Then you may only confirm up to 3:

```java
Set<Integer> waiting = new HashSet<>();
int confirmed = 3;
for (int frame : new int[]{5, 4, 7}) {
    waiting.add(frame);
    while (waiting.remove(confirmed + 1)) confirmed++;
    System.out.println("got " + frame + ", confirmed up to " + confirmed);
}
```

> [!ivlothaan]
> "Confirmed up to 5" is a promise that 1, 2, 3, 4 **and** 5 are there. Never jump over a gap.

**Do not all call back at once.** If the server restarts, a thousand clients would ring in the same second. So each one waits longer after every try, plus a random bit:

```java
int wait = 1;
for (int attempt = 1; attempt <= 6; attempt++) {
    System.out.println("try " + attempt + " after " + wait + " s");
    wait = Math.min(wait * 2, 20);
}
```

> [!try]
> Take away the arrival of 4 in the second example. What is confirmed at the end, and why is this right?

**→ Challenge: Spot the Bug: Replay Frames**

**→ Challenge: Contiguous Ack**

---

#### Go deeper: Real time

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| WebSocket or HTTP? | HTTP: one question, one answer. WebSocket: an open line where both can speak first |
| WebSocket or SSE? | SSE goes only from server to client, but it is simple and reconnects by itself |
| How do you scale it to many servers? | Every server holds its own lines, and a broker between them passes on the messages |
| How do you log somebody in? | Check the session or token at the first request, before the line is opened |
| What does "at least once" mean? | A message may come twice, so the receiver must recognise its number |

---

**→ Challenge: Chapter 13B Knowledge Check — WebSockets & Real-Time**

## Chapter 13C — Thread Safety and the Java Memory Model

> [!story] Two clerks hand out number 41
> The board updates, both receipts print, yet one number appears twice. Force the overlap and repair the shared decision. Run these labs on a local JDK 21 with assertions enabled.

**What you will learn in this chapter:**

| Selvi’s office | Java idea | Lab |
|---|---|---|
| Follow a worker through a shift | lifecycle and cancellation | 13C.1 |
| Publish one completed ticket | happens-before and visibility | 13C.2 |
| Reproduce a lost update | atomicity and contention | 13C.3 |
| Untangle two blocked desks | monitors, explicit locks and queues | 13C.4 |
| What happens to the fourth request? | pool sizing and backpressure | 13C.5 |
| A quote with a deadline | futures and virtual threads | 13C.6 |

---

### Lab 13C.1 — Follow a worker through a shift

[java-sim:scheduler]

A process owns an address space. Threads within it can share objects, but each thread has its own stack. Calling run directly runs on the caller. Calling start schedules independent execution once. A context switch can change the running thread between any two actions. Predict which thread prints each line.

```java local
// WorkerLab.java
import java.util.concurrent.*;
class WorkerLab {
    public static void main(String[] args) throws InterruptedException {
        var started = new CountDownLatch(1);
        var gate = new CountDownLatch(1);
        var worker = Thread.ofPlatform().name("counter").unstarted(() -> {
            started.countDown();
            try { gate.await(); }
            catch (InterruptedException stop) {
                Thread.currentThread().interrupt();
                System.out.println(Thread.currentThread().getName() + " cancelled");
            }
        });
        assert worker.getState() == Thread.State.NEW;
        worker.start();
        started.await();
        worker.interrupt();
        worker.join();
        assert worker.getState() == Thread.State.TERMINATED;
        System.out.println("closed");
    }
}
```

Run `java -ea WorkerLab.java`. A latch coordinates without guessing a sleep time. Interrupt requests cooperative cancellation. The worker restores interrupt status and exits. Join waits for termination. Replace interrupt with gate.countDown and explain the missing cancellation line.

**Read a thread dump.** NEW precedes start. RUNNABLE includes threads eligible to run. BLOCKED means waiting for an intrinsic monitor. WAITING includes untimed joins and waits. TIMED_WAITING includes sleep. TERMINATED cannot restart. Daemon threads do not keep the JVM alive. Use Runnable for an action, Callable for a result or checked failure. Observe failures through Future.get.

**→ Challenge: The Life of a Worker**

---

### Lab 13C.2 — Publish one completed ticket

```java local
// PublishLab.java
class PublishLab {
    int payload;
    volatile boolean ready;
    void send() { payload = 42; ready = true; }
    int read() { return ready ? payload : -1; }
    public static void main(String[] args) throws InterruptedException {
        var box = new PublishLab();
        Thread sender = Thread.startVirtualThread(box::send);
        int early = box.read();
        assert early == -1 || early == 42;
        sender.join();
        assert box.read() == 42;
        System.out.println(early + " then " + box.read());
    }
}
```

**Draw the proof.** In the sender, writing payload precedes writing ready. The volatile write happens-before a subsequent read of that flag observing it. The payload read follows that read in the consumer. Transitivity makes 42 visible. Before join, -1 is also legal. After a successful join all actions in the terminated thread happen-before the next read. Calling start also orders earlier actions in the starting thread before the started thread runs.

**Break the proof on paper.** Set ready first. Another thread could see true before the payload is written. Without the volatile flag the conflicting unsynchronized accesses can form a data race. Compiler and CPU reordering can produce observations that a single-thread trace misses. Running it a thousand times cannot prove safety. This flag publishes one completed message. Reusing the same slot for several messages needs a protocol or a queue.

**Choose a boundary.** Confine mutable builders to one worker. Publish snapshots using a lock, volatile reference or concurrent queue. Properly constructed final fields have special initialization guarantees provided this does not escape during construction. Later mutation inside a final collection still needs protection.

**→ Challenge: The Half-Finished Ticket**

---

### Lab 13C.3 — Reproduce a lost update

[java-sim:race]

Save as RaceLab.java. Run `java -ea RaceLab.java`. The barrier forces both reads before either write. Predict both totals before opening a terminal.

```java local
// RaceLab.java
import java.util.concurrent.*;
import java.util.concurrent.atomic.*;
class RaceLab {
    static volatile int count;
    public static void main(String[] args) throws Exception {
        var barrier = new CyclicBarrier(2);
        var safe = new AtomicInteger();
        Callable<Void> scan = () -> {
            int prior = count;
            barrier.await(5, TimeUnit.SECONDS);
            count = prior + 1;
            safe.incrementAndGet();
            return null;
        };
        try (var team = Executors.newFixedThreadPool(2)) {
            var a = team.submit(scan);
            var b = team.submit(scan);
            a.get();
            b.get();
        }
        System.out.println(count + " vs " + safe.get());
        assert count == 1 && safe.get() == 2;
    }
}
```

**Repair and test.** Replace count with AtomicInteger and the paired read/write with incrementAndGet after the barrier. Change the assertion to expect two. Never block at this barrier while holding a lock the partner needs. A single-worker pool cannot reach both parties before timeout.

For a counter use AtomicInteger or AtomicLong. Compare-and-set replaces a value only if the expected value still matches. For immutable multi-field state use AtomicReference and retry from a fresh snapshot on contention. Keep retry computations free of external effects. LongAdder can reduce contention for metrics but sum is not an atomic snapshot during updates. For stock plus a reservation ID enforce one invariant under a lock or transaction.

**→ Challenge: Every Possible Total**

---

### Lab 13C.4 — Untangle two blocked desks

[java-sim:locks]

An instance synchronized method locks this. A static one locks the Class object. These locks differ. Intrinsic monitors are reentrant. An unlock happens-before a later lock of the same monitor. Keep a critical section large enough for its invariant and short enough to avoid waiting on remote work.

**Producer and consumer.** With the monitor held, a consumer checks `while (queue.isEmpty()) lock.wait();`. Wait releases that monitor and reacquires it before returning. Sleep holds monitors. The loop rechecks after spurious wakeups or another consumer taking the last job. After adding under the same monitor, notifyAll wakes waiters to compete for the lock. notify chooses one and can wake the wrong kind of waiter. Prefer an ArrayBlockingQueue with put and take for bounded handoff. Test with capacity one and two producers.

**→ Challenge: Who Waits for Whom?**

<details>
<summary>Choose another synchronizer only for a reason</summary>

ReentrantLock supports interruptible or timed attempts. Unlock in finally only after successful acquisition. Separate Condition objects distinguish notEmpty from notFull. ReadWriteLock can allow simultaneous readers. StampedLock requires validation of optimistic reads and is non-reentrant. Use a Semaphore for scarce permits, a CountDownLatch for a one-off signal, a CyclicBarrier for a fixed team and a Phaser for repeated phases with changing participation.

A deadlock is a wait cycle. In livelock both clerks keep yielding and retrying. Starvation leaves a worker indefinitely without a turn. Compare multiple thread dumps and completed job counts to distinguish them from brief contention.

</details>

---

### Lab 13C.5 — What happens to the fourth request?

[java-sim:pool]

```java local
// PoolLab.java
import java.util.concurrent.*;
class PoolLab {
    public static void main(String[] args) throws Exception {
        var ready = new CountDownLatch(2);
        var release = new CountDownLatch(1);
        var team = new ThreadPoolExecutor(2, 2, 0, TimeUnit.SECONDS,
                new ArrayBlockingQueue<>(1), new ThreadPoolExecutor.AbortPolicy());
        Runnable work = () -> {
            ready.countDown();
            try { release.await(); }
            catch (InterruptedException stop) { Thread.currentThread().interrupt(); }
        };
        try {
            team.execute(work);
            team.execute(work);
            if (!ready.await(5, TimeUnit.SECONDS)) throw new AssertionError();
            team.execute(work);
            try { team.execute(work); throw new AssertionError(); }
            catch (RejectedExecutionException expected) { System.out.println("busy"); }
        } finally {
            release.countDown();
            team.shutdown();
            if (!team.awaitTermination(5, TimeUnit.SECONDS)) team.shutdownNow();
        }
        assert team.getCompletedTaskCount() == 3;
    }
}
```

Change capacity to two. The expected rejection disappears. Adjust the assertion and count. A fixed pool factory queues extra tasks without a practical queue bound. A cached pool can grow many platform threads. A scheduled executor handles delayed jobs. Custom pools typically create core workers, then queue, then grow to maximum when the queue fills. AbortPolicy exposes saturation. CallerRuns can slow submitters but can block a request thread.

Avoid submitting work and waiting for it inside every worker of the same full pool. Cancel obsolete tasks and preserve interrupts. For CPU work start near available cores and measure. ForkJoinPool uses work stealing for decomposable tasks. For blocking I/O choose concurrency by downstream capacity and wait time.

**→ Challenge: The Fourth Request**

---

### Lab 13C.6 — A quote with a deadline

[java-sim:future]

```java local
// QuoteLab.java
import java.util.concurrent.*;
class QuoteLab {
    public static void main(String[] args) {
        try (var io = Executors.newVirtualThreadPerTaskExecutor()) {
            var price = CompletableFuture.supplyAsync(() -> 4, io)
                    .thenCompose(kg -> CompletableFuture.supplyAsync(() -> kg * 10, io));
            var tax = CompletableFuture.completedFuture(3);
            var bill = price.thenCombine(tax, Integer::sum)
                    .thenApply(total -> "Rs " + total)
                    .orTimeout(2, TimeUnit.SECONDS);
            String result = bill.join();
            assert result.equals("Rs 43");
            System.out.println(result);
        }
    }
}
```

Change tax to `CompletableFuture.<Integer>failedFuture(new IllegalStateException("tax unavailable"))`. Observe the cause through join. Use handle to report failure, never silently produce a free order. allOf waits for all and returns no individual results. anyOf completes on the first completion, which can be an error. A timeout or cancellation of a CompletableFuture need not stop the underlying operation. Set I/O deadlines and arrange cooperative cancellation separately. Keep blocking work off shared compute pools.

**Version check.** Virtual threads are final in JDK 21. Many virtual threads can share platform carrier threads. Blocking I/O often frees a carrier but blocking inside synchronized can pin it on JDK 21. Avoid holding locks during I/O. Use a semaphore around scarce database connections. Per-thread caches can multiply across huge numbers of threads. Structured concurrency and scoped values are preview APIs on JDK 21. These examples need no preview flags.

**Independent review.** Submit a deterministic failing schedule, your repaired assertion and one failure path proving the executor shuts down. Browser completion cannot verify that evidence.

**→ Challenge: Chapter 13C Knowledge Check — Thread Safety and the Java Memory Model**

---

## Chapter 14 — Security

> [!story] The receipt of somebody else
> A customer shows a valid office card and asks for a receipt. The clerk prints it. It was the receipt of **another** customer, with name, address and phone number.
> The card was real. The question nobody asked was: is this receipt **yours**? Most break-ins into web applications are exactly this simple.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Who are you, and may you do this? | authentication and authorization | 14.1 |
| Never write down a password | hashing with BCrypt | 14.2 |
| A day ticket with a stamp | login with a signed token (JWT) | 14.3 |
| Trust nothing that comes in | injection, paths, too much output | 14.4 |
| Keys do not belong in the window | secrets and old libraries | 14.5 |

---

### Lab 14.1 — Who Are You, and May You Do This?

These are **two** questions:

| Question | Name | If not | Code |
|---|---|---|---|
| Who are you? | authentication | please log in | 401 |
| May you do **this** with **this**? | authorization | I know you, but no | 403 |

```java
static int open(int actor, int owner, boolean admin) {
    if (actor <= 0) return 401;
    if (actor != owner && !admin) return 403;
    return 200;
}

System.out.println(open(0, 9, true));
System.out.println(open(8, 9, false));
System.out.println(open(9, 9, false));
System.out.println(open(8, 9, true));
```

The number of the owner comes from **your database**, and the number of the actor from the login. Neither may come from the request.

> [!mistake] The most common hole of all
> `GET /receipts/1001` works for me. What happens if I type 1002? If you check only "is logged in", I read the receipts of everybody. For **every** address with an id, check who owns the thing.

> [!ivlothaan]
> Forbid first, then allow. A forgotten rule then locks somebody out, and that is annoying. The other way round, it lets somebody in.

**→ Challenge: Private Receipt**

**→ Challenge: Approval Matrix**

---

### Lab 14.2 — Never Write Down a Password

If somebody steals your database, they must not find passwords in it. You store only a **hash**, a fingerprint that nobody can turn back:

```java
static String toyHash(String text) {
    return Integer.toHexString(text.hashCode());
}

System.out.println(toyHash("tea"));
System.out.println(toyHash("tea"));
System.out.println(toyHash("salt7" + "tea"));
System.out.println(toyHash("salt9" + "tea"));
```

This one is only a toy to show the idea. The same password gives the same hash, so a thief can work with ready-made lists. The **salt**, a random piece for each user, makes every hash different.

**Do not build the real one yourself.** Even SHA-256, a serious hash, is far too fast: a graphics card tries billions per second. BCrypt is slow on purpose and adds the salt for you. The next lab uses it.

| Way | For passwords? |
|---|---|
| plain text | never |
| SHA-256, MD5 | no, too fast |
| BCrypt, Argon2, scrypt | yes |

> [!mistake]
> Encrypting passwords "so that we can send them back". Whoever has the key has all passwords. If somebody forgot theirs, they get a link to set a **new** one.

**→ Challenge: A Grain of Salt for Everyone**

---

### Lab 14.3 — A Day Ticket with a Stamp

After the login, the visitor gets a **token**: a small text that says who they are and until when it is valid, with a signature. Every later request shows it. This kind is called **JWT**.

```java
String payload = "{\"sub\":\"anbu\",\"exp\":1893456000}";
String part = Base64.getUrlEncoder().withoutPadding().encodeToString(payload.getBytes());
System.out.println(part);
System.out.println(new String(Base64.getUrlDecoder().decode(part)));
```

Everybody can **read** it. The signature only makes sure that nobody can **change** it. So never put anything secret inside.

Now the real thing, in the project from Chapter 12. Add two dependencies:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security-oauth2-resource-server</artifactId>
</dependency>
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-security-test</artifactId>
  <scope>test</scope>
</dependency>
```

```java local
// src/main/java/office/SecurityConfig.java
package office;

import com.nimbusds.jose.jwk.source.ImmutableSecret;
import javax.crypto.SecretKey;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
class SecurityConfig {
    @Bean
    SecurityFilterChain rules(HttpSecurity http) throws Exception {
        return http
            .csrf(c -> c.disable())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/", "/index.html", "/health", "/login", "/error", "/actuator/health/**").permitAll()
                .requestMatchers(HttpMethod.DELETE, "/parcels/**").hasAuthority("SCOPE_admin")
                .anyRequest().authenticated())
            .oauth2ResourceServer(o -> o.jwt(Customizer.withDefaults()))
            .build();
    }

    @Bean
    PasswordEncoder passwords() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    SecretKey key(@Value("${office.jwt-secret}") String secret) {
        return new SecretKeySpec(secret.getBytes(), "HmacSHA256");
    }

    @Bean
    JwtEncoder encoder(SecretKey key) {
        return new NimbusJwtEncoder(new ImmutableSecret<>(key));
    }

    @Bean
    JwtDecoder decoder(SecretKey key) {
        return NimbusJwtDecoder.withSecretKey(key).build();
    }
}
```

`anyRequest().authenticated()` is the line that closes everything you forgot. `/error` stays open because Spring sends problems there. If it is locked, every mistake looks like a 401.

```java local
// src/main/java/office/LoginController.java
package office;

import java.time.*;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;

@RestController
class LoginController {
    record Login(String name, String password) { }

    record User(String hash, String scope) { }

    private final Map<String, User> users;
    private final PasswordEncoder passwords;
    private final JwtEncoder tokens;

    LoginController(PasswordEncoder passwords, JwtEncoder tokens) {
        this.passwords = passwords;
        this.tokens = tokens;
        users = Map.of(
            "anbu", new User(passwords.encode("tea-with-ginger"), "user"),
            "selvi", new User(passwords.encode("office-key-42"), "admin"));
    }

    @PostMapping("/login")
    Map<String, String> login(@RequestBody Login login) {
        User u = login.name() == null ? null : users.get(login.name());
        if (u == null || login.password() == null || !passwords.matches(login.password(), u.hash())) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "wrong name or password");
        }
        Instant now = Instant.now();
        JwtClaimsSet claims = JwtClaimsSet.builder()
            .subject(login.name()).claim("scope", u.scope())
            .issuedAt(now).expiresAt(now.plus(Duration.ofMinutes(30))).build();
        JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
        return Map.of("token", tokens.encode(JwtEncoderParameters.from(header, claims)).getTokenValue());
    }

    @GetMapping("/me")
    Map<String, String> me(@org.springframework.security.core.annotation.AuthenticationPrincipal Jwt who) {
        return Map.of("name", who.getSubject());
    }
}
```

Two users in the code are fine for practice. In real life they come from the database, with only the hash in it.

The secret comes from outside. For your own PC, put a default into the settings:

```text
# src/main/resources/application.properties
office.jwt-secret=${OFFICE_JWT_SECRET:only-for-my-own-pc-0123456789abcdef}
```

**Try it:**

```bash
curl -i localhost:8080/parcels                      # 401, no ticket
curl -s -X POST localhost:8080/login -H "Content-Type: application/json" -d '{"name":"anbu","password":"tea-with-ginger"}'
curl -i localhost:8080/parcels -H "Authorization: Bearer PASTE_THE_TOKEN"
```

> [!tip] The tests from Lab 12.6 fail now
> Good, the door is closed. Write `@WithMockUser` above the test class, from `org.springframework.security.test.context.support`. Then the tests act as a logged-in user.

> [!mistake]
> - Saying "this user does not exist". An attacker then learns which names do exist. Give **one** message for both cases.
> - Tokens that are valid for a year. You cannot call a token back, so keep the time short.
> - Switching off `csrf` when you log in with **cookies**. It is only fine here because the token is sent in a header.

**→ Challenge: Check the Day Ticket**

---

### Lab 14.4 — Trust Nothing That Comes In

You know SQL injection from Lab 10.3. The same idea returns in many forms:

| Attack | How it works | Cure |
|---|---|---|
| SQL injection | the text becomes a command | `?` and `PreparedStatement` |
| XSS | the text becomes a script in the page of others | show it with `textContent`, never with `innerHTML` |
| path traversal | `../../secret.txt` leaves your folder | normalise the path, then check it |
| SSRF | your server fetches an address that the attacker chose | a fixed list of allowed addresses |

**Compare exactly.** "Starts with" looks right and is wrong:

```java
String allowed = "https://school.example";
String evil = "https://school.example.attacker.test";
System.out.println(evil.startsWith(allowed));
System.out.println(Set.of(allowed).contains(evil));
```

**A file name from outside.** Check the shape before you touch the disk:

```java
static boolean safeName(String name) {
    return name.matches("[A-Za-z0-9_-]+\\.(pdf|png)");
}

for (String n : List.of("bill-7.pdf", "../secret.pdf", "bill.exe")) {
    System.out.println(n + " " + safeName(n));
}
```

A list of what is **allowed** is safe. A list of what is forbidden always misses something.

**Do not give out too much.** If you return the whole user object, the hash and the phone number go with it. Make a record with exactly the fields the page needs:

```java
record User(String name, String avatar, String passwordHash) { }
record PublicUser(String name, String avatar) { }

User u = new User("Anbu", "cat.png", "$2a$10$x");
System.out.println(new PublicUser(u.name(), u.avatar()));
```

> [!mistake]
> Reading an `@Entity` directly from the request body. Then a visitor adds `"admin": true` to the JSON and is an admin. Take a small record, as `NewParcel` does.

**→ Challenge: Allowed Domain**

**→ Challenge: Public Fields**

---

### Lab 14.5 — Keys Do Not Belong in the Window

A password in the code is in every copy of the repository, for ever. Deleting it in the next commit does not help, because the old commit is still there.

```java
static String need(Map<String, String> env, String name) {
    String v = env.get(name);
    if (v == null || v.isBlank()) throw new IllegalStateException(name + " is not set");
    return v;
}

try {
    need(Map.of("PORT", "8080"), "OFFICE_JWT_SECRET");
} catch (IllegalStateException e) {
    System.out.println(e.getMessage());
}
```

Stop at the **start** if a secret is missing, not in the middle of the night at the first request. In a real program, `System.getenv()` gives you this map.

| Do | Do not |
|---|---|
| environment variables or a secret store | passwords in `application.properties` |
| put `.env` into `.gitignore` | "the repository is private anyway" |
| leaked? Change the key **at once** | only delete the commit |

**Other people's code is your code too.** Your project contains dozens of libraries. Some will have known holes:

- On GitHub, switch on **Dependabot**. It opens a pull request when an update fixes a hole.
- `mvn dependency:tree` shows what is really inside, and `mvn versions:display-dependency-updates` shows what is old.

> [!try]
> Look up the **OWASP Top 10**. Which of its points did this chapter cover, and which one is new to you?

---

#### Go deeper: Security

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Authentication or authorization? | Who are you, and what may you do |
| Hashing or encryption? | A hash has no way back. Encryption has, with the key |
| Where does the browser keep a token? | An `HttpOnly` cookie is out of reach for scripts, but then you need CSRF protection |
| How do you log out with JWT? | Short lifetimes plus a refresh token that the server can delete |
| What is CSRF? | A foreign page sends a request, and the browser adds your cookie to it |

---

**→ Challenge: Chapter 14 Knowledge Check — Security**

## Chapter 15 — Production & DevOps

> [!story] It works on my table
> The new sorting machine runs perfectly on Selvi's table. In the branch in Salem it does not start: another plug, another voltage, a missing screw.
> The next one is sent **in a box with everything inside**, and a checklist that is worked through each time, in the same order. Programs travel in the same way.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Pack everything into one box | build with Maven, one JAR | 15.1 |
| Other place, other settings | environment and profiles | 15.2 |
| Box with plug and voltage | Docker images and layers | 15.3 |
| The checklist | CI with GitHub Actions | 15.4 |
| One machine after the other | rolling out, and going back | 15.5 |

---

### Lab 15.1 — Everything in One Box

```bash
mvn clean package
java -jar target/office-api-1.0.jar
```

Spring Boot packs your classes, all libraries and Tomcat into **one** file. The other computer needs only Java.

| Step | Maven does | Stops if |
|---|---|---|
| `compile` | translates your code | a type is wrong |
| `test` | runs the unit tests | a test is red |
| `package` | builds the JAR | never without the steps before |
| `verify` | runs the slower integration tests | one is red |

Each step runs all the ones before it. So `mvn package` always tests as well.

> [!mistake]
> `-DskipTests` because "it is urgent". It is most urgent to know that it works.

**→ Challenge: Build Stage**

---

### Lab 15.2 — Other Place, Other Settings

The box stays the same, only the settings change. Spring looks in this order, and the first one found wins:

```java
static String setting(String name, List<Map<String, String>> places) {
    for (Map<String, String> place : places) {
        if (place.containsKey(name)) return place.get(name);
    }
    return "?";
}

Map<String, String> commandLine = Map.of();
Map<String, String> environment = Map.of("server.port", "80");
Map<String, String> prodFile = Map.of("logging.level.root", "WARN");
Map<String, String> normalFile = Map.of("server.port", "8080", "logging.level.root", "INFO");
List<Map<String, String>> order = List.of(commandLine, environment, prodFile, normalFile);
System.out.println(setting("server.port", order));
System.out.println(setting("logging.level.root", order));
```

| Place | Example |
|---|---|
| command line | `java -jar app.jar --server.port=9090` |
| environment | `SERVER_PORT=80` |
| file of the profile | `application-prod.properties` |
| normal file | `application.properties` |

You choose a **profile** with `SPRING_PROFILES_ACTIVE=prod`.

> [!mistake]
> `if (production) { ... }` in the code. Then you test one program and ship another. The code asks for a setting and does not know where it runs.

**→ Challenge: Spot the Bug: Environment Port**

---

### Lab 15.3 — A Box with Plug and Voltage: Docker

A Docker **image** contains your JAR, Java and a small Linux. It runs the same everywhere. Save this as `Dockerfile`, next to the `pom.xml`:

```text
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package

FROM eclipse-temurin:21-jre
WORKDIR /app
RUN useradd --system office
USER office
COPY --from=build /app/target/office-api-1.0.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
```

```bash
docker build -t office-api .
docker run -p 8080:8080 -e OFFICE_JWT_SECRET=a-long-random-text-with-32-letters office-api
```

| Line | Why |
|---|---|
| two `FROM` | the first part builds. Only the JAR goes into the second, so the image stays small |
| `COPY pom.xml` before `src` | the libraries are loaded again only if the `pom.xml` changed |
| `USER office` | if somebody breaks in, they are not root |

**Docker builds in layers.** From the first changed layer on, everything is built again:

```java
String[] old = {"java", "pom", "libraries", "code v1"};
String[] next = {"java", "pom", "libraries", "code v2"};
int same = 0;
while (same < Math.min(old.length, next.length) && old[same].equals(next[same])) same++;
System.out.println("build again: " + (next.length - same));
```

> [!try]
> Put the code before the libraries in both lists. How many layers are built now? That is why the order in the Dockerfile matters.

**The program and its database together**, in a `compose.yaml`:

```yaml
services:
  app:
    build: .
    ports: ["8080:8080"]
    environment:
      OFFICE_JWT_SECRET: ${OFFICE_JWT_SECRET}
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:17
    environment:
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes: ["data:/var/lib/postgresql/data"]
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
volumes:
  data:
```

`docker compose up` starts both. Without the volume, all data is gone when the database container is removed.

> [!mistake]
> Calling the database `localhost` inside a container. There, `localhost` is the container itself. The name of the service is right: `jdbc:postgresql://db:5432/postgres`.

**→ Challenge: Image Layers**

---

### Lab 15.4 — The Checklist: Continuous Integration

A machine builds and tests every change, on a fresh computer. Save this as `.github/workflows/ci.yml`:

```yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: 21
          cache: maven
      - run: mvn -B verify
```

| Word | Means |
|---|---|
| CI, continuous integration | every change is built and tested at once |
| CD, continuous delivery | what is green can go live at the press of a button |
| continuous deployment | what is green goes live by itself |

> [!ivlothaan]
> Red? Then nobody merges. This single rule saves a team more time than any tool.

**→ Challenge: Red Means Nobody Merges**

---

### Lab 15.5 — One Machine After the Other

Replacing all servers at once means a break. So you replace them one by one, and always keep enough of them running:

```java
int ready = 3;
int minimum = 2;
int[] steps = {+1, -1, +1, -1, -1, -1};
for (int i = 0; i < steps.length; i++) {
    ready += steps[i];
    if (ready < minimum) {
        System.out.println("stop at step " + (i + 1) + ", only " + ready + " left");
        break;
    }
    System.out.println("step " + (i + 1) + ": " + ready + " ready");
}
```

| Way | How | Good for |
|---|---|---|
| rolling | one after the other | the normal case |
| blue-green | a complete second set, then switch over | going back within seconds |
| canary | 5% of the users first, then all | risky changes |

**The old and the new version run at the same time** for some minutes. So a change to the database must fit both (see the rules in Lab 10.7).

> [!mistake]
> Having no way back. Before you deploy, know the command that brings back the old version. Then a bug costs two minutes instead of two hours.

**→ Challenge: Safe Rollout**

---

#### Go deeper: Production

#### Close the door gently

When a server is stopped, some requests are still running. `server.shutdown=graceful` lets them finish. It is the default in Spring Boot since version 3.4.

#### Memory in a container

Java takes a quarter of the container's memory for its objects. That is often too little. `-XX:MaxRAMPercentage=75` gives it more. If a container vanishes with "OOMKilled", look there first.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Image or container? | The image is the packed box, the container is a running one |
| Why a multi-stage build? | A small image without build tools, so there is less to attack |
| Why `pom.xml` before the code? | So the layer with the libraries can be reused |
| JDK or JRE? | The JDK can compile, the JRE can only run |

---

**→ Challenge: Chapter 15 Knowledge Check — Production & DevOps**

## Chapter 16 — Fullstack Bridge: Frontend Meets Backend

> [!story] Two answers, one window
> A customer asks for "Sal", and right after that for "Salem". The clerk in the back room answers the second question first. Then the old answer arrives, and the clerk at the window shows it. Now the wrong list hangs there.
> Both clerks did their work well. The mistake lies **between** them. This chapter is about the place where the frontend and the backend meet.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The window and the back room | a page that calls your API | 16.1 |
| Who may knock at the back door? | same origin and CORS | 16.2 |
| Every answer needs a picture | loading, empty, error | 16.3 |
| Problems next to the field | form errors | 16.4 |
| Old answers, double answers | races and pages | 16.5 |

---

### Lab 16.1 — A Page That Calls Your API

Spring Boot also sends out normal files. Put this into the project from Chapter 12, as `src/main/resources/static/index.html`:

```text
<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><title>Parcel Office</title></head>
<body>
<h1>Parcels</h1>
<form id="login"><input name="name" placeholder="name"><input name="password" type="password"><button>Log in</button></form>
<form id="book"><input name="city" placeholder="city"><input name="kg" type="number" value="1"><button>Book</button></form>
<p id="message"></p>
<ul id="list"></ul>
<script src="office.js"></script>
</body>
</html>
```

And the script beside it, `src/main/resources/static/office.js`:

```text
let token = "";
const message = document.querySelector("#message");
const data = form => Object.fromEntries(new FormData(form));

async function call(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: { "Content-Type": "application/json", ...(token && { Authorization: "Bearer " + token }) },
  });
  const body = await res.json().catch(() => null);
  if (!res.ok) throw Object.assign(new Error(body?.detail || "Error " + res.status), { status: res.status, body });
  return body;
}

async function show() {
  const parcels = await call("/parcels");
  document.querySelector("#list").replaceChildren(...parcels.map(p => {
    const li = document.createElement("li");
    li.textContent = p.id + ": " + p.city + ", " + p.kg + " kg";
    return li;
  }));
  message.textContent = parcels.length ? "" : "No parcels yet";
}

document.querySelector("#login").onsubmit = async e => {
  e.preventDefault();
  try {
    token = (await call("/login", { method: "POST", body: JSON.stringify(data(e.target)) })).token;
    await show();
  } catch (err) { message.textContent = err.message; }
};

document.querySelector("#book").onsubmit = async e => {
  e.preventDefault();
  try {
    await call("/parcels", { method: "POST", body: JSON.stringify(data(e.target)) });
    await show();
  } catch (err) {
    message.textContent = Object.values(err.body?.fields || { x: err.message }).join(", ");
  }
};
```

The page has to load before anybody is logged in. So add `"/office.js"` to the `permitAll()` line in `SecurityConfig`. Then start the server, open `http://localhost:8080` and log in as `anbu` with `tea-with-ginger`.

| Detail | Why |
|---|---|
| `if (!res.ok) throw` | `fetch` does **not** fail on 404 or 500. You have to look |
| `textContent` | a city called `<script>` stays plain text (XSS, Lab 14.4) |
| one `call` function | token, JSON and errors in one place |

**→ Challenge: Text, Not Tags**

---

### Lab 16.2 — Who May Knock? CORS

If your frontend runs on its own address, for example React on port 5173, the browser stops the answers. An **origin** is scheme, host and port together:

```java
import java.net.URI;

static String origin(String url) {
    URI u = URI.create(url);
    int port = u.getPort() != -1 ? u.getPort() : u.getScheme().equals("https") ? 443 : 80;
    return u.getScheme() + "://" + u.getHost() + ":" + port;
}

String api = origin("http://localhost:8080/parcels");
for (String page : List.of("http://localhost:8080/index.html", "http://localhost:5173/", "https://localhost:8080/")) {
    System.out.println(page + " " + (origin(page).equals(api) ? "same" : "other"));
}
```

The **server** decides which others may read:

```java local
// src/main/java/office/CorsConfig.java
package office;

import java.util.List;
import org.springframework.context.annotation.*;
import org.springframework.web.cors.*;

@Configuration
class CorsConfig {
    @Bean
    CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration c = new CorsConfiguration();
        c.setAllowedOrigins(List.of("http://localhost:5173"));
        c.setAllowedMethods(List.of("GET", "POST", "PUT", "DELETE"));
        c.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", c);
        return source;
    }
}
```

Spring Security also needs to know: add `.cors(Customizer.withDefaults())` in front of `.csrf(...)`.

Before a request with a token, the browser sends a question first, with the method `OPTIONS`. This is the **preflight**. If it fails, the real request is never sent.

> [!ivlothaan]
> CORS is a rule for **browsers**. It protects the visitor, not your server. `curl` does not care about it, so you still need logins.

> [!mistake]
> Looking for a CORS error in the frontend code. The cure is always on the server. And often the server simply crashed: a 500 without the CORS header also shows up as a "CORS error".

**→ Challenge: The Browser Asks First**

---

### Lab 16.3 — Every Answer Needs a Picture

A list has not one state but five. The unhappy ones are easy to forget:

```java
static String screen(int status, int items) {
    if (status == 0) return "loading";
    if (status == 401) return "please log in";
    if (status >= 400) return "something went wrong, try again";
    return items == 0 ? "no parcels yet" : items + " parcels";
}

System.out.println(screen(0, 0));
System.out.println(screen(200, 3));
System.out.println(screen(200, 0));
System.out.println(screen(401, 0));
System.out.println(screen(503, 0));
```

> [!mistake]
> Showing an empty list when something failed. "No parcels" and "I could not ask" are very different messages for somebody who is waiting for a parcel.

**→ Challenge: Response Screen**

---

### Lab 16.4 — Problems Next to the Field

In Lab 12.5 the server sent `fields` with one message for each wrong field. The page can put each message right where it belongs:

```java
Map<String, String> problems = new LinkedHashMap<>();
String city = "  ";
String kg = "70";
if (city.isBlank()) problems.put("city", "city is missing");
if (Integer.parseInt(kg) > 50) problems.put("kg", "at most 50 kg");
problems.forEach((field, text) -> System.out.println("[" + field + "] " + text));
```

| Check in | For |
|---|---|
| the browser | quick help while typing |
| the server | **safety**. Anyone can call your API without your page |

> [!mistake]
> Checking only in the browser. Or reporting one error at a time, so that the visitor has to send the form five times.

**→ Challenge: Form Labels**

---

### Lab 16.5 — Old Answers and Double Answers

Give every question a number. If an answer comes back with an old number, throw it away:

```java
int latest = 0;
int askSal = ++latest;
int askSalem = ++latest;

String display = "waiting";
int[] arriving = {askSalem, askSal};
for (int id : arriving) {
    if (id == latest) display = "answer to question " + id;
    else System.out.println("too late: answer " + id);
}
System.out.println(display);
```

In JavaScript, `AbortController` does the same: it cancels the old request.

**Pages can overlap.** While the visitor reads page 1, a new parcel is booked. Everything moves down by one, and page 2 begins with a parcel you already have:

```java
List<Integer> pageOne = List.of(9, 8, 7);
List<Integer> pageTwo = List.of(7, 6, 5);
Set<Integer> shown = new LinkedHashSet<>(pageOne);
shown.addAll(pageTwo);
System.out.println(shown);
```

Lab 18.1 shows how the server avoids this from the beginning.

> [!try]
> Turn the order in `arriving` around. What is on the screen now, and was anything thrown away?

**→ Challenge: Search Replies**

**→ Challenge: Spot the Bug: Merge Pages**

---

#### Go deeper: Fullstack

#### Agree on the contract first

If two people build frontend and backend, write down the addresses, the fields and the errors **before** you start. The tool for it is **OpenAPI**. The library springdoc reads your controllers and makes a page where everybody can look up and try each call.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| What is an origin? | Scheme, host and port together |
| What is a preflight? | An `OPTIONS` request in which the browser asks for permission |
| Does CORS protect my API? | No. It only controls which pages may read answers in a browser |
| Does `fetch` fail on a 500? | No, only if there is no answer at all. Check `res.ok` |
| Server or client rendering? | Server: fast first view, good for search engines. Client: smooth like an app |

---

**→ Challenge: Chapter 16 Knowledge Check — Fullstack Bridge: Frontend Meets Backend**

## Chapter 17 — Caching & Background Jobs

> [!story] The slip on the counter
> A hundred times a day, somebody asks what a parcel to Chennai costs. A hundred times, the clerk walks to the back and looks it up in the big book. Then a slip is put on the counter: "Chennai: 90". Now the answer takes a second.
> But one day the price changes, and the slip still says 90. Caching is easy. **Knowing when the slip is old** is the hard part.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The slip on the counter | cache, hit and miss | 17.1 |
| When is a slip too old? | lifetime and clearing | 17.2 |
| Only ten slips fit | size limits and LRU | 17.3 |
| One counter for all branches | `@Cacheable`, Caffeine, Redis | 17.4 |
| "You need not wait for that" | background jobs and queues | 17.5 |
| Try again, but not forever | retries | 17.6 |

---

### Lab 17.1 — The Slip on the Counter

```java
Map<String, Integer> cache = new HashMap<>();
int walks = 0;
for (String city : List.of("Chennai", "Salem", "Chennai", "Chennai")) {
    Integer price = cache.get(city);
    if (price == null) {
        walks++;
        price = city.length() * 10;
        cache.put(city, price);
    }
    System.out.println(city + " " + price);
}
System.out.println("walked to the book " + walks + " times");
```

Look at the slip first. If it is there, that is a **hit**. If not, it is a **miss**: get the value from the real place and write a slip. This is the **cache-aside** pattern.

| Good to cache | Not good |
|---|---|
| read often, changes rarely | different for every request |
| expensive to work out | must be right to the second, such as the balance |

> [!ivlothaan]
> A cache is a copy. The database stays the truth. If the cache is lost, everything is slower, but nothing is wrong.

**→ Challenge: Look at the Slip First**

---

### Lab 17.2 — When Is a Slip Too Old?

[java-sim:cache]

Give every slip a time until which it counts:

```java
int ttl = 5;
int written = -100;
for (int now : new int[]{0, 4, 5, 9}) {
    boolean fresh = now >= written && now < written + ttl;
    if (!fresh) written = now;
    System.out.println("second " + now + ": " + (fresh ? "from the slip" : "from the book"));
}
```

At second 5 the slip has already run out. "Until" does not include the end.

| Way | How | Price |
|---|---|---|
| lifetime (TTL) | runs out by itself | old for up to that time |
| clear on change | whoever writes also deletes the slip | you must never forget a place |
| both | delete, and a TTL as a safety net | the usual choice |

> [!mistake]
> Forgetting **who** asked in the key. With the key `"orders"` instead of `"orders:" + userId`, one customer sees the orders of another.

**→ Challenge: Valid Cache**

---

### Lab 17.3 — Only a Few Slips Fit

Memory is limited. When it is full, the slip goes that nobody has looked at for the longest time. This is **LRU**, least recently used, and `LinkedHashMap` nearly does it by itself:

```java
int capacity = 2;
LinkedHashMap<String, Integer> cache = new LinkedHashMap<>();
for (String city : List.of("Salem", "Ooty", "Salem", "Erode", "Ooty")) {
    Integer price = cache.remove(city);
    boolean hit = price != null;
    cache.put(city, hit ? price : city.length() * 10);
    if (cache.size() > capacity) cache.remove(cache.keySet().iterator().next());
    System.out.println(city + (hit ? " hit  " : " miss ") + cache.keySet());
}
```

Removing and putting back moves a slip to the end. The oldest one is always at the front.

> [!mistake]
> A plain `HashMap` as a cache in a server. It grows and grows, until after a week the memory is full.

**→ Challenge: Least Recent**

---

### Lab 17.4 — Let Spring Write the Slips

Add these two to the project:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-cache</artifactId>
</dependency>
<dependency>
  <groupId>com.github.ben-manes.caffeine</groupId>
  <artifactId>caffeine</artifactId>
</dependency>
```

```text
# src/main/resources/application.properties
spring.cache.cache-names=prices
spring.cache.caffeine.spec=maximumSize=500,expireAfterWrite=10m
```

```java local
// src/main/java/office/PriceService.java
package office;

import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.springframework.cache.annotation.*;
import org.springframework.stereotype.Service;

@Service
class PriceService {
    private final Map<String, Integer> book = new ConcurrentHashMap<>(Map.of("Salem", 40, "Chennai", 90));
    private final AtomicInteger walks = new AtomicInteger();

    @Cacheable("prices")
    public int price(String city) {
        walks.incrementAndGet();
        return book.getOrDefault(city, 100);
    }

    @CacheEvict(value = "prices", key = "#city")
    public void change(String city, int price) {
        book.put(city, price);
    }

    public int walks() {
        return walks.get();
    }
}
```

```java local
// src/main/java/office/JobsConfig.java
package office;

import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.*;

@Configuration
@EnableCaching
@EnableAsync
@EnableScheduling
class JobsConfig { }
```

`@Cacheable` puts a guard in front of the method. If the slip is there, your code is **not run at all**. A test proves it:

```java local
// src/test/java/office/PriceCacheTest.java
package office;

import static org.junit.jupiter.api.Assertions.assertEquals;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class PriceCacheTest {
    @Autowired
    PriceService prices;

    @Test
    void asksTheBookOnlyOnceUntilThePriceChanges() {
        assertEquals(90, prices.price("Chennai"));
        assertEquals(90, prices.price("Chennai"));
        assertEquals(1, prices.walks());

        prices.change("Chennai", 95);
        assertEquals(95, prices.price("Chennai"));
        assertEquals(2, prices.walks());
    }
}
```

| | Caffeine | Redis |
|---|---|---|
| Lives | in the memory of your program | in a server of its own |
| Speed | nanoseconds | about a millisecond |
| With three servers | three different caches | one for all |
| After a restart | empty | still there |

For Redis, change the dependency to `spring-boot-starter-data-redis` and set the address. The annotations stay the same.

> [!mistake] `@Cacheable` does nothing
> The guard stands in front of the **object**. If you call `price(...)` from inside the same class, you walk past it. The same is true for `@Async` and `@Transactional`. And read values through methods, not fields: the guard has empty fields of its own, so `prices.walks` would be `null`.

**→ Challenge: Build Your Own @Cacheable**

---

### Lab 17.5 — "You Need Not Wait for That"

The customer waits for the booking, but not for the e-mail about it. Put such work into the background:

```java local
// src/main/java/office/Notifier.java
package office;

import org.slf4j.*;
import org.springframework.scheduling.annotation.*;
import org.springframework.stereotype.Service;

@Service
class Notifier {
    private static final Logger log = LoggerFactory.getLogger(Notifier.class);

    @Async
    public void booked(long id) {
        try {
            log.info("sending the mail for parcel {}", id);
        } catch (RuntimeException e) {
            log.error("mail for parcel {} failed", id, e);
        }
    }

    @Scheduled(cron = "0 0 18 * * *", zone = "Asia/Kolkata")
    public void eveningReport() {
        log.info("counting the parcels of the day");
    }
}
```

`@Async` returns at once. `@Scheduled` runs by the clock, here every day at 18:00. The parts of `cron` are second, minute, hour, day, month and weekday.

**What if the server stops right then?** The job is lost. If it matters, write it into a **queue** that survives, and let a worker take it out:

```java
Deque<String> queue = new ArrayDeque<>(List.of("mail 1", "mail 2", "mail 3"));
Set<String> done = new HashSet<>();
boolean crashed = false;
while (!queue.isEmpty()) {
    String job = queue.peek();
    if (job.equals("mail 2") && !crashed) {
        crashed = true;
        System.out.println("crash during " + job + ", it stays in the queue");
        continue;
    }
    if (done.add(job)) System.out.println("done " + job);
    queue.poll();
}
```

The job is removed only **after** it is done. So nothing is lost, but it may run twice. That is why a job must do no harm when it is repeated.

| Tool | For |
|---|---|
| `@Async` | small things that may be lost |
| a table in your database | a few important jobs |
| RabbitMQ, Kafka | many jobs, many servers |

**→ Challenge: Queue Cleanup**

---

### Lab 17.6 — Try Again, But Not Forever

```java
int[] answers = {503, 429, 200};
int retries = 3;
int wait = 1;
for (int i = 0; i < answers.length && i <= retries; i++) {
    int status = answers[i];
    boolean again = status == 429 || status >= 500;
    System.out.println("try " + (i + 1) + " gave " + status + (again ? ", wait " + wait + " s" : ""));
    if (!again) break;
    wait *= 2;
}
```

| Answer | Try again? |
|---|---|
| 5xx, no answer | yes, with longer and longer breaks |
| 429 too many requests | yes, later. Often `Retry-After` says when |
| 400, 401, 404 | no, it will not get better |

`retries = 3` means **four** tries: the first one and three more.

> [!mistake]
> Trying again at once and without a limit. If a server is overloaded, all your retries make it worse.

> [!try]
> Change the answers to `{503, 503, 503, 503, 200}`. Does the 200 ever arrive?

**→ Challenge: Spot the Bug: Retry Budget**

---

#### Go deeper: Caches

#### Everybody comes at once

A popular slip runs out, and in the same second a thousand requests go to the database. This is a **cache stampede**. `@Cacheable(value = "prices", sync = true)` asks the cache provider to coordinate concurrent loads for that key. Check provider support. A local cache coordinates only within one process. Run concurrent misses on two instances and count actual database calls before assuming cluster-wide coordination.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| What is cache-aside? | Ask the cache, on a miss ask the database, then fill the cache |
| Delete or update the slip on a change? | Delete is safer. Two updates at once could arrive in the wrong order |
| What does "at least once" mean? | Every job runs, maybe twice. So jobs must be repeatable |
| Why does `@Async` do nothing in the same class? | The call does not go through Spring's proxy |

---

**→ Challenge: Chapter 17 Knowledge Check — Caching & Background Jobs**

## Chapter 18 — API Design at Scale

> [!story] Everyone calls now
> At first three shops used the phone. Now there are three hundred. One of them asks for the complete list every second. Another one still uses the old form. A third one calls twice, because the line broke the first time.
> The office cannot call them all and ask them to behave. The **rules on the phone** have to take care of it.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| Not the whole book at once | pages and cursors | 18.1 |
| The old form still works | versions | 18.2 |
| Ten calls a minute for each shop | rate limits | 18.3 |
| Called twice, booked once | idempotency keys | 18.4 |

---

### Lab 18.1 — Not the Whole Book at Once

**Pages by number** are simple. You skip the first rows. But if a new parcel comes in between, everything moves, and one row appears twice.

**Pages by cursor** say: "give me the next ones **after** number 7". Nothing can move:

```java
static List<Integer> after(List<Integer> ids, int cursor, int limit) {
    return ids.stream().filter(id -> id > cursor).sorted().limit(limit).toList();
}

List<Integer> ids = new ArrayList<>(List.of(3, 7, 12, 15, 20));
List<Integer> one = after(ids, 0, 2);
ids.add(1);
List<Integer> two = after(ids, one.get(one.size() - 1), 2);
System.out.println(one + " " + two);
```

In the database this is `WHERE id > ? ORDER BY id LIMIT ?`. With an index it is fast on page 1 and on page 10,000.

| | Page number | Cursor |
|---|---|---|
| "Go to page 50" | yes | no, only onwards |
| Rows twice or missing | possible | no |
| Speed far behind | slow, it counts all rows before | always the same |
| Good for | tables in an office tool | feeds, apps, exports |

**In the project:**

```java local
// src/main/java/office/FeedController.java
package office;

import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
class FeedController {
    record Page(List<Parcel> items, Long next) { }

    private final ParcelService service;

    FeedController(ParcelService service) {
        this.service = service;
    }

    @GetMapping("/feed")
    Page feed(@RequestParam(defaultValue = "0") long after, @RequestParam(defaultValue = "20") int limit) {
        int size = Math.clamp(limit, 1, 100);
        List<Parcel> found = service.all("").stream().filter(p -> p.id() > after).limit(size + 1L).toList();
        boolean more = found.size() > size;
        List<Parcel> items = more ? found.subList(0, size) : found;
        return new Page(items, more ? items.getLast().id() : null);
    }
}
```

It reads **one more** than it needs. If that one is there, there is another page. No counting is necessary.

> [!mistake]
> No upper limit. `?limit=1000000` from a single caller keeps your server busy for minutes.

**→ Challenge: Spot the Bug: Next Cursor**

---

### Lab 18.2 — The Old Form Still Works

Other people's programs depend on your fields. Some changes break them, others do not:

| Change | Breaks callers? |
|---|---|
| a new field in the answer | no |
| a new **optional** field in the request | no |
| a field renamed or removed | **yes** |
| a new required field | **yes** |
| `"40"` becomes `40` | **yes** |

If you have to break something, offer both versions for a while. Since Spring Boot 4 this is built in:

```text
# src/main/resources/application.properties
spring.mvc.apiversion.use.header=API-Version
spring.mvc.apiversion.default=1
```

```java local
// src/main/java/office/PriceController.java
package office;

import java.util.Map;
import org.springframework.web.bind.annotation.*;

@RestController
class PriceController {
    private final PriceService prices;

    PriceController(PriceService prices) {
        this.prices = prices;
    }

    @GetMapping(path = "/prices/{city}", version = "1")
    int old(@PathVariable String city) {
        return prices.price(city);
    }

    @GetMapping(path = "/prices/{city}", version = "2")
    Map<String, Object> current(@PathVariable String city) {
        return Map.of("city", city, "rupees", prices.price(city));
    }
}
```

Without the header, callers get version 1, as before. Many public APIs put the number into the address instead: `/v2/prices/Salem`. That is easy to see and to try out.

> [!ivlothaan]
> Adding is safe, changing and removing are not. Think in this way, and you will rarely need a version 2.

**Two programs agree on a version** by taking the highest one both of them know:

```java
Set<Integer> client = Set.of(1, 2, 3);
Set<Integer> server = Set.of(2, 3, 4);
System.out.println(client.stream().filter(server::contains).max(Integer::compare).orElse(0));
```

**→ Challenge: Version Negotiation**

---

### Lab 18.3 — Ten Calls a Minute

One wild script must not take the line away from all the others. The simplest rule counts per minute:

```java
int limit = 2;
int minute = -1;
int used = 0;
for (int second : new int[]{5, 58, 59, 61, 62}) {
    if (second / 60 != minute) {
        minute = second / 60;
        used = 0;
    }
    used++;
    System.out.println("second " + second + ": " + (used <= limit ? "ok" : "429 too many"));
}
```

Look at the seconds 58 to 62: four calls went through within five seconds, although only two a minute are allowed. A **token bucket** is smoother. Tokens drip in slowly, and each call takes one:

```java
double tokens = 2;
int last = 0;
for (int second : new int[]{0, 0, 0, 30, 31}) {
    tokens = Math.min(2, tokens + (second - last) / 30.0);
    last = second;
    boolean ok = tokens >= 1;
    if (ok) tokens--;
    System.out.println("second " + second + ": " + (ok ? "ok" : "429"));
}
```

**In the project** put this counter in `src/main/java/office/MinuteQuota.java`. It uses a single window for all callers. Predict the answer when the second request arrives at 59.001 seconds.

```java local
// MinuteQuota.java
package office;

import java.time.Clock;
import java.util.HashMap;
import java.util.Map;

final class MinuteQuota {
    private final Clock clock;
    private final int limit, capacity;
    private final Map<String, Integer> used = new HashMap<>();
    private long minute = Long.MIN_VALUE;

    MinuteQuota(Clock clock, int limit, int capacity) {
        if (limit < 1 || capacity < 1) throw new IllegalArgumentException();
        this.clock = clock;
        this.limit = limit;
        this.capacity = capacity;
    }

    // Zero admits the request. Otherwise return whole seconds until retry.
    synchronized int retryAfter(String key) {
        long now = clock.millis();
        long window = Math.floorDiv(now, 60_000L);
        if (window != minute) {
            used.clear();
            minute = window;
        }
        int count = used.getOrDefault(key, 0);
        if (count >= limit || (count == 0 && used.size() >= capacity)) {
            return (int) ((60_000 - Math.floorMod(now, 60_000L) + 999) / 1000);
        }
        used.put(key, count + 1);
        return 0;
    }

    synchronized int size() { return used.size(); }
}
```

At 59.001 seconds the remaining 999 ms round up to one second. Inject a clock, admit A once with capacity one and limit one, refuse B, then advance by two minutes. B should enter and only one key should remain. The first call in a new minute clears the old entries. Idle storage stays bounded even between calls.

```java local
// src/main/java/office/RateLimit.java
package office;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Clock;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

@Component
class RateLimit extends OncePerRequestFilter {
    private final MinuteQuota quota;

    RateLimit(@Value("${office.calls-per-minute:100}") int limit,
              @Value("${office.max-callers:10000}") int capacity) {
        quota = new MinuteQuota(Clock.systemUTC(), limit, capacity);
    }

    @Override
    protected void doFilterInternal(HttpServletRequest req, HttpServletResponse res, FilterChain chain)
            throws ServletException, IOException {
        int seconds = quota.retryAfter(req.getRemoteAddr());
        if (seconds > 0) {
            res.setHeader("Retry-After", Integer.toString(seconds));
            res.setStatus(429);
            return;
        }
        chain.doFilter(req, res);
    }
}
```

One monitor protects the check and update. It can become a bottleneck. At capacity new callers must wait, even legitimate ones. Evicting active counters instead would let returning callers restart their allowance. Fixed windows also allow a burst across the boundary.

For multiple instances, decide where to share counters and how to handle clock changes.

> [!mistake]
> Counting in the memory of **one** server when you have five. Then the limit is five times as high. Shared counters belong in Redis, and the library Bucket4j does that for you.

**→ Challenge: Fixed Minute**

---

### Lab 18.4 — Called Twice, Booked Once

You met the idea in Lab 12.5: the caller chooses a key and sends the same key when trying again. Here is the complete rule:

```java
Map<String, Integer> done = new HashMap<>();
String[] keys = {"A", "A", "A", "B"};
int[] amounts = {40, 40, 70, 40};
for (int i = 0; i < keys.length; i++) {
    Integer before = done.putIfAbsent(keys[i], amounts[i]);
    String what = before == null ? "new, 201" : before == amounts[i] ? "same again, old answer" : "same key, other amount, 409";
    System.out.println(keys[i] + " " + amounts[i] + ": " + what);
}
```

| Case | Answer |
|---|---|
| new key | do the work, store the answer with the key |
| same key, same content | send the stored answer |
| same key, **other** content | 409, somebody made a mistake |
| the work failed | do not store it, so the next try can succeed |

> [!mistake]
> First booking, then storing the key, in two separate steps. If the server stops in between, the next try books again. Put both into **one** database transaction, with a unique index on the key.

> [!try]
> Which of these need a key: `GET`, `PUT`, `DELETE`, `POST`? Look at the last column of the table in Lab 12.1.

**→ Challenge: Replay Conflict**

---

#### Go deeper: API design

#### Names that nobody has to look up

| Good | Not so good |
|---|---|
| `GET /parcels/7` | `GET /getParcel?id=7` |
| `POST /parcels/7/cancellation` | `POST /doCancel` |
| `2026-12-30T10:00:00Z` | `30/12/26` |
| `"paise": 4050` | `"price": 40.5` |

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Offset or cursor? | Offset can jump to any page. A cursor is stable and stays fast |
| What does idempotent mean? | Doing it twice has the same effect as doing it once |
| Which code for too many requests? | 429, with `Retry-After` |
| How do you remove an old version? | Announce a date, measure who still uses it, tell them, then switch it off |

---

**→ Challenge: Chapter 18 Knowledge Check — API Design at Scale**

### Independent assessment — Last Parcel

This is an exam again: no hints and no solution. It brings together stock, retries and conflicts.

One item costs 1250 paise. For each pair of parallel entries, trim the key and append one letter:

| Letter | When |
|---|---|
| `X` | the key is blank or the quantity is not positive |
| `R` | a successful key comes again with its original quantity |
| `C` | a successful key comes again with another positive quantity |
| `S` | there is not enough stock |
| `A` | the purchase is accepted |

Check retries before stock. Failures reserve nothing. Return the letters, the remaining stock and the total in paise, separated by slashes. Stock never starts below zero. Think of a failure that is followed by a valid retry.

**→ Challenge: Independent Project — Last Parcel**

## Chapter 19 — Observability & Monitoring

> [!story] The office at night
> At three in the morning the sorting machine stops. Nobody is there. At eight, a long queue stands outside, and Selvi hears of it from an angry customer.
> Since then there is a green lamp in the window, a counter on the machine, and a book with times. Now the office notices a problem **before** the customers do.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The green lamp | health and readiness | 19.1 |
| The counter on the machine | metrics | 19.2 |
| "On average" says little | percentiles | 19.3 |
| Follow one parcel through the house | traces | 19.4 |
| Who gets a call at night? | good alarms | 19.5 |

---

### Lab 19.1 — The Green Lamp

Two questions sound alike and are not:

| Question | Name | If not |
|---|---|---|
| Are you still alive? | liveness | restart it |
| Can you take work right now? | readiness | send no visitors for the moment |

```java
boolean database = false;
boolean queue = true;
boolean dashboard = false;
boolean alive = true;
boolean ready = database && queue;
System.out.println("alive " + alive + ", ready " + ready);
System.out.println(ready ? "send visitors" : "wait, but do not restart");
```

The dashboard is only nice to have, so it does not count.

**Spring Boot has this built in.** Add `spring-boot-starter-actuator` to the `pom.xml`:

```xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
```

```text
# src/main/resources/application.properties
management.endpoint.health.probes.enabled=true
management.endpoints.web.exposure.include=health,metrics
```

```bash
curl localhost:8080/actuator/health/liveness
curl localhost:8080/actuator/health/readiness
```

Both answer `{"status":"UP"}`.

> [!mistake]
> Checking the database in the **liveness** probe. The database is away for a minute, and all your servers are restarted at the same time. That makes a small problem a big one.

> [!mistake]
> `exposure.include=*` on a public server. `/actuator/env` and `/actuator/heapdump` tell a stranger far too much.

**→ Challenge: Readiness Gate**

---

### Lab 19.2 — The Counter on the Machine

| Kind | Behaves like | Example |
|---|---|---|
| counter | only goes up | parcels booked |
| gauge | up and down | parcels in the queue |
| timer | how often and how long | time per request |

```java local
// src/main/java/office/BookingStats.java
package office;

import io.micrometer.core.instrument.*;
import org.springframework.stereotype.Component;

@Component
class BookingStats {
    private final Counter booked;
    private final Timer duration;

    BookingStats(MeterRegistry registry) {
        booked = Counter.builder("parcels.booked").description("booked parcels").register(registry);
        duration = Timer.builder("parcels.booking.time").register(registry);
    }

    <T> T measure(java.util.function.Supplier<T> work) {
        T result = duration.record(work);
        booked.increment();
        return result;
    }
}
```

In the controller you write `stats.measure(() -> service.book(body))`. The number appears under `/actuator/metrics/parcels.booked`. Requests, memory and threads are counted without any work from you.

**The chain in most companies:** Prometheus collects the numbers every few seconds, and Grafana draws the pictures.

**Error rate**, the number that everybody watches:

```java
int[] statuses = {200, 200, 503, 404, 200, 500};
int bad = 0;
for (int s : statuses) if (s >= 500 && s <= 599) bad++;
System.out.println(bad * 100 / statuses.length + "%");
```

404 is not counted. The caller asked for the wrong thing, and your server did its job.

> [!mistake]
> A customer number as a **tag** of a metric. Every new value makes a new line in the database of the metrics, and with a million customers it falls over. Use tags with few values, such as the city or the status.

**→ Challenge: Spot the Bug: Error Percentage**

---

### Lab 19.3 — "On Average" Says Little

```java
int[] ms = {10, 12, 11, 10, 970, 12, 11, 10, 13, 11};
Arrays.sort(ms);
System.out.println("average " + Arrays.stream(ms).sum() / ms.length);
System.out.println("median  " + ms[(50 * ms.length + 99) / 100 - 1]);
System.out.println("p95     " + ms[(95 * ms.length + 99) / 100 - 1]);
```

Nobody waited 107 milliseconds. Nine people waited about 11, and one waited nearly a second.

| Word | Means |
|---|---|
| median, p50 | half of the requests were at least this fast |
| p95 | 95 of 100 were at least this fast |
| p99 | the slowest hundredth begins here |

`(95 * n + 99) / 100` rounds up with whole numbers only. So there is no surprise from decimals.

> [!ivlothaan]
> Who opens a page with 20 requests meets the slowest 5% nearly every time. That is why companies watch p95 and p99, not the average.

> [!mistake]
> Taking the average of percentiles. The p95 of server A and the p95 of server B do not give the p95 of both. You need all the values again.

**→ Challenge: P95 Snapshot**

---

### Lab 19.4 — Follow One Parcel Through the House

Three tools, three questions:

| Tool | Answers |
|---|---|
| metrics | **is** something wrong? |
| traces | **where** is it slow? |
| logs | **what** exactly happened? |

A **trace** is the way of one request through all services. Each part of the way is a **span**, with start and end:

```java
String[] events = {"start api 0", "start stock 5", "end stock 95", "start mail 95", "end mail 100", "end api 102"};
Map<String, Integer> open = new HashMap<>();
for (String e : events) {
    String[] p = e.split(" ");
    int at = Integer.parseInt(p[2]);
    if (p[0].equals("start")) open.put(p[1], at);
    else System.out.println(p[1] + " took " + (at - open.remove(p[1])) + " ms");
}
```

The whole request took 102 ms, and 90 of them were spent in `stock`. Now you know where to look.

All services pass on the same trace number, in the header `traceparent`. The standard behind it is called **OpenTelemetry**, and it works across languages. In Spring Boot, `spring-boot-starter-opentelemetry` brings it in.

> [!try]
> Which span would you make faster first? And how fast could the request become if `stock` took no time at all?

**→ Challenge: Trace Pairs**

---

### Lab 19.5 — Who Gets a Call at Night?

An alarm that rings every night is switched off by the third week. So choose few alarms, and good ones:

| Alarm | Good? |
|---|---|
| "5% of requests have failed for 5 minutes" | yes, customers notice it |
| "the disk will be full in 4 hours" | yes, and there is still time |
| "processor at 90%" | rather not. Maybe everything is still fast |
| "one single error" | no, look at it in the morning |

**Only ring after several bad readings in a row**, so a short hiccup wakes nobody:

```java
int[] errorPercent = {0, 9, 0, 8, 7, 9, 0};
int streak = 0;
for (int i = 0; i < errorPercent.length; i++) {
    streak = errorPercent[i] > 5 ? streak + 1 : 0;
    if (streak == 3) System.out.println("alarm at minute " + i);
}
```

> [!ivlothaan]
> Watch what the **customer** feels: errors, waiting time, number of requests. Everything else is for finding the cause.

---

#### Go deeper: Monitoring

#### SLI, SLO and SLA

| Word | Means | Example |
|---|---|---|
| SLI | what you measure | share of good answers |
| SLO | what you want | 99.9% in 30 days |
| SLA | what you promised by contract | below 99.5% there is money back |

99.9% leaves about 43 minutes of trouble in 30 days. This is the **error budget**. If it is used up, the team repairs instead of building new things.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Liveness or readiness? | Liveness decides about a restart, readiness about new requests |
| Why p95 and not the average? | The average hides the few that wait very long |
| Counter or gauge? | A counter only rises, a gauge goes up and down |
| Logs, metrics or traces? | What happened, is something wrong, and where |

---

**→ Challenge: Chapter 19 Knowledge Check — Observability & Monitoring**

## Chapter 20 — Environments, Packaging & Tooling

> [!story] The first day
> A new helper starts today. In some offices the first week goes by with "ask Raj for the key" and "the scale only works if you press here". In Selvi's office there is a card on the door: three steps, and you can work.
> A good project has such a card. Somebody downloads it, types **one** command, and everything runs. The same tools then check each change, so that people can talk about ideas and not about spaces.

**What you will learn in this chapter:**

| Selvi's office | Java idea | Lab |
|---|---|---|
| The card on the door | one command, the same tools for all | 20.1 |
| Which version of what? | dependencies and version numbers | 20.2 |
| First the shelf, then the box | several modules, build order | 20.3 |
| Machines check the small things | formatting, checks, Git hooks | 20.4 |
| Your own shop | three practice steps on your PC | 20.10 |

---

### Lab 20.1 — One Command, the Same Tools for All

"It works on mine" often means: another Java, another Maven. So the project brings its own tools. In your project folder, type once:

```bash
mvn wrapper:wrapper
```

Commit the new files. From then on, everybody uses `./mvnw` (on Windows `mvnw.cmd`) and gets exactly the same Maven, even without installing one:

```bash
./mvnw verify
```

**The Java version** is a number in the `pom.xml`, `<java.version>21</java.version>`. Older numbers looked different: Java 8 calls itself `1.8`.

```java
static int major(String version) {
    String[] p = version.split("[._]");
    int first = Integer.parseInt(p[0]);
    return first == 1 ? Integer.parseInt(p[1]) : first;
}

for (String v : List.of("1.8.0_392", "17.0.9", "21.0.2")) {
    System.out.println(v + " -> " + major(v) + (major(v) >= 21 ? " ok" : " too old"));
}
```

With **SDKMAN** (Linux, Mac) you keep several JDKs and switch between them with `sdk use java`. On Windows, IntelliJ can download and choose a JDK for each project.

**Which settings are active** is decided by the profile, see Lab 15.2.

> [!mistake]
> A README with twenty steps. Nobody keeps it up to date. If a step can be a command, make it one.

**→ Challenge: JDK Floor**

**→ Challenge: Profile Choice**

---

### Lab 20.2 — Which Version of What?

Most version numbers have three parts, and each one makes a promise:

| Part | `2.4.7` | A higher number means |
|---|---|---|
| major | 2 | something may break |
| minor | 4 | new things, the old ones still work |
| patch | 7 | only repairs |

**Versions are not text:**

```java
System.out.println("2.10.0".compareTo("2.9.0") > 0);

int[] a = {2, 10, 0};
int[] b = {2, 9, 0};
int i = 0;
while (i < 2 && a[i] == b[i]) i++;
System.out.println(a[i] > b[i]);
```

As text, `1` comes before `9`, so 2.10 looks older than 2.9. Compare the parts as numbers, from left to right, until two differ.

**Where the versions come from.** In the `pom.xml` of Chapter 12 most dependencies have no version. The parent `spring-boot-starter-parent` knows a set that fits together. Such a list is called a **BOM**, bill of materials.

| Command | Shows |
|---|---|
| `./mvnw dependency:tree` | everything that is inside, also what others brought along |
| `./mvnw versions:display-dependency-updates` | what is out of date |

> [!mistake]
> Two libraries need different versions of a third one. Maven silently takes the one that is **closest** to your project. The result is `NoSuchMethodError` while running. `dependency:tree` shows who brought what.

**→ Challenge: Release Comparator**

---

### Lab 20.3 — First the Shelf, Then the Box

Large projects have several **modules**. A module can be built only when everything it needs is ready:

```java
Map<String, List<String>> needs = new TreeMap<>(Map.of(
    "app", List.of("api", "mail"),
    "api", List.of("core"),
    "mail", List.of("core"),
    "core", List.of()));
Set<String> done = new LinkedHashSet<>();
while (done.size() < needs.size()) {
    List<String> now = needs.keySet().stream()
        .filter(m -> !done.contains(m) && done.containsAll(needs.get(m))).toList();
    if (now.isEmpty()) {
        System.out.println("a circle, nothing can start");
        break;
    }
    System.out.println("build together: " + now);
    done.addAll(now);
}
```

`api` and `mail` do not need each other, so they can be built at the same time. Maven does this with `./mvnw -T 1C verify`.

> [!try]
> Let `core` need `app`. What does the program say, and why is there really no way out?

**Maven or Gradle?**

| | Maven | Gradle |
|---|---|---|
| File | `pom.xml` | `build.gradle.kts` |
| Style | fixed steps, everything looks alike | a program, very flexible |
| Speed | solid | faster in large projects, remembers more |
| You meet it in | most company backends | Android, large projects |

**→ Challenge: Build Dependencies**

---

### Lab 20.4 — Machines Check the Small Things

Nobody should have to discuss spaces in a review. **Spotless** formats all code in the same way. Add it to the `<plugins>`:

```xml
<plugin>
  <groupId>com.diffplug.spotless</groupId>
  <artifactId>spotless-maven-plugin</artifactId>
  <version>3.12.0</version>
  <configuration>
    <java>
      <googleJavaFormat>
        <style>AOSP</style>
      </googleJavaFormat>
      <removeUnusedImports/>
    </java>
  </configuration>
</plugin>
```

```bash
./mvnw spotless:apply    # repair everything
./mvnw spotless:check    # only complain, for the CI
```

| Tool | Finds |
|---|---|
| Spotless | wrong formatting |
| Checkstyle | broken naming and style rules |
| SpotBugs, Error Prone | typical bugs, such as a comparison with the wrong type |
| SonarQube | a report about everything, over months |

**A Git hook** runs before each commit. Save this as `.githooks/pre-commit`:

```bash
#!/bin/sh
./mvnw -q spotless:check test
```

Then type `git config core.hooksPath .githooks` once, and on Linux or Mac also `chmod +x .githooks/pre-commit`. If a check is red, there is no commit.

> [!mistake]
> Relying on the hook alone. Anyone can skip it with `--no-verify`. The real gate is the CI from Lab 15.4.

---

#### Go deeper: Tooling

#### From a JAR to a native program

**GraalVM** translates your program into machine code before it runs. It then starts in a fraction of a second and needs little memory. In return, the build takes minutes, and code that looks up classes while running needs extra settings.

#### Interview questions people really ask

| Question | Short answer |
|---|---|
| Why a wrapper? | Everyone and the CI use the same version of the build tool |
| What is a transitive dependency? | A library that one of your libraries brought along |
| What does the scope `test` mean? | Only for tests, it does not go into the JAR |
| What is a SNAPSHOT version? | A version in progress. It can change every day, so never release with one |

---

**→ Challenge: Chapter 20 Knowledge Check — Environments, Packaging & Tooling**

### Lab 20.10 — Local shop, validate an order

The local project uses a separate 20.10–20.12 series after 20.4. There are no missing prerequisites. The numbers preserve existing saved progress.

Download the [Java shop starter (ZIP)](./java/shop.zip), unzip it and open a terminal in the folder with `Shop.java`. Use a JDK 21 installation. Check with `java -version`. The starter includes the server and tests. Work on your own PC. The site does not receive your orders.

Run `java Shop.java 1`. The first assertion should fail because the starter returns zero for two units. Replace TODO 1 in `quantity` with a rule accepting exactly one digit from 1 through 9. Reject spaces, signs and leading zeros with 0. Run the same command again. Expect `PASS step 1`.

**→ Challenge: One to Twenty**

#### Go deeper: Check your code

```java local
if (!text.matches("[1-9]")) return 0;
return Integer.parseInt(text);
```

---

### Lab 20.11 — Reserve stock

Replace TODO 2 in `reserve`. Return 400 for a nonpositive amount and 409 if there is too little stock. Otherwise subtract the amount once and return 201. Start with five. After requests for two, four and three, predict the remaining stock after each request.

Run `java Shop.java 2`. Expect `PASS step 2`. If the exact-fit check fails, inspect whether the rejected request changed stock.

**→ Challenge: The Whole Order or Nothing**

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

**→ Challenge: The Reply That Got Lost**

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

---

## Chapter 20B — From Local Edit to Reviewed Release

> [!story] The build that only works on one laptop
> A teammate cannot reproduce yesterday’s release. Recreate the build from a clean folder, isolate a regression and hand over a change that somebody else can verify.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Reproduce a teammate’s run | IDE and terminal parity | 20B.1 |
| Resolve a conflict in a disposable repository | Git history and regression isolation | 20B.2 |
| Trace a dependency to the packaged JAR | Maven and Gradle builds | 20B.3 |
| Hand over the change | review, documentation and release evidence | 20B.4 |

---

### Lab 20B.1 — Reproduce a teammate’s run

Open the Chapter 20 shop in IntelliJ IDEA with the project SDK set to 21. Use a local exercise copy. Record the project root, classpath, main class, arguments and working directory in a run configuration. Create a matching debug configuration. An IDE may choose a different runtime from your terminal. Compare `java -version`, `javac -version` and the runtime printed by the build.

**Break it deliberately.** Start the unmodified kit with `java Shop.java 1`. Stop at quantity using a breakpoint. Step over parsing, inspect the caller, then navigate to the method implementation. Watch a valid quantity and blank text. Apply the Chapter 20 fix. Re-run the same command in a fresh terminal. Both should print PASS step 1.

**Refactor without editing every caller.** Use Find Usages before Rename. Extract the validation expression into one pure method. Let auto-import propose an import, then check the package. Generate a constructor and a test, inspect the diff and run code inspections. Save a live template for a repeated test arrangement only after the test passes. Use Find Action to discover the shortcut on your operating system.

**→ Challenge: Works on My Laptop**

---

### Lab 20B.2 — Resolve a conflict in a disposable repository

Use a new empty exercise directory, outside your existing repositories. Create `policy.txt` containing `limit=4`. Record this starting point and make two competing changes.

```bash
git init -b main
git add policy.txt
git commit -m "Set the starting parcel limit"
git tag practice-v1
git switch -c capacity
```

Change the line to `limit=8` and commit the tracked change with `git commit -am "Raise the van capacity"`. Switch back with `git switch main`. Change that same line to `limit=6` and commit it. Run `git merge capacity`. Inspect both sides with git status and git diff. If the tested safe maximum is six, keep that value and record the reason in the merge commit. Stage only the resolved file and finish the merge.

**Diagnose a regression.** Add three small commits in a straight line to the practice project, one of which breaks a repeatable test. Use `git bisect start`, `git bisect bad` and `git bisect good practice-v1` only if the test exists and passes on that tag. Mark each candidate good or bad and finish with `git bisect reset`. Keep the regression test. Use git revert on an ordinary offending commit to preserve shared history. Rebase replays local commits on a new base and changes their identities. Agree before rewriting shared history.

**→ Challenge: Find the First Broken Build**

---

### Lab 20B.3 — Trace a dependency to the packaged JAR

Use the Chapter 12 project or another local project with its wrapper. Match the project’s build system. A first build needs network access unless dependencies and distributions are cached. On Windows use mvnw.cmd or gradlew.bat.

```bash
./mvnw -version
./mvnw dependency:tree
./mvnw clean verify
```

```bash
./gradlew --version
./gradlew dependencies --configuration runtimeClasspath
./gradlew dependencyInsight --dependency jackson --configuration runtimeClasspath
./gradlew clean build
```

Identify one direct dependency and follow a transitive dependency along two paths. Record the selected version and why it won. Maven scopes such as test keep libraries out of normal runtime use. Gradle separates implementation, runtimeOnly and testImplementation. Plugins execute build steps. A dependency supplies classes. A wrapper pins the build distribution. Also pin toolchains, plugins and dependencies and avoid floating versions.

**Packaging drill.** Put application sources under src/main/java, resources under src/main/resources and tests under src/test/java. Move a dependency needed at startup to test scope in a practice copy. Predict whether compilation or startup fails first. Restore it, inspect the archive with `jar tf` and run the executable boot archive from target or build/libs using `java -jar`. A plain library archive need not contain a launch entry or its dependencies. For multiple modules build the root once and confirm the domain module can test without the HTTP adapter.

**→ Challenge: Which Version Wins?**

---

### Lab 20B.4 — Hand over the change

Draft a review for a teammate who has never run the service. Include the business rule, one before/after input, a failing regression, the fix, the compatibility risk and the rollback decision. Review the diff for unrelated formatting and accidental local configuration before sharing it.

**Write a small README.** Give the required JDK, first setup, clean build command, sample request, exact expected response and troubleshooting steps for an occupied port. Draw the request path from controller to repository. Use JavaDoc for a public method’s inputs, exceptions and guarantees. Save the endpoint contract and one error response next to the example.

**Independent checkpoint.** In a clean copy, follow only your instructions. Record the revision, build command, test count, artifact name and known limitations. Add a change log entry and a decision record comparing two implementation options. Ask another learner to reproduce a failure from the incident note. After a day, change the maximum quantity and list the smallest set of tests and documentation that must change.

**→ Challenge: Chapter 20B Knowledge Check — From Local Edit to Reviewed Release**

---

## Chapter 21 — From One Service to Reliable Messaging

> [!story] A parcel booked, a notification lost
> The booking service saved an order and stopped before sending its event. Decide what belongs in one transaction, where retries should occur and when a second service is worth operating.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Draw the smallest useful boundary | modular monolith and service ownership | 21.1 |
| Close the commit-to-publish gap | outbox, retries and deduplication | 21.2 |
| Choose the transport by replay needs | queues, logs and cache invalidation | 21.3 |
| Recover across service boundaries | sagas, consistency and incident evidence | 21.4 |

---

### Lab 21.1 — Draw the smallest useful boundary

Open the Chapter 12B workshop. Add a requirement to send a dispatch notice after a booking. Write a failure policy before selecting a framework. If the email provider is down, may stock still be reserved? Here the answer is yes, provided a durable notification obligation remains.

```text
HTTP adapter → Booking application → inventory + receipts
                                  → notification outbox
Relay → broker → notification worker → provider
```

**First design.** Keep modules in one deployable application. The booking module owns receipts. Inventory owns stock. A notification port accepts an immutable event. Give each module a public contract and keep repository details private. Test that notification code cannot silently rewrite a receipt. A local database transaction can still cover the reservation and the outbox.

**Second design.** Suppose notifications must scale separately during campaigns. Move the worker across a process boundary and let it own its delivery records. Keep a stable event contract. Record added failure paths for network partitions, stale schemas and unavailable consumers. An API gateway can route requests and apply shared limits. Discovery resolves changing service locations. Neither transfers responsibility for checking ownership of a business record.

**Decision task.** Write an architecture decision record with a measured bottleneck, two designs, ownership, on-call cost and a rollback plan. If there is no independent capacity, release or isolation requirement, keep the modules together. The next experiments can run on paper without installing a broker.

**→ Challenge: Who Owns the Table?**

---

### Lab 21.2 — Close the commit-to-publish gap

Run this crash simulation. The first relay attempt delivered a message and stopped before marking its row sent. The second publishes again. Predict the difference between message deliveries and business effects.

```java
import java.util.*;
List<String> outbox = new ArrayList<>(List.of("E7"));
List<String> broker = new ArrayList<>();
broker.add(outbox.get(0));
broker.add(outbox.remove(0));
Set<String> processed = new HashSet<>();
int notices = 0;
for (String event : broker) {
    if (processed.add(event)) notices++;
}
System.out.println(broker.size());
System.out.println(notices);
```

Two deliveries produce one effect in this process. Clear the set between deliveries to model a restart. Revisit why keeping an in-memory set cannot provide durable deduplication.

| Failure point | Durable state | Next safe action |
|---|---|---|
| Before booking commit | No receipt and no event | Retry the same request key |
| After commit, before publish | Receipt and pending outbox row | Relay the stored event ID |
| After publish, before sent marker | A duplicate may arrive | Consumer checks the original ID |
| After consumer commit, before acknowledgement | Effect and processed ID both exist | Acknowledge replay without repeating the effect |

**Implement the boundary.** Write the outbox row inside the reservation transaction. Store event ID, aggregate ID, sequence, type, schema version and payload. A relay claims a bounded batch, publishes, waits for the appropriate confirmation and records progress. Recover abandoned claims. In the consumer insert the ID into a uniquely constrained inbox and update local business state in one transaction. Acknowledge only after commit. An external email call is outside that transaction. Choose a provider idempotency key or a reconciliation procedure.

**Change the order.** Deliver versions 4, 6, 5 for the same parcel. Applying a full snapshot differs from applying a delta. Explain when to buffer a gap, fetch a snapshot or reject a stale update.

**→ Challenge: Replay the Outbox Once**

---

### Lab 21.3 — Choose the transport by replay needs

A driver wants an immediate price. An analyst wants yesterday’s events again. A worker wants one available task. Choose a different contract for each.

| Need | First experiment | Failure to demonstrate |
|---|---|---|
| Immediate quote | Synchronous HTTP with an explicit deadline | No response does not establish no work |
| Replayable history | Kafka topic partitioned by parcel ID | Ordering is scoped to a partition. Rewind an offset and see duplicates |
| Work distribution | RabbitMQ queue, manual acknowledgements and bounded prefetch | Stop a consumer before acknowledgement and observe redelivery |
| Frequently read status | Redis cache with a TTL and a versioned value | An old fill can overwrite a fresh value after invalidation |

**Reason about acknowledgement.** A RabbitMQ publisher confirm reports the broker side of publication. A consumer acknowledgement reports processing from the consumer’s perspective. For Kafka compare committing an offset before the effect with committing afterward. One order risks loss, the other repeat delivery. Neither alone includes an arbitrary external database update.

**Repair a poison message.** Feed version 99 to a worker that understands version 1. Preserve the event ID and failure reason, isolate it after bounded attempts and alert on age and count. Test a corrected consumer on a copy before replay. Keep the original key on replay. Avoid a tight requeue loop.

**→ Challenge: Lost or Twice?**

<details>
<summary>Contract evolution experiment</summary>

Add an optional hub field. Run the old consumer with the new payload, then the new consumer with yesterday’s payload. Supply a documented default only where the meaning remains correct. Changing weight units under the same field name can silently corrupt a valid number. Publish an explicit new unit and plan the migration.

</details>

---

### Lab 21.4 — Recover across service boundaries

A booking reserves stock, requests a courier and then confirms delivery. A courier timeout leaves the result unknown. Draw states RESERVED, COURIER_PENDING, CONFIRMED and RELEASED. Allow one transition per state and record the command ID before retrying.

**Paper drill.** The courier accepted the request but its response disappeared. Query by the same key before compensating. If definitively rejected, release the reservation exactly once. If unknown, keep the operation pending and surface it for reconciliation. A saga coordinates local transactions and compensating actions. Compensation is a new business action and can fail too.

**Partition drill.** When the stock owner is unavailable, do not promise the final item from a stale replica. For a read-only tracking page show the last known location with a timestamp. The two requests have different consistency and availability requirements.

**Observe the system.** Propagate a trace context and a correlation ID through the request, outbox and worker. Track pending age, queue depth, deduplicated events, delivery attempts, p95 latency and reconciliation count. Keep customer IDs out of metric labels. Explain which signal would reveal a stopped relay before customers report missing messages.

**Independent checkpoint.** Draw a trace of one duplicate after restart. Hand a teammate the inbox rows and two timestamps. They should be able to tell why an effect occurred once and whether notification delivery is still uncertain. Continue to Chapters 22–24 for three independent submissions.

**→ Challenge: Chapter 21 Knowledge Check — From One Service to Reliable Messaging**

---

## Chapter 22 — Independent Core Java Application

> [!story] The night shift has three files named final. Which one paid the drivers?
> Build a deterministic manifest reconciler from a blank directory. Another shift must be able to reproduce your report from the same input.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Write the contract before the parser | input grammar and acceptance criteria | 22.1 |
| Separate decisions from file handling | records, validation and aggregation | 22.2 |
| Make the report reproducible | failure recovery and tests | 22.3 |
| Submit the reconciliation evidence | independent project checkpoint | 22.4 |
| Change the rule after a week | transfer and regression design | 22.5 |

---

### Lab 22.1 — Write the contract before the parser

Use JDK 21 locally. Build a CLI named `Manifest` that takes an input path and an output path. Create a UTF-8 fixture called `shift.txt` with these exact lines. There is no header, escaping, trimming or quoting.

```text
007|N|120
7|S|80
007|N|120
03|N|0
03|N|40
09|W|90
10|S|
bad
```

One physical line represents one attempt. Split on the literal pipe and keep trailing empty fields. Reject in this order, stopping at the first reason.

1. `SHAPE` for anything other than three fields, including a blank line.
2. `ID` unless the identifier is one to twelve ASCII digits. Keep the text.
3. `ZONE` unless the destination is N or S.
4. `GRAMS` unless the weight is one to five ASCII digits with value 1 through 50000.
5. `DUP` if that ID has already been **accepted** anywhere in this run.

A final newline terminates the last row. An empty file contains zero rows. Accept up to one million rows. Use long totals. Before coding, draw the set and north total after each of the first five rows. Why could a valid delivery vanish if the parser records a key too soon?

**→ Challenge: The First Reason Wins**

---

### Lab 22.2 — Separate decisions from file handling

Start with a pure decision on a single row. A record such as `Parcel(String id, String zone, int grams)` can carry success. A reason enum carries failure. Give the caller the line number so the parser never has to print. Keep one set for the whole run and two counters per zone.

Try this smaller experiment. Predict both lengths before running. A pipe is a regex operator, so use a character class to treat it literally.

```java
String row = "10|S|";
System.out.println(row.split("[|]").length);
System.out.println(row.split("[|]", -1).length);
```

The first result is 2. The second is 3. Discarding the last field turns a weight problem into a structural error. Now replace the row with `"||"`. Which reason wins?

Implement validation first, then accumulation, then file access. A list of all input lines is unnecessary. If rejections dominate, stream them to a temporary file and copy them below the two totals when assembling the report. Explain why the set still grows with the number of unique parcels.

**→ Challenge: Spot the Bug: Reconcile a Shift**

---

### Lab 22.3 — Make the report reproducible

Compile with `javac --release 21 Manifest.java` and run `java Manifest shift.txt report.txt`. Produce UTF-8 with LF line endings, one final LF and no timestamp. Each summary is zone, accepted count and total grams. Rejections follow in source order.

```text
N|2|160
S|1|80
3|DUP
4|GRAMS
6|ZONE
7|GRAMS
8|SHAPE
```

Run twice and compare bytes. An empty file still produces both summaries with zeros. Test 50000, 50001, a blank row in the middle, a non-ASCII digit, and two valid rows with the same ID in different zones. Generate 50000 distinct northern IDs with 50000 grams each. The answer is 2500000000. Explain the failure if the accumulator is an int.

Reject identical input and output paths, including aliases to an existing file. On unreadable input or publication failure, exit nonzero and leave the previous report intact. Use Chapter 9B's same-directory temporary file technique, close it before moving and fail clearly if atomic replacement is unavailable. Inject a failure before the move and check that a sentinel report survives. Clean up temporary files on failure.

**→ Challenge: The Same Report, Byte for Byte**

---

### Lab 22.4 — Submit the reconciliation evidence

Close the walkthrough. Rebuild and run from a fresh directory using only the commands in your README. Include your source, fixture generator, executable tests, sample report and an explanation of one rejected design. This is a local self-check. The website cannot inspect your files.

Award five points for each demonstrated result.

- Both exact reports and rejection precedence pass.
- Leading zeros, duplicates across zones and the large total pass.
- Repeated runs match and a forced write failure preserves the previous report.
- A second person can rebuild, run the tests and explain the memory bound from your notes.

Mark this lab complete after all four demonstrations. Record any missing evidence as a specific failing test. Passing the short exercise alone does not certify the application.

**→ Challenge: Where Do They Differ?**

---

### Lab 22.5 — Change the rule after a week

Without reopening the parser, write a test for a second depot where IDs are unique only within each zone. Use `01|N|4`, `01|S|6` and `01|N|7`. The new report accepts two and rejects line 3. The original policy accepts only one.

Select the policy at the application boundary. A composite key record gives field-wise equality. Explain what would go wrong if you concatenated unrestricted text fields without a separator. Run both policies against the original suite and document exactly which assertions change.

**→ Challenge: Chapter 22 Knowledge Check — Independent Core Java Application**

---

## Chapter 23 — Production-Oriented Backend Application

> [!story] A confirmation disappears after the last box leaves the shelf. The client retries.
> Build a local reservation API that survives overlapping buyers, lost replies and a process restart. Show exactly where its guarantees end.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Design from the client inward | HTTP contracts and test fixtures | 23.1 |
| Make two buyers collide | transactions and concurrent integration tests | 23.2 |
| Restart between commit and reply | persistence, migrations and operability | 23.3 |
| Hand over a deployment rehearsal | independent service checkpoint | 23.4 |
| Change the ownership model | tenant isolation and design review | 23.5 |

---

### Lab 23.1 — Design from the client inward

Extract the [reference workshop](./java/reservation.zip) in a separate directory. Read `DeskClientLab.java` before looking at the server. Start your own JDK 21 project in a clean directory. Use Chapters 10B and 12B for the Spring Boot and JDBC setup. Keep the API on `127.0.0.1:8081`. GitHub Pages serves the lessons. You run the server locally.

Begin with a single product BOX and one unit. Accept `POST /reservations` with an `Order-Key` header containing 1 to 64 ASCII letters, digits, underscores or hyphens and a JSON body such as `{"quantity":1}`. Require a positive integer. For validly shaped requests return JSON with fields `id` (the key) and `status`. Predict the five sequential responses before starting the client.

| Key | Quantity | HTTP | Status | Remaining |
|---|---|---|---|---|
| A | 1 | 201 | reserved | 0 |
| A | 1 | 200 | reserved | 0 |
| A | 2 | 409 | key-reused | 0 |
| B | 1 | 409 | sold-out | 0 |
| B | 0 | 400 | invalid | 0 |

Start your service on a fresh database. From the workshop folder run `java -ea DeskClientLab.java`. Its assertions check status codes. Write your own tests for response bodies, missing headers, malformed JSON and invalid quantities, including fractional input. Configure strict decoding so 1.5 cannot silently reserve one unit.

**→ Challenge: The Lost Reservation Reply**

---

### Lab 23.2 — Make two buyers collide

Write down the invariant before choosing an isolation level. With no replenishment, remaining stock plus the sum of committed quantities must equal opening stock, and remaining stock must never be negative.

Try a broken version in a disposable test first. Two connections each read stock 1. Each writes 0 and inserts a different receipt. The stock column looks plausible. **Count the receipts.** The invariant now reads 0 + 2 = 1, which is false.

Protect the order key with a database uniqueness constraint. Claim the key and conditionally decrement stock in the same transaction. Use an update predicate like `WHERE sku = ? AND remaining >= ?`. A zero update count must roll back the key claim. Handle the specific key conflict outside the failed transaction and read the winning record in a fresh one. Do not classify an unrelated constraint error as a replay.

Use a start gate with two worker threads and independent connections. Release both before either request is awaited. Bound the waits and shut down the workers. Repeat with a fresh database per test.

- Different keys for the last unit must yield one 201 and one sold-out 409.
- Equal keys and quantities must yield one 201 and one replay 200.
- Throw after decrement and before commit. Assert stock 1 and zero receipts, then retry successfully.

Read the rows from a separate transaction after both workers finish. Explain why a unit test with a mocked repository cannot prove these properties.

**→ Challenge: Left Plus Sold**

---

### Lab 23.3 — Restart between commit and reply

The workshop uses in-memory H2. Prove the limitation by restarting it after a sale. For your project choose a persistent local database, for example file-backed H2. Keep the data file outside build output. Apply a versioned migration once to create tables and seed BOX. Disable startup scripts that reset stock. Record the database engine and version beside your test results.

On a fresh store send A, discard the successful response, stop the service and restart using the same database path. Send A again. Expect 200, one receipt and stock 0. Run the workshop client only against a **fresh** store when testing the full sequence.

Now add a nullable request reference with a second migration. Back up a stopped local database. Start the old binary against a copy of the upgraded schema and retest the replay. If it cannot read the schema, block rollback until you have a compatible build. Restoring an earlier backup would discard later reservations.

Log a generated request ID, outcome and elapsed time. Count new bookings separately from replays. Force a connection failure in a disposable test and verify a temporary error response without stack traces or secrets. Document why this single-user exercise still needs identity, access checks, capacity testing and operational review before public use.

**→ Challenge: Run Each Change Once**

---

### Lab 23.4 — Hand over a deployment rehearsal

Package the service and reconstruct it on loopback from the README with no IDE. Provide source, migrations, test commands, a diagram of transaction boundaries and a short incident procedure for a client reporting a lost reply. Keep private data and credentials out of the bundle.

Score each demonstration out of five, giving full credit only with reproducible evidence.

- HTTP contract including body checks and rejection cases.
- Both concurrent histories and a forced rollback with exact database counts.
- Restart replay, compatible migration and a rehearsed rollback decision.
- A fresh build and a trace that distinguishes an internal failure from sold-out stock.

Mark complete at 20/20. Use the local logs and assertions for this self-check. The browser exercise checks one decision in isolation.

**→ Challenge: Read Your Own Log**

---

### Lab 23.5 — Change the ownership model

One week later the same key can arrive from two authenticated shops. Write the failing integration test first. With two units available, both shops may reserve using A. Each shop's replay must read only its own receipt. A request claiming another shop in its JSON must never select the tenant.

Derive the scope from verified identity. Change the constraint and every lookup together to use `(shop_id, order_key)`. Decide how to assign older rows before making the new column mandatory. Explain why retaining a global unique key would still block the second shop, even with a correctly scoped read.

**→ Challenge: Chapter 23 Knowledge Check — Production-Oriented Backend Application**

---

## Chapter 24 — Performance Investigation and Incident Response

> [!story] The depot processes the same volume every minute. By lunch each minute takes longer.
> Reproduce a slowdown on a local JVM, test competing explanations, repair the cause and write a report another engineer can verify.

**What you will learn in this chapter:**

| At the office | Java idea | Lab |
|---|---|---|
| Take the first incident call | impact, hypotheses and containment | 24.1 |
| Reproduce on a fixed workload | operation counts and profiling | 24.2 |
| Prove the smallest safe repair | complexity and regression tests | 24.3 |
| Deliver a blameless incident report | independent incident checkpoint | 24.4 |
| Reopen the case a week later | out-of-order events and retention | 24.5 |

---

### Lab 24.1 — Take the first incident call

A shift supervisor reports that label reconciliation is falling behind. A batch contains 2000 scans of 1000 labels. Each label counts once per batch. Tomorrow the same labels may return. The service has no requirement to keep individual scans after a batch closes.

Before running the reproduction, make an incident log with four columns for time, observation, hypothesis and next test. Rank three explanations. A slow remote call suggests blocked threads. Growing retained state suggests an increasing live set after collection. Repeated searches suggest increasing CPU work per equally sized batch. What evidence would make you abandon each theory?

For a live queue you would first protect incoming work. Pause new dispatch if the input remains durable, record the last committed batch and assess the backlog. Do not acknowledge unfinished work. This lab uses generated data on your own machine. There is no live queue.

**→ Challenge: Which Theory Survives?**

---

### Lab 24.2 — Reproduce on a fixed workload

Save this as `IncidentLab.java`. Compile with `javac --release 21 IncidentLab.java` and run `java -ea IncidentLab 8`. The program deliberately retains history. Read the counters before profiling.

```java local
// IncidentLab.java
import java.util.*;

class IncidentLab {
    record Scan(int batch, int id) {}
    static final List<Scan> history = new ArrayList<>();
    static long probes;

    static boolean first(Scan scan) {
        for (Scan old : history) {
            probes++;
            if (old.equals(scan)) return false;
        }
        history.add(scan);
        return true;
    }

    public static void main(String[] args) {
        int batches = args.length == 0 ? 8 : Integer.parseInt(args[0]);
        if (batches < 1 || batches > 64) throw new IllegalArgumentException();
        int accepted = 0;
        for (int b = 0; b < batches; b++) {
            long start = probes;
            for (int i = 0; i < 2000; i++)
                if (first(new Scan(b, i % 1000))) accepted++;
            System.out.println(b + " " + history.size() + " " + (probes - start));
        }
        System.out.println("accepted=" + accepted);
        assert accepted == batches * 1000;
    }
}
```

Columns are zero-based batch, retained entries and comparisons for that batch. Batch 0 prints `0 1000 1000000`. Unique arrivals do 0 through 999 comparisons. Repeats do 1 through 1000. Every later batch adds 2000 searches past each previous block of 1000. Predict batch 7 before scrolling.

For a longer sample use `java -ea -XX:StartFlightRecording=filename=before.jfr,settings=profile IncidentLab 32` on JDK 21. Run `jfr summary before.jfr` and `jfr print --events jdk.ExecutionSample before.jfr`. Look for application frames in sampled stacks. Short runs can have few samples. Report that uncertainty. A retained-entry counter measures references in this list, not total heap bytes.

**→ Challenge: Count, Do Not Guess**

---

### Lab 24.3 — Prove the smallest safe repair

Batch 7 prints `7 8000 15000000`. The run accepts 8000. Doubling batches from 8 to 16 doubles useful work but increases total comparisons from 64 million to 256 million. The static list keeps every old scan reachable, and each new search traverses those older batches. More heap leaves the comparisons unchanged.

Start with a characterization test using two batches of `[7, 8, 7]`. Expect four total. Also test zero scans, one label repeated and disjoint batches. Make two separate changes so you can attribute the effects.

1. Scope the list to one batch. Pass it into the method. Peak entries stay at 1000 and comparisons stay at one million per full batch. Check the accepted count again.
2. Use a fresh `HashSet<Integer>` per batch. Let the result of `add` decide whether to count the scan. Count set insertion **attempts**, including repeats. There are 2000 per full batch. One call can perform several comparisons. Do not report a set call as one equality comparison.

Replay the same sizes on the same JDK, machine and JVM settings. Check the totals before collecting timings. Record warm-up policy, five independent runs, median and range. Capture a second recording with the same settings and a new filename. If a fast run yields no samples, state the limitation and rely on the deterministic counts for work growth. See Chapter 11B for profiling techniques.

**→ Challenge: Bound the Scanner History**

---

### Lab 24.4 — Deliver a blameless incident report

Write a one-page report. Include the user-visible symptom, a timeline separating observations from hypotheses, the retaining path, the cost of each search and why the fixture rules out network delay. Mark any simulated times as such. Attach commands and before/after tables.

Give five points for each item you can reproduce locally.

- Exact baseline counters and accepted totals at two workload sizes.
- A stack sample or a documented sampling limitation plus deterministic growth evidence.
- Tests for within-batch duplicates and cross-batch reuse, with bounded state after the fix.
- A recovery plan covering backlog drain, alert thresholds, ownership and rollback.

Mark complete at 20/20. Describe a staged rollout that compares counts side by side before switching readers. Stop on any mismatch. Keep one writer responsible for acknowledgements so the comparison cannot double-apply side effects. Name the alert that would reveal recurrence.

**→ Challenge: Side by Side Before the Switch**

---

### Lab 24.5 — Reopen the case a week later

A scanner now sends late duplicates for either of the last two completed batches. Construct a failing sequence with batches 5, 6 and a repeat of 5. A fresh set per request would count the late duplicate again.

Design a bounded window keyed by explicit batch identity. Specify who closes a batch, which IDs remain available, when to evict them and how to route anything older for reconciliation. Explain why two retained batches alone do not bound memory unless batch size is also bounded. Write tests at the eviction boundary. If a restart can occur within the window, decide which state must survive it.

**→ Challenge: Chapter 24 Knowledge Check — Performance Investigation and Incident Response**
