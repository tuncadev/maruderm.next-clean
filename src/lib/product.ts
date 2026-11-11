import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";
import type { ProductCard } from "@/lib/homepage";
import { DEFAULT_LOCALE, type Locale } from "@/i18n/config";
import { applyProductContentPilot } from "@/lib/product-content-pilot";

export interface ProductImage {
  key: string;
  url: string;
  thumbnailUrl: string;
}

export interface TextPair {
  title: string;
  text: string;
}

export interface ProductReview {
  authorName: string;
  content: string;
}

export interface ProductDetail {
  databaseId: number;
  name: string;
  slug: string;
  url: string;
  sku: string;
  priceHtml: string;
  price: number | null;
  regularPrice: number | null;
  currency: string;
  lead: string;
  descriptionHtml: string;
  inStock: boolean;
  purchasable: boolean;
  ratingAverage: number;
  reviewCount: number;
  categoryName: string;
  categoryUrl: string;
  images: ProductImage[];
  highlights: string[];
  fullIngredients: string;
  netWeight: string;
  boxDimensions: string;
  origin: string;
  shelfLife: string;
  benefits: TextPair[];
  ingredients: TextPair[];
  formula: string;
  routine: TextPair[];
  review: ProductReview | null;
  related: ProductCard[];
}

const PRODUCT_QUERY = /* GraphQL */ `
  query MarudermProduct($slug: String!, $language: String!) {
    marudermProduct(slug: $slug, language: $language) {
      databaseId
      name
      slug
      url
      sku
      priceHtml
      price
      regularPrice
      currency
      lead
      descriptionHtml
      inStock
      purchasable
      ratingAverage
      reviewCount
      categoryName
      categoryUrl
      images {
        key
        url
        thumbnailUrl
      }
      highlights
      fullIngredients
      netWeight
      boxDimensions
      origin
      shelfLife
      benefits {
        title
        text
      }
      ingredients {
        title
        text
      }
      formula
      routine {
        title
        text
      }
      review {
        authorName
        content
      }
      related {
        databaseId
        name
        slug
        url
        imageUrl
        imageAlt
        priceHtml
        categoryLabel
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
  }
`;

export async function getProduct(
  slug: string,
  language: Locale = DEFAULT_LOCALE,
): Promise<ProductDetail | null> {
  const data = await fetchCachedGraphQL<{ marudermProduct: ProductDetail | null }>(PRODUCT_QUERY, {
    slug,
    language,
  });

  return applyProductContentPilot(proxyMediaUrls(data.marudermProduct), language);
}
