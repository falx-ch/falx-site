import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://falx.ch',
  // Old URLs from the previous live site keep working.
  redirects: {
    '/legal/legal-notice': '/impressum/',
    '/legal/privacy-policy': '/datenschutz/',
    '/legal/terms-of-service': '/agb/',
    '/en': '/',
  },
  i18n: {
    defaultLocale: 'de',
    locales: ['de'],
    routing: { prefixDefaultLocale: false },
  },
});
