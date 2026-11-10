import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getProduct } from "@/lib/product";
import { getProductsByIds } from "@/lib/catalog";
import ProductDetailView from "@/components/product/ProductDetailView";
import {
  BRAND_NAME,
  JsonLd,
  absoluteUrl,
  breadcrumbSchema,
  createMetadata,
  stripHtml,
} from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";

export const revalidate = 300;

export async function generateMetadata(
  props: PageProps<"/tovar/[...slug]">,
): Promise<Metadata> {
  const [{ slug }, locale] = await Promise.all([props.params, getRequestLocale()]);
  const [product, counterpart, dictionary] = await Promise.all([
    getProduct(slug[slug.length - 1] ?? "", locale),
    getProduct(slug[slug.length - 1] ?? "", locale === "ru" ? "uk" : "ru"),
    getDictionary(locale),
  ]);
  const labels = dictionary.productDetail;
  const path = localizePathname(`/tovar/${slug.join("/")}`, locale);

  if (!product) {
    return createMetadata({
      title: labels.notFoundTitle,
      description: labels.notFoundDescription,
      path,
      index: false,
    });
  }

  const description = stripHtml(product.lead || product.descriptionHtml);

  return {
    ...createMetadata({
      title: `${product.name} — ${labels.buyTitleSuffix}`,
      description,
      path,
      image: product.images[0]?.url,
      languagePaths: {
        [locale]: product.url,
        [locale === "ru" ? "uk" : "ru"]: counterpart?.url ?? path,
      },
    }),
    keywords: [product.name, product.categoryName, BRAND_NAME, labels.cosmeticsKeyword, labels.buyKeyword],
  };
}

export default async function ProductPage(props: PageProps<"/tovar/[...slug]">) {
  const [{ slug }, locale] = await Promise.all([props.params, getRequestLocale()]);
  const [product, dictionary] = await Promise.all([
    getProduct(slug[slug.length - 1] ?? "", locale),
    getDictionary(locale),
  ]);

  if (!product) {
    notFound();
  }

  const [productCard] = await getProductsByIds([product.databaseId], locale);

  const path = localizePathname(`/tovar/${slug.join("/")}`, locale);
  const price = product.price;
  const productSchema = {
    "@context": "https://schema.org",
    "@type": "Product",
    "@id": `${absoluteUrl(path)}#product`,
    name: product.name,
    description: stripHtml(product.lead || product.descriptionHtml),
    url: absoluteUrl(path),
    image: product.images.map((image) => absoluteUrl(image.url)),
    sku: product.sku || undefined,
    category: product.categoryName,
    inLanguage: locale === "ru" ? "ru-UA" : "uk-UA",
    brand: { "@type": "Brand", name: BRAND_NAME },
    ...(typeof price === "number" && Number.isFinite(price) && price >= 0 && product.currency
      ? {
          offers: {
            "@type": "Offer",
            url: absoluteUrl(path),
            price: price.toFixed(2),
            priceCurrency: product.currency,
            availability: product.inStock
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@id": "https://www.maruderm.com.ua/#store" },
          },
        }
      : {}),
    ...(product.ratingAverage > 0 && product.reviewCount > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: product.ratingAverage,
            reviewCount: product.reviewCount,
            bestRating: 5,
            worstRating: 1,
          },
        }
      : {}),
    ...(product.review
      ? {
          review: {
            "@type": "Review",
            author: { "@type": "Person", name: product.review.authorName },
            reviewBody: stripHtml(product.review.content),
          },
        }
      : {}),
  };

  return (
    <>
      <JsonLd data={[productSchema, breadcrumbSchema([
        { name: dictionary.navigation.home, path: localizePathname("/", locale) },
        { name: dictionary.common.catalog, path: localizePathname("/catalog", locale) },
        { name: product.categoryName, path: product.categoryUrl },
        { name: product.name, path },
      ])]} />
      <ProductDetailView
        product={product}
        productCard={productCard ?? null}
        locale={locale}
        dictionary={dictionary}
      />
    </>
  );
}
