/**
 * Zod schemas for client-side validation
 */

import { z } from 'zod';

export const provisionRequestSchema = z.object({
  companyName: z
    .string()
    .min(3, 'Company name must be at least 3 characters')
    .max(50, 'Company name must be at most 50 characters')
    .regex(/^[a-zA-Z0-9\s\-_.]+$/, 'Company name can only contain letters, numbers, spaces, hyphens, underscores, and periods'),

  email: z
    .string()
    .email('Please enter a valid email address')
    .min(5, 'Email is required'),

  anthropicApiKey: z
    .string()
    .min(1, 'Anthropic API key is required')
    .min(20, 'API key appears invalid'),

  telegramBotToken: z
    .string()
    .min(1, 'Telegram bot token is required')
    .regex(/^\d+:[A-Za-z0-9_-]+$/, 'Invalid Telegram bot token format'),

  telegramChatId: z
    .string()
    .optional()
    .refine(
      (val) => !val || /^-?\d+$/.test(val),
      'Telegram chat ID must be a number'
    ),
});

export type ProvisionRequestType = z.infer<typeof provisionRequestSchema>;

export const instanceStatusSchema = z.object({
  customerId: z.string(),
  appId: z.string(),
  status: z.enum(['provisioning', 'deploying', 'running', 'failed', 'stopped']),
  endpoint: z.string().url(),
  createdAt: z.string(),
  estimatedReadyTime: z.string().optional(),
  error: z.string().optional(),
});

export type InstanceStatusType = z.infer<typeof instanceStatusSchema>;

/**
 * Validate provision request data
 */
export function validateProvisionRequest(
  data: unknown
): { success: true; data: ProvisionRequestType } | { success: false; errors: Record<string, string> } {
  const result = provisionRequestSchema.safeParse(data);

  if (!result.success) {
    const errors: Record<string, string> = {};
    result.error.errors.forEach((error) => {
      const path = error.path.join('.');
      errors[path] = error.message;
    });
    return { success: false, errors };
  }

  return { success: true, data: result.data };
}

/**
 * Validate instance status response
 */
export function validateInstanceStatus(
  data: unknown
): { success: true; data: InstanceStatusType } | { success: false; error: string } {
  const result = instanceStatusSchema.safeParse(data);

  if (!result.success) {
    return { success: false, error: 'Invalid status response from server' };
  }

  return { success: true, data: result.data };
}
