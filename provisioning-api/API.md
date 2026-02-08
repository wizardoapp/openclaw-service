# OpenClaw Provisioning API Documentation

Complete API reference for the OpenClaw provisioning backend service.

## Base URLs

- **Development**: `http://localhost:3000`
- **Production**: `https://api.yourdomain.com`

## Authentication

Currently, the API uses no authentication (suitable for MVP with trusted frontend). Future versions will implement:
- JWT token validation
- API key authentication
- Rate limiting per client

## Response Format

All responses follow a standard format:

### Success Response

```json
{
  "success": true,
  "data": { /* response data */ }
}
```

HTTP Status: 200, 201, or 204

### Error Response

```json
{
  "success": false,
  "error": "Human-readable error message",
  "details": { /* optional: validation errors */ }
}
```

HTTP Status: 400, 404, 409, 500, etc.

## Endpoints

### 1. Health Check

Check if the API is running and healthy.

```http
GET /health
```

#### Response

Status: `200 OK`

```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-02-08T10:30:00.000Z",
  "uptime": 3600.5,
  "environment": "production"
}
```

#### Use Cases

- Load balancer health checks
- Uptime monitoring
- Status page updates

---

### 2. Provision Instance

Create a new customer instance on DigitalOcean App Platform.

```http
POST /api/provision-instance
Content-Type: application/json
```

#### Request Body

```json
{
  "customerName": "ACME Corporation",
  "email": "admin@acme.com",
  "anthropicApiKey": "sk-ant-v0-...",
  "telegramBotToken": "123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi",
  "telegramChatId": "987654321",
  "termsAccepted": true
}
```

#### Request Parameters

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| customerName | string | Yes | Customer's company name, 2-255 chars |
| email | string | Yes | Unique email address (lowercase) |
| anthropicApiKey | string | Yes | Anthropic API key for the customer |
| telegramBotToken | string | Yes | Telegram bot token |
| telegramChatId | string | No | Telegram chat ID for notifications |
| termsAccepted | boolean | Yes | Must be true to proceed |

#### Response

Status: `201 Created`

```json
{
  "success": true,
  "customerId": "customer-550e8400-e29b-41d4-a716-446655440000",
  "appId": "do-app-abc123xyz789",
  "endpoint": "https://openclaw-customer-550e8400-e29b-41d4-a716-446655440000.ondigitalocean.app",
  "message": "Instance provisioning started. App will be ready in 2-3 minutes."
}
```

#### Error Responses

**Validation Error** - Status: `400 Bad Request`

```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "email": "Invalid email address",
    "customerName": "Customer name must be at least 2 characters"
  }
}
```

**Duplicate Email** - Status: `409 Conflict`

```json
{
  "success": false,
  "error": "Email already registered"
}
```

**Server Error** - Status: `500 Internal Server Error`

```json
{
  "success": false,
  "error": "Failed to create instance: DigitalOcean API error"
}
```

#### Timeline

1. **0-1 second**: Validate input and create database records
2. **1-5 seconds**: Create DigitalOcean App Platform app
3. **5-10 minutes**: App Platform builds and deploys
4. **10-15 minutes**: Customer app is accessible

#### Example cURL

```bash
curl -X POST https://api.yourdomain.com/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "My Company",
    "email": "admin@mycompany.com",
    "anthropicApiKey": "sk-ant-v0-xxxxxxxxxxxxx",
    "telegramBotToken": "123456789:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi",
    "termsAccepted": true
  }'
```

#### Example JavaScript

```javascript
const response = await fetch('https://api.yourdomain.com/api/provision-instance', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    customerName: 'My Company',
    email: 'admin@mycompany.com',
    anthropicApiKey: 'sk-ant-v0-xxx',
    telegramBotToken: '123456:ABC',
    termsAccepted: true
  })
});

const data = await response.json();
console.log(data.customerId); // "customer-xxx"
```

---

### 3. Get Instance Status

Retrieve current status of a provisioned instance.

```http
GET /api/instance/:customerId
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| customerId | string | Customer ID from provision response |

#### Response

Status: `200 OK`

```json
{
  "success": true,
  "data": {
    "id": "customer-550e8400-e29b-41d4-a716-446655440000",
    "name": "ACME Corporation",
    "status": "active",
    "endpoint": "https://openclaw-customer-550e8400-e29b-41d4-a716-446655440000.ondigitalocean.app",
    "appId": "do-app-abc123xyz789",
    "live_url": "https://openclaw-customer-550e8400-e29b-41d4-a716-446655440000.ondigitalocean.app",
    "created_at": "2024-02-08T10:00:00.000Z",
    "updated_at": "2024-02-08T10:15:00.000Z"
  }
}
```

#### Possible Statuses

| Status | Meaning |
|--------|---------|
| provisioning | App is being created on DigitalOcean |
| active | App is running and accessible |
| failed | Provisioning failed, check audit logs |
| deleted | Instance has been deleted |

#### Error Responses

**Not Found** - Status: `404 Not Found`

```json
{
  "success": false,
  "error": "Customer not found"
}
```

**Partial Failure** - Status: `200 OK` (with warning)

```json
{
  "success": true,
  "data": {
    "id": "customer-xxx",
    "status": "provisioning",
    "endpoint": "https://..."
  },
  "warning": "Real-time status unavailable"
}
```

#### Example cURL

```bash
curl https://api.yourdomain.com/api/instance/customer-550e8400-e29b-41d4-a716-446655440000
```

#### Example JavaScript

```javascript
const customerId = 'customer-550e8400-e29b-41d4-a716-446655440000';
const response = await fetch(
  `https://api.yourdomain.com/api/instance/${customerId}`
);
const data = await response.json();

if (data.success) {
  console.log(`Status: ${data.data.status}`);
  console.log(`Endpoint: ${data.data.endpoint}`);
}
```

---

### 4. Delete Instance

Remove a customer instance and clean up resources.

```http
DELETE /api/instance/:customerId
```

#### Path Parameters

| Parameter | Type | Description |
|-----------|------|-------------|
| customerId | string | Customer ID to delete |

#### Response

Status: `200 OK`

```json
{
  "success": true,
  "message": "Instance deleted successfully"
}
```

#### What Gets Deleted

1. DigitalOcean App Platform app (entire container)
2. All customer data in the app
3. Customer record marked as 'deleted' in database (not actually removed)

#### What Gets Preserved

- Audit logs (for compliance)
- Database record (soft delete, for recovery)
- Backups (if configured)

#### Error Responses

**Not Found** - Status: `404 Not Found`

```json
{
  "success": false,
  "error": "Customer not found"
}
```

**Deletion Failed** - Status: `500 Internal Server Error`

```json
{
  "success": false,
  "error": "Failed to delete instance"
}
```

#### Example cURL

```bash
curl -X DELETE https://api.yourdomain.com/api/instance/customer-550e8400-e29b-41d4-a716-446655440000
```

#### Example JavaScript

```javascript
const customerId = 'customer-550e8400-e29b-41d4-a716-446655440000';
const response = await fetch(
  `https://api.yourdomain.com/api/instance/${customerId}`,
  { method: 'DELETE' }
);
const data = await response.json();

if (data.success) {
  console.log('Instance deleted successfully');
}
```

---

## HTTP Status Codes

| Code | Meaning | Scenario |
|------|---------|----------|
| 200 | OK | Request succeeded |
| 201 | Created | Resource created successfully |
| 400 | Bad Request | Invalid input or validation error |
| 404 | Not Found | Customer doesn't exist |
| 409 | Conflict | Email already registered |
| 500 | Server Error | Internal server error |
| 503 | Service Unavailable | External API down |

---

## Error Codes & Messages

### Validation Errors (400)

```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "customerName": "Customer name must be at least 2 characters",
    "email": "Invalid email address",
    "anthropicApiKey": "Anthropic API key is required",
    "termsAccepted": "Terms of service must be accepted"
  }
}
```

### Not Found (404)

```json
{
  "success": false,
  "error": "Customer not found"
}
```

### Conflict (409)

```json
{
  "success": false,
  "error": "Email already registered"
}
```

### Server Error (500)

```json
{
  "success": false,
  "error": "Failed to create instance: DigitalOcean API error"
}
```

---

## Request Validation

All requests are validated against Zod schemas before processing.

### Provision Request Validation

| Field | Validation |
|-------|-----------|
| customerName | String, 2-255 chars |
| email | Valid email format, lowercase |
| anthropicApiKey | Non-empty string |
| telegramBotToken | Non-empty string |
| telegramChatId | String or null (optional) |
| termsAccepted | Must be true |

### Email Validation

- Must be valid email format
- Must be unique (not already registered)
- Automatically converted to lowercase

### API Key Validation

- Must not be empty
- No length restrictions (keys vary by service)
- Keys are stored as-is (no transformation)

---

## Rate Limiting

Currently: **No rate limiting** (MVP stage)

Future implementation:
- 5 provisions per email per hour
- 100 requests per IP per hour
- Returns `429 Too Many Requests`

---

## Timeouts

| Operation | Timeout | Notes |
|-----------|---------|-------|
| Health check | 5s | Should be instant |
| Provision | 10s | Includes DO API calls |
| Get status | 5s | Includes DO API calls |
| Delete | 10s | Includes DO cleanup |

---

## Database Audit Logging

All operations are logged to `audit_log` table for compliance:

### Log Entry Format

```sql
INSERT INTO audit_log (
  customer_id,
  action,
  status,
  details,
  error_message,
  created_at
) VALUES (...)
```

### Actions Logged

- `provision_start` - Provisioning started
- `provision_success` - Provisioning completed successfully
- `provision_failed` - Provisioning failed
- `instance_delete` - Instance deleted
- `status_check` - Status retrieved (optional)

---

## CORS Headers

```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS
Access-Control-Allow-Headers: Content-Type, Authorization
Access-Control-Max-Age: 86400
```

---

## Retry Logic

The API automatically retries transient failures:

### Retry Conditions

- Network timeouts
- 5xx server errors from external APIs
- Database connection timeouts

### Retry Strategy

- Maximum 3 retries
- Exponential backoff: 1s, 2s, 3s
- Total max retry time: ~6 seconds

### Non-Retried Errors

- 4xx validation errors
- Authentication failures
- Resource conflicts (duplicate email)

---

## Security

### API Security

- HTTPS only in production
- CORS restriction to approved origins
- Request validation to prevent injection attacks
- Secrets stored in environment variables
- API keys not logged

### Data Security

- All data encrypted in transit (HTTPS)
- Sensitive fields (API keys) stored as-is
- Database passwords in environment variables
- Audit logs for access tracking

---

## Rate Limit Headers (Future)

When implemented, responses will include:

```http
X-RateLimit-Limit: 5
X-RateLimit-Remaining: 2
X-RateLimit-Reset: 1707377400
```

---

## Webhook Events (Future)

Future versions will support webhooks:

```
POST https://customer-webhook-url/provisioning
```

Events:
- `provision.started`
- `provision.completed`
- `provision.failed`
- `instance.deleted`

---

## API Versioning (Future)

When API changes, endpoints will be versioned:

- Current: `/api/provision-instance`
- Future: `/api/v1/provision-instance`, `/api/v2/provision-instance`

Clients must specify version in URL or header.

---

## SDK Implementations

### JavaScript/TypeScript

```typescript
import fetch from 'node-fetch';

interface ProvisionRequest {
  customerName: string;
  email: string;
  anthropicApiKey: string;
  telegramBotToken: string;
  telegramChatId?: string;
  termsAccepted: boolean;
}

async function provisionInstance(request: ProvisionRequest) {
  const response = await fetch(
    'https://api.yourdomain.com/api/provision-instance',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request)
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error);
  }

  return response.json();
}

async function getInstanceStatus(customerId: string) {
  const response = await fetch(
    `https://api.yourdomain.com/api/instance/${customerId}`
  );
  return response.json();
}
```

### Python

```python
import requests
import json

def provision_instance(request_data):
    response = requests.post(
        'https://api.yourdomain.com/api/provision-instance',
        headers={'Content-Type': 'application/json'},
        json=request_data
    )
    return response.json()

def get_instance_status(customer_id):
    response = requests.get(
        f'https://api.yourdomain.com/api/instance/{customer_id}'
    )
    return response.json()
```

---

## Support

For API issues, contact support or check:
- Logs: `/var/log/provisioning-api.log`
- Status: `https://api.yourdomain.com/health`
- Issues: GitHub Issues

## Changelog

### Version 1.0.0 (2024-02-08)

- Initial release
- Provision endpoint
- Status endpoint
- Delete endpoint
- Health check
- Structured logging
- Audit trail

---

## License

Copyright 2024. All rights reserved.
