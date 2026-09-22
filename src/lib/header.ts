import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export interface SiteChrome {
  siteName: string;
  logoUrl: string;
  searchActionUrl: string;
  accountUrl: string;
  wishlistUrl: string;
  cartUrl: string;
}

export interface SearchCategory {
  databaseId: number;
  name: string;
  slug: string;
  depth: number;
}

export interface MegaMenuLink {
  name: string;
  url: string;
}

export interface MegaMenuGroup {
  label: string;
  items: MegaMenuLink[];
}

export interface MegaMenuItem {
  name: string;
  slug: string;
  url: string;
  tone: "coral" | "yellow" | "mint" | "lilac" | "blue" | string;
  eyebrow: string;
  title: string;
  imageUrl: string;
  groups: MegaMenuGroup[];
}

export interface HeaderData {
  chrome: SiteChrome;
  searchCategories: SearchCategory[];
  megaMenu: MegaMenuItem[];
}

const HEADER_QUERY = /* GraphQL */ `
  query MarudermHeader($language: String!) {
    marudermSiteChrome(language: $language) {
      siteName
      logoUrl
      searchActionUrl
      accountUrl
      wishlistUrl
      cartUrl
    }
    marudermSearchCategories(language: $language) {
      databaseId
      name
      slug
      depth
    }
    marudermMegaMenu(language: $language) {
      name
      slug
      url
      tone
      eyebrow
      title
      imageUrl
      groups {
        label
        items {
          name
          url
        }
      }
    }
  }
`;

export async function getHeaderData(language: Locale = DEFAULT_LOCALE): Promise<HeaderData> {
  const data = await fetchCachedGraphQL<{
    marudermSiteChrome: SiteChrome;
    marudermSearchCategories: SearchCategory[];
    marudermMegaMenu: MegaMenuItem[];
  }>(HEADER_QUERY, { language });

  return proxyMediaUrls({
    chrome: data.marudermSiteChrome,
    searchCategories: data.marudermSearchCategories,
    megaMenu: data.marudermMegaMenu,
  });
}
