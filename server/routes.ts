import type { Express, Request, Response, NextFunction } from "express";
import { createServer, type Server } from "http";
import crypto from "crypto";
import multer from "multer";
import rateLimit, { ipKeyGenerator } from "express-rate-limit";
import validator from "validator";
import Stripe from "stripe";
import { doubleCsrf } from "csrf-csrf";
import { analyzeMetadata } from "./xmlValidator.js";
import { validateRequestSchema, generateMetadataRequestSchema, emailSubmissionSchema, createCheckoutSessionSchema, verifyPaymentSchema, createApiKeySchema, createSubscriptionCheckoutSchema } from "@shared/schema";
import { sendEarlyAccessConfirmation } from "./lib/resend.js";
import { generateValidationReportPDF } from "./lib/pdfGenerator.js";
import type { ValidationResult } from "@shared/schema";
import { setupAuth, isAuthenticated } from "./replitAuth.js";
import { storage, generateApiKey, hashApiKey, compareApiKeyHash } from "./storage.js";
import { getApiKeyTier, getTierLimits, getCurrentYearMonth, type ApiTier } from "./tierConfig.js";

// SECURITY: XML entity escaping to prevent XML injection attacks
function escapeXml(unsafe: string): string {
  return unsafe
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

// SECURITY: Sanitize user input for logging to prevent log injection attacks
function sanitizeForLog(input: string): string {
  if (!input) return input;
  
  // Remove newlines, carriage returns, and tabs that could be used to inject fake log entries
  return input
    .replace(/\r\n/g, ' ')
    .replace(/\n/g, ' ')
    .replace(/\r/g, ' ')
    .replace(/\t/g, ' ')
    .trim();
}

// Stripe powers the paid PDF report and API subscriptions. It is optional:
// when STRIPE_SECRET_KEY is unset, those endpoints return 503 and the rest of
// the app (validation, metadata generation, docs) works normally.
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-10-29.clover",
    })
  : null;

// Guard for routes that require Stripe; returns 503 when payments are disabled.
function requireStripe(res: Response): Stripe | null {
  if (!stripe) {
    res.status(503).json({
      error: "payments_unavailable",
      message: "Payments are not configured on this deployment.",
    });
    return null;
  }
  return stripe;
}

// SECURITY: Configure multer to use memory storage only
// Files are NEVER written to disk
// SECURITY: 1MB limit (SAML metadata is typically <100KB, this prevents memory exhaustion)
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1 * 1024 * 1024, // 1MB limit (prevents XML bomb memory exhaustion)
  },
  fileFilter: (req, file, cb) => {
    // SECURITY: Only accept XML MIME types
    if (file.mimetype === "text/xml" || file.mimetype === "application/xml" || file.originalname.endsWith(".xml")) {
      cb(null, true);
    } else {
      cb(new Error("Only XML files are allowed"));
    }
  },
});

// SECURITY: Rate limiters to prevent abuse

// Anonymous user rate limiter (for web UI without API key)
const anonymousValidateLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 10, // Max 10 validation requests per IP per hour
  message: "Too many validation requests. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
  skip: (req) => {
    // Skip if API key is present (use tier-based limits instead)
    return !!extractApiKey(req);
  },
  // SECURITY: Log rate limit violations for abuse detection
  handler: (req, res) => {
    console.warn('[ABUSE_DETECTION] Anonymous rate limit exceeded', {
      ip: req.ip,
      userAgent: req.get('user-agent'),
      path: req.path,
      timestamp: new Date().toISOString(),
    });
    res.status(429).json({
      error: "rate_limit_exceeded",
      message: "Too many validation requests. Please try again later.",
    });
  },
});

// Tier-based rate limiters for API keys
const tierRateLimiters: Record<ApiTier, any> = {
  free: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 5, // 5 requests per minute
    message: { 
      error: "rate_limit_exceeded",
      // SECURITY: Generic message (don't reveal exact limits)
      message: "Rate limit exceeded. Try again later or upgrade at samlcheck.com/pricing",
    },
    standardHeaders: false, // SECURITY: Don't expose rate limit headers
    legacyHeaders: false,
    keyGenerator: (req) => {
      const apiKey = extractApiKey(req);
      const tier = getApiKeyTier(apiKey || '');
      // For demo keys, use the key itself for per-key limiting
      // For unknown/invalid keys, use IPv6-safe IP to prevent key rotation attacks
      return tier ? apiKey! : `invalid-${ipKeyGenerator(req.ip || 'unknown')}`;
    },
    // SECURITY: Log rate limit violations for abuse detection
    handler: (req, res) => {
      const apiKey = extractApiKey(req);
      console.warn('[ABUSE_DETECTION] Free tier rate limit exceeded', {
        apiKeyHash: apiKey ? hashApiKey(apiKey).substring(0, 16) : 'none',
        ip: req.ip,
        path: req.path,
        timestamp: new Date().toISOString(),
      });
      res.status(429).json({
        error: "rate_limit_exceeded",
        message: "Rate limit exceeded. Try again later or upgrade at samlcheck.com/pricing",
      });
    },
  }),
  developer: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 20, // 20 requests per minute
    message: { 
      error: "rate_limit_exceeded",
      // SECURITY: Generic message (don't reveal exact limits)
      message: "Rate limit exceeded. Try again later or upgrade at samlcheck.com/pricing",
    },
    standardHeaders: false, // SECURITY: Don't expose rate limit headers
    legacyHeaders: false,
    keyGenerator: (req) => extractApiKey(req) || ipKeyGenerator(req.ip || 'unknown'),
    // SECURITY: Log rate limit violations for abuse detection
    handler: (req, res) => {
      const apiKey = extractApiKey(req);
      console.warn('[ABUSE_DETECTION] Developer tier rate limit exceeded', {
        apiKeyHash: apiKey ? hashApiKey(apiKey).substring(0, 16) : 'none',
        ip: req.ip,
        path: req.path,
        timestamp: new Date().toISOString(),
      });
      res.status(429).json({
        error: "rate_limit_exceeded",
        message: "Rate limit exceeded. Try again later or upgrade at samlcheck.com/pricing",
      });
    },
  }),
  business: rateLimit({
    windowMs: 60 * 1000, // 1 minute
    max: 100, // 100 requests per minute
    message: { 
      error: "rate_limit_exceeded",
      // SECURITY: Generic message (don't reveal exact limits)
      message: "Rate limit exceeded. Try again later.",
    },
    standardHeaders: false, // SECURITY: Don't expose rate limit headers
    legacyHeaders: false,
    keyGenerator: (req) => extractApiKey(req) || ipKeyGenerator(req.ip || 'unknown'),
    // SECURITY: Log rate limit violations for abuse detection
    handler: (req, res) => {
      const apiKey = extractApiKey(req);
      console.warn('[ABUSE_DETECTION] Business tier rate limit exceeded', {
        apiKeyHash: apiKey ? hashApiKey(apiKey).substring(0, 16) : 'none',
        ip: req.ip,
        path: req.path,
        timestamp: new Date().toISOString(),
      });
      res.status(429).json({
        error: "rate_limit_exceeded",
        message: "Rate limit exceeded. Try again later.",
      });
    },
  }),
};

// Helper: Get tier for a user by checking their subscription
async function getUserTier(userId: string): Promise<ApiTier> {
  try {
    const subscription = await storage.getSubscriptionByUserId(userId);
    
    // Only grant paid tier if subscription is active
    if (subscription && subscription.status === 'active') {
      return (subscription.tier as ApiTier) || 'free';
    }
    
    // Default to free for no subscription, cancelled, or past_due subscriptions
    return 'free';
  } catch (error) {
    console.error('Error fetching user tier:', error);
    return 'free';
  }
}

// Middleware: Apply tier-based rate limiting
const tierBasedRateLimiter = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = extractApiKey(req);
  
  if (!apiKey) {
    // No API key - let anonymous limiter handle it
    return next();
  }
  
  // Check if it's a demo key first
  let tier = getApiKeyTier(apiKey);
  
  if (!tier) {
    // Not a demo key - check if it's a real key in the database
    try {
      const hashedKey = hashApiKey(apiKey);
      const keyRecord = await storage.getApiKeyByKey(hashedKey);
      
      if (keyRecord) {
        // Valid key - get user's subscription tier
        tier = await getUserTier(keyRecord.userId);
      } else {
        // Invalid key - apply free tier rate limit as fallback
        tier = 'free';
      }
    } catch (error) {
      console.error('Error in tier-based rate limiter:', error);
      tier = 'free';
    }
  }
  
  // Apply tier-specific rate limiter
  const limiter = tierRateLimiters[tier];
  return limiter(req, res, next);
};

const earlyAccessLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hour
  max: 3, // Max 3 email submissions per IP per hour
  message: "Too many email submissions. Please try again later.",
  standardHeaders: true,
  legacyHeaders: false,
});

// SECURITY: Configure CSRF protection using double-submit cookie pattern
// Stable-per-process secret for CSRF tokens; prefer SESSION_SECRET when set.
const CSRF_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");

const {
  generateCsrfToken, // Used to create CSRF tokens
  doubleCsrfProtection, // Middleware for validation
} = doubleCsrf({
  getSecret: () => CSRF_SECRET, // Use session secret
  getSessionIdentifier: (req: Request) => (req as any).session?.id || 'anonymous', // Session or fallback
  cookieName: "csrf-token", // Cookie name (can't use __Host- prefix in dev without HTTPS)
  cookieOptions: {
    sameSite: "strict",
    secure: process.env.NODE_ENV === "production",
    httpOnly: true,
  },
  size: 64, // Token size
  ignoredMethods: ["GET", "HEAD", "OPTIONS"], // Safe methods don't need CSRF
  getCsrfTokenFromRequest: (req: Request) => req.headers["x-csrf-token"] as string, // Get token from header
});

// Helper: Extract API key from X-API-Key or Authorization: Bearer headers
function extractApiKey(req: Request): string | undefined {
  // Check X-API-Key header first
  const xApiKey = req.headers["x-api-key"] as string;
  if (xApiKey) {
    return xApiKey;
  }
  
  // Check Authorization: Bearer header
  const authHeader = req.headers["authorization"] as string;
  if (authHeader && authHeader.startsWith("Bearer ")) {
    return authHeader.substring(7); // Remove "Bearer " prefix
  }
  
  return undefined;
}

// Wrapper middleware: Skip CSRF for API key and JSON requests, enforce for browser form submissions
const csrfProtection = (req: Request, res: Response, next: NextFunction) => {
  const apiKey = extractApiKey(req);
  const contentType = req.headers["content-type"] || "";
  
  // Skip CSRF check for API key requests (not vulnerable to CSRF)
  if (apiKey) {
    return next();
  }
  
  // Skip CSRF for JSON API requests (CSRF attacks can't send JSON via browser cross-origin)
  // JSON requests require custom Content-Type header which browsers won't send without CORS
  if (contentType.includes("application/json")) {
    return next();
  }
  
  // Skip CSRF for anonymous users with no session
  if (!(req as any).user && !(req as any).session?.passport) {
    return next();
  }
  
  // For authenticated browser form submissions (multipart/form-data), enforce CSRF
  doubleCsrfProtection(req, res, next);
};

// Middleware: Require either session auth OR API key auth
const requireAuth = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = extractApiKey(req);

  // Check for API key authentication first
  if (apiKey) {
    try {
      // Check if it's a demo key (for testing purposes)
      const demoTier = getApiKeyTier(apiKey);
      if (demoTier) {
        // Demo key is valid - no database lookup needed
        (req as any).authenticatedViaApiKey = true;
        (req as any).isDemoKey = true;
        return next();
      }

      // Not a demo key - check database
      const hashedKey = hashApiKey(apiKey);
      const keyRecord = await storage.getApiKeyByKey(hashedKey);

      if (!keyRecord) {
        return res.status(401).json({ 
          error: "Invalid API key",
          message: "The provided API key is invalid or has been revoked" 
        });
      }

      // Update usage stats for real keys
      await storage.updateApiKeyUsage(keyRecord.id);

      // Attach user ID to request for downstream use
      (req as any).apiKeyUserId = keyRecord.userId;
      (req as any).authenticatedViaApiKey = true;

      return next();
    } catch (error) {
      console.error("API key authentication error:", error);
      return res.status(500).json({ 
        error: "Authentication failed",
        message: "An error occurred during authentication" 
      });
    }
  }

  // No API key - check for session authentication
  if ((req as any).user) {
    return next();
  }

  // No authentication provided at all
  return res.status(401).json({
    error: "Authentication required",
    message: "Please log in or provide a valid API key (X-API-Key or Authorization: Bearer header)"
  });
};

// Middleware: Optional auth - validates API key if provided, but allows anonymous access
const optionalAuth = async (req: Request, res: Response, next: NextFunction) => {
  const apiKey = extractApiKey(req);

  // If API key provided, it MUST be valid
  if (apiKey) {
    try {
      // Check if it's a demo key (for testing purposes)
      const demoTier = getApiKeyTier(apiKey);
      if (demoTier) {
        // Demo key is valid - no database lookup needed
        (req as any).authenticatedViaApiKey = true;
        (req as any).isDemoKey = true;
        return next();
      }

      // Not a demo key - check database
      const hashedKey = hashApiKey(apiKey);
      const keyRecord = await storage.getApiKeyByKey(hashedKey);

      if (!keyRecord) {
        return res.status(401).json({ 
          error: "Invalid API key",
          message: "The provided API key is invalid or has been revoked" 
        });
      }

      // Update usage stats for real keys
      await storage.updateApiKeyUsage(keyRecord.id);

      // Attach user ID to request for downstream use
      (req as any).apiKeyUserId = keyRecord.userId;
      (req as any).authenticatedViaApiKey = true;

      return next();
    } catch (error) {
      console.error("API key authentication error:", error);
      return res.status(500).json({ 
        error: "Authentication failed",
        message: "An error occurred during authentication" 
      });
    }
  }

  // No API key provided - allow anonymous access
  // Session auth is also fine if present, but not required
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // ============ CSRF TOKEN ============
  
  // GET /api/csrf-token - Get CSRF token for frontend
  // This endpoint is public but harmless - tokens are useless without session
  app.get("/api/csrf-token", (req, res) => {
    const token = generateCsrfToken(req, res);
    res.json({ csrfToken: token });
  });

  // ============ AUTH ROUTES ============

  // GET /api/auth/user - Get current authenticated user
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ============ API KEY MANAGEMENT ROUTES ============

  // SECURITY: Mutex to prevent race conditions in API key creation
  const apiKeyCreationLocks = new Map<string, Promise<any>>();

  // POST /api/keys - Generate new API key (requires authentication)
  app.post('/api/keys', csrfProtection, isAuthenticated, async (req: any, res) => {
    const userId = req.user.claims.sub;
    const userEmail = req.user.claims.email;
    
    // SECURITY: Wait for any ongoing key creation for this user to complete
    // This prevents race conditions where concurrent requests could both pass the limit check
    while (apiKeyCreationLocks.has(userId)) {
      await apiKeyCreationLocks.get(userId);
    }
    
    // Create a promise that represents this user's key creation operation
    let resolveLock: () => void;
    const lockPromise = new Promise<void>((resolve) => { resolveLock = resolve; });
    apiKeyCreationLocks.set(userId, lockPromise);
    
    try {
      const validation = createApiKeySchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request",
          message: validation.error.errors[0].message,
        });
      }

      // SECURITY: Get user's subscription tier and check key limits
      const tier = await getUserTier(userId);
      const tierLimits = getTierLimits(tier);
      
      // SECURITY: Count existing active API keys (atomic with lock)
      const existingKeys = await storage.getApiKeysByUserId(userId);
      
      // SECURITY: Enforce tier-based key limits (Free: 1, Developer: 1, Business: 3)
      if (existingKeys.length >= tierLimits.maxApiKeys) {
        // SECURITY: Log abuse attempt for monitoring
        console.warn('[ABUSE_DETECTION] API key limit reached', {
          userId,
          email: userEmail,
          tier,
          limit: tierLimits.maxApiKeys,
          existing: existingKeys.length,
          timestamp: new Date().toISOString(),
        });
        
        // SECURITY: Generic error message (don't reveal tier limits)
        return res.status(403).json({
          error: "Limit reached",
          message: tier === 'business' 
            ? "Contact us for custom API key limits" 
            : "Upgrade your plan for additional API keys at samlcheck.com/pricing",
        });
      }

      // Generate new API key
      const plainKey = generateApiKey();
      const hashedKey = hashApiKey(plainKey);

      // Store hashed key in database
      const apiKey = await storage.createApiKey({
        key: hashedKey,
        userId,
        name: validation.data.name,
      });

      // SECURITY: Log API key creation for monitoring
      console.log('[API_KEY_CREATED]', {
        userId,
        email: userEmail,
        keyId: apiKey.id,
        keyName: apiKey.name,
        tier,
        totalKeys: existingKeys.length + 1,
        timestamp: new Date().toISOString(),
      });

      // Return the plain key (only time user will see it)
      res.json({
        id: apiKey.id,
        key: plainKey, // Show this only once!
        name: apiKey.name,
        createdAt: apiKey.createdAt,
        message: "Save this API key now - you won't be able to see it again!",
      });
    } catch (error) {
      console.error("Error creating API key:", error);
      res.status(500).json({ message: "Failed to create API key" });
    } finally {
      // SECURITY: Always release the lock when done
      apiKeyCreationLocks.delete(userId);
      resolveLock!();
    }
  });

  // GET /api/keys - List user's API keys (requires authentication)
  app.get('/api/keys', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const keys = await storage.getApiKeysByUserId(userId);
      const yearMonth = getCurrentYearMonth();

      // Get user's subscription to determine tier (only active subscriptions count)
      const tier = await getUserTier(userId);
      const tierLimits = getTierLimits(tier);

      // Include usage stats for each key
      const keysWithUsage = await Promise.all(keys.map(async (k) => {
        // Get monthly usage for this key (using hashed key)
        const usedThisMonth = await storage.getMonthlyUsageByHash(k.key, yearMonth);
        
        return {
          id: k.id,
          name: k.name,
          createdAt: k.createdAt,
          lastUsedAt: k.lastUsedAt,
          requestCount: k.requestCount,
          keyPreview: "sk_live_••••••••", // Masked
          tier,
          usage: {
            used: usedThisMonth,
            limit: tierLimits.monthlyQuota,
            remaining: tierLimits.monthlyQuota - usedThisMonth,
          },
          rateLimit: tierLimits.requestsPerMinute,
        };
      }));

      // Include subscription info in response for dashboard display
      const subscription = await storage.getSubscriptionByUserId(userId);
      
      res.json({
        keys: keysWithUsage,
        subscription: {
          tier,
          status: subscription?.status || 'none',
          currentPeriodEnd: subscription?.currentPeriodEnd || null,
        },
        keyLimits: {
          current: keys.length,
          max: tierLimits.maxApiKeys,
        },
      });
    } catch (error) {
      console.error("Error fetching API keys:", error);
      res.status(500).json({ message: "Failed to fetch API keys" });
    }
  });

  // DELETE /api/keys/:id - Revoke an API key (requires authentication)
  app.delete('/api/keys/:id', csrfProtection, isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const keyId = req.params.id;

      const success = await storage.deleteApiKey(keyId, userId);
      
      if (!success) {
        return res.status(404).json({ message: "API key not found" });
      }

      res.json({ message: "API key revoked successfully" });
    } catch (error) {
      console.error("Error revoking API key:", error);
      res.status(500).json({ message: "Failed to revoke API key" });
    }
  });

  // ============ VALIDATION ROUTES ============

  // POST /api/validate - Validate SAML metadata (web form and API)
  // SECURITY: Processes XML in memory only, never logs or stores raw XML
  // ANONYMOUS: Allows anonymous validation (rate-limited 10/hour per IP)
  // API ACCESS: If X-API-Key header provided, key must be valid with tier-based limits
  app.post("/api/validate", csrfProtection, anonymousValidateLimiter, tierBasedRateLimiter, optionalAuth, upload.single("file"), async (req, res) => {
    try {
      // Check monthly quota for API key users
      const apiKey = extractApiKey(req);
      let tier: ApiTier | null = null;
      let usageData: { used: number; limit: number; remaining: number } | undefined;

      if (apiKey) {
        // Get tier for this API key (demo keys) or use default tier (free) for real keys
        tier = getApiKeyTier(apiKey) || 'free';
        
        const yearMonth = getCurrentYearMonth();
        const tierLimits = getTierLimits(tier);
        const currentUsage = await storage.getMonthlyUsage(apiKey, yearMonth);

        // Check if quota exceeded
        if (currentUsage >= tierLimits.monthlyQuota) {
          // SECURITY: Log quota exceeded for monitoring
          console.warn('[ABUSE_DETECTION] Monthly quota exceeded', {
            apiKeyHash: hashApiKey(apiKey).substring(0, 16),
            tier,
            used: currentUsage,
            limit: tierLimits.monthlyQuota,
            timestamp: new Date().toISOString(),
          });
          
          // SECURITY: Generic error message (don't reveal quota details)
          return res.status(429).json({
            error: "quota_exceeded",
            message: "Monthly quota exceeded. Upgrade at samlcheck.com/pricing",
          });
        }

        // Track usage internally (not exposed in API response)
        usageData = {
          used: currentUsage,
          limit: tierLimits.monthlyQuota,
          remaining: tierLimits.monthlyQuota - currentUsage,
        };
      }

      let xmlContent: string;

      // Get XML from either file upload or text input
      if (req.file) {
        // SECURITY: Read file from memory buffer, never touches disk
        xmlContent = req.file.buffer.toString("utf-8");
      } else if (req.body.xmlText) {
        xmlContent = req.body.xmlText;
      } else if (req.body.xml) {
        // API endpoint support - JSON with xml property
        const validation = validateRequestSchema.safeParse(req.body);
        if (!validation.success) {
          return res.status(400).json({
            error: "Invalid request",
            message: "Please provide XML content",
          });
        }
        xmlContent = validation.data.xml;
      } else {
        return res.status(400).json({
          error: "No XML provided",
          message: "Please upload a file or paste XML content",
        });
      }

      // SECURITY: Analyze metadata (XML is parsed safely, no external entities)
      const result = analyzeMetadata(xmlContent);

      // SECURITY: Clear XML from memory immediately after processing
      xmlContent = "";

      // Increment usage counter for API key users after successful validation
      if (apiKey) {
        // Use same tier logic as above
        const usageTier = getApiKeyTier(apiKey) || 'free';
        const yearMonth = getCurrentYearMonth();
        await storage.incrementMonthlyUsage(apiKey, yearMonth);
      }

      // SECURITY: Return validation result without quota details (never includes raw XML)
      return res.json(result);
      
    } catch (error) {
      console.error("Validation error:", error instanceof Error ? error.message : "Unknown error");
      // SECURITY: Don't leak internal error details
      return res.status(500).json({
        error: "Validation failed",
        message: "An error occurred while processing your request",
      });
    }
  });

  // POST /api/generate-metadata - Generate SAML metadata XML (API only)
  // SECURITY: No file storage, generates XML in-memory and returns immediately
  // API ACCESS: Requires valid API key with tier-based rate limits
  // BILLING: Shares same quota as /api/validate
  app.post("/api/generate-metadata", csrfProtection, tierBasedRateLimiter, optionalAuth, async (req, res) => {
    try {
      // Validate request body
      const validation = generateMetadataRequestSchema.safeParse(req.body);
      if (!validation.success) {
        return res.status(400).json({
          error: "invalid_request",
          message: "Invalid request parameters",
          details: validation.error.errors,
        });
      }

      const { entityId, acsUrl, certificate, nameIdFormat, binding, contactEmail } = validation.data;

      // Check monthly quota for API key users (required for this endpoint)
      const apiKey = extractApiKey(req);
      
      if (!apiKey) {
        return res.status(401).json({
          error: "api_key_required",
          message: "This endpoint requires an API key. Get one at https://samlcheck.com/dashboard",
        });
      }

      // Get tier for this API key
      let tier = getApiKeyTier(apiKey) || 'free';
      
      // For non-demo keys, check database for user's subscription tier
      if (!getApiKeyTier(apiKey)) {
        try {
          const hashedKey = hashApiKey(apiKey);
          const keyRecord = await storage.getApiKeyByKey(hashedKey);
          
          if (keyRecord) {
            tier = await getUserTier(keyRecord.userId);
          }
        } catch (error) {
          console.error('Error fetching tier:', error);
        }
      }

      const yearMonth = getCurrentYearMonth();
      const tierLimits = getTierLimits(tier);
      const currentUsage = await storage.getMonthlyUsage(apiKey, yearMonth);

      // Check if quota exceeded
      if (currentUsage >= tierLimits.monthlyQuota) {
        // SECURITY: Log quota exceeded for monitoring
        console.warn('[ABUSE_DETECTION] Monthly quota exceeded (generate-metadata)', {
          apiKeyHash: hashApiKey(apiKey).substring(0, 16),
          tier,
          used: currentUsage,
          limit: tierLimits.monthlyQuota,
          timestamp: new Date().toISOString(),
        });
        
        // SECURITY: Generic error message (don't reveal quota details)
        return res.status(429).json({
          error: "quota_exceeded",
          message: "Monthly quota exceeded. Upgrade at samlcheck.com/pricing",
        });
      }

      // Generate SAML metadata XML
      // SECURITY: Escape all user inputs to prevent XML injection
      const certContent = certificate
        .replace(/-----BEGIN CERTIFICATE-----/g, '')
        .replace(/-----END CERTIFICATE-----/g, '')
        .replace(/\s+/g, '');

      const contactPerson = contactEmail?.trim()
        ? `
    <ContactPerson contactType="technical">
      <EmailAddress>${escapeXml(contactEmail)}</EmailAddress>
    </ContactPerson>`
        : '';

      // nosemgrep: javascript.express.security.injection.raw-html-format.raw-html-format
      // SECURITY: All user inputs are sanitized via escapeXml() which converts <>&"' to XML entities
      const generatedXml = `<?xml version="1.0" encoding="UTF-8"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${escapeXml(entityId)}">
  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol" AuthnRequestsSigned="false" WantAssertionsSigned="true">
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>${certContent}</X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>
    <NameIDFormat>${escapeXml(nameIdFormat)}</NameIDFormat>
    <AssertionConsumerService Binding="${escapeXml(binding)}" Location="${escapeXml(acsUrl)}" index="1" isDefault="true"/>
  </SPSSODescriptor>${contactPerson}
</EntityDescriptor>`;

      // Increment usage counter after successful generation
      await storage.incrementMonthlyUsage(apiKey, yearMonth);
      
      // SECURITY: Return generated XML without quota details
      return res.json({
        status: "success",
        generated_xml: generatedXml,
      });

    } catch (error) {
      console.error("Metadata generation error:", error instanceof Error ? error.message : "Unknown error");
      return res.status(500).json({
        error: "generation_failed",
        message: "An error occurred while generating metadata",
      });
    }
  });

  // POST /api/download-report - Generate and download PDF audit report
  // SECURITY: PDF generated in-memory from stored validation result
  // PAYMENT: Requires valid Stripe payment session ID
  app.post("/api/download-report", csrfProtection, async (req, res) => {
    try {
      const stripe = requireStripe(res);
      if (!stripe) return;

      const { validationResult, sessionId } = req.body;

      if (!validationResult || !validationResult.verdict) {
        return res.status(400).json({
          error: "No validation result",
          message: "Please run a validation first",
        });
      }

      // PAYMENT: Verify Stripe payment before generating PDF
      if (!sessionId) {
        return res.status(402).json({
          error: "Payment required",
          message: "Please complete payment to download your report",
        });
      }

      try {
        // SECURITY: Use expand to get payment_intent in single API call
        const session = await stripe.checkout.sessions.retrieve(sessionId, {
          expand: ['payment_intent'],
        });
        
        if (session.payment_status !== 'paid') {
          return res.status(402).json({
            error: "Payment not completed",
            message: "Please complete payment to download your report",
          });
        }

        // SECURITY: Prevent session ID reuse - each payment is for ONE report download
        if (session.metadata?.used === 'true') {
          return res.status(402).json({
            error: "Payment already used",
            message: "This payment has already been used. Please purchase a new report.",
          });
        }

        // SECURITY: Validate that this payment is for THIS specific validation
        // Prevents using a paid session ID from one validation on a different validation
        const currentValidationHash = Buffer.from(
          JSON.stringify({
            entityId: validationResult.entityId,
            verdict: validationResult.verdict,
          })
        ).toString('base64');

        // Allow some timestamp drift, but verify core validation data matches
        const storedHash = session.metadata?.validationHash || '';
        const storedData = JSON.parse(Buffer.from(storedHash, 'base64').toString());
        
        if (storedData.entityId !== validationResult.entityId || 
            storedData.verdict !== validationResult.verdict) {
          return res.status(402).json({
            error: "Payment mismatch",
            message: "This payment is for a different validation report.",
          });
        }

        // SECURITY: Mark session as used BEFORE generating PDF to prevent race conditions
        // Use idempotency to make the update safer against concurrent requests
        const idempotencyKey = `download-${sessionId}`;
        
        try {
          await stripe.checkout.sessions.update(sessionId, {
            metadata: {
              ...session.metadata,
              used: 'true',
              usedAt: new Date().toISOString(),
            },
          }, {
            idempotencyKey: idempotencyKey,
          });

          // SECURITY: Defense-in-depth - verify session is now marked as used
          // This catches race conditions where two requests both thought used=false
          const verifySession = await stripe.checkout.sessions.retrieve(sessionId);
          if (verifySession.metadata?.used !== 'true') {
            throw new Error('Session verification failed after update');
          }
        } catch (updateError) {
          console.error("Session update or verification failed:", updateError);
          throw new Error('Failed to secure payment session');
        }
      } catch (stripeError) {
        console.error("Payment verification error:", stripeError);
        return res.status(402).json({
          error: "Payment verification failed",
          message: "Could not verify payment. Please try again.",
        });
      }

      // Generate PDF in memory
      const pdfBuffer = await generateValidationReportPDF(validationResult);

      // Set headers for file download
      const today = new Date().toISOString().split('T')[0];
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename="samlcheck-report-${today}.pdf"`);
      res.setHeader('Content-Length', pdfBuffer.length);

      // Send PDF
      return res.send(pdfBuffer);
      
    } catch (error) {
      console.error("PDF generation error:", error);
      return res.status(500).json({
        error: "PDF generation failed",
        message: "An error occurred while generating your report",
      });
    }
  });

  // POST /api/create-checkout-session - Create Stripe Checkout session for PDF report payment
  // SECURITY: Validation result is passed in request, never stored on server
  app.post("/api/create-checkout-session", csrfProtection, async (req, res) => {
    try {
      const stripe = requireStripe(res);
      if (!stripe) return;

      const validation = createCheckoutSessionSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request",
          message: "Please provide validation result",
        });
      }

      const { validationResult } = validation.data;

      // SECURITY: Use trusted base URL for redirect to prevent open redirect attacks
      const baseUrl = process.env.NODE_ENV === 'production' 
        ? 'https://samlcheck.com' 
        : 'http://localhost:5000';

      // SECURITY: Create unique identifier for this specific validation + payment
      // This prevents session ID reuse across different validation reports
      const validationHash = Buffer.from(
        JSON.stringify({
          entityId: validationResult.entityId,
          verdict: validationResult.verdict,
          timestamp: Date.now(),
        })
      ).toString('base64');

      // Create Stripe Checkout session for one-time payment
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: 'SAML Metadata Audit Report',
                description: 'Professional PDF audit report for your SAML metadata validation',
              },
              unit_amount: 299, // $2.99 in cents
            },
            quantity: 1,
          },
        ],
        mode: 'payment',
        success_url: `${baseUrl}/results?session_id={CHECKOUT_SESSION_ID}`,
        cancel_url: `${baseUrl}/results`,
        metadata: {
          entityId: validationResult.entityId || 'unknown',
          verdict: validationResult.verdict,
          validationHash: validationHash,
          used: 'false', // Track if this session has been used for download
        },
      });

      return res.json({
        sessionId: session.id,
        url: session.url,
      });
      
    } catch (error) {
      console.error("Stripe checkout error:", error);
      return res.status(500).json({
        error: "Payment session failed",
        message: "An error occurred while creating payment session",
      });
    }
  });

  // GET /api/verify-payment/:sessionId - Verify payment was successful
  // SECURITY: Only confirms payment status, doesn't store any data
  app.get("/api/verify-payment/:sessionId", async (req, res) => {
    try {
      const stripe = requireStripe(res);
      if (!stripe) return;

      const { sessionId } = req.params;

      if (!sessionId) {
        return res.status(400).json({
          error: "Invalid request",
          message: "Session ID is required",
        });
      }

      // Retrieve session from Stripe
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      if (session.payment_status === 'paid') {
        return res.json({
          paid: true,
          metadata: session.metadata,
        });
      } else {
        return res.json({
          paid: false,
        });
      }
      
    } catch (error) {
      console.error("Payment verification error:", error);
      return res.status(500).json({
        error: "Verification failed",
        message: "An error occurred while verifying payment",
      });
    }
  });

  // POST /api/early-access - Collect email for early access to Pro features
  // SECURITY: Rate limited, email validated, no permanent storage
  app.post("/api/early-access", csrfProtection, earlyAccessLimiter, async (req, res) => {
    try {
      const validation = emailSubmissionSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid email",
          message: validation.error.errors[0]?.message || "Please provide a valid email address",
        });
      }

      let { email } = validation.data;

      // SECURITY: Sanitize and normalize email
      email = email.trim().toLowerCase();

      // SECURITY: Additional RFC 5322 validation
      if (!validator.isEmail(email)) {
        return res.status(400).json({
          error: "Invalid email",
          message: "Please provide a valid email address",
        });
      }

      // SECURITY: Log only action, not the email itself
      console.log(`📧 Early access request received`);
      
      // Send confirmation email via Resend
      try {
        await sendEarlyAccessConfirmation(email);
      } catch (emailError) {
        // Log error but don't fail the request - user still gets added to waitlist
        console.error('Failed to send confirmation email:', emailError);
      }

      // SECURITY: Email is discarded after sending - no permanent storage
      return res.json({
        success: true,
        message: "Thank you! Check your email for confirmation.",
      });
      
    } catch (error) {
      console.error("Early access error:", error);
      return res.status(500).json({
        error: "Submission failed",
        message: "An error occurred while processing your request",
      });
    }
  });

  // POST /api/create-subscription-checkout - Create Stripe Checkout session for subscription
  app.post("/api/create-subscription-checkout", isAuthenticated, csrfProtection, async (req: Request, res: Response) => {
    try {
      const stripe = requireStripe(res);
      if (!stripe) return;

      if (!req.user) {
        return res.status(401).json({ error: "Unauthorized" });
      }

      const validation = createSubscriptionCheckoutSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({
          error: "Invalid request",
          message: "Please provide a valid tier (developer or business)",
        });
      }

      const { tier } = validation.data;

      // SECURITY: Use trusted base URL for redirect to prevent open redirect attacks
      const baseUrl = process.env.NODE_ENV === 'production' 
        ? 'https://samlcheck.com' 
        : 'http://localhost:5000';

      // Determine price amount based on tier
      const priceAmount = tier === 'developer' ? 500 : 1500; // $5 or $15 in cents
      const tierName = tier === 'developer' ? 'Developer' : 'Business';

      // Create Stripe Checkout session for subscription
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ['card'],
        line_items: [
          {
            price_data: {
              currency: 'usd',
              product_data: {
                name: `SAMLCheck ${tierName}`,
                description: `${tierName} tier API access with enhanced quotas and rate limits`,
              },
              unit_amount: priceAmount,
              recurring: {
                interval: 'month',
              },
            },
            quantity: 1,
          },
        ],
        mode: 'subscription',
        success_url: `${baseUrl}/dashboard?subscription=success`,
        cancel_url: `${baseUrl}/pricing?subscription=canceled`,
        customer_email: (req.user as any).email || undefined,
        metadata: {
          userId: (req.user as any).id,
          tier: tier,
        },
      });

      return res.json({
        url: session.url,
      });
      
    } catch (error) {
      console.error("Subscription checkout error:", error);
      return res.status(500).json({
        error: "Checkout failed",
        message: "An error occurred while creating checkout session",
      });
    }
  });

  // POST /api/stripe-webhook - Handle Stripe subscription webhooks
  // SECURITY: Webhook signature verification via Stripe
  app.post("/api/stripe-webhook", async (req: Request, res: Response) => {
    const stripe = requireStripe(res);
    if (!stripe) return;

    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    if (!webhookSecret) {
      console.error('Missing STRIPE_WEBHOOK_SECRET');
      return res.status(500).json({ error: 'Webhook secret not configured' });
    }

    try {
      if (!sig) {
        return res.status(400).json({ error: 'Missing stripe-signature header' });
      }

      const event = stripe.webhooks.constructEvent(
        req.body,
        sig,
        webhookSecret
      );

      console.log(`[Webhook] Received event: ${event.type}`);

      switch (event.type) {
        case 'checkout.session.completed': {
          const session = event.data.object as Stripe.Checkout.Session;
          
          if (session.mode === 'subscription' && session.metadata?.userId && session.metadata?.tier) {
            const userId = session.metadata.userId;
            const tier = session.metadata.tier;
            
            console.log(`[Webhook] Subscription created for user ${userId}, tier: ${tier}`);
            
            await storage.upsertSubscription({
              userId,
              tier,
              stripeCustomerId: session.customer as string,
              stripeSubscriptionId: session.subscription as string,
              status: 'active',
              currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
            });
          }
          break;
        }

        case 'customer.subscription.updated': {
          const stripeSubscription = event.data.object as Stripe.Subscription;
          
          console.log(`[Webhook] Subscription updated: ${stripeSubscription.id}, status: ${stripeSubscription.status}`);
          
          // Implementation will query by stripeSubscriptionId to find user
          // For now, log the event - full implementation requires database query
          break;
        }

        case 'customer.subscription.deleted': {
          const stripeSubscription = event.data.object as Stripe.Subscription;
          
          console.log(`[Webhook] Subscription canceled: ${stripeSubscription.id}`);
          
          // Implementation will query by stripeSubscriptionId to find user and downgrade
          // For now, log the event - full implementation requires database query
          break;
        }

        default:
          console.log(`[Webhook] Unhandled event type: ${event.type}`);
      }

      return res.json({ received: true });
      
    } catch (error) {
      console.error('Webhook error:', error);
      return res.status(400).json({ error: 'Webhook processing failed' });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}

/* 
 * FUTURE ENHANCEMENTS - Commented placeholders for next version
 * 
 * 1. PDF Report Generation:
 *    - Install: npm install pdfkit or weasyprint
 *    - Create POST /api/generate-pdf endpoint
 *    - Use validation result to generate formatted PDF
 *    - Return PDF as downloadable file
 * 
 * 2. Stripe Integration:
 *    - Install: npm install stripe
 *    - Create POST /api/create-checkout endpoint
 *    - Integrate Stripe Checkout for paid PDF reports
 *    - Webhook handler for payment confirmation
 * 
 * 3. API Key Authentication:
 *    - Add middleware to verify API keys
 *    - Store API keys in database with user/plan association
 *    - Rate limiting per API key
 *    - Usage tracking and billing
 * 
 * 4. Team Dashboards:
 *    - User authentication system
 *    - Team/organization management
 *    - Validation history (metadata-free audit logs)
 *    - Usage analytics and reporting
 * 
 * 5. Database Schema for Production:
 *    - users table (id, email, api_key, plan)
 *    - validation_history (id, user_id, timestamp, verdict, entity_id_hash)
 *      NOTE: Never store raw XML or full entity IDs for security
 *    - early_access_emails (id, email, created_at, notified)
 */
