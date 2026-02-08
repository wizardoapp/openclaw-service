const logger = require('./logger');

/**
 * DigitalOcean App Platform API wrapper
 * Handles all operations related to creating, updating, and deleting customer apps
 */

const API_BASE = 'https://api.digitalocean.com/v2';
const API_TOKEN = process.env.DIGITALOCEAN_API_TOKEN;

if (!API_TOKEN) {
  throw new Error('Missing DIGITALOCEAN_API_TOKEN environment variable');
}

/**
 * Make HTTP request to DigitalOcean API
 * @param {string} method - HTTP method
 * @param {string} path - API endpoint path
 * @param {Object} body - Request body
 * @param {number} retries - Number of retries remaining
 * @returns {Promise<any>} API response
 */
async function makeRequest(
  method: string,
  path: string,
  body: any = null,
  retries: number = 3
): Promise<any> {
  const url = `${API_BASE}${path}`;
  const headers: any = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${API_TOKEN}`,
  };

  try {
    const options: any = {
      method,
      headers,
    };

    if (body) {
      options.body = JSON.stringify(body);
    }

    const response = await fetch(url, options);
    const data = await response.json();

    // Handle API errors
    if (!response.ok) {
      const error = data.message || data.errors?.[0]?.message || 'Unknown error';

      // Retry on transient errors (5xx)
      if (response.status >= 500 && retries > 0) {
        logger.warn('Transient API error, retrying', {
          status: response.status,
          path,
          retriesRemaining: retries - 1,
        });
        await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
        return makeRequest(method, path, body, retries - 1);
      }

      logger.error('DigitalOcean API error', {
        status: response.status,
        path,
        error,
      });

      throw new Error(`API Error (${response.status}): ${error}`);
    }

    return data;
  } catch (err) {
    if (retries > 0 && err instanceof TypeError) {
      // Network error, retry
      logger.warn('Network error, retrying', {
        path,
        error: err instanceof Error ? err.message : 'Unknown',
        retriesRemaining: retries - 1,
      });
      await new Promise(resolve => setTimeout(resolve, 1000 * (4 - retries)));
      return makeRequest(method, path, body, retries - 1);
    }

    logger.error('Failed to make API request', {
      path,
      error: err instanceof Error ? err.message : 'Unknown error',
    });
    throw err;
  }
}

/**
 * Build app specification for DigitalOcean App Platform
 * @param {Object} config - App configuration
 * @returns {Object} App specification for DO API
 */
function buildAppSpec(config: any): any {
  const customerId = config.customerId;
  const appName = `openclaw-${customerId}`;

  return {
    name: appName,
    region: 'nyc',
    services: [
      {
        name: 'openclaw',
        github: {
          repo: 'your-org/openclaw-service',
          branch: 'main',
          deploy_on_push: true,
        },
        build_command: 'npm install',
        run_command: 'npm start',
        source_dir: '/',
        http_port: 18789,
        instance_count: 1,
        instance_size_slug: 'basic-xs',
        envs: [
          {
            key: 'NODE_ENV',
            value: 'production',
          },
          {
            key: 'CUSTOMER_ID',
            value: customerId,
          },
          {
            key: 'ANTHROPIC_API_KEY',
            value: config.anthropicApiKey,
            scope: 'RUN_TIME',
            type: 'SECRET',
          },
          {
            key: 'TELEGRAM_BOT_TOKEN',
            value: config.telegramBotToken,
            scope: 'RUN_TIME',
            type: 'SECRET',
          },
          ...(config.telegramChatId
            ? [
                {
                  key: 'TELEGRAM_CHAT_ID',
                  value: config.telegramChatId,
                  scope: 'RUN_TIME',
                },
              ]
            : []),
        ],
      },
    ],
  };
}

const digitalocean = {
  /**
   * Create a new app on DigitalOcean App Platform
   * @param {Object} config - App configuration
   * @param {string} config.customerId - Unique customer ID
   * @param {string} config.anthropicApiKey - Anthropic API key
   * @param {string} config.telegramBotToken - Telegram bot token
   * @param {string} config.telegramChatId - Telegram chat ID (optional)
   * @returns {Promise<{success: boolean, appId?: string, endpoint?: string, error?: string}>}
   */
  async createApp(config: any): Promise<any> {
    try {
      logger.info('Creating DigitalOcean App Platform app', {
        customerId: config.customerId,
      });

      const appSpec = buildAppSpec(config);
      const response = await makeRequest('POST', '/apps', appSpec);

      const appId = response.app?.id;
      const endpoint = response.app?.live_url;

      if (!appId || !endpoint) {
        logger.error('Invalid response from create app', {
          customerId: config.customerId,
          response,
        });
        return {
          success: false,
          error: 'Invalid response from DigitalOcean API',
        };
      }

      logger.info('App created successfully', {
        customerId: config.customerId,
        appId,
        endpoint,
      });

      return { success: true, appId, endpoint };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      logger.error('Failed to create app', {
        customerId: config.customerId,
        error: errorMsg,
      });
      return { success: false, error: errorMsg };
    }
  },

  /**
   * Get app details from DigitalOcean
   * @param {string} appId - DigitalOcean app ID
   * @returns {Promise<{success: boolean, data?: Object, error?: string}>}
   */
  async getApp(appId: string): Promise<any> {
    try {
      logger.debug('Fetching app details', { appId });

      const response = await makeRequest('GET', `/apps/${appId}`);

      return {
        success: true,
        data: {
          id: response.app?.id,
          name: response.app?.name,
          status: response.app?.status,
          live_url: response.app?.live_url,
          created_at: response.app?.created_at,
          updated_at: response.app?.updated_at,
        },
      };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      logger.error('Failed to get app', { appId, error: errorMsg });
      return { success: false, error: errorMsg };
    }
  },

  /**
   * Update environment variables for an app
   * @param {string} appId - DigitalOcean app ID
   * @param {Object} envs - Environment variables to update
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async updateEnv(appId: string, envs: any): Promise<any> {
    try {
      logger.info('Updating app environment variables', {
        appId,
        envCount: Object.keys(envs).length,
      });

      // Get current app spec
      const getResponse = await makeRequest('GET', `/apps/${appId}`);
      const appSpec = getResponse.app;

      // Update environment variables in the service
      if (appSpec.services && appSpec.services.length > 0) {
        const service = appSpec.services[0];
        service.envs = (service.envs || []).map((env: any) => {
          if (envs[env.key]) {
            return { ...env, value: envs[env.key] };
          }
          return env;
        });

        // Add new env vars not already in the spec
        Object.entries(envs).forEach(([key, value]: any) => {
          if (!service.envs.find((e: any) => e.key === key)) {
            service.envs.push({
              key,
              value,
              scope: 'RUN_TIME',
            });
          }
        });
      }

      await makeRequest('PUT', `/apps/${appId}`, appSpec);

      logger.info('App environment variables updated', { appId });
      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      logger.error('Failed to update environment variables', {
        appId,
        error: errorMsg,
      });
      return { success: false, error: errorMsg };
    }
  },

  /**
   * Delete an app from DigitalOcean
   * @param {string} appId - DigitalOcean app ID
   * @returns {Promise<{success: boolean, error?: string}>}
   */
  async deleteApp(appId: string): Promise<any> {
    try {
      logger.info('Deleting DigitalOcean app', { appId });

      await makeRequest('DELETE', `/apps/${appId}`);

      logger.info('App deleted successfully', { appId });
      return { success: true };
    } catch (err) {
      const errorMsg = err instanceof Error ? err.message : 'Unknown error';
      logger.error('Failed to delete app', { appId, error: errorMsg });
      return { success: false, error: errorMsg };
    }
  },
};

module.exports = digitalocean;
