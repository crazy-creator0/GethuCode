export const CAPSTONE = {
  intro:'Below is a small slice of a real app pulled together for final review: an Express route, a raw SQL file, a production config, and a React component. Somewhere across these four files are 8 planted vulnerabilities. Click every line you believe is a problem, across any/all of the snippets, then submit once \u2014 there are no hints and no retries on the capstone.',
  snippets:[
    {
      id:'route', label:'server/routes/orders.js',
      lines:[
        "const express = require('express');",
        "const router = express.Router();",
        "const db = require('../db');",
        "",
        "router.get('/orders/:id', requireAuth, async (req, res) => {",
        "  const query = `SELECT * FROM orders WHERE id = ${req.params.id}`;",
        "  const order = await db.query(query);",
        "  res.json(order);",
        "});",
        "",
        "module.exports = router;"
      ]
    },
    {
      id:'sql', label:'db/reports.sql',
      lines:[
        "-- Admin reporting query; $REGION is substituted by the app before this runs",
        "SELECT SUM(total) AS revenue FROM orders WHERE region = '$REGION';",
        "",
        "-- Access control for the reporting schema",
        "GRANT ALL PRIVILEGES ON reports.* TO 'app_readonly'@'%';",
        "GRANT SELECT ON orders TO 'app_readonly'@'%';"
      ]
    },
    {
      id:'config', label:'config/production.js',
      lines:[
        "module.exports = {",
        "  stripeSecretKey: 'sk_live_51H8x...redacted...',",
        "  corsOrigin: 'https://app.example.com',",
        "  debug: true,",
        "  databaseUrl: process.env.DATABASE_URL",
        "};"
      ]
    },
    {
      id:'react', label:'src/components/OrderDetails.jsx',
      lines:[
        "function OrderDetails({ order, note }) {",
        "  const token = localStorage.getItem('authToken');",
        "  return (",
        "    <div>",
        "      <h2>Order #{order.id}</h2>",
        "      <div dangerouslySetInnerHTML={{ __html: note }} />",
        "      <a href={`/api/orders/${order.id}?token=${token}`}>Download receipt</a>",
        "    </div>",
        "  );",
        "}"
      ]
    }
  ],
  vulns:[
    { snippet:'route', line:5, title:'SQL injection via template string',
      explanation:'`req.params.id` is interpolated directly into the query string with no parameterization â€” an attacker can supply a malicious id segment to alter the query. Fix: use a parameterized query, e.g. `db.query("SELECT * FROM orders WHERE id = $1", [req.params.id])`.' },
    { snippet:'route', line:7, title:'IDOR â€” missing ownership check',
      explanation:'`requireAuth` only confirms the requester is logged in; nothing verifies the order actually belongs to `req.user`. Any authenticated user can view any order by ID. Fix: check `order.userId === req.user.id` (return 403/404 otherwise) before returning the data.' },
    { snippet:'sql', line:1, title:'Unparameterized region filter',
      explanation:'The comment confirms `$REGION` is substituted by application code before this SQL runs â€” that\'s string-built SQL, injectable exactly like the route\'s id parameter. It should be a bound parameter passed through the driver, not text substituted into the query before execution.' },
    { snippet:'sql', line:4, title:'Over-privileged grant',
      explanation:'A role named `app_readonly` is granted `ALL PRIVILEGES` (insert/update/delete/drop) on the reports schema â€” the name promises read-only access but the grant gives full write/administrative rights, violating least privilege. It should be scoped to `SELECT` only, matching the role\'s intent.' },
    { snippet:'config', line:1, title:'Hardcoded live secret',
      explanation:'A live Stripe secret key is committed directly in source. Anyone with repository access (or a future leak) gets permanent, unrevoked access to make authenticated charges. It belongs in an environment variable or secrets manager, never in a committed file.' },
    { snippet:'config', line:3, title:'Debug mode enabled in production',
      explanation:'`debug: true` in a production config commonly turns on verbose error pages, stack traces, and sometimes internal request/response logging â€” all of which can leak internals (file paths, query text, environment details) to end users or attackers. Production configs should default this to `false`.' },
    { snippet:'react', line:5, title:'XSS via dangerouslySetInnerHTML',
      explanation:'`note` is rendered as raw HTML with no sanitization. If `note` can contain user-supplied content (e.g. an order comment), an attacker can inject a `<script>` payload that executes in every viewer\'s browser. Fix: render as plain text (React escapes by default), or sanitize with a trusted library (e.g. DOMPurify) before using dangerouslySetInnerHTML.' },
    { snippet:'react', line:6, title:'Auth token leaked via URL',
      explanation:'Embedding the auth token in a URL query string means it ends up in browser history, server access logs, and the `Referer` header of any subsequent request â€” all places a token should never be exposed. Fix: send the token as an `Authorization: Bearer` header on the actual download request instead of a URL parameter.' }
  ]
};
