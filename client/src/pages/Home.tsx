import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { CloudUpload, FileCode, ArrowRight, Loader2, Key } from "lucide-react";
import { Header } from "@/components/Header";
import { Link } from "wouter";
import { Footer } from "@/components/Footer";
import { SecurityNotice } from "@/components/SecurityNotice";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { ValidationResult } from "@shared/schema";
import { trackEvent } from "@/lib/analytics";

export default function Home() {
  const [, setLocation] = useLocation();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [xmlText, setXmlText] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("upload");
  const { toast } = useToast();

  // Clear any previous validation results to ensure fresh validation
  // Check if we have pasted XML from the generator
  useEffect(() => {
    sessionStorage.removeItem("validationResult");
    
    // Check for XML from metadata generator
    const pastedXml = sessionStorage.getItem("pastedXml");
    if (pastedXml) {
      setXmlText(pastedXml);
      setActiveTab("paste");
      sessionStorage.removeItem("pastedXml");
    }
    
    // Check URL params for tab selection
    const params = new URLSearchParams(window.location.search);
    const tab = params.get("tab");
    if (tab === "paste") {
      setActiveTab("paste");
    }
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (!file.name.endsWith('.xml')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an XML file",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) {
      if (!file.name.endsWith('.xml')) {
        toast({
          title: "Invalid file type",
          description: "Please upload an XML file",
          variant: "destructive",
        });
        return;
      }
      setSelectedFile(file);
      setActiveTab("upload");
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const validateMutation = useMutation({
    mutationFn: async () => {
      if (activeTab === "paste") {
        const trimmedXml = xmlText.trim();
        if (!trimmedXml) {
          throw new Error("Please provide XML content to validate");
        }
        const response = await apiRequest("POST", "/api/validate", { xml: trimmedXml });
        const result = await response.json() as ValidationResult;
        return result;
      } else if (activeTab === "upload" && selectedFile) {
        // Use FormData for file upload to maintain multipart/form-data support
        const formData = new FormData();
        formData.append("file", selectedFile);

        // SECURITY: Get CSRF token - REQUIRED for session-based requests
        // If token fetch fails, abort the request (don't proceed without protection)
        const tokenRes = await fetch("/api/csrf-token", { credentials: "include" });
        if (!tokenRes.ok) {
          throw new Error("Failed to fetch CSRF token. Please try again.");
        }
        const tokenData = await tokenRes.json();
        const csrfToken = tokenData.csrfToken;
        
        if (!csrfToken) {
          throw new Error("Invalid CSRF token received. Please refresh and try again.");
        }
        
        const response = await fetch("/api/validate", {
          method: "POST",
          headers: {
            "X-CSRF-Token": csrfToken,
          },
          body: formData,
          credentials: "include",
        });

        if (!response.ok) {
          const error = await response.json().catch(() => ({ message: "Validation failed" }));
          throw new Error(error.message || "Validation failed");
        }

        return response.json() as Promise<ValidationResult>;
      }
      
      throw new Error("No content to validate");
    },
    onSuccess: (result) => {
      trackEvent('validate_metadata', 'validation', activeTab === 'upload' ? 'file_upload' : 'paste_xml');
      sessionStorage.setItem("validationResult", JSON.stringify(result));
      setLocation("/results");
    },
    onError: (error: Error) => {
      toast({
        title: "Validation Error",
        description: error.message || "An error occurred during validation",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = () => {
    if (activeTab === "upload" && !selectedFile) {
      toast({
        title: "No file selected",
        description: "Please select an XML file to validate",
        variant: "destructive",
      });
      return;
    }

    if (activeTab === "paste" && !xmlText.trim()) {
      toast({
        title: "No XML provided",
        description: "Please paste XML content to validate",
        variant: "destructive",
      });
      return;
    }

    validateMutation.mutate();
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              SAMLCheck
            </h1>
            <p className="text-lg text-muted-foreground mb-6 leading-relaxed">
              Validate SAML metadata XML files securely with instant feedback
            </p>
            <div className="flex justify-center">
              <SecurityNotice />
            </div>
          </div>

          <Card className="p-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-2 mb-6">
                <TabsTrigger value="upload" data-testid="tab-upload">
                  <CloudUpload className="h-4 w-4 mr-2" />
                  Upload File
                </TabsTrigger>
                <TabsTrigger value="paste" data-testid="tab-paste">
                  <FileCode className="h-4 w-4 mr-2" />
                  Paste XML
                </TabsTrigger>
              </TabsList>

              <TabsContent value="upload" className="space-y-4">
                <div
                  onDrop={handleDrop}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  className={`
                    relative min-h-48 border-2 border-dashed rounded-lg
                    flex flex-col items-center justify-center gap-4 p-8
                    transition-all duration-200 hover-elevate
                    ${isDragging ? 'border-primary bg-primary/5 scale-[1.02]' : 'border-border'}
                  `}
                  data-testid="dropzone-upload"
                >
                  <input
                    type="file"
                    accept=".xml"
                    onChange={handleFileChange}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    data-testid="input-file"
                  />
                  <CloudUpload className="h-12 w-12 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-base font-medium mb-1">
                      {selectedFile ? selectedFile.name : "Drop your SAML metadata file here"}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {selectedFile ? `${(selectedFile.size / 1024).toFixed(1)} KB` : "or click to browse"}
                    </p>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Accepts .xml files only
                  </p>
                </div>
                {selectedFile && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedFile(null)}
                    data-testid="button-remove-file"
                  >
                    Remove File
                  </Button>
                )}
              </TabsContent>

              <TabsContent value="paste" className="space-y-4">
                <div className="space-y-2">
                  <Textarea
                    value={xmlText}
                    onChange={(e) => setXmlText(e.target.value)}
                    placeholder="<EntityDescriptor xmlns='urn:oasis:names:tc:SAML:2.0:metadata' entityID='https://your-idp.com'>&#10;  ...&#10;</EntityDescriptor>"
                    className="min-h-64 font-mono text-sm resize-y"
                    data-testid="textarea-xml"
                  />
                  <p className="text-xs text-muted-foreground">
                    Paste your SAML metadata XML content above
                  </p>
                </div>
              </TabsContent>
            </Tabs>

            <div className="mt-6 pt-6 border-t">
              <Button
                onClick={handleSubmit}
                className="w-full md:w-auto px-8 py-4 text-lg font-semibold"
                size="lg"
                disabled={validateMutation.isPending}
                data-testid="button-validate"
              >
                {validateMutation.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                    Validating...
                  </>
                ) : (
                  <>
                    Validate Metadata
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
            </div>
          </Card>

          {/* API Access Callout */}
          <Card className="p-6 mt-8 border-primary/20 bg-primary/5">
            <div className="flex items-start gap-4">
              <div className="p-2 rounded-lg bg-primary/10">
                <Key className="h-5 w-5 text-primary" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-base mb-1">Need programmatic access?</h3>
                <p className="text-sm text-muted-foreground mb-3">
                  Sign in to get free API access for validation and metadata generation with 50 requests/month
                </p>
                <Link href="/dashboard">
                  <Button variant="outline" size="sm" data-testid="button-api-access-cta">
                    View API Documentation
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
