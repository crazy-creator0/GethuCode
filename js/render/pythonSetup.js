// A code sample runs alone unless the learner explicitly chooses prerequisites.
// Resolve code at click time so editing an earlier block affects both Run and Copy.
// A lesson can name what an example needs: its first line `# uses from above: Basket, build`
// selects the nearest earlier example that defines each name, and what that example needs itself.
const sources = new WeakMap();

const definitionOf = name => new RegExp('^(?:(?:(?:async )?def |class )' + name + '\\b|' + name + '\\s*(?:=(?!=)|:)|(?:from .+ )?import .*\\b' + name + '\\b)', 'm');

/** Positions of the earlier examples that example `index` says it uses, in chapter order. */
export function neededSetup(codes, index) {
  const needed = new Set();
  const visit = i => {
    const names = /^\s*# uses from above: (.+)$/m.exec(codes[i])?.[1].split(',') || [];
    for (const name of names) {
      const at = codes.slice(0, i).findLastIndex(code => definitionOf(name.trim()).test(code));
      if (at < 0 || needed.has(at)) continue;
      needed.add(at);
      visit(at);
    }
  };
  visit(index);
  return [...needed].sort((a, b) => a - b);
}

export function setupFor(code) {
  return (sources.get(code)?.choices || []).filter(item => item.check.checked)
    .map(item => '# Earlier example ' + item.number + '\n' + item.node.innerText);
}

// A name can be a typo or an intentional error. Suggest places to look, never run them.
export function suggestPythonSetup(code, error) {
  const source = sources.get(code);
  if (!source) return;
  const { cells, index, hint } = source;
  const name = error?.type === 'NameError' && error.msg.match(/^name '([a-zA-Z_]\w*)' is not defined$/)?.[1];
  hint.textContent = '';
  if (!name) return;
  const definition = definitionOf(name);
  const candidates = [];
  for (let i = index - 1; i >= 0 && candidates.length < 3; i--) {
    if (definition.test(cells[i].innerText)) candidates.unshift(i + 1);
  }
  if (candidates.length) hint.textContent = ' · Missing ' + name + '? Check example ' + candidates.join(', ');
}

export function mountPythonSetup(container) {
  const cells = [...container.querySelectorAll('code.lang-python[contenteditable="true"]')];
  const texts = cells.map(cell => cell.textContent);
  cells.forEach((code, index) => {
    if (!index || sources.has(code)) return;
    const block = code.closest('.live-code-block');
    if (!block) return;
    const panel = document.createElement('details');
    panel.className = 'python-setup';
    const summary = document.createElement('summary');
    const hint = document.createElement('span');
    hint.className = 'setup-hint';
    const update = () => {
      const count = setupFor(code).length;
      summary.textContent = 'Example ' + (index + 1) + (count ? ' · Run with ' + count + (count === 1 ? ' earlier example' : ' earlier examples') : ' · Runs alone · Choose earlier setup');
      hint.textContent = '';
      summary.append(hint);
    };
    const help = document.createElement('p');
    help.textContent = 'Missing a name? Select the examples defining it. They run in chapter order using your edits. Skip deliberate failures and interactive input.';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'btn outline';
    copy.textContent = 'Copy with setup';
    copy.onclick = async () => {
      try {
        await navigator.clipboard.writeText([...setupFor(code), code.innerText].join('\n\n'));
        copy.textContent = 'Copied';
      } catch {
        copy.textContent = 'Clipboard unavailable';
      }
      setTimeout(() => { copy.textContent = 'Copy with setup'; }, 1500);
    };
    panel.append(summary, help, copy);
    const list = document.createElement('div');
    panel.append(list);
    const choices = [];
    sources.set(code, { cells, index, hint, choices });
    const buildChoices = () => {
      if (choices.length) return;
      cells.slice(0, index).forEach((node, i) => {
        const check = document.createElement('input');
        check.type = 'checkbox';
        check.onchange = () => {
          update();
          window.updateTutorialPreview(code.id, 'python', { edited: true });
        };
        const label = document.createElement('label');
        const text = document.createElement('span');
        label.append(check, text);
        list.append(label);
        choices.push({ node, number: i + 1, check, text });
      });
    };
    panel.ontoggle = () => {
      if (!panel.open) return;
      buildChoices();
      for (const item of choices) {
        const content = item.node.innerText;
        item.text.textContent = item.number + ' · ' + content.split('\n').filter(line => line.trim()).slice(0, 2).join(' ').slice(0, 105);
        item.text.title = content;
      }
    };
    const needed = neededSetup(texts, index);
    if (needed.length) {
      buildChoices();
      for (const i of needed) choices[i].check.checked = true;
    }
    update();
    block.querySelector('.code-block-body').before(panel);
  });
}
