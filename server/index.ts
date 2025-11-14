import express, { type Request, Response, NextFunction } from "express";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { getMetadataForRoute, injectMetaTags } from "./seoMetadata";

const app = express();

// SECURITY: Trust proxy headers (required for HTTPS detection behind reverse proxy)
app.set('trust proxy', 1);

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

// SECURITY: Force HTTPS in production (allows HTTP in development for local testing)
if (process.env.NODE_ENV === "production") {
  app.use((req, res, next) => {
    if (!req.secure) {
      const host = req.get('host');
      // SECURITY: Whitelist of allowed hosts to prevent open redirect attacks
      const allowedHosts = ['samlcheck.com', 'www.samlcheck.com'];
      
      if (host && allowedHosts.includes(host)) {
        // SECURITY: Validate the URL path before redirecting
        if (!isValidRedirectPath(req.url)) {
          return res.status(400).send('Invalid redirect path');
        }
        return res.redirect(301, `https://${host}${req.url}`);
      }
      // If host is not in allowlist, reject the request
      return res.status(400).send('Invalid host header');
    }
    next();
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
        : ["'self'"], // Prod: No inline styles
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

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
// SECURITY: Cookie parser required for CSRF tokens
app.use(cookieParser());

app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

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

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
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

(async () => {
  const server = await registerRoutes(app);

  // SEO: Serve robots.txt and sitemap.xml from public directory
  // This must be registered before Vite's catch-all route
  const publicPath = path.resolve(import.meta.dirname, "..", "public");
  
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
    // Development: Import the modified setupVite that includes SEO injection
    const { setupViteWithSEO } = await import("./viteWithSEO");
    await setupViteWithSEO(app, server);
  } else {
    // Production: Custom HTML serving with SEO injection instead of static serving
    const distPath = path.resolve(import.meta.dirname, "public");
    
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

        // Get metadata for this route
        const metadata = getMetadataForRoute(req.path);
        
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

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
  });
})();
