# SAMLCheck - Replit Project

## Overview
**SAMLCheck** (samlcheck.com) is a secure, enterprise-grade SAML metadata validation tool built with React, Express, and TypeScript. It validates SAML 2.0 metadata XML files entirely in memory, ensuring no sensitive data is stored. The application provides instant security feedback, monitors certificate expiration, offers best practice recommendations, and generates professional PDF audit reports. Its purpose is to offer robust, secure, and user-friendly SAML validation. The project aims to offer programmatic validation via API keys with tiered plans, a subscription model, and strong SEO for market visibility.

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
The frontend uses React 18 with TypeScript, Wouter for routing, and Shadcn UI components styled with Tailwind CSS for an enterprise SaaS aesthetic. The design prioritizes a professional, clean, and security-focused user experience with color-coded verdicts and monospace fonts for technical data. Key pages include `/` for upload, `/results` for validation display, `/dashboard` for API key management and usage tracking, `/pricing` for subscription tiers, and `/support` for contact information and FAQs.

### Technical Implementations
- **Frontend:** React 18, TypeScript, Tailwind CSS, Shadcn UI, React Query (TanStack Query v5), Wouter.
- **Backend:** Express.js, `fast-xml-parser` for secure XML parsing, `node-forge` for certificate validation, `Multer` for in-memory file uploads, `pdfkit` for in-memory PDF generation.
- **Shared:** TypeScript schemas and types, and Zod validation schemas are shared between frontend and backend.

### Feature Specifications
- **Anonymous Validation:** Allows validation without an account (rate-limited).
- **API Access:** Programmatic validation and metadata generation via API keys with tiered plans (Free, Developer, Business), monthly quotas, and rate limiting. Includes real-time usage tracking, secure API key handling, and comprehensive API documentation on dashboard showing both `/api/validate` and `/api/generate-metadata` endpoints. Home page features API access callout to promote discovery of programmatic capabilities.
- **Stripe Subscriptions:** Supports monthly subscription tiers with Stripe Checkout for payment and webhook integration for automatic tier updates.
- **Validation Features:** Drag-and-drop/paste XML input, secure XML parsing (XXE protection), entity ID extraction, ACS endpoint validation, certificate parsing, expiration checking, and a PASS/WARN/FAIL verdict system.
- **Reporting:** PDF audit report generation (paid one-time) with email confirmations.
- **Security Hardening:** Comprehensive security measures including:
  - **Helmet Middleware:** Strict CSP (no unsafe-inline in production), HSTS with preload, frameguard deny (clickjacking protection), no-referrer policy, Permissions-Policy blocking camera/microphone/geolocation
  - **HTTPS Enforcement:** Automatic redirect to HTTPS in production with host validation to prevent open redirects
  - **Rate Limiting:** IP-based limits for anonymous users (10 requests/hour), tier-based limits for API keys, IP-based limits for invalid API key attempts (prevents key rotation attacks), abuse detection logging with hashed API keys
  - **XML Security:** XML bomb protection (zero-tolerance entity declaration blocking, 1MB file size limit, 1000-tag nesting depth limit), XXE protection via processEntities:false, Content-Type validation, multi-layer validation before parsing
  - **Authentication Security:** Constant-time API key hash comparison using crypto.timingSafeEqual (prevents timing attacks), session cookies with httpOnly/secure/sameSite flags, Stripe webhook signature validation
  - **Input Validation:** Email validation, CSRF protection using double-submit cookie pattern, open redirect protection with URL validation, log injection prevention (newline/tab sanitization)
  - **Data Protection:** Sensitive data sanitization in logs ([REDACTED] for keys/passwords/tokens), raw XML never logged, in-memory-only file processing (never written to disk)
  - **API Security:** Generic error messages to prevent information leakage, tier-based API key limits with mutex locking (prevents race conditions), IP-based invalid key rate limiting
- **Abuse Prevention:** Tier-based API key limits (Free: 1 key, Developer: 1 key, Business: 3 keys) with server-side enforcement and mutex locking to prevent race conditions. Generic error messages across all API endpoints prevent information leakage to attackers. Server-side logging of suspicious patterns (quota exceeded, key limit attempts) for monitoring without exposing details to clients.
- **SEO Optimization:** Server-side meta tag injection system that serves unique title, description, and canonical URL for each route. This prevents Google from treating all pages as duplicates and ensures proper indexing. Uses simple, natural title tags (reverted from keyword-stuffed versions that caused ranking penalties). Includes static SEO files (`robots.txt`, `sitemap.xml`), and educational content hub (`/what-is-saml-metadata`, `/saml-metadata-validation-guide`, `/common-saml-metadata-errors`) for improved search visibility and user understanding.

### System Design Choices
- **In-Memory Processing:** All sensitive data processing occurs in memory without persistent storage.
- **Secure XML Parsing:** Strict parsing with XXE protection.
- **Data Privacy:** Raw XML is never logged; only validation results are processed temporarily.
- **Security Model:** Robust security headers, HTTPS redirection, API rate limiting, and zero external CDN dependencies.
- **Secrets Management:** All API keys and secrets are stored in Replit Secrets.
- **Tiered API Access & Rate Limiting:** Hashed API key storage, monthly quota resets, tier-based rate limits, and IP-based rate limiting for invalid keys to prevent rotation attacks.
- **Subscription Integration:** Database schema for subscriptions, Stripe Checkout flow, and webhook handling for managing subscription lifecycle.

## External Dependencies

- **Payment Processing:** Stripe (Stripe Checkout)
- **Email Delivery:** Resend
- **Analytics:** Google Analytics 4 (GA4) for tracking user behavior, page views, and custom events
- **XML Parsing:** `fast-xml-parser`
- **Certificate Validation:** `node-forge`
- **PDF Generation:** `pdfkit`
- **Schema Validation:** `Zod`
- **UI Components:** `Shadcn UI` (built on Radix UI)
- **Icons:** `Lucide React`
- **Styling:** `Tailwind CSS`

## Analytics Tracking

The application uses Google Analytics 4 to track user engagement and conversion events:

### Setup
- Integration based on `blueprint:javascript_google_analytics`
- Requires `VITE_GA_MEASUREMENT_ID` secret (optional - app works without it)
- Automatic page view tracking via `useAnalytics` hook
- Custom event tracking for key user actions

### Tracked Events
- **validate_metadata**: SAML validation (via file upload or paste)
- **generate_metadata**: Metadata generation completion
- **copy_metadata**: Copy generated metadata to clipboard
- **download_metadata**: Download generated metadata XML
- **create_api_key**: New API key creation
- **delete_api_key**: API key revocation
- **initiate_pdf_purchase**: Start PDF checkout flow
- **download_pdf_report**: Complete PDF download
- **initiate_subscription**: Start subscription upgrade (developer/business tier)

## Deployment Configuration

### Production Deployment (samlcheck.com)

The app is configured for Replit Autoscale deployment:
- **Build command:** `npm run build`
- **Run command:** `node dist/index.js`
- **Target:** Autoscale (scales with traffic, cost-effective)

### How to Publish

1. Click **Publish** in Replit (top-right area of the interface)
2. Wait for the build to complete and the app to go live on a `.replit.app` URL
3. Navigate to **Deployment Settings > Custom Domains**
4. Click **Add Domain** and enter `samlcheck.com`
5. Replit will provide DNS records (typically a CNAME or A record)
6. Log in to your domain registrar (wherever samlcheck.com is registered)
7. Add the DNS records provided by Replit
8. Wait for DNS propagation (up to 48 hours, often much faster)

### Post-Publish Verification

- Check the live site loads: `curl -s https://samlcheck.com/`
- Check API health: `curl -s https://samlcheck.com/api/health`
- Verify SEO metadata: `curl -s https://samlcheck.com/pricing | grep canonical`

## Recent Changes

### Critical Production Bug Fix (November 14, 2025)

**Problem Discovered:** Site timing out on all HTML and API routes in production for 6+ days. Static files (robots.txt) worked, but all dynamic routes hung indefinitely, preventing user access and Google indexing.

**Root Cause:** Express error handler middleware was registered BEFORE the production HTML serving middleware (lines 194-200 in old code). In Express, error handlers (4-parameter middleware) must be registered LAST in the middleware chain. The misplaced error handler was intercepting all requests, and the `throw err;` statement was crashing the server silently.

**Fix Applied:**
1. Moved error handler to END of middleware chain (after production serving setup on lines 235-245)
2. Removed `throw err;` statement that was causing silent server crashes
3. Added proper error logging without re-throwing

**Verification:**
- ✅ Development server tested: Homepage and pricing pages load with unique SEO metadata
- ✅ Production build tested: Build succeeds, host validation working correctly
- ✅ SEO metadata injection confirmed: Each route serves unique title, description, and canonical tags

**Next Steps After Publishing:**
1. Verify live site loads: `curl -s https://www.samlcheck.com/` should return HTML instantly
2. Verify SEO metadata: `curl -s https://www.samlcheck.com/pricing | grep canonical` should show `/pricing`
3. Test API health: `curl -s https://www.samlcheck.com/api/health` should return JSON
4. Request re-indexing in Google Search Console for all unique pages
5. Monitor site for 24-48 hours to ensure stability

### SEO Metadata System (November 6-13, 2025)

**Context:** Site dropped from Google page 2 after keyword-stuffed titles and hardcoded canonicals were added.

**Solution Implemented:**
- Server-side metadata injection system in `server/seoMetadata.ts`
- Development: Vite plugin (`server/viteWithSEO.ts`) injects metadata during dev
- Production: Express middleware reads index.html, injects route-specific metadata, serves transformed HTML
- Added `{ index: false }` to express.static to prevent bypassing injection middleware
- Each route has self-referencing canonical tag (e.g., `/pricing` → `https://www.samlcheck.com/pricing`)