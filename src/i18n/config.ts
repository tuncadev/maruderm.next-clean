export const SUPPORTED_LOCALES = ["uk", "ru"] as const;

export type Locale = (typeof SUPPORTED_LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "uk";
export const SECONDARY_LOCALE: Locale = "ru";
export const LOCALE_COOKIE_NAME = "maruderm_locale";
export const LOCALE_REQUEST_HEADER = "x-maruderm-locale";

export type LocaleDefinition = {
  code: Locale;
  htmlLang: string;
  openGraphLocale: string;
  pathPrefix: "" | `/${string}`;
  wordpressLocale: string;
};

export const LOCALE_DEFINITIONS: Record<Locale, LocaleDefinition> = {
  uk: {
    code: "uk",
    htmlLang: "uk-UA",
    openGraphLocale: "uk_UA",
    pathPrefix: "",
    wordpressLocale: "uk",
  },
  ru: {
    code: "ru",
    htmlLang: "ru-UA",
    openGraphLocale: "ru_UA",
    pathPrefix: "/ru",
    wordpressLocale: "ru",
  },
};

export function isLocale(value: string): value is Locale {
  return SUPPORTED_LOCALES.includes(value as Locale);
}

export function normalizeLocale(value: string | null | undefined): Locale {
  const language = value?.trim().toLowerCase().split(/[-_]/, 1)[0] ?? "";

  return isLocale(language) ? language : DEFAULT_LOCALE;
}

export function isMultilingualEnabled(): boolean {
  return process.env.MARUDERM_MULTILINGUAL_ENABLED !== "false";
}
