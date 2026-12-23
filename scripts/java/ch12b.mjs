export default [
  {
    "id": "reply",
    "title": "Spot the Bug: Replay the Original Receipt",
    "concepts": [
      "idempotency",
      "debugging"
    ],
    "diff": "medium",
    "m": "static int reply(int stock, int original, int requested)",
    "imp": [
      "java.util.*"
    ],
    "why": "A timed-out buyer needs a consistent reply after the last unit is gone.",
    "prompt": "Repair the supplied method. Stock is nonnegative. Original is zero for a new key or the positive quantity previously committed for it. Return 400 for a nonpositive request. For an existing key return 200 for the same quantity or 409 otherwise. For a new key return 201 if stock covers it or 409 if not.",
    "bug": "if (requested <= 0) return 400;\nif (stock < requested) return 409;\nreturn original == 0 ? 201 : original == requested ? 200 : 409;",
    "body": "if (requested <= 0) return 400;\nif (original > 0) return original == requested ? 200 : 409;\nreturn requested <= stock ? 201 : 409;",
    "tests": [
      [
        "reply(4, 0, 2)",
        "new"
      ],
      [
        "reply(0, 0, 1)",
        "empty"
      ],
      [
        "reply(1, 0, 1)",
        "exact stock"
      ],
      [
        "reply(0, 1, 1)",
        "replay after sale"
      ],
      [
        "reply(9, 2, 1)",
        "changed payload"
      ],
      [
        "reply(0, 1, 0)",
        "invalid"
      ],
      [
        "reply(Integer.MAX_VALUE, 0, Integer.MAX_VALUE)",
        "large order"
      ]
    ],
    "hints": [
      "A replay looks up a completed decision.",
      "Check validity, then the saved request, then availability."
    ],
    "expl": "Check a prior receipt before considering current stock. This pure decision still needs an atomic persistence boundary in a service. O(1) time and space.",
    "example": true
  }
];
