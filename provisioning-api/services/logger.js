/**
 * Structured logging service
 * Provides consistent logging across the application
 * Uses structured format for easy parsing and monitoring
 */

const LOG_LEVELS = {
  DEBUG: 'DEBUG',
  INFO: 'INFO',
  WARN: 'WARN',
  ERROR: 'ERROR',
};

const logLevel = process.env.LOG_LEVEL || 'info';

/**
 * Get numeric priority of log level
 * @param {string} level - Log level
 * @returns {number} Priority
 */
function getLevelPriority(level: string): number {
  const priorities: any = {
    DEBUG: 0,
    INFO: 1,
    WARN: 2,
    ERROR: 3,
  };
  return priorities[level] || 1;
}

/**
 * Check if log should be output based on configured level
 * @param {string} level - Log level
 * @returns {boolean} Whether to output this log
 */
function shouldLog(level: string): boolean {
  return getLevelPriority(level) >= getLevelPriority(logLevel.toUpperCase());
}

/**
 * Format log message as structured JSON
 * @param {string} level - Log level
 * @param {string} message - Log message
 * @param {Object} context - Additional context data
 * @returns {string} Formatted log line
 */
function formatLog(level: string, message: string, context: any = {}): string {
  return JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...context,
  });
}

const logger = {
  /**
   * Log debug message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  debug(message: string, context: any = {}): void {
    if (shouldLog(LOG_LEVELS.DEBUG)) {
      console.log(formatLog(LOG_LEVELS.DEBUG, message, context));
    }
  },

  /**
   * Log info message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  info(message: string, context: any = {}): void {
    if (shouldLog(LOG_LEVELS.INFO)) {
      console.log(formatLog(LOG_LEVELS.INFO, message, context));
    }
  },

  /**
   * Log warning message
   * @param {string} message - Log message
   * @param {Object} context - Additional context
   */
  warn(message: string, context: any = {}): void {
    if (shouldLog(LOG_LEVELS.WARN)) {
      console.warn(formatLog(LOG_LEVELS.WARN, message, context));
    }
  },

  /**
   * Log error message
   * @param {string} message - Log message
   * @param {Object} context - Additional context or Error object
   */
  error(message: string, context: any = {}): void {
    if (shouldLog(LOG_LEVELS.ERROR)) {
      const errorContext = context instanceof Error
        ? {
            error: context.message,
            stack: context.stack,
          }
        : context;
      console.error(formatLog(LOG_LEVELS.ERROR, message, errorContext));
    }
  },
};

module.exports = logger;
