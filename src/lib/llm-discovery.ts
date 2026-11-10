import type { Catalog, CatalogProduct, FilterOption } from "@/lib/catalog";
import { absoluteUrl, BRAND_NAME, DEFAULT_DESCRIPTION, SITE_NAME } from "@/lib/seo";

const TEXT_HEADERS = {
  "Content-Type": "text/plain; charset=utf-8",
  "Cache-Control": "public, max-age=300, s-maxage=3600, stale-while-revalidate=86400",
  "X-Content-Type-Options": "nosniff",
} as const;

function markdownText(value: string): string {
  return value.replace(/[\[\]]/g, "").replace(/\s+/g, " ").trim();
}

function markdownLink(label: string, path: string, description?: string): string {
  const suffix = description ? `: ${markdownText(description)}` : "";
  return `- [${markdownText(label)}](${absoluteUrl(path)})${suffix}`;
}

function categoryLines(categories: FilterOption[]): string[] {
  return categories.map((category) => markdownLink(category.label, category.url, category.description));
}

function productLines(products: CatalogProduct[]): string[] {
  return products.map((product) => {
    const availability = product.inStock ? "in stock" : "currently out of stock";
    const price = product.price === null ? "price available on product page" : `${product.price.toFixed(2)} ${product.currency}`;
    return markdownLink(product.name, product.url, `${product.categoryLabel}; ${price}; ${availability}`);
  });
}

export class LlmDiscoveryDocument {
  static concise(): string {
    return [
      `# ${SITE_NAME}`,
      "",
      `> ${DEFAULT_DESCRIPTION}`,
      "",
      `${BRAND_NAME} is an official Ukrainian ecommerce storefront for skincare, haircare, body care, and sun-care products. The primary language is Ukrainian; Russian-language equivalents use the /ru path prefix. Prices are in Ukrainian hryvnia (UAH), and delivery is within Ukraine.`,
      "",
      "## Primary pages",
      "",
      markdownLink("Ukrainian homepage", "/"),
      markdownLink("Ukrainian catalog", "/catalog"),
      markdownLink("Russian homepage", "/ru"),
      markdownLink("Russian catalog", "/ru/catalog"),
      markdownLink("Hair analysis", "/hair-analysis"),
      "",
      "## Customer information",
      "",
      markdownLink("Delivery and payment", "/dostavka-i-oplata"),
      markdownLink("Returns", "/povernennya"),
      markdownLink("Frequently asked questions", "/faq"),
      markdownLink("Contacts", "/kontakty"),
      markdownLink("Terms and privacy", "/umovy-ta-konfidentsiinist"),
      "",
      "## Machine-readable resources",
      "",
      markdownLink("Expanded catalog guide", "/llms-full.txt"),
      markdownLink("XML sitemap", "/sitemap.xml"),
      markdownLink("Crawler policy", "/robots.txt"),
      "",
      "## Usage notes",
      "",
      "- Prefer canonical product and category URLs from the sitemap.",
      "- Treat live product pages as authoritative for price, stock, ingredients, and usage instructions.",
      "- Do not infer medical claims. Product information describes cosmetic care, not medical treatment.",
      "- Checkout, account, cart, login, registration, wishlist, and API routes are transactional or private and are not reference content.",
      "",
    ].join("\n");
  }

  static expanded(ukCatalog: Catalog, ruCatalog: Catalog): string {
    return [
      `# ${SITE_NAME}: catalog guide`,
      "",
      `> ${DEFAULT_DESCRIPTION}`,
      "",
      "This document provides a crawl-friendly directory of public Maruderm category and product pages. Live linked pages remain the authoritative source for current details.",
      "",
      "## Ukrainian categories",
      "",
      ...categoryLines(ukCatalog.categoryOptions),
      "",
      "## Ukrainian products",
      "",
      ...productLines(ukCatalog.products),
      "",
      "## Russian categories",
      "",
      ...categoryLines(ruCatalog.categoryOptions),
      "",
      "## Russian products",
      "",
      ...productLines(ruCatalog.products),
      "",
      "## Policies and support",
      "",
      markdownLink("Delivery and payment", "/dostavka-i-oplata"),
      markdownLink("Returns", "/povernennya"),
      markdownLink("Frequently asked questions", "/faq"),
      markdownLink("Contacts", "/kontakty"),
      markdownLink("Terms and privacy", "/umovy-ta-konfidentsiinist"),
      markdownLink("Public offer", "/public-offer"),
      markdownLink("Cookie policy", "/polityka-cookie"),
      "",
    ].join("\n");
  }

  static response(body: string): Response {
    return new Response(body, { headers: TEXT_HEADERS });
  }
}
