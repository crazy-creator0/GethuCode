// Small deterministic teaching models. No compiler, dynamic evaluation or progress credit.
export const models = {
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
