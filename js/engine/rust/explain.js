/** The first compile error: rustc's own message, which is very good, and one sentence in plain words. `help` is HTML from here only. */
const HELP = {
  E0382: 'The value has moved away: it belongs to somebody else now. Borrow it with <code>&amp;</code> where it is only read, or use it before it moves.',
  E0499: 'Two changeable borrows (<code>&amp;mut</code>) live at the same time. Finish with the first one before you take the second.',
  E0502: 'Somebody still reads this value while another line wants to change it. Move the reading line up, or copy what you need.',
  E0505: 'The value moves away while a borrow of it is still in use. Look at the last line that uses the borrow.',
  E0506: 'The value is changed while a borrow of it is still in use.',
  E0507: 'You can\'t take something out of a borrowed value. Borrow it, <code>clone()</code> it, or look at <code>take()</code>.',
  E0515: 'The function gives out a borrow of something that ends with the function. Return the value itself.',
  E0597: 'The borrow lives longer than the value it points to. Make the value in the outer block.',
  E0716: 'This value is gone at the end of the line, but a borrow of it is still in use. Give it a name with <code>let</code>.',
  E0373: 'The closure may live longer than the value it borrows. Write <code>move</code> before the <code>|</code>.',
  E0384: 'A variable doesn\'t change unless you allow it. Write <code>let mut</code>.',
  E0596: 'To change it, you need <code>mut</code>: <code>let mut</code> for a variable, <code>&amp;mut</code> for a borrow.',
  E0594: 'To change it, you need <code>mut</code>: <code>let mut</code> for a variable, <code>&amp;mut</code> for a borrow.',
  E0308: 'Another type is expected here than the one you give. The message names both. A semicolon at the end of a function also takes away its value.',
  E0277: 'This type can\'t do what is asked of it here. The message names the missing trait.',
  E0282: 'Rust can\'t find out the type. Say it, for example <code>let n: i32 = ...</code>.',
  E0283: 'Rust can\'t find out the type. Say it, for example <code>let n: i32 = ...</code>.',
  E0106: 'A borrow in this place needs a lifetime. Often it is easier to return or store the value itself.',
  E0425: 'Rust doesn\'t know this name here. Check the spelling, and in which block it was made.',
  E0432: 'This <code>use</code> line finds nothing. On this page only the standard library is there.',
  E0433: 'Rust doesn\'t know this name. Is a <code>use</code> line missing?',
  E0412: 'Rust doesn\'t know this type. Is a <code>use</code> line missing, for example <code>use std::collections::HashMap;</code>?',
  E0599: 'This type has no such method. Check the spelling, the type, and whether a <code>use</code> for a trait is missing.',
  E0609: 'This type has no such field. Check the spelling.',
  E0616: 'This field is private. Use a method of the type.',
  E0603: 'This is private in its module. Write <code>pub</code> in front of it, or use what is public.',
  E0004: 'The <code>match</code> forgets a case. The message names it.',
  E0023: 'This variant has another number of values.',
  E0061: 'The call and the function have a different number of values.',
  E0063: 'A field is missing when you make this struct.',
  E0046: 'The trait asks for a method that isn\'t there yet. The message names it.',
  E0369: 'This operator doesn\'t work for this type. For <code>==</code> write <code>#[derive(PartialEq)]</code> above the type.',
  E0614: 'Only a borrow can be followed with <code>*</code>.',
  E0600: 'This operator doesn\'t work for this type.',
  E0604: 'Rust converts only between types that fit. Try <code>u32::from(x)</code> or <code>x as u32</code>.',
  E0605: 'Rust converts only between types that fit. Try <code>u32::from(x)</code> or <code>x.into()</code>.',
  E0658: 'This works only in a newer or experimental Rust.'
};
const TEXT = [
  [/expected `;`/, 'A semicolon is missing at the end of the line.'],
  [/unclosed delimiter|mismatched closing|unexpected closing/, 'A bracket is missing or one is too many. Check the pairs <code>{ }</code>, <code>( )</code> and <code>[ ]</code>.'],
  [/unterminated double quote/, 'A <code>"</code> is missing at the end of the text.'],
  [/lifetime may not live long enough/, 'The function promises a borrow that doesn\'t live long enough. Compare the lifetimes in its first line.'],
  [/type annotations needed/, HELP.E0282]
];
const helpFor = e => HELP[e.code] || TEXT.find(([p]) => p.test(e.message || e.text))?.[1] || '';

/** The first error of the learner as { title, line, text, help, more }. */
export function explainRust(errors) {
  const mine = errors.filter(e => e.own), first = mine[0] || errors[0];
  if (!mine.length) {
    const name = /cannot find (?:function(?:, tuple struct or tuple variant)?|value|type|struct, variant or union type|macro) `(\w+)`|no (?:method|function or associated item|associated \w+(?: or constant)?) (?:named )?`(\w+)`|undeclared type `(\w+)`/.exec(first.message);
    const wanted = name?.slice(1).find(Boolean);
    return wanted ? { title: 'Something is missing', line: 0, text: first.message, help: `The checks look for <code>${wanted}</code>, and your file doesn't have it. Compare the name with the task.`, more: 0 }
      : { title: 'The checks can\'t use your code', line: 0, text: first.message, help: 'A function or type has another form than the task says. Compare the parameters and the results with the task.', more: 0 };
  }
  return { title: 'Rust can\'t compile this', line: first.line, text: first.text, help: helpFor(first), more: mine.length - 1 };
}
