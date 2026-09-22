import type { MetadataRoute } from "next";
import { getCatalog } from "@/lib/catalog";
import { CONTENT_PAGE_SLUGS } from "@/lib/content-pages";
import { localizePathname } from "@/i18n/pathname";
import { isMultilingualEnabled } from "@/i18n/config";
import { absoluteUrl } from "@/lib/seo";

const STATIC_PUBLIC_ROUTES = [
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
    const alternates = (path: string) => {
      if (!multilingual) return undefined;
      const uk = absoluteUrl(localizePathname(path, "uk"));
      return { languages: { uk, ru: absoluteUrl(localizePathname(path, "ru")), "x-default": uk } };
    };
    const pairedAlternates = (ukPath: string, ruPath: string) => {
      if (!multilingual) return undefined;
      const uk = absoluteUrl(ukPath);
      return { languages: { uk, ru: absoluteUrl(ruPath), "x-default": uk } };
    };
    const ruProducts = new Map(ruCatalog.products.map((product) => [product.databaseId, product]));
    const ukProducts = new Map(ukCatalog.products.map((product) => [product.databaseId, product]));
    const ruCategories = new Map(ruCatalog.categoryOptions.map((category) => [category.canonicalValue ?? category.value, category]));
    const ukCategories = new Map(ukCatalog.categoryOptions.map((category) => [category.canonicalValue ?? category.value, category]));

    return [
      { url: absoluteUrl("/"), changeFrequency: "weekly", priority: 1, alternates: alternates("/") },
      ...(multilingual ? [{ url: absoluteUrl("/ru"), changeFrequency: "weekly" as const, priority: 1, alternates: alternates("/") }] : []),
      { url: absoluteUrl("/catalog"), changeFrequency: "daily", priority: 0.9, alternates: alternates("/catalog") },
      ...(multilingual ? [{ url: absoluteUrl("/ru/catalog"), changeFrequency: "daily" as const, priority: 0.9, alternates: alternates("/catalog") }] : []),
      ...STATIC_PUBLIC_ROUTES.flatMap((route) => [
        { url: absoluteUrl(route.path), changeFrequency: route.changeFrequency, priority: route.priority, alternates: alternates(route.path) },
        ...(multilingual ? [{ url: absoluteUrl(localizePathname(route.path, "ru")), changeFrequency: route.changeFrequency, priority: route.priority, alternates: alternates(route.path) }] : []),
      ]),
      ...ukCatalog.categoryOptions.map((category) => ({
        url: absoluteUrl(category.url),
        changeFrequency: "weekly" as const,
        priority: category.depth === 0 ? 0.8 : 0.7,
        alternates: pairedAlternates(category.url, ruCategories.get(category.canonicalValue ?? category.value)?.url ?? category.url),
      })),
      ...ruCatalog.categoryOptions.map((category) => ({
        url: absoluteUrl(category.url),
        changeFrequency: "weekly" as const,
        priority: category.depth === 0 ? 0.8 : 0.7,
        alternates: pairedAlternates(ukCategories.get(category.canonicalValue ?? category.value)?.url ?? category.url, category.url),
      })),
      ...ukCatalog.products.map((product) => ({
        url: absoluteUrl(product.url),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: product.imageUrl ? [absoluteUrl(product.imageUrl)] : undefined,
        alternates: pairedAlternates(product.url, ruProducts.get(product.databaseId)?.url ?? product.url),
      })),
      ...ruCatalog.products.map((product) => ({
        url: absoluteUrl(product.url),
        changeFrequency: "weekly" as const,
        priority: 0.8,
        images: product.imageUrl ? [absoluteUrl(product.imageUrl)] : undefined,
        alternates: pairedAlternates(ukProducts.get(product.databaseId)?.url ?? product.url, product.url),
      })),
      ...CONTENT_PAGE_SLUGS.map((slug) => ({
        url: absoluteUrl(`/${slug}`),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: alternates(`/${slug}`),
      })),
      ...(multilingual ? CONTENT_PAGE_SLUGS : []).map((slug) => ({
        url: absoluteUrl(`/ru/${slug}`),
        changeFrequency: "monthly" as const,
        priority: 0.5,
        alternates: alternates(`/${slug}`),
      })),
    ];
  }
}
