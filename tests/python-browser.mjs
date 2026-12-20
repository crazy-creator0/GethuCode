import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

export async function verifyProjects(grade) {
  async function verify(path, mutations) {
    const challenge = JSON.parse(readFileSync('languages/python/challenges/' + path + '.json', 'utf8'));
    const { solutionCode, starterCode, testCases, title } = challenge;
    const result = await grade(solutionCode, challenge);
    assert.equal(result.ok, true, title + ' ' + JSON.stringify(result));
    assert.equal(result.results.length, testCases.length);
    assert(result.results.every(test => test.pass && !test.error));
    for (const [label, code] of [['starter', starterCode], ...Object.entries(mutations(solutionCode))]) {
      assert.notEqual(code, solutionCode, title + ' unchanged mutation ' + label);
      const negative = await grade(code, challenge);
      assert.equal(negative.ok, false, title + ' accepted ' + label);
      assert.equal(negative.results.length, testCases.length);
      assert(negative.results.some(test => !test.pass));
      assert(!negative.error, title + ' runtime error ' + JSON.stringify(negative));
    }
    console.log(title + ' passed browser grading');
  }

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
}
