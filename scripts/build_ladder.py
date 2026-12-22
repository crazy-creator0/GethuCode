"""Practice specifications. Run via scripts/run_in_pyodide.mjs."""
import json
import sys
from exercise_builder import main, norm

SPECS = []


def problem(title, signature, skills, story, rule, body, cases, direction, detail,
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
    ns = {}
    exec(sol, ns)
    tests = [(list(x) if isinstance(x, tuple) else [x], label)
             for x, label in zip(cases, ['Example', 'Empty or zero', 'Single item', 'Boundary', 'Trap', 'Large input'])]
    assert len(tests) == len(cases) >= 5
    args = json.loads(json.dumps(tests[0][0]))
    call = name + '(' + ', '.join(map(repr, args)) + ')'
    example = norm(ns[name](*args))
    prompt = f'{story}\n\n{mode}{rule}\n\nExample: {call!s} → {example!r}'
    SPECS.append(dict(id=f'python-c{chapter}-p-' + name.replace('_', '-'),
                      title=title, difficulty=level or levels[len(SPECS) % len(levels)],
                      concepts=skills.split(', '), why=story, prompt=prompt, sig=sig,
                      starter=function(starter), sol=sol, tests=tests,
                      hints=[direction, detail.split('. ')[0] + '.'], expl=detail))


def publish(track, folder='ladder'):
    main(sys.argv[1], SPECS, track, folder)
    SPECS.clear()


levels = ['easy'] * 4 + ['medium'] * 4 + ['hard'] * 2
chapter = 1

problem('Chalk Packs', 'chalk(sticks)', 'integer division, packing',
        'A teacher seals chalk in packs of twelve.', 'Return the number of complete packs.',
        'return sticks // 12', [26, 0, 1, 12, 11],
        'Ignore any leftovers.', 'Divide by the pack size with //. The quotient counts only full packs.')

problem('Badge Corners', 'corners(label)', 'slicing, strings',
        'The art club prints the two ends of each badge together.',
        'Return the first and last characters joined, doubling a lone character and leaving empty text empty.',
        'return label[:1] + label[-1:]', ['Kavi', '', 'A', 'AB', ' x '],
        'Try slices instead of indexing.', 'Take one character from each end. Both slices safely return empty text on an empty badge.')

problem('Spare Seats', 'spares(riders)', 'modulo, arithmetic',
        'Eight riders fit in a school van.', 'Return unused seats if the school hires the minimum number of vans. Zero riders need no vans.',
        'return (-riders) % 8', [13, 0, 1, 8, 17],
        'Full vans have no spare seats.', 'Take the remainder of the negated count. This measures the distance to the next multiple, including zero.',
        fix=('(-riders)', 'riders'))

problem('Shelf Stamp', 'stamp(code)', 'string methods, padding',
        'Library spine codes must fit a small stamp.', 'Strip surrounding spaces, uppercase the code and pad on the left with dots to at least four characters.',
        "return code.strip().upper().rjust(4, '.')", [' ab ', '', 'c', 'ABCD', ' abcde '],
        'Clean before measuring.', 'Use rjust with a dot fill. It leaves longer codes intact.',
        extend=('return code.strip().upper()', 'only cleans the code'))

problem('Bell Display', 'bell(minutes)', 'modulo, formatting',
        'The school bell uses a repeating 24-hour clock.', 'Return signed minutes from midnight as HH:MM, wrapping across days.',
        'return f"{minutes // 60 % 24:02d}:{minutes % 60:02d}"', [95, 0, 1, 1440, -1],
        'Wrap hours and minutes separately.', 'Use floor division for whole hours. Positive moduli keep both fields in range even before midnight.')

problem('Paint Tins', 'tins(area, coverage)', 'ceiling division, integers',
        'A mural crew buys whole tins of paint.', 'Return the fewest tins for a nonnegative whole area and positive whole coverage per tin.',
        'return (area + coverage - 1) // coverage', [(23, 5), (0, 4), (1, 4), (8, 4), (101, 100)],
        'Even a small remainder needs a tin.', 'Add one less than a full tin before dividing. Exact multiples stay in their original bucket.',
        fix=(' - 1', ''))

problem('Depot Prefix', 'depot(ticket)', 'partition, strings',
        'Depot labels put a location before the first slash.', 'Return just that location, trimmed and lowercase. With no slash use the whole ticket.',
        "return ticket.partition('/')[0].strip().lower()", [' Mad /7', '', 'A', '/bus', 'A/B/C'],
        'Only one split matters.', 'Partition at the first slash. The left part is always available, even without a separator.')

problem('Ribbon Join', 'join_ribbon(left, right)', 'strings, suffixes',
        'The craft stall joins two printed ribbons with one dash.', 'Remove all trailing dashes from left and leading dashes from right before joining. Always include the joining dash.',
        "return left.rstrip('-') + '-' + right.lstrip('-')", [('a-', '-b'), ('', ''), ('a', ''), ('--', '--'), ('-a---', '--b-')],
        'Clean only the touching ends.', 'Use opposite strip directions. This preserves decoration at the outer ends.',
        extend=("return left + '-' + right", 'joins plain ribbons'))

problem('Overlap Meter', 'overlap(a, b, c, d)', 'intervals, min and max',
        'Two classrooms share a projector during overlapping bookings.', 'Bookings run from a to b and c to d in minutes, with end at or after start. Return shared minutes, never negative.',
        'return max(0, min(b, d) - max(a, c))', [(2, 8, 5, 10), (0, 0, 0, 0), (1, 2, 1, 2), (1, 4, 4, 8), (7, 8, 1, 4)],
        'Find the later start.', 'Subtract the later start from the earlier end. Clamping at zero handles separated intervals.')

problem('Paise Split', 'share(paise, people, position)', 'division, comparisons',
        'A club shares a refund without losing odd paise.', 'Split nonnegative paise evenly among positive people. Give one extra paise to each earliest person until exhausted. Return the share at the given valid one-based position.',
        'return paise // people + (position <= paise % people)', [(11, 4, 2), (0, 3, 1), (9, 1, 1), (12, 4, 4), (2, 5, 3)],
        'Separate the base share and the leftovers.', 'Compare position with the remainder. A true comparison contributes exactly one extra paise.')

chapter = 2
problem('Closed Stops', 'closed(flags)', 'loops, comparisons',
        'A depot marks closed stops with X.', 'Count uppercase X characters only.',
        """count = 0
for flag in flags:
    if flag == 'X':
        count += 1
return count""", ['X.X', '', 'X', '.', 'xX'],
        'Visit each marker.', 'Increase a counter only on an exact match. Lowercase flags stay separate.')

problem('Last Safe Reading', 'safe(values)', 'break, loops',
        'A sensor stops reporting at its first negative reading.', 'Return the last reading before that stop, or None if none. With no stop use the last reading.',
        """last = None
for v in values:
    if v < 0:
        break
    last = v
return last""", [[2, 3, -1], [], [4], [0, -1], [-2, 9]],
        'Remember a reading only after checking it.', 'Break at the first negative. The initial None survives when no reading qualifies.',
        fix=('v <', 'v <='))

problem('Every Third Bell', 'bells(n)', 'range, loops',
        'Assembly uses a special bell every third minute.', 'List special minute numbers from 1 through n inclusive.',
        'return list(range(3, n + 1, 3))', [10, 0, 1, 3, 2],
        'Choose a step of three.', 'Start the range at three. Stop one past n to include a final bell.')

problem('Gate Passes', 'passes(ages)', 'conditions, counting',
        'Museum day passes cover ages six through fifteen.', 'Count ages in that inclusive band.',
        'return sum(1 for age in ages if 6 <= age <= 15)', [[4, 9, 17], [], [8], [6, 15], [5, 16]],
        'There are two limits.', 'Chain both inclusive comparisons. Each matching age contributes one.',
        extend=('return sum(1 for age in ages if age >= 6)', 'checks only the minimum age'))

problem('Battery Walk', 'battery(changes)', 'loops, clamping',
        'A solar lamp starts empty and stores at most ten units.', 'Apply signed changes in order, keeping charge between zero and ten after every change. Return final charge.',
        """charge = 0
for change in changes:
    charge = min(10, max(0, charge + change))
return charge""", [[5, -2], [], [3], [10], [15, -12, 3]],
        'Overflow is lost immediately.', 'Clamp inside the loop. A later withdrawal cannot recover discarded energy.')

problem('Queue Crossing', 'crossing(counts, target)', 'running total, early return',
        'A lunch hall counts arrivals by batch.', 'Return the first one-based batch where cumulative arrivals reach or exceed a positive target, or zero if never.',
        """total = 0
for i, count in enumerate(counts, 1):
    total += count
    if total >= target:
        return i
return 0""", [([2, 4], 5), ([], 2), ([1], 3), ([3], 3), ([5, 5], 4)],
        'Stop as soon as the total qualifies.', 'Enumerate from one. Returning immediately preserves the first crossing.',
        fix=('>=', '>'))

problem('Quiet Changes', 'switches(signal)', 'state, iteration',
        'A radio emits A or B with dots for silence.', 'Count changes between letters after ignoring all dots.',
        """last = None
count = 0
for char in signal:
    if char == '.':
        continue
    if last and last != char:
        count += 1
    last = char
return count""", ['A.BA', '', 'B', '...', 'A..A.B'],
        'Silence does not reset the radio.', 'Skip dots before updating the previous letter. The first letter establishes a baseline.')

problem('Fold the Banner', 'fold(length)', 'while, rounding',
        'A banner folds in half until it fits a one-unit box.', 'Return folds needed for a nonnegative integer length. Round up after every fold.',
        """steps = 0
while length > 1:
    length = (length + 1) // 2
    steps += 1
return steps""", [7, 0, 1, 2, 9],
        'An odd flap adds one unit before halving.', 'Stop once length is at most one. Adding one before floor division rounds up.',
        extend=('steps = 0\nwhile length > 1:\n    length //= 2\n    steps += 1\nreturn steps', 'rounds down at each fold'))

problem('Awning Repairs', 'patch(roof)', 'greedy, while',
        'Each awning patch covers three consecutive positions starting at a leak.', 'Return the fewest patches to cover all X marks in a string of dots and Xs. Patches may hang past the right edge.',
        """i = count = 0
while i < len(roof):
    if roof[i] == 'X':
        count += 1
        i += 3
    else:
        i += 1
return count""", ['.XX.X', '', 'X', 'X.X', 'X..XX.X'],
        'Start at the leftmost uncovered leak.', 'Skip three positions after each patch. Starting any earlier cannot cover more future leaks.')

problem('Two Dry Days', 'dry(rain)', 'nested conditions, state',
        'The groundskeeper reopens a field after two consecutive dry days.', 'Start open. R closes the field immediately and D is dry. Count days ending closed, including rainy days.',
        """closed_days = 0
streak = 2
for day in rain:
    streak = 0 if day == 'R' else streak + 1
    if streak < 2:
        closed_days += 1
return closed_days""", ['RDD', '', 'R', 'DD', 'RDRDDRR'],
        'Track consecutive dry days.', 'Initialize the streak at two for an open field. Each rain resets it even during a closure.')

chapter = 3
problem('Absent Monitors', 'absent(roster, present)', 'sets, difference',
        'A school checks attendance against its monitor roster.', 'Return sorted distinct roster names missing from present.',
        'return sorted(set(roster) - set(present))', [(['b','a'],['a']), ([],[]), (['x'],[]), (['a'],['a']), (['b','b'],['z'])],
        'Remove names from the roster.', 'Use set difference in roster order of operands. Sorting makes the result predictable.')

problem('Desk Partners', 'partners(names)', 'lists, slicing',
        'Students sit two per desk in arrival order.', 'Return lists of adjacent pairs, keeping an odd last student alone.',
        'return [names[i:i+2] for i in range(0, len(names), 2)]', [['a','b','c'], [], ['a'], ['a','b'], list('abcde')],
        'Step two places at a time.', 'Slice up to two names per desk. Slices stop safely at the end.',
        fix=('len(names)', 'len(names)-1'))

problem('Locker Owners', 'owners(rows)', 'dictionaries, setdefault',
        'A locker belongs to its first claimant.', 'Given [locker, name] rows with text keys, return a locker to first name dictionary.',
        'result = {}\nfor key, name in rows:\n    result.setdefault(key, name)\nreturn result',
        [[['L','Ana'],['M','Ben']], [], [['A','Jo']], [['A','']], [['A',''],['A','Z']]],
        'Avoid overwriting existing keys.', 'Use setdefault for first claims. Even an empty name counts as a claim.')

problem('Chalk Exchange', 'exchange(a, b)', 'sets, symmetric difference',
        'Two schools exchange only colours that one side lacks.', 'List sorted distinct colours found in exactly one inventory.',
        'return sorted(set(a) ^ set(b))', [(['red','blue'],['red','tan']), ([],[]), ([],['a']), (['a'],['a']), (['z','z'],['b'])],
        'Shared colours must disappear.', 'Use symmetric difference. Repeated colours collapse before comparison.',
        extend=('return sorted(set(a) | set(b))', 'lists all colours'))

problem('Lost and Found', 'lost(events)', 'dictionaries, updates',
        'The office records found items and later claims.', 'Each [item, owner] with a text owner stores or updates that item. None removes it if present. Return final records.',
        'items = {}\nfor key, owner in events:\n    if owner is None:\n        items.pop(key, None)\n    else:\n        items[key] = owner\nreturn items',
        [[['bag','A'],['hat','B'],['bag',None]], [], [['a','b']], [['x',None]], [['a','b'],['a','']]],
        'Check for None specifically.', 'Use pop with a default. Removing a missing item then causes no error.')

problem('Parcel Undo', 'undo(events)', 'stack, lists',
        'A dispatch clerk can undo the latest parcel scan.', 'Append each parcel name except ! which removes the latest remaining name if any. Return remaining names in scan order.',
        "stack = []\nfor e in events:\n    if e != '!':\n        stack.append(e)\n    elif stack:\n        stack.pop()\nreturn stack",
        [list('ab!'), [], ['x'], ['!'], list('!!aba!!')],
        'Which end holds the newest scan?', 'Pop from the end of the list. Check that the stack has entries first.',
        fix=('pop()', 'pop(0)'))

problem('Route Index', 'routes(lines)', 'dictionaries, sets',
        'Travellers need the bus lines serving each stop.', 'Given a list of stop lists, return a dictionary from stop to ascending one-based line numbers, once per line.',
        'index = {}\nfor number, stops in enumerate(lines, 1):\n    for stop in set(stops):\n        index.setdefault(stop, []).append(number)\nreturn index',
        [[['a','b'],['b']], [], [['x']], [[]], [['a','a'],[],['a']]],
        'Deduplicate within each line.', 'Visit lines in numerical order. Each local set contributes a number only once.')

problem('Roll Call Gaps', 'gaps(ids)', 'sets, range',
        'A teacher checks for missing roll numbers between those seen.', 'List missing integers strictly between the smallest and largest supplied IDs in ascending order. Empty input gives [].',
        'seen = set(ids)\nreturn [i for i in range(min(seen), max(seen)) if i not in seen] if seen else []',
        [[2,5], [], [7], [1,2], [5,2,2,4]],
        'Find both ends first.', 'Check membership in a set. The minimum need not be one.',
        extend=('return [i for i in range(1, max(ids)) if i not in ids] if ids else []', 'assumes numbering starts at one'))

problem('Exact Fare Queue', 'fares(notes)', 'greedy, dictionaries',
        'A conductor sells five-rupee tickets with no starting change.', 'Customers pay with 5, 10 or 20 in order. Return whether everyone can get exact change using earlier notes.',
        """five = ten = 0
for note in notes:
    if note == 5:
        five += 1
    elif note == 10:
        five -= 1
        ten += 1
    elif ten:
        ten -= 1
        five -= 1
    else:
        five -= 3
    if five < 0:
        return False
return True""", [[5,5,10,20], [], [10], [5,5,5,20], [5,5,5,5,10,20,10]],
        'Save small notes when possible.', 'Spend a ten before three fives for a twenty. Fives can also serve customers paying ten, so keeping them never hurts.')

problem('Shared Lunch Tables', 'tables(groups)', 'sets, transitive merging',
        'Friends connected through any shared lunch group sit together.', 'Given lists of names, return connected tables as sorted name lists sorted lexicographically. Ignore empty groups.',
        """tables = []
for group in groups:
    joined = set(group)
    separate = []
    for table in tables:
        if joined & table:
            joined.update(table)
        else:
            separate.append(table)
    tables = separate + ([joined] if joined else [])
return sorted(sorted(t) for t in tables)""", [[['b','a'],['z']], [], [['x']], [[]], [list('ab'),list('cd'),list('bc')]],
        'A new group may bridge several tables.', 'Merge every table intersecting the new group. Existing tables are disjoint, so one scan suffices.')

chapter = 4
problem('Shaded Tiles', 'shaded(n)', 'list comprehension, parity',
        'A painter shades odd numbered tiles.', 'Return squares of odd integers from 1 through n in order.',
        'return [i*i for i in range(1, n+1) if i % 2]', [6,0,1,2,7],
        'Filter before squaring.', 'Test the remainder modulo two. The range must include n.')

problem('Stock Flags', 'flags(stock)', 'dict comprehension, booleans',
        'A stall marks goods that can be sold.', 'Map every product to True for positive stock and False otherwise.',
        'return {k: v > 0 for k, v in stock.items()}', [{'a':2,'b':-1},{},{'x':1},{'x':0},{'a':0,'b':1}],
        'Keep all keys.', 'Compare every count with zero. Equality means no stock.',
        fix=('> 0','>= 0'))

problem('Notice Initials', 'initials(words)', 'generator expression, join',
        'Club notices use initials as a short label.', 'Join uppercase first letters of nonempty words in order.',
        "return ''.join(w[0].upper() for w in words if w)", [['red','Bus'],[],['a'],[''],['','hi','hi']],
        'Skip empty words before indexing.', 'Feed first letters directly to join. Repeated initials stay in order.')

problem('Even Seats', 'seats(rows)', 'nested comprehension, filtering',
        'The usher reads even seat numbers across rows.', 'Return even numbers in row order, including zero.',
        'return [x for row in rows for x in row if x % 2 == 0]', [[[1,2],[4]],[],[[2]],[[]],[[0],[-2,3]]],
        'Write the outer loop first.', 'Filter after visiting each number. Zero also has remainder zero.',
        extend=('return [x for row in rows for x in row]', 'lists all seats'))

problem('First Loud Sample', 'loud(samples, limit)', 'next, generator expression',
        'A sound desk stops scanning at the first loud sample.', 'Return the first signed sample whose magnitude exceeds limit, or None.',
        'return next((x for x in samples if abs(x) > limit), None)', [([1,4,7],3),([],1),([3],1),([3],3),([-6,7],5)],
        'Filter by magnitude but keep the sign.', 'Pass a generator and default to next. It stops after the first match.')

problem('Price Neighbours', 'deltas(prices)', 'zip, comprehensions',
        'The canteen compares each price to the previous day.', 'Return consecutive differences, later minus earlier.',
        'return [b-a for a, b in zip(prices, prices[1:])]', [[3,6,4],[],[7],[0,0],[9,1,8]],
        'Offset one copy by a day.', 'Zip the original with its tail. Each pair contains an earlier and a later price.',
        fix=('b-a','a-b'))

problem('Poster Pairs', 'posters(colours)', 'itertools, combinations',
        'The printer tests colour pairs from different swatches.', 'List all two-position combinations in index order as pairs, retaining equal colours from different positions.',
        'from itertools import combinations\nreturn list(combinations(colours, 2))', [list('abc'),[],['x'],list('ab'),list('aba')],
        'Choose positions without replacement.', 'Use combinations of size two. Positions remain distinct even for identical values.')

problem('Short Reading List', 'shortlist(words, n)', 'islice, generators',
        'A teacher selects the first few short words.', 'Return the first n words of length at most four, preserving order. n is nonnegative.',
        'from itertools import islice\nreturn list(islice((w for w in words if len(w) <= 4), n))',
        [(['apple','red','tree'],2),([],3),(['a'],1),(['four'],0),(['large','books','go'],1)],
        'Filter before limiting.', 'Slice the filtered stream with islice. Rejected words do not consume a place.',
        extend=('return words[:n]', 'takes words of any length'))

problem('Ragged Attendance', 'columns(rows)', 'zip_longest, filtering',
        'School registers have unequal numbers of days.', 'Return a list per day containing present values in row order, dropping None and missing cells but keeping empty days.',
        'from itertools import zip_longest\nreturn [[x for x in col if x is not None] for col in zip_longest(*rows)]',
        [[[1,2],[3]],[],[[1]],[[],[]],[[0,None],[False,None,2]]],
        'A short row must not end the scan.', 'Pad rows with None using zip_longest. Explicit identity checks preserve false values.')

problem('Shift Summaries', 'shifts(events)', 'groupby, generators',
        'A mill records [worker, units] in time order.', 'Return [worker, total] for each consecutive run of the same worker. A returning worker starts a new run.',
        'from itertools import groupby\nreturn [[k, sum(v for _, v in run)] for k, run in groupby(events, key=lambda e: e[0])]',
        [[['a',2],['a',3],['b',1]],[],[['x',4]],[['x',0]],[['x',2],['y',3],['x',4]]],
        'Keep the time order.', 'Group only adjacent equal keys. Consume each run before advancing the outer iterator.')

chapter = '4b'
problem('Shrinking Flags', 'flags_down(n)', 'recursion, base case',
        'A festival hangs flags two units shorter each time.', 'Recursively list positive sizes starting at n and decreasing by two.',
        'return [] if n <= 0 else [n] + flags_down(n-2)', [6,0,1,2,7],
        'Stop before appending zero.', 'Handle nonpositive sizes first. The next call reduces the size by two.')

problem('Box Depth', 'depth(box)', 'recursion, nesting',
        'A parcel is a text label or a list of parcels.', 'Return maximum list nesting depth recursively. A label has depth zero and an empty list has depth one.',
        'if isinstance(box, str):\n    return 0\nreturn 1 + max((depth(x) for x in box), default=0)',
        [[['a'],'b'],[],['x'],'a',[[],[[[]]]]],
        'Only lists add a level.', 'Use zero as the default child depth. Take the maximum to follow the deepest branch.',
        fix=('default=0','default=-1'))

problem('Echo Tunnel', 'echo(word)', 'recursion, strings',
        'A tunnel echoes letters back in reverse after the original sound.', 'Recursively return the word followed by its reverse, including both middle copies.',
        'return word[0] + echo(word[1:]) + word[0] if word else ""', ['tea','','a','aa','ab!'],
        'Surround the smaller echo.', 'Put the first character at both ends. The empty word contributes no sound.')

problem('Paper Halves', 'cuts(n)', 'recursion, division',
        'A printer keeps the smaller half of a stack after each cut.', 'Recursively list stack sizes from n down to one by halving and rounding down. Return [] for zero.',
        'return [n] + cuts(n//2) if n else []', [12,0,1,2,15],
        'Keep the current size too.', 'Recurse on the whole quotient. Concatenate the current size before the smaller history.',
        extend=('return [n] if n else []', 'reports only the starting size'))

problem('Folder Weight', 'weight(tree)', 'tree recursion, dictionaries',
        'A folder maps names to file sizes or nested folders.', 'Sum all integer file sizes recursively except entries whose names start with a dot, including their entire subtrees.',
        """if isinstance(tree, int):
    return tree
return sum(weight(v) for k, v in tree.items() if not k.startswith('.'))""",
        [{'a':2,'b':{'c':3}},{},{'x':1},{'.a':2},{'.d':{'x':8},'b':{'.c':4,'d':1}}],
        'Prune before descending.', 'Filter names at each folder. A visible integer contributes its own size.')

problem('Nested Sign', 'signs(tree)', 'recursion, alternating signs',
        'A puzzle board flips the sign at each nested list.', 'Add integers directly in the outer list and negate each sublist total recursively.',
        'return sum(x if isinstance(x, int) else -signs(x) for x in tree)',
        [[4,[2,1]],[],[7],[[]],[[[3]],[-2]]],
        'Let each child compute its own total.', 'Negate once per nested list. Two levels of negation restore the original sign.',
        fix=('-signs(x)','signs(x)'))

problem('Archive Paths', 'paths(tree)', 'tree traversal, recursion',
        'An archive uses dictionaries for folders and None for files.', 'List slash-separated file paths in dictionary insertion order, depth first. Empty folders contribute nothing.',
        """out = []
for key, child in tree.items():
    if child is None:
        out.append(key)
    else:
        out.extend(key + '/' + p for p in paths(child))
return out""",
        [{'a':{'b':None},'c':None},{},{'a':None},{'x':{}},{'z':{'b':{'x':None}},'a':None}],
        'A file ends a path.', 'Prefix every child path with its folder. Empty folders yield no child paths.')

problem('Hidden Buttons', 'buttons(tree, key)', 'recursion, equality',
        'A craft box mixes button colours and smaller lists.', 'Count exact matches of the text key at any nesting depth.',
        'return sum(buttons(x, key) if isinstance(x, list) else int(x == key) for x in tree)',
        [(['r',['r','b']],'r'),([],'a'),(['a'],'a'),([[]],''),([['aa',['a','a']]],'a')],
        'Distinguish a list from a colour.', 'Recurse only on lists. Text comparisons count whole colours, never substrings.',
        extend=('return tree.count(key)', 'counts only outer buttons'))

problem('No Adjacent Stalls', 'profit(values)', 'memoization, recursion',
        'A vendor rents nonadjacent stalls along a road.', 'Return the largest total profit from any selection of nonadjacent positions. Skipping every stall is allowed.',
        """from functools import cache
@cache
def best(i):
    if i >= len(values):
        return 0
    return max(best(i+1), values[i] + best(i+2))
return best(0)""", [[3,5,3],[],[4],[-1],[4,1,1,4,-9]],
        'Compare skipping and renting.', 'Renting forces the next index to be skipped. Cache each suffix result to avoid solving it twice.')

problem('Balanced Lanterns', 'lanterns(n)', 'backtracking, recursion',
        'A parade opens and closes lantern pairs.', 'List all strings of n plus signs and n minus signs where no prefix has more minuses than pluses. Try plus first. Zero pairs gives one empty string.',
        """out = []
def visit(text, plus, minus):
    if minus == n:
        out.append(text)
    if plus < n:
        visit(text + '+', plus+1, minus)
    if minus < plus:
        visit(text + '-', plus, minus+1)
visit('', 0, 0)
return out""", [2,0,1,3,4],
        'Reject illegal prefixes immediately.', 'Only close when an open pair exists. Exploring plus first determines the output order.')

chapter = '4c'
problem('Height Queue', 'heights(rows)', 'stable sorting, key functions',
        'A coach lines up [name, height] entries tallest first.', 'Return names in that order, keeping arrival order on ties.',
        'return [name for name, h in sorted(rows, key=lambda r: -r[1])]',
        [[['A',1],['B',2]],[],[['A',3]],[['Z',1],['A',1]],[['b',1],['a',3],['z',1]]],
        'Use only height as the key.', 'Negate height for descending order. Stable sorting preserves ties.')

problem('Queue Insertion', 'insert_at(times, time)', 'bisect, sorted lists',
        'New arrivals wait behind others with the same time.', 'Return the zero-based insertion index after all equals in ascending times.',
        'from bisect import bisect_right\nreturn bisect_right(times, time)',
        [([1,5],3),([],0),([3],1),([2],2),([1,2,2,4],2)],
        'Choose the right edge of a tie.', 'Use bisect_right for the upper bound. The resulting index counts entries at or below time.',
        fix=('bisect_right','bisect_left'))

problem('Numeric Tags', 'tags(labels)', 'sorting, integers',
        'A depot prints tags like B12 and A2.', 'Each tag has one letter and a decimal number. Sort by number ascending, retaining input order for equal numbers.',
        'return sorted(labels, key=lambda x: int(x[1:]))', [['B12','A2'],[],['Z9'],['B0','A0'],['Z02','A2','X10']],
        'Skip the first character.', 'Convert the suffix to an integer. Numeric comparison ignores leading zeroes.')

problem('Distinct Podium', 'podium(scores)', 'sorting, sets',
        'A school displays the three highest distinct scores.', 'Return up to three distinct scores descending.',
        'return sorted(set(scores), reverse=True)[:3]', [[1,4,2,3],[],[1],[0,0],[9,9,8,7]],
        'Discard ties before truncating.', 'Sort the set in descending order. A short slice also works with fewer than three scores.',
        extend=('return sorted(scores, reverse=True)[:3]', 'allows tied scores to occupy multiple places'))

problem('Fare Band Count', 'band(prices, lo, hi)', 'binary search, bounds',
        'A bus depot checks its ascending fare list.', 'Count prices between lo and hi inclusive using binary search. Reversed limits give zero.',
        'from bisect import bisect_left, bisect_right\nreturn max(0, bisect_right(prices, hi) - bisect_left(prices, lo))',
        [([1,2,4,6],2,5),([],1,2),([1],1,2),([2,2],2,2),([1,2,4],4,1)],
        'Find the first accepted and first excluded positions.', 'Use the right edge for the upper limit. Clamp negative differences for reversed limits.')

problem('Closest Bell', 'closest(times, target)', 'binary search, tie breaking',
        'A rehearsal starts at the nearest scheduled bell.', 'Given ascending times, return the closest time to target, earlier on ties, or None if empty.',
        """from bisect import bisect_left
i = bisect_left(times, target)
return min(times[max(0, i-1):i+1], key=lambda t: (abs(t-target), t), default=None)""",
        [([1,6,9],5),([],2),([1],4),([2,8],0),([2,8],5)],
        'Inspect neighbours of the insertion point.', 'Compare distance first and time second. Clamp the slice start so it cannot wrap.',
        fix=('target), t)', 'target), -t)'))

problem('Painted Fence', 'painted(spans)', 'interval merging, sorting',
        'Painters cover fence sections from start to end in metres.', 'Return total length covered at least once by unordered [start, end] intervals with start at most end.',
        """end = None
length = 0
for a, b in sorted(spans):
    start = a if end is None else max(a, end)
    length += max(0, b-start)
    end = max(start, b)
return length""",
        [[[1,4],[2,6]],[],[[0,2]],[[2,2]],[[3,4],[-2,7],[6,9]]],
        'Work left to right.', 'Add only the portion past the furthest painted point. Nested intervals must never move that point backwards.')

problem('Room Turnover', 'rooms(slots)', 'heap, sorting',
        'Study rooms can be reused at the exact minute a session ends.', 'Return the minimum rooms needed for unordered [start, end] sessions of positive duration.',
        """import heapq
ends = []
for start, end in sorted(slots):
    if ends and ends[0] <= start:
        heapq.heappop(ends)
    heapq.heappush(ends, end)
return len(ends)""",
        [[[0,4],[1,2],[5,6]],[],[[1,2]],[[1,3],[3,4]],[[2,6],[1,5],[1,3],[3,4]]],
        'Reuse the room that finishes earliest.', 'Keep one end time per allocated room. Allocate another only if no room is available.',
        extend=('return len(slots)', 'assigns a separate room to every booking'))

problem('Depot Transfers', 'hops(edges, start, end)', 'breadth first search, graphs',
        'A depot lists directed bus links as [from, to] pairs.', 'Return the fewest links from start to end, zero for identical stops and -1 if unreachable.',
        """from collections import deque
links = {}
for a, b in edges:
    links.setdefault(a, []).append(b)
queue = deque([(start, 0)])
seen = {start}
while queue:
    stop, d = queue.popleft()
    if stop == end:
        return d
    for nxt in links.get(stop, []):
        if nxt not in seen:
            seen.add(nxt)
            queue.append((nxt, d+1))
return -1""",
        [([['a','b'],['b','c']],'a','c'),([],'a','z'),([['a','b']],'b','a'),([],'a','a'),([['a','b'],['b','a'],['a','c'],['b','c']],'a','c')],
        'Explore paths in increasing length.', 'Use a queue and mark stops on discovery. This avoids cycles while keeping the first route shortest.')

problem('Smallest Van Load', 'capacity(weights, vans)', 'binary search, greedy',
        'A school sends ordered bundles in at most vans identical vehicles.', 'Split positive weights into consecutive groups without reordering. Return the minimum possible maximum group weight, or zero for no bundles. vans is positive.',
        """lo, hi = max(weights, default=0), sum(weights)
while lo < hi:
    mid = (lo + hi) // 2
    used, load = 1, 0
    for w in weights:
        if load + w > mid:
            used += 1
            load = 0
        load += w
    if used <= vans:
        hi = mid
    else:
        lo = mid + 1
return lo""",
        [([3,2,4],2),([],1),([7],3),([1,2],1),([4,5,1,4],2),([1]*10001,100)],
        'Search possible capacities instead of partitions.', 'Fill each van until the next bundle would overflow. Larger capacities never require more vans, so binary search finds the first feasible value.')

publish('python-pt1')
