import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Response Screen", "String screen(int code)", "HTTP, UI state",
  "Map 204 to empty, other 2xx to success, 401 to login and everything else to error.",
  'if (code == 204) return "empty";\nif (code == 401) return "login";\nreturn code >= 200 && code < 300 ? "success" : "error";',
  [201,0,401,300,204,299,200,199],
  "Handle specific cases first.", "A 204 has no response body. Separate it before the broad success range."),
task("Form Labels", "String missing(String name, String city)", "form validation",
  "List blank fields in name then city order as a list string. Use trim before checking.",
  'List<String> errors = new ArrayList<>();\nif (name.trim().isEmpty()) errors.add("name");\nif (city.trim().isEmpty()) errors.add("city");\nreturn errors.toString();',
  [a("Ana",""),a("",""),a("A","B"),a(" ","x"),a(" A ","  ")],
  "Collect all errors.", "Use independent checks so both fields can fail. Append in form order."),
task("Search Replies", "String latest(int current, int[] ids, String[] data)", "race conditions",
  "Parallel arrays list search responses in arrival order. Return the first response matching current request ID. Return pending if absent.",
  'for (int i = 0; i < ids.length; i++) if (ids[i] == current) return data[i];\nreturn "pending";',
  [a(2,[1,2],w("old","new")),a(1,[],w()),a(1,[1],w("ok")),a(0,[1],w("no")),a(1,[1,1],w("first","again"))],
  "Match identity before displaying.", "A late stale response is ignored. Returning immediately prevents duplicate updates."),
task("Merge Pages", "String merge(int[] existing, int[] next)", "pagination, ordered sets",
  "Combine two pages of IDs without duplicates. Keep first appearance across both pages and return a list string.",
  'Set<Integer> result = new LinkedHashSet<>();\nfor (int id : existing) result.add(id);\nfor (int id : next) result.add(id);\nreturn result.toString();',
  [a([1,2],[2,3]),a([],[]),a([],[1]),a([1],[1]),a([3,1,3],[2,1,9])],
  "Sorted order would change the feed.", "A linked set remembers first appearance. Repeated IDs do not move.", {fix: ['Set<Integer> result = new LinkedHashSet<>();', 'Set<Integer> result = new TreeSet<>();']})
);
