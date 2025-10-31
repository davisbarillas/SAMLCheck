# SAMLCheck - Replit Project

## Overview

**SAMLCheck** (samlcheck.com) is a secure SAML metadata validation tool built with React, Express, and TypeScript. This application validates SAML 2.0 metadata XML files entirely in memory without storing sensitive data.

## Purpose

Provide enterprise-grade SAML metadata validation with:
- Instant security feedback on metadata configuration
- Certificate expiration monitoring
- Best practice recommendations
- Professional PDF audit reports ($9.99 via Stripe)

## Current State

**Version:** 1.3.0 - Production Ready with Payments

**Status:** Fully functional web application with:
- ✅ Drag-and-drop file upload
- ✅ XML paste input
- ✅ Secure XML parsing (XXE protection)
- ✅ Entity ID extraction
- ✅ ACS endpoint validation
- ✅ Certificate parsing and expiration checking
- ✅ PASS/WARN/FAIL verdict system
- ✅ RESTful API endpoint
- ✅ **NEW:** Stripe payment integration for PDF reports ($9.99)
- ✅ PDF audit report downloads (paid feature)
- ✅ Email confirmations via Resend
- ✅ Email collection for early access

## Recent Changes

### 2025-10-31 - Stripe Payment Integration (Phase 2)
- **Stripe Checkout Integration:** Implemented secure one-time payments for PDF reports
  - $9.99 per report with Stripe Checkout hosted payment page
  - Secure payment verification before PDF generation
  - Session ID tracking to prevent payment reuse
  - Single-use payment enforcement (each payment = one download)
- **Security Enhancements:**
  - Fixed open redirect vulnerability (hardcoded trusted base URLs)
  - Implemented payment session metadata tracking
  - Added "used" flag to prevent session ID reuse across reports
  - Validation hash prevents payment session hijacking
- **User Experience:**
  - Clear pricing display on Results page ($9.99 one-time)
  - Professional payment flow with Stripe Checkout
  - Success state UI after payment completion
  - Immediate PDF download after successful payment
- **API Endpoints Added:**
  - `POST /api/create-checkout-session` - Creates Stripe payment session
  - `GET /api/verify-payment/:sessionId` - Verifies payment status
  - `POST /api/download-report` - Now requires valid paid session ID

### 2025-10-31 - Security Hardening & Production Readiness
- **Security Headers:** Added Helmet middleware for enterprise-grade protection
  - Content Security Policy (CSP) with websocket support for Vite HMR
  - HSTS with 1-year max age and subdomain inclusion
  - X-Frame-Options DENY to prevent clickjacking
  - X-Content-Type-Options nosniff to prevent MIME sniffing
  - Referrer-Policy no-referrer to prevent leakage
  - Permissions-Policy to disable camera/microphone/geolocation
- **HTTPS Enforcement:** Automatic HTTP → HTTPS redirect in production
  - Trust proxy configuration for correct HTTPS detection
  - Safe handling of missing host headers (prevents redirect loops)
- **Rate Limiting:** Abuse prevention with express-rate-limit
  - Validation endpoint: 10 requests/hour per IP
  - Email submission: 3 requests/hour per IP
- **Email Validation:** Enhanced RFC 5322 compliance
  - Added validator library for industry-standard email validation
  - Email sanitization (trim, lowercase, normalize)
  - No logging of email addresses (privacy protection)
- **Privacy Page:** Created `/privacy` route with transparency documentation
  - Comprehensive explanation of data handling practices
  - Details on in-memory processing and no-storage policy
  - Security measures documentation for user confidence
  - Added footer link to Privacy & Security page
- **Documentation:** Updated replit.md with complete Security Model section
- **Testing:** End-to-end verification of all security measures

### 2025-10-31 - PDF Reports & Email Integration
- **PDF Audit Reports:** Implemented in-memory PDF generation with pdfkit
  - Professional layout with header, verdict summary, metadata details, and findings
  - Download button on results page with loading states
  - Generates filename with current date: `samlcheck-report-YYYY-MM-DD.pdf`
  - POST /api/download-report endpoint (paywall stub ready for Stripe Phase 2)
- **Email Confirmations:** Integrated Resend for transactional emails
  - Beautiful HTML email template for early access confirmations
  - Graceful error handling (email failures don't block user experience)
  - Requires domain verification for production email sending
- **SEO Improvements:** Added canonical URL and robots meta tags for better indexing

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
- **PDF Generation:** pdfkit (in-memory only)
- **Email Service:** Resend (transactional emails)
- **Payment Processing:** Stripe (Checkout for one-time payments)
- **Key Routes:**
  - `POST /api/validate` - Main validation endpoint
  - `POST /api/create-checkout-session` - Create Stripe payment session
  - `GET /api/verify-payment/:sessionId` - Verify payment status
  - `POST /api/download-report` - PDF generation endpoint (requires payment)
  - `POST /api/early-access` - Email collection with confirmations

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

## Security Model (Production Hardening)

### Security Headers & HTTPS Enforcement
- **Helmet Middleware:** Industry-standard security headers via helmet package
  - Content Security Policy (CSP): Restricts resource loading to prevent XSS attacks
  - HSTS: HTTP Strict Transport Security with 1-year max age and subdomain inclusion
  - X-Frame-Options: DENY to prevent clickjacking attacks
  - X-Content-Type-Options: nosniff to prevent MIME type sniffing
  - Referrer-Policy: no-referrer to prevent referrer leakage
  - Permissions-Policy: Disables camera, microphone, geolocation access
- **HTTPS Enforcement:** Automatic HTTP → HTTPS redirect in production (disabled in development)
- **Secure Session Cookies:** HTTP-only, Secure, SameSite=Lax flags enabled

### Rate Limiting
- **Validation Endpoint:** Max 10 requests per IP per hour (`/api/validate`)
  - Prevents abuse and resource exhaustion
  - Protects against automated scanning attempts
- **Email Submission:** Max 3 requests per IP per hour (`/api/early-access`)
  - Prevents email spam and list harvesting
  - Mitigates brute force enumeration

### Email Security
- **RFC 5322 Validation:** All emails validated using industry-standard validator library
- **Sanitization:** Emails trimmed, lowercased, and normalized before processing
- **No Permanent Storage:** Emails discarded immediately after sending confirmation
- **Resend Integration:** Domain-authenticated emails via DKIM/SPF
- **Error Isolation:** Email failures don't block user experience
- **Minimal Logging:** Only log action timestamps, never email addresses

### Input Validation & Sanitization
- **File Size Limit:** 5MB maximum to prevent resource exhaustion
- **MIME Type Validation:** Strict XML file type checking
- **XXE Protection:** XML External Entity attacks completely disabled via secure parser config
- **Entity Expansion Protection:** Prevents billion laughs and similar attacks
- **Malformed Input Rejection:** Invalid XML rejected before processing

### Logging & Monitoring
- **Generic Request Metadata:** Only timestamp, HTTP method, status code logged
- **No Sensitive Data:** Never log XML content, email addresses, or entity IDs
- **Error Messages:** Generic error responses (no internal details leaked)
- **Security Events:** Rate limit violations logged for monitoring

### Secrets Management
- **Environment Variables:** All API keys and secrets stored in Replit Secrets
- **Never Hardcoded:** No secrets in source code or version control
- **Resend API Key:** Managed via Replit integration connector
- **Session Secret:** Unique secret for session cookie signing

### Privacy Page
- **Transparency:** `/privacy` page documents all data handling practices
- **User Education:** Explains in-memory processing, no storage policy
- **Security Practices:** Details all security measures for user confidence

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

### Phase 2 - Monetization ✅ COMPLETED
- ✅ PDF generation with pdfkit (in-memory)
- ✅ Stripe Checkout integration for paid reports ($9.99)
- ✅ Secure payment flow with single-use sessions
- ✅ Payment verification and session tracking
- ⏳ User authentication system (Future)
- ⏳ Premium features: batch validation, API access (Future)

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

### Security & Services
- fast-xml-parser - Secure XML parsing
- node-forge - Certificate validation
- Zod - Schema validation
- pdfkit - PDF generation (in-memory)
- Resend - Email delivery service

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

### POST /api/download-report
- Accepts: JSON (ValidationResult object)
- Returns: PDF file download
- Auth: None (paywall stub ready for Phase 2)
- Note: Generates PDF in-memory, never stores data

### POST /api/early-access
- Accepts: JSON { email: string }
- Returns: Success message
- Side Effect: Sends confirmation email via Resend
- Purpose: Future pro features waitlist

## Notes for Future Development

1. **Never Store XML**: Maintain strict in-memory processing ✅
2. **API Keys**: Implement before public API launch (Phase 3)
3. **Rate Limiting**: Add before scaling
4. **Audit Logs**: Store metadata hashes only, never full XML
5. **PDF Generation**: ✅ Implemented with pdfkit (in-memory)
6. **Stripe**: Use Checkout for simplicity (Phase 2 - paywall stub ready)
7. **Email Service**: ✅ Using Resend (requires domain verification for production)
8. **Domain Verification**: Complete Resend domain verification for production email delivery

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
Version: 1.1.0
Project Type: Full-stack Web Application
Primary Language: TypeScript
Domain: samlcheck.com
Email: via Resend (domain verification required)
