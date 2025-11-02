import { Shield } from "lucide-react";
import { Link } from "wouter";

export function Footer() {
  return (
    <footer className="py-8 border-t bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <div className="flex flex-col items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Shield className="h-4 w-4" />
            <p>Processed locally, no data stored</p>
          </div>
          <div className="flex items-center gap-4 text-sm flex-wrap justify-center">
            <Link href="/what-is-saml-metadata" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-what-is-saml">
              What is SAML Metadata?
            </Link>
            <Link href="/saml-metadata-validation-guide" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-validation-guide">
              Validation Guide
            </Link>
            <Link href="/common-saml-metadata-errors" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-common-errors">
              Common Errors
            </Link>
            <Link href="/support" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-support">
              Support
            </Link>
            <Link href="/privacy" className="text-muted-foreground hover:text-foreground transition-colors" data-testid="link-privacy">
              Privacy & Security
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
