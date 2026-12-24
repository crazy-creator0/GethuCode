/** The first compile error in words that a beginner understands: { title, line, text, help, more }. `help` is HTML from here only. */
const HELP = [
  [/^declared and not used: (\w+)/, m => `Go doesn't accept a variable that nobody reads. Use <code>${m[1]}</code>, or delete it.`],
  [/imported and not used/, () => 'Go doesn\'t accept an import that nobody uses. Delete that line, or use the package.'],
  [/^undefined: (\w+)$/, m => `Go doesn't know the name <code>${m[1]}</code>. Check the spelling with its big and small letters. For a package, check the import.`],
  [/^undefined: (\w+)\.(\w+)/, m => `The package <code>${m[1]}</code> has no <code>${m[2]}</code>. Names that a package gives away start with a capital letter.`],
  [/ undefined \(type .* has no field or method/, () => 'This type has no field or method with this name. Check the spelling and the big and small letters.'],
  [/mismatched types/, () => 'Both sides of an operator need the same type. Go never converts by itself: write the conversion, for example <code>float64(n)</code>.'],
  [/^missing return/, () => 'The function promises a value, but one way through it ends without <code>return</code>.'],
  [/no new variables on left side of :=/, () => '<code>:=</code> makes a new variable. This one exists already, so write <code>=</code>.'],
  [/^assignment mismatch: (.*)/, () => 'The number of names on the left must equal the number of values on the right. Many functions return a value and an error.'],
  [/ redeclared in this block/, () => 'This name exists twice. Delete or rename one of them.'],
  [/^cannot use nil as/, () => 'This type is never <code>nil</code>. Return its zero value, for example <code>""</code> or <code>0</code>.'],
  [/does not implement .*pointer receiver/, () => 'The method belongs to the pointer. Pass <code>&amp;value</code> and not the value itself.'],
  [/does not implement/, () => 'The type lacks a method that the interface asks for. The message names it.'],
  [/^cannot use /, () => 'The value has another type than the one that is wanted here. The message names both.'],
  [/^(?:not enough|too many) arguments in call/, () => 'The call and the function have a different number of values. Compare "have" and "want".'],
  [/^(?:not enough|too many) return values/, () => 'Compare the <code>return</code> with the result types in the first line of the function.'],
  [/^non-boolean condition|used as value|non-bool/, () => 'A condition must be true or false. Compare with <code>==</code>. Go has no "truthy" numbers.'],
  [/could not import (\S+)/, () => 'Go doesn\'t find this package. Only packages of the standard library work on this page.'],
  [/^function main is undeclared/, () => 'A program needs <code>func main()</code>. It starts there.'],
  [/^syntax error: unexpected newline/, () => 'The line ends too early. A comma or a bracket is missing, or a <code>{</code> stands on its own line.'],
  [/^syntax error/, () => 'Go can\'t read this line. Look for a missing bracket, comma or quote here or one line above.'],
  [/^newline in string|string literal not terminated/, () => 'A quote is missing at the end of the text.']
];

export function explainGo(errors) {
  // An unused import is often only the shadow of another mistake.
  const mine = errors.filter(e => e.file === 'main.go');
  const own = mine.find(e => !/imported and not used/.test(e.text)) || mine[0];
  const first = own || errors[0];
  const more = errors.filter(e => e.file === first.file).length - 1;
  if (!own && first.file && first.file !== 'main.go') {
    // The error stands in a file that calls the learner's code: a name is missing or has another form.
    const name = /^undefined: (\w+)/.exec(first.text);
    return name ? { title: 'Something is missing', line: 0, text: first.text, help: `The checks look for <code>${name[1]}</code>, and your file doesn't have it. Compare the name with the task.`, more: 0 }
      : { title: 'The checks can\'t use your code', line: 0, text: first.text, help: 'A function or type has another form than the task says. Compare the parameters and the results with the task.', more: 0 };
  }
  const hint = HELP.map(([pattern, say]) => { const m = pattern.exec(first.text); return m && say(m); }).find(Boolean);
  return { title: 'Go can\'t compile this', line: first.line, text: first.text, help: hint || '', more: Math.max(0, more) };
}
