import { fetchCachedGraphQL } from "@/lib/graphql";
import { CONTENT_PAGE_SLUGS, contentSourceSlug } from "@/lib/content-pages";

interface ModificationNode {
  databaseId: number;
  slug: string;
  modifiedGmt: string | null;
}

interface ModificationConnection {
  nodes: ModificationNode[];
  pageInfo: { hasNextPage: boolean };
}

const PRODUCT_MODIFICATIONS_QUERY = /* GraphQL */ `
  query SitemapProductModifications($ids: [Int]) {
    products(first: 100, where: { include: $ids }) {
      nodes { databaseId modifiedGmt }
      pageInfo { hasNextPage }
    }
  }
`;

const CONTENT_MODIFICATIONS_QUERY = /* GraphQL */ `
  query SitemapContentModifications($slugs: [String]) {
    pages(first: 100, where: { nameIn: $slugs }) {
      nodes { slug modifiedGmt }
      pageInfo { hasNextPage }
    }
  }
`;

/** WPGraphQL's modifiedGmt is UTC without a zone suffix. Never use fetch/build time. */
export function sourceLastModified(value: string | null): string | undefined {
  if (!value || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}Z`);
  if (!Number.isFinite(date.getTime())) return undefined;
  const normalized = date.toISOString();
  // Reject impossible dates that Date would silently roll into the next month.
  return normalized === `${value}.000Z` ? normalized : undefined;
}

function completeNodes(connection: ModificationConnection): ModificationNode[] {
  if (connection.pageInfo.hasNextPage) {
    throw new Error("Incomplete sitemap modification source response");
  }
  return connection.nodes;
}

export class SitemapModificationRepository {
  async read(productIds: number[]) {
    const ids = [...new Set(productIds)];
    const products = new Map<number, string>();
    // Bound each include query to the schema's page size, without truncating a catalog.
    for (let offset = 0; offset < ids.length; offset += 100) {
      const data = await fetchCachedGraphQL<{ products: ModificationConnection }>(
        PRODUCT_MODIFICATIONS_QUERY, { ids: ids.slice(offset, offset + 100) },
      );
      for (const product of completeNodes(data.products)) {
        const modified = sourceLastModified(product.modifiedGmt);
        if (modified) products.set(product.databaseId, modified);
      }
    }

    const data = await fetchCachedGraphQL<{ pages: ModificationConnection }>(
      CONTENT_MODIFICATIONS_QUERY, { slugs: CONTENT_PAGE_SLUGS.map(contentSourceSlug) },
    );
    const pages = new Map<string, string>();
    for (const page of completeNodes(data.pages)) {
      const modified = sourceLastModified(page.modifiedGmt);
      if (modified) pages.set(page.slug, modified);
    }

    return { products, pages };
  }
}
