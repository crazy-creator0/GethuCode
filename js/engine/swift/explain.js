/** Errors of Swift in words that a beginner understands. `help` is HTML from here only. */
const COMPILE = [
  [/value of optional type .* must be unwrapped/, 'This value can be <code>nil</code>. Open it with <code>if let</code> or <code>guard let</code>, or give a replacement with <code>??</code>.'],
  [/'nil' (?:cannot initialize|cannot be assigned|is not compatible|requires a contextual type)/, 'This type has no <code>nil</code>. Write a <code>?</code> behind the type if "nothing" is really possible here.'],
  [/initializer for conditional binding must have Optional type/, 'This value can never be <code>nil</code>, so there is nothing to open. Use it directly.'],
  [/cannot assign (?:to value|to property|through subscript).*'let' constant|is a 'let' constant/, 'A <code>let</code> keeps its value. Take <code>var</code>, or make a new value with a new name.'],
  [/cannot use mutating member on immutable value|cannot assign to property: 'self' is immutable|'self' is immutable/, 'A struct doesn\'t change by itself. Mark the method with <code>mutating</code>, and keep the value in a <code>var</code>.'],
  [/binary operator .* cannot be applied to operands/, 'The two sides have different types. Swift never mixes them by itself: write <code>Double(count)</code> or <code>Int(price)</code>.'],
  [/cannot convert (?:value|return expression) of type/, 'Another type is expected here than the one you give. The message names both.'],
  [/switch must be exhaustive/, 'The <code>switch</code> forgets a case. The notes below the message name it.'],
  [/missing return in/, 'The function needs a <code>return</code> on every way to its end.'],
  [/call can throw but is not marked with 'try'/, 'This call can fail. Write <code>try</code> in front of it.'],
  [/errors thrown from here are not handled|call can throw, but/, 'This call can fail, and nobody catches the error. Put it into <code>do { … } catch { … }</code>, or mark the function with <code>throws</code>.'],
  [/expression is 'async' but is not marked with 'await'/, 'This call can wait. Write <code>await</code> in front of it.'],
  [/'async' call in a function that does not support concurrency/, 'Only an <code>async</code> function may wait. Mark the outer function with <code>async</code>.'],
  [/actor-isolated|main actor-isolated/, 'This value belongs to an actor. From outside, ask for it with <code>await</code>, and change it only through a method of the actor.'],
  [/concurrency-safe|data race|non-[sS]endable|Sendable/, 'Two tasks could touch this value at the same time. Give each task its own copy (a <code>let</code> or a struct), or keep the value in an <code>actor</code>.'],
  [/cannot find type '.*' in scope/, 'Swift doesn\'t know this type. Check the spelling and the capital letter, and whether <code>import Foundation</code> is missing.'],
  [/cannot find '(?:Date|sqrt|pow|JSONDecoder|JSONEncoder|FileManager|DateFormatter|UUID|Data|URL|ceil|floor)' in scope/, 'This name comes from Foundation. Write <code>import Foundation</code> in the first line.'],
  [/cannot find '.*' in scope/, 'Swift doesn\'t know this name here. Check the spelling, and in which block it was made.'],
  [/has no member/, 'This type doesn\'t have that. Check the spelling. For <code>String(format:)</code>, <code>trimmingCharacters</code> and <code>components</code> you need <code>import Foundation</code>.'],
  [/missing argument label|incorrect argument label|extraneous argument label/, 'The names in the call must be the ones of the function, like <code>add(item: x)</code>. The message shows them.'],
  [/missing argument for parameter/, 'A value is missing in the call. The message names it.'],
  [/extra argument/, 'The call gives more values than the function wants.'],
  [/does not conform to protocol|requires that '.*' conform to/, 'The type doesn\'t have everything that the protocol asks for. The notes name what is missing.'],
  [/return from initializer without initializing all stored properties|has no initializers/, 'Every property needs a value at the start: give it one directly, or set it in <code>init</code>.'],
  [/used before being initialized|captured by a closure before being initialized/, 'The variable has no value yet. Give it one at once, or on every way before its first use.'],
  [/is inaccessible due to 'private'/, 'This is <code>private</code>. Only its own type may use it.'],
  [/invalid redeclaration/, 'This name exists twice.'],
  [/guard body must not fall through/, 'After the <code>else</code> of a <code>guard</code> the function must end: <code>return</code>, <code>throw</code>, <code>continue</code> or <code>break</code>.'],
  [/overriding declaration requires an 'override' keyword/, 'Write <code>override</code> in front of it.'],
  [/unterminated string literal/, 'A <code>"</code> is missing at the end of the text.'],
  [/expected '[}\])]'|extraneous '[}\])]'/, 'A bracket is missing or too much. Check the pairs from the inside to the outside.'],
  [/consecutive statements on a line/, 'Two steps stand in one line. Often a comma, an operator or a line break is missing.'],
  [/unable to type-check this expression/, 'The line is too much at once for the compiler. Split it and give the parts names.'],
  [/ambiguous use|ambiguous without more context|generic parameter .* could not be inferred/, 'Swift can\'t find out which type you mean. Say it, for example <code>let names: [String] = []</code>.']
];
const CRASH = [
  [/Unexpectedly found nil/, 'A <code>!</code> met a <code>nil</code>. Use <code>if let</code>, <code>guard let</code> or <code>??</code> instead.'],
  [/Index out of range|out of bounds/, 'This place isn\'t in the list. The first one is 0, the last one <code>count - 1</code>. Ask with <code>indices.contains(i)</code> first.'],
  [/Can't remove (?:first|last)|from an empty collection/, 'The list is empty. <code>popLast()</code>, <code>first</code> and <code>last</code> give <code>nil</code> instead of a crash.'],
  [/Division by zero/, 'A whole number can\'t be divided by 0. Handle the empty case first.'],
  [/Duplicate keys/, 'The same key comes twice. <code>Dictionary(_:uniquingKeysWith:)</code> says what happens then.'],
  [/Range requires/, 'The start of a range must not be larger than its end. Is the list empty?'],
  [/Double value cannot be converted/, 'This number doesn\'t fit into a whole number (too big, infinite or not a number).'],
  [/stack overflow/, 'A function calls itself without an end. Which case should stop it?'],
  [/not allowed/, 'Swift stops when a result doesn\'t fit into its type. Check the largest and the smallest value that can come in. On this page an <code>Int</code> ends at 2,147,483,647. For larger numbers take <code>Int64</code>.'],
  [/Error raised at top level/, 'An error was thrown, and nobody caught it. Put the call into <code>do { … } catch { … }</code>.']
];
export const helpFor = error => CRASH.find(([p]) => p.test(error))?.[1] || '';

/** The first error of the learner as { title, line, text, help, more }. */
export function explainSwift(errors) {
  const mine = errors.filter(e => e.own), first = mine[0] || errors[0];
  if (!mine.length) {
    const wanted = /cannot find (?:type )?'(\w+)'/.exec(first.message)?.[1];
    return wanted ? { title: 'Something is missing', line: 0, text: first.message, help: `The checks look for <code>${wanted}</code>, and your file doesn't have it. Compare the name with the task.`, more: 0 }
      : { title: 'The checks can\'t use your code', line: 0, text: first.message, help: 'A function or type has another form than the task says. Compare the names, the labels and the results with the task.', more: 0 };
  }
  return { title: 'Swift can\'t compile this', line: first.line, text: first.text, help: COMPILE.find(([p]) => p.test(first.message))?.[1] || '', more: mine.length - 1 };
}
