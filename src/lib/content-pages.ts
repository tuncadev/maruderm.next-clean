import { TERMS_AND_PRIVACY_SLUG } from "@/lib/routes";
import type { Locale } from "@/i18n/config";
import deliveryRu from "@/content/ru/dostavka-i-oplata.json";
import returnsRu from "@/content/ru/povernennya.json";
import contactsRu from "@/content/ru/kontakty.json";
import faqRu from "@/content/ru/faq.json";
import termsRu from "@/content/ru/umovy-ta-konfidentsiinist.json";
import offerRu from "@/content/ru/public-offer.json";

const WORDPRESS_URL = process.env.WORDPRESS_URL;

if (!WORDPRESS_URL) {
  throw new Error("WORDPRESS_URL is not set. Add it to .env.local.");
}

export const CONTENT_PAGE_SLUGS = [
  "dostavka-i-oplata",
  "povernennya",
  "kontakty",
  "faq",
  TERMS_AND_PRIVACY_SLUG,
  "public-offer",
] as const;

export type ContentPageSlug = (typeof CONTENT_PAGE_SLUGS)[number];

export interface ContentPage {
  slug: ContentPageSlug;
  title: string;
  description: string;
  html: string;
}

const SOURCE_SLUGS: Partial<Record<ContentPageSlug, string>> = {
  [TERMS_AND_PRIVACY_SLUG]: "terms-and-privacy",
};

export function contentSourceSlug(slug: ContentPageSlug): string {
  return SOURCE_SLUGS[slug] ?? slug;
}

const MAIN_PATTERN = /<main(?:\s[^>]*)?>[\s\S]*?<\/main>/i;
const TITLE_PATTERN = /<title>([\s\S]*?)<\/title>/i;
const DESCRIPTION_PATTERN = /<meta\s+name=["']description["']\s+content=["']([^"']*)["']\s*\/?\s*>/i;
const MAX_SOURCE_REDIRECTS = 3;

function decodeEntities(value: string): string {
  return value
    .replaceAll("&#8211;", "–")
    .replaceAll("&#038;", "&")
    .replaceAll("&amp;", "&")
    .replaceAll("&quot;", '"')
    .replaceAll("&#039;", "'")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function isContentPageSlug(slug: string): slug is ContentPageSlug {
  return CONTENT_PAGE_SLUGS.some((candidate) => candidate === slug);
}

const RUSSIAN_PAGES: Record<ContentPageSlug, ContentPage> = {
  "dostavka-i-oplata": deliveryRu as ContentPage,
  povernennya: returnsRu as ContentPage,
  kontakty: contactsRu as ContentPage,
  faq: faqRu as ContentPage,
  [TERMS_AND_PRIVACY_SLUG]: termsRu as ContentPage,
  "public-offer": offerRu as ContentPage,
};

function localizeRussianHtmlLinks(html: string): string {
  return html.replace(/href="\/(?!ru(?:\/|")|media\/|api\/)/g, 'href="/ru/');
}

function contentTitle(value: string): string {
  return decodeEntities(value).replace(/\s+[–-]\s+Maruderm(?: Ukraine| Україна| Украина)?$/i, "");
}

/** Reads the canonical server-rendered content page from the WordPress source. */
export class WordPressContentPageRepository {
  private async fetchSource(sourceUrl: URL): Promise<Response | null> {
    let currentUrl = sourceUrl;

    for (let redirectCount = 0; redirectCount <= MAX_SOURCE_REDIRECTS; redirectCount += 1) {
      const response = await fetch(currentUrl, {
        headers: {
          "X-Maruderm-Content-Source": "1",
        },
        redirect: "manual",
        next: { revalidate: 300 },
      });

      if (response.status < 300 || response.status >= 400) {
        return response;
      }

      const location = response.headers.get("location");

      if (!location || redirectCount === MAX_SOURCE_REDIRECTS) {
        return null;
      }

      const redirectUrl = new URL(location, currentUrl);

      if (redirectUrl.origin !== sourceUrl.origin) {
        return null;
      }

      redirectUrl.searchParams.set("maruderm_headless_source", "1");
      currentUrl = redirectUrl;
    }

    return null;
  }

  async find(slug: string, locale: Locale = "uk"): Promise<ContentPage | null> {
    if (!isContentPageSlug(slug)) {
      return null;
    }

    if (locale === "ru") {
      const page = RUSSIAN_PAGES[slug];
      return { ...page, title: contentTitle(page.title), html: localizeRussianHtmlLinks(page.html) };
    }

    const sourceSlug = contentSourceSlug(slug);
    const sourceUrl = new URL(`/${sourceSlug}/`, WORDPRESS_URL);
    sourceUrl.searchParams.set("maruderm_headless_source", "1");
    const response = await this.fetchSource(sourceUrl);

    if (!response?.ok) {
      return null;
    }

    const source = await response.text();
    const html = source.match(MAIN_PATTERN)?.[0];

    if (!html) {
      return null;
    }

    const sourceTitle = source.match(TITLE_PATTERN)?.[1] ?? "Maruderm";
    const description = source.match(DESCRIPTION_PATTERN)?.[1] ?? "";

    return {
      slug,
      title: contentTitle(sourceTitle),
      description: decodeEntities(description),
      html: html.replaceAll(`${WORDPRESS_URL}/`, "/"),
    };
  }
}

export const contentPageRepository = new WordPressContentPageRepository();
