import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { CONTENT_PAGE_SLUGS, contentSourceSlug } from "@/lib/content-pages";
import { localizePathname } from "@/i18n/pathname";
import { isMultilingualEnabled } from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";
import { SELLER_PAGE_PATH } from "@/lib/seller";
import { HOLIDAY_CATALOG_PATH } from "@/lib/holidayLinks";
import { SitemapModificationRepository } from "@/lib/sitemap-modifications";

/** Match Next's existing trailingSlash: false policy, preserving the root slash. */
function sitemapUrl(path: string): string {
  const url = new URL(absoluteUrl(path));
  url.pathname = url.pathname.replace(/\/+$/, "") || "/";
  url.search = "";
  url.hash = "";
  return url.toString();
}

const STATIC_PUBLIC_ROUTES = [
  { path: HOLIDAY_CATALOG_PATH, changeFrequency: "weekly" as const, priority: 0.8 },
  { path: SELLER_PAGE_PATH, changeFrequency: "monthly" as const, priority: 0.5 },
  { path: "/hair-analysis", changeFrequency: "monthly" as const, priority: 0.6 },
  { path: "/polityka-cookie", changeFrequency: "yearly" as const, priority: 0.3 },
];

export class SitemapDataProvider {
  async entries(): Promise<MetadataRoute.Sitemap> {
    const multilingual = isMultilingualEnabled();
    const [ukCatalog, ruCatalog] = await Promise.all([
      getCatalog("uk"),
      multilingual ? getCatalog("ru") : Promise.resolve({ products: [], categoryOptions: [] }),
    ]);
    const modifications = await new SitemapModificationRepository().read([
      ...ukCatalog.products.map((product) => product.databaseId),
      ...ruCatalog.products.map((product) => product.databaseId),
    ]);
    const alternates = (path: string) => {
      if (!multilingual) return undefined;
      const uk = sitemapUrl(localizePathname(path, "uk"));
      return { languages: { uk, ru: sitemapUrl(localizePathname(path, "ru")), "x-default": uk } };
    };
    const pairedAlternates = (ukPath: string, ruPath: string) => {
      if (!multilingual) return undefined;
      const uk = sitemapUrl(ukPath);
      return { languages: { uk, ru: sitemapUrl(ruPath), "x-default": uk } };
    };
    const ruProducts = new Map(ruCatalog.products.map((product) => [product.databaseId, product]));
    const ukProducts = new Map(ukCatalog.products.map((product) => [product.databaseId, product]));
    const ruCategories = new Map(ruCatalog.categoryOptions.map((category) => [category.canonicalValue ?? category.value, category]));
    const ukCategories = new Map(ukCatalog.categoryOptions.map((category) => [category.canonicalValue ?? category.value, category]));

    return [
      { url: sitemapUrl("/"), changeFrequency: "weekly", priority: 1, alternates: alternates("/") },
      ...(multilingual ? [{ url: sitemapUrl("/ru"), changeFrequency: "weekly" as const, priority: 1, alternates: alternates("/") }] : []),
      { url: sitemapUrl("/catalog"), changeFrequency: "daily", priority: 0.9, alternates: alternates("/catalog") },
      ...(multilingual ? [{ url: sitemapUrl("/ru/catalog"), changeFrequency: "daily" as const, priority: 0.9, alternates: alternates("/catalog") }] : []),
      ...STATIC_PUBLIC_ROUTES.flatMap((route) => [
        { url: sitemapUrl(route.path), changeFrequency: route.changeFrequency, priority: route.priority, alternates: alternates(route.path) },
        ...(multilingual ? [{ url: sitemapUrl(localizePathname(route.path, "ru")), changeFrequency: route.changeFrequency, priority: route.priority, alternates: alternates(route.path) }] : []),
      ]),
      ...ukCatalog.categoryOptions.map((category) => ({
        url: sitemapUrl(category.url),
        changeFrequency: "weekly" as const,
        priority: category.depth === 0 ? 0.8 : 0.7,
        alternates: pairedAlternates(category.url, ruCategories.get(category.canonicalValue ?? category.value)?.url ?? category.url),
      })),
      ...ruCatalog.categoryOptions.map((category) => ({
        url: sitemapUrl(category.url),
        changeFrequency: "weekly" as const,
        priority: category.depth === 0 ? 0.8 : 0.7,
        alternates: pairedAlternates(ukCategories.get(category.canonicalValue ?? category.value)?.url ?? category.url, category.url),
      })),
      ...ukCatalog.products.map((product) => ({
        url: sitemapUrl(product.url),
        lastModified: modifications.products.get(product.databaseId),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: product.imageUrl ? [absoluteUrl(product.imageUrl)] : undefined,
        alternates: pairedAlternates(product.url, ruProducts.get(product.databaseId)?.url ?? product.url),
      })),
      ...ruCatalog.products.map((product) => ({
        url: sitemapUrl(product.url),
        lastModified: modifications.products.get(product.databaseId),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: product.imageUrl ? [absoluteUrl(product.imageUrl)] : undefined,
        alternates: pairedAlternates(ukProducts.get(product.databaseId)?.url ?? product.url, product.url),
      })),
      ...CONTENT_PAGE_SLUGS.map((slug) => ({
        url: sitemapUrl(`/${slug}`),
        lastModified: modifications.pages.get(contentSourceSlug(slug)),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: alternates(`/${slug}`),
      })),
      ...(multilingual ? CONTENT_PAGE_SLUGS : []).map((slug) => ({
        url: sitemapUrl(`/ru/${slug}`),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: alternates(`/${slug}`),
      })),
    ];
  }
}
