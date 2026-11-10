import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
import { resolveCategoryRoute } from "@/lib/entity-routing";
import { entityPath } from "@/lib/entity-paths";
import CatalogView from "@/components/catalog/CatalogView";
import { createMetadata, JsonLd, absoluteUrl, breadcrumbSchema } from "@/lib/seo";
import type { RawSearchParams } from "@/lib/catalogFilters";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export const revalidate = 300;

export async function generateMetadata(
  props: PageProps<"/catalog/[...slug]">,
): Promise<Metadata> {
  const [{ slug }, searchParams, locale] = await Promise.all([
    props.params,
    props.searchParams as Promise<RawSearchParams>,
    getRequestLocale(),
  ]);
  const [{ catalog, category, path }, counterpartCatalog, dictionary] = await Promise.all([
    resolveCategoryRoute(slug, locale, searchParams), getCatalog(locale === "ru" ? "uk" : "ru"), getDictionary(locale),
  ]);
  const counterpartCategory = counterpartCatalog.categoryOptions.find(
    (option) => (option.canonicalValue ?? option.value) === (category.canonicalValue ?? category.value),
  );
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);
  const title = category?.label ?? dictionary.ui.catalogFallback;
  const description = category?.description?.trim() ||
    `${dictionary.ui.categoryBuyPrefix} ${title.toLocaleLowerCase(locale)} ${dictionary.ui.categoryBuyDescriptionSuffix}`;

  return createMetadata({
    title: `${title} Maruderm — ${dictionary.ui.buyInUkraine}`,
    description,
    path,
    image: catalog.navigationCategories.find((item) => item.value === category.value)?.imageUrl,
    index: !hasFilters,
    languagePaths: {
      [locale]: path,
      [locale === "ru" ? "uk" : "ru"]: counterpartCategory ? entityPath(counterpartCategory.url, locale === "ru" ? "uk" : "ru") : path,
    },
  });
}

export default async function CatalogCategoryPage(props: PageProps<"/catalog/[...slug]">) {
  const [{ slug }, searchParams, locale] = await Promise.all([
    props.params,
    props.searchParams,
    getRequestLocale(),
  ]);
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);
  const [{ catalog, category, path }, dictionary] = await Promise.all([
    resolveCategoryRoute(slug, locale, searchParams), getDictionary(locale),
  ]);
  const resolvedCategorySlug = category.value;

  const categoryProducts = catalog.products.filter((product) =>
    product.categorySlugs.includes(resolvedCategorySlug ?? ""),
  );
  const categoryBreadcrumbs = catalog.categoryOptions
    .map((option) => ({ name: option.label, path: entityPath(option.url, locale) }))
    .filter((item) => item.path === path || path.startsWith(`${item.path}/`))
    .sort((a, b) => a.path.length - b.path.length);
  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(path)}#collection`,
    name: category?.label ?? dictionary.ui.catalogFallback,
    description: category?.description || undefined,
    url: absoluteUrl(path),
    inLanguage: locale === "ru" ? "ru-UA" : "uk-UA",
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: categoryProducts.length,
      itemListElement: categoryProducts.map((product, index) => ({
        "@type": "ListItem",
        position: index + 1,
        url: absoluteUrl(product.url),
        name: product.name,
      })),
    },
  };

  return (
    <>
      {!hasFilters && (
        <JsonLd data={[schema, breadcrumbSchema([
          { name: dictionary.navigation.home, path: localizePathname("/", locale) },
          { name: dictionary.common.catalog, path: localizePathname("/catalog", locale) },
          ...categoryBreadcrumbs,
        ])]} />
      )}
      <CatalogView catalog={catalog} initialCategory={resolvedCategorySlug} searchParams={searchParams} />
    </>
  );
}
