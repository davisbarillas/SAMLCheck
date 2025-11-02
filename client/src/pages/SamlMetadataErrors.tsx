import { useEffect } from "react";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink, AlertCircle, CheckCircle } from "lucide-react";

export default function SamlMetadataErrors() {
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

    document.title = "Common SAML Metadata Errors (and How to Fix Them) | samlcheck.com";

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "Getting SSO errors? See the most common SAML metadata XML problems, why they happen, and exactly how to fix them — including ACS URL issues, expired certificates, and missing NameID formats."
      );
    }

    if (ogTitle) {
      ogTitle.setAttribute("content", "Common SAML Metadata Errors (and How to Fix Them)");
    }

    if (ogDescription) {
      ogDescription.setAttribute(
        "content",
        "Invalid ACS URL, expired cert, NameIDFormat missing, or metadata won't parse? Here's what those SAML metadata errors mean and how to fix them fast."
      );
    }

    if (ogUrl) {
      ogUrl.setAttribute("content", "https://www.samlcheck.com/common-saml-metadata-errors");
    }

    if (ogType) {
      ogType.setAttribute("content", "article");
    }

    if (twitterCard) {
      twitterCard.setAttribute("content", "summary");
    }

    if (twitterTitle) {
      twitterTitle.setAttribute("content", "Common SAML Metadata Errors (and How to Fix Them)");
    }

    if (twitterDescription) {
      twitterDescription.setAttribute(
        "content",
        "Troubleshoot SAML metadata issues before you enable SSO. Learn fixes for ACS URL mismatch, cert problems, NameIDFormat, and more."
      );
    }

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "headline": "Common SAML Metadata Errors (and How to Fix Them)",
      "about": "SAML metadata errors, SSO troubleshooting, certificate issues, ACS URL mismatch",
      "description": "A practical guide to the most common SAML metadata XML errors: invalid ACS URL, missing NameIDFormat, expired X509 certificate, wrong entityID, and malformed XML.",
      "author": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "publisher": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "mainEntityOfPage": "https://www.samlcheck.com/common-saml-metadata-errors",
      "url": "https://www.samlcheck.com/common-saml-metadata-errors"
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
        <article className="max-w-4xl mx-auto px-4 md:px-6 lg:px-8 py-16 md:py-24">
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6" data-testid="heading-errors">
            Common SAML Metadata Errors (and How to Fix Them)
          </h1>

          <div className="prose prose-slate dark:prose-invert max-w-none">
            <p className="text-lg text-foreground leading-relaxed mb-6">
              SSO breaks for boring reasons.
              A missing attribute in your SAML metadata.
              A typo in an ACS URL.
              A certificate that quietly expired six months ago.
            </p>

            <p className="text-lg text-foreground leading-relaxed mb-8">
              The good news: most SAML metadata errors are fixable in minutes once you know what you're looking at.
              This page walks through the most common problems, what they actually mean,
              and how to fix them without tearing apart your entire SSO setup.
            </p>

            <Card className="mb-8 bg-card">
              <CardHeader>
                <CardTitle className="text-xl">Quick option: validate before guessing</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  Instead of trying to visually diff XML,
                  paste your file into the SAML Metadata Validator on samlcheck.com.
                  It will highlight issues like bad AssertionConsumerService URLs,
                  missing <code className="bg-muted px-2 py-1 rounded text-sm">NameIDFormat</code>,
                  or expired certificates — instantly.
                </p>
                <Link href="/">
                  <Button data-testid="link-validator-cta-1">
                    Go to SAML Metadata Validator
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Error #1: Invalid or Missing AssertionConsumerService (ACS) URL</h2>

            <div className="border-l-4 border-destructive bg-destructive/10 p-4 rounded-md mb-4">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive mb-2">Example message:</p>
                  <code className="bg-muted px-2 py-1 rounded text-sm block mb-1">Unable to find AssertionConsumerService URL</code>
                  <code className="bg-muted px-2 py-1 rounded text-sm block">Invalid AssertionConsumerService Location</code>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-4">
              The <code className="bg-muted px-2 py-1 rounded text-sm">AssertionConsumerService</code> element tells the Identity Provider
              where to send the user after they log in.
              If it's missing or wrong, people will "log in successfully" — and still never reach your app session.
            </p>

            <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-6 rounded-lg overflow-x-auto mb-6 text-sm leading-relaxed">
{`<AssertionConsumerService
    Binding="urn:oasis:names:tc:SAML:2.0:bindings:HTTP-POST"
    Location="https://app.example.com/saml/acs"
    index="1"
    isDefault="true" />`}
            </pre>

            <div className="border-l-4 border-green-600 bg-green-50 dark:bg-green-950/20 p-4 rounded-md mb-6">
              <div className="flex gap-2">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-100 mb-2">Fix:</p>
                  <p className="text-green-900 dark:text-green-100">
                    Make sure the <code className="bg-muted px-2 py-1 rounded text-sm">Location</code> is the exact HTTPS callback endpoint your app is listening on for SAML responses.
                    No localhost unless you're explicitly testing.
                    No typos. No http://.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-8">
              After updating the URL, re-run validation with the{" "}
              <Link href="/" className="text-primary hover:underline" data-testid="link-validator-inline-1">SAML Metadata Validator</Link>
              {" "}to confirm it's recognized.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Error #2: Expired or Missing Certificate</h2>

            <div className="border-l-4 border-destructive bg-destructive/10 p-4 rounded-md mb-4">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive mb-2">Example message:</p>
                  <code className="bg-muted px-2 py-1 rounded text-sm block mb-1">X509Certificate expired</code>
                  <code className="bg-muted px-2 py-1 rounded text-sm block">No KeyDescriptor / signing certificate found</code>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-4">
              Your metadata usually includes a public certificate so the Identity Provider
              knows which keypair you use and can trust messages.
              If the certificate is missing or expired, many IdPs refuse to sign or accept SAML assertions.
            </p>

            <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-6 rounded-lg overflow-x-auto mb-6 text-sm leading-relaxed">
{`<KeyDescriptor use="signing">
  <KeyInfo xmlns="http://www.w3.org/2000/09/xmldsig#">
    <X509Data>
      <X509Certificate>
        MIID...etc...
      </X509Certificate>
    </X509Data>
  </KeyInfo>
</KeyDescriptor>`}
            </pre>

            <div className="border-l-4 border-green-600 bg-green-50 dark:bg-green-950/20 p-4 rounded-md mb-6">
              <div className="flex gap-2">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-100 mb-2">Fix:</p>
                  <ul className="list-disc pl-5 space-y-1 text-green-900 dark:text-green-100">
                    <li>Replace the certificate block with a current public cert for your SP.</li>
                    <li>If you rotated certs, make sure the new cert is what's in the metadata.</li>
                    <li>If there's no KeyDescriptor at all, add one.</li>
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-8">
              If you don't want to hand-edit XML, you can rebuild clean metadata (with your ACS URL, NameID format, and cert)
              using the{" "}
              <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-1">
                SAML Metadata Generator
              </Link>
              {" "}and then validate it again before giving it to the IdP.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Error #3: Missing NameIDFormat</h2>

            <div className="border-l-4 border-destructive bg-destructive/10 p-4 rounded-md mb-4">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive mb-2">Example message:</p>
                  <code className="bg-muted px-2 py-1 rounded text-sm block mb-1">No NameIDFormat found for SPSSODescriptor</code>
                  <code className="bg-muted px-2 py-1 rounded text-sm block">Unsupported NameID format</code>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-4">
              <code className="bg-muted px-2 py-1 rounded text-sm">NameIDFormat</code> tells the IdP what identifier it should send for the user.
              If that isn't defined, you get weird behavior:
              the login "works," but your app doesn't know what account the user is supposed to map to.
            </p>

            <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-6 rounded-lg overflow-x-auto mb-6 text-sm leading-relaxed">
{`<NameIDFormat>
  urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress
</NameIDFormat>`}
            </pre>

            <p className="text-foreground leading-relaxed mb-2">Common values include:</p>

            <ul className="list-disc pl-6 mb-6 space-y-1 text-foreground">
              <li><code className="bg-muted px-2 py-1 rounded text-sm">urn:oasis:names:tc:SAML:1.1:nameid-format:emailAddress</code> (send their email address)</li>
              <li><code className="bg-muted px-2 py-1 rounded text-sm">urn:oasis:names:tc:SAML:2.0:nameid-format:persistent</code> (stable, opaque ID)</li>
            </ul>

            <div className="border-l-4 border-green-600 bg-green-50 dark:bg-green-950/20 p-4 rounded-md mb-8">
              <div className="flex gap-2">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-100 mb-2">Fix:</p>
                  <p className="text-green-900 dark:text-green-100">
                    Add a <code className="bg-muted px-2 py-1 rounded text-sm">NameIDFormat</code> that your app actually expects, usually an email address format.
                    Then revalidate the updated metadata.
                  </p>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Error #4: Bad XML / Parsing Failed</h2>

            <div className="border-l-4 border-destructive bg-destructive/10 p-4 rounded-md mb-4">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive mb-2">Example message:</p>
                  <code className="bg-muted px-2 py-1 rounded text-sm block mb-1">XML parsing error at line X</code>
                  <code className="bg-muted px-2 py-1 rounded text-sm block">not well-formed (invalid token)</code>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-4">
              Sometimes the metadata is just broken XML.
              This usually happens if someone copied and pasted it into a ticketing system or Slack,
              and it lost angle brackets or turned <code className="bg-muted px-2 py-1 rounded text-sm">&amp;</code> into <code className="bg-muted px-2 py-1 rounded text-sm">&amp;amp;</code>.
            </p>

            <div className="border-l-4 border-green-600 bg-green-50 dark:bg-green-950/20 p-4 rounded-md mb-6">
              <div className="flex gap-2">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-100 mb-2">Fix:</p>
                  <ul className="list-disc pl-5 space-y-1 text-green-900 dark:text-green-100">
                    <li>Get the original metadata directly from the source (export again).</li>
                    <li>Do not edit it in apps that "prettify" XML and insert smart quotes.</li>
                    <li>Re-run the raw XML through the validator.</li>
                  </ul>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-8">
              If you absolutely have to fix it manually, open it in a real code editor (VS Code, not Word)
              and make sure every tag is closed and every <code className="bg-muted px-2 py-1 rounded text-sm">&amp;</code> is properly escaped.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Error #5: Wrong entityID / Audience mismatch</h2>

            <div className="border-l-4 border-destructive bg-destructive/10 p-4 rounded-md mb-4">
              <div className="flex gap-2">
                <AlertCircle className="h-5 w-5 text-destructive flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-destructive mb-2">Example message:</p>
                  <code className="bg-muted px-2 py-1 rounded text-sm block mb-1">Invalid audience</code>
                  <code className="bg-muted px-2 py-1 rounded text-sm block">entityID does not match expected SP</code>
                </div>
              </div>
            </div>

            <p className="text-foreground leading-relaxed mb-4">
              The <code className="bg-muted px-2 py-1 rounded text-sm">entityID</code> in your metadata is the unique ID for your Service Provider.
              Many Identity Providers treat that value as the audience they trust.
            </p>

            <p className="text-foreground leading-relaxed mb-4">
              If your app says "I am service X" but the IdP thinks "you should be service Y,"
              the IdP will refuse to complete login — even though everything else looks correct.
            </p>

            <div className="border-l-4 border-green-600 bg-green-50 dark:bg-green-950/20 p-4 rounded-md mb-8">
              <div className="flex gap-2">
                <CheckCircle className="h-5 w-5 text-green-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-semibold text-green-900 dark:text-green-100 mb-2">Fix:</p>
                  <ul className="list-disc pl-5 space-y-1 text-green-900 dark:text-green-100">
                    <li>Make sure the <code className="bg-muted px-2 py-1 rounded text-sm">entityID</code> in your metadata exactly matches what's configured in the IdP.</li>
                    <li>No trailing slashes unless both sides agreed on it.</li>
                    <li>If you're cloning a config from staging → prod, update <code className="bg-muted px-2 py-1 rounded text-sm">entityID</code> to prod.</li>
                  </ul>
                </div>
              </div>
            </div>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Prevention Checklist</h2>

            <Card className="mb-8 bg-card">
              <CardHeader>
                <CardTitle className="text-xl">Before you enable SSO for real users, confirm:</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Your <code className="bg-muted px-2 py-1 rounded text-sm">AssertionConsumerService</code> URL is correct and HTTPS.</li>
                  <li>Your <code className="bg-muted px-2 py-1 rounded text-sm">X509Certificate</code> is present and not expired.</li>
                  <li>Your <code className="bg-muted px-2 py-1 rounded text-sm">NameIDFormat</code> matches what your app expects (usually email).</li>
                  <li>Your <code className="bg-muted px-2 py-1 rounded text-sm">entityID</code> matches what's configured in the IdP.</li>
                  <li>Your metadata passes validation with zero red flags.</li>
                </ul>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Validate, regenerate, re-check (the fast way)</h2>

            <p className="text-foreground leading-relaxed mb-4">
              You don't need to guess and you don't need to hand-edit XML blindly.
            </p>

            <ul className="list-disc pl-6 mb-8 space-y-2 text-foreground">
              <li>
                Paste your current XML into the{" "}
                <Link href="/" className="text-primary hover:underline" data-testid="link-validator-inline-2">SAML Metadata Validator</Link>
                {" "}to see what's broken.
              </li>
              <li>
                If something is missing or corrupted, rebuild clean SP metadata with the{" "}
                <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-2">
                  SAML Metadata Generator
                </Link>.
              </li>
              <li>Validate again until everything is green, then give that XML to the Identity Provider.</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-8">
              That loop — generate → validate → fix → validate again —
              is how you avoid the "SSO is down for everyone" fire drill.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">Summary</h2>

            <p className="text-foreground leading-relaxed mb-4">
              Most SAML metadata problems come down to five things:
              bad ACS URLs,
              expired/missing certificates,
              missing NameIDFormat,
              malformed XML,
              and mismatched entityID.
            </p>

            <p className="text-foreground leading-relaxed mb-4">
              Fix those, and SSO usually just works.
              The fastest way to find them is still:{" "}
              <Link href="/" className="text-primary hover:underline" data-testid="link-validator-cta-2">
                paste your metadata into the validator
              </Link>,
              fix what it flags,
              and then hand that clean file to the IdP.
            </p>

            <p className="text-foreground leading-relaxed mb-4">
              If you need fresh metadata, generate a correct SP metadata file automatically using the{" "}
              <Link href="/saml-metadata-generator" className="text-primary hover:underline" data-testid="link-generator-cta-3">
                SAML Metadata Generator
              </Link>.
            </p>

            <Card className="mt-8 bg-card">
              <CardHeader>
                <CardTitle className="text-xl">Learn More About SAML Metadata</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <Link href="/what-is-saml-metadata" className="text-primary hover:underline font-medium" data-testid="link-what-is-saml">
                      What Is SAML Metadata?
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      Understand the basics: what SAML metadata contains and why it matters for SSO.
                    </p>
                  </div>
                  <div>
                    <Link href="/saml-metadata-validation-guide" className="text-primary hover:underline font-medium" data-testid="link-validation-guide">
                      How to Validate a SAML Metadata File
                    </Link>
                    <p className="text-sm text-muted-foreground mt-1">
                      Step-by-step guide to checking your metadata before enabling SSO.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
