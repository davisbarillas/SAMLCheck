import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Key, Copy, Trash2, Plus, AlertCircle, CheckCircle2, Zap, CreditCard, ArrowUpRight } from "lucide-react";
import { Link } from "wouter";
import { format } from "date-fns";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { trackEvent } from "@/lib/analytics";

interface ApiKeyData {
  id: string;
  name: string;
  keyPreview: string;
  createdAt: string;
  lastUsedAt: string | null;
  requestCount: number;
  tier: 'free' | 'developer' | 'business';
  usage: {
    used: number;
    limit: number;
    remaining: number;
  };
  rateLimit: number;
}

interface NewKeyResponse {
  id: string;
  key: string;
  name: string;
  createdAt: string;
  message: string;
}

export default function Dashboard() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();
  const [newKeyName, setNewKeyName] = useState("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [newlyCreatedKey, setNewlyCreatedKey] = useState<string | null>(null);
  const [showKeyDialog, setShowKeyDialog] = useState(false);

  useEffect(() => {
    document.title = "API Dashboard – Manage Keys & Usage | samlcheck.com";
  }, []);

  // Fetch user's API keys and subscription
  const { data: keysData, isLoading: keysLoading } = useQuery<{
    keys: ApiKeyData[];
    subscription: {
      tier: 'free' | 'developer' | 'business';
      status: string;
      currentPeriodEnd: string | null;
    };
    keyLimits: {
      current: number;
      max: number;
    };
  }>({
    queryKey: ["/api/keys"],
    enabled: !!user,
  });
  
  const apiKeys = keysData?.keys || [];
  const subscription = keysData?.subscription;
  const keyLimits = keysData?.keyLimits;

  // Create API key mutation
  const createKeyMutation = useMutation({
    mutationFn: async (name: string) => {
      const res = await apiRequest("POST", "/api/keys", { name });
      return res.json() as Promise<NewKeyResponse>;
    },
    onSuccess: (data) => {
      console.log('[Dashboard] API key created:', data.id, 'key length:', data.key?.length);
      if (!data.key) {
        console.error('[Dashboard] API response missing key field:', data);
        toast({
          title: "Error",
          description: "Server did not return API key. Please try again.",
          variant: "destructive",
        });
        return;
      }
      trackEvent('create_api_key', 'api', 'new_key_generated');
      setIsCreateDialogOpen(false);
      setNewKeyName("");
      setNewlyCreatedKey(data.key);
      setShowKeyDialog(true);
      queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      toast({
        title: "API Key Created",
        description: "Your new API key has been generated. Save it now!",
      });
    },
    onError: (error) => {
      console.error('[Dashboard] Failed to create API key:', error);
      toast({
        title: "Error",
        description: "Failed to create API key. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete API key mutation
  const deleteKeyMutation = useMutation({
    mutationFn: async (keyId: string) => {
      const res = await apiRequest("DELETE", `/api/keys/${keyId}`);
      return res.json();
    },
    onSuccess: () => {
      trackEvent('delete_api_key', 'api', 'key_revoked');
      queryClient.invalidateQueries({ queryKey: ["/api/keys"] });
      toast({
        title: "API Key Revoked",
        description: "The API key has been permanently revoked.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to revoke API key. Please try again.",
        variant: "destructive",
      });
    },
  });

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "API key copied to clipboard.",
    });
  };

  const handleCreateKey = () => {
    if (!newKeyName.trim()) {
      toast({
        title: "Name Required",
        description: "Please enter a name for your API key.",
        variant: "destructive",
      });
      return;
    }
    createKeyMutation.mutate(newKeyName);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-muted-foreground">Please log in to access your dashboard.</p>
      </div>
    );
  }

  const initials = `${user.firstName?.[0] || ""}${user.lastName?.[0] || ""}`.toUpperCase() || user.email?.[0]?.toUpperCase() || "U";

  // Get current tier from subscription data (not from API keys)
  const currentTier = subscription?.tier || 'free';
  const tierConfig = {
    free: { name: 'Free', quota: '50', rate: '5', price: '$0' },
    developer: { name: 'Developer', quota: '5,000', rate: '20', price: '$5' },
    business: { name: 'Business', quota: '10,000', rate: '100', price: '$15' },
  };
  const currentTierInfo = tierConfig[currentTier];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      
      <main className="flex-1 px-4 md:px-6 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* User Profile Section */}
          <Card className="p-6">
            <div className="flex items-center gap-4">
              <Avatar className="h-16 w-16">
                <AvatarImage src={user.profileImageUrl || undefined} alt={user.email || "User"} />
                <AvatarFallback>{initials}</AvatarFallback>
              </Avatar>
              <div className="flex-1">
                <h2 className="text-2xl font-bold">
                  {user.firstName || user.lastName 
                    ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
                    : "Welcome"}
                </h2>
                <p className="text-muted-foreground">{user.email}</p>
              </div>
            </div>
          </Card>

          {/* Subscription Section */}
          <Card className="p-6">
            <div className="flex items-start justify-between gap-4 flex-wrap">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-muted-foreground" />
                  <h3 className="text-lg font-semibold">Current Plan</h3>
                </div>
                <div className="flex items-center gap-3 mt-2">
                  <Badge 
                    variant={currentTier === 'business' ? 'default' : currentTier === 'developer' ? 'secondary' : 'outline'}
                    className="text-base px-3 py-1"
                    data-testid="badge-current-tier"
                  >
                    {currentTierInfo.name}
                  </Badge>
                  <span className="text-2xl font-bold">{currentTierInfo.price}</span>
                  {currentTier !== 'free' && <span className="text-muted-foreground">/month</span>}
                </div>
                <div className="mt-3 space-y-1 text-sm text-muted-foreground">
                  <p>• {currentTierInfo.quota} validations/month</p>
                  <p>• {currentTierInfo.rate} requests/minute</p>
                </div>
              </div>
              {currentTier === 'free' && (
                <Link href="/pricing">
                  <Button data-testid="button-upgrade-plan">
                    <ArrowUpRight className="mr-2 h-4 w-4" />
                    Upgrade Plan
                  </Button>
                </Link>
              )}
              {currentTier !== 'free' && (
                <Link href="/pricing">
                  <Button variant="outline" data-testid="button-manage-plan">
                    Manage Plan
                  </Button>
                </Link>
              )}
            </div>
          </Card>

          {/* API Keys Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold">API Keys</h3>
                <p className="text-sm text-muted-foreground">
                  Use API keys to access SAMLCheck programmatically
                  {keyLimits && (
                    <span className="ml-2 text-xs">
                      ({keyLimits.current}/{keyLimits.max} keys)
                    </span>
                  )}
                </p>
              </div>
              <Button
                onClick={() => setIsCreateDialogOpen(true)}
                data-testid="button-create-api-key"
                disabled={keyLimits ? keyLimits.current >= keyLimits.max : false}
              >
                <Plus className="mr-2 h-4 w-4" />
                Create Key
              </Button>
            </div>

            {keysLoading ? (
              <Card className="p-6">
                <p className="text-center text-muted-foreground">Loading keys...</p>
              </Card>
            ) : apiKeys.length > 0 ? (
              <div className="space-y-3">
                {apiKeys.map((key) => {
                  const usagePercent = (key.usage.used / key.usage.limit) * 100;
                  const isNearLimit = usagePercent >= 80;
                  const isOverLimit = key.usage.remaining <= 0;
                  
                  return (
                    <Card key={key.id} className="p-4" data-testid={`card-api-key-${key.id}`}>
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1 space-y-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Key className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium">{key.name}</span>
                            <Badge 
                              variant={key.tier === 'business' ? 'default' : key.tier === 'developer' ? 'secondary' : 'outline'}
                              data-testid={`badge-tier-${key.id}`}
                            >
                              {key.tier.toUpperCase()}
                            </Badge>
                          </div>
                          
                          <p className="text-sm font-mono text-muted-foreground">{key.keyPreview}</p>
                          
                          {/* Monthly Usage Progress */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between text-sm">
                              <span className="text-muted-foreground">Monthly Usage</span>
                              <span className={`font-medium ${isOverLimit ? 'text-destructive' : isNearLimit ? 'text-yellow-600 dark:text-yellow-500' : ''}`} data-testid={`text-usage-${key.id}`}>
                                {key.usage.used} / {key.usage.limit}
                              </span>
                            </div>
                            <Progress 
                              value={Math.min(usagePercent, 100)}
                              className={isOverLimit ? '[&>div]:bg-destructive' : isNearLimit ? '[&>div]:bg-yellow-500' : ''}
                              data-testid={`progress-usage-${key.id}`}
                            />
                            {isOverLimit && (
                              <p className="text-xs text-destructive" data-testid={`text-quota-exceeded-${key.id}`}>
                                Monthly quota exceeded
                              </p>
                            )}
                            {isNearLimit && !isOverLimit && (
                              <p className="text-xs text-yellow-600 dark:text-yellow-500">
                                Approaching monthly limit
                              </p>
                            )}
                          </div>

                          {/* Rate Limit Info */}
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <Zap className="h-3 w-3" />
                            <span data-testid={`text-rate-limit-${key.id}`}>
                              {key.rateLimit} requests/minute
                            </span>
                          </div>
                          
                          <div className="flex gap-4 text-xs text-muted-foreground">
                            <span>Created: {format(new Date(key.createdAt), "MMM d, yyyy")}</span>
                            {key.lastUsedAt && (
                              <span>Last used: {format(new Date(key.lastUsedAt), "MMM d, yyyy")}</span>
                            )}
                            <span>{key.requestCount} total requests</span>
                          </div>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteKeyMutation.mutate(key.id)}
                          disabled={deleteKeyMutation.isPending}
                          data-testid={`button-delete-key-${key.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </Card>
                  );
                })}
              </div>
            ) : (
              <Card className="p-6">
                <p className="text-center text-muted-foreground">
                  No API keys yet. Create one to get started.
                </p>
              </Card>
            )}
          </div>

          {/* API Usage Examples */}
          <div className="space-y-4">
            <h3 className="text-xl font-semibold">API Documentation</h3>
            <p className="text-sm text-muted-foreground">
              Both endpoints share your monthly quota and use the same authentication
            </p>
            
            {/* Validate Endpoint */}
            <Card className="p-6">
              <h4 className="font-semibold mb-3">1. Validate SAML Metadata</h4>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Endpoint</Label>
                  <code className="block mt-1 p-2 bg-muted rounded-md text-sm font-mono">
                    POST https://samlcheck.com/api/validate
                  </code>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Headers</Label>
                  <code className="block mt-1 p-2 bg-muted rounded-md text-sm font-mono">
                    X-API-Key: your_api_key
                  </code>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Request Body</Label>
                  <pre className="mt-1 p-2 bg-muted rounded-md text-sm font-mono overflow-x-auto">
{`{
  "xml": "<EntityDescriptor>...</EntityDescriptor>"
}`}
                  </pre>
                </div>
              </div>
            </Card>

            {/* Generate Endpoint */}
            <Card className="p-6">
              <h4 className="font-semibold mb-3">2. Generate SAML Metadata</h4>
              <div className="space-y-3">
                <div>
                  <Label className="text-xs text-muted-foreground">Endpoint</Label>
                  <code className="block mt-1 p-2 bg-muted rounded-md text-sm font-mono">
                    POST https://samlcheck.com/api/generate-metadata
                  </code>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Headers</Label>
                  <code className="block mt-1 p-2 bg-muted rounded-md text-sm font-mono">
                    X-API-Key: your_api_key
                  </code>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Request Body</Label>
                  <pre className="mt-1 p-2 bg-muted rounded-md text-sm font-mono overflow-x-auto">
{`{
  "entityId": "https://your-sp.example.com",
  "acsUrl": "https://your-sp.example.com/acs",
  "certificate": "-----BEGIN CERTIFICATE-----\\n...\\n-----END CERTIFICATE-----",
  "nameIdFormat": "email",
  "binding": "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST",
  "contactEmail": "support@example.com"
}`}
                  </pre>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Response</Label>
                  <pre className="mt-1 p-2 bg-muted rounded-md text-sm font-mono overflow-x-auto">
{`{
  "xml": "<EntityDescriptor>...</EntityDescriptor>",
  "usage": { "used": 1, "limit": 50, "remaining": 49 }
}`}
                  </pre>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />

      {/* Create Key Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent data-testid="dialog-create-key">
          <DialogHeader>
            <DialogTitle>Create API Key</DialogTitle>
            <DialogDescription>
              Give your API key a descriptive name to help you remember what it's for.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="key-name">Key Name</Label>
              <Input
                id="key-name"
                placeholder="e.g., Production API, CI/CD Pipeline"
                value={newKeyName}
                onChange={(e) => setNewKeyName(e.target.value)}
                data-testid="input-key-name"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCreateDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateKey}
              disabled={createKeyMutation.isPending}
              data-testid="button-confirm-create-key"
            >
              Create Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Show New Key Dialog */}
      <Dialog open={showKeyDialog} onOpenChange={setShowKeyDialog}>
        <DialogContent data-testid="dialog-new-key">
          <DialogHeader>
            <DialogTitle>Your API Key</DialogTitle>
            <DialogDescription>
              Copy this key now - you won't be able to see it again!
            </DialogDescription>
          </DialogHeader>
          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Save this key securely</AlertTitle>
            <AlertDescription>
              For security reasons, this is the only time you'll be able to see this key.
            </AlertDescription>
          </Alert>
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <code 
                className="flex-1 p-3 bg-muted rounded-md text-sm font-mono break-all"
                data-testid="text-api-key-display"
              >
                {newlyCreatedKey || "Loading key..."}
              </code>
              <Button
                size="icon"
                variant="outline"
                onClick={() => newlyCreatedKey && copyToClipboard(newlyCreatedKey)}
                disabled={!newlyCreatedKey}
                data-testid="button-copy-key"
              >
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <DialogFooter>
            <Button
              onClick={() => {
                setShowKeyDialog(false);
                setNewlyCreatedKey(null);
              }}
              data-testid="button-close-key-dialog"
            >
              <CheckCircle2 className="mr-2 h-4 w-4" />
              I've Saved My Key
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
