import { SITE_URL } from '../lib/site';

export default function robots() {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow: ['/dashboard', '/admin', '/api/', '/my-guide/']
      }
    ],
    sitemap: `${SITE_URL}/sitemap.xml`
  };
}
