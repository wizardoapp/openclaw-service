/**
 * Privacy Policy page
 */

import type { Metadata } from 'next';
import { Card } from 'antd';

export const metadata: Metadata = {
  title: 'Privacy Policy - OpenClaw',
  description: 'OpenClaw Privacy Policy',
};

export default function PrivacyPage(): React.ReactElement {
  return (
    <div className="py-12">
      <Card className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Privacy Policy</h1>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Introduction</h2>
            <p>
              OpenClaw ("we", "our", or "us") operates the website. This page informs you of our
              policies regarding the collection, use, and disclosure of personal data when you use
              our service and the choices you have associated with that data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Information Collection and Use</h2>
            <p>We collect several different types of information for various purposes to provide and improve our service to you.</p>

            <h3 className="text-xl font-semibold mt-4 mb-2">2.1 Personal Data</h3>
            <p>While using our service, we may ask you to provide us with certain personally identifiable information that can be used to contact or identify you ("Personal Data"):</p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Email address</li>
              <li>Company name</li>
              <li>Cookies and Usage Data</li>
            </ul>

            <h3 className="text-xl font-semibold mt-4 mb-2">2.2 API Credentials</h3>
            <p>
              When you provision an instance, you provide API credentials (Anthropic API Key, Telegram Bot Token). These are:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Encrypted at rest using industry-standard encryption (AES-256)</li>
              <li>Never logged or stored in plain text</li>
              <li>Only used to operate your instance</li>
              <li>Never shared with third parties except as necessary for your service</li>
            </ul>

            <h3 className="text-xl font-semibold mt-4 mb-2">2.3 Usage Data</h3>
            <p>
              We may collect information on how the Service is accessed and used ("Usage Data"). This may include information such as:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Your computer's IP address</li>
              <li>Browser type and version</li>
              <li>Pages visited</li>
              <li>Time and date stamps</li>
              <li>Time spent on pages</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Use of Data</h2>
            <p>OpenClaw uses the collected data for various purposes:</p>
            <ul className="list-disc list-inside space-y-2">
              <li>To provide and maintain the service</li>
              <li>To notify you about changes to our service</li>
              <li>To allow you to participate in interactive features of our service</li>
              <li>To provide customer support</li>
              <li>To gather analysis or valuable information so that we can improve the service</li>
              <li>To monitor the usage of the service</li>
              <li>To detect, prevent and address technical and security issues</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Security of Data</h2>
            <p>
              The security of your data is important to us but remember that no method of
              transmission over the Internet or method of electronic storage is 100% secure. While
              we strive to use commercially acceptable means to protect your Personal Data, we
              cannot guarantee its absolute security.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Data Retention</h2>
            <p>
              We will retain your Personal Data only for as long as necessary for the purposes set
              out in this Privacy Policy. We will retain and use your Personal Data to the extent
              necessary to comply with our legal obligations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Third-Party Services</h2>
            <p>
              Our service may use third-party services to facilitate our service ("Third-Party
              Service Providers"):
            </p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Supabase (Database)</li>
              <li>DigitalOcean (Infrastructure)</li>
              <li>Anthropic (AI Services)</li>
            </ul>
            <p className="mt-2">
              These third parties have their own privacy policies. We encourage you to review
              their privacy policies to understand their privacy practices.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Changes to This Privacy Policy</h2>
            <p>
              We may update our Privacy Policy from time to time. We will notify you of any
              changes by posting the new Privacy Policy on this page and updating the "effective
              date" at the bottom of this Privacy Policy.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Contact Us</h2>
            <p>
              If you have any questions about this Privacy Policy, please contact us:
            </p>
            <p className="mt-2">
              <strong>Email:</strong> privacy@openclaw.io
              <br />
              <strong>Support:</strong> support@openclaw.io
            </p>
          </section>

          <p className="text-sm text-gray-600 dark:text-gray-400 mt-8">
            Last updated: {new Date().getFullYear()}
          </p>
        </div>
      </Card>
    </div>
  );
}
