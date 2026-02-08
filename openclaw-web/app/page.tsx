/**
 * Landing page
 */

import Link from 'next/link';
import { Button, Card, Row, Col, Collapse, Statistic } from 'antd';
import {
  RocketOutlined,
  SafetyOutlined,
  BgColorsOutlined,
  ThunderboltOutlined,
  CheckCircleOutlined,
  ArrowRightOutlined,
} from '@ant-design/icons';

type FeatureProps = {
  icon: React.ReactElement;
  title: string;
  description: string;
};

function Feature({ icon, title, description }: FeatureProps): React.ReactElement {
  return (
    <Card className="h-full shadow-sm hover:shadow-md transition-shadow">
      <div className="text-4xl text-primary mb-4">{icon}</div>
      <h3 className="text-xl font-bold mb-2">{title}</h3>
      <p className="text-gray-600 dark:text-gray-400">{description}</p>
    </Card>
  );
}

type FAQItem = {
  key: string;
  label: string;
  children: React.ReactNode;
};

export default function LandingPage(): React.ReactElement {
  const faqItems: FAQItem[] = [
    {
      key: '1',
      label: 'How long does it take to deploy an instance?',
      children: (
        <p>
          Typically 2-3 minutes from the time you submit the onboarding form. We handle all the
          infrastructure setup automatically on DigitalOcean App Platform.
        </p>
      ),
    },
    {
      key: '2',
      label: 'What are the system requirements?',
      children: (
        <p>
          No system requirements! Your instance runs on our infrastructure. You just need a
          Telegram bot token, Anthropic API key, and a valid email address.
        </p>
      ),
    },
    {
      key: '3',
      label: 'Can I customize my bot behavior?',
      children: (
        <p>
          Yes! OpenClaw is highly configurable. You can customize prompts, behaviors, and
          Telegram integration settings. Check the documentation for advanced options.
        </p>
      ),
    },
    {
      key: '4',
      label: 'What happens if my instance fails?',
      children: (
        <p>
          Our monitoring system automatically restarts failed instances. You'll receive a
          notification via Telegram and can check the status in your dashboard anytime.
        </p>
      ),
    },
    {
      key: '5',
      label: 'How is my data secured?',
      children: (
        <p>
          Each customer gets an isolated instance with end-to-end encryption. API keys and tokens
          are encrypted at rest and never logged. We comply with industry security standards.
        </p>
      ),
    },
    {
      key: '6',
      label: 'What if I need to upgrade or downgrade?',
      children: (
        <p>
          You can upgrade or downgrade your plan anytime. Changes take effect immediately, and
          we'll prorate any charges based on your usage.
        </p>
      ),
    },
  ];

  return (
    <>
      {/* Hero Section */}
      <section className="py-20 text-center">
        <div className="max-w-4xl mx-auto mb-8">
          <h1 className="text-5xl md:text-6xl font-bold mb-6 text-gray-900 dark:text-white">
            Deploy Your Bot in <span className="text-primary">Minutes</span>
          </h1>
          <p className="text-xl text-gray-600 dark:text-gray-400 mb-8">
            OpenClaw gives you enterprise-grade bot infrastructure without the complexity.
            Self-service provisioning, automatic scaling, and 24/7 reliability.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/onboard">
              <Button
                type="primary"
                size="large"
                className="h-12 text-base font-semibold"
                icon={<RocketOutlined />}
              >
                Get Started Now
              </Button>
            </Link>
            <Button size="large" className="h-12 text-base font-semibold">
              <a href="#features">Learn More</a>
            </Button>
          </div>
        </div>

        {/* Stats */}
        <Row gutter={[40, 20]} className="mt-12 justify-center">
          <Col xs={24} sm={8}>
            <Statistic
              title="Instances Deployed"
              value={142}
              prefix={<CheckCircleOutlined className="text-green-500" />}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic
              title="Avg Deploy Time"
              value={2}
              suffix="min"
              prefix={<ThunderboltOutlined className="text-yellow-500" />}
            />
          </Col>
          <Col xs={24} sm={8}>
            <Statistic
              title="Uptime SLA"
              value={99.9}
              suffix="%"
              prefix={<SafetyOutlined className="text-blue-500" />}
            />
          </Col>
        </Row>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Why Choose OpenClaw?</h2>

          <Row gutter={[24, 24]}>
            <Col xs={24} md={12} lg={6}>
              <Feature
                icon={<RocketOutlined />}
                title="Instant Deployment"
                description="Deploy a fully functional bot instance in minutes, not days. No infrastructure knowledge required."
              />
            </Col>
            <Col xs={24} md={12} lg={6}>
              <Feature
                icon={<SafetyOutlined />}
                title="Enterprise Security"
                description="Isolated instances, encrypted keys, and compliance with industry standards. Your data is safe."
              />
            </Col>
            <Col xs={24} md={12} lg={6}>
              <Feature
                icon={<BgColorsOutlined />}
                title="Fully Customizable"
                description="Configure bot behavior, Telegram settings, and API parameters to match your needs exactly."
              />
            </Col>
            <Col xs={24} md={12} lg={6}>
              <Feature
                icon={<ThunderboltOutlined />}
                title="Always Available"
                description="99.9% uptime SLA with automatic failover, monitoring, and alerting via Telegram."
              />
            </Col>
          </Row>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-gray-50 dark:bg-gray-800">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Simple, Transparent Pricing</h2>

          <Row gutter={[24, 24]} justify="center">
            <Col xs={24} md={8}>
              <Card className="text-center h-full shadow-sm hover:shadow-lg transition-shadow">
                <h3 className="text-2xl font-bold mb-4">Starter</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-primary">$29</span>
                  <span className="text-gray-600 dark:text-gray-400">/month</span>
                </div>
                <ul className="text-left space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>1 Bot Instance</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Up to 1,000 messages/day</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Email Support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>99.5% Uptime SLA</span>
                  </li>
                </ul>
                <Button type="primary" size="large" block>
                  Get Started
                </Button>
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card
                className="text-center h-full shadow-lg border-primary border-2"
                style={{ borderColor: '#1890ff' }}
              >
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary text-white px-4 py-1 rounded-full text-sm font-bold">
                    Most Popular
                  </span>
                </div>
                <h3 className="text-2xl font-bold mb-4 mt-4">Professional</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-primary">$79</span>
                  <span className="text-gray-600 dark:text-gray-400">/month</span>
                </div>
                <ul className="text-left space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>5 Bot Instances</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Up to 10,000 messages/day</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Priority Email Support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>99.9% Uptime SLA</span>
                  </li>
                </ul>
                <Button type="primary" size="large" block>
                  Get Started
                </Button>
              </Card>
            </Col>

            <Col xs={24} md={8}>
              <Card className="text-center h-full shadow-sm hover:shadow-lg transition-shadow">
                <h3 className="text-2xl font-bold mb-4">Enterprise</h3>
                <div className="mb-6">
                  <span className="text-4xl font-bold text-primary">Custom</span>
                </div>
                <ul className="text-left space-y-3 mb-6">
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Unlimited Instances</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>Unlimited Messages</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>24/7 Phone Support</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>99.99% Uptime SLA</span>
                  </li>
                </ul>
                <Button size="large" block>
                  Contact Sales
                </Button>
              </Card>
            </Col>
          </Row>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-20">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-12">Frequently Asked Questions</h2>

          <Collapse items={faqItems} className="shadow-sm" />
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 to-blue-600 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Deploy Your Bot?</h2>
          <p className="text-xl mb-8 opacity-90">
            Join hundreds of companies using OpenClaw to power their automation
          </p>
          <Link href="/onboard">
            <Button
              type="primary"
              size="large"
              className="h-12 text-base font-semibold bg-white text-blue-600 border-white hover:bg-gray-100"
              icon={<ArrowRightOutlined />}
            >
              Deploy Now
            </Button>
          </Link>
        </div>
      </section>
    </>
  );
}
