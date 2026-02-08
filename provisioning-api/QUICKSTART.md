# Quick Start Guide

Get the provisioning API running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- DigitalOcean account with API token
- Supabase project with database initialized

## Step 1: Install Dependencies (1 minute)

```bash
cd provisioning-api
npm install
```

## Step 2: Configure Environment (2 minutes)

Copy the example file and fill in your credentials:

```bash
cp .env.example .env
```

Edit `.env` and add:

```bash
DIGITALOCEAN_API_TOKEN=dop_v1_your_token_here
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_KEY=eyJhbGc...your_key_here
NODE_ENV=development
PORT=3000
CORS_ORIGIN=http://localhost:3000
LOG_LEVEL=info
```

Get your credentials:

1. **DigitalOcean Token**:
   - https://cloud.digitalocean.com/account/api/tokens
   - Generate a new token with full read/write access

2. **Supabase URL & Key**:
   - https://app.supabase.com/project/YOUR_PROJECT/settings/api
   - Copy the Project URL and anon key

## Step 3: Start Development Server (1 minute)

```bash
npm run dev
```

You should see:

```
{"timestamp":"2024-02-08T10:30:00.000Z","level":"INFO","message":"Provisioning API server started","port":3000,"environment":"development"}
```

## Step 4: Test It Works (1 minute)

In another terminal:

```bash
# Health check
curl http://localhost:3000/health

# Should return:
# {"success":true,"status":"healthy","timestamp":"...","uptime":...,"environment":"development"}
```

## Testing the Provisioning Flow

### Test 1: Provision an Instance

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test Company",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-v0-test-key-here",
    "telegramBotToken": "123456:ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghi",
    "termsAccepted": true
  }'
```

Save the `customerId` from the response.

### Test 2: Check Instance Status

```bash
curl http://localhost:3000/api/instance/customer-xxxx-xxxx-xxxx
```

Replace `customer-xxxx-xxxx-xxxx` with the ID from above.

### Test 3: Delete Instance

```bash
curl -X DELETE http://localhost:3000/api/instance/customer-xxxx-xxxx-xxxx
```

## Common Issues

### "ECONNREFUSED" when starting server

**Problem**: Database connection failed

**Solution**:
1. Check Supabase URL is correct
2. Verify Supabase project is running
3. Check SUPABASE_KEY is valid
4. Try pinging Supabase: `curl https://your-project.supabase.co`

### "Missing required environment variable"

**Problem**: Environment variable not set

**Solution**:
1. Check `.env` file exists
2. Verify all required variables are set
3. Don't include quotes in `.env` file values

### "Email already registered"

**Problem**: Tried to provision with duplicate email

**Solution**:
1. Use a different email address
2. Or check database to see existing customer

### "DigitalOcean API error"

**Problem**: API token is invalid or expired

**Solution**:
1. Generate new token: https://cloud.digitalocean.com/account/api/tokens
2. Update `DIGITALOCEAN_API_TOKEN` in `.env`
3. Restart server

## Verifying the Installation

Run this script to verify everything is working:

```bash
#!/bin/bash

echo "=== OpenClaw Provisioning API - Installation Verification ==="
echo ""

# Check Node.js
echo "1. Checking Node.js..."
node --version || echo "❌ Node.js not installed"

# Check npm
echo "2. Checking npm..."
npm --version || echo "❌ npm not installed"

# Check .env file
echo "3. Checking .env file..."
if [ -f .env ]; then
  echo "✓ .env file exists"
  grep -q "DIGITALOCEAN_API_TOKEN" .env && echo "  ✓ DIGITALOCEAN_API_TOKEN set"
  grep -q "SUPABASE_URL" .env && echo "  ✓ SUPABASE_URL set"
  grep -q "SUPABASE_KEY" .env && echo "  ✓ SUPABASE_KEY set"
else
  echo "❌ .env file not found"
fi

# Check dependencies
echo "4. Checking dependencies..."
if [ -d node_modules ]; then
  echo "✓ node_modules directory exists"
else
  echo "❌ node_modules not found - run: npm install"
fi

# Check required packages
echo "5. Checking required packages..."
npm list express @supabase/supabase-js zod cors | head -10

echo ""
echo "=== Verification Complete ==="
echo ""
echo "Next steps:"
echo "  1. npm run dev        - Start development server"
echo "  2. curl /health       - Test health endpoint"
echo "  3. See TESTING.md     - For comprehensive test suite"
```

## Project Structure

```
provisioning-api/
├── server.js                 # Main Express app
├── package.json              # Dependencies
├── .env                      # Your credentials (don't commit!)
├── services/
│   ├── digitalocean.js       # DigitalOcean API wrapper
│   ├── database.js           # Supabase wrapper
│   ├── validation.js         # Zod schemas
│   └── logger.js             # Structured logging
├── routes/
│   ├── provision.js          # POST /api/provision-instance
│   ├── instances.js          # GET/DELETE /api/instance/:id
│   └── health.js             # GET /health
├── middleware/
│   ├── errorHandler.js       # Global error handling
│   └── corsHandler.js        # CORS configuration
├── README.md                 # Full documentation
├── API.md                    # API reference
├── TESTING.md                # Testing guide
├── DEPLOYMENT.md             # Deployment guide
└── Dockerfile                # Docker image definition
```

## Key Files Explained

### server.js
Main Express application. Initializes middleware, routes, and error handling.

### services/digitalocean.js
Wrapper around DigitalOcean API. Handles app creation, status checks, and deletion.

### services/database.js
Wrapper around Supabase. Handles customer CRUD operations and audit logging.

### services/validation.js
Zod schemas for request validation. Ensures all inputs are valid.

### routes/provision.js
Main provisioning endpoint. Creates new customer instances.

### routes/instances.js
Status and deletion endpoints. Manages existing instances.

## Commands Reference

```bash
# Development
npm run dev                    # Start with auto-restart

# Production
npm start                      # Start server

# Testing
npm test                       # Run tests (if configured)

# Other
npm list                       # Show dependencies
npm outdated                   # Check for updates
npm audit                      # Check for vulnerabilities
```

## Environment Variables

| Variable | Required | Example |
|----------|----------|---------|
| DIGITALOCEAN_API_TOKEN | Yes | dop_v1_xxxx |
| SUPABASE_URL | Yes | https://xxxx.supabase.co |
| SUPABASE_KEY | Yes | eyJhbGc... |
| NODE_ENV | No | development |
| PORT | No | 3000 |
| CORS_ORIGIN | No | http://localhost:3000 |
| LOG_LEVEL | No | info |

## API Endpoints

Once running:

1. **Health**: `GET http://localhost:3000/health`
2. **Provision**: `POST http://localhost:3000/api/provision-instance`
3. **Status**: `GET http://localhost:3000/api/instance/:customerId`
4. **Delete**: `DELETE http://localhost:3000/api/instance/:customerId`

See API.md for full documentation.

## Next Steps

1. **Test locally** - Use TESTING.md for comprehensive test suite
2. **Read documentation** - Check README.md and API.md
3. **Deploy** - Use DEPLOYMENT.md to deploy to production
4. **Monitor** - Set up logging and monitoring

## Database Setup

If you haven't already, run the schema setup:

1. Go to Supabase: https://app.supabase.com/project/YOUR_PROJECT/sql
2. Create new query
3. Copy contents from `setup-db.sql` in project root
4. Execute

Tables created:
- `customers` - Customer data
- `audit_log` - Operation logs
- `alerts` - Alert tracking

## Support

- **Issues**: Check TESTING.md troubleshooting section
- **API Help**: See API.md for endpoint documentation
- **Deployment**: See DEPLOYMENT.md for production setup
- **Code**: Comments in source files explain each component

## Quick Test Sequence

```bash
# 1. Start server
npm run dev

# 2. In another terminal, test health
curl http://localhost:3000/health

# 3. Test provision
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "customerName": "Test",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-v0-xxx",
    "telegramBotToken": "123456:ABC",
    "termsAccepted": true
  }'

# 4. Check logs in first terminal for success/failure

# 5. Test status (replace with actual ID)
curl http://localhost:3000/api/instance/customer-xxx

# 6. Verify database
# Go to Supabase SQL Editor and run:
# SELECT * FROM customers ORDER BY created_at DESC LIMIT 1;
```

## What's Running?

- **Express.js** on port 3000
- **API endpoints** ready to accept requests
- **Structured logging** to console
- **Error handling** for graceful failures
- **Database connection** to Supabase
- **Health checks** for monitoring

## Production Deployment

When ready:

1. Follow DEPLOYMENT.md
2. Set production environment variables in DigitalOcean App Platform
3. Configure custom domain
4. Monitor logs and error rates
5. Set up alerts

## Documentation Files

- `README.md` - Overview and features
- `API.md` - Complete API reference
- `TESTING.md` - Testing guide and examples
- `DEPLOYMENT.md` - Production deployment guide
- `QUICKSTART.md` - This file

---

**Ready to go!** Start with `npm run dev` and test an endpoint. Check TESTING.md for comprehensive examples.
