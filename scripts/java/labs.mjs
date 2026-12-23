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
};
