/**
 * Languages that run for real when the learner presses ▶ Run: `php` blocks in lessons, `php-code` exercises, and so on.
 * run(code, input, files) gives a result, doc(result) makes the page of the preview frame, grade(code, tests) checks an exercise,
 * warm() loads the language in the background, mb is the size of the first download.
 */
import { runPhpCode, executePhp, warmPhp } from './php/client.js';
import { phpResultDoc } from './php/preview.js';
import { runGoCode, executeGo, warmGo } from './go/client.js';
import { goResultDoc } from './go/preview.js';
import { runCsharpCode, executeCsharp, warmCsharp } from './csharp/client.js';
import { csharpResultDoc } from './csharp/preview.js';
import { runRubyCode, executeRuby, warmRuby } from './ruby/client.js';
import { rubyResultDoc } from './ruby/preview.js';
import { runKotlinCode, executeKotlin, warmKotlin } from './kotlin/client.js';
import { kotlinResultDoc } from './kotlin/preview.js';
import { runSwiftCode, executeSwift, warmSwift } from './swift/client.js';
import { swiftResultDoc } from './swift/preview.js';
import { runRustCode, executeRust, warmRust } from './rust/client.js';
import { rustResultDoc } from './rust/preview.js';

export const RUNNERS = {
  php: { name: 'PHP', mb: 5, run: runPhpCode, doc: phpResultDoc, grade: executePhp, warm: warmPhp },
  go: { name: 'Go', mb: 18, run: runGoCode, doc: goResultDoc, grade: executeGo, warm: warmGo },
  csharp: { name: 'C#', mb: 11, run: runCsharpCode, doc: csharpResultDoc, grade: executeCsharp, warm: warmCsharp },
  ruby: { name: 'Ruby', mb: 9, run: runRubyCode, doc: rubyResultDoc, grade: executeRuby, warm: warmRuby },
  kotlin: { name: 'Kotlin', mb: 32, run: runKotlinCode, doc: kotlinResultDoc, grade: executeKotlin, warm: warmKotlin },
  swift: { name: 'Swift', mb: 70, run: runSwiftCode, doc: swiftResultDoc, grade: executeSwift, warm: warmSwift },
  rust: { name: 'Rust', mb: 42, run: runRustCode, doc: rustResultDoc, grade: executeRust, warm: warmRust }
};
/** The runner of an exercise, or undefined. */
export const runnerOf = challenge => /-code$/.test(challenge?.type || '') ? RUNNERS[challenge.type.slice(0, -5)] : undefined;
