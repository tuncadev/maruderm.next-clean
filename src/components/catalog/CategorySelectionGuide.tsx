import Link from "next/link";
import type { Catalog } from "@/lib/catalog";
import {
  categoryGuideAnchor,
  CLEANSING_CATEGORY_SLUG,
} from "@/lib/category-guides";
import type { CategoryGuideContent } from "@/lib/category-guides/types";
import { toInternalPath } from "@/lib/url";
import CleansingCategoryGuide from "./CleansingCategoryGuide";

interface CategorySelectionGuideProps {
  catalog: Catalog;
  categorySlug: string;
  guide: CategoryGuideContent;
}

// Only reproduce explicit title information. Missing size/SPF/concentration is
// left unknown, never inferred from a category, SKU or another product's name.
function titleSize(name: string): string {
  const match = /(?:^|\s)(\d+(?:[.,]\d+)?)\s*(мл|ml|г|gr)(?=\s|$|[|,])/i.exec(name);
  if (!match) return "Не зазначено в назві";
  const unit = /^(мл|ml)$/i.test(match[2]) ? "мл" : "г";
  return `${match[1]} ${unit}`;
}

function titleMarkings(name: string): string {
  const markings = name.match(/SPF\s*\d+\+?|\d+(?:[.,]\d+)?\s*%/gi);
  return markings?.join(" · ") || "Дивіться опис засобу";
}

export default function CategorySelectionGuide({ catalog, categorySlug, guide }: CategorySelectionGuideProps) {
  if (categorySlug === CLEANSING_CATEGORY_SLUG) {
    return <CleansingCategoryGuide catalog={catalog} />;
  }

  // Examples follow the catalog's existing order, not a sales or suitability
  // ranking. Match the actual category to avoid cross-category recommendations.
  const examples = catalog.products.filter(
    (product) => product.categorySlugs.includes(categorySlug),
  ).slice(0, 4);
  const relatedCategories = guide.related.flatMap((slug) => {
    const category = catalog.categoryOptions.find((item) => item.value === slug);
    return category ? [category] : [];
  });

  return (
    <section
      className="category-guide"
      id={categoryGuideAnchor(categorySlug)}
      aria-labelledby="category-guide-title"
    >
      <div className="shell">
        <div className="category-guide__panel">
          <span className="kicker">Допомога з вибором</span>
          <h2 id="category-guide-title">{guide.title}</h2>
          <p className="category-guide__intro">{guide.intro}</p>
          <div className="category-guide__answers">
            <div>
              <h3>На що звернути увагу</h3>
              <ul className="category-guide__criteria">
                {guide.criteria.map((criterion) => <li key={criterion}>{criterion}</li>)}
              </ul>
            </div>
            <div>
              <h3>{guide.question}</h3>
              <p>{guide.answer}</p>
            </div>
          </div>
          {examples.length > 0 && (
            <div className="category-guide__table" tabIndex={0} role="region" aria-label="Порівняння товарів категорії">
              <table>
                <caption>Порівняйте приклади з категорії</caption>
                <thead>
                  <tr>
                    <th scope="col">Засіб</th>
                    <th scope="col">Об’єм або маса в назві</th>
                    <th scope="col">Позначення в назві</th>
                  </tr>
                </thead>
                <tbody>
                  {examples.map((product) => (
                    <tr key={product.databaseId}>
                      <th scope="row"><Link href={toInternalPath(product.url)}>{product.name}</Link></th>
                      <td>{titleSize(product.name)}</td>
                      <td>{titleMarkings(product.name)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="category-guide__catalog-note">
                Це позначення з назв товарів. Повний склад, характеристики та спосіб
                застосування перевіряйте у відповідній картці й на пакованні.
              </p>
            </div>
          )}
          {relatedCategories.length > 0 && (
            <nav className="category-guide__next" aria-label="Пов’язані категорії догляду та макіяжу">
              <h3>Порівняйте також</h3>
              <ul className="category-guide__related">
                {relatedCategories.map((category) => (
                  <li key={category.value}>
                    <Link href={toInternalPath(category.url)}>{category.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>
          )}
          {guide.source && (
            <details className="category-guide__sources">
              <summary>Джерело інформації про маркування</summary>
              <p><a href={guide.source.url}>{guide.source.label}</a></p>
            </details>
          )}
        </div>
      </div>
    </section>
  );
}
