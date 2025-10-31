# SAMLCheck - Replit Project

## Overview

**SAMLCheck** (samlcheck.com) is a secure SAML metadata validation tool built with React, Express, and TypeScript. This application validates SAML 2.0 metadata XML files entirely in memory without storing sensitive data.

## Purpose

Provide enterprise-grade SAML metadata validation with:
- Instant security feedback on metadata configuration
- Certificate expiration monitoring
- Best practice recommendations
- Professional reporting (coming soon)

## Current State

**Version:** 1.0.0 - MVP Complete

**Status:** Fully functional web application with:
- ✅ Drag-and-drop file upload
- ✅ XML paste input
- ✅ Secure XML parsing (XXE protection)
- ✅ Entity ID extraction
- ✅ ACS endpoint validation
- ✅ Certificate parsing and expiration checking
- ✅ PASS/WARN/FAIL verdict system
- ✅ RESTful API endpoint
- ✅ Pro feature stubs (PDF reports)
- ✅ Email collection for early access

## Recent Changes

### 2025-10-31 - Branding & Domain Launch
- **Launched on samlcheck.com domain** - Application now live on custom domain
- Rebranded from "SSO Metadata Validator" to "SAMLCheck"
- Added comprehensive SEO meta tags with SAML-focused keywords
- Implemented Open Graph and Twitter cards for social sharing
- Updated all UI text to use SAMLCheck branding consistently

### 2025-10-31 - Bug Fixes & Testing
- Fixed critical bug: apiRequest now properly calls .json() on Response
- Added sessionStorage clearing on Home page mount to prevent stale data
- Fixed nested anchor tag in Header component (removed redundant <a>)
- Verified end-to-end validation flow works correctly
- Tested PASS/FAIL verdicts with valid and invalid XML

### 2025-01-30 - Initial Release
- Created complete SAML metadata validator
- Implemented secure XML parsing with fast-xml-parser
- Added certificate validation with node-forge
- Built beautiful React UI with Tailwind CSS
- Configured in-memory file processing (no disk storage)
- Added /api/validate endpoint for programmatic access
- Implemented early access email collection
- Created comprehensive documentation

## Project Architecture

### Frontend (`client/`)
- **Framework:** React 18 with TypeScript
- **Routing:** Wouter
- **UI:** Shadcn UI components + Tailwind CSS
- **State:** React Query (TanStack Query v5)
- **Key Pages:**
  - `/` - Upload interface
  - `/results` - Validation results display

### Backend (`server/`)
- **Framework:** Express.js
- **XML Parsing:** fast-xml-parser (secure config)
- **Certificate:** node-forge
- **File Upload:** Multer (memory storage only)
- **Key Routes:**
  - `POST /api/validate` - Main validation endpoint
  - `POST /api/early-access` - Email collection

### Shared (`shared/`)
- TypeScript schemas and types
- Zod validation schemas
- Shared interfaces between frontend/backend

## Security Design

### In-Memory Only Processing
- Files uploaded via Multer memory storage
- XML parsed directly from buffer
- No temp files created
- Content cleared immediately after processing

### Secure XML Parsing
- External entities disabled
- Entity expansion prevented
- No unsafe eval or execution
- Strict parsing mode enabled

### Data Privacy
- Raw XML never logged
- Validation results only (extracted fields)
- No persistent storage of metadata
- Session-based result passing

## User Preferences

### Design Style
- Enterprise SaaS aesthetic (Stripe/Linear inspired)
- Professional, clean, security-focused
- Color-coded verdicts (green/yellow/red)
- Monospace font for technical data
- Prominent security notices

### Development Approach
- Security-first mindset
- Clear error messaging
- No mock data in production
- Comprehensive documentation
- Future-ready architecture

## Tech Stack

**Frontend:**
- React 18
- TypeScript 5
- Tailwind CSS
- Shadcn UI
- React Query
- Wouter (routing)
- Lucide Icons

**Backend:**
- Express.js
- fast-xml-parser
- node-forge
- Multer
- TypeScript

**Build Tools:**
- Vite
- esbuild
- tsx

## Future Roadmap

### Phase 2 - PDF Reports (Q2 2025)
- Install ReportLab or WeasyPrint
- Create professional PDF templates
- Add Stripe integration
- Implement payment flow

### Phase 3 - API Authentication (Q3 2025)
- API key generation system
- Rate limiting per key
- Usage tracking
- Paid API tiers

### Phase 4 - Team Features (Q4 2025)
- User authentication
- Organization accounts
- Validation history (metadata-free)
- Audit logs
- Team dashboards

### Phase 5 - Advanced Validation (2026)
- Custom validation rules
- Batch processing
- Metadata comparison
- CI/CD integration
- Webhook support

## Dependencies

### Core Runtime
- Node.js 20
- Express 4.x
- React 18.x

### Security
- fast-xml-parser - Secure XML parsing
- node-forge - Certificate validation
- Zod - Schema validation

### UI/UX
- Tailwind CSS - Styling
- Radix UI - Component primitives
- Lucide React - Icons

## Environment

**Development:**
- Vite dev server (HMR enabled)
- Express backend (port 5000)
- TypeScript compilation

**Production:**
- Static frontend build
- Express serves frontend + API
- Single port deployment

## Running the Project

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Type checking
npm run check
```

## API Endpoints

### POST /api/validate
- Accepts: multipart/form-data or JSON
- Returns: ValidationResult
- Auth: None (will add API keys later)

### POST /api/early-access
- Accepts: JSON { email: string }
- Returns: Success message
- Purpose: PDF report waitlist

## Notes for Future Development

1. **Never Store XML**: Maintain strict in-memory processing
2. **API Keys**: Implement before public API launch
3. **Rate Limiting**: Add before scaling
4. **Audit Logs**: Store metadata hashes only, never full XML
5. **PDF Generation**: Research best library (ReportLab vs WeasyPrint)
6. **Stripe**: Use Checkout for simplicity
7. **Email Service**: Choose provider for waitlist notifications

## Success Metrics

- ✅ Validates SAML metadata correctly
- ✅ No security vulnerabilities
- ✅ Beautiful, intuitive UI
- ✅ Clear error messages
- ✅ Fast response times (<500ms for validation)
- ✅ Mobile responsive design
- ✅ Comprehensive documentation

## Contact

Early access requests and feedback: Collected via in-app form

**Live URL:** https://samlcheck.com

---

Last Updated: 2025-10-31
Project Type: Full-stack Web Application
Primary Language: TypeScript
Domain: samlcheck.com
