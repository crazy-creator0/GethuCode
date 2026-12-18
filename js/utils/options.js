/**
 * Display order of multiple-choice options: a stable shuffle per exercise id, so the right
 * answer is not always "A". Grading still uses the original option index.
 */
export function optionOrder(challenge) {
  const n = (challenge.options || []).length;
  let h = 2166136261;
  String(challenge.id || '').split('').forEach(function (ch) { h = Math.imul(h ^ ch.charCodeAt(0), 16777619) >>> 0; });
  const order = Array.from({ length: n }, function (_, i) { return i; });
  for (let i = n - 1; i > 0; i--) { h = Math.imul(h ^ (h >>> 15), 2246822519) >>> 0; const j = h % (i + 1); const t = order[i]; order[i] = order[j]; order[j] = t; }
  return order;
}
