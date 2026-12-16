import { getHomepage } from "@/lib/homepage";
import { createMetadata, DEFAULT_DESCRIPTION, JsonLd, shopSchemaForLocale, websiteSchemaForLocale } from "@/lib/seo";
import HolidayHero from "@/components/holiday/HolidayHero";
import HolidayDropIn from "@/components/holiday/dropin/HolidayDropIn";
import CategoryGrid from "@/components/CategoryGrid";
import ProductGrid from "@/components/ProductGrid";
import Editorial from "@/components/Editorial";
import Routine from "@/components/Routine";
import ClosingCta from "@/components/ClosingCta";
import OpeningSaleSection from "@/components/OpeningSaleSection";
import RoutineProducts from "@/components/RoutineProducts";
import RoutineProductSteps from "@/components/RoutineProductSteps";
import CampaignPopup from "@/components/CampaignPopup";
import { getRequestLocale } from "@/i18n/request";
import { getDictionary } from "@/i18n/dictionaries";
import { localizePathname } from "@/i18n/pathname";
import { getCatalog } from "@/lib/catalog";
import type { MarudermHomepage } from "@/lib/homepage";

const CATALOG_URL = "/catalog";

export const revalidate = 60;

export async function generateMetadata() {
  const locale = await getRequestLocale();
  return createMetadata({
    title: locale === "ru" ? "Maruderm Украина — официальный магазин косметики" : "Maruderm Україна — офіційний магазин косметики",
    description: locale === "ru" ? "Официальный интернет-магазин Maruderm в Украине: действенные формулы для ухода за кожей, волосами и телом. Оригинальная продукция, удобная оплата и доставка по Украине." : DEFAULT_DESCRIPTION,
    path: localizePathname("/", locale),
  });
}

export default async function Home() {
  const locale = await getRequestLocale();
  const [rawHomepage, dictionary, catalog] = await Promise.all([getHomepage(), getDictionary(locale), getCatalog(locale)]);
  const homepage = localizeHomepage(rawHomepage, locale, catalog);

  return (
    <>
      <main id="main-content">
        <JsonLd data={[shopSchemaForLocale(locale), websiteSchemaForLocale(locale)]} />
        <HolidayHero locale={locale} />
        <OpeningSaleSection locale={locale} />
        <CategoryGrid
          categories={homepage.categories}
          copy={homepage.categoriesSection}
          catalogUrl={CATALOG_URL}
          locale={locale}
          dictionary={dictionary}
        />
        <HolidayDropIn placement="home_dropin" locale={locale} />
        <ProductGrid
          products={homepage.newProducts}
          copy={homepage.newProductsSection}
          catalogUrl={CATALOG_URL}
          locale={locale}
          dictionary={dictionary}
        />
        <RoutineProducts locale={locale} products={catalog.products} />
        <Editorial categories={homepage.editorial} copy={homepage.editorialSection} locale={locale} dictionary={dictionary} />
        <Routine copy={homepage.routineSection} steps={homepage.routineSteps} />
        <RoutineProductSteps locale={locale} products={catalog.products} />
        <ClosingCta copy={homepage.closingSection} catalogUrl={CATALOG_URL} locale={locale} dictionary={dictionary} />
      </main>
      <CampaignPopup />
    </>
  );
}

function localizeHomepage(
  homepage: MarudermHomepage,
  locale: "uk" | "ru",
  catalog: Awaited<ReturnType<typeof getCatalog>>,
): MarudermHomepage {
  const newestProducts = catalog.products.slice(0, 48);
  const heroNotes = locale === "ru"
    ? [
        { noteTop: "кожа прежде всего", noteBottom: "создано для реальной жизни" },
        { noteTop: "уход за волосами", noteBottom: "ежедневная защита" },
        { noteTop: "солнцезащитный уход", noteBottom: "ежедневная защита" },
        { noteTop: "уход за телом", noteBottom: "ежедневный комфорт" },
      ]
    : [
        { noteTop: "шкіра передусім", noteBottom: "створено для реального життя" },
        { noteTop: "догляд за волоссям", noteBottom: "щоденний захист" },
        { noteTop: "сонцезахисний догляд", noteBottom: "щоденний захист" },
        { noteTop: "догляд за тілом", noteBottom: "щоденний комфорт" },
      ];

  if (locale === "uk") {
    return {
      ...homepage,
      hero: homepage.hero.map((slide, index) => ({ ...slide, ...heroNotes[index] })),
      newProducts: newestProducts,
    };
  }

  const categoryByCanonicalSlug = new Map(
    catalog.categoryOptions.map((category) => [category.canonicalValue, category]),
  );
  const heroCopy = [
    { eyebrow: "Косметика нового поколения", heading: "Уход, который работает <em>в твоем ритме.</em>", description: "Активные формулы для ежедневных ритуалов — понятно, красиво и без лишнего.", primaryLabel: "Найти свой уход", secondaryLabel: "Смотреть новинки", productLabel: "Новинка", productName: "Деликатная энзимная фруктовая пилинг-пудра 60 г" },
    { eyebrow: "Уход за волосами", heading: "Сильные волосы <em>в твоем ритме.</em>", description: "Очищение, восстановление, стайлинг и защита для ежедневного ухода без перегрузки.", primaryLabel: "Выбрать уход", secondaryLabel: "Пройти диагностику", productLabel: "Уход за волосами", productName: "Термозащитный спрей-мист для волос с UV-защитой StyleGuard 200 мл" },
    { eyebrow: "Солнцезащитный уход", heading: "SPF каждый день. <em>Легко и без компромиссов.</em>", description: "Защита и комфорт для солнечных дней в городе, путешествиях и ежедневной рутине.", primaryLabel: "Выбрать SPF", secondaryLabel: "Смотреть все", productLabel: "Солнцезащитный уход", productName: "Увлажняющий солнцезащитный крем SPF 50 50 мл" },
    { eyebrow: "Уход за телом", heading: "Комфорт для кожи <em>на каждый день.</em>", description: "Очищение, увлажнение и восстановление для мягкой и ухоженной кожи тела.", primaryLabel: "Выбрать уход за телом", secondaryLabel: "Смотреть все", productLabel: "Уход за телом", productName: "Интенсивно увлажняющий крем для тела с мочевиной 10% 400 мл" },
  ];

  return {
    ...homepage,
    hero: homepage.hero.map((slide, index) => ({ ...slide, ...heroCopy[index], ...heroNotes[index] })),
    categoriesSection: { eyebrow: "Выбирайте по категории", heading: "С чего начнем?", description: "Выберите категорию, чтобы быстро перейти к нужному уходу." },
    categories: homepage.categories.map((category) => {
      const localized = categoryByCanonicalSlug.get(category.slug);
      return localized ? { ...category, name: localized.label, slug: localized.value, url: `/ru/catalog/${localized.value}` } : category;
    }),
    newProductsSection: { eyebrow: "Только что в Maruderm", heading: "Новинки для вашей полки", description: "Самые свежие формулы и средства, которые только появились в каталоге." },
    newProducts: newestProducts,
    editorialSection: { eyebrow: "Тематические подборки", heading: "Уход как время для себя", description: "Подборки, которые помогают превратить ежедневный уход в понятный ритуал." },
    editorial: homepage.editorial.map((category) => {
      const localized = categoryByCanonicalSlug.get(category.slug);
      return localized ? { ...category, name: localized.label, slug: localized.value, url: `/ru/catalog/${localized.value}` } : category;
    }),
    routineSection: { eyebrow: "Три простых шага", heading: "Рутина без перегрузки", description: "Последовательность, которую легко поддерживать каждый день." },
    routineSteps: [
      { tone: "aqua", step: "01", title: "Мягкое очищение", text: "Начните с чистой основы и комфортного ощущения после умывания." },
      { tone: "lilac", step: "02", title: "Целевое действие", text: "Добавьте сыворотку или тоник под актуальные потребности кожи." },
      { tone: "peach", step: "03", title: "Защита каждый день", text: "Завершайте рутину увлажнением и SPF независимо от сезона." },
    ],
    closingSection: { eyebrow: "Ваш уход, ваши правила", heading: "Найдите формулы, которые хочется использовать каждый день.", description: "Постройте собственную рутину из формул, отвечающих потребностям вашей кожи." },
  };
}
