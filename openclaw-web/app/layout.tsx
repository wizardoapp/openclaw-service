/**
 * Root layout component
 */

import type { Metadata, Viewport } from 'next';
import { ConfigProvider, Layout } from 'antd';
import AppHeader from '@/components/Header';
import AppFooter from '@/components/Footer';
import './globals.css';

const { Content } = Layout;

export const metadata: Metadata = {
  title: 'OpenClaw - Bot Provisioning Platform',
  description:
    'Deploy your own OpenClaw bot instance in minutes. Professional-grade automation at your fingertips.',
  keywords: [
    'bot',
    'automation',
    'provisioning',
    'telegram',
    'claude',
    'api',
  ],
  authors: [{ name: 'OpenClaw' }],
  creator: 'OpenClaw',
  openGraph: {
    type: 'website',
    locale: 'en_US',
    url: 'https://openclaw.io',
    siteName: 'OpenClaw',
    title: 'OpenClaw - Bot Provisioning Platform',
    description:
      'Deploy your own OpenClaw bot instance in minutes. Professional-grade automation at your fingertips.',
    images: [
      {
        url: 'https://openclaw.io/og-image.png',
        width: 1200,
        height: 630,
        alt: 'OpenClaw Platform',
        type: 'image/png',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'OpenClaw - Bot Provisioning Platform',
    description:
      'Deploy your own OpenClaw bot instance in minutes. Professional-grade automation at your fingertips.',
    images: ['https://openclaw.io/twitter-image.png'],
  },
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: '#1890ff',
};

type RootLayoutProps = {
  children: React.ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps): React.ReactElement {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="x-ua-compatible" content="ie=edge" />
        <link rel="icon" href="/favicon.ico" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
      </head>
      <body>
        <ConfigProvider
          theme={{
            token: {
              colorPrimary: '#1890ff',
              colorSuccess: '#52c41a',
              colorError: '#f5222d',
              colorWarning: '#faad14',
              colorInfo: '#1890ff',
              fontSize: 14,
              fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
              borderRadius: 6,
            },
          }}
        >
          <Layout className="min-h-screen flex flex-col">
            <AppHeader />

            <Content className="flex-1 bg-gray-50 dark:bg-gray-900">
              <div className="container mx-auto px-4 py-12">{children}</div>
            </Content>

            <AppFooter />
          </Layout>
        </ConfigProvider>
      </body>
    </html>
  );
}
