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
};
