# OpenClaw Provisioning API

Production-ready Express.js API for provisioning OpenClaw customer instances on DigitalOcean App Platform.

## Overview

This service handles the complete lifecycle of customer instance provisioning:

1. **Provision**: Creates new customer instances with isolated environment variables
2. **Monitor**: Tracks instance status and health
3. **Manage**: Handles instance updates and deletion
4. **Audit**: Logs all operations for compliance and debugging

## Architecture

```
Frontend (Next.js)
       ↓
   Provisioning API (Express.js)
       ↓
   DigitalOcean API + Supabase Database
       ↓
Customer Instances (isolated containers)
```

## Quick Start

### Prerequisites

- Node.js >= 18.0.0
- DigitalOcean account with API token
- Supabase PostgreSQL database
- Environment variables configured

### Installation

```bash
cd provisioning-api
npm install
```

### Configuration

Copy `.env.example` to `.env` and fill in your credentials:

```bash
cp .env.example .env
```

Required environment variables:

```
DIGITALOCEAN_API_TOKEN=dop_v1_xxxxxxxxxxxxxxxxxxxx
SUPABASE_URL=https://xxxxxxxxxxxx.supabase.co
SUPABASE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3000
```

### Local Development

```bash
npm run dev
```

Server will start on http://localhost:3000

Health check: `curl http://localhost:3000/health`

### Production Deployment

```bash
npm start
```

## API Endpoints

### Health Check

```http
GET /health
```

Response:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-02-08T10:30:00Z",
  "uptime": 3600,
  "environment": "production"
}
```

### Provision Instance

```http
POST /api/provision-instance
Content-Type: application/json

{
  "customerName": "ACME Corp",
  "email": "admin@acme.com",
  "anthropicApiKey": "sk-ant-...",
  "telegramBotToken": "123456:ABC...",
  "telegramChatId": "987654321",
  "termsAccepted": true
}
```

Response (201 Created):
```json
{
  "success": true,
  "customerId": "customer-abc123",
  "appId": "do-app-xyz789",
  "endpoint": "https://openclaw-customer-abc123.ondigitalocean.app",
  "message": "Instance provisioning started. App will be ready in 2-3 minutes."
}
```

Error Response (400 Bad Request):
```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "email": "Invalid email address"
  }
}
```

### Get Instance Status

```http
GET /api/instance/:customerId
```

Response:
```json
{
  "success": true,
  "data": {
    "id": "customer-abc123",
    "name": "ACME Corp",
    "status": "active",
    "endpoint": "https://openclaw-customer-abc123.ondigitalocean.app",
    "appId": "do-app-xyz789",
    "live_url": "https://openclaw-customer-abc123.ondigitalocean.app",
    "created_at": "2024-02-08T10:00:00Z",
    "updated_at": "2024-02-08T10:15:00Z"
  }
}
```

### Delete Instance

```http
DELETE /api/instance/:customerId
```

Response:
```json
{
  "success": true,
  "message": "Instance deleted successfully"
}
```

## Request Validation

All requests are validated using Zod schemas. Invalid requests return 400 with detailed error messages:

```json
{
  "success": false,
  "error": "Validation failed",
  "details": {
    "customerName": "Customer name must be at least 2 characters",
    "email": "Invalid email address",
    "termsAccepted": "Terms of service must be accepted"
  }
}
```

## Error Handling

The API implements comprehensive error handling:

| Status | Error | Meaning |
|--------|-------|---------|
| 400 | Validation failed | Invalid request data |
| 404 | Not found | Customer doesn't exist |
| 409 | Email already registered | Duplicate email |
| 500 | Internal server error | Server error |
| 503 | Service unavailable | External API down |

## Logging

All operations are logged with structured JSON format for easy parsing:

```json
{
  "timestamp": "2024-02-08T10:30:45.123Z",
  "level": "INFO",
  "message": "Provisioning completed successfully",
  "customerId": "customer-abc123",
  "appId": "do-app-xyz789"
}
```

Configure log level with `LOG_LEVEL` environment variable:
- `debug` - Detailed debugging information
- `info` - General information
- `warn` - Warning messages
- `error` - Error messages

## Retry Logic

Transient failures automatically retry with exponential backoff:

- Network errors: Retry up to 3 times
- 5xx server errors: Retry up to 3 times
- Delay: 1s, 2s, 3s between retries

## Testing

### Local Testing with cURL

```bash
# Health check
curl http://localhost:3000/health

# Provision instance
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test Company",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-...",
    "telegramBotToken": "123456:ABC...",
    "termsAccepted": true
  }'

# Get instance status
curl http://localhost:3000/api/instance/customer-abc123

# Delete instance
curl -X DELETE http://localhost:3000/api/instance/customer-abc123
```

## Database Schema

The API uses the following Supabase tables:

### customers
- `id` (text, primary key) - Unique customer ID
- `name` (text) - Customer name
- `email` (text, unique) - Email address
- `app_id` (text) - DigitalOcean app ID
- `endpoint` (text, unique) - Customer app URL
- `status` (text) - provisioning, active, failed, deleted
- `created_at` (timestamp) - Creation timestamp
- `updated_at` (timestamp) - Last update timestamp

### audit_log
- `id` (uuid, primary key) - Log entry ID
- `customer_id` (text, FK) - Reference to customer
- `action` (text) - provision_start, provision_success, etc
- `status` (text) - pending, success, failed
- `details` (jsonb) - Additional context
- `error_message` (text) - Error details if failed
- `created_at` (timestamp) - When action occurred

## Environment Variables Reference

| Variable | Required | Example | Description |
|----------|----------|---------|-------------|
| DIGITALOCEAN_API_TOKEN | Yes | dop_v1_xxx | DigitalOcean API token |
| SUPABASE_URL | Yes | https://xxx.supabase.co | Supabase URL |
| SUPABASE_KEY | Yes | eyJ... | Supabase API key |
| NODE_ENV | No | production | Environment (development/production) |
| PORT | No | 3000 | Server port |
| CORS_ORIGIN | No | http://localhost:3000 | Allowed origins (comma-separated) |
| LOG_LEVEL | No | info | Log level (debug/info/warn/error) |

## Deployment

### DigitalOcean App Platform

1. Push code to GitHub
2. Create `app-platform-api.yaml`:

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

3. Deploy: `doctl apps create --spec app-platform-api.yaml`

### Docker

```bash
# Build
docker build -t openclaw-provisioning-api .

# Run
docker run -e DIGITALOCEAN_API_TOKEN=xxx \
  -e SUPABASE_URL=xxx \
  -e SUPABASE_KEY=xxx \
  -p 3000:3000 \
  openclaw-provisioning-api
```

## Monitoring

### Health Checks

Configure load balancer to check `/health` endpoint:
- Interval: 30 seconds
- Timeout: 5 seconds
- Success: 200 OK response

### Metrics to Monitor

- Provisioning success rate (target: >99%)
- API response time (target: <500ms)
- Error rate (target: <1%)
- Database connection pool status
- DigitalOcean API rate limit usage

## Troubleshooting

### Provision fails with "API Error"

Check:
1. DigitalOcean API token is valid and has correct permissions
2. GitHub repo is accessible from DigitalOcean
3. Environment variables are correctly set
4. Check logs for specific error message

### Customer can't access their instance

Check:
1. App status on DigitalOcean (might still be building)
2. Customer endpoint URL is correct in database
3. Instance firewall/security rules allow traffic

### Database connection errors

Check:
1. Supabase URL and key are correct
2. Database is accessible from API server
3. Row Level Security (RLS) policies allow API user

## Contributing

When adding new features:
1. Add validation with Zod schemas
2. Add structured logging at key points
3. Add error handling with meaningful messages
4. Update this README with new endpoints
5. Test manually before committing

## License

MIT

## Support

For issues or questions, contact the development team.
