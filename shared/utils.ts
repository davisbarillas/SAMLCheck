import * as crypto from 'crypto';
import * as forge from 'node-forge';

/**
 * Generate a UUID v4
 */
export function generateUuidV4(): string {
  return crypto.randomUUID();
}

/**
 * Generate SHA-256 hash of a string
 */
export function sha256Hash(data: string): string {
  return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
}

/**
 * Generate SHA-256 fingerprint of a certificate (PEM format)
 */
export function certFingerprintSha256(certPem: string): string | null {
  try {
    // Clean certificate: strip existing headers/footers and all whitespace
    let cleanCert = certPem
      .replace(/-----BEGIN CERTIFICATE-----/g, "")
      .replace(/-----END CERTIFICATE-----/g, "")
      .replace(/\s/g, "");
    
    // Re-wrap with proper PEM headers
    cleanCert = `-----BEGIN CERTIFICATE-----\n${cleanCert}\n-----END CERTIFICATE-----`;

    const cert = forge.pki.certificateFromPem(cleanCert);
    const derBytes = forge.asn1.toDer(forge.pki.certificateToAsn1(cert)).getBytes();
    const hash = forge.md.sha256.create();
    hash.update(derBytes);
    return hash.digest().toHex().toUpperCase();
  } catch (error) {
    return null;
  }
}

/**
 * Parse certificate dates from PEM format
 */
export function parseCertDates(certPem: string): { notBefore: string | null; notAfter: string | null } {
  try {
    // Clean certificate: strip existing headers/footers and all whitespace
    let cleanCert = certPem
      .replace(/-----BEGIN CERTIFICATE-----/g, "")
      .replace(/-----END CERTIFICATE-----/g, "")
      .replace(/\s/g, "");
    
    // Re-wrap with proper PEM headers
    cleanCert = `-----BEGIN CERTIFICATE-----\n${cleanCert}\n-----END CERTIFICATE-----`;

    const cert = forge.pki.certificateFromPem(cleanCert);
    
    return {
      notBefore: cert.validity.notBefore.toISOString().split("T")[0],
      notAfter: cert.validity.notAfter.toISOString().split("T")[0],
    };
  } catch (error) {
    return {
      notBefore: null,
      notAfter: null,
    };
  }
}

/**
 * Get certificate subject details
 */
export function getCertSubject(certPem: string): string | null {
  try {
    // Clean certificate: strip existing headers/footers and all whitespace
    let cleanCert = certPem
      .replace(/-----BEGIN CERTIFICATE-----/g, "")
      .replace(/-----END CERTIFICATE-----/g, "")
      .replace(/\s/g, "");
    
    // Re-wrap with proper PEM headers
    cleanCert = `-----BEGIN CERTIFICATE-----\n${cleanCert}\n-----END CERTIFICATE-----`;

    const cert = forge.pki.certificateFromPem(cleanCert);
    const subject = cert.subject.attributes
      .map((attr: any) => `${attr.shortName}=${attr.value}`)
      .join(', ');
    
    return subject;
  } catch (error) {
    return null;
  }
}
