# OpenClaw Web - Development Guide

Complete guide for setting up local development environment and contributing to the project.

## Table of Contents

1. [Development Environment Setup](#development-environment-setup)
2. [Project Structure](#project-structure)
3. [Development Workflow](#development-workflow)
4. [Code Standards](#code-standards)
5. [Testing](#testing)
6. [Debugging](#debugging)
7. [Common Tasks](#common-tasks)
8. [Performance Profiling](#performance-profiling)

## Development Environment Setup

### Prerequisites

- Node.js 18.17+ (LTS recommended)
- npm 9+ or yarn 3+
- Git
- Code editor (VS Code recommended)
- Provisioning API running locally

### Initial Setup

1. **Clone repository**
```bash
git clone https://github.com/yourusername/openclaw-service.git
cd openclaw-service/openclaw-web
```

2. **Install dependencies**
```bash
npm install
```

3. **Create environment file**
```bash
cp .env.example .env.local
```

4. **Configure for local development**

Edit `.env.local`:
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

5. **Start development server**
```bash
npm run dev
```

6. **Open in browser**
Navigate to `http://localhost:3000`

### Setup Backend API

The app requires provisioning API running locally:

1. Navigate to provisioning-api directory:
```bash
cd ../provisioning-api
npm install
npm run dev
```

2. API will run on `http://localhost:3000` by default
3. Verify API is accessible: `curl http://localhost:3000/health`

### VS Code Configuration

Install recommended extensions:
- TypeScript Vue Plugin
- Tailwind CSS IntelliSense
- Prettier - Code formatter
- ESLint
- REST Client

Create `.vscode/settings.json`:
```json
{
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.formatOnSave": true,
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": true
  },
  "tailwindCSS.experimental.classRegex": [
    ["cva\\(([^)]*)\\)", "(?:'|\"|`)([^']*)(?:'|\"|`)"]
  ]
}
```

## Project Structure

```
openclaw-web/
├── app/                          # Next.js App Router
│   ├── layout.tsx               # Root layout
│   ├── page.tsx                 # Landing page (/)
│   ├── globals.css              # Global styles
│   ├── api/                     # API routes
│   │   ├── provision-instance/
│   │   │   └── route.ts
│   │   └── instance/
│   │       └── [customerId]/
│   │           └── route.ts
│   ├── onboard/                 # Onboarding page
│   │   └── page.tsx
│   ├── dashboard/               # Dashboard page
│   │   └── [customerId]/
│   │       └── page.tsx
│   ├── privacy/                 # Privacy policy
│   │   └── page.tsx
│   └── terms/                   # Terms of service
│       └── page.tsx
├── components/                   # React components
│   ├── Header.tsx              # Navigation header
│   ├── Footer.tsx              # Footer
│   ├── OnboardingForm.tsx       # Main form
│   └── SuccessModal.tsx         # Success confirmation
├── lib/                          # Utilities and helpers
│   ├── api.ts                  # API client
│   ├── types.ts                # TypeScript types
│   └── validation.ts           # Zod schemas
├── public/                       # Static assets
├── package.json
├── tsconfig.json
├── tailwind.config.ts
├── next.config.js
├── postcss.config.js
├── .env.example
├── .env.local
├── README.md
├── DEVELOPMENT.md              # This file
└── DEPLOYMENT.md
```

### File Naming Conventions

- **Components**: PascalCase, one file per component
  ```
  components/OnboardingForm.tsx
  components/SuccessModal.tsx
  ```

- **Pages**: kebab-case directories, `page.tsx` for routes
  ```
  app/onboard/page.tsx
  app/dashboard/[customerId]/page.tsx
  ```

- **API Routes**: `route.ts` for handlers
  ```
  app/api/provision-instance/route.ts
  ```

- **Utilities**: camelCase
  ```
  lib/api.ts
  lib/validation.ts
  ```

## Development Workflow

### Starting Development

1. **Ensure both servers running**
```bash
# Terminal 1: openclaw-web
npm run dev

# Terminal 2: provisioning-api
npm run dev
```

2. **Verify both accessible**
- Frontend: http://localhost:3000
- Backend API: http://localhost:3000 (different port in reality)

### Creating New Features

1. **Create feature branch**
```bash
git checkout -b feature/new-feature
```

2. **Create new component** (if needed)
```bash
# Create file
touch components/MyComponent.tsx

# Use template
cat > components/MyComponent.tsx << 'EOF'
/**
 * Brief description of component
 */

'use client';

type MyComponentProps = {
  // Props here
};

export default function MyComponent(props: MyComponentProps): React.ReactElement {
  return <div>Component content</div>;
}
EOF
```

3. **Add TypeScript types**

Always define props type:
```tsx
type OnboardingFormProps = {
  onSuccess?: (response: ProvisionResponse) => void;
};

export default function OnboardingForm({ onSuccess }: OnboardingFormProps) {
  // Implementation
}
```

4. **Use proper validation**

For API data, always validate with Zod:
```tsx
import { validateProvisionRequest } from '@/lib/validation';

const validation = validateProvisionRequest(data);
if (!validation.success) {
  const errors = validation.errors;
  // Handle errors
}
```

5. **Style with Tailwind + Ant Design**

Combine both:
```tsx
<Card className="max-w-2xl mx-auto shadow-lg">
  <h1 className="text-3xl font-bold mb-6">Title</h1>
  <Button type="primary" size="large">
    Click me
  </Button>
</Card>
```

6. **Test locally**
```bash
npm run dev
# Test in browser, check console for errors
npm run type-check
```

7. **Commit changes**
```bash
git add .
git commit -m "feat(onboarding): add phone field"
git push origin feature/new-feature
```

8. **Create pull request**

### Hot Reloading

The development server supports fast refresh:
- Changes to component code reload instantly
- State is preserved (when possible)
- Full page reload on config changes

If hot reload breaks:
```bash
# Hard refresh
Ctrl+Shift+R (or Cmd+Shift+R on Mac)

# Or restart dev server
```

## Code Standards

### TypeScript

**Strict Mode Rules**:
```tsx
// ✅ GOOD: Explicit types
type FormData = {
  name: string;
  email: string;
};

function handleSubmit(data: FormData): void {
  // Implementation
}

// ❌ BAD: Using any
function handleSubmit(data: any): any {
  // Don't do this
}
```

**Return Types**:
```tsx
// ✅ GOOD: Always specify return type
function getData(): Promise<DataType> {
  return fetch('/api/data').then(r => r.json());
}

// ❌ BAD: Implicit return type
function getData() {
  return fetch('/api/data').then(r => r.json());
}
```

### Component Guidelines

**Use 'use client' for interactivity**:
```tsx
'use client'; // Required for useState, useEffect, etc.

import { useState } from 'react';

export default function InteractiveComponent() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>{count}</button>;
}
```

**Avoid unnecessary 'use client'**:
```tsx
// No 'use client' needed for static content
export default function StaticComponent() {
  return <div>Static content</div>;
}
```

**Prop Destructuring**:
```tsx
// ✅ GOOD: Destructure with type
type ButtonProps = { label: string; onClick: () => void };
export default function Button({ label, onClick }: ButtonProps) {
  return <button onClick={onClick}>{label}</button>;
}

// ❌ BAD: Using React.FC
const Button: React.FC<{ label: string }> = ({ label }) => {
  return <button>{label}</button>;
};
```

### File Organization

**Keep files focused**:
```tsx
// ✅ GOOD: One responsibility per file
// components/OnboardingForm.tsx - handles form logic only

// ❌ BAD: Multiple responsibilities
// components/OnboardingForm.tsx - handles form, validation, AND submission
```

**Max file size**: 200-300 lines (split larger files)

### Styling Conventions

**Tailwind + Ant Design**:
```tsx
<Card className="max-w-2xl mx-auto p-6 shadow-lg">
  <h2 className="text-2xl font-bold mb-4">Title</h2>
  <p className="text-gray-600 dark:text-gray-400">
    Responsive and theme-aware
  </p>
  <Button type="primary" className="mt-6">
    Action
  </Button>
</Card>
```

**Responsive Design**:
```tsx
<Row gutter={[24, 16]}>
  <Col xs={24} sm={12} md={8}>
    {/* Full width on mobile, half on tablet, third on desktop */}
  </Col>
</Row>
```

**Dark Mode**:
```tsx
<div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-white">
  Content that supports dark mode
</div>
```

## Testing

### Manual Testing Checklist

Before committing:
- [ ] Page loads without errors
- [ ] Form validation works
- [ ] API calls succeed
- [ ] Error messages display
- [ ] Mobile responsive (test at 375px)
- [ ] Dark mode works
- [ ] All links functional
- [ ] No console errors

### Type Checking

```bash
# Check for TypeScript errors
npm run type-check

# Fix auto-fixable issues
# (requires ESLint rules)
```

### Browser DevTools

**Check for issues**:
1. Open Chrome DevTools (F12)
2. Go to **Console** tab
3. Look for warnings/errors
4. Check **Network** tab for failed requests
5. Use **Performance** tab to profile

### Testing Locally

```bash
# Test provisioning flow
curl -X POST http://localhost:3000/api/provision-instance \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "Test Bot",
    "email": "test@example.com",
    "anthropicApiKey": "sk-ant-test",
    "telegramBotToken": "123456789:ABCtest"
  }'

# Test instance status
curl http://localhost:3000/api/instance/test-customer-id
```

## Debugging

### VS Code Debugger

Create `.vscode/launch.json`:
```json
{
  "version": "0.2.0",
  "configurations": [
    {
      "name": "Next.js Debug",
      "type": "node",
      "request": "launch",
      "program": "${workspaceFolder}/node_modules/.bin/next",
      "runtimeArgs": ["dev"],
      "console": "integratedTerminal",
      "internalConsoleOptions": "neverOpen"
    }
  ]
}
```

Start debugging:
1. Press F5 or click **Run** → **Start Debugging**
2. Set breakpoints by clicking line numbers
3. Step through code with F10/F11

### Console Logging

```typescript
// Development logging
console.log('Value:', value); // All environments
console.debug('Debug info:', data); // Dev only with NODE_ENV check

// Better debugging
if (process.env.NODE_ENV === 'development') {
  console.log('Development only');
}
```

### Network Debugging

1. Open DevTools
2. Go to **Network** tab
3. Perform action (form submission, etc.)
4. Click request to see details
5. Check **Request/Response** tabs

### React DevTools

Install browser extension:
- [React DevTools - Chrome](https://chrome.google.com/webstore/detail/react-developer-tools)
- [React DevTools - Firefox](https://addons.mozilla.org/firefox/addon/react-devtools/)

Features:
- Inspect component hierarchy
- View props and state
- Profile performance
- View element in page

## Common Tasks

### Add New Environment Variable

1. Add to `.env.example`:
```env
NEW_VARIABLE=value
```

2. Add to `.env.local` for development

3. Update `next-env.d.ts` for TypeScript:
```typescript
declare namespace NodeJS {
  interface ProcessEnv {
    readonly NEW_VARIABLE?: string;
  }
}
```

4. Use in code:
```typescript
const value = process.env.NEXT_PUBLIC_NEW_VARIABLE;
```

### Create New Page

1. Create directory: `app/new-page/`
2. Add `page.tsx`:
```tsx
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Page Title - OpenClaw',
  description: 'Page description',
};

export default function NewPage() {
  return <div>Content</div>;
}
```

3. Route auto-available at `/new-page`

### Create New API Route

1. Create directory: `app/api/endpoint-name/`
2. Add `route.ts`:
```typescript
import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    // Handle request
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed' },
      { status: 400 }
    );
  }
}
```

3. Route available at `/api/endpoint-name`

### Update Dependencies

```bash
# Check for updates
npm outdated

# Update minor versions (safe)
npm update

# Update specific package
npm install package-name@latest

# Update major versions (breaking changes)
npm install package-name@latest

# Always test after updates
npm run type-check
npm run dev
```

### Fix Linting Issues

```bash
# Show eslint errors
npm run lint

# Most issues auto-fix with:
npx eslint . --fix
```

## Performance Profiling

### Build Performance

```bash
# Analyze build time
npm run build -- --debug

# Profile webpack
npm install --save-dev webpack-bundle-analyzer

# Add to next.config.js
const withBundleAnalyzer = require('@next/bundle-analyzer')({
  enabled: process.env.ANALYZE === 'true',
});

module.exports = withBundleAnalyzer({
  // config
});

# Run analysis
ANALYZE=true npm run build
```

### Runtime Performance

**Chrome DevTools Performance Tab**:
1. Open DevTools → **Performance** tab
2. Click record (circle icon)
3. Interact with page
4. Click stop
5. Analyze timeline:
   - Look for long tasks (> 50ms)
   - Check FCP (First Contentful Paint)
   - Monitor memory growth

### React Component Performance

```tsx
import { memo } from 'react';

// Prevent re-renders of expensive components
const ExpensiveComponent = memo(function ExpensiveComponent({ data }) {
  return <div>{data}</div>;
});
```

Monitor with React DevTools:
1. Click gear icon → **Profiler**
2. Click record
3. Interact with page
4. Check "Ranked chart" for slow components

## Environment Variables

### Public Variables (frontend-safe)

```env
# These are bundled into frontend JavaScript
NEXT_PUBLIC_API_URL=http://localhost:3000
```

Use in code:
```typescript
const apiUrl = process.env.NEXT_PUBLIC_API_URL; // ✅ Works in browser
```

### Private Variables (server-only)

```env
# These are NOT sent to browser
SECRET_KEY=secret_value
```

Use only in:
- API routes (`app/api/*`)
- Server components
- Server-side utilities

### Never Expose

❌ Don't expose these to frontend:
- Database passwords
- API keys
- Encryption keys
- Access tokens
- Business secrets

## Git Workflow

### Commit Message Format

```
type(scope): description

feat(onboarding): add phone field validation
fix(dashboard): resolve status polling bug
docs(api): update endpoint documentation
```

Types:
- `feat`: New feature
- `fix`: Bug fix
- `docs`: Documentation
- `style`: Code style (no logic change)
- `refactor`: Code reorganization
- `perf`: Performance improvement
- `test`: Test updates

### Before Pushing

```bash
# Type check
npm run type-check

# Lint
npm run lint

# Test locally
npm run dev
# Manual testing...

# Commit
git add .
git commit -m "feat(scope): description"
git push origin feature-branch
```

## Troubleshooting Development

### Port Already in Use

```bash
# Kill process on port 3000
lsof -i :3000 | grep LISTEN | awk '{print $2}' | xargs kill -9

# Or use different port
npm run dev -- -p 3001
```

### Node Modules Issues

```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install

# Or use npm ci (cleaner for CI/CD)
npm ci
```

### TypeScript Errors After Update

```bash
# Rebuild TypeScript
npm run type-check

# Check for incompatible types
npm ls # Shows dependency tree
```

### Hot Reload Not Working

```bash
# Clear Next.js cache
rm -rf .next

# Restart dev server
npm run dev
```

## Resources

- [Next.js Docs](https://nextjs.org/docs)
- [React Docs](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Ant Design Docs](https://ant.design)
- [Zod Docs](https://zod.dev)
