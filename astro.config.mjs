import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://falx.ch',
  build: {
    // The site has under 10 KiB of CSS; inlining removes all render-blocking stylesheet requests.
    inlineStylesheets: 'always',
  },
  // Old URLs from the previous live site keep working.
  redirects: {
    '/legal/legal-notice': '/impressum/',
    '/legal/privacy-policy': '/datenschutz/',
    '/legal/terms-of-service': '/agb/',
  },
  i18n: {
    defaultLocale: 'de',
    locales: ['de', 'en'],
    routing: { prefixDefaultLocale: false },
  },
});
