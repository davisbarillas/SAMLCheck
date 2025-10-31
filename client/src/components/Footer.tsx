import { Shield } from "lucide-react";

export function Footer() {
  return (
    <footer className="py-8 border-t bg-background">
      <div className="max-w-4xl mx-auto px-4 md:px-6">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <Shield className="h-4 w-4" />
          <p>Processed locally, no data stored</p>
        </div>
      </div>
    </footer>
  );
}
