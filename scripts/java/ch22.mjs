export default [
  {
    "id": "valid-load",
    "title": "Spot the Bug: Reconcile a Shift",
    "concepts": [
      "manifest validation",
      "debugging"
    ],
    "diff": "medium",
    "m": "static long acceptedGrams(String[] ids, int[] grams)",
    "imp": [
      "java.util.*"
    ],
    "why": "A broken first scan must leave the ID available for correction.",
    "prompt": "Repair the supplied method. The equal-length non-null arrays contain already validated text IDs of 1 to 12 ASCII digits and raw weights. Accept the first weight from 1 through 50000 inclusive per exact ID. Return total accepted grams as long. Empty input gives zero.",
    "bug": "Set<String> seen = new HashSet<>();\nlong total = 0;\nfor (int i = 0; i < grams.length; i++) {\n    if (seen.add(ids[i]) && grams[i] > 0 && grams[i] <= 50000) total += grams[i];\n}\nreturn total;",
    "body": "Set<String> seen = new HashSet<>();\nlong total = 0;\nfor (int i = 0; i < grams.length; i++) {\n    int g = grams[i];\n    if (g > 0 && g <= 50000 && seen.add(ids[i])) total += g;\n}\nreturn total;",
    "tests": [
      [
        "acceptedGrams(new String[]{\"007\",\"7\",\"007\"}, new int[]{120,80,30})",
        "leading zeros"
      ],
      [
        "acceptedGrams(new String[]{}, new int[]{})",
        "empty shift"
      ],
      [
        "acceptedGrams(new String[]{\"0\"}, new int[]{1})",
        "minimum accepted"
      ],
      [
        "acceptedGrams(new String[]{\"5\",\"5\"}, new int[]{0,40})",
        "corrected scan"
      ],
      [
        "acceptedGrams(new String[]{\"1\",\"2\"}, new int[]{50000,50001})",
        "upper edge"
      ],
      [
        "acceptedGrams(new String[]{\"6\",\"6\",\"6\"}, new int[]{-1,70,80})",
        "only first valid"
      ]
    ],
    "hints": [
      "Trace a rejected scan followed by a good one.",
      "Place the range checks to the left of the set insertion."
    ],
    "expl": "Short-circuiting stops rejected rows changing the set. A numeric ID would lose leading zeros. Expected O(n) time and O(n) space.",
    "example": true
  }
];
