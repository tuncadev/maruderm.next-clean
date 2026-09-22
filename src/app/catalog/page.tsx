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
  props: PageProps<"/catalog">,
): Promise<Metadata> {
  const searchParams = (await props.searchParams) as RawSearchParams;
  const locale = await getRequestLocale();
  const dictionary = await getDictionary(locale);
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);

  return createMetadata({
    title: dictionary.ui.catalogMetaTitle,
    description: dictionary.ui.catalogMetaDescription,
    path: localizePathname("/catalog", locale),
    index: !hasFilters,
  });
}

export default async function CatalogPage(props: PageProps<"/catalog">) {
  const [searchParams, locale] = await Promise.all([
    props.searchParams,
    getRequestLocale(),
  ]);
  const [catalog, dictionary] = await Promise.all([getCatalog(locale), getDictionary(locale)]);
  const path = localizePathname("/catalog", locale);
  const hasFilters = Object.values(searchParams).some((value) => value !== undefined);

  const schema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    "@id": `${absoluteUrl(path)}#collection`,
    name: dictionary.ui.catalogSchemaName,
    url: absoluteUrl(path),
    inLanguage: locale === "ru" ? "ru-UA" : "uk-UA",
    description: dictionary.ui.catalogSchemaDescription,
    mainEntity: {
      "@type": "ItemList",
      numberOfItems: catalog.products.length,
      itemListElement: catalog.products.map((product, index) => ({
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
        <JsonLd data={[schema, breadcrumbSchema([{ name: dictionary.navigation.home, path: localizePathname("/", locale) }, { name: dictionary.common.catalog, path }])]} />
      )}
      <CatalogView catalog={catalog} initialCategory={null} searchParams={searchParams} />
    </>
  );
}
