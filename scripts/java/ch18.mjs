import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Next Cursor", "int cursor(int[] ids, int after)", "pagination, cursor",
  "Return the smallest positive ID strictly greater than after from an unsorted array or -1 if absent.",
  'int best = -1;\nfor (int id : ids) if (id > after && id > 0 && (best < 0 || id < best)) best = id;\nreturn best;',
  [a([7,2,6],3),a([],0),a([1],0),a([5],5),a([4,4,2],1),a([0,3],-5)],
  "A cursor is exclusive.", "Search for the smallest qualifying ID. The first input need not be the smallest.", {fix: ['for (int id : ids) if (id > after && id > 0 && (best < 0 || id < best)) best = id;', 'for (int id : ids) if (id >= after && id > 0 && (best < 0 || id < best)) best = id;']}),
task("Version Negotiation", "int version(int[] client, int[] server)", "versioning, sets",
  "Find the highest positive version number supported by both lists. Return zero if they share none.",
  'Set<Integer> available = new HashSet<>();\nfor (int x : server) available.add(x);\nint best = 0;\nfor (int x : client) if (available.contains(x)) best = Math.max(best, x);\nreturn best;',
  [a([1,2],[2,3]),a([],[]),a([1],[1]),a([1],[2]),a([10,1,2],[2,10])],
  "Index one side.", "Track the largest match. A zero initial value excludes invalid versions."),
task("Fixed Minute", "int rejected(int[] times, int limit)", "rate limiting, windows",
  "Times are sorted nonnegative seconds. Allow limit requests per clock minute starting at zero. Return rejected count. Limit is nonnegative.",
  'int minute = -1, used = 0, denied = 0;\nfor (int t : times) {\n    if (t / 60 != minute) {\n        minute = t / 60;\n        used = 0;\n    }\n    if (++used > limit) denied++;\n}\nreturn denied;',
  [a([1,2,3],2),a([],3),a([0],0),a([59,60],1),a([0,0,60,60,120],1),a([0,59],1)],
  "Bucket by integer division.", "Reset on each new minute. Repeated timestamps are separate requests."),
task("Replay Conflict", "String replay(String[] ids, int[] amounts)", "idempotency, conflict detection",
  "For each parallel request pair append N for new, R for an identical retry or C for an existing key with a changed amount. Keep original amounts.",
  'Map<String, Integer> saved = new HashMap<>();\nStringBuilder out = new StringBuilder();\nfor (int i = 0; i < ids.length; i++) {\n    Integer old = saved.putIfAbsent(ids[i], amounts[i]);\n    out.append(old == null ? "N" : old == amounts[i] ? "R" : "C");\n}\nreturn out.toString();',
  [a(w("a","b"),[3,4]),a(w(),[]),a(w("a"),[0]),a(w("a","a"),[0,0]),a(w("b","b","b"),[500,600,500])],
  "Keep the original value on a conflict.", "A put-if-absent operation preserves the first amount. Compare against that saved value for every later request."),
task('Independent Project — Last Parcel', 'String checkout(int stock, String[] keys, int[] quantities)', 'transactions, idempotency, retries',
  'One item costs 1250 paise. For each pair of parallel entries, trim its key. Append X for blank keys or nonpositive quantities, R for a successful key repeated with its original quantity, C for the same successful key with a changed positive quantity, S for insufficient stock and A for an accepted purchase. Check retries before stock. Failures reserve nothing. Return the letters, remaining stock and total paise separated by slashes. Stock starts nonnegative.',
  'Map<String, Integer> sold = new HashMap<>();\nStringBuilder log = new StringBuilder();\nlong total = 0;\nfor (int i = 0; i < keys.length; i++) {\n    String key = keys[i].trim();\n    int q = quantities[i];\n    if (key.isEmpty() || q <= 0) log.append("X");\n    else if (sold.containsKey(key)) log.append(sold.get(key) == q ? "R" : "C");\n    else if (q > stock) log.append("S");\n    else {\n        stock -= q;\n        sold.put(key, q);\n        total += 1250L * q;\n        log.append("A");\n    }\n}\nreturn log + "/" + stock + "/" + total;',
  [a(5,w("a","b"),[2,1]),a(0,w(),[]),a(1,w("a"),[1]),a(1,w("x","y"),[1,1]),a(1,w("a"," a ","a"),[1,1,2]),a(2,w("x","x"),[3,2]),a(3,w(" ","y","y"),[2,-1,2]),a(3000000,w("x"),[3000000]),a(2,w("k","k"),[0,1])],
  '', 'Keep only successful requests. An accepted key has a permanent quantity even when no stock remains.',{assessment:true})
);
