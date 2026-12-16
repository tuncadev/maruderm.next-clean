import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

export const HOLIDAY_CATALOG_PATH = "/catalog/sviatkovi-nabory";
const campaign = "holiday_sets";
type InstagramPlacement = { format: "post" | "reel"; slug: string };
export type HolidayPlacement = "home_hero" | "home_dropin" | "catalog_dropin" | "sets_catalog" | InstagramPlacement;

export function holidayOrigin(params: Record<string, string | string[] | undefined>): HolidayPlacement {
  if (params.utm_campaign === campaign && typeof params.utm_content === "string") {
    const [source, slug, extra] = params.utm_content.split(".");
    if (
      params.utm_source === "instagram" && params.utm_medium === "social" &&
      (source === "post" || source === "reel") && slug && extra === undefined &&
      /^[a-z0-9-]{1,64}$/.test(slug)
    ) {
      return { format: source, slug };
    }
    if (source === "home_hero" || source === "home_dropin" || source === "catalog_dropin") return source;
  }
  return "sets_catalog";
}

// Retain the original Instagram creative even when the shopper chooses another set.
export function holidayTracking(placement: HolidayPlacement, slug?: string): Record<string, string> {
  if (typeof placement === "object") {
    return {
      utm_source: "instagram",
      utm_medium: "social",
      utm_campaign: campaign,
      utm_content: `${placement.format}.${placement.slug}`,
    };
  }
  return {
    utm_medium: "internal",
    utm_campaign: campaign,
    utm_content: slug ? `${placement}.${slug}` : placement,
  };
}

export function holidayLink(
  locale: Locale,
  path: typeof HOLIDAY_CATALOG_PATH | "/cart",
  placement: HolidayPlacement,
  slug?: string,
) {
  const params = new URLSearchParams(holidayTracking(placement, slug));
  return `${localizePathname(path, locale)}?${params}`;
}
