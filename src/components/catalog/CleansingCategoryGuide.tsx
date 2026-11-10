import Link from "next/link";
import type { Catalog } from "@/lib/catalog";
import { toInternalPath } from "@/lib/url";

export const CLEANSING_CATEGORY_SLUG = "zasoby-dlya-ochyshhennya-oblychchya";
export const CLEANSING_CATEGORY_INTRO =
  "Обирайте очищення за завданням: зняти макіяж і сонцезахист або змити щоденні забруднення та надлишки себуму. Порівняйте формати нижче, щоб знайти свій варіант.";

// T11 Ukrainian-only pilot requested by the owner. Product URLs come from the
// catalog; no stock, sales-rank or completed editorial-review claim is authored.
const choices = [
  {
    id: 5952,
    need: "Зняти макіяж і сонцезахист",
    label: "Очищувальна олія, 400 мл",
    difference: "Змивна формула з ніацинамідом і пантенолом.",
    source: "gentle-moisturizing-cleansing-oil-400-ml",
  },
  {
    id: 5904,
    need: "Очистити нормальну та жирну шкіру",
    label: "Очищувальний гель, 200 мл",
    difference: "Містить саліцилову кислоту; її концентрацію бренд не зазначає.",
    source: "purifying-face-cleansing-gel-for-normal-to-oily-skin-200-ml",
  },
  {
    id: 5971,
    need: "Обрати гель із рисовими компонентами",
    label: "Очищувальний засіб з рисом, 200 мл",
    difference: "Формула з рисовою водою, екстрактом рису та пантенолом.",
    source: "rice-radiant-purifying-cleanser-200-ml",
  },
] as const;

export default function CleansingCategoryGuide({ catalog }: { catalog: Catalog }) {
  const creamCategory = catalog.categoryOptions.find(
    (category) => category.value === "kremy-dlya-doglyadu-za-shkiroyu",
  );
  const availableChoices = choices.flatMap((choice) => {
    const product = catalog.products.find(
      (item) => item.databaseId === choice.id && item.categorySlugs.includes(CLEANSING_CATEGORY_SLUG),
    );
    return product ? [{ ...choice, url: toInternalPath(product.url) }] : [];
  });

  return (
    <section className="category-guide" id="yak-obraty-ochyshchennia" aria-labelledby="cleansing-guide-title">
      <div className="shell">
        <div className="category-guide__panel">
          <span className="kicker">Допомога з вибором</span>
          <h2 id="cleansing-guide-title">Який засіб для очищення обрати?</h2>
          <p className="category-guide__intro">
            Почніть із того, що потрібно змити: макіяж, сонцезахист чи щоденні забруднення.
            Після вмивання важливе відчуття комфорту, а не стягнутості.
          </p>
          {availableChoices.length > 0 && (
            <div className="category-guide__table" tabIndex={0} role="region" aria-label="Порівняння очищувальних засобів">
              <table>
                <caption>Порівняйте засоби за своїм завданням</caption>
                <thead>
                  <tr><th scope="col">Ваше завдання</th><th scope="col">Що розглянути</th><th scope="col">Відмінність</th></tr>
                </thead>
                <tbody>
                  {availableChoices.map((choice) => (
                    <tr key={choice.id}>
                      <th scope="row">{choice.need}</th>
                      <td><Link href={choice.url}>{choice.label}</Link></td>
                      <td>{choice.difference}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <div className="category-guide__answers">
            <div>
              <h3>Як користуватися?</h3>
              <p>
                Для наведених засобів бренд рекомендує нанесення на вологу шкіру,
                легкий масаж і ретельне змивання водою. Дотримуйтеся інструкції саме
                на вашому пакованні.
              </p>
            </div>
            <div>
              <h3>Чи потрібні всі три засоби?</h3>
              <p>
                Ні. Це різні варіанти очищення, а не обов’язкова багатокрокова схема.
                Обирайте за потребою, повним складом і власним комфортом.
              </p>
            </div>
          </div>
          {creamCategory && (
            <p className="category-guide__next">
              Після очищення за потреби доповніть догляд{" "}
              <Link href={toInternalPath(creamCategory.url)}>зволожувальним кремом</Link>.
            </p>
          )}
          <details className="category-guide__sources">
            <summary>Джерела інформації про засоби</summary>
            <ul>
              {choices.map((choice) => (
                <li key={choice.id}>
                  <a href={`https://www.marudermcosmetics.com/en/${choice.source}`}>
                    {choice.label} — склад і застосування на сайті бренду
                  </a>
                </li>
              ))}
            </ul>
          </details>
        </div>
      </div>
    </section>
  );
}
