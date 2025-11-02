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
- **Frontend:** React 18, TypeScript, Tailwind CSS, Shadcn UI, React Query (TanStack Query v5), Wouter. Key pages include `/` for upload, `/results` for validation display, and `/dashboard` for API key management with real-time usage tracking.
- **Backend:** Express.js handles API requests. It utilizes `fast-xml-parser` for secure XML parsing, `node-forge` for certificate validation, `Multer` for in-memory file uploads, `pdfkit` for in-memory PDF generation, `Resend` for transactional emails, and `Stripe Checkout` for one-time payments.
- **Shared:** TypeScript schemas and types, and Zod validation schemas are shared between frontend and backend.

### Feature Specifications
- **Anonymous Validation:** Anyone can validate SAML XML without creating an account (10 validations/hour per IP)
- **API Access:** Programmatic validation and generation via API keys for power users
  - **Tiered Plans:** Free (50/month, 5/min), Developer (5000/month, 20/min), Business (10000/month, 100/min)
  - **API Endpoints:** Both /api/validate and /api/generate-metadata count toward same monthly quota
  - **Monthly Quotas:** Automatic reset on 1st of each month with usage tracking
  - **Rate Limiting:** Per-tier minute-based limits plus IP-based throttling for invalid keys
  - **Usage Stats:** Real-time quota tracking in API responses (tier, used, limit, remaining)
  - **Security:** Hashed API key storage, key rotation attack prevention via IP-based rate limiting
  - **Header Support:** Both X-API-Key and Authorization: Bearer <key> accepted
- **Stripe Subscriptions:** Monthly subscription tiers with automatic billing and tier enforcement
  - **Developer Plan:** $5/month for 5,000 validations/month and 20 requests/minute
  - **Business Plan:** $15/month for 10,000 validations/month and 100 requests/minute
  - **Stripe Checkout:** Hosted payment flow for subscription creation
  - **Webhook Integration:** Automatic tier updates on subscription lifecycle events (created/updated/cancelled)
  - **Status Enforcement:** Only active subscriptions grant paid tier privileges (cancelled/past_due default to free)
  - **Subscription Management:** Dashboard displays current plan with upgrade/manage options
- Drag-and-drop file upload and XML paste input
- Secure XML parsing with XXE protection
- Entity ID extraction, ACS endpoint validation, certificate parsing, and expiration checking
- PASS/WARN/FAIL verdict system
- Stripe payment integration for PDF reports ($2.99 one-time)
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

#### Tiered API Access & Rate Limiting (October 2025, Updated November 2025)
- **Database Schema:** `api_key_usage` table with (apiKeyHash, yearMonth, usageCount) and unique constraint on (apiKeyHash, yearMonth)
- **Hashed Storage:** API keys hashed with SHA-256 before storage to prevent plaintext exposure
- **Monthly Quota Reset:** Usage keys use pattern "hashedKey:YYYY-MM" for automatic reset on 1st of each month
- **Tier Configuration:** Demo keys (demo-free, demo-developer, demo-business) for testing with tier-specific limits
- **Default Tier:** Non-demo API keys default to 'free' tier (50/month quota, 5/min rate limit)
- **Rate Limiting Architecture:**
  - **Anonymous Users:** 10 requests/hour per IP (via anonymousValidateLimiter)
  - **Valid API Keys:** Tier-based limits (free: 5/min, developer: 20/min, business: 100/min)
  - **Invalid API Keys:** IPv6-safe IP-based rate limiting using `ipKeyGenerator()` to prevent key rotation attacks
- **Middleware Order:** csrfProtection → anonymousValidateLimiter → tierBasedRateLimiter → optionalAuth
  - Rate limiting occurs BEFORE authentication to throttle invalid keys
- **Key Rotation Prevention:** Invalid/unknown keys share IP-based bucket (using express-rate-limit's ipKeyGenerator) to prevent DoS via key rotation
- **Usage Stats:** All API responses include tier, used_this_month, limit, remaining fields
- **IPv6 Safety:** All rate limiters use `ipKeyGenerator(req.ip)` helper from express-rate-limit library for IPv6 address normalization
- **Tier Enforcement:** `getUserTier()` checks `subscription.status === 'active'` before granting paid privileges (security fix Oct 2025)

#### Dashboard Usage Tracking UI (October 2025, Updated November 2025)
- **Real-Time Usage Display:** Dashboard at `/dashboard` shows live quota consumption for each API key
- **Visual Components:**
  - **Tier Badges:** Color-coded badges (FREE/DEVELOPER/BUSINESS) indicate current plan level
  - **Monthly Usage:** Displays current usage vs. limit (e.g., "3 / 50 requests")
  - **Progress Bars:** Visual quota consumption with color-coded warnings (green → yellow at 80% → red when exceeded)
  - **Rate Limits:** Shows requests-per-minute allowance for each tier (5/20/100 req/min)
- **Usage Updates:** Dashboard refreshes to show updated quota after API calls
- **Backend Integration:** GET /api/keys endpoint enriched with tier, usage stats (used/limit/remaining), and rate limit data
- **Storage Layer:** New `getMonthlyUsageByHash()` method queries usage by hashed API key for secure tracking
- **Subscription Display:** Dashboard shows current subscription plan (sourced from API, not inferred from keys) with upgrade/manage buttons

#### Stripe Subscription Integration (October 2025, Updated November 2025)
- **Database Schema:** `subscriptions` table with (userId, tier, stripeCustomerId, stripeSubscriptionId, status, currentPeriodEnd)
- **Checkout Flow:** POST /api/create-subscription-checkout creates Stripe Checkout sessions for Developer ($5) and Business ($15) plans
- **Webhook Handler:** POST /api/stripe-webhook processes subscription lifecycle events with signature verification
  - **checkout.session.completed:** Creates subscription record with active status
  - **customer.subscription.updated:** Updates tier, status, and currentPeriodEnd
  - **customer.subscription.deleted:** Marks subscription as cancelled (tier downgrades via status enforcement)
- **Tier Enforcement:** getUserTier() only grants paid privileges when `subscription.status === 'active'`
- **Security:** Webhook signature verification, hashed userId storage, subscription status gating
- **UI:** /pricing page shows tier comparison with FAQ section, Dashboard shows current plan with upgrade/manage CTAs
- **Pricing Structure (November 2025):** Developer tier lowered to $5 (from $15) and Business tier to $15 (from $30) to encourage broader adoption

#### SEO Optimization (November 2025)
- **Meta Tags (client/index.html):**
  - **Title:** "SAML Metadata Validator – Free XML Checker | samlcheck.com" (60 chars for optimal CTR)
  - **Description:** Includes keywords like entityID, certificates, ACS, SingleSignOnService, NameID, Okta, Azure AD
  - **Open Graph:** Tags for social media sharing (og:title, og:description, og:url, og:site_name)
  - **Twitter Card:** Tags for better Twitter link previews
- **Structured Data:**
  - **WebApplication Schema:** JSON-LD describing the app as a developer tool
  - **FAQ Schema:** Four common questions for Google rich snippets (data storage, validation features, IdP compatibility, pricing)
- **Static SEO Files:**
  - **public/robots.txt:** Allows all crawlers, references sitemap at /sitemap.xml
  - **public/sitemap.xml:** Lists main pages (/, /pricing, /dashboard, /what-is-saml-metadata) with priorities and changefreq
  - **Server Routes:** Explicit GET handlers in server/index.ts for /robots.txt, /sitemap.xml, and /what-is-saml-metadata (registered before Vite's catch-all to prevent SPA 404)
- **Dynamic Page Titles:**
  - **Pricing:** "Pricing Plans – API Access for SAML Validation | samlcheck.com"
  - **Dashboard:** "API Dashboard – Manage Keys & Usage | samlcheck.com"
  - **Implementation:** useEffect hooks in respective page components to update document.title
- **Educational Content (November 2025):**
  - **What is SAML Metadata:** Static HTML page at /what-is-saml-metadata explaining SAML metadata concepts
  - **Content:** 6 sections covering metadata structure, validation importance, SP vs IdP metadata, certificate rotation, and best practices
  - **SEO:** Optimized for "what is saml metadata" queries with TechArticle schema.org markup, Open Graph tags, and comprehensive meta descriptions
  - **Internal Linking:** CTA boxes linking back to validator (/), footer link on homepage, mentions of future generator
  - **Target Audience:** Developers and IT professionals setting up SSO/SAML for the first time
- **Benefits:** Improved CTR from search results, Google rich snippets (FAQ), better social sharing, proper crawler indexing, educational content for SEO authority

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