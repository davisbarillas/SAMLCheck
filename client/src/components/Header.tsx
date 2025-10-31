import { ShieldCheck } from "lucide-react";
import { Link } from "wouter";

export function Header() {
  return (
    <header className="border-b bg-background">
      <div className="px-4 md:px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <Link href="/">
            <a className="flex items-center gap-2 hover-elevate rounded-lg px-2 py-1 -ml-2" data-testid="link-home">
              <ShieldCheck className="h-6 w-6 text-primary" />
              <span className="text-xl font-bold tracking-tight">SSO Metadata Validator</span>
            </a>
          </Link>
          <div className="flex items-center gap-4">
            <span className="text-sm text-muted-foreground">API Coming Soon</span>
          </div>
        </div>
      </div>
    </header>
  );
}
