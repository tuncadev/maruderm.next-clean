import type { Metadata } from "next";
import { normalizeEntityUrl } from "@/lib/entity-paths";
import { getPathnameLocale, localizePathname, stripLocalePrefix } from "@/i18n/pathname";
import { LOCALE_DEFINITIONS, isMultilingualEnabled, type Locale } from "@/i18n/config";

export const SITE_URL = "https://www.maruderm.com.ua";
export const SITE_NAME = "Maruderm Україна";
export const BRAND_NAME = "Maruderm";
export const DEFAULT_DESCRIPTION =
  "Офіційний інтернет-магазин Maruderm в Україні: дієві формули для догляду за шкірою, волоссям і тілом. Оригінальна продукція, зручна оплата та доставка по Україні.";
export const LOGO_PATH = "/media/uploads/2026/04/logo-5.png";
export const SOCIAL_PROFILES = [
  { label: "Instagram", url: "https://www.instagram.com/marudermua/" },
  { label: "TikTok", url: "https://www.tiktok.com/@maruderm" },
  { label: "Facebook", url: "https://www.facebook.com/profile.php?id=61593922139406" },
] as const;

type JsonLdObject = Record<string, unknown>;
type JsonLd = JsonLdObject | JsonLdObject[];

interface MetadataInput {
  title: string;
  description: string;
  path: string;
  image?: string;
  index?: boolean;
  follow?: boolean;
  type?: "website" | "article";
  languagePaths?: Partial<Record<Locale, string>>;
}

export function absoluteUrl(path: string): string {
  const url = new URL(normalizeEntityUrl(path), SITE_URL);

  if (url.hostname.endsWith("maruderm.dev") || url.hostname.endsWith("maruderm.com.ua")) {
    return new URL(`${url.pathname}${url.search}`, SITE_URL).toString();
  }

  return url.toString();
}

function conciseDescription(value: string): string {
  const clean = stripHtml(value);
  if (clean.length <= 160) return clean;

  const shortened = clean.slice(0, 157);
  const lastSpace = shortened.lastIndexOf(" ");
  return `${shortened.slice(0, lastSpace > 120 ? lastSpace : 157).trimEnd()}…`;
}

export function createMetadata({
  title,
  description,
  path,
  image,
  index = true,
  follow = true,
  type = "website",
  languagePaths,
}: MetadataInput): Metadata {
  const multilingual = isMultilingualEnabled();
  const canonical = absoluteUrl(path);
  const locale = getPathnameLocale(path);
  const siteName = locale === "ru" ? "Maruderm Украина" : SITE_NAME;
  const basePath = stripLocalePrefix(path);
  const ukPath = languagePaths?.uk ?? localizePathname(basePath, "uk");
  const ruPath = languagePaths?.ru ?? localizePathname(basePath, "ru");
  const summary = conciseDescription(description);
  const socialImage = image ?? localizePathname("/opengraph-image", locale);
  const images = [{
    url: absoluteUrl(socialImage),
    alt: title,
    ...(image ? {} : { width: 1200, height: 630 }),
  }];

  return {
    title: { absolute: title },
    description: summary,
    alternates: {
      canonical,
      languages: multilingual ? {
        "uk-UA": absoluteUrl(ukPath),
        "ru-UA": absoluteUrl(ruPath),
        "x-default": absoluteUrl(ukPath),
      } : undefined,
    },
    robots: {
      index,
      follow,
      googleBot: {
        index,
        follow,
        "max-image-preview": "large",
        "max-snippet": -1,
        "max-video-preview": -1,
      },
    },
    openGraph: {
      type,
      locale: LOCALE_DEFINITIONS[locale].openGraphLocale,
      alternateLocale: multilingual ? [LOCALE_DEFINITIONS[locale === "ru" ? "uk" : "ru"].openGraphLocale] : undefined,
      url: canonical,
      siteName,
      title,
      description: summary,
      images,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: summary,
      images: [absoluteUrl(socialImage)],
    },
  };
}

export function stripHtml(value: string): string {
  return value
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;|&#038;/gi, "&")
    .replace(/&#8372;|₴/g, "₴")
    .replace(/\s+/g, " ")
    .trim();
}

export function breadcrumbSchema(items: { name: string; path: string }[]): JsonLdObject {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteUrl(item.path),
    })),
  };
}

export function JsonLd({ data }: { data: JsonLd }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export const shopSchema: JsonLdObject = {
  "@context": "https://schema.org",
  "@type": "OnlineStore",
  "@id": `${SITE_URL}/#store`,
  name: SITE_NAME,
  alternateName: BRAND_NAME,
  url: `${SITE_URL}/`,
  logo: absoluteUrl(LOGO_PATH),
  image: absoluteUrl(LOGO_PATH),
  sameAs: SOCIAL_PROFILES.map((profile) => profile.url),
  description: DEFAULT_DESCRIPTION,
  email: "info@hzlglobal.com",
  telephone: "+380639584050",
  // Google's organization-level Option B supports the policy URL alone.
  // The policy is conditional; do not infer a fixed window or a blanket ban.
  hasMerchantReturnPolicy: {
    "@type": "MerchantReturnPolicy",
    merchantReturnLink: absoluteUrl("/povernennya"),
  },
  address: {
    "@type": "PostalAddress",
    streetAddress: "проспект Полковника Гуляєва, 107/1",
    addressLocality: "Лиманка",
    addressRegion: "Одеська область",
    postalCode: "67809",
    addressCountry: "UA",
  },
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer service",
    telephone: "+380639584050",
    email: "info@hzlglobal.com",
    areaServed: "UA",
    availableLanguage: ["uk"],
  },
};

export const websiteSchema: JsonLdObject = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  inLanguage: "uk-UA",
  publisher: { "@id": `${SITE_URL}/#store` },
  potentialAction: {
    "@type": "SearchAction",
    target: `${SITE_URL}/catalog?search={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export function shopSchemaForLocale(locale: Locale): JsonLdObject {
  if (locale === "uk") return shopSchema;
  return {
    ...shopSchema,
    name: "Maruderm Украина",
    description: "Официальный интернет-магазин Maruderm в Украине: действенные формулы для ухода за кожей, волосами и телом.",
    hasMerchantReturnPolicy: {
      "@type": "MerchantReturnPolicy",
      merchantReturnLink: absoluteUrl(localizePathname("/povernennya", locale)),
    },
    address: {
      "@type": "PostalAddress",
      streetAddress: "проспект Полковника Гуляева, 107/1",
      addressLocality: "Лиманка",
      addressRegion: "Одесская область",
      postalCode: "67809",
      addressCountry: "UA",
    },
    contactPoint: {
      "@type": "ContactPoint",
      contactType: "customer service",
      telephone: "+380639584050",
      email: "info@hzlglobal.com",
      areaServed: "UA",
      availableLanguage: ["uk", "ru"],
    },
  };
}

export function websiteSchemaForLocale(locale: Locale): JsonLdObject {
  return {
    ...websiteSchema,
    url: absoluteUrl(localizePathname("/", locale)),
    name: locale === "ru" ? "Maruderm Украина" : SITE_NAME,
    inLanguage: LOCALE_DEFINITIONS[locale].htmlLang,
    potentialAction: {
      "@type": "SearchAction",
      target: absoluteUrl(`${localizePathname("/catalog", locale)}?search={search_term_string}`),
      "query-input": "required name=search_term_string",
    },
  };
}
