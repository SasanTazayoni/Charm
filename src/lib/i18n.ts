export const LANGUAGES = ["English", "Serbian"] as const;
export type Language = (typeof LANGUAGES)[number];

export const LOCALES = ["en", "sr"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LANGUAGE: Language = "English";
export const LANGUAGE_COOKIE = "language";
export const LANGUAGE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

const LOCALE_BY_LANGUAGE: Record<Language, Locale> = { English: "en", Serbian: "sr" };
const LANGUAGE_BY_LOCALE: Record<Locale, Language> = { en: "English", sr: "Serbian" };

export const HTML_LANG: Record<Language, string> = { English: "en", Serbian: "sr-Latn" };
export const OPEN_GRAPH_LOCALE: Record<Language, string> = { English: "en_US", Serbian: "sr_BA" };

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export function localeFromLanguage(language: Language): Locale {
  return LOCALE_BY_LANGUAGE[language];
}

export function languageFromLocale(locale: Locale): Language {
  return LANGUAGE_BY_LOCALE[locale];
}

export function parseLanguage(value: string | undefined): Language | null {
  return LANGUAGES.find((language) => language === value) ?? null;
}

export function splitLocale(pathname: string): { locale: Locale | null; path: string } {
  const segment = pathname.split("/")[1] ?? "";
  if (!isLocale(segment)) return { locale: null, path: pathname };
  return { locale: segment, path: pathname.slice(segment.length + 1) || "/" };
}

export function localizedPath(language: Language, path: string): string {
  const normalized = path.startsWith("/") ? path : `/${path}`;
  if (language === DEFAULT_LANGUAGE) return normalized;
  return `/${localeFromLanguage(language)}${normalized === "/" ? "" : normalized}`;
}
