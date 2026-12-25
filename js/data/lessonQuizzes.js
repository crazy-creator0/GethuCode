/**
 * The knowledge checks at the end of a lesson chapter, by lesson id (see js/data/lessons.js).
 *   after   number of the chapter, counted by the "## " headings of the lesson file, starting at 1
 *   topic   words that this chapter must contain. When a lesson is rewritten and its chapters move,
 *           tests/lesson-quizzes.test.js fails here instead of asking about something not taught yet.
 */
export const LESSON_QUIZZES = {
  java: [
    {
      after: 1, q: "What does this print?\n\n```java\nString a = \"A7\";\nString b = new String(\"A7\");\nSystem.out.println(a == b);\nSystem.out.println(a.equals(b));\n```",
      options: ["true, then true", "true, then false", "false, then true", "It does not compile"],
      answer: 2,
      explanation: "== asks whether it is the same object, equals asks whether it is the same text. Compare text with equals."
    },
    {
      after: 1, q: "What is `(int) 9.99`?",
      options: ["9", "10", "9.99", "It does not compile"],
      answer: 0,
      explanation: "A cast to int cuts the decimals off. It does not round. For rounding use Math.round."
    },
    {
      after: 1, q: "When does Java find the mistake in `int n = \"twelve\";`?",
      options: ["When that line runs", "Before the program starts", "When n is printed", "Never"],
      answer: 1,
      explanation: "The compiler checks all types first. Nothing runs until every promise about types is kept."
    },
    {
      after: 2, q: "What does this print?\n\n```java\nint kg = 3;\nif (kg <= 25) {\n    System.out.println(\"large\");\n} else if (kg <= 5) {\n    System.out.println(\"small\");\n}\n```",
      options: ["small", "large and small", "nothing", "large"],
      answer: 3,
      explanation: "The first question that fits wins. 3 <= 25 is true, so the second question is never asked. Put the narrow case first."
    },
    {
      after: 2, q: "Which part of `for (int i = 0; i < 5; i++)` runs after every lap?",
      options: ["int i = 0", "i++", "i < 5", "All three"],
      answer: 1,
      explanation: "The start runs once, the question before each lap, and the step after each lap."
    },
    {
      after: 2, q: "Why is `n > 0 && 100 / n > 5` safe when n is 0?",
      options: ["Java stops at the first false", "100 / 0 is 0 in Java", "&& asks the right side first", "It is not safe"],
      answer: 0,
      explanation: "With && Java stops as soon as the answer is clear. n > 0 is false, so 100 / n is never worked out."
    },
    {
      after: 3, q: "What happens?\n\n```java\nint[] a = {1, 2, 3};\nint[] b = a;\nb[0] = 99;\nSystem.out.println(a[0]);\n```",
      options: ["It prints 1, because b is a copy", "It prints 0", "It prints 99", "It crashes"],
      answer: 2,
      explanation: "b = a does not copy the array. Both names point to the same one. Use Arrays.copyOf for a real copy."
    },
    {
      after: 3, q: "The key \"glue\" is not in the map. What does `stock.getOrDefault(\"glue\", 0)` give?",
      options: ["null", "It crashes", "\"glue\"", "0"],
      answer: 3,
      explanation: "getOrDefault gives the second value when the key is missing. A plain get would give null."
    },
    {
      after: 3, q: "You ask \"have I seen this name before?\" a million times. What do you use?",
      options: ["ArrayList", "HashSet", "An array", "String"],
      answer: 1,
      explanation: "A HashSet finds a value in one step. A list has to look at every item."
    },
    {
      after: 4, q: "What is the difference between `map` and `filter`?",
      options: ["map changes each item, filter keeps or drops it", "map keeps or drops, filter changes", "There is no difference", "filter sorts the items first, map leaves the order"],
      answer: 0,
      explanation: "filter asks a yes or no question. map turns every item into something else, so the number of items stays the same."
    },
    {
      after: 4, q: "What does `list.stream().filter(x -> x > 1);` print or return on its own?",
      options: ["A new list", "The filtered items are printed, one in each line", "Nothing happens without an end operation", "It changes the list"],
      answer: 2,
      explanation: "A stream is lazy. It starts to work only when an end operation such as toList(), count() or forEach asks for a result."
    },
    {
      after: 4, q: "A search may find nothing. Which way is safe?",
      options: ["result.get()", "result.orElse(0)", "result == null", "(int) result"],
      answer: 1,
      explanation: "An Optional may be empty. orElse gives your fallback, while get() crashes on an empty box."
    },
    {
      after: 4, topic: 'Optional', q: 'What is the idiomatic Java way to safely handle a chain of method calls that could each return null?',
      options: ['Wrap every call in try/catch', '`Optional.map()` for each step, with a default at the end', 'Add null checks with `if (x != null)` at every step', 'Mark methods as `@NonNull`'],
      answer: 1,
      explanation: 'Optional chaining with `.map()` lets you express "do this if present, skip if absent" without nested null checks. `Optional.ofNullable(user).map(User::getAddress).map(Address::getCity)` — if any step returns null, the result is an empty Optional instead of an NPE.'
    },
    {"after":5,"q":"Why does the recursive call use i + 1?","options":["It moves closer to the base case","It shares one index across calls","It sorts the array"],"answer":0,"explanation":"One fewer parcel remains on each call. Returning at the array length prevents an invalid read."},
    {"after":6,"q":"What must be true for this binary search?","options":["All prices differ","Prices are sorted ascending","Length is even"],"answer":1,"explanation":"Discarding half the range depends on sorted order. Duplicates are allowed."},
    {"after":7,"q":"What does this print?\n\n```java\nstatic int f(int... n) { return n.length; }\nSystem.out.println(f());\n```","options":["It does not compile","null","0","1"],"answer":2,"explanation":"With no values, a varargs input is an empty array, not null."},
    {"after":7,"q":"What does this print?\n\n```java\nIntUnaryOperator a = p -> p - 20;\nIntUnaryOperator b = p -> p * 2;\nSystem.out.println(a.andThen(b).applyAsInt(100));\n```","options":["160","180","80","200"],"answer":0,"explanation":"andThen runs a first: 100 - 20 is 80, and then 80 * 2 is 160. With compose it would be 180."},
    {"after":7,"q":"Why does this not compile?\n\n```java\nint rate = 3;\nIntUnaryOperator p = kg -> kg * rate;\nrate = 5;\n```","options":["A lambda cannot use numbers","rate gets a second value","p needs a return","rate must be static"],"answer":1,"explanation":"A lambda copies the local variable, so the variable must keep its first value."},
    {"after":8,"q":"What does this print?\n\n```java\nclass Drawer { int cash = 100; }\nDrawer a = new Drawer();\nDrawer b = a;\nb.cash = 5;\nSystem.out.println(a.cash);\n```","options":["100","0","It does not compile","5"],"answer":3,"explanation":"There is only one new, so there is one drawer with two names."},
    {"after":8,"q":"A class has equals but no hashCode. What goes wrong?","options":["It does not compile","println stops working","A HashSet may not find an equal object","== returns true for all objects of this class"],"answer":2,"explanation":"HashSet looks in the place that hashCode names. Two equal objects with different hash codes are searched for in different places."},
    {"after":8,"q":"A Ticket variable holds a StudentTicket. Both classes have price(). Which one runs?","options":["The one in StudentTicket","The one in Ticket","Both","It does not compile"],"answer":0,"explanation":"The object decides, not the type of the variable. This is polymorphism."},
    {"after":9,"q":"What does this print?\n\n```java\nObject o = null;\nSystem.out.println(o instanceof String);\n```","options":["It crashes","false","true","null"],"answer":1,"explanation":"null is never an instance of anything, so the question is safe."},
    {"after":9,"q":"A method only reads numbers from a list. Which input accepts both a List<Integer> and a List<Double>?","options":["List<Number>","List<Object>","List<? super Number>","List<? extends Number>"],"answer":3,"explanation":"A List<Integer> is not a List<Number>. With ? extends Number, the list may hold any kind of Number, and you can read from it."},
    {"after":9,"q":"Why leave out default in a switch over a sealed type?","options":["The compiler can then point at a missing case","It is faster, because Java can then skip all other cases","default is not allowed","It saves memory"],"answer":0,"explanation":"The compiler knows all the kinds. A default would hide a new one that you forgot to handle."},
    {"after":10,"q":"What does this print?\n\n```java\ntry {\n    System.out.print(\"A\");\n    Integer.parseInt(\"4x\");\n    System.out.print(\"B\");\n} catch (NumberFormatException e) {\n    System.out.print(\"C\");\n} finally {\n    System.out.print(\"D\");\n}\n```","options":["ABCD","ACD","AC","AD"],"answer":1,"explanation":"parseInt fails, so B is skipped. The catch prints C, and finally always runs."},
    {"after":10,"q":"Where do you start reading a long stack trace?","options":["At the first line","At the last \"Caused by\"","In the middle","At the line with the longest name"],"answer":1,"explanation":"The last \"Caused by\" is the real problem. From there, look for the first line with your own file name."},
    {"after":10,"q":"Which problem is worth trying again automatically?","options":["The text \"4x\" is not a number","The weight is negative","The network did not answer","A name is null"],"answer":2,"explanation":"Only a problem that can fix itself is worth another try. A wrong input is still wrong the fifth time."},
    {"after":11,"q":"The file already has ten lines. What does Files.writeString(p, \"hi\") do?","options":["Adds hi at the end","Throws an error","Adds hi at the start","Replaces everything with hi"],"answer":3,"explanation":"writeString replaces the file. To add to the end, hand in StandardOpenOption.APPEND."},
    {"after":11,"q":"What is \"a.b\".split(\".\").length?","options":["0","2","1","3"],"answer":0,"explanation":"In a regular expression the dot means any character, so everything is a border and only empty pieces are left. Write split(\"\\\\.\")."},
    {"after":11,"q":"You need to count the ERROR lines in a 5 GB log. What fits?","options":["Files.readString","Files.readAllLines and a loop over the list","Files.lines inside try ( ... )","new Scanner(args[0])"],"answer":2,"explanation":"Files.lines reads line by line, so the file does not have to fit into memory. The try closes it."},
    {"after":12,"q":"What protects a query against SQL injection?","options":["Removing all quotes from the text by hand","A PreparedStatement with ? and setString","A longer password","An index"],"answer":1,"explanation":"The database receives the SQL and the value separately, so the value can never become a command."},
    {"after":12,"q":"UPDATE ... WHERE id = 7 AND version = 1 changes 0 rows. What is the likely reason?","options":["Someone saved the row before you","The database is full","The table has no index","The connection is too slow"],"answer":0,"explanation":"The version has moved on, so somebody was faster. Read the row again and decide."},
    {"after":12,"q":"You load 100 customers and then ask each one for its parcels. How many queries run?","options":["1","2","100","101"],"answer":3,"explanation":"One query for the list and one for each customer. This is the N+1 problem. One query with a join fixes it."},
    {"after":13,"q":"The rule says \"free from 500 rupees\". Which three values test it best?","options":["0, 100, 1000","499, 500, 501","500, 500, 500","1, 2, 3"],"answer":1,"explanation":"Bugs live at the edges, so test the limit, one below and one above."},
    {"after":13,"q":"All lines of a method ran during the tests. What does this prove?","options":["The method is correct","The tests are good","Only that the lines ran","That there are no edge cases"],"answer":2,"explanation":"Coverage shows what was not tested. It does not say whether the answers were checked."},
    {"after":13,"q":"Why does assertThrows take a lambda?","options":["Because it must run the code itself and catch the error","Because a lambda is faster than a normal method in a test","To skip the test","To hide the message"],"answer":0,"explanation":"If you called the method directly, the exception would fly past before assertThrows could look at it."},
    {"after":14,"q":"A request is well formed, but there is not enough stock. Which status code fits?","options":["400","409","404","500"],"answer":1,"explanation":"The request makes sense, it just does not fit the current state. That is a conflict, 409."},
    {"after":14,"q":"Every address of a new Spring Boot app gives 404. What do you check first?","options":["Whether another program already uses the port 8080","The Java version","Whether the controller lies below the package of the main class","The database"],"answer":2,"explanation":"Spring searches for classes only in the package of the main class and below."},
    {"after":14,"q":"The rules @NotBlank and @Min are on the record, but wrong data still gets in. What is missing?","options":["@Valid in front of the parameter","@Service on the record","A constructor","@Autowired"],"answer":0,"explanation":"The rules are only checked when the controller asks for it with @Valid."},
    {"after":15,"q":"Why does count++ go wrong with two threads?","options":["Integers are too small","Java forbids it","++ is too slow, so the second thread comes too early","It is three steps: read, add, write"],"answer":3,"explanation":"Both threads can read the same old value, and then one of the two additions is lost."},
    {"after":15,"q":"A loop calls submit(job).get() for ten jobs that each take a second. How long does it take?","options":["About 10 seconds","About 1 second","It never ends","About 5 seconds"],"answer":0,"explanation":"get() waits right after each job, so nothing runs together. Hand in all jobs first, then collect the results."},
    {"after":15,"q":"What are virtual threads good for?","options":["Calculating faster","Many tasks that mostly wait","Replacing the database","Avoiding every race condition"],"answer":1,"explanation":"They cost almost nothing while they wait. The processor does not get more cores."},
    {"after":16,"q":"Only the server has news, such as a progress bar. What is the simplest fit?","options":["WebSocket","Polling every 10 ms","Server-sent events","E-mail"],"answer":2,"explanation":"SSE goes from server to client over normal HTTP and reconnects by itself."},
    {"after":16,"q":"You have confirmed up to 3. Messages 5 and 6 arrive. What may you confirm?","options":["3","5","6","4"],"answer":0,"explanation":"Number 4 is missing, and a confirmation promises that everything before it is there."},
    {"after":17,"q":"A logged-in user opens the receipt of somebody else. Which code fits?","options":["401","200","403","500"],"answer":2,"explanation":"We know who it is, but they may not see it. 401 would mean: please log in."},
    {"after":17,"q":"What can anyone do with a JWT they have seen?","options":["Change the name inside","Read what is inside","Nothing at all","Find out the secret"],"answer":1,"explanation":"The content is only encoded, not encrypted. The signature prevents changes, not reading."},
    {"after":17,"q":"Which one is right for storing passwords?","options":["SHA-256","Base64","MD5","BCrypt"],"answer":3,"explanation":"BCrypt is slow on purpose and adds a salt. The others are fast or can be reversed."},
    {"after":18,"q":"Why is pom.xml copied before the source code in the Dockerfile?","options":["So the layer with the libraries can be reused","Because Maven demands it: it reads pom.xml before all else","To hide the code","To make the image public"],"answer":0,"explanation":"Code changes often, libraries rarely. From the first changed layer on, everything is built again."},
    {"after":18,"q":"SERVER_PORT=80 is set, and application.properties says 8080. Which port is used?","options":["8080","It does not start","80","Both"],"answer":2,"explanation":"The environment wins over the file, so the same JAR can run anywhere."},
    {"after":18,"q":"Inside a container, what does localhost mean?","options":["Your PC","The database","The Docker server","The container itself"],"answer":3,"explanation":"Every container has its own localhost. Reach the others by their service names, such as db."},
    {"after":19,"q":"What does fetch do when the server answers 500?","options":["It throws an error","It succeeds, and res.ok is false","It tries again","It returns null"],"answer":1,"explanation":"fetch fails only when there is no answer at all. Always check res.ok."},
    {"after":19,"q":"Where do you repair a CORS problem?","options":["In the frontend code","In the database","In the browser settings of each visitor","On the server"],"answer":3,"explanation":"The server says which other origins may read its answers."},
    {"after":19,"q":"Answers to an old search arrive after the new one. What helps?","options":["Number the questions and show only the latest","Ask twice","A longer waiting time, so that every answer has arrived","A bigger server"],"answer":0,"explanation":"An answer with an old number is thrown away, so it cannot replace the current one."},
    {"after":20,"q":"The value was written at second 10 and lives for 5 seconds. Is it still valid at second 15?","options":["Yes","No","Only on the first read","Only in Redis"],"answer":1,"explanation":"It is valid from 10 up to, but not including, 15."},
    {"after":20,"q":"@Cacheable has no effect. The method is called from another method in the same class. Why?","options":["The method is too fast","The cache is full","The call goes past Spring's proxy","It needs @Async too"],"answer":2,"explanation":"Spring puts a guard in front of the object. A call from inside never meets it."},
    {"after":20,"q":"Which answer is worth another try?","options":["400","404","401","503"],"answer":3,"explanation":"503 means the server cannot answer right now. The others stay wrong until you change the request."},
    {"after":21,"q":"New rows arrive while somebody reads page after page. What avoids double rows?","options":["A cursor: rows after the last id","Bigger pages","Sorting the rows by name before each page","A page number"],"answer":0,"explanation":"A cursor points at a row, not at a position, so new rows cannot move it."},
    {"after":21,"q":"Which change breaks existing callers?","options":["A new field in the answer","A new optional field in the request","Renaming a field","A new address"],"answer":2,"explanation":"Their programs still look for the old name."},
    {"after":21,"q":"The same idempotency key arrives with a different amount. What do you answer?","options":["201, book again","409","200 with the old answer","Nothing"],"answer":1,"explanation":"The same key must mean the same operation. Here somebody made a mistake, so say so."},
    {"after":22,"q":"The database is gone for a minute. Which probe should fail?","options":["Liveness","Both","None","Readiness"],"answer":3,"explanation":"No new visitors for the moment, but a restart would not bring the database back."},
    {"after":22,"q":"Nine requests take 10 ms and one takes 1000 ms. What does the average of about 109 ms tell you?","options":["Nothing that any visitor experienced","Most of the ten people waited about 109 ms","The server is broken","The p95 is 109 ms"],"answer":0,"explanation":"Nobody waited 109 ms. Percentiles show the fast many and the slow few."},
    {"after":22,"q":"Which tag is dangerous for a metric?","options":["status","city","customer id","method"],"answer":2,"explanation":"Every new value makes a new time series. A million customers mean a million series."},
    {"after":23,"q":"\"2.10.0\".compareTo(\"2.9.0\") is negative. Why?","options":["2.10.0 is older, because 2.10 is less than 2.9","Text is compared character by character","A bug in Java","The dots are ignored"],"answer":1,"explanation":"The character 1 comes before 9. Compare the parts as numbers."},
    {"after":23,"q":"What does ./mvnw give a team?","options":["Faster code","A new JDK with the same version for everybody","Automatic tests","The same Maven version for everybody"],"answer":3,"explanation":"The wrapper downloads exactly the version that the project names."},
    {"after":23,"q":"Two modules both need only core. How can they be built?","options":["At the same time, after core","Only one after the other","Before core","Not at all"],"answer":0,"explanation":"They do not need each other, so nothing forces an order between them."},
  ],
  go: [
    {"after":1,"q":"What does the compiler say when a variable is never used?","options":["Nothing", "A warning, and the program starts all the same", "It becomes 0", "An error, and the program doesn't start"],"answer":3,"explanation":"Go refuses leftovers: unused variables and unused imports are errors."},
    {"after":2,"q":"for x := range []int{7, 8, 9} prints x. What comes out?","options":["0 1 2", "7 8 9", "1 2 3", "Nothing"],"answer":0,"explanation":"With one name you get the index. Write for _, x := range list for the values."},
    {"after":3,"q":"Which check finds ErrBusy inside of fmt.Errorf(\"call 3: %w\", ErrBusy)?","options":["err == ErrBusy", "errors.Is(err, ErrBusy)", "err.Error() == \"busy\"", "err != nil"],"answer":1,"explanation":"errors.Is looks through all wrappings. == compares only the outer one."},
    {"after":4,"q":"How does a type tell Go that it fits an interface?","options":["With the word implements", "With a comment", "It has the methods, that is all", "It must embed the interface in its struct"],"answer":2,"explanation":"No declaration is needed. The compiler compares the methods."},
    {"after":5,"q":"A list is sorted and has 1,000,000 values. How many looks does binary search need?","options":["1,000,000", "About 1,000", "500,000", "About 20"],"answer":3,"explanation":"Each look throws away one half: 2 to the power of 20 is about a million."},
    {"after":6,"q":"Your tests are green. What tells you that they find something?","options":["You break the code and they turn red", "They are fast", "There are many of them", "Coverage is 100%"],"answer":0,"explanation":"Coverage says that a line ran, not that somebody looked at the result."},
    {"after":7,"q":"Why does a function take io.Reader and not a file name?","options":["It is faster", "Then it reads files, uploads and texts in a test", "A file name could be wrong, but a Reader always has data", "JSON needs it"],"answer":1,"explanation":"The function only needs something to read from. Where it comes from is the business of the caller."},
    {"after":8,"q":"make(chan int) has no buffer. When does ch <- 5 go on?","options":["At once", "After one second", "As soon as somebody takes the 5", "When the channel is closed"],"answer":2,"explanation":"Giver and taker meet at the same moment. A buffer would let the giver go on earlier."},
    {
      after: 8, topic: 'leak', q: 'What is the goroutine leak pattern in Go?',
      options: ['A goroutine waits forever to send, because the receiver is already gone', 'Goroutines always clean themselves up automatically', 'Go prevents goroutine leaks at compile time', 'Only Rust has concurrency issues'],
      answer: 0,
      explanation: 'If a goroutine tries to send on an unbuffered channel after the receiver has already taken a different code path (e.g., a timeout), the send blocks forever and the goroutine leaks. Fix: use a buffered channel of size 1, or pass a `context.Context` for cancellation.'
    },
    {"after":9,"q":"The first line of a crash says price.go:12, below it stands cart.go:31. What is cart.go:31?","options":["The second bug", "The place of the test", "The next line that would have run without the crash", "The place that called price"],"answer":3,"explanation":"The list goes from the crash down to main. A wrong value often comes from a caller."},
    {"after":10,"q":"You call fmt.Fprint(w, ...) and then w.WriteHeader(201). Which status arrives?","options":["200", "201", "500", "None"],"answer":0,"explanation":"The first byte of the body sends the head with status 200. After that it is too late."},
    {"after":11,"q":"Why is there the same message for an unknown name and a wrong password?","options":["It is less work", "Nobody should learn which names exist", "The database gives only one message for both cases", "It looks nicer"],"answer":1,"explanation":"With two messages an attacker can collect the names of your users."},
    {"after":12,"q":"What do you do first with a task that looks too big?","options":["Look for a framework", "Write main from top to bottom", "Solve one small example by hand", "Set up Docker, a database and all the folders"],"answer":2,"explanation":"If you can do it by hand, you can write it down as steps."},
  ],
  rust: [
    {"after":1, "q":"let a = String::from(\"saw\"); let b = a; What is a now?", "options":["A second saw", "Empty text", "Gone: the text belongs to b", "A borrow of b"], "answer":2, "explanation":"A String has one owner. Take &a to look, or a.clone() for a second one."},
    {"after":2, "q":"list is empty. What does 0..list.len() - 1 do?", "options":["It stops the program: a usize can't go below 0", "Nothing: the range is empty, so the loop doesn't run", "It runs once", "It counts down"], "answer":0, "explanation":"Go through the list itself, or ask is_empty() first."},
    {"after":3, "q":"What is allowed at the same time?", "options":["Two &mut", "One &mut and one &", "Anything, if you write clone()", "Many &, or one single &mut"], "answer":3, "explanation":"Many may look, or one may change. A borrow ends at its last use."},
    {"after":4, "q":"Why is an enum better here than four fields and two bool?", "options":["It is shorter, and an enum always needs less memory than a struct", "States that make no sense can't even be written down", "It needs no match", "It is faster to compile"], "answer":1, "explanation":"And when a new case comes, each match without _ tells you where to think."},
    {"after":5, "q":"list.contains(x) stands in a loop over 100,000 elements. What helps?", "options":["cargo run --release", "A second loop", "A HashSet", "clone()"], "answer":2, "explanation":"A set answers in one step. The release version is quicker, but still O(n²)."},
    {"after":6, "q":"What does the ? do behind a call?", "options":["Ok gives the value, Err leaves the function with the error", "It ignores the error", "It tries the call again and returns the error only the third time", "It stops the program"], "answer":0, "explanation":"So the function itself must return a Result, or an Option for None."},
    {"after":7, "q":"What does \"Café\".len() say?", "options":["4", "5, because é takes two bytes", "It doesn't compile", "8"], "answer":1, "explanation":"len() counts bytes. chars().count() counts the signs."},
    {"after":8, "q":"list.iter().map(|x| println!(\"{x}\")); prints nothing. Why?", "options":["println! doesn't work in closures", "The list was moved into map, so there is nothing left to print", "A mut is missing", "Iterators do nothing until somebody asks for the values"], "answer":3, "explanation":"Take a for loop when you want to do something with each element."},
    {"after":9, "q":"for m in rx waits for ever, although all threads are done. What was forgotten?", "options":["A Mutex", "To drop the first tx in main", "A second channel", "join"], "answer":1, "explanation":"The loop ends when all senders are gone, and main still holds one."},
    {"after":10, "q":"A panic says main.rs:12, index out of bounds. Where is the mistake?", "options":["Always in line 12, because Rust stops at the exact place of the mistake", "In the standard library", "Line 12 noticed it, but the wrong number may come from elsewhere", "In Cargo.toml"], "answer":2, "explanation":"Ask who called with this value. RUST_BACKTRACE=1 shows the way."},
    {"after":11, "q":"A request says amount=70000, and the code writes n as u16. What happens?", "options":["The amount quietly becomes 4464", "A panic, because the number is too large", "An error 400", "The compiler refuses it"], "answer":0, "explanation":"as cuts without a word. u16::try_from asks first."},
    {"after":12, "q":"You start with an empty file in Rust. What do you decide early?", "options":["The names of the tests", "How many threads", "Which crates", "The types, and who owns the data"], "answer":3, "explanation":"When the ownership is clear, most fights with the compiler never happen."}
  ],
  swift: [
    {"after":1, "q":"var a = [1, 2]; var b = a; b.append(3). What is a.count?", "options":["3", "2", "1", "An error"], "answer":1, "explanation":"b is a copy. Arrays, dictionaries, texts and structs are values."},
    {"after":2, "q":"count is 0. What does for i in 1...count do?", "options":["It runs once", "Nothing", "It runs without an end", "It crashes"], "answer":3, "explanation":"A range must not end before it starts. 0..<count is empty for 0."},
    {"after":3, "q":"What is a good answer to the compiler's 'value of optional type must be unwrapped'?", "options":["guard let or ??, with a decision what happens for nil", "A ! behind it", "Make everything optional, so that no value has to be unwrapped", "try?"], "answer":0, "explanation":"The compiler asks what should happen without a value. The ! answers: crash."},
    {"after":4, "q":"Two objects of classes hold each other. What happens?", "options":["The program doesn't compile", "Swift finds it and frees both", "Both stay in memory for ever", "The first one is freed"], "answer":2, "explanation":"Each count stays at 1. Make one of the two references weak."},
    {"after":5, "q":"You call list.contains(x) in a loop over 100,000 elements. How do you make it fast?", "options":["Sort the list in each round", "Ask a Set instead", "Take a while loop", "Use first(where:)"], "answer":1, "explanation":"A Set answers in one step, the list looks at up to 100,000 elements."},
    {"after":6, "q":"What does try? do when the function throws an error?", "options":["It gives nil, and the reason is lost", "It tries again", "It crashes", "It prints the error"], "answer":0, "explanation":"That is fine only if you really don't need the reason."},
    {"after":7, "q":"Why is there no text[3] in Swift?", "options":["It was forgotten", "Texts can't be changed", "It is only slower to write: text.at(3) does the same thing in the same time", "Letters have different sizes, so finding a place means counting from the front"], "answer":3, "explanation":"Take prefix, suffix, first, or make an Array of the text."},
    {"after":8, "q":"An actor checks free > 0, then awaits, then writes free -= 1. What can happen?", "options":["Nothing: an actor finishes one call completely before it starts the next one", "A compiler error", "Somebody else gets in during the await, and a seat is sold twice", "The await is skipped"], "answer":2, "explanation":"Change the state before you wait, or check again afterwards."},
    {"after":9, "q":"A test is green ten times and red once. What do you look at first in Swift?", "options":["The order of a Dictionary or Set", "The version of the compiler", "The colour of the editor", "The number of tests"], "answer":0, "explanation":"Their order is new at each start. Sort before you compare."},
    {"after":10, "q":"Somebody types quickly, and the results of an old search appear. What was forgotten?", "options":["A longer pause between two letters before the search starts", "To ask after the await whether this task still counts", "A second search field", "A Set"], "answer":1, "explanation":"Cancel the old task, and look at Task.isCancelled after each await."},
    {"after":11, "q":"A handler has Int(id)! with a value from the path. What does /films/abc do?", "options":["404", "It answers with a 500, but only for this guest", "Nothing", "It ends the server for all guests"], "answer":3, "explanation":"A crash is no error that can be caught. Use guard let and answer with 404."},
    {"after":12, "q":"You start a program with an empty file. What do you write first?", "options":["All structs", "The error handling", "Two or three examples with input and result", "The settings"], "answer":2, "explanation":"If you can't write an example by hand, you don't know the task yet."}
  ],
  kotlin: [
    {"after":1, "q":"val list = mutableListOf(1). What is allowed?", "options":["list = mutableListOf(2)", "list.add(2)", "Both", "Neither"], "answer":1, "explanation":"val locks the name. What is in the list may still change."},
    {"after":2, "q":"Which numbers does 0..<3 go through?", "options":["0, 1, 2", "0, 1, 2, 3", "1, 2, 3", "1, 2"], "answer":0, "explanation":"The sign < keeps the end out. 0..3 has the 3 in it."},
    {"after":3, "q":"name is a String?. What does name?.length ?: 0 give for null?", "options":["null", "A crash", "An error of the compiler", "0"], "answer":3, "explanation":"?. gives null, and ?: puts the 0 in its place."},
    {"after":4, "q":"Why is there no else in a when over a sealed type?", "options":["It would be slower", "else is not allowed there, because the type has no other kinds", "The compiler then tells you when a new kind is missing", "It is only shorter"], "answer":2, "explanation":"With an else, a new kind would silently get the old answer."},
    {"after":5, "q":"You need the smallest element again and again, while new ones come in. What do you take?", "options":["A list that you sort each time", "A heap (PriorityQueue)", "A set", "A map"], "answer":1, "explanation":"A heap gives the smallest one in a few steps, without sorting everything."},
    {"after":6, "q":"What is wrong with catch (e: Exception) { 0 }?", "options":["It hides every bug as a 0", "It is too slow", "It doesn't compile", "Nothing"], "answer":0, "explanation":"Catch only the error that you expect. All others should be seen."},
    {"after":7, "q":"A form has three wrong fields. What does a good server answer?", "options":["The first mistake", "\"Something is wrong\"", "An exception", "All three mistakes at once"], "answer":3, "explanation":"Nobody likes to send a form again and again to learn about the mistakes one by one."},
    {"after":8, "q":"for (x in list) async { load(x) }.await(). Why is it slow?", "options":["async is always slow", "The list is too long for so many coroutines at once", "Each one waits before the next one starts", "await is missing"], "answer":2, "explanation":"First start all, then wait for all: list.map { async { load(it) } }.awaitAll()."},
    {"after":9, "q":"What comes first when you got a bug report?", "options":["Change the line that looks strange", "See the bug yourself with a certain input", "Write the function again in a cleaner way, then test it", "Update all libraries"], "answer":1, "explanation":"Without an input that shows the bug each time, you can't know whether your fix helped."},
    {"after":10, "q":"state.value.items.add(x) changes the list, but the screen stays old. Why?", "options":["The StateFlow still holds the same object", "The list is full", "collect is missing a delay", "The phone is slow"], "answer":0, "explanation":"Make a new state: update { it.copy(items = it.items + x) }."},
    {"after":11, "q":"Who is logged in may not see this page. Which status fits?", "options":["200", "401", "500", "403"], "answer":3, "explanation":"401 asks who you are. 403 says: I know you, but you may not."},
    {"after":12, "q":"You start a program with an empty file. What do you write first?", "options":["All classes", "The error handling", "Two or three examples with input and result", "The settings"], "answer":2, "explanation":"If you can't write an example by hand, you don't know the task yet."}
  ],
  ruby: [
    {"after":1, "q":"What does Integer(\"2 beds\", exception: false) give?", "options":["2", "0", "nil", "An error that ends the program"], "answer":2, "explanation":"Integer accepts only a whole number. to_i would take the 2 and stay silent."},
    {"after":2, "q":"What is (0...5).include?(5)?", "options":["false", "true", "nil", "An error"], "answer":0, "explanation":"Three dots leave out the end. Two dots keep it."},
    {"after":3, "q":"Which value counts as no in an if?", "options":["0", "The empty text", "The empty list", "nil"], "answer":3, "explanation":"Only nil and false count as no. Ask empty? or zero? for the others."},
    {"after":4, "q":"A class has attr_reader :guests, and guests is a list. What can others do with it?", "options":["Only read it", "Add and delete guests", "Nothing", "Only sort a copy"], "answer":1, "explanation":"attr_reader gives the list itself. Return @guests.dup if others may only look."},
    {"after":5, "q":"You ask 100,000 times whether a name is in a list. What makes it fast?", "options":["Sorting the list each time", "A while loop", "A Set made from the list", "A longer list"], "answer":2, "explanation":"A Set finds the name at once, a list looks at every entry."},
    {"after":6, "q":"list has no equal values. What does list.uniq! return?", "options":["nil", "The list", "true", "An empty list"], "answer":0, "explanation":"The methods with a bang return nil when there was nothing to change."},
    {"after":7, "q":"Which expression checks that the whole text is only digits?", "options":["/\\d+/", "/^\\d+$/", "/^[0-9]+$/m for each of the lines", "/\\A\\d+\\z/"], "answer":3, "explanation":"^ and $ mean a line. A second line with anything in it would slip through."},
    {"after":8, "q":"A class has prepend Loud and include Polite, and all three have a method sign. Who answers first?", "options":["Polite", "Loud", "The class", "Nobody, that is an error"], "answer":1, "explanation":"prepend puts the module in front of the class, include behind it."},
    {"after":9, "q":"How do you test a discount that exists only on Mondays?", "options":["Run the tests on Mondays", "Change the clock of the computer", "Hand in the date, and use a fixed one in the test", "Leave it without a test"], "answer":2, "explanation":"What comes from outside is handed in. Then a test can choose it."},
    {"after":10, "q":"In Sinatra, a route counts visitors with @count. What do three visitors see?", "options":["1, 1, 1", "1, 2, 3", "0, 1, 2", "3, 3, 3"], "answer":0, "explanation":"For each request Sinatra makes a new object, so @count is new each time."},
    {"after":11, "q":"Where does the text of a visitor belong in an SQL command?", "options":["Between quotes with #{ }", "In a comment", "Behind h( )", "In the list of values, with a ? in the command"], "answer":3, "explanation":"With ? the value travels separately and can never become a part of the command."},
    {"after":12, "q":"You rewrote an old method. How do you see that it still does the same?", "options":["Read both versions twice, line by line, side by side", "Run both with the same cases and compare", "Ask a friend", "It is shorter, so it is right"], "answer":1, "explanation":"Let the old and the new version run against each other before you delete the old one."}
  ],
  csharp: [
    {"after":1, "q":"What does 7 / 2 give in C#?", "options":["3.5", "3", "4", "An error"], "answer":1, "explanation":"Both are whole numbers, so the result is one, too. Write 7 / 2.0 for 3.5."},
    {"after":2, "q":"d is a Dictionary<string, int> without the key \"Goa\". What does d[\"Goa\"] do?", "options":["It gives 0", "It gives null", "It throws a KeyNotFoundException", "It adds the key"], "answer":2, "explanation":"TryGetValue or GetValueOrDefault ask without a crash."},
    {"after":3, "q":"What does name?.Length ?? 0 give when name is null?", "options":["0", "null", "A NullReferenceException", "It doesn't compile"], "answer":0, "explanation":"?. gives null instead of a crash, and ?? puts 0 in the place of null."},
    {"after":4, "q":"a and b are records with the same values. What is a == b?", "options":["false, they are two objects", "An error", "It depends on the constructor", "true, records compare their content"], "answer":3, "explanation":"Classes compare whether it is the same object, records compare the values."},
    {"after":5, "q":"You check for each of 100,000 tickets whether it stands in a second list. What makes it fast?", "options":["A for loop in place of foreach", "A HashSet made from the second list", "Sorting the first list, so that equal tickets stand together", "An array in place of the list"], "answer":1, "explanation":"The set answers each question in about one step. The list looks at up to 100,000 values."},
    {"after":6, "q":"var q = names.Where(n => n.Length > 3); When does the filter run?", "options":["At once", "When the method ends", "Never, without a loop", "Each time somebody uses q"], "answer":3, "explanation":"A query is a plan. ToList writes down the result of one run."},
    {"after":7, "q":"What does the serializer do when the JSON has no value for a string property?", "options":["It throws a JsonException with the name of the property", "It writes an empty text", "It leaves null in it, without a word", "It asks for a default"], "answer":2, "explanation":"So check the object after reading, before you use it."},
    {"after":8, "q":"You call SaveAsync() without await, and it fails. Who hears of it?", "options":["Nobody", "The try around the call", "The compiler", "The next await"], "answer":0, "explanation":"The exception stays inside of the task. The compiler warns only that an await is missing."},
    {"after":9, "q":"A test was green from the first moment. What do you do?", "options":["Go on with the next one, because green is what you want", "Delete it", "Break the code once and see if it turns red", "Write it again"], "answer":2, "explanation":"A test that can't fail says nothing."},
    {"after":10, "q":"A shopping cart is registered with AddSingleton. What happens?", "options":["Each request gets a new cart", "All visitors share one cart", "It doesn't start", "Each visitor gets a cart"], "answer":1, "explanation":"A singleton exists once in the whole program."},
    {"after":11, "q":"What is wrong with (await db.Trains.ToListAsync()).Where(t => t.Id == 5)?", "options":["The whole table travels into your memory first", "Nothing", "It changes the table, because the list is still connected", "Where doesn't work on lists"], "answer":0, "explanation":"Put Where in front of ToListAsync. Then the database does the search."},
    {"after":12, "q":"You are stuck for 20 minutes. What helps most?", "options":["Writing everything new", "Changing lines until it works", "A faster computer", "Saying aloud what each line does"], "answer":3, "explanation":"You find the line where it does something else than you thought."},
  ],
  php: [
    {"after":1,"q":"A visitor looks at the source of your page in the browser. What do they see of your PHP code?","options":["All of it, because the browser runs the PHP code","Only the comments","Nothing, only what it has printed","Only the variables"],"answer":2,"explanation":"PHP runs on the server. The browser gets the result."},
    {"after":2,"q":"What does match do when no case fits and there is no default?","options":["It throws an UnhandledMatchError","It returns null","It takes the last case","It returns false"],"answer":0,"explanation":"match never stays silent. switch does."},
    {"after":3,"q":"$b = $a; and $a is an array. Then you change $b. What happens to $a?","options":["It changes, too","It becomes empty","PHP stops with an error","Nothing, $b is a copy"],"answer":3,"explanation":"Arrays are values and get copied. Objects are not."},
    {"after":4,"q":"What does a function with yield give back when you call it?","options":["An array","A generator that waits","The first value","null"],"answer":1,"explanation":"Nothing inside has run yet. The first foreach step starts it."},
    {"after":5,"q":"A sorted list has 1,000,000 entries. How many looks does binary search need at most?","options":["About 1,000","500,000","About 20","1,000,000"],"answer":2,"explanation":"Every look throws away half: 2 to the power of 20 is about a million."},
    {"after":6,"q":"Which text gives null with Paper::tryFrom()?","options":["An empty enum","Every text","The name instead of the object","One that no case has"],"answer":3,"explanation":"tryFrom gives null for unknown values, from throws a ValueError."},
    {"after":7,"q":"Where does declare(strict_types=1) count?","options":["For the calls in this file","In the whole project, from the first file on","Only inside of functions","For the visitor's browser"],"answer":0,"explanation":"So it must stand at the top of every file."},
    {"after":8,"q":"Which of these should you repair instead of catching?","options":["PDOException because of a busy database","TypeError","A timeout of a partner","JsonException for data from outside"],"answer":1,"explanation":"Everything in the Error family is a mistake in the code."},
    {"after":9,"q":"new DateTimeImmutable('2026-01-31') and then +1 month. What comes out?","options":["2026-02-28","2026-02-31","An exception","2026-03-03"],"answer":3,"explanation":"There is no 31 February, so PHP counts on into March."},
    {"after":10,"q":"What must be true so that rollBack() can bring back the old data?","options":["The table has an index","commit() was called","beginTransaction() was called before the changes","The changes are in one PHP function"],"answer":2,"explanation":"Without a transaction every statement is saved at once."},
    {
      after: 10, topic: 'prepare(', q: 'What is the correct defense against SQL injection in PHP?',
      options: ['Escape all input strings with addslashes() before you use them', 'Use prepared statements with bound parameters', 'Validate inputs with regex', 'Use POST instead of GET requests'],
      answer: 1,
      explanation: 'Prepared statements send the SQL structure and the user data as separate channels to the database engine. The engine treats bound parameters as literal data, never as executable SQL. String escaping is error-prone; regex and HTTP methods don\'t prevent injection.'
    },
    {"after":11,"q":"Your class is in cart.php but called Cart. It works on Windows. And on the server?","options":["It works, too","Class not found, Linux distinguishes big and small letters","It works after composer update, because that corrects the names","Only the tests fail"],"answer":1,"explanation":"PSR-4 wants exactly the same name: Cart.php."},
    {"after":12,"q":"Which status fits: the JSON is fine, but count is -5?","options":["422","400","500","404"],"answer":0,"explanation":"400 means that you could not even read it."},
    {"after":13,"q":"Why is hash('sha256', $password) not good enough for passwords?","options":["It is too short","It can be decrypted with the same function","It is so fast that billions can be tried","It needs the internet"],"answer":2,"explanation":"password_hash is slow on purpose and adds a salt."},
    {"after":14,"q":"You have deployed new code, but the queue still runs the old one. What is missing?","options":["composer update","A new database","A reload in the browser","php artisan queue:restart"],"answer":3,"explanation":"A worker loads the classes once and keeps them in memory."},
    {"after":15,"q":"What do you do first when a task looks too big?","options":["Look for a framework","Solve one small example by hand","Write all classes","Start with the special cases"],"answer":1,"explanation":"If you can do it by hand, you can write it down as steps."},
  ],
  'python-foundation': [
    {
      after: 1, topic: '//', q: "What does the following code print?\n\n```python\na, b = 10, 3\nresult = a // b\nprint(f\"{a} // {b} = {result}\")\n```",
      options: ["10 // 3 = 3", "10 // 3 = 3.33", "10 // 3 = 4", "10 // 3 = 0"],
      answer: 0,
      explanation: "The `//` operator performs floor division — it divides and rounds down to the nearest integer. `10 // 3` is `3` (not `3.33`, which is regular `/` division). The f-string embeds all three variables, so the output is `10 // 3 = 3`."
    },
    {
      after: 2, topic: 'elif', q: "What is the output of this code?\n\n```python\nx = 15\nif x > 20:\n    print(\"big\")\nelif x > 10:\n    print(\"medium\")\nelse:\n    print(\"small\")\n```",
      options: ["medium", "big", "small", "medium\\nbig"],
      answer: 0,
      explanation: "`x` is 15. The first condition `x > 20` is False. The second condition `x > 10` is True, so `\"medium\"` is printed and the rest of the chain is skipped. Python evaluates `if/elif/else` top to bottom and stops at the first match."
    },
    {
      after: 3, topic: 'set', q: "Which of the following best describes the key difference between a `list` and a `set` in Python?",
      options: ["A set stores unique elements with no guaranteed order; a list allows duplicates and preserves insertion order", "A set is faster to index by position than a list", "A list can only hold strings; a set can hold any type", "There is no practical difference: both keep the order, allow duplicates and find an item in the same time"],
      answer: 0,
      explanation: "A `set` is an unordered collection of unique elements — adding a duplicate is silently ignored. A `list` is ordered (preserves insertion order) and allows duplicates. Membership testing (`x in s`) is O(1) for a `set` (hash-based) but O(n) for a `list` (linear scan), which is a key performance difference."
    },
    {
      after: 4, topic: 'generator', q: "What is the key difference between `[x*2 for x in range(1000)]` and `(x*2 for x in range(1000))`?",
      options: ["The list holds all 1000 values at once; the generator makes one at a time", "They are identical — parentheses vs brackets is just syntax sugar", "The generator is always faster for all operations including indexing", "Only the list comprehension supports `if` filters"],
      answer: 0,
      explanation: "Square brackets `[...]` create a list comprehension that evaluates eagerly — all 1000 values are computed and stored in memory at once. Parentheses `(...)` create a generator expression that evaluates lazily — values are produced one at a time only when asked (via `next()` or a loop). Generators use O(1) memory vs O(n) for lists, making them ideal for large or infinite sequences."
    }
  ],

  'python-core': [
    {
      after: 1, topic: 'order=[]', q: 'What is the Python mutable default argument trap?',
      options: ['Variable names cannot start with underscores', 'Default argument values like `[]` are evaluated once at function definition and reused across calls, accumulating state unexpectedly', 'Default arguments are not allowed in Python', 'Mutable defaults are faster'],
      answer: 1,
      explanation: 'Python evaluates default arguments once when the function is defined, not on each call. `def add(x, lst=[])` shares the SAME list across all calls that don\'t pass their own list. Fix: use `lst=None` and create a fresh list inside the function.'
    },
    {
      after: 1, topic: 'wraps', q: "What is the primary purpose of using `@functools.wraps(func)` inside a decorator's wrapper function?",
      options: ["The wrapper keeps the name and the docstring of the original function", "It makes the decorator run faster by caching the function result", "It prevents the decorator from being applied more than once", "It is required for async functions: without it, the decorated function can't be awaited"],
      answer: 0,
      explanation: "Without `@functools.wraps(func)`, the wrapper function replaces the original, so `wrapped_fn.__name__` becomes `'wrapper'` and `wrapped_fn.__doc__` becomes the wrapper's docstring (or None). `@functools.wraps(func)` copies `__name__`, `__doc__`, `__module__`, `__qualname__`, and `__annotations__` from `func` to `wrapper`, keeping the decorated function transparent to introspection, logging, and documentation tools."
    },
    {
      after: 2, topic: '__str__', q: "What does the `__str__` method control in a Python class?",
      options: ["The human-readable string returned by `str(obj)` and `print(obj)`", "The unique identifier used by dictionaries as a hash key", "The string used to reconstruct the object with `eval()`", "The name of the class attribute in which the state of the object is kept"],
      answer: 0,
      explanation: "`__str__` is called by `str(obj)` and implicitly by `print(obj)` — it should return a human-readable string. `__repr__` (not `__str__`) is the developer-facing representation intended to be unambiguous and, ideally, eval-able. `__hash__` controls dictionary hashing. Implementing `__str__` makes your objects print meaningfully instead of `<ClassName object at 0x...>`."
    },
    {
      after: 3, topic: '| None', q: "Which type hint correctly annotates a function that accepts a list of strings and returns either a string or `None`?",
      options: ["`def find(items: list[str]) -> str | None:`", "`def find(items: List) -> Optional:`", "`def find(items: array[str]) -> maybe[str]:`", "`def find(items: str[]) -> str?:`"],
      answer: 0,
      explanation: "In Python 3.10+, `list[str]` is valid as a built-in generic (no import needed). `str | None` is the union syntax (also Python 3.10+); older code uses `Optional[str]` from `typing`. `List` and `Optional` (uppercase, from `typing`) are valid but deprecated in favour of the built-in lowercase forms. The other options use invalid Python syntax borrowed from other languages."
    },
    {
      after: 4, topic: 'from e', q: "What is the difference between `raise ValueError(\"bad\")` and `raise ValueError(\"bad\") from original_error`?",
      options: ["With `from`, the traceback names the original error as the direct cause", "They are identical — `from` is just optional documentation syntax with no runtime effect", "`from` re-raises the original exception instead of the new one", "`from` suppresses the original traceback entirely"],
      answer: 0,
      explanation: "Exception chaining (`raise X from Y`) explicitly sets `X.__cause__ = Y`, signalling that the new exception was *caused by* the original. Python displays both in the traceback with 'The above exception was the direct cause of the following exception'. Without `from`, Python still chains implicitly via `__context__` if a new exception is raised inside an `except` block, but `from` makes the causality explicit and intentional."
    },
    {
      after: 5, topic: 'Path(', q: "Which `pathlib` expression correctly builds the path `./data/output/report.csv` relative to the current working directory?",
      options: ["`Path('data') / 'output' / 'report.csv'`", "`Path('data') + 'output' + 'report.csv'`", "`Path.join('data', 'output', 'report.csv')`", "`Path('data/output').append('report.csv')`"],
      answer: 0,
      explanation: "`pathlib.Path` overloads the `/` operator for path joining — it's readable, cross-platform (uses `\\` on Windows automatically), and returns a new `Path` object. The `+` operator is not defined for Path. `os.path.join()` exists but is not a Path method. `Path.join` is not a real method. The `/` pattern is the idiomatic modern Python way to build paths."
    },
    {
      after: 6, topic: '?', q: "Why should you always use parameterized queries (e.g., `cursor.execute(\"SELECT * FROM users WHERE id=?\", (user_id,))`) instead of string formatting for SQL?",
      options: ["The user's text is sent as data, so the database never reads it as SQL", "Parameterized queries are faster because the database caches the query plan", "String formatting only works for integers; parameters are needed for strings", "Parameterized queries automatically sanitize special characters by escaping them with backslashes"],
      answer: 0,
      explanation: "SQL injection works by inserting SQL syntax into user input that gets concatenated into a query string. Parameterized queries send the SQL template and user values *separately* — the database engine binds them at execution time, treating the value as a data literal never as SQL. Performance (plan caching) is a secondary benefit, but security is the primary reason. Backslash escaping is not reliable protection; parameterization is."
    },
    {
      after: 7, topic: 'fixture', q: "In Pytest, what is the primary purpose of a `fixture`?",
      options: ["To provide a fixed baseline or setup state (like a database connection or sample data) that tests can request as an argument", "To assert automatically that a function's return value matches a snapshot that was saved during an earlier run of the tests", "To run a test case multiple times with different inputs", "To skip a test if a certain condition is not met"],
      answer: 0,
      explanation: "A Pytest fixture provides a reliable baseline for tests. You define a fixture with `@pytest.fixture` (e.g., returning a mock user or database session), and then any test function that needs it simply declares it as an argument. Pytest automatically injects the fixture's return value. Running tests with different inputs is done by `@pytest.mark.parametrize`."
    },
    {
      after: 8, topic: 'BaseModel', q: "In a FastAPI application, what is the primary role of a Pydantic model (e.g., `class User(BaseModel):`)?",
      options: ["It describes the shape of the data; wrong JSON is refused with a 422 error", "To talk to the database directly: each model runs its own SQL query when it is created", "To define the URL path for an API endpoint", "To handle CORS configuration for cross-origin requests"],
      answer: 0,
      explanation: "Pydantic models declare the expected schema of your data. When used as type hints in FastAPI route functions, FastAPI automatically reads the incoming JSON body, parses it according to the Pydantic model, validates the types, and injects the instantiated object into your route. If the data is invalid, it automatically returns a 422 Unprocessable Entity HTTP error with detailed validation messages. ORMs like SQLAlchemy handle database interactions."
    }
  ],

  'python-web': [
    {
      after: 2, topic: 'coroutine', q: "What happens when you call an `async def` function in standard synchronous Python code (e.g., `result = my_async_func()`) without using `await` or `asyncio.run()`?",
      options: ["It returns an unexecuted coroutine object immediately, and the code inside the function does not run", "It blocks the main thread and runs the function synchronously", "It spawns a new background thread that executes the function while your code goes on with the next line", "It throws a SyntaxError"],
      answer: 0,
      explanation: "Calling an `async def` function creates and returns a coroutine object; it does not actually execute the body of the function. To execute the coroutine, it must be scheduled on the event loop, typically by using `await my_async_func()` (if you are inside another async function) or `asyncio.run(my_async_func())` (if you are in synchronous code)."
    },
    {
      after: 4, topic: 'environ', q: "Which of the following is the standard, secure way to handle API keys and database passwords in a Python application?",
      options: ["Read them from environment variables, so they never get into version control", "Store them in a `config.py` file and add it to version control so all developers have access", "Hardcode them directly into the database connection string if the repository is private", "Encrypt them using a custom cipher and store the ciphertext in the source code"],
      answer: 0,
      explanation: "Secrets like API keys, database passwords, and JWT signing keys should never be committed to source control (even private repos). The industry standard (12-Factor App methodology) is to provide secrets via Environment Variables. Tools like `python-dotenv` allow local development with a `.env` file (which is added to `.gitignore`), while production environments inject the variables securely."
    },
    {
      after: 5, topic: 'logging', q: "Why is using the standard `logging` module (e.g., `logger.error(\"msg\")`) preferred over using `print()` in a production backend application?",
      options: ["Every message gets a level and a time, and you can send it to a file or a service without changing the code", "Logging is executed asynchronously and is therefore much faster than `print()`", "Logging removes passwords and other sensitive data from every message automatically before it writes them anywhere", "`print()` only works in Python 2; Python 3 requires the `logging` module"],
      answer: 0,
      explanation: "The Python `logging` module provides severity levels (DEBUG, INFO, WARNING, ERROR, CRITICAL) so you can filter noise in production. It supports formatters (to add timestamps, thread IDs, or format as JSON) and handlers (to send logs to files, stdout, or remote aggregators like Datadog/ELK). `print()` just dumps text to stdout with no context, making production debugging nearly impossible."
    },
    {
      after: 6, topic: 'OPTIONS', q: "When a browser makes a cross-origin request (e.g., frontend on `localhost:3000` fetching from backend on `localhost:8000`), what does it often send before the actual `POST` or `PUT` request?",
      options: ["An HTTP `OPTIONS` request (a \"preflight\" request) to check if the server's CORS headers permit the actual request", "A WebSocket upgrade request to establish a persistent connection", "An HTTP `GET` request for the same address, to check that the endpoint exists before it sends the real data", "A `ping` packet at the TCP layer"],
      answer: 0,
      explanation: "Cross-Origin Resource Sharing (CORS) is a browser security feature. When a frontend makes a complex cross-origin request (like a POST with a JSON body), the browser automatically sends a preflight `OPTIONS` request first. The backend must respond to this with headers like `Access-Control-Allow-Origin` and `Access-Control-Allow-Methods`. If the backend's CORS middleware is missing or misconfigured, the browser blocks the actual request."
    }
  ],
  html: [
    {
      after: 1, topic: '<tag', q: 'HTML is a ____ language.',
      options: ['Programming', 'Markup', 'Scripting', 'Database'],
      answer: 1,
      explanation: 'HTML is a Markup language — it structures content using tags, not logic. JavaScript handles logic.'
    },
    {
      after: 1, topic: 'void', q: 'Which of these is a self-closing (void) element?',
      options: ['<p>', '<div>', '<img>', '<span>'],
      answer: 2,
      explanation: '<img> is void — it cannot have children so never needs a closing tag. <p>, <div>, <span> all need closing tags.'
    },
    {
      after: 1, topic: 'DOCTYPE', q: 'What does <!DOCTYPE html> tell the browser?',
      options: ['The page is XML', 'Requires a plugin', 'Parse as HTML5', 'Page has no CSS'],
      answer: 2,
      explanation: '<!DOCTYPE html> enables HTML5 parsing mode. Without it, browsers enter quirks mode and render differently across browsers.'
    },
    {
      after: 1, topic: 'viewport', q: 'Which meta tag makes websites mobile-friendly?',
      options: ['<meta name="keywords" content="mobile, phone, tablet, responsive, small screen">', '<meta name="viewport" content="width=device-width, initial-scale=1.0">', '<meta http-equiv="refresh">', '<meta name="robots">'],
      answer: 1,
      explanation: 'The viewport meta tag tells mobile browsers to match device width and start at 1x zoom. Without it, sites render at desktop width and look tiny on mobile.'
    },
    {
      after: 2, topic: '<h1', q: 'How many <h1> tags should a page have for best SEO?',
      options: ['As many as needed', 'Zero', 'Exactly one', 'One per section'],
      answer: 2,
      explanation: 'One <h1> per page. Search engines use it to identify the page topic. Multiple <h1>s dilute the ranking signal.'
    },
    {
      after: 2, topic: '<strong>', q: 'What is the semantic difference between <strong> and <b>?',
      options: ['None — identical', '<strong> = important content; <b> = visual bold only', '<b> is read aloud by screen readers, <strong> is only for the eyes', '<strong> only works in forms'],
      answer: 1,
      explanation: '<strong> carries semantic weight meaning "important". Screen readers may stress it. <b> is purely visual with no implied importance. Prefer <strong> for meaningful emphasis.'
    },
    {
      after: 3, topic: 'noopener', q: 'What rel attribute should accompany target="_blank" for security?',
      options: ['rel="secure"', 'rel="noopener"', 'rel="external"', 'rel="safe"'],
      answer: 1,
      explanation: 'Without rel="noopener noreferrer", the opened page gets window.opener access and can redirect your page. Always pair target="_blank" with this rel attribute.'
    },
    {
      after: 3, topic: 'alt=""', q: 'What alt value should decorative images have?',
      options: ['alt="decorative"', 'alt="image"', 'alt="" (empty string)', 'No alt attribute'],
      answer: 2,
      explanation: 'alt="" tells screen readers to skip the image entirely — correct for decorative images. Omitting alt causes screen readers to announce the filename (usually gibberish).'
    },
    {
      after: 5, topic: '<nav>', q: 'Which semantic element should wrap your main navigation links?',
      options: ['<div id="nav">', '<ul>', '<nav>', '<header>'],
      answer: 2,
      explanation: '<nav> is the HTML5 semantic element for navigation. Screen readers use it as a landmark, and search engines understand its purpose.'
    },
    {
      after: 5, topic: 'div soup', q: 'What is "div soup"?',
      options: ['A CSS layout pattern', 'Overusing <div> where <nav>, <article>, <section> belong', 'A technique to draw the page with JavaScript in many small parts', 'Organizing CSS files'],
      answer: 1,
      explanation: 'Div soup = using <div> for everything instead of semantic HTML5 elements. Hurts SEO, accessibility, and code readability.'
    }
  ],

  css: [
    {
      after: 1, topic: 'stylesheet', q: 'Where should you write CSS in a real project?',
      options: ['Inline on every element', 'In a <style> tag per page', 'In a separate .css file via <link rel="stylesheet">', 'In JavaScript via element.style'],
      answer: 2,
      explanation: 'External stylesheets separate concerns (HTML = structure, CSS = style), are browser-cached, and can serve multiple pages. Inline styles mix concerns and can\'t be reused.'
    },
    {
      after: 2, topic: 'specificity', q: 'When two rules conflict on the same element, what decides the winner?',
      options: ['Always the first rule', 'Always the last rule in the file, whatever its selector looks like', 'Highest specificity; if equal, the later rule wins', 'Rules in HTML files always win'],
      answer: 2,
      explanation: 'The cascade resolves conflicts: (1) Specificity — #id beats .class beats tag; (2) Source order — if equal specificity, later rules override. That\'s the "cascading" in CSS.'
    },
    {
      after: 2, topic: 'specificity', q: 'Which selector has the HIGHEST specificity?',
      options: ['p.card.featured', '#main', 'body p', 'p'],
      answer: 1,
      explanation: '#main = 1-0-0 (100 points). An ID always beats class or tag selectors. p.card.featured = 0-2-1 (21 pts). body p = 0-0-2 (2 pts).'
    },
    {
      after: 3, topic: 'child', q: 'What does "nav > li" target?',
      options: ['All li inside nav at any depth', 'Only DIRECT child li of nav', 'nav elements containing a li', 'nav elements after li elements'],
      answer: 1,
      explanation: '> is the child combinator — matches only DIRECT children. "nav > li" matches li immediately inside nav. "nav li" (no >) matches li at ANY depth.'
    },
    {
      after: 3, topic: ':not(', q: 'What does button:not(.secondary) select?',
      options: ['Buttons that have .secondary and one more class', 'Buttons WITHOUT .secondary class', 'Non-button elements', 'An invalid selector'],
      answer: 1,
      explanation: ':not() is the negation pseudo-class. button:not(.secondary) = all <button> elements that do NOT have class "secondary". Great for styling defaults without overriding variants.'
    },
    {
      after: 5, topic: 'border-box', q: 'With box-sizing: border-box, a div with width:300px padding:20px border:2px renders at what width?',
      options: ['344px', '320px', '300px', '322px'],
      answer: 2,
      explanation: 'border-box makes width the TOTAL rendered width including padding and border. So it\'s always 300px. Without it (content-box default), you\'d get 300+40+4 = 344px.'
    },
    {
      after: 6, topic: 'display: flex', q: 'What property makes a container use Flexbox?',
      options: ['layout: flex', 'display: flex', 'flex-container: true', 'position: flex'],
      answer: 1,
      explanation: 'display: flex on the parent activates Flexbox for its children. The children become flex items that can be aligned and sized with Flexbox properties.'
    },
    {
      after: 6, topic: 'flex: 1', q: 'What does flex: 1 on a child mean?',
      options: ['Item is 1px wide', 'Item takes 1% of the width of its flex container', 'Item grows equally with other flex:1 siblings', 'Item is first in order'],
      answer: 2,
      explanation: 'flex: 1 = shorthand for flex: 1 1 0. Items with flex:1 share all available space equally. If one has flex:2, it gets twice the space.'
    },
    {
      after: 7, topic: 'auto-fill', q: 'What does repeat(auto-fill, minmax(240px, 1fr)) create?',
      options: ['3 fixed columns that are each 240px wide, plus one column for the rest of the row', 'A responsive grid that adds columns as space allows, min 240px each', 'Infinite columns', 'A row layout'],
      answer: 1,
      explanation: 'auto-fill fills the container with as many columns as fit. minmax(240px,1fr) means each column is at least 240px but grows equally. This is the most-used responsive grid pattern.'
    }
  ],

  jscore: [
    {
      after: 2, topic: 'const', q: 'Which keyword creates a block-scoped variable that CANNOT be reassigned?',
      options: ['var', 'let', 'const', 'static'],
      answer: 2,
      explanation: 'const creates a block-scoped constant — reassignment throws TypeError. Note: objects/arrays declared with const can still have their contents mutated. let is block-scoped but reassignable. let is legacy function-scoped.'
    },
    {
      after: 2, topic: 'typeof null', q: 'What does typeof null return?',
      options: ['"null"', '"undefined"', '"object"', '"boolean"'],
      answer: 2,
      explanation: 'typeof null === "object" is a famous JavaScript bug from 1995 that was never fixed for backward compatibility. Always use === null to check for null explicitly.'
    },
    {
      after: 2, topic: '0.1 + 0.2', q: 'What is the result of 0.1 + 0.2 === 0.3 in JavaScript?',
      options: ['true', 'false — floating point precision error', 'RangeError, because the number is too long', 'undefined'],
      answer: 1,
      explanation: 'false! 0.1 + 0.2 = 0.30000000000000004 due to IEEE 754 floating-point representation. Fix: Math.abs(a - b) < Number.EPSILON, or multiply to integers first.'
    },
    {
      after: 3, topic: '===', q: 'What does === (triple equals) check that == (double equals) does NOT?',
      options: ['Nothing different', 'Only the value: "5" === 5 is true', 'Value AND type — no type coercion', 'Type only'],
      answer: 2,
      explanation: '=== is strict equality — checks both value AND type with no coercion. == allows coercion causing surprises: 0 == false is true, "" == false is true. Always use === in real code.'
    },
    {
      after: 3, topic: 'falsy', q: 'Which values are falsy in JavaScript?',
      options: ['0, "", null, undefined, NaN, false', '0, null, undefined and false only; "" is truthy', 'All empty strings and zero', 'Only null and undefined'],
      answer: 0,
      explanation: 'The 6 falsy values: 0, "" (empty string), null, undefined, NaN, false. Everything else is truthy — including "0", [], {}, -1. This is critical for conditionals.'
    },
    {
      after: 5, topic: 'block scope', q: 'What is "block scope"?',
      options: ['Variables only exist in the file', 'Variables only exist inside the { } block where declared', 'Variables are available everywhere in the function, also before their line', 'Variables starting with capital letters'],
      answer: 1,
      explanation: 'Block scope means the variable only exists inside the nearest { } block. Outside that block, the variable is gone. This prevents accidental name collisions — a major improvement over var\'s function scope.'
    },
    {
      after: 5, topic: 'closure', q: 'What is a closure?',
      options: ['A way to end a function early, so that the code around it can go on with its next line', 'A function that retains access to its outer scope after the outer function returns', 'A private class method', 'An async function pattern'],
      answer: 1,
      explanation: 'A closure is a function bundled with its surrounding lexical environment. The inner function "closes over" variables from the outer scope, keeping them alive even after the outer function finishes executing.'
    },
    {
      after: 5, topic: 'function', q: 'What does this output? console.log(typeof function(){})',
      options: ['"object"', '"function"', '"method"', '"undefined"'],
      answer: 1,
      explanation: 'typeof a function returns "function" — even though functions ARE objects in JS. This is one of the few typeof values that is not misleading (unlike typeof null = "object").'
    },
    {
      after: 6, topic: '.map(', q: 'What does Array.map() return?',
      options: ['A new array with each element transformed', 'The same array, with each element changed in place', 'A single reduced value', 'An object with key-value pairs'],
      answer: 0,
      explanation: 'map() creates a NEW array where each element is the result of calling the callback on the original element. The original array is NEVER modified. Always returns an array of the same length.'
    },
    {
      after: 6, topic: '.find(', q: 'What is the difference between .find() and .filter()?',
      options: ['No difference', 'find() returns the FIRST matching element; filter() returns ALL matching elements in a new array', 'filter() returns only the first match; find() returns a new array with every element that matches the test', 'find() returns an array'],
      answer: 1,
      explanation: 'find() returns the FIRST element that matches (or undefined). filter() returns ALL matching elements in a new array (or empty array if none match). find() is faster when you only need one result.'
    },
    {
      after: 6, topic: '.reduce(', q: 'What does Array.reduce() do?',
      options: ['Removes all elements that fail the test in the callback', 'Reduces array length by half', 'Accumulates all elements into a single value using a callback', 'Returns only truthy elements'],
      answer: 2,
      explanation: 'reduce(callback, initialValue) applies callback to each element with an accumulator, building up a single final value. Used for sums, products, transforming arrays into objects, flattening, etc.'
    },
    {
      after: 7, topic: '`this`', q: 'Arrow functions vs regular functions — what is different about `this`?',
      options: ['In an arrow function, `this` is always undefined; in a regular function, it is always the object that the function was written in', 'Arrow functions inherit this from their surrounding context; regular functions define their own this', 'Regular functions always use global this', 'No difference'],
      answer: 1,
      explanation: 'Arrow functions do NOT have their own `this` — they inherit it from the enclosing scope. Regular functions define `this` based on how they are called. This is why arrow functions are preferred for callbacks and class methods.'
    },
    {
      after: 7, topic: 'Object.keys', q: 'What is the difference between Object.keys() and for...in?',
      options: ['No difference', 'Object.keys() returns only OWN enumerable properties; for...in includes inherited properties', 'for...in is faster', 'Object.keys() includes the properties of the prototype; for...in returns only the object\'s own ones'],
      answer: 1,
      explanation: 'Object.keys() returns only the object\'s OWN enumerable properties (not inherited). for...in iterates all enumerable properties including inherited ones from the prototype chain. Prefer Object.keys() to avoid surprises.'
    },
    {
      after: 7, topic: 'shallow', q: 'What does the spread operator {...obj} do when copying an object?',
      options: ['Creates a deep clone, so nested objects are copied as well', 'Creates a shallow clone — nested objects are still references', 'Copies only methods', 'Freezes the object'],
      answer: 1,
      explanation: '{...obj} is a SHALLOW copy — top-level properties are copied by value, but nested objects/arrays are still copied by reference. Changing a nested array in the copy WILL affect the original. Use structuredClone() for deep copies.'
    },
    {
      after: 9, topic: 'innerHTML', q: 'What is the difference between innerHTML and textContent?',
      options: ['No difference', 'innerHTML parses HTML tags; textContent treats everything as plain text (safer)', 'textContent reads the text of a page; innerHTML can only write it, and only once per element', 'innerHTML is deprecated'],
      answer: 1,
      explanation: 'innerHTML parses HTML so tags become elements — useful but dangerous (XSS risk if user data). textContent sets text literally — tags are not parsed, making it safe for user content. Always use textContent for user-controlled strings.'
    },
    {
      after: 10, topic: 'delegation', q: 'What is event delegation?',
      options: ['Passing an event from the parent down to each of its children, so that every child can handle it on its own', 'Attaching ONE listener to a parent to handle events from all children via event bubbling', 'Blocking events from propagating', 'Delegating events to a Worker'],
      answer: 1,
      explanation: 'Event delegation = attach one listener to a container, check e.target to determine which child triggered it. More efficient than adding listeners to each child, and works for dynamically added elements.'
    },
    {
      after: 11, topic: 'Promise', q: 'What is a Promise?',
      options: ['A guarantee the code will run', 'An object representing an eventually completed or failed async operation', 'A type of callback', 'A wrapper that makes an async function run synchronously, line by line'],
      answer: 1,
      explanation: 'A Promise is an object with 3 states: pending (running), fulfilled (succeeded), rejected (failed). It represents the eventual result of an asynchronous operation, allowing .then() and .catch() chaining.'
    },
    {
      after: 11, topic: 'await', q: 'What does async/await actually do under the hood?',
      options: ['Creates a new thread for each async function that you call', 'Pauses ALL JavaScript execution', 'Syntactic sugar over Promises — async function returns a Promise', 'Converts sync code to async'],
      answer: 2,
      explanation: 'async/await is syntactic sugar over Promises. An async function always returns a Promise. await pauses only that function\'s execution (not the whole thread) until the Promise resolves. The event loop continues handling other work.'
    }
  ],

  ts: [
    {
      after: 1, topic: '`any`', q: 'What happens when you declare a variable with type `any`?',
      options: ['It runs faster', 'It disables TypeScript type checking for that variable', 'It defaults to a string type', 'It makes the variable a constant with the type of its first value'],
      answer: 1,
      explanation: 'Using `any` effectively turns off TypeScript\'s type checking for that variable, removing all the safety benefits. Try to use `unknown` or specific types instead.'
    },
    {
      after: 6, topic: '<T>', q: 'What is the purpose of Generics `<T>` in TypeScript?',
      options: ['To create flexible, reusable components that preserve type information', 'To generate random data', 'To make variables global', 'To cast a value of any type to a string and back again at runtime'],
      answer: 0,
      explanation: 'Generics act as type variables, allowing functions and interfaces to work with different types while still maintaining strict type safety.'
    },
    {
      after: 7, topic: 'Partial', q: 'Which utility type makes all properties of an interface optional?',
      options: ['Omit<T>', 'Pick<T>', 'Partial<T>', 'Record<K, V>'],
      answer: 2,
      explanation: 'Partial<T> transforms a type by making all of its properties optional. This is especially useful for update operations where only a subset of fields might be modified.'
    }
  ],

  react: [
    {
      after: 1, topic: 'JSX', q: 'What must a React component function return?',
      options: ['A regular string', 'JSX elements', 'A CSS stylesheet', 'A Promise'],
      answer: 1,
      explanation: 'React functional components must return JSX, which React will eventually convert into actual DOM elements. Returning null or an array of JSX elements is also valid.'
    },
    {
      after: 5, topic: 'mutat', q: 'Why shouldn\'t you mutate state directly (e.g., `state.count = 1`)?',
      options: ['It causes a syntax error', 'It makes the app run too fast', 'React won\'t know the state changed, so it won\'t re-render the UI', 'It deletes the state entirely'],
      answer: 2,
      explanation: 'State must be updated using the setter function (e.g., `setCount(1)`). If you mutate it directly, React\'s engine isn\'t notified, and your UI will be out of sync with your data.'
    },
    {
      after: 8, topic: 'useEffect', q: 'What does a `useEffect` hook do if you pass an empty array `[]` as its dependency?',
      options: ['It runs on every render of the component, but only after the first', 'It never runs', 'It runs only once when the component mounts', 'It throws an error'],
      answer: 2,
      explanation: 'An empty dependency array tells React that this effect does not depend on any state or props, so it only needs to run once when the component first appears on the screen (mount).'
    }
  ],

  node: [
    {
      after: 1, q: 'What is the primary difference between CommonJS and ES Modules in Node?',
      options: ['CommonJS is faster', 'CommonJS uses `require()`, ES Modules use `import / export`', 'ES Modules only work in the browser, CommonJS only on a server', 'CommonJS is for CSS'],
      answer: 1,
      explanation: 'CommonJS (`require`/`module.exports`) is the legacy Node format. ES Modules (`import`/`export`) are the modern standard used in both Node and frontend frameworks.'
    },
    {
      after: 5, q: 'In Express.js, how do you extract a dynamic variable from the URL path (e.g., `/users/:id`)?',
      options: ['req.body.id', 'req.query.id', 'req.params.id', 'req.url.id'],
      answer: 2,
      explanation: 'Dynamic route segments (like `:id`) are placed in the `req.params` object. Query strings (`?id=123`) go in `req.query`, and POST data goes in `req.body`.'
    },
    {
      after: 2, q: 'Why is Node.js able to handle many concurrent connections despite being single-threaded?',
      options: ['It creates a new thread for every user, and closes it after the answer', 'It runs in the browser', 'It uses a non-blocking, asynchronous Event Loop for I/O operations', 'It isn\'t single-threaded'],
      answer: 2,
      explanation: 'Node uses an Event Loop. When an async operation (like reading a file or hitting a database) happens, Node offloads it to the OS. The single thread is freed up immediately to handle the next request.'
    }
  ],

  vue: [
    {
      after: 1, q: 'What is the difference between `ref` and `reactive` in Vue 3?',
      options: ['They are identical', '`ref` wraps any value in a `.value` container; `reactive` wraps an object with a Proxy', '`reactive` is for numbers, texts and other primitives; `ref` works only for objects and arrays', '`ref` is deprecated'],
      answer: 1,
      explanation: '`ref` creates a reactive container with a `.value` property that works for any type. `reactive` creates a Proxy around an object — it only works with objects, not primitives. `ref` is the recommended default.'
    },
    {
      after: 1, q: 'What happens when you destructure a `reactive()` object?',
      options: ['The destructured variable stays reactive', 'The destructured variable becomes a plain value disconnected from the Proxy', 'TypeError is thrown', 'A deep clone is created'],
      answer: 1,
      explanation: 'Destructuring reads the current value and copies it to a local variable. The Proxy interception only works when accessing properties on the proxy object itself. Use `toRefs()` to preserve reactive links when destructuring.'
    },
    {
      after: 2, q: 'Why should you never use `:key="index"` in a `v-for`?',
      options: ['Index-based keys are perfectly fine', 'After a removal, the state of one row can end up on another', '`key` is not a valid attribute in Vue', 'Index values are not accessible in `v-for`'],
      answer: 1,
      explanation: '`:key="index"` ties each DOM node to its position. When an item is removed, every item after it shifts up an index, and Vue reuses the DOM node with its internal state (like checkbox checked) for the wrong item. Always use a stable identifier like `:key="item.id"`.'
    },
    {
      after: 3, q: 'What happens if a child component mutates a prop directly?',
      options: ['Nothing special: a prop and the parent\'s variable are always the same thing', 'Vue warns you and the parent\'s state can drift out of sync with the child', 'The mutation is silently ignored', 'The app crashes with a compilation error'],
      answer: 1,
      explanation: 'Vue enforces one-way data flow. Props flow down, events flow up. Mutating a prop directly breaks that contract and desyncs the child from the parent\'s source of truth. The fix is to emit an event and let the parent update the state.'
    }
  ],

  angular: [
    {
      after: 1, q: 'What three things does every Angular component need?',
      options: ['A selector, a template, and a class', 'A module, a route, and a service', 'An HTML file, a CSS file, and a JS file', 'A constructor, a decorator, and an interface'],
      answer: 0,
      explanation: 'Every Angular component has a `@Component` decorator with a selector (custom HTML tag), a template (HTML + bindings), and a TypeScript class that holds the logic and data.'
    },
    {
      after: 2, q: 'What does `[(ngModel)]` do in Angular?',
      options: ['One-way property binding', 'Two-way data binding — combines `[value]` binding with `(input)` event', 'Event binding only', 'Creates a new NgModule'],
      answer: 1,
      explanation: 'The `[(ngModel)]` syntax (banana-in-a-box) is Angular\'s two-way binding. It\'s syntactic sugar for `[value]="prop"` combined with `(input)="prop = $event"` — the view and the model stay in sync automatically.'
    },
    {
      after: 3, q: 'If a lazy-loaded Angular module provides a service that is also `providedIn: \'root\'`, what happens?',
      options: ['Angular throws a compile-time error', 'The lazy-loaded module gets its own separate instance of the service', 'The root singleton overrides the provider of the module, so there is one instance', 'Nothing — both instances are merged'],
      answer: 1,
      explanation: 'The lazy-loaded module gets its own injector with its own service instance. Components in that module stop sharing state with the rest of the app silently — no error, just quietly diverging state.'
    },
    {
      after: 4, q: 'Why should you unsubscribe from Observables in Angular?',
      options: ['Observables don\'t need cleanup', 'The callback would go on running after the component is gone', 'Angular enforces this with a compiler error', 'Unused subscriptions make the Angular compiler slower with each new build'],
      answer: 1,
      explanation: 'If a component subscribes to an Observable (like `interval()`) and is destroyed without unsubscribing, the subscription keeps firing callbacks on a destroyed component — causing memory leaks and unexpected behavior. Use `takeUntil(destroy$)` or store and call `.unsubscribe()` in `ngOnDestroy`.'
    }
  ],


  sql: [
    {
      after: 5, q: 'Which SQL clause filters rows BEFORE grouping?',
      options: ['HAVING', 'WHERE', 'FILTER', 'BEFORE'],
      answer: 1,
      explanation: 'WHERE filters rows before GROUP BY and aggregation. HAVING filters groups AFTER aggregation. This distinction is critical: you can\'t use aggregate functions in WHERE, and you shouldn\'t filter individual rows in HAVING.'
    },
    {
      after: 2, q: 'What does `LIMIT 10 OFFSET 20` do?',
      options: ['Returns rows 20-30', 'Returns rows 11-30', 'Skips the first 20 rows, then returns the next 10', 'Returns 20 rows starting at row 10'],
      answer: 2,
      explanation: 'OFFSET skips N rows, LIMIT returns at most M rows from that point. `LIMIT 10 OFFSET 20` = skip first 20, return up to 10 rows. Used for pagination: page 1 = OFFSET 0, page 2 = OFFSET 20, etc.'
    },
    {
      after: 9, q: 'What is the main tradeoff of database indexes?',
      options: ['Indexes slow down reading, but they make each INSERT and each UPDATE much faster than before', 'Indexes speed up reads but slow down writes (index must be updated on each INSERT/UPDATE)', 'Indexes are only useful for text columns', 'Indexes are free with no downsides'],
      answer: 1,
      explanation: 'Indexes create a sorted data structure (B-Tree) for fast lookups by column. But every INSERT, UPDATE, or DELETE must also update every relevant index — so more indexes = slower writes. Only index columns you frequently search, filter, or join on.'
    },
    {
      after: 11, q: 'What is the N+1 query problem?',
      options: ['One query loads a list, then one more query runs for each item in it', 'Queries numbered N+1', 'A join between N tables and 1 additional table', 'An indexing strategy where a table with N columns gets N+1 indexes for speed'],
      answer: 0,
      explanation: 'N+1 happens when code fetches a list of items (1 query) and then iterates each item to fetch related data (N additional queries). For 100 users with orders, that\'s 101 queries. Fix: eager loading (JOIN + include/batch).'
    }
  ],

  testing: [
    {
      after: 1, q: 'What is the correct composition of the Testing Pyramid?',
      options: ['Mostly E2E, some integration, few unit', 'Mostly unit tests, some integration, few E2E', 'Equal numbers of each type', 'Only unit tests are needed'],
      answer: 1,
      explanation: 'The Testing Pyramid: many fast unit tests at the base, fewer integration tests in the middle, and a small number of slow E2E tests at the top for critical user paths. This balances speed with confidence.'
    },
    {
      after: 2, q: 'Why is evaluating a hardcoded expected value better than re-implementing the logic in a test?',
      options: ['Hardcoded values are always wrong', 'A copied calculation has the same bug as the code, so the test stays green', 'Hardcoded values are faster to write, and nobody has to understand the rule behind them', 'Re-implementing logic makes tests run slower'],
      answer: 1,
      explanation: 'If a test computes `expect(result).toBe(100 - (100 * (20/100)))`, it\'s just re-running the production logic — both could be equally wrong. A hardcoded `expect(result).toBe(80)` is the source of truth. If the logic breaks, the test catches it.'
    },
    {
      after: 4, q: 'What is an async "false-pass" in testing?',
      options: ['A test that fails correctly for async code', 'The test ends before its assertion has run', 'A test that is too slow', 'An async test that always passes regardless of results'],
      answer: 1,
      explanation: 'If a test calls an async function but doesn\'t `await` it or return the promise, the test framework reaches the end of the function, declares it a pass, and moves on — while the assertion in the callback fires into the void later. Always `await` async assertions.'
    }
  ],

  devops: [
    {
      after: 1, q: 'What problem does Docker solve?',
      options: ['Making code run faster', 'The app runs in the same environment on every machine', 'Replacing Kubernetes', 'Managing database schemas'],
      answer: 1,
      explanation: 'Docker packages your app, its OS dependencies, Node version, and all libraries into a single container. It runs the same on a developer\'s Mac, a Linux CI server, and a production cloud instance — eliminating environment drift.'
    },
    {
      after: 1, q: 'Why should you use a `.dockerignore` file?',
      options: ['It makes builds slower', 'So that files like `node_modules` from your PC don\'t get into the image', 'Docker requires it', 'It is only for security: it encrypts the files that are listed in it'],
      answer: 1,
      explanation: 'If you copy `node_modules` from a Mac/Windows into a Linux container, compiled native binaries will fail. A `.dockerignore` file excludes them so Docker runs `npm install` fresh inside the container, producing Linux-compatible binaries.'
    },
    {
      after: 2, q: 'In a CI/CD pipeline, what should happen if tests fail?',
      options: ['The pipeline goes on and deploys, and the team gets a list of the failed tests for the next day', 'The pipeline stops and notifies the team — broken code should never reach production', 'Tests are automatically fixed', 'The deploy is delayed by 5 minutes'],
      answer: 1,
      explanation: 'A CI/CD pipeline is a safety net: every stage must pass before the next begins. If tests fail, the pipeline stops immediately. No broken code reaches production. The team is notified so they can fix and re-push.'
    },
    {
      after: 3, q: 'Where should production secrets (API keys, database passwords) be stored?',
      options: ['In the source code', 'In a `.env` file in the repository, so that every developer has the same ones', 'In environment variables that are set at runtime', 'In the database'],
      answer: 2,
      explanation: 'Secrets should never be in source code, committed `.env` files, or baked into Docker images (anyone with the image can extract them). Use runtime environment variables, secret managers (AWS KMS, Vault), or Docker\'s `--env-file` flag.'
    }
  ],

  security: [
    {
      after: 2, q: 'What is Cross-Site Scripting (XSS)?',
      options: ['A CSS styling bug', 'Injecting malicious scripts into a web application that executes in other users\' browsers', 'A SQL query error', 'A wrong setting of the server that shows the files of one user to all of the others'],
      answer: 1,
      explanation: 'XSS occurs when user input containing `<script>` tags is rendered as HTML in another user\'s browser. The injected script can steal cookies, redirect to phishing sites, or perform actions as the victim. Always sanitize user content before rendering.'
    },
    {
      after: 2, q: 'How does a prepared statement prevent SQL injection?',
      options: ['It encrypts the query', 'The SQL is fixed first, and the user\'s text is only ever data', 'It validates input with regex', 'It puts a backslash in front of all special characters automatically'],
      answer: 1,
      explanation: 'Prepared statements send `SELECT * FROM users WHERE email = $1` to the database first (structure), then send the user input as parameters (data). The engine keeps them separated, so input like `\' OR \'1\'=\'1` can never become part of the SQL logic.'
    },
    {
      after: 3, q: 'What is the difference between authentication and authorization in the context of IDOR?',
      options: ['They are the same thing', 'Who you are, and what you may open; IDOR abuses a missing check of the second', 'What you may open, and who you are; IDOR abuses a password that is too weak and easy to guess', 'IDOR is unrelated to both'],
      answer: 1,
      explanation: 'IDOR (Insecure Direct Object Reference) happens when an app checks authentication (you are logged in) but fails to check authorization (you own this specific resource). An attacker changes `/profile/45` to `/profile/46` and views another user\'s private data.'
    },
    {
      after: 4, q: 'Where is the safest place to store JWTs on the frontend?',
      options: ['localStorage', 'sessionStorage', 'HttpOnly cookies', 'In a JavaScript variable'],
      answer: 2,
      explanation: 'HttpOnly cookies cannot be read by JavaScript at all — if an XSS attack runs on your page, it can read `localStorage.getItem("token")` but cannot access HttpOnly cookies. This prevents token theft even when other defenses fail.'
    }
  ]
};
