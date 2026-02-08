# OpenClaw Web - SaaS Onboarding Platform

A production-ready Next.js application for onboarding customers to the OpenClaw bot provisioning service.

## Overview

This application provides:
- Professional landing page with features and pricing
- Self-service onboarding form with validation
- Real-time instance status dashboard
- Secure API credential handling
- Responsive design for all devices
- Dark/light mode support

## Tech Stack

- **Framework**: Next.js 14.2+ with TypeScript
- **UI Components**: Ant Design v6
- **Styling**: Tailwind CSS
- **Validation**: Zod v4
- **HTTP Client**: Axios
- **State Management**: React Hooks + Component State
- **Deployment**: DigitalOcean App Platform

## Project Structure

```
openclaw-web/
├── app/
│   ├── layout.tsx                 # Root layout with theme setup
│   ├── page.tsx                   # Landing page
│   ├── globals.css                # Global styles
│   ├── api/
│   │   ├── provision-instance/
│   │   │   └── route.ts           # POST /api/provision-instance
│   │   └── instance/
│   │       └── [customerId]/
│   │           └── route.ts       # GET /api/instance/[customerId]
│   ├── onboard/
│   │   └── page.tsx               # Onboarding form page
│   ├── dashboard/
│   │   └── [customerId]/
│   │       └── page.tsx           # Instance dashboard
│   ├── privacy/
│   │   └── page.tsx               # Privacy policy
│   └── terms/
│       └── page.tsx               # Terms of service
├── components/
│   ├── Header.tsx                 # Navigation header
│   ├── Footer.tsx                 # Footer with links
│   ├── OnboardingForm.tsx         # Main onboarding form
│   └── SuccessModal.tsx           # Success confirmation modal
├── lib/
│   ├── api.ts                     # Typed API client
│   ├── types.ts                   # TypeScript interfaces
│   └── validation.ts              # Zod schemas
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
└── .env.example
```

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn
- Provisioning API running on localhost:3000 (development) or configured via NEXT_PUBLIC_API_URL

### Setup

1. Install dependencies:
```bash
cd openclaw-web
npm install
```

2. Create environment file:
```bash
cp .env.example .env.local
```

3. Configure environment variables:
```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:3000  # Dev: localhost:3000, Prod: https://api.yourdomain.com
NODE_ENV=development
```

4. Start development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`.

## Usage

### Development

```bash
# Start development server
npm run dev

# Type checking
npm run type-check

# Build for production
npm run build

# Start production server
npm start

# Linting
npm run lint
```

### Environment Variables

| Variable | Description | Example |
|----------|-------------|---------|
| `NEXT_PUBLIC_API_URL` | Backend API URL | `http://localhost:3000` or `https://api.yourdomain.com` |
| `NODE_ENV` | Environment | `development` or `production` |

## Features

### Landing Page (`/`)

- Hero section with value proposition
- Feature highlights (4 key features)
- Pricing tiers (Starter, Professional, Enterprise)
- FAQ section with 6 common questions
- Professional typography and design
- Fully responsive (mobile-first)
- SEO optimized

### Onboarding Form (`/onboard`)

**Form Fields:**
- Company/Bot Name (3-50 characters)
- Email (valid email format)
- Anthropic API Key (hidden input)
- Telegram Bot Token (hidden input)
- Telegram Chat ID (optional)
- Terms of Service agreement (required)

**Validation:**
- Client-side validation with Zod
- Server-side validation via API
- User-friendly error messages
- Real-time field validation

**Features:**
- Loading state during submission
- Success modal with next steps
- Automatic form reset on success
- Retry logic for network failures
- Error recovery

### Success Modal

After provisioning, users see:
- Confirmation message
- Customer ID (copyable)
- Unique endpoint URL (copyable)
- Creation timestamp
- Next steps guide
- Dashboard link
- Status tracking badge

### Instance Dashboard (`/dashboard/[customerId]`)

- Real-time status display
- Endpoint URL (copyable)
- Customer ID (copyable)
- Provisioning timeline
- Auto-refresh every 10 seconds
- Next steps for running instances
- Error handling for failed instances
- Estimated ready time

### API Routes

#### POST `/api/provision-instance`
Proxy to backend provisioning API. Accepts provision request and returns instance details.

**Request:**
```json
{
  "companyName": "My Bot",
  "email": "user@example.com",
  "anthropicApiKey": "sk-ant-...",
  "telegramBotToken": "123456789:ABCDefGHIjklMnoPQRstUVwxyz",
  "telegramChatId": "123456789"
}
```

**Response:**
```json
{
  "customerId": "cust_abc123",
  "appId": "app_xyz789",
  "endpoint": "https://cust-abc123.yourdomain.com",
  "status": "provisioning",
  "createdAt": "2024-02-08T12:00:00Z"
}
```

#### GET `/api/instance/[customerId]`
Get instance status from backend API.

**Response:**
```json
{
  "customerId": "cust_abc123",
  "appId": "app_xyz789",
  "status": "running",
  "endpoint": "https://cust-abc123.yourdomain.com",
  "createdAt": "2024-02-08T12:00:00Z",
  "estimatedReadyTime": "2-3 minutes"
}
```

## Type Safety

The application uses strict TypeScript with Zod for runtime validation:

### Type Definitions (`lib/types.ts`)
- `ProvisionRequest`: Onboarding form data
- `ProvisionResponse`: Instance creation response
- `InstanceStatusResponse`: Instance status from API
- `ApiError`: Typed error responses
- `InstanceStatus`: Status enum type

### Validation Schemas (`lib/validation.ts`)
- `provisionRequestSchema`: Form validation
- `instanceStatusSchema`: API response validation
- Helper functions for safe parsing

### API Client (`lib/api.ts`)
- Typed methods for all API calls
- Automatic retry logic for network errors
- User-friendly error messages
- Request timeout handling (30 seconds)
- Error categorization (validation, network, server)

## Components

### Header
Navigation header with logo and CTA button. Sticky positioning for easy access.

```tsx
import AppHeader from '@/components/Header';

<AppHeader showNav={true} />
```

### Footer
Footer with company links, legal pages, and social media.

```tsx
import AppFooter from '@/components/Footer';

<AppFooter />
```

### OnboardingForm
Main form component with validation and submission handling.

```tsx
import OnboardingForm from '@/components/OnboardingForm';

<OnboardingForm onSuccess={(response) => {
  console.log('Instance created:', response);
}} />
```

### SuccessModal
Modal shown after successful provisioning.

```tsx
import SuccessModal from '@/components/SuccessModal';

<SuccessModal response={provisionResponse} />
```

## API Integration

### Making API Calls

```typescript
import { provisionInstance, getInstanceStatus } from '@/lib/api';

// Provision new instance
try {
  const response = await provisionInstance({
    companyName: 'My Bot',
    email: 'user@example.com',
    anthropicApiKey: 'sk-ant-...',
    telegramBotToken: '123456789:ABC...',
  });
  console.log('Instance created:', response);
} catch (error) {
  console.error('Failed to provision:', error);
}

// Check instance status
try {
  const status = await getInstanceStatus('cust_abc123');
  console.log('Status:', status.status);
} catch (error) {
  console.error('Failed to get status:', error);
}
```

### Error Handling

The API client provides user-friendly error messages:

```typescript
try {
  // API call
} catch (error) {
  const apiError = error as ApiError;
  // apiError.message: "This email is already registered."
  // apiError.code: "DUPLICATE_EMAIL"
  // apiError.status: 409
}
```

## Styling

### Tailwind CSS

The app uses Tailwind CSS with Ant Design integration:

```tsx
<div className="max-w-4xl mx-auto p-6 bg-blue-50 dark:bg-blue-900 rounded-lg">
  <p className="text-gray-700 dark:text-gray-300">
    Responsive and theme-aware text
  </p>
</div>
```

### Dark Mode

Ant Design theme is automatically adapted to system preferences using `prefers-color-scheme`.

```css
@media (prefers-color-scheme: dark) {
  body {
    @apply bg-gray-950 text-gray-100;
  }
}
```

### Custom Colors

Defined in `tailwind.config.ts`:
- Primary: #1890ff (Ant Design blue)
- Success: #52c41a
- Error: #f5222d
- Warning: #faad14
- Info: #1890ff

## Accessibility

The application follows WCAG 2.1 AA guidelines:

- Semantic HTML elements
- ARIA labels on form inputs
- Proper heading hierarchy
- Keyboard navigation support
- Color contrast compliance
- Reduced motion preferences respected
- Focus management on modals
- Error messages linked to form fields

```tsx
<Form.Item
  label="Email Address"
  name="email"
  tooltip="We will use this to notify you about your instance"
>
  <Input
    placeholder="you@example.com"
    type="email"
    aria-label="Email address"
  />
</Form.Item>
```

## Performance

Optimized for fast loading and high Core Web Vitals:

- Code splitting with Next.js
- Lazy loading of components
- Image optimization
- CSS minification (Tailwind purging)
- SWC compiler for fast builds
- Production source maps disabled
- Gzip compression enabled

**Target Metrics:**
- First Contentful Paint (FCP): < 1.8s
- Time to Interactive (TTI): < 3.9s
- Cumulative Layout Shift (CLS): < 0.1
- Lighthouse Score: > 80

## Testing

While the project doesn't include test files by default, it's structured for easy testing:

```typescript
// Example test structure
import { render, screen } from '@testing-library/react';
import OnboardingForm from '@/components/OnboardingForm';

describe('OnboardingForm', () => {
  it('should validate email format', async () => {
    render(<OnboardingForm />);
    const input = screen.getByLabelText(/email/i);
    // Test email validation
  });
});
```

To add testing:
```bash
npm install --save-dev jest @testing-library/react @testing-library/jest-dom
```

## Deployment

### DigitalOcean App Platform

1. Push code to Git repository (GitHub, GitLab, etc.)

2. Create new App on DigitalOcean App Platform:
   - Select repository
   - Configure build command: `npm run build`
   - Configure start command: `npm start`
   - Set environment variables

3. Environment Variables to Set:
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

4. Deploy:
   - App Platform will auto-deploy on git push
   - Available at `https://app-name.ondigitalocean.app` or custom domain

### Custom Domain

1. Purchase domain (Namecheap, GoDaddy, etc.)
2. Add domain in DigitalOcean App Platform settings
3. Update DNS records as instructed
4. HTTPS certificate auto-provisioned

### Environment Setup

Create `.env.production` in DigitalOcean settings:
```
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

## Security

### API Credentials
- Anthropic API Keys and Telegram Bot Tokens are never logged
- Transmitted over HTTPS only
- Stored encrypted in backend database
- Never exposed in responses

### Validation
- Client-side Zod validation for UX
- Server-side validation for security
- CORS headers configured on API routes
- Request timeout protection

### Best Practices
- No sensitive data in URL parameters
- HTTP-only cookies (future auth)
- CSP headers configured
- X-Frame-Options set to prevent clickjacking

## Monitoring & Logging

In production, monitor:
- Application error logs
- API response times
- Form submission success rates
- Database query performance
- Instance provisioning timing

Consider integrating:
- Sentry for error tracking
- LogRocket for session replay
- Datadog/New Relic for monitoring

## Troubleshooting

### Form Submission Fails
- Check `NEXT_PUBLIC_API_URL` is correct
- Verify backend API is running
- Check browser console for error details
- Try disabling browser extensions

### Dashboard Not Loading
- Verify `customerId` in URL is correct
- Check network tab for API response errors
- Ensure backend instance status endpoint is working

### Styling Issues
- Clear Next.js cache: `rm -rf .next`
- Rebuild project: `npm run build`
- Check Tailwind configuration

### TypeScript Errors
- Run type checker: `npm run type-check`
- Clear cache: `rm -rf node_modules && npm install`

## Performance Tips

1. **Optimize API Calls**: Cache instance status to reduce polling
2. **Lazy Load Routes**: Non-critical pages load on demand
3. **Image Optimization**: Use Next.js Image component
4. **Monitor Bundle Size**: Use `next/bundle-analyzer`
5. **Database Queries**: Index frequently queried fields

## Future Enhancements

- [ ] Multi-language support (i18n)
- [ ] Authentication system
- [ ] User dashboard with multiple instances
- [ ] Billing integration (Stripe)
- [ ] Email notifications
- [ ] Analytics dashboard
- [ ] API key management
- [ ] Instance scaling controls
- [ ] Log viewer
- [ ] Custom domain support per instance

## Contributing

1. Create feature branch: `git checkout -b feature/your-feature`
2. Follow TypeScript strict mode
3. Add tests for new features
4. Update documentation
5. Create pull request

## License

Copyright © 2024 OpenClaw. All rights reserved.

## Support

For issues and questions:
- Email: support@openclaw.io
- Documentation: https://docs.openclaw.io
- Status: https://status.openclaw.io
