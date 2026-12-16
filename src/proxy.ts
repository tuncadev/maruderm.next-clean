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
import { getPathnameLocale, localizePathname, stripLocalePrefix } from "@/i18n/pathname";
import { resolveProductEntity, resolveCategoryEntity } from "@/lib/entity-resolution";
import { matchesEntityPath } from "@/lib/entity-paths";
import { HOLIDAY_CATALOG_PATH } from "@/lib/holidayLinks";
import { CONTENT_PAGE_SLUGS, NON_CONTENT_SLUGS } from "@/lib/routes";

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

function storefrontNotFound(request: NextRequest, locale: Locale): NextResponse {
  return NextResponse.rewrite(new URL("/_not-found", request.url), {
    status: 404,
    request: { headers: withLocaleHeader(request, locale) },
    headers: { "X-Robots-Tag": "noindex" },
  });
}

async function continueRequest(request: NextRequest, locale: Locale): Promise<NextResponse> {
  const path = stripLocalePrefix(request.nextUrl.pathname);
  const generalSlug = /^\/([^/]+)$/.exec(path)?.[1];
  if (generalSlug) {
    let slug: string;
    try {
      slug = decodeURIComponent(generalSlug);
    } catch {
      return storefrontNotFound(request, locale);
    }
    if (!NON_CONTENT_SLUGS.has(slug) &&
      !CONTENT_PAGE_SLUGS.some((candidate) => candidate === slug)) {
      // The catch-all content page sits behind the root loading boundary.
      // Reject unknown slugs before streaming, using the entity recovery path.
      return storefrontNotFound(request, locale);
    }
  }
  const match = /^\/(tovar|catalog)\/(.+)$/.exec(path);
  // This collection is a storefront route, independent of the WooCommerce taxonomy.
  if (path === HOLIDAY_CATALOG_PATH && request.nextUrl.pathname.endsWith("/")) {
    const url = new URL(request.url);
    url.pathname = localizePathname(path, locale);
    return NextResponse.redirect(url, 308);
  }
  if (match && path !== HOLIDAY_CATALOG_PATH) {
    let slug: string[];
    try {
      slug = match[2].split("/").map(decodeURIComponent);
    } catch {
      return storefrontNotFound(request, locale);
    }
    const entity = match[1] === "tovar"
      ? await resolveProductEntity(slug, locale)
      : await resolveCategoryEntity(slug, locale);
    const requested = localizePathname(path, locale);
    if (!entity || (!matchesEntityPath(requested, entity.path) &&
      !entity.aliases.some((alias) => matchesEntityPath(requested, alias)))) {
      // Page-level notFound can become a streamed 200 behind loading.tsx.
      // Validate before rendering and reuse the storefront's localized 404 UI.
      return storefrontNotFound(request, locale);
    }
    if (!matchesEntityPath(requested, entity.path) || request.nextUrl.pathname.endsWith("/")) {
      const url = new URL(request.url);
      url.pathname = entity.path;
      return NextResponse.redirect(url, 308);
    }
  }
  return NextResponse.next({ request: { headers: withLocaleHeader(request, locale) } });
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  // Wholesale is a separate Next zone, including its assets and Server Actions.
  if (pathname === "/wholesale" || pathname.startsWith("/wholesale/")) return NextResponse.next();
  if (pathname !== "/" && pathname.endsWith("/") && !/^\/(?:ru\/)?(?:tovar|catalog)\/.+/.test(pathname)) {
    const url = new URL(request.url);
    url.pathname = pathname.replace(/\/+$/, "");
    return NextResponse.redirect(url, 308);
  }

  if (!isMultilingualEnabled()) {
    if (getPathnameLocale(request.nextUrl.pathname) !== DEFAULT_LOCALE || request.nextUrl.searchParams.has("lang")) {
      const url = new URL(request.url);
      url.pathname = localizePathname(url.pathname, DEFAULT_LOCALE);
      url.searchParams.delete("lang");
      return NextResponse.redirect(url, 308);
    }

    return continueRequest(request, DEFAULT_LOCALE);
  }

  const forwardedLocale = request.headers.get(LOCALE_REQUEST_HEADER);
  if (forwardedLocale && isLocale(forwardedLocale)) {
    return continueRequest(request, forwardedLocale);
  }

  const selectedLocale = explicitLocale(request);
  if (selectedLocale) {
    const url = new URL(request.url);
    url.searchParams.delete("lang");
    url.pathname = localizePathname(url.pathname, selectedLocale);
    return rememberLocale(NextResponse.redirect(url), selectedLocale);
  }

  const pathnameLocale = getPathnameLocale(request.nextUrl.pathname);
  if (pathnameLocale !== DEFAULT_LOCALE) {
    const response = await continueRequest(request, pathnameLocale);
    return rememberLocale(response, pathnameLocale);
  }

  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  const locale = cookieLocale && isLocale(cookieLocale)
    ? cookieLocale
    : detectBrowserLocale(request.headers.get("accept-language"));

  if (locale !== DEFAULT_LOCALE) {
    const url = new URL(request.url);
    url.pathname = localizePathname(url.pathname, locale);
    return rememberLocale(NextResponse.redirect(url), locale);
  }

  const response = await continueRequest(request, DEFAULT_LOCALE);

  return cookieLocale ? response : rememberLocale(response, DEFAULT_LOCALE);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|media|favicon.ico|robots.txt|sitemap.xml|sitemap.xsl|llms.txt|llms-full.txt|opengraph-image).*)",
    // Preserve slash normalization even on paths excluded from locale handling.
    "/(.*\\/)",
  ],
};
