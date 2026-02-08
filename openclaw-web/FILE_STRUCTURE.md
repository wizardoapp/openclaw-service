# OpenClaw Web - Complete File Structure

Complete documentation of all files in the openclaw-web project.

## Project Directory Tree

```
openclaw-web/
│
├── 📁 app/                                    # Next.js App Router
│   ├── 📄 layout.tsx                         # Root layout with Ant Design theme
│   │   ├─ ConfigProvider from Ant Design
│   │   ├─ Global Layout wrapper
│   │   ├─ Metadata setup (title, OG, Twitter)
│   │   └─ Header + Content + Footer
│   │
│   ├── 📄 page.tsx                           # Landing page (/)
│   │   ├─ Hero section
│   │   ├─ Features section (4 cards)
│   │   ├─ Pricing section (3 tiers)
│   │   ├─ FAQ section (6 items)
│   │   ├─ CTA section
│   │   └─ Statistics display
│   │
│   ├── 📄 globals.css                        # Global styles
│   │   ├─ Tailwind imports (@tailwind)
│   │   ├─ Ant Design overrides
│   │   ├─ Smooth transitions
│   │   ├─ Dark mode styles
│   │   ├─ Accessibility features
│   │   └─ Print styles
│   │
│   ├── 📁 api/                               # API Routes
│   │   │
│   │   ├── 📁 provision-instance/
│   │   │   └── 📄 route.ts                   # POST /api/provision-instance
│   │   │       ├─ Accept form data
│   │   │       ├─ Validate request
│   │   │       ├─ Forward to backend
│   │   │       ├─ Error handling
│   │   │       └─ CORS headers
│   │   │
│   │   └── 📁 instance/
│   │       └── 📁 [customerId]/
│   │           └── 📄 route.ts               # GET /api/instance/[customerId]
│   │               ├─ Accept customer ID
│   │               ├─ Forward to backend
│   │               ├─ Return status
│   │               ├─ Error handling
│   │               └─ CORS headers
│   │
│   ├── 📁 onboard/
│   │   └── 📄 page.tsx                       # /onboard - Onboarding form page
│   │       ├─ OnboardingForm component
│   │       ├─ Metadata setup
│   │       └─ Page layout
│   │
│   ├── 📁 dashboard/
│   │   └── 📁 [customerId]/
│   │       └── 📄 page.tsx                   # /dashboard/[customerId]
│   │           ├─ Fetch instance status
│   │           ├─ Display metrics
│   │           ├─ Show timeline
│   │           ├─ Auto-refresh
│   │           ├─ Error handling
│   │           └─ Loading states
│   │
│   ├── 📁 privacy/
│   │   └── 📄 page.tsx                       # /privacy - Privacy policy
│   │       ├─ Legal text
│   │       ├─ Data collection info
│   │       ├─ Security practices
│   │       └─ Contact information
│   │
│   └── 📁 terms/
│       └── 📄 page.tsx                       # /terms - Terms of service
│           ├─ Legal terms
│           ├─ Usage restrictions
│           ├─ Liability disclaimers
│           └─ Contact information
│
├── 📁 components/                            # Reusable React Components
│   │
│   ├── 📄 Header.tsx                         # Navigation header
│   │   ├─ OpenClaw branding
│   │   ├─ Navigation links
│   │   ├─ Get Started button
│   │   ├─ Sticky positioning
│   │   └─ Responsive menu
│   │
│   ├── 📄 Footer.tsx                         # Footer component
│   │   ├─ Company info
│   │   ├─ Product links
│   │   ├─ Support links
│   │   ├─ Legal links
│   │   ├─ Social links
│   │   ├─ Copyright info
│   │   └─ Current year display
│   │
│   ├── 📄 OnboardingForm.tsx                 # Onboarding form
│   │   ├─ 6 form fields
│   │   ├─ Ant Design Form component
│   │   ├─ Field validation
│   │   ├─ Loading state
│   │   ├─ Error display
│   │   ├─ Submit handler
│   │   ├─ Success modal on complete
│   │   ├─ Password visibility toggle
│   │   └─ Terms checkbox
│   │
│   └── 📄 SuccessModal.tsx                   # Success confirmation
│       ├─ Success icon and message
│       ├─ Customer ID display (copyable)
│       ├─ Endpoint URL display (copyable)
│       ├─ Instance status badge
│       ├─ Creation timestamp
│       ├─ 5-step next steps guide
│       ├─ View Dashboard button
│       ├─ Back to Home button
│       ├─ Support information
│       └─ Info box with guidance
│
├── 📁 lib/                                   # Utilities and Core Logic
│   │
│   ├── 📄 api.ts                             # Typed API Client
│   │   ├─ ApiClient class
│   │   ├─ provisionInstance() method
│   │   ├─ getInstanceStatus() method
│   │   ├─ Retry logic (3 attempts, exponential backoff)
│   │   ├─ Timeout handling (30 seconds)
│   │   ├─ Error categorization
│   │   ├─ User-friendly error messages
│   │   ├─ Axios interceptors
│   │   ├─ Request validation
│   │   └─ Export functions for direct usage
│   │
│   ├── 📄 types.ts                           # TypeScript Type Definitions
│   │   ├─ ProvisionRequest - Form input type
│   │   ├─ ProvisionResponse - API response type
│   │   ├─ InstanceStatus - Status enum
│   │   ├─ InstanceStatusResponse - Status response type
│   │   ├─ ApiError - Error response type
│   │   └─ All types fully documented
│   │
│   └── 📄 validation.ts                      # Zod Validation Schemas
│       ├─ provisionRequestSchema - Form validation
│       ├─ Field validation rules
│       ├─ instanceStatusSchema - API response validation
│       ├─ validateProvisionRequest() - Helper function
│       ├─ validateInstanceStatus() - Helper function
│       ├─ Exported types from schemas
│       └─ Type-safe validation
│
├── 📁 Configuration Files
│   │
│   ├── 📄 package.json                       # Project Dependencies
│   │   ├─ Name: openclaw-web
│   │   ├─ Version: 1.0.0
│   │   ├─ Production dependencies:
│   │   │  ├─ next 14.2.16
│   │   │  ├─ react 18.3.1
│   │   │  ├─ react-dom 18.3.1
│   │   │  ├─ antd 6.0.0
│   │   │  ├─ zod 4.0.0
│   │   │  └─ axios 1.6.0
│   │   ├─ Dev dependencies (TypeScript, Tailwind, etc.)
│   │   └─ Scripts (dev, build, start, lint, type-check)
│   │
│   ├── 📄 tsconfig.json                      # TypeScript Configuration
│   │   ├─ Strict mode: true
│   │   ├─ Target: ES2020
│   │   ├─ Module: ESNext
│   │   ├─ JSX: react-jsx
│   │   ├─ Path aliases: @/* → ./
│   │   ├─ skipLibCheck: true
│   │   ├─ No unused locals/parameters
│   │   └─ Incremental builds
│   │
│   ├── 📄 next.config.js                     # Next.js Configuration
│   │   ├─ reactStrictMode: true
│   │   ├─ swcMinify: true
│   │   ├─ compress: true
│   │   ├─ productionBrowserSourceMaps: false
│   │   └─ poweredByHeader: false
│   │
│   ├── 📄 tailwind.config.ts                 # Tailwind CSS Configuration
│   │   ├─ Content paths for purging
│   │   ├─ Theme extends with custom colors
│   │   ├─ Color definitions (primary, success, error, etc.)
│   │   ├─ Core plugins (preflight disabled for Ant Design)
│   │   └─ Plugin array
│   │
│   ├── 📄 postcss.config.js                  # PostCSS Configuration
│   │   ├─ Tailwind CSS plugin
│   │   └─ Autoprefixer plugin
│   │
│   ├── 📄 .eslintrc.json                     # ESLint Configuration
│   │   └─ Extends next/core-web-vitals
│   │
│   └── 📄 next-env.d.ts                      # TypeScript Environment
│       ├─ Next.js type definitions
│       ├─ Environment variable types
│       ├─ NodeJS.ProcessEnv interface
│       └─ NEXT_PUBLIC_API_URL and NODE_ENV
│
├── 📁 Environment
│   │
│   ├── 📄 .env.example                       # Environment Template
│   │   ├─ NEXT_PUBLIC_API_URL example
│   │   └─ NODE_ENV example
│   │
│   ├── 📄 .env.local                         # Development Environment
│   │   ├─ NEXT_PUBLIC_API_URL=http://localhost:3000
│   │   └─ NODE_ENV=development
│   │
│   └── 📄 .gitignore                         # Git Ignore Rules
│       ├─ node_modules/
│       ├─ .next/
│       ├─ *.log
│       ├─ .env/.env.local/etc.
│       ├─ .DS_Store
│       ├─ dist/ and build/
│       └─ .vercel/
│
└── 📁 Documentation
    │
    ├── 📄 README.md                          # Complete Documentation (500+ lines)
    │   ├─ Overview and features
    │   ├─ Installation instructions
    │   ├─ Usage guide
    │   ├─ Component documentation
    │   ├─ API integration guide
    │   ├─ Error handling
    │   ├─ Styling guide
    │   ├─ Accessibility information
    │   ├─ Performance optimization
    │   ├─ Deployment guide
    │   ├─ Monitoring and logging
    │   ├─ Testing instructions
    │   ├─ Troubleshooting
    │   └─ Future enhancements
    │
    ├── 📄 QUICKSTART.md                      # 5-Minute Setup Guide
    │   ├─ Prerequisites
    │   ├─ Step-by-step setup
    │   ├─ Available commands
    │   ├─ Testing the flow
    │   ├─ File organization
    │   ├─ Troubleshooting tips
    │   └─ Next steps
    │
    ├── 📄 DEVELOPMENT.md                     # Development Environment Guide
    │   ├─ Setup instructions
    │   ├─ VS Code configuration
    │   ├─ Development workflow
    │   ├─ Code standards
    │   ├─ Testing procedures
    │   ├─ Debugging techniques
    │   ├─ Common tasks
    │   ├─ Performance profiling
    │   ├─ Git workflow
    │   ├─ Troubleshooting
    │   └─ Resources
    │
    ├── 📄 DEPLOYMENT.md                      # Production Deployment Guide
    │   ├─ Prerequisites
    │   ├─ DigitalOcean setup (step-by-step)
    │   ├─ Environment configuration
    │   ├─ Custom domain setup
    │   ├─ CI/CD pipeline
    │   ├─ Post-deployment verification
    │   ├─ Monitoring and maintenance
    │   ├─ Rollback procedures
    │   ├─ Performance optimization
    │   ├─ Cost optimization
    │   ├─ Disaster recovery
    │   └─ Troubleshooting
    │
    ├── 📄 IMPLEMENTATION_SUMMARY.md           # Complete Technical Specification
    │   ├─ What was built
    │   ├─ File structure with details
    │   ├─ Key features implemented
    │   ├─ Technology stack overview
    │   ├─ Dependencies list
    │   ├─ Configuration details
    │   ├─ Quality metrics
    │   ├─ Setup instructions
    │   ├─ API integration guide
    │   ├─ Deployment steps
    │   ├─ Testing checklist
    │   ├─ Future enhancements
    │   └─ Support information
    │
    └── 📄 FILE_STRUCTURE.md                  # This File
        └─ Complete documentation of all files
```

## File Count Summary

| Category | Count | Files |
|----------|-------|-------|
| Pages | 5 | page.tsx, layout.tsx, [4 route pages] |
| Components | 4 | Header, Footer, OnboardingForm, SuccessModal |
| API Routes | 2 | provision-instance, instance/[id] |
| Utilities | 3 | api.ts, types.ts, validation.ts |
| Configuration | 7 | package.json, tsconfig.json, etc. |
| Styling | 2 | globals.css, tailwind.config.ts |
| Environment | 2 | .env.example, .env.local |
| Documentation | 6 | README, QUICKSTART, DEVELOPMENT, etc. |
| Other | 2 | .gitignore, .eslintrc.json |
| **Total** | **31** | **Production-ready files** |

## Size Estimates

| File Type | Est. Lines | Files |
|-----------|-----------|-------|
| Pages | 300-400 | 5 |
| Components | 800-1000 | 4 |
| Utilities | 500-600 | 3 |
| Config | 150-200 | 7 |
| Styles | 100-150 | 2 |
| **TypeScript Code** | **~2500** | **19** |
| **Documentation** | **~3000+** | **6** |
| **Total** | **~5500+** | **31** |

## Key File Relationships

```
app/layout.tsx (Root)
    ├─ components/Header.tsx (Navigation)
    ├─ app/page.tsx (Landing)
    │   └─ Multiple Ant Design cards
    ├─ app/onboard/page.tsx
    │   └─ components/OnboardingForm.tsx
    │       ├─ lib/validation.ts (Form validation)
    │       ├─ lib/api.ts (Submit data)
    │       └─ components/SuccessModal.tsx (On success)
    ├─ app/dashboard/[customerId]/page.tsx
    │   └─ lib/api.ts (getInstanceStatus)
    │       └─ lib/types.ts (Response type)
    ├─ app/api/provision-instance/route.ts
    │   └─ lib/validation.ts (Request validation)
    ├─ app/api/instance/[customerId]/route.ts
    │   └─ lib/types.ts (Response type)
    ├─ app/privacy/page.tsx (Legal)
    ├─ app/terms/page.tsx (Legal)
    └─ components/Footer.tsx (Navigation)

lib/api.ts (API Client)
    ├─ lib/types.ts (Type definitions)
    ├─ lib/validation.ts (Response validation)
    └─ Used by:
        ├─ components/OnboardingForm.tsx
        └─ app/dashboard/[customerId]/page.tsx
```

## Environment Files

### .env.example (Template)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### .env.local (Development)
```env
NEXT_PUBLIC_API_URL=http://localhost:3000
NODE_ENV=development
```

### .env.production (For Deployment)
```env
NEXT_PUBLIC_API_URL=https://api.yourdomain.com
NODE_ENV=production
```

## Scripts Available

```bash
npm run dev           # Start development (http://localhost:3000)
npm run build         # Build for production (.next/)
npm start             # Start production server
npm run lint          # Check code quality (ESLint)
npm run type-check    # Check TypeScript
```

## Dependencies Overview

### Production (6 packages)
- **next** - Framework
- **react** - UI library
- **react-dom** - React DOM
- **antd** - Component library
- **zod** - Validation
- **axios** - HTTP client

### Development (8 packages)
- **typescript** - Type checking
- **tailwindcss** - CSS utilities
- **postcss** - CSS processor
- **autoprefixer** - CSS vendor prefixes
- **@types/node** - TypeScript types
- **@types/react** - React types
- **@types/react-dom** - ReactDOM types
- **eslint** - Code linter
- **eslint-config-next** - Next.js ESLint config

## CSS Framework Integration

**Tailwind CSS**
- Utility-first CSS
- Responsive design (mobile-first)
- Dark mode support
- Custom color scheme

**Ant Design**
- Pre-built components
- Professional UI
- Themeable
- Accessibility included

**Integration**
- Tailwind utilities for layout/spacing
- Ant Design for complex components
- Complementary, not conflicting
- Preflight disabled in Tailwind

## TypeScript Configuration Highlights

- **Target**: ES2020
- **Module**: ESNext
- **Strict**: true
- **No Unused Variables**: true
- **Path Aliases**: @/* → ./
- **Module Resolution**: bundler
- **JSX**: react-jsx

## Deployment Locations

**Local Development**
```
http://localhost:3000/
```

**DigitalOcean App Platform**
```
https://app-name.ondigitalocean.app/
or
https://yourdomain.com/ (with custom domain)
```

## Next Steps After Setup

1. **Verify Installation**: `npm run dev` → http://localhost:3000
2. **Check Pages**: Navigate to landing, onboard, dashboard
3. **Test Form**: Fill and submit to backend
4. **Test Dashboard**: Check instance status
5. **Type Check**: `npm run type-check`
6. **Review Code**: Explore each file
7. **Read Docs**: Start with QUICKSTART.md
8. **Deploy**: Follow DEPLOYMENT.md

## Support Files

- `QUICKSTART.md` - Fast setup (5 min)
- `DEVELOPMENT.md` - Dev workflow
- `DEPLOYMENT.md` - Production deploy
- `IMPLEMENTATION_SUMMARY.md` - Technical spec
- `FILE_STRUCTURE.md` - This file
- `README.md` - Complete docs

All documentation is in the project root directory.
