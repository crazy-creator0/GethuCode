import { resultDoc } from '../resultDoc.js';
import { withTests } from '../testLines.js';

export const swiftResultDoc = r => resultDoc({ ...r, exitWord: 'exit code', ...withTests(r) }, { name: 'Swift', file: 'main.swift' });
