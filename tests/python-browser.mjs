import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { MISTAKES } from './frontend-pro.mistakes.js';
import { WEB_MISTAKES } from './web-plus.mistakes.js';

export async function verifyPythonLessons(page) {
  await verifySqlTrack(page);
  await verifySoloGym(page);
  await verifyFrontendPro(page);
  await verifyWebPlus(page);
  await verifyReasoningBook(page);
  await verifyDataExamples(page);
  const { LESSONS } = await import('../js/data/lessons.js');
  for (const { id, path } of LESSONS.filter(lesson => lesson.id.startsWith('python-'))) {
    const report = await page.evaluate(async ({ id, md }) => {
      const { parseChapters } = await import('/js/render/reader.js');
      const { trackChallenges } = await import('/js/engine/core.js');
      const template = document.createElement('template');
      const chapters = parseChapters(md, id);
      const counts = { 'python-foundation': 6, 'python-core': 8, 'python-web': 14, 'python-extras': 8, 'python-shop': 10, 'python-summarizer': 1 };
      if (counts[id] && chapters.length !== counts[id]) throw Error(`${id} chapter count ${chapters.length}`);
      template.innerHTML = chapters.map(c => c.html).join('\n');
      const links = [...template.content.querySelectorAll('.challenge-link')].map(a => a.dataset.title);
      return { links, expected: trackChallenges(id).map(c => c.title) };
    }, { id, md: readFileSync(path, 'utf8') });
    assert.deepEqual(report.links, report.expected, `${id} rendered links`);
    console.log(id, report.links.length, 'rendered links verified');
  }

  // Exercise the real map and last-chapter controls with temporary in-memory progress.
  const navigation = await page.evaluate(async () => {
    await (await import('/js/render/pages.js')).loadAllPages();
    const { renderPanel } = await import('/js/render/panel.js');
    const { STATE } = await import('/js/engine/app-context.js');
    const { VIEW } = await import('/js/engine/view-state.js');
    const { trackChallenges } = await import('/js/engine/core.js');
    const saved = { langPref: STATE.langPref, progress: STATE.progress };
    const view = { ...VIEW };
    const pass = id => trackChallenges(id).forEach(c => { STATE.progress[c.id] = { pass: true }; });
    const footer = async id => {
      VIEW.lessonId = id;
      VIEW.chapterIdx = 999;
      const panel = renderPanel();
      for (let i = 0; i < 100 && !panel.querySelector('.chapter-done-label'); i++) {
        if (panel.querySelector('.reader-error, .locked-state')) break;
        await new Promise(resolve => setTimeout(resolve, 30));
      }
      if (!panel.querySelector('.chapter-done-label')) throw Error(`${id} ${panel.textContent.slice(-350)}`);
      return [...panel.querySelectorAll('.chapter-nav-btn')].map(b => b.textContent)
        .filter(label => label.startsWith('Next:') || label.includes('Challenges') || label === 'Python map');
    };
    try {
      Object.assign(STATE, { langPref: 'python', progress: {} });
      Object.assign(VIEW, { trackId: null, lessonId: 'python-web', showingPlayground: false });
      const locked = !!renderPanel().querySelector('.locked-state');
      for (const trackId of ['python-foundation', 'python-core', 'python-extras', 'python-web', 'python-polyglot']) {
        const items = trackChallenges(trackId);
        const project = items.find(c => c.assessment);
        for (const c of items.filter(c => !c.assessment)) STATE.progress[c.id] = { pass: true };
        Object.assign(VIEW, { lessonId: null, trackId, challengeId: null });
        const overview = renderPanel();
        if (overview.querySelector('.mastery-next')?.dataset.cid !== project.id ||
            overview.querySelector('.is-mastered') || !overview.querySelector('.mastery-score')?.textContent.startsWith('85%')) {
          throw Error(`Missing assessment recommendation for ${trackId}`);
        }
        STATE.progress[project.id] = { pass: true };
        if (!renderPanel().querySelector('.mastery-card.is-mastered')) throw Error(`Missing badge for ${trackId}`);
        delete STATE.progress[project.id];
      }
      VIEW.trackId = null;
      if (renderPanel().querySelectorAll('.gc-done').length !== 5) throw Error('Old practice progress lost');
      STATE.progress = {};
      pass('python-foundation');
      const foundation = await footer('python-foundation');
      const data = await footer('python-extras');
      pass('python-core');
      const core = await footer('python-core');
      pass('python-web');
      pass('python-polyglot');
      pass('python-extras');
      const reference = await footer('python-summarizer');
      VIEW.lessonId = null;
      return { locked, foundation, data, core, reference, title: renderPanel().querySelector('.gc-hero-title').textContent };
    } finally {
      Object.assign(STATE, saved);
      Object.assign(VIEW, view);
    }
  });
  const practice = '🏋️ Start Challenges';
  const map = 'Python map';
  const data = 'Next: Data Science →';
  const core = 'Next: Core →';
  assert.deepEqual(navigation, {
    locked: false, foundation: [practice, core, data, map], data: [practice, core, map],
    core: [practice, 'Next: Web & APIs →', data, map], reference: [map], title: 'Python map complete'
  });
  await verifyAssessmentFlow(page);
}

// The browser workflow uses a fresh, isolated test origin with the app CSP.
async function verifyAssessmentFlow(page) {
  const project = JSON.parse(readFileSync('languages/python/challenges/mastery/python-c4c-mastery.json', 'utf8'));
  const openTrack = async seed => page.evaluate(async seed => {
    const { STATE } = await import('/js/engine/app-context.js');
    const { VIEW } = await import('/js/engine/view-state.js');
    const { renderApp } = await import('/js/render/layout.js');
    const { trackChallenges } = await import('/js/engine/core.js');
    document.body.appendChild(document.createElement('div')).id = 'app';
    if (seed) {
      STATE.langPref = 'python';
      for (const c of trackChallenges('python-foundation')) {
        if (!c.assessment) STATE.progress[c.id] = { pass: true, attempts: 1 };
      }
    }
    Object.assign(VIEW, { trackId: 'python-foundation', lessonId: null, challengeId: null });
    renderApp();
  }, seed);
  await openTrack(true);
  const next = page.locator('.mastery-next');
  assert.equal(await next.getAttribute('data-cid'), project.id);
  await next.click();
  const editor = page.locator(`#codeEditor_${project.id}`);
  const run = page.locator(`#runBtn_${project.id}`);
  assert.equal(await editor.inputValue(), project.starterCode);
  await run.click();
  await page.getByText('This is still the starter code').waitFor(); // nothing written yet, so no test runs
  assert.equal(await page.locator('.test-result-row').count(), 0);
  await editor.fill(project.starterCode + '\n# first try');
  await run.click();
  await page.locator('.test-summary.some-fail').waitFor({ timeout: 90000 });
  assert.equal(await page.locator('.hint-ladder button, .hint-solution').count(), 0);
  await editor.fill(project.solutionCode);
  await run.click();
  await page.locator('.test-summary.all-pass').waitFor();
  await page.locator('.mastery-back').click();
  await page.locator('.mastery-card.is-mastered').waitFor();
  await page.reload();
  await openTrack(false);
  assert.match(await page.locator('.mastery-card.is-mastered .mastery-score').textContent(), /^100%/);
  console.log('Mastery submission and saved badge verified');
}

async function verifyCoreExamples(grade) {
  // Run the Chapter 11 lesson's examples against the actual Chapter 1 renderer.
  const renderer = JSON.parse(readFileSync('languages/python/challenges/projects/python-c1-project.json', 'utf8'));
  const lesson = readFileSync('languages/python/lesson/lessons/core.md', 'utf8');
  const blocks = [...lesson.matchAll(/```python(?: local)?\r?\n([\s\S]*?)\r?\n```/g)].map(match => match[1]);
  const iterator = blocks.find(code => code.includes('def pack(*items):'));
  assert(iterator, 'Chapter 5 iterator example missing');
  const packed = await grade(`${iterator}\ndef check_pack():\n    return [pack(*source), pack(*orders)]`,
    { ...renderer, functionSignature: 'def check_pack():',
      testCases: [{ input: [], expected: [[], ['tea', 'bun', 'lime']] }] });
  assert.equal(packed.ok, true, JSON.stringify(packed));
  const web = readFileSync('languages/python/lesson/lessons/web-apis.md', 'utf8');
  const profile = [...web.matchAll(/```python(?: local)?\r?\n([\s\S]*?)\r?\n```/g)].find(m => m[1].includes('profiler = cProfile.Profile()'));
  const checks = [
    [blocks.find(b => b.includes('class Car:')), 'return Car().drive()', 'Engine running — Wheels spinning'],
    [blocks.find(b => b.includes('shallow = original.copy()')), 'return [alias is original, shallow is original, alias[0]["qty"], independent[0]["qty"]]', [true, false, 5, 2]],
    [blocks.find(b => b.includes('def check_copy(')), 'from copy import deepcopy\n    check_copy(deepcopy)\n    try: check_copy(list.copy)\n    except AssertionError: return True', true],
    [blocks.find(b => b.includes('lookup = set(values)')), 'return 999 in lookup and 999 in values', true],
    [profile?.[1], 'return sum(row[1] for key, row in stats.stats.items() if key[2] == "ascii_canvas")', 100]
  ];
  for (const [snippet, check, expected] of checks) {
    assert(snippet, `Missing example for ${check}`);
    const result = await grade(`${snippet}\ndef check_lab():\n    ${check}`, {
      ...renderer, functionSignature: 'def check_lab():', testCases: [{ input: [], expected }]
    });
    assert.equal(result.ok, true, `${check} ${JSON.stringify(result)}`);
  }
  const first = blocks.find(code => code.includes('def test_canvas_creates_box('));
  const widths = blocks.find(code => code.includes('def test_canvas_width('));
  const code = [renderer.solutionCode, first.replace('from python_c1_project import ascii_canvas', ''), widths,
    'def check_examples():', '    test_canvas_creates_box()',
    '    for pair in test_canvas_width.pytestmark[0].args[1]: test_canvas_width(*pair)',
    '    return True'].join('\n\n');
  const examples = await grade(code, { ...renderer, functionSignature: 'def check_examples():',
    testCases: [{ input: [], expected: true }] });
  assert.equal(examples.ok, true, JSON.stringify(examples));
}

export async function verifyProjects(grade) {
  async function verify(path, mutations, alternatives = []) {
    const challenge = JSON.parse(readFileSync(`languages/python/challenges/${path}.json`, 'utf8'));
    const { solutionCode, starterCode, testCases, title } = challenge;
    for (const code of [solutionCode, ...alternatives.map(make => make(solutionCode))]) {
      const result = await grade(code, challenge);
      assert.equal(result.ok, true, `${title} ${JSON.stringify(result)}`);
      assert.equal(result.results.length, testCases.length);
      assert(result.results.every(test => test.pass && !test.error));
    }
    for (const [label, code] of [['starter', starterCode], ...Object.entries(mutations(solutionCode))]) {
      assert.notEqual(code, solutionCode, `${title} unchanged mutation ${label}`);
      const negative = await grade(code, challenge);
      assert.equal(negative.ok, false, `${title} accepted ${label}`);
      assert.equal(negative.results.length, testCases.length);
      assert(negative.results.some(test => !test.pass));
      assert(!negative.error, `${title} runtime error ${JSON.stringify(negative)}`);
    }
    console.log(`${title} passed browser grading`);
  }

  await verify('mastery/python-c4c-mastery', code => ({
    'missing reserve': code.replace('reserve - units', '-units'),
    'alphabetical only': code.replace('(-row[1], row[0])', 'row[0]'),
    'changes input': code.replace('needed =', 'orders.reverse()\n    needed ='),
    'includes zero': code.replace('units > 0', 'units >= 0')
  }), [() => `def restock(stock, orders, reserve):
    from collections import Counter
    demand = Counter()
    for key, count in orders:
        demand[key] += count
    result = []
    for key in set(stock) | set(demand):
        gap = demand[key] + reserve - stock.get(key, 0)
        if gap > 0:
            result.append([key, gap])
    return sorted(result, key=lambda pair: (-pair[1], pair[0]))`]);
  await verify('mastery/python-c12-mastery', code => ({
    'accepts boolean seats': code.replace('type(seats) is int', 'isinstance(seats, int)'),
    'last record wins': code.replace('accepted.setdefault(key.strip(), seats)', 'accepted[key.strip()] = seats'),
    'sorts IDs': code.replace('list(accepted)', 'sorted(accepted)'),
    'invalid ticket consumes ID': code.replace('seats > 0', 'seats >= 0')
  }));
  await verify('mastery/python-c28-mastery', code => ({
    'wrong denominator': code.replace('delayed / n', 'delayed / len(rows)'),
    'strict threshold': code.replace('n >= minimum', 'n > minimum'),
    'drops zero delays': code.replace('0 <= late', '0 < late'),
    'rounds rates': code.replace('100 * delayed / n', 'round(100 * delayed / n)')
  }));
  await verify('mastery/python-c24-mastery', code => ({
    'inclusive cursor': code.replace('i > after', 'i >= after'),
    'extra page': code.replace('len(matches) > limit', 'len(matches) >= limit'),
    'boolean cursor': code.replace('type(after) is not int', 'not isinstance(after, int)'),
    'skips ordering': code.replace('sorted(', 'list(')
  }));
  await verify('mastery/python-c14-mastery', code => ({
    'only accepts 200': code.replace('200 <= row["status"] < 300', 'row["status"] == 200'),
    'drops falsey payloads': code.replace('payload if success', 'payload if success and payload'),
    'leaks failed responses': code.replace('payload if success else None', 'payload'),
    'sorts responses': code.replace('return result', 'return sorted(result)')
  }));
  await verify('practice/python-c4c-duplicate', code => ({
    'sorts the caller’s list': code.replace('seen = set()', 'items.sort()\n    seen = set()'),
    'checks adjacent values only': 'def has_duplicate(items):\n    return any(a == b for a, b in zip(items, items[1:]))',
    'forgets zero': code.replace('seen.add(item)', 'if item: seen.add(item)'),
    'counts exactly two': 'def has_duplicate(items):\n    return any(items.count(x) == 2 for x in items)'
  }), [
    () => 'def has_duplicate(items):\n    ordered = sorted(items)\n    return any(a == b for a, b in zip(ordered, ordered[1:]))'
  ]);
  await verify('practice/python-c4c-twosum', code => ({
    'overwrites the earliest match': code.replace('if value not in seen:', 'if True:'),
    'prioritizes i instead of j': 'def two_sum(items, target):\n    return next(([i,j] for i in range(len(items)) for j in range(i+1,len(items)) if items[i]+items[j]==target), [])'
  }));
  await verify('practice/python-c4c-window', code => ({
    'ignores the last window': code.replace('len(values)', 'len(values)-1'),
    'assumes a nonnegative result': code.replace('best = total', 'best = max(0, total)')
  }));
  await verify('practice/python-c4c-pointers', code => ({
    'reuses a middle index': code.replace('left < right', 'left <= right'),
    'assumes every longer list contains a pair': 'def sorted_pair(items, target):\n    return len(items) > 1'
  }));
  await verify('practice/python-c4c-prefix', code => ({
    'discards repeated queries': code.replace('in queries]', 'in dict.fromkeys(map(tuple, queries))]'),
    'includes the right endpoint': code.replace('prefix[r]', 'prefix[min(r+1, len(values))]')
  }));
  await verify('practice/python-c4c-heap', code => ({
    'drops repeated values': code.replace('nsmallest(k, items)', 'nsmallest(k, set(items))'),
    'leaves a full selection unsorted': code.replace('import heapq', 'if k == len(items): return items\n    import heapq')
  }));
  await verify('practice/python-c4c-tree', code => ({
    'right subtree first': code.replace('preorder(tree[1]) + preorder(tree[2])', 'preorder(tree[2]) + preorder(tree[1])'),
    'visits by level': 'def preorder(tree):\n    queue, result = [tree], []\n    for node in queue:\n        if node: result.append(node[0]); queue.extend(node[1:])\n    return result'
  }));
  await verify('practice/python-c4c-graph', code => ({
    'uses a stack': code.replace('popleft()', 'pop()'),
    'sorts neighbors': code.replace('graph.get(node, [])', 'sorted(graph.get(node, []))')
  }));
  await verify('practice/python-c4c-backtrack', code => ({
    'reversed choice order': code.replace("'AB'", "'BA'"),
    'stops after two choices': code.replace('== n', '== min(n, 2)')
  }));
  await verify('practice/python-c4c-dp', code => ({
    'one extra step': code.replace('range(n)', 'range(n+1)'),
    'omits the empty climb': code.replace('return a', 'return a if n else 0')
  }));
  await verify('functions/python-c5-flex', code => ({
    'fixed number of arguments': 'def formatter(sep, a=None, b=None, c=None):\n    return sep.join(x for x in [a,b,c] if x is not None)',
    'six optional arguments': 'def formatter(sep, a=None, b=None, c=None, d=None, e=None, f=None):\n    return sep.join(x for x in [a,b,c,d,e,f] if x is not None)',
    'drops empty fields': code.replace('sep.join(items)', 'sep.join(filter(None, items))'),
    'uses a fixed separator': code.replace('sep.join', '"|".join'),
    'drops single items': code.replace('return sep.join(items)', 'return sep.join(items) if len(items) > 1 else ""')
  }), [
    () => 'def formatter(separator, *parts):\n    return separator.join(list(parts))'
  ]);
  await verify('functions/python-c5-decorator', code => ({
    'no decorator': 'def square(n):\n    return n*n',
    'returns a precomputed list': 'def square(n):\n    return [n*n]*3',
    'ignores the repetition count': code.replace('range(times)', 'range(3)'),
    'calls only once': code.replace('results = []', 'return [func(*args, **kwargs)] * times'),
    'loses metadata': code.replace('        @functools.wraps(func)\n', '')
  }), [
    code => code.replace(/results = \[\][\s\S]*?return results/, 'return [func(*args, **kwargs) for _ in range(times)]')
  ]);
  await verify('projects/python-c5-project', code => ({
    'missing wraps': code.replaceAll('    @functools.wraps(func)\n', ''),
    'one missing metadata link': code.replace('    @functools.wraps(func)\n', ''),
    'formatting alone': 'def base(word):\n    return f"╔═══╗\\n*** {word} ***\\n*** {word} ***\\n╚═══╝"',
    'ignores wrapped result': code.replace('result = func(*args, **kwargs)', 'result = args[0]'),
    'wrong order': code.replace('@double\n@emphasize', '@emphasize\n@double'),
    'missing decorator after stacking': `${code}\ndel frame`
  }), [
    code => code.replace('import functools', 'from functools import wraps').replaceAll('functools.wraps', 'wraps')
  ]);
  await verify('functions/python-c7-annotate', code => ({
    'missing input type': code.replace(': list[str]', ''),
    'missing result type': code.replace(' -> dict[str, int]', ''),
    'incorrect item type': code.replace('list[str]', 'list[int]'),
    'reversed mapping': code.replace('dict[str, int]', 'dict[int, str]'),
    'unparameterized types': code.replace('list[str]', 'list').replace('dict[str, int]', 'dict'),
    'returns booleans': code.replace('len(w)', 'True'),
    'drops empty strings': code.replace('in words}', 'in words if w}')
  }), [
    code => `from __future__ import annotations\n${code}`,
    code => `from typing import List, Dict\n${code.replace('list[', 'List[').replace('dict[', 'Dict[')}`
  ]);
  await verify('system-io/python-c8-safe', code => ({
    'swallows unrelated errors': code.replace('except ZeroDivisionError:', 'except Exception:'),
    'checks zero without catching division errors': 'def safe_divide(a, b):\n    return a / b if b else None',
    'returns zero on error': code.replace('return None', 'return 0'),
    'floor division': code.replace('a / b', 'a // b'),
    'discards zero results': code.replace('return a / b', 'return a / b or None')
  }), [
    code => `${code.replace('return a / b', 'value = a / b')}\n    else:\n        return value`
  ]);
  await verify('projects/python-c8-project', code => ({
    'wrong boundary': code.replace('> 10', '>= 10'),
    'missing warnings': code.replace('logging.warning', 'logging.info'),
    'first error only': code.replace('errors.append(e)', 'errors.append(e); break'),
    'wrong exception': code.replace('raise ParseError', 'raise ValidationError'),
    'swallowed group': code.replace('raise ExceptionGroup("Batch processing failed", errors)', 'return []'),
    'partial results': code.replace('return []', 'return ["OK"]'),
    'wrapper only': 'def safe_process(items):\n    return [i.upper() for i in items] if all(0 < len(i) <= 10 for i in items) else []'
  }));
  await verify('strings/python-c9-convert', code => ({
    'count only': code.replace('json.dump(rows, f, indent=2)', 'pass'),
    'header included': code.replace('return len(rows)', 'return len(rows) + 1'),
    'wrong contents': code.replace('json.dump(rows,', 'json.dump([],'),
    'compact output': code.replace(', indent=2', ''),
    'wrong row order': code.replace('list(reader)', 'list(reader)[::-1]')
  }));
  await verify('collections/python-c9-explorer', code => ({
    'recursive search': code.replace('path.glob', 'path.rglob'),
    'counts directories': code.replace('if not f.is_file():', 'if False:'),
    'character count': code.replace('f.stat().st_size', 'len(f.read_text())'),
    'filename order': code.replace(', key=lambda item: item.stem', ''),
    'includes other extensions': code.replace('*.txt', '*')
  }));
  await verify('projects/python-c9-project', code => ({
    'nonrecursive': code.replace('root.rglob', 'root.glob'),
    'case sensitive': code.replace('ext.lower()', 'ext'),
    'ignores report': code.replace('if report_file.is_file():', 'if False:'),
    'directory as report': code.replace('report_file.is_file()', 'report_file.exists()'),
    'reverse order': code.replace('sorted(categories.items())', 'sorted(categories.items(), reverse=True)')
  }));
  await verify('sql/python-c10-sqlite', code => ({
    'hard-coded default': code.replace('if products is None:', 'if True:'),
    'wrong cutoff': code.replace('price > ?', 'price >= ?'),
    'wrong sort': code.replace('price DESC', 'price ASC'),
    'wrong schema': code.replace('TEXT NOT NULL', 'TEXT'),
    'no parameters': code.replace('price > ?', 'price > 5').replace('(min_price,)', '()'),
    'no database': 'def setup_database(products=None, min_price=5.0):\n    return []'
  }));
  await verify('projects/python-c10-project', code => ({
    'unseeded database': code.replace('\nseed_gallery()\n', '\n'),
    'wrong order': code.replace('year.asc()', 'year.desc()'),
    'searches medium': code.replace('Artwork.title.icontains', 'Artwork.medium.icontains'),
    'wildcard keyword': code.replace('autoescape=True', 'autoescape=False'),
    'wrong default': code.replace('default="digital"', 'default="oil"')
  }));
  await verify('testing/python-c11-test', code => ({
    'vacuous assertions': code.replace(/assert [^\n]+/g, 'assert True'),
    'wrong expectation': code.replace('== 30', '== 31'),
    'missing average': code.replace('assert result["avg"] == 20.0', 'assert True'),
    'missing empty check': code.replace('assert analyze_scores([]) is None', 'assert True'),
    'missing single count': code.replace('assert result["count"] == 1', 'assert True')
  }));
  await verify('projects/python-c11-project', code => ({
    'no empty assertion': code.replace('assert result == ""', 'pass'),
    'no corner assertions': code.replace(/assert lines\[.\].startswith[^\n]+/g, 'pass'),
    'weak property': code.replace('assert word.upper() in lines[1]', 'assert True')
  }));
  await verify('system-io/python-c12-api', code => ({
    'missing health': code.replace('@app.get("/health")', ''),
    'wrong method': code.replace('get("/echo")', 'post("/echo")'),
    'optional text': code.replace('Query(...)', 'Query("")'),
    'byte count': code.replace('len(text)', 'len(text.encode())'),
    'hardcoded echo': code.replace('"message": text', '"message": "hello"')
  }));
  await verify('projects/python-c12-project', code => ({
    'wrong creation status': code.replace('status_code=201', 'status_code=200'),
    'reused ID': code.replace('"id": next_id', '"id": len(store) + 1'),
    'accepts empty words': code.replace('min_length=1', 'min_length=0'),
    'delete body': code.replace('return Response(status_code=204)', 'return Response(content="deleted", status_code=204)'),
    'wrong style': code.replace('* {word_up} *', '| {word_up} |')
  }));
  await verify('projects/python-c13-project', code => ({
    'ignores limit': code.replace('Semaphore(max_concurrent)', 'Semaphore(3)'),
    'no yield': code.replace('await asyncio.sleep(0)', 'pass'),
    'missing validation': code.replace('if max_concurrent < 1:', 'if False:'),
    'reversed results': code.replace('for task in tasks]', 'for task in reversed(tasks)]'),
    'no task group': code.replace('tasks = [tg.create_task(render_one(word, semaphore)) for word in words]', 'return await asyncio.gather(*(render_one(word, semaphore) for word in words))')
  }));
  await verify('projects/python-c14-project', code => ({
    'wrong rows': code.replace('return [dict(row) for row in rows]', 'return []'),
    'empty config accepted': code.replace('if not db_url or not secret:', 'if False:'),
    'wrong allowlist': code.replace('origin in allowed', 'True'),
    'filename ignored': code.replace('bool(filename)', 'True'),
    'wrong search parameter': code.replace('(name,)', '("Widget",)')
  }));
  await verify('projects/python-c15-project', code => ({
    'wrong port': code.replace('port: int = 8000', 'port: int = 5000'),
    'wrong level': code.replace('"level": "ERROR"', '"level": "WARNING"'),
    'missing runner': code.replace('FROM python:3.12-slim AS runner', ''),
    'missing audit': code.replace('run: pip-audit', 'run: pytest'),
    'wrong call count': code.replace('number=100', 'number=1')
  }));
  await verify('polyglot/python-univ-poly-03', code => ({
    'unbounded': code.replace('Semaphore(max_concurrent)', 'Semaphore(100)'),
    'no concurrency': code.replace('await asyncio.sleep(0)', 'pass'),
    'wrong status': code.replace('url, 200', 'url, 404'),
    'wrong order': code.replace('for url in urls', 'for url in reversed(urls)')
  }));
  await verify('sql/python-univ-sql-01', code => ({
    'exclusive cutoff': code.replace('age >= ?', 'age > ?'),
    'wrong order': code.replace('ORDER BY age', 'ORDER BY age DESC'),
    'first row only': code.replace('fetchall()', 'fetchall()[:1]'),
    'no cursor': code.replace(/ {4}cursor\.execute[^\n]+/, '    return []')
  }));
  await verify('sql/python-univ-sql-02', code => ({
    'no commit': code.replace('conn.commit()', 'pass'),
    'no rollback': code.replace('conn.rollback()', 'pass'),
    'fixed ID': code.replace('cursor.lastrowid', '1'),
    'wrong data': code.replace('(name, age))', '(name, 10))')
  }));
  await verify('sql/python-univ-sql-03', code => ({
    'drops customers': code.replace('LEFT JOIN', 'INNER JOIN'),
    'counts missing orders': code.replace('COUNT(o.id)', 'COUNT(*)'),
    'combines names': code.replace('GROUP BY c.id', 'GROUP BY c.name'),
    'reversed ties': code.replace('c.id ASC', 'c.id DESC')
  }));
  await verify('testing/python-univ-test-01', code => ({
    'missing zero case': code.replace('assert calculate_discount(50, 0) == approx(50.0)', 'pass'),
    'strict equality': code.replace('approx(90.0)', '90.0'),
    'wrong expectation': code.replace('approx(100.0)', 'approx(99.0)'),
    'constant assertion': code.replace('calculate_discount(200, 50)', '100')
  }));
  await verify('testing/python-univ-test-02', code => ({
    'no URL assertion': code.replace("assert url == 'https://api.example.com/users/1'", 'pass'),
    'no response assertion': code.replace(/assert result == .+/, 'pass'),
    'no mock': code.replace("monkeypatch.setattr(requests, 'get', mock_get)", 'pass'),
    'only checks name': code.replace(/assert result == .+/, "assert result['name'] == 'Alice'")
  }));
  await verify('testing/python-univ-test-03', code => ({
    'omitted example': code.replace("('noat', False),", ''),
    'wrong expected value': code.replace("('a@', False)", "('a@', True)"),
    'no assertion': code.replace('assert validate_email(email) == expected', 'pass'),
    'skipped invalid emails': code.replace('assert validate_email', 'if expected: assert validate_email')
  }));
  await verify('devops/python-univ-devops-02', code => ({
    'returns exception text': code.replace("raise ValueError('SECRET_KEY required in production')", "return 'ValueError'"),
    'string port': code.replace('int(os.environ', 'str(os.environ'),
    'truthy false string': code.replace("debug_str == 'true'", "bool(debug_str)"),
    'unknown environment accepted': code.replace("if env not in", "if False and env not in")
  }));
  await verify('devops/python-univ-devops-03', code => ({
    'old timestamp': code.replace('datetime.now(timezone.utc).isoformat()', "'2000-01-01T00:00:00Z'"),
    'no timezone': code.replace('datetime.now(timezone.utc)', 'datetime.now()'),
    'unsorted': code.replace('sort_keys=True', 'sort_keys=False'),
    'lost extras': code.replace('**extra,', ''),
    'wrong service': code.replace("'myapp'", "'other'")
  }));
  await verify('security/python-univ-sec-01', code => ({
    'wrong verifier input': code.replace('password, row[2]', 'password, row[1]'),
    'wrong result keys': code.replace('"username": row[1]', '"name": row[1]'),
    'wrong bound value': code.replace('(username,)', '("river",)'),
    'no lookup': code.replace('cursor.execute', 'return None\n    cursor.execute')
  }));
  await verify('security/python-univ-sec-02', code => ({
    'no escaping': code.replace('escape(data, quote=False)', 'data'),
    'extra closing br': code.replace(" and tag != 'br'", ''),
    'unknown elements': code.replace('if tag in allowed:', 'if True:'),
    'lost attributes handling': code.replace('output.append(f"<{tag}>")', 'output.append(self.get_starttag_text())'),
    'no end tags': code.replace('output.append(f"</{tag}>")', 'pass')
  }));
  await verify('security/python-univ-sec-03', code => ({
    'always rejects': 'def validate_token(token, secret):\n    return None',
    'ignores expiration': code.replace('expires <= time.time()', 'False'),
    'missing role check': code.replace('"role", "exp"', '"exp"'),
    'drops extra fields': code.replace('return payload', 'return {k: payload[k] for k in ("user_id", "role", "exp")}')
  }));
  await verify('polyglot/python-univ-poly-01', code => ({
    'misses combined multiples': code.replace('i % 15 == 0', 'False'),
    'excludes last number': code.replace('n + 1', 'n')
  }));
  await verify('polyglot/python-univ-poly-02', code => ({
    'keeps odd numbers': code.replace('x % 2 == 0', 'x % 2 == 1'),
    'adds instead of squaring': code.replace('x * x', 'x + x')
  }));
  await verify('devops/python-c16-bridge', code => ({
    'wrong authorization': code.replace('Bearer ', 'Token '),
    'wrong status': code.replace('statusCode === 401', 'statusCode === 400'),
    'body omitted': code.replace('body != null', 'body'),
    'wrong storage key': code.replaceAll('auth_token', 'token'),
    'missing read': code.replace("return __storage['auth_token'] || null", 'return null')
  }));
  // GfG gap exercises (operators, scope, map/filter/reduce, iterators, os, modules, mini projects).
  await verify('practice/python-c1-ops', code => ({
    'no brackets': code.replace('(member or code == "KAVI10") and', 'member or code == "KAVI10" and'),
    'strict limit': code.replace('total >= 500', 'total > 500')
  }));
  await verify('practice/python-c1-scope', code => ({
    'resets total': code.replace('total += x', 'total = x')
  }));
  await verify('practice/python-c2-guess', code => ({
    'no try limit': code.replace('guesses[:5]', 'guesses'),
    'counts from zero': code.replace('start=1', 'start=0')
  }));
  await verify('practice/python-c2-rps', code => ({
    'scores unknown moves': code.replace('            continue\n', '            pass\n'),
    'reversed rule': code.replace('beats[a] == b', 'beats[b] == a')
  }));
  await verify('practice/python-c3-lru', code => ({
    'never moves repeats': code.replace('        box.move_to_end(item)\n', ''),
    'drops newest': code.replace('popitem(last=False)', 'popitem()')
  }));
  await verify('practice/python-c3-ttt', code => ({
    'rows only': code.replace('lines += [', 'lines + ['),
    'one diagonal': code.replace('    lines.append(board[0][2] + board[1][1] + board[2][0])\n', '')
  }));
  await verify('functions/python-c5-pipeline', code => ({
    'filters before tax': code.replace('lambda p: p > limit, taxed', 'lambda p: p > limit, prices'),
    'no start value': code.replace('kept, 0)', 'kept)')
  }));
  await verify('oop/python-c6-iter', code => ({
    'ignores step': code.replace('self.current += self.step', 'self.current += 1'),
    'excludes stop': code.replace('self.current > self.stop', 'self.current >= self.stop')
  }));
  await verify('oop/python-c6-bank', code => ({
    'overdraft allowed': code.replace('if amount > self._balance:\n            return "Insufficient funds"\n        ', ''),
    'negative deposit': code.replace('        if amount <= 0:\n            return "Invalid amount"\n        self._balance += amount', '        self._balance += amount')
  }));
  await verify('system-io/python-c9-tree', code => ({
    'top folder only': code.replace('for folder, subfolders, files in os.walk(base):\n            for name in files:', 'for name in os.listdir(base):\n            if os.path.isfile(os.path.join(base, name)):'),
    'whole name as key': code.replace('os.path.splitext(name)[1]', 'name')
  }));
  await verify('system-io/python-c9-stats', code => ({
    'rounds down': code.replace('math.ceil(avg)', 'math.floor(avg)'),
    'middle item': code.replace('statistics.median(bills)', 'sorted(bills)[len(bills) // 2]')
  }));
  await verify('system-io/python-c9-zip', code => ({
    'character count': code.replace('z.writestr(name, text.encode("utf-8"))', 'z.writestr(name, text)').replace('info.file_size', 'len(z.read(info).decode())'),
    'unsorted': code.replace('return sorted([info.filename, info.file_size] for info in z.infolist())', 'return [[info.filename, info.file_size] for info in z.infolist()][::-1]')
  }));
  await verify('system-io/python-c9-soup', code => ({
    'keeps sold out': code.replace('            continue\n        tag', '            pass\n        tag'),
    'keeps spaces': code.replace('item.h3.get_text(strip=True)', 'item.h3.text')
  }));
  await verify('ladder/python-c5-p-surcharge', code => ({
    "subtracts charge": code.replace("price + fee", "price - fee")
  }));
  await verify('ladder/python-c5-p-long-labels', code => ({
    "keeps short labels": code.replace("> size", "< size")
  }));
  await verify('ladder/python-c5-p-tray', code => ({
    "drops duplicate prices": code.replace("sum(prices)", "sum(set(prices))")
  }));
  await verify('ladder/python-c5-p-trip', code => ({
    "discounts fee too": code.replace("price-discount) + fee", "price-discount + fee)")
  }));
  await verify('ladder/python-c5-p-pipeline', code => ({
    "reverses pipeline": code.replace("in steps:", "in reversed(steps):")
  }));
  await verify('ladder/python-c5-p-audit', code => ({
    "logs transformed inputs": code.replace("log.append(name)", "log.append(name.lower())")
  }));
  await verify('ladder/python-c5-p-jars', code => ({
    "forgets previous tips": code.replace("balance += n", "balance = n")
  }));
  await verify('ladder/python-c5-p-cache-hits', code => ({
    "evicts newest": code.replace("last=False", "last=True")
  }));
  await verify('ladder/python-c6-p-ink', code => ({
    "resets ink per job": code.replace("self.left-size", "10-size")
  }));
  await verify('ladder/python-c6-p-plates', code => ({
    "leaves trailing spaces": code.replace(".strip()", ".lstrip()")
  }));
  await verify('ladder/python-c6-p-perimeters', code => ({
    "computes area": code.replace("2*(self.w+self.h)", "self.w*self.h")
  }));
  await verify('ladder/python-c6-p-borrow', code => ({
    "accepts third book": code.replace("< 2", "<= 2")
  }));
  await verify('ladder/python-c6-p-tickets', code => ({
    "rounds up": code.replace("fare // 2", "(fare+1) // 2")
  }));
  await verify('ladder/python-c6-p-clock-add', code => ({
    "reverses negative adjustments": code.replace("n % 60", "abs(n) % 60")
  }));
  await verify('ladder/python-c6-p-lockers', code => ({
    "removes oldest": code.replace(".pop()", ".pop(0)")
  }));
  await verify('ladder/python-c6-p-rotation', code => ({
    "allows consecutive repeats": code.replace("name != last", "True")
  }));
  await verify('ladder/python-c8-p-meters', code => ({
    "stops on invalid": code.replace("continue", "break")
  }));
  await verify('ladder/python-c8-p-labels', code => ({
    "replaces empty values": code.replace("row['label']", "row['label'] or '?'")
  }));
  await verify('ladder/python-c8-p-shares', code => ({
    "returns fractional portions": code.replace("a//b", "a/b")
  }));
  await verify('ladder/python-c8-p-warnings', code => ({
    "excludes warnings": code.replace(">= logging", "> logging")
  }));
  await verify('ladder/python-c8-p-invalid', code => ({
    "zero based positions": code.replace("rows,1", "rows,0")
  }));
  await verify('ladder/python-c8-p-probe', code => ({
    "skips last attempt": code.replace("retries+1", "retries")
  }));
  await verify('ladder/python-c8-p-transfer', code => ({
    "rejects exact depletion": code.replace("trial < 0", "trial <= 0")
  }));
  await verify('ladder/python-c8-p-bursts', code => ({
    "excludes exact interval": code.replace(">= 5", "> 5")
  }));
  await verify('ladder/python-c9-p-stems', code => ({
    "includes suffix": code.replace(".stem", ".name")
  }));
  await verify('ladder/python-c9-p-lines', code => ({
    "drops blank lines": code.replace("text.splitlines()", "text.strip().splitlines()")
  }));
  await verify('ladder/python-c9-p-byte-count', code => ({
    "omits terminators": code.replace(" + 1 for", " for")
  }));
  await verify('ladder/python-c9-p-csv-names', code => ({
    "reads town": code.replace("row[0]", "row[-1]")
  }));
  await verify('ladder/python-c9-p-manifest', code => ({
    "deletes false values": code.replace("v is None", "not v")
  }));
  await verify('ladder/python-c9-p-quotas', code => ({
    "uses basename": code.replace(".parent)", ".parent.name)")
  }));
  await verify('ladder/python-c9-p-records', code => ({
    "abandons later rows": code.replace("continue", "break")
  }));
  await verify('ladder/python-c9-p-tail-args', code => ({
    "keeps separator": code.replace("names.extend(it)", "names.append(token)")
  }));
  await verify('ladder/python-c10-p-active', code => ({
    "returns deficits": code.replace("> 0", "< 0")
  }));
  await verify('ladder/python-c10-p-known', code => ({
    "counts nulls": code.replace("COUNT(units)", "COUNT(*)")
  }));
  await verify('ladder/python-c10-p-directory', code => ({
    "reversed directory": code.replace("BY name", "BY name DESC")
  }));
  await verify('ladder/python-c10-p-surplus', code => ({
    "checks individual credits": code.replace("SUM(units) >", "MAX(units) >")
  }));
  await verify('ladder/python-c10-p-scans', code => ({
    "first scan": code.replace("MAX(rowid)", "MIN(rowid)")
  }));
  await verify('ladder/python-c10-p-above', code => ({
    "global mean": code.replace("b.name=a.name", "1=1")
  }));
  await verify('ladder/python-c10-p-running', code => ({
    "global running sum": code.replace("PARTITION BY name ", "")
  }));
  await verify('ladder/python-c10-p-trials', code => ({
    "skips second score after tie": code.replace("DENSE_RANK", "RANK")
  }));
  await verify('ladder/python-c11-p-mismatches', code => ({
    "lists passes": code.replace("a != b", "a == b")
  }));
  await verify('ladder/python-c11-p-tolerant', code => ({
    "one sided error": code.replace("abs(a-b)", "(a-b)")
  }));
  await verify('ladder/python-c11-p-test-names', code => ({
    "missing underscore": code.replace("startswith('test_')", "startswith('test')")
  }));
  await verify('ladder/python-c11-p-flaky', code => ({
    "flags consistent failures": code.replace("len(v)==2", "False in v")
  }));
  await verify('ladder/python-c11-p-calls', code => ({
    "reuses earlier calls": code.replace("name in it", "name in actual")
  }));
  await verify('ladder/python-c11-p-boundaries', code => ({
    "checks inside upper edge": code.replace("b,b+1", "b,b-1")
  }));
  await verify('ladder/python-c11-p-survivors', code => ({
    "includes untested variants": code.replace(" & tested", "")
  }));
  await verify('ladder/python-c11-p-leaks', code => ({
    "closes oldest first": code.replace("stack.pop()", "stack.pop(0)")
  }));
  await verify('capstones/python-c12-cap-shop', code => ({
    'charges repeated clicks': code.replace('key in orders or not cart', 'not cart'),
    'rejects last item': code.replace('q > stock.get', 'q >= stock.get'),
    'refund leaves net unchanged': code.replace('net -= orders[key][0]', 'net -= 0')
  }));
  await verify('capstones/python-c9-cap-library', code => ({
    'counts checkout day': code.replace('days=14', 'days=13'),
    'drops paid fees on reload': code.replace('paid, rows = json.loads(saved)', '_, rows = json.loads(saved)\n            paid = 0'),
    'uses checkout order': code.replace('sorted(active.items())', 'active.items()')
  }));
  // Exercises of the labs that fill gaps in Core.
  await verify('practice/python-c5-shared', code => ({
    'changes the given list': code.replace('return order + [item]', 'order.append(item)\n    return order'),
    'empty order is replaced': code.replace('if order is None:', 'if not order:').replace('return order + [item]', 'order += [item]\n    return order')
  }));
  await verify('practice/python-c5-strict', code => ({
    'gst by position': code.replace('qty=1, *, gst', 'qty=1, gst'),
    'price by name': code.replace('price, /, qty', 'price, qty')
  }));
  await verify('practice/python-c6-playlist', code => ({
    'shares the list': code.replace('list(songs)', 'songs'),
    'slice is a plain list': code.replace('return Playlist(self.songs[i])', 'return self.songs[i]')
  }));
  await verify('practice/python-c6-money', code => ({
    'hash ignores the values': code.replace('hash((self.amount, self.currency))', 'id(self)'),
    'currency not checked': code.replace('if self.currency != other.currency:', 'if False:')
  }));
  await verify('practice/python-c6-guarded', code => ({
    'zero refused': code.replace('value < 0', 'value <= 0'),
    'check skipped at the start': code.replace('self.price = price', 'self._price = price')
  }));
  await verify('practice/python-c6-mixins', code => ({
    'skips the other mixins': code.replaceAll('super()', 'Tea()')
  }));
  await verify('practice/python-c6-status', code => ({
    'ready can be cancelled': code.replace('Status.READY: {Status.PAID}', 'Status.READY: {Status.PAID, Status.CANCELLED}')
  }));
  await verify('practice/python-c6-registry', code => ({
    'rules shared by all registries': code.replace('    def __init__(self):\n        self.rules = {}', '    rules = {}'),
    'function lost': code.replace('            return func\n', '')
  }));
  await verify('practice/python-c8-undo', code => ({
    'error swallowed': code.replace('        raise\n', ''),
    'only the name moves': code.replace('stock.clear()\n        stock.update(before)', 'stock = before')
  }));
  await verify('practice/python-c10-bestseller', code => ({
    'ties not sorted': code.replace('total DESC, item)', 'total DESC, item DESC)'),
    'limit is strict': code.replace('total >= 50', 'total > 50')
  }));
  // One exercise per lab of Core and Web (scripts/build_core_labs.py and build_web_labs.py), with typical mistakes.
  for (const track of ['python-pt2', 'python-pt3']) {
    for (const [id, changes] of Object.entries(JSON.parse(readFileSync(`tests/python-mistakes-${track}.json`, 'utf8')))) {
      const challenge = JSON.parse(readFileSync(`languages/python/challenges/labs/${id}.json`, 'utf8'));
      for (const [from, to] of changes) {
        assert(challenge.solutionCode.includes(from), `${id}: ${from}`);
        const result = await grade(challenge.solutionCode.replaceAll(from, () => to), challenge);
        assert.equal(result.ok, false, `${id} accepts ${JSON.stringify(to)} instead of ${JSON.stringify(from)}`);
      }
    }
  }
  await verifyCoreExamples(grade);
}

/** Exercise the rendered Python book with the same trace runner used by the Run button. */
export async function verifyReasoningBook(page) {
  const md = readFileSync('languages/python/lesson/lessons/reasoning.md', 'utf8');
  const count = await page.evaluate(async text => {
    const { parseChapters } = await import('/js/render/reader.js');
    const { foldDeeper, chapterLabs, buildLabStepper } = await import('/js/render/labsteps.js');
    const { mountRecall } = await import('/js/render/recall.js');
    const { tracePython } = await import('/js/engine/executor.js');
    const chapters = parseChapters(text, 'python-reasoning');
    for (const chapter of chapters) {
      const root = document.createElement('article');
      root.innerHTML = chapter.html;
      const labs = chapterLabs(root, chapter, () => []);
      foldDeeper(root);
      const blocks = [...root.querySelectorAll('code.lang-python')];
      if (labs.length !== 2 || blocks.length !== 3 || !blocks[2].closest('details') || blocks[1].closest('details')) {
        throw Error(chapter.title + ' needs two labs and a folded answer');
      }
      buildLabStepper(root, chapter, labs, { status: () => ({ done: false }), open() {} });
      mountRecall(root, 'python-reasoning');
      if (root.querySelectorAll('.lab-panel .recall-card').length !== 1) throw Error(chapter.title + ' missing review');

      for (const [index, block] of blocks.entries()) {
        const code = block.textContent;
        const result = await tracePython(code, [], 15000, []);
        const ok = index === 1
          ? result.error?.type === 'NotImplementedError'
          : !result.error && (index === 0 || result.output.includes('Checks passed'));
        if (!ok) throw Error(chapter.title + ' block ' + index + ' ' + JSON.stringify(result.error || result.output));

      }
    }
    return chapters.length;
  }, md);
  assert.equal(count, 18);
  console.log(count, 'Python book chapters verified');
}

export async function verifyDataExamples(page) {
  const source = readFileSync('languages/python/lesson/lessons/extras.md', 'utf8');
  const report = await page.evaluate(async md => {
    const { parseChapters } = await import('/js/render/reader.js');
    const { tracePython } = await import('/js/engine/executor.js');
    const { mountPythonSetup, setupFor, suggestPythonSetup } = await import('/js/render/pythonSetup.js');
    const { chapterLabs } = await import('/js/render/labsteps.js');
    const { GOALS } = await import('/js/data/roadmap.js');
    const { trackChallenges } = await import('/js/engine/core.js');
    let total = 0;
    const errors = [];
    const labs = [];
    const exercises = trackChallenges('python-extras');
    for (const chapter of parseChapters(md, 'python-extras')) {
      const root = document.createElement('article');
      root.innerHTML = chapter.html;
      labs.push(...chapterLabs(root, chapter, name => exercises.filter(c => c.title === name)));
      for (const block of root.querySelectorAll('code.lang-python[contenteditable=true]')) {
        const code = block.textContent;
        const result = await tracePython(code, [], 30000, []);
        total++;
        if (result.error || (!result.output && !result.images?.length)) {
          errors.push([chapter.title, code.slice(0, 65), result.error || 'No output']);
        }
        if (code.includes('Verified total') && !result.output.includes('999999000000')) errors.push('overflow');
      }
    }
    const projects = GOALS.find(g => g.id === 'data').stages[4].items;
    for (const item of projects) {
      const lab = labs.find(l => item.lab ? item.lab === l.id : l.links.includes(item.challenge));
      if (!lab || (item.lab && lab.ids.length)) errors.push('Unreachable project ' + item.name);
    }
    const root = document.createElement('div');
    root.innerHTML = parseChapters('## Chapter 1 — Setup\n\n```python\nx = 2\n```\n\n```python\nprint(x)\n```', 'python-core')[0].html;
    document.body.append(root);
    try {
      mountPythonSetup(root);
      const [first, second] = root.querySelectorAll('code.lang-python');
      const panel = root.querySelector('.python-setup');
      if (setupFor(second).length) errors.push('Unexpected replay');
      const missing = await tracePython(second.innerText, [], 15000, setupFor(second));
      suggestPythonSetup(second, missing.error);
      if (!panel.textContent.includes('Missing x? Check example 1') || setupFor(second).length) errors.push('Missing setup hint');
      panel.open = true;
      await new Promise(resolve => panel.addEventListener('toggle', resolve, { once: true }));
      panel.querySelector('input').checked = true;
      first.textContent = 'import no_such_test_module';
      const failed = await tracePython(second.innerText, [], 15000, setupFor(second));
      if (!failed.error?.msg.includes('Earlier example 1 failed')) errors.push('Missing setup failure');
      first.textContent = 'x = 17';
      const retried = await tracePython(second.innerText, [], 15000, setupFor(second));
      if (retried.output.trim() !== '17') errors.push('Stale setup');
    } finally {
      root.remove();
    }
    return { total, errors };
  }, source);
  console.log('Standalone data examples', report.total, report.errors);
  assert(report.total >= 50);
  assert.deepEqual(report.errors, []);
}

/** The Python and JavaScript tasks of the Solo Gym on the page. Java and PHP have their own scripts. */
export async function verifySoloGym(page) {
  const report = await page.evaluate(async () => {
    const { SOLO } = await import('/js/data/solo.js');
    const { executeChallenge } = await import('/js/engine/executor.js');
    const errors = [];
    const mine = SOLO.filter(c => c.testCases && /^(?:python|javascript)$/.test(c.language));
    await Promise.all(mine.flatMap(c => [
      executeChallenge(c, c.solutionCode).then(r => { if (!r.ok || r.results.length !== c.testCases.length) errors.push(c.id + ' solution ' + JSON.stringify(r).slice(0, 300)); }),
      executeChallenge(c, c.starterCode).then(r => { if (r.ok) errors.push(c.id + ' starter passes'); })
    ]));
    return { total: mine.length, errors };
  });
  console.log('Solo Gym in the browser', report.total, report.errors);
  assert.equal(report.total, 44);
  assert.deepEqual(report.errors, []);
}

/** The shorter tracks (webPlus.js and craftPlus.js): solutions, starters, and the typical mistakes of the pages. */
export async function verifyWebPlus(page) {
  const report = await page.evaluate(async mistakes => {
    const { WEB_PLUS } = await import('/js/data/webPlus.js');
    const { CRAFT_PLUS } = await import('/js/data/craftPlus.js');
    const { executeChallenge } = await import('/js/engine/executor.js');
    const errors = [];
    const mine = [...WEB_PLUS, ...CRAFT_PLUS].filter(c => c.testCases);
    for (const c of mine) {
      const good = await executeChallenge(c, c.solutionCode);
      if (!good.ok || good.results.length < c.testCases.length) errors.push(c.id + ' solution ' + JSON.stringify(good).slice(0, 400));
      if ((await executeChallenge(c, c.starterCode)).ok) errors.push(c.id + ' starter passes');
      if (c.type !== 'html-code') continue;
      for (const [id, find, instead] of mistakes) {
        if (id === c.id && (await executeChallenge(c, c.solutionCode.replace(find, () => instead))).ok) errors.push(id + ' misses: ' + instead);
      }
    }
    return { total: mine.length, errors };
  }, WEB_MISTAKES);
  console.log('The shorter tracks in the browser', report.total, report.errors);
  assert.equal(report.total, 47);
  assert.deepEqual(report.errors, []);
}

/** Every SQL exercise on the real database in the browser, and many runs at the same moment. */
export async function verifyFrontendPro(page) {
  const errors = await page.evaluate(async mistakes => {
    const { FRONTEND_PRO } = await import('/js/data/frontendPro.js');
    const { executeChallenge } = await import('/js/engine/executor.js');
    const errors = [];
    const react = FRONTEND_PRO.filter(c => c.type === 'react-code');
    const runs = c => [
      () => executeChallenge(c, c.solutionCode).then(r => { if (!r.ok || r.results.length !== c.testCases.length) errors.push(c.id + ' solution ' + JSON.stringify(r).slice(0, 300)); }),
      () => executeChallenge(c, c.starterCode).then(r => { if (r.ok) errors.push(c.id + ' starter passes'); }),
      ...mistakes.filter(([id]) => c.id === 'pro-' + id).map(([id, find, instead]) => () =>
        executeChallenge(c, c.solutionCode.replace(find, () => instead)).then(r => { if (r.ok) errors.push(id + ' misses: ' + find); }))
    ];
    // A browser has one keyboard focus. Pages that check it would take it away from each other, so they run alone.
    const usesFocus = c => c.testCases.some(tc => (tc.checks || []).some(ck => /^focus/.test(ck.type)));
    // Four at a time: some pages count milliseconds, and a hundred at once would make each other late.
    const queue = react.filter(c => !usesFocus(c)).flatMap(runs);
    await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await queue.shift()(); }));
    for (const run of react.filter(usesFocus).flatMap(runs)) await run();
    return errors;
  }, MISTAKES);
  console.log('Frontend at Work in the browser', errors);
  assert.deepEqual(errors, []);
}

export async function verifySqlTrack(page) {
  const report = await page.evaluate(async () => {
    const { SQL_EXERCISES } = await import('/js/data/sqlExercises.js');
    const { executeChallenge, runSqlPreview, tracePython } = await import('/js/engine/executor.js');
    const { showToast, dismissAllToasts } = await import('/js/utils/toast.js');
    const coding = SQL_EXERCISES.filter(c => c.type === 'sql-code');
    const errors = [];
    // All at once on purpose: a run must never get the job or the result of another one.
    await Promise.all(coding.flatMap(c => [
      executeChallenge(c, c.solutionCode).then(r => { if (!r.ok || r.results.length !== c.testCases.length) errors.push(c.id + ' solution ' + JSON.stringify(r).slice(0, 200)); }),
      executeChallenge(c, c.starterCode).then(r => { if (r.ok) errors.push(c.id + ' starter passes'); })
    ]));
    const [preview, trace] = await Promise.all([runSqlPreview('SELECT COUNT(*) AS n FROM products'), tracePython('import math\nprint(math.floor(2.5))')]);
    if (preview.results[0]?.rows[0][0] !== 6) errors.push('preview ' + JSON.stringify(preview));
    if (trace.output.trim() !== '2') errors.push('trace ' + JSON.stringify(trace).slice(0, 200));
    // Six messages in one moment used to freeze the page.
    for (let i = 0; i < 6; i++) showToast('message ' + i);
    dismissAllToasts();
    return { total: coding.length, errors };
  });
  console.log('SQL exercises in the browser', report.total, report.errors);
  assert(report.total >= 37);
  assert.deepEqual(report.errors, []);
}
