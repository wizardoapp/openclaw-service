# OpenClaw SaaS Platform - Implementation Plan

## Project Overview

**Goal**: Build a SaaS platform where customers can onboard through a web form and automatically get their own isolated openclaw instance running on DigitalOcean App Platform.

**Timeline**: Production-ready in 2-3 weeks
**Tech Stack**:
- Frontend: Next.js + Ant Design
- Backend: Node.js Express API
- Database: Supabase PostgreSQL
- Deployment: DigitalOcean App Platform
- Container Registry: DigitalOcean Container Registry

---

## Architecture

```
Customer Website
       ↓
Onboarding Form (Next.js)
       ↓
Provisioning API (Node.js/Express)
       ↓
DigitalOcean App Platform API
       ↓
Individual openclaw instances (one per customer)
```

---

## Phase 1: Preparation & Setup (Days 1-2)

### 1.1 DigitalOcean Infrastructure Setup
- [ ] Generate DigitalOcean API Token
  - Navigate to https://cloud.digitalocean.com/account/api/tokens
  - Create personal access token (full read/write)
  - Store securely in `.env` file (never commit)
- [ ] Set up Container Registry
  - Create registry: `seobinary-openclaw`
  - Enable read/write access for deployment
- [ ] Reserve domain and configure DNS
  - Purchase domain (if not already owned)
  - Point to DigitalOcean nameservers
  - Plan subdomain strategy: `{customerId}.yourdomain.com`

### 1.2 Database Setup (Supabase)
- [ ] Create Supabase project
  - Region: Closest to your location
  - Save connection credentials
- [ ] Create `customers` table
  ```sql
  create table customers (
    id text primary key,
    name text not null,
    email text not null unique,
    app_id text not null,
    endpoint text not null,
    status text default 'provisioning',
    api_key text,
    stripe_customer_id text,
    created_at timestamp default now(),
    updated_at timestamp default now()
  );

  create index idx_customers_email on customers(email);
  create index idx_customers_app_id on customers(app_id);
  ```
- [ ] Create `audit_log` table (optional but recommended)
  ```sql
  create table audit_log (
    id uuid primary key default gen_random_uuid(),
    customer_id text references customers(id),
    action text not null,
    details jsonb,
    created_at timestamp default now()
  );
  ```

### 1.3 Environment Preparation
- [ ] Create `.env.local` (development)
  ```
  DIGITALOCEAN_API_TOKEN=dop_v1_xxx
  SUPABASE_URL=https://xxx.supabase.co
  SUPABASE_KEY=eyJxxx
  NEXT_PUBLIC_API_URL=http://localhost:3000
  ```
- [ ] Create `.env.production` (production - set in App Platform)
- [ ] Create `.gitignore` entries
  ```
  .env
  .env.local
  .env.*.local
  node_modules/
  ```

---

## Phase 2: Backend Implementation (Days 3-5)

### 2.1 Provisioning API Setup
- [ ] Create `provisioning-api/` directory structure
  ```
  provisioning-api/
  ├── server.js          # Main Express app
  ├── package.json
  ├── routes/
  │   ├── provision.js   # POST /api/provision-instance
  │   ├── instances.js   # GET /api/instance/:id
  │   └── health.js      # GET /health
  ├── services/
  │   ├── digitalocean.js # DO API wrapper
  │   └── database.js    # Supabase wrapper
  ├── middleware/
  │   ├── auth.js        # JWT verification
  │   └── validation.js  # Request validation
  └── .env.example
  ```

### 2.2 Express Server Implementation
- [ ] Install dependencies
  ```bash
  cd provisioning-api
  npm init -y
  npm install express dotenv @supabase/supabase-js node-fetch zod cors
  ```
- [ ] Create `server.js` with:
  - Express app initialization
  - CORS middleware
  - Error handling middleware
  - Health check endpoint
  - JSON body parser
- [ ] Implement routes:
  - `POST /api/provision-instance` - Create new customer instance
  - `GET /api/instance/:customerId` - Check instance status
  - `DELETE /api/instance/:customerId` - Cleanup (future)
  - `GET /health` - Health check

### 2.3 DigitalOcean Integration (`services/digitalocean.js`)
- [ ] Create DO API wrapper with functions:
  - `createApp(appSpec)` - Create App Platform app
  - `getApp(appId)` - Retrieve app status
  - `deleteApp(appId)` - Delete customer app
  - `updateEnv(appId, envs)` - Update environment variables
- [ ] Handle API errors gracefully
- [ ] Implement retry logic for transient failures
- [ ] Log all API calls for debugging

### 2.4 Database Integration (`services/database.js`)
- [ ] Create Supabase client wrapper
- [ ] Implement functions:
  - `createCustomer(data)` - Insert new customer
  - `getCustomer(id)` - Fetch customer
  - `updateCustomer(id, data)` - Update customer status
  - `getCustomerByEmail(email)` - Find by email
  - `logAction(customerId, action, details)` - Audit logging
- [ ] Add data validation with Zod schemas
- [ ] Handle database constraints

### 2.5 Request Validation
- [ ] Create Zod schemas:
  - `provisionRequestSchema` - Validate onboarding form
  - `environmentSchema` - Validate API keys format
- [ ] Implement validation middleware
- [ ] Return detailed error messages

### 2.6 Testing (Local)
- [ ] Test all endpoints with curl/Postman
  ```bash
  curl -X POST http://localhost:3000/api/provision-instance \
    -H "Content-Type: application/json" \
    -d '{"customerName":"Test","email":"test@example.com",...}'
  ```
- [ ] Test error handling
- [ ] Test with invalid API keys
- [ ] Verify database inserts

---

## Phase 3: Frontend Implementation (Days 6-8)

### 3.1 Next.js Project Setup
- [ ] Create Next.js project
  ```bash
  npx create-next-app@latest openclaw-web --typescript --tailwind
  ```
- [ ] Directory structure
  ```
  openclaw-web/
  ├── app/
  │   ├── layout.tsx
  │   ├── page.tsx           # Landing page
  │   └── onboard/
  │       └── page.tsx       # Onboarding form
  ├── components/
  │   ├── OnboardingForm.tsx
  │   ├── StatusModal.tsx
  │   └── Header.tsx
  ├── lib/
  │   ├── api.ts            # API client
  │   └── validation.ts     # Frontend validation
  └── .env.local
  ```

### 3.2 Landing Page
- [ ] Create `app/page.tsx`
  - Hero section with value proposition
  - Feature highlights
  - Pricing table
  - CTA button → `/onboard`
  - FAQ section
- [ ] Add branding/styling
- [ ] Mobile responsive design

### 3.3 Onboarding Form (`components/OnboardingForm.tsx`)
- [ ] Form fields:
  - Company/Bot Name (required)
  - Email (required, validated)
  - Anthropic API Key (required, hidden)
  - Telegram Bot Token (required, hidden)
  - Telegram Chat ID (optional)
  - Terms of service checkbox
- [ ] Client-side validation with Zod
- [ ] Error messages for invalid inputs
- [ ] Loading state during submission
- [ ] Success modal with:
  - Confirmation message
  - Customer ID
  - Endpoint URL
  - Next steps instruction

### 3.4 API Client (`lib/api.ts`)
- [ ] Create typed API wrapper
  ```typescript
  export async function provisionInstance(data: ProvisionRequest) {
    const response = await fetch('/api/provision-instance', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    return response.json();
  }
  ```
- [ ] Handle errors gracefully
- [ ] Type all requests/responses

### 3.5 Backend Proxy Endpoint (Next.js API Route)
- [ ] Create `app/api/provision-instance/route.ts`
  - Proxy requests to Express backend
  - Add authentication (later)
  - Rate limiting (later)
- [ ] Create `app/api/instance/[id]/route.ts`
  - Get instance status

### 3.6 Testing
- [ ] Manual form testing
- [ ] Test all validation errors
- [ ] Test network errors
- [ ] Test success flow
- [ ] Cross-browser testing (Chrome, Safari, Firefox)
- [ ] Mobile testing

---

## Phase 4: Container & Deployment (Days 9-10)

### 4.1 Push Container Image
- [ ] Build openclaw Docker image
  ```bash
  docker build -t openclaw:latest .
  docker tag openclaw:latest registry.digitalocean.com/seobinary-openclaw/openclaw:latest
  docker login registry.digitalocean.com
  docker push registry.digitalocean.com/seobinary-openclaw/openclaw:latest
  ```
- [ ] Verify image in registry
- [ ] Test running locally:
  ```bash
  docker run -e ANTHROPIC_API_KEY=xxx \
    -e TELEGRAM_BOT_TOKEN=xxx \
    -p 18789:18789 \
    registry.digitalocean.com/seobinary-openclaw/openclaw:latest
  ```

### 4.2 Deploy Backend API to App Platform
- [ ] Create `app-platform-api.yaml`
  ```yaml
  name: openclaw-provisioning-api
  services:
    - name: api
      source_dir: ./provisioning-api
      build_command: npm install
      run_command: node server.js
      envs:
        - key: DIGITALOCEAN_API_TOKEN
          scope: RUN_TIME
          type: SECRET
        - key: SUPABASE_URL
          scope: RUN_TIME
        - key: SUPABASE_KEY
          scope: RUN_TIME
          type: SECRET
        - key: NODE_ENV
          value: production
      http_port: 3000
      instance_count: 1
      instance_size_slug: basic-xs
  ```
- [ ] Deploy: `doctl apps create --spec app-platform-api.yaml`
- [ ] Verify health endpoint: `curl https://api.yourdomain.com/health`

### 4.3 Deploy Frontend to App Platform
- [ ] Create `app-platform-web.yaml`
  ```yaml
  name: openclaw-web
  static_sites:
    - name: web
      source_dir: ./openclaw-web
      build_command: npm run build
      output_dir: out
  envs:
    - key: NEXT_PUBLIC_API_URL
      value: https://api.yourdomain.com
  ```
- [ ] Deploy: `doctl apps create --spec app-platform-web.yaml`
- [ ] Verify frontend loads

### 4.4 Domain Configuration
- [ ] Add custom domains to App Platform apps
  - Frontend: `yourdomain.com`, `www.yourdomain.com`
  - API: `api.yourdomain.com`
- [ ] Verify SSL certificates auto-generated
- [ ] Test HTTPS on all domains

---

## Phase 5: Integration Testing (Days 11-12)

### 5.1 End-to-End Flow Testing
- [ ] Test complete provisioning flow:
  1. Visit website
  2. Fill onboarding form
  3. Submit form
  4. Verify DB entry created
  5. Verify App Platform app created
  6. Wait for app to be ready
  7. Verify customer endpoint works
  8. Test receiving Telegram messages

### 5.2 Error Scenarios
- [ ] Test invalid API keys
- [ ] Test duplicate email registration
- [ ] Test App Platform API failures
- [ ] Test network timeouts
- [ ] Test database errors

### 5.3 Performance Testing
- [ ] Measure provisioning time (should be 2-3 minutes)
- [ ] Load test form submission (simulate 10 concurrent users)
- [ ] Monitor App Platform resource usage

### 5.4 Security Testing
- [ ] Verify API keys not exposed in logs
- [ ] Verify HTTPS on all endpoints
- [ ] Test CORS configuration
- [ ] Test input validation (XSS, SQL injection)
- [ ] Verify secrets in environment variables

---

## Phase 6: Production Hardening (Days 13-14)

### 6.1 Monitoring & Logging
- [ ] Set up DigitalOcean monitoring
  - API uptime alerts
  - Error rate alerts
  - Database query monitoring
- [ ] Add structured logging
  - Log all provisioning attempts
  - Log errors with context
  - Log API calls to DO

### 6.2 Rate Limiting
- [ ] Add rate limiting to provisioning endpoint
  - Max 5 requests per email per hour
  - Max 100 total requests per hour per IP
- [ ] Return 429 status on limit exceeded

### 6.3 Email Notifications
- [ ] Add email service (SendGrid/Resend)
- [ ] Send confirmation email when instance ready
- [ ] Send onboarding instructions
- [ ] Send deployment failed email

### 6.4 Customer Dashboard (MVP)
- [ ] Create simple dashboard at `/dashboard/{customerId}`
  - Show instance status
  - Show endpoint URL
  - Show creation date
  - Button to view instance
  - Button to manage (future)

### 6.5 Backup Strategy
- [ ] Enable Supabase automated backups
- [ ] Test restore procedure
- [ ] Document backup/restore process

---

## Phase 7: Launch Preparation (Days 15)

### 7.1 Documentation
- [ ] Create README with:
  - Project overview
  - Architecture diagram
  - Setup instructions
  - API documentation
  - Customer onboarding guide
- [ ] Create user guide for customers
- [ ] Create admin guide for you
- [ ] Document API endpoints

### 7.2 Runbook
- [ ] Document common issues:
  - Instance provisioning fails
  - Customer loses access
  - Bot stops responding
- [ ] Document troubleshooting steps
- [ ] Document escalation procedures

### 7.3 Cost Monitoring
- [ ] Set up billing alerts in DigitalOcean
- [ ] Calculate per-customer costs
- [ ] Verify pricing model profitability
- [ ] Monitor unusual usage spikes

### 7.4 Go-Live Checklist
- [ ] All tests passing
- [ ] No console errors
- [ ] HTTPS working
- [ ] Email notifications working
- [ ] Monitoring alerts configured
- [ ] Backup tested
- [ ] Documentation complete
- [ ] Team trained (if applicable)

---

## File Structure (Final)

```
seobinary-openclaw-service/
├── Dockerfile                          # openclaw service container
├── package.json
├── src/
│   └── ... (existing openclaw code)
│
├── provisioning-api/                   # Backend API
│   ├── server.js
│   ├── package.json
│   ├── routes/
│   │   ├── provision.js
│   │   ├── instances.js
│   │   └── health.js
│   ├── services/
│   │   ├── digitalocean.js
│   │   └── database.js
│   ├── middleware/
│   │   ├── auth.js
│   │   └── validation.js
│   └── .env.example
│
├── openclaw-web/                       # Frontend
│   ├── app/
│   │   ├── page.tsx
│   │   ├── onboard/
│   │   │   └── page.tsx
│   │   └── api/
│   │       └── ... (proxy routes)
│   ├── components/
│   │   └── OnboardingForm.tsx
│   ├── lib/
│   │   └── api.ts
│   └── package.json
│
├── plan.md                             # This file
├── DEPLOYMENT.md                       # Deployment guide
├── API.md                              # API documentation
└── .env.example                        # Environment template
```

---

## Environment Variables (Template)

### Development (`.env.local`)
```
# DigitalOcean
DIGITALOCEAN_API_TOKEN=dop_v1_xxxxx
DIGITALOCEAN_REGISTRY_URL=registry.digitalocean.com/seobinary-openclaw

# Database
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJxxxxx

# API
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### Production (Set in App Platform)
```
DIGITALOCEAN_API_TOKEN=dop_v1_xxxxx (SECRET)
SUPABASE_URL=https://xxxxx.supabase.co
SUPABASE_KEY=eyJxxxxx (SECRET)
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
SENDGRID_API_KEY=SG.xxxxx (SECRET, if using email)
```

---

## Key Decisions Made

| Decision | Rationale |
|----------|-----------|
| **App Platform** | Faster to market than Kubernetes, simpler operations |
| **Supabase** | Managed PostgreSQL, free tier sufficient for MVP |
| **Next.js** | Full-stack, faster development, built-in API routes |
| **Express.js** | Simple, proven, easy to deploy separately |
| **Separate backend** | Can scale independently, cleaner separation of concerns |

---

## Success Metrics

- [ ] Form submission to instance ready in < 3 minutes
- [ ] 99.9% provisioning success rate
- [ ] Zero customer data leaks
- [ ] < 100ms API response times
- [ ] < 1% error rate on provisioning

---

## Post-Launch (Next Phase)

- [ ] Add payment processing (Stripe)
- [ ] Implement usage tracking/billing
- [ ] Add customer dashboard features (logs, settings)
- [ ] Implement auto-scaling rules
- [ ] Add backup & disaster recovery
- [ ] Migrate to Kubernetes for scale
- [ ] Add analytics dashboard

---

## Questions & Notes

**Q: How do customers pay?**
A: Future phase - integrate Stripe after MVP validation

**Q: Can customers update credentials?**
A: Future feature - add dashboard settings page

**Q: What if provisioning fails?**
A: Send email alert, retry logic built in, manual intervention documented

**Q: How to handle customer support?**
A: Future - add status page, support email, Discord community

---

## Timeline Summary

| Phase | Duration | Status |
|-------|----------|--------|
| 1. Setup | Days 1-2 | Planning |
| 2. Backend | Days 3-5 | Planning |
| 3. Frontend | Days 6-8 | Planning |
| 4. Deployment | Days 9-10 | Planning |
| 5. Testing | Days 11-12 | Planning |
| 6. Hardening | Days 13-14 | Planning |
| 7. Launch | Day 15 | Planning |
| **Total** | **15 days** | **Planning** |

---

**Last Updated**: 2026-02-08
**Status**: Ready for implementation
