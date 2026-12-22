import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Build Stage", "String stage(boolean compile, boolean tests)", "CI, dependencies",
  "Return the earliest failing stage compile or test. Return ship only if both succeed.",
  'if (!compile) return "compile";\nreturn tests ? "ship" : "test";',
  [a(true,true),a(false,false),a(true,false),a(false,true),a(true,true)],
  "Check prerequisites first.", "Tests cannot rescue a compilation failure. Shipping requires both stages."),
task("Environment Port", "int port(String raw)", "configuration, parsing",
  "Trim text and parse with Integer.parseInt. Use 8080 for a failed conversion or a value outside 1 through 65535.",
  'try {\n    int p = Integer.parseInt(raw.trim());\n    return p >= 1 && p <= 65535 ? p : 8080;\n} catch (NumberFormatException e) {\n    return 8080;\n}',
  [" 9000 ","","1","65535","65536","oops","0"],
  "Parsing alone does not establish range.", "Check both ends after conversion. Use the same fallback for bad syntax and bad range.", {fix: ['return p >= 1 && p <= 65535 ? p : 8080;', 'return p >= 1 && p < 65535 ? p : 8080;']}),
task("Image Layers", "int rebuild(String[] old, String[] next)", "container cache",
  "Docker layer names are listed from base to top. Only the longest identical prefix can be reused. Return how many new layers must build.",
  'int i = 0;\nwhile (i < old.length && i < next.length && old[i].equals(next[i])) i++;\nreturn next.length - i;',
  [a(w("a","b"),w("a","c")),a(w(),w()),a(w(),w("a")),a(w("a"),w("a")),a(w("a","b","c"),w("a","x","c"))],
  "Stop at the first change.", "Later layers depend on earlier ones. A matching name after a mismatch is insufficient."),
task("Safe Rollout", "int rollout(int ready, int minimum, int[] changes)", "deployment, invariants",
  "Each signed change adjusts ready replicas. Return the first one-based step that would leave fewer than minimum replicas or 0 if all safe. Initial count is safe.",
  'for (int i = 0; i < changes.length; i++) {\n    ready += changes[i];\n    if (ready < minimum) return i + 1;\n}\nreturn 0;',
  [a(3,2,[-1,-1]),a(1,1,[]),a(2,1,[1]),a(3,2,[-1]),a(2,2,[1,-2,2])],
  "Check after every step.", "A later recovery cannot erase an outage. Return immediately at the first breach.")
);
