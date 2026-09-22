import ProductCard from "@/components/ProductCard";
import type { CatalogProduct } from "@/lib/catalog";
import type { Locale } from "@/i18n/config";

const PRODUCT_COUNT = 5;

const COPY = {
  uk: {
    eyebrow: "Вибір редакції",
    heading: <>Ми вже <em>відібрали найцікавіше.</em></>,
    note: "П’ять формул · п’ять різних приводів подбати про себе",
  },
  ru: {
    eyebrow: "Выбор редакции",
    heading: <>Мы уже <em>выбрали самое интересное.</em></>,
    note: "Пять формул · пять разных поводов позаботиться о себе",
  },
} as const;

interface EditorialProductFanProps {
  products: CatalogProduct[];
  activeCategorySlug: string | null;
  locale: Locale;
}

function score(seed: string, productId: number): number {
  const value = `${seed}:${productId}`;
  let hash = 2166136261;

  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }

  return hash >>> 0;
}

function ranked(products: CatalogProduct[], seed: string): CatalogProduct[] {
  return [...products].sort(
    (first, second) => score(seed, first.databaseId) - score(seed, second.databaseId),
  );
}

function uniqueProducts(groups: CatalogProduct[][]): CatalogProduct[] {
  const seen = new Set<number>();

  return groups.flat().filter((product) => {
    if (seen.has(product.databaseId)) return false;
    seen.add(product.databaseId);
    return true;
  });
}

function selectProducts(products: CatalogProduct[], activeCategorySlug: string | null): CatalogProduct[] {
  const available = products.filter(
    (product) => product.inStock && product.purchasable && product.price !== null,
  );
  const seed = activeCategorySlug ?? "catalog";

  if (activeCategorySlug) {
    const exact = available.filter((product) => product.categorySlugs.includes(activeCategorySlug));
    const relatedSlugs = new Set(exact.flatMap((product) => product.categorySlugs));
    const related = available.filter((product) =>
      product.categorySlugs.some((slug) => relatedSlugs.has(slug)),
    );

    return uniqueProducts([
      ranked(exact, `${seed}:exact`),
      ranked(related, `${seed}:related`),
      ranked(available, `${seed}:fallback`),
    ]).slice(0, PRODUCT_COUNT);
  }

  const shuffled = ranked(available, seed);
  const categoryMix: CatalogProduct[] = [];
  const usedCategories = new Set<string>();

  shuffled.forEach((product) => {
    if (categoryMix.length === PRODUCT_COUNT || usedCategories.has(product.categoryLabel)) return;
    usedCategories.add(product.categoryLabel);
    categoryMix.push(product);
  });

  return uniqueProducts([categoryMix, shuffled]).slice(0, PRODUCT_COUNT);
}

export default function EditorialProductFan({
  products,
  activeCategorySlug,
  locale,
}: EditorialProductFanProps) {
  const selectedProducts = selectProducts(products, activeCategorySlug);
  const copy = COPY[locale];

  if (selectedProducts.length < PRODUCT_COUNT) return null;

  return (
    <section className="product-template product-template--fan" id="template-08" aria-labelledby="template-08-title">
      <div className="shell">
        <header className="template-heading template-heading--center">
          <span>{copy.eyebrow}</span>
          <h2 id="template-08-title">{copy.heading}</h2>
        </header>
        <div className="template-fan">
          {selectedProducts.map((product) => (
            <div className="template-card" key={product.databaseId}>
              <ProductCard product={product} />
            </div>
          ))}
        </div>
        <p className="template-fan__note">{copy.note}</p>
      </div>
    </section>
  );
}
