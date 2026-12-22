import { ladder, exercise as task, args as a, raw } from './practice.mjs';

const specs = ladder(
task("Rush Surcharge", "int total(int fee, int... prices)", "varargs",
  "Charge one fee for a nonempty consignment plus all its prices. An empty consignment costs zero.",
  'int sum = prices.length == 0 ? 0 : fee;\nfor (int p : prices) sum += p;\nreturn sum;',
  [a(3,5,8),a(2),a(4,2),a(2,0),a(5,1,1,1)],
  "Separate fee from items.", "A varargs parameter behaves like an array. Charge the fee once."),
task("Fragile Limit", "boolean accepts(int weight, int limit)", "predicate, boundary",
  "The fragile desk accepts only positive weights at most limit. Return whether a parcel qualifies.",
  'return weight > 0 && weight <= limit;',
  [a(3,5),a(0,2),a(1,1),a(5,5),a(-1,5)],
  "Check both endpoints.", "Zero fails the lower bound. The upper limit itself is valid.", {fix: ['return weight > 0 && weight <= limit;', 'return weight > 0 && weight < limit;']}),
task("Adjust All", "int adjusted(int[] values, IntUnaryOperator rule)", "functional interfaces",
  "Each price must be adjusted before billing. Sum the results of applying rule once per value.",
  'int sum = 0;\nfor (int v : values) sum += rule.applyAsInt(v);\nreturn sum;',
  [a([1,3],raw('x -> x*2')),a([],raw('x -> x+3')),a([1],raw('x -> -x')),a([0],raw('x -> 2')),a([2,3],raw('x -> x*x'))],
  "Pass each value separately.", "Apply the rule inside the loop. A nonlinear rule on the total gives a different result."),
task("Zone Rule", "IntPredicate zone(int lo, int hi)", "closures",
  "Return a rule accepting zone numbers from lo inclusive to hi exclusive. Reversed ranges accept nothing.",
  'return n -> n >= lo && n < hi;',
  [a(2,6),a(0,0),a(3,4),a(1,3),a(5,1)],
  "Capture the limits.", "The returned lambda remembers both arguments. Test the exclusive end carefully."),
task("Discount Then Tax", "int quote(int price, IntUnaryOperator discount, IntUnaryOperator tax)", "composition",
  "Apply discount first, clamp its result at zero, then apply tax. Return the final amount.",
  'return tax.applyAsInt(Math.max(0, discount.applyAsInt(price)));',
  [a(8,raw('x -> x-2'),raw('x -> x*2')),a(0,raw('x -> x'),raw('x -> x')),a(1,raw('x -> x-2'),raw('x -> x+1')),a(2,raw('x -> x-2'),raw('x -> x+4')),a(9,raw('x -> x/2'),raw('x -> x+3'))],
  "Try a small price with a large discount.", "Clamp before tax. A flat tax can still apply to a zero price."),
task("Counter Factory", "IntSupplier counter(int start, int step)", "stateful closure",
  "Return an independent counter starting at start. Each getAsInt call returns the current number then moves by step. Tests compare successive calls.",
  'int[] n = {start};\nreturn () -> {\n    int current = n[0];\n    n[0] += step;\n    return current;\n};',
  [a(3,2),a(0,0),a(1,1),a(-1,1),a(4,-2)],
  "Store state outside the lambda.", "Capture one mutable box per factory call. Read the old value before updating it.")
);

specs[3].tests.forEach((test,i) => { test[0] += '.test(' + [3,0,3,3,2][i] + ')'; });
specs[5].tests = specs[5].tests.map(([call,d]) => ({
  setup: 'IntSupplier c=' + call + '; IntSupplier other=' + call + ';',
  call: 'Arrays.asList(c.getAsInt(),c.getAsInt(),other.getAsInt(),c.getAsInt())', d
}));
export default specs;
