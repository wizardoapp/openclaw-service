# OpenClaw Web - Quick Start Guide

Get the onboarding platform running in 5 minutes.

## Prerequisites

- Node.js 18+ installed
- npm or yarn
- Backend API running on http://localhost:3000

## Step-by-Step Setup

### 1. Install Dependencies (1 minute)

```bash
cd openclaw-web
npm install
```

### 2. Configure Environment (30 seconds)

```bash
cp .env.example .env.local
```

Edit `.env.local` if needed (defaults work for local dev):
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### 3. Start Development Server (30 seconds)

```bash
npm run dev
```

Output should show:
```
  ▲ Next.js 14.2.16
  - Local:        http://localhost:3000
  ✓ Ready in 2.5s
```

### 4. Open in Browser (30 seconds)

Navigate to: **http://localhost:3000**

You should see:
- OpenClaw logo and navigation
- Hero section with "Deploy Your Bot in Minutes"
- Feature cards
- Pricing section
- FAQ accordion
- Footer

## Test the Full Flow

### 1. Landing Page

Click **"Get Started Now"** button → Goes to `/onboard`

### 2. Onboarding Form

Fill in the form:
```
Company Name: Test Bot
Email: test@example.com
Anthropic API Key: sk-ant-test123456789012345
Telegram Bot Token: 123456789:ABCDefGHIjklMnoPQRstUVwxyz
Telegram Chat ID: (leave blank - optional)
☑ I agree to the Terms of Service and Privacy Policy
```

Click **"Deploy Instance"**

### 3. Success Modal

See:
- ✅ Instance Provisioned Successfully!
- Customer ID (copyable)
- Endpoint URL (copyable)
- Next steps guide
- "View Dashboard" button

### 4. Instance Dashboard

Click **"View Dashboard"** → See `/dashboard/[customerId]`

Displays:
- Instance status
- Endpoint URL
- Provisioning timeline
- Next steps
- Auto-refreshes every 10 seconds

## Available Commands

```bash
npm run dev           # Start development server
npm run build         # Build for production
npm start             # Start production server
npm run lint          # Check for linting issues
npm run type-check    # Check TypeScript errors
```

## File Organization

```
openclaw-web/
├── app/              # Pages and API routes
├── components/       # React components
├── lib/              # Utilities (API client, validation)
├── package.json      # Dependencies
├── README.md         # Full documentation
└── DEVELOPMENT.md    # Development guide
```

## Common Tasks

### Check for Errors

```bash
npm run type-check
```

### Update API URL for Production

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
```

### Test Form Validation

Try submitting with:
- Invalid email: `test@` → Shows error
- Short name: `ab` → Shows error
- Empty required field → Shows error

### Test Dark Mode

Click the theme toggle (top right corner of header)

## Troubleshooting

### "Port 3000 already in use"

```bash
# Kill the process
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### "Cannot find module 'antd'"

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

### "API connection refused"

Make sure backend API is running:
```bash
# In another terminal
cd ../provisioning-api
npm run dev
```

### Form not submitting

1. Check browser console (F12 → Console)
2. Look for network errors (F12 → Network tab)
3. Verify `NEXT_PUBLIC_API_URL` is correct

## Next Steps

### For Development

Read **DEVELOPMENT.md**:
- Set up debugger
- Learn code structure
- Understand validation
- Create new components

### For Production

Read **DEPLOYMENT.md**:
- Deploy to DigitalOcean
- Configure custom domain
- Set up monitoring
- Handle errors

### For Full Details

Read **README.md**:
- Feature documentation
- API integration guide
- Component reference
- Troubleshooting

## Key Features

✅ **Landing Page** - Hero, features, pricing, FAQ
✅ **Onboarding Form** - 6 fields with validation
✅ **Success Modal** - Confirmation with next steps
✅ **Dashboard** - Real-time status tracking
✅ **API Client** - Typed requests with retry logic
✅ **Type Safety** - Strict TypeScript, no any types
✅ **Responsive Design** - Works on all devices
✅ **Dark Mode** - Built-in theme toggle
✅ **Accessibility** - WCAG 2.1 AA compliant

## Project Structure at a Glance

| File | Purpose |
|------|---------|
| `app/page.tsx` | Landing page |
| `app/onboard/page.tsx` | Onboarding form |
| `app/dashboard/[customerId]/page.tsx` | Status dashboard |
| `components/OnboardingForm.tsx` | Form component |
| `components/SuccessModal.tsx` | Success modal |
| `lib/api.ts` | API client |
| `lib/validation.ts` | Form validation |
| `lib/types.ts` | TypeScript types |

## Testing the API Integration

### Test Provision Request

```bash
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Bot",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-test",
    "telegramBotToken": "123456789:ABCtest"
  }'
```

Expected response:
```json
{
  "customerId": "cust_abc123",
  "appId": "app_xyz789",
  "endpoint": "https://cust-abc123.yourdomain.com",
  "status": "provisioning",
  "createdAt": "2024-02-08T12:00:00Z"
}
```

### Test Status Request

```bash
curl http://localhost:3000/api/instance/cust_abc123
```

## Environment Variables

| Variable | Default | Purpose |
|----------|---------|---------|
| `NEXT_PUBLIC_API_URL` | `http://localhost:3000` | Backend API URL |
| `NODE_ENV` | `development` | Environment |

Note: Variables starting with `NEXT_PUBLIC_` are sent to browser.

## Browser DevTools Tips

### Console Tab
- Check for JavaScript errors
- See API request logs
- Debug form issues

### Network Tab
- See API requests/responses
- Check status codes
- Monitor performance

### React DevTools
- Install React browser extension
- Inspect component hierarchy
- View props and state

## Getting Help

1. Check console for errors (F12)
2. Review DEVELOPMENT.md
3. Check backend API is running
4. Look at example form submission
5. Email support@openclaw.io

## What's Next

1. **Local Testing**: Use the form, verify flow works
2. **Backend Integration**: Ensure API responds correctly
3. **Customization**: Update colors, copy, branding
4. **Deployment**: Follow DEPLOYMENT.md for production
5. **Monitoring**: Set up error tracking, analytics

## Quick Reference

```bash
# Development
npm run dev              # Start dev server
npm run type-check       # Check types

# Production
npm run build            # Build app
npm start                # Run production

# Maintenance
npm update               # Update dependencies
npm audit                # Check security
npm run lint             # Check code quality
```

That's it! Your OpenClaw onboarding platform is running.

For detailed information, see README.md, DEVELOPMENT.md, or DEPLOYMENT.md.
