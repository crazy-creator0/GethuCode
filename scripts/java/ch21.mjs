export default [
  {
    "id": "first-events",
    "title": "Replay the Outbox Once",
    "concepts": [
      "event deduplication"
    ],
    "diff": "medium",
    "m": "static long delivered(String[] ids, int[] changes)",
    "imp": [
      "java.util.*"
    ],
    "why": "A relay can publish a committed event twice after a crash.",
    "prompt": "For equal-length non-null arrays, return the sum of the first change per distinct event ID. IDs are non-null case-sensitive strings. Ignore later occurrences even if their value differs. Changes may be negative. Empty input gives zero.",
    "body": "Set<String> seen = new HashSet<>();\nlong total = 0;\nfor (int i = 0; i < ids.length; i++) {\n    if (seen.add(ids[i])) total += changes[i];\n}\nreturn total;",
    "tests": [
      [
        "delivered(new String[]{\"A\",\"B\",\"A\"}, new int[]{4,-2,4})",
        "nonadjacent redelivery"
      ],
      [
        "delivered(new String[]{}, new int[]{})",
        "no events"
      ],
      [
        "delivered(new String[]{\"X\"}, new int[]{-1})",
        "one reversal"
      ],
      [
        "delivered(new String[]{\"A\",\"A\"}, new int[]{0,8})",
        "zero is still an event"
      ],
      [
        "delivered(new String[]{\"A\",\"a\"}, new int[]{3,7})",
        "case matters"
      ],
      [
        "delivered(new String[]{\"1\",\"2\"}, new int[]{2147483647,2})",
        "large total"
      ]
    ],
    "hints": [
      "Use identity rather than the size or sign of the change.",
      "Set.add reports whether this is the first occurrence."
    ],
    "expl": "Keep one set across the entire delivery sequence. Comparing adjacent IDs misses separated repeats. Expected O(n) time for bounded-length IDs and O(n) space. A real consumer also needs durable transactional state.",
    "example": true
  }
];
