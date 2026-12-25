# DevOps: From Localhost to the World

> **"It works on my machine" is the most dangerous phrase in software.** DevOps is the practice of automating the deployment, scaling, and monitoring of applications so they work everywhere, every time.

---

## Chapter 1 — Docker Fundamentals

Docker solves the "it works on my machine" problem by packaging your app and its exact environment (OS, Node version, dependencies) into a single, runnable unit called a **Container**.

### The Dockerfile

A `Dockerfile` is a recipe for building a Docker **Image** (the blueprint for a container).

```dockerfile
# 1. Start from a lightweight Linux environment with Node.js pre-installed
FROM node:24-alpine

# 2. Set the working directory inside the container
WORKDIR /app

# 3. Copy ONLY package files first (to leverage caching)
COPY package.json package-lock.json ./

# 4. Install dependencies
RUN npm install

# 5. Copy the rest of the application code
COPY . .

# 6. Expose the port the app runs on
EXPOSE 3000

# 7. Define the command to run the app
CMD ["npm", "start"]
```

**→ Challenge: Docker image layers**

### Try It — Build Steps Simulator

```js
// Simulate Docker build layers interactively
var layers = [
  "FROM node:24-alpine      # Base OS + Node (180 MB)",
  "WORKDIR /app              # Set working directory",
  "COPY package*.json ./     # Copy dependency manifests",
  "RUN npm install           # Install deps (50 MB)",
  "COPY . .                  # Copy source code",
  'CMD ["npm", "start"]      # Start command'
];

console.log("=== Docker Build Layers ===");
var total = "180 MB base";
layers.forEach(function(l) { console.log("📦", l); });

console.log("\nEach layer is cached — rebuild only changed layers!");
console.log("Changing package.json → re-runs from line 3");
console.log("Changing source code → re-runs from line 5 only");

// Multi-stage benefit
console.log("\n=== Multi-Stage ===");
console.log("Builder stage: has TypeScript + devDependencies (~2GB)");
console.log("Production: only compiled JS + production deps (~150MB)");
console.log("Saving: ~1.85 GB!");
```

### The .dockerignore File

If you copy `node_modules` from your Mac/Windows into a Linux container, the app will crash (compiled binaries are OS-specific). Always use a `.dockerignore` file.

```text
# .dockerignore
node_modules
npm-debug.log
.env
.git
```

### Multi-Stage Builds (Pro-Level)

For compiled languages (like TypeScript or React), you only need the compiled output in production, not the source code or heavy dev-dependencies.

```dockerfile
# Stage 1: Build (Heavy)
FROM node:24-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build # Outputs to /app/dist

# Stage 2: Production (Lightweight)
FROM node:24-alpine
WORKDIR /app
# Only copy the production dependencies
COPY package*.json ./
RUN npm ci --omit=dev
# Copy the compiled output from the builder stage
COPY --from=builder /app/dist ./dist

CMD ["node", "dist/server.js"]
```

**→ Challenge: .dockerignore and multi-stage builds**

### Read a Dockerfile Like Docker

Docker keeps the result of each step. It takes a step from the store only if **nothing before it changed**. So the order decides if a build takes five seconds or five minutes: first the package files and the install, then your code.

**→ Challenge: Why Is My Build So Slow?**

---

## Chapter 2 — Continuous Integration / Continuous Deployment (CI/CD)

A CI/CD pipeline is an automated robot that tests and deploys your code every time you push to GitHub.

### Try It — CI/CD Pipeline Simulator

```js
// Simulate a CI/CD pipeline running
var pipeline = [
  { stage: "🔍 Lint", run: function() { return true; } },
  { stage: "🧪 Unit Tests", run: function() { return Math.random() > 0.2; } }, // 80% pass rate
  { stage: "🔗 Integration Tests", run: function() { return Math.random() > 0.1; } },
  { stage: "🐳 Build Docker Image", run: function() { return true; } },
  { stage: "🚀 Deploy to Production", run: function() { return true; } }
];

console.log("=== CI/CD Pipeline Running ===");
var failed = false;
pipeline.forEach(function(step) {
  if (failed) { console.log("⏸️  ", step.stage, "— SKIPPED (previous stage failed)"); return; }
  var passed = step.run();
  if (passed) {
    console.log("✅ ", step.stage, "— PASSED");
  } else {
    console.log("❌ ", step.stage, "— FAILED — Pipeline stopped!");
    failed = true;
  }
});

if (!failed) console.log("\n🎉 All stages passed! Deployed successfully!");
else console.log("\n🔧 Fix the failed stage and re-push.");
```

### The Pipeline Logic

1. **Push:** Developer pushes code to `main` branch.
2. **Build:** Server checks out code, installs dependencies.
3. **Test:** Server runs Unit/Integration tests. (If tests fail, pipeline stops and emails the team).
4. **Deploy:** Server builds a Docker image and pushes it to production.

### Example: GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Build and Deploy

on:
  push:
    branches:
      - main

jobs:
  build-and-test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout code
        uses: actions/checkout@v3

      - name: Setup Node.js
        uses: actions/setup-node@v3
        with:
          node-version: 24

      - name: Install Dependencies
        run: npm ci

      - name: Run Tests
        run: npm test

  deploy:
    needs: build-and-test # Only runs if tests pass
    runs-on: ubuntu-latest
    steps:
      - name: Deploy to Server
        run: echo "Deploying via SSH..."
```

### Which Job Waits for Which?

Jobs without `needs:` run at the same time. If a job fails, everything that needs it is skipped. So when you see "deploy: skipped", don't look at the deploy. Go **up** the line to the first red job, and read its **first** error, not the last one.

**→ Challenge: Run a Pipeline**

**→ Challenge: CI/CD pipeline logic bug**

---

## Chapter 3 — Managing Secrets Across Environments

Your `.env` file should **NEVER** be committed to Git. So how does the production server get the database password?

### Environment Strategy

1. **Local (Development):** Uses a local `.env` file that is in `.gitignore`.
2. **CI/CD (Testing):** Uses "Repository Secrets" stored securely in GitHub/GitLab UI.
3. **Production (Deployment):** Uses a Key Management Service (AWS KMS, Vercel Env Vars) or Docker environment variables.

### Injecting Secrets in Docker

When running a container, you pass the secrets via the command line or an external file, **not** by baking them into the image.

```bash
# BAD: Baking secrets into the image (anyone who downloads the image sees the password)
# RUN echo "DB_PASS=supersecret" > .env 

# GOOD: Passing secrets at runtime
docker run -p 3000:3000 -e DB_PASS=supersecret my-node-app

# BEST: Passing a secure .env file at runtime
docker run -p 3000:3000 --env-file ./prod.env my-node-app
```

**→ Challenge: Leaked secret via build-time config**

**→ Challenge: Build-time vs runtime config mismatch**

### Check Everything at the Start

A setting that is missing should stop the start with a clear message. Otherwise the server runs, and the first customer finds the mistake at night. Everything in `process.env` is **text**: `"false"` is a text that isn't empty, so `Boolean("false")` is `true`.

**→ Challenge: Check the Settings Before You Start**

---

## Chapter 4 — Monitoring, Logging & Observability

Once your app is deployed, you need to know three things: Is it alive? Is it fast? Is it making errors?

### The Three Pillars of Observability

```text
LOGS       → "What happened?"    — unstructured event records
METRICS    → "How many?"         — counts, rates, durations (numbers)
TRACES     → "Why is it slow?"   — request lifecycle across services
```

### Structured Logging (Don't console.log in Production)

```js local
// ❌ BAD — console.log with no context
console.log("User logged in");

// ✅ GOOD — structured JSON log (parsable by log aggregators)
logger.info({
  event: "user.login",
  userId: "abc-123",
  ip: "203.0.113.42",
  duration: 142, // ms
  timestamp: new Date().toISOString()
});
```

Choose the fields that you write down. A log is copied and read by many people, so passwords, tokens and card numbers don't belong there.

**→ Challenge: Spot: The Talkative Log**

### Try It — Log Levels Simulator

```js
// See how different log levels help filter noise in production
var logs = [
  { level: "DEBUG", msg: "Cache miss for key:user_42", show: false },
  { level: "INFO",  msg: "Request processed in 142ms", show: true },
  { level: "WARN",  msg: "Rate limit approaching for IP 203.0.113.42", show: true },
  { level: "ERROR", msg: "Database connection timeout (retry 2/3)", show: true },
  { level: "FATAL", msg: "Out of memory — process exiting", show: true }
];

var currentLevel = "INFO";

console.log("=== Showing logs at level:", currentLevel, "===");
var levels = ["DEBUG", "INFO", "WARN", "ERROR", "FATAL"];
var minIdx = levels.indexOf(currentLevel);

logs.forEach(function(log) {
  var idx = levels.indexOf(log.level);
  if (idx >= minIdx) {
    var icon = log.level === "ERROR" || log.level === "FATAL" ? "🔴" :
               log.level === "WARN" ? "🟡" : "🟢";
    console.log(icon, log.level, "—", log.msg);
  }
});
```

### Health Check Endpoints

Every production app should expose a `/health` endpoint that monitoring tools (like UptimeRobot, Datadog, or AWS Health Checks) can ping.

```js local
// server.js — health check endpoint
app.get('/health', async (req, res) => {
  try {
    // Check if database is reachable
    await db.query('SELECT 1');
    // Check if external services are up
    const cacheOk = await redis.ping();
    res.json({
      status: 'healthy',
      uptime: process.uptime(),
      memory: process.memoryUsage().heapUsed,
      timestamp: new Date().toISOString()
    });
  } catch (err) {
    res.status(503).json({
      status: 'unhealthy',
      error: err.message
    });
  }
});
```

### Alive or Ready?

Two questions, two addresses. `/live`: does the program still answer? If not, **restart** it. `/ready`: can it work for visitors now? If not, send **no visitors** for a while. The check above asks the database, so it is a `/ready` check.

**→ Challenge: The Restart That Makes It Worse**

---

## Chapter 5 — Deploying to Production

Getting your app onto a real server is the final frontier. Here are the most common paths.

### Deployment Options

| Approach | Best For | Complexity |
|----------|----------|------------|
| **Vercel / Netlify** | Frontend-only (static sites) | 🟢 Very Low |
| **Railway / Render** | Fullstack apps (Node + DB) | 🟢 Low |
| **VPS (DigitalOcean Droplet)** | Full control, any stack | 🟡 Medium |
| **Kubernetes (EKS, GKE)** | Microservices, scaling | 🔴 High |

### The Deployment Pipeline

Every serious deployment follows these steps:

```yaml
# deploy.yml — conceptual pipeline
1. Build:   npm ci && npm run build        # Install + compile
2. Test:    npm test                       # Run test suite
3. Package: docker build -t myapp .        # Create container
4. Push:    docker push registry/myapp     # Upload to registry
5. Deploy:  kubectl apply -f k8s/          # Update running instances
6. Verify:  curl https://myapp.com/health  # Confirm it's alive
```

### Zero-Downtime Deployments

When you deploy a new version, old users shouldn't see errors. The standard pattern is a rolling update:

```text
Before deploy:
  [v1] [v1] [v1]  ← 3 instances running old code

During deploy (rolling):
  [v2] [v1] [v1]  ← Instance 1 updated, health check passes
  [v2] [v2] [v1]  ← Instance 2 updated
  [v2] [v2] [v2]  ← All updated, no downtime

If health check fails on v2:
  [v2] [v1] [v1]  ← Rollback: instance 1 goes back to v1
  [v1] [v1] [v1]  ← All back to known-good state
```

### Try It — Deploy Decision Simulator

```js
// Choose your deployment strategy
var app = { name: "My App", type: "frontend", database: false, traffic: "low" };

function suggestDeploy(app) {
  if (app.type === "frontend" && app.traffic === "low") {
    return "Vercel or Netlify — free, instant deploys from GitHub";
  }
  if (app.database === false && app.traffic === "high") {
    return "Static site on CDN (Cloudflare Pages + S3)";
  }
  if (app.database === true && app.traffic === "low") {
    return "Railway or Fly.io — managed Postgres + auto-deploy";
  }
  return "Docker on a VPS with Docker Compose — most flexible";
}

console.log("=== Deployment Advisor ===");
console.log("App:", app.name, "| Type:", app.type, "| DB:", app.database, "| Traffic:", app.traffic);
console.log("Recommendation:", suggestDeploy(app));
```

---

## DevOps Checklist

| Practice | Tool | Why It Matters |
|----------|------|----------------|
| Docker | Containerize your app | No "works on my machine" |
| .dockerignore | Exclude node_modules, .env | Smaller images, faster builds |
| Multi-stage builds | Separate build vs run stage | 10x smaller production images |
| CI/CD | GitHub Actions / GitLab CI | Automate tests + deploy on push |
| Environment separation | .env → repo secrets → KMS | Secrets never in source control |
| Health checks | GET /health endpoint | Monitoring knows app is alive |
| Structured logging | JSON logs | Searchable, parseable, alertable |
| Rolling deployments | Orchestrator update | Zero downtime on every deploy |

---

## Chapter 6 — CI/CD Pipeline Deep Dive

A real CI/CD pipeline has more than just "test then deploy." Modern pipelines include linting, type-checking, security scanning, artifact management, and staged rollouts.

### Complete GitHub Actions Workflow

```yaml
# .github/workflows/ci.yml
name: CI Pipeline

on:
  push:
    branches: [main, develop]
  pull_request:
    branches: [main]

env:
  NODE_VERSION: '20'
  REGISTRY: ghcr.io

jobs:
  quality:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: ${{ env.NODE_VERSION }}
          cache: 'npm'
      - run: npm ci
      - run: npm run lint
      - run: npm run typecheck
      - run: npm run test -- --coverage
      - name: Upload coverage
        uses: actions/upload-artifact@v4
        with:
          name: coverage-report
          path: coverage/

  security:
    needs: quality
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npm ci
      - name: Audit dependencies
        run: npm audit --production
      - name: SAST scan
        uses: github/codeql-action/analyze@v3

  build:
    needs: security
    runs-on: ubuntu-latest
    outputs:
      image-tag: ${{ steps.meta.outputs.tags }}
    steps:
      - uses: actions/checkout@v4
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3
      - name: Log in to registry
        uses: docker/login-action@v3
        with:
          registry: ${{ env.REGISTRY }}
          username: ${{ github.actor }}
          password: ${{ secrets.GITHUB_TOKEN }}
      - name: Extract metadata
        id: meta
        uses: docker/metadata-action@v5
        with:
          images: ${{ env.REGISTRY }}/${{ github.repository }}
      - name: Build and push
        uses: docker/build-push-action@v5
        with:
          push: true
          tags: ${{ steps.meta.outputs.tags }}
          labels: ${{ steps.meta.outputs.labels }}
          cache-from: type=gha
          cache-to: type=gha,mode=max
```

### Staged Rollout Strategy

```yaml
deploy-staging:
  needs: build
  runs-on: ubuntu-latest
  environment: staging
  steps:
    - run: echo "Deploying to staging..."
    - run: echo "Running smoke tests..."

deploy-production:
  needs: deploy-staging
  runs-on: ubuntu-latest
  environment: production
  steps:
    - run: echo "Deploying 10% traffic..."
    - run: echo "Monitoring for 5 min..."
    - run: echo "Rolling out to 100%..."
```

The decision "go on or go back" shouldn't be a feeling. Write it down as a rule before the release.

**→ Challenge: Go On, Wait or Go Back?**

### Try It — CI Pipeline Simulator

```js
// Simulate a multi-stage CI pipeline with parallel jobs
var stages = {
  lint: { duration: 30, deps: [] },
  typecheck: { duration: 45, deps: [] },
  unit: { duration: 60, deps: [] },
  integration: { duration: 120, deps: ['unit'] },
  security: { duration: 90, deps: ['lint', 'typecheck'] },
  build: { duration: 180, deps: ['integration', 'security'] },
  deploy: { duration: 60, deps: ['build'] },
};

function simulatePipeline() {
  var completed = {};
  var totalTime = 0;

  function runStage(name) {
    var stage = stages[name];
    var depOk = stage.deps.every(function(d) { return completed[d]; });
    if (!depOk) return false;
    if (completed[name]) return true;

    totalTime += stage.duration;
    completed[name] = true;
    console.log("✅ " + name + " (" + stage.duration + "s) — total: " + totalTime + "s");
    return true;
  }

  // Run until all stages complete (handles parallel deps)
  while (Object.keys(completed).length < Object.keys(stages).length) {
    Object.keys(stages).forEach(runStage);
  }
  console.log("\n🎉 Pipeline complete in " + totalTime + "s (" + (totalTime / 60).toFixed(1) + "m)");
}

simulatePipeline();
```

---

## Chapter 7 — Docker Compose: Multi-Service Orchestration

Docker Compose runs multiple containers together — your app, database, cache, queue — with a single command.

### docker-compose.yml

```yaml
# docker-compose.yml
version: '3.8'

services:
  app:
    build:
      context: .
      target: production
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgres://user:pass@db:5432/myapp
      - REDIS_URL=redis://cache:6379
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_started
    restart: unless-stopped

  db:
    image: postgres:16-alpine
    volumes:
      - pgdata:/var/lib/postgresql/data
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=myapp
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d myapp"]
      interval: 5s
      timeout: 5s
      retries: 5
    restart: unless-stopped

  cache:
    image: redis:7-alpine
    ports:
      - "6379:6379"
    volumes:
      - redis-data:/data
    restart: unless-stopped

volumes:
  pgdata:
  redis-data:
```

### Running the Stack

```bash
# Start all services
docker compose up -d

# View logs for all services
docker compose logs -f

# Rebuild and restart just the app
docker compose up -d --build app

# Run tests against the stack
docker compose run --rm app npm test

# Tear down everything (destroys volumes with -v)
docker compose down -v
```

### Docker Compose for CI Testing

```yaml
# docker-compose.test.yml — lightweight test environment
services:
  test:
    build:
      context: .
      target: test
    environment:
      - DATABASE_URL=postgres://user:pass@db:5432/testdb
      - REDIS_URL=redis://cache:6379
    depends_on:
      db:
        condition: service_healthy
      cache:
        condition: service_started
    command: npm test

  db:
    image: postgres:16-alpine
    environment:
      - POSTGRES_USER=user
      - POSTGRES_PASSWORD=pass
      - POSTGRES_DB=testdb
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U user -d testdb"]
      interval: 5s
      retries: 5
```

```bash
# Run in CI
docker compose -f docker-compose.test.yml up --abort-on-container-exit --exit-code-from test
```

---

## Chapter 8 — Cloud Deployment (AWS)

Deploying to the cloud means more than uploading files. You need networking, scaling, databases, and monitoring.

### Key AWS Services for Web Apps

| Service | Purpose | Alternative |
|---------|---------|-------------|
| **ECS / EKS** | Run containers | Fargate (serverless) |
| **RDS** | Managed database (PostgreSQL) | Aurora |
| **ElastiCache** | Managed Redis/Memcached | — |
| **CloudFront** | CDN + edge caching | Cloudflare |
| **S3** | File/asset storage | — |
| **Route 53** | DNS | — |
| **CloudWatch** | Monitoring + logging | Datadog |
| **IAM** | Access control | — |

### Deploying with ECS (Fargate)

```yaml
# ecs-task-definition.json
{
  "family": "myapp-task",
  "networkMode": "awsvpc",
  "executionRoleArn": "arn:aws:iam::123456:role/ecsExecutionRole",
  "taskRoleArn": "arn:aws:iam::123456:role/ecsTaskRole",
  "containerDefinitions": [
    {
      "name": "app",
      "image": "ghcr.io/myorg/myapp:latest",
      "memory": 512,
      "cpu": 256,
      "portMappings": [{ "containerPort": 3000, "protocol": "tcp" }],
      "environment": [
        { "name": "NODE_ENV", "value": "production" }
      ],
      "secrets": [
        { "name": "DATABASE_URL", "valueFrom": "arn:aws:ssm:us-east-1:123456:parameter/db-url" }
      ],
      "logConfiguration": {
        "logDriver": "awslogs",
        "options": {
          "awslogs-group": "/ecs/myapp",
          "awslogs-region": "us-east-1",
          "awslogs-stream-prefix": "app"
        }
      }
    }
  ]
}
```

### Infrastructure as Code with Terraform

```hcl
# main.tf
resource "aws_ecs_cluster" "main" {
  name = "myapp-cluster"
}

resource "aws_ecs_service" "app" {
  name            = "myapp-service"
  cluster         = aws_ecs_cluster.main.id
  task_definition = aws_ecs_task_definition.app.arn
  desired_count   = 2
  launch_type     = "FARGATE"

  network_configuration {
    subnets         = aws_subnet.private[*].id
    security_groups = [aws_security_group.app.id]
  }

  deployment_controller {
    type = "ECS"
  }
}
```

---

## Chapter 9 — Monitoring & Alerting in Production

Once deployed, you need to know the moment something goes wrong — before users report it.

### Setting Up Prometheus + Grafana

```yaml
# prometheus.yml
global:
  scrape_interval: 15s

scrape_configs:
  - job_name: 'node-app'
    static_configs:
      - targets: ['app:3000']
    metrics_path: '/metrics'
```

```js local
// instrument.js — expose metrics from your Express app
import prometheus from 'prom-client';

const httpRequestDuration = new prometheus.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2, 5],
});

app.use((req, res, next) => {
  const end = httpRequestDuration.startTimer();
  res.on('finish', () => {
    end({ method: req.method, route: req.route?.path || 'unknown', status: res.statusCode });
  });
  next();
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', prometheus.register.contentType);
  res.end(await prometheus.register.metrics());
});
```

### Alert Rules

```yaml
# alert.rules.yml
groups:
  - name: webapp
    rules:
      - alert: HighErrorRate
        expr: rate(http_requests_total{status=~"5.."}[5m]) > 0.05
        for: 2m
        labels:
          severity: critical
        annotations:
          summary: "Error rate above 5% for 2 minutes"

      - alert: HighLatency
        expr: histogram_quantile(0.95, rate(http_request_duration_seconds_bucket[5m])) > 2
        for: 5m
        labels:
          severity: warning
        annotations:
          summary: "p95 latency above 2 seconds"

      - alert: ServiceDown
        expr: up{job="node-app"} == 0
        for: 30s
        labels:
          severity: critical
        annotations:
          summary: "Service {{ $labels.instance }} is down"
```

### Try It — Alert Simulator

```js
// Simulate monitoring dashboard with live alerts
function createMonitor() {
  var alerts = [];
  var services = { api: true, db: true, cache: true };

  return {
    check: function() {
      var status = {};
      Object.keys(services).forEach(function(svc) {
        var up = Math.random() > 0.15;
        status[svc] = up;
        if (!up && alerts.indexOf(svc) === -1) {
          alerts.push(svc);
          console.log("🔴 ALERT: " + svc + " is DOWN!");
        }
        if (up) {
          var idx = alerts.indexOf(svc);
          if (idx !== -1) {
            alerts.splice(idx, 1);
            console.log("🟢 RESOLVED: " + svc + " is back UP");
          }
        }
      });
      console.log("Status:", status);
    }
  };
}

var monitor = createMonitor();
console.log("=== Monitoring Dashboard ===");
for (var i = 0; i < 5; i++) {
  console.log("\n--- Check " + (i + 1) + " ---");
  monitor.check();
}
```