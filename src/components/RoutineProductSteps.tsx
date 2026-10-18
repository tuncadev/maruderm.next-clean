import "@/app/product-templates.css";
import ProductCard from "@/components/ProductCard";
import type { Locale } from "@/i18n/config";
import type { ProductCard as ProductCardData } from "@/lib/homepage";

const STEP_PRODUCT_IDS = [6038, 6064, 6060, 6027] as const;

const COPY = {
  uk: {
    eyebrow: "Сходинки ритуалу",
    heading: <>Крок за кроком.<br /><em>Без зайвого.</em></>,
    steps: ["Очистити", "Оновити", "Зволожити", "Захистити"],
  },
  ru: {
    eyebrow: "Шаги ритуала",
    heading: <>Шаг за шагом.<br /><em>Без лишнего.</em></>,
    steps: ["Очистить", "Обновить", "Увлажнить", "Защитить"],
  },
} as const;

interface RoutineProductStepsProps {
  locale: Locale;
  products: ProductCardData[];
}

export default function RoutineProductSteps({ locale, products }: RoutineProductStepsProps) {
  const copy = COPY[locale];
  const productById = new Map(products.map((product) => [product.databaseId, product]));
  const stepProducts = STEP_PRODUCT_IDS.map((id) => productById.get(id)).filter(
    (product): product is ProductCardData => Boolean(product),
  );

  if (stepProducts.length !== STEP_PRODUCT_IDS.length) return null;

  return (
    <section
      className="product-template product-template--steps"
      id="template-04"
      aria-labelledby="template-04-title"
    >
      <div className="shell">
        <header className="template-heading">
          <span>{copy.eyebrow}</span>
          <h2 id="template-04-title">{copy.heading}</h2>
        </header>
        <div className="template-steps">
          {stepProducts.map((product, index) => (
            <article key={product.databaseId}>
              <div className="template-steps__label">
                <span>0{index + 1}</span>
                <small>{copy.steps[index]}</small>
              </div>
              <div className="template-card">
                <ProductCard product={product} />
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
