/**
 * Header component with navigation
 */

'use client';

import Link from 'next/link';
import { Button, Layout, Row, Col } from 'antd';

const { Header } = Layout;

type HeaderProps = {
  showNav?: boolean;
};

export default function AppHeader({ showNav = true }: HeaderProps): React.ReactElement {
  return (
    <Header className="sticky top-0 z-50 bg-white dark:bg-gray-950 border-b border-gray-200 dark:border-gray-800">
      <Row justify="space-between" align="middle" className="h-full">
        <Col>
          <Link href="/" className="text-2xl font-bold text-primary no-underline">
            <span className="text-2xl">🔐 OpenClaw</span>
          </Link>
        </Col>

        {showNav && (
          <Col>
            <div className="flex gap-4">
              <Link href="/#features">
                <Button type="text" className="font-medium">
                  Features
                </Button>
              </Link>
              <Link href="/#faq">
                <Button type="text" className="font-medium">
                  FAQ
                </Button>
              </Link>
              <Link href="/onboard">
                <Button type="primary" size="large">
                  Get Started
                </Button>
              </Link>
            </div>
          </Col>
        )}
      </Row>
    </Header>
  );
}
