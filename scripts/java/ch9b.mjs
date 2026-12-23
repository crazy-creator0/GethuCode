export default [
  {
    "id": "offset",
    "title": "Spot the Bug: Two Clocks, One Shift",
    "concepts": [
      "clock offsets",
      "debugging"
    ],
    "diff": "medium",
    "m": "static long elapsed(int start, int startOffset, int end, int endOffset)",
    "imp": [
      "java.util.*"
    ],
    "why": "A repeated hour should not turn a real shift into zero minutes.",
    "prompt": "Repair the supplied method. Each local reading is a signed minute count from the same local calendar origin. Offsets are minutes east of UTC. Return elapsed minutes, or -1 if the end instant precedes the start. All four inputs are ints. No daily wrap.",
    "bug": "return Math.max(-1, end - start);",
    "body": "long minutes = ((long) end - endOffset) - ((long) start - startOffset);\nreturn minutes < 0 ? -1 : minutes;",
    "tests": [
      [
        "elapsed(60, 0, 180, 0)",
        "ordinary shift"
      ],
      [
        "elapsed(90, -240, 90, -300)",
        "repeated hour"
      ],
      [
        "elapsed(90, -300, 210, -240)",
        "gap"
      ],
      [
        "elapsed(0, 0, 330, 330)",
        "same instant"
      ],
      [
        "elapsed(10, 0, 9, 0)",
        "invalid order"
      ],
      [
        "elapsed(Integer.MIN_VALUE, 0, Integer.MAX_VALUE, 0)",
        "wide duration"
      ]
    ],
    "hints": [
      "Write both clock readings on one UTC timeline.",
      "Subtract the offset from each reading using long arithmetic."
    ],
    "expl": "Normalize first, then compare. Ignoring a change in offset loses an hour. O(1) time and space.",
    "example": true
  }
];
