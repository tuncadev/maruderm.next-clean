import Link from "next/link";
import Image from "next/image";
import type { MouseEvent } from "react";
import type { NavCategory } from "@/lib/catalog";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

interface CategoryNavProps {
  categories: NavCategory[];
  activeSlug: string | null;
  onSelect: (slug: string) => void;
}

export default function CategoryNav({ categories, activeSlug, onSelect }: CategoryNavProps) {
  const { locale, dictionary } = useStorefrontI18n();
  if (categories.length === 0) return null;

  const handleClick = (event: MouseEvent<HTMLAnchorElement>, slug: string) => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    onSelect(slug);
  };

  return (
    <section className="catalog-categories" aria-labelledby="catalog-categories-title">
      <div className="shell">
        <h2 className="sr-only" id="catalog-categories-title">
          {dictionary.catalog.mainCategories}
        </h2>
        <ul className="catalog-categories__list">
          {categories.map((category) => {
            const isActive = category.value === activeSlug;

            return (
              <li
                key={category.value}
                className={`catalog-categories__item${isActive ? " is-active" : ""}`}
              >
                <Link
                  className={`catalog-categories__link catalog-categories__link--${category.tone}`}
                  href={localizePathname(toInternalPath(category.url), locale)}
                  prefetch={false}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) => handleClick(event, category.value)}
                >
                  <span className="catalog-categories__circle">
                    <Image
                      src={category.imageUrl}
                      alt=""
                      loading="lazy"
                      sizes="(max-width: 767px) 96px, 148px"
                      {...(imageDimensions(category.imageUrl) ?? { width: 300, height: 300 })}
                    />
                  </span>
                  <span className="catalog-categories__label">{category.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
