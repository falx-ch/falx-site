import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://falx.ch',
  i18n: {
    defaultLocale: 'de',
    locales: ['de'],
    routing: { prefixDefaultLocale: false },
  },
});
