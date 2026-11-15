# SAMLCheck — SSO Metadata Validator

A fast, security-first web tool for validating **SAML 2.0 metadata** XML. Paste or
upload metadata and get an instant **PASS / WARN / FAIL** verdict with the extracted
Entity ID, ACS endpoints, Single Logout endpoints, and X.509 certificate details
(including expiry). Metadata is processed **in memory only** — never stored or logged.

Live: https://samlcheck.com _(custom domain — see Deployment)_

## 🔐 Security posture

SAML metadata often contains sensitive SSO configuration, so the validator is built
to be safe by default:

- **In-memory only** — uploads use `multer` memory storage; XML never touches disk.
- **No storage, no logging of raw XML** — metadata is cleared from memory right after
  analysis and never written to a database or log line.
- **XXE-safe parsing** — `fast-xml-parser` runs with `processEntities: false` and the
  validator explicitly **rejects any `<!ENTITY>` declaration**, blocking XXE and
  billion-laughs entity-expansion attacks.
- **Resource limits** — 1 MB payload cap and a nesting-depth guard prevent XML-bomb
  memory exhaustion.
- **Hardened HTTP** — Helmet CSP (no inline scripts in production), HSTS, frame-deny,
  `no-referrer`, a locked-down `Permissions-Policy`, rate limiting, and CSRF protection
  for authenticated form posts.

## ✨ Features

- **Two input modes** — drag-and-drop file upload or direct XML paste.
- **Validation** — Entity ID/Issuer, ACS URLs + bindings, Single Logout endpoints,
  and X.509 certificate parsing with expiry status (valid / expiring-soon / expired).
- **Verdicts** — `PASS` (all required elements present), `WARN` (advisory issues such
  as multiple ACS endpoints or insecure HTTP bindings), `FAIL` (missing requirements
  or unsafe XML).
- **REST API** — `POST /api/validate` and `POST /api/generate-metadata`.
- **Optional paid features** (require configuration — see below): one-off PDF audit
  reports via Stripe, account sign-in, and tiered API keys with usage metering.

## 🚀 Quick start

Requires Node.js 20+.

```bash
npm install
npm run dev     # dev server with hot reload (http://localhost:5000)
```

Production build and run:

```bash
npm run build   # builds client -> dist/public and server -> dist/index.js
npm start       # NODE_ENV=production node dist/index.js
```

The core validator and the public API work with **zero configuration** — no database,
no third-party keys. Optional features activate when you set the corresponding
environment variables.

## ⚙️ Configuration

Every variable below is **optional**. Unset ones simply disable that feature; the
validator keeps working. See `.env.example`.

| Variable | Enables | Behavior when unset |
| --- | --- | --- |
| `DATABASE_URL` | Accounts, API-key management, usage metering (Postgres) | API keys/dashboard return errors; usage isn't metered; sessions use in-memory store |
| `SESSION_SECRET` | Persistent sessions / CSRF secret | An ephemeral secret is generated per process (set this in production) |
| `REPL_ID` (+ Replit OIDC) | Interactive sign-in | `/api/login` returns 503; the app runs anonymously |
| `STRIPE_SECRET_KEY` | Paid PDF reports & API subscriptions | Payment endpoints return 503 |
| `STRIPE_WEBHOOK_SECRET` | Stripe subscription webhooks | Webhook endpoint returns 503 |
| `VITE_GA_MEASUREMENT_ID` | Google Analytics | Analytics disabled |
| `FORCE_HTTPS` | Set `false` to disable the HTTP→HTTPS redirect in production | Redirect enabled in production |

## 🔌 API

### Validate metadata

`POST /api/validate` — JSON body, or `multipart/form-data` with a `file` field.

```bash
curl -X POST https://samlcheck.com/api/validate \
  -H "Content-Type: application/json" \
  -d '{"xml":"<EntityDescriptor xmlns=\"urn:oasis:names:tc:SAML:2.0:metadata\" ...>...</EntityDescriptor>"}'
```

Response:

```json
{
  "verdict": "PASS",
  "entityId": "https://sp.example.com/saml/metadata",
  "acsEndpoints": [
    { "location": "https://sp.example.com/saml/acs",
      "binding": "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST",
      "index": 0, "isDefault": true }
  ],
  "logoutEndpoints": [
    { "location": "https://sp.example.com/saml/slo",
      "binding": "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect" }
  ],
  "certificate": {
    "present": true,
    "notBefore": "2026-11-15",
    "notAfter": "2027-11-15",
    "expirationStatus": "valid"
  },
  "findings": []
}
```

Anonymous requests are rate-limited (10/hour per IP). Supplying an `X-API-Key` header
switches to tier-based limits. Demo keys `demo-free`, `demo-developer`, and
`demo-business` are available for testing.

### Generate metadata

`POST /api/generate-metadata` (requires an API key) builds valid SP metadata XML from
an `entityId`, `acsUrl`, `certificate`, `nameIdFormat`, and `binding`.

## 📋 Validation checks

| Check | Result if triggered |
| --- | --- |
| Missing Entity ID / ACS endpoint / X.509 certificate | `FAIL` |
| `<!ENTITY>` declaration, oversized/too-deep XML, or unparseable XML | `FAIL` |
| Multiple ACS endpoints | `WARN` |
| ACS endpoint using `http://` instead of `https://` | `WARN` |
| Certificate expiry | reported as valid / expiring-soon (≤30 days) / expired |

## 🛠️ Tech stack

React + TypeScript + Tailwind/shadcn UI (Vite) on the frontend; Express + TypeScript on
the backend, with `fast-xml-parser` (hardened), `node-forge` (X.509), and `multer`
(memory-only uploads). Optional Postgres via Drizzle ORM, Stripe, and Replit OIDC.

## ☁️ Deployment

The repo is configured for **Vercel** (`vercel.json`): the built client is served from
the CDN and the Express app runs as a serverless function (`api/index.ts`) that handles
`/api/*` plus server-side SEO metadata injection.

```bash
npm run build
vercel --prod
```

Because the app is a standard Express server (`npm start` → `node dist/index.js`), it
also deploys unchanged to any persistent Node host (Render, Railway, Fly, a VM, etc.) —
useful if you want long-lived sessions or to enable the database-backed features.

## 📄 License

MIT
