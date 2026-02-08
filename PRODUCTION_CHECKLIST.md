# OpenClaw Production Deployment Checklist

Pre-deployment and post-deployment verification checklist for production readiness.

## Pre-Deployment Setup

### DigitalOcean Account & Tools

- [ ] DigitalOcean account created with billing enabled
- [ ] API token generated with read/write permissions
- [ ] `doctl` CLI installed: `brew install doctl`
- [ ] `doctl` authenticated: `doctl auth init`
- [ ] Docker installed: `docker --version`
- [ ] Git configured: `git config --list`

### Infrastructure Preparation

- [ ] DigitalOcean Container Registry created: `seobinary-openclaw`
- [ ] Domain registered and DNS configured
- [ ] Domain pointing to DigitalOcean nameservers
- [ ] Supabase project created and running
- [ ] Supabase database tables created (`customers`, `audit_log`)
- [ ] GitHub repository set up and synced

### Environment Configuration

- [ ] `.env.production` file created (from `.env.production.template`)
- [ ] `DIGITALOCEAN_API_TOKEN` obtained from dashboard
- [ ] `SUPABASE_URL` from Supabase dashboard
- [ ] `SUPABASE_KEY` (service_role key from Supabase)
- [ ] `NEXT_PUBLIC_API_URL` set correctly
- [ ] `CORS_ORIGIN` configured for your domain
- [ ] All secrets stored in `.env.production` (never in git)

### Code Preparation

- [ ] All TypeScript errors fixed: `npm run type-check`
- [ ] All tests passing: `npm test`
- [ ] No console errors or warnings: `npm run build`
- [ ] `.gitignore` includes `.env`, `.env.local`, `node_modules`
- [ ] Code committed and pushed to main branch
- [ ] No sensitive data in code or logs

### YAML Configuration Review

- [ ] `app-platform-api.yaml` reviewed and customized:
  - [ ] GitHub repo reference updated
  - [ ] CORS_ORIGIN domain updated
  - [ ] SUPABASE_URL filled in
- [ ] `app-platform-web.yaml` reviewed:
  - [ ] GitHub repo reference updated
  - [ ] NEXT_PUBLIC_API_URL set correctly
- [ ] `app-platform-customer.yaml` ready (template format correct)

---

## Deployment Phase

### Docker Image Build & Push

- [ ] Docker image builds locally: `docker build -t openclaw:latest .`
- [ ] Image is < 500MB (check with `docker images`)
- [ ] Health check endpoint responds locally
- [ ] Image tagged for registry: `docker tag openclaw:latest registry.digitalocean.com/seobinary-openclaw/openclaw:latest`
- [ ] Authenticated with registry: `doctl registry login`
- [ ] Image pushed to registry: `docker push registry.digitalocean.com/...`
- [ ] Image visible in registry: `doctl registry repository list-tags seobinary-openclaw openclaw`

### Backend API Deployment

- [ ] API YAML file valid: `doctl apps validate --spec app-platform-api.yaml`
- [ ] API app created: `doctl apps create --spec app-platform-api.yaml`
- [ ] API deployment reached ACTIVE state (wait 2-3 min)
- [ ] API health endpoint responds: `curl https://api.yourdomain.com/health`
- [ ] Response contains valid JSON with status field
- [ ] API logs show no errors: `doctl apps logs <API_APP_ID>`
- [ ] DIGITALOCEAN_API_TOKEN set as SECRET in dashboard
- [ ] SUPABASE_KEY set as SECRET in dashboard

### Frontend Deployment

- [ ] Web YAML file valid: `doctl apps validate --spec app-platform-web.yaml`
- [ ] Web app created: `doctl apps create --spec app-platform-web.yaml`
- [ ] Web deployment reached ACTIVE state (wait 3-5 min)
- [ ] Homepage loads: `curl https://yourdomain.com`
- [ ] No build errors in logs: `doctl apps logs <WEB_APP_ID> | grep -i error`
- [ ] CSS and assets load correctly

### Domain & SSL Configuration

- [ ] API domain mapped: `doctl apps create-domain-mapping <API_APP_ID> --domain api.yourdomain.com`
- [ ] Web domain mapped: `doctl apps create-domain-mapping <WEB_APP_ID> --domain yourdomain.com`
- [ ] WWW domain mapped: `doctl apps create-domain-mapping <WEB_APP_ID> --domain www.yourdomain.com`
- [ ] SSL certificates requested (auto-issued, takes up to 30 min)
- [ ] HTTPS working on all domains (wait 30 min if needed)
- [ ] HSTS header present: `curl -I https://yourdomain.com | grep HSTS`

---

## Post-Deployment Verification

### Endpoint Testing

- [ ] API health check: `curl https://api.yourdomain.com/health`
  - Expected: 200 OK with JSON
- [ ] API CORS working: `curl -H "Origin: https://yourdomain.com" https://api.yourdomain.com/health -v`
  - Expected: Access-Control-Allow-Origin header present
- [ ] Frontend loads: `curl https://yourdomain.com`
  - Expected: HTML homepage
- [ ] Onboarding page loads: `curl https://yourdomain.com/onboard`

### Browser Testing

- [ ] Visit https://yourdomain.com in Chrome
  - [ ] Page loads completely
  - [ ] No console errors (F12)
  - [ ] No mixed content warnings
  - [ ] SSL certificate valid
- [ ] Visit https://yourdomain.com in Safari
  - [ ] Page loads (cross-browser verification)
- [ ] Visit on mobile (responsive design)
  - [ ] Layout adjusts properly
  - [ ] Buttons clickable
- [ ] Visit https://api.yourdomain.com/health
  - [ ] Returns JSON response

### Form Testing

- [ ] Form validation works
  - [ ] Empty fields show error
  - [ ] Invalid email shows error
  - [ ] Required fields enforced
- [ ] Form submission succeeds
  - [ ] Success modal appears
  - [ ] Customer ID generated
  - [ ] Endpoint URL shown
- [ ] Form submission fails gracefully
  - [ ] Error message displayed
  - [ ] No duplicate submissions
  - [ ] Can retry after error

### Database Verification

- [ ] Customer record created after form submission
  - [ ] Check Supabase: `SELECT * FROM customers ORDER BY created_at DESC LIMIT 1;`
  - [ ] All required fields populated
  - [ ] Status field = 'provisioning' initially
- [ ] Audit log entries created
  - [ ] Check logs for provisioning action
- [ ] No sensitive data in database
  - [ ] Verify API keys NOT stored as plain text

### Logging & Monitoring

- [ ] Application logs accessible: `doctl apps logs <APP_ID>`
- [ ] No sensitive data in logs (check for API keys, passwords)
- [ ] Log entries have clear timestamps
- [ ] Error logs include sufficient context
- [ ] Health check logs show successful checks
- [ ] Monitoring dashboard accessible in DigitalOcean dashboard

---

## Performance Verification

### Response Times

- [ ] API health check < 100ms
  - [ ] Test: `time curl https://api.yourdomain.com/health`
- [ ] Form submission < 2s
  - [ ] Measured from submit click to success modal
- [ ] Homepage load < 3s
  - [ ] Measured on 3G network (throttle in DevTools)

### Resource Usage

- [ ] CPU usage < 50% at idle
  - [ ] Check in App Platform dashboard > Insights
- [ ] Memory usage < 60% at idle
- [ ] Network connections healthy
- [ ] No memory leaks visible in long-term usage

### Load Testing (Optional for MVP)

- [ ] Single form submission works
- [ ] Multiple rapid submissions handled (1/sec)
- [ ] 503 not returned under normal load
- [ ] Error handling graceful under load

---

## Security Verification

### Secrets & Credentials

- [ ] No API tokens in code: `grep -r "dop_v1_" . --exclude-dir=node_modules`
- [ ] No hardcoded API keys: `grep -r "sk_live_\|sk_test_" . --exclude-dir=node_modules`
- [ ] Secrets only in environment variables
- [ ] `.env` files in `.gitignore`
- [ ] No secrets in build output: `docker history openclaw:latest | grep -i token`

### HTTPS & Encryption

- [ ] All endpoints use HTTPS
  - [ ] API: https://api.yourdomain.com
  - [ ] Web: https://yourdomain.com
- [ ] HTTP redirects to HTTPS
  - [ ] Test: `curl -I http://yourdomain.com`
  - [ ] Should show 301/302 redirect
- [ ] SSL/TLS version 1.2+
  - [ ] Test: `openssl s_client -connect yourdomain.com:443`

### CORS Configuration

- [ ] CORS allows only your domain
  - [ ] Check: `curl -H "Origin: https://yourdomain.com" https://api.yourdomain.com -v`
  - [ ] Should have Access-Control-Allow-Origin
- [ ] Wildcard CORS not enabled (unless intentional)
- [ ] Credentials properly handled

### Input Validation

- [ ] Form inputs validated on client (Zod)
- [ ] Form inputs validated on server
- [ ] No SQL injection vectors
- [ ] No XSS vulnerabilities
- [ ] Request size limits enforced

---

## Operational Readiness

### Documentation

- [ ] DEPLOYMENT.md complete and tested
- [ ] APP_PLATFORM_SETUP.md reviewed
- [ ] TROUBLESHOOTING.md accessible
- [ ] API documentation up to date
- [ ] Runbook created for common tasks

### Backups & Disaster Recovery

- [ ] Supabase automated backups enabled
  - [ ] Settings > Backups > Enable
  - [ ] Retention set to 7+ days
- [ ] Backup restoration tested
- [ ] Git repository backed up (GitHub is backup)

### Monitoring & Alerts

- [ ] App Platform health checks configured
- [ ] Email alerts configured for app failures
  - [ ] Settings > Notifications
- [ ] Uptime monitoring set up (optional: Pingdom, Uptime Robot)
- [ ] Error tracking configured (optional: Sentry)
- [ ] Performance metrics being collected

### Cost Monitoring

- [ ] Billing alerts set in DigitalOcean
  - [ ] Account > Billing > Set spending limit
- [ ] Monthly cost calculated and budgeted
  - [ ] API: $5/month
  - [ ] Web: $5/month
  - [ ] Per customer: $5/month
- [ ] Cost tracking dashboard set up

### Team & Documentation

- [ ] Deployment procedure documented
- [ ] Team trained on basic operations
- [ ] On-call person assigned
- [ ] Emergency contact list created
- [ ] Support process defined

---

## Final Pre-Launch Review

### Management Sign-off

- [ ] Product manager: Feature complete, meets requirements
- [ ] Technical lead: Code quality acceptable, no blockers
- [ ] Operations: Infrastructure ready, monitoring in place
- [ ] Security: No security issues found
- [ ] Business: Cost model validated, ready for customers

### Customer Communication

- [ ] Customer documentation written
- [ ] Onboarding guide prepared
- [ ] Support email configured
- [ ] Status page created (optional)
- [ ] Terms of Service updated

### Go/No-Go Decision

**Status**: _____ (READY / NOT READY)

**Sign-off**: _____________________ Date: _________

**Notes**:
```
[Any additional notes or issues]
```

---

## Post-Launch Activities

### Day 1

- [ ] Monitor logs hourly for errors
- [ ] Be available for customer support
- [ ] Verify payment processing (if applicable)
- [ ] Check database for customer entries

### Week 1

- [ ] Daily log review for issues
- [ ] Monitor performance metrics
- [ ] Respond to customer feedback
- [ ] Plan Phase 5 enhancements

### Month 1

- [ ] Weekly metrics review
- [ ] Customer feedback analysis
- [ ] Performance optimization
- [ ] Plan scaling strategy

---

## Deployment Success Metrics

Target these metrics for successful launch:

- [ ] 99.9% API availability (monthly)
- [ ] < 200ms API response time (p95)
- [ ] < 100ms home page load time (p95)
- [ ] < 3 minute provisioning time
- [ ] 0 customer data security incidents
- [ ] 100% SSL/TLS on all endpoints
- [ ] < $50/month operational cost (for <5 customers)

---

**Prepared by**: ___________________

**Date**: ___________________

**Last Review**: ___________________

**Next Review**: ___________________
