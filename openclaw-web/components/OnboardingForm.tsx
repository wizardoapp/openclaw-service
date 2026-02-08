/**
 * Onboarding form component
 */

'use client';

import { useState } from 'react';
import { Form, Input, Button, Checkbox, Card, Alert, Row, Col, Spin } from 'antd';
import { EyeInvisibleOutlined, EyeOutlined, CopyOutlined } from '@ant-design/icons';
import type { FormInstance } from 'antd';
import { provisionRequestSchema, validateProvisionRequest } from '@/lib/validation';
import { provisionInstance } from '@/lib/api';
import type { ProvisionRequest, ProvisionResponse, ApiError } from '@/lib/types';
import SuccessModal from './SuccessModal';

type OnboardingFormProps = {
  onSuccess?: (response: ProvisionResponse) => void;
};

export default function OnboardingForm({ onSuccess }: OnboardingFormProps): React.ReactElement {
  const [form] = Form.useForm<ProvisionRequest>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successResponse, setSuccessResponse] = useState<ProvisionResponse | null>(null);
  const [showPassword, setShowPassword] = useState({
    anthropic: false,
    telegram: false,
  });

  const handleSubmit = async (values: ProvisionRequest): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // Validate with Zod
      const validation = validateProvisionRequest(values);
      if (!validation.success) {
        const errors = validation.errors;
        const errorMessage = Object.values(errors).join('; ');
        setError(errorMessage);
        setLoading(false);
        return;
      }

      // Call API
      const response = await provisionInstance(validation.data);
      setSuccessResponse(response);

      if (onSuccess) {
        onSuccess(response);
      }

      // Reset form
      form.resetFields();
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to provision instance. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (successResponse) {
    return <SuccessModal response={successResponse} />;
  }

  return (
    <div className="w-full max-w-2xl mx-auto">
      <Card className="shadow-lg">
        <h1 className="text-3xl font-bold mb-2 text-center">Deploy Your Instance</h1>
        <p className="text-gray-600 dark:text-gray-400 text-center mb-8">
          Fill out the form below to deploy your OpenClaw bot instance in minutes
        </p>

        {error && (
          <Alert
            message="Error"
            description={error}
            type="error"
            closable
            onClose={() => setError(null)}
            className="mb-6"
          />
        )}

        <Spin spinning={loading} tip="Provisioning your instance...">
          <Form
            form={form}
            layout="vertical"
            onFinish={handleSubmit}
            autoComplete="off"
            requiredMark="optional"
            disabled={loading}
          >
            {/* Company/Bot Name */}
            <Form.Item
              label="Company or Bot Name"
              name="companyName"
              rules={[
                {
                  required: true,
                  message: 'Please enter your company or bot name',
                },
                {
                  min: 3,
                  message: 'Name must be at least 3 characters',
                },
                {
                  max: 50,
                  message: 'Name must be at most 50 characters',
                },
                {
                  pattern: /^[a-zA-Z0-9\s\-_.]+$/,
                  message: 'Only letters, numbers, spaces, hyphens, underscores, and periods are allowed',
                },
              ]}
              tooltip="This will be used to identify your instance"
            >
              <Input
                placeholder="e.g., My Awesome Bot"
                size="large"
                disabled={loading}
              />
            </Form.Item>

            {/* Email */}
            <Form.Item
              label="Email Address"
              name="email"
              rules={[
                {
                  required: true,
                  message: 'Please enter your email',
                },
                {
                  type: 'email',
                  message: 'Please enter a valid email',
                },
              ]}
              tooltip="We will use this to notify you about your instance"
            >
              <Input
                placeholder="you@example.com"
                size="large"
                type="email"
                disabled={loading}
              />
            </Form.Item>

            {/* Anthropic API Key */}
            <Form.Item
              label="Anthropic API Key"
              name="anthropicApiKey"
              rules={[
                {
                  required: true,
                  message: 'Anthropic API key is required',
                },
                {
                  min: 20,
                  message: 'API key appears to be invalid',
                },
              ]}
              tooltip="Your Anthropic API key for Claude. Get one at api.anthropic.com"
            >
              <Input.Password
                placeholder="sk-ant-..."
                size="large"
                iconRender={(visible) =>
                  visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                }
                disabled={loading}
              />
            </Form.Item>

            {/* Telegram Bot Token */}
            <Form.Item
              label="Telegram Bot Token"
              name="telegramBotToken"
              rules={[
                {
                  required: true,
                  message: 'Telegram bot token is required',
                },
                {
                  pattern: /^\d+:[A-Za-z0-9_-]+$/,
                  message: 'Invalid Telegram bot token format',
                },
              ]}
              tooltip="Get this from @BotFather on Telegram"
            >
              <Input.Password
                placeholder="123456789:ABCDefGHIjklMnoPQRstUVwxyz"
                size="large"
                iconRender={(visible) =>
                  visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                }
                disabled={loading}
              />
            </Form.Item>

            {/* Telegram Chat ID (Optional) */}
            <Form.Item
              label="Telegram Chat ID (Optional)"
              name="telegramChatId"
              tooltip="Your personal Telegram chat ID for notifications (optional)"
            >
              <Input
                placeholder="Leave blank to use bot default"
                size="large"
                disabled={loading}
              />
            </Form.Item>

            {/* Terms Agreement */}
            <Form.Item
              name="termsAgreed"
              valuePropName="checked"
              rules={[
                {
                  validator: (_, value) =>
                    value
                      ? Promise.resolve()
                      : Promise.reject(new Error('You must agree to the terms')),
                },
              ]}
            >
              <Checkbox className="text-gray-700 dark:text-gray-300">
                I agree to the{' '}
                <a href="/terms" className="text-primary hover:text-blue-600">
                  Terms of Service
                </a>{' '}
                and{' '}
                <a href="/privacy" className="text-primary hover:text-blue-600">
                  Privacy Policy
                </a>
              </Checkbox>
            </Form.Item>

            {/* Submit Button */}
            <Form.Item>
              <Button
                type="primary"
                size="large"
                htmlType="submit"
                loading={loading}
                disabled={loading}
                className="w-full font-semibold"
              >
                {loading ? 'Provisioning...' : 'Deploy Instance'}
              </Button>
            </Form.Item>
          </Form>
        </Spin>

        <div className="mt-8 p-4 bg-blue-50 dark:bg-blue-900 border border-blue-200 dark:border-blue-700 rounded-lg">
          <p className="text-sm text-gray-700 dark:text-gray-300">
            <strong>What happens next?</strong> After clicking Deploy, your instance will be
            created and provisioned automatically. You'll receive a confirmation with your unique
            endpoint URL and credentials. Your bot should be live within 2-3 minutes.
          </p>
        </div>
      </Card>
    </div>
  );
}
