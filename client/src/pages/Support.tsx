import { useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Mail, MessageCircle, BookOpen } from "lucide-react";
import { Link } from "wouter";

export default function Support() {
  useEffect(() => {
    document.title = "Support & Contact – Get Help with SAML Validation | samlcheck.com";
    
    const metaDescription = document.querySelector('meta[name="description"]');
    if (metaDescription) {
      metaDescription.setAttribute("content", "Get support for SAMLCheck. Contact us for help with SAML metadata validation, API questions, billing issues, or technical support.");
    }
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Support & Contact
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            We're here to help you with SAML validation, API integration, and any questions you have.
          </p>
        </div>

        {/* Contact Options */}
        <div className="grid md:grid-cols-2 gap-6 mb-16">
          <Card data-testid="card-email-support">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <Mail className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Email Support</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                For technical support, billing questions, or general inquiries, email us at:
              </p>
              <a 
                href="mailto:support@samlcheck.com" 
                className="text-lg font-semibold text-primary hover:underline"
                data-testid="link-email-support"
              >
                support@samlcheck.com
              </a>
              <p className="text-sm text-muted-foreground mt-4">
                We typically respond within 24 hours on business days.
              </p>
            </CardContent>
          </Card>

          <Card data-testid="card-documentation">
            <CardHeader>
              <div className="flex items-center gap-3 mb-2">
                <div className="p-2 rounded-lg bg-primary/10">
                  <BookOpen className="h-6 w-6 text-primary" />
                </div>
                <CardTitle className="text-xl">Documentation</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Check out our educational resources to learn more about SAML:
              </p>
              <ul className="space-y-2">
                <li>
                  <Link href="/what-is-saml-metadata" className="text-primary hover:underline" data-testid="link-what-is-saml">
                    What is SAML Metadata?
                  </Link>
                </li>
                <li>
                  <Link href="/saml-metadata-validation-guide" className="text-primary hover:underline" data-testid="link-validation-guide">
                    Validation Guide
                  </Link>
                </li>
                <li>
                  <Link href="/common-saml-metadata-errors" className="text-primary hover:underline" data-testid="link-common-errors">
                    Common Errors
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Common Questions</h2>
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How do I get started with the API?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  Sign in to your dashboard, generate a free API key, and check out the{" "}
                  <Link href="/dashboard" className="text-primary hover:underline" data-testid="link-dashboard">
                    API documentation
                  </Link>{" "}
                  for code examples and endpoint details.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">What if I need help with billing or subscriptions?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  For billing questions, subscription changes, or refund requests, please email{" "}
                  <a href="mailto:support@samlcheck.com" className="text-primary hover:underline">
                    support@samlcheck.com
                  </a>{" "}
                  with your account details.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Do you offer enterprise support?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  For enterprise customers with higher volume needs or custom requirements, contact us at{" "}
                  <a href="mailto:support@samlcheck.com" className="text-primary hover:underline">
                    support@samlcheck.com
                  </a>{" "}
                  to discuss custom plans.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">I found a bug or security issue. How do I report it?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">
                  For security vulnerabilities, please email{" "}
                  <a href="mailto:security@samlcheck.com" className="text-primary hover:underline" data-testid="link-security-email">
                    security@samlcheck.com
                  </a>
                  . For general bugs or feature requests, email{" "}
                  <a href="mailto:support@samlcheck.com" className="text-primary hover:underline">
                    support@samlcheck.com
                  </a>.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Back to home */}
        <div className="text-center border-t pt-8">
          <p className="text-sm text-muted-foreground mb-4">
            Need to validate metadata right now?
          </p>
          <Link href="/" data-testid="link-validator">
            <span className="text-primary hover:underline font-medium">
              Go to SAML Metadata Validator →
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
