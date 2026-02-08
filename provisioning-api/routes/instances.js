const express = require('express');
const digitalocean = require('../services/digitalocean');
const database = require('../services/database');
const logger = require('../services/logger');

const router = express.Router();

/**
 * GET /api/instance/:customerId
 * Retrieves the current status of a customer instance
 *
 * Response:
 * {
 *   "success": boolean,
 *   "data": {
 *     "id": "string",
 *     "name": "string",
 *     "status": "string" (active, inactive, pending, etc),
 *     "endpoint": "string",
 *     "appId": "string",
 *     "created_at": "ISO string",
 *     "updated_at": "ISO string"
 *   },
 *   "error": "string (if failed)"
 * }
 */
router.get('/:customerId', async (req: any, res: any, next: any) => {
  try {
    const customerId = req.params.customerId;

    if (!customerId || typeof customerId !== 'string') {
      logger.warn('Invalid customer ID in request', { customerId });
      return res.status(400).json({
        success: false,
        error: 'Invalid customer ID',
      });
    }

    logger.debug('Fetching instance status', { customerId });

    // Get customer from database
    const dbResult = await database.getCustomer(customerId);

    if (!dbResult.success || !dbResult.data) {
      logger.warn('Customer not found', { customerId });
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    const customer = dbResult.data;

    // Get app status from DigitalOcean
    const doResult = await digitalocean.getApp(customer.app_id);

    if (!doResult.success) {
      logger.error('Failed to fetch app status', {
        customerId,
        appId: customer.app_id,
        error: doResult.error,
      });
      // Return partial data from database if DO API call fails
      return res.status(200).json({
        success: true,
        data: {
          id: customer.id,
          name: customer.name,
          status: customer.status,
          endpoint: customer.endpoint,
          appId: customer.app_id,
          created_at: customer.created_at,
          updated_at: customer.updated_at,
        },
        warning: 'Real-time status unavailable',
      });
    }

    logger.debug('Instance status retrieved', {
      customerId,
      status: doResult.data.status,
    });

    res.status(200).json({
      success: true,
      data: {
        id: customer.id,
        name: customer.name,
        status: doResult.data.status || customer.status,
        endpoint: customer.endpoint,
        appId: customer.app_id,
        live_url: doResult.data.live_url,
        created_at: customer.created_at,
        updated_at: customer.updated_at,
      },
    });
  } catch (err) {
    logger.error('Unexpected error in get instance endpoint', {
      customerId: req.params.customerId,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    next(err);
  }
});

/**
 * DELETE /api/instance/:customerId
 * Deletes a customer instance (both from DO and database)
 *
 * Response:
 * {
 *   "success": boolean,
 *   "error": "string (if failed)"
 * }
 */
router.delete('/:customerId', async (req: any, res: any, next: any) => {
  try {
    const customerId = req.params.customerId;

    if (!customerId || typeof customerId !== 'string') {
      logger.warn('Invalid customer ID in delete request', { customerId });
      return res.status(400).json({
        success: false,
        error: 'Invalid customer ID',
      });
    }

    logger.info('Deleting instance', { customerId });

    // Get customer from database
    const dbResult = await database.getCustomer(customerId);

    if (!dbResult.success || !dbResult.data) {
      logger.warn('Customer not found for deletion', { customerId });
      return res.status(404).json({
        success: false,
        error: 'Customer not found',
      });
    }

    const customer = dbResult.data;

    // Delete app from DigitalOcean
    logger.info('Deleting DigitalOcean app', {
      customerId,
      appId: customer.app_id,
    });
    const doResult = await digitalocean.deleteApp(customer.app_id);

    if (!doResult.success) {
      logger.error('Failed to delete DigitalOcean app', {
        customerId,
        appId: customer.app_id,
        error: doResult.error,
      });
      // Continue to mark as deleted in database anyway
      // (manual cleanup of DO app may be needed)
    }

    // Mark customer as deleted in database
    const deleteResult = await database.deleteCustomer(customerId);

    if (!deleteResult.success) {
      logger.error('Failed to mark customer as deleted', {
        customerId,
        error: deleteResult.error,
      });
      return res.status(500).json({
        success: false,
        error: 'Failed to delete instance',
      });
    }

    // Log deletion
    await database.logAction(
      customerId,
      'instance_delete',
      { appId: customer.app_id },
      'success'
    );

    logger.info('Instance deleted successfully', { customerId });

    res.status(200).json({
      success: true,
      message: 'Instance deleted successfully',
    });
  } catch (err) {
    logger.error('Unexpected error in delete instance endpoint', {
      customerId: req.params.customerId,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    next(err);
  }
});

module.exports = router;
