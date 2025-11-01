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

interface PricingTier {
  name: string;
  tier: 'free' | 'pro' | 'unlimited';
  price: number;
  description: string;
  features: string[];
  quota: string;
  rateLimit: string;
  recommended?: boolean;
}

const pricingTiers: PricingTier[] = [
  {
    name: "Free",
    tier: "free",
    price: 0,
    description: "Perfect for getting started",
    quota: "50 requests/month",
    rateLimit: "5 requests/minute",
    features: [
      "SAML metadata validation",
      "Certificate expiration checks",
      "Security findings & warnings",
      "API access with key",
      "Entity ID validation",
    ],
  },
  {
    name: "Pro",
    tier: "pro",
    price: 15,
    description: "For professional teams",
    quota: "1,000 requests/month",
    rateLimit: "20 requests/minute",
    recommended: true,
    features: [
      "SAML metadata validation",
      "Certificate expiration checks",
      "Security findings & warnings",
      "API access with key",
      "Entity ID validation",
    ],
  },
  {
    name: "Unlimited",
    tier: "unlimited",
    price: 30,
    description: "For large-scale operations",
    quota: "10,000 requests/month",
    rateLimit: "100 requests/minute",
    features: [
      "SAML metadata validation",
      "Certificate expiration checks",
      "Security findings & warnings",
      "API access with key",
      "Entity ID validation",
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
    mutationFn: async (tier: 'pro' | 'unlimited') => {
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
    onSuccess: (data) => {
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

  const handleUpgrade = (tier: 'free' | 'pro' | 'unlimited') => {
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
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Choose the plan that fits your security validation needs. All plans include core validation features.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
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
                      Recommended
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
                  {tier.price === 0 ? "Get Started" : "Upgrade"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>

        <div className="mt-16 text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            All plans include secure in-memory processing, zero data storage, and enterprise-grade security.
          </p>
          <p className="text-sm text-muted-foreground">
            Sign in with <span className="font-medium">Google</span>, <span className="font-medium">GitHub</span>, or other providers to get started.
          </p>
          <p className="text-sm text-muted-foreground">
            Need custom limits? <a href="mailto:support@samlcheck.com" className="text-primary hover:underline">Contact us</a>
          </p>
        </div>
      </div>
    </div>
  );
}
