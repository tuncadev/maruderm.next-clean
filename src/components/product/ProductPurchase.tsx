"use client";

import { useState } from "react";
import type { ProductDetail } from "@/lib/product";
import { useCart } from "@/components/cart/CartProvider";
import { CartIcon } from "@/components/icons";
import { useConsent } from "@/components/consent/ConsentProvider";
import { sendAnalyticsEvent } from "@/lib/analytics";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import RecoveryMessage from "@/components/errors/RecoveryMessage";

export default function ProductPurchase({ product }: { product: ProductDetail }) {
  const [quantity, setQuantity] = useState(1);
  const [justAdded, setJustAdded] = useState(false);
  const { pending, error, addItem } = useCart();
  const { choices } = useConsent();
  const { locale, dictionary } = useStorefrontI18n();
  const labels = dictionary.product;

  if (!product.inStock || !product.purchasable) {
    return (
      <div className="product-buy">
        <p className="product-buy__notify is-active">
          <span>
            <small>{labels.outOfStock}</small>
            <strong>{labels.unavailableHint}</strong>
          </span>
        </p>
      </div>
    );
  }

  const handleAddToCart = async () => {
    setJustAdded(false);
    if (!(await addItem(product.databaseId, quantity))) return;
    if (choices.analytics) {
      void sendAnalyticsEvent({
        eventType: "add_to_cart",
        path: location.pathname,
        objectType: "product",
        objectId: product.databaseId,
        objectName: product.name,
        categoryName: product.categoryName,
      });
    }
    setJustAdded(true);
  };

  return (
    <div className="product-buy">
      <div className="quantity-control" aria-label={labels.quantity}>
        <button
          type="button"
          aria-label={labels.decreaseQuantity}
          onClick={() => setQuantity((value) => Math.max(1, value - 1))}
        >
          −
        </button>
        <input
          className="qty"
          type="number"
          value={quantity}
          min={1}
          inputMode="numeric"
          autoComplete="off"
          aria-label={labels.quantity}
          onChange={(event) => setQuantity(Math.max(1, Number(event.target.value) || 1))}
        />
        <button type="button" aria-label={labels.increaseQuantity} onClick={() => setQuantity((value) => value + 1)}>
          +
        </button>
      </div>
      <button
        type="button"
        className={`single_add_to_cart_button product-buy__button${justAdded ? " is-added" : ""}`}
        disabled={pending}
        onClick={handleAddToCart}
      >
        <span>{pending ? labels.adding : justAdded ? labels.added : labels.addToCart}</span>
        <CartIcon />
      </button>
      {error && <RecoveryMessage locale={locale} />}
    </div>
  );
}
