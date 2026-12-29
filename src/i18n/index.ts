import de from './de.json';
import en from './en.json';

// To add a language: add its JSON file here, list the locale in
// astro.config.mjs, and create the pages under src/pages/<locale>/.
const strings = { de, en } as const;

export type Locale = keyof typeof strings;
export type Strings = typeof de;

export const defaultLocale: Locale = 'de';

/** The value for <html lang>, per locale. */
export const htmlLang: Record<Locale, string> = { de: 'de-CH', en: 'en' };

/** The value for og:locale, per locale. */
export const ogLocale: Record<Locale, string> = { de: 'de_CH', en: 'en_GB' };

/** The home page path of each locale. German stays at the root. */
export const homePath: Record<Locale, string> = { de: '/', en: '/en/' };

/** The hreflang value of each locale. */
export const hreflang: Record<Locale, string> = { de: 'de-CH', en: 'en' };

export const locales = Object.keys(strings) as Locale[];

export function getStrings(locale: string | undefined): Strings {
  return strings[(locale as Locale) ?? defaultLocale] ?? strings[defaultLocale];
}
