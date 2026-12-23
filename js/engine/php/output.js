/** Collects what PHP prints as bytes, so that a letter of three bytes is not cut in two. */
export function collect(php) {
  const text = { output: '', error: '' };
  for (const kind of ['output', 'error']) php.addEventListener(kind, e => { text[kind] += e.detail.join(''); });
  const take = kind => { const all = text[kind]; text[kind] = ''; return all; };
  return { take: () => take('output'), takeErrors: () => take('error') };
}
