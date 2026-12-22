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


async def evaluate(fn, inp):
    value = fn(*json.loads(json.dumps(inp)))
    return norm(await value if inspect.isawaitable(value) else value)


async def main(root, specs, track, folder):
    out_dir = os.path.join(root, 'languages/python/challenges/' + folder)
    os.makedirs(out_dir, exist_ok=True)
    for s in specs:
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
        assert not starter_ok, s['id'] + ': starter passes'
        # Only a "fix the bug" starter may pass some tests. Everyone else starts from zero.
        assert not given or 'The starter code has a bug' in s['prompt'] or s.get('assessment'), \
            f"{s['id']}: starter already passes {given} tests"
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

