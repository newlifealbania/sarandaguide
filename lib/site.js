// The one public address of the site. Search engines must always see this exact
// version (with www), because the version without www redirects here.
export const SITE_URL = 'https://www.sarandaguide.com';
export const SITE_NAME = 'Saranda Guide';

// Safe JSON for <script type="application/ld+json"> (stops "</script>" in listing text breaking out)
export const jsonLdString = (data) => JSON.stringify(data).replace(/</g, '\\u003c');
