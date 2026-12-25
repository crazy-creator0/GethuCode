/**
 * "Work 2x with AI": exercises for every roadmap. The coding tasks exist in Python, JavaScript and Java.
 * Exercises with the same `alt` are one task in several languages: solving one of them is enough
 * (see countUnits in js/engine/core.js and makeLab in js/engine/labs.js).
 */
const base = (id, type, difficulty, concepts, title, whyMatters, prompt) =>
  ({ id: 'ai-' + id, track: 'ai-work', type, difficulty, concepts, title, whyMatters, prompt });
const M = (id, concepts, title, whyMatters, prompt, code, options, hints, explanation) => Object.assign(
  base(id, 'mcq', 'medium', concepts, title, whyMatters, prompt),
  { code, options: options.map((text, i) => ({ text, correct: i === 0 })), hints, explanation });
const S = (id, concepts, title, whyMatters, prompt, code, answerLine, hints, explanation) => Object.assign(
  base(id, 'spot', 'medium', concepts, title, whyMatters, prompt), { code, answerLine, hints, explanation });

const NAMES = { py: 'Python', js: 'JavaScript', java: 'Java' };
const LANGS = { py: 'python', js: 'javascript', java: 'java' };
const BLANK = { py: '    # your code here\n    pass', js: '  // your code here', java: '        // Write your code here\n        return ' };

/** One task in three languages. Each version: { sig, ai (the code to repair) or blank, good, tests, prompt }. */
function task(id, concepts, title, whyMatters, prompt, versions, hints, explanation, extra = {}) {
  return Object.keys(versions).map(key => {
    const v = versions[key];
    return Object.assign(base(id + '-' + key, 'code', extra.difficulty || 'medium', concepts, title + ' (' + NAMES[key] + ')', whyMatters, v.prompt || prompt), {
      alt: 'ai-' + id, language: LANGS[key], functionSignature: v.sig, starterCode: v.ai, solutionCode: v.good, testCases: v.tests,
      hints: extra.assessment ? [] : v.hints || hints, explanation: v.explanation || explanation
    }, extra);
  });
}
const t = (input, expected, description) => ({ input, expected, description });
const call = (code, expected, description) => ({ call: code, expected, description });
const run = (runCode, expected, description) => ({ runCode, expected, description });
const java = body => 'import java.util.*;\nimport java.util.function.*;\n\npublic class Main {\n' + body + '\n}';
const MAIN = 'public static void main(String[] args)';

export const AI_WORK = [
  // ---------- Chapter 1: What the helper is good at ----------
  M('kc-c1-sure', ['how AI works', 'verification'], 'Does Sure Mean Right?',
    'People trust a confident voice. With AI, the tone of the answer tells you nothing about its quality.',
    'An assistant answers: "Yes, this is **definitely** correct and production ready." What does the sentence prove?',
    [],
    ['Nothing. You still have to run it and check it', 'The code was tested before it was sent', 'The code compiles, but may be slow', 'The assistant found the same code in the official docs'],
    ['Who ran the code?', 'The sentence is generated text, just like the code.'],
    'The assistant writes the sentence the same way it writes the code: it predicts likely text. Unless you can see a test run, nobody has tested anything.'),
  M('kc-c1-pick', ['choosing work', 'judgement'], 'Which Job Do You Hand Over?',
    'Half of working well with AI is choosing the right job for it.',
    'You have four jobs this morning. Which one is the **best** to hand to an AI assistant first?',
    [],
    ['Write 20 test names for a function whose rules you know well', 'Decide if the shop may store customer phone numbers', 'Change the live price table while customers are ordering', 'Tell you whether last month\'s numbers are true, without the data'],
    ['Pick a job that is boring, easy to check and easy to undo.', 'For which job do you already know what a good answer looks like?'],
    'Good first jobs are quick to check. You know the rules, so you see a wrong test name in seconds. The other three need a person who is responsible, a safe way back, or facts the assistant doesn\'t have.'),

  // ---------- Chapter 2: Asking ----------
  M('kc-c2-ask', ['prompts', 'context'], 'The Better Question',
    'A vague question gives you average code for somebody else\'s problem.',
    'Kavi wants a function for delivery fees. Which question gives the most useful first answer?',
    [],
    ['Write delivery_fee(amount). 500 rupees or more is free, below that the fee is 40, and 0 or less is an error. Examples: 500 gives 0, 499 gives 40.', 'Write the best possible delivery fee function, very clean and professional.', 'You are a senior developer with 20 years of experience in food delivery. Write the best delivery fee function that you can, clean and professional, and check it twice.', 'Write a delivery fee function. Make no mistakes.'],
    ['Which question contains the shop\'s rules?', 'Praise and threats add no facts.'],
    'Rules, limits and examples are facts the assistant can\'t guess. "Professional", "senior" and "no mistakes" don\'t tell it what happens at exactly 500 rupees.'),
  S('c2-secret', ['privacy', 'prompts'], 'Stop Before You Paste',
    'Text you paste leaves your computer. Real companies have leaked keys and customer data this way.',
    'You are about to paste this question into a public AI tool. Click the line that must **never** be sent.',
    ['My order page gives error 500 after I press Pay.', 'The log says: connection refused on port 5432.', 'My settings: host=db.shop.example user=kavi password=Ginger#42', 'I expected the order number on the page.', 'What are the three most likely reasons?'],
    2, ['Which line would let a stranger into the shop?', 'The assistant can help without that value.'],
    'The password opens the real database. Replace it with a made-up value such as `password=***`. If you already sent a real one, change it.'),

  // ---------- Chapter 3: Reading ----------
  M('kc-c3-first', ['code review', 'reading code'], 'What Do You Read First?',
    'Reading in the right order finds big mistakes in the first minute.',
    'The assistant gives you 80 lines. What do you check **first**?',
    [],
    ['Does it solve the problem I asked about: inputs, outputs and rules?', 'Are the variable names nice?', 'Could the same thing be written in fewer lines or with a newer method?', 'Are there enough comments?'],
    ['Beautiful code for the wrong problem is still wrong.', 'Start from the outside: what goes in, what comes out?'],
    'Start with the purpose, then the edges, then the details. Names and length matter only for code that does the right job.'),
  ...task('c3-average', ['empty input', 'code review'], 'The Average Rating',
    'Empty input is the case AI code misses most. A new product has no ratings yet, and the page crashes.',
    'An assistant wrote `average_rating`. It works for the example `[5, 4]`. The shop has two rules that the code forgets:\n\n- a rating of `0` means "not rated", so don\'t count it\n- when there is nothing to count, return `0`\n\n**Fix the code.**',
    {
      py: { sig: 'def average_rating(ratings):',
        ai: 'def average_rating(ratings):\n    total = 0\n    for rating in ratings:\n        total += rating\n    return total / len(ratings)',
        good: 'def average_rating(ratings):\n    rated = [r for r in ratings if r != 0]\n    if not rated:\n        return 0\n    return sum(rated) / len(rated)',
        tests: [t([[5, 4]], 4.5, 'two ratings'), t([[]], 0, 'no ratings at all'), t([[5, 0, 4]], 4.5, '0 is not a rating'), t([[0, 0]], 0, 'nobody has rated yet'), t([[1]], 1, 'one rating')] },
      js: { sig: 'function averageRating(ratings)',
        prompt: 'An assistant wrote `averageRating`. It works for the example `[5, 4]`. The shop has two rules that the code forgets:\n\n- a rating of `0` means "not rated", so don\'t count it\n- when there is nothing to count, return `0`\n\n**Fix the code.**',
        ai: 'function averageRating(ratings) {\n  let total = 0;\n  for (const rating of ratings) {\n    total += rating;\n  }\n  return total / ratings.length;\n}',
        good: 'function averageRating(ratings) {\n  const rated = ratings.filter(r => r !== 0);\n  if (rated.length === 0) return 0;\n  return rated.reduce((a, b) => a + b, 0) / rated.length;\n}',
        tests: [t([[5, 4]], 4.5, 'two ratings'), t([[]], 0, 'no ratings at all'), t([[5, 0, 4]], 4.5, '0 is not a rating'), t([[0, 0]], 0, 'nobody has rated yet'), t([[1]], 1, 'one rating')] },
      java: { sig: MAIN,
        prompt: 'An assistant wrote `averageRating`. It works for the example `5, 4`. The shop has two rules that the code forgets:\n\n- a rating of `0` means "not rated", so don\'t count it\n- when there is nothing to count, return `0`\n\n**Fix the code.**',
        ai: java('    static double averageRating(int[] ratings) {\n        int total = 0;\n        for (int rating : ratings) {\n            total += rating;\n        }\n        return total / ratings.length;\n    }'),
        good: java('    static double averageRating(int[] ratings) {\n        int total = 0;\n        int count = 0;\n        for (int rating : ratings) {\n            if (rating == 0) continue;\n            total += rating;\n            count++;\n        }\n        return count == 0 ? 0 : (double) total / count;\n    }'),
        tests: [call('averageRating(new int[]{5, 4})', '4.5', 'two ratings'), call('averageRating(new int[]{})', '0.0', 'no ratings at all'), call('averageRating(new int[]{5, 0, 4})', '4.5', '0 is not a rating'), call('averageRating(new int[]{0, 0})', '0.0', 'nobody has rated yet'), call('averageRating(new int[]{1})', '1.0', 'one rating')],
        hints: ['Count only the ratings that are not 0, then check if the count is 0.', 'There is a third problem in Java: `int / int` drops the part after the point. Use `(double) total / count`.'] }
    },
    ['Collect the real ratings first, then ask: is anything left?', 'Divide by the number of ratings you counted, not by the length of the whole list.'],
    'The code was fine for the example in the question. The two missing cases, empty input and a value with a special meaning, are what a reviewer looks for first.'),

  // ---------- Chapter 4: The usual bugs ----------
  M('kc-c4-invent', ['invented functions', 'documentation'], 'A Method That Does Not Exist',
    'Assistants sometimes invent functions that sound right. Knowing how to check saves hours.',
    'The generated code calls `date.toIndianFormat()`. You have never seen this method. What is the **fastest reliable** check?',
    [],
    ['Run that one line, and look the name up in the official documentation', 'Ask the same assistant "are you sure?"', 'Trust it, because the name is very clear', 'Search for another AI answer that uses the same method, because two answers are a proof'],
    ['Two sources can\'t be wrong in a friendly way: the running program and the official docs.', 'Assistants often agree with any doubt or repeat the same mistake.'],
    'The program and the official documentation decide what exists. A nice name proves nothing, and a second generated answer can contain the same invention.'),
  ...task('c4-pages', ['boundaries', 'off by one'], 'One Page Too Many',
    'Off-by-one mistakes hide at exact limits: 20 items with 10 per page, or exactly 500 rupees.',
    'The shop shows `per_page` items on each page. An assistant wrote `page_count(items, per_page)`. With 25 items and 10 per page it correctly says `3`.\n\nCheck the exact limits. **Fix the code** so that 20 items with 10 per page give `2` pages, and an empty shop still has `1` page.',
    {
      py: { sig: 'def page_count(items, per_page):', ai: 'def page_count(items, per_page):\n    return items // per_page + 1',
        good: 'def page_count(items, per_page):\n    return max(1, (items + per_page - 1) // per_page)',
        tests: [t([25, 10], 3, '25 items, 10 per page'), t([20, 10], 2, 'exactly two full pages'), t([0, 10], 1, 'an empty shop has one page'), t([1, 10], 1, 'one item'), t([21, 10], 3, 'one item over the limit'), t([7, 1], 7, 'one item per page')] },
      js: { sig: 'function pageCount(items, perPage)',
        prompt: 'The shop shows `perPage` items on each page. An assistant wrote `pageCount(items, perPage)`. With 25 items and 10 per page it correctly says `3`.\n\nCheck the exact limits. **Fix the code** so that 20 items with 10 per page give `2` pages, and an empty shop still has `1` page.',
        ai: 'function pageCount(items, perPage) {\n  return Math.floor(items / perPage) + 1;\n}',
        good: 'function pageCount(items, perPage) {\n  return Math.max(1, Math.ceil(items / perPage));\n}',
        tests: [t([25, 10], 3, '25 items, 10 per page'), t([20, 10], 2, 'exactly two full pages'), t([0, 10], 1, 'an empty shop has one page'), t([1, 10], 1, 'one item'), t([21, 10], 3, 'one item over the limit'), t([7, 1], 7, 'one item per page')] },
      java: { sig: MAIN,
        prompt: 'The shop shows `perPage` items on each page. An assistant wrote `pageCount(items, perPage)`. With 25 items and 10 per page it correctly says `3`.\n\nCheck the exact limits. **Fix the code** so that 20 items with 10 per page give `2` pages, and an empty shop still has `1` page.',
        ai: java('    static int pageCount(int items, int perPage) {\n        return items / perPage + 1;\n    }'),
        good: java('    static int pageCount(int items, int perPage) {\n        return Math.max(1, (items + perPage - 1) / perPage);\n    }'),
        tests: [call('pageCount(25, 10)', '3', '25 items, 10 per page'), call('pageCount(20, 10)', '2', 'exactly two full pages'), call('pageCount(0, 10)', '1', 'an empty shop has one page'), call('pageCount(1, 10)', '1', 'one item'), call('pageCount(21, 10)', '3', 'one item over the limit'), call('pageCount(7, 1)', '7', 'one item per page')] }
    },
    ['Write the answers for 19, 20 and 21 items on paper first.', 'You need division that rounds **up**, and never less than 1.'],
    'The example with 25 items hides the bug. Always test the exact limit, one below it and one above it.'),
  ...task('c4-discount', ['side effects', 'mutation'], 'The Price List That Changed Itself',
    'Code that secretly changes its input breaks something far away, and the bug is hard to find.',
    'The assistant\'s `discounted(prices, percent)` returns the right numbers. But after calling it, the shop\'s **original** price list is changed too, so the next customer gets the discount twice.\n\n**Fix it**: return a new list and leave `prices` as it was. The numbers stay whole rupees, rounded down.',
    {
      py: { sig: 'def discounted(prices, percent):',
        ai: 'def discounted(prices, percent):\n    for i in range(len(prices)):\n        prices[i] = prices[i] * (100 - percent) // 100\n    return prices',
        good: 'def discounted(prices, percent):\n    return [price * (100 - percent) // 100 for price in prices]',
        tests: [t([[100, 50], 10], [90, 45], '10 percent off'), { call: '(lambda menu: [discounted(menu, 10), menu])([100, 50])', expected: [[90, 45], [100, 50]], description: 'the original list stays the same' }, { call: '(lambda menu: [discounted(menu, 50), discounted(menu, 50)])([80])', expected: [[40], [40]], description: 'calling it twice gives the same answer' }, t([[], 10], [], 'an empty list'), t([[99], 10], [89], 'rounded down')] },
      js: { sig: 'function discounted(prices, percent)',
        ai: 'function discounted(prices, percent) {\n  for (let i = 0; i < prices.length; i++) {\n    prices[i] = Math.floor(prices[i] * (100 - percent) / 100);\n  }\n  return prices;\n}',
        good: 'function discounted(prices, percent) {\n  return prices.map(price => Math.floor(price * (100 - percent) / 100));\n}',
        tests: [t([[100, 50], 10], [90, 45], '10 percent off'), run('const menu = [100, 50]; const sale = discounted(menu, 10); return [sale, menu];', [[90, 45], [100, 50]], 'the original list stays the same'), run('const menu = [80]; return [discounted(menu, 50).slice(), discounted(menu, 50).slice()];', [[40], [40]], 'calling it twice gives the same answer'), t([[], 10], [], 'an empty list'), t([[99], 10], [89], 'rounded down')] },
      java: { sig: MAIN,
        prompt: 'The assistant\'s `discounted(prices, percent)` returns the right numbers. But after calling it, the shop\'s **original** price array is changed too, so the next customer gets the discount twice.\n\n**Fix it**: return a new array and leave `prices` as it was. The numbers stay whole rupees, rounded down.',
        ai: java('    static int[] discounted(int[] prices, int percent) {\n        for (int i = 0; i < prices.length; i++) {\n            prices[i] = prices[i] * (100 - percent) / 100;\n        }\n        return prices;\n    }'),
        good: java('    static int[] discounted(int[] prices, int percent) {\n        int[] sale = new int[prices.length];\n        for (int i = 0; i < prices.length; i++) {\n            sale[i] = prices[i] * (100 - percent) / 100;\n        }\n        return sale;\n    }'),
        tests: [call('discounted(new int[]{100, 50}, 10)', '{90, 45}', '10 percent off'), { setup: 'int[] menu = {100, 50};\ndiscounted(menu, 10);', call: 'menu', expected: '{100, 50}', description: 'the original array stays the same' }, { setup: 'int[] menu = {80};\ndiscounted(menu, 50);', call: 'discounted(menu, 50)', expected: '{40}', description: 'calling it twice gives the same answer' }, call('discounted(new int[]{}, 10)', '{}', 'an empty array'), call('discounted(new int[]{99}, 10)', '{89}', 'rounded down')] }
    },
    ['Which line writes into the list that came in?', 'Build a new list and put the results there.'],
    'The function had a hidden second effect. A good review question: does this code change anything besides its return value?'),
  ...task('c4-trap', ['language traps', 'code review'], 'The Trap of Your Language',
    'Every language has a few traps, and generated code falls into them because a lot of code on the internet does too.',
    '',
    {
      py: { sig: 'def add_item(item, basket=None):',
        prompt: 'An assistant wrote `add_item(item, basket)`. If no basket is given, it should start a **new, empty** one. But the second customer finds the first customer\'s tea in the basket.\n\n**Fix the code.** When a basket is given, add the item to that basket.',
        ai: 'def add_item(item, basket=[]):\n    basket.append(item)\n    return basket',
        good: 'def add_item(item, basket=None):\n    if basket is None:\n        basket = []\n    basket.append(item)\n    return basket',
        tests: [t(['tea'], ['tea'], 'the first customer'), t(['vada'], ['vada'], 'the second customer starts empty'), t(['coffee', ['tea']], ['tea', 'coffee'], 'a given basket is used'), { call: '(lambda mine: [add_item("tea", mine) is mine, mine])([])', expected: [true, ['tea']], description: 'a given empty basket is used, not replaced' }],
        hints: ['A default value is created once, when Python reads the `def` line.', 'Use `basket=None`, then make a new list inside the function when it `is None`.'],
        explanation: '`basket=[]` creates one list for all calls. `None` as the default and a new list inside give every customer their own. Check with `is None`, because an empty basket also counts as false.' },
      js: { sig: 'function cheapestFirst(prices)',
        prompt: 'An assistant wrote `cheapestFirst(prices)`. For `[30, 10, 20]` it works. For `[100, 20, 3]` it returns `[100, 20, 3]`.\n\n**Fix the code** so that prices are sorted as numbers. Return a new array and leave `prices` as it was.',
        ai: 'function cheapestFirst(prices) {\n  return prices.sort();\n}',
        good: 'function cheapestFirst(prices) {\n  return [...prices].sort((a, b) => a - b);\n}',
        tests: [t([[30, 10, 20]], [10, 20, 30], 'two digits each'), t([[100, 20, 3]], [3, 20, 100], 'numbers of different length'), run('const menu = [30, 10]; cheapestFirst(menu); return menu;', [30, 10], 'the menu keeps its order'), t([[]], [], 'an empty menu'), t([[5, -1, 0.5]], [-1, 0.5, 5], 'below zero and fractions')],
        hints: ['Without a compare function, `sort()` compares the values as text.', 'Copy the array first, then `.sort((a, b) => a - b)`.'],
        explanation: '`sort()` turns numbers into text, and "100" comes before "20". It also changes the array itself. A compare function and a copy solve both.' },
      java: { sig: MAIN,
        prompt: 'An assistant wrote `sameCoupon(typed, saved)`. It sometimes says `false` for two equal texts.\n\n**Fix the code.** Ignore spaces around the typed text and the difference between big and small letters. A `null` never matches.',
        ai: java('    static boolean sameCoupon(String typed, String saved) {\n        return typed == saved;\n    }'),
        good: java('    static boolean sameCoupon(String typed, String saved) {\n        return typed != null && saved != null && typed.trim().equalsIgnoreCase(saved);\n    }'),
        tests: [call('sameCoupon(new String("TEA10"), "TEA10")', 'true', 'equal texts'), call('sameCoupon(" tea10 ", "TEA10")', 'true', 'spaces and small letters'), call('sameCoupon("TEA20", "TEA10")', 'false', 'a different coupon'), call('sameCoupon(null, "TEA10")', 'false', 'nothing typed'), call('sameCoupon("TEA10", null)', 'false', 'no saved coupon'), call('sameCoupon(null, null)', 'false', 'null never matches')],
        hints: ['`==` asks: is it the same object? You want: is it the same text?', 'Check both for `null` first, then `typed.trim().equalsIgnoreCase(saved)`.'],
        explanation: '`==` on objects compares references. It can look right in a small test, because Java shares equal text constants. Compare text with `equals` or `equalsIgnoreCase`.' }
    },
    [], ''),

  // ---------- Chapter 5: Tests ----------
  M('kc-c5-who', ['tests', 'verification'], 'Tests From the Same Helper',
    'Generated tests can agree with generated bugs. Then everything is green and wrong.',
    'The assistant wrote a function **and** its tests. All tests pass. The shop rule says 500 rupees is free, but the function charges 40 at 500. How can all tests pass?',
    [],
    ['The tests repeat the same wrong idea about 500', 'The tests did not run', 'Tests can never find such a mistake', 'The function is correct and the rule is wrong'],
    ['Where did the expected values in the tests come from?', 'The same misunderstanding can be in both places.'],
    'If the helper misunderstood the rule, it writes the mistake twice. Expected values must come from the rule, so take them from you or the customer, not from the code.'),
  ...task('c5-check', ['writing tests', 'boundaries'], 'Catch the Wrong Fee',
    'You don\'t have to write all the code yourself. You do have to be able to prove that it is right.',
    'The rule: an order of **500 or more** has a delivery fee of `0`. Below 500 the fee is `40`.\n\nWrite `follows_rule(fee)`. It gets a function, calls it with amounts you choose, and returns `True` only if the answers follow the rule. Five different assistants wrote a `fee` function, and four of them are wrong.',
    {
      py: { sig: 'def follows_rule(fee):', ai: 'def follows_rule(fee):\n' + BLANK.py,
        good: 'def follows_rule(fee):\n    return fee(500) == 0 and fee(499) == 40 and fee(900) == 0 and fee(1) == 40',
        tests: [call('follows_rule(lambda a: 0 if a >= 500 else 40)', true, 'the correct one is accepted'), call('follows_rule(lambda a: 0 if a > 500 else 40)', false, 'charges at exactly 500'), call('follows_rule(lambda a: 0 if a >= 499 else 40)', false, 'free at 499'), call('follows_rule(lambda a: 0)', false, 'always free'), call('follows_rule(lambda a: 0 if a == 500 else 40)', false, 'free only at exactly 500')] },
      js: { sig: 'function followsRule(fee)',
        prompt: 'The rule: an order of **500 or more** has a delivery fee of `0`. Below 500 the fee is `40`.\n\nWrite `followsRule(fee)`. It gets a function, calls it with amounts you choose, and returns `true` only if the answers follow the rule. Five different assistants wrote a `fee` function, and four of them are wrong.',
        ai: 'function followsRule(fee) {\n' + BLANK.js + '\n}',
        good: 'function followsRule(fee) {\n  return fee(500) === 0 && fee(499) === 40 && fee(900) === 0 && fee(1) === 40;\n}',
        tests: [run('return followsRule(a => a >= 500 ? 0 : 40);', true, 'the correct one is accepted'), run('return followsRule(a => a > 500 ? 0 : 40);', false, 'charges at exactly 500'), run('return followsRule(a => a >= 499 ? 0 : 40);', false, 'free at 499'), run('return followsRule(() => 0);', false, 'always free'), run('return followsRule(a => a === 500 ? 0 : 40);', false, 'free only at exactly 500')] },
      java: { sig: MAIN,
        prompt: 'The rule: an order of **500 or more** has a delivery fee of `0`. Below 500 the fee is `40`.\n\nWrite `followsRule(fee)`. It gets a function, calls it with amounts you choose, and returns `true` only if the answers follow the rule. Call it with `fee.applyAsInt(500)`. Five different assistants wrote a `fee` function, and four of them are wrong.',
        ai: java('    static boolean followsRule(IntUnaryOperator fee) {\n' + BLANK.java + 'false;\n    }'),
        good: java('    static boolean followsRule(IntUnaryOperator fee) {\n        return fee.applyAsInt(500) == 0 && fee.applyAsInt(499) == 40\n            && fee.applyAsInt(900) == 0 && fee.applyAsInt(1) == 40;\n    }'),
        tests: [call('followsRule(a -> a >= 500 ? 0 : 40)', 'true', 'the correct one is accepted'), call('followsRule(a -> a > 500 ? 0 : 40)', 'false', 'charges at exactly 500'), call('followsRule(a -> a >= 499 ? 0 : 40)', 'false', 'free at 499'), call('followsRule(a -> 0)', 'false', 'always free'), call('followsRule(a -> a == 500 ? 0 : 40)', 'false', 'free only at exactly 500')] }
    },
    ['Which amounts are on the edge of the rule? Try the limit and one below it.', 'You need at least 500, 499 and one amount far above 500.'],
    'Four well-chosen numbers caught four wrong versions. Tests from the rule work on any code, no matter who wrote it.'),

  // ---------- Chapter 6: Safety ----------
  M('kc-c6-package', ['packages', 'supply chain'], 'The Unknown Package',
    'Attackers register package names that assistants invent, and wait for somebody to install them.',
    'The answer starts with "First install `kadai-invoice-tools`". You don\'t know this package. What do you do **before** installing it?',
    [],
    ['Look it up on the official registry: who made it, how old it is, and whether the source code is real', 'Install it and see if the code works', 'Install it as administrator, so that it can\'t fail halfway, and remove it again later if something looks strange', 'Ask the assistant to promise that it is safe'],
    ['Installing a package can run its code on your computer.', 'The name may be invented, and somebody else may have registered it.'],
    'Installing can already run code. Check the name, the maintainer, the age and the source first. Often you don\'t need the package at all.'),
  S('c6-danger', ['reading commands', 'safety'], 'The Command You Should Not Run',
    'Commands run with your rights. One wrong line can delete work that no assistant can bring back.',
    'You ask how to free disk space in your project. Click the line you must **not** run without thinking.',
    ['git status                 # see what is not saved yet', 'du -sh node_modules        # how big is the folder?', 'rm -rf node_modules        # packages, you can install them again', 'git clean -fdx             # tidy up everything else', 'npm install                # get the packages back'],
    3, ['Which line removes files that you can\'t download again?', 'Look up what `-f`, `-d` and `-x` mean.'],
    '`git clean -fdx` deletes every file that is not in git, also your `.env` and notes that you never saved. Try `git clean -ndx` first: `-n` only shows what would go.'),
  ...task('c6-query', ['SQL injection', 'security review'], 'Close the Open Door',
    'SQL glued together from user text is one of the oldest holes on the web, and it still appears in generated code.',
    'The assistant puts the customer\'s text straight into the SQL. Someone who types `x\' OR \'1\'=\'1` sees **all** customers.\n\n**Fix `find_customer(name)`**: return a list with two values. First the SQL text with a `?` in place of the value: `SELECT * FROM customers WHERE name = ?`. Then a list with the value.',
    {
      py: { sig: 'def find_customer(name):', ai: 'def find_customer(name):\n    sql = f"SELECT * FROM customers WHERE name = \'{name}\'"\n    return [sql, []]',
        good: 'def find_customer(name):\n    return ["SELECT * FROM customers WHERE name = ?", [name]]',
        tests: [t(['Mani'], ['SELECT * FROM customers WHERE name = ?', ['Mani']], 'a normal name'), t(["x' OR '1'='1"], ['SELECT * FROM customers WHERE name = ?', ["x' OR '1'='1"]], 'the attack is only a strange name'), t(["O'Neil"], ['SELECT * FROM customers WHERE name = ?', ["O'Neil"]], 'a real name with a quote mark')] },
      js: { sig: 'function findCustomer(name)',
        prompt: 'The assistant puts the customer\'s text straight into the SQL. Someone who types `x\' OR \'1\'=\'1` sees **all** customers.\n\n**Fix `findCustomer(name)`**: return an array with two values. First the SQL text with a `?` in place of the value: `SELECT * FROM customers WHERE name = ?`. Then an array with the value.',
        ai: 'function findCustomer(name) {\n  const sql = `SELECT * FROM customers WHERE name = \'${name}\'`;\n  return [sql, []];\n}',
        good: 'function findCustomer(name) {\n  return ["SELECT * FROM customers WHERE name = ?", [name]];\n}',
        tests: [t(['Mani'], ['SELECT * FROM customers WHERE name = ?', ['Mani']], 'a normal name'), t(["x' OR '1'='1"], ['SELECT * FROM customers WHERE name = ?', ["x' OR '1'='1"]], 'the attack is only a strange name'), t(["O'Neil"], ['SELECT * FROM customers WHERE name = ?', ["O'Neil"]], 'a real name with a quote mark')] },
      java: { sig: MAIN,
        prompt: 'The assistant puts the customer\'s text straight into the SQL. Someone who types `x\' OR \'1\'=\'1` sees **all** customers.\n\n**Fix `findCustomer(name)`**: return a list with two texts. First the SQL with a `?` in place of the value: `SELECT * FROM customers WHERE name = ?`. Then the value itself, which `PreparedStatement` sends separately.',
        ai: java('    static List<String> findCustomer(String name) {\n        String sql = "SELECT * FROM customers WHERE name = \'" + name + "\'";\n        return List.of(sql);\n    }'),
        good: java('    static List<String> findCustomer(String name) {\n        return List.of("SELECT * FROM customers WHERE name = ?", name);\n    }'),
        tests: [call('findCustomer("Mani").get(0)', '"SELECT * FROM customers WHERE name = ?"', 'the SQL text has a place for the value'), call('findCustomer("Mani").get(1)', '"Mani"', 'a normal name'), call('findCustomer("x\' OR \'1\'=\'1").get(0)', '"SELECT * FROM customers WHERE name = ?"', 'the attack does not change the SQL'), call('findCustomer("O\'Neil").get(1)', '"O\'Neil"', 'a real name with a quote mark')] }
    },
    ['The SQL text must be the same for every customer.', 'Put `?` in the text and send the name beside it.'],
    'The database gets the command and the value separately, so a value can never become a command. This also lets O\'Neil into the shop.'),

  // ---------- Chapter 7: Debugging and changing code ----------
  M('kc-c7-loop', ['debugging', 'working method'], 'The Third Wrong Fix',
    'Going round in circles with an assistant costs more time than thinking for ten minutes.',
    'You pasted the error three times. You got three different fixes, and none works. What is the best next step?',
    [],
    ['Stop, make the smallest example that shows the bug, and find the line where a value first goes wrong', 'Paste the error a fourth time with "please fix it properly"', 'Accept the third fix and hide the error with a try/catch', 'Ask for the whole file to be written again from the start, because old mistakes disappear in a new version'],
    ['What do you know now that the assistant doesn\'t?', 'New facts help. The same question gives more guesses.'],
    'Three failed guesses mean that a fact is missing. A small example and the first wrong value give you that fact, and often you see the bug yourself.'),
  ...task('c7-family', ['changing code', 'keeping behaviour'], 'Add a Size, Break Nothing',
    'Most real work is changing code that exists. The new part must work, and the old part must stay the same.',
    'This generated code calculates a tea bill. **Add the size `"family"` for 60 rupees.** Everything that works today must keep working: from 10 cups on, the bill is 10 rupees less for **every** size. An unknown size must give `-1`, but today it counts as large.\n\nThe code repeats itself. Tidy it up if that makes the change easier.',
    {
      py: { sig: 'def bill(size, cups):',
        ai: 'def bill(size, cups):\n    if size == "small":\n        total = 12 * cups\n        if cups >= 10:\n            total = total - 10\n        return total\n    elif size == "medium":\n        total = 18 * cups\n        if cups >= 10:\n            total = total - 10\n        return total\n    else:\n        total = 25 * cups\n        if cups >= 10:\n            total = total - 10\n        return total',
        good: 'PRICES = {"small": 12, "medium": 18, "large": 25, "family": 60}\n\ndef bill(size, cups):\n    if size not in PRICES:\n        return -1\n    total = PRICES[size] * cups\n    return total - 10 if cups >= 10 else total',
        tests: [t(['family', 2], 120, 'the new size'), t(['family', 10], 590, 'the new size with the discount'), t(['small', 3], 36, 'small works as before'), t(['small', 10], 110, 'small with the discount'), t(['medium', 9], 162, 'medium just below the limit'), t(['large', 10], 240, 'large with the discount'), t(['giant', 1], -1, 'an unknown size')] },
      js: { sig: 'function bill(size, cups)',
        ai: 'function bill(size, cups) {\n  if (size === "small") {\n    let total = 12 * cups;\n    if (cups >= 10) total = total - 10;\n    return total;\n  } else if (size === "medium") {\n    let total = 18 * cups;\n    if (cups >= 10) total = total - 10;\n    return total;\n  } else {\n    let total = 25 * cups;\n    if (cups >= 10) total = total - 10;\n    return total;\n  }\n}',
        good: 'function bill(size, cups) {\n  const prices = { small: 12, medium: 18, large: 25, family: 60 };\n  if (!Object.hasOwn(prices, size)) return -1;\n  const total = prices[size] * cups;\n  return cups >= 10 ? total - 10 : total;\n}',
        tests: [t(['family', 2], 120, 'the new size'), t(['family', 10], 590, 'the new size with the discount'), t(['small', 3], 36, 'small works as before'), t(['small', 10], 110, 'small with the discount'), t(['medium', 9], 162, 'medium just below the limit'), t(['large', 10], 240, 'large with the discount'), t(['giant', 1], -1, 'an unknown size')] },
      java: { sig: MAIN,
        ai: java('    static int bill(String size, int cups) {\n        if (size.equals("small")) {\n            int total = 12 * cups;\n            if (cups >= 10) total = total - 10;\n            return total;\n        } else if (size.equals("medium")) {\n            int total = 18 * cups;\n            if (cups >= 10) total = total - 10;\n            return total;\n        } else {\n            int total = 25 * cups;\n            if (cups >= 10) total = total - 10;\n            return total;\n        }\n    }'),
        good: java('    static int bill(String size, int cups) {\n        int price = switch (size) {\n            case "small" -> 12;\n            case "medium" -> 18;\n            case "large" -> 25;\n            case "family" -> 60;\n            default -> -1;\n        };\n        if (price < 0) return -1;\n        int total = price * cups;\n        return cups >= 10 ? total - 10 : total;\n    }'),
        tests: [call('bill("family", 2)', '120', 'the new size'), call('bill("family", 10)', '590', 'the new size with the discount'), call('bill("small", 3)', '36', 'small works as before'), call('bill("small", 10)', '110', 'small with the discount'), call('bill("medium", 9)', '162', 'medium just below the limit'), call('bill("large", 10)', '240', 'large with the discount'), call('bill("giant", 1)', '-1', 'an unknown size')] }
    },
    ['Only the price is different between the sizes. Put the prices in one place.', 'Look up the price first, answer `-1` if there is none, then do the common part once.'],
    'With the prices in one place, a new size is one new entry. The old sizes in the tests prove that nothing broke.'),

  // ---------- Chapter 8: Numbers ----------
  M('kc-c8-average', ['data analysis', 'averages'], 'The Average That Lies',
    'Wrong numbers look exactly like right numbers. Only a question finds them.',
    'You ask an assistant to analyse a file. It says: "The average order is 5,000 rupees." The shop sells tea for 12 rupees. What do you check **first**?',
    [],
    ['Look at the biggest orders: one wrong row, such as 10 lakh instead of 100, can pull the average up', 'Ask for a nicer chart', 'Nothing: report it, because a calculation over all rows of a file is always correct and needs no check', 'Ask for the average with more digits'],
    ['Does the number fit what you know about the shop?', 'Which single row could cause this?'],
    'Compare every number with the real world first. Then look at the largest and smallest rows. The median is less sensitive to one wrong row.'),
  ...task('c8-growth', ['percent', 'data analysis'], 'Grown by How Much?',
    'A wrong base for a percentage is a very common mistake in reports, and it always looks believable.',
    'An assistant wrote `growth(before, now)`, the change in percent. From 200 to 250 cups it says `20`, but the right answer is `25`.\n\n**Fix it.** When `before` is `0`, a percentage makes no sense, so return `None`.',
    {
      py: { sig: 'def growth(before, now):', ai: 'def growth(before, now):\n    return (now - before) / now * 100',
        good: 'def growth(before, now):\n    if before == 0:\n        return None\n    return (now - before) / before * 100',
        tests: [t([200, 250], 25, 'growth'), t([200, 100], -50, 'half of the sales'), t([200, 0], -100, 'everything lost'), t([0, 80], null, 'nothing before'), t([80, 80], 0, 'no change')] },
      js: { sig: 'function growth(before, now)',
        prompt: 'An assistant wrote `growth(before, now)`, the change in percent. From 200 to 250 cups it says `20`, but the right answer is `25`.\n\n**Fix it.** When `before` is `0`, a percentage makes no sense, so return `null`.',
        ai: 'function growth(before, now) {\n  return (now - before) / now * 100;\n}',
        good: 'function growth(before, now) {\n  if (before === 0) return null;\n  return (now - before) / before * 100;\n}',
        tests: [t([200, 250], 25, 'growth'), t([200, 100], -50, 'half of the sales'), t([200, 0], -100, 'everything lost'), t([0, 80], null, 'nothing before'), t([80, 80], 0, 'no change')] },
      java: { sig: MAIN,
        prompt: 'An assistant wrote `growth(before, now)`, the change in percent. From 200 to 250 cups it says `20`, but the right answer is `25`.\n\n**Fix it.** When `before` is `0`, a percentage makes no sense, so return `null`.',
        ai: java('    static Double growth(int before, int now) {\n        return (now - before) * 100.0 / now;\n    }'),
        good: java('    static Double growth(int before, int now) {\n        if (before == 0) return null;\n        return (now - before) * 100.0 / before;\n    }'),
        tests: [call('growth(200, 250)', '25.0', 'growth'), call('growth(200, 100)', '-50.0', 'half of the sales'), call('growth(200, 0)', '-100.0', 'everything lost'), call('growth(0, 80)', 'null', 'nothing before'), call('growth(80, 80)', '0.0', 'no change')] }
    },
    ['Percent of what? The old value is the 100 percent.', 'Check `before` for 0 before you divide.'],
    'Growth is measured from where you started, so you divide by the old value. You find this mistake by calculating one simple case in your head.'),
  S('c8-claim', ['data analysis', 'claims'], 'The Sentence Without Proof',
    'Reports mix facts from the data with guesses about the reason. Readers can\'t see the difference unless you mark it.',
    'The assistant wrote this summary from a sales table with the columns `date`, `item` and `cups`. Click the sentence the table **can\'t** prove.',
    ['We sold 1,240 cups in November.', 'That is 180 cups more than in October.', 'Masala tea had the largest share.', 'Sales grew because customers love the new cups.', 'The best day was 14 November.'],
    3, ['Which columns would you need to check each sentence?', 'Is there a column for the reason?'],
    'The table knows dates, items and numbers. It knows nothing about reasons. Write "sales grew after the new cups arrived" or go and ask customers.'),

  // ---------- Chapter 9: Final check ----------
  ...task('c9-final', ['code review', 'debugging', 'final check'], 'Final Check: The Day Report',
    'This is the job in real life: long code that looks fine, a clear rule list, and your name under the result.',
    'An assistant wrote `day_total(lines)`. It adds up the sales of one day. Each line is a text like `"tea, 2, 12, paid"`: item, cups, price, status. The code has **several** mistakes. Repair it until every rule holds:\n\n1. Count only lines with the status `paid`, in big or small letters.\n2. Spaces around the values don\'t matter. Skip lines that are empty or hold only spaces.\n3. A line with **10 or more** cups gets 10 percent off, for that line only.\n4. Return whole rupees. Round the discounted line down.\n5. No sales give `0`.\n\nThere are no hints here. Use the method from Chapter 3.',
    {
      py: { sig: 'def day_total(lines):',
        ai: 'def day_total(lines):\n    total = 0\n    for line in lines:\n        item, cups, price, status = line.split(",")\n        if status == "paid":\n            total += int(cups) * int(price)\n        if int(cups) > 10:\n            total = total * 0.9\n    return total',
        good: 'def day_total(lines):\n    total = 0\n    for line in lines:\n        if not line.strip():\n            continue\n        item, cups, price, status = [part.strip() for part in line.split(",")]\n        if status.lower() != "paid":\n            continue\n        amount = int(cups) * int(price)\n        if int(cups) >= 10:\n            amount = amount * 90 // 100\n        total += amount\n    return total',
        tests: [t([['tea, 2, 12, paid']], 24, 'one line'), t([['tea,2,12,paid', 'vada,1,15,cancelled']], 24, 'a cancelled line does not count'), t([['tea, 1, 12, PAID', 'tea, 1, 12, Paid ']], 24, 'big letters and spaces'), t([['tea,10,12,paid']], 108, 'exactly 10 cups'), t([['tea,1,100,paid', 'coffee,20,15,paid']], 370, 'the discount is for one line only'), t([['coffee,20,15,cancelled', 'tea,1,12,paid']], 12, 'a cancelled big order changes nothing'), t([['', '   ', 'tea,1,12,paid']], 12, 'empty lines'), t([['tea,11,13,paid']], 128, 'rounded down'), t([[]], 0, 'no sales')] },
      js: { sig: 'function dayTotal(lines)',
        prompt: 'An assistant wrote `dayTotal(lines)`. It adds up the sales of one day. Each line is a text like `"tea, 2, 12, paid"`: item, cups, price, status. The code has **several** mistakes. Repair it until every rule holds:\n\n1. Count only lines with the status `paid`, in big or small letters.\n2. Spaces around the values don\'t matter. Skip lines that are empty or hold only spaces.\n3. A line with **10 or more** cups gets 10 percent off, for that line only.\n4. Return whole rupees. Round the discounted line down.\n5. No sales give `0`.\n\nThere are no hints here. Use the method from Chapter 3.',
        ai: 'function dayTotal(lines) {\n  let total = 0;\n  for (const line of lines) {\n    const [item, cups, price, status] = line.split(",");\n    if (status === "paid") {\n      total += cups * price;\n    }\n    if (cups > 10) {\n      total = total * 0.9;\n    }\n  }\n  return total;\n}',
        good: 'function dayTotal(lines) {\n  let total = 0;\n  for (const line of lines) {\n    if (!line.trim()) continue;\n    const [item, cups, price, status] = line.split(",").map(part => part.trim());\n    if (status.toLowerCase() !== "paid") continue;\n    let amount = Number(cups) * Number(price);\n    if (Number(cups) >= 10) amount = Math.floor(amount * 90 / 100);\n    total += amount;\n  }\n  return total;\n}',
        tests: [t([['tea, 2, 12, paid']], 24, 'one line'), t([['tea,2,12,paid', 'vada,1,15,cancelled']], 24, 'a cancelled line does not count'), t([['tea, 1, 12, PAID', 'tea, 1, 12, Paid ']], 24, 'big letters and spaces'), t([['tea,10,12,paid']], 108, 'exactly 10 cups'), t([['tea,1,100,paid', 'coffee,20,15,paid']], 370, 'the discount is for one line only'), t([['coffee,20,15,cancelled', 'tea,1,12,paid']], 12, 'a cancelled big order changes nothing'), t([['', '   ', 'tea,1,12,paid']], 12, 'empty lines'), t([['tea,11,13,paid']], 128, 'rounded down'), t([[]], 0, 'no sales')] },
      java: { sig: MAIN,
        prompt: 'An assistant wrote `dayTotal(lines)`. It adds up the sales of one day. Each line is a text like `"tea, 2, 12, paid"`: item, cups, price, status. The code has **several** mistakes. Repair it until every rule holds:\n\n1. Count only lines with the status `paid`, in big or small letters.\n2. Spaces around the values don\'t matter. Skip lines that are empty or hold only spaces.\n3. A line with **10 or more** cups gets 10 percent off, for that line only.\n4. Return whole rupees. Round the discounted line down.\n5. No sales give `0`.\n\nThere are no hints here. Use the method from Chapter 3.',
        ai: java('    static int dayTotal(List<String> lines) {\n        double total = 0;\n        for (String line : lines) {\n            String[] parts = line.split(",");\n            int cups = Integer.parseInt(parts[1]);\n            int price = Integer.parseInt(parts[2]);\n            if (parts[3] == "paid") {\n                total += cups * price;\n            }\n            if (cups > 10) {\n                total = total * 0.9;\n            }\n        }\n        return (int) total;\n    }'),
        good: java('    static int dayTotal(List<String> lines) {\n        int total = 0;\n        for (String line : lines) {\n            if (line.trim().isEmpty()) continue;\n            String[] parts = line.split(",");\n            int cups = Integer.parseInt(parts[1].trim());\n            int price = Integer.parseInt(parts[2].trim());\n            if (!parts[3].trim().equalsIgnoreCase("paid")) continue;\n            int amount = cups * price;\n            if (cups >= 10) amount = amount * 90 / 100;\n            total += amount;\n        }\n        return total;\n    }'),
        tests: [call('dayTotal(List.of("tea, 2, 12, paid"))', '24', 'one line'), call('dayTotal(List.of("tea,2,12,paid", "vada,1,15,cancelled"))', '24', 'a cancelled line does not count'), call('dayTotal(List.of("tea, 1, 12, PAID", "tea, 1, 12, Paid "))', '24', 'big letters and spaces'), call('dayTotal(List.of("tea,10,12,paid"))', '108', 'exactly 10 cups'), call('dayTotal(List.of("tea,1,100,paid", "coffee,20,15,paid"))', '370', 'the discount is for one line only'), call('dayTotal(List.of("coffee,20,15,cancelled", "tea,1,12,paid"))', '12', 'a cancelled big order changes nothing'), call('dayTotal(List.of("", "   ", "tea,1,12,paid"))', '12', 'empty lines'), call('dayTotal(List.of("tea,11,13,paid"))', '128', 'rounded down'), call('dayTotal(List.of())', '0', 'no sales')] }
    },
    [], 'The wrong version had six problems: letters and spaces in the status, empty lines, the limit at 10, a discount for cancelled lines, a discount on the whole total, and fractions of a rupee. You found them because you had the rules, not because the code looked bad.',
    { difficulty: 'hard', assessment: true })
];
