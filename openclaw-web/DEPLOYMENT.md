# OpenClaw Web - Deployment Guide

Complete guide for deploying the OpenClaw onboarding website to production.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [DigitalOcean App Platform Deployment](#digitalocean-app-platform-deployment)
3. [Environment Configuration](#environment-configuration)
4. [Custom Domain Setup](#custom-domain-setup)
5. [CI/CD Pipeline](#cicd-pipeline)
6. [Post-Deployment Verification](#post-deployment-verification)
7. [Monitoring and Maintenance](#monitoring-and-maintenance)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

Before deploying, ensure you have:

- [ ] Git repository created (GitHub, GitLab, or Gitea)
- [ ] Code pushed to main branch
- [ ] DigitalOcean account with App Platform access
- [ ] Backend API deployed (provisioning-api)
- [ ] Production domain registered
- [ ] DNS access to configure domain

## DigitalOcean App Platform Deployment

### Step 1: Connect Repository

1. Log in to [DigitalOcean Console](https://cloud.digitalocean.com)
2. Navigate to **Apps** → **Create App**
3. Choose your Git provider (GitHub, GitLab, etc.)
4. Authorize DigitalOcean access
5. Select repository: `openclaw-service/openclaw-web`
6. Select branch: `main`
7. Click **Next**

### Step 2: Configure Application

1. **App Name**: `openclaw-web` (or your preferred name)
2. **Region**: Select closest to your users (e.g., `nyc` for US East)
3. Leave other settings at defaults
4. Click **Next**

### Step 3: Configure Build Settings

The app auto-detects Next.js. Verify:

| Setting | Value |
|---------|-------|
| Build Command | `npm run build` |
| Run Command | `npm start` |
| Output Directory | `.next` |
| Dockerfile Path | Not needed |

### Step 4: Set Environment Variables

Click **Edit** in the environment section or add:

```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

**Important**:
- `NEXT_PUBLIC_API_URL` must match your backend API endpoint
- Use HTTPS in production
- Keep `NODE_ENV=production` for optimization

### Step 5: Resource Configuration

Configure resources:

| Setting | Recommended |
|---------|------------|
| Instance Type | Basic ($6/month) or Standard ($12/month) |
| Instance Count | 1 (auto-scale available) |
| Memory | 512 MB (minimum) |
| vCPU | Shared (Basic) or 1 (Standard) |

For production: Use **Standard** instance ($12/month)

### Step 6: Review and Deploy

1. Review all configuration
2. Click **Create Resources**
3. DigitalOcean creates:
   - App definition
   - Build container
   - Runtime container
   - Auto HTTPS certificate
4. Wait for deployment (3-5 minutes)
5. Note the live URL (e.g., `openclaw-web.ondigitalocean.app`)

## Environment Configuration

### Production Environment Variables

Set these in DigitalOcean App Platform:

```bash
# API Configuration
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

### Updating Environment Variables

1. In DigitalOcean Console, go to **Apps** → Your App
2. Click **Settings** → **App-Level Environment Variables**
3. Edit variable and click **Save**
4. App redeploys automatically with new variables

### Sensitive Information

Never commit to Git:
- `.env.local`
- `.env.production.local`
- API keys
- Secrets

Always use DigitalOcean environment variables.

## Custom Domain Setup

### Option 1: Using DigitalOcean DNS

1. Register domain through DigitalOcean or transfer existing
2. In DigitalOcean Console:
   - Go to **Networking** → **Domains**
   - Select your domain
   - Create `A` record pointing to App Platform IP
3. In App Settings:
   - Click **Edit** → **Domains**
   - Add your custom domain
   - DigitalOcean auto-provisions HTTPS

### Option 2: External DNS Provider (Namecheap, GoDaddy, etc.)

1. Get App Platform IP from app details
2. In DNS provider settings:
   - Create `A` record for `yourdomain.com` → App IP
   - Create `CNAME` for `www.yourdomain.com` → `yourdomain.com`
3. In DigitalOcean App Settings:
   - Add custom domain
   - Auto HTTPS provisioning begins

### Verification

Test domain resolution:
```bash
nslookup yourdomain.com
dig yourdomain.com
curl https://yourdomain.com
```

Expected: 200 response with OpenClaw landing page

## CI/CD Pipeline

### Automatic Deployments

DigitalOcean App Platform automatically:
1. Builds app on push to main branch
2. Runs `npm run build`
3. Deploys to staging (if configured)
4. Promotes to production after testing

### Manual Deployments

To manually trigger:

1. In DigitalOcean Console:
   - Go to **Apps** → **Deployments**
   - Click **Create Deployment**
   - Select branch
   - Click **Deploy**

### Rollback

To rollback to previous version:

1. Go to **Deployments**
2. Find successful previous deployment
3. Click three-dots menu
4. Select **Re-deploy**

## Post-Deployment Verification

### 1. Health Checks

```bash
# Check app is running
curl https://yourdomain.com
curl https://yourdomain.com/onboard
curl https://yourdomain.com/dashboard/test-customer

# Verify environment variables
curl https://yourdomain.com/api/provision-instance \
  -X OPTIONS -v
```

### 2. Test Core Flows

- [ ] Landing page loads (check hero, features, pricing)
- [ ] Navigation works
- [ ] Links to onboard page work
- [ ] Dark mode toggle works
- [ ] Mobile responsive (test on phone)
- [ ] Footer links work

### 3. Test Onboarding

- [ ] Form fields render
- [ ] Client-side validation works
- [ ] Terms checkbox required
- [ ] Can't submit invalid email
- [ ] Can't submit without required fields
- [ ] API call succeeds (uses actual backend)

### 4. Test Dashboard

```bash
# Replace with test customer ID from successful provision
curl https://yourdomain.com/dashboard/cust_test123
```

- [ ] Status displays correctly
- [ ] Endpoint URL shown and copyable
- [ ] Auto-refresh works
- [ ] Next steps display

### 5. Performance Check

```bash
# Run Lighthouse
lighthouse https://yourdomain.com

# Check Core Web Vitals
# Use Google PageSpeed Insights or WebVitals extension
```

Expected Scores:
- Lighthouse: > 80
- FCP (First Contentful Paint): < 1.8s
- LCP (Largest Contentful Paint): < 2.5s
- CLS (Cumulative Layout Shift): < 0.1

## Monitoring and Maintenance

### Real-Time Monitoring

1. DigitalOcean Console → Apps → Your App → **Metrics**
   - CPU usage
   - Memory usage
   - Request count
   - Error rates

2. Set up alerts:
   - Go to **Alerts**
   - Create alert for high CPU/memory
   - Configure email notifications

### Log Access

View application logs:

```bash
# Via DigitalOcean Console
Apps → Your App → Run Log

# View recent errors
Apps → Your App → Build & Deploy → Build Logs
```

### Database Monitoring

Monitor backend database:
- Connection pool usage
- Query performance
- Storage usage

### Automated Backups

For Supabase database:
1. Go to Supabase Console
2. Project settings → Backups
3. Enable daily automatic backups
4. Set retention to 7+ days

### Regular Maintenance

Weekly:
- [ ] Check app logs for errors
- [ ] Monitor performance metrics
- [ ] Verify backups completed

Monthly:
- [ ] Review user feedback
- [ ] Update dependencies
- [ ] Test disaster recovery
- [ ] Audit access logs

Quarterly:
- [ ] Security audit
- [ ] Performance optimization
- [ ] Update documentation

## Troubleshooting

### App Won't Deploy

**Error**: Build failed

Solution:
1. Check build logs: **Build & Deploy** → **Build Logs**
2. Common issues:
   - Missing dependencies: Run `npm install` locally
   - TypeScript errors: Run `npm run type-check` locally
   - Environment variables: Verify `NEXT_PUBLIC_API_URL` is set

**Error**: Timeout during deploy

Solution:
1. Check resource allocation
2. Increase instance size temporarily
3. Check npm packages for build issues

### App Crashes After Deploy

**Error**: 500 Internal Server Error

Solution:
1. Check run logs: **Run Log**
2. Verify environment variables
3. Check backend API is accessible
4. Rollback to previous version

### Domain Not Resolving

**Error**: Can't reach yourdomain.com

Solution:
1. Wait 24 hours for DNS propagation
2. Flush DNS cache:
   ```bash
   # macOS
   sudo dscacheutil -flushcache

   # Linux
   sudo systemctl restart systemd-resolved

   # Windows
   ipconfig /flushdns
   ```
3. Verify DNS records: `dig yourdomain.com`

### HTTPS Not Working

**Error**: SSL certificate error

Solution:
1. Wait 5 minutes for certificate provisioning
2. Clear browser cache
3. Check domain is correctly added in App settings
4. Verify DNS resolution

### Slow Performance

**Solution**: Optimize and scale

1. Check metrics in DigitalOcean Console
2. If high CPU: Upgrade instance type
3. If high memory: Review for memory leaks
4. Enable caching headers (already configured)
5. Add CDN for static assets

### Can't Connect to Backend API

**Error**: Backend API connection refused

Solution:
1. Verify backend API is running
2. Check `NEXT_PUBLIC_API_URL` environment variable
3. Ensure backend allows CORS from your domain
4. Check firewall/security groups on backend
5. Verify API endpoint is publicly accessible

## Rollout Strategy

### Phased Rollout

1. **Stage 1**: Deploy to staging
   - Test all features
   - Run performance tests
   - Verify with internal team

2. **Stage 2**: Shadow Production
   - Deploy with 10% traffic
   - Monitor error rates
   - Check performance metrics

3. **Stage 3**: Full Production
   - Ramp up to 100% traffic
   - Monitor continuously
   - Be ready to rollback

### Zero-Downtime Deployment

DigitalOcean App Platform handles this automatically:
1. New container starts
2. Health checks pass
3. Traffic moves to new container
4. Old container stops
5. No downtime for users

## Performance Optimization

### After Deployment

1. **Enable DigitalOcean CDN** (if using custom domain)
   - Caches static assets globally
   - Reduces latency
   - Included with App Platform

2. **Database Optimization**
   - Add indexes on frequently queried fields
   - Monitor slow queries
   - Archive old data

3. **Application Optimization**
   - Monitor bundle size
   - Review Core Web Vitals
   - Cache API responses where appropriate

## Cost Optimization

### Cost Breakdown (Monthly)

| Component | Cost | Notes |
|-----------|------|-------|
| App Platform | $12 | Standard instance |
| Bandwidth | $0 | Included |
| Domain | $8-12 | External cost |
| Backend API | $24+ | Separate |
| Database | $25+ | Supabase |
| **Total** | **$70-80** | Approximate |

### Cost Reduction

- [ ] Use shared instances for low traffic ($6/month)
- [ ] Consolidate domains
- [ ] Use spot instances (DigitalOcean)
- [ ] Reduce database retention
- [ ] Optimize API calls

## Disaster Recovery

### Backup Strategy

1. **Code**: Git repository (automatic)
2. **Database**: Supabase backups (automatic daily)
3. **Configuration**: Document in DEPLOYMENT.md

### Recovery Procedure

If data loss:
1. Restore database from Supabase backup
2. Redeploy app from Git
3. Verify all data restored
4. Monitor for issues

If app failure:
1. Rollback to previous deployment
2. Check logs for errors
3. Fix issue
4. Redeploy

## Support

For deployment issues:
- DigitalOcean Support: https://support.digitalocean.com
- OpenClaw Docs: https://docs.openclaw.io
- Email: support@openclaw.io
