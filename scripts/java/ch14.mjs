import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Private Receipt", "boolean canRead(int owner, int user, boolean admin)", "authorization",
  "Only positive user IDs are signed in. Allow signed-in owners and signed-in admins to read a receipt.",
  'return user > 0 && (admin || user == owner);',
  [a(2,2,false),a(0,0,false),a(4,1,true),a(2,0,true),a(1,2,false)],
  "Require identity before permissions.", "Check the positive user ID first. Group both allowed roles under that requirement."),
task("Allowed Domain", "boolean origin(String value)", "allowlist, origins",
  "Allow exactly https://school.example or https://club.example with case-sensitive string comparison. No trailing path is allowed.",
  'return value.equals("https://school.example") || value.equals("https://club.example");',
  ["https://school.example","","x","https://club.example","https://school.example/other","http://school.example"],
  "Use complete values.", "Match exact entries from the allowed set. Prefix matches would include unwanted text."),
task("Public Fields", "String visible(String[] fields)", "data minimization",
  "Only name and avatar may appear in the response. Return unique allowed names in request order as a set string.",
  'Set<String> out = new LinkedHashSet<>();\nfor (String f : fields) if (f.equals("name") || f.equals("avatar")) out.add(f);\nreturn out.toString();',
  [w("name","phone"),w(),w("avatar"),w("Name"),w("avatar","name","avatar")],
  "Keep only permitted names.", "A linked set preserves insertion order. Explicit inclusion omits unknown fields."),
task("Approval Matrix", "int permitted(int actor, boolean editor, int[] owners, int[] locked)", "permissions, ownership",
  "Count readable documents in parallel arrays. Nonpositive actors see none. Owners always see their own. Editors also see unlocked documents marked 0. Locked is 1.",
  'if (actor <= 0) return 0;\nint count = 0;\nfor (int i = 0; i < owners.length; i++)\n    if (actor == owners[i] || (editor && locked[i] == 0)) count++;\nreturn count;',
  [a(1,true,[1,2],[1,0]),a(0,false,[],[]),a(1,false,[1],[1]),a(0,true,[0],[0]),a(1,true,[1,2,3],[0,1,0])],
  "Keep owner access independent of editor access.", "Check identity before the loop. A single combined condition prevents double counting.")
);
