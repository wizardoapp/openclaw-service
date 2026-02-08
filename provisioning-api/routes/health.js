const express = require('express');
const logger = require('../services/logger');

const router = express.Router();

/**
 * Health check endpoint
 * Returns 200 OK with service status
 * Used for monitoring and load balancer health checks
 */
router.get('/', (req: any, res: any) => {
  logger.debug('Health check requested');

  res.status(200).json({
    success: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    environment: process.env.NODE_ENV || 'development',
  });
});

module.exports = router;
