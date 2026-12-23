// Read the rule, change one assumption, then carry it to another domain.
export const guides = {
  filter: [
    'A row must pass WHERE before it reaches the output. The lower bound includes equality. DESC puts larger quantities first. A second sort key gives tied orders a predictable order.',
    'Choose 5. There are still three orders in the source. Why is the result empty? Change to 2 and identify the order that would disappear if >= became >.',
    'A rainfall report needs days with at least 2 mm, wettest first. Which column breaks a tie if the earlier date should win?',
    'Use the date ascending after rainfall descending. A day with exactly 2 mm belongs in the result.',
  ],
  join: [
    'Read p and o as short table names. Match the product key p.id to the reference o.product_id. The two id columns identify different things. Matching p.id to o.id can produce convincing but incorrect rows.',
    'Select product 1 and follow both arrows. Now click the order with id 3. Why does it lead to Tea instead of Bun? Change INNER to LEFT to rescue the unsold item.',
    'A school needs every student, including those with no submitted assignments. Which table belongs on the left?',
    'Start with students and LEFT JOIN assignments on student ID. A student with three submissions contributes three rows until you aggregate.',
  ],
  nulls: [
    'A left join fills absent right-hand fields with NULL. Test a non-nullable key such as the order primary key. A nullable comment could be missing even when an order exists.',
    'Switch the condition and compare counts. Why do three matching orders correspond to only two different products? Try DISTINCT in the editor.',
    'You need customers with no completed trips. Should the completed-status condition go in ON or after the join in WHERE?',
    'Put it in ON, then keep rows with a NULL trip ID. Filtering the missing rows by a required status in WHERE would discard them.',
  ],
  total: [
    'GROUP BY changes the meaning of one row from an order to a product group. SUM adds quantities inside each group. HAVING filters those groups. A WHERE filter would act on each original order.',
    'Choose 6. Tea passes because 2 + 4 reaches 6. No single order reaches 6. Try writing WHERE qty >= 6 before GROUP BY in the editor and compare.',
    'Find teams with at least 20 total points from home games. Which filter belongs before grouping?',
    'Filter to home games using WHERE. Group by team, then use HAVING SUM(points) >= 20.',
  ],
  count: [
    'COUNT(*) counts every joined row. COUNT(expression) ignores NULL values. A zero quantity is still a known value and counts once. Neither expression adds quantities.',
    'Compare Bun under the two options. Why can a product have one joined row but zero matching orders? Click that result at GROUP BY to see its input.',
    'A library lists members with their borrowings. Can COUNT(return_date) measure how many books each member borrowed?',
    'It misses books that have no return date yet. Count a non-null loan ID after joining members to loans.',
  ],
  distinct: [
    'SELECT chooses columns. DISTINCT compares complete selected rows. Two purchases can collapse into one product ID even though their order IDs differ.',
    'Choose ALL and follow product 1. Then choose DISTINCT. Which two rows combine? In the editor add id to the selected columns and predict what survives.',
    'How do you list unique cities when two states both contain a city with the same name?',
    'Choose the intended identity. DISTINCT city collapses names, while DISTINCT state, city preserves each state and city combination.',
  ],
  value: [
    'Each order has one product. Multiply its quantity by the unit price in paise, sort by the computed amount and only then take the first rows. The largest unit price alone does not tell you which order is worth most.',
    'Choose 1 and follow the final result back through ORDER BY. The top order has 4 units at 1250 paise. Convert the 5000 paise to rupees only for display.',
    'A dashboard needs the five most recent events. What happens when several events have the same timestamp?',
    'Specify a unique second key such as event ID to make the chosen five reproducible. To keep all ties you need a ranking rule instead.',
  ],
  case: [
    'CASE checks WHEN conditions in order and returns the first matching value. ELSE handles the remaining rows. Without ELSE unmatched cases yield NULL.',
    'Choose 2. What label does order 1 get exactly at the boundary? Change to 5. Compare the row count with the filter lesson at 5.',
    'A battery below 5 percent is critical. Below 20 percent it is low. Which condition should come first?',
    'Check below 5 first. Reversing the two branches would classify 3 percent as low and never reach critical.',
  ],
  window: [
    'OVER defines which rows feed the calculation without collapsing them. PARTITION BY separates product histories. ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW includes all earlier rows and this row within its partition.',
    'Select the last output on the SELECT step. With partitions the sum is 2 + 4. Across all orders it becomes 2 + 1 + 4. The outer ORDER BY controls display, while the one inside OVER controls the calculation.',
    'How would you track a running balance separately for each bank account with repeated timestamps?',
    'Partition by account, order by timestamp and a unique transaction ID, then sum signed changes up through the current row.',
  ],
  exists: [
    'The inner query refers to the current product via p.id. EXISTS asks whether at least one matching row exists. The arrows show all supporting matches. The database can stop looking after the first.',
    'Select Tea. Two orders support one product. Compare this with INNER JOIN. Switch to NOT EXISTS and explain why Bun needs no arrow from an order.',
    'How can you list authors who have at least one published article without repeating prolific authors?',
    'Start with authors. In EXISTS match articles by author ID and require published status. Each outer author is considered once.',
  ],
};
