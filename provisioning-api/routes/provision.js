const express = require('express');
const { v4: uuidv4 } = require('uuid');
const digitalocean = require('../services/digitalocean');
const database = require('../services/database');
const logger = require('../services/logger');
const { validateProvisionRequest } = require('../services/validation');

const router = express.Router();

/**
 * POST /api/provision-instance
 * Creates a new customer instance on DigitalOcean App Platform
 *
 * Request body:
 * {
 *   "customerName": "string",
 *   "email": "string",
 *   "anthropicApiKey": "string",
 *   "telegramBotToken": "string",
 *   "telegramChatId": "string (optional)",
 *   "termsAccepted": boolean
 * }
 *
 * Response:
 * {
 *   "success": boolean,
 *   "customerId": "string",
 *   "endpoint": "string",
 *   "appId": "string",
 *   "error": "string (if failed)"
 * }
 */
router.post('/', async (req: any, res: any, next: any) => {
  try {
    // Validate request body
    const validation = validateProvisionRequest(req.body);
    if (!validation.success) {
      logger.warn('Invalid provision request', { errors: validation.errors });
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: validation.errors,
      });
    }

    const validated = validation.data;
    const customerId = `customer-${uuidv4()}`;

    logger.info('Provisioning request received', {
      customerId,
      email: validated.email,
      name: validated.customerName,
    });

    // Check if email already exists
    const existingCheck = await database.getCustomerByEmail(validated.email);
    if (existingCheck.success && existingCheck.data) {
      logger.warn('Duplicate email registration attempt', {
        email: validated.email,
        existingCustomerId: existingCheck.data.id,
      });
      return res.status(409).json({
        success: false,
        error: 'Email already registered',
      });
    }

    // Log provisioning start
    await database.logAction(customerId, 'provision_start', {
      email: validated.email,
      name: validated.customerName,
    });

    // Create app on DigitalOcean
    logger.info('Creating DigitalOcean app', { customerId });
    const doResult = await digitalocean.createApp({
      customerId,
      anthropicApiKey: validated.anthropicApiKey,
      telegramBotToken: validated.telegramBotToken,
      telegramChatId: validated.telegramChatId || null,
    });

    if (!doResult.success) {
      logger.error('Failed to create DigitalOcean app', {
        customerId,
        error: doResult.error,
      });
      await database.logAction(
        customerId,
        'provision_start',
        { email: validated.email },
        'failed',
        doResult.error
      );
      return res.status(500).json({
        success: false,
        error: 'Failed to create instance: ' + doResult.error,
      });
    }

    // Create customer record in database
    logger.info('Creating customer record in database', {
      customerId,
      appId: doResult.appId,
    });
    const dbResult = await database.createCustomer({
      id: customerId,
      name: validated.customerName,
      email: validated.email,
      appId: doResult.appId,
      endpoint: doResult.endpoint,
    });

    if (!dbResult.success) {
      logger.error('Failed to create customer record', {
        customerId,
        error: dbResult.error,
      });
      // Attempt to delete the app we just created since DB insert failed
      await digitalocean.deleteApp(doResult.appId);
      await database.logAction(
        customerId,
        'provision_start',
        { email: validated.email },
        'failed',
        'Database error: ' + dbResult.error
      );
      return res.status(500).json({
        success: false,
        error: 'Failed to save customer data',
      });
    }

    // Log successful provisioning
    await database.logAction(
      customerId,
      'provision_success',
      {
        email: validated.email,
        appId: doResult.appId,
        endpoint: doResult.endpoint,
      },
      'success'
    );

    logger.info('Provisioning completed successfully', {
      customerId,
      appId: doResult.appId,
      endpoint: doResult.endpoint,
    });

    res.status(201).json({
      success: true,
      customerId,
      appId: doResult.appId,
      endpoint: doResult.endpoint,
      message: 'Instance provisioning started. App will be ready in 2-3 minutes.',
    });
  } catch (err) {
    logger.error('Unexpected error in provision endpoint', {
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    next(err);
  }
});

module.exports = router;
