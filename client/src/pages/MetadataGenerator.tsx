import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, CheckCircle2, Mail } from "lucide-react";
import { trackEvent } from "@/lib/analytics";

interface MetadataFormData {
  entityId: string;
  acsUrl: string;
  certificate: string;
  nameIdFormat: string;
  acsBinding: string;
  contactEmail: string;
}

function generateMetadata(formData: MetadataFormData): string {
  // Strip PEM headers/footers and whitespace from certificate
  const certContent = formData.certificate
    .replace(/-----BEGIN CERTIFICATE-----/g, '')
    .replace(/-----END CERTIFICATE-----/g, '')
    .replace(/\s+/g, '');

  const contactPerson = formData.contactEmail.trim() 
    ? `
    <ContactPerson contactType="technical">
      <EmailAddress>${formData.contactEmail}</EmailAddress>
    </ContactPerson>`
    : '';

  return `<?xml version="1.0" encoding="UTF-8"?>
<EntityDescriptor xmlns="urn:oasis:names:tc:SAML:2.0:metadata" entityID="${formData.entityId}">
  <SPSSODescriptor protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol" AuthnRequestsSigned="false" WantAssertionsSigned="true">
    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>${certContent}</X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>
    <NameIDFormat>${formData.nameIdFormat}</NameIDFormat>
    <AssertionConsumerService Binding="${formData.acsBinding}" Location="${formData.acsUrl}" index="1" isDefault="true"/>
  </SPSSODescriptor>${contactPerson}
</EntityDescriptor>`;
}

export default function MetadataGenerator() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [generatedXml, setGeneratedXml] = useState("");
  const [formData, setFormData] = useState<MetadataFormData>({
    entityId: "",
    acsUrl: "",
    certificate: "",
    nameIdFormat: "urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress",
    acsBinding: "urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST",
    contactEmail: "",
  });

  useEffect(() => {
    document.title = "SAML Metadata Generator – Create SP Metadata XML Instantly | samlcheck.com";
  }, []);

  const handleInputChange = (field: keyof MetadataFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.entityId.trim()) {
      toast({
        title: "Validation Error",
        description: "EntityID is required",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.acsUrl.trim()) {
      toast({
        title: "Validation Error",
        description: "ACS URL is required",
        variant: "destructive",
      });
      return;
    }
    
    if (!formData.certificate.trim()) {
      toast({
        title: "Validation Error",
        description: "X.509 Certificate is required",
        variant: "destructive",
      });
      return;
    }

    const xml = generateMetadata(formData);
    setGeneratedXml(xml);
    
    trackEvent('generate_metadata', 'generator', 'metadata_created');
    
    toast({
      title: "Metadata Generated",
      description: "Your SAML metadata XML is ready",
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedXml);
      trackEvent('copy_metadata', 'generator', 'copy_to_clipboard');
      toast({
        title: "Copied to clipboard",
        description: "XML metadata has been copied",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Please select and copy manually",
        variant: "destructive",
      });
    }
  };

  const handleDownload = () => {
    const blob = new Blob([generatedXml], { type: "text/xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "saml-metadata.xml";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    trackEvent('download_metadata', 'generator', 'download_xml');
    
    toast({
      title: "Downloaded",
      description: "saml-metadata.xml has been downloaded",
    });
  };

  const handleValidate = () => {
    // Store XML in sessionStorage and navigate to home with paste tab active
    sessionStorage.setItem("pastedXml", generatedXml);
    setLocation("/?tab=paste");
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2" data-testid="heading-generator">
            SAML Metadata Generator
          </h1>
          <p className="text-muted-foreground" data-testid="text-intro">
            This builds a SAML Service Provider metadata file for use with IdPs like Okta, Azure AD, ADFS, or Ping. 
            Fill in your details, generate the XML, and validate it before uploading.
          </p>
        </div>

        {/* Two Column Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left Column - Form */}
          <Card>
            <CardHeader>
              <CardTitle>Configuration</CardTitle>
              <CardDescription>Enter your Service Provider details</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="entityId">EntityID *</Label>
                  <Input
                    id="entityId"
                    data-testid="input-entity-id"
                    placeholder="https://your-app.com/saml/metadata"
                    value={formData.entityId}
                    onChange={(e) => handleInputChange("entityId", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="acsUrl">ACS URL *</Label>
                  <Input
                    id="acsUrl"
                    data-testid="input-acs-url"
                    placeholder="https://your-app.com/saml/acs"
                    value={formData.acsUrl}
                    onChange={(e) => handleInputChange("acsUrl", e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="certificate">X.509 Certificate (PEM) *</Label>
                  <Textarea
                    id="certificate"
                    data-testid="input-certificate"
                    placeholder="-----BEGIN CERTIFICATE-----&#10;MIIDXTCCAkWgAwIBAgIJAL...&#10;-----END CERTIFICATE-----"
                    value={formData.certificate}
                    onChange={(e) => handleInputChange("certificate", e.target.value)}
                    rows={6}
                    className="font-mono text-sm"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="nameIdFormat">NameID Format</Label>
                  <Select 
                    value={formData.nameIdFormat} 
                    onValueChange={(value) => handleInputChange("nameIdFormat", value)}
                  >
                    <SelectTrigger id="nameIdFormat" data-testid="select-nameid-format">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress">
                        emailAddress
                      </SelectItem>
                      <SelectItem value="urn:oasis:names:tc:SAML:2.0:nameid-format:persistent">
                        persistent
                      </SelectItem>
                      <SelectItem value="urn:oasis:names:tc:SAML:2.0:nameid-format:transient">
                        transient
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="acsBinding">Binding for ACS</Label>
                  <Select 
                    value={formData.acsBinding} 
                    onValueChange={(value) => handleInputChange("acsBinding", value)}
                  >
                    <SelectTrigger id="acsBinding" data-testid="select-acs-binding">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST">
                        HTTP-POST
                      </SelectItem>
                      <SelectItem value="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-Redirect">
                        HTTP-Redirect
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="contactEmail">Contact Email (Optional)</Label>
                  <Input
                    id="contactEmail"
                    data-testid="input-contact-email"
                    type="email"
                    placeholder="admin@your-app.com"
                    value={formData.contactEmail}
                    onChange={(e) => handleInputChange("contactEmail", e.target.value)}
                  />
                </div>

                <Button 
                  type="submit" 
                  className="w-full" 
                  size="lg"
                  data-testid="button-generate"
                >
                  Generate Metadata
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Right Column - Output */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Generated XML</CardTitle>
                <CardDescription>Your SAML Service Provider metadata</CardDescription>
              </CardHeader>
              <CardContent>
                {generatedXml ? (
                  <>
                    <Textarea
                      readOnly
                      value={generatedXml}
                      rows={16}
                      className="font-mono text-sm mb-4"
                      data-testid="output-xml"
                    />
                    <div className="flex flex-wrap gap-2">
                      <Button 
                        onClick={handleCopy} 
                        variant="outline"
                        data-testid="button-copy"
                      >
                        <Copy className="w-4 h-4 mr-2" />
                        Copy
                      </Button>
                      <Button 
                        onClick={handleDownload} 
                        variant="outline"
                        data-testid="button-download"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        Download
                      </Button>
                      <Button 
                        onClick={handleValidate}
                        data-testid="button-validate"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2" />
                        Validate this metadata
                      </Button>
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    Fill out the form and click "Generate Metadata" to create your XML
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Upsell Box */}
            {generatedXml && (
              <Card className="border-primary/20 bg-primary/5">
                <CardHeader>
                  <CardTitle className="text-lg">Coming Soon: SAMLCheck Pro</CardTitle>
                  <CardDescription>
                    Monitor certificate expiry and auto-regenerate metadata. Join the waitlist.
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button 
                    variant="outline" 
                    asChild
                    data-testid="button-waitlist"
                  >
                    <a href="mailto:hello@samlcheck.com?subject=SAMLCheck Pro Waitlist">
                      <Mail className="w-4 h-4 mr-2" />
                      Join Waitlist
                    </a>
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
