import { localizePathname } from "@/i18n/pathname";
import type { Locale } from "@/i18n/config";

const ENTITY_PATH = /^\/(?:ru\/)?(?:tovar|catalog)(?:\/|$)/;
const STOREFRONT_HOSTS = new Set([
  "maruderm.dev", "www.maruderm.dev", "maruderm.com.ua", "www.maruderm.com.ua",
]);

/** Match Next's trailingSlash: false policy at the API boundary, including links. */
export function normalizeEntityUrl(value: string): string {
  if (!value.startsWith("/") && !/^https?:\/\//.test(value)) return value;
  if (value.startsWith("//")) return value;
  let url: URL;
  try {
    url = new URL(value, "https://www.maruderm.com.ua");
  } catch {
    return value;
  }
  if (!STOREFRONT_HOSTS.has(url.hostname) || !ENTITY_PATH.test(url.pathname)) return value;
  return `${url.pathname.replace(/\/+$/, "")}${url.search}${url.hash}`;
}

export function entityPath(value: string, locale: Locale): string {
  const url = new URL(normalizeEntityUrl(value), "https://www.maruderm.com.ua");
  return localizePathname(url.pathname, locale);
}

function decodedPath(path: string): string {
  try {
    return decodeURIComponent(path);
  } catch {
    return path;
  }
}

export function matchesEntityPath(requested: string, preferred: string): boolean {
  return decodedPath(requested) === decodedPath(preferred);
}
