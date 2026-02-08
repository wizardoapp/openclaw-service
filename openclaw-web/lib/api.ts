/**
 * Typed API client for OpenClaw provisioning
 */

import axios, { AxiosError, AxiosInstance } from 'axios';
import type { ProvisionRequest, ProvisionResponse, InstanceStatusResponse, ApiError } from './types';

const API_TIMEOUT = 30000; // 30 seconds
const RETRY_ATTEMPTS = 3;
const RETRY_DELAY = 1000; // 1 second

class ApiClient {
  private client: AxiosInstance;
  private baseUrl: string;

  constructor() {
    this.baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

    this.client = axios.create({
      baseURL: this.baseUrl,
      timeout: API_TIMEOUT,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Add response interceptor for error handling
    this.client.interceptors.response.use(
      (response) => response,
      (error) => this.handleError(error)
    );
  }

  /**
   * Provision a new customer instance
   */
  async provisionInstance(data: ProvisionRequest): Promise<ProvisionResponse> {
    try {
      const response = await this.retryRequest(() =>
        this.client.post<ProvisionResponse>('/api/provision-instance', data)
      );
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * Get instance status
   */
  async getInstanceStatus(customerId: string): Promise<InstanceStatusResponse> {
    try {
      const response = await this.client.get<InstanceStatusResponse>(
        `/api/instance/${customerId}`
      );
      return response.data;
    } catch (error) {
      throw this.formatError(error);
    }
  }

  /**
   * Retry failed requests with exponential backoff
   */
  private async retryRequest<T>(
    request: () => Promise<T>,
    attempt: number = 0
  ): Promise<T> {
    try {
      return await request();
    } catch (error) {
      if (attempt < RETRY_ATTEMPTS && this.isRetryableError(error)) {
        const delay = RETRY_DELAY * Math.pow(2, attempt);
        await new Promise((resolve) => setTimeout(resolve, delay));
        return this.retryRequest(request, attempt + 1);
      }
      throw error;
    }
  }

  /**
   * Check if error is retryable (network errors, timeouts, 5xx errors)
   */
  private isRetryableError(error: unknown): boolean {
    if (error instanceof AxiosError) {
      // Network errors
      if (!error.response) {
        return true;
      }
      // 5xx server errors
      if (error.response.status >= 500) {
        return true;
      }
      // 429 Too Many Requests
      if (error.response.status === 429) {
        return true;
      }
      // 408 Request Timeout
      if (error.response.status === 408) {
        return true;
      }
    }
    return false;
  }

  /**
   * Handle axios errors
   */
  private handleError(error: AxiosError<ApiError>): never {
    const message = error.response?.data?.message || error.message || 'An error occurred';
    const status = error.response?.status;
    const code = error.response?.data?.code;

    const apiError: ApiError = {
      message,
      code,
      status,
    };

    throw apiError;
  }

  /**
   * Format errors for user display
   */
  private formatError(error: unknown): ApiError {
    if (error instanceof AxiosError) {
      if (!error.response) {
        return {
          message: 'Network error. Please check your connection and try again.',
          code: 'NETWORK_ERROR',
          status: 0,
        };
      }

      const status = error.response.status;
      const data = error.response.data as ApiError | undefined;

      if (status === 400) {
        return {
          message: data?.message || 'Invalid request. Please check your input.',
          code: data?.code || 'VALIDATION_ERROR',
          status: 400,
        };
      }

      if (status === 409) {
        return {
          message: data?.message || 'This email is already registered.',
          code: data?.code || 'DUPLICATE_EMAIL',
          status: 409,
        };
      }

      if (status === 422) {
        return {
          message: data?.message || 'One or more fields are invalid.',
          code: data?.code || 'UNPROCESSABLE_ENTITY',
          status: 422,
        };
      }

      if (status >= 500) {
        return {
          message: 'Server error. Please try again in a few moments.',
          code: data?.code || 'SERVER_ERROR',
          status,
        };
      }

      return {
        message: data?.message || 'An error occurred. Please try again.',
        code: data?.code || 'UNKNOWN_ERROR',
        status,
      };
    }

    if (error instanceof Error) {
      return {
        message: error.message || 'An unexpected error occurred.',
        code: 'UNEXPECTED_ERROR',
      };
    }

    return {
      message: 'An unexpected error occurred. Please try again.',
      code: 'UNKNOWN_ERROR',
    };
  }
}

// Singleton instance
export const apiClient = new ApiClient();

// Convenience functions for direct usage
export async function provisionInstance(data: ProvisionRequest): Promise<ProvisionResponse> {
  return apiClient.provisionInstance(data);
}

export async function getInstanceStatus(customerId: string): Promise<InstanceStatusResponse> {
  return apiClient.getInstanceStatus(customerId);
}
