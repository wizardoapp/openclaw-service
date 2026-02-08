# OpenClaw Deployment Troubleshooting Guide

Quick reference for common deployment issues and solutions.

## Build Issues

### "Build failed" error
```bash
# View detailed logs
doctl apps logs <APP_ID> --follow

# Check locally first
npm install
npm run type-check
```

### "npm install failed"
```bash
# Clean and reinstall
rm -rf node_modules package-lock.json
npm install
npm list --depth=0
```

### "Build timeout"
```bash
# Optimize build (use npm ci instead of install)
# In YAML:
build_command: npm ci --omit=dev
```

## Runtime Issues

### App keeps restarting (health check failing)

```bash
# Check if health endpoint exists
curl http://localhost:3000/health

# View logs
doctl apps logs <APP_ID> | grep -i health

# Fix in YAML:
health_check:
  initial_delay_seconds: 60  # Increase wait time
```

### "Connection refused" from frontend

```bash
# Test API directly
curl https://api.yourdomain.com/health -v

# Check domain mapping
doctl apps list-domain-mappings <API_APP_ID>

# Add if missing
doctl apps create-domain-mapping <API_APP_ID> --domain api.yourdomain.com
```

### Environment variables not working

```bash
# Verify variables are set
doctl apps get <APP_ID> --format envs

# Remember: BUILD_TIME variables need rebuild
# For Next.js: NEXT_PUBLIC_* are BUILD_TIME only

# For RUN_TIME variables: restart app
doctl apps update <APP_ID> --spec app-platform-api.yaml
```

## Database Issues

### "Timeout connecting to database"

```bash
# Test locally
SUPABASE_URL=xxx SUPABASE_KEY=xxx node -e "
  const { createClient } = require('@supabase/supabase-js');
  const client = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_KEY);
  client.from('customers').select('count').then(console.log).catch(e => console.error(e.message));
"

# Verify credentials format:
# SUPABASE_URL: https://xxxx.supabase.co (no trailing slash)
# SUPABASE_KEY: eyJhbGciOiJIUzI1NiIs... (service_role key)
```

### "Row level security policy violation"

```sql
-- In Supabase SQL Editor, enable access:
CREATE POLICY "Enable full access for development"
ON customers FOR ALL USING (true) WITH CHECK (true);
```

## DNS & SSL Issues

### "DNS_PROBE_FINISHED_NXDOMAIN" error

```bash
# Check nameservers
nslookup -query=NS yourdomain.com

# Should show DigitalOcean nameservers:
# ns1.digitalocean.com
# ns2.digitalocean.com
# ns3.digitalocean.com

# Update at domain registrar if needed
# Wait 24-48 hours for propagation
```

### SSL certificate not issued

```bash
# Certificates take up to 30 minutes
# Check status in dashboard

# Force renewal if stuck
doctl apps renew-certificate <APP_ID>

# Verify domain resolves first
nslookup yourdomain.com
```

### Mixed content error (HTTPS + HTTP)

```bash
# Ensure NEXT_PUBLIC_API_URL uses https://
NEXT_PUBLIC_API_URL=https://api.yourdomain.com

# App Platform auto-redirects HTTP to HTTPS
```

## Performance Issues

### Slow response times

```bash
# Measure latency
time curl https://api.yourdomain.com/health

# Check metrics in dashboard
# Apps > Insights tab

# If CPU/Memory maxed: upgrade instance
# In YAML:
instance_size_slug: professional-xs
```

### High memory usage

```bash
# Check for memory leaks in code
# Upgrade instance if needed
# Or add more instances:
instance_count: 3
```

## Deployment Stuck

### "DEPLOYING" state for 30+ minutes

```bash
# Cancel and retry
doctl apps list-deployments <APP_ID>
doctl apps cancel-deployment <APP_ID> <DEPLOYMENT_ID>

# Trigger new deployment
doctl apps update <APP_ID> --spec app-platform-api.yaml
```

## Quick Diagnostics

```bash
# Test everything
echo "1. Check apps"
doctl apps list

echo "2. Check API health"
curl https://api.yourdomain.com/health

echo "3. Check domains"
doctl apps list-domain-mappings <APP_ID>

echo "4. Check environment"
doctl apps get <APP_ID> --format envs

echo "5. Check logs (last 50 lines)"
doctl apps logs <APP_ID> | tail -50

echo "6. Test DNS"
nslookup yourdomain.com
```

## Common Fixes Checklist

- [ ] Verify environment variables are set
- [ ] Check that health endpoint responds
- [ ] Confirm domain is mapped to app
- [ ] Wait for DNS propagation (24-48h)
- [ ] Wait for SSL certificate (30 min)
- [ ] Check logs for actual error messages
- [ ] Test locally before deploying
- [ ] Ensure SUPABASE_KEY is service_role key
- [ ] Use https:// not http:// for API URLs
- [ ] Increase initial_delay_seconds if needed

## Get Help

- Check logs: `doctl apps logs <APP_ID> --follow`
- View YAML: `doctl apps get <APP_ID>`
- Check deployments: `doctl apps list-deployments <APP_ID>`
- DigitalOcean support: https://cloud.digitalocean.com/support
- Supabase docs: https://supabase.com/docs
