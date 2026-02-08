const { z } = require('zod');

/**
 * Zod schema for validating provision instance requests
 * Enforces required fields and format constraints
 */
const provisionRequestSchema = z.object({
  customerName: z
    .string()
    .min(2, 'Customer name must be at least 2 characters')
    .max(255, 'Customer name must not exceed 255 characters')
    .trim(),
  email: z
    .string()
    .email('Invalid email address')
    .toLowerCase(),
  anthropicApiKey: z
    .string()
    .min(1, 'Anthropic API key is required')
    .trim(),
  telegramBotToken: z
    .string()
    .min(1, 'Telegram bot token is required')
    .trim(),
  telegramChatId: z
    .string()
    .optional()
    .transform(val => val || null),
  termsAccepted: z
    .boolean()
    .refine(val => val === true, 'Terms of service must be accepted'),
});

/**
 * Zod schema for environment variables to be set on the customer app
 */
const environmentVariablesSchema = z.object({
  ANTHROPIC_API_KEY: z
    .string()
    .min(1, 'ANTHROPIC_API_KEY must not be empty'),
  TELEGRAM_BOT_TOKEN: z
    .string()
    .min(1, 'TELEGRAM_BOT_TOKEN must not be empty'),
  TELEGRAM_CHAT_ID: z
    .string()
    .optional(),
});

/**
 * Validates provision request data
 * @param {Object} data - Request body data
 * @returns {{success: boolean, data?: Object, errors?: Object}} Validation result
 */
function validateProvisionRequest(data: any): any {
  try {
    const validated = provisionRequestSchema.parse(data);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: any = {};
      error.errors.forEach((err: any) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { success: false, errors };
    }
    return {
      success: false,
      errors: { _general: 'Validation failed' },
    };
  }
}

/**
 * Validates environment variables for customer app
 * @param {Object} envVars - Environment variables object
 * @returns {{success: boolean, data?: Object, errors?: Object}} Validation result
 */
function validateEnvironmentVariables(envVars: any): any {
  try {
    const validated = environmentVariablesSchema.parse(envVars);
    return { success: true, data: validated };
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errors: any = {};
      error.errors.forEach((err: any) => {
        const path = err.path.join('.');
        errors[path] = err.message;
      });
      return { success: false, errors };
    }
    return {
      success: false,
      errors: { _general: 'Environment validation failed' },
    };
  }
}

module.exports = {
  validateProvisionRequest,
  validateEnvironmentVariables,
  provisionRequestSchema,
  environmentVariablesSchema,
};
