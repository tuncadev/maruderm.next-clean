"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useWishlist } from "@/components/wishlist/WishlistProvider";
import { getProductsByIdsAction } from "@/app/actions/wishlist";
import type { CatalogProduct } from "@/lib/catalog";
import ProductCard from "@/components/ProductCard";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function WishlistPageView() {
  const { ids, ready } = useWishlist();
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const { locale, dictionary } = useStorefrontI18n();

  useEffect(() => {
    if (!ready || ids.length === 0) return;

    getProductsByIdsAction(ids, locale)
      .then(setProducts)
      .finally(() => setLoading(false));
  }, [ready, ids, locale]);

  const showEmpty = ready && (ids.length === 0 || (!loading && products.length === 0));

  if (showEmpty) {
    return (
      <div className="wishlist-page__empty">
        <p>{dictionary.wishlist.empty}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {dictionary.wishlist.browseCatalog}
        </Link>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.databaseId} product={product} />
      ))}
    </div>
  );
}
