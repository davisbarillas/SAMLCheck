# SSO Metadata Validator

A secure web application for validating SAML metadata XML files with instant feedback and professional reporting capabilities.

## 🔐 Security First

This tool prioritizes security at every level:

- **In-Memory Processing Only** - Files are processed entirely in memory and never written to disk
- **No Data Storage** - Raw XML content is never logged, stored in databases, or cached
- **Secure XML Parsing** - Uses `fast-xml-parser` with strict security settings to prevent XXE and entity expansion attacks
- **No External Entities** - XML parser is configured to reject external entity references
- **Immediate Cleanup** - XML content is cleared from memory immediately after validation

## ✨ Features

### Current Features (v1.0)

- **Dual Input Methods**
  - File upload with drag-and-drop support
  - Direct XML paste into textarea
  
- **Comprehensive Validation**
  - Entity ID / Issuer extraction
  - Assertion Consumer Service (ACS) URLs and bindings
  - Single Logout Service endpoints
  - X.509 Certificate validation with expiration checking
  
- **Smart Analysis**
  - **PASS** - All required elements present
  - **WARN** - Valid but with advisory issues (multiple ACS, HTTP bindings)
  - **FAIL** - Missing required elements
  
- **Clear Results**
  - Color-coded verdict banners
  - Detailed findings with error/warning categorization
  - Structured metadata display
  - Certificate expiration status
  
- **API Access**
  - RESTful `/api/validate` endpoint
  - JSON input/output support
  - Ready for programmatic integration

### Coming Soon (Pro Features)

- 📄 **PDF Report Generation** - Professional reports for sharing with clients
- 💳 **Stripe Integration** - Paid access to premium features
- 🔑 **API Authentication** - Secure API access with keys
- 👥 **Team Dashboards** - Collaborative validation with audit history
- 📊 **Usage Analytics** - Track validation patterns and trends

## 🚀 Getting Started on Replit

### Running the Application

1. Click the **Run** button at the top of the Replit workspace
2. The application will start on port 5000
3. Open the preview window to access the validator
4. Upload a SAML metadata XML file or paste XML content
5. Click "Validate Metadata" to see results

### Development

The application runs with:
```bash
npm run dev
```

This starts:
- Express backend on port 5000 (API routes)
- Vite frontend development server (auto-reload enabled)

## 📋 Validation Checks

### Required Elements (FAIL if missing)
- ✅ Entity ID present
- ✅ At least one ACS endpoint
- ✅ X.509 certificate present

### Advisory Checks (WARN if found)
- ⚠️ Multiple ACS endpoints (verify default is correct)
- ⚠️ HTTP bindings instead of HTTPS (security risk)

### Certificate Validation
- Valid date range (NotBefore/NotAfter)
- Expiration status (Valid, Expiring Soon, Expired)
- Fallback message if dates unavailable

## 🔌 API Usage

### Validate SAML Metadata

**Endpoint:** `POST /api/validate`

**Request (JSON):**
```json
{
  "xml": "<EntityDescriptor xmlns='urn:oasis:names:tc:SAML:2.0:metadata' ...>...</EntityDescriptor>"
}
```

**Response:**
```json
{
  "verdict": "PASS",
  "entityId": "https://your-idp.com",
  "acsEndpoints": [
    {
      "location": "https://sp.example.com/acs",
      "binding": "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST",
      "index": 0,
      "isDefault": true
    }
  ],
  "certificate": {
    "present": true,
    "notBefore": "2024-01-01",
    "notAfter": "2026-01-01",
    "expirationStatus": "valid"
  },
  "findings": []
}
```

**Note:** API key authentication will be added in a future version.

## 🛠️ Technology Stack

### Frontend
- React with TypeScript
- Tailwind CSS + Shadcn UI components
- React Query for state management
- Wouter for routing

### Backend
- Express.js
- fast-xml-parser (secure XML parsing)
- node-forge (X.509 certificate parsing)
- Multer (in-memory file handling)

### Security Libraries
- `fast-xml-parser` - Configured to prevent XXE attacks
- `node-forge` - RSA and X.509 certificate parsing
- `multer` - Memory storage only (no disk writes)

## 📖 SAML Metadata Structure

The validator expects SAML 2.0 metadata XML in this format:

```xml
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" 
                  entityID="https://your-entity-id.com">
  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol">
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>MIIDXTCCAkWgAwIBAgIJ...</X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>
    <AssertionConsumerService 
      Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
      Location="https://sp.example.com/acs"
      index="0"
      isDefault="true"/>
  </SPSSODescriptor>
</EntityDescriptor>
```

## 🗺️ Roadmap

### Version 2.0 - Professional Reports
- [ ] PDF report generation using ReportLab or WeasyPrint
- [ ] Customizable report templates
- [ ] Company branding support
- [ ] Export to multiple formats

### Version 3.0 - Monetization
- [ ] Stripe Checkout integration
- [ ] Subscription plans (Free, Pro, Enterprise)
- [ ] Usage-based billing for API access
- [ ] Team seat management

### Version 4.0 - Collaboration
- [ ] User authentication system
- [ ] Team/organization accounts
- [ ] Validation history dashboard (metadata-free for security)
- [ ] Audit logs and compliance reports
- [ ] Role-based access control

### Version 5.0 - Advanced Features
- [ ] Batch validation (multiple files)
- [ ] Metadata comparison tool
- [ ] Custom validation rules
- [ ] Integration with CI/CD pipelines
- [ ] Webhook notifications

## 🤝 Contributing

This is a security-focused tool. When contributing:

1. **Never log sensitive data** - No XML content, certificates, or private keys
2. **Memory safety** - Clear sensitive data immediately after use
3. **Input validation** - Validate and sanitize all user inputs
4. **Secure defaults** - XML parsers must reject external entities
5. **Error handling** - Don't leak internal details in error messages

## 📄 License

This project is provided as-is for SAML metadata validation purposes.

## 🔒 Privacy Policy

- **No Storage:** Uploaded files and XML content are never saved
- **No Logging:** Raw metadata is never written to logs
- **No Tracking:** We don't track your metadata or validation results
- **Local Processing:** All validation happens in-memory on the server
- **Secure Transit:** HTTPS encryption for all data transmission

## 💬 Support

For questions or issues:
- Check validation error messages for guidance
- Review SAML 2.0 metadata specifications
- Verify XML structure matches expected format

---

**Built with security and usability in mind** 🔐
