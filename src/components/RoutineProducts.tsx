import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { ArrowIcon } from "@/components/icons";
import { localizePathname } from "@/i18n/pathname";
import type { Locale } from "@/i18n/config";
import type { ProductCard as ProductCardData } from "@/lib/homepage";

const ROUTINE_PRODUCT_IDS = [6062, 6030, 6027] as const;

const COPY = {
  uk: {
    eyebrow: "Рутина вже зібрана",
    heading: <>Три формули.<br /><em>Один легкий ритм.</em></>,
    description: "Не потрібно обирати все одразу. Почни з бази, додай активний крок і заверши захистом.",
    link: "Зібрати свою рутину",
    script: "щоденний ритуал",
    steps: [
      { note: "Початок", action: "Очистити" },
      { note: "Активний крок", action: "Підсилити" },
      { note: "Щоранку", action: "Захистити" },
    ],
  },
  ru: {
    eyebrow: "Рутина уже собрана",
    heading: <>Три формулы.<br /><em>Один лёгкий ритм.</em></>,
    description: "Не нужно выбирать всё сразу. Начните с основы, добавьте активный шаг и завершите защитой.",
    link: "Собрать свою рутину",
    script: "ежедневный ритуал",
    steps: [
      { note: "Начало", action: "Очистить" },
      { note: "Активный шаг", action: "Усилить" },
      { note: "Каждое утро", action: "Защитить" },
    ],
  },
} as const;

interface RoutineProductsProps {
  locale: Locale;
  products: ProductCardData[];
}

export default function RoutineProducts({ locale, products }: RoutineProductsProps) {
  const copy = COPY[locale];
  const productById = new Map(products.map((product) => [product.databaseId, product]));
  const routineProducts = ROUTINE_PRODUCT_IDS.map((id) => productById.get(id)).filter(
    (product): product is ProductCardData => Boolean(product),
  );

  if (routineProducts.length !== ROUTINE_PRODUCT_IDS.length) {
    return null;
  }

  return (
    <section className="section routine-products" aria-labelledby="routine-products-title">
      <div className="shell">
        <header className="routine-products__header">
          <div>
            <span className="kicker">{copy.eyebrow}</span>
            <h2 id="routine-products-title">{copy.heading}</h2>
          </div>
          <div className="routine-products__intro">
            <p>{copy.description}</p>
            <Link className="text-link" href={localizePathname("/catalog", locale)}>
              {copy.link}
              <ArrowIcon />
            </Link>
          </div>
        </header>

        <div className="routine-products__stage">
          <span className="routine-products__orbit routine-products__orbit--large" aria-hidden="true" />
          <span className="routine-products__orbit routine-products__orbit--small" aria-hidden="true" />
          <span className="routine-products__script" aria-hidden="true">{copy.script}</span>

          {routineProducts.map((product, index) => (
            <article
              className={`routine-products__item routine-products__item--${["cleanse", "treat", "protect"][index]}`}
              key={product.databaseId}
            >
              <div className="routine-products__step">
                <span>0{index + 1}</span>
                <div>
                  <small>{copy.steps[index].note}</small>
                  <strong>{copy.steps[index].action}</strong>
                </div>
              </div>
              <div className="routine-products__card">
                <ProductCard product={product} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
