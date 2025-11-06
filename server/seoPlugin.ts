import type { Plugin } from 'vite';
import { getMetadataForRoute, injectMetaTags } from './seoMetadata';

export function seoMetadataPlugin(): Plugin {
  return {
    name: 'seo-metadata-injection',
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        // Get the pathname from the request
        const pathname = ctx.path || '/';
        
        // Get metadata for this route
        const metadata = getMetadataForRoute(pathname);
        
        // Inject the metadata into the HTML
        return injectMetaTags(html, metadata);
      },
    },
  };
}
