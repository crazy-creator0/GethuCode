import { editForKey, pythonContext } from '../js/render/editorAssist.js';

function press(source, key, shift = false, python = true) {
  const [left, right] = source.split('|');
  const result = editForKey(left + right, left.length, left.length, key, python, shift);
  if (!result) return null;
  const { from, to, insert, anchor } = result;
  const text = left.slice(0, from) + insert + (left + right).slice(to);
  return `${text.slice(0, anchor)}|${text.slice(anchor)}`;
}

it('pairs brackets and quotes, skips closers and deletes empty pairs', () => {
  for (const pair of ['()', '{}', '[]', "''", '""']) {
    const middle = `${pair[0]}|${pair[1]}`;
    expect(press('|', pair[0])).toBe(middle);
    expect(press(middle, pair[1])).toBe(`${pair}|`);
    expect(press(middle, 'Backspace')).toBe('|');
  }
  expect(press('f|', '"')).toBe('f"|"');
  expect(press('call(|value', '[')).toBeNull();
  expect(press('a = "|"', '(')).toBeNull();
  expect(press('# comment |', '(')).toBeNull();
  expect(press('a = "hi"|', 'Backspace')).toBeNull();
});

it('keeps indentation and starts nested Python blocks with four spaces', () => {
  expect(press('    if ok:  # why: yes|', 'Enter')).toBe('    if ok:  # why: yes\n        |');
  expect(press('    print(x)|', 'Enter')).toBe('    print(x)\n    |');
  expect(press('# note:|', 'Enter')).toBe('# note:\n|');
  expect(press('    # (|', 'Enter')).toBe('    # (\n    |');
  expect(press('    x = [|]', 'Enter')).toBe('    x = [\n        |\n    ]');
  expect(press('if (ok) {|}', 'Enter', false, false)).toBe('if (ok) {\n  |\n}');
  expect(press('  |', 'Tab')).toBe('    |');
  expect(press('        |', 'Backspace')).toBe('    |');
  expect(press('    |foo', 'Tab', true)).toBe('|foo');
});

it('wraps and indents a selection without swallowing the next line', () => {
  expect(editForKey('name', 0, 4, '(', true)).toMatchObject({ insert: '(name)', anchor: 1, head: 5 });
  const indented = editForKey('a\nb\nc', 0, 4, 'Tab', true);
  expect(indented).toMatchObject({ insert: '    a\n    b', to: 3, anchor: 4, head: 12 });
  expect(editForKey('    a\n    b\nc', 4, 12, 'Tab', true, true)).toMatchObject({ insert: 'a\nb', anchor: 0, head: 4 });
});

it('reports Python bracket mismatches without counting punctuation in strings or comments', () => {
  expect(pythonContext('x = [\n  1)').warning).toContain('Line 2 · expected ]');
  expect(pythonContext('x = {\n').warning).toContain('missing }');
  expect(pythonContext(']').warning).toContain('unexpected ]');
  expect(pythonContext('print("]") # [\n"""(\n]"""\nx = [1,2]').warning).toBe('');
});

it('leaves the third quote of a docstring alone', () => {
  for (const q of ['"', "'"]) {
    expect(press(`${q}${q}|`, q)).toBeNull();
    expect(press(`${q}${q}${q}Say hi.|`, q)).toBeNull();
    expect(press(`x = ${q}|${q}`, q)).toBe(`x = ${q}${q}|`);
  }
});

it('names the missing quote, not the bracket behind it', () => {
  expect(pythonContext('print("hi)').warning).toBe('Line 1 · missing "');
  expect(pythonContext("x = 1\nprint('hi)\nprint(2)").warning).toBe("Line 2 · missing '");
  expect(pythonContext('"""doc\n').warning).toBe('Line 1 · missing """');
  expect(pythonContext('x = "a\\\nb"\ny = [').warning).toBe('Line 3 · missing ]');
});
