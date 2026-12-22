// Shared by plain textareas and the highlighted <pre><code> lesson examples.
const pairs = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };
const quotes = ['"', "'"];

// Track Python strings and comments so punctuation in examples isn't treated as syntax.
export function pythonContext(text) {
  const stack = [];
  let lastCode = '';
  let quote = '',
    quoteLine = 1,
    comment = false,
    line = 1,
    warning = '';
  const unclosed = () => {
    warning ||= `Line ${quoteLine} · missing ${quote}`;
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (!comment && !quote && c !== '#' && !/\s/.test(c)) lastCode = c;
    if (c === '\n') {
      lastCode = '';
      line++;
      comment = false;
      if (quote.length === 1) {
        unclosed();
        quote = '';
      }
    } else if (comment) continue;
    else if (quote) {
      if (c === '\\') {
        if (text[i + 1] === '\n') line++;
        i++;
      } else if (text.startsWith(quote, i)) {
        i += quote.length - 1;
        quote = '';
      }
    } else if (c === '#') comment = true;
    else if (quotes.includes(c)) {
      quote = text.startsWith(c.repeat(3), i) ? c.repeat(3) : c;
      quoteLine = line;
      i += quote.length - 1;
    } else if (pairs[c]) stack.push({ close: pairs[c], line });
    else if (')]}'.includes(c)) {
      const open = stack.pop();
      if (!warning && open?.close !== c) {
        warning = open ? `Line ${line} · expected ${open.close} before ${c}` : `Line ${line} · unexpected ${c}`;
      }
    }
  }
  if (quote) unclosed();
  const last = stack.at(-1);
  if (!warning && last) warning = `Line ${last.line} · missing ${last.close}`;
  return { quote, comment, warning, lastCode };
}

function indentBlock(text, start, end, width, reverse) {
  const from = text.slice(0, start).lastIndexOf('\n') + 1;
  const limit = text.indexOf('\n', Math.max(start, end - 1));
  const to = limit < 0 ? text.length : limit;
  const lines = text.slice(from, to).split('\n');
  const changes = lines.map((line) =>
    reverse ? -(line.startsWith('\t') ? 1 : Math.min(width, /^ */.exec(line)[0].length)) : width,
  );
  const insert = lines.map((line, i) => (reverse ? line.slice(-changes[i]) : ' '.repeat(width) + line)).join('\n');
  const anchor = Math.max(from, start + changes[0]);
  return { from, to, insert, anchor, head: Math.max(anchor, end + insert.length - (to - from)) };
}

// Offsets use UTF-16, like selectionStart and DOM text ranges. Null leaves native editing alone.
export function editForKey(text, start, end, key, python, shift = false) {
  const width = python ? 4 : 2;
  const before = text.slice(0, start);
  const line = before.slice(before.lastIndexOf('\n') + 1);
  const prev = before.at(-1);
  const next = text[end];
  const selected = start !== end;
  const replace = (insert, anchor = start + insert.length, head = anchor) => ({
    from: start,
    to: end,
    insert,
    anchor,
    head,
  });
  if (key === 'Tab') {
    if (selected || shift) return indentBlock(text, start, end, width, shift);
    return replace(' '.repeat(width - (line.length % width)));
  }
  if (key === 'Backspace' && !selected) {
    if (prev && next && pairs[prev] === next) return { ...replace('', start - 1), from: start - 1, to: end + 1 };
    if (/^ +$/.test(line)) {
      const from = start - (line.length % width || width);
      return { ...replace('', from), from };
    }
  }
  if (key === 'Enter') {
    const base = /^[ \t]*/.exec(line)[0];
    const context = python ? pythonContext(before) : {};
    const inside = prev && '([{'.includes(prev) && !context.quote && !context.comment;
    const block = context.lastCode === ':';
    const prefix = `\n${base}${inside || block ? ' '.repeat(width) : ''}`;
    return replace(prefix + (inside && pairs[prev] === next ? `\n${base}` : ''), start + prefix.length);
  }
  if (key.length !== 1 || !'(){}[]"\''.includes(key)) return null;
  if (selected) {
    return pairs[key] ? replace(key + text.slice(start, end) + pairs[key], start + 1, end + 1) : null;
  }
  const context = python ? pythonContext(before) : {};
  if (context.comment || context.quote?.length === 3) return null;
  if (context.quote && context.quote !== key) return null;
  // The third quote opens a docstring; pairing it would leave one quote too many at the end.
  if (python && quotes.includes(key) && !context.quote && before.endsWith(key + key)) return null;
  if (key === next && !'([{'.includes(key)) return replace('', start + 1);
  if (!pairs[key] || context.quote || (next && !/[\s)\]},;:]/.test(next))) return null;
  if (quotes.includes(key) && /[\w\\]/.test(prev || '') && !(python && /(?:^|\W)(?:[frbu]|rf|fr|rb|br)$/i.test(line)))
    return null;
  return replace(key + pairs[key], start + 1);
}

function selection(el) {
  if (el.tagName === 'TEXTAREA') return [el.value, el.selectionStart, el.selectionEnd];
  const sel = getSelection();
  if (!sel.rangeCount || !el.contains(sel.anchorNode) || !el.contains(sel.focusNode)) return null;
  const range = sel.getRangeAt(0);
  const prefix = range.cloneRange();
  prefix.selectNodeContents(el);
  prefix.setEnd(range.startContainer, range.startOffset);
  const start = prefix.toString().length;
  return [el.textContent, start, start + range.toString().length];
}

function select(el, start, end) {
  if (el.tagName === 'TEXTAREA') {
    el.setSelectionRange(start, end);
    return;
  }
  const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
  function point(offset) {
    walker.currentNode = el;
    while (walker.nextNode()) {
      const node = walker.currentNode;
      if (offset <= node.length) return [node, offset];
      offset -= node.length;
    }
    return [el, el.childNodes.length];
  }
  getSelection().setBaseAndExtent(...point(start), ...point(end));
}

const attached = new WeakSet();
export function assistEditor(el, language, header) {
  if (!el || attached.has(el)) return;
  attached.add(el);
  const python = language === 'python';
  el.style.tabSize = python ? '4' : '2';
  el.title = 'Tab to indent · Shift+Tab to outdent · Esc then Tab to leave';
  let leave = false;
  function handle(event, key) {
    if (event.defaultPrevented || !event.cancelable || event.isComposing || el.readOnly || !key) return;
    if (key.length === 1 && !Object.hasOwn(pairs, key) && !')]}'.includes(key)) return;
    const state = selection(el);
    if (!state) return;
    const change = editForKey(...state, key, python, event.shiftKey);
    if (!change) return;
    event.preventDefault();
    const { from, to, insert, anchor, head } = change;
    if (state[0].slice(from, to) !== insert) {
      select(el, from, to);
      // Native editing keeps browser undo/redo and the existing input/preview handlers.
      const ok = document.execCommand?.(insert ? 'insertText' : 'delete', false, insert);
      if (!ok) {
        if (el.tagName === 'TEXTAREA') el.setRangeText(insert, from, to);
        else {
          const range = getSelection().getRangeAt(0);
          range.deleteContents();
          range.insertNode(document.createTextNode(insert));
        }
        el.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }
    select(el, anchor, head);
  }
  el.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.key === 'Shift') return;
    const escapeTab = leave && event.key === 'Tab';
    leave = event.key === 'Escape';
    if (!escapeTab && ['Tab', 'Enter', 'Backspace'].includes(event.key)) handle(event, event.key);
  });
  el.addEventListener('beforeinput', (event) => {
    const keys = {
      insertText: event.data,
      insertLineBreak: 'Enter',
      insertParagraph: 'Enter',
      deleteContentBackward: 'Backspace',
    };
    if (keys[event.inputType]) handle(event, keys[event.inputType]);
  });
  if (python && header) {
    const note = document.createElement('span');
    note.setAttribute('role', 'status');
    note.style.marginInlineStart = '8px';
    header.append(note);
    const update = () => {
      note.textContent = pythonContext(el.value ?? el.textContent).warning;
      note.hidden = !note.textContent;
    };
    el.addEventListener('input', update);
    el.addEventListener('editorreset', update);
    update();
  }
}
