# OpenClaw SaaS - Production Deployment Guide

Complete step-by-step guide for deploying OpenClaw to DigitalOcean App Platform.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Infrastructure Setup](#infrastructure-setup)
3. [Docker Image Push](#docker-image-push)
4. [Backend API Deployment](#backend-api-deployment)
5. [Frontend Deployment](#frontend-deployment)
6. [Domain Configuration](#domain-configuration)
7. [Verification & Testing](#verification--testing)
8. [Troubleshooting](#troubleshooting)
9. [Monitoring & Maintenance](#monitoring--maintenance)

---

## Prerequisites

Before beginning deployment, ensure you have:

- [ ] DigitalOcean account with billing enabled
- [ ] DigitalOcean API token (read + write permissions)
- [ ] `doctl` CLI installed and authenticated
- [ ] Docker installed locally
- [ ] Git repository synced with all code
- [ ] Supabase project created and configured
- [ ] Domain purchased and pointing to DigitalOcean nameservers
- [ ] Environment variables documented and ready

### Install Required Tools

```bash
# Install doctl (DigitalOcean CLI)
brew install doctl  # macOS
# or
apt-get install doctl  # Ubuntu/Debian

# Authenticate with DigitalOcean
doctl auth init

# Install Docker
brew install docker  # macOS
# or follow https://docs.docker.com/install for your OS

# Verify installations
doctl version
docker --version
git --version
```

### Set Up Environment Variables

Create `.env.production` at project root with:

```bash
# DigitalOcean
DIGITALOCEAN_API_TOKEN=dop_v1_xxxxxxxxxxxxxxxxxxxxxxxxxxxx
DIGITALOCEAN_REGISTRY_URL=registry.digitalocean.com/seobinary-openclaw

# Database
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# API
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production

# CORS
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com
```

Load environment variables:

```bash
export $(cat .env.production | xargs)
```

---

## Infrastructure Setup

### 1. Create DigitalOcean Container Registry

```bash
# Create container registry
doctl registry create seobinary-openclaw

# Verify creation
doctl registry get seobinary-openclaw
```

Output should show:
```
Name                    Created At              Storage Used (bytes)
seobinary-openclaw      2026-02-08T...         0
```

### 2. Configure Docker Registry Access

```bash
# Authenticate Docker with DigitalOcean registry
doctl registry login

# Test authentication
docker pull registry.digitalocean.com/seobinary-openclaw/openclaw:latest 2>&1 || echo "Registry ready for push"
```

### 3. Create Supabase Database Tables

If not already created, execute `setup-db.sql`:

```bash
# Using psql directly
psql -h db.supabase.co -U postgres -d postgres < /path/to/setup-db.sql

# Or copy SQL and paste into Supabase SQL editor
```

Key tables created:
- `customers` - Customer provisioning records
- `audit_log` - Provisioning activity audit trail

---

## Docker Image Push

### 1. Build Docker Image

Navigate to project root (same directory as Dockerfile):

```bash
cd /path/to/seobinary-openclaw-service

# Build image
docker build -t openclaw:latest .

# Tag for registry
docker tag openclaw:latest registry.digitalocean.com/seobinary-openclaw/openclaw:latest

# Verify build
docker images | grep openclaw
```

### 2. Test Image Locally (Optional but Recommended)

```bash
# Run container locally
docker run -d \
  --name openclaw-test \
  -e ANTHROPIC_API_KEY=test-key \
  -e TELEGRAM_BOT_TOKEN=test-token \
  -p 18789:18789 \
  openclaw:latest

# Wait 5 seconds for startup
sleep 5

# Test health endpoint
curl http://localhost:18789/health

# Stop test container
docker stop openclaw-test
docker rm openclaw-test
```

### 3. Push to DigitalOcean Registry

```bash
# Push image to registry
docker push registry.digitalocean.com/seobinary-openclaw/openclaw:latest

# Wait for upload to complete (may take 2-5 minutes)

# Verify push
doctl registry repository list-tags seobinary-openclaw openclaw
```

Expected output:
```
Tag          Manifest Digest                                 Updated At
latest       sha256:abc123...                               2026-02-08T...
```

---

## Backend API Deployment

### 1. Update YAML Configuration

Edit `app-platform-api.yaml`:

```yaml
# Update GitHub repository reference
github:
  repo: your-username/seobinary-openclaw-service  # Your GitHub username
  branch: main
  deploy_on_push: true

# Update CORS origins
envs:
  - key: CORS_ORIGIN
    value: https://yourdomain.com,https://www.yourdomain.com
  - key: SUPABASE_URL
    value: https://xxxxxxxxxxxx.supabase.co  # Your Supabase URL
```

### 2. Create App Platform Application

```bash
# Create app from YAML
doctl apps create --spec app-platform-api.yaml

# Wait for deployment (typically 2-3 minutes)
# Output will show app ID and URL
```

Save the app ID from output:
```
ID: abc1234e-abc1-2abc-3ab4-c1234a1a2a3a
```

### 3. Set Secret Environment Variables

Secrets cannot be set in YAML. Add them via CLI:

```bash
# Set DIGITALOCEAN_API_TOKEN
doctl apps update <APP_ID> \
  --spec app-platform-api.yaml \
  --envs DIGITALOCEAN_API_TOKEN=dop_v1_xxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Set SUPABASE_KEY
doctl apps update <APP_ID> \
  --spec app-platform-api.yaml \
  --envs SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Or set via App Platform dashboard:
1. Open DigitalOcean dashboard
2. Navigate to Apps > openclaw-provisioning-api
3. Go to Settings tab
4. Click Edit Component > api
5. Add environment variables:
   - `DIGITALOCEAN_API_TOKEN` (SECRET)
   - `SUPABASE_KEY` (SECRET)
6. Click Save

### 4. Verify Backend Deployment

```bash
# Get app info
doctl apps get <APP_ID>

# Get app URL (format: https://app-xxxxx.ondigitalocean.app)
APP_URL=$(doctl apps get <APP_ID> --format live_url --no-header)

# Test health endpoint (should return 200 with JSON)
curl -i $APP_URL/health

# Expected response:
# HTTP/1.1 200 OK
# {"status":"healthy","uptime":123,"timestamp":"2026-02-08T..."}
```

---

## Frontend Deployment

### 1. Update Web YAML Configuration

Edit `app-platform-web.yaml`:

```yaml
# Update GitHub repository
github:
  repo: your-username/seobinary-openclaw-service  # Your GitHub username
  branch: main
  deploy_on_push: true

# Update API URL
envs:
  - key: NEXT_PUBLIC_API_URL
    value: https://api.yourdomain.com  # Backend API URL
```

### 2. Create Frontend Application

```bash
# Create web app from YAML
doctl apps create --spec app-platform-web.yaml

# Wait for deployment (typically 3-5 minutes for Next.js build)
# Output will show app ID and URL
```

Save the app ID:
```
ID: def5678f-def5-6def-7de8-f5678f5f8f9f
```

### 3. Verify Frontend Deployment

```bash
# Get app info
doctl apps get <APP_ID>

# Get app URL
WEB_URL=$(doctl apps get <APP_ID> --format live_url --no-header)

# Test in browser or with curl
curl -i $WEB_URL

# Expected response: HTML homepage
```

---

## Domain Configuration

### 1. Connect Domains to Applications

#### Connect API Domain

```bash
# Add domain to backend API app
doctl apps create-domain-mapping <API_APP_ID> \
  --domain api.yourdomain.com

# Verify CNAME was created
doctl apps get-domain-mapping <API_APP_ID> api.yourdomain.com
```

#### Connect Web Domain

```bash
# Add primary domain to web app
doctl apps create-domain-mapping <WEB_APP_ID> \
  --domain yourdomain.com

# Add www subdomain
doctl apps create-domain-mapping <WEB_APP_ID> \
  --domain www.yourdomain.com
```

### 2. Configure DNS Records

For each domain/subdomain added, DigitalOcean creates a CNAME record.

In your domain registrar, point to DigitalOcean nameservers:

```
ns1.digitalocean.com
ns2.digitalocean.com
ns3.digitalocean.com
```

Or if using your registrar's DNS:

| Hostname | Type | Value |
|----------|------|-------|
| yourdomain.com | A | 1.2.3.4 (DigitalOcean IP) |
| www.yourdomain.com | CNAME | yourdomain.com |
| api.yourdomain.com | CNAME | api-xxxxx.ondigitalocean.app |

### 3. Verify SSL Certificates

DigitalOcean automatically issues free Let's Encrypt certificates:

```bash
# Check certificate status
doctl apps get <APP_ID> --format certificate_ids

# Test HTTPS
curl -I https://api.yourdomain.com/health
curl -I https://yourdomain.com
```

Both should return:
```
HTTP/2 200
Strict-Transport-Security: max-age=31536000
```

---

## Verification & Testing

### 1. Backend API Verification

```bash
# Test health endpoint
curl https://api.yourdomain.com/health

# Expected response:
{
  "status": "healthy",
  "uptime": 123,
  "timestamp": "2026-02-08T12:34:56.789Z"
}

# Test with invalid token (should return 400)
curl -X POST https://api.yourdomain.com/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com"}'
```

### 2. Frontend Verification

```bash
# Visit in browser
open https://yourdomain.com

# Verify:
# - Landing page loads
# - No console errors
# - Links work
# - Onboarding form accessible at /onboard
```

### 3. End-to-End Provisioning Test

Complete flow test:

```bash
# 1. Visit https://yourdomain.com/onboard in browser
# 2. Fill form with test data:
#    - Company name: "Test Company"
#    - Email: "test+$(date +%s)@example.com"
#    - Anthropic API key: test-key-xxx
#    - Telegram Bot Token: test-token-xxx
#    - Telegram Chat ID: 123456789
# 3. Submit form
# 4. Verify:
#    - Success modal appears
#    - Customer ID generated
#    - Check database for customer entry
#    - Check App Platform for new customer app
#    - Verify customer endpoint accessible

# Via CLI (if API implemented):
curl -X POST https://api.yourdomain.com/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Company",
    "email": "test@example.com",
    "anthropic_key": "sk-xxx",
    "telegram_token": "123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefg",
    "telegram_chat_id": "987654321"
  }'
```

### 4. Database Verification

```bash
# Connect to Supabase database
psql -h db.supabase.co -U postgres -d postgres

# Query customers table
SELECT id, name, email, status, created_at FROM customers LIMIT 5;

# Check audit log
SELECT * FROM audit_log ORDER BY created_at DESC LIMIT 10;
```

---

## Troubleshooting

### Common Issues & Solutions

#### 1. Backend App Fails to Deploy

```bash
# Check build logs
doctl apps logs <APP_ID> --component api --follow

# Common causes:
# - npm install fails: Check package.json dependencies
# - Missing environment variables: Verify SUPABASE_URL set
# - Port conflict: Check http_port in YAML (should be 3000)
```

#### 2. Frontend Build Fails

```bash
# Check build logs
doctl apps logs <APP_ID> --component web --follow

# Common causes:
# - TypeScript errors: npm run type-check locally
# - Missing environment variables: NEXT_PUBLIC_API_URL
# - Build timeout: Increase build_command complexity gradually
```

#### 3. Health Check Fails

```bash
# Check if endpoint is accessible
curl https://api.yourdomain.com/health -v

# If 500 error:
# - Check app logs: doctl apps logs <APP_ID> --follow
# - Verify SUPABASE_URL and SUPABASE_KEY are set
# - Verify Supabase project is accessible

# Health check configuration:
# - initial_delay_seconds: 30 (wait 30s after startup)
# - period_seconds: 60 (check every 60s)
# - failure_threshold: 3 (allow 3 failures before restart)
```

#### 4. Database Connection Error

```bash
# Test Supabase connection locally
SUPABASE_URL=xxx SUPABASE_KEY=xxx node -e "
  const { createClient } = require('@supabase/supabase-js');
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
  client.from('customers').select('count').then(console.log).catch(console.error);
"

# Common issues:
# - SUPABASE_KEY is anon key instead of service role key (should start with eyJ)
# - Supabase project requires RLS policies to be configured
# - Network access blocked by firewall rules
```

#### 5. CORS Errors in Frontend

```bash
# Check CORS_ORIGIN in backend
doctl apps get <APP_ID> --format envs

# Update CORS if needed
doctl apps update <APP_ID> \
  --spec app-platform-api.yaml \
  --envs CORS_ORIGIN="https://yourdomain.com,https://www.yourdomain.com"

# Browser console should show:
# - No CORS errors
# - Requests to https://api.yourdomain.com succeed
```

#### 6. SSL Certificate Issues

```bash
# Force certificate renewal
doctl apps renew-certificate <APP_ID>

# Check certificate details
curl -I https://api.yourdomain.com --insecure -v | grep certificate

# Wait up to 30 minutes for certificate to be issued
```

#### 7. Deployment Stuck in "In Progress"

```bash
# Cancel deployment
doctl apps cancel-deployment <APP_ID> <DEPLOYMENT_ID>

# Force redeploy
doctl apps update <APP_ID> --spec app-platform-api.yaml
```

### Debug Commands

```bash
# View all apps
doctl apps list

# Get specific app status
doctl apps get <APP_ID>

# View real-time logs
doctl apps logs <APP_ID> --follow

# View logs for specific component
doctl apps logs <APP_ID> --component api --follow

# View deployment history
doctl apps list-deployments <APP_ID>

# Get deployment details
doctl apps get-deployment <APP_ID> <DEPLOYMENT_ID>

# List all domain mappings
doctl apps list-domain-mappings <APP_ID>
```

---

## Monitoring & Maintenance

### 1. Enable Monitoring

```bash
# Enable DigitalOcean monitoring and alerts
doctl apps update <APP_ID> \
  --alerts cpu_utilization:80:5m,memory_utilization:80:5m
```

### 2. View Metrics

```bash
# In DigitalOcean dashboard:
# 1. Go to Apps > select app
# 2. Click Insights tab
# 3. View CPU, Memory, and Network graphs
```

### 3. Review Logs

```bash
# Daily log review
doctl apps logs <API_APP_ID> --follow

# Check for errors
doctl apps logs <API_APP_ID> --format messages | grep -i error

# Export logs to file
doctl apps logs <API_APP_ID> > logs-backup.txt
```

### 4. Backup Supabase Database

```bash
# In Supabase dashboard:
# 1. Settings > Backups
# 2. Enable automated daily backups
# 3. Set backup retention to 7+ days
# 4. Test restore procedure monthly
```

### 5. Cost Monitoring

```bash
# View resource usage
doctl billing-history get

# Monitor App Platform costs:
# Each basic-xs instance: ~$5/month
# Total estimate for MVP:
# - API app: $5
# - Web app: $5
# - Per customer: $5
# Example: 10 customers = $60/month

# Set billing alerts in DigitalOcean:
# 1. Account > Billing
# 2. Alerts > Set monthly spending limit
```

### 6. Scheduled Tasks

Weekly:
- Review deployment logs for errors
- Check App Platform resource usage
- Verify all endpoints responding
- Check Supabase storage usage

Monthly:
- Review customer provisioning success rate
- Analyze error logs for patterns
- Test disaster recovery procedures
- Review and optimize costs

---

## Deployment Checklist

Before considering deployment complete:

- [ ] Backend API deployed and health check passing
- [ ] Frontend deployed and loads without errors
- [ ] API domain configured and SSL working
- [ ] Web domains configured and SSL working
- [ ] NEXT_PUBLIC_API_URL points to correct backend
- [ ] DIGITALOCEAN_API_TOKEN set as SECRET
- [ ] SUPABASE_KEY set as SECRET
- [ ] CORS_ORIGIN configured correctly
- [ ] Database tables created and accessible
- [ ] End-to-end provisioning test successful
- [ ] Monitoring and alerts configured
- [ ] Backups enabled
- [ ] Runbook documentation created
- [ ] Team trained on deployment process
- [ ] Post-launch support plan in place

---

## Rollback Procedures

### If Backend Deployment Fails

```bash
# Check previous deployments
doctl apps list-deployments <APP_ID>

# View specific failed deployment
doctl apps get-deployment <APP_ID> <FAILED_DEPLOYMENT_ID>

# Rollback to previous version
doctl apps create-deployment <APP_ID> \
  --source-type github_source_spec \
  --source-ref main

# Or revert YAML changes and redeploy
git revert <commit-hash>
doctl apps update <APP_ID> --spec app-platform-api.yaml
```

### If Frontend Build Fails

```bash
# Check Next.js build locally
cd openclaw-web
npm run build

# Fix TypeScript errors
npm run type-check

# Test build output
npm run start

# Push fixes and redeploy
git add .
git commit -m "Fix frontend build"
git push origin main
```

### Complete Rollback Plan

1. Keep previous deployment's git commit hash
2. Revert code: `git revert <commit-hash>`
3. Push to main branch
4. Monitor deployment completion
5. Verify endpoints responding
6. Notify team of rollback

---

## Post-Deployment Steps

1. Create status page (StatusPage.io, Incident.io)
2. Set up alert notifications (Slack, PagerDuty)
3. Configure uptime monitoring (Uptime Robot, Pingdom)
4. Create runbook for on-call support
5. Schedule post-launch review meeting
6. Plan Phase 5 (Analytics) implementation

---

**Last Updated**: 2026-02-08
**Deployment Status**: Ready for production
**Support**: Refer to APP_PLATFORM_SETUP.md for App Platform specific details
