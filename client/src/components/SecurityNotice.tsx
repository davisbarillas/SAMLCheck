import { Shield } from "lucide-react";

export function SecurityNotice() {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-primary/20 bg-primary/5">
      <Shield className="h-4 w-4 text-primary" />
      <span className="text-sm font-medium text-foreground">
        Your file is processed in memory only and never stored
      </span>
    </div>
  );
}
