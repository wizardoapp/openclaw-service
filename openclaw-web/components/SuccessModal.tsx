/**
 * Success modal shown after provisioning
 */

'use client';

import { useRouter } from 'next/navigation';
import { Modal, Button, Card, Row, Col, Space, Statistic, Divider, message, Tag } from 'antd';
import {
  CheckCircleOutlined,
  CopyOutlined,
  LinkOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import type { ProvisionResponse } from '@/lib/types';

type SuccessModalProps = {
  response: ProvisionResponse;
};

export default function SuccessModal({ response }: SuccessModalProps): React.ReactElement {
  const router = useRouter();

  const handleCopyEndpoint = (): void => {
    navigator.clipboard.writeText(response.endpoint);
    message.success('Endpoint copied to clipboard');
  };

  const handleCopyCustomerId = (): void => {
    navigator.clipboard.writeText(response.customerId);
    message.success('Customer ID copied to clipboard');
  };

  const handleViewDashboard = (): void => {
    router.push(`/dashboard/${response.customerId}`);
  };

  const handleReturnHome = (): void => {
    router.push('/');
  };

  const createdAt = new Date(response.createdAt);
  const formattedTime = createdAt.toLocaleString();

  return (
    <div className="w-full max-w-3xl mx-auto">
      <Card className="shadow-2xl border-l-4 border-l-green-500">
        {/* Success Header */}
        <div className="text-center mb-8">
          <CheckCircleOutlined className="text-5xl text-green-500 mb-4" />
          <h1 className="text-3xl font-bold text-green-700 dark:text-green-500 mb-2">
            Instance Provisioned Successfully!
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Your OpenClaw bot instance is being deployed
          </p>
        </div>

        <Divider />

        {/* Instance Details */}
        <Row gutter={[24, 24]} className="mb-8">
          <Col xs={24} md={12}>
            <Card bordered={false} className="bg-blue-50 dark:bg-blue-900">
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Customer ID
                </label>
                <div className="flex items-center gap-2 break-all font-mono text-sm bg-white dark:bg-gray-800 p-3 rounded border border-blue-200 dark:border-blue-700">
                  <span className="flex-1 text-blue-700 dark:text-blue-300">{response.customerId}</span>
                  <CopyOutlined
                    onClick={handleCopyCustomerId}
                    className="cursor-pointer text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                  />
                </div>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Status
                </label>
                <Tag color="processing" className="text-sm py-1 px-3">
                  {response.status}
                </Tag>
                <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                  Estimated ready time: 2-3 minutes
                </p>
              </div>
            </Card>
          </Col>

          <Col xs={24} md={12}>
            <Card bordered={false} className="bg-green-50 dark:bg-green-900">
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Your Endpoint URL
                </label>
                <div className="flex items-center gap-2 break-all font-mono text-sm bg-white dark:bg-gray-800 p-3 rounded border border-green-200 dark:border-green-700">
                  <LinkOutlined className="flex-shrink-0 text-green-600 dark:text-green-400" />
                  <span className="flex-1 text-green-700 dark:text-green-300">{response.endpoint}</span>
                  <CopyOutlined
                    onClick={handleCopyEndpoint}
                    className="cursor-pointer text-green-600 dark:text-green-400 hover:text-green-800 dark:hover:text-green-200"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
                  Created At
                </label>
                <p className="text-sm text-gray-600 dark:text-gray-400">{formattedTime}</p>
              </div>
            </Card>
          </Col>
        </Row>

        <Divider />

        {/* Next Steps */}
        <Card bordered={false} className="bg-amber-50 dark:bg-amber-900 mb-8">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <ClockCircleOutlined className="text-amber-600 dark:text-amber-400" />
            Next Steps
          </h3>
          <ol className="list-decimal list-inside space-y-3 text-sm text-gray-700 dark:text-gray-300">
            <li>
              <strong>Wait for provisioning:</strong> Your instance is being set up on
              DigitalOcean App Platform (usually 2-3 minutes)
            </li>
            <li>
              <strong>Save your endpoint:</strong> Use the URL above to access your instance
            </li>
            <li>
              <strong>Configure Telegram:</strong> Your bot will start sending notifications to
              your configured chat
            </li>
            <li>
              <strong>Monitor status:</strong> Check your dashboard to track provisioning progress
            </li>
            <li>
              <strong>Get started:</strong> Once running, your bot will be ready to use
            </li>
          </ol>
        </Card>

        <Divider />

        {/* Action Buttons */}
        <Row gutter={[16, 16]} justify="center">
          <Col xs={24} sm={12} md={8}>
            <Button
              type="primary"
              size="large"
              onClick={handleViewDashboard}
              block
              className="font-semibold"
            >
              View Dashboard
            </Button>
          </Col>
          <Col xs={24} sm={12} md={8}>
            <Button
              size="large"
              onClick={handleReturnHome}
              block
              className="font-semibold"
            >
              Back to Home
            </Button>
          </Col>
        </Row>

        {/* Info Box */}
        <div className="mt-8 p-4 bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg">
          <p className="text-xs text-gray-600 dark:text-gray-400">
            An email confirmation has been sent to your registered email address. You can access
            your dashboard anytime to check the status of your instance. If you experience any issues,
            please contact support at support@openclaw.io
          </p>
        </div>
      </Card>
    </div>
  );
}
