const LIMIT = 160;

/** The part of a long line around `at`, so that the difference stays in the picture. */
function cut(line, at) {
  if (line.length <= LIMIT) return line;
  const from = Math.max(0, Math.min(at - 60, line.length - LIMIT));
  return (from > 0 ? '…' : '') + line.slice(from, from + LIMIT) + (from + LIMIT < line.length ? '…' : '');
}

const asText = v => typeof v === 'string' ? v : JSON.stringify(v) ?? 'nothing';

/**
 * What a learner should look at when a check fails. Short values stand side by side: { long: false, text }.
 * Of long ones and of several lines, only the first place that differs: { long: true, text }.
 * `threw`: `actual` is the message of an exception. `lineName(n)` says what line n stands for.
 */
export function whatDiffers(expected, actual, threw = false, lineName = n => 'line ' + n + ' differs') {
  const short = [expected, actual].map(v => JSON.stringify(v) ?? 'nothing');
  if (threw) return { long: false, text: 'expected ' + cut(short[0], 0) + ', error: ' + actual };
  const lines = [expected, actual].some(v => typeof v === 'string' && v.includes('\n'));
  if (typeof expected !== typeof actual || (!lines && short.every(s => s.length <= LIMIT)))
    return { long: false, text: 'expected ' + cut(short[0], 0) + ', got ' + cut(short[1], 0) };
  const want = asText(expected).split('\n'), got = asText(actual).split('\n');
  let i = 0;
  while (i < want.length && i < got.length && want[i] === got[i]) i++;
  let a = want[i], b = got[i];
  const where = want.length > 1 || got.length > 1 ? lineName(i + 1) + '\n' : '';
  let hint = '';
  if (a !== undefined && b !== undefined && a.replace(/\s/g, '') === b.replace(/\s/g, '')) {
    hint = '\nOnly the spaces differ. Each · is one space.';
    [a, b] = [a, b].map(t => t.replace(/ /g, '·').replace(/\t/g, '→'));
  }
  let at = 0;
  while (a && b && at < a.length && a[at] === b[at]) at++;
  const show = t => t === undefined ? '(no more lines)' : t === '' ? '(an empty line)' : cut(t, at);
  return { long: true, text: where + 'expected: ' + show(a) + '\ngot:      ' + show(b) + hint };
}
