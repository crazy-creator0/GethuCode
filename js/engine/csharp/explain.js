/** The first compile error in words that a beginner understands: { title, line, text, help, more }. `help` is HTML from here only. */
const HELP = {
  CS1002: () => 'A statement ends with <code>;</code>. It is missing here or at the end of the line above.',
  CS1513: () => 'A closing <code>}</code> is missing. Count the brackets, or let your editor format the file.',
  CS1514: () => 'An opening <code>{</code> is missing.',
  CS1026: () => 'A closing <code>)</code> is missing.',
  CS1003: () => 'Something is missing here, often a comma or a bracket.',
  CS1010: () => 'The text doesn\'t end. A <code>"</code> is missing.',
  CS1022: () => 'There is one <code>}</code> too much.',
  CS1525: () => 'C# can\'t read this line. Look for a missing value, bracket or quote here or one line above.',
  CS0103: () => 'C# doesn\'t know this name here. Check the spelling with its big and small letters. A variable from inside of <code>{ }</code> doesn\'t exist outside of it.',
  CS0246: () => 'C# doesn\'t know this type. Check the spelling. Does it need a <code>using</code> line?',
  CS0234: () => 'This namespace doesn\'t exist here. Check the <code>using</code> line. On this page only .NET, ASP.NET Core, Entity Framework and xUnit are there.',
  CS0029: () => 'The value has another type than the box. A text becomes a number with <code>int.Parse</code> or, better, <code>int.TryParse</code>.',
  CS0266: () => 'Something could get lost in this conversion, so you must say that you want it: <code>(int)price</code> cuts off everything after the dot.',
  CS0664: () => 'A number with a dot is a <code>double</code>. Write an <code>m</code> behind it for a <code>decimal</code>: <code>2.5m</code>.',
  CS0019: () => 'This operator doesn\'t work with these two types. For example, <code>decimal</code> and <code>double</code> never mix.',
  CS0165: () => 'There is a way through the code on which this variable never got a value.',
  CS0161: () => 'The method promises a value, but one way through it ends without <code>return</code>.',
  CS0128: () => 'This name exists already. Give the new variable another name, or leave the type away to change the old one.',
  CS0136: () => 'An outer block uses this name already. Take another one.',
  CS0117: () => 'This type has nothing with this name. Check the spelling with its big and small letters.',
  CS1061: () => 'This type has nothing with this name. Check the spelling. Is an <code>await</code> missing in front, so that you hold a <code>Task</code> and not the value?',
  CS0120: () => 'This belongs to an object. Make one with <code>new</code>, or mark the method <code>static</code> if it doesn\'t need one.',
  CS0122: () => 'This is <code>private</code>. Only the class itself may use it.',
  CS1501: () => 'No version of this method takes this number of values. Compare the call with the method.',
  CS7036: () => 'A value is missing in this call. The message names it.',
  CS1503: () => 'This value has another type than the method wants. The message names both.',
  CS0535: () => 'The class promises an interface but lacks one of its members. The message names it.',
  CS0534: () => 'The class must fill in this <code>abstract</code> member with <code>override</code>.',
  CS8509: () => 'The <code>switch</code> doesn\'t handle every value. Add <code>_ =&gt;</code> for the rest.',
  CS0131: () => 'On the left of <code>=</code> must stand a variable. To compare, write <code>==</code>.',
  CS0200: () => 'This property can only be read. It gets its value in the constructor or in <code>{ }</code> at the start.',
  CS8852: () => 'An <code>init</code> property gets its value only when the object is made. For a changed copy of a record, write <code>old with { ... }</code>.',
  CS9035: () => 'A <code>required</code> property needs its value when the object is made: <code>new Box { Name = "tea" }</code>.',
  CS4032: () => '<code>await</code> works only in an <code>async</code> method that returns a <code>Task</code>.',
  CS4033: () => '<code>await</code> works only in an <code>async</code> method that returns a <code>Task</code>.',
  CS4034: () => 'This lambda needs <code>async</code> in front of it.',
  CS1998: () => 'Nothing is awaited in this method, so <code>async</code> does nothing.',
  CS8803: () => 'Statements come first, then classes and records. Move the types to the end of the file.',
  CS5001: () => 'This file has only classes, so there is nothing to start. Write some statements above them.',
  CS0101: () => 'This name exists twice. Delete or rename one of them.',
  CS0111: () => 'The class has this method twice with the same parameters. Delete or rename one of them.',
  CS0815: () => 'From this value C# can\'t see the type. Write it instead of <code>var</code>.',
  CS0201: () => 'This line calculates something and throws it away. Did you mean <code>=</code>?'
};

export function explainCsharp(errors) {
  const own = errors.find(e => e.file === 'Program.cs');
  const first = own || errors[0];
  if (!own && first.file) {
    // The error stands in a file that calls the learner's code: a name is missing or has another form.
    const name = /'([^']+)'/.exec(first.text);
    return ['CS0103', 'CS0246', 'CS0117', 'CS1061'].includes(first.id) && name
      ? { title: 'Something is missing', line: 0, text: first.text, help: 'The checks look for a name that your file doesn\'t have. Compare the names with the task, with <code>public</code> in front.', more: 0 }
      : { title: 'The checks can\'t use your code', line: 0, text: first.text, help: 'A class or method has another form than the task says. Compare the parameters and the result type with the task.', more: 0 };
  }
  return { title: 'C# can\'t compile this', line: first.line, text: first.id + ': ' + first.text, help: HELP[first.id]?.() || '', more: errors.filter(e => e.file === first.file).length - 1 };
}
