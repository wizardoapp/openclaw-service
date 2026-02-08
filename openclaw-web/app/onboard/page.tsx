/**
 * Onboarding page
 */

import type { Metadata } from 'next';
import OnboardingForm from '@/components/OnboardingForm';

export const metadata: Metadata = {
  title: 'Onboard Your Instance - OpenClaw',
  description: 'Deploy your OpenClaw bot instance in minutes with our simple onboarding form.',
};

export default function OnboardPage(): React.ReactElement {
  return (
    <div className="py-12">
      <OnboardingForm />
    </div>
  );
}
