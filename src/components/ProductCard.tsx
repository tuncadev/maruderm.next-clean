"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";
import type { ProductCard as ProductCardData } from "@/lib/homepage";
import { toInternalPath, imageDimensions } from "@/lib/url";
import WishlistButton from "@/components/wishlist/WishlistButton";
import AddToCartButton from "@/components/cart/AddToCartButton";
import StockNotifyButton from "@/components/notifications/StockNotifyButton";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function ProductCard({ product }: { product: ProductCardData }) {
  const [promotionImageRequested, setPromotionImageRequested] = useState(false);
  const { locale, dictionary } = useStorefrontI18n();
  const href = localizePathname(toInternalPath(product.url), locale);
  const isAvailable = product.inStock && product.purchasable && product.priceHtml.trim() !== "";

  return (
    <article
      className={`product-card${isAvailable ? "" : " is-out-of-stock"}`}
      onPointerEnter={(event) => {
        if (event.pointerType === "mouse" && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
          setPromotionImageRequested(true);
        }
      }}
    >
      <Link
        className="product-card__image"
        href={href}
        prefetch={false}
        aria-label={`${dictionary.product.view} ${product.name}`}
        onFocus={() => setPromotionImageRequested(true)}
      >
        {product.badge && (
          <span
            className={`product-card__badge product-card__badge--${product.badge.tone} maruderm-product-badge maruderm-product-badge--${product.badge.tone}`}
          >
            {product.badge.label}
          </span>
        )}
        <span className="product-card__media product-card__media--primary">
          <Image
            src={product.imageUrl}
            alt={product.imageAlt}
            loading="lazy"
            sizes="(max-width: 560px) 50vw, (max-width: 900px) 33vw, 25vw"
            {...(imageDimensions(product.imageUrl) ?? { width: 600, height: 600 })}
          />
        </span>
        {product.promotion && (
          <div
            className={`product-card__promo product-card__promo--${product.promotion.tone}`}
            data-product-card-promo
            data-product-card-promo-source={product.promotion.imageSource}
            aria-hidden="true"
          >
            <div className="product-card__promo-copy">
              <strong className="product-card__promo-title">{product.promotion.heading}</strong>
              <ul className="product-card__promo-list">
                {product.promotion.items.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            {/* Opacity-hidden lazy images still download near the viewport.
                Keep the promo copy in SSR; request its art on hover/focus only. */}
            {promotionImageRequested && (
              <Image
                className="product-card__promo-image"
                src={product.promotion.imageUrl}
                alt=""
                loading="eager"
                sizes="(max-width: 560px) 45vw, (max-width: 900px) 28vw, 15vw"
                {...(imageDimensions(product.promotion.imageUrl) ?? { width: 600, height: 600 })}
              />
            )}
          </div>
        )}
      </Link>
      <WishlistButton productId={product.databaseId} />
      <div className="product-card__body">
        <span className="product-card__category">{product.categoryLabel}</span>
        <h3>
          <Link href={href} prefetch={false}>{product.name}</Link>
        </h3>
        <div className="product-card__footer">
          {isAvailable ? (
            <span
              className="product-card__price"
              dangerouslySetInnerHTML={{ __html: product.priceHtml }}
            />
          ) : (
            <span className="product-card__price product-card__price--unavailable">
              {dictionary.product.outOfStock}
            </span>
          )}
          {isAvailable ? (
            <AddToCartButton productId={product.databaseId} productName={product.name} />
          ) : (
            <StockNotifyButton productId={product.databaseId} productName={product.name} />
          )}
        </div>
        <span className="product-card__stock">
          <span />
          {isAvailable ? dictionary.product.inStock : dictionary.product.outOfStock}
        </span>
      </div>
    </article>
  );
}
