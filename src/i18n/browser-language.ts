import { DEFAULT_LOCALE, type Locale, normalizeLocale } from "./config";

type LanguagePreference = {
  language: string;
  quality: number;
  position: number;
};

function parseLanguagePreference(
  value: string,
  position: number,
): LanguagePreference | null {
  const [languagePart, ...parameters] = value.trim().split(";");
  const language = languagePart?.trim();

  if (!language || language === "*") {
    return null;
  }

  const qualityParameter = parameters.find((parameter) =>
    parameter.trim().toLowerCase().startsWith("q="),
  );
  const parsedQuality = qualityParameter
    ? Number.parseFloat(qualityParameter.split("=", 2)[1] ?? "")
    : 1;
  const quality = Number.isFinite(parsedQuality)
    ? Math.min(1, Math.max(0, parsedQuality))
    : 0;

  return { language, quality, position };
}

/**
 * Maruderm's launch rule is intentionally narrow: Russian browsers receive
 * Russian, Ukrainian browsers receive Ukrainian, and every other language
 * (including English) falls back to Ukrainian.
 */
export function detectBrowserLocale(
  acceptLanguage: string | null | undefined,
): Locale {
  if (!acceptLanguage) {
    return DEFAULT_LOCALE;
  }

  const preferences = acceptLanguage
    .split(",")
    .map(parseLanguagePreference)
    .filter((preference): preference is LanguagePreference => preference !== null)
    .filter((preference) => preference.quality > 0)
    .sort(
      (left, right) =>
        right.quality - left.quality || left.position - right.position,
    );

  return normalizeLocale(preferences[0]?.language);
}
