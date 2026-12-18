import type { MetadataRoute } from 'next';
import { siteConfig } from '@/lib/seo';

// Required when output: 'export' is set (Next 15+ makes these routes dynamic by default).
export const dynamic = 'force-static';

export default function robots(): MetadataRoute.Robots {
  return {
    // The admin panel and the APIs have nothing to index.
    rules: [{ userAgent: '*', allow: '/', disallow: ['/admin/', '/api/'] }],
    sitemap: `${siteConfig.url}/sitemap.xml`,
    host: new URL(siteConfig.url).host,
  };
}
