// Logical row transformations for the guided queries. Each output lists the
// zero-based input rows that produced it, including both sides of a join.
export const lessons = [
  [
    'filter',
    'Filter & sort',
    'Which orders reach a minimum quantity?',
    'Minimum quantity',
    [2, 1, 3, 5],
    'Return id and qty for orders of at least 3 units. Sort by qty descending, then id ascending.',
  ],
  [
    'join',
    'Match two tables',
    'Which products appear on each order?',
    'Join type',
    ['INNER', 'LEFT'],
    'Include every product, even unsold ones. Return product id, name, order id and qty in product id then order id order.',
  ],
  [
    'nulls',
    'Missing matches',
    'Which products have never sold?',
    'Order ID test',
    ['IS NULL', 'IS NOT NULL'],
    'Return the id and name of sold products, once per order. Sort by product id then order id.',
  ],
  [
    'total',
    'Group & sum',
    'How many units sold per product?',
    'Minimum total',
    [0, 2, 6, 7],
    'Return product_id and total units for groups with at least 2 units, largest total first. Break ties by product_id ascending.',
  ],
  [
    'count',
    'Count with NULL',
    'Does an unsold product count as one sale?',
    'Aggregate',
    ['COUNT(*)', 'COUNT(o.id)'],
    'Count actual orders per product, including zero. Return product id and order count in product id order.',
  ],
  [
    'distinct',
    'Remove duplicates',
    'How many different products were ordered?',
    'Keep',
    ['ALL', 'DISTINCT'],
    'Return each ordered product_id once, smallest first.',
  ],
  [
    'value',
    'Calculate revenue',
    'Which order lines earn the most?',
    'Rows to keep',
    [2, 1, 3],
    'Show the single highest-value order. Return order id, name and qty times paise. Break ties by smallest order id.',
  ],
  [
    'case',
    'Label with CASE',
    'Which orders qualify as bulk?',
    'Bulk starts at',
    [3, 1, 2, 5],
    'Return order id and the text bulk for quantities of 2 or more, otherwise regular. Sort by order id.',
  ],
  [
    'window',
    'Running totals',
    'How many units have sold up to each order?',
    'Window',
    ['Per product', 'All orders'],
    'Return id, product_id, qty and the running total across all products in order id order.',
  ],
  [
    'exists',
    'Correlated subquery',
    'Which products have a matching order?',
    'Condition',
    ['EXISTS', 'NOT EXISTS'],
    'Return id and name of products with no orders in product id order. Use a subquery or an equivalent join.',
  ],
];

const products = [
  [1, 'Tea', 1250],
  [2, 'Coffee', 1500],
  [3, 'Bun', 875],
];
const orders = [
  [1, 1, 2],
  [2, 2, 1],
  [3, 1, 4],
];
const table = (name, columns, rows) => ({ name, columns, rows });
const P = table('products · p', ['id', 'name', 'paise'], products);
const O = table('orders · o', ['id', 'product_id', 'qty'], orders);
const byId = (a, b) => a[0] - b[0];
const sum = (rows) => rows.reduce((s, row) => s + row[2], 0);

export function trace(id, option) {
  const lesson = lessons.find((l) => l[0] === id);
  if (!lesson || !lesson[4].includes(option)) throw Error('Unknown guided query');
  const steps = [];
  const fromProduct = ['join', 'nulls', 'count', 'value', 'exists'].includes(id);
  let current = fromProduct ? P : O;
  const clauses = { select: '', from: fromProduct ? 'FROM products p' : 'FROM orders o' };
  function step(key, sql, note, columns, entries, inputs = [current]) {
    clauses[key] = sql;
    const output = table(
      'After ' + key,
      columns,
      entries.map((e) => e[0]),
    );
    steps.push({ key, note, inputs, output, links: entries.map((e) => e[1]) });
    current = output;
  }
  const map = (fn) => current.rows.map((r, i) => [fn(r, i), [i]]);
  function keep(key, sql, note, test) {
    step(
      key,
      sql,
      note,
      current.columns,
      map((r) => r).filter(([r]) => test(r)),
    );
  }
  function select(sql, names, fn, note) {
    step('select', 'SELECT ' + sql, note, names, map(fn));
  }
  function sort(sql, compare) {
    step(
      'order by',
      'ORDER BY ' + sql,
      'Follow an arrow to see where that row lands. Sorting changes position, not values.',
      current.columns,
      map((r) => r).sort(([a], [b]) => compare(a, b)),
    );
  }
  function groups() {
    return [...new Set(current.rows.map((r) => r[0]))].map((key) =>
      current.rows.flatMap((row, i) => (row[0] === key ? [i] : [])),
    );
  }

  if (['join', 'nulls', 'count', 'value'].includes(id)) {
    const type = id === 'join' ? option : id === 'value' ? 'INNER' : 'LEFT';
    const pairs = [];
    products.forEach(([pid, name, price], i) => {
      const matches = orders.flatMap(([oid, product, qty], j) =>
        pid === product
          ? [
              [
                [pid, name, price, oid, qty],
                [i, products.length + j],
              ],
            ]
          : [],
      );
      if (matches.length) pairs.push(...matches);
      else if (type === 'LEFT') pairs.push([[pid, name, price, null, null], [i]]);
    });
    step(
      'join',
      type + ' JOIN orders o ON o.product_id = p.id',
      'Tea matches two orders, so its row appears twice. ' +
        (type === 'LEFT'
          ? 'Bun stays with NULL order fields because the left table is preserved.'
          : 'Bun disappears because it has no matching order.'),
      ['p.id', 'name', 'paise', 'o.id', 'qty'],
      pairs,
      [P, O],
    );
  }

  switch (id) {
    case 'filter':
      keep(
        'where',
        'WHERE qty >= ' + option,
        'Check qty on each order separately. Rows below the threshold drop out.',
        (r) => r[2] >= option,
      );
      select(
        'id, qty',
        ['id', 'qty'],
        (r) => [r[0], r[2]],
        'Choose the two columns the report needs. The product ID is no longer shown.',
      );
      sort('qty DESC, id', (a, b) => b[1] - a[1] || byId(a, b));
      break;
    case 'join':
      select(
        'p.id, p.name, o.id, o.qty',
        ['p.id', 'name', 'o.id', 'qty'],
        ([p, n, , o, q]) => [p, n, o, q],
        'Keep both IDs. An order ID identifies a purchase and a product ID identifies the item.',
      );
      sort('p.id, o.id', (a, b) => byId(a, b) || a[2] - b[2]);
      break;
    case 'nulls':
      keep(
        'where',
        'WHERE o.id ' + option,
        'A missing match has no order ID. Use IS NULL to test absence. Equality with NULL would yield unknown.',
        (r) => (r[3] === null) === (option === 'IS NULL'),
      );
      select(
        'p.id, p.name',
        ['id', 'name'],
        (r) => r.slice(0, 2),
        'Removing columns does not remove repeated rows. Try the opposite condition.',
      );
      sort('p.id, o.id', byId);
      break;
    case 'total': {
      const ids = [...new Set(orders.map((r) => r[1]))];
      step(
        'group by',
        'GROUP BY product_id',
        'One result per product. The two Tea orders contribute 2 + 4 units. Unsold items have no group in orders.',
        ['product_id', 'units'],
        ids.map((pid) => {
          const indices = orders.flatMap((r, i) => (r[1] === pid ? [i] : []));
          return [[pid, sum(indices.map((i) => orders[i]))], indices];
        }),
      );
      keep(
        'having',
        'HAVING SUM(qty) >= ' + option,
        'Test the combined units after grouping. A WHERE test on individual orders would answer a different question.',
        (r) => r[1] >= option,
      );
      select(
        'product_id, SUM(qty) AS units',
        current.columns,
        (r) => r,
        'Use the group key and the sum already computed for that group. AS names the output column.',
      );
      sort('units DESC, product_id', (a, b) => b[1] - a[1] || byId(a, b));
      break;
    }
    case 'count':
      step(
        'group by',
        'GROUP BY p.id',
        'COUNT(*) includes the placeholder row. COUNT(o.id) skips NULL. Switch the aggregate and watch Bun.',
        ['id', 'sales'],
        groups().map((indices) => [
          [
            current.rows[indices[0]][0],
            indices.filter((i) => option === 'COUNT(*)' || current.rows[i][3] !== null).length,
          ],
          indices,
        ]),
      );
      select(
        'p.id, ' + option + ' AS sales',
        current.columns,
        (r) => r,
        'Each product now has a single count, including the product with no orders.',
      );
      sort('p.id', byId);
      break;
    case 'distinct':
      select(
        (option === 'ALL' ? 'ALL ' : '') + 'product_id',
        ['product_id'],
        (r) => [r[1]],
        'Two separate orders can now look identical. Projection alone keeps both.',
      );
      if (option === 'DISTINCT') {
        step(
          'distinct',
          '',
          'Collapse equal output rows. Including the order ID would make the rows different again.',
          current.columns,
          groups().map((indices) => [current.rows[indices[0]], indices]),
        );
        clauses.select = 'SELECT DISTINCT product_id';
        delete clauses.distinct;
      }
      sort('product_id', byId);
      break;
    case 'value':
      select(
        'o.id, p.name, o.qty * p.paise AS amount',
        ['id', 'name', 'amount'],
        (r) => [r[3], r[1], r[2] * r[4]],
        'Multiply units by the price in paise. Each result represents one order.',
      );
      sort('amount DESC, o.id', (a, b) => b[2] - a[2] || byId(a, b));
      step(
        'limit',
        'LIMIT ' + option,
        'Keep only the first rows after sorting. Without ORDER BY the top result is not guaranteed.',
        current.columns,
        map((r) => r).slice(0, option),
      );
      break;
    case 'case':
      select(
        'id, CASE WHEN qty >= ' + option + " THEN 'bulk' ELSE 'regular' END AS size",
        ['id', 'size'],
        (r) => [r[0], r[2] >= option ? 'bulk' : 'regular'],
        'CASE chooses a label for every row. Compare this with WHERE, which removes rows.',
      );
      sort('id', byId);
      break;
    case 'window': {
      const split = option === 'Per product';
      step(
        'select',
        'SELECT id, product_id, qty, SUM(qty) OVER (' +
          (split ? 'PARTITION BY product_id ' : '') +
          'ORDER BY id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running',
        'Each result keeps its own order. The arrows show which quantities feed its running sum. Partitioning restarts the total for each product.',
        ['id', 'product_id', 'qty', 'running'],
        orders.map((r) => {
          const used = orders.filter((o) => o[0] <= r[0] && (!split || o[1] === r[1]));
          return [[...r, sum(used)], used.map((o) => orders.indexOf(o))];
        }),
      );
      sort('id', byId);
      break;
    }
    case 'exists': {
      const rows = products.flatMap((r, i) => {
        const matches = orders.flatMap((o, j) => (o[1] === r[0] ? [products.length + j] : []));
        return Boolean(matches.length) === (option === 'EXISTS') ? [[r, [i, ...matches]]] : [];
      });
      step(
        'where',
        'WHERE ' + option + ' (SELECT 1 FROM orders o WHERE o.product_id = p.id)',
        'Ask one yes-or-no question per product. Multiple matches can support the same answer without creating duplicate products.',
        P.columns,
        rows,
        [P, O],
      );
      select(
        'p.id, p.name',
        ['id', 'name'],
        (r) => r.slice(0, 2),
        'Return the product identity. Try the opposite condition to see the complementary set.',
      );
      sort('p.id', byId);
      break;
    }
  }
  return { steps, clauses, sql: Object.values(clauses).join('\n') + ';' };
}
