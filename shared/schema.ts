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
export type ValidationResult = z.infer<typeof validationResultSchema>;
export type ValidateRequest = z.infer<typeof validateRequestSchema>;
export type EmailSubmission = z.infer<typeof emailSubmissionSchema>;
export type CreateCheckoutSession = z.infer<typeof createCheckoutSessionSchema>;
export type VerifyPayment = z.infer<typeof verifyPaymentSchema>;
