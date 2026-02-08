# OpenClaw Quick Start Guide

Fast reference for deploying and managing OpenClaw on DigitalOcean App Platform.

## Prerequisites (One-time Setup)

```bash
# 1. Install tools
brew install doctl docker

# 2. Authenticate
doctl auth init
docker login registry.digitalocean.com

# 3. Set environment
cp .env.production.template .env.production
# Edit .env.production with your values

# 4. Make scripts executable
chmod +x docker-build.sh deploy.sh
```

## Deploy for First Time

### Step 1: Push Docker Image

```bash
# Build and push (includes local test)
./docker-build.sh

# Or with just build (no push)
./docker-build.sh --skip-push
```

### Step 2: Deploy Backend API

```bash
# Deploy API server
./deploy.sh api deploy

# Monitor deployment
./deploy.sh api status

# Watch logs
./deploy.sh api logs
```

### Step 3: Deploy Frontend

```bash
# Deploy web app
./deploy.sh web deploy

# Monitor deployment
./deploy.sh web status
```

### Step 4: Configure Domains

```bash
# Get app IDs
API_ID=$(doctl apps list --format name,id --no-header | grep provisioning-api | awk '{print $NF}')
WEB_ID=$(doctl apps list --format name,id --no-header | grep "^openclaw-web " | awk '{print $NF}')

# Add domains
doctl apps create-domain-mapping $API_ID --domain api.yourdomain.com
doctl apps create-domain-mapping $WEB_ID --domain yourdomain.com
doctl apps create-domain-mapping $WEB_ID --domain www.yourdomain.com

# Wait 30 minutes for SSL certificates to be issued
```

### Step 5: Verify

```bash
# Test API
curl https://api.yourdomain.com/health

# Test Web
curl https://yourdomain.com

# View app status
./deploy.sh all status
```

## Daily Operations

### Monitor Apps

```bash
# Quick status check
./deploy.sh all status

# Stream logs (Ctrl+C to exit)
./deploy.sh api logs
./deploy.sh web logs

# Find app IDs
doctl apps list --format name,id
```

### Update Code

```bash
# Make changes locally
git add .
git commit -m "fix: update API logic"

# Push (auto-deploys if deploy_on_push enabled)
git push origin main

# Monitor deployment
./deploy.sh api status
doctl apps logs <APP_ID> --follow
```

### Restart Apps

```bash
# Restart specific service
./deploy.sh api restart

# This redeploys current code without changes
```

### View Logs

```bash
# Stream logs in real-time
./deploy.sh api logs

# Get last 100 lines
doctl apps logs <APP_ID> | tail -100

# Search for errors
doctl apps logs <APP_ID> | grep -i error
```

### Check Health

```bash
# API health endpoint
curl https://api.yourdomain.com/health

# Web page loads
curl -I https://yourdomain.com

# DNS resolves
nslookup yourdomain.com
```

## Scaling

### Add More API Instances

```bash
# Edit app-platform-api.yaml:
# Change:
#   instance_count: 1
# To:
#   instance_count: 3

./deploy.sh api update
```

### Upgrade Instance Size

```bash
# Edit app-platform-api.yaml:
# Change:
#   instance_size_slug: basic-xs
# To:
#   instance_size_slug: professional-xs

./deploy.sh api update
```

## Troubleshooting

### App not healthy

```bash
# View logs
./deploy.sh api logs

# Test health endpoint
curl https://api.yourdomain.com/health -v

# Check environment variables
doctl apps get <APP_ID> --format envs

# Restart
./deploy.sh api restart
```

### DNS not resolving

```bash
# Verify nameservers (should point to DigitalOcean)
nslookup -query=NS yourdomain.com

# Check domain mapping
doctl apps list-domain-mappings <APP_ID>

# Verify DNS at registrar
# Set to: ns1.digitalocean.com, ns2.digitalocean.com, ns3.digitalocean.com
```

### SSL certificate not issued

```bash
# SSL takes up to 30 minutes to issue
# Wait and check again

# Force renewal if needed
doctl apps renew-certificate <APP_ID>

# Verify HTTPS (wait for certificate)
curl https://yourdomain.com -I
```

### Deployment stuck

```bash
# View deployment status
doctl apps list-deployments <APP_ID>

# Cancel if stuck
doctl apps cancel-deployment <APP_ID> <DEPLOYMENT_ID>

# Retry
./deploy.sh api update
```

## Environment Variables

### Set a Variable

```bash
# For secrets (won't show in logs)
doctl apps update <APP_ID> \
  --envs DIGITALOCEAN_API_TOKEN=dop_v1_xxxx

# Then restart app
./deploy.sh api restart
```

### View Variables

```bash
# Check what's set
doctl apps get <APP_ID> --format envs
```

## Rollback

### Rollback to Previous Deployment

```bash
# View deployments
doctl apps list-deployments <APP_ID>

# Find previous working deployment
# Get its commit hash or deployment ID

# Rollback via git
git log --oneline  # Find commit to revert to
git revert <COMMIT_HASH>
git push origin main

# Or directly
doctl apps create-deployment <APP_ID> \
  --source-type github_source_spec \
  --source-ref <COMMIT_HASH>
```

## Cost Tracking

### Check Monthly Cost

```bash
# Rough calculation:
# - API server (basic-xs): $5/month
# - Web server (basic-xs): $5/month
# - Per customer instance (basic-xs): $5/month each
# - Bandwidth: $0.12/GB after 250GB free

# Example for 10 customers:
# $5 + $5 + (10 × $5) = $60/month

# Set billing alert (DigitalOcean dashboard)
# Account > Billing > Set spending limit
```

## Useful Commands

```bash
# List all apps
doctl apps list

# Get app details
doctl apps get <APP_ID>

# View logs (real-time)
doctl apps logs <APP_ID> --follow

# View specific component logs
doctl apps logs <APP_ID> --component api --follow

# Check deployment status
doctl apps list-deployments <APP_ID>

# Add domain
doctl apps create-domain-mapping <APP_ID> --domain yourdomain.com

# List domain mappings
doctl apps list-domain-mappings <APP_ID>

# Get app URL
doctl apps get <APP_ID> --format live_url --no-header

# Validate YAML
doctl apps validate --spec app-platform-api.yaml
```

## When to Read Full Docs

- **DEPLOYMENT.md** - Complete step-by-step deployment guide
- **APP_PLATFORM_SETUP.md** - Detailed App Platform configuration
- **TROUBLESHOOTING.md** - Deep dive on common issues
- **PRODUCTION_CHECKLIST.md** - Pre-launch verification

## Emergency Contacts

- **DigitalOcean Support**: https://cloud.digitalocean.com/support
- **DigitalOcean Status**: https://status.digitalocean.com/
- **Supabase Status**: https://status.supabase.com/
- **On-call**: [Your contact info]

## Key Endpoints

```
Dashboard:        https://cloud.digitalocean.com
API Server:       https://api.yourdomain.com
Web App:          https://yourdomain.com
Onboarding:       https://yourdomain.com/onboard
Health Check:     https://api.yourdomain.com/health
```

## Quick Diagnostics

Copy and run this to check everything:

```bash
#!/bin/bash
echo "=== OpenClaw Health Check ==="
echo "API Health:"
curl -s https://api.yourdomain.com/health | jq .

echo "Web Status:"
curl -s -I https://yourdomain.com | head -1

echo "App Status:"
doctl apps list --format name,status

echo "Deployments:"
doctl apps list-deployments $(doctl apps list --format id --no-header | head -1) --format status,created_at | head -3

echo "Domain Check:"
nslookup yourdomain.com | head -5

echo "=== End Health Check ==="
```

Save as `health-check.sh` and run: `chmod +x health-check.sh && ./health-check.sh`

---

**Last Updated**: 2026-02-08
**Version**: 1.0
**For**: Daily Operations Team
