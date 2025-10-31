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
- Drag-and-drop file upload and XML paste input.
- Secure XML parsing with XXE protection.
- Entity ID extraction, ACS endpoint validation, certificate parsing, and expiration checking.
- PASS/WARN/FAIL verdict system.
- Stripe payment integration for PDF reports ($9.99).
- PDF audit report downloads and email confirmations.
- Comprehensive security hardening including Helmet middleware, HTTPS enforcement, rate limiting, and email validation.

### System Design Choices
- **In-Memory Processing:** All file uploads and XML processing occur in memory, with no temporary files or persistent storage of sensitive data.
- **Secure XML Parsing:** Strict parsing mode with external entities and entity expansion disabled to prevent XXE and similar attacks.
- **Data Privacy:** Raw XML is never logged, and only validation results (extracted fields) are processed, ensuring session-based result passing and immediate clearance of content.
- **Security Model:** Includes robust security headers (CSP, HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), automatic HTTPS redirection with host whitelist validation, rate limiting for API endpoints, and zero external CDN dependencies. Email validation is RFC 5322 compliant with sanitization and no permanent storage.
- **Secrets Management:** All API keys and secrets are stored in Replit Secrets and are never hardcoded.
- **Zero External Dependencies:** Uses system fonts only (no Google Fonts CDN) to eliminate external attack vectors and SRI vulnerabilities.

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