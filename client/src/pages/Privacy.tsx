import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card } from "@/components/ui/card";
import { Shield, Lock, Database, Eye, Mail } from "lucide-react";

export default function Privacy() {
  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-12 max-w-4xl">
        <div className="mb-8">
          <h1 className="text-4xl font-bold mb-4" data-testid="text-privacy-title">Privacy & Security</h1>
          <p className="text-lg text-muted-foreground" data-testid="text-privacy-subtitle">
            How SAMLCheck handles your data with complete transparency
          </p>
        </div>

        <div className="space-y-6">
          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Shield className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-semibold mb-2">Zero Data Storage</h2>
                <p className="text-muted-foreground">
                  SAMLCheck processes all SAML metadata files <strong>entirely in memory</strong>. 
                  We never write your XML files to disk, never store them in a database, and never 
                  cache them. Once your validation is complete, the data is immediately discarded 
                  from memory.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Lock className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-semibold mb-2">Secure Processing</h2>
                <p className="text-muted-foreground mb-3">
                  All XML parsing uses industry-standard security protections:
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2">
                  <li>XXE (XML External Entity) attacks are completely disabled</li>
                  <li>Entity expansion attacks are prevented</li>
                  <li>File size limited to 5MB to prevent resource exhaustion</li>
                  <li>Strict XML validation with no unsafe operations</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Database className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-semibold mb-2">No Logging of Sensitive Data</h2>
                <p className="text-muted-foreground">
                  Our application logs only generic request metadata (timestamps, actions, results). 
                  We never log:
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2 mt-2">
                  <li>Raw XML content or SAML metadata</li>
                  <li>Entity IDs or service provider information</li>
                  <li>Certificate contents or private keys</li>
                  <li>Any personally identifiable information from your metadata</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Mail className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-semibold mb-2">Email Collection</h2>
                <p className="text-muted-foreground">
                  When you submit your email for early access to Pro features, we:
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2 mt-2">
                  <li>Send a confirmation email via Resend (our email service provider)</li>
                  <li>Do not store your email address permanently in our application</li>
                  <li>Use rate limiting (max 3 submissions per hour) to prevent abuse</li>
                  <li>Validate and sanitize all email input to prevent injection attacks</li>
                </ul>
                <p className="text-muted-foreground mt-3">
                  Email confirmations are sent from <code className="bg-muted px-1 py-0.5 rounded">noreply@samlcheck.com</code> 
                  using DKIM/SPF authentication.
                </p>
              </div>
            </div>
          </Card>

          <Card className="p-6">
            <div className="flex items-start gap-4">
              <Eye className="w-6 h-6 text-primary flex-shrink-0 mt-1" />
              <div>
                <h2 className="text-xl font-semibold mb-2">Security Headers & HTTPS</h2>
                <p className="text-muted-foreground">
                  SAMLCheck enforces enterprise-grade security practices:
                </p>
                <ul className="list-disc list-inside space-y-1 text-muted-foreground ml-2 mt-2">
                  <li>HTTPS-only connections (HTTP automatically redirects to HTTPS)</li>
                  <li>HSTS (HTTP Strict Transport Security) with 1-year max age</li>
                  <li>Content Security Policy (CSP) to prevent XSS attacks</li>
                  <li>X-Frame-Options to prevent clickjacking</li>
                  <li>Secure session cookies with HTTP-only and SameSite flags</li>
                </ul>
              </div>
            </div>
          </Card>

          <Card className="p-6 bg-muted/50">
            <h2 className="text-xl font-semibold mb-3">Questions?</h2>
            <p className="text-muted-foreground">
              If you have any questions about how we handle your data or our security practices, 
              please feel free to reach out through our early access form.
            </p>
            <p className="text-sm text-muted-foreground mt-4">
              Last updated: October 31, 2025
            </p>
          </Card>
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
