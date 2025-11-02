import { useEffect } from "react";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle2, AlertCircle } from "lucide-react";

export default function SamlValidationGuide() {
  useEffect(() => {
    const previousTitle = document.title;

    const metaDescription = document.querySelector('meta[name="description"]');
    const prevMetaDescription = metaDescription?.getAttribute("content");
    const hadMetaDescriptionAttr = metaDescription ? metaDescription.hasAttribute("content") : false;

    const ogTitle = document.querySelector('meta[property="og:title"]');
    const prevOgTitle = ogTitle?.getAttribute("content");
    const hadOgTitleAttr = ogTitle ? ogTitle.hasAttribute("content") : false;

    const ogDescription = document.querySelector('meta[property="og:description"]');
    const prevOgDescription = ogDescription?.getAttribute("content");
    const hadOgDescriptionAttr = ogDescription ? ogDescription.hasAttribute("content") : false;

    const ogUrl = document.querySelector('meta[property="og:url"]');
    const prevOgUrl = ogUrl?.getAttribute("content");
    const hadOgUrlAttr = ogUrl ? ogUrl.hasAttribute("content") : false;

    const ogType = document.querySelector('meta[property="og:type"]');
    const prevOgType = ogType?.getAttribute("content");
    const hadOgTypeAttr = ogType ? ogType.hasAttribute("content") : false;

    const twitterCard = document.querySelector('meta[name="twitter:card"]');
    const prevTwitterCard = twitterCard?.getAttribute("content");
    const hadTwitterCardAttr = twitterCard ? twitterCard.hasAttribute("content") : false;

    const twitterTitle = document.querySelector('meta[name="twitter:title"]');
    const prevTwitterTitle = twitterTitle?.getAttribute("content");
    const hadTwitterTitleAttr = twitterTitle ? twitterTitle.hasAttribute("content") : false;

    const twitterDescription = document.querySelector('meta[name="twitter:description"]');
    const prevTwitterDescription = twitterDescription?.getAttribute("content");
    const hadTwitterDescriptionAttr = twitterDescription ? twitterDescription.hasAttribute("content") : false;

    const existingScriptTag = document.querySelector('script[type="application/ld+json"]');
    const prevScriptContent = existingScriptTag?.textContent;
    const createdNewScript = !existingScriptTag;

    document.title = "How to Validate a SAML Metadata File (Step-by-Step) | samlcheck.com";

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Learn how to validate a SAML metadata XML file before enabling SSO. Check ACS URLs, certificates, bindings, and NameID format using the SAMLCheck validator."
      );
    }

    if (ogTitle) {
      ogTitle.setAttribute("content", "How to Validate a SAML Metadata File (Step-by-Step)");
    }

    if (ogDescription) {
      ogDescription.setAttribute(
        "content",
        "Before you turn on SSO, validate your SAML metadata. This guide explains what to check: ACS URL, entityID, NameIDFormat, certificates, and bindings."
      );
    }

    if (ogUrl) {
      ogUrl.setAttribute("content", "https://www.samlcheck.com/saml-metadata-validation-guide");
    }

    if (ogType) {
      ogType.setAttribute("content", "article");
    }

    if (twitterCard) {
      twitterCard.setAttribute("content", "summary");
    }

    if (twitterTitle) {
      twitterTitle.setAttribute("content", "How to Validate a SAML Metadata File (Step-by-Step)");
    }

    if (twitterDescription) {
      twitterDescription.setAttribute(
        "content",
        "Use the SAMLCheck validator to verify your SAML metadata XML, catch expired certs, and prevent SSO outages."
      );
    }

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "headline": "How to Validate a SAML Metadata File (Step-by-Step)",
      "about": "SAML metadata validation, SSO setup, SAML configuration checking",
      "description": "Step-by-step guide for validating SAML metadata XML. Learn how to catch common issues like invalid ACS URLs, expired certificates, or missing NameID formats before enabling SSO.",
      "author": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "publisher": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "mainEntityOfPage": "https://www.samlcheck.com/saml-metadata-validation-guide",
      "url": "https://www.samlcheck.com/saml-metadata-validation-guide"
    };

    let scriptTag = document.querySelector('script[type="application/ld+json"]');
    if (!scriptTag) {
      scriptTag = document.createElement("script");
      scriptTag.setAttribute("type", "application/ld+json");
      document.head.appendChild(scriptTag);
    }
    scriptTag.textContent = JSON.stringify(structuredData);

    return () => {
      document.title = previousTitle;

      if (metaDescription) {
        if (hadMetaDescriptionAttr && prevMetaDescription != null) {
          metaDescription.setAttribute("content", prevMetaDescription);
        } else if (!hadMetaDescriptionAttr) {
          metaDescription.removeAttribute("content");
        }
      }
      if (ogTitle) {
        if (hadOgTitleAttr && prevOgTitle != null) {
          ogTitle.setAttribute("content", prevOgTitle);
        } else if (!hadOgTitleAttr) {
          ogTitle.removeAttribute("content");
        }
      }
      if (ogDescription) {
        if (hadOgDescriptionAttr && prevOgDescription != null) {
          ogDescription.setAttribute("content", prevOgDescription);
        } else if (!hadOgDescriptionAttr) {
          ogDescription.removeAttribute("content");
        }
      }
      if (ogUrl) {
        if (hadOgUrlAttr && prevOgUrl != null) {
          ogUrl.setAttribute("content", prevOgUrl);
        } else if (!hadOgUrlAttr) {
          ogUrl.removeAttribute("content");
        }
      }
      if (ogType) {
        if (hadOgTypeAttr && prevOgType != null) {
          ogType.setAttribute("content", prevOgType);
        } else if (!hadOgTypeAttr) {
          ogType.removeAttribute("content");
        }
      }
      if (twitterCard) {
        if (hadTwitterCardAttr && prevTwitterCard != null) {
          twitterCard.setAttribute("content", prevTwitterCard);
        } else if (!hadTwitterCardAttr) {
          twitterCard.removeAttribute("content");
        }
      }
      if (twitterTitle) {
        if (hadTwitterTitleAttr && prevTwitterTitle != null) {
          twitterTitle.setAttribute("content", prevTwitterTitle);
        } else if (!hadTwitterTitleAttr) {
          twitterTitle.removeAttribute("content");
        }
      }
      if (twitterDescription) {
        if (hadTwitterDescriptionAttr && prevTwitterDescription != null) {
          twitterDescription.setAttribute("content", prevTwitterDescription);
        } else if (!hadTwitterDescriptionAttr) {
          twitterDescription.removeAttribute("content");
        }
      }

      const currentScriptTag = document.querySelector('script[type="application/ld+json"]');
      if (currentScriptTag) {
        if (createdNewScript) {
          currentScriptTag.remove();
        } else if (prevScriptContent != null) {
          currentScriptTag.textContent = prevScriptContent;
        }
      }
    };
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1">
        <div className="max-w-4xl mx-auto px-4 py-12">
          <h1 className="text-4xl font-bold mb-6" data-testid="heading-validation-guide">
            How to Validate a SAML Metadata File (Step-by-Step)
          </h1>

          <p className="text-lg text-muted-foreground mb-4">
            Before you flip on SSO for your users, you should always validate the SAML metadata XML.
            One bad URL or expired certificate can break login for your entire company.
          </p>

          <p className="text-muted-foreground mb-8">
            This guide shows you how to check a SAML metadata file, what to look for,
            and how to fix common problems like invalid ACS URLs, wrong <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">entityID</code>,
            or missing <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">NameIDFormat</code>.
          </p>

          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">Need to validate metadata right now?</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                You can paste your metadata XML into the{" "}
                <Link href="/" className="text-primary hover:underline" data-testid="link-validator-cta-1">
                  SAML Metadata Validator
                </Link>{" "}
                on samlcheck.com and instantly get warnings about URLs, bindings, certificates, and NameID formats.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>1. Get your SAML metadata file</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                You'll usually get metadata from one of these places:
              </p>
              
              <ul className="space-y-2 list-disc list-inside text-muted-foreground">
                <li>
                  <strong className="text-foreground">Your app (Service Provider / SP)</strong>: You generate the SP metadata that describes your service.
                </li>
                <li>
                  <strong className="text-foreground">Your Identity Provider (IdP)</strong>: Okta, Azure AD, ADFS, Ping, etc. will provide IdP metadata for you to import.
                </li>
              </ul>

              <p className="text-muted-foreground">
                SP metadata tells the IdP: "Here's where to send login responses, here's my certificate, here's how I want NameID."
                IdP metadata tells you: "Here's where to send AuthnRequests, here's the cert we'll sign with."
              </p>

              <p className="text-muted-foreground">
                If you don't have SP metadata yet, you can generate it using the{" "}
                <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-1">
                  SAML Metadata Generator
                </Link>{" "}
                and then validate it before giving it to an IdP.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>2. Paste the metadata into a validator</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Open{" "}
                <Link href="/" className="text-primary hover:underline" data-testid="link-validator-cta-2">
                  the SAML Metadata Validator
                </Link>.
                Paste in the full XML that looks roughly like this:
              </p>

              <pre className="bg-slate-950 text-slate-50 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{`<EntityDescriptor
    xmlns="urn:oasis:names:tc:SAML:2.0:metadata"
    entityID="https://app.example.com/saml/sp">

  <SPSSODescriptor
      protocolSupportEnumeration="urn:oasis:names:tc:SAML:2.0:protocol"
      AuthnRequestsSigned="false"
      WantAssertionsSigned="true">

    <AssertionConsumerService
        Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
        Location="https://app.example.com/saml/acs"
        index="1"
        isDefault="true" />

    <NameIDFormat>
      urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress
    </NameIDFormat>

    <KeyDescriptor use="signing">
      <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
        <X509Data>
          <X509Certificate>
            MIID...etc...
          </X509Certificate>
        </X509Data>
      </KeyInfo>
    </KeyDescriptor>

  </SPSSODescriptor>
</EntityDescriptor>`}</code>
              </pre>

              <p className="text-muted-foreground">
                When you run validation, you should see something like:
              </p>

              <ul className="space-y-2 list-disc list-inside text-muted-foreground">
                <li><strong className="text-foreground">Valid XML structure</strong>: The parser could read it.</li>
                <li><strong className="text-foreground">ACS URL present</strong>: The AssertionConsumerService Location is set.</li>
                <li><strong className="text-foreground">Certificate found</strong>: There is an <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">X509Certificate</code> block.</li>
                <li><strong className="text-foreground">NameIDFormat present</strong>: It's clear how the user identifier is sent (email, persistent, etc.).</li>
              </ul>

              <Card className="mt-6 border-l-4 border-l-primary bg-primary/5">
                <CardContent className="pt-6">
                  <p className="text-sm">
                    <strong>Try it yourself:</strong><br />
                    Paste your XML into the{" "}
                    <Link href="/" className="text-primary hover:underline" data-testid="link-validator-cta-3">
                      SAML Metadata Validator
                    </Link>{" "}
                    now. If you see red or yellow warnings, fix those before you give the file to an IdP or before you enable SSO for real users.
                  </p>
                </CardContent>
              </Card>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>3. Review the important fields</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold mb-2">AssertionConsumerService (ACS) URL</h3>
                <p className="text-muted-foreground mb-2">
                  This is where the Identity Provider will POST the SAML response after a successful login.
                  If this URL is wrong, users will authenticate successfully… and still not get signed in.
                </p>
                <p className="text-muted-foreground mb-2">Check that it:</p>
                <ul className="space-y-1.5 list-disc list-inside text-muted-foreground ml-4">
                  <li>Matches what your app is actually expecting</li>
                  <li>Is HTTPS, not HTTP</li>
                  <li>Is not pointing at localhost or a dev tunnel, unless this is intended for testing only</li>
                </ul>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">entityID</h3>
                <p className="text-muted-foreground mb-2">
                  The <code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">entityID</code> is the unique identifier for your Service Provider.
                  The Identity Provider will often treat this as the "audience" it's issuing assertions for.
                </p>
                <p className="text-muted-foreground">
                  If your entityID in metadata doesn't match what's configured on the IdP side, you'll get
                  errors like "Audience mismatch" or "Invalid Recipient."
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">NameIDFormat</h3>
                <p className="text-muted-foreground mb-2">
                  This tells the IdP what identifier to send for the user. Common values:
                </p>
                <ul className="space-y-1.5 list-disc list-inside text-muted-foreground ml-4">
                  <li><code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</code> (send their email)</li>
                  <li><code className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono">urn:oasis:names:tc:SAML:2.0:nameid-format:persistent</code> (stable opaque ID)</li>
                </ul>
                <p className="text-muted-foreground mt-2">
                  If your app expects an email but the IdP sends a random persistent GUID, login may "succeed"
                  but your app won't know what account to attach it to.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold mb-2">Certificate / KeyDescriptor</h3>
                <p className="text-muted-foreground mb-2">
                  The certificate in your metadata is how trust is established.
                  Many IdPs will refuse to send assertions if the cert is expired, missing, or different from what they expect.
                </p>
                <p className="text-muted-foreground mb-2">You want to confirm:</p>
                <ul className="space-y-1.5 list-disc list-inside text-muted-foreground ml-4">
                  <li>The certificate is present</li>
                  <li>The certificate is not expired</li>
                  <li>The certificate actually matches the one you control</li>
                </ul>
              </div>

              <Card className="bg-muted/50">
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <AlertCircle className="h-5 w-5 text-yellow-600" />
                    Checklist: If validation shows errors
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li><strong className="text-foreground">ACS URL mismatch?</strong> Update your AssertionConsumerService Location to the correct login callback URL for your app.</li>
                    <li><strong className="text-foreground">Missing NameIDFormat?</strong> Add one that your app understands (usually an email-based format).</li>
                    <li><strong className="text-foreground">Expired certificate?</strong> Replace the <code className="bg-muted px-1.5 py-0.5 rounded font-mono">X509Certificate</code> block with a fresh public cert.</li>
                    <li><strong className="text-foreground">HTTP binding mismatch?</strong> Make sure your Binding matches what the IdP supports: most modern setups = HTTP-POST.</li>
                  </ul>
                </CardContent>
              </Card>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>4. Fix, regenerate, and re-validate</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">You basically want this loop:</p>

              <ol className="space-y-1.5 list-decimal list-inside text-muted-foreground ml-4">
                <li>Generate or edit metadata</li>
                <li>Validate it</li>
                <li>Fix anything red/yellow</li>
                <li>Validate one more time</li>
              </ol>

              <p className="text-muted-foreground">
                For generating clean Service Provider metadata, you don't have to hand-write XML.
                You can use the{" "}
                <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-2">
                  SAML Metadata Generator
                </Link>{" "}
                to build SP metadata from form fields (ACS URL, EntityID, certificate, NameID format, etc.)
                and then immediately run that through the validator.
              </p>

              <p className="text-muted-foreground">
                This workflow removes all the "Why is SSO broken?" guessing when you hand your file to an enterprise customer or upload it into Okta.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>5. Before you enable SSO for real users</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Here's the safe checklist you should hit before you toggle SSO on in production:
              </p>

              <ul className="space-y-1.5 list-disc list-inside text-muted-foreground ml-4">
                <li>Does the ACS URL in metadata match your actual login callback endpoint?</li>
                <li>Is the certificate current and not about to expire?</li>
                <li>Does the NameID format match what your app expects?</li>
                <li>Did you confirm HTTPS everywhere?</li>
                <li>Did you re-run validation after changes?</li>
              </ul>

              <p className="text-muted-foreground">
                This is the difference between "SSO worked first try" and "we woke up to a flood of tickets."
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8 border-primary/20 bg-primary/5">
            <CardHeader>
              <CardTitle className="text-lg">Validate now, not during the outage</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                Paste your metadata into the{" "}
                <Link href="/" className="text-primary hover:underline" data-testid="link-validator-cta-4">
                  SAML Metadata Validator
                </Link>{" "}
                and fix issues before you flip the switch.
              </p>
              <p className="text-muted-foreground">
                You can also generate new SP metadata at{" "}
                <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-3">
                  /saml-metadata-generator
                </Link>{" "}
                if you need a clean file.
              </p>
            </CardContent>
          </Card>

          <Card className="mb-8">
            <CardHeader>
              <CardTitle>6. Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-muted-foreground">
                SAML metadata is the contract between your app (Service Provider) and the Identity Provider.
                If that contract is wrong — wrong ACS URL, wrong entityID, expired cert — SSO will fail.
              </p>

              <p className="text-muted-foreground">
                The safest rollout path is:
                generate metadata → validate it → fix → validate again → then hand it to the IdP.
              </p>

              <p className="text-muted-foreground">
                You can handle that flow with two free tools:
                the{" "}
                <Link href="/" className="text-primary hover:underline" data-testid="link-validator-final">
                  SAML Metadata Validator
                </Link>{" "}
                and the{" "}
                <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-final">
                  SAML Metadata Generator
                </Link>.
              </p>
            </CardContent>
          </Card>
        </div>
      </main>

      <Footer />
    </div>
  );
}
