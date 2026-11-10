import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";
import type { ProductBadge, ProductCardPromotion } from "@/lib/homepage";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";

export interface CatalogProduct {
  databaseId: number;
  sku?: string | null;
  name: string;
  slug: string;
  url: string;
  imageUrl: string;
  imageAlt: string;
  priceHtml: string;
  price: number | null;
  regularPrice: number | null;
  currency: string;
  categoryLabel: string;
  categorySlugs: string[];
  skinTypeSlugs: string[];
  concernSlugs: string[];
  hairNeedSlugs: string[];
  popularity: number;
  createdTimestamp: number;
  inStock: boolean;
  purchasable: boolean;
  badge: ProductBadge | null;
  promotion: ProductCardPromotion | null;
}

export interface FilterOption {
  value: string;
  canonicalValue?: string;
  label: string;
  count: number;
  depth: number;
  url: string;
  description: string;
}

export interface AttributeOption {
  value: string;
  label: string;
  count: number;
}

export interface NavCategory {
  value: string;
  canonicalValue?: string;
  label: string;
  url: string;
  imageUrl: string;
  tone: string;
}

export interface Catalog {
  products: CatalogProduct[];
  categoryOptions: FilterOption[];
  skinTypeOptions: AttributeOption[];
  concernOptions: AttributeOption[];
  hairNeedOptions: AttributeOption[];
  navigationCategories: NavCategory[];
}

// Existence is independent of product count: a known empty category stays valid.
export function findCatalogCategory(catalog: Catalog, slug: string) {
  return catalog.categoryOptions.find(
    (option) => option.value === slug || option.canonicalValue === slug,
  );
}

const CATALOG_QUERY = /* GraphQL */ `
  query MarudermCatalog($language: String!) {
    marudermCatalog(language: $language) {
      products {
        databaseId
        sku
        name
        slug
        url
        imageUrl
        imageAlt
        priceHtml
        price
        regularPrice
        currency
        categoryLabel
        categorySlugs
        skinTypeSlugs
        concernSlugs
        hairNeedSlugs
        popularity
        createdTimestamp
        inStock
        purchasable
        badge {
          tone
          label
        }
        promotion {
          heading
          items
          imageUrl
          imageSource
          tone
        }
      }
      categoryOptions {
        value
        canonicalValue
        label
        count
        depth
        url
        description
      }
      skinTypeOptions {
        value
        label
        count
      }
      concernOptions {
        value
        label
        count
      }
      hairNeedOptions {
        value
        label
        count
      }
      navigationCategories {
        value
        canonicalValue
        label
        url
        imageUrl
        tone
      }
    }
  }
`;

export async function getCatalog(language: Locale = DEFAULT_LOCALE): Promise<Catalog> {
  const data = await fetchCachedGraphQL<{ marudermCatalog: Catalog }>(CATALOG_QUERY, {
    language,
  });

  return proxyMediaUrls(data.marudermCatalog);
}

const PRODUCTS_BY_IDS_QUERY = /* GraphQL */ `
  query MarudermProductsByIds($ids: [Int!]!, $language: String!) {
    marudermProductsByIds(ids: $ids, language: $language) {
      databaseId
      sku
      name
      slug
      url
      imageUrl
      imageAlt
      priceHtml
      price
      regularPrice
      currency
      categoryLabel
      categorySlugs
      skinTypeSlugs
      concernSlugs
      hairNeedSlugs
      popularity
      createdTimestamp
      inStock
      purchasable
      badge {
        tone
        label
      }
      promotion {
        heading
        items
        imageUrl
        imageSource
        tone
      }
    }
  }
`;

export async function getProductsByIds(
  ids: number[],
  language: Locale = DEFAULT_LOCALE,
): Promise<CatalogProduct[]> {
  if (ids.length === 0) return [];

  const data = await fetchCachedGraphQL<{ marudermProductsByIds: CatalogProduct[] }>(
    PRODUCTS_BY_IDS_QUERY,
    { ids, language },
  );

  return proxyMediaUrls(data.marudermProductsByIds);
}
