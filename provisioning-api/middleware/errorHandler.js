const logger = require('../services/logger');

/**
 * Global error handling middleware
 * Catches all errors and returns consistent error responses
 * @param {Error} err - Error object
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Next middleware function
 */
function errorHandler(err: any, req: any, res: any, next: any): void {
  const status = err.status || err.statusCode || 500;
  const message = err.message || 'Internal server error';

  logger.error('Unhandled error', {
    method: req.method,
    path: req.path,
    status,
    message,
    stack: err.stack,
  });

  // Ensure response headers haven't been sent
  if (res.headersSent) {
    return next(err);
  }

  // Send error response
  res.status(status).json({
    success: false,
    error: message,
    ...(process.env.NODE_ENV === 'development' && {
      stack: err.stack?.split('\n'),
    }),
  });
}

module.exports = errorHandler;
