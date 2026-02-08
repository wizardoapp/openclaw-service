# Deployment Guide

Guide for deploying the OpenClaw provisioning API to DigitalOcean App Platform.

## Architecture Overview

```
GitHub Repository
       ↓
DigitalOcean App Platform
       ├─ Provisioning API (Node.js/Express)
       └─ Health Checks & Monitoring

External Services
       ├─ Supabase (Database)
       ├─ DigitalOcean API (Provisioning)
       └─ CDN/SSL (Auto-configured)
```

## Prerequisites

- GitHub account with provisioning-api repository
- DigitalOcean account with:
  - API token (from Account > API > Tokens)
  - Existing Container Registry (optional, for private images)
- Supabase project with database initialized
- doctl CLI installed locally (optional, for manual deployments)

## Local Preparation

### 1. Setup GitHub Repository

Push your code to GitHub:

```bash
cd provisioning-api
git init
git add .
git commit -m "Initial provisioning API"
git branch -M main
git remote add origin https://github.com/your-org/openclaw-service.git
git push -u origin main
```

### 2. Verify Environment Variables

Create a secure note with all required values:
- `DIGITALOCEAN_API_TOKEN` - Your DigitalOcean API token
- `SUPABASE_URL` - Your Supabase project URL
- `SUPABASE_KEY` - Your Supabase API key

## Deployment Methods

### Method 1: DigitalOcean Control Panel (Recommended for First Time)

#### Step 1: Create App Platform App

1. Go to https://cloud.digitalocean.com/apps
2. Click "Create App"
3. Select "GitHub" as source
4. Authorize GitHub access
5. Select your repository (`your-org/openclaw-service`)
6. Select branch: `main`
7. In "Source Directory", enter: `provisioning-api`

#### Step 2: Configure Service

1. App name: `openclaw-provisioning-api`
2. Resource type: Basic (smallest for MVP)
3. HTTP port: `3000`
4. Build command: `npm install`
5. Run command: `npm start`

#### Step 3: Configure Environment Variables

Click "Edit" on the API service:

1. Add these environment variables:

| Key | Value | Type |
|-----|-------|------|
| DIGITALOCEAN_API_TOKEN | dop_v1_xxxx | SECRET |
| SUPABASE_URL | https://xxx.supabase.co | Regular |
| SUPABASE_KEY | eyJxxx | SECRET |
| NODE_ENV | production | Regular |
| CORS_ORIGIN | https://yourdomain.com | Regular |
| LOG_LEVEL | info | Regular |

#### Step 4: Configure Health Check

1. Click on Health Check tab
2. Path: `/health`
3. HTTP port: `3000`
4. Initial delay: `30s`
5. Period: `30s`
6. Timeout: `5s`
7. Success threshold: `3`
8. Failure threshold: `3`

#### Step 5: Deploy

1. Click "Deploy Now"
2. Wait for build to complete (5-10 minutes)
3. Check logs if build fails

### Method 2: Using `app-platform-api.yaml` (Infrastructure as Code)

Create `app-platform-api.yaml` in root directory:

```yaml
name: openclaw-provisioning-api
services:
- name: api
  source_dir: ./provisioning-api
  github:
    branch: main
    repo: your-org/openclaw-service
  build_command: npm install
  run_command: npm start
  http_port: 3000
  instance_count: 1
  instance_size_slug: basic-xs

  # Environment variables
  envs:
  - key: DIGITALOCEAN_API_TOKEN
    scope: RUN_TIME
    type: SECRET
    value: CHANGEME
  - key: SUPABASE_URL
    scope: RUN_TIME
    value: CHANGEME
  - key: SUPABASE_KEY
    scope: RUN_TIME
    type: SECRET
    value: CHANGEME
  - key: NODE_ENV
    scope: RUN_TIME
    value: production
  - key: CORS_ORIGIN
    scope: RUN_TIME
    value: https://yourdomain.com
  - key: LOG_LEVEL
    scope: RUN_TIME
    value: info

  # Health checks
  health_check:
    http_path: /health

  # Logs
  log_destinations:
  - name: stdout
```

Deploy using doctl:

```bash
# First time setup
doctl apps create --spec app-platform-api.yaml

# Updates
doctl apps update app-id --spec app-platform-api.yaml
```

### Method 3: Docker Hub (Advanced)

Build and push Docker image:

```bash
# Build image
docker build -t your-org/openclaw-provisioning-api:latest .

# Tag for Docker Hub
docker tag your-org/openclaw-provisioning-api:latest \
  your-docker-username/openclaw-provisioning-api:latest

# Push to Docker Hub
docker push your-docker-username/openclaw-provisioning-api:latest
```

In App Platform, use "Container" as source and reference:
```
your-docker-username/openclaw-provisioning-api:latest
```

## Post-Deployment

### 1. Verify Deployment

```bash
# Check health endpoint
curl https://api.yourdomain.com/health

# Expected response:
# {
#   "success": true,
#   "status": "healthy",
#   "environment": "production"
# }
```

### 2. Configure Custom Domain

1. In App Platform, go to Settings
2. Click "Domains"
3. Add domain: `api.yourdomain.com`
4. SSL certificate is auto-generated
5. Wait for DNS propagation (5-15 minutes)

### 3. Update Frontend CORS

Update your frontend's CORS origin to production domain:

```javascript
// In Next.js frontend
const API_URL = process.env.NEXT_PUBLIC_API_URL;
// Set to: https://api.yourdomain.com
```

Update provisioning-api `.env` in App Platform settings:
```
CORS_ORIGIN=https://yourdomain.com,https://www.yourdomain.com,https://api.yourdomain.com
```

### 4. Test Provisioning Flow

From your frontend:

```bash
curl -X POST https://api.yourdomain.com/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{...}'
```

### 5. Monitor Logs

View deployment logs:

```bash
# Using DigitalOcean Control Panel
# Apps > openclaw-provisioning-api > Runtime Logs

# Or using doctl
doctl apps logs app-id --follow
```

## Scaling

### Increase Instance Count

In App Platform settings:

1. Go to API service
2. Change "Instance count" from 1 to 2 (or more)
3. Click "Save" and "Deploy"

Load balancer will automatically distribute requests.

### Upgrade Instance Size

1. Go to API service
2. Change "Instance size" from `basic-xs` to `basic-sm` or larger
3. Click "Save" and "Deploy"

Deployment includes brief downtime for size changes.

## Monitoring & Alerts

### Setup DigitalOcean Alerts

1. Go to Monitoring & Alerts
2. Create alert for:
   - App down
   - High CPU usage (>80%)
   - High memory usage (>80%)

### Setup External Monitoring

Use UptimeRobot or similar:

1. Monitor: `https://api.yourdomain.com/health`
2. Check every: 5 minutes
3. Alert if down for 5 minutes

### View Metrics

In DigitalOcean Control Panel:

1. Apps > openclaw-provisioning-api > Insights
2. Monitor:
   - Request count
   - Error rate
   - Response time
   - CPU and memory usage

## Troubleshooting Deployments

### Build Fails

Check logs for errors:

1. Go to Apps > openclaw-provisioning-api
2. Click "Deployments" tab
3. View detailed build logs

Common issues:
- Missing `package.json`
- npm install failures
- Wrong source directory
- Missing environment variables

### App Starts but Health Check Fails

1. Check `/health` endpoint manually
2. View runtime logs for errors
3. Verify environment variables are set correctly
4. Check database connectivity

### API Calls Timeout

1. Increase health check timeout if needed
2. Check DigitalOcean API token validity
3. Verify Supabase connection
4. Check instance size (might be too small)

### Database Connection Errors

1. Verify `SUPABASE_URL` and `SUPABASE_KEY` are correct
2. Check Supabase project is running
3. Verify database has required tables
4. Check Row Level Security (RLS) policies allow API access

## Rollback

To rollback to a previous deployment:

1. Go to Apps > openclaw-provisioning-api > Deployments
2. Click the deployment before the broken one
3. Click "Rollback"

## Environment Variables Management

### Update Variables

1. Go to Apps > openclaw-provisioning-api > Settings
2. Click "Edit" on the API service
3. Edit environment variables
4. Click "Save" and "Deploy"

### Secrets Management

Never commit secrets to GitHub. Manage them in:
1. DigitalOcean App Platform settings
2. Or use GitHub Secrets if using GitHub Actions

## CI/CD Integration

### Automatic Deployments

Once set up in App Platform:
1. Every push to main branch triggers deployment
2. App Platform checks `provisioning-api/` directory
3. If changed, rebuilds and deploys automatically

Disable auto-deploy in Settings if needed.

### Manual Deployments

Using doctl:

```bash
# List apps
doctl apps list

# Redeploy current version
doctl apps restart <app-id>

# Deploy specific component
doctl apps update <app-id> --main-entry="" --api-entry="api"
```

## Performance Optimization

### Database Connection Pooling

Supabase handles this automatically.

### Response Caching

Add Redis caching for status checks (future enhancement):

```javascript
// Example: Cache instance status for 1 minute
const CACHE_TTL = 60;
```

### CDN for Static Assets

Not needed for this API (no static assets).

## Security Hardening

### API Key Rotation

DigitalOcean API token:
1. Generate new token
2. Update in App Platform
3. Delete old token

Supabase key:
1. Generate new key in Supabase settings
2. Update in App Platform
3. Delete old key after verification

### Firewall Rules

Add firewall rules to restrict API access:

1. Go to Settings > Security
2. Add IP allowlist if needed
3. Enable HTTPS only (default)

### Rate Limiting

Implement in future using middleware:

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100 // limit each IP to 100 requests per minute
});

app.use('/api/', limiter);
```

## Cost Monitoring

Monitor costs in DigitalOcean:

1. Go to Account > Billing
2. Set billing alerts
3. Monitor monthly costs

Typical monthly costs for MVP:
- Basic-xs instance: ~$5/month
- Outbound traffic: ~$0.01/GB
- Database: Free tier sufficient (Supabase)

## Documentation

Update README and docs after deployment:

1. Update `NEXT_PUBLIC_API_URL` in frontend
2. Document API endpoints
3. Add troubleshooting section
4. Document monitoring setup

## Production Checklist

- [ ] Repository pushed to GitHub
- [ ] App Platform app created
- [ ] All environment variables configured
- [ ] Custom domain configured
- [ ] SSL certificate issued
- [ ] Health endpoint verified
- [ ] Test provision request succeeds
- [ ] Logs are viewable
- [ ] Monitoring alerts set up
- [ ] Backup strategy documented
- [ ] Team trained on deployments
- [ ] Runbook created for operations

## Next Steps

1. Monitor error rates and performance
2. Set up customer support process
3. Plan for scaling (if needed)
4. Implement billing/payment processing
5. Add customer dashboard
6. Implement more sophisticated monitoring
