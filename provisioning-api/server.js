/**
 * OpenClaw Provisioning API
 * Main Express.js server for managing customer instance provisioning
 *
 * This service handles:
 * - Creating new customer instances on DigitalOcean App Platform
 * - Checking instance status
 * - Deleting customer instances
 * - Audit logging of all operations
 *
 * Environment Variables Required:
 * - DIGITALOCEAN_API_TOKEN: DigitalOcean API token for provisioning
 * - SUPABASE_URL: Supabase PostgreSQL database URL
 * - SUPABASE_KEY: Supabase API key
 * - NODE_ENV: development or production
 * - PORT: Server port (default: 3000)
 * - CORS_ORIGIN: Comma-separated list of allowed origins
 */

require('dotenv').config();

const express = require('express');
const logger = require('./services/logger');
const corsHandler = require('./middleware/corsHandler');
const errorHandler = require('./middleware/errorHandler');

// Import routes
const healthRoute = require('./routes/health');
const provisionRoute = require('./routes/provision');
const instancesRoute = require('./routes/instances');

// Validate required environment variables
const requiredEnvVars = [
  'DIGITALOCEAN_API_TOKEN',
  'SUPABASE_URL',
  'SUPABASE_KEY',
];

for (const envVar of requiredEnvVars) {
  if (!process.env[envVar]) {
    logger.error(`Missing required environment variable: ${envVar}`);
    process.exit(1);
  }
}

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;
const NODE_ENV = process.env.NODE_ENV || 'development';

/**
 * Middleware
 */

// CORS
app.use(corsHandler);

// Body parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Request logging
app.use((req: any, res: any, next: any) => {
  const startTime = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - startTime;
    logger.info('Request completed', {
      method: req.method,
      path: req.path,
      status: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
});

/**
 * Routes
 */

// Health check
app.use('/health', healthRoute);

// Provisioning endpoints
app.use('/api/provision-instance', provisionRoute);
app.use('/api/instance', instancesRoute);

// Root endpoint
app.get('/', (req: any, res: any) => {
  res.json({
    service: 'openclaw-provisioning-api',
    version: '1.0.0',
    status: 'running',
  });
});

// 404 handler
app.use((req: any, res: any) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint not found',
  });
});

// Global error handler (must be last)
app.use(errorHandler);

/**
 * Start server
 */
const server = app.listen(PORT, () => {
  logger.info('Provisioning API server started', {
    port: PORT,
    environment: NODE_ENV,
    timestamp: new Date().toISOString(),
  });
});

/**
 * Graceful shutdown
 */
process.on('SIGTERM', () => {
  logger.info('SIGTERM received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

process.on('SIGINT', () => {
  logger.info('SIGINT received, shutting down gracefully');
  server.close(() => {
    logger.info('Server closed');
    process.exit(0);
  });
});

/**
 * Unhandled error handlers
 */
process.on('uncaughtException', (err: Error) => {
  logger.error('Uncaught exception', {
    message: err.message,
    stack: err.stack,
  });
  process.exit(1);
});

process.on('unhandledRejection', (reason: any, promise: Promise<any>) => {
  logger.error('Unhandled rejection', {
    reason: reason instanceof Error ? reason.message : String(reason),
    promise,
  });
});

module.exports = app;
