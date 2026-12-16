"use client";

import Link from "next/link";
import RecoveryMessage from "@/components/errors/RecoveryMessage";
import { useCart } from "@/components/cart/CartProvider";
import CartTotals from "@/components/cart/CartTotals";
import CartSetProducts, { CartQuantity } from "@/components/cart/CartSetProducts";
import { toInternalPath, imageDimensions } from "@/lib/url";
import { useStorefrontI18n } from "@/i18n/StorefrontI18nProvider";
import { localizePathname } from "@/i18n/pathname";

export default function CartPageView() {
  const { cart, pending, error, removeItem } = useCart();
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
        {cart.items.map((item) => "members" in item ? (
          <CartSetProducts key={item.key} set={item} editable />
        ) : (
          <article className="cart-line" key={item.key}>
            <Link className="cart-line__image" href={localizePathname(toInternalPath(item.permalink), locale)}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={item.image} alt={item.name} {...imageDimensions(item.image)} />
            </Link>
            <div className="cart-line__copy">
              <Link href={localizePathname(toInternalPath(item.permalink), locale)}>{item.name}</Link>
              <span className="cart-line__price">{item.priceHtml}</span>
            </div>
            <CartQuantity item={item} />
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

      <aside className="cart-summary cart-summary--gift">
        <h2>{dictionary.cart.total}</h2>
        <ul className="cart-gift-contents" aria-label={dictionary.ui.goods}>
          {cart.items.flatMap((item) => "members" in item ? item.members : [item]).map((product) => (
            <li key={product.key}>
              <Link
                href={localizePathname(toInternalPath(product.permalink), locale)}
                title={product.name}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={product.image} alt={product.name} {...imageDimensions(product.image)} />
                {product.quantity > 1 && <span>×{product.quantity}</span>}
              </Link>
            </li>
          ))}
        </ul>
        <CartTotals />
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
