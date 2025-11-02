import { useState } from "react";
import { X, Sparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ProModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ProModal({ isOpen, onClose }: ProModalProps) {
  const [email, setEmail] = useState("");
  const { toast } = useToast();

  const submitEmailMutation = useMutation({
    mutationFn: async (emailAddress: string) => {
      return apiRequest("POST", "/api/early-access", { email: emailAddress });
    },
    onSuccess: () => {
      toast({
        title: "Thank you!",
        description: "We'll notify you when these features become available.",
      });
      setEmail("");
      onClose();
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to submit email. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (email && email.includes("@")) {
      submitEmailMutation.mutate(email);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm"
        onClick={onClose}
        data-testid="button-modal-backdrop"
      />
      <div className="relative bg-card border border-card-border rounded-xl shadow-xl max-w-md w-full p-8 animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 hover-elevate active-elevate-2 rounded-lg p-2"
          data-testid="button-close-modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 mb-6">
          <div className="p-2 rounded-lg bg-primary/10">
            <Sparkles className="h-6 w-6 text-primary" />
          </div>
          <div>
            <h2 className="text-2xl font-semibold">Future Features</h2>
          </div>
        </div>

        <p className="text-base leading-relaxed text-muted-foreground mb-6">
          We're planning to add bulk validation, CI/CD integration, JSON export formats, and team collaboration features.
          Enter your email to be notified when these launch.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-sm font-medium">
              Email Address
            </Label>
            <Input
              id="email"
              type="email"
              placeholder="you@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              data-testid="input-email"
              className="w-full"
            />
          </div>

          <Button
            type="submit"
            className="w-full"
            disabled={submitEmailMutation.isPending}
            data-testid="button-submit-email"
          >
            {submitEmailMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Get Early Access"
            )}
          </Button>
        </form>

        <p className="text-xs text-muted-foreground mt-4 text-center">
          We'll only use your email to notify you about new features.
        </p>
      </div>
    </div>
  );
}
