import { XMLParser } from "fast-xml-parser";
import * as forge from "node-forge";
import type { ValidationResult, ACSEndpoint, CertificateInfo, CertificateDetail, Finding } from "@shared/schema";

// SECURITY: Configure XML parser with secure settings
// - No external entities allowed (prevents XXE attacks)
// - No entity expansion (prevents billion laughs attack)
// - Strict parsing mode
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
