import express, { type Request, Response, NextFunction, type Express } from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { type Server } from "http";
import { registerRoutes } from "./routes";
import { log } from "./log";
import { getMetadataForRoute, injectMetaTags } from "./seoMetadata";

// SECURITY: Validate redirect URLs to prevent open redirect attacks
function isValidRedirectPath(url: string): boolean {
  // Reject URLs that could be used for open redirects
  if (!url || url.length === 0) return true; // Root path is safe

  // Reject protocol-relative URLs (//evil.com)
  if (url.startsWith('//')) return false;

  // Reject URLs with @ symbol (https://example.com@evil.com)
  if (url.includes('@')) return false;

  // Reject URLs with protocol schemes (http://, https://, javascript:, etc)
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(url)) return false;

  // Reject URLs with backslashes (could be used for bypass attempts)
  if (url.includes('\\')) return false;

  // Only allow paths that start with /
  if (!url.startsWith('/')) return false;

  return true;
}

// SECURITY: Sanitize sensitive fields before logging
function sanitizeForLogging(obj: any): any {
  if (!obj || typeof obj !== 'object') return obj;

  const sanitized = Array.isArray(obj) ? [...obj] : { ...obj };
  const sensitiveFields = ['key', 'password', 'token', 'secret', 'apiKey', 'api_key'];

  for (const field of sensitiveFields) {
    if (field in sanitized) {
      sanitized[field] = '[REDACTED]';
    }
  }

  // Recursively sanitize nested objects
  for (const key in sanitized) {
    if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeForLogging(sanitized[key]);
    }
  }

  return sanitized;
}

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}

/**
 * Build and configure the Express application (all middleware + routes).
 * Returns both the app and the underlying HTTP server (needed for Vite HMR
 * in development). The server is NOT started here — callers decide whether to
 * `listen()` (standalone) or hand the app to a serverless runtime.
 */
export async function createApp(): Promise<{ app: Express; server: Server }> {
  const app = express();

  // SECURITY: Trust proxy headers (required for HTTPS detection behind a proxy)
  app.set('trust proxy', 1);

  // SECURITY: Force HTTPS in production (allows HTTP in development for local testing).
  // Redirects are same-host only (never an open redirect). On platforms that
  // terminate TLS at the edge (Vercel, etc.), req.secure is already true via the
  // x-forwarded-proto header, so this is a no-op there. Set FORCE_HTTPS=false to
  // disable entirely.
  if (process.env.NODE_ENV === "production" && process.env.FORCE_HTTPS !== "false") {
    app.use((req, res, next) => {
      if (req.secure) return next();
      const host = req.get('host');
      if (!host) return next();
      // SECURITY: Validate the URL path before redirecting
      if (!isValidRedirectPath(req.url)) {
        return res.status(400).send('Invalid redirect path');
      }
      return res.redirect(301, `https://${host}${req.url}`);
    });
  }

  // SECURITY: Add security headers with helmet
  // In production, use strict CSP without unsafe-inline
  // In development, allow unsafe-inline for Vite HMR
  const isDevelopment = process.env.NODE_ENV === "development";
  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: isDevelopment
          ? ["'self'", "'unsafe-inline'", "https://www.googletagmanager.com"] // Dev: Allow inline scripts for Vite HMR + GA
          : ["'self'", "https://www.googletagmanager.com"], // Prod: No inline scripts (XSS protection) + GA
        styleSrc: isDevelopment
          ? ["'self'", "'unsafe-inline'"] // Dev: Allow inline styles for Tailwind JIT
          : ["'self'", "'unsafe-inline'"], // Prod: Tailwind injects a small runtime style block
        imgSrc: ["'self'", "data:", "https:", "https://www.google-analytics.com"],
        connectSrc: ["'self'", "ws:", "wss:", "https://www.google-analytics.com", "https://analytics.google.com"], // Allow websocket for Vite HMR + GA
        fontSrc: ["'self'", "data:"], // Only allow self-hosted fonts
        objectSrc: ["'none'"],
        mediaSrc: ["'self'"],
        frameSrc: ["'none'"],
      },
    },
    hsts: {
      maxAge: 31536000, // 1 year in seconds
      includeSubDomains: true,
      preload: true,
    },
    frameguard: {
      action: "deny",
    },
    referrerPolicy: {
      policy: "no-referrer",
    },
  }));

  // SECURITY: Set Permissions-Policy header separately (not part of helmet options)
  app.use((_req, res, next) => {
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // SECURITY: Cookie parser required for CSRF tokens
  app.use(cookieParser());

  app.use(express.json({
    verify: (req, _res, buf) => {
      req.rawBody = buf;
    }
  }));
  app.use(express.urlencoded({ extended: false }));

  app.use((req, res, next) => {
    const start = Date.now();
    const reqPath = req.path;
    let capturedJsonResponse: Record<string, any> | undefined = undefined;

    const originalResJson = res.json;
    res.json = function (bodyJson, ...args) {
      capturedJsonResponse = bodyJson;
      return originalResJson.apply(res, [bodyJson, ...args]);
    };

    res.on("finish", () => {
      const duration = Date.now() - start;
      if (reqPath.startsWith("/api")) {
        let logLine = `${req.method} ${reqPath} ${res.statusCode} in ${duration}ms`;
        if (capturedJsonResponse) {
          // SECURITY: Sanitize sensitive data before logging
          const sanitized = sanitizeForLogging(capturedJsonResponse);
          logLine += ` :: ${JSON.stringify(sanitized)}`;
        }

        if (logLine.length > 80) {
          logLine = logLine.slice(0, 79) + "…";
        }

        log(logLine);
      }
    });

    next();
  });

  const server = await registerRoutes(app);

  // SEO: Serve robots.txt and sitemap.xml from public directory
  // This must be registered before Vite's catch-all route
  const publicPath = path.resolve(process.cwd(), "public");

  app.get("/robots.txt", (_req, res) => {
    res.sendFile(path.join(publicPath, "robots.txt"), (err) => {
      if (err) {
        res.status(404).send("Not found");
      }
    });
  });

  app.get("/sitemap.xml", (_req, res) => {
    res.sendFile(path.join(publicPath, "sitemap.xml"), (err) => {
      if (err) {
        res.status(404).send("Not found");
      }
    });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    // Development only: load the Vite dev middleware (with SEO injection).
    // The specifier is indirected so bundlers don't pull Vite into the
    // production/serverless build — this branch never runs in production.
    const devModule = "./viteWithSEO";
    const { setupViteWithSEO } = await import(/* @vite-ignore */ devModule);
    await setupViteWithSEO(app, server);
  } else {
    // Production: Custom HTML serving with SEO injection instead of static serving.
    // Resolve the built client relative to the working directory so this works both
    // for `node dist/index.js` (cwd = repo root) and serverless bundles.
    const distPath = path.resolve(process.cwd(), "dist", "public");

    // Serve static assets (CSS, JS, images, etc.) but NOT index.html
    // SECURITY & SEO: index.html must be served via catch-all route below for metadata injection
    app.use(express.static(distPath, {
      index: false, // Prevent serving index.html from static middleware
    }));

    // For all HTML routes, serve index.html with injected metadata
    app.use("*", (req, res) => {
      const indexPath = path.resolve(distPath, "index.html");

      fs.readFile(indexPath, 'utf-8', (err, html) => {
        if (err) {
          return res.status(500).send("Error loading page");
        }

        // Use originalUrl's pathname: behind a platform rewrite (e.g. Vercel
        // routing all paths to this function), req.path can be reset to "/",
        // while req.originalUrl preserves the real request path.
        const pathname = (req.originalUrl || req.url || "/").split("?")[0];

        // Get metadata for this route
        const metadata = getMetadataForRoute(pathname);

        // Inject the metadata
        const transformedHtml = injectMetaTags(html, metadata);

        // Send the transformed HTML
        res.status(200).set({ "Content-Type": "text/html" }).end(transformedHtml);
      });
    });
  }

  // SECURITY: Error handler MUST be registered last (after all routes and middleware)
  // Express error handlers are identified by having 4 parameters
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Log the error for debugging but don't expose details to client
    log(`Error: ${message}`);

    res.status(status).json({ message });
  });

  return { app, server };
}
