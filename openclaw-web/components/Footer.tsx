/**
 * Footer component
 */

'use client';

import { Layout, Row, Col, Divider } from 'antd';

const { Footer } = Layout;

export default function AppFooter(): React.ReactElement {
  const currentYear = new Date().getFullYear();

  return (
    <Footer className="bg-gray-50 dark:bg-gray-950 border-t border-gray-200 dark:border-gray-800">
      <Row gutter={[40, 20]} className="mb-8">
        <Col xs={24} sm={12} md={6}>
          <h3 className="font-bold text-lg mb-4">OpenClaw</h3>
          <p className="text-gray-600 dark:text-gray-400">
            Enterprise-grade bot provisioning platform
          </p>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <h4 className="font-semibold mb-4">Product</h4>
          <ul className="list-none p-0">
            <li className="mb-2">
              <a href="#features" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Features
              </a>
            </li>
            <li className="mb-2">
              <a href="#pricing" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Pricing
              </a>
            </li>
            <li className="mb-2">
              <a href="#faq" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                FAQ
              </a>
            </li>
          </ul>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <h4 className="font-semibold mb-4">Support</h4>
          <ul className="list-none p-0">
            <li className="mb-2">
              <a href="mailto:support@openclaw.io" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Email Support
              </a>
            </li>
            <li className="mb-2">
              <a href="https://docs.openclaw.io" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Documentation
              </a>
            </li>
            <li className="mb-2">
              <a href="https://status.openclaw.io" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Status Page
              </a>
            </li>
          </ul>
        </Col>

        <Col xs={24} sm={12} md={6}>
          <h4 className="font-semibold mb-4">Legal</h4>
          <ul className="list-none p-0">
            <li className="mb-2">
              <a href="/privacy" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Privacy Policy
              </a>
            </li>
            <li className="mb-2">
              <a href="/terms" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Terms of Service
              </a>
            </li>
            <li className="mb-2">
              <a href="/security" className="text-gray-600 dark:text-gray-400 hover:text-primary">
                Security
              </a>
            </li>
          </ul>
        </Col>
      </Row>

      <Divider />

      <Row justify="space-between" align="middle">
        <Col>
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Copyright © {currentYear} OpenClaw. All rights reserved.
          </p>
        </Col>
        <Col>
          <div className="flex gap-4">
            <a href="https://twitter.com" className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm">
              Twitter
            </a>
            <a href="https://github.com" className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm">
              GitHub
            </a>
            <a href="https://linkedin.com" className="text-gray-600 dark:text-gray-400 hover:text-primary text-sm">
              LinkedIn
            </a>
          </div>
        </Col>
      </Row>
    </Footer>
  );
}
