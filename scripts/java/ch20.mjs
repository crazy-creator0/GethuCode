import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("JDK Floor", "boolean supports(int installed, int required)", "toolchain, versions",
  "Installed and required major versions must both be positive. Return whether installed meets or exceeds required.",
  'return required > 0 && installed >= required;',
  [a(21,17),a(0,0),a(1,1),a(17,17),a(11,21)],
  "Equal versions are sufficient.", "Reject invalid requirements first. A positive minimum also excludes nonpositive installations."),
task("Profile Choice", "String profile(String cli, String env)", "configuration, precedence",
  "Use trimmed command-line profile if nonblank, otherwise trimmed environment profile, otherwise local.",
  'if (!cli.trim().isEmpty()) return cli.trim();\nreturn env.trim().isEmpty() ? "local" : env.trim();',
  [a("prod","dev"),a("",""),a("","qa"),a("  "," x "),a(" test ","prod"),a("","  ")],
  "Treat whitespace as missing.", "Check sources from highest priority down. Normalize before deciding."),
task("Release Comparator", "int compare(int[] left, int[] right)", "version comparison",
  "Compare numeric version components from left to right treating omitted trailing components as zero. Return -1, 0 or 1 according to whether left is smaller, equal or greater.",
  'for (int i = 0; i < Math.max(left.length, right.length); i++) {\n    int x = i < left.length ? left[i] : 0;\n    int y = i < right.length ? right[i] : 0;\n    if (x != y) return Integer.compare(x, y);\n}\nreturn 0;',
  [a([1,10],[1,2]),a([],[]),a([1],[2]),a([1,0],[1]),a([2,0],[1,99]),a([1],[1,0,1]),a([1,0,1],[1])],
  "Stop at the first difference.", "Compare components as integers. Zero padding handles equivalent short versions."),
task("Build Dependencies", "int rounds(int[] parent)", "dependency graphs, cycles",
  "Each module has one prerequisite index or -1 for none. Modules with completed prerequisites build together each round. Return rounds for all modules, 0 for empty or -1 for cycles.",
  'int[] day = new int[parent.length];\nint left = parent.length, round = 0;\nwhile (left > 0) {\n    int before = left;\n    round++;\n    for (int i = 0; i < parent.length; i++) {\n        int p = parent[i];\n        if (day[i] == 0 && (p == -1 || (day[p] > 0 && day[p] < round))) {\n            day[i] = round;\n            left--;\n        }\n    }\n    if (left == before) return -1;\n}\nreturn round;',
  [[-1,0,0,1],[],[-1],[0],[1,0,-1],[2,0,-1]],
  "Track completion round separately.", "Only earlier rounds unlock dependencies. A round with no progress reveals a cycle."),
task('Independent Project — Release Monitor', 'String report(String[] services, int[] codes)', 'monitoring, state transitions, maps',
  'Each service begins healthy. Parallel arrays give a service name and its HTTP response in time order. Two consecutive 5xx responses for the same service open an incident. More 5xx responses keep it open. Any other response resets that service. Return the total incidents opened, a slash and a sorted set of services still in an incident. Other services never interrupt a streak.',
  'int count = 0;\nMap<String, Integer> streak = new HashMap<>();\nSet<String> open = new TreeSet<>();\nfor (int i = 0; i < services.length; i++) {\n    String key = services[i];\n    if (codes[i] >= 500 && codes[i] < 600) {\n        int n = streak.getOrDefault(key, 0) + 1;\n        streak.put(key, n);\n        if (n == 2) {\n            count++;\n            open.add(key);\n        }\n    } else {\n        streak.remove(key);\n        open.remove(key);\n    }\n}\nreturn count + "/" + open;',
  [a(w("api","api","db"),[500,503,200]),a(w(),[]),a(w("x"),[501]),a(w("x","x"),[500,599]),a(w("a","a","a"),[500,500,501]),a(w("z","a","z","a"),[500,501,501,502]),a(w("a","a","a","a","a"),[500,500,404,503,503]),a(w("a","a","a"),[500,500,200]),a(w("a","a","b","b"),[499,500,600,599]),a(w("Theni","Theni","Salem","Salem","Ooty","Ooty","Karur","Karur"),[500,500,500,500,500,500,500,500])],
  '', 'Count only the transition into an incident. Store current streaks by service and keep open names sorted.',{assessment:true})
);
