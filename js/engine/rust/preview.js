import { resultDoc } from '../resultDoc.js';
import { withTests } from '../testLines.js';

export const rustResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...withTests(r) }, { name: 'Rust', file: 'main.rs' });
