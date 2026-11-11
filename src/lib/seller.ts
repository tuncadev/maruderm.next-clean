import type { Locale } from "@/i18n/config";

// Public-offer seller-information section; owner agreed this factual source
// on 10 November 2026. Legal and operating addresses have distinct roles.
export const SELLER_CONTACT = {
  telephone: "+380639584050",
  displayTelephone: "+380 63 958 4050",
  email: "info@hzlglobal.com",
} as const;

export const SELLER_PAGE_PATH = "/pro-prodavtsia";

export const SELLER_LEGAL_ADDRESS: Record<Locale, string> = {
  uk: "65114, Україна, Одеська обл., м. Одеса, пр. Небесної Сотні, буд. 47/1, кв. 87",
  ru: "65114, Украина, Одесская обл., г. Одесса, пр. Небесной Сотни, д. 47/1, кв. 87",
};

export function sellerOperatingAddress(locale: Locale) {
  return {
    "@type": "PostalAddress",
    streetAddress: locale === "ru"
      ? "проспект Полковника Гуляева, 107/1, БЦ «А», 6 этаж, офис 602"
      : "проспект Полковника Гуляєва, 107/1, БЦ «А», 6 поверх, офіс 602",
    addressLocality: "Лиманка",
    addressRegion: locale === "ru" ? "Одесская область" : "Одеська область",
    postalCode: "67809",
    addressCountry: "UA",
  };
}
