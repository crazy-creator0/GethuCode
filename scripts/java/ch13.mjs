import { ladder, exercise as task, args as a } from './practice.mjs';

export default ladder(
task("Parallel Clock", "int elapsed(int[] durations)", "concurrency, critical path",
  "Independent jobs start together with unlimited workers. Return elapsed time until the last finishes, or zero for no jobs. Durations are nonnegative.",
  'int end = 0;\nfor (int t : durations) end = Math.max(end, t);\nreturn end;',
  [[3,8,2],[],[4],[0],[3,3]],
  "Find the critical path.", "Independent waits overlap. The slowest job determines completion."),
task("Deadline Misses", "int late(int[] durations, int timeout)", "timeouts",
  "Count jobs finishing strictly after a shared timeout. Finishing exactly on time is allowed.",
  'int count = 0;\nfor (int t : durations) if (t > timeout) count++;\nreturn count;',
  [a([1,5],3),a([],1),a([2],1),a([0],0),a([3,3,4],3)],
  "Check equality explicitly.", "Only a larger time is late. Count jobs individually.", {fix: ['for (int t : durations) if (t > timeout) count++;', 'for (int t : durations) if (t >= timeout) count++;']}),
task("Completion Order", "String completed(int[] ms)", "scheduling, stable sorting",
  "Jobs start together. Return zero-based job indices in completion order using the list string format. Lower index wins ties.",
  'List<Integer> ids = new ArrayList<>();\nfor (int i = 0; i < ms.length; i++) ids.add(i);\nids.sort((i, j) -> Integer.compare(ms[i], ms[j]));\nreturn ids.toString();',
  [[3,1,2],[],[8],[0,0],[4,2,2,1]],
  "Sort positions by duration.", "Start with positions in order. Stable sorting preserves the lower index for ties."),
task("Worker Pool", "int finish(int[] jobs, int workers)", "priority queues, scheduling",
  "Dispatch nonnegative durations in arrival order to the earliest free worker. Workers start free at zero. Return final completion time. workers is positive and sums fit int.",
  'PriorityQueue<Integer> q = new PriorityQueue<>();\nfor (int i = 0; i < workers; i++) q.add(0);\nint end = 0;\nfor (int job : jobs) {\n    int t = q.remove() + job;\n    q.add(t);\n    end = Math.max(end, t);\n}\nreturn end;',
  [a([5,2,4],2),a([],2),a([3],4),a([1,2],1),a([10,1,1,1],2)],
  "Track when each worker frees up.", "The queue minimum gives the next available slot. The final scheduled job may finish before earlier jobs.")
);
