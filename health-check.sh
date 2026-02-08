#!/bin/bash

# OpenClaw Health Check Script
# Run daily/weekly to verify deployment health
# Usage: ./health-check.sh

set -e

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# Configuration
API_DOMAIN="${API_DOMAIN:-api.yourdomain.com}"
WEB_DOMAIN="${WEB_DOMAIN:-yourdomain.com}"

# Load .env if exists
if [ -f .env.production ]; then
  export $(cat .env.production | grep -v '^#' | xargs)
fi

# Counters
PASSED=0
FAILED=0

# Functions
pass() {
  echo -e "${GREEN}✓${NC} $1"
  ((PASSED++))
}

fail() {
  echo -e "${RED}✗${NC} $1"
  ((FAILED++))
}

warn() {
  echo -e "${YELLOW}⚠${NC} $1"
}

section() {
  echo ""
  echo -e "${BLUE}→ $1${NC}"
}

# Start
echo "======================================"
echo "OpenClaw Health Check"
echo "======================================"
echo "Timestamp: $(date)"
echo ""

# 1. Check CLI Tools
section "Prerequisites"

if command -v doctl &> /dev/null; then
  pass "doctl installed"
else
  fail "doctl not found"
fi

if command -v curl &> /dev/null; then
  pass "curl installed"
else
  fail "curl not found"
fi

# 2. Check Authentication
section "Authentication"

if doctl auth list 2>/dev/null | grep -q authenticated; then
  pass "doctl authenticated"
else
  fail "doctl not authenticated"
fi

# 3. Check Apps Exist
section "App Deployment"

API_ID=$(doctl apps list --format name,id --no-header 2>/dev/null | grep provisioning-api | awk '{print $NF}' || echo "")
WEB_ID=$(doctl apps list --format name,id --no-header 2>/dev/null | grep "^openclaw-web " | awk '{print $NF}' || echo "")

if [ ! -z "$API_ID" ]; then
  pass "API app found: $API_ID"
else
  fail "API app not found"
fi

if [ ! -z "$WEB_ID" ]; then
  pass "Web app found: $WEB_ID"
else
  fail "Web app not found"
fi

# 4. Check App Status
section "App Status"

if [ ! -z "$API_ID" ]; then
  API_STATUS=$(doctl apps get $API_ID --format status --no-header 2>/dev/null || echo "ERROR")
  if [ "$API_STATUS" = "ACTIVE" ]; then
    pass "API app status: ACTIVE"
  else
    fail "API app status: $API_STATUS (expected ACTIVE)"
  fi
fi

if [ ! -z "$WEB_ID" ]; then
  WEB_STATUS=$(doctl apps get $WEB_ID --format status --no-header 2>/dev/null || echo "ERROR")
  if [ "$WEB_STATUS" = "ACTIVE" ]; then
    pass "Web app status: ACTIVE"
  else
    fail "Web app status: $WEB_STATUS (expected ACTIVE)"
  fi
fi

# 5. Check Endpoints
section "Endpoint Health"

# API Health
if curl -s https://$API_DOMAIN/health 2>/dev/null | grep -q '"status"'; then
  pass "API health endpoint responding"
else
  fail "API health endpoint not responding (curl https://$API_DOMAIN/health)"
fi

# Web Health
if curl -s https://$WEB_DOMAIN -L 2>/dev/null | grep -q -i "html\|doctype"; then
  pass "Web page loading"
else
  fail "Web page not loading (curl https://$WEB_DOMAIN)"
fi

# 6. Check DNS
section "DNS Resolution"

if nslookup $API_DOMAIN &>/dev/null; then
  API_IP=$(nslookup $API_DOMAIN 2>/dev/null | grep "Address:" | tail -1 | awk '{print $2}')
  pass "API domain resolves: $API_IP"
else
  fail "API domain does not resolve"
fi

if nslookup $WEB_DOMAIN &>/dev/null; then
  WEB_IP=$(nslookup $WEB_DOMAIN 2>/dev/null | grep "Address:" | tail -1 | awk '{print $2}')
  pass "Web domain resolves: $WEB_IP"
else
  fail "Web domain does not resolve"
fi

# 7. Check SSL Certificates
section "SSL Certificates"

if echo | openssl s_client -servername $API_DOMAIN -connect $API_DOMAIN:443 2>/dev/null | grep -q "Verify return code: 0 (ok)"; then
  pass "API SSL certificate valid"
else
  warn "API SSL certificate may have issues (openssl verify)"
fi

if echo | openssl s_client -servername $WEB_DOMAIN -connect $WEB_DOMAIN:443 2>/dev/null | grep -q "Verify return code: 0 (ok)"; then
  pass "Web SSL certificate valid"
else
  warn "Web SSL certificate may have issues"
fi

# 8. Check Recent Logs for Errors
section "Recent Logs"

if [ ! -z "$API_ID" ]; then
  ERROR_COUNT=$(doctl apps logs $API_ID 2>/dev/null | grep -i "error\|failed\|exception" | wc -l || echo "0")
  if [ "$ERROR_COUNT" -eq 0 ]; then
    pass "API logs: no errors in recent entries"
  else
    warn "API logs: $ERROR_COUNT recent error entries"
  fi
fi

if [ ! -z "$WEB_ID" ]; then
  ERROR_COUNT=$(doctl apps logs $WEB_ID 2>/dev/null | grep -i "error\|failed\|exception" | wc -l || echo "0")
  if [ "$ERROR_COUNT" -eq 0 ]; then
    pass "Web logs: no errors in recent entries"
  else
    warn "Web logs: $ERROR_COUNT recent error entries"
  fi
fi

# 9. Check Deployments
section "Recent Deployments"

if [ ! -z "$API_ID" ]; then
  LAST_DEPLOY=$(doctl apps list-deployments $API_ID --format status,created_at --no-header 2>/dev/null | head -1)
  pass "API last deployment: $LAST_DEPLOY"
fi

if [ ! -z "$WEB_ID" ]; then
  LAST_DEPLOY=$(doctl apps list-deployments $WEB_ID --format status,created_at --no-header 2>/dev/null | head -1)
  pass "Web last deployment: $LAST_DEPLOY"
fi

# 10. Check Domain Mappings
section "Domain Mappings"

if [ ! -z "$API_ID" ]; then
  DOMAINS=$(doctl apps list-domain-mappings $API_ID --format domain --no-header 2>/dev/null | tr '\n' ',' | sed 's/,$//')
  if [ ! -z "$DOMAINS" ]; then
    pass "API domains: $DOMAINS"
  else
    warn "API has no domain mappings"
  fi
fi

if [ ! -z "$WEB_ID" ]; then
  DOMAINS=$(doctl apps list-domain-mappings $WEB_ID --format domain --no-header 2>/dev/null | tr '\n' ',' | sed 's/,$//')
  if [ ! -z "$DOMAINS" ]; then
    pass "Web domains: $DOMAINS"
  else
    warn "Web has no domain mappings"
  fi
fi

# 11. Check Environment Variables
section "Environment Configuration"

if [ ! -z "$API_ID" ]; then
  ENV_COUNT=$(doctl apps get $API_ID --format envs --no-header 2>/dev/null | tr ',' '\n' | wc -l)
  pass "API environment variables set: $ENV_COUNT"
fi

if [ ! -z "$WEB_ID" ]; then
  ENV_COUNT=$(doctl apps get $WEB_ID --format envs --no-header 2>/dev/null | tr ',' '\n' | wc -l)
  pass "Web environment variables set: $ENV_COUNT"
fi

# 12. Check Database (if possible)
section "Database Connectivity"

if [ ! -z "$SUPABASE_URL" ] && [ ! -z "$SUPABASE_KEY" ]; then
  if curl -s "$SUPABASE_URL/rest/v1/" \
    -H "apikey: $SUPABASE_KEY" \
    -H "Authorization: Bearer $SUPABASE_KEY" 2>/dev/null | grep -q "OpenAPI"; then
    pass "Supabase connectivity verified"
  else
    fail "Supabase connectivity failed"
  fi
else
  warn "Supabase credentials not set in environment"
fi

# Summary
echo ""
echo "======================================"
echo "Health Check Summary"
echo "======================================"
echo -e "${GREEN}Passed: $PASSED${NC}"
echo -e "${RED}Failed: $FAILED${NC}"
echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}✓ All checks passed!${NC}"
  exit 0
else
  echo -e "${RED}✗ $FAILED check(s) failed${NC}"
  echo ""
  echo "Troubleshooting:"
  echo "1. Check DEPLOYMENT.md > Troubleshooting section"
  echo "2. Review recent logs: doctl apps logs <APP_ID> --follow"
  echo "3. Verify environment variables: doctl apps get <APP_ID>"
  echo "4. Check status: doctl apps list"
  exit 1
fi
