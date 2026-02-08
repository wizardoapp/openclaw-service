# Provisioning API Testing Guide

Complete guide for testing the OpenClaw provisioning API locally and in production.

## Local Development Testing

### Prerequisites

1. Node.js >= 18 installed
2. `.env` file configured with valid credentials
3. Supabase database initialized with schema from `setup-db.sql`

### Start Development Server

```bash
cd provisioning-api
npm install
npm run dev
```

Server will start on `http://localhost:3000`

## Testing Endpoints

### 1. Health Check Endpoint

Test the server is running and healthy:

```bash
curl -X GET http://localhost:3000/health | jq
```

Expected response:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-02-08T10:30:00Z",
  "uptime": 42.5,
  "environment": "development"
}
```

### 2. Provision Instance Endpoint

#### Test: Valid Request

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test Company",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-v0-xxxxxxxxxxxxxxxxxxxx",
    "telegramBotToken": "123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi",
    "telegramChatId": "987654321",
    "termsAccepted": true
  }' | jq
```

Expected response (201):
```json
{
  "success": true,
  "customerId": "customer-abc123-def456",
  "appId": "do-app-xyz789",
  "endpoint": "https://openclaw-customer-abc123-def456.ondigitalocean.app",
  "message": "Instance provisioning started. App will be ready in 2-3 minutes."
}
```

#### Test: Invalid Email

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test",
    "email": "invalid-email",
    "anthropicApiKey": "sk-ant-xxx",
    "telegramBotToken": "123456:ABC",
    "termsAccepted": true
  }' | jq
```

Expected response (400):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "email": "Invalid email address"
  }
}
```

#### Test: Missing Required Field

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test",
    "email": "test@example.com"
  }' | jq
```

Expected response (400):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "anthropicApiKey": "Anthropic API key is required",
    "telegramBotToken": "Telegram bot token is required",
    "termsAccepted": "Terms of service must be accepted"
  }
}
```

#### Test: Short Customer Name

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "A",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-xxx",
    "telegramBotToken": "123456:ABC",
    "termsAccepted": true
  }' | jq
```

Expected response (400):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "customerName": "Customer name must be at least 2 characters"
  }
}
```

#### Test: Duplicate Email

Create instance, then try to create another with same email:

```bash
# First request succeeds
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Company 1",
    "email": "duplicate@example.com",
    "anthropicApiKey": "sk-ant-xxx",
    "telegramBotToken": "123456:ABC",
    "termsAccepted": true
  }' | jq

# Second request fails
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Company 2",
    "email": "duplicate@example.com",
    "anthropicApiKey": "sk-ant-yyy",
    "telegramBotToken": "789012:DEF",
    "termsAccepted": true
  }' | jq
```

Expected second response (409):
```json
{
  "success": false,
  "error": "Email already registered"
}
```

### 3. Get Instance Status Endpoint

#### Test: Valid Customer ID

```bash
# Use a customerId from successful provision response
curl -X GET http://localhost:3000/api/instance/customer-abc123-def456 | jq
```

Expected response (200):
```json
{
  "success": true,
  "data": {
    "id": "customer-abc123-def456",
    "name": "Test Company",
    "status": "active",
    "endpoint": "https://openclaw-customer-abc123-def456.ondigitalocean.app",
    "appId": "do-app-xyz789",
    "live_url": "https://openclaw-customer-abc123-def456.ondigitalocean.app",
    "created_at": "2024-02-08T10:00:00Z",
    "updated_at": "2024-02-08T10:15:00Z"
  }
}
```

#### Test: Non-existent Customer

```bash
curl -X GET http://localhost:3000/api/instance/customer-nonexistent | jq
```

Expected response (404):
```json
{
  "success": false,
  "error": "Customer not found"
}
```

#### Test: Invalid Customer ID

```bash
curl -X GET http://localhost:3000/api/instance/ | jq
curl -X GET http://localhost:3000/api/instance/123 | jq  # Valid format but non-existent
```

Expected response: 404

### 4. Delete Instance Endpoint

#### Test: Delete Valid Customer

```bash
curl -X DELETE http://localhost:3000/api/instance/customer-abc123-def456 | jq
```

Expected response (200):
```json
{
  "success": true,
  "message": "Instance deleted successfully"
}
```

#### Test: Verify Deletion

After deletion, status should return 404:

```bash
curl -X GET http://localhost:3000/api/instance/customer-abc123-def456 | jq
```

Expected response (404):
```json
{
  "success": false,
  "error": "Customer not found"
}
```

#### Test: Delete Non-existent Customer

```bash
curl -X DELETE http://localhost:3000/api/instance/customer-nonexistent | jq
```

Expected response (404):
```json
{
  "success": false,
  "error": "Customer not found"
}
```

## Database Verification

Check that operations are being logged in the database:

### Check Created Customers

```sql
-- Run in Supabase SQL Editor
SELECT id, name, email, status, created_at FROM customers ORDER BY created_at DESC LIMIT 10;
```

### Check Audit Logs

```sql
-- Run in Supabase SQL Editor
SELECT customer_id, action, status, error_message, created_at
FROM audit_log
ORDER BY created_at DESC
LIMIT 20;
```

### Check Duplicate Email Prevention

```sql
-- This should have only one row if duplicate prevention works
SELECT email, COUNT(*) as count FROM customers GROUP BY email HAVING COUNT(*) > 1;
```

## Performance Testing

### Test Response Times

```bash
# Health check timing
time curl -s http://localhost:3000/health > /dev/null

# Provision timing (will vary based on DO API)
time curl -s -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{...}' > /dev/null

# Status check timing
time curl -s http://localhost:3000/api/instance/customer-xxx > /dev/null
```

### Load Testing

Use Apache Bench or similar tool:

```bash
# Health check load test
ab -n 100 -c 10 http://localhost:3000/health

# Note: Don't load test provision endpoint without proper API limits
```

## CORS Testing

Test CORS headers from different origins:

```bash
# From localhost:3000 (should work)
curl -H "Origin: http://localhost:3000" \
  -H "Access-Control-Request-Method: POST" \
  -H "Access-Control-Request-Headers: Content-Type" \
  -X OPTIONS http://localhost:3000/api/provision-instance -v

# From unauthorized origin (should fail)
curl -H "Origin: http://evil.com" \
  -H "Access-Control-Request-Method: POST" \
  -X OPTIONS http://localhost:3000/api/provision-instance -v
```

## Error Scenario Testing

### Test Network Failure Recovery

The API has retry logic for transient failures. To test:

1. Start the server normally
2. Temporarily disconnect network or block API calls
3. Make a request - it should retry 3 times then fail gracefully
4. Check logs for retry attempts

### Test Invalid Credentials

Provide wrong DigitalOcean token:

```bash
# In .env
DIGITALOCEAN_API_TOKEN=dop_v1_invalid_token
```

Then provision a new instance - should fail with clear error message.

### Test Database Connection Failure

Stop Supabase or disconnect database:

```bash
# In .env
SUPABASE_URL=https://invalid.supabase.co
```

Provision should fail gracefully with proper error handling.

## Logging Verification

Check logs for proper structured logging format:

```bash
# Watch logs in real-time
npm run dev 2>&1 | jq .

# Each log line should be valid JSON with:
# - timestamp
# - level (DEBUG, INFO, WARN, ERROR)
# - message
# - context fields (customerId, error, etc)
```

Example log line:
```json
{
  "timestamp": "2024-02-08T10:30:45.123Z",
  "level": "INFO",
  "message": "Customer created successfully",
  "customerId": "customer-abc123",
  "email": "test@example.com"
}
```

## Environment Variable Testing

### Test Missing Required Variables

Remove `DIGITALOCEAN_API_TOKEN` from `.env` and start server:

```bash
# Should fail with clear error
npm run dev
# Output: Error: Missing required environment variable: DIGITALOCEAN_API_TOKEN
# Exit code: 1
```

### Test Log Level Configuration

```bash
# Set different log levels and verify output
LOG_LEVEL=debug npm run dev    # Shows all logs
LOG_LEVEL=error npm run dev    # Shows only errors
LOG_LEVEL=info npm run dev     # Default level
```

## Testing Checklist

- [ ] Health endpoint returns 200 and valid JSON
- [ ] Valid provision request creates customer and app
- [ ] Invalid email rejected with proper error
- [ ] Missing required fields rejected
- [ ] Duplicate email rejected with 409 status
- [ ] Get status returns customer data
- [ ] Non-existent customer returns 404
- [ ] Delete removes customer and marks as deleted
- [ ] All operations logged to audit_log table
- [ ] CORS allows localhost:3000
- [ ] CORS rejects unauthorized origins
- [ ] Network errors retry automatically
- [ ] Structured logging in JSON format
- [ ] Error responses include helpful messages
- [ ] Response times are reasonable (<1s for health, <5s for provision)

## Production Testing

### Pre-deployment Checklist

- [ ] Test with real DigitalOcean account
- [ ] Test with production Supabase database
- [ ] Verify all credentials are correct
- [ ] Test with correct CORS origins
- [ ] Run health check endpoint
- [ ] Monitor logs during test provisioning
- [ ] Verify customer can access provisioned app
- [ ] Test instance deletion and cleanup
- [ ] Verify audit logs are created

### Staging Environment

Before deploying to production:

1. Deploy to staging environment on DigitalOcean
2. Run all tests against staging
3. Verify database is isolated
4. Verify logs are being captured
5. Monitor error rates and performance

### Monitoring Post-Deployment

1. Watch error rate (should be <1%)
2. Monitor API response times
3. Check provision success rate (should be >99%)
4. Verify audit logs are being created
5. Monitor DigitalOcean API quota usage
