import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export interface SearchResult {
  databaseId: number;
  name: string;
  slug: string;
  url: string;
  imageUrl: string;
  imageAlt: string;
  priceHtml: string;
  categoryLabel: string;
  inStock: boolean;
}

const SEARCH_QUERY = /* GraphQL */ `
  query MarudermProductSearch($term: String!, $limit: Int, $language: String!) {
    marudermProductSearch(term: $term, limit: $limit, language: $language) {
      databaseId
      name
      slug
      url
      imageUrl
      imageAlt
      priceHtml
      categoryLabel
      inStock
    }
  }
`;

export async function searchProducts(
  term: string,
  limit = 6,
  language: Locale = DEFAULT_LOCALE,
): Promise<SearchResult[]> {
  const data = await fetchCachedGraphQL<{ marudermProductSearch: SearchResult[] }>(
    SEARCH_QUERY,
    { term, limit, language },
    60,
  );

  return proxyMediaUrls(data.marudermProductSearch);
}
