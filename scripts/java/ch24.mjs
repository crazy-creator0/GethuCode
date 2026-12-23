export default [
  {
    "id": "peak-labels",
    "title": "Bound the Scanner History",
    "concepts": [
      "retained state"
    ],
    "diff": "medium",
    "m": "static int peak(int[][] batches)",
    "imp": [
      "java.util.*"
    ],
    "why": "Estimate how many distinct labels must be retained at the busiest point.",
    "prompt": "Each non-null row is a complete batch of signed integer labels. Count distinct labels within each row and return the largest such count. There are no nulls. Empty input and empty rows contribute zero. A repeated label in another batch counts there too.",
    "body": "int best = 0;\nfor (int[] batch : batches) {\n    Set<Integer> seen = new HashSet<>();\n    for (int id : batch) seen.add(id);\n    best = Math.max(best, seen.size());\n}\nreturn best;",
    "tests": [
      [
        "peak(new int[][]{{1,1,2},{3,4,5}})",
        "second batch busiest"
      ],
      [
        "peak(new int[][]{})",
        "no batches"
      ],
      [
        "peak(new int[][]{{7}})",
        "one scan"
      ],
      [
        "peak(new int[][]{{},{}})",
        "empty rows"
      ],
      [
        "peak(new int[][]{{7,8,7},{8,9,9}})",
        "overlap across batches"
      ],
      [
        "peak(new int[][]{{-1,0,1},{2}})",
        "peak before last"
      ]
    ],
    "hints": [
      "Distinguish the peak from the total.",
      "Create the set inside the outer loop. Keep the maximum outside."
    ],
    "expl": "Only the maximum needs to outlive a batch. A global set counts the union and overstates demand. Expected O(rows + scans) time and O(peak + 1) live auxiliary space.",
    "example": true
  }
];
