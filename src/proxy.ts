import { NextRequest, NextResponse } from "next/server";
import { detectBrowserLocale } from "@/i18n/browser-language";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_REQUEST_HEADER,
  type Locale,
  isLocale,
  isMultilingualEnabled,
} from "@/i18n/config";
import { getPathnameLocale, localizePathname } from "@/i18n/pathname";

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

function withLocaleHeader(request: NextRequest, locale: Locale): Headers {
  const headers = new Headers(request.headers);
  headers.set(LOCALE_REQUEST_HEADER, locale);
  return headers;
}

function rememberLocale(response: NextResponse, locale: Locale): NextResponse {
  response.cookies.set(LOCALE_COOKIE_NAME, locale, {
    httpOnly: false,
    maxAge: COOKIE_MAX_AGE,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
  });
  return response;
}

function explicitLocale(request: NextRequest): Locale | null {
  const requestedLocale = request.nextUrl.searchParams.get("lang")?.toLowerCase() ?? "";
  return isLocale(requestedLocale) ? requestedLocale : null;
}

export function proxy(request: NextRequest) {
  if (!isMultilingualEnabled()) {
    if (getPathnameLocale(request.nextUrl.pathname) !== DEFAULT_LOCALE || request.nextUrl.searchParams.has("lang")) {
      const url = request.nextUrl.clone();
      url.pathname = localizePathname(url.pathname, DEFAULT_LOCALE);
      url.searchParams.delete("lang");
      return NextResponse.redirect(url, 308);
    }

    return NextResponse.next({
      request: { headers: withLocaleHeader(request, DEFAULT_LOCALE) },
    });
  }

  const forwardedLocale = request.headers.get(LOCALE_REQUEST_HEADER);
  if (forwardedLocale && isLocale(forwardedLocale)) {
    return NextResponse.next({
      request: { headers: withLocaleHeader(request, forwardedLocale) },
    });
  }

  const selectedLocale = explicitLocale(request);
  if (selectedLocale) {
    const url = request.nextUrl.clone();
    url.searchParams.delete("lang");
    url.pathname = localizePathname(url.pathname, selectedLocale);
    return rememberLocale(NextResponse.redirect(url), selectedLocale);
  }

  const pathnameLocale = getPathnameLocale(request.nextUrl.pathname);
  if (pathnameLocale !== DEFAULT_LOCALE) {
    const response = NextResponse.next({
      request: { headers: withLocaleHeader(request, pathnameLocale) },
    });
    return rememberLocale(response, pathnameLocale);
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const locale = cookieLocale && isLocale(cookieLocale)
    ? cookieLocale
    : detectBrowserLocale(request.headers.get("accept-language"));

  if (locale !== DEFAULT_LOCALE) {
    const url = request.nextUrl.clone();
    url.pathname = localizePathname(url.pathname, locale);
    return rememberLocale(NextResponse.redirect(url), locale);
  }

  const response = NextResponse.next({
    request: { headers: withLocaleHeader(request, DEFAULT_LOCALE) },
  });

  return cookieLocale ? response : rememberLocale(response, DEFAULT_LOCALE);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|media|favicon.ico|robots.txt|sitemap.xml|sitemap.xsl|llms.txt|llms-full.txt|opengraph-image).*)",
  ],
};
