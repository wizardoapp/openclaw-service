# Provisioning API - Complete File Index

A guide to every file in the provisioning-api directory, what it does, and how it works together.

## Quick Navigation

- **Getting Started**: Start with QUICKSTART.md
- **Development**: Read README.md and API.md
- **Deployment**: Read DEPLOYMENT.md
- **Testing**: Read TESTING.md and API.md examples

## Directory Structure

```
provisioning-api/
├── Core Application Files
│   ├── server.js                      (213 lines)
│   ├── package.json                   (34 lines)
│   └── Dockerfile                     (20 lines)
├── Configuration Files
│   ├── .env.example                   (13 lines)
│   ├── .gitignore                     (21 lines)
│   └── .dockerignore                  (10 lines)
├── Application Services (services/)
│   ├── logger.js                      (110 lines)
│   ├── validation.js                  (100 lines)
│   ├── database.js                    (340 lines)
│   └── digitalocean.js                (320 lines)
├── API Routes (routes/)
│   ├── health.js                      (30 lines)
│   ├── provision.js                   (180 lines)
│   └── instances.js                   (200 lines)
├── Middleware (middleware/)
│   ├── corsHandler.js                 (20 lines)
│   └── errorHandler.js                (35 lines)
└── Documentation
    ├── INDEX.md                       (this file)
    ├── QUICKSTART.md                  (400 lines)
    ├── README.md                      (550 lines)
    ├── API.md                         (800 lines)
    ├── TESTING.md                     (650 lines)
    └── DEPLOYMENT.md                  (500 lines)
```

---

## Core Application Files

### server.js (213 lines)
**Purpose**: Main Express application entry point

**What it does**:
- Initializes Express app
- Loads environment variables with dotenv
- Validates required environment variables
- Sets up middleware (CORS, body parser, logging)
- Mounts all routes
- Implements global error handler
- Handles graceful shutdown (SIGTERM, SIGINT)
- Catches unhandled errors

**Key Functions**:
- Express app initialization and middleware setup
- Request logging with timestamp and status
- Error event handlers for production safety

**When it's used**: Every time the API starts

**Typical flow**:
1. `npm run dev` or `npm start`
2. server.js loads
3. Environment variables validated
4. Middleware initialized
5. Routes mounted
6. Server listens on PORT

---

### package.json (34 lines)
**Purpose**: Node.js project configuration and dependencies

**What it does**:
- Defines project metadata
- Lists all npm dependencies with versions
- Defines npm scripts (start, dev, test)
- Specifies Node.js version requirement (>=18)

**Key Dependencies**:
- express: Web framework
- @supabase/supabase-js: Database client
- zod: Runtime validation
- cors: Cross-origin resource sharing
- dotenv: Environment variable loading
- uuid: Unique ID generation

**Development Dependencies**:
- jest: Testing framework
- supertest: HTTP testing library

**Scripts**:
- `npm start` - Production server
- `npm run dev` - Development with auto-restart
- `npm test` - Run test suite

---

### Dockerfile (20 lines)
**Purpose**: Docker container image configuration

**What it does**:
- Uses Alpine Node.js 18 (minimal image)
- Sets working directory to /app
- Copies package files and installs dependencies
- Copies application code
- Adds health check endpoint
- Exposes port 3000
- Runs `npm start` as default command

**Used for**:
- Building container images
- Deploying to DigitalOcean App Platform
- Running in Docker Compose
- Testing in containerized environment

**Build command**: `docker build -t openclaw-provisioning-api .`

**Run command**: `docker run -p 3000:3000 -e DIGITALOCEAN_API_TOKEN=xxx openclaw-provisioning-api`

---

## Configuration Files

### .env.example (13 lines)
**Purpose**: Template for environment variables

**Contains**:
- All required environment variables
- Example values showing format
- Comments explaining each variable

**How to use**:
1. Copy to `.env` (don't commit .env to git)
2. Replace example values with real credentials
3. Load with `require('dotenv').config()`

**Variables**:
- DIGITALOCEAN_API_TOKEN - DigitalOcean API access
- SUPABASE_URL - Database URL
- SUPABASE_KEY - Database API key
- NODE_ENV - Environment (development/production)
- PORT - Server port (default 3000)
- CORS_ORIGIN - Allowed frontend origins
- LOG_LEVEL - Logging verbosity

### .gitignore (21 lines)
**Purpose**: Prevent committing sensitive files to git

**What's ignored**:
- node_modules/ - Installed dependencies
- .env files - Credentials (never commit!)
- *.log - Log files
- .DS_Store - macOS files
- .vscode/, .idea/ - Editor files

### .dockerignore (10 lines)
**Purpose**: Exclude files from Docker build context

**What's ignored**:
- node_modules/ - Rebuild in container
- .env - Use environment variables
- .git - Not needed in image
- README files - Not needed in image
- Logs - Not needed in image

---

## Services (services/)

Services are business logic modules that handle specific operations. They're independent of Express routing and can be reused or tested separately.

### logger.js (110 lines)
**Purpose**: Structured logging for monitoring and debugging

**What it does**:
- Provides consistent logging interface
- Outputs JSON format for easy parsing
- Supports log levels (DEBUG, INFO, WARN, ERROR)
- Includes timestamp on every log
- Respects LOG_LEVEL environment variable

**Key Methods**:
- `logger.debug(message, context)` - Detailed info
- `logger.info(message, context)` - General info
- `logger.warn(message, context)` - Warnings
- `logger.error(message, context)` - Errors

**Example Usage**:
```javascript
logger.info('Customer created successfully', {
  customerId: 'customer-xxx',
  email: 'user@example.com'
});
```

**Output Format**:
```json
{
  "timestamp": "2024-02-08T10:30:45.123Z",
  "level": "INFO",
  "message": "Customer created successfully",
  "customerId": "customer-xxx",
  "email": "user@example.com"
}
```

**Used by**: All other services and routes for logging operations

---

### validation.js (100 lines)
**Purpose**: Request input validation using Zod schemas

**What it does**:
- Defines Zod schemas for requests
- Validates incoming data against schemas
- Returns detailed field-level errors
- Ensures type safety at runtime

**Key Schemas**:
- `provisionRequestSchema` - Validates provision requests
- `environmentVariablesSchema` - Validates env vars

**Key Functions**:
- `validateProvisionRequest(data)` - Validates provision input
- `validateEnvironmentVariables(envVars)` - Validates env vars

**Validation Rules**:
- customerName: 2-255 chars, trimmed
- email: Valid email format, lowercase
- anthropicApiKey: Non-empty string
- telegramBotToken: Non-empty string
- termsAccepted: Must be true

**Example Usage**:
```javascript
const result = validateProvisionRequest(req.body);
if (!result.success) {
  return res.status(400).json({
    error: 'Validation failed',
    details: result.errors
  });
}
```

**Used by**: provision.js route to validate incoming requests

---

### database.js (340 lines)
**Purpose**: Supabase PostgreSQL database operations

**What it does**:
- Wraps Supabase JavaScript SDK
- Provides typed database operations
- Handles errors gracefully
- Logs all database operations
- Implements audit logging

**Key Methods**:
- `createCustomer(data)` - Insert new customer
- `getCustomer(id)` - Fetch customer by ID
- `getCustomerByEmail(email)` - Find customer by email
- `updateCustomer(id, updates)` - Update customer record
- `deleteCustomer(id)` - Soft delete customer
- `logAction(customerId, action, details, status, errorMessage)` - Audit logging

**Database Tables Used**:
- `customers` - Customer data and status
- `audit_log` - Operation history

**Error Handling**:
- Graceful error messages
- Logs errors with context
- Returns success/error tuple

**Example Usage**:
```javascript
const result = await database.createCustomer({
  id: 'customer-xxx',
  name: 'ACME Corp',
  email: 'admin@acme.com',
  appId: 'do-app-xxx',
  endpoint: 'https://...'
});

if (!result.success) {
  console.error('Failed:', result.error);
}
```

**Used by**: provision.js and instances.js routes for database operations

---

### digitalocean.js (320 lines)
**Purpose**: DigitalOcean App Platform API integration

**What it does**:
- Wraps DigitalOcean REST API
- Creates/updates/deletes App Platform apps
- Builds app specifications
- Implements retry logic for transient failures
- Logs all API operations

**Key Methods**:
- `createApp(config)` - Create new app with env vars
- `getApp(appId)` - Get current app status
- `updateEnv(appId, envs)` - Update environment variables
- `deleteApp(appId)` - Delete app and resources

**Retry Logic**:
- Automatic retry on 5xx errors
- Automatic retry on network errors
- Exponential backoff: 1s, 2s, 3s
- Maximum 3 retries per operation

**App Specification**:
- App name: `openclaw-{customerId}`
- Region: `nyc` (New York)
- Service name: `openclaw`
- Port: 18789
- Instance size: `basic-xs`
- Instance count: 1

**Environment Variables Set**:
- NODE_ENV: production
- CUSTOMER_ID: Customer identifier
- ANTHROPIC_API_KEY: Secret
- TELEGRAM_BOT_TOKEN: Secret
- TELEGRAM_CHAT_ID: Optional

**Example Usage**:
```javascript
const result = await digitalocean.createApp({
  customerId: 'customer-xxx',
  anthropicApiKey: 'sk-ant-...',
  telegramBotToken: '123456:ABC...',
  telegramChatId: '987654321'
});

if (result.success) {
  console.log(`App created: ${result.appId}`);
  console.log(`Endpoint: ${result.endpoint}`);
}
```

**Used by**: provision.js and instances.js routes for DO operations

---

## Routes (routes/)

Routes handle HTTP requests and responses. They orchestrate services to process customer requests.

### health.js (30 lines)
**Purpose**: Health check endpoint for monitoring

**HTTP Method**: GET

**Endpoint**: `/health`

**What it does**:
- Returns 200 OK with status information
- Shows server uptime
- Indicates environment (production/development)
- Used by load balancers and status pages

**Response**:
```json
{
  "success": true,
  "status": "healthy",
  "timestamp": "2024-02-08T10:30:00Z",
  "uptime": 3600.5,
  "environment": "production"
}
```

**Used by**:
- Load balancers for health checks
- Uptime monitoring services
- Status page updates
- Manual health verification

**No authentication required**

---

### provision.js (180 lines)
**Purpose**: Create new customer instances

**HTTP Method**: POST

**Endpoint**: `/api/provision-instance`

**What it does**:
1. Validates request body with Zod schema
2. Checks for duplicate email
3. Logs provision start to audit log
4. Creates DigitalOcean app with env vars
5. Creates customer database record
6. Logs success to audit log
7. Returns customer ID and endpoint

**Request Body**:
```json
{
  "customerName": "string",
  "email": "string",
  "anthropicApiKey": "string",
  "telegramBotToken": "string",
  "telegramChatId": "string (optional)",
  "termsAccepted": true
}
```

**Success Response** (201):
```json
{
  "success": true,
  "customerId": "customer-xxx",
  "appId": "do-app-xxx",
  "endpoint": "https://openclaw-customer-xxx.ondigitalocean.app",
  "message": "Instance provisioning started..."
}
```

**Error Responses**:
- 400: Validation failed (invalid email, missing field, etc)
- 409: Email already registered
- 500: DigitalOcean API error or database error

**Timeline**:
- 0-1s: Validate and create database entry
- 1-5s: Create DigitalOcean app
- 5-15min: App Platform builds and deploys
- 15+min: Customer app is accessible

**Used by**: Frontend onboarding form

---

### instances.js (200 lines)
**Purpose**: Check instance status and delete instances

**HTTP Methods**: GET, DELETE

**Endpoints**:
- GET `/api/instance/:customerId`
- DELETE `/api/instance/:customerId`

#### GET - Check Instance Status

**What it does**:
1. Validates customer ID
2. Fetches customer from database
3. Gets app status from DigitalOcean
4. Returns combined status information

**Response** (200):
```json
{
  "success": true,
  "data": {
    "id": "customer-xxx",
    "name": "Company Name",
    "status": "active",
    "endpoint": "https://...",
    "appId": "do-app-xxx",
    "live_url": "https://...",
    "created_at": "2024-02-08T10:00:00Z",
    "updated_at": "2024-02-08T10:15:00Z"
  }
}
```

**Possible Statuses**: provisioning, active, failed, deleted

**Used by**: Dashboard, status checks, customer portal

#### DELETE - Delete Instance

**What it does**:
1. Validates customer ID
2. Fetches customer from database
3. Deletes app from DigitalOcean
4. Marks customer as deleted (soft delete)
5. Logs deletion to audit log

**Response** (200):
```json
{
  "success": true,
  "message": "Instance deleted successfully"
}
```

**What's Deleted**:
- DigitalOcean App Platform app
- All customer container data
- Customer's running processes

**What's Preserved**:
- Database record (soft delete)
- Audit logs (for compliance)
- Backups (if configured)

**Used by**: Admin panel, customer self-service deletion

---

## Middleware (middleware/)

Middleware processes requests/responses globally before they reach routes.

### corsHandler.js (20 lines)
**Purpose**: Enable cross-origin requests from frontend

**What it does**:
- Allows requests from approved origins
- Sets CORS headers on responses
- Restricts credentials sharing
- Defines allowed HTTP methods
- Caches preflight requests

**Configuration**:
- Allowed origins: Read from CORS_ORIGIN env var
- Methods: GET, POST, PUT, DELETE, OPTIONS
- Headers: Content-Type, Authorization
- Credentials: true (with restrictions)
- Max age: 86400 seconds (24 hours)

**How it works**:
1. Browser makes OPTIONS preflight request
2. Server returns CORS headers
3. Browser allows actual request if headers match
4. Request proceeds to route handler

**Security**:
- Only allows specified origins
- Prevents unrestricted cross-origin access
- Rejects requests from unauthorized domains

**Used by**: Express middleware chain in server.js

### errorHandler.js (35 lines)
**Purpose**: Global error handling for all routes

**What it does**:
- Catches all unhandled errors from routes
- Logs errors with full context
- Returns consistent error response format
- Prevents server crashes
- Includes stack trace in development

**Error Response Format**:
```json
{
  "success": false,
  "error": "Human-readable message",
  "stack": ["array of stack trace lines"] // Only in development
}
```

**HTTP Status Codes**:
- Uses error.status or error.statusCode if available
- Defaults to 500 for unhandled errors

**Example Error Handling**:
```javascript
try {
  // route logic
} catch (err) {
  next(err); // Pass to error handler
}
```

**Used by**: Express middleware chain (last middleware)

---

## Documentation Files

### QUICKSTART.md (400 lines)
**Start here** for getting running in 5 minutes

**Contents**:
- Prerequisites (Node.js, DigitalOcean, Supabase)
- Step-by-step setup (install, configure, start)
- Testing the provisioning flow
- Common issues and fixes
- Environment variable explanations
- Quick test sequence
- What's running after startup

**Use when**: You're new to the project and want to get running quickly

---

### README.md (550 lines)
**Complete project overview and guide**

**Contents**:
- Project overview and architecture
- Quick start instructions
- API endpoint documentation
- Request validation explanation
- Error handling guide
- Logging information
- Retry logic explanation
- Testing instructions with cURL examples
- Database schema documentation
- Environment variable reference
- Deployment instructions
- Docker setup
- Monitoring suggestions
- Troubleshooting guide
- Contributing guidelines

**Use when**: You need comprehensive project documentation

---

### API.md (800 lines)
**Complete API reference with examples**

**Contents**:
- Base URLs (dev and production)
- Authentication info (current and future)
- Standard response format
- 4 endpoint specifications:
  - Health Check
  - Provision Instance
  - Get Instance Status
  - Delete Instance
- HTTP status codes table
- Error codes and messages
- Request validation rules
- Rate limiting info (future)
- Timeout information
- Database audit logging
- CORS headers
- Retry logic details
- Security information
- SDK implementations (JavaScript, Python)
- Webhook events (future)
- API versioning (future)
- Support information
- Changelog

**Use when**: Integrating with the API or understanding endpoint behavior

---

### TESTING.md (650 lines)
**Comprehensive testing guide**

**Contents**:
- Local development setup
- Health check endpoint tests
- Provision endpoint tests (valid/invalid/duplicate)
- Status check endpoint tests
- Delete endpoint tests
- Database verification queries
- Performance testing examples
- CORS testing
- Error scenario testing
- Logging verification
- Environment variable testing
- Complete testing checklist
- Production testing guide
- Staging environment testing
- Post-deployment monitoring

**Use when**: Testing the API or setting up test suite

---

### DEPLOYMENT.md (500 lines)
**Step-by-step production deployment guide**

**Contents**:
- Architecture overview
- Prerequisites (GitHub, DigitalOcean, Supabase)
- Local preparation (GitHub setup)
- 3 deployment methods:
  - DigitalOcean Control Panel (recommended)
  - Infrastructure as code (app-platform-api.yaml)
  - Docker Hub
- Post-deployment verification
- Custom domain configuration
- Frontend integration updates
- Provisioning flow testing
- Log monitoring
- Scaling options
- Monitoring and alerts
- Troubleshooting deployments
- Rollback procedures
- Environment variable management
- CI/CD integration
- Performance optimization
- Security hardening
- Cost monitoring
- Production checklist

**Use when**: Deploying to production

---

### INDEX.md (this file)
**Complete file-by-file guide**

**Use when**: Understanding what each file does and how they work together

---

## File Dependencies

How files depend on each other:

```
server.js
├── routes/health.js
├── routes/provision.js
│   ├── services/validation.js
│   ├── services/digitalocean.js
│   ├── services/database.js
│   └── services/logger.js
├── routes/instances.js
│   ├── services/digitalocean.js
│   ├── services/database.js
│   └── services/logger.js
├── middleware/corsHandler.js
├── middleware/errorHandler.js
└── services/logger.js

services/database.js
├── services/logger.js
└── @supabase/supabase-js (external)

services/digitalocean.js
└── services/logger.js

services/validation.js
└── zod (external)

services/logger.js
└── (no dependencies)
```

---

## External Dependencies

Third-party packages used:

| Package | Purpose | Version |
|---------|---------|---------|
| express | Web framework | ^4.18.2 |
| @supabase/supabase-js | Database client | ^2.38.0 |
| zod | Runtime validation | ^3.22.4 |
| cors | CORS middleware | ^2.8.5 |
| dotenv | Environment variables | ^16.3.1 |
| uuid | ID generation | ^9.0.1 |

---

## Development vs Production

### Development Mode
- `NODE_ENV=development`
- `npm run dev` (with auto-restart)
- Error stack traces included
- Verbose logging
- Local database/API
- CORS allows localhost:3000

### Production Mode
- `NODE_ENV=production`
- `npm start`
- Error stack traces hidden
- Optimized logging
- Remote database/API
- CORS restricted to domains
- Performance monitoring enabled

---

## How to Navigate the Codebase

### I want to understand the project
1. Start with README.md
2. Read QUICKSTART.md
3. Look at server.js to see how everything connects

### I want to make changes
1. Find the relevant file in this INDEX
2. Read the file's "What it does" section
3. Check "Used by" to see dependencies
4. Make changes with proper logging
5. Test using TESTING.md

### I want to deploy
1. Read DEPLOYMENT.md
2. Follow step-by-step instructions
3. Verify with health endpoint
4. Monitor logs and errors

### I want to test something
1. Read TESTING.md for specific scenarios
2. Use API.md for endpoint details
3. Use cURL examples to test manually
4. Check logs for debugging

### I want to understand an endpoint
1. Find it in routes/
2. Read the comments in the file
3. Check API.md for full specification
4. See TESTING.md for examples

---

## Summary

This provisioning API is organized as:

- **Configuration** (dotenv, package.json) for setup
- **Services** (database, digitalocean, validation, logger) for business logic
- **Routes** (provision, instances, health) for HTTP handling
- **Middleware** (cors, error) for cross-cutting concerns
- **Documentation** (README, API, TESTING, DEPLOYMENT) for guidance

Each file has a single responsibility and minimal dependencies, making it easy to test, modify, and maintain.

**Next step**: Read QUICKSTART.md to get running!
