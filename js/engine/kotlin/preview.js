import { resultDoc } from '../resultDoc.js';
import { withTests } from '../testLines.js';

export const kotlinResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...withTests(r) }, { name: 'Kotlin', file: 'main.kt' });
