# SAMLCheck - Replit Project

## Overview
**SAMLCheck** (samlcheck.com) is a secure, enterprise-grade SAML metadata validation tool built with React, Express, and TypeScript. It validates SAML 2.0 metadata XML files entirely in memory, ensuring no sensitive data is stored. The application provides instant security feedback, monitors certificate expiration, offers best practice recommendations, and generates professional PDF audit reports. Its purpose is to offer robust, secure, and user-friendly SAML validation.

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

## System Architecture

### UI/UX Decisions
The frontend uses React 18 with TypeScript, Wouter for routing, and Shadcn UI components styled with Tailwind CSS for an enterprise SaaS aesthetic. The design prioritizes a professional, clean, and security-focused user experience with color-coded verdicts and monospace fonts for technical data.

### Technical Implementations
- **Frontend:** React 18, TypeScript, Tailwind CSS, Shadcn UI, React Query (TanStack Query v5), Wouter. Key pages include `/` for upload and `/results` for validation display.
- **Backend:** Express.js handles API requests. It utilizes `fast-xml-parser` for secure XML parsing, `node-forge` for certificate validation, `Multer` for in-memory file uploads, `pdfkit` for in-memory PDF generation, `Resend` for transactional emails, and `Stripe Checkout` for one-time payments.
- **Shared:** TypeScript schemas and types, and Zod validation schemas are shared between frontend and backend.

### Feature Specifications
- **Anonymous Validation:** Anyone can validate SAML XML without creating an account
- **API Access:** Programmatic validation via API keys for power users
- Drag-and-drop file upload and XML paste input
- Secure XML parsing with XXE protection
- Entity ID extraction, ACS endpoint validation, certificate parsing, and expiration checking
- PASS/WARN/FAIL verdict system
- Stripe payment integration for PDF reports ($9.99)
- PDF audit report downloads and email confirmations
- Comprehensive security hardening including Helmet middleware, HTTPS enforcement, rate limiting, and email validation

### System Design Choices
- **In-Memory Processing:** All file uploads and XML processing occur in memory, with no temporary files or persistent storage of sensitive data.
- **Secure XML Parsing:** Strict parsing mode with external entities and entity expansion disabled to prevent XXE and similar attacks.
- **Data Privacy:** Raw XML is never logged, and only validation results (extracted fields) are processed, ensuring session-based result passing and immediate clearance of content.
- **Security Model:** Includes robust security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), automatic HTTPS redirection with host whitelist validation, rate limiting for API endpoints, and zero external CDN dependencies. Email validation is RFC 5322 compliant with sanitization and no permanent storage.
- **Secrets Management:** All API keys and secrets are stored in Replit Secrets and are never hardcoded.
- **Zero External Dependencies:** Uses system fonts only (no Google Fonts CDN) to eliminate external attack vectors and SRI vulnerabilities.

### Security Hardening (October 2025)
#### CSRF Protection
- **Library:** `csrf-csrf` v4.0.3 implementing double-submit cookie pattern per OWASP recommendations
- **Token Endpoint:** GET /api/csrf-token provides tokens for authenticated sessions
- **Token Header:** X-CSRF-Token required for authenticated browser form submissions
- **Cookie Configuration:** csrf-token cookie with SameSite=Strict, HttpOnly=true, Secure in production
- **Entropy:** 64-byte tokens with SESSION_SECRET as signing key
- **Exemptions (CSRF skipped for):**
  - Requests with X-API-Key header (API clients, not vulnerable to CSRF)
  - Requests with Content-Type: application/json (JSON API requests, require custom headers)
  - Anonymous requests with no session (no authenticated state to protect)
- **Enforcement (CSRF required for):**
  - Authenticated browser form submissions (multipart/form-data from logged-in users)
- **Rationale:** CSRF attacks exploit browser behavior for form submissions. JSON requests require custom Content-Type headers that browsers won't send cross-origin without CORS, making them immune to CSRF. Anonymous users have no authenticated state to exploit.
- **Protected Routes:** /api/keys (create/delete), /api/download-report, /api/create-checkout-session, /api/early-access
- **Frontend:** Automatic token caching and header injection via apiRequest() helper for authenticated sessions

#### Sensitive Data Sanitization
- **Log Filtering:** All JSON responses sanitized before logging using recursive sanitizeForLogging() function
- **Redacted Fields:** 'key', 'password', 'token', 'secret', 'apiKey', 'api_key' logged as "[REDACTED]"
- **Scope:** Applied to all server response logging in server/index.ts
- **Purpose:** Prevents API keys, passwords, and tokens from appearing in server logs

#### Content Security Policy
- **Production:** No unsafe-inline directives (strict XSS protection)
- **Development:** Allows unsafe-inline for Vite HMR only
- **Implementation:** Environment-aware CSP configuration in server/index.ts
- **Headers:** script-src, style-src, img-src, connect-src, font-src, object-src, base-uri, form-action, frame-ancestors configured

## External Dependencies

- **Payment Processing:** Stripe (Stripe Checkout for one-time payments)
- **Email Delivery:** Resend (transactional emails)
- **XML Parsing:** `fast-xml-parser`
- **Certificate Validation:** `node-forge`
- **PDF Generation:** `pdfkit`
- **Schema Validation:** `Zod`
- **UI Components:** `Shadcn UI` (built on Radix UI primitives)
- **Icons:** `Lucide React`
- **Styling:** `Tailwind CSS`