import Image from "next/image";
import Link from "next/link";
import ErrorPageVideo from "@/components/ErrorPageVideo";
import ProductCard from "@/components/ProductCard";
import { ArrowIcon } from "@/components/icons";
import { getCatalog } from "@/lib/catalog";
import { getRequestLocale } from "@/i18n/request";
import { localizePathname } from "@/i18n/pathname";

const copy = {
  uk: {
    empty: "Тут нічого немає",
    title: <>Здається, ця сторінка пішла <em>на догляд</em></>,
    description: "Посилання могло застаріти або адреса змінилася. Повернімося туди, де точно є щось корисне для вашого ритуалу.",
    catalog: "Перейти до каталогу",
    home: "На головну",
    categories: "Категорії каталогу",
    slowBeauty: "усвідомлена краса",
    dailyRitual: "ваш щоденний ритуал",
    meanwhile: "Поки ми шукаємо сторінку",
    ritualTitle: "Маленький ритуал для чистої шкіри",
    ritualDescription: "Почніть з делікатного очищення, додайте зволоження й завершіть догляд SPF. Три зрозумілі кроки — без зайвого шуму.",
    ritualLink: "Зібрати свій догляд",
    recommendationsEyebrow: "Можливо, ви шукали це",
    recommendationsTitle: "Рекомендовані засоби",
    viewAll: "Переглянути все",
    mediaLabel: "Текстури та нанесення засобів Maruderm для чистої шкіри",
    play: "Відтворити відео",
    pause: "Призупинити відео",
  },
  ru: {
    empty: "Здесь ничего нет",
    title: <>Кажется, эта страница ушла <em>на уход</em></>,
    description: "Ссылка могла устареть или адрес изменился. Вернёмся туда, где точно есть что-то полезное для вашего ритуала.",
    catalog: "Перейти в каталог",
    home: "На главную",
    categories: "Категории каталога",
    slowBeauty: "осознанная красота",
    dailyRitual: "ваш ежедневный ритуал",
    meanwhile: "Пока мы ищем страницу",
    ritualTitle: "Маленький ритуал для чистой кожи",
    ritualDescription: "Начните с деликатного очищения, добавьте увлажнение и завершите уход SPF. Три понятных шага — без лишнего шума.",
    ritualLink: "Собрать свой уход",
    recommendationsEyebrow: "Возможно, вы искали это",
    recommendationsTitle: "Рекомендованные средства",
    viewAll: "Посмотреть всё",
    mediaLabel: "Текстуры и нанесение средств Maruderm для чистой кожи",
    play: "Воспроизвести видео",
    pause: "Приостановить видео",
  },
};

export default async function NotFound() {
  const locale = await getRequestLocale();
  const labels = copy[locale];
  const catalogPath = localizePathname("/catalog", locale);
  const homePath = localizePathname("/", locale);
  const catalog = await getCatalog(locale).catch(() => null);
  const recommendedProducts = catalog
    ? [...catalog.products].sort((a, b) => b.popularity - a.popularity).slice(0, 4)
    : [];
  const heroProduct = recommendedProducts[0];

  return (
    <main id="main-content">
      <section className="error-hero" aria-labelledby="error-title">
        <div className="error-hero__wash" aria-hidden="true" />
        <div className="shell error-hero__inner">
          <div className="error-hero__copy">
            <span className="kicker">{labels.empty}</span>
            <p className="error-hero__code" aria-hidden="true">404</p>
            <h1 id="error-title">{labels.title}</h1>
            <p className="error-hero__description">{labels.description}</p>
            <div className="error-hero__actions">
              <Link className="button button--dark" href={catalogPath}>
                {labels.catalog} <ArrowIcon />
              </Link>
              <Link className="error-hero__home-link" href={homePath}>{labels.home}</Link>
            </div>
            {catalog && catalog.navigationCategories.length > 0 && (
              <nav aria-label={labels.categories}>
                <ul>
                  {catalog.navigationCategories.map((category) => (
                    <li key={category.value}>
                      <Link className="text-link" href={category.url}>{category.label}</Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
          </div>
          <div className="error-hero__art" aria-hidden="true">
            <span className="error-hero__orbit error-hero__orbit--one" />
            <span className="error-hero__orbit error-hero__orbit--two" />
            <span className="error-hero__bubble error-hero__bubble--one">{labels.slowBeauty}</span>
            <span className="error-hero__bubble error-hero__bubble--two">{labels.dailyRitual}</span>
            {heroProduct && (
              <Image
                src={heroProduct.imageUrl}
                alt=""
                width={600}
                height={600}
                priority
                sizes="(max-width: 767px) 245px, 430px"
              />
            )}
          </div>
        </div>
      </section>

      <section className="section error-video" aria-labelledby="error-video-title">
        <div className="shell error-video__card">
          <ErrorPageVideo
            mediaLabel={labels.mediaLabel}
            playLabel={labels.play}
            pauseLabel={labels.pause}
          />
          <div className="error-video__copy">
            <span className="kicker">{labels.meanwhile}</span>
            <h2 id="error-video-title">{labels.ritualTitle}</h2>
            <p>{labels.ritualDescription}</p>
            <Link className="text-link" href={`${catalogPath}?category=doglyad-za-oblychchyam`}>
              {labels.ritualLink} <ArrowIcon />
            </Link>
          </div>
        </div>
      </section>

      {recommendedProducts.length > 0 && (
        <section className="section error-products" aria-labelledby="error-products-title">
          <div className="shell">
            <header className="section-heading">
              <div>
                <span className="kicker">{labels.recommendationsEyebrow}</span>
                <h2 id="error-products-title">{labels.recommendationsTitle}</h2>
              </div>
              <Link className="text-link" href={`${catalogPath}?sort=popular`}>
                {labels.viewAll} <ArrowIcon />
              </Link>
            </header>
            <div className="product-grid">
              {recommendedProducts.map((product) => (
                <ProductCard key={product.databaseId} product={product} />
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
