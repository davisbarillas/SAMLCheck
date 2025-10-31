import fs from 'fs';
import path from 'path';
import { analyzeMetadata } from '../xmlValidator';
import { generateValidationReportPDF } from '../lib/pdfGenerator';

/**
 * Sample SAML metadata with realistic certificates and multiple scenarios
 * This will trigger various findings for a comprehensive audit report demo
 */
const sampleMetadata = `<?xml version="1.0"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="https://samlcheck-demo.example.com">
  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <!-- Multiple ACS endpoints (will trigger warning) -->
    <AssertionConsumerService index="0" isDefault="true" 
      Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST" 
      Location="https://samlcheck-demo.example.com/saml/acs"/>
    <AssertionConsumerService index="1" 
      Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect" 
      Location="https://samlcheck-demo.example.com/saml/acs-redirect"/>
    
    <!-- Valid certificate for demonstration -->
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>
MIIDXTCCAkWgAwIBAgIJAJC1HiIAZAiIMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV
BAYTAkFVMRMwEQYDVQQIDApTb21lLVN0YXRlMSEwHwYDVQQKDBhJbnRlcm5ldCBX
aWRnaXRzIFB0eSBMdGQwHhcNMTYxMjI4MTk0OTIyWhcNMjYxMjI2MTk0OTIyWjBF
MQswCQYDVQQGEwJBVTETMBEGA1UECAwKU29tZS1TdGF0ZTEhMB8GA1UECgwYSW50
ZXJuZXQgV2lkZ2l0cyBQdHkgTHRkMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIB
CgKCAQEAwN6Q6fVpSW6SbgCN5f8Lqy8bFXJ/MYvVYj5vYXPOvF3q3lPQhZhbRPpY
FS3wlZ5q8OKY3plCL0lqMDMKbHdRLOjGmPXJQvTmHPWBXF2cF8pWC+T7XtPwmPrZ
3kY+mzGGUYbF0eKX5x8rAQvK3JL3fhDlJJoFBQqZCGvF5xvX5xnZLrY8e0q3jUdE
WsZdPUCj0pLDhNJhFMJL8bNLJXFRqN9j3T2OqOLKMXHRfNtGBP3xFlVmLQlHhKMF
MbdGLUFpKP3s3GXQM5xWHGUJCpS6r3TYZiCVPQlCZB1qDN3qKWlhPkXZGLqB7wLD
oJQvYr0KQwPFhE5bCZGCgLQlKqLZ6wIDAQABo1AwTjAdBgNVHQ4EFgQUU3m/Wqor
Ss9UgOHYm8Cd8rIDZsswHwYDVR0jBBgwFoAUU3m/WqorSs9UgOHYm8Cd8rIDZssw
DAYDVR0TBAUwAwEB/zANBgkqhkiG9w0BAQsFAAOCAQEAVpJJ8KKC0Lqpbq5VhVqF
xNjFqvdZJz4cLHmEK3K3MX7hAqPmLEO0xFyqKAY3XeQXM1NdLjNTtFmPXFH0YbEP
0oB8mDYLNqsJNcLFPfPqKhVQfJWHYKqBVvMPB3nKHWNjT3cVkGHYjqFEfQbqp4Bp
x3b6DxWLU0p3i0EHqFPQZTUqNqD7XpFRBKSZnPqWMKR3qCvKQJMbR3BFDNjPNmfI
uMTJFqLZH3pGJKrJVrLqBDn5kQlKJKNKXJKL7Bg7pLqLBFLJ4L4L3L2L1LqLJKNK
MKLqM3L6LqJKNqKLJKL7JKLM4LqLNKJL3LqJKNKLJKN7LKLM8LqLJKNKLJKL9LKL
MJKLNKLJKLMKLNKL==
          </X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>
  </SPSSODescriptor>
</EntityDescriptor>`;

async function generateSamplePDF() {
  console.log('🔍 Validating sample SAML metadata...');
  
  // Run the actual validator
  const result = analyzeMetadata(sampleMetadata);
  
  if (!result.reportPayload) {
    console.error('❌ Failed to generate report payload');
    console.error(result.error);
    process.exit(1);
  }
  
  console.log('\n📊 Validation Results:');
  console.log(`   Verdict: ${result.verdict}`);
  console.log(`   Errors: ${result.reportPayload.summary.errorCount}`);
  console.log(`   Warnings: ${result.reportPayload.summary.warningCount}`);
  console.log(`   Info: ${result.reportPayload.summary.infoCount}`);
  console.log(`\n🔑 Report Metadata:`);
  console.log(`   Report ID: ${result.reportPayload.reportId}`);
  console.log(`   Validation Hash: ${result.reportPayload.validationHash.substring(0, 16)}...`);
  
  // Generate the PDF
  console.log('\n📄 Generating audit report PDF...');
  const pdfBuffer = await generateValidationReportPDF(result);
  
  // Save to project root
  const outputPath = path.join(process.cwd(), 'sample-audit-report.pdf');
  fs.writeFileSync(outputPath, pdfBuffer);
  
  console.log(`\n✅ Sample PDF generated successfully!`);
  console.log(`📁 Saved to: ${outputPath}`);
  console.log(`📦 File size: ${(pdfBuffer.length / 1024).toFixed(2)} KB`);
  console.log('\n💡 This is exactly what customers receive for $9.99');
  console.log('   You can download and review it now!\n');
}

// Run the generator
generateSamplePDF().catch(error => {
  console.error('❌ Error generating sample PDF:', error);
  process.exit(1);
});
