import { getProduct } from "@/lib/product";
import { getCatalog } from "@/lib/catalog";
import { entityPath } from "@/lib/entity-paths";
import { localizePathname } from "@/i18n/pathname";
import type { Locale } from "@/i18n/config";

export async function resolveProductEntity(slug: string[], locale: Locale) {
  const leaf = slug.at(-1) ?? "";
  const product = await getProduct(leaf, locale);
  if (!product) return null;
  return {
    product,
    path: entityPath(product.url, locale),
    // Backend identity resolution recognizes localized/canonical product slugs.
    aliases: [localizePathname(`/tovar/${leaf}`, locale)],
  };
}

export async function resolveCategoryEntity(slug: string[], locale: Locale) {
  const catalog = await getCatalog(locale);
  const leaf = slug.at(-1) ?? "";
  const category = catalog.categoryOptions.find((option) => option.value === leaf || option.canonicalValue === leaf);
  if (!category) return null;
  return {
    catalog,
    category,
    path: entityPath(category.url, locale),
    // Known short links and canonical-language slugs only. Historical Turkish
    // paths remain explicit redirects in next.config.ts.
    aliases: [category.value, category.canonicalValue]
      .filter((value): value is string => Boolean(value))
      .map((value) => localizePathname(`/catalog/${value}`, locale)),
  };
}
