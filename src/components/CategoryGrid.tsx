import Link from "next/link";
import Image from "next/image";
import type { CategoryCard, SectionCopy } from "@/lib/homepage";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { ArrowIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

interface CategoryGridProps {
  categories: CategoryCard[];
  copy: SectionCopy;
  catalogUrl: string;
  locale: Locale;
  dictionary: StorefrontDictionary;
}

export default function CategoryGrid({
  categories,
  copy,
  catalogUrl,
  locale,
  dictionary,
}: CategoryGridProps) {
  if (categories.length === 0) {
    return null;
  }

  return (
    <section className="section category-section" id="home-categories">
      <div className="shell">
        <header className="section-heading">
          <div>
            <span className="kicker">{copy.eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: copy.heading }} />
          </div>
          <Link className="text-link" href={localizePathname(catalogUrl, locale)}>
            {dictionary.ui.viewAll}
            <ArrowIcon />
          </Link>
        </header>
        <div className="category-grid">
          {categories.map((category) => (
            <Link
              key={category.slug}
              className="category-card"
              href={localizePathname(toInternalPath(category.url), locale)}
              prefetch={false}
            >
              <Image
                src={category.imageUrl}
                alt={category.name}
                loading="lazy"
                sizes="(max-width: 560px) 100vw, (max-width: 900px) 50vw, 25vw"
                {...(imageDimensions(category.imageUrl) ?? { width: 768, height: 768 })}
              />
              <span className="category-card__meta">
                <strong>{category.name}</strong>
                <small>{category.inStockCount} {dictionary.ui.productsUnit}</small>
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
