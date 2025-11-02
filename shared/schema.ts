import { z } from "zod";
import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  integer,
  unique,
} from "drizzle-orm/pg-core";

// SAML Metadata Validation Schemas

export const acsEndpointSchema = z.object({
  location: z.string(),
  binding: z.string(),
  index: z.number().optional(),
  isDefault: z.boolean().optional(),
});

export const certificateInfoSchema = z.object({
  present: z.boolean(),
  notBefore: z.string().optional(),
  notAfter: z.string().optional(),
  expirationStatus: z.enum(['valid', 'expired', 'expiring-soon', 'unknown']).optional(),
});

export const certificateDetailSchema = z.object({
  notBefore: z.string(),
  notAfter: z.string(),
  expirationStatus: z.enum(['valid', 'expired', 'expiring-soon', 'unknown']),
  use: z.string().optional(),
});

export const findingSchema = z.object({
  type: z.enum(['error', 'warning', 'info']),
  message: z.string(),
});

// Enhanced Finding with Impact and Recommendation (for Pro PDF)
export const enhancedFindingSchema = z.object({
  title: z.string(),
  impact: z.string(),
  recommendation: z.string(),
  details: z.array(z.string()),
  type: z.enum(['error', 'warning', 'info']),
});

// Certificate Summary for Pro PDF
export const certSummarySchema = z.object({
  found: z.boolean(),
  fingerprintSha256: z.string().nullable(),
  subject: z.string().nullable(),
  notBefore: z.string().nullable(),
  notAfter: z.string().nullable(),
  notes: z.string(),
});

// Metadata Summary for Pro PDF
export const metadataSummarySchema = z.object({
  entityId: z.string(),
  acsEndpoints: z.array(z.object({
    index: z.number(),
    isDefault: z.boolean(),
    binding: z.string(),
    url: z.string(),
  })),
  cert: certSummarySchema,
});

// Report Payload for Pro PDF
export const reportPayloadSchema = z.object({
  status: z.enum(['PASS', 'WARN', 'FAIL']),
  timestampUtc: z.string(),
  reportId: z.string(),
  validationHash: z.string(),
  summary: z.object({
    warningCount: z.number(),
    errorCount: z.number(),
    infoCount: z.number(),
  }),
  metadataSummary: metadataSummarySchema,
  findings: z.array(enhancedFindingSchema),
});

export const validationResultSchema = z.object({
  verdict: z.enum(['PASS', 'WARN', 'FAIL']),
  entityId: z.string().optional(),
  acsEndpoints: z.array(acsEndpointSchema),
  logoutEndpoints: z.array(z.object({
    location: z.string(),
    binding: z.string(),
  })).optional(),
  certificate: certificateInfoSchema,
  certificates: z.array(certificateDetailSchema).optional(),
  findings: z.array(findingSchema),
  rawXmlReceived: z.boolean().default(false), // Never include raw XML
  reportPayload: reportPayloadSchema.optional(), // Enhanced report data for Pro PDF
});

export const validateRequestSchema = z.object({
  xml: z.string().min(1, "XML content is required"),
});

export const generateMetadataRequestSchema = z.object({
  entityId: z.string().min(1, "EntityID is required"),
  acsUrl: z.string().min(1, "ACS URL is required"),
  certificate: z.string().min(1, "X.509 Certificate is required"),
  nameIdFormat: z.string().min(1, "NameID Format is required"),
  binding: z.string().min(1, "Binding is required"),
  contactEmail: z.string().optional(),
});

export const emailSubmissionSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

// Payment Schemas
export const createCheckoutSessionSchema = z.object({
  validationResult: validationResultSchema,
});

export const verifyPaymentSchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
});

// Types
export type ACSEndpoint = z.infer<typeof acsEndpointSchema>;
export type CertificateInfo = z.infer<typeof certificateInfoSchema>;
export type CertificateDetail = z.infer<typeof certificateDetailSchema>;
export type Finding = z.infer<typeof findingSchema>;
export type EnhancedFinding = z.infer<typeof enhancedFindingSchema>;
export type CertSummary = z.infer<typeof certSummarySchema>;
export type MetadataSummary = z.infer<typeof metadataSummarySchema>;
export type ReportPayload = z.infer<typeof reportPayloadSchema>;
export type ValidationResult = z.infer<typeof validationResultSchema>;
export type ValidateRequest = z.infer<typeof validateRequestSchema>;
export type GenerateMetadataRequest = z.infer<typeof generateMetadataRequestSchema>;
export type EmailSubmission = z.infer<typeof emailSubmissionSchema>;
export type CreateCheckoutSession = z.infer<typeof createCheckoutSessionSchema>;
export type VerifyPayment = z.infer<typeof verifyPaymentSchema>;

// ============ DATABASE TABLES ============

// Session storage table (mandatory for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// User storage table (mandatory for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;

// API Keys table for API access
export const apiKeys = pgTable("api_keys", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  key: varchar("key").notNull().unique(), // The actual API key (hashed)
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }),
  name: varchar("name").notNull(), // User-friendly name for the key
  createdAt: timestamp("created_at").defaultNow(),
  lastUsedAt: timestamp("last_used_at"),
  requestCount: integer("request_count").default(0),
  revokedAt: timestamp("revoked_at"), // null = active, date = revoked
});

export type ApiKey = typeof apiKeys.$inferSelect;
export type InsertApiKey = typeof apiKeys.$inferInsert;

// API Key Usage table for monthly quota tracking
export const apiKeyUsage = pgTable("api_key_usage", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  apiKeyHash: varchar("api_key_hash").notNull(), // SHA-256 hash of the API key (never plaintext)
  yearMonth: varchar("year_month").notNull(), // Format: "YYYY-MM" (e.g., "2025-10")
  usageCount: integer("usage_count").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
}, (table) => [
  index("idx_api_key_usage_lookup").on(table.apiKeyHash, table.yearMonth),
  unique("unique_api_key_month").on(table.apiKeyHash, table.yearMonth),
]);

export type ApiKeyUsage = typeof apiKeyUsage.$inferSelect;
export type InsertApiKeyUsage = typeof apiKeyUsage.$inferInsert;

// API Key schemas
export const createApiKeySchema = z.object({
  name: z.string().min(1, "Name is required").max(100, "Name too long"),
});

export type CreateApiKey = z.infer<typeof createApiKeySchema>;

// Subscriptions table for tier management
export const subscriptions = pgTable("subscriptions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: 'cascade' }).unique(),
  tier: varchar("tier").notNull().default('free'), // 'free' | 'developer' | 'business'
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  status: varchar("status").notNull().default('active'), // 'active' | 'canceled' | 'past_due'
  currentPeriodEnd: timestamp("current_period_end"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export type Subscription = typeof subscriptions.$inferSelect;
export type InsertSubscription = typeof subscriptions.$inferInsert;

// Subscription schemas
export const createSubscriptionCheckoutSchema = z.object({
  tier: z.enum(['developer', 'business']),
});

export type CreateSubscriptionCheckout = z.infer<typeof createSubscriptionCheckoutSchema>;
