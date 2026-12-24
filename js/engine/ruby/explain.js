/** Errors of Ruby in words that a beginner understands. `help` is HTML from here only. */
const HELP = [
  [/undefined method '(?:\[\]|[^']+)' for nil/, 'Something is <code>nil</code> here, and nil can do almost nothing. Where does this value come from? Print it with <code>p</code> one line above, or ask with <code>&amp;.</code>.'],
  [/undefined local variable or method/, 'Ruby doesn\'t know this name here. Check the spelling. A variable from outside of a <code>def</code> doesn\'t exist inside of it.'],
  [/undefined method/, 'This object doesn\'t have this method. Check the spelling, and with <code>p value.class</code> what the object really is.'],
  [/private method/, 'This method is <code>private</code>. Only the object itself may call it.'],
  [/wrong number of arguments/, 'The call gives another number of values than the <code>def</code> line wants.'],
  [/missing keyword|unknown keyword/, 'Compare the names behind the colons in the call with the <code>def</code> line.'],
  [/uninitialized constant/, 'Ruby doesn\'t know this constant or class. Check the spelling. Is a <code>require</code> missing?'],
  [/no implicit conversion of (?:Integer|Float) into String/, 'A number doesn\'t join a text by itself. Write <code>"#{number}"</code> or <code>number.to_s</code>.'],
  [/String can't be coerced|no implicit conversion of String into Integer/, 'A text stands where a number should be. Input is always text: use <code>Integer(text)</code> or <code>text.to_i</code>.'],
  [/nil can't be coerced|no implicit conversion (?:from|of) nil/, 'One of the values is <code>nil</code>. Print them with <code>p</code> one line above.'],
  [/comparison of .* failed/, 'These two values can\'t be compared, often because one of them is <code>nil</code> or a text.'],
  [/can't modify frozen/, 'This object is frozen, so nobody can change it. Make a new one, for example with <code>+</code> or <code>dup</code>.'],
  [/key not found/, '<code>fetch</code> found no such key. Print <code>hash.keys</code>: is it a symbol or a text?'],
  [/divided by 0/, 'A whole number can\'t be divided by 0. Handle the empty case first.'],
  [/invalid value for (?:Integer|Float)/, 'This text is no number. Rescue the <code>ArgumentError</code>, or ask with <code>Integer(text, exception: false)</code>.'],
  [/stack level too deep/, 'A method calls itself without an end. Which case should stop it?'],
  [/no block given/, 'This method wants a block: <code>{ |x| ... }</code> or <code>do |x| ... end</code>.'],
  [/No such file or directory/, 'The file isn\'t there. Check the name and the folder: <code>p Dir.pwd, Dir.children(".")</code>.'],
  [/NoMatchingPattern/, 'No <code>in</code> line fits this value. Add an <code>else</code>, or print the value with <code>p</code>.'],
  [/cannot load such file/, 'This library doesn\'t exist here. On this page you have the standard library, Sinatra, Rack, Minitest and SQLite.'],
  [/Thread.*unimplemented|initialize\(\) function is unimplemented/, 'Threads don\'t exist in the browser. Run this program on your computer.']
];
export const helpFor = error => HELP.find(([pattern]) => pattern.test(error))?.[1] || '';

const SYNTAX = [
  [/unexpected end-of-input|expected an? `?end|expected a matching `?end|assume it is closing/, 'An <code>end</code> is missing. Every <code>def</code>, <code>if</code>, <code>do</code> and <code>class</code> needs one.'],
  [/unexpected 'end'/, 'There is one <code>end</code> too many, or the line that it should close is broken.'],
  [/unterminated string|expected a closing delimiter|unterminated/, 'A text or a list doesn\'t end. Look for a missing <code>"</code>, <code>)</code> or <code>]</code>.'],
  [/unexpected '=>'|unexpected ':'/, 'Look at the hash in this line. It is <code>{ name: 1 }</code> or <code>{ "name" => 1 }</code>.']
];

/** `main.rb:2: syntax errors found` with a picture of the lines, as { title, line, text, help, more }. */
export function explainSyntax(message) {
  const marks = [...message.matchAll(/^\s*\| +\^[~^]* (.+)$/gm)].map(m => m[1]);
  // The first broken line is marked with > and stands right above its message.
  const line = Number(/^> *(\d+) \|/m.exec(message)?.[1] || /main\.rb:(\d+)/.exec(message)?.[1] || 0);
  return { title: 'Ruby can\'t read this', line, text: marks[0] || message.split('\n')[0], help: SYNTAX.find(([p]) => marks.some(m => p.test(m)))?.[1] || 'Look at this line and at the one above. A bracket, a comma or an <code>end</code> is often missing.', more: 0 };
}
export const isSyntaxError = error => /^main\.rb:\d+: syntax errors? found/.test(error || '');
