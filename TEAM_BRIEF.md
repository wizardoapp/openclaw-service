# OpenClaw SaaS Platform - Team Implementation Brief

## Executive Summary

We're building a **SaaS provisioning platform** where customers sign up on a website and automatically get their own isolated OpenClaw instance deployed to DigitalOcean App Platform.

**Timeline**: 15 days to production
**Status**: Ready to start
**Team Size**: 2-3 developers recommended

---

## The Problem We're Solving

Currently: One OpenClaw instance per deployment, manual management
Solution: Self-service portal where customers deploy their own instances instantly

---

## What We're Building

### Customer Experience
```
Customer visits website
         ↓
Fills out onboarding form (company name, API keys, bot token)
         ↓
Clicks "Deploy"
         ↓
Gets unique endpoint URL (e.g., customer-123.yourdomain.com)
         ↓
Their OpenClaw instance is running in 2-3 minutes
         ↓
Automatic Telegram notifications begin
```

### Technical Stack
- **Frontend**: Next.js + Ant Design (TypeScript)
- **Backend**: Node.js Express API
- **Database**: Supabase (PostgreSQL)
- **Deployment**: DigitalOcean App Platform
- **Containers**: Docker (existing openclaw image)

---

## 15-Day Breakdown

### Week 1: Foundation

| Day | Task | Owner | Deliverable |
|-----|------|-------|-------------|
| **1-2** | Infra Setup | DevOps | DO API token, Container Registry, Supabase DB |
| **3-5** | Backend API | Backend Dev | Provisioning API on Express, DB integration |
| **6-8** | Frontend | Frontend Dev | Onboarding form, landing page, status flow |

### Week 2: Launch

| Day | Task | Owner | Deliverable |
|-----|------|-------|-------------|
| **9-10** | Deployment | DevOps | Push containers, deploy to App Platform |
| **11-12** | Testing | QA/Full Team | E2E testing, error scenarios, security checks |
| **13-14** | Hardening | Backend Dev | Monitoring, rate limiting, email alerts |
| **15** | Launch | All | Go live! 🚀 |

---

## Critical Path

```
DO Setup → Supabase Schema → Backend API → Frontend → Deployment → Testing → Live
   (2d)        (1d)            (3d)        (3d)        (2d)         (2d)    (1d)
```

**Critical items (cannot be parallelized)**:
1. DO API token (blocks everything)
2. Backend API basic structure (blocks frontend integration)
3. Database schema (blocks both backend and testing)

---

## Team Responsibilities

### Backend Developer (3-4 days focused work)
- [ ] Create Express provisioning API
- [ ] Integrate DigitalOcean App Platform API
- [ ] Connect to Supabase database
- [ ] Implement validation & error handling
- [ ] Add monitoring/logging
- **Deliverable**: `/api/provision-instance` endpoint working

### Frontend Developer (3-4 days focused work)
- [ ] Create Next.js onboarding website
- [ ] Build signup form with validation
- [ ] Success modal with customer details
- [ ] Connect to backend API
- [ ] Mobile responsive design
- **Deliverable**: Full onboarding flow working end-to-end

### DevOps/Infrastructure (2-3 days)
- [ ] DigitalOcean setup (API token, registry, domains)
- [ ] Supabase database creation + schema
- [ ] Deploy apps to App Platform
- [ ] Configure SSL/domains
- [ ] Monitoring setup
- **Deliverable**: All services deployed and accessible

### Optional: QA/Testing (2 days)
- [ ] End-to-end testing
- [ ] Error scenario testing
- [ ] Performance/load testing
- [ ] Security validation
- **Deliverable**: Test report, bug list

---

## Architecture Diagram

```
┌──────────────────────────────────────────────────────────┐
│                    Customer Website                      │
│              (Next.js @ yourdomain.com)                  │
│          - Landing page                                  │
│          - Onboarding form                               │
│          - Success confirmation                          │
└────────────────────┬─────────────────────────────────────┘
                     │ API call
                     ▼
┌──────────────────────────────────────────────────────────┐
│          Provisioning API Backend                        │
│          (Node.js @ api.yourdomain.com)                  │
│  - Validates form input                                  │
│  - Calls DO App Platform API                            │
│  - Stores customer in Supabase                          │
│  - Returns endpoint URL                                 │
└────────────────────┬─────────────────────────────────────┘
                     │ Creates instance
                     ▼
┌──────────────────────────────────────────────────────────┐
│      DigitalOcean App Platform (per customer)            │
│  - Pulls openclaw image from registry                    │
│  - Runs with customer-specific env vars                 │
│  - Gets unique endpoint (customer-id.yourdomain.com)    │
│  - Auto-scales if needed                                │
└──────────────────────────────────────────────────────────┘
```

---

## Key Features for MVP

### ✅ In Scope (Days 1-15)
- Self-service onboarding form
- Automatic instance provisioning
- Email confirmation
- Customer dashboard (basic)
- Monitoring & alerting

### ⏭️ Out of Scope (Phase 2)
- Payment/Stripe integration
- Advanced dashboard features
- Usage-based billing
- Customer support portal
- Multi-user teams

---

## Success Criteria

| Metric | Target | Why It Matters |
|--------|--------|----------------|
| **Provisioning time** | < 3 minutes | Customer satisfaction |
| **Success rate** | > 99% | Product reliability |
| **API response time** | < 200ms | User experience |
| **Downtime** | < 1 hour/month | SLA credibility |
| **Cost per customer** | < $5/month | Unit economics |

---

## Risks & Mitigations

| Risk | Impact | Mitigation |
|------|--------|-----------|
| DO API rate limits | 🔴 High | Implement backoff/retry logic, contact DO support |
| App Platform scaling issues | 🔴 High | Load test early, start with small instances |
| Customer API key leaks | 🔴 High | Never log secrets, use env vars only, HTTPS everywhere |
| Database performance | 🟡 Medium | Add indexes, monitor query times, backup frequently |
| Stuck provisioning state | 🟡 Medium | Implement status checks, timeouts, admin override |
| Domain/SSL issues | 🟡 Medium | Test early, use DO managed certs, runbook prepared |

---

## Dependencies

### External Dependencies
- ✅ DigitalOcean account + API access
- ✅ Supabase account + DB
- ✅ Domain registered
- ✅ Docker image (openclaw) built and pushed

### Internal Dependencies
- ✅ Backend API must be working before frontend can test
- ✅ Database schema must exist before backend development
- ✅ Container Registry must have latest image before deployment

---

## Communication Plan

### Daily Standups
- **10:00 AM**: 15-min sync on blockers
- **Updates**: Slack channel #openclaw-launch

### Weekly Milestones
- **Friday 5 PM**: Weekly status review

### Critical Decisions
- Any architecture changes → team discussion
- Any scope changes → document in this brief

---

## Deployment Checklist

Before going live, confirm:

- [ ] All tests passing (unit + integration + E2E)
- [ ] No console errors or warnings
- [ ] HTTPS working on all domains
- [ ] Email notifications working
- [ ] Monitoring alerts configured
- [ ] Backup tested and restorable
- [ ] Documentation complete
- [ ] Team trained on support procedures
- [ ] Customer 1 successfully provisioned and verified
- [ ] Performance under load acceptable

---

## Support & Runbook

After launch, team should know:
- How to check instance status
- How to manually restart a customer's instance
- How to handle failed provisioning
- Who to contact for DigitalOcean issues
- Emergency contacts

**Runbook location**: `OPERATIONS.md` (to be created)

---

## Quick Reference

### Important URLs
- Landing page: `https://yourdomain.com`
- API: `https://api.yourdomain.com`
- Admin dashboard: `https://yourdomain.com/admin` (future)
- Supabase console: `https://app.supabase.com`
- DO console: `https://cloud.digitalocean.com`

### Key Files
- Main plan: `plan.md`
- This brief: `TEAM_BRIEF.md`
- API docs: `API.md` (TBD)
- Deployment guide: `DEPLOYMENT.md` (TBD)

### Credentials Location
- `.env.local` (development)
- App Platform dashboard (production)
- **NEVER commit secrets to git**

---

## Questions to Resolve

1. **Payment model**: Monthly subscription? Per-usage? Free tier?
2. **Support model**: Self-serve only? Email support? Discord?
3. **Scaling**: How many customers in first month? First year?
4. **Pricing**: $9/month? $29/month? $99/month?
5. **SLA**: What uptime % do we commit to?

---

## Next Steps

1. **Assign team members** to roles (Backend, Frontend, DevOps)
2. **Create shared Slack channel** (#openclaw-launch)
3. **Schedule kickoff meeting** tomorrow
4. **Get DigitalOcean API token** started
5. **Read full plan.md** for detailed implementation

---

## Questions?

- **Architecture question**: Refer to `plan.md` → Architecture section
- **Task details**: Refer to `plan.md` → specific phase
- **Timeline question**: See "15-Day Breakdown" above
- **In-depth technical**: Set up sync with backend/frontend leads

---

**Prepared**: 2026-02-08
**Status**: 🟢 Ready to kick off
**Estimate**: 15 days to production
