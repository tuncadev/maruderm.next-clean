import { normalizeEntityUrl } from "@/lib/entity-paths";

/** Strips a maruderm.dev absolute URL down to its path, for internal Next.js navigation. */
export function toInternalPath(externalUrl: string): string {
  try {
    return normalizeEntityUrl(new URL(externalUrl).pathname);
  } catch {
    return normalizeEntityUrl(externalUrl);
  }
}

const SIZED_FILENAME = /-(\d+)x(\d+)\.\w+(?:\?.*)?$/;

/**
 * WordPress-generated image filenames encode their exact intermediate-size
 * pixel dimensions (e.g. `...-600x600.webp`). Extracting them lets <img> tags
 * carry accurate width/height without a network round trip, so the browser
 * can reserve layout space before the image loads (avoids layout shift).
 * Returns null for URLs that don't follow this convention (e.g. originals).
 */
export function imageDimensions(url: string): { width: number; height: number } | null {
  const match = SIZED_FILENAME.exec(url);
  return match ? { width: Number(match[1]), height: Number(match[2]) } : null;
}

const WP_CONTENT_ORIGIN = /https?:\/\/[^/\s"']+\/wp-content\//g;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

/**
 * Rewrites every `.../wp-content/...` URL found anywhere in a value (including
 * inside HTML strings, e.g. inline images in rich-text fields) to the
 * same-origin `/media/...` proxy path, so the WordPress domain and wp-content
 * never appear in the rendered DOM. Safe to run over an entire API response --
 * strings without a wp-content URL pass through unchanged.
 */
export function proxyMediaUrls<T>(value: T): T {
  if (typeof value === "string") {
    return normalizeEntityUrl(value.replace(WP_CONTENT_ORIGIN, "/media/")) as unknown as T;
  }

  if (Array.isArray(value)) {
    return value.map(proxyMediaUrls) as unknown as T;
  }

  if (isPlainObject(value)) {
    const result: Record<string, unknown> = {};

    for (const [key, entry] of Object.entries(value)) {
      result[key] = proxyMediaUrls(entry);
    }

    return result as T;
  }

  return value;
}
