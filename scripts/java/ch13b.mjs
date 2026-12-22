import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Frame Kind", "String kind(String body)", "WebSockets, protocol",
  "Trim a classroom frame. Return empty for blank text, pong for exactly ping and message otherwise.",
  'String s = body.trim();\nif (s.isEmpty()) return "empty";\nreturn s.equals("ping") ? "pong" : "message";',
  ["hello","","a"," ping ","PING"],
  "Trim before comparing.", "Treat the control word separately. Ordinary messages keep their own category."),
task("Room Members", "int connected(String[] events)", "sets, connections",
  "Process +name for join and -name for leave. Return distinct connected names after all events. Ignore repeated joins and missing departures.",
  'Set<String> active = new HashSet<>();\nfor (String e : events) {\n    if (e.startsWith("+")) active.add(e.substring(1));\n    else active.remove(e.substring(1));\n}\nreturn active.size();',
  [w("+a","+b","-a"),w(),w("+x"),w("-z"),w("+a","+a","-a")],
  "Each name has a single membership.", "Sets handle duplicates. Removing a missing entry leaves the set unchanged."),
task("Replay Frames", "String replay(int[] frames, int ack)", "ordering, reconnect",
  "Return a sorted set string of unique frame numbers strictly above the acknowledged number.",
  'Set<Integer> pending = new TreeSet<>();\nfor (int n : frames) if (n > ack) pending.add(n);\nreturn pending.toString();',
  [a([2,3],1),a([],0),a([2],0),a([1],1),a([5,3,5,2],2),a([50,33,17,4],1)],
  "Use an ordered collection.", "A tree set removes repeats and sorts. Already acknowledged frames must be excluded.", {fix: ['for (int n : frames) if (n > ack) pending.add(n);', 'for (int n : frames) if (n >= ack) pending.add(n);']}),
task("Contiguous Ack", "int ack(int current, int[] frames)", "sequence gaps, sets",
  "Return the largest consecutive acknowledgement reachable from current using unordered frames. Never jump a gap. Frame numbers are below one million.",
  'Set<Integer> seen = new HashSet<>();\nfor (int n : frames) seen.add(n);\nwhile (seen.contains(current + 1)) current++;\nreturn current;',
  [a(1,[2,3]),a(0,[]),a(7,[9]),a(4,[4]),a(1,[5,3,2,3])],
  "Ask only for the next number.", "Store arrived frames first. Stop at the first missing successor.")
);
