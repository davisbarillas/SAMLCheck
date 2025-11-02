import { useEffect } from "react";
import { Link } from "wouter";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExternalLink } from "lucide-react";

export default function WhatIsSamlMetadata() {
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

    document.title = "What Is SAML Metadata? (Simple Explanation) | samlcheck.com";

    if (metaDescription) {
      metaDescription.setAttribute(
        "content",
        "SAML metadata is an XML file that tells an Identity Provider and a Service Provider how to talk to each other. Learn what it contains, why it matters, and how to validate it before turning on SSO."
      );
    }

    if (ogTitle) {
      ogTitle.setAttribute("content", "What Is SAML Metadata? (Simple Explanation)");
    }

    if (ogDescription) {
      ogDescription.setAttribute(
        "content",
        "SAML metadata describes your SSO setup: endpoints, certificates, entityID, NameID formats, and bindings. See why it's important and how to validate it."
      );
    }

    if (ogUrl) {
      ogUrl.setAttribute("content", "https://www.samlcheck.com/what-is-saml-metadata");
    }

    if (ogType) {
      ogType.setAttribute("content", "article");
    }

    if (twitterCard) {
      twitterCard.setAttribute("content", "summary");
    }

    if (twitterTitle) {
      twitterTitle.setAttribute("content", "What Is SAML Metadata? (Simple Explanation)");
    }

    if (twitterDescription) {
      twitterDescription.setAttribute(
        "content",
        "SAML metadata is the contract between an Identity Provider and a Service Provider. Here's what it does and how to make sure it's valid."
      );
    }

    const structuredData = {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      "headline": "What Is SAML Metadata?",
      "about": "SAML metadata, SSO setup, SAML configuration",
      "description": "SAML metadata is an XML file used by Identity Providers and Service Providers to agree on URLs, certificates, bindings, and formats. This article explains what it is and why validating it matters.",
      "author": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "publisher": {
        "@type": "Organization",
        "name": "samlcheck.com"
      },
      "mainEntityOfPage": "https://www.samlcheck.com/what-is-saml-metadata",
      "url": "https://www.samlcheck.com/what-is-saml-metadata"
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
          <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-6">
            What Is SAML Metadata? (And Why It Matters Before You Enable SSO)
          </h1>

          <div className="prose prose-slate dark:prose-invert max-w-none">
            <p className="text-lg text-foreground leading-relaxed mb-6">
              When you set up SSO between an Identity Provider (like Okta, Azure AD, ADFS, Ping)
              and an application (your service), both sides need to agree on how login should work.
              <strong> SAML metadata is the XML file that defines that agreement.</strong>
            </p>

            <p className="text-lg text-foreground leading-relaxed mb-8">
              It tells the other side: "Here's who I am, here's where to send SAML messages, here's my certificate,
              and here's how I expect identities to be formatted."
              If that metadata is wrong, SSO breaks. Sometimes for everyone.
            </p>

            <Card className="mb-8 bg-card">
              <CardHeader>
                <CardTitle className="text-xl">Need to check your metadata right now?</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-4">
                  You can paste your SAML metadata XML into the SAML Metadata Validator and instantly see common issues before you turn on SSO for users.
                </p>
                <Link href="/">
                  <Button data-testid="link-validator-cta-1">
                    Go to SAML Metadata Validator
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-semibold mt-12 mb-4">1. What exactly is in SAML metadata?</h2>
            <p className="text-foreground leading-relaxed mb-4">
              A SAML metadata file is an XML document. It usually describes either:
            </p>
            <ul className="list-disc pl-6 mb-4 space-y-2">
              <li><strong>Service Provider (SP)</strong> – your app / the thing users are trying to log into</li>
              <li><strong>Identity Provider (IdP)</strong> – the thing doing the login (Okta, Azure AD, etc.)</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-4">Inside the metadata, you'll typically see:</p>

            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li><strong>entityID</strong>: a unique identifier for the SP or IdP</li>
              <li><strong>ACS / SingleSignOnService URLs</strong>: where to send the login response</li>
              <li><strong>Bindings</strong>: how messages are delivered (HTTP-POST, HTTP-Redirect)</li>
              <li><strong>NameIDFormat</strong>: what identifier the IdP will send (email, persistent ID, etc.)</li>
              <li><strong>Certificates</strong>: the public key used to sign / validate SAML messages</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-4">Here's a simplified example of SP metadata:</p>

            <pre className="bg-slate-900 dark:bg-slate-950 text-slate-100 p-6 rounded-lg overflow-x-auto mb-6 text-sm leading-relaxed">
{`<EntityDescriptor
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
</EntityDescriptor>`}
            </pre>

            <p className="text-foreground leading-relaxed mb-8">
              When you give this to the Identity Provider, you're basically saying:
              "Here's my ACS URL. Here's the certificate you should trust. Here's how I expect you to identify the user."
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">2. Why does metadata have to be valid?</h2>
            <p className="text-foreground leading-relaxed mb-4">
              If your metadata is wrong or incomplete, a few bad things can happen:
            </p>

            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li><strong>Login loops / stuck at sign-in</strong> – ACS URL mismatch or redirect binding mismatch</li>
              <li><strong>'Invalid Recipient' / 'Audience mismatch' errors</strong> – bad entityID or audience value</li>
              <li><strong>Instant lockout for all users</strong> – expired certificate and the IdP refuses to sign or trust assertions</li>
              <li><strong>Security issues</strong> – accepting assertions from the wrong issuer / wrong cert</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-8">
              This is why most enterprise IdPs (Okta, Azure AD, etc.) ask for your metadata
              before they'll enable SSO. They're not just being annoying.
              They're making sure you won't blow up production.
            </p>

            <Card className="mb-8 bg-card">
              <CardHeader>
                <CardTitle className="text-xl">Quick sanity check before go-live</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground mb-2">
                  Use the SAML Metadata Validator to catch:
                </p>
                <ul className="list-disc pl-6 mb-4 space-y-1 text-muted-foreground">
                  <li>bad or missing ACS URLs</li>
                  <li>unsupported NameIDFormat</li>
                  <li>missing or expired signing certs</li>
                </ul>
                <p className="text-muted-foreground mb-4">
                  Fix it now, not after 500 people can't log in on Monday.
                </p>
                <Link href="/">
                  <Button variant="outline" data-testid="link-validator-cta-2">
                    Validate Your Metadata
                    <ExternalLink className="ml-2 h-4 w-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <h2 className="text-2xl font-semibold mt-12 mb-4">3. SP metadata vs IdP metadata</h2>
            <p className="text-foreground leading-relaxed mb-4">
              You'll often see two different metadata files during an SSO setup:
            </p>

            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li><strong>SP Metadata</strong>: You generate this for your own app. You then upload it into the IdP (Okta, Azure AD, etc.).</li>
              <li><strong>IdP Metadata</strong>: The IdP gives this to you. You configure your app to trust it.</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-4">
              SP metadata describes how the Identity Provider should talk to you.
              IdP metadata describes how you should talk to the Identity Provider.
              They're two sides of the same handshake.
            </p>

            <p className="text-foreground leading-relaxed mb-8">
              We're building a generator so you can create SP metadata without hand-editing XML.
              That tool will live at <code className="bg-muted px-2 py-1 rounded text-sm">/saml-metadata-generator</code> and will let you download a ready-to-upload XML file.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">4. Do I need to regenerate metadata when I rotate certificates?</h2>
            <p className="text-foreground leading-relaxed mb-4">
              Usually, yes. Your metadata often includes the public certificate your service will use for signing or for decrypting.
              When that cert expires or rotates, the metadata changes.
            </p>

            <p className="text-foreground leading-relaxed mb-4">
              If you forget to update the Identity Provider with the new metadata, SSO can suddenly break for everyone:
              the IdP refuses to trust your new cert, or you refuse theirs.
            </p>

            <p className="text-foreground leading-relaxed mb-8">
              This is one of the reasons we're planning alerting / monitoring:
              "your SAML certificate expires in 7 days, update your IdP before things go down."
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">5. How do I validate my metadata?</h2>
            <p className="text-foreground leading-relaxed mb-4">
              Before you flip SSO on for real users, you should always validate your XML.
              That means checking:
            </p>

            <ul className="list-disc pl-6 mb-6 space-y-2">
              <li>Is the ACS URL correct and HTTPS?</li>
              <li>Is the entityID the one you actually configured in the application?</li>
              <li>Does NameIDFormat match what you expect (email vs persistent ID)?</li>
              <li>Is the certificate current, not expired, and actually the one you control?</li>
            </ul>

            <p className="text-foreground leading-relaxed mb-8">
              You can do that automatically with the free SAML Metadata Validator on samlcheck.com.
            </p>

            <h2 className="text-2xl font-semibold mt-12 mb-4">6. Summary</h2>
            <p className="text-foreground leading-relaxed mb-4">
              SAML metadata is not "just XML." It's literally the contract between your app (Service Provider)
              and the Identity Provider that will log your users in.
              If the contract is wrong, SSO breaks.
            </p>

            <p className="text-foreground leading-relaxed mb-4">
              The safe way to roll out SSO is:
            </p>
            <ol className="list-decimal pl-6 mb-6 space-y-2">
              <li>generate correct SP metadata</li>
              <li>validate it</li>
              <li>hand it to the IdP</li>
              <li>keep an eye on certificate expiry</li>
            </ol>

            <p className="text-foreground leading-relaxed mb-8">
              We can help with (1) and (2) today, and (4) soon.
            </p>
          </div>
        </article>
      </main>

      <Footer />
    </div>
  );
}
