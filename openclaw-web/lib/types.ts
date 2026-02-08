/**
 * Type definitions for the OpenClaw onboarding system
 */

export type ProvisionRequest = {
  companyName: string;
  email: string;
  anthropicApiKey: string;
  telegramBotToken: string;
  telegramChatId?: string;
};

export type ProvisionResponse = {
  customerId: string;
  appId: string;
  endpoint: string;
  status: InstanceStatus;
  createdAt: string;
};

export type InstanceStatus = 'provisioning' | 'deploying' | 'running' | 'failed' | 'stopped';

export type InstanceStatusResponse = {
  customerId: string;
  appId: string;
  status: InstanceStatus;
  endpoint: string;
  createdAt: string;
  estimatedReadyTime?: string;
  error?: string;
};

export type ApiError = {
  message: string;
  code?: string;
  status?: number;
};
