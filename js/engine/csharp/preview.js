import { resultDoc } from '../resultDoc.js';
import { withTests } from '../testLines.js';

export const csharpResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...withTests(r, e => e.replace(/^Xunit\.Sdk\.\w+: /, '')) }, { name: 'C#', file: 'Program.cs' });
