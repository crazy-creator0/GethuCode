import { resultDoc } from '../resultDoc.js';
import { withTests } from '../testLines.js';

export const rubyResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...withTests(r) }, { name: 'Ruby', file: 'main.rb' });
