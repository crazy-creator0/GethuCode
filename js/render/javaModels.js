// Small deterministic teaching models. No compiler, dynamic evaluation or progress credit.
export const models = {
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
