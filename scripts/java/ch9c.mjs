export default [
  {
    "id": "framing",
    "title": "Split Courier Frames",
    "concepts": [
      "stream framing"
    ],
    "diff": "medium",
    "m": "static int complete(int[] bytes)",
    "imp": [
      "java.util.*"
    ],
    "why": "A truncated message must wait until its final byte arrives.",
    "prompt": "Parse a non-null stream of int values in 0..255. A frame has a length 1..64 then exactly that many bytes. Count complete frames. Ignore an incomplete final payload. Return -1 if any length you reach is invalid. Payload bytes are never lengths.",
    "body": "int count = 0;\nfor (int i = 0; i < bytes.length;) {\n    int n = bytes[i++];\n    if (n < 1 || n > 64) return -1;\n    if (n > bytes.length - i) break;\n    i += n;\n    count++;\n}\nreturn count;",
    "tests": [
      [
        "complete(new int[]{2,65,66,1,0})",
        "two frames"
      ],
      [
        "complete(new int[]{})",
        "empty"
      ],
      [
        "complete(new int[]{1})",
        "only a length"
      ],
      [
        "complete(new int[]{0})",
        "zero length"
      ],
      [
        "complete(new int[]{65})",
        "oversized"
      ],
      [
        "complete(new int[]{1,255,2,65})",
        "partial second"
      ],
      [
        "complete(new int[]{64,0})",
        "incomplete maximum"
      ]
    ],
    "hints": [
      "Only read a length at the start of a frame.",
      "Advance past the length before comparing with the remaining payload."
    ],
    "expl": "Consume the header, check the remaining bytes, then jump over the payload. Counting every small byte as a header corrupts framing. O(n) worst-case time and O(1) space.",
    "example": true
  }
];
