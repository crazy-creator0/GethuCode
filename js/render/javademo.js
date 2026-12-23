/** Chapter demos for the Java track: one small real program per chapter, played line by line. */
export const JAVA_DEMOS = {
  "24": {
    "lang": "java",
    "title": "Which count is the contract?",
    "watch": [
      "IDs repeat within each batch.",
      "IDs may recur in later batches.",
      "Move the set outside the loop and predict the difference."
    ],
    "code": [
      "int total = 0;",
      "for (int batch = 0; batch < 2; batch++) {",
      "    Set<Integer> ids = new HashSet<>();",
      "    for (int id : new int[]{7, 8, 7}) ids.add(id);",
      "    total += ids.size();",
      "}",
      "System.out.println(total);"
    ]
  },
  "23": {
    "lang": "java",
    "title": "A replay at zero stock",
    "watch": [
      "The key already exists.",
      "Stock is zero.",
      "Try a different key and then a different quantity."
    ],
    "code": [
      "Map<String, Integer> booked = new HashMap<>();",
      "booked.put(\"A\", 1);",
      "int stock = 0;",
      "String key = \"A\";",
      "int qty = 1;",
      "Integer saved = booked.get(key);",
      "if (saved != null) System.out.println(saved == qty ? 200 : 409);",
      "else System.out.println(stock >= qty ? 201 : 409);"
    ]
  },
  "22": {
    "lang": "java",
    "title": "When does an ID become taken?",
    "watch": [
      "The first weight is zero.",
      "Short circuiting protects the set.",
      "Reverse the two conditions and predict the lost row."
    ],
    "code": [
      "Set<String> seen = new HashSet<>();",
      "int[] grams = {0, 40, 50};",
      "for (int g : grams) {",
      "    if (g > 0 && seen.add(\"01\")) System.out.println(g);",
      "}"
    ]
  },
  "21": {
    "lang": "java",
    "title": "Follow an event replay",
    "watch": [
      "Two copies arrive for one event.",
      "Which operation identifies the first copy?",
      "What is lost when this process restarts?"
    ],
    "code": [
      "Set<String> seen = new HashSet<>();",
      "int notices = 0;",
      "for (String event : List.of(\"17\", \"17\", \"19\")) {",
      "    if (seen.add(event)) notices++;",
      "}",
      "System.out.println(notices);"
    ]
  },
  "12b": {
    "lang": "java",
    "title": "One retry, one result",
    "watch": [
      "Reserve a unit on the first request.",
      "A repeated key must match its original data.",
      "Try sending 2 for the last request."
    ],
    "code": [
      "Map<String,Integer> receipts = new HashMap<>();",
      "int supply = 1;",
      "for (int qty : new int[]{1, 1}) {",
      "    if (receipts.containsKey(\"P\")) {",
      "        System.out.println(receipts.get(\"P\") == qty ? \"replay\" : \"conflict\");",
      "    } else if (qty <= supply) {",
      "        receipts.put(\"P\", qty);",
      "        supply -= qty;",
      "    }",
      "}",
      "System.out.println(supply);"
    ]
  },
  "10b": {
    "lang": "java",
    "title": "Test conservation",
    "watch": [
      "Two reads see the same count.",
      "Each writer assigns zero.",
      "Check both receipts against the original supply."
    ],
    "code": [
      "int stock = 1;",
      "int a = stock, b = stock;",
      "stock = a - 1;",
      "stock = b - 1;",
      "int receipts = 2;",
      "System.out.println(stock);",
      "System.out.println(stock + receipts == 1);"
    ]
  },
  "20b": {
    "lang": "java",
    "title": "Did a version constraint change?",
    "watch": [
      "Compare each segment as an integer.",
      "Try comparing 10 with 9 as text.",
      "Why would a qualifier need more rules?"
    ],
    "code": [
      "int oldMinor = 9;",
      "int newMinor = 10;",
      "System.out.println(newMinor > oldMinor);",
      "System.out.println(\"10\".compareTo(\"9\") > 0);"
    ]
  },
  "9c": {
    "lang": "java",
    "title": "Read a partner response",
    "watch": [
      "Inspect the status first.",
      "An error can have a body too.",
      "Try an empty successful body."
    ],
    "code": [
      "int status = 503;",
      "String body = \"unavailable\";",
      "boolean usable = status == 200 && !body.isBlank();",
      "System.out.println(usable ? body : \"hold label\");"
    ]
  },
  "9b": {
    "lang": "java",
    "title": "Time until closing",
    "watch": [
      "Times use minutes after midnight.",
      "Cross midnight by adding one day.",
      "Try matching the opening and closing time."
    ],
    "code": [
      "int now = 23 * 60 + 50;",
      "int closes = 15;",
      "int wait = (closes - now + 1440) % 1440;",
      "System.out.println(wait);"
    ]
  },
  "13c": {
    "lang": "java",
    "title": "Replay an unlucky schedule",
    "watch": [
      "Read the shared count twice before writing.",
      "Follow each local value separately.",
      "This models a possible order on one thread. Use the JDK lab for real concurrency."
    ],
    "code": [
      "int shared = 40;",
      "int a = shared;",
      "int b = shared;",
      "shared = a + 1;",
      "shared = b + 1;",
      "System.out.println(shared);"
    ]
  },
  "11b": {
    "lang": "java",
    "title": "Two labels, one parcel",
    "watch": [
      "Watch the two array references.",
      "Change one element through the second variable.",
      "Does dropping one reference delete the array?"
    ],
    "code": [
      "int[] parcel = {5};",
      "int[] alias = parcel;",
      "alias[0] = 9;",
      "alias = null;",
      "System.out.println(parcel[0]);"
    ]
  },
  1: {
    lang: 'java',
    title: 'Selvi works out a parcel bill',
    watch: ['Each box gets a type, a name and a value', 'The method fare runs, then hands its answer back', 'When kg changes, the bill must be worked out again'],
    code: [
      'static int fare(int kg) {',
      '    return 30 + kg * 12;',
      '}',
      '',
      'String name = "Anbu";',
      'int kg = 3;',
      'int bill = fare(kg);',
      'System.out.println(name + " pays Rs " + bill);',
      'kg = 5;',
      'bill = fare(kg);',
      'System.out.println("Now Rs " + bill);'
    ]
  },
  2: {
    lang: 'java',
    title: 'Selvi checks every parcel',
    watch: ['The loop takes one weight at a time', 'Only one branch of if / else if / else runs', 'heavy grows only when the question says yes'],
    code: [
      'int[] weights = {4, 28, 12};',
      'int heavy = 0;',
      'for (int kg : weights) {',
      '    if (kg > 25) {',
      '        heavy++;',
      '        System.out.println(kg + " kg: two helpers");',
      '    } else if (kg > 10) {',
      '        System.out.println(kg + " kg: use the cart");',
      '    } else {',
      '        System.out.println(kg + " kg: easy");',
      '    }',
      '}',
      'System.out.println("Heavy parcels: " + heavy);'
    ]
  },
  3: {
    lang: 'java',
    title: 'Selvi counts parcels per city',
    watch: ['The list holds the cities in order', 'The map starts empty and gets one entry per city', 'Salem comes twice, so its count goes up to 2'],
    code: [
      'List<String> cities = List.of("Salem", "Erode", "Salem");',
      'Map<String, Integer> counts = new TreeMap<>();',
      'for (String city : cities) {',
      '    int old = counts.getOrDefault(city, 0);',
      '    counts.put(city, old + 1);',
      '}',
      'System.out.println(counts);'
    ]
  },
  4: {
    lang: 'java',
    title: 'Parcels ride the conveyor belt',
    watch: ['The belt starts only when toList asks for a result', 'Each city goes all the way before the next one starts', 'ooty is taken off by the filter'],
    code: [
      'static boolean fits(String city) {',
      '    return city.length() == 5;',
      '}',
      '',
      'static String label(String city) {',
      '    return city.toUpperCase();',
      '}',
      '',
      'List<String> labels = Stream.of("salem", "ooty", "erode")',
      '    .filter(city -> fits(city))',
      '    .map(city -> label(city))',
      '    .toList();',
      'System.out.println(labels);'
    ]
  },
  "5": {
    "lang": "java",
    "title": "Hand over a pricing rule",
    "watch": [
      "Two branches charge different amounts per kilogram. Selvi wants one billing loop that can use either branch's rule.",
      "IntUnaryOperator takes one int and returns one int. The rule remembers the rate when it is created. Reassigning that captured local variable would break the effectively-final requirement.",
      "Replace the rule with a flat fee plus weight. Why does adding the fee inside the loop matter?"
    ],
    "code": [
      "int rate = 3;",
      "IntUnaryOperator price = kg -> kg * rate;",
      "int total = 0;",
      "for (int kg : new int[]{2, 4}) {",
      "    total += price.applyAsInt(kg);",
      "}",
      "System.out.println(total);"
    ]
  },
  "6": {
    "lang": "java",
    "title": "Separate desks, separate balances",
    "watch": [
      "A clerk accidentally put both desk labels on the same cash drawer. Selvi needs to see which changes are shared.",
      "An object variable stores a reference. Copying the reference makes a second way to reach the same object. Constructing a new object creates separate state.",
      "Replace first on the second line with new ArrayList<>() and predict the new size."
    ],
    "code": [
      "List<Integer> first = new ArrayList<>();",
      "List<Integer> second = first;",
      "second.add(20);",
      "System.out.println(first.size());"
    ]
  },
  "7": {
    "lang": "java",
    "title": "Choose the right box",
    "watch": [
      "Selvi stores parcel numbers and customer names on different shelves. Swapping their labels would make billing unreliable.",
      "A type parameter is a placeholder chosen at the call site. The same method can return a String for one caller and an Integer for another without an unchecked cast.",
      "Try two integers instead. Assign the result to an Integer before printing it."
    ],
    "code": [
      "static <T> T choose(T left, T right, boolean first) {",
      "    return first ? left : right;",
      "}",
      "String label = choose(\"North\", \"South\", false);",
      "System.out.println(label);"
    ]
  },
  "8": {
    "lang": "java",
    "title": "Keep the import running",
    "watch": [
      "One parcel label is unreadable. Selvi still needs the valid weights after the damaged entry.",
      "The position of try determines how much work is abandoned when parsing fails. Catch only the conversion error inside the loop so the next row still runs.",
      "Replace bad with -3. Parsing accepts it. Where would a nonnegative weight rule belong?"
    ],
    "code": [
      "String[] labels = {\"4\", \"bad\", \"6\"};",
      "int total = 0;",
      "for (String label : labels) {",
      "    try {",
      "        total += Integer.parseInt(label);",
      "    } catch (NumberFormatException e) {",
      "        continue;",
      "    }",
      "}",
      "System.out.println(total);"
    ]
  },
  "9": {
    "lang": "java",
    "title": "Preserve empty fields",
    "watch": [
      "A clerk exports three columns but sometimes leaves the last one blank. Selvi needs to distinguish a blank phone number from a missing column.",
      "String.split accepts a regex and a limit. A negative limit retains trailing empty fields. This shortcut is for unquoted data only. A comma inside quoted CSV needs a real parser.",
      "Remove the negative limit. Compare the widths before using parts[2]."
    ],
    "code": [
      "String row = \"A7,Salem,\";",
      "String[] parts = row.split(\",\", -1);",
      "System.out.println(parts.length);"
    ]
  },
  "10": {
    "lang": "java",
    "title": "All or nothing",
    "watch": [
      "A bulk dispatch has two withdrawals. The second one is too large, so Selvi must keep the original stock.",
      "This in-memory model uses a trial balance. In a database use a transaction, commit only after every operation succeeds and roll back on failure. A transaction also needs concurrency control when buyers compete.",
      "Change 4 to 3. Verify that selling the last item succeeds."
    ],
    "code": [
      "int stock = 5;",
      "int trial = stock;",
      "for (int demand : new int[]{2, 4}) {",
      "    trial -= demand;",
      "    if (trial < 0) break;",
      "}",
      "if (trial >= 0) stock = trial;",
      "System.out.println(stock);"
    ]
  },
  "11": {
    "lang": "java",
    "title": "Catch an off-by-one error",
    "watch": [
      "The depot promises free delivery at 500 paise. A developer accidentally required more than 500.",
      "A test is most useful where two plausible implementations disagree. Expected values here come from the written policy, independently of the method being checked.",
      "Repair the operator. Explain why testing only 501 gave false confidence."
    ],
    "code": [
      "int[] bills = {499, 500, 501};",
      "for (int bill : bills) {",
      "    boolean policy = bill >= 500;",
      "    boolean actual = bill > 500;",
      "    if (actual != policy) System.out.println(bill);",
      "}"
    ]
  },
  "12": {
    "lang": "java",
    "title": "From a request to a receipt",
    "watch": [
      "Selvi wants the checkout button to explain why a parcel could not be booked.",
      "Separate HTTP transport from the business decision. A malformed quantity and a valid request that conflicts with inventory need different responses. Only a successful creation earns 201.",
      "Try zero, then the exact stock. Move this decision into a method before connecting a controller."
    ],
    "code": [
      "int quantity = 3;",
      "int stock = 2;",
      "int status = 201;",
      "if (quantity <= 0) status = 400;",
      "else if (quantity > stock) status = 409;",
      "System.out.println(status);"
    ]
  },
  "13": {
    "lang": "java",
    "title": "Two workers share a queue",
    "watch": [
      "The first clerk needs six minutes. The second clerk is free after only two minutes and can take the third job.",
      "Use two finish times to model workers. Always assign the next job to the earlier finish. This deterministic model explains scheduling without relying on thread timing.",
      "Change the middle job to 5 and trace both finish times. Compare with one worker."
    ],
    "code": [
      "int a = 0;",
      "int b = 0;",
      "for (int job : new int[]{6, 2, 3}) {",
      "    if (a <= b) a += job;",
      "    else b += job;",
      "}",
      "System.out.println(Math.max(a, b));"
    ]
  },
  "14": {
    "lang": "java",
    "title": "Who owns the receipt?",
    "watch": [
      "A customer signs in and asks for a receipt that belongs to another account.",
      "Authentication establishes an identity. Authorization makes a decision about an action on a particular resource. Use the owner stored on the server and the identity from the signed-in session.",
      "Try actor zero and admin true. Check that an unsigned request still fails."
    ],
    "code": [
      "int actor = 8;",
      "int owner = 9;",
      "boolean admin = false;",
      "boolean allowed = actor > 0 && (actor == owner || admin);",
      "System.out.println(allowed);"
    ]
  },
  "15": {
    "lang": "java",
    "title": "Rebuild only what changed",
    "watch": [
      "A new release changes application code while dependencies remain the same.",
      "Container image layers depend on earlier layers. Reusing the same dependency step saves work only when its inputs and parent layers still match.",
      "Change the base layer and leave later names unchanged. Count the rebuilt layers again."
    ],
    "code": [
      "String[] old = {\"base\",\"deps\",\"v1\"};",
      "String[] next = {\"base\",\"deps\",\"v2\"};",
      "int same = 0;",
      "while (same < next.length && old[same].equals(next[same])) {",
      "    same++;",
      "}",
      "System.out.println(next.length - same);"
    ]
  },
  "16": {
    "lang": "java",
    "title": "The slow reply arrives last",
    "watch": [
      "A student searches for a parcel twice. The first request finishes after the second.",
      "Store a request ID when issuing a search. Accept the matching response and ignore older results so a late reply cannot replace the current display.",
      "Remove the ID check. Notice which response wins now."
    ],
    "code": [
      "int latest = 2;",
      "String display = \"waiting\";",
      "for (int id : new int[]{2, 1}) {",
      "    if (id == latest) display = \"result \" + id;",
      "}",
      "System.out.println(display);"
    ]
  },
  "17": {
    "lang": "java",
    "title": "Expire a cached quote",
    "watch": [
      "A price is cached for five seconds. Customers request it just before and exactly at expiry.",
      "Treat time as an input for repeatable tests. Hits reuse the value until the expiry instant. Decide explicitly whether a hit should extend the lifetime.",
      "Move the expiry assignment outside the if block. How does that change the policy?"
    ],
    "code": [
      "int expires = -1;",
      "int loads = 0;",
      "for (int now : new int[]{0, 4, 5}) {",
      "    if (now >= expires) {",
      "        expires = now + 5;",
      "        loads++;",
      "    }",
      "}",
      "System.out.println(loads);"
    ]
  },
  "18": {
    "lang": "java",
    "title": "A checkout retry",
    "watch": [
      "The network drops just after a purchase. The customer presses the button again.",
      "Treat an idempotency key as the identity of one operation. A repeated key must be compared with its original payload. A real service persists keys and results atomically.",
      "Replace the set with a list and compare the result of add. Why does it change?"
    ],
    "code": [
      "Set<String> keys = new HashSet<>();",
      "int orders = 0;",
      "for (String key : new String[]{\"A\",\"A\",\"B\"}) {",
      "    if (keys.add(key)) orders++;",
      "}",
      "System.out.println(orders);"
    ]
  },
  "19": {
    "lang": "java",
    "title": "An average hides a delay",
    "watch": [
      "Most requests finish in ten milliseconds. One customer waits much longer.",
      "Summaries answer different questions. A maximum reveals the slowest request, while a percentile reports the cutoff for a chosen fraction. Always state the sample size and time window.",
      "Change 970 to 10. Compare the change in the mean with what the first three customers saw."
    ],
    "code": [
      "int[] times = {10,10,10,970};",
      "int total = 0;",
      "for (int t : times) total += t;",
      "System.out.println(total / times.length);"
    ]
  },
  "20": {
    "lang": "java",
    "title": "Build in dependency order",
    "watch": [
      "The shipping service needs a shared library. A second service needs the same library but can build alongside the first service.",
      "A build graph has prerequisites. A module can begin only after its dependencies have finished. Independent branches can proceed together. A cycle leaves no legal next step.",
      "Add a one-minute packaging task that waits for both services. Compare elapsed time with a sequential build."
    ],
    "code": [
      "int library = 2;",
      "int api = 4;",
      "int worker = 3;",
      "int elapsed = library + Math.max(api, worker);",
      "System.out.println(elapsed);"
    ]
  },
  "4b": {
    "lang": "java",
    "title": "A smaller stack of parcels",
    "watch": [
      "Selvi needs the weight of a stack. An assistant can weigh the top box and ask someone else for the weight of everything below it.",
      "Each call owns its own index. At the end of the array there is nothing left to weigh, so return zero. Earlier calls wait for a number, then add their own weight on the way back.",
      "Start at index 1 instead. Which addition disappears?"
    ],
    "code": [
      "static int weigh(int[] kg, int i) {",
      "    if (i == kg.length) return 0;",
      "    int rest = weigh(kg, i + 1);",
      "    return kg[i] + rest;",
      "}",
      "int[] kg = {2, 5, 1};",
      "System.out.println(weigh(kg, 0));"
    ]
  },
  "4c": {
    "lang": "java",
    "title": "Find the first expensive parcel",
    "watch": [
      "The price board is already sorted. Selvi wants the first position charging at least 30, even when several prices tie.",
      "Keep possible positions in [lo, hi). A low middle price rules out every earlier position. A qualifying middle price might be the first, so keep it as the upper boundary.",
      "Change 30 in the comparison to 61. The result should be the length. Explain why no array access uses that index."
    ],
    "code": [
      "int[] prices = {10, 30, 30, 60};",
      "int lo = 0;",
      "int hi = prices.length;",
      "while (lo < hi) {",
      "    int mid = lo + (hi - lo) / 2;",
      "    if (prices[mid] < 30) lo = mid + 1;",
      "    else hi = mid;",
      "}",
      "System.out.println(lo);"
    ]
  },
  "13b": {
    "lang": "java",
    "title": "Reconnect without gaps",
    "watch": [
      "A delivery board loses its connection after event 3. It later receives events 5 and 4 out of order.",
      "An acknowledgement is a promise that every earlier sequence arrived. Buffer later frames and advance only while the next number is available.",
      "Remove the arrival of 4. Why must the server keep frame 5 available?"
    ],
    "code": [
      "Set<Integer> pending = new HashSet<>();",
      "int ack = 3;",
      "pending.add(5);",
      "pending.add(4);",
      "while (pending.remove(ack + 1)) {",
      "    ack++;",
      "}",
      "System.out.println(ack);"
    ]
  }
};
