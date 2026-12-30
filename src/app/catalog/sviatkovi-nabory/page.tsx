import Link from "next/link";
import { Fragment } from "react";
import type { Locale } from "@/i18n/config";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";
import { isCatalogIndexable } from "@/lib/catalogFilters";
import { breadcrumbSchema, createMetadata, JsonLd } from "@/lib/seo";
import { HOLIDAY_CATALOG_PATH, holidayOrigin, holidayTracking } from "@/lib/holidayLinks";
import Lineup, { ProductShadow } from "@/components/holiday/Lineup";
import HolidayGrid from "@/components/holiday/HolidayGrid";
import SetOffer from "@/components/holiday/SetOffer";
import { palette, sets } from "@/components/holiday/sets";
import styles from "@/components/holiday/holiday.module.css";
import "../catalog.css";

type Props = PageProps<"/catalog/sviatkovi-nabory">;

function collection(locale: Locale) {
  const ru = locale === "ru";
  return {
    path: localizePathname(HOLIDAY_CATALOG_PATH, locale),
    title: ru ? "Праздничные наборы" : "Святкові набори",
    description: ru
      ? "Восемь наборов Maruderm для лица, тела и волос. Выберите уход в подарок или порадуйте себя."
      : "Вісім наборів Maruderm для обличчя, тіла й волосся. Оберіть догляд на подарунок або потіште себе.",
  };
}

export async function generateMetadata({ searchParams }: Props) {
  return createMetadata({
    ...collection(await getRequestLocale()),
    index: isCatalogIndexable(await searchParams),
  });
}

export default async function HolidayCatalog({ searchParams }: Props) {
  const [locale, params] = await Promise.all([getRequestLocale(), searchParams]);
  const dictionary = await getDictionary(locale);
  const { title, description, path } = collection(locale);
  const breadcrumbs = [
    { name: dictionary.navigation.home, path: localizePathname("/", locale) },
    { name: dictionary.common.catalog, path: localizePathname("/catalog", locale) },
    { name: title, path },
  ];

  const placement = holidayOrigin(params);
  const selected = sets.find((set) => set.slug === params.set);
  // Older campaign links may lose their fragment in a social redirect.
  const featured = selected ?? sets.find((set) => {
    if (typeof placement === "object") return set.slug === placement.slug;
    return placement === "home_hero" && holidayTracking(placement, set.slug).utm_content === params.utm_content;
  });
  const ordered = featured ? [featured, ...sets.filter((set) => set !== featured)] : sets;

  return (
    <main className="maruderm-catalog">
      {isCatalogIndexable(params) && <JsonLd data={[breadcrumbSchema(breadcrumbs)]} />}
      <section className="catalog-hero">
        <div className="shell">
          <nav className="breadcrumbs" aria-label={dictionary.catalog.breadcrumbs}>
            {breadcrumbs.slice(0, -1).map((crumb) => (
              <Fragment key={crumb.path}>
                <Link href={crumb.path}>{crumb.name}</Link>
                <span>/</span>
              </Fragment>
            ))}
            <span aria-current="page">{title}</span>
          </nav>
          <div className="catalog-hero__content">
            <h1>{title}</h1>
            <p>{description}</p>
          </div>
        </div>
      </section>
      <svg width="0" height="0" aria-hidden="true" style={{ position: "absolute" }}>
        <defs>
          <ProductShadow />
          <path id="set-spark" d="M0-17 Q1-1 12 0 Q1 1 0 17 Q-1 1-12 0 Q-1-1 0-17" />
        </defs>
      </svg>
      <HolidayGrid targetSlug={selected?.slug}>
        {ordered.map((set) => (
          <article
            key={set.slug}
            id={set.slug}
            data-selected={set === selected || undefined}
            className={`${styles.campaign} ${styles.setCard}`}
            style={palette(set)}
          >
            <svg className={styles.displayCase} viewBox="30 54 540 446" aria-hidden="true">
              <circle cx="300" cy="288" r="209" fill="#ffffff0a" stroke="#fff6cd69" />
              <g className={styles.stars} fill="#ffebbe">
                <use href="#set-spark" x="112" y="195" />
                <use href="#set-spark" x="429" y="123" />
                <use href="#set-spark" x="501" y="233" />
              </g>
              <ellipse
                cx="300"
                cy="446"
                rx="252"
                ry="44"
                fill="#ffffff29"
                stroke="#ffe3a3aa"
                strokeWidth="2"
              />
              <Lineup set={set} />
            </svg>
            <div className={styles.cardCopy}>
              <h2>{set.title[locale].replace("|", " ")}</h2>
              <p>{set.description[locale]}</p>
              <SetOffer set={set} locale={locale} placement={placement} />
            </div>
          </article>
        ))}
      </HolidayGrid>
    </main>
  );
}
