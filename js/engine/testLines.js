/** The results of the learner's own tests as text for resultDoc.js: `tests` is a list of { name, ok, error }. */
export const testLines = tests => tests.map(t => (t.ok ? '✓ ' + t.name : '✗ ' + t.name + '\n  ' + t.error.replace(/\n/g, '\n  '))).join('\n') + '\n\nPassed: ' + tests.filter(t => t.ok).length + ', failed: ' + tests.filter(t => !t.ok).length;
/** A run with tests: they stand below what the program printed. */
export const withTests = (r, shorten = e => e) => r.tests ? { code: 0, out: (r.out ? r.out.trimEnd() + '\n\n' : '') + testLines(r.tests.map(t => ({ ...t, error: shorten(t.error || '') }))) } : {};
