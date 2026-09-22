"use client";

import Link from "next/link";
import RecoveryMessage from "@/components/errors/RecoveryMessage";
import { useCart } from "@/components/cart/CartProvider";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function CartPageView() {
  const { cart, pending, error, updateItem, removeItem } = useCart();
  const { locale, dictionary } = useStorefrontI18n();

  if (cart.items.length === 0 && error) return <RecoveryMessage locale={locale} />;

  if (cart.items.length === 0) {
    return (
      <div className="cart-page__empty">
        <p>{dictionary.cart.empty}</p>
        <Link className="button button--dark" href={localizePathname("/catalog", locale)}>
          {dictionary.ui.goToCatalog}
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page__layout">
      <div className="cart-page__items">
        {error && <RecoveryMessage locale={locale} />}
        {cart.items.map((item) => (
          <article className="cart-line" key={item.key}>
            <Link className="cart-line__image" href={localizePathname(toInternalPath(item.permalink), locale)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} {...imageDimensions(item.image)} />
            </Link>
            <div className="cart-line__copy">
              <Link href={localizePathname(toInternalPath(item.permalink), locale)}>{item.name}</Link>
              <span className="cart-line__price">{item.priceHtml}</span>
            </div>
            <div className="quantity-control cart-line__quantity">
              <button
                type="button"
                aria-label={dictionary.ui.decreaseQuantity}
                disabled={pending || item.quantity <= item.minQuantity}
                onClick={() => updateItem(item.key, item.quantity - 1)}
              >
                −
              </button>
              <input className="qty" type="text" readOnly value={item.quantity} aria-label={dictionary.ui.quantity} />
              <button
                type="button"
                aria-label={dictionary.ui.increaseQuantity}
                disabled={pending || item.quantity >= item.maxQuantity}
                onClick={() => updateItem(item.key, item.quantity + 1)}
              >
                +
              </button>
            </div>
            <strong className="cart-line__total">{item.lineTotalHtml}</strong>
            <button
              type="button"
              className="cart-line__remove"
              aria-label={`${dictionary.ui.remove} ${item.name}`}
              disabled={pending}
              onClick={() => removeItem(item.key)}
            >
              ×
            </button>
          </article>
        ))}
      </div>

      <aside className="cart-summary">
        <h2>{dictionary.cart.total}</h2>
        <div className="cart-summary__row">
          <span>{dictionary.ui.goods} ({cart.itemsCount})</span>
          <strong>{cart.totalHtml}</strong>
        </div>
        <Link className="button button--dark cart-summary__cta" href={localizePathname("/checkout", locale)}>
          {dictionary.ui.placeOrder}
        </Link>
        <Link className="cart-summary__continue" href={localizePathname("/catalog", locale)}>
          {dictionary.ui.continueShopping}
        </Link>
      </aside>
    </div>
  );
}
