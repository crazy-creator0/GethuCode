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



def add_problem(SPECS, chapter, levels, title, signature, skills, story, rule, body, cases, direction, detail,
            *, fix=None, extend=None, level=None):
    """Cases are in example, empty, singleton, boundary, regression order."""
    name = signature.split('(')[0]
    sig = 'def ' + signature + ':'

    def function(source):
        return sig + '\n' + '\n'.join('    ' + line for line in source.splitlines())

    sol = function(body)
    mode = ''
    starter = 'pass'
    if fix:
        old, new = fix
        assert old in body
        starter = body.replace(old, new)
        mode = 'Repair the starter. '
    if extend:
        starter, before = extend
        mode = f'The starter {before}. Extend it. '
    tests = [(list(x) if isinstance(x, tuple) else [x], label)
             for x, label in zip(cases, ['Example', 'Empty or zero', 'Single item', 'Boundary', 'Trap', 'Large input'])]
    assert len(tests) == len(cases) >= 5
    args = json.loads(json.dumps(tests[0][0]))
    call = name + '(' + ', '.join(map(repr, args)) + ')'
    prompt = f'{story}\n\n{mode}{rule}\n\nExample: {call!s} → '
    SPECS.append(dict(id=f'python-c{chapter}-p-' + name.replace('_', '-'),
                      title=title, difficulty=level or levels[len(SPECS) % len(levels)],
                      concepts=skills.split(', '), why=story, prompt=prompt, sig=sig,
                      example=True, starter=function(starter), sol=sol, tests=tests,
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
        for inp, desc in s['tests']:
            exp = await evaluate(ns[name], inp)
            tests.append({'input': inp, 'expected': exp, 'description': desc})
            try:
                if await evaluate(ns2[name], inp) != exp: starter_ok = False
            except Exception:
                starter_ok = False
        assert not starter_ok, s['id'] + ': starter passes'
        c = {
            'id': s['id'], 'track': track, 'type': 'code', 'difficulty': s['difficulty'],
            'concepts': s['concepts'], 'title': s['title'], 'whyMatters': s['why'], 'prompt': s['prompt'],
            'functionSignature': s['sig'], 'starterCode': s['starter'], 'testCases': tests,
            'solutionCode': s['sol'], 'hints': s['hints'], 'explanation': s['expl'],
        }
        if 'assessment' in s:
            c['assessment'] = s['assessment']
        if s.get('example'):
            c['prompt'] += repr(tests[0]['expected'])
        open(os.path.join(out_dir, s['id'] + '.json'), 'w', encoding='utf-8').write(json.dumps(c, ensure_ascii=False, indent=2) + '\n')
        print(s['id'], json.dumps(tests[0]['expected'])[:110])

