const { createClient } = require('@supabase/supabase-js');
const logger = require('./logger');

/**
 * Initialize Supabase client for database operations
 * Validates required environment variables at startup
 */
if (!process.env.SUPABASE_URL || !process.env.SUPABASE_KEY) {
  throw new Error('Missing required Supabase environment variables');
}

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_KEY
);

/**
 * Database service providing typed operations for customer management
 */
const database = {
  /**
   * Create a new customer record in database
   * @param {Object} data - Customer data
   * @param {string} data.id - Unique customer ID
   * @param {string} data.name - Customer name
   * @param {string} data.email - Customer email
   * @param {string} data.appId - DigitalOcean app ID
   * @param {string} data.endpoint - Customer app endpoint URL
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async createCustomer(data: any): Promise<any> {
    try {
      const { data: result, error } = await supabase
        .from('customers')
        .insert([
          {
            id: data.id,
            name: data.name,
            email: data.email,
            app_id: data.appId,
            endpoint: data.endpoint,
            status: 'provisioning',
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        logger.error('Failed to create customer', {
          email: data.email,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      logger.info('Customer created successfully', {
        customerId: data.id,
        email: data.email,
      });

      return { success: true, data: result };
    } catch (err) {
      logger.error('Exception creating customer', {
        email: data.email,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return {
        success: false,
        error: 'Database error occurred',
      };
    }
  },

  /**
   * Fetch customer by ID
   * @param {string} customerId - Customer ID
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async getCustomer(customerId: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('id', customerId)
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return { success: false, error: 'Customer not found' };
        }
        logger.error('Failed to fetch customer', {
          customerId,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (err) {
      logger.error('Exception fetching customer', {
        customerId,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return { success: false, error: 'Database error occurred' };
    }
  },

  /**
   * Fetch customer by email address
   * @param {string} email - Customer email
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async getCustomerByEmail(email: string): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('customers')
        .select('*')
        .eq('email', email.toLowerCase())
        .single();

      if (error) {
        if (error.code === 'PGRST116') {
          // No rows returned
          return { success: false, error: null };
        }
        logger.error('Failed to fetch customer by email', {
          email,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (err) {
      logger.error('Exception fetching customer by email', {
        email,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return { success: false, error: 'Database error occurred' };
    }
  },

  /**
   * Update customer record
   * @param {string} customerId - Customer ID
   * @param {Object} updates - Fields to update
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async updateCustomer(customerId: string, updates: any): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('customers')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', customerId)
        .select()
        .single();

      if (error) {
        logger.error('Failed to update customer', {
          customerId,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      logger.info('Customer updated successfully', {
        customerId,
        updates: Object.keys(updates),
      });

      return { success: true, data };
    } catch (err) {
      logger.error('Exception updating customer', {
        customerId,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return { success: false, error: 'Database error occurred' };
    }
  },

  /**
   * Log action to audit log table
   * @param {string} customerId - Customer ID
   * @param {string} action - Action name (e.g., 'provision_start')
   * @param {Object} details - Action details
   * @param {string} status - Action status (success, failed)
   * @param {string} errorMessage - Error message if failed
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async logAction(
    customerId: string,
    action: string,
    details: any = {},
    status: string = 'pending',
    errorMessage: string | null = null
  ): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('audit_log')
        .insert([
          {
            customer_id: customerId,
            action,
            status,
            details,
            error_message: errorMessage,
            created_at: new Date().toISOString(),
          },
        ])
        .select()
        .single();

      if (error) {
        logger.error('Failed to log action', {
          customerId,
          action,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      return { success: true, data };
    } catch (err) {
      logger.error('Exception logging action', {
        customerId,
        action,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return { success: false, error: 'Failed to log action' };
    }
  },

  /**
   * Delete customer (soft delete - mark as deleted)
   * @param {string} customerId - Customer ID
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async deleteCustomer(customerId: string): Promise<any> {
    try {
      const { error } = await supabase
        .from('customers')
        .update({
          status: 'deleted',
          updated_at: new Date().toISOString(),
        })
        .eq('id', customerId);

      if (error) {
        logger.error('Failed to delete customer', {
          customerId,
          error: error.message,
        });
        return { success: false, error: error.message };
      }

      logger.info('Customer marked as deleted', { customerId });
      return { success: true };
    } catch (err) {
      logger.error('Exception deleting customer', {
        customerId,
        error: err instanceof Error ? err.message : 'Unknown error',
      });
      return { success: false, error: 'Database error occurred' };
    }
  },
};

module.exports = database;
