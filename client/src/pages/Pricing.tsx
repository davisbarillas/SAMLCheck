import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { trackEvent } from "@/lib/analytics";

interface PricingTier {
  name: string;
  tier: 'free' | 'developer' | 'business';
  price: number;
  description: string;
  features: string[];
  quota: string;
  rateLimit: string;
  recommended?: boolean;
  cta: string;
}

const pricingTiers: PricingTier[] = [
  {
    name: "Free",
    tier: "free",
    price: 0,
    description: "Perfect for getting started",
    quota: "50 requests/month",
    rateLimit: "5 requests/minute",
    cta: "Get Free API Key",
    features: [
      "Access to both endpoints",
      "SAML metadata validation",
      "SAML metadata generation",
      "Certificate expiration checks",
      "No credit card required",
    ],
  },
  {
    name: "Developer",
    tier: "developer",
    price: 5,
    description: "For individual developers",
    quota: "5,000 requests/month",
    rateLimit: "20 requests/minute",
    recommended: true,
    cta: "Upgrade to Developer",
    features: [
      "Access to both endpoints",
      "5,000 API requests/month",
      "20 requests per minute",
      "Certificate expiration monitoring",
      "Standard support",
    ],
  },
  {
    name: "Business",
    tier: "business",
    price: 15,
    description: "For teams and organizations",
    quota: "10,000 requests/month",
    rateLimit: "100 requests/minute",
    cta: "Upgrade to Business",
    features: [
      "Access to both endpoints",
      "10,000 API requests/month",
      "100 requests per minute",
      "All Developer features",
      "Priority support",
    ],
  },
];

export default function Pricing() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Pricing Plans – API Access for SAML Validation | samlcheck.com";
  }, []);

  const createCheckoutMutation = useMutation({
    mutationFn: async (tier: 'developer' | 'business') => {
      const response = await fetch('/api/create-subscription-checkout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tier }),
        credentials: 'include',
      });
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Failed to create checkout session');
      }
      
      return response.json() as Promise<{ url: string }>;
    },
    onSuccess: (data, tier) => {
      trackEvent('initiate_subscription', 'subscription', `upgrade_to_${tier}`);
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create checkout session",
        variant: "destructive",
      });
    },
  });

  const handleUpgrade = (tier: 'free' | 'developer' | 'business') => {
    if (!user) {
      toast({
        title: "Sign in required",
        description: "Sign in with Google, GitHub, or other providers to get started",
      });
      setLocation('/');
      return;
    }

    if (tier === 'free') {
      setLocation('/dashboard');
      return;
    }

    createCheckoutMutation.mutate(tier);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
        {/* Header */}
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            SAMLCheck API Pricing
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Validate and generate SAML metadata programmatically. One API key, simple plans.
          </p>
        </div>

        {/* Pricing Tiers */}
        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-24">
          {pricingTiers.map((tier) => (
            <Card
              key={tier.tier}
              className={tier.recommended ? "border-primary shadow-lg" : ""}
              data-testid={`card-tier-${tier.tier}`}
            >
              <CardHeader>
                <div className="flex items-center justify-between mb-2">
                  <CardTitle className="text-2xl">{tier.name}</CardTitle>
                  {tier.recommended && (
                    <Badge variant="default" data-testid="badge-recommended">
                      Most Popular
                    </Badge>
                  )}
                </div>
                <CardDescription>{tier.description}</CardDescription>
                <div className="mt-4">
                  <div className="flex items-baseline gap-1">
                    <span className="text-4xl font-bold" data-testid={`text-price-${tier.tier}`}>
                      ${tier.price}
                    </span>
                    <span className="text-muted-foreground">/month</span>
                  </div>
                  <div className="mt-2 space-y-1">
                    <p className="text-sm text-muted-foreground" data-testid={`text-quota-${tier.tier}`}>
                      {tier.quota}
                    </p>
                    <p className="text-sm text-muted-foreground" data-testid={`text-rate-${tier.tier}`}>
                      {tier.rateLimit}
                    </p>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {tier.features.map((feature, idx) => (
                    <li key={idx} className="flex items-start gap-3">
                      <Check className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{feature}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
              <CardFooter>
                <Button
                  className="w-full"
                  variant={tier.recommended ? "default" : "outline"}
                  onClick={() => handleUpgrade(tier.tier)}
                  disabled={createCheckoutMutation.isPending}
                  data-testid={`button-upgrade-${tier.tier}`}
                >
                  {tier.cta}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        {/* FAQ Section */}
        <div className="max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl font-bold text-center mb-12">Frequently Asked Questions</h2>
          <div className="space-y-8">
            <div>
              <h3 className="text-lg font-semibold mb-2">What does the API do?</h3>
              <p className="text-muted-foreground">
                Our API provides two endpoints: <code className="px-2 py-1 bg-muted rounded text-sm">/api/validate</code> validates existing SAML metadata XML files and <code className="px-2 py-1 bg-muted rounded text-sm">/api/generate-metadata</code> generates new SP metadata XML. Both endpoints count toward the same monthly quota.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Can I share my API key?</h3>
              <p className="text-muted-foreground">
                API keys are intended for individual use. If you need to share access with your team, each team member should create their own account. Multi-user team features are planned for future releases.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Do you store my metadata?</h3>
              <p className="text-muted-foreground">
                No. All metadata processing happens entirely in-memory. We never store your SAML XML or validation data — only usage statistics for billing purposes.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">What happens if I exceed my limit?</h3>
              <p className="text-muted-foreground">
                The API will return a 429 status code with an upgrade link. Your requests won't be processed until the next billing cycle or you upgrade to a higher tier.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-2">Is certificate monitoring included?</h3>
              <p className="text-muted-foreground">
                Certificate expiration monitoring is coming soon for Developer and Business users. You'll receive email alerts before your SAML certificates expire.
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="text-center space-y-2 border-t pt-8">
          <p className="text-sm text-muted-foreground">
            All plans include secure in-memory processing, zero data storage, and enterprise-grade security.
          </p>
          <p className="text-sm text-muted-foreground">
            Sign in with <span className="font-medium">Google</span>, <span className="font-medium">GitHub</span>, or other providers to get started.
          </p>
          <p className="text-sm text-muted-foreground font-medium">
            samlcheck.com — SAML Metadata Validation, Generation, and Monitoring
          </p>
        </div>
      </div>
    </div>
  );
}
