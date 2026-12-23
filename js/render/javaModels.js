// Small deterministic teaching models. No compiler, dynamic evaluation or progress credit.
export const models = {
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
