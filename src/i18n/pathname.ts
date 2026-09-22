import {
  DEFAULT_LOCALE,
  LOCALE_DEFINITIONS,
  type Locale,
  isLocale,
} from "./config";

function normalizePathname(pathname: string): string {
  if (!pathname || pathname === "/") {
    return "/";
  }

  return `/${pathname.replace(/^\/+|\/+$/g, "")}`;
}

export function getPathnameLocale(pathname: string): Locale {
  const firstSegment = normalizePathname(pathname).split("/")[1] ?? "";

  return isLocale(firstSegment) && firstSegment !== DEFAULT_LOCALE
    ? firstSegment
    : DEFAULT_LOCALE;
}

export function stripLocalePrefix(pathname: string): string {
  const normalizedPathname = normalizePathname(pathname);
  const locale = getPathnameLocale(normalizedPathname);
  const prefix = LOCALE_DEFINITIONS[locale].pathPrefix;

  if (!prefix || normalizedPathname === prefix) {
    return normalizedPathname === prefix ? "/" : normalizedPathname;
  }

  return normalizePathname(normalizedPathname.slice(prefix.length));
}

export function localizePathname(pathname: string, locale: Locale): string {
  const unlocalizedPathname = stripLocalePrefix(pathname);
  const prefix = LOCALE_DEFINITIONS[locale].pathPrefix;

  return unlocalizedPathname === "/" ? prefix || "/" : `${prefix}${unlocalizedPathname}`;
}
