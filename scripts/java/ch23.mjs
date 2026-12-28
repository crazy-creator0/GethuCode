export default [
  {
    "id": "replay-status",
    "title": "The Lost Reservation Reply",
    "concepts": [
      "idempotency"
    ],
    "diff": "medium",
    "m": "static String outcome(int original, int requested, int stock)",
    "imp": [
      "java.util.*"
    ],
    "why": "The client needs to know whether retrying a booking changed its meaning.",
    "prompt": "Return \"invalid\" for requested quantity below 1. Otherwise original is either 0 for a new key or a positive saved quantity. An existing key returns \"replay\" for the same quantity and \"key-reused\" for any other. Only new keys check nonnegative stock, returning \"reserved\" if enough remains and \"sold-out\" otherwise. Inputs are ints.",
    "body": "if (requested <= 0) return \"invalid\";\nif (original != 0) return original == requested ? \"replay\" : \"key-reused\";\nreturn stock >= requested ? \"reserved\" : \"sold-out\";",
    "tests": [
      [
        "outcome(0, 2, 4)",
        "new reservation"
      ],
      [
        "outcome(0, 1, 0)",
        "empty shelf"
      ],
      [
        "outcome(0, 1, 1)",
        "last unit"
      ],
      [
        "outcome(1, 1, 0)",
        "successful retry at zero"
      ],
      [
        "outcome(1, 2, 0)",
        "changed payload"
      ],
      [
        "outcome(2, 0, 2)",
        "invalid comes first"
      ],
      [
        "outcome(0, 2147483647, 2147483647)",
        "largest order"
      ]
    ],
    "hints": [
      "Separate validation from the question of whether a sale is new.",
      "Resolve saved quantities before comparing stock."
    ],
    "expl": "A replay does not need a second supply of stock. This pure decision uses O(1) time and space. Persisting the decision safely requires a transaction.",
    "example": true
  }
];
