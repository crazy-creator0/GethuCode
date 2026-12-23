// Failure-driven tasks appended after the original chapter exercises to keep existing IDs stable.
export const labs = {
  "1": [
    {
      "id": "missing-scans",
      "title": "Spot the Bug: Unscanned Crates",
      "diff": "medium",
      "concepts": [
        "missing scans",
        "debugging"
      ],
      "why": "Unscanned crates should not crash the nightly total.",
      "prompt": "Repair the implementation. Sum every present reading in the non-null array, including signed corrections. Ignore null elements. Return zero when there are no readings.",
      "m": "static long scanned(Integer[] weights)",
      "imp": [
        "java.util.*"
      ],
      "bug": "int n = 0;\nfor (Integer w : weights) n += w;\nreturn n;",
      "body": "long n = 0;\nfor (Integer w : weights) if (w != null) n += w;\nreturn n;",
      "tests": [
        [
          "scanned(new Integer[]{2, null, 7})",
          "blank between readings"
        ],
        [
          "scanned(new Integer[]{})",
          "empty rack"
        ],
        [
          "scanned(new Integer[]{null})",
          "no reading"
        ],
        [
          "scanned(new Integer[]{0})",
          "scanned zero"
        ],
        [
          "scanned(new Integer[]{Integer.MAX_VALUE, 1})",
          "past int range"
        ],
        [
          "scanned(new Integer[]{7, -2})",
          "correction"
        ]
      ],
      "hints": [
        "Which operator unboxes the value?",
        "Guard before adding and choose a wide accumulator."
      ],
      "expl": "A long accumulator widens each non-null reading after the guard. Counting null as a scan would also corrupt a future mean. O(n) time and O(1) extra space."
    },
    {
      "id": "unicode-count",
      "title": "Spot the Bug: Short Label Printer",
      "diff": "medium",
      "concepts": [
        "unicode count",
        "debugging"
      ],
      "why": "A truck icon should use one code point from the label budget.",
      "prompt": "Repair the implementation. Count Unicode code points in the supplied non-null string, including whitespace. Combining marks count independently.",
      "m": "static int symbols(String label)",
      "imp": [
        "java.util.*"
      ],
      "bug": "return label.length();",
      "body": "return label.codePointCount(0, label.length());",
      "tests": [
        [
          "symbols(\"TN\")",
          "ordinary"
        ],
        [
          "symbols(\"\")",
          "empty"
        ],
        [
          "symbols(\"A\")",
          "single"
        ],
        [
          "symbols(\"🚚\")",
          "supplementary"
        ],
        [
          "symbols(\"a🚚b\")",
          "mixed"
        ],
        [
          "symbols(\"é\")",
          "combining mark"
        ]
      ],
      "hints": [
        "One char can hold only one UTF-16 code unit.",
        "Use a method that accepts the first and exclusive last UTF-16 index."
      ],
      "expl": "codePointCount traverses the range and counts surrogate pairs once. Dividing the length by two breaks mixed text. O(n) time, O(1) auxiliary space."
    }
  ],
  "3": [
    {
      "id": "depot-identity",
      "title": "Spot the Bug: Depot Identity",
      "diff": "medium",
      "concepts": [
        "depot identity",
        "debugging"
      ],
      "why": "Two scanners can send distinct objects for one depot code.",
      "prompt": "Repair the implementation. Count distinct non-null depot IDs, comparing exact text including case. The array is non-null. Blank text is a valid code.",
      "m": "static int unique(String[] ids)",
      "imp": [
        "java.util.*"
      ],
      "bug": "Set<String> seen = Collections.newSetFromMap(new IdentityHashMap<>());\nfor (String id : ids) if (id != null) seen.add(id);\nreturn seen.size();",
      "body": "Set<String> seen = new HashSet<>();\nfor (String id : ids) if (id != null) seen.add(id);\nreturn seen.size();",
      "tests": [
        [
          "unique(new String[]{\"A\",\"B\",\"A\"})",
          "ordinary repeats"
        ],
        [
          "unique(new String[]{})",
          "none"
        ],
        [
          "unique(new String[]{\"\"})",
          "blank code"
        ],
        [
          "unique(new String[]{null,null})",
          "absent codes"
        ],
        [
          "unique(new String[]{\"A\",\"a\"})",
          "case matters"
        ],
        [
          "unique(new String[]{new String(\"TN\"),new String(\"TN\")})",
          "separate equal objects"
        ]
      ],
      "hints": [
        "Check which equality relation the collection uses.",
        "A regular set delegates to hashCode and equals."
      ],
      "expl": "IdentityHashMap treats different objects as distinct even with identical characters. HashSet compares contents for Strings. Expected O(n) operations, O(k) space for k unique codes."
    }
  ],
  "4": [
    {
      "id": "sum-duplicates",
      "title": "Spot the Bug: Repeated Destinations",
      "diff": "medium",
      "concepts": [
        "sum duplicates",
        "debugging"
      ],
      "why": "Rejecting duplicates loses the busiest route.",
      "prompt": "Repair the implementation. Return the largest number of occurrences of any exact city name, or zero for an empty manifest. Entries are non-null.",
      "m": "static int busiest(String[] cities)",
      "imp": [
        "java.util.*"
      ],
      "bug": "Map<String,Integer> m = Arrays.stream(cities).collect(java.util.stream.Collectors.toMap(s -> s, s -> 1));\nreturn m.isEmpty() ? 0 : Collections.max(m.values());",
      "body": "Map<String,Integer> m = Arrays.stream(cities).collect(java.util.stream.Collectors.toMap(s -> s, s -> 1, Integer::sum));\nreturn m.isEmpty() ? 0 : Collections.max(m.values());",
      "tests": [
        [
          "busiest(new String[]{\"E\",\"W\",\"E\"})",
          "repeat"
        ],
        [
          "busiest(new String[]{})",
          "empty"
        ],
        [
          "busiest(new String[]{\"A\"})",
          "one"
        ],
        [
          "busiest(new String[]{\"N\",\"n\"})",
          "case matters"
        ],
        [
          "busiest(new String[]{\"A\",\"A\",\"A\"})",
          "all equal"
        ],
        [
          "busiest(new String[]{\"A\",\"B\",\"A\",\"B\"})",
          "tie"
        ]
      ],
      "hints": [
        "Try a destination twice.",
        "Supply a merge function as the third argument."
      ],
      "expl": "Integer::sum combines counts for repeated keys. Keeping only the last entry loses earlier scans. A merge loop is another option. Expected O(n) time and O(k) space."
    }
  ],
  "11": [
    {
      "id": "tail-report",
      "title": "Spot the Bug: The Vanishing Tail",
      "diff": "medium",
      "concepts": [
        "tail report",
        "debugging"
      ],
      "why": "A dashboard rounding the index down can hide a slow endpoint.",
      "prompt": "Repair the implementation. Use nearest rank. Return the value at one-based rank ceil(0.95 × n) after sorting nonnegative times. Return -1 on empty input. Do not mutate the original array. Input length is at most 100,000.",
      "m": "static int p95(int[] ms)",
      "imp": [
        "java.util.*"
      ],
      "bug": "if (ms.length == 0) return -1;\nint[] copy = ms.clone();\nArrays.sort(copy);\nreturn copy[Math.max(0, 95 * copy.length / 100 - 1)];",
      "body": "if (ms.length == 0) return -1;\nint[] copy = ms.clone();\nArrays.sort(copy);\nint rank = (95 * copy.length + 99) / 100;\nreturn copy[rank - 1];",
      "tests": [
        [
          "p95(new int[]{3,90,10,7})",
          "unsorted report"
        ],
        [
          "p95(new int[]{})",
          "no requests"
        ],
        [
          "p95(new int[]{4})",
          "one request"
        ],
        [
          "p95(new int[]{3,3,3})",
          "tie"
        ],
        [
          "p95(new int[]{0,Integer.MAX_VALUE})",
          "largest reading"
        ],
        [
          "p95(new int[]{1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,400})",
          "exact multiple"
        ],
        [
          "p95(new int[]{9,1,7,6,4,5,2,3,8,10,11,12,13,14,15,16,17,18,19,20,997})",
          "one past boundary"
        ]
      ],
      "hints": [
        "Calculate rank before converting to a zero-based index.",
        "For a nonnegative integer numerator, add 99 before integer division by 100 to round upward."
      ],
      "expl": "Sort a copy, round the rank up and subtract one to index it. At n = 20 rank 19 skips the maximum. At n = 21 rank 20 skips it too. Sorting costs O(n log n) time with O(n) extra storage."
    },
    {
      "id": "retry-ledger",
      "title": "Spot the Bug: A Receipt Printed Twice",
      "diff": "medium",
      "concepts": [
        "retry ledger",
        "debugging"
      ],
      "why": "Two delivery attempts may be separated by hours. Comparing only adjacent records misses duplicates.",
      "prompt": "Repair the implementation. Count how many valid events follow a previous occurrence of their exact ID. Skip null and blank IDs. Keep case and spaces for other IDs. Do not modify the non-null input.",
      "m": "static int replays(String[] events)",
      "imp": [
        "java.util.*"
      ],
      "bug": "int count = 0;\nString previous = null;\nfor (String id : events) {\n    if (id == null || id.isBlank()) continue;\n    if (id.equals(previous)) count++;\n    previous = id;\n}\nreturn count;",
      "body": "int count = 0;\nSet<String> seen = new HashSet<>();\nfor (String id : events) {\n    if (id != null && !id.isBlank() && !seen.add(id)) count++;\n}\nreturn count;",
      "tests": [
        [
          "replays(new String[]{\"p\",\"q\",\"p\"})",
          "reordered retry"
        ],
        [
          "replays(new String[]{})",
          "empty"
        ],
        [
          "replays(new String[]{\"X\"})",
          "single delivery"
        ],
        [
          "replays(new String[]{\"a\",\"A\",\" A\"})",
          "case and spaces"
        ],
        [
          "replays(new String[]{null,\"\",\" \",\" \"})",
          "invalid events"
        ],
        [
          "replays(new String[]{\"A\",\"A\",\"A\",\"B\",\"A\"})",
          "three replays"
        ]
      ],
      "hints": [
        "Reduce the failure to A, B, A.",
        "A set reports whether adding a key changed it."
      ],
      "expl": "A set remembers every valid ID and counts failed insertions. Expected O(n) operations and O(k) extra space. This audits one batch. Production processing needs a durable uniqueness constraint in the same transaction as the effect."
    }
  ],
};
