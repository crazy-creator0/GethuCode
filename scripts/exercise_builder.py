"""Shared builder for Python exercises.

A build script holds specs (id, title, prompt, sig, starter, sol, tests, hints...) and calls
main(root, specs, track, folder). `expected` is computed by running the solution with the same
normalising the in-browser grader uses (PY_HARNESS _norm), and the starter must fail.
Run build scripts inside Pyodide 0.26.1 (the browser's Python) so expected values match.
"""
import inspect, json, os, re

def norm(v):
    import inspect, itertools
    if inspect.isgenerator(v): return norm(list(itertools.islice(v, 1000)))
    if isinstance(v, (list, tuple)): return [norm(x) for x in v]
    if isinstance(v, (set, frozenset)): return sorted(norm(x) for x in v)
    if isinstance(v, dict): return {str(k): norm(x) for k, x in v.items()}
    if v is None or isinstance(v, (bool, int, float, str)): return v
    if type(v).__module__.startswith('pandas') and hasattr(v, 'to_dict'): return norm(v.to_dict())
    if hasattr(v, 'tolist'): return norm(v.tolist())
    return repr(v)



def type_hint(values):
    """Annotation covering these JSON values, or None when they are too mixed to help."""
    names = {type(v).__name__ for v in values if v is not None}
    if names == {'int', 'float'}:
        names = {'float'}
    if not names or len(names) > 2:
        return None
    return ' | '.join(sorted(names) + (['None'] if None in values else []))


def typed_signature(sig, tests):
    """Add type hints to a plain `def name(a, b):` line, read from the test inputs and results."""
    head, params = sig[:-2].split('(')
    columns = zip(*(t['input'] for t in tests))
    hints = [(p.strip(), type_hint(list(c))) for p, c in zip(params.split(','), columns)]
    result = type_hint([t['expected'] for t in tests])
    return (head + '(' + ', '.join(f'{p}: {h}' if h else p for p, h in hints) + ')'
            + (f' -> {result}' if result else '') + ':')


def add_problem(SPECS, chapter, levels, title, why, signature, skills, story, rule, body, cases, direction, detail,
            *, fix=None, level=None, more=()):
    """Cases are in example, empty, singleton, boundary, regression order.

    `more` adds (case, description) pairs after those.
    """
    name = signature.split('(')[0]
    sig = 'def ' + signature + ':'

    def function(source):
        return sig + '\n' + '\n'.join('    ' + line for line in source.splitlines())

    sol = function(body)
    mode = ''
    starter = '# your code here\npass'
    if fix:
        old, new = fix
        assert old in body
        starter = body.replace(old, new)
        mode = 'The starter code has a bug. Fix it.\n\n'
    tests = [(list(x) if isinstance(x, tuple) else [x], label)
             for x, label in zip(cases, ['Example', 'Empty or zero', 'Single item', 'Boundary', 'Trap'], strict=True)]
    tests += [(list(x) if isinstance(x, tuple) else [x], label) for x, label in more]
    args = json.loads(json.dumps(tests[0][0]))
    call = name + '(' + ', '.join(map(repr, args)) + ')'
    prompt = f'{story}\n\n{mode}{rule}\n\nExample: `{call}` → '
    SPECS.append(dict(id=f'python-c{chapter}-p-' + name.replace('_', '-'),
                      title=title, difficulty=level or levels[len(SPECS) % len(levels)],
                      concepts=skills.split(', '), why=why, prompt=prompt, sig=sig,
                      example=True, typed=True, optional=True, starter=function(starter), sol=sol, tests=tests,
                      hints=[direction, detail.split('. ')[0] + '.'], expl=detail))


def add_lab(SPECS, id, title, difficulty, skills, why, prompt, sig, todo, sol, tests, hints, expl, *, ready='', wrong=(), api=None, models=()):
    """One exercise for one lab of a lesson.

    `ready` is code below the learner's part that is already written: it uses the learner's class or function.
    `wrong` holds (old, new) changes of the solution: typical mistakes that the tests must notice.
    `api` holds (requests, expected, description) for a FastAPI app. Those run through the page's own grader.
    """
    if ready:
        ready = '\n\n# This part is ready.\n' + ready.strip('\n')
    todo, sol = todo.strip('\n'), sol.strip('\n')
    prompt = prompt.strip('\n')
    if not api:
        name = re.findall(r'def\s+(\w+)', sig)[-1]
        prompt += '\n\nExample: `' + name + '(' + ', '.join(repr(x) for x in tests[0][0]) + ')` → '
    SPECS.append(dict(id=id, title=title, difficulty=difficulty, concepts=skills.split(', '), why=why, prompt=prompt,
                      sig=sig, example=not api, starter=todo + ready, sol=sol + ready, tests=tests, hints=hints,
                      expl=expl, wrong=wrong, api=api, models=list(models)))


def add_question(SPECS, id, title, difficulty, skills, why, prompt, options, expl):
    """A question with one right answer. The right one stands first here; the page mixes them."""
    SPECS.append(dict(id=id, question=True, title=title, difficulty=difficulty, concepts=skills.split(', '), why=why,
                      prompt=prompt.strip('\n'), options=options, expl=expl))


async def outcome(source, name, tests):
    """What this code answers for every test. An error is an answer too."""
    out = []
    try:
        ns = {}
        exec(source, ns)
    except Exception as error:
        return repr(error)
    for inp, _ in tests:
        try:
            out.append(await evaluate(ns[name], inp))
        except Exception as error:
            out.append('error ' + type(error).__name__)
    return out


async def evaluate(fn, inp):
    value = fn(*json.loads(json.dumps(inp)))
    return norm(await value if inspect.isawaitable(value) else value)


async def main(root, specs, track, folder):
    out_dir = os.path.join(root, 'languages/python/challenges/' + folder)
    os.makedirs(out_dir, exist_ok=True)
    for s in specs:
        if s.get('question'):
            c = {'id': s['id'], 'track': track, 'type': 'mcq', 'difficulty': s['difficulty'], 'concepts': s['concepts'],
                 'title': s['title'], 'whyMatters': s['why'], 'prompt': s['prompt'],
                 'options': [{'text': text, 'correct': i == 0} for i, text in enumerate(s['options'])],
                 'explanation': s['expl']}
            with open(os.path.join(out_dir, s['id'] + '.json'), 'w', encoding='utf-8') as file:
                file.write(json.dumps(c, ensure_ascii=False, indent=2) + '\n')
            continue
        if s.get('api'):
            s['tests'] = []
        ns = {}
        exec(s['sol'], ns)
        name = re.findall(r'def\s+(\w+)', s['sig'])[-1]
        # The starter must not pass.
        ns2 = {}
        exec(s['starter'], ns2)
        tests = []
        starter_ok = True
        given = 0
        for inp, desc in s['tests']:
            exp = await evaluate(ns[name], inp)
            tests.append({'input': inp, 'expected': exp, 'description': desc})
            try:
                if await evaluate(ns2[name], inp) != exp: starter_ok = False
                elif exp is not None: given += 1
            except Exception:
                starter_ok = False
        for requests, expected, desc in s.get('api') or ():
            tests.append({'input': requests, 'expected': expected, 'description': desc, 'apiScenario': True, 'models': s['models']})
        assert s.get('api') or not starter_ok, s['id'] + ': starter passes'
        # Only a "fix the bug" starter may pass some tests. Everyone else starts from zero.
        assert not given or 'The starter code has a bug' in s['prompt'] or s.get('assessment'), \
            f"{s['id']}: starter already passes {given} tests"
        for old, new in s.get('wrong', ()) if not s.get('api') else ():
            assert old in s['sol'], f"{s['id']}: not in the solution: {old}"
            assert await outcome(s['sol'].replace(old, new), name, s['tests']) != [t['expected'] for t in tests], \
                f"{s['id']}: the tests do not notice {old!r} -> {new!r}"
        if s.get('typed'):
            typed = typed_signature(s['sig'], tests)
            for key in ('starter', 'sol'):
                assert s[key].startswith(s['sig'])
                s[key] = typed + s[key][len(s['sig']):]
            s['sig'] = typed
        c = {
            'id': s['id'], 'track': track, 'type': 'code', 'difficulty': s['difficulty'],
            'concepts': s['concepts'], 'title': s['title'], 'whyMatters': s['why'], 'prompt': s['prompt'],
            'functionSignature': s['sig'], 'starterCode': s['starter'], 'testCases': tests,
            'solutionCode': s['sol'], 'hints': s['hints'], 'explanation': s['expl'],
        }
        if 'assessment' in s:
            c['assessment'] = s['assessment']
        if s.get('example'):
            c['prompt'] += '`' + repr(tests[0]['expected']) + '`'
        if s.get('optional'):
            c['level'] = 'mastery'  # practice that never blocks the next track
        text = json.dumps(c, ensure_ascii=False, indent=2)
        # Keep long number lists (size tests) on one line instead of thousands.
        text = re.sub(r'\[\s*(-?\d+(?:,\s*-?\d+){49,})\s*\]', lambda m: '[' + re.sub(r'\s+', '', m[1]) + ']', text)
        open(os.path.join(out_dir, s['id'] + '.json'), 'w', encoding='utf-8').write(text + '\n')
        print(s['id'], json.dumps(tests[0]['expected'])[:110])

    # The browser test sends the same typical mistakes through the page's own grader.
    mistakes = {s['id']: [list(change) for change in s['wrong']] for s in specs if s.get('wrong')}
    if mistakes:
        with open(os.path.join(root, f'tests/python-mistakes-{track}.json'), 'w', encoding='utf-8') as file:
            file.write(json.dumps(mistakes, ensure_ascii=False, indent=1) + '\n')
