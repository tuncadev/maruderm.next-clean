import type { Metadata } from "next";
import { getCatalog } from "@/lib/catalog";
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
  const [catalog, counterpartCatalog, dictionary] = await Promise.all([getCatalog(locale), getCatalog(locale === "ru" ? "uk" : "ru"), getDictionary(locale)]);
  const leafSlug = slug[slug.length - 1] ?? "";
  const category = catalog.categoryOptions.find((option) => option.value === leafSlug);
  const counterpartCategory = category && counterpartCatalog.categoryOptions.find(
    (option) => option.canonicalValue === (category.canonicalValue ?? category.value),
  );
  const path = localizePathname(`/catalog/${slug.join("/")}`, locale);
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);
  const title = category?.label ?? dictionary.ui.catalogFallback;
  const description = category?.description?.trim() ||
    `${dictionary.ui.categoryBuyPrefix} ${title.toLocaleLowerCase(locale)} ${dictionary.ui.categoryBuyDescriptionSuffix}`;

  return createMetadata({
    title: `${title} Maruderm — ${dictionary.ui.buyInUkraine}`,
    description,
    path,
    image: catalog.navigationCategories.find((item) => item.value === leafSlug)?.imageUrl,
    index: !hasFilters && Boolean(category),
    languagePaths: category ? {
      [locale]: category.url,
      [locale === "ru" ? "uk" : "ru"]: counterpartCategory?.url ?? path,
    } : undefined,
  });
}

export default async function CatalogCategoryPage(props: PageProps<"/catalog/[...slug]">) {
  const [{ slug }, searchParams, locale] = await Promise.all([
    props.params,
    props.searchParams,
    getRequestLocale(),
  ]);
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);
  const leafSlug = slug[slug.length - 1] ?? null;
  const [catalog, dictionary] = await Promise.all([getCatalog(locale), getDictionary(locale)]);
  const category = catalog.categoryOptions.find(
    (option) => option.value === leafSlug || option.canonicalValue === leafSlug,
  );
  const resolvedCategorySlug = category?.value ?? leafSlug;

  const categoryProducts = catalog.products.filter((product) =>
    product.categorySlugs.includes(resolvedCategorySlug ?? ""),
  );
  const path = localizePathname(`/catalog/${slug.join("/")}`, locale);
  const categoryBreadcrumbs = slug.map((segment, index) => ({
    name: catalog.categoryOptions.find((option) => option.value === segment)?.label ?? segment,
    path: localizePathname(`/catalog/${slug.slice(0, index + 1).join("/")}`, locale),
  }));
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
