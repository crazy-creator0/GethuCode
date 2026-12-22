import { ladder, exercise as task, args as a, words as w } from './practice.mjs';

export default ladder(
task("Status Mapper", "int status(boolean found, boolean valid)", "HTTP, validation",
  "Map invalid requests to 400 before checking existence. Valid requests return 200 if found or 404 otherwise.",
  'if (!valid) return 400;\nreturn found ? 200 : 404;',
  [a(true,true),a(false,false),a(false,true),a(true,false),a(false,true)],
  "Decide validation first.", "Invalid requests stop early. Only valid input reaches lookup."),
task("New Order", "int order(int qty, int stock)", "controllers, status codes",
  "A create request needs a positive quantity. Return 400 for invalid quantity, 409 for insufficient stock and 201 for success.",
  'if (qty <= 0) return 400;\nreturn qty > stock ? 409 : 201;',
  [a(2,5),a(0,0),a(1,0),a(4,4),a(-1,2)],
  "One final item can still sell.", "Exact stock is enough. Check invalid amounts before conflicts.", {fix: ['return qty > stock ? 409 : 201;', 'return qty >= stock ? 409 : 201;']}),
task("Page Request", "long offset(int page, int size)", "pagination, validation",
  "Return a zero-based row offset for one-based page and size in 1 through 100. Only size has an upper bound. Return -1 for invalid requests.",
  'if (page < 1 || size < 1 || size > 100) return -1;\nreturn (long) (page - 1) * size;',
  [a(3,10),a(0,5),a(1,1),a(2,100),a(2147483647,100),a(2,101),a(1,0)],
  "Count complete earlier pages.", "Subtract one before multiplying. Promote to long before the product."),
task("Deduplicated Checkout", "long charges(String[] ids, int[] prices)", "idempotency, validation",
  "Parallel arrays contain request keys and integer paise. Ignore blank keys and nonpositive prices. Sum only the first valid price per trimmed key as a long.",
  'Set<String> used = new HashSet<>();\nlong sum = 0;\nfor (int i = 0; i < ids.length; i++) {\n    String k = ids[i].trim();\n    if (!k.isEmpty() && prices[i] > 0 && used.add(k)) sum += prices[i];\n}\nreturn sum;',
  [a(w("x","y"),[20,40]),a(w(),[]),a(w("a"),[1]),a(w(" "),[10]),a(w("x"," x","x"),[-1,8,4]),a(w("x","x"),[0,5])],
  "Reject before reserving a key.", "Record a key only on success. A failed attempt leaves a later retry eligible.")
);
