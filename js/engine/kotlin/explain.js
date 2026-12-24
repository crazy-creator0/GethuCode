/** Errors of Kotlin in words that a beginner understands. `help` is HTML from here only. */
const COMPILE = [
  [/Only safe \(\?\.\) or non-null/, 'This value can be <code>null</code>. Use <code>?.</code>, give a replacement with <code>?:</code>, or ask <code>if (x != null)</code> first.'],
  [/Smart cast to .* is impossible/, 'The value could change between the question and the use. Put it into a <code>val</code> of its own first, and ask about that one.'],
  [/Null cannot be a value of|Null can not be a value of/, 'This type has no <code>null</code>. Write a <code>?</code> behind the type if "nothing" is really possible here.'],
  [/cannot be reassigned/, 'A <code>val</code> keeps its value. Take <code>var</code>, or make a new value with a new name.'],
  [/type mismatch|expected .*actual|but '.*' was expected/i, 'Another type is expected here than the one you give. The message names both. With a <code>?</code> behind the type, the value can also be <code>null</code>.'],
  [/'when' expression must be exhaustive/, 'The <code>when</code> forgets a case. The message names it.'],
  [/'if' must have both main and 'else'/, 'Here the <code>if</code> gives a value, so it needs an <code>else</code> as well.'],
  [/Missing return statement|a 'return' expression required/i, 'With braces, the function needs a <code>return</code> on every way to its end.'],
  [/Unresolved reference '(?:launch|async|delay|runBlocking|flow|Flow|MutableStateFlow|coroutineScope)'/, 'An import is missing: <code>import kotlinx.coroutines.*</code>, and <code>import kotlinx.coroutines.flow.*</code> for flows.'],
  [/Unresolved reference/, 'Kotlin doesn\'t know this name here. Check the spelling, in which block it was made, and whether an <code>import</code> is missing. On this page only the standard library and coroutines are there.'],
  [/No value passed for parameter/, 'A value is missing in the call. The message names it.'],
  [/Too many arguments/, 'The call gives more values than the function wants.'],
  [/None of the following candidates|Overload resolution ambiguity/, 'There is no function with this name that takes exactly these types. Compare the values in the call with the function.'],
  [/Suspend(?: function|ion functions).*(?:should be called|can only be called|can be called)/i, 'A function that can wait may only be called by one that can wait. Write <code>suspend</code> before the outer <code>fun</code>, or start a coroutine.'],
  [/must be initialized|Property must be initialized/, 'The variable has no value yet. Give it one at once, or on every way before its first use.'],
  [/Cannot access '.*': it is private/, 'This is <code>private</code>. Only its own class may use it.'],
  [/does not implement abstract member/, 'The interface asks for something that isn\'t there yet. The message names it.'],
  [/hides member of supertype|needs 'override' modifier/, 'Write <code>override</code> in front of it.'],
  [/Cannot infer type|Not enough information to infer/, 'Kotlin can\'t find out the type. Say it, for example <code>mutableListOf&lt;String&gt;()</code>.'],
  [/Operator '==' cannot be applied/, 'These two types can never be equal. Is one of them a text and the other a number?'],
  [/Conflicting declarations|Conflicting overloads|Redeclaration/, 'This name exists twice.'],
  [/Condition type mismatch/, 'A condition must be <code>true</code> or <code>false</code>. Kotlin doesn\'t take a number or a text for it.'],
  [/Expecting '}'|Missing '}'/, 'A <code>}</code> is missing. Check the pairs of brackets from the inside to the outside.'],
  [/Expecting '\)'|Expecting '\]'/, 'A bracket isn\'t closed.'],
  [/Expecting '"'/, 'A <code>"</code> is missing at the end of the text.'],
  [/Unexpected tokens|Expecting/, 'Something is missing or too much in this line or in the one above: a bracket, a comma, a <code>"</code>.']
];
const CRASH = [
  [/NullPointerException/, 'A <code>!!</code> met a <code>null</code>. Ask with <code>?.</code> or <code>?:</code> instead.'],
  [/IndexOutOfBounds/, 'This place isn\'t in the list. The first one is 0, the last one <code>lastIndex</code>. <code>getOrNull(i)</code> gives <code>null</code> instead of a crash.'],
  [/NumberFormatException|Invalid number format/, 'This text is no number. Use <code>toIntOrNull()</code> and handle the <code>null</code>.'],
  [/NoSuchElementException/, 'There is nothing to take: the list is empty, or the key is missing. Look for the function with <code>OrNull</code> at the end.'],
  [/ArithmeticException/, 'A whole number can\'t be divided by 0. Handle the empty case first.'],
  [/ConcurrentModificationException/, 'The list was changed while a loop goes over it. Collect first and change afterwards, or use <code>removeAll { … }</code>.'],
  [/ClassCastException/, 'The value has another type than <code>as</code> says. Ask with <code>is</code>, or use <code>as?</code>.'],
  [/StackOverflow/, 'A function calls itself without an end. Which case should stop it?'],
  [/UninitializedPropertyAccess/, 'This <code>lateinit</code> value was used before it got its value.'],
  [/ReadAfterEOF/, 'There is no more input. <code>readlnOrNull()</code> gives <code>null</code> at the end.'],
  [/NoWhenBranchMatched/, 'No branch of the <code>when</code> fits.']
];
export const helpFor = error => CRASH.find(([p]) => p.test(error))?.[1] || '';

/** The first error of the learner as { title, line, text, help, more }. */
export function explainKotlin(errors) {
  const mine = errors.filter(e => e.own), first = mine[0] || errors[0];
  if (!mine.length) {
    const wanted = /Unresolved reference '(\w+)'/.exec(first.message)?.[1];
    return wanted ? { title: 'Something is missing', line: 0, text: first.message, help: `The checks look for <code>${wanted}</code>, and your file doesn't have it. Compare the name with the task.`, more: 0 }
      : { title: 'The checks can\'t use your code', line: 0, text: first.message, help: 'A function or class has another form than the task says. Compare the parameters and the results with the task.', more: 0 };
  }
  return { title: 'Kotlin can\'t compile this', line: first.line, text: first.text, help: COMPILE.find(([p]) => p.test(first.message))?.[1] || '', more: mine.length - 1 };
}
