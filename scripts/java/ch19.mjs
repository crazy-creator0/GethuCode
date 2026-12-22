import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Readiness Gate", "boolean ready(boolean db, boolean queue, boolean optional)", "readiness, dependencies",
  "The service needs its database and queue. An optional dashboard failure cannot block readiness. Return the readiness flag.",
  'return db && queue;',
  [a(true,true,true),a(false,false,false),a(true,false,true),a(true,true,false),a(false,true,true)],
  "Which services are required?", "Combine required dependencies with AND. Ignore the optional one."),
task("Error Percentage", "int errors(int[] codes)", "metrics, status codes",
  "Return the floor of the percentage of responses in the 500 through 599 range. Empty returns 0.",
  'if (codes.length == 0) return 0;\nint n = 0;\nfor (int code : codes) if (code >= 500 && code < 600) n++;\nreturn (int) (100L * n / codes.length);',
  [[200,500,404],[],[503],[499,500,599,600],[200,400,500,501]],
  "Multiply before dividing.", "Integer division floors nonnegative values. Count only server error codes.", {fix: ['for (int code : codes) if (code >= 500 && code < 600) n++;', 'for (int code : codes) if (code > 500 && code < 600) n++;']}),
task("P95 Snapshot", "int p95(int[] times)", "percentiles, sorting",
  "Return latency at one-based rank ceil(95 times count divided by 100). Empty returns -1.",
  'if (times.length == 0) return -1;\nint[] sorted = times.clone();\nArrays.sort(sorted);\nreturn sorted[(95 * sorted.length + 99) / 100 - 1];',
  [[2,4,3],[],[1],[0,0],[20,19,18,17,16,15,14,13,12,11,10,9,8,7,6,5,4,3,2,1],{setup:'int[] t = new int[100]; for (int i = 0; i < 100; i++) t[i] = i + 1;',call:'p95(t)',d:'one hundred readings, 1 to 100'}],
  "Convert rank to an index.", "Sort the samples first. Subtract one from the rank to obtain a valid index."),
task("Trace Pairs", "int elapsed(String[] ids, int[] times)", "tracing, correlation",
  "Chronological events alternate start then finish for each ID. Return the sum of completed durations. Ignore unmatched starts. Times and total fit int.",
  'Map<String, Integer> start = new HashMap<>();\nint sum = 0;\nfor (int i = 0; i < ids.length; i++) {\n    Integer t = start.remove(ids[i]);\n    if (t == null) start.put(ids[i], times[i]);\n    else sum += times[i] - t;\n}\nreturn sum;',
  [a(w("x","x"),[2,6]),a(w(),[]),a(w("a"),[1]),a(w("a","a"),[0,0]),a(w("a","b","b","a","a"),[0,1,4,6,9])],
  "Pair events by ID.", "Remove a completed start immediately. A later event with the same name can begin another span.")
);
