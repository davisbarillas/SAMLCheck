// SEO: Route-specific metadata configuration
export interface RouteMetadata {
  title: string;
  description: string;
  canonical: string;
}

export function getMetadataForRoute(pathname: string): RouteMetadata {
  const baseUrl = 'https://www.samlcheck.com';
  
  const routes: Record<string, RouteMetadata> = {
    '/': {
      title: 'SSO Metadata Validator - Secure SAML Validation Tool',
      description: 'Validate SAML metadata XML files securely. In-memory processing ensures your sensitive SSO configuration is never stored or logged.',
      canonical: `${baseUrl}/`
    },
    '/saml-metadata-generator': {
      title: 'SAML Metadata Generator - Create SP Metadata XML',
      description: 'Generate valid SAML 2.0 Service Provider metadata XML. Create entityID, ACS endpoints, and signing certificates for SSO integration.',
      canonical: `${baseUrl}/saml-metadata-generator`
    },
    '/what-is-saml-metadata': {
      title: 'What is SAML Metadata? Complete Guide',
      description: 'Learn about SAML metadata XML structure, purpose, and how it enables Single Sign-On between identity providers and service providers.',
      canonical: `${baseUrl}/what-is-saml-metadata`
    },
    '/saml-metadata-validation-guide': {
      title: 'SAML Metadata Validation Guide - Best Practices',
      description: 'Step-by-step guide to validating SAML metadata: check certificates, verify endpoints, test bindings, and avoid common configuration errors.',
      canonical: `${baseUrl}/saml-metadata-validation-guide`
    },
    '/common-saml-metadata-errors': {
      title: 'Common SAML Metadata Errors and Fixes',
      description: 'Troubleshoot SAML metadata issues: expired certificates, invalid URLs, missing bindings, and namespace errors with solutions.',
      canonical: `${baseUrl}/common-saml-metadata-errors`
    },
    '/pricing': {
      title: 'Pricing - SAML Validator API Plans',
      description: 'Free tier with 50 validations/month. Paid plans for API access: Developer ($5/mo) and Business ($15/mo) with higher limits.',
      canonical: `${baseUrl}/pricing`
    },
    '/dashboard': {
      title: 'Dashboard - Manage API Keys',
      description: 'Manage your SAML validator API keys, view usage statistics, and upgrade your subscription plan.',
      canonical: `${baseUrl}/dashboard`
    },
    '/support': {
      title: 'Support - Contact Us',
      description: 'Get help with SAML metadata validation. Contact support or browse frequently asked questions.',
      canonical: `${baseUrl}/support`
    }
  };

  return routes[pathname] || routes['/'];
}

export function injectMetaTags(html: string, metadata: RouteMetadata): string {
  // Replace title
  html = html.replace(
    /<title>.*?<\/title>/,
    `<title>${metadata.title}</title>`
  );
  
  // Replace description
  html = html.replace(
    /<meta name="description" content=".*?".*?\/>/,
    `<meta name="description" content="${metadata.description}" />`
  );
  
  // Inject canonical tag after robots meta
  html = html.replace(
    /(<meta name="robots" content="index, follow" \/>)/,
    `$1\n    <link rel="canonical" href="${metadata.canonical}" />`
  );
  
  return html;
}
