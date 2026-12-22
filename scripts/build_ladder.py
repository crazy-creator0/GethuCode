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
        'index = {}\nfor number, stops in enumerate(lines, 1):\n    for stop in sorted(set(stops)):\n        index.setdefault(stop, []).append(number)\nreturn index',
        [[['a','b'],['b']], [], [['x']], [[]], [['a','a'],[],['a']]],
        'Deduplicate within each line.', 'Visit lines in numerical order. Each local set contributes a number only once.')

problem('Roll Call Gaps', 'gaps(ids)', 'sets, range',
        'A teacher checks for missing roll numbers between those seen.', 'List missing integers strictly between the smallest and largest supplied IDs in ascending order. Empty input gives [].',
        'seen = set(ids)\nreturn [i for i in range(min(seen), max(seen)) if i not in seen] if seen else []',
        [[2,5], [], [7], [1,2], [5,2,2,4]],
        'Find both ends first.', 'Check membership in a set. The minimum need not be one.',
        extend=('return [i for i in range(1, max(ids)) if i not in ids] if ids else []', 'assumes numbering starts at one'))

problem('Exact Fare Queue', 'fares(notes)', 'greedy, counting',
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

levels = ['easy'] * 3 + ['medium'] * 3 + ['hard'] * 2

chapter = 5
problem("Parcel Surcharge", "surcharge(prices, fee)", "closures, map",
        "A courier applies the same fee to each parcel.",
        "Use a local function capturing fee to return each price plus fee in order.",
        "def add(price):\n    return price + fee\nreturn list(map(add, prices))",
        [([3,5],2),([],2),([1],0),([0],5),([4,4],-1)],
        "Capture the fixed charge.",
        "Define the helper inside the outer function. Map calls it separately for each price.")

problem("Long Labels", "long_labels(words, size)", "filter, lambda",
        "A press flags labels too wide for a slot.",
        "Return words longer than size in order using filter.",
        "return list(filter(lambda w: len(w) > size, words))",
        [(['x','tea'],2),([],1),(['abc'],1),(['abc'],3),(['','x','x'],0)],
        "Check the exact width limit.",
        "Use a strict comparison inside filter. Equal widths fit the slot.",
        fix=("> size", ">= size"))

problem("Tray Total", "tray(values)", "variadic arguments, unpacking",
        "A cashier sends a list to a variadic till helper.",
        "Unpack the list into a local helper accepting any number of prices and return their sum including refunds.",
        "def total(*prices):\n    return sum(prices)\nreturn total(*values)",
        [[2,4],[],[3],[0],[8,-5,8]],
        "Try a starred call.",
        "Collect positional arguments in a tuple. Summing the tuple also handles an empty tray.")

problem("Round Trip Fees", "trip(prices, fee, discount)", "keyword arguments, functions",
        "A bus office applies a flat discount before a booking fee.",
        "For each price deduct discount with a floor of zero then add fee using keyword-only options.",
        "def fare(price, *, fee, discount):\n    return max(0, price-discount) + fee\nreturn [fare(p, fee=fee, discount=discount) for p in prices]",
        [([7,12],2,3),([],2,1),([1],2,0),([3],1,3),([1,8],3,6)],
        "Keep the fee outside the discount.",
        "Clamp the discounted amount before adding the fee. Keyword arguments keep both adjustments distinct.",
        extend=("return [p + fee for p in prices]", "only adds the fee"))

problem("Signboard Pipeline", "pipeline(text, steps)", "first-class functions, composition",
        "A sign printer applies commands in the supplied order.",
        "Apply trim for surrounding whitespace, upper for uppercase and double for duplication. Return final text.",
        "ops = {'trim': str.strip, 'upper': str.upper, 'double': lambda s: s+s}\nfor step in steps:\n    text = ops[step](text)\nreturn text",
        [(' a ',['trim','double']),('',[]),('a',['upper']),(' x ',[]),(' a ',['double','trim'])],
        "Store callables by command name.",
        "Look up each function and pass the previous result. Order changes where spaces survive.",
        fix=("s+s", "s"))

problem("Attendance Wrapper", "audit(names)", "decorators, closures",
        "An attendance desk records every lookup including repeats.",
        "Decorate a lowercase conversion to return [converted names, original names logged in order].",
        "log = []\ndef record(fn):\n    def wrapped(name):\n        log.append(name)\n        return fn(name)\n    return wrapped\n@record\ndef clean(name):\n    return name.lower()\nreturn [[clean(n) for n in names], log]",
        [['AB','Cd'],[],['X'],[''],['Z','Z','a']],
        "Record before calling the function.",
        "Capture the log in the wrapper. Build the converted list before returning both lists.")

problem("Separate Tip Jars", "jars(events)", "nonlocal, closures",
        "Each stall has its own running tip balance.",
        "Each event is [stall, signed amount]. Use independent closures and return the updated balance after each event.",
        "def make():\n    balance = 0\n    def add(n):\n        nonlocal balance\n        balance += n\n        return balance\n    return add\njars_by_name = {}\nout = []\nfor key, n in events:\n    if key not in jars_by_name:\n        jars_by_name[key] = make()\n    out.append(jars_by_name[key](n))\nreturn out",
        [[['a',3],['b',2],['a',1]],[],[['x',1]],[['z',0]],[['a',2],['a',-3],['b',4]]],
        "Create one function per stall.",
        "Capture a separate balance per factory call. Reuse that function on later events.")

problem("Receipt Cache", "cache_hits(keys, limit)", "closures, LRU cache",
        "A till caches receipts with a fixed nonnegative capacity.",
        "Count cache hits in key order. Each access makes its key most recent and excess entries evict the least recent.",
        "from collections import OrderedDict\ncache = OrderedDict()\ndef lookup(key):\n    hit = key in cache\n    cache[key] = True\n    cache.move_to_end(key)\n    if len(cache) > limit:\n        cache.popitem(last=False)\n    return hit\nreturn sum(map(lookup, keys))",
        [(['a','b','a'],2),([],2),(['x'],1),(['x','x'],0),(list('abacac'),2)],
        "Refresh even on a hit.",
        "Move each accessed key to the end. Removing from the front then evicts the oldest access.")


chapter = 6
problem("Ink Cartridge", "ink(pages)", "classes, instance methods",
        "A school printer starts with ten ink units.",
        "Model a cartridge that spends one unit per page with a floor of zero. Return remaining ink after all nonnegative jobs.",
        "class Cartridge:\n    def __init__(self):\n        self.left = 10\n    def print_job(self, size):\n        self.left = max(0, self.left-size)\ncart = Cartridge()\nfor size in pages:\n    cart.print_job(size)\nreturn cart.left",
        [[2,5],[],[1],[10],[8,7]],
        "Put remaining ink on the instance.",
        "Update the same object for every job. Clamp at zero to represent an exhausted cartridge.",
        fix=(" max(0, self.left-size)", " self.left-size"))

problem("Bus Plate", "plates(names)", "classes, properties",
        "A fleet board needs consistent registration labels.",
        "Use a property to return each label stripped and uppercase, retaining order.",
        "class Plate:\n    def __init__(self, raw):\n        self.raw = raw\n    @property\n    def label(self):\n        return self.raw.strip().upper()\nreturn [Plate(n).label for n in names]",
        [[' ab ','c'],[],['a'],['  '],['a b',' A ']],
        "Keep original text on each object.",
        "Compute the label on property access. Strip affects only outer whitespace.")

problem("Tile Perimeters", "perimeters(sizes)", "classes, methods",
        "A glazier needs the border length of each rectangular tile.",
        "Model each [width, height] as a rectangle and return perimeters in input order.",
        "class Tile:\n    def __init__(self, w, h):\n        self.w, self.h = w, h\n    def border(self):\n        return 2*(self.w+self.h)\nreturn [Tile(*pair).border() for pair in sizes]",
        [[[3,4],[1,2]],[],[[1,1]],[[0,0]],[[2,8],[8,2]]],
        "Count both opposite edges.",
        "Store the two dimensions together. Double their sum for the border length.")

problem("Borrow Limit", "borrow(actions)", "encapsulation, sets",
        "Library cards allow two distinct active books.",
        "Process [sign, book] pairs. Plus borrows if space remains and minus returns if held. Return sorted active titles.",
        "class Card:\n    def __init__(self):\n        self.books = set()\n    def apply(self, sign, book):\n        if sign == '-':\n            self.books.discard(book)\n        elif len(self.books) < 2:\n            self.books.add(book)\ncard = Card()\nfor row in actions:\n    card.apply(*row)\nreturn sorted(card.books)",
        [[['+','b'],['+','a'],['-','b']],[],[['+','x']],[['-','x']],[['+','a'],['+','a'],['+','b'],['+','c']]],
        "Store distinct active books.",
        "Discard safely on return. Only accept additions below capacity.")

problem("Student Tickets", "tickets(rows)", "inheritance, overriding",
        "Student tickets cost half the standard fare rounded down.",
        "For [fare, is_student] rows use a subclass override to return the total due.",
        "class Ticket:\n    def price(self, fare):\n        return fare\nclass Student(Ticket):\n    def price(self, fare):\n        return fare // 2\nreturn sum((Student() if flag else Ticket()).price(f) for f, flag in rows)",
        [[[7,True],[3,False]],[],[[2,True]],[[0,False]],[[1,True],[1,True]]],
        "Choose the ticket class first.",
        "Override only the fare calculation. Round each student ticket before summing.",
        extend=("return sum(f for f, flag in rows)", "charges everyone full fare"))

problem("Clock Addition", "clock_add(times)", "operator overloading, modulo",
        "A stage clock wraps after sixty minutes.",
        "Use an object with __add__ to accumulate signed minutes from zero. Return the final minute within the hour.",
        "class Dial:\n    def __init__(self, n):\n        self.minute = n % 60\n    def __add__(self, delta):\n        return Dial(self.minute + delta)\nreturn sum(times, Dial(0)).minute",
        [[55,9],[],[12],[60],[-1,120]],
        "Let addition return a new dial.",
        "Normalize inside the constructor. Every addition then produces a valid minute.")

problem("Independent Lockers", "lockers(events)", "instance state, composition",
        "Students have individual lockers with undo buttons.",
        "For [student, item] rows store the item or pop the latest on None if possible. Return a dictionary of all seen students to remaining items in order.",
        "class Locker:\n    def __init__(self):\n        self.items = []\n    def apply(self, item):\n        if item is not None:\n            self.items.append(item)\n        elif self.items:\n            self.items.pop()\nboxes = {}\nfor name, item in events:\n    boxes.setdefault(name, Locker()).apply(item)\nreturn {k: v.items for k,v in boxes.items()}",
        [[['a','x'],['b','y']],[],[['a','x']],[['b',None]],[['a','x'],['a','y'],['b','z'],['a',None]]],
        "Allocate a fresh list per locker.",
        "Initialize state on the instance. A pop affects only the most recent item of that locker.")

problem("Volunteer Rotation", "rotation(names, n)", "iterators, cycling",
        "An assembly rotates volunteers without consecutive repeats.",
        "Cycle through names in order, skipping a name equal to the last output. Return up to n turns and stop when no different name exists.",
        "class Roster:\n    def __iter__(self):\n        if not names:\n            return\n        last = None\n        while True:\n            changed = False\n            for name in names:\n                if name != last:\n                    yield name\n                    last = name\n                    changed = True\n            if not changed:\n                return\nfrom itertools import islice\nreturn list(islice(Roster(), n))",
        [(['a','b'],5),([],2),(['x'],3),(['x','y'],0),(['a','b','a'],5)],
        "Detect a pass with no new output.",
        "Keep the previous name across cycle boundaries. A full silent cycle means every remaining choice repeats.",
        extend=("from itertools import cycle, islice\nreturn list(islice(cycle(names), n))", "cycles without skipping repeats"))


chapter = 8
problem("Broken Meter Lines", "meters(lines)", "ValueError, parsing",
        "A meter exports whole numbers mixed with damaged text.",
        "Convert strings with int and return the successful values in order, skipping invalid strings.",
        "out = []\nfor line in lines:\n    try:\n        out.append(int(line))\n    except ValueError:\n        continue\nreturn out",
        [['2','x','4'],[],['8'],[''],['-2',' 0 ','1.5']],
        "Catch the conversion error.",
        "Wrap only the conversion and append. Continue after bad rows so later readings survive.")

problem("Missing Labels", "labels(rows)", "KeyError, dictionaries",
        "Crates with missing labels need a placeholder.",
        "Return each dictionary's label value or '?' only for missing keys.",
        "out = []\nfor row in rows:\n    try:\n        out.append(row['label'])\n    except KeyError:\n        out.append('?')\nreturn out",
        [[{'label':'A'},{}],[],[{}],[{'label':''}],[{'label':None},{}]],
        "Missing and empty differ.",
        "Catch KeyError for absent keys. Existing values pass through unchanged.",
        fix=("append('?')", "append('')"))

problem("Share Errors", "shares(rows)", "ZeroDivisionError, recovery",
        "A lunch ledger divides snacks among tables.",
        "Return floor quotients for [snacks, people] pairs, using None on division by zero.",
        "out = []\nfor a,b in rows:\n    try:\n        out.append(a//b)\n    except ZeroDivisionError:\n        out.append(None)\nreturn out",
        [[[7,2],[1,0]],[],[[1,1]],[[0,2]],[[0,0],[9,4]]],
        "Handle each division separately.",
        "Use floor division inside try. Preserve a slot for failed calculations.")

problem("Message Threshold", "warnings(rows)", "logging, severity levels",
        "An operator wants only serious log messages.",
        "Return message texts from [level, text] rows with WARNING, ERROR or CRITICAL, in order. Other levels are ignored.",
        "import logging\nreturn [msg for level,msg in rows if logging.getLevelNamesMapping().get(level, 0) >= logging.WARNING and level in ('WARNING','ERROR','CRITICAL')]",
        [[['INFO','a'],['ERROR','b']],[],[['WARNING','w']],[['DEBUG','d']],[['CRITICAL','x'],['WARN','y']]],
        "Use the standard severity numbers.",
        "Include the threshold itself. Restrict names to the requested spellings to exclude aliases.",
        extend=("return [m for l,m in rows if l == 'ERROR']", "reports only errors"))

problem("Invalid Row Numbers", "invalid(rows)", "validation, exceptions",
        "A clerk needs line numbers for rejected quantities.",
        "List one-based positions where int conversion fails for text or None, or the converted value is negative.",
        "out = []\nfor i,x in enumerate(rows,1):\n    try:\n        if int(x) < 0:\n            raise ValueError\n    except (TypeError, ValueError):\n        out.append(i)\nreturn out",
        [['1','-1','x'],[],['bad'],['0'],[None,' 3 ','-2']],
        "Both type and format can fail.",
        "Raise on a negative value inside the same try. Both conversion errors lead to one rejection.",
        fix=("< 0", "<= 0"))

problem("Probe Attempts", "probe(events, retries)", "retry loops, exceptions",
        "A weather probe sometimes times out.",
        "Each event is timeout, fatal or a reading string. Retry only timeouts up to retries extra times. Return the first reading or None on failure or exhaustion.",
        "for event in events[:retries+1]:\n    try:\n        if event == 'timeout':\n            raise TimeoutError\n        if event == 'fatal':\n            return None\n        return event\n    except TimeoutError:\n        continue\nreturn None",
        [(['timeout','4'],1),([],3),(['0'],0),(['timeout','5'],0),(['fatal','3'],2)],
        "Include the initial attempt.",
        "Bound the processed prefix before retrying. Fatal failures end the search immediately.")

problem("Transfer Rollback", "transfer(balance, batches)", "exceptions, rollback",
        "An office processes signed cash changes in batches.",
        "Commit a batch only if every intermediate balance stays nonnegative. Discard failed batches and continue. Return final balance.",
        "for batch in batches:\n    trial = balance\n    try:\n        for n in batch:\n            trial += n\n            if trial < 0:\n                raise ValueError\n    except ValueError:\n        continue\n    balance = trial\nreturn balance",
        [(5,[[2],[-9],[1]]),(0,[]),(2,[[-1]]),(3,[[-3]]),(1,[[3,-5,9],[2]])],
        "Work on a temporary balance.",
        "Commit after the entire inner loop. Failure skips that assignment even if later credits could compensate.")

problem("Log Bursts", "bursts(rows)", "logging, state",
        "A dispatcher suppresses repeated alerts within a short burst.",
        "For chronological [second, message] rows accept a message only if at least five seconds have elapsed since its last accepted copy. Return accepted rows.",
        "last = {}\nout = []\nfor t,msg in rows:\n    if msg not in last or t-last[msg] >= 5:\n        out.append([t,msg])\n        last[msg] = t\nreturn out",
        [[[0,'a'],[2,'a'],[3,'b']],[],[[0,'a']],[[0,'a'],[5,'a']],[[1,'a'],[4,'a'],[6,'a'],[6,'b']]],
        "Store accepted times by message.",
        "Update timestamps only when emitting a row. A suppressed copy must not extend the quiet period.")


chapter = 9
problem("Archive Stems", "stems(paths)", "pathlib, file names",
        "A library indexes filenames without the final extension.",
        "Return each POSIX file stem, keeping earlier suffixes.",
        "from pathlib import PurePosixPath\nreturn [PurePosixPath(p).stem for p in paths]",
        [['a/b.txt','x.pdf'],[],['notes'],['.env'],['dir/a.tar.gz']],
        "Use path components.",
        "The stem omits only the last suffix. Leading dots on hidden names stay intact.",
        fix=(".stem", ".name.split('.')[0]"))

problem("Reading Lines", "lines(text)", "text I/O, splitlines",
        "A reader tracks physical lines in a manuscript.",
        "Return line texts without newline characters, preserving empty lines but adding no extra line after a final newline.",
        "return text.splitlines()",
        ['a\nb\n','','one','\n','a\r\n\r\nb'],
        "Consider multiple newline formats.",
        "Use splitlines for universal boundaries. A final terminator closes the current line.")

problem("Notebook Bytes", "byte_count(lines)", "UTF-8, serialization",
        "A notebook stores one UTF-8 line per entry.",
        "Return byte count with a single LF after every entry, even the last.",
        "return sum(len(line.encode('utf-8')) + 1 for line in lines)",
        [['tea','cup'],[],['a'],[''],['é','தமிழ்']],
        "Measure after encoding.",
        "Count encoded bytes per entry. Add one for each LF terminator.",
        extend=("return sum(len(line)+1 for line in lines)", "counts characters with line endings"))

problem("CSV Name Column", "csv_names(text)", "CSV, StringIO",
        "A registration export contains name and town with no header.",
        "Return the first field of each nonblank CSV record, respecting quoted commas.",
        "import csv, io\nreturn [row[0] for row in csv.reader(io.StringIO(text)) if row]",
        ['Ana,Town\nBo,City','','A,B','\n','"Roy, Jo",East\n\nX,Y'],
        "Use a real CSV reader.",
        "Read the text through StringIO. A blank record has no fields while quoted commas remain data.")

problem("Manifest Patch", "manifest(texts)", "JSON, updates",
        "A kiosk receives a sequence of JSON object patches.",
        "Merge decoded objects in order. Null deletes a key if present. Return the final dictionary.",
        "import json\nout = {}\nfor text in texts:\n    for k,v in json.loads(text).items():\n        if v is None:\n            out.pop(k,None)\n        else:\n            out[k] = v\nreturn out",
        [['{"a":1}','{"b":2}'],[],['{"a":1}'],['{"z":null}'],['{"a":1}','{"a":null,"b":0}']],
        "Handle deletion separately.",
        "Decode each patch in sequence. Test for None explicitly to keep zero values.",
        extend=("import json\nout = {}\nfor t in texts:\n    out.update(json.loads(t))\nreturn out", "merges without deletion"))

problem("Folder Quotas", "quotas(rows)", "pathlib, aggregation",
        "A file server charges storage to immediate folders.",
        "For [relative POSIX file path, bytes] pairs sum bytes by full parent path, using . for root.",
        "from pathlib import PurePosixPath\nout = {}\nfor path,n in rows:\n    parent = str(PurePosixPath(path).parent)\n    out[parent] = out.get(parent,0)+n\nreturn out",
        [[['a/x',1],['a/y',3]],[],[['x',2]],[['x',0]],[['a/x/p',2],['b/x/p',4]]],
        "Keep the whole parent path.",
        "Convert the parent to a string. This keeps equal folder names under different roots separate.")

problem("Last Valid Record", "records(text)", "JSON Lines, recovery",
        "A device writes one JSON value per line.",
        "Keep objects with a string id only, ignoring malformed lines. Return the latest object per id in first appearance order.",
        "import json\nrows = {}\nfor line in text.splitlines():\n    try:\n        obj = json.loads(line)\n    except ValueError:\n        continue\n    if isinstance(obj,dict) and isinstance(obj.get('id'),str):\n        rows[obj['id']] = obj\nreturn list(rows.values())",
        ['{"id":"a"}\nbad\n{"id":"b"}','','{"id":"x"}','null\n{}','{"id":"z"}\n{"id":"a"}\n{"id":"z","n":2}\n{"id":1}'],
        "Overwrite without reordering.",
        "Use an insertion ordered dictionary. Validate shape before accessing the identifier.")

problem("Command Tail", "tail_args(args)", "CLI, argument parsing",
        "A backup command accepts repeated --skip flags.",
        "Before a standalone -- each --skip consumes the next token as a name to exclude everywhere. After -- all tokens are names. Return remaining names in order including duplicates. Flags always have a value.",
        "it = iter(args)\nskip = set()\nnames = []\nfor token in it:\n    if token == '--':\n        names.extend(it)\n        break\n    if token == '--skip':\n        skip.add(next(it))\n    else:\n        names.append(token)\nreturn [n for n in names if n not in skip]",
        [['a','--skip','a','b'],[],['x'],['--'],['--skip','x','y','--','--skip','y','x']],
        "Consume flag arguments from one iterator.",
        "Collect exclusions before filtering. The separator transfers the entire remaining iterator to the name list.")


chapter = 10
problem("Active Counters", "active(rows)", "SQLite, WHERE",
        "A depot stores [counter name, units] rows.",
        "Use SQLite to return one-column rows of positive counters by insertion order, keeping repeats.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name FROM log WHERE units > 0 ORDER BY rowid\").fetchall()",
        [[['b',2],['a',1]],[],[['a',2]],[['x',0]],[['a',-1],['b',2],['b',3]]],
        "Filter before projecting names.",
        "Select one column in rowid order. Fetching all preserves repeated rows.",
        fix=("> 0", ">= 0"))

problem("Known Readings", "known(rows)", "SQLite, COUNT",
        "Sensor records contain [name, units] with nullable units.",
        "Use SQLite to return the count of non-null readings as a single nested row.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT COUNT(units) FROM log\").fetchall()",
        [[['a',1],['b',None]],[],[['x',1]],[['x',0]],[['a',None],['a',None]]],
        "Choose the column to count.",
        "COUNT on a column skips nulls. An aggregate still produces a row on empty input.")

problem("Depot Directory", "directory(rows)", "SQLite, DISTINCT",
        "Shipments repeat [depot, units] records.",
        "Use SQLite to list distinct depots as one-column rows in ascending binary order.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT DISTINCT name FROM log ORDER BY name\").fetchall()",
        [[['z',2],['a',1]],[],[['a',1]],[['',0]],[['A',1],['a',1],['A',2]]],
        "Deduplicate in the query.",
        "Select distinct names only. Sorting by name uses the default binary collation.",
        extend=("return [[k] for k,v in sorted(rows)]", "lists every depot occurrence"))

problem("Branch Surplus", "surplus(rows)", "SQLite, HAVING",
        "Branches log signed [name, units] changes.",
        "Use SQLite to return [name, net units] only for branches with positive net, sorted by name.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name, SUM(units) FROM log GROUP BY name HAVING SUM(units) > 0 ORDER BY name\").fetchall()",
        [[['a',4],['a',-1],['b',2]],[],[['z',-1]],[['a',0]],[['x',5],['x',-5],['z',-3]]],
        "Filter groups after summing.",
        "HAVING checks each net balance. Filtering rows earlier would hide debits.",
        fix=("> 0", ">= 0"))

problem("Latest Scans", "scans(rows)", "SQLite, subqueries",
        "Each [parcel, units] scan replaces its previous value.",
        "Use SQLite to return the latest row per parcel ordered by time of last scan.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name, units FROM log WHERE rowid IN (SELECT MAX(rowid) FROM log GROUP BY name) ORDER BY rowid\").fetchall()",
        [[['a',2],['b',1],['a',0]],[],[['x',3]],[['a',0]],[['z',8],['z',1],['a',2]]],
        "Time follows insertion order.",
        "Find maximum rowid for each parcel. Fetch the matching rows instead of taking maximum units.")

problem("Above Local Mean", "above(rows)", "SQLite, correlated subqueries",
        "Each [team, points] entry is a game.",
        "Use SQLite to return games strictly above their own team average, in input order.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name, units FROM log a WHERE units > (SELECT AVG(units) FROM log b WHERE b.name=a.name) ORDER BY rowid\").fetchall()",
        [[['a',2],['a',4]],[],[['x',3]],[['x',0],['x',0]],[['z',1],['z',2],['b',90]]],
        "Match inner and outer teams.",
        "Correlate the average by team name. A single game equals its own average.")

problem("Running Inventory", "running(rows)", "SQLite, window functions",
        "A warehouse interleaves [item, change] entries.",
        "Use SQLite to return [item, running units for that item] per entry in original order.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name, SUM(units) OVER (PARTITION BY name ORDER BY rowid) FROM log ORDER BY rowid\").fetchall()",
        [[['b',3],['a',2],['b',-1]],[],[['a',1]],[['x',0]],[['x',2],['x',2],['y',-1]]],
        "Use a separate window per item.",
        "Partition by item and order by rowid. The running sum then includes each preceding change exactly once.")

problem("Ranked Trials", "trials(rows)", "SQLite, dense rank",
        "A school records [house, points] trial results.",
        "Use SQLite to return all rows with one of the two highest distinct scores in each house. Preserve insertion order and all ties.",
        "import sqlite3\nfrom contextlib import closing\nwith closing(sqlite3.connect(':memory:')) as db:\n    db.execute('CREATE TABLE log(name TEXT, units INTEGER)')\n    db.executemany('INSERT INTO log VALUES (?, ?)', rows)\n    return db.execute(\"SELECT name, units FROM (SELECT rowid AS seq, name, units, DENSE_RANK() OVER (PARTITION BY name ORDER BY units DESC) AS pos FROM log) WHERE pos <= 2 ORDER BY seq\").fetchall()",
        [[['a',1],['a',3],['a',2]],[],[['a',3]],[['x',0],['x',0]],[['a',5],['a',5],['a',3],['b',1]]],
        "Rank within each house first.",
        "Use dense ranks to avoid gaps after ties. Filter ranks outside the window query and restore insertion order.")


chapter = 11
problem("Mismatch Positions", "mismatches(pairs)", "test cases, equality",
        "A test report compares pairs of integer results.",
        "List zero-based positions of [actual, expected] pairs with unequal values.",
        "return [i for i,(a,b) in enumerate(pairs) if a != b]",
        [[[1,2],[2,2]],[],[[1,1]],[[0,0]],[[1,-1],[0,1]]],
        "Keep the case number.",
        "Enumerate each pair before comparing. Equal values never enter the report.")

problem("Tolerance Checks", "tolerant(pairs, tolerance)", "numeric testing, absolute error",
        "A scale tester permits an inclusive error margin.",
        "Return one boolean per numeric pair indicating absolute difference at most the nonnegative tolerance.",
        "return [abs(a-b) <= tolerance for a,b in pairs]",
        [([[4,6],[9,2]],3),([],0),([[3,4]],0),([[5,3]],2),([[1,10]],3)],
        "Ignore error direction.",
        "Use absolute difference before comparison. Equality with the limit passes.",
        fix=("<= tolerance", "< tolerance"))

problem("Test Name Filter", "test_names(names)", "test discovery, conventions",
        "A classroom runner discovers functions by prefix.",
        "Return names beginning with test_ in original order, case sensitive.",
        "return [n for n in names if n.startswith('test_')]",
        [['test_a','helper'],[],['test_x'],['test'],['my_test_x','Test_a','test_']],
        "Check the beginning of each name.",
        "Use startswith for an exact prefix. Embedded markers cannot qualify.",
        extend=("return [n for n in names if 'test_' in n]", "matches the marker anywhere"))

problem("Flaky Reports", "flaky(rows)", "test stability, sets",
        "The school runs named tests multiple times.",
        "Given [name, passed boolean] rows return sorted names with both pass and failure outcomes.",
        "seen = {}\nfor key, passed in rows:\n    seen.setdefault(key,set()).add(passed)\nreturn sorted(k for k,v in seen.items() if len(v)==2)",
        [[['a',True],['a',False]],[],[['a',True]],[['b',False],['b',False]],[['z',True],['a',False],['z',False],['a',True]]],
        "Collect unique outcomes.",
        "A set distinguishes repeated results from changes. Two distinct booleans prove inconsistency.")

problem("Mock Call Order", "calls(actual, wanted)", "mocking, subsequences",
        "A test checks method names recorded by a fake service.",
        "Return whether wanted appears in actual in order with gaps allowed. Each call may be used once.",
        "it = iter(actual)\nreturn all(name in it for name in wanted)",
        [(['a','b','c'],['a','c']),([],[]),(['x'],['x']),([],['x']),(['a','b'],['a','a'])],
        "Share one forward cursor.",
        "Membership consumes the iterator through each match. Later searches cannot reuse an earlier call.",
        extend=("return not wanted or wanted[0] in actual", "checks only the first requested call"))

problem("Boundary Suite", "boundaries(ranges)", "boundary testing, parametrization",
        "A teacher generates tests for inclusive integer bands.",
        "For each [low, high] include both endpoints and the immediately outside value at each end. Return sorted unique cases.",
        "return sorted({x for a,b in ranges for x in (a-1,a,b,b+1)})",
        [[[2,4],[7,8]],[],[[1,2]],[[0,0]],[[-1,2],[2,3]]],
        "Include invalid neighbours too.",
        "Generate four values per interval. A set removes overlaps before sorting.")

problem("Mutation Survivors", "survivors(names, runs)", "mutation testing, coverage",
        "A class compares original results with named variants.",
        "Each run is [original integer, dictionary of variant results]. Return sorted distinct names tested at least once and never different. Ignore unlisted variants.",
        "tested = set()\nkilled = set()\nfor value, results in runs:\n    tested.update(results)\n    killed.update(k for k,v in results.items() if v != value)\nreturn sorted((set(names) & tested) - killed)",
        [(['a','b'],[[1,{'a':1,'b':2}]]),([],[]),(['a'],[[0,{'a':0}]]),(['a'],[]),(['a','b'],[[1,{'a':0}],[2,{'a':2,'x':2}]])],
        "Track coverage separately from failures.",
        "Intersect requested names with tested names. One mismatch excludes a variant forever.")

problem("Fixture Leaks", "leaks(events)", "fixtures, lifecycle",
        "A runner logs nested resource setup and teardown.",
        "Each [action, name] opens or closes a fixture. Close must match the latest open fixture. Return zero-based first bad close index, event count if opens remain, or -1 if balanced.",
        "stack = []\nfor i,(action,name) in enumerate(events):\n    if action == 'open':\n        stack.append(name)\n    elif not stack or stack.pop() != name:\n        return i\nreturn len(events) if stack else -1",
        [[['open','a'],['close','a']],[],[['open','x']],[['close','x']],[['open','a'],['open','b'],['close','a'],['close','b']]],
        "Think of nested scopes.",
        "Check the top of a stack at each close. Only after all events can you report leftover fixtures.")


publish('python-pt2')

levels = ['medium', 'medium', 'hard', 'hard']

chapter = 25
problem("Safe Sensor Band", "clip(values, low, high)", "NumPy, clipping",
        "A weather station limits extreme readings.",
        "Use NumPy to clamp each value to the inclusive interval from low to high and return a list.",
        "import numpy as np\nreturn np.clip(values, low, high).tolist()",
        [([-2,3,9],0,7),([],0,1),([1],1,2),([2,3],2,2),([-9,-3],-5,-1)],
        "Apply both bounds together.",
        "Clip replaces values outside the interval. It keeps the input order.",
        extend=("import numpy as np\nreturn np.maximum(values, low).tolist()", "only enforces a lower limit"))

problem("Passing Lanes", "lanes(rows)", "NumPy, masks",
        "Each lane records a rectangular row of race times.",
        "Count positive times at most 60 per row using NumPy. Return a list.",
        "import numpy as np\nif not rows:\n    return []\na = np.asarray(rows)\nreturn ((a > 0) & (a <= 60)).sum(axis=1).tolist()",
        [[[4,61],[0,5]],[],[[2]],[[60]],[[-1,0,60],[70,20,21]]],
        "Combine two boolean masks.",
        "Sum the mask across columns. Zero represents no valid time.",
        fix=("<= 60", "< 60"))

problem("Zero Share Rows", "percentages(rows)", "NumPy, broadcasting",
        "A canteen reports the share of each dish per day.",
        "For rectangular nonnegative counts return row percentages rounded to two decimals with NumPy. Keep all-zero rows at zero.",
        "import numpy as np\nif not rows:\n    return []\na = np.asarray(rows, dtype=float)\ntotal = a.sum(axis=1, keepdims=True)\nreturn np.divide(a*100, total, out=np.zeros_like(a), where=total!=0).round(2).tolist()",
        [[[1,3],[2,3]],[],[[5]],[[0,0]],[[0,0,0],[1,1,1]]],
        "Preserve a column dimension for totals.",
        "Broadcast each total across its own row. A masked division leaves empty shares at zero.")

problem("Neighbour Peaks", "peaks(values)", "NumPy, slicing",
        "A sound engineer marks isolated peaks.",
        "Use NumPy to list zero-based interior positions strictly above both immediate neighbours. Ignore endpoints and plateaus.",
        "import numpy as np\na = np.asarray(values)\nreturn (np.flatnonzero((a[1:-1]>a[:-2]) & (a[1:-1]>a[2:]))+1).tolist()",
        [[1,4,2,5,3],[],[5],[2,1],[7,7,1,3,3,0]],
        "Align three shifted views.",
        "Compare interior values to both neighbours at once. Add one to convert slice positions to original indices.")


chapter = 27
problem("Blank Towns", "towns(values)", "pandas, missing data",
        "A registration desk normalizes town names.",
        "Use pandas to trim text, replacing null or blank entries with Unknown. Return a list.",
        "import pandas as pd\nreturn pd.Series(values,dtype='string').str.strip().replace('', 'Unknown').fillna('Unknown').tolist()",
        [[' Chennai ',None],[],['Town'],[''],['  ','A B',None]],
        "Blank text and missing values differ.",
        "Strip whitespace before checking for empty strings. Fill missing entries separately.",
        extend=("import pandas as pd\nreturn pd.Series(values,dtype='string').fillna('Unknown').tolist()", "only fills null values"))

problem("Valid Marks", "marks(values)", "pandas, numeric conversion",
        "A school imports mixed mark strings.",
        "Use pandas to return numeric values between 0 and 100 inclusive in input order. Ignore invalid entries.",
        "import pandas as pd\ns = pd.to_numeric(pd.Series(values,dtype=object),errors='coerce')\nreturn s[s.between(0,100)].tolist()",
        [['2','x','88'],[],['4'],['0','100'],[None,'101','-1','2.5']],
        "Coerce invalid cells to missing.",
        "Use between on the converted series. Missing cells fail the range filter.",
        fix=("0,100", "1,100"))

problem("Latest Contact", "contacts(rows)", "pandas, deduplication",
        "A club accepts updated contact details.",
        "Use pandas on [name, phone] rows. Ignore missing and whitespace-only phones, trim valid phones and keep the last valid row per name in surviving row order.",
        "import pandas as pd\ndf = pd.DataFrame(rows,columns=['name','phone'])\ndf['phone'] = df.phone.astype('string').str.strip()\nvalid = df[df.phone.fillna('').ne('')]\nreturn valid.drop_duplicates('name',keep='last').values.tolist()",
        [[['a','1'],['b','2'],['a','3']],[],[['a',' 7 ']],[['b',None]],[['a','1'],['a',' '],['b','02']]],
        "Filter before deduplication.",
        "Drop unusable numbers first. Keeping the last valid occurrence protects earlier contacts from blank updates.")

problem("Reading Repairs", "repairs(values)", "pandas, interpolation",
        "A lab fills gaps only between two real samples.",
        "Use pandas to linearly interpolate internal None values by position. Leave leading and trailing gaps as None and return a list.",
        "import pandas as pd\ns = pd.Series(values,dtype=float).interpolate(limit_area='inside')\nreturn [None if pd.isna(v) else v for v in s]",
        [[2,None,6],[],[3],[None],[None,2,None,None,8,None]],
        "Leave unbounded gaps untouched.",
        "Restrict interpolation to the inside area. Convert remaining missing values to Python None.")


chapter = 28
problem("Bus Route Totals", "route_totals(rows)", "pandas, groupby",
        "The depot totals [route, riders] entries.",
        "Use pandas to return [route, total] rows in first-seen route order.",
        "import pandas as pd\ndf = pd.DataFrame(rows,columns=['route','riders'])\nreturn df.groupby('route',sort=False,as_index=False).sum().values.tolist()",
        [[['b',2],['a',4],['b',1]],[],[['x',3]],[['x',0]],[['z',2],['a',2]]],
        "Keep the input group order.",
        "Disable key sorting when grouping. A regular column keeps route names in the output.",
        fix=("sort=False", "sort=True"))

problem("Price Lookup Join", "priced(items, prices)", "pandas, left join",
        "A stall looks up a price for every item scanned.",
        "Use pandas to join item names with unique [item, price] rows. Return [item, price] in scan order, using zero for unknown items.",
        "import pandas as pd\na = pd.DataFrame(items,columns=['item'])\nb = pd.DataFrame(prices,columns=['item','price'])\nreturn a.merge(b,how='left',on='item').fillna({'price': 0}).values.tolist()",
        [(['b','a'],[['a',1],['b',2]]),([],[]),(['x'],[['x',3]]),(['x'],[]),(['z','b','z'],[['b',4]])],
        "Start from scans, not the price table.",
        "A left join retains unmatched scans. Fill missing prices after the join.",
        extend=("import pandas as pd\nreturn pd.DataFrame(items,columns=['item']).merge(pd.DataFrame(prices,columns=['item','price']),on='item').values.tolist()", "omits unknown items"))

problem("Monthly High Days", "high_days(rows)", "pandas, time series",
        "A stall selects each month's busiest day.",
        "Use pandas to sum [ISO date, count] by day then return [date, total] for the highest day per calendar month in chronological order. Earliest date wins ties.",
        "import pandas as pd\nif not rows:\n    return []\ndf = pd.DataFrame(rows,columns=['date','count'])\ndaily = df.groupby('date')['count'].sum()\nbest = daily.groupby(daily.index.str[:7]).idxmax()\nreturn [[d,int(daily[d])] for d in best]",
        [[['2025-01-02',4],['2025-02-01',2]],[],[['2024-01-01',1]],[['2024-02-29',0]],[['2025-01-02',4],['2025-01-01',2],['2025-01-01',2],['2024-01-01',7]]],
        "Aggregate before selecting a winner.",
        "Group sorted day totals by year and month. The first maximum then resolves ties to the earliest day.")

problem("Prior Delivery", "prior(rows)", "pandas, group shift",
        "Dispatchers compare each delivery to the previous one on its route.",
        "Use pandas on [route, units] rows in time order. Return signed differences from the previous same-route delivery and None on first visits.",
        "import pandas as pd\ndf = pd.DataFrame(rows,columns=['route','units'])\ndelta = df.groupby('route')['units'].diff()\nreturn [None if pd.isna(v) else int(v) for v in delta]",
        [[['a',2],['a',3]],[],[['x',1]],[['x',0],['x',0]],[['b',8],['a',1],['b',2]]],
        "Compare within groups only.",
        "Grouped diff respects the original row order. Missing differences identify first observations.")

publish('python-pt4')
