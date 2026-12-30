import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

export const HOLIDAY_CATALOG_PATH = "/catalog/sviatkovi-nabory";
const campaign = "holiday_sets";
type SocialPlacement =
  | { source: "instagram" | "facebook"; format: "post" | "reel" | "story"; slug: string }
  | { source: "instagram" | "facebook"; format: "ad"; slug: string };
export type HolidayPlacement = "home_hero" | "home_dropin" | "catalog_dropin" | "sets_catalog" | SocialPlacement;

export function holidayOrigin(params: Record<string, string | string[] | undefined>): HolidayPlacement {
  if (params.utm_campaign === campaign && typeof params.utm_content === "string") {
    const [format, slug, extra] = params.utm_content.split(".");
    if (format === "home_hero" || format === "home_dropin" || format === "catalog_dropin") return format;
    const source = params.utm_source;
    if (slug && extra === undefined && /^[a-z0-9-]{1,64}$/.test(slug)) {
      if ((source === "instagram" || source === "facebook") && params.utm_medium === "social" &&
          (format === "post" || format === "reel" || format === "story")) {
        return { source, format, slug };
      }
      if ((source === "facebook" || source === "instagram") && params.utm_medium === "paid_social" && format === "ad") {
        return { source, format, slug };
      }
    }
  }
  return "sets_catalog";
}

// Retain the original social creative even when the shopper chooses another set.
export function holidayTracking(placement: HolidayPlacement, slug?: string): Record<string, string> {
  if (typeof placement === "object") {
    return {
      utm_source: placement.source,
      utm_medium: placement.format === "ad" ? "paid_social" : "social",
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
  const params = new URLSearchParams({
    ...(path === HOLIDAY_CATALOG_PATH && slug ? { set: slug } : {}),
    ...holidayTracking(placement, slug),
  });
  return `${localizePathname(path, locale)}?${params}`;
}
