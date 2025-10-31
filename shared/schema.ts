import { z } from "zod";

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
export type EmailSubmission = z.infer<typeof emailSubmissionSchema>;
export type CreateCheckoutSession = z.infer<typeof createCheckoutSessionSchema>;
export type VerifyPayment = z.infer<typeof verifyPaymentSchema>;
