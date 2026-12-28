export default [
  {
    "id": "bisect",
    "title": "Find the First Broken Build",
    "concepts": [
      "binary search"
    ],
    "diff": "medium",
    "m": "static int firstBroken(int[] builds)",
    "imp": [
      "java.util.*"
    ],
    "why": "A reproducible regression test can narrow a long release history.",
    "prompt": "The non-null results contain passing builds (0) followed by failing builds (1), possibly all one kind. Return the zero-based index of the first failure, or -1. Use O(log n) probes and do not modify input.",
    "body": "int left = 0, right = builds.length;\nwhile (left < right) {\n    int mid = left + (right - left) / 2;\n    if (builds[mid] == 1) right = mid;\n    else left = mid + 1;\n}\nreturn left == builds.length ? -1 : left;",
    "tests": [
      [
        "firstBroken(new int[]{0,0,1,1})",
        "middle"
      ],
      [
        "firstBroken(new int[]{})",
        "empty"
      ],
      [
        "firstBroken(new int[]{1})",
        "first"
      ],
      [
        "firstBroken(new int[]{0})",
        "never"
      ],
      [
        "firstBroken(new int[]{0,0,0,1})",
        "last"
      ],
      [
        "firstBroken(new int[]{1,1,1})",
        "all broken"
      ],
      [
        "firstBroken(new int[4096])",
        "long green history"
      ]
    ],
    "hints": [
      "A failure could be the first one.",
      "Keep a half-open interval. Move the right endpoint to a failing midpoint."
    ],
    "expl": "Discard half of the remaining candidates at each step. An intermittent test violates the ordering assumption. O(log n) time and O(1) additional space.",
    "example": true
  }
];
