import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import {
  CheckCircle,
  XCircle,
  AlertTriangle,
  Globe,
  Key,
  Shield,
  LogOut,
  FileText,
  Sparkles,
  Calendar,
  ArrowLeft,
  Download,
  Loader2,
} from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { ProModal } from "@/components/ProModal";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ValidationResult } from "@shared/schema";
import { trackEvent } from "@/lib/analytics";

export default function Results() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [isProModalOpen, setIsProModalOpen] = useState(false);
  const [paidSessionId, setPaidSessionId] = useState<string | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    const stored = sessionStorage.getItem("validationResult");
    if (stored) {
      setResult(JSON.parse(stored));
    } else {
      setLocation("/");
    }

    // Check if returning from successful payment
    const urlParams = new URLSearchParams(window.location.search);
    const sessionId = urlParams.get('session_id');
    if (sessionId) {
      setPaidSessionId(sessionId);
      // Clean up URL
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, [setLocation]);

  const createCheckoutMutation = useMutation({
    mutationFn: async () => {
      if (!result) {
        throw new Error("No validation result available");
      }

      const response = await apiRequest("POST", "/api/create-checkout-session", {
        validationResult: result,
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to create checkout" }));
        throw new Error(error.message || "Failed to create checkout");
      }

      const data = await response.json();
      
      trackEvent('initiate_pdf_purchase', 'pdf', 'stripe_checkout');
      
      // Redirect to Stripe Checkout
      window.location.href = data.url;
    },
    onError: (error: Error) => {
      toast({
        title: "Checkout Failed",
        description: error.message || "Failed to initiate payment",
        variant: "destructive",
      });
    },
  });

  const downloadPdfMutation = useMutation({
    mutationFn: async () => {
      if (!result) {
        throw new Error("No validation result available");
      }

      if (!paidSessionId) {
        throw new Error("Payment required to download PDF");
      }

      const response = await apiRequest("POST", "/api/download-report", {
        validationResult: result,
        sessionId: paidSessionId,
      });
      
      if (!response.ok) {
        const error = await response.json().catch(() => ({ message: "Failed to generate PDF" }));
        throw new Error(error.message || "Failed to generate PDF");
      }

      // Get the PDF blob
      const blob = await response.blob();
      
      // Create download link
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `samlcheck-report-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);
    },
    onSuccess: () => {
      trackEvent('download_pdf_report', 'pdf', 'completed_download');
      toast({
        title: "PDF Downloaded",
        description: "Your validation report has been downloaded successfully.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Download Failed",
        description: error.message || "Failed to generate PDF report",
        variant: "destructive",
      });
    },
  });

  if (!result) {
    return null;
  }

  const verdictConfig = {
    PASS: {
      icon: CheckCircle,
      color: "text-chart-2",
      bgColor: "bg-chart-2/10",
      borderColor: "border-chart-2/20",
    },
    WARN: {
      icon: AlertTriangle,
      color: "text-chart-4",
      bgColor: "bg-chart-4/10",
      borderColor: "border-chart-4/20",
    },
    FAIL: {
      icon: XCircle,
      color: "text-destructive",
      bgColor: "bg-destructive/10",
      borderColor: "border-destructive/20",
    },
  } as const;

  // Defensive: Handle invalid or missing verdict
  const verdict = result.verdict || "FAIL";
  const config = verdictConfig[verdict] || verdictConfig.FAIL;
  const VerdictIcon = config.icon;

  // Defensive: Handle missing findings array
  const findings = result.findings || [];
  const errorFindings = findings.filter((f) => f.type === "error");
  const warningFindings = findings.filter((f) => f.type === "warning");
  
  // Defensive: Handle missing certificate and other fields
  const certificate = result.certificate || { present: false };
  const acsEndpoints = result.acsEndpoints || [];
  const logoutEndpoints = result.logoutEndpoints || [];
  const certificates = result.certificates || [];

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />

      <main className="flex-1">
        {/* Verdict Banner */}
        <div className={`border-b ${config.bgColor} ${config.borderColor}`}>
          <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-12 md:py-16">
            <div className="text-center space-y-4">
              <VerdictIcon className={`h-16 w-16 md:h-20 md:w-20 mx-auto ${config.color}`} />
              <h1
                className={`text-6xl md:text-7xl font-black uppercase tracking-wide ${config.color}`}
                data-testid="text-verdict"
              >
                {verdict}
              </h1>
              <p className="text-xl text-foreground">
                {verdict === "PASS"
                  ? "Metadata validation successful"
                  : verdict === "WARN"
                  ? "Validation passed with warnings"
                  : "Validation failed - issues found"}
              </p>
            </div>
          </div>
        </div>

        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-8">
          {/* Navigation */}
          <div className="mb-8">
            <Button
              variant="outline"
              onClick={() => setLocation("/")}
              data-testid="button-back"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Validate Another
            </Button>
          </div>

          {/* Findings Section */}
          {(errorFindings.length > 0 || warningFindings.length > 0) && (
            <div className="mb-8 space-y-4">
              <h2 className="text-2xl md:text-3xl font-semibold">Issues Found</h2>
              
              {errorFindings.length > 0 && (
                <Card className="p-6 border-destructive/20 bg-destructive/5">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <XCircle className="h-5 w-5 text-destructive" />
                    Errors ({errorFindings.length})
                  </h3>
                  <div className="space-y-3">
                    {errorFindings.map((finding, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3"
                        data-testid={`finding-error-${idx}`}
                      >
                        <XCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                        <p className="text-base leading-relaxed">{finding.message}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}

              {warningFindings.length > 0 && (
                <Card className="p-6 border-chart-4/20 bg-chart-4/5">
                  <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                    <AlertTriangle className="h-5 w-5 text-chart-4" />
                    Warnings ({warningFindings.length})
                  </h3>
                  <div className="space-y-3">
                    {warningFindings.map((finding, idx) => (
                      <div
                        key={idx}
                        className="flex items-start gap-3"
                        data-testid={`finding-warning-${idx}`}
                      >
                        <AlertTriangle className="h-5 w-5 text-chart-4 flex-shrink-0 mt-0.5" />
                        <p className="text-base leading-relaxed">{finding.message}</p>
                      </div>
                    ))}
                  </div>
                </Card>
              )}
            </div>
          )}

          {/* Details Section */}
          <div className="space-y-6 mb-8">
            <h2 className="text-2xl md:text-3xl font-semibold">Details We Found</h2>

            <div className="grid gap-6 lg:grid-cols-2">
              {/* Entity ID */}
              <Card className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Globe className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-2">
                      Entity ID
                    </h3>
                    {result.entityId ? (
                      <p
                        className="text-base font-mono break-all"
                        data-testid="text-entity-id"
                      >
                        {result.entityId}
                      </p>
                    ) : (
                      <p className="text-base text-muted-foreground">Not found</p>
                    )}
                  </div>
                </div>
              </Card>

              {/* Certificate */}
              <Card className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <Key className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-2">
                      X.509 Certificate{certificates.length > 1 ? 's' : ''}
                    </h3>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        {certificate.present ? (
                          <>
                            <CheckCircle className="h-4 w-4 text-chart-2" />
                            <span className="text-base" data-testid="text-certificate-present">
                              {certificates.length > 1 
                                ? `${certificates.length} certificates found`
                                : 'Certificate found'}
                            </span>
                          </>
                        ) : (
                          <>
                            <XCircle className="h-4 w-4 text-destructive" />
                            <span className="text-base" data-testid="text-certificate-missing">
                              No certificate
                            </span>
                          </>
                        )}
                      </div>
                      
                      {certificates.length > 0 ? (
                        <div className="space-y-4 mt-4">
                          {certificates.map((cert, idx) => (
                            <div key={idx} className="border-l-2 border-primary/20 pl-4 space-y-1">
                              {cert.use && (
                                <div className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                                  {cert.use}
                                </div>
                              )}
                              <div className="text-sm space-y-1">
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-muted-foreground">Valid from:</span>
                                  <span className="font-mono">{cert.notBefore}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                  <Calendar className="h-3 w-3 text-muted-foreground" />
                                  <span className="text-muted-foreground">Valid until:</span>
                                  <span className="font-mono">{cert.notAfter}</span>
                                </div>
                                <Badge
                                  variant={
                                    cert.expirationStatus === "valid"
                                      ? "default"
                                      : cert.expirationStatus === "expiring-soon"
                                      ? "secondary"
                                      : "destructive"
                                  }
                                  className="mt-2"
                                >
                                  {cert.expirationStatus === "valid"
                                    ? "Valid"
                                    : cert.expirationStatus === "expiring-soon"
                                    ? "Expiring Soon"
                                    : cert.expirationStatus === "expired"
                                    ? "Expired"
                                    : "Unknown"}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : certificate.present && certificates.length === 0 ? (
                        <p className="text-sm text-muted-foreground mt-2">
                          Expiration could not be determined from metadata
                        </p>
                      ) : null}
                    </div>
                  </div>
                </div>
              </Card>
            </div>

            {/* ACS Endpoints */}
            <Card className="p-6">
              <div className="flex items-start gap-3 mb-4">
                <Shield className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-2">
                    Assertion Consumer Service (ACS) Endpoints
                  </h3>
                  {acsEndpoints.length > 0 ? (
                    <div className="space-y-4">
                      {acsEndpoints.map((acs, idx) => (
                        <div
                          key={idx}
                          className="border-l-2 border-primary/20 pl-4 space-y-1"
                          data-testid={`acs-endpoint-${idx}`}
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
                              Index {acs.index ?? idx}
                            </span>
                            {acs.isDefault && (
                              <Badge variant="default" className="text-xs">
                                Default
                              </Badge>
                            )}
                          </div>
                          <p className="text-base font-mono break-all">{acs.location}</p>
                          <p className="text-sm text-muted-foreground">{acs.binding}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-base text-muted-foreground">No ACS endpoints found</p>
                  )}
                </div>
              </div>
            </Card>

            {/* Logout Endpoints */}
            {logoutEndpoints.length > 0 && (
              <Card className="p-6">
                <div className="flex items-start gap-3 mb-4">
                  <LogOut className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h3 className="text-sm font-medium uppercase tracking-wide text-muted-foreground mb-2">
                      Single Logout Service Endpoints
                    </h3>
                    <div className="space-y-4">
                      {logoutEndpoints.map((logout, idx) => (
                        <div
                          key={idx}
                          className="border-l-2 border-primary/20 pl-4 space-y-1"
                          data-testid={`logout-endpoint-${idx}`}
                        >
                          <p className="text-base font-mono break-all">{logout.location}</p>
                          <p className="text-sm text-muted-foreground">{logout.binding}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>

          {/* PDF Download Feature */}
          <div className="space-y-4">
            {paidSessionId ? (
              <Card className="p-6 border-chart-2/20 bg-chart-2/5">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-chart-2/10">
                      <CheckCircle className="h-6 w-6 text-chart-2" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">
                        Audit Report Ready
                      </h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-2">
                        Your signed validation report is generated with an ID and integrity hash. 
                        This is suitable for onboarding tickets, vendor assessments, and compliance evidence.
                      </p>
                      <p className="text-xs text-muted-foreground italic">
                        Includes report ID, cryptographic hash, and remediation guidance.
                      </p>
                    </div>
                  </div>
                  <Button
                    onClick={() => downloadPdfMutation.mutate()}
                    variant="default"
                    className="whitespace-nowrap"
                    disabled={downloadPdfMutation.isPending}
                    data-testid="button-download-pdf"
                  >
                    {downloadPdfMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Download PDF
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            ) : (
              <Card className="p-6 border-primary/20 bg-primary/5">
                <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <FileText className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">Professional Audit Report</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed mb-3">
                        Download a detailed PDF report for sharing with clients or compliance teams
                      </p>
                      <div className="flex items-baseline gap-2">
                        <span className="text-3xl font-bold">$2.99</span>
                        <span className="text-sm text-muted-foreground">one-time payment</span>
                      </div>
                      <ul className="mt-3 space-y-1 text-sm text-muted-foreground">
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-chart-2" />
                          Professional formatting and branding
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-chart-2" />
                          Complete validation details and findings
                        </li>
                        <li className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-chart-2" />
                          Instant download after payment
                        </li>
                      </ul>
                    </div>
                  </div>
                  <Button
                    onClick={() => createCheckoutMutation.mutate()}
                    variant="default"
                    size="lg"
                    className="whitespace-nowrap"
                    disabled={createCheckoutMutation.isPending}
                    data-testid="button-purchase-pdf"
                  >
                    {createCheckoutMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Loading...
                      </>
                    ) : (
                      <>
                        <Download className="mr-2 h-4 w-4" />
                        Purchase Report
                      </>
                    )}
                  </Button>
                </div>
              </Card>
            )}

            {/* Future Pro Features Promo */}
            <Card className="p-6 border-muted">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="p-2 rounded-lg bg-muted">
                    <Sparkles className="h-5 w-5 text-muted-foreground" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="text-base font-semibold">Coming Soon</h4>
                      <Badge variant="secondary" className="text-xs uppercase tracking-wider">
                        Pro
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      Bulk validation, CI integration, JSON export, team workspace
                    </p>
                  </div>
                </div>
                <Button
                  onClick={() => setIsProModalOpen(true)}
                  variant="outline"
                  className="whitespace-nowrap"
                  data-testid="button-early-access"
                >
                  Get Early Access
                </Button>
              </div>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
      <ProModal isOpen={isProModalOpen} onClose={() => setIsProModalOpen(false)} />
    </div>
  );
}
