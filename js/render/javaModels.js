// Small deterministic teaching models. No compiler, dynamic evaluation or progress credit.
export const models = {
  scheduler: {
    title: "One schedule, two runnable threads",
    question: "After start, who must print first?",
    choices: ["The parent","The worker","Either, without another ordering edge"], answer: 2,
    explain: "Start makes the worker eligible. Only the join constrains the final line in this example.",
    steps: [
      ["Start","main calls worker.start()","main runnable · worker runnable","The scheduler can choose either runnable thread."],
      ["Schedule A","main prints A","worker prints B","The parent ran first. A context switch then lets the worker finish."],
      ["Schedule B","worker prints B","main prints A","An alternative replay. Both orderings are legal."],
      ["Join","main calls worker.join()","main prints done","The final line comes after worker termination in both schedules."]
    ]
  },
  gc: {
    title: "Mark reachable objects",
    question: "Two parcels point at each other, but no root reaches them. Must the cycle stay alive?",
    choices: ["Yes, each has a reference","No, neither is reachable from a root"], answer: 1,
    explain: "Tracing collectors can reclaim unreachable cycles. A reference from another unreachable object does not keep the cycle alive.",
    steps: [
      ["Roots","live local → A","A → B   C ↔ D","This simplified heap has one root and only strong edges."],
      ["Mark","visit A, follow its link","marked A, B","B has no outbound edges. Traversal finishes."],
      ["Classify","C ↔ D","both unreachable","They can be reclaimed even though each still has an incoming edge."],
      ["Compact","possible relocation of A, B","same identities · fewer gaps","Collectors can update references as objects move. This is one possible strategy."]
    ]
  },
  array: {
    title: "Insert in the middle",
    question: "With three occupied cells and room for four, what moves when X goes at index 1?",
    choices: ["Only A","B and C","The entire backing array must grow"], answer: 1,
    explain: "The suffix moves one place to make room. The backing array already has space.",
    steps: [
      ["Start","size 3 / capacity 4","[A, B, C, _]","size counts values. The remaining cell is spare capacity."],
      ["Shift","copy suffix right","[A, B, B, C]","Moving from the right avoids overwriting C."],
      ["Fill","set index 1","[A, X, B, C]","Size is now four."],
      ["Grow","append Y","[A, X, B, C, Y, _]","A larger backing array receives references. This growth factor is illustrative."]
    ]
  },
  chain: {
    title: "A linked route",
    question: "When the node for B is already known, which step costs a traversal?",
    choices: ["Search again by index","Relink adjacent nodes"], answer: 0,
    explain: "Following links to locate a node can be linear. Relinking at an existing cursor takes a fixed number of links.",
    steps: [
      ["Start","head → A","A ↔ B ↔ C","Each node stores links as well as a value."],
      ["Locate","walk from A","cursor at B","Indexed access may require visiting many nodes."],
      ["Remove","A.next = C","C.prev = A","Unlink B. Both directions agree."],
      ["Result","head → A","A ↔ C","A removed node becomes collectible only when no strong path remains."]
    ]
  },
  tree: {
    title: "Order without losing parcels",
    question: "A comparator considers only kg. What happens on a second insert at 5 kg?",
    choices: ["Another sorted key","The original mapping gets a new value"], answer: 1,
    explain: "TreeMap uses a zero comparison to identify the same key position. Add a tie-breaker if both entries matter.",
    steps: [
      ["Root","5 kg","5:A","Start at the root of this small ordered tree."],
      ["Left","2 < 5","2:B ← 5:A","Smaller values search left."],
      ["Right","8 > 5","2:B ← 5:A → 8:C","A balanced tree limits search depth. Rotations are omitted here."],
      ["Equal","5 compares as zero","2:B ← 5:D → 8:C","Size stays three. Compare by weight then stable parcel ID to preserve duplicates."]
    ]
  },
  jdbc: {
    title: "Two updates, one transaction",
    question: "After a debit succeeds but the credit fails, what protects the original total?",
    choices: ["Commit the first statement","Rollback both on the same connection"], answer: 1,
    explain: "With auto-commit disabled, a rollback reverses uncommitted changes in this transaction.",
    steps: [
      ["Begin","auto-commit off","A 10 · B 5","One transaction on one connection."],
      ["Debit","A − 4","A 6 · B 5","These are provisional values."],
      ["Failure","credit affects zero rows","rollback → A 10 · B 5","Check affected row counts. Zero need not throw an exception."],
      ["Retry","both statements succeed","commit → A 6 · B 9","Verify total 15 using a fresh connection."]
    ]
  },
  request: {
    title: "A request reaches the desk",
    question: "Malformed JSON arrives. Does the service need to run?",
    choices: ["Yes, to check business rules","No, binding can fail first"], answer: 1,
    explain: "An invalid request body can be rejected before entering the controller method.",
    steps: [
      ["Entry","HTTP POST","servlet filters","A filter may reject a request before MVC sees it."],
      ["Route","DispatcherServlet","mapped controller method","Select a handler using path and HTTP method."],
      ["Bind","JSON → request DTO","convert and validate","Invalid input can leave through the error handler."],
      ["Execute","controller → service","repository → result","Responsibility passes to the business layer for valid input."],
      ["Return","response DTO","JSON and status","A converter writes the representation."]
    ]
  },
  cache: {
    title: "Price history with a 60-second TTL",
    question: "A price changes at second 10. Will every cache see it immediately?",
    choices: ["Yes","Only with a suitable update or invalidation policy"], answer: 1,
    explain: "A cached entry may remain stale until invalidation or expiration. Coordination depends on the provider.",
    steps: [
      ["Miss","t = 0 · key A","load 30 · store 30","Expiry is measured from this write in the example."],
      ["Change","t = 10 · database 35","cache A = 30","No invalidation was sent."],
      ["Hit","t = 50 · read A","return 30","A fast hit can still be stale."],
      ["Expire","t = 60 · read A","miss → load 35","An expired entry can stop being served before physical storage is reclaimed."]
    ]
  },
  race: {
    title: "Two clerks, one counter",
    question: "Can a volatile counter finish at 1 after two increments?",
    choices: ["No, both writes are visible","Yes, both threads can read zero"], answer: 1,
    explain: "Visibility of individual accesses still allows both threads to compute the same next value.",
    steps: [
      ["A reads","A = 0 · B idle","shared 0","Pause A before the addition."],
      ["B reads","A = 0 · B = 0","shared 0","B sees the same starting value."],
      ["A writes","A stores 0 + 1","shared 1","One completed update."],
      ["B writes","B stores 0 + 1","shared 1","Both calls returned. One increment was lost."],
      ["Repair","atomic increment × 2","shared 2","Each successful atomic update acts at one point in the order."]
    ]
  },
  locks: {
    title: "Find a cycle in the wait graph",
    question: "A owns van, B owns dock. Each now requests the other resource. What can break the cycle in the design?",
    choices: ["Longer sleep","One global lock order","More workers"], answer: 1,
    explain: "When all calls acquire van before dock, a thread holding only dock cannot wait for van along this path.",
    steps: [
      ["Acquire","A owns van","B owns dock","Two separate locks permit overlap."],
      ["A waits","A → dock","held by B","B may still make progress."],
      ["Cycle","B → van","held by A → dock → B","Neither can leave its synchronized block."],
      ["Order","A takes van then dock","B waits for van","A can release both. B then proceeds in the same order."]
    ]
  },
  pool: {
    title: "Two workers, one waiting place",
    question: "After two workers block and a third request queues, where does the fourth go under AbortPolicy?",
    choices: ["Into a new thread","Back as a rejection","Into an unlimited queue"], answer: 1,
    explain: "The pool is at its maximum and the bounded queue is full. The caller must handle rejection.",
    steps: [
      ["Submit","workers [A, B]","queue []","Both workers wait for I/O."],
      ["Queue","workers [A, B]","queue [C]","The queued request consumes memory and waits."],
      ["Reject","incoming D","RejectedExecutionException","Surface overload or apply backpressure."],
      ["Release","A finishes","workers [C, B]","Track queue delay separately from execution time."]
    ]
  },
  future: {
    title: "Which stage waits for what?",
    question: "A price lookup already returns a future. How do you avoid a nested future?",
    choices: ["thenApply","thenCompose","allOf"], answer: 1,
    explain: "thenCompose flattens a dependent asynchronous result. thenApply keeps whatever the function returns.",
    steps: [
      ["Request","order ID","order future","Supply work on the selected executor."],
      ["Compose","order → lookupPrice(order)","price future","Start only after order is available."],
      ["Combine","price + independent tax","total future","Both inputs must complete normally."],
      ["Handle","total or failure","receipt or recovery","Record the original failure instead of silently substituting a zero charge."]
    ]
  },
  machine: {
    title: "Source to output",
    question: "Which part rejects an incompatible operand type in your source?",
    choices: ["GC","javac","JIT"], answer: 1,
    explain: "javac checks source types. The JVM also verifies class files before using their instructions.",
    steps: [
      ["Source","Main.java","bill(30, 5)","A source file can describe more than one class."],
      ["Compile","javac --release 21","Main.class · bytecode","Use javap -c to see the generated instructions."],
      ["Load","application loader","class definition","Find the binary by name. Loader identity matters."],
      ["Link","verify → prepare","static storage · symbolic references","Check bytecode, prepare storage and resolve references, possibly lazily."],
      ["Initialize","first active use","static fields and blocks","Run required superclass initialization first."],
      ["Interpret","iload_0, iload_1","operand stack [30, 5]","The current frame also holds the local slots."],
      ["JIT","frequent calls","possible compiled machine code","HotSpot may inline a hot call. This tiny run might never compile it."],
      ["Output","iadd → ireturn","println(35)","A collector can work during the program. It need not run for this call."]
    ]
  },
  memory: {
    title: "Who still holds the parcel?",
    question: "main clears p. Can the parcel be collected while the static queue still contains it?",
    choices: ["Yes","Only after a forced GC","No, the queue retains it"], answer: 2,
    explain: "The root path through the static queue survives even when p goes out of scope.",
    steps: [
      ["Allocate","main · p","parcel #7","One object, one reference. The numbers are conceptual IDs."],
      ["Call","main · p   send · copy","parcel #7","A new frame receives a copy of the reference."],
      ["Enqueue","static queue[0]","parcel #7","Saving copy adds a strong reference outside the frame."],
      ["Return","send frame removed","main · p → #7","Returning removes one path."],
      ["Clear","main · p = null","queue[0] → #7","A heap dump could reveal this remaining path to a root."],
      ["Release","queue.clear()","unreachable #7","Assuming no other paths, it is eligible for collection. Timing is unspecified."]
    ]
  },
  frames: {
    title: "Unwind the manifest",
    question: "At sum(0), how many sum frames are active for sum(2)?",
    choices: ["Two","Three","One"], answer: 1,
    explain: "The base call needs its own frame. Each caller waits for the value of the smaller problem.",
    steps: [
      ["Call 2","sum(2)","2 + ?","Store n = 2 and suspend this calculation."],
      ["Call 1","sum(2) → sum(1)","1 + ?","n = 1 lives in a different frame."],
      ["Base","2 → 1 → 0","return 0","Three frames are live at this point."],
      ["Pop","sum(1)","1 + 0 = 1","Return the intermediate value."],
      ["Return","sum(2)","2 + 1 = 3","No sum frames remain after the return."]
    ]
  },
  buckets: {
    title: "Parcel lookup · capacity 4, load factor 0.75",
    question: "After inserting keys 1 and 5, what is size?",
    choices: ["1, since hashes share a bucket","2, the keys differ","4, the capacity"], answer: 1,
    explain: "Hash narrows the search. Equality decides whether to update an existing entry. Capacity counts buckets, size counts distinct keys.",
    steps: [
      ["Hash","key 1 → hash 1","1 & 3 = bucket 1","For small positive integers the spread hash equals the key. Capacity is a power of two in this model."],
      ["Collision","put(5, B) → 5 & 3","1: [1=A, 5=B]","Same bucket. Compare hashes first, then identity or equality when hashes match. Different keys stay."],
      ["Update","put(1, C)","1: [1=C, 5=B]","Equal key replaces A. Size stays 2."],
      ["Null","put(null, null)","0: [null=null]   1: [1=C, 5=B]","Size 3. containsKey distinguishes missing from mapped to null."],
      ["Grow","put(2, D) → size 4","capacity 8 · threshold 6","Four exceeds 4 × 0.75. Repartition using one additional hash bit."],
      ["Reindex","5 & 7 = 5","0:null   1:C   2:D   5:B","The collision separates. Growth costs work even though lookups are usually cheap."],
      ["Broken key","mutable code 5 → 6","search bucket 6 · stored in 5","Changing equality fields in place can strand the entry. Use an immutable ID."]
    ]
  },
  init: {
    title: "The first refrigerated parcel",
    question: "What does the base constructor see if it calls the overridden temperature method?",
    choices: ["4 from the initializer","0 from the default field","A compile error"], answer: 1,
    explain: "Dispatch uses the actual child type even while the parent constructor runs. The child initializer has yet to execute.",
    steps: [
      ["Class init","First active use","Base static → Cold static","Initialize each class once for this defining loader."],
      ["Allocate","new Cold()","temperature = 0","Fields start with default values before initializers run."],
      ["Parent","super()","Base field → block → constructor","An override called here can see a partially initialized Cold."],
      ["Child","temperature = 4","Cold field → block → constructor","Instance initializers run in textual order for each object."],
      ["Again","new Cold()","0 → parent → 4 → child","The static steps are skipped this time."]
    ]
  },
  pipeline: {
    title: "Pull just enough results",
    question: "How many inputs are visited by filter(even), map(×10), limit(2), toList on [1,2,4,6]?",
    choices: ["2","3","4"], answer: 1,
    explain: "Sequential traversal stops after two accepted values. Rejected inputs count toward visits.",
    steps: [
      ["Build","1  2  4  6","no results","Intermediate operations describe a pipeline."],
      ["Request","toList requests output","1 → reject","The first input fails the even predicate."],
      ["Accept","2 → 20","[20]","limit still needs one more."],
      ["Stop","4 → 40","[20, 40]","6 remains unread. A sort upstream could force a full traversal."]
    ]
  },
  cleanup: {
    title: "Unwinding a failed read",
    question: "Reading throws. B and then A also fail to close. Which failure is primary?",
    choices: ["A","B","Read"], answer: 2,
    explain: "Try-with-resources preserves the body failure. Close failures remain available through getSuppressed().",
    steps: [
      ["Open","A → B","read()","Both handles are live."],
      ["Throw","read failed","unwind read frame","Exit the try body. The original exception remains primary."],
      ["Close B","B.close() throws","suppressed [B]","The last resource acquired closes first."],
      ["Close A","A.close() throws","suppressed [B, A]","Attempt the other close even after B fails."],
      ["Recover","catch outside try","report file and continue","Preserve the cause if translating into a domain exception."]
    ]
  },
  strings: {
    title: 'Where do the references go?',
    question: 'After c = new String("AB"), which reference equals a by identity?',
    choices: ['b only', 'b and c', 'Neither'], answer: 0,
    explain: 'The literal and constant expression share one pooled object. Constructing c creates a second String with equal contents.',
    steps: [
      ['Literal', 'a', 'pool #1 · AB', 'Store a reference to the pooled literal.'],
      ['Fold', 'a, b', 'pool #1 · AB', 'Both references reach the same object.'],
      ['Construct', 'c', 'object #2 · AB', 'Same letters, separate identity.'],
      ['Intern', 'c.intern()', 'pool #1 · AB', 'The result aliases a. The variable c still points to #2.']
    ]
  }
};

export function mountJavaModels(container) {
  for (const host of container.querySelectorAll('[data-java-model]')) {
    const model = models[host.dataset.javaModel];
    if (!model || host.childElementCount) continue;
    const add = (parent, tag, text = '') => {
      const el = document.createElement(tag);
      el.textContent = text;
      parent.appendChild(el);
      return el;
    };
    const button = (parent, label, click) => {
      const el = add(parent, 'button', label);
      el.type = 'button';
      el.onclick = click;
      return el;
    };
    add(host, 'small', 'Conceptual simulation · actual runtime details can vary');
    add(host, 'h4', model.title);
    add(host, 'p', model.question);
    const options = add(host, 'div');
    const feedback = add(host, 'p');
    feedback.setAttribute('role', 'status');
    const nav = add(host, 'div');
    const diagram = add(host, 'section');
    diagram.setAttribute('aria-live', 'polite');
    const notes = add(host, 'p');
    const controls = add(host, 'div');
    let index = 0;
    const show = i => {
      index = i;
      const [, left, right, note] = model.steps[i];
      diagram.replaceChildren();
      add(diagram, 'code', left);
      add(diagram, 'strong', '→');
      add(diagram, 'code', right);
      notes.textContent = note;
      previous.disabled = !i;
      next.disabled = i === model.steps.length - 1;
      [...nav.children].forEach((b, k) => b.setAttribute('aria-pressed', String(k === i)));
    };
    model.choices.forEach((choice, i) => button(options, choice, () => {
      feedback.textContent = (model.answer === i ? 'Correct. ' : 'Try tracing it. ') + model.explain;
    }));
    model.steps.forEach(([name], i) => button(nav, name, () => show(i)));
    const previous = button(controls, '← Back', () => show(index - 1));
    const next = button(controls, 'Next →', () => show(index + 1));
    button(controls, 'Reset', () => { feedback.textContent = ''; show(0); });
    show(0);
  }
}
