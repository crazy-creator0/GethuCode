// Each exercise contributes to exactly one skill. Assessment credit is separate
// from ordinary course progression and requires a pass on the new project ID.
function rubric(label, chapter, groups) {
  const capstone = `python-c${chapter}-mastery`;
  const skills = groups.map(([key, name, weight, pattern]) => ({
    key, name, weight, test: c => !c.assessment && pattern.test(c.id)
  }));
  skills.push({ key: 'assessment', name: 'Independent assessment', weight: 15, test: c => c.id === capstone && c.assessment });
  return { label, capstone, skills, python: true };
}

export const pythonRubrics = {
  'python-foundation': rubric('Foundations', '4c', [
    ['basics', 'Values and control flow', 15, /^python-c[12]-(?!bug|project)/],
    ['collections', 'Collections and iteration', 15, /^python-c[34]-(?!bug|project)/],
    ['algorithms', 'Recursion and algorithms', 20, /^python-c4[bc]-(?!bug|project)/],
    ['debug', 'Debugging', 10, /-bug$/],
    ['projects', 'Chapter projects', 15, /-project$/],
    ['knowledge', 'Knowledge checks', 10, /^python-kc-/]
  ]),
  'python-core': rubric('Core', '12', [
    ['design', 'Functions, classes and types', 20, /^python-c[567]-/],
    ['errors', 'Errors and file handling', 20, /^python-c[89]-/],
    ['storage', 'Databases and queries', 15, /^python-(?:c10|univ-sql)-/],
    ['testing', 'Testing and APIs', 20, /^python-(?:c1[12]|univ-test)-/],
    ['knowledge', 'Knowledge checks', 10, /^python-kc-/]
  ]),
  'python-extras': rubric('Data Science', '28', [
    ['arrays', 'Arrays and masks', 10, /^python-c25-/],
    ['shapes', 'Shapes and aggregation', 5, /^python-c26-/],
    ['cleaning', 'Tables and cleaning', 15, /^python-c27-/],
    ['analysis', 'Grouping, joins and time', 15, /^python-c28-/],
    ['charts', 'Charts', 10, /^python-(?:kc-)?c29(?:-|$)/],
    ['stats', 'Statistics', 10, /^python-(?:kc-)?c29b(?:-|$)/],
    ['ml', 'Machine learning', 10, /^python-(?:kc-)?c30(?:-|$)/],
    ['dashboards', 'Power BI', 10, /^python-(?:kc-)?c31(?:-|$)/]
  ]),
  'python-web': rubric('Web & APIs', '24', [
    ['async', 'Async programming', 20, /^python-c13b?-/],
    ['security', 'Security', 15, /^python-(?:c14|univ-sec)-/],
    ['deployment', 'Running in production', 10, /^python-(?:c(?:15|19|20)|univ-devops)-/],
    ['integration', 'Connecting services', 10, /^python-c1[678]-/],
    ['django', 'Django', 20, /^python-c2[1-4]-/],
    ['knowledge', 'Knowledge checks', 10, /^python-kc-/]
  ]),
  'python-polyglot': rubric('Polyglot', '14', [
    ['control', 'Control flow', 25, /-poly-01$/],
    ['transform', 'Data transformations', 30, /-poly-02$/],
    ['concurrency', 'Concurrent requests', 30, /-poly-03$/]
  ])
};

export function pythonMastery(cfg, challenges, isPassed, target) {
  const skills = cfg.skills.map(skill => {
    const items = challenges.filter(skill.test);
    const pending = items.filter(c => !isPassed(c.id));
    const done = items.length - pending.length;
    const fraction = items.length ? done / items.length : 0;
    return { key: skill.key, name: skill.name, weight: skill.weight, done, total: items.length,
      fraction, pct: Math.round(100 * fraction), next: pending[0] };
  });
  const project = skills.find(s => s.key === 'assessment');
  const practice = skills.filter(s => s !== project).sort((a, b) => a.fraction - b.fraction);
  const score = skills.reduce((sum, s) => sum + s.weight * s.fraction, 0);
  // Round down so a displayed 85 always meets the numerical threshold.
  const overall = Math.floor(score + 1e-9);
  const capstone = project.fraction === 1;
  const ready = practice.every(s => s.fraction >= 0.5);
  const mastered = overall >= target && ready && capstone;
  const focus = ready && !capstone && overall + project.weight >= target ? project : practice[0];
  return { independent: true, python: !!cfg.python, label: cfg.label, skills, overall, capstone, mastered,
    next: mastered ? null : focus.next, focus: focus.name };
}
