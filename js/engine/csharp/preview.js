import { resultDoc } from '../resultDoc.js';

const testLines = tests => tests.map(t => (t.ok ? '✓ ' + t.name : '✗ ' + t.name + '\n  ' + t.error.replace(/^Xunit\.Sdk\.\w+: /, '').replace(/\n/g, '\n  '))).join('\n') + '\n\nPassed: ' + tests.filter(t => t.ok).length + ', failed: ' + tests.filter(t => !t.ok).length;

export const csharpResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...(r.tests && { code: 0, out: (r.out ? r.out.trimEnd() + '\n\n' : '') + testLines(r.tests) }) }, { name: 'C#', file: 'Program.cs' });
