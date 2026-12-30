import type { MetadataRoute } from 'next';
import { site } from '@/config/site';

// Crawling stays open so search engines can read the noindex tag before launch.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: '*', allow: '/', disallow: '/api/' }, sitemap: `${site.url}/sitemap.xml` };
}
