import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";

export const HOLIDAY_CATALOG_PATH = "/catalog/sviatkovi-nabory";
const campaign = "holiday_sets";
export type HolidayPlacement = "home_hero" | "home_dropin" | "catalog_dropin" | "sets_catalog";

export function holidayOrigin(params: Record<string, string | string[] | undefined>): HolidayPlacement {
  if (params.utm_campaign === campaign && typeof params.utm_content === "string") {
    const source = params.utm_content.split(".")[0];
    if (source === "home_hero" || source === "home_dropin" || source === "catalog_dropin") return source;
  }
  return "sets_catalog";
}

// Leave utm_source for external acquisition. Internal placements go in utm_content.
export function holidayTracking(placement: HolidayPlacement, slug?: string) {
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
