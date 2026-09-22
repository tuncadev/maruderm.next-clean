import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  CONTENT_PAGE_SLUGS,
  contentPageRepository,
} from "@/lib/content-pages";
import { JsonLd, absoluteUrl, breadcrumbSchema, createMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";
import { LOCALE_DEFINITIONS } from "@/i18n/config";

export const revalidate = 300;

export function generateStaticParams() {
  return CONTENT_PAGE_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata(
  props: PageProps<"/[slug]">,
): Promise<Metadata> {
  const { slug } = await props.params;
  const locale = await getRequestLocale();
  const page = await contentPageRepository.find(slug, locale);
  const path = localizePathname(`/${slug}`, locale);

  if (!page) {
    return createMetadata({
      title: locale === "ru" ? "Страница не найдена — Maruderm" : "Сторінку не знайдено — Maruderm",
      description: locale === "ru" ? "Запрошенная страница не найдена." : "Запитану сторінку не знайдено.",
      path,
      index: false,
    });
  }

  return createMetadata({
    title: `${page.title} — ${locale === "ru" ? "Maruderm Украина" : "Maruderm Україна"}`,
    description: page.description,
    path: localizePathname(`/${page.slug}`, locale),
    type: "article",
  });
}

export default async function ContentPageRoute(props: PageProps<"/[slug]">) {
  const { slug } = await props.params;
  const locale = await getRequestLocale();
  const page = await contentPageRepository.find(slug, locale);

  if (!page) {
    notFound();
  }

  const path = localizePathname(`/${page.slug}`, locale);
  const schema = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": `${absoluteUrl(path)}#webpage`,
    name: page.title,
    description: page.description,
    url: absoluteUrl(path),
    inLanguage: LOCALE_DEFINITIONS[locale].htmlLang,
    isPartOf: { "@id": "https://www.maruderm.com.ua/#website" },
  };

  return (
    <>
      <JsonLd data={[schema, breadcrumbSchema([
        { name: locale === "ru" ? "Главная" : "Головна", path: localizePathname("/", locale) },
        { name: page.title, path },
      ])]} />
      <div
        className="legal-page"
        dangerouslySetInnerHTML={{ __html: page.html }}
      />
    </>
  );
}
