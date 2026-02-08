/**
 * Terms of Service page
 */

import type { Metadata } from 'next';
import { Card } from 'antd';

export const metadata: Metadata = {
  title: 'Terms of Service - OpenClaw',
  description: 'OpenClaw Terms of Service',
};

export default function TermsPage(): React.ReactElement {
  return (
    <div className="py-12">
      <Card className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold mb-8">Terms of Service</h1>

        <div className="prose dark:prose-invert max-w-none space-y-6">
          <section>
            <h2 className="text-2xl font-bold mb-4">1. Acceptance of Terms</h2>
            <p>
              By accessing and using OpenClaw, you accept and agree to be bound by the terms and
              provision of this agreement. If you do not agree to abide by the above, please do
              not use this service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Use License</h2>
            <p>
              Permission is granted to temporarily download one copy of the materials (information
              or software) from OpenClaw for personal, non-commercial transitory viewing only.
              This is the grant of a license, not a transfer of title, and under this license you
              may not:
            </p>
            <ul className="list-disc list-inside space-y-2 mt-2">
              <li>Modify or copy the materials</li>
              <li>Use the materials for any commercial purpose or for any public display</li>
              <li>Attempt to decompile or reverse engineer any software contained on OpenClaw</li>
              <li>Remove any copyright or other proprietary notations from the materials</li>
              <li>
                Transfer the materials to another person or "mirror" the materials on any other
                server
              </li>
              <li>
                Attempt to gain unauthorized access to any portion or feature of OpenClaw, or any
                other systems or networks connected to OpenClaw
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Disclaimer</h2>
            <p>
              The materials on OpenClaw are provided on an "as is" basis. OpenClaw makes no
              warranties, expressed or implied, and hereby disclaims and negates all other
              warranties including, without limitation, implied warranties or conditions of
              merchantability, fitness for a particular purpose, or non-infringement of
              intellectual property or other violation of rights.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Limitations</h2>
            <p>
              In no event shall OpenClaw or its suppliers be liable for any damages (including,
              without limitation, damages for loss of data or profit, or due to business
              interruption) arising out of the use or inability to use the materials on OpenClaw,
              even if OpenClaw or an authorized representative has been notified orally or in
              writing of the possibility of such damage.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Accuracy of Materials</h2>
            <p>
              The materials appearing on OpenClaw could include technical, typographical, or
              photographic errors. OpenClaw does not warrant that any of the materials on its
              internet web site are accurate, complete, or current. OpenClaw may make changes to
              the materials contained on its web site at any time without notice.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Links</h2>
            <p>
              OpenClaw has not reviewed all of the sites linked to its internet web site and is
              not responsible for the contents of any such linked site. The inclusion of any link
              does not imply endorsement by OpenClaw of the site. Use of any such linked web site
              is at the user's own risk.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Modifications</h2>
            <p>
              OpenClaw may revise these terms of service for its web site at any time without
              notice. By using this web site, you are agreeing to be bound by the then current
              version of these terms of service.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">8. Governing Law</h2>
            <p>
              These terms and conditions are governed by and construed in accordance with the laws
              of the jurisdiction in which OpenClaw operates, and you irrevocably submit to the
              exclusive jurisdiction of the courts in that location.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">9. Contact Information</h2>
            <p>
              If you have any questions about these Terms of Service, please contact us at:
            </p>
            <p className="mt-2">
              <strong>Email:</strong> support@openclaw.io
              <br />
              <strong>Address:</strong> [Company Address]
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
