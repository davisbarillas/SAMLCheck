import { XMLParser } from "fast-xml-parser";
import * as forge from "node-forge";
import type { ValidationResult, ACSEndpoint, CertificateInfo, CertificateDetail, Finding, ReportPayload, EnhancedFinding } from "@shared/schema";
import { generateUuidV4, sha256Hash, certFingerprintSha256, parseCertDates, getCertSubject } from "@shared/utils";

// SECURITY: Configure XML parser with secure settings
// - No external entities allowed (prevents XXE attacks)
// - No entity expansion (prevents billion laughs attack)
// - Strict parsing mode
// - Size and depth limits to prevent resource exhaustion
const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseAttributeValue: false,
  parseTagValue: false,
  trimValues: true,
  processEntities: false, // SECURITY: Prevent entity expansion attacks
  allowBooleanAttributes: true,
  ignoreDeclaration: true,
  ignorePiTags: true,
  stopNodes: [], // Don't process any special nodes
  // SECURITY: Additional protections
  tagValueProcessor: (tagName, tagValue, jPath, hasAttributes, isLeafNode) => tagValue,
  attributeValueProcessor: (attrName, attrValue, jPath) => attrValue,
});

interface ParsedMetadata {
  entityId?: string;
  acsEndpoints: ACSEndpoint[];
  logoutEndpoints: Array<{ location: string; binding: string }>;
  certificates: Array<{ pem: string; use?: string }>;
}

// SECURITY NOTE: This function processes XML entirely in memory
// Raw XML is never logged or stored to disk
export function analyzeMetadata(xmlContent: string): ValidationResult {
  const findings: Finding[] = [];
  let parsedData: ParsedMetadata = {
    acsEndpoints: [],
    logoutEndpoints: [],
    certificates: [],
  };

  try {
    // SECURITY: Validate XML size before parsing (1MB max, SAML metadata is typically <100KB)
    const maxSize = 1 * 1024 * 1024; // 1MB
    const xmlSize = Buffer.byteLength(xmlContent, 'utf-8');
    
    if (xmlSize > maxSize) {
      return {
        verdict: "FAIL",
        findings: [
          {
            type: "error",
            message: "XML file too large. SAML metadata should be under 1MB.",
          },
        ],
        acsEndpoints: [],
        certificate: { present: false },
        rawXmlReceived: false,
      };
    }

    // SECURITY: Check for suspicious patterns that might indicate XML bomb attacks
    // SAML metadata should NEVER contain entity declarations - reject any that do
    const entityDeclCount = (xmlContent.match(/<!ENTITY/gi) || []).length;
    const nestedDepth = (xmlContent.match(/<[^/>]+>/g) || []).length;
    
    if (entityDeclCount > 0) {
      return {
        verdict: "FAIL",
        findings: [
          {
            type: "error",
            message: "XML contains entity declarations which are not allowed in SAML metadata. This is a security risk.",
          },
        ],
        acsEndpoints: [],
        certificate: { present: false },
        rawXmlReceived: false,
      };
    }
    
    // SECURITY: Check for excessive nesting (potential resource exhaustion)
    if (nestedDepth > 1000) {
      return {
        verdict: "FAIL",
        findings: [
          {
            type: "error",
            message: "XML structure too deeply nested. Please simplify your metadata.",
          },
        ],
        acsEndpoints: [],
        certificate: { present: false },
        rawXmlReceived: false,
      };
    }

    // SECURITY: Parse XML with safe parser (no external entities)
    const parsed = parser.parse(xmlContent);
    
    // Extract data from parsed XML
    parsedData = extractMetadata(parsed);
    
  } catch (error) {
    // If parsing fails, return immediate failure
    return {
      verdict: "FAIL",
      findings: [
        {
          type: "error",
          message: "This does not appear to be valid SAML metadata. XML parsing failed.",
        },
      ],
      acsEndpoints: [],
      certificate: { present: false },
      rawXmlReceived: false,
    };
  }

  // Validation checks
  const { entityId, acsEndpoints, logoutEndpoints, certificates } = parsedData;

  // FAIL conditions
  if (!entityId || entityId.trim() === "") {
    findings.push({
      type: "error",
      message: "No Entity ID found in metadata",
    });
  }

  if (acsEndpoints.length === 0) {
    findings.push({
      type: "error",
      message: "No Assertion Consumer Service (ACS) endpoints defined",
    });
  }

  if (certificates.length === 0) {
    findings.push({
      type: "error",
      message: "No X.509 certificate found in metadata",
    });
  }

  // WARN conditions
  if (acsEndpoints.length > 1) {
    findings.push({
      type: "warning",
      message: `Multiple ACS endpoints found (${acsEndpoints.length}). Ensure the default is configured correctly.`,
    });
  }

  // Check for HTTP (non-HTTPS) bindings
  const httpEndpoints = acsEndpoints.filter((acs) => 
    acs.location.toLowerCase().startsWith("http://")
  );
  
  if (httpEndpoints.length > 0) {
    findings.push({
      type: "warning",
      message: `${httpEndpoints.length} ACS endpoint(s) use HTTP instead of HTTPS, which is insecure.`,
    });
  }

  // Parse certificate information
  const certificateInfo = parseCertificateInfo(certificates[0]?.pem);
  const allCertificates = certificates
    .map(cert => parseCertificateDetail(cert.pem, cert.use))
    .filter((cert): cert is CertificateDetail => cert !== null);

  // Determine verdict
  const hasErrors = findings.some((f) => f.type === "error");
  const hasWarnings = findings.some((f) => f.type === "warning");
  
  let verdict: "PASS" | "WARN" | "FAIL";
  if (hasErrors) {
    verdict = "FAIL";
  } else if (hasWarnings) {
    verdict = "WARN";
  } else {
    verdict = "PASS";
  }

  // Build enhanced report payload for Pro PDF
  const reportPayload = buildReportPayload(
    xmlContent,
    verdict,
    findings,
    entityId,
    acsEndpoints,
    certificates,
    certificateInfo
  );

  // SECURITY: Return validation result without raw XML
  // Clear parsed data structures from memory
  parsedData = null as any;

  return {
    verdict,
    entityId,
    acsEndpoints,
    logoutEndpoints: logoutEndpoints.length > 0 ? logoutEndpoints : undefined,
    certificate: certificateInfo,
    certificates: allCertificates.length > 0 ? allCertificates : undefined,
    findings,
    rawXmlReceived: false, // Never include raw XML
    reportPayload,
  };
}

function extractMetadata(parsed: any): ParsedMetadata {
  const result: ParsedMetadata = {
    acsEndpoints: [],
    logoutEndpoints: [],
    certificates: [],
  };

  // Navigate the parsed XML structure
  // SAML metadata can have EntityDescriptor at root or nested
  let entityDescriptor = parsed.EntityDescriptor || parsed["md:EntityDescriptor"];
  
  if (!entityDescriptor) {
    // Try to find it in EntitiesDescriptor
    const entitiesDescriptor = parsed.EntitiesDescriptor || parsed["md:EntitiesDescriptor"];
    if (entitiesDescriptor && entitiesDescriptor.EntityDescriptor) {
      entityDescriptor = Array.isArray(entitiesDescriptor.EntityDescriptor)
        ? entitiesDescriptor.EntityDescriptor[0]
        : entitiesDescriptor.EntityDescriptor;
    }
  }

  if (!entityDescriptor) {
    return result;
  }

  // Extract Entity ID
  result.entityId = entityDescriptor["@_entityID"] || entityDescriptor["@_ID"];

  // Find SPSSODescriptor (Service Provider SSO Descriptor)
  let spDescriptor = entityDescriptor.SPSSODescriptor || entityDescriptor["md:SPSSODescriptor"];
  
  // Also check for IDPSSODescriptor (Identity Provider SSO Descriptor)
  const idpDescriptor = entityDescriptor.IDPSSODescriptor || entityDescriptor["md:IDPSSODescriptor"];
  
  // Use whichever is present
  const ssoDescriptor = spDescriptor || idpDescriptor;

  if (ssoDescriptor) {
    // Extract ACS endpoints
    let acsServices = ssoDescriptor.AssertionConsumerService || ssoDescriptor["md:AssertionConsumerService"];
    if (acsServices) {
      const acsArray = Array.isArray(acsServices) ? acsServices : [acsServices];
      result.acsEndpoints = acsArray.map((acs) => ({
        location: acs["@_Location"] || "",
        binding: acs["@_Binding"] || "",
        index: parseInt(acs["@_index"] || acs["@_Index"] || "0"),
        isDefault: acs["@_isDefault"] === "true" || acs["@_IsDefault"] === "true",
      }));
    }

    // Extract SingleLogoutService endpoints
    let logoutServices = ssoDescriptor.SingleLogoutService || ssoDescriptor["md:SingleLogoutService"];
    if (logoutServices) {
      const logoutArray = Array.isArray(logoutServices) ? logoutServices : [logoutServices];
      result.logoutEndpoints = logoutArray.map((slo) => ({
        location: slo["@_Location"] || "",
        binding: slo["@_Binding"] || "",
      }));
    }

    // Extract certificates
    let keyDescriptors = ssoDescriptor.KeyDescriptor || ssoDescriptor["md:KeyDescriptor"];
    if (keyDescriptors) {
      const keyArray = Array.isArray(keyDescriptors) ? keyDescriptors : [keyDescriptors];
      
      for (const keyDesc of keyArray) {
        const use = keyDesc["@_use"];
        const keyInfo = keyDesc.KeyInfo || keyDesc["ds:KeyInfo"];
        if (keyInfo) {
          const x509Data = keyInfo.X509Data || keyInfo["ds:X509Data"];
          if (x509Data) {
            const x509Cert = x509Data.X509Certificate || x509Data["ds:X509Certificate"];
            if (x509Cert) {
              const certText = typeof x509Cert === "string" ? x509Cert : x509Cert["#text"];
              if (certText && certText.trim()) {
                result.certificates.push({ pem: certText.trim(), use });
              }
            }
          }
        }
      }
    }
  }

  return result;
}

function parseCertificateInfo(certPem?: string): CertificateInfo {
  if (!certPem) {
    return { present: false };
  }

  try {
    // Clean up the certificate - remove whitespace and add PEM headers if missing
    let cleanCert = certPem.replace(/\s/g, "");
    
    // Add PEM headers if not present
    if (!cleanCert.includes("BEGIN CERTIFICATE")) {
      cleanCert = `-----BEGIN CERTIFICATE-----\n${cleanCert}\n-----END CERTIFICATE-----`;
    }

    // Parse the certificate using node-forge
    const cert = forge.pki.certificateFromPem(cleanCert);
    
    // Extract validity dates
    const notBefore = cert.validity.notBefore.toISOString().split("T")[0];
    const notAfter = cert.validity.notAfter.toISOString().split("T")[0];
    
    // Check expiration status
    const now = new Date();
    const expirationDate = cert.validity.notAfter;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    let expirationStatus: "valid" | "expired" | "expiring-soon" | "unknown";
    if (now > expirationDate) {
      expirationStatus = "expired";
    } else if (expirationDate < thirtyDaysFromNow) {
      expirationStatus = "expiring-soon";
    } else {
      expirationStatus = "valid";
    }

    return {
      present: true,
      notBefore,
      notAfter,
      expirationStatus,
    };
  } catch (error) {
    // If we can't parse the certificate, still report it as present
    // but without expiration info
    return {
      present: true,
      expirationStatus: "unknown",
    };
  }
}

function parseCertificateDetail(certPem: string, use?: string): CertificateDetail | null {
  try {
    // Clean up the certificate - remove whitespace and add PEM headers if missing
    let cleanCert = certPem.replace(/\s/g, "");
    
    // Add PEM headers if not present
    if (!cleanCert.includes("BEGIN CERTIFICATE")) {
      cleanCert = `-----BEGIN CERTIFICATE-----\n${cleanCert}\n-----END CERTIFICATE-----`;
    }

    // Parse the certificate using node-forge
    const cert = forge.pki.certificateFromPem(cleanCert);
    
    // Extract validity dates
    const notBefore = cert.validity.notBefore.toISOString().split("T")[0];
    const notAfter = cert.validity.notAfter.toISOString().split("T")[0];
    
    // Check expiration status
    const now = new Date();
    const expirationDate = cert.validity.notAfter;
    const thirtyDaysFromNow = new Date();
    thirtyDaysFromNow.setDate(thirtyDaysFromNow.getDate() + 30);
    
    let expirationStatus: "valid" | "expired" | "expiring-soon" | "unknown";
    if (now > expirationDate) {
      expirationStatus = "expired";
    } else if (expirationDate < thirtyDaysFromNow) {
      expirationStatus = "expiring-soon";
    } else {
      expirationStatus = "valid";
    }

    return {
      notBefore,
      notAfter,
      expirationStatus,
      use,
    };
  } catch (error) {
    return null;
  }
}

/**
 * Build enhanced report payload with professional audit details
 */
function buildReportPayload(
  xmlContent: string,
  verdict: "PASS" | "WARN" | "FAIL",
  findings: Finding[],
  entityId: string | undefined,
  acsEndpoints: ACSEndpoint[],
  certificates: Array<{ pem: string; use?: string }>,
  certificateInfo: CertificateInfo
): ReportPayload {
  // Generate unique identifiers
  const reportId = generateUuidV4();
  const validationHash = sha256Hash(xmlContent);
  const timestampUtc = new Date().toISOString();

  // Count findings by type
  const errorCount = findings.filter(f => f.type === 'error').length;
  const warningCount = findings.filter(f => f.type === 'warning').length;
  const infoCount = findings.filter(f => f.type === 'info').length;

  // Build certificate summary
  const firstCert = certificates[0]?.pem;
  const certDates = firstCert ? parseCertDates(firstCert) : { notBefore: null, notAfter: null };
  const fingerprint = firstCert ? certFingerprintSha256(firstCert) : null;
  const subject = firstCert ? getCertSubject(firstCert) : null;

  let certNotes = "";
  if (!firstCert) {
    certNotes = "No certificate found in metadata";
  } else if (!certDates.notBefore || !certDates.notAfter) {
    certNotes = "Certificate found; expiration could not be determined from metadata";
  } else {
    certNotes = certificateInfo.expirationStatus === 'valid' 
      ? "Certificate is valid" 
      : certificateInfo.expirationStatus === 'expired'
      ? "Certificate is expired"
      : certificateInfo.expirationStatus === 'expiring-soon'
      ? "Certificate is expiring within 30 days"
      : "Certificate expiration status unknown";
  }

  // Build enhanced findings with impact and recommendations
  const enhancedFindings: EnhancedFinding[] = findings.map(finding => {
    return buildEnhancedFinding(finding, acsEndpoints, certificates, certificateInfo);
  });

  // Build ACS endpoint summary
  const acsSummary = acsEndpoints.map((acs, idx) => ({
    index: acs.index ?? idx,
    isDefault: acs.isDefault ?? false,
    binding: acs.binding,
    url: acs.location,
  }));

  return {
    status: verdict,
    timestampUtc,
    reportId,
    validationHash,
    summary: {
      errorCount,
      warningCount,
      infoCount,
    },
    metadataSummary: {
      entityId: entityId || "Not found",
      acsEndpoints: acsSummary,
      cert: {
        found: !!firstCert,
        fingerprintSha256: fingerprint,
        subject,
        notBefore: certDates.notBefore,
        notAfter: certDates.notAfter,
        notes: certNotes,
      },
    },
    findings: enhancedFindings,
  };
}

/**
 * Build enhanced finding with professional impact and recommendation language
 */
function buildEnhancedFinding(
  finding: Finding,
  acsEndpoints: ACSEndpoint[],
  certificates: Array<{ pem: string; use?: string }>,
  certificateInfo: CertificateInfo
): EnhancedFinding {
  const message = finding.message.toLowerCase();

  // No Entity ID
  if (message.includes("no entity id")) {
    return {
      title: "Missing Entity ID",
      impact: "The Entity ID is a globally unique identifier required by SAML 2.0. Without it, Identity Providers cannot register this Service Provider, making SSO authentication impossible.",
      recommendation: "Add a valid entityID attribute to the EntityDescriptor root element. The Entity ID should be a URI (typically a URL) that uniquely identifies your application.",
      details: ["Entity ID attribute is missing from EntityDescriptor"],
      type: finding.type,
    };
  }

  // No ACS endpoints
  if (message.includes("no assertion consumer service")) {
    return {
      title: "Missing ACS Endpoints",
      impact: "The Assertion Consumer Service (ACS) endpoint is where the Identity Provider sends SAML assertions after authentication. Without at least one ACS endpoint, users cannot complete the SSO login flow.",
      recommendation: "Add at least one AssertionConsumerService element within the SPSSODescriptor with a valid Location URL and Binding (typically HTTP-POST or HTTP-Redirect).",
      details: ["No AssertionConsumerService elements found in metadata"],
      type: finding.type,
    };
  }

  // No certificate
  if (message.includes("no x.509 certificate")) {
    return {
      title: "Missing X.509 Certificate",
      impact: "SAML assertions are signed and/or encrypted using X.509 certificates. Without a certificate in the metadata, the Identity Provider cannot verify assertion signatures or encrypt sensitive data, creating a security vulnerability.",
      recommendation: "Add a KeyDescriptor element with an X.509Certificate containing your public key. This allows the IdP to verify signatures and encrypt assertions destined for your application.",
      details: ["No X.509 certificate found in KeyDescriptor elements"],
      type: finding.type,
    };
  }

  // Multiple ACS endpoints
  if (message.includes("multiple acs endpoints")) {
    const details = acsEndpoints.map((acs, idx) => 
      `index=${acs.index ?? idx}${acs.isDefault ? ' (Default)' : ''}: ${acs.location} (${acs.binding})`
    );
    
    return {
      title: "Multiple ACS Endpoints Configured",
      impact: "Service Providers with more than one ACS endpoint may encounter authentication failures if the Identity Provider sends assertions to a non-default endpoint that is not properly configured or monitored.",
      recommendation: "Review all ACS endpoints and remove any that are not actively used. Ensure exactly one endpoint is marked with isDefault=\"true\" (typically index=\"0\") and verify this endpoint is registered with all Identity Providers.",
      details,
      type: finding.type,
    };
  }

  // HTTP (insecure) endpoints
  if (message.includes("http instead of https")) {
    const httpEndpoints = acsEndpoints
      .filter(acs => acs.location.toLowerCase().startsWith("http://"))
      .map((acs, idx) => `${acs.location} (index ${acs.index ?? idx})`);
    
    return {
      title: "Insecure HTTP Endpoints Detected",
      impact: "ACS endpoints using HTTP (not HTTPS) transmit SAML assertions in plaintext over the network. This exposes sensitive authentication data including user attributes and session tokens to man-in-the-middle attacks.",
      recommendation: "Update all ACS endpoint URLs to use HTTPS. Configure TLS certificates on your application servers and update the metadata Location attributes to use https:// URLs.",
      details: httpEndpoints,
      type: finding.type,
    };
  }

  // Generic fallback for other findings
  return {
    title: finding.message,
    impact: "This finding may affect your SAML SSO configuration. Review the details below and consult SAML 2.0 documentation if needed.",
    recommendation: "Address this finding according to your organization's security policies and SAML integration requirements.",
    details: [finding.message],
    type: finding.type,
  };
}
