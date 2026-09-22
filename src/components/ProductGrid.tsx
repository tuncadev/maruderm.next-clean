"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import type { ProductCard as ProductCardData, SectionCopy } from "@/lib/homepage";
import ProductCard from "@/components/ProductCard";
import { ArrowIcon } from "@/components/icons";
import type { Locale } from "@/i18n/config";
import { localizePathname } from "@/i18n/pathname";
import type { StorefrontDictionary } from "@/i18n/dictionaries/types";

interface ProductGridProps {
  products: ProductCardData[];
  copy: SectionCopy;
  catalogUrl: string;
  locale: Locale;
  dictionary: StorefrontDictionary;
}

const PRODUCT_PACK_SIZE = 12;
const LOAD_MORE_DELAY_MS = 450;

export default function ProductGrid({
  products,
  copy,
  catalogUrl,
  locale,
  dictionary,
}: ProductGridProps) {
  const [visibleCount, setVisibleCount] = useState(PRODUCT_PACK_SIZE);
  const [isLoading, setIsLoading] = useState(false);
  const loadTimerRef = useRef<number | null>(null);

  useEffect(() => () => {
    if (loadTimerRef.current !== null) window.clearTimeout(loadTimerRef.current);
  }, []);

  if (products.length === 0) {
    return null;
  }

  const visibleProducts = products.slice(0, visibleCount);
  const remainingCount = products.length - visibleProducts.length;

  const loadMore = () => {
    if (isLoading) return;
    setIsLoading(true);
    loadTimerRef.current = window.setTimeout(() => {
      setVisibleCount((current) => Math.min(current + PRODUCT_PACK_SIZE, products.length));
      setIsLoading(false);
      loadTimerRef.current = null;
    }, LOAD_MORE_DELAY_MS);
  };

  return (
    <section className="section home-products" id="new-products">
      <div className="shell">
        <header className="section-heading">
          <div>
            <span className="kicker">{copy.eyebrow}</span>
            <h2 dangerouslySetInnerHTML={{ __html: copy.heading }} />
          </div>
          <Link className="text-link" href={`${localizePathname(catalogUrl, locale)}?sort=newest`}>
            {dictionary.ui.viewAll}
            <ArrowIcon />
          </Link>
        </header>
        <div className="product-grid" id="new-products-grid">
          {visibleProducts.map((product) => (
            <ProductCard key={product.databaseId} product={product} />
          ))}
        </div>
        {remainingCount > 0 && (
          <div className="home-products__load-more">
            <button
              className="button"
              type="button"
              aria-controls="new-products-grid"
              aria-busy={isLoading}
              disabled={isLoading}
              onClick={loadMore}
            >
              {isLoading ? (
                <>
                  <span className="home-products__spinner" aria-hidden="true" />
                  {locale === "ru" ? "Загружаем…" : "Завантажуємо…"}
                </>
              ) : (
                locale === "ru" ? "Показать ещё" : "Показати ще"
              )}
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
