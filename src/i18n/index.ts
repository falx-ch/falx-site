import de from './de.json';

// To add a language: add its JSON file here, list the locale in
// astro.config.mjs, and create the pages under src/pages/<locale>/.
const strings = { de } as const;

export type Locale = keyof typeof strings;
export type Strings = typeof de;

export const defaultLocale: Locale = 'de';

/** The value for <html lang>, per locale. */
export const htmlLang: Record<Locale, string> = { de: 'de-CH' };

export function getStrings(locale: string | undefined): Strings {
  return strings[(locale as Locale) ?? defaultLocale] ?? strings[defaultLocale];
}
