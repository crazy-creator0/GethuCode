import { ladder, exercise as task, args as a } from './practice.mjs';

export default ladder(
task("Valid Cache", "boolean fresh(int written, int ttl, int now)", "TTL, expiry",
  "A value is usable from written inclusive to written plus ttl exclusive. Use long arithmetic.",
  'return now >= written && now < (long) written + ttl;',
  [a(1,5,3),a(0,0,0),a(1,1,1),a(1,2,3),a(2147483640,100,2147483647),a(10,5,1)],
  "Include the start only.", "Promote before adding. Exactly at expiry a fresh lookup is required."),
task("Queue Cleanup", "String pending(int[] jobs, int[] finished)", "queues, deduplication",
  "Return unfinished IDs once each in submission order as a list string.",
  'Set<Integer> work = new LinkedHashSet<>();\nfor (int n : jobs) work.add(n);\nfor (int n : finished) work.remove(n);\nreturn work.toString();',
  [a([1,2,3],[2]),a([],[]),a([2],[]),a([1],[1]),a([4,1,4,3],[7,3])],
  "Filter finished work after grouping.", "Use insertion order for pending IDs. Removing unknown IDs is harmless."),
task("Retry Budget", "int attempts(int[] codes, int retries)", "retry policy",
  "Try one initial request and at most retries extra. Retry only 429 and 5xx. Return how many responses are consumed. retries is nonnegative.",
  'int n = 0;\nfor (int code : codes) {\n    if (n > retries) break;\n    n++;\n    if (code != 429 && (code < 500 || code >= 600)) break;\n}\nreturn n;',
  [a([500,200,200],3),a([],1),a([200],0),a([503,200],0),a([429,404,200],3),a([500,599,600,200],5),a([499,200],3)],
  "Count the initial attempt.", "Each consumed response counts once. Stop on permanent errors as well as success.", {fix: ['if (n > retries) break;', 'if (n >= retries) break;']}),
task("Least Recent", "int misses(int[] keys, int capacity)", "LRU, caching",
  "Count cache misses from empty. Refresh recency on every read and evict the least recently used key when over capacity. Capacity is nonnegative.",
  'LinkedHashSet<Integer> cache = new LinkedHashSet<>();\nint n = 0;\nfor (int k : keys) {\n    if (!cache.remove(k)) n++;\n    cache.add(k);\n    if (cache.size() > capacity) cache.remove(cache.iterator().next());\n}\nreturn n;',
  [a([1,2,1],2),a([],1),a([1],1),a([1,1],0),a([1,2,1,3,1],2)],
  "Move every accessed key to the end.", "Remove before reinserting to update order. The first entry is then the eviction candidate.")
);
