/**
 * Dashboard page - Shows instance status
 */

'use client';

import { useEffect, useState } from 'react';
import { Card, Row, Col, Statistic, Tag, Button, Spin, Alert, Space, Divider } from 'antd';
import {
  CopyOutlined,
  LinkOutlined,
  CheckCircleOutlined,
  ClockCircleOutlined,
  ReloadOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';
import Link from 'next/link';
import { getInstanceStatus } from '@/lib/api';
import type { InstanceStatusResponse, ApiError } from '@/lib/types';

type DashboardPageProps = {
  params: {
    customerId: string;
  };
};

const STATUS_COLORS: Record<string, string> = {
  provisioning: 'processing',
  deploying: 'processing',
  running: 'success',
  failed: 'error',
  stopped: 'warning',
};

const STATUS_ICONS: Record<string, React.ReactElement> = {
  provisioning: <ClockCircleOutlined />,
  deploying: <ClockCircleOutlined />,
  running: <CheckCircleOutlined />,
  failed: <ExclamationCircleOutlined />,
  stopped: <ClockCircleOutlined />,
};

export default function DashboardPage({ params }: DashboardPageProps): React.ReactElement {
  const { customerId } = params;
  const [instance, setInstance] = useState<InstanceStatusResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  // Fetch instance status
  const fetchStatus = async (): Promise<void> => {
    try {
      const data = await getInstanceStatus(customerId);
      setInstance(data);
      setError(null);
    } catch (err) {
      const apiError = err as ApiError;
      setError(apiError.message || 'Failed to load instance status');
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    fetchStatus();

    // Auto-refresh every 10 seconds if still provisioning
    const interval = setInterval(async () => {
      const data = await getInstanceStatus(customerId).catch(() => null);
      if (data) {
        setInstance(data);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [customerId]);

  const handleRefresh = async (): Promise<void> => {
    setRefreshing(true);
    await fetchStatus();
    setRefreshing(false);
  };

  const handleCopyEndpoint = (): void => {
    if (instance) {
      navigator.clipboard.writeText(instance.endpoint);
    }
  };

  const handleCopyCustomerId = (): void => {
    navigator.clipboard.writeText(customerId);
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-96">
        <Spin size="large" tip="Loading instance status..." />
      </div>
    );
  }

  if (error || !instance) {
    return (
      <div className="max-w-2xl mx-auto">
        <Alert
          message="Error Loading Instance"
          description={error || 'Instance not found'}
          type="error"
          showIcon
          className="mb-6"
        />
        <Link href="/">
          <Button type="primary">Return Home</Button>
        </Link>
      </div>
    );
  }

  const isRunning = instance.status === 'running';
  const isFailed = instance.status === 'failed';
  const createdAt = new Date(instance.createdAt);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Instance Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-400">
            Monitor your OpenClaw bot instance
          </p>
        </div>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          loading={refreshing}
          onClick={handleRefresh}
        >
          Refresh
        </Button>
      </div>

      {/* Error Alert */}
      {isFailed && (
        <Alert
          message="Instance Failed"
          description={
            instance.error || 'Your instance encountered an error. Please contact support.'
          }
          type="error"
          showIcon
          closable
        />
      )}

      {/* Status Card */}
      <Card className="shadow-lg">
        <Row gutter={[24, 24]}>
          <Col xs={24} md={8}>
            <Statistic
              title="Status"
              value={instance.status.toUpperCase()}
              prefix={STATUS_ICONS[instance.status]}
              valueStyle={{ color: '#1890ff' }}
            />
          </Col>
          <Col xs={24} md={8}>
            <Statistic
              title="Created"
              value={createdAt.toLocaleDateString()}
              suffix={createdAt.toLocaleTimeString()}
            />
          </Col>
          <Col xs={24} md={8}>
            <Statistic
              title="Ready In"
              value={
                isRunning ? 'Ready' : instance.estimatedReadyTime || '2-3 minutes'
              }
            />
          </Col>
        </Row>

        <Divider />

        <Space direction="vertical" className="w-full">
          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Customer ID
            </label>
            <div className="flex items-center gap-2 break-all font-mono text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700">
              <span className="flex-1">{customerId}</span>
              <CopyOutlined
                onClick={handleCopyCustomerId}
                className="cursor-pointer text-primary hover:text-blue-600"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Endpoint URL
            </label>
            <div className="flex items-center gap-2 break-all font-mono text-sm bg-gray-50 dark:bg-gray-800 p-3 rounded border border-gray-200 dark:border-gray-700">
              <LinkOutlined className="flex-shrink-0 text-primary" />
              <span className="flex-1">{instance.endpoint}</span>
              <CopyOutlined
                onClick={handleCopyEndpoint}
                className="cursor-pointer text-primary hover:text-blue-600"
              />
            </div>
          </div>

          {instance.status !== 'running' && (
            <Alert
              message="Instance is Provisioning"
              description="Your instance is being set up on DigitalOcean. This usually takes 2-3 minutes. We'll notify you via Telegram when it's ready."
              type="info"
              icon={<ClockCircleOutlined />}
            />
          )}
        </Space>
      </Card>

      {/* Next Steps */}
      {isRunning && (
        <Card title="Next Steps" className="shadow-lg">
          <ol className="list-decimal list-inside space-y-3 text-gray-700 dark:text-gray-300">
            <li>
              <strong>Test your instance:</strong> Use the endpoint URL above to send requests to
              your bot
            </li>
            <li>
              <strong>Configure settings:</strong> Adjust bot behavior and Telegram settings in
              the admin panel
            </li>
            <li>
              <strong>Monitor activity:</strong> Check logs and performance metrics in this
              dashboard
            </li>
            <li>
              <strong>Set up integrations:</strong> Connect your bot to external services as
              needed
            </li>
          </ol>
        </Card>
      )}

      {/* Status Timeline */}
      <Card title="Provisioning Timeline" className="shadow-lg">
        <div className="space-y-4">
          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  instance.status === 'provisioning' ? 'bg-blue-500' : 'bg-green-500'
                }`}
              >
                1
              </div>
              <div className="w-1 h-16 bg-green-500"></div>
            </div>
            <div className="py-2">
              <p className="font-semibold">Form Submitted</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {createdAt.toLocaleTimeString()}
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  ['provisioning', 'deploying'].includes(instance.status)
                    ? 'bg-blue-500'
                    : 'bg-green-500'
                }`}
              >
                2
              </div>
              <div
                className={`w-1 h-16 ${
                  ['deploying', 'running'].includes(instance.status)
                    ? 'bg-green-500'
                    : 'bg-gray-300'
                }`}
              ></div>
            </div>
            <div className="py-2">
              <p className="font-semibold">Infrastructure Setup</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {instance.status === 'running' || ['deploying', 'running'].includes(instance.status)
                  ? 'Completed'
                  : 'In Progress'}
              </p>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex flex-col items-center">
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white ${
                  instance.status === 'running' ? 'bg-green-500' : 'bg-gray-300'
                }`}
              >
                3
              </div>
            </div>
            <div className="py-2">
              <p className="font-semibold">Ready to Use</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                {instance.status === 'running' ? 'Now available' : 'Pending'}
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Help Section */}
      <Card className="bg-blue-50 dark:bg-blue-900">
        <h3 className="font-bold text-lg mb-4">Need Help?</h3>
        <p className="text-gray-700 dark:text-gray-300 mb-4">
          Check out our documentation or contact support:
        </p>
        <Space>
          <Button type="primary" ghost>
            <a href="https://docs.openclaw.io" target="_blank" rel="noopener noreferrer">
              View Docs
            </a>
          </Button>
          <Button>
            <a href="mailto:support@openclaw.io">Email Support</a>
          </Button>
        </Space>
      </Card>
    </div>
  );
}
