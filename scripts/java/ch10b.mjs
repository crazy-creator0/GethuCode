export default [
  {
    "id": "balance",
    "title": "Spot the Bug: The Oversold Shelf",
    "concepts": [
      "transaction invariants",
      "debugging"
    ],
    "diff": "medium",
    "m": "static boolean conserved(int initial, int available, int[] committed)",
    "imp": [
      "java.util.*"
    ],
    "why": "Zero remaining stock can hide overselling.",
    "prompt": "Repair the supplied method. All counts must be nonnegative. Each committed quantity must be strictly positive. Return whether available plus all committed quantities equals initial. The array is non-null.",
    "bug": "return available >= 0 && available <= initial;",
    "body": "if (initial < 0 || available < 0) return false;\nlong accounted = available;\nfor (int n : committed) {\n    if (n <= 0) return false;\n    accounted += n;\n}\nreturn accounted == initial;",
    "tests": [
      [
        "conserved(5, 2, new int[]{1,2})",
        "balanced"
      ],
      [
        "conserved(0, 0, new int[]{})",
        "empty"
      ],
      [
        "conserved(1, 0, new int[]{1})",
        "last unit"
      ],
      [
        "conserved(1, 0, new int[]{1,1})",
        "two receipts"
      ],
      [
        "conserved(1, 1, new int[]{0})",
        "invalid receipt"
      ],
      [
        "conserved(-1, -1, new int[]{})",
        "negative opening"
      ],
      [
        "conserved(0, 2, new int[]{Integer.MAX_VALUE,Integer.MAX_VALUE})",
        "overflow trap"
      ]
    ],
    "hints": [
      "Check the promises as well as the shelf.",
      "Use a long accumulator and reject invalid quantities before adding."
    ],
    "expl": "Count each committed receipt once. A nonnegative stock check alone misses duplicate promises. O(n) time and O(1) auxiliary space.",
    "example": true
  }
];
