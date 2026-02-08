# DigitalOcean App Platform Setup & Configuration Guide

Detailed guide for setting up and managing OpenClaw applications on DigitalOcean App Platform.

## Table of Contents

1. [App Platform Overview](#app-platform-overview)
2. [Creating Applications from YAML](#creating-applications-from-yaml)
3. [Environment Variables Management](#environment-variables-management)
4. [Scaling & Resizing](#scaling--resizing)
5. [Monitoring & Logs](#monitoring--logs)
6. [Custom Domains](#custom-domains)
7. [Deployments & Rollbacks](#deployments--rollbacks)
8. [Cost Optimization](#cost-optimization)
9. [App Platform vs Alternatives](#app-platform-vs-alternatives)

---

## App Platform Overview

DigitalOcean App Platform is a Platform-as-a-Service (PaaS) that automates deployment and scaling.

### Why App Platform?

| Feature | App Platform | Kubernetes | VPS |
|---------|--------------|-----------|-----|
| **Ease of Use** | Very Easy | Complex | Easy |
| **Auto-scaling** | Yes | Yes | Manual |
| **CI/CD Integration** | Built-in | Built-in | Manual |
| **Cost** | $5-50/month | $10+/month | $5+/month |
| **Time to Deploy** | 2-3 min | 10+ min | 30+ min |
| **Best For** | MVP, SaaS | Enterprise | Legacy |

### Pricing Structure

**Basic-xs Instance ($5/month)**
- CPU: 0.5 vCPU
- Memory: 512 MB RAM
- Suitable for: API servers, bots, low-traffic services
- Estimated instances needed: 1 per customer

**Professional-xs Instance ($12/month)**
- CPU: 1 vCPU
- Memory: 1 GB RAM
- Suitable for: Production backends
- Recommended for: API server handling multiple customers

**Cost Calculator**
```
API server: 1 × basic-xs = $5/month
Web server: 1 × basic-xs = $5/month
Per customer instance: 1 × basic-xs = $5/month

Total for 10 customers: (2 × $5) + (10 × $5) = $60/month
Total for 100 customers: (2 × $5) + (100 × $5) = $510/month
```

---

## Creating Applications from YAML

### What is an App Spec (YAML)?

An app spec is a YAML file that defines your application's infrastructure:
- Services (code that runs)
- Static sites (websites)
- Databases (persistent storage)
- Environment variables
- Domain mappings
- Health checks

### YAML File Structure

```yaml
# App identifier (must be unique in your account)
name: openclaw-provisioning-api
slug: openclaw-provisioning-api

# Services: backend code/processes
services:
  - name: api
    source_dir: ./provisioning-api          # Where code lives
    build_command: npm install              # How to build
    run_command: npm start                  # How to start
    http_port: 3000                         # Which port to expose
    instance_count: 1                       # Number of replicas
    instance_size_slug: basic-xs            # Machine size

# Static sites: frontend websites
static_sites:
  - name: web
    source_dir: ./openclaw-web
    build_command: npm run build
    output_dir: .next

# Environment variables
envs:
  - key: NODE_ENV
    value: production
  - key: SECRET_API_KEY
    type: SECRET                            # Won't be shown in logs

# Routes: domain mappings
routes:
  - path: /
    component:
      name: api

# Databases: persistent storage
databases:
  - name: postgres
    version: "13"
```

### Creating Application via doctl

#### Option 1: From YAML File

```bash
# Deploy from YAML file
doctl apps create --spec app-platform-api.yaml

# This command will:
# 1. Read YAML file
# 2. Create app in DigitalOcean
# 3. Start first deployment
# 4. Return app ID and URL
```

Expected output:
```
ID                                    Name                        Status      Created At
abc1234e-abc1-2abc-3ab4-c1234a1a2a3a  openclaw-provisioning-api   PENDING     2026-02-08T12:34:56Z

App Created
Spec: ... [shows your YAML]
```

#### Option 2: Interactive via Dashboard

1. Go to [DigitalOcean Dashboard](https://cloud.digitalocean.com/apps)
2. Click "Create App"
3. Choose "GitHub" (for auto-deploy on push)
4. Select repository and branch
5. Choose source (service or static site)
6. Configure build/run commands
7. Add environment variables
8. Review and deploy

#### Option 3: From Dashboard Template

1. Dashboard > Apps > Create App
2. Click "Use YAML Editor"
3. Paste your YAML
4. Click "Parse and Validate"
5. Review changes
6. Click "Create App"

### Understanding YAML Parameters

#### Service Configuration

```yaml
services:
  - name: api                                # Component name

    # Source configuration
    github:
      repo: your-username/repo-name          # GitHub repository
      branch: main                           # Branch to deploy
      deploy_on_push: true                   # Auto-deploy on new push

    # Build configuration
    source_dir: ./provisioning-api           # Directory to build
    build_command: npm install               # Build command
    run_command: npm start                   # Start command

    # Server configuration
    http_port: 3000                          # Port application listens on

    # Scaling
    instance_count: 1                        # Number of replicas
    instance_size_slug: basic-xs             # Machine type

    # Health checks
    health_check:
      http_path: /health                     # Health check endpoint
      initial_delay_seconds: 30              # Wait before first check
      period_seconds: 60                     # Check every 60 seconds
      timeout_seconds: 10                    # Timeout for response
      success_threshold: 1                   # Passes after 1 success
      failure_threshold: 3                   # Restarts after 3 failures

    # Environment variables
    envs:
      - key: NODE_ENV
        scope: RUN_TIME                      # Available at runtime
        value: production
      - key: SECRET_TOKEN
        type: SECRET                         # Secrets hidden in logs

    # Logging
    log_destinations:
      - name: platform_logs
        type: papertrail                     # Forward to Papertrail
```

#### Static Site Configuration

```yaml
static_sites:
  - name: web                                # Component name
    source_dir: ./openclaw-web               # Where code lives
    build_command: npm run build             # Build command
    output_dir: .next                        # Output directory
    routes:
      - path: /                              # Route path
        component:
          name: web
    envs:
      - key: NEXT_PUBLIC_API_URL
        scope: BUILD_TIME                    # Used during build, not runtime
        value: https://api.yourdomain.com
```

---

## Environment Variables Management

### Variable Scopes

**BUILD_TIME Variables**
- Used during build phase
- Not available at runtime
- Baked into final build
- Example: NEXT_PUBLIC_API_URL (Next.js only recognizes NEXT_PUBLIC_*)

**RUN_TIME Variables**
- Available when app runs
- Can be updated without rebuild
- Example: DIGITALOCEAN_API_TOKEN, DATABASE_URL

### Variable Types

**PUBLIC Variables**
```yaml
- key: NODE_ENV
  value: production          # Visible in logs, not sensitive
```

**SECRET Variables**
```yaml
- key: DIGITALOCEAN_API_TOKEN
  type: SECRET              # Masked in logs and UI
  # Don't put value in YAML - set via CLI or dashboard
```

### Setting Environment Variables

#### Via YAML

```yaml
envs:
  - key: NODE_ENV
    scope: RUN_TIME
    value: production
  - key: SUPABASE_URL
    scope: RUN_TIME
    value: https://project.supabase.co
  - key: NEXT_PUBLIC_API_URL
    scope: BUILD_TIME
    value: https://api.yourdomain.com
```

#### Via CLI (for secrets)

```bash
# Set a single variable
doctl apps update <APP_ID> \
  --spec app-platform-api.yaml \
  --envs DIGITALOCEAN_API_TOKEN=dop_v1_xxxx

# Set multiple variables at once
doctl apps update <APP_ID> \
  --spec app-platform-api.yaml \
  --envs DIGITALOCEAN_API_TOKEN=dop_v1_xxxx \
              SUPABASE_KEY=eyJxxx
```

#### Via Dashboard

1. Go to Apps > select your app
2. Click "Settings" tab
3. Click "Edit Component" for the service
4. Scroll to "Environment"
5. Click "Add Variable"
6. Fill in Key and Value
7. Check "Secret" if sensitive
8. Click "Save"

### Environment Variable Best Practices

```bash
# DO: Use environment-specific files
.env.development    # For development
.env.production     # For production (in git)
.env.local          # For secrets (NOT in git)

# DON'T: Hardcode values
❌ const API_KEY = "sk_live_xxxx"
✓ const API_KEY = process.env.STRIPE_API_KEY

# DO: Document all variables
# .env.example
DIGITALOCEAN_API_TOKEN=dop_v1_xxxx      # DigitalOcean API token
SUPABASE_URL=https://xxx.supabase.co    # Supabase project URL
SUPABASE_KEY=eyJxxx                     # Supabase API key

# DON'T: Put secrets in YAML
# ❌ Don't do this:
# - key: STRIPE_KEY
#   value: sk_live_xxxxx

# DO: Use CLI or dashboard for secrets
doctl apps update <APP_ID> --envs STRIPE_KEY=sk_live_xxxxx
```

---

## Scaling & Resizing

### Understanding Scaling

**Vertical Scaling** (bigger machine)
- Increase instance_size_slug from basic-xs to professional-xs
- More CPU and RAM per instance
- No automatic, requires redeployment
- Example: from 512MB to 1GB RAM

**Horizontal Scaling** (more instances)
- Increase instance_count from 1 to 3
- Load balancer distributes traffic
- Automatic redeployment
- Built-in with App Platform

### When to Scale

| Metric | Action |
|--------|--------|
| CPU > 80% consistently | Increase instance_count or size |
| Memory > 80% consistently | Increase instance_size_slug |
| Response time > 200ms | Check database, then increase instances |
| 5xx errors > 1% | Check logs, may need more resources |

### Scaling Commands

#### Add More Instances

```bash
# Update YAML with new instance count
# Edit app-platform-api.yaml:
# services:
#   - name: api
#     instance_count: 3    # Changed from 1 to 3

# Apply changes
doctl apps update <APP_ID> --spec app-platform-api.yaml

# Watch deployment
doctl apps get <APP_ID>  # Shows status DEPLOYING
doctl apps logs <APP_ID> --follow
```

#### Increase Instance Size

```bash
# Edit YAML:
# instance_size_slug: professional-xs    # Changed from basic-xs

# Apply
doctl apps update <APP_ID> --spec app-platform-api.yaml

# Cost impact:
# basic-xs: $5/month per instance
# professional-xs: $12/month per instance
```

### Monitoring for Scaling Needs

```bash
# Check current resource usage
doctl apps get <APP_ID>

# In dashboard:
# 1. App > Insights tab
# 2. View CPU and Memory graphs
# 3. Look for consistent > 80% usage
```

---

## Monitoring & Logs

### Accessing Logs

#### Via CLI

```bash
# Stream live logs
doctl apps logs <APP_ID> --follow

# Stream logs for specific component
doctl apps logs <APP_ID> --component api --follow

# Get last 100 lines
doctl apps logs <APP_ID> --format messages | tail -n 100

# Logs with timestamps
doctl apps logs <APP_ID> --follow --format "timestamp" --format "messages"
```

#### Via Dashboard

1. Go to Apps > select your app
2. Click "Console" tab
3. View real-time logs
4. Filter by component or level
5. Search for errors/keywords

### Log Levels

```javascript
// In your application
console.error("Critical error")    // ERROR level
console.warn("Warning message")    // WARNING level
console.log("Info message")        // INFO level
console.log("Debug details")       // DEBUG level
```

### Forwarding Logs to External Service

#### Option 1: Papertrail (Free tier available)

```yaml
# In YAML spec
services:
  - name: api
    log_destinations:
      - name: papertrail-logs
        type: papertrail
        papertrail_destination: logs.papertrailapp.com:12345
```

#### Option 2: Datadog

```yaml
log_destinations:
  - name: datadog-logs
    type: datadog
    datadog_api_key: ${DATADOG_API_KEY}
    datadog_region: us
```

### Key Metrics to Monitor

**Application Metrics**
```bash
# Check from logs
doctl apps logs <APP_ID> | grep -i error  # Error count
doctl apps logs <APP_ID> | grep "200"     # Success requests
```

**System Metrics** (Dashboard > Insights)
- CPU Usage: Should stay under 70%
- Memory Usage: Should stay under 70%
- Network In/Out: Monitor for unusual spikes

**Uptime Monitoring**
- Health checks: Monitored automatically
- Endpoint uptime: Use external monitor (Pingdom, Uptime Robot)

### Creating Alerts

#### Auto-restart on Failures

Already configured in YAML:
```yaml
health_check:
  failure_threshold: 3    # Restart after 3 failed checks
  period_seconds: 60      # Check every 60 seconds
```

#### Slack Notifications (Future Enhancement)

```bash
# In dashboard:
# 1. Settings > Notifications
# 2. Add Slack webhook
# 3. Configure alert thresholds
```

---

## Custom Domains

### Connecting Custom Domains

#### Step 1: Add Domain to App

```bash
# Via CLI
doctl apps create-domain-mapping <APP_ID> \
  --domain yourdomain.com

doctl apps create-domain-mapping <APP_ID> \
  --domain www.yourdomain.com

doctl apps create-domain-mapping <APP_ID> \
  --domain api.yourdomain.com
```

#### Step 2: Point DNS to DigitalOcean

**Option A: Use DigitalOcean Nameservers** (Easiest)

1. Register domain with any registrar
2. Go to domain registrar settings
3. Point to DigitalOcean nameservers:
   - ns1.digitalocean.com
   - ns2.digitalocean.com
   - ns3.digitalocean.com

**Option B: Create CNAME Records** (Advanced)

If keeping your registrar's DNS:

| Hostname | Type | Value |
|----------|------|-------|
| yourdomain.com | A | 1.2.3.4 (DigitalOcean IP) |
| www.yourdomain.com | CNAME | yourdomain.com |
| api.yourdomain.com | CNAME | api-xxxxx.ondigitalocean.app |

#### Step 3: Verify SSL Certificate

```bash
# Check certificate status
curl -I https://yourdomain.com

# Should return:
# HTTP/2 200
# Strict-Transport-Security: max-age=31536000; includeSubDomains

# Verify certificate issuer
curl -I https://yourdomain.com --insecure -v 2>&1 | grep "CN="
# Should show: CN=yourdomain.com (Let's Encrypt)
```

### Domain Troubleshooting

```bash
# Domain not resolving?
nslookup yourdomain.com

# DNS pointing to wrong location?
dig yourdomain.com

# CNAME not working?
nslookup api.yourdomain.com

# SSL certificate not issued?
curl https://yourdomain.com -v

# Force certificate renewal
doctl apps renew-certificate <APP_ID>
```

---

## Deployments & Rollbacks

### Understanding Deployments

A deployment is when App Platform:
1. Builds your code
2. Tests the build
3. Starts new containers
4. Swaps traffic to new version

### Deployment Process

```
You push code to GitHub
           ↓
GitHub notifies App Platform (deploy_on_push: true)
           ↓
App Platform pulls latest code
           ↓
Runs build_command (npm install)
           ↓
Starts service with run_command (npm start)
           ↓
Checks health_check endpoint
           ↓
If healthy: routes traffic to new version ✓
If unhealthy: reverts to previous version ✗
```

### Triggering Deployments

#### Automatic (Recommended)

```yaml
# In YAML, enable auto-deploy:
github:
  repo: your-username/repo-name
  branch: main
  deploy_on_push: true    # Auto-deploy on every push
```

Then simply:
```bash
git add .
git commit -m "Update API"
git push origin main      # This triggers deployment
```

#### Manual Deployment

```bash
# Redeploy current code
doctl apps update <APP_ID> --spec app-platform-api.yaml

# Redeploy from specific Git commit
doctl apps create-deployment <APP_ID> --source-type github_source_spec

# Watch deployment
doctl apps get <APP_ID>  # Shows DEPLOYING status
doctl apps logs <APP_ID> --follow
```

### Deployment Status

```bash
# Get current deployment status
doctl apps get <APP_ID>

# Possible states:
# PENDING    - Deployment waiting to start
# DEPLOYING  - Deployment in progress
# ACTIVE     - Deployment successful
# DESTROYED  - Previous deployment archived
```

### Rollback Strategies

#### Strategy 1: Git Revert (Cleanest)

```bash
# View recent commits
git log --oneline

# Find commit to revert
git revert abc1234  # Creates new commit that undoes changes

# Push (triggers automatic deployment)
git push origin main

# Verify
doctl apps logs <APP_ID> --follow
```

#### Strategy 2: Previous Deployment

```bash
# List deployments
doctl apps list-deployments <APP_ID>

# Find working deployment ID
# Example: abc1234e-abc1-2abc-3ab4-c1234a1a2a3a

# Rollback to that deployment
doctl apps create-deployment <APP_ID> \
  --source-type github_source_spec \
  --source-ref <COMMIT_HASH>
```

#### Strategy 3: Immediate Disable

```bash
# If deployment is breaking:

# Edit YAML to disable service
# services:
#   - name: api
#     run_command: "sleep 9999"  # Just sleep, don't run

doctl apps update <APP_ID> --spec app-platform-api.yaml

# Fix code
# Then redeploy properly
```

### Zero-Downtime Deployments

App Platform handles this automatically:
1. Starts new container
2. Waits for health check
3. Only then routes traffic
4. Keeps old container running during transition

This ensures:
- No 503 errors during deploy
- Requests complete before old container stops
- Automatic rollback if new version fails health check

---

## Cost Optimization

### Understanding Costs

**Instance Pricing**
```
basic-xs:        $5/month (0.5 vCPU, 512MB RAM)
professional-xs: $12/month (1 vCPU, 1GB RAM)
professional-s:  $24/month (2 vCPU, 2GB RAM)
```

**Additional Costs**
- Outbound bandwidth: $0.12/GB (first 250GB free)
- Static sites: Included in instance cost
- Load balancer: Free (included)
- SSL certificates: Free (Let's Encrypt)

### Cost Calculator

```bash
# For 100 customers with setup:
# - 1 API server (basic-xs): $5
# - 1 Web server (basic-xs): $5
# - 100 customer instances (basic-xs each): $500
# Total: $510/month

# Optimization options:
# 1. Consolidate customer instances (Kubernetes)
# 2. Use serverless for customer code (Functions)
# 3. Shared database across customers (with isolation)
# 4. Implement instance pooling
```

### Cost Optimization Tactics

#### 1. Right-size Instances

```bash
# Monitor usage
doctl apps get <APP_ID>

# If basic-xs at 20% CPU/Memory:
# - Keep it (right-sized is good)
# If professional-s at 95% CPU:
# - Upgrade to professional-m (cost increases but performance improves)
```

#### 2. Use Static Sites for Frontend

```yaml
# Good: Static site costs nothing extra
static_sites:
  - name: web
    build_command: npm run build
    output_dir: .next

# Instead of:
# services:
#   - name: web
#     run_command: npm start  # Uses resources unnecessarily
```

#### 3. Consolidate Services

```bash
# Good: One instance with 2 services
services:
  - name: api
    run_command: npm start
  - name: worker
    run_command: npm run worker  # On same instance

# Instead of:
# Two separate apps with separate instances
```

#### 4. Monitor Bandwidth

```bash
# Check outbound bandwidth
doctl apps get <APP_ID>

# Optimize:
# - Enable CDN for static content
# - Compress API responses (gzip)
# - Cache responses at client
```

### Setting Billing Alerts

1. Go to DigitalOcean Dashboard
2. Account > Billing > Notifications
3. Set alert threshold (e.g., $50/month)
4. Add email address
5. Get notified when spending is forecasted to exceed limit

---

## App Platform vs Alternatives

### App Platform vs Kubernetes

| Feature | App Platform | Kubernetes |
|---------|--------------|-----------|
| **Learning curve** | 30 min | 3 days |
| **Setup time** | 5 min | 30 min |
| **Cost** | $5+/month | $10+/month |
| **Scaling** | Automatic | Automatic |
| **Customization** | Limited | Unlimited |
| **Best use case** | MVP, SaaS | Enterprise |
| **Vendor lock-in** | Moderate | None |

### App Platform vs VPS

| Feature | App Platform | VPS |
|---------|--------------|-----|
| **Deployment** | git push | Manual SSH |
| **Scaling** | Automatic | Manual |
| **Backups** | Included | Manual |
| **Uptime** | 99.9% SLA | As configured |
| **Cost** | $5+/month | $5+/month |
| **Control** | Limited | Full |
| **Best for** | Rapid deployment | Custom needs |

### App Platform vs Vercel/Netlify

| Feature | App Platform | Vercel |
|---------|--------------|--------|
| **Frontend** | Static sites | Native |
| **Backend** | Full service | Limited (Functions) |
| **Database** | DIY | Addon |
| **Cost** | Predictable | Usage-based |
| **Best for** | Full-stack | JAMstack |

### Migration Paths

```
MVP Phase (Current)
├─ Use: App Platform basic-xs
├─ Cost: $10-20/month
└─ Deploy: git push

Growth Phase (10+ customers)
├─ Options:
│  ├─ Stay on App Platform (horizontal scaling)
│  ├─ Migrate to Kubernetes for consolidation
│  └─ Use container orchestration
└─ Cost: $50-200/month

Enterprise Phase (100+ customers)
├─ Use: Kubernetes multi-zone
├─ Add: CDN, Cache layer, DB cluster
└─ Cost: $500+/month
```

---

## Advanced Topics

### Custom Build Scripts

```yaml
services:
  - name: api
    # Complex build with multiple steps
    build_command: |
      npm install &&
      npm run build &&
      npm run migrate

    # Or reference script file
    build_command: ./scripts/build.sh
```

### Health Checks Deep Dive

```yaml
health_check:
  http_path: /health              # Endpoint to check
  http_port: 3000                 # Port (if different)
  initial_delay_seconds: 30       # Wait before first check
  period_seconds: 60              # Check frequency
  timeout_seconds: 10             # Response timeout
  success_threshold: 1            # Passes if 1 success
  failure_threshold: 3            # Restarts if 3 failures
```

What happens:
1. Container starts
2. Wait 30 seconds (initial_delay_seconds)
3. Every 60 seconds, GET /health
4. If no response in 10 seconds: counts as failure
5. If 3 failures: kill and restart container
6. If 1 success: container is healthy

### Deployment Hooks

```bash
# Pre-deployment hooks
# (Check before deploying)
npm run test
npm run lint
npm run type-check

# These fail? Deployment fails

# Post-deployment hooks
# (Run after successful deployment)
npm run migrate
npm run seed
```

### Environment Variable Inheritance

```yaml
# Top-level env (available to all components)
envs:
  - key: NODE_ENV
    value: production

# Component-level env (only for this service)
services:
  - name: api
    envs:
      - key: API_PORT
        value: "3000"
```

---

## Troubleshooting Guide

### Deployment Errors

**Error: "Build failed"**
```bash
# Check build logs
doctl apps logs <APP_ID> --follow

# Common causes:
# - npm install fails: Check package.json
# - TypeScript error: npm run type-check locally
# - Missing build output: Check build_command
```

**Error: "Health check failed"**
```bash
# Verify endpoint exists
curl http://localhost:3000/health

# Check health check configuration
# - initial_delay_seconds: Are you waiting long enough?
# - http_path: Is endpoint correct?
# - Port: Does app listen on the right port?
```

**Error: "Deployment timeout"**
```bash
# Increase initial_delay_seconds
health_check:
  initial_delay_seconds: 60  # Increased from 30
```

### Runtime Errors

**Error: Environment variable not found**
```bash
# Verify variable is set
doctl apps get <APP_ID> --format envs

# For RUN_TIME variables: Restart app
doctl apps update <APP_ID> --spec app-platform-api.yaml

# For BUILD_TIME variables: Redeploy
git push origin main  # Triggers rebuild
```

**Error: Database connection timeout**
```bash
# Check database URL format
echo $SUPABASE_URL
# Should be: https://xxxxx.supabase.co

# Verify key is correct
# Should be anon key or service role key (starts with eyJ)

# Check if Supabase project is accessible
curl https://xxxxx.supabase.co/rest/v1/
```

---

## Quick Reference

### Most Common Commands

```bash
# Create app
doctl apps create --spec app-platform-api.yaml

# View app
doctl apps get <APP_ID>

# Update app (from YAML changes)
doctl apps update <APP_ID> --spec app-platform-api.yaml

# View logs
doctl apps logs <APP_ID> --follow

# Add domain
doctl apps create-domain-mapping <APP_ID> --domain yourdomain.com

# List all apps
doctl apps list
```

---

**Last Updated**: 2026-02-08
**Version**: 1.0
**Audience**: DevOps Engineers, Platform Managers
