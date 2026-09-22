import { fetchCachedGraphQL } from "@/lib/graphql";
import { proxyMediaUrls } from "@/lib/url";

export interface SectionCopy {
  eyebrow: string;
  heading: string;
  description: string;
}

export interface HeroSlide {
  theme: "skin" | "hair" | "sun" | "makeup" | string;
  imagePosition: "left" | "right" | string;
  isActive: boolean;
  eyebrow: string;
  heading: string;
  description: string;
  primaryLabel: string;
  primaryUrl: string;
  secondaryLabel: string;
  secondaryUrl: string;
  noteTop: string;
  noteBottom: string;
  productLabel: string;
  productName: string;
  productImageUrl: string;
}

export interface CategoryCard {
  name: string;
  slug: string;
  url: string;
  imageUrl: string;
  inStockCount: number;
}

export interface ProductCard {
  databaseId: number;
  name: string;
  slug: string;
  url: string;
  imageUrl: string;
  imageAlt: string;
  priceHtml: string;
  categoryLabel: string;
  inStock: boolean;
  purchasable: boolean;
  badge: ProductBadge | null;
  promotion?: ProductCardPromotion | null;
}

export interface ProductBadge {
  tone: string;
  label: string;
}

export interface ProductCardPromotion {
  heading: string;
  items: string[];
  imageUrl: string;
  imageSource: string;
  tone: string;
}

export interface RoutineStep {
  tone: "aqua" | "lilac" | "peach" | string;
  step: string;
  title: string;
  text: string;
}

export interface MarudermHomepage {
  hero: HeroSlide[];
  heroProductsCount: number;
  heroCategoriesCount: number;
  categoriesSection: SectionCopy;
  categories: CategoryCard[];
  newProductsSection: SectionCopy;
  newProducts: ProductCard[];
  editorialSection: SectionCopy;
  editorial: CategoryCard[];
  routineSection: SectionCopy;
  routineSteps: RoutineStep[];
  closingSection: SectionCopy;
}

const HOMEPAGE_QUERY = /* GraphQL */ `
  query MarudermHomepage {
    marudermHomepage {
      hero {
        theme
        imagePosition
        isActive
        eyebrow
        heading
        description
        primaryLabel
        primaryUrl
        secondaryLabel
        secondaryUrl
        noteTop
        noteBottom
        productLabel
        productName
        productImageUrl
      }
      heroProductsCount
      heroCategoriesCount
      categoriesSection {
        eyebrow
        heading
        description
      }
      categories {
        name
        slug
        url
        imageUrl
        inStockCount
      }
      newProductsSection {
        eyebrow
        heading
        description
      }
      newProducts {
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
      }
      editorialSection {
        eyebrow
        heading
        description
      }
      editorial {
        name
        slug
        url
        imageUrl
        inStockCount
      }
      routineSection {
        eyebrow
        heading
        description
      }
      routineSteps {
        tone
        step
        title
        text
      }
      closingSection {
        eyebrow
        heading
        description
      }
    }
  }
`;

export async function getHomepage(): Promise<MarudermHomepage> {
  const data = await fetchCachedGraphQL<{ marudermHomepage: MarudermHomepage }>(
    HOMEPAGE_QUERY,
    undefined,
    60,
  );

  return proxyMediaUrls(data.marudermHomepage);
}
